// [1.3-SND] 整車聲音錄音（引擎＋胎噪／路噪＋風切＋效果音全部接上）：每台車 × 路面「怠速 → 加速到 60 → 巡航 60 → 鬆油門」12 秒
// 用法：flock /home/claude/wk/chromium.lock node tools/snd/road.js <輸出資料夾>
//   CARS=prius,yaris,alphard,hiace（預設）  SURFS=dry,snow（可加 wet,ice,gravel；gravel 只有 1.3 以後的版本有）  CK=1 車內視角
//   SFX=1：巡航中依序放 撞擊、對向車喇叭、盲點嗶聲、速度提示音（1.3 以後的版本才有 __dojo.snd.fx），另錄一份沒有效果音的，analyze 算效果音比路噪大多少
//   APP_HTML 指到 main 的打包就是「改前」
// 輸出 <car>_<surf>[_ck][_sfx].f32／.wav（44.1 kHz 單聲道）與 trace.json
const {chromium}=require('playwright-core');const fs=require('fs'),path=require('path');
const env=require('../lib/env');
const OUT=path.resolve(process.argv[2]||path.join(env.WORK,'snd_road'));
const CARS=(process.env.CARS||'prius,yaris,alphard,hiace').split(',');
const SURFS=(process.env.SURFS||'dry,snow').split(',');const CK=process.env.CK==='1';const SFX=process.env.SFX==='1'||process.env.SFX==='only';const SFXO=process.env.SFX==='only';
const DUR=+(process.env.DUR||12);const PARTS=(process.env.PART||'').split(',');   // PART=eng,road,fx（逗號分開可一次錄多種；空的＝全部；fx＝只有效果音，給 road.py 算效果音比背景大多少）eng 只留引擎匯流排、PART=road 只留路噪／風（amb）＋胎噪（1.2 以前在 sfx）
fs.mkdirSync(OUT,{recursive:true});
function wav(f32,sr){const n=f32.length,b=Buffer.alloc(44+n*2);b.write('RIFF',0);b.writeUInt32LE(36+n*2,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);
 b.writeUInt32LE(sr,24);b.writeUInt32LE(sr*2,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(n*2,40);
 for(let i=0;i<n;i++)b.writeInt16LE(Math.max(-32767,Math.min(32767,Math.round(f32[i]*32767))),44+i*2);return b;}
(async()=>{const br=await chromium.launch({executablePath:env.exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
 const errs=[];const pg=await (await br.newContext({viewport:{width:402,height:874}})).newPage();
 pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text());});
 await pg.addInitScript('window.__SND_TEST=1;');
 await pg.goto('file://'+env.app,{timeout:600000,waitUntil:'domcontentloaded'});
 await pg.waitForFunction(()=>window.__bootOK&&window.__dojo,null,{timeout:600000});await pg.waitForTimeout(800);
 const trace={};const jobs=[];
 for(const PART of PARTS)for(const car of CARS)for(const surf of SURFS){if(PART==='fx'){jobs.push([car,surf,true,PART]);continue;}if(!SFXO)jobs.push([car,surf,false,PART]);if(SFX&&!PART)jobs.push([car,surf,true,PART]);}
 for(const [car,surf,sfx,PART] of jobs){
  const r=await pg.evaluate(async([car,surf,CK,sfx,DUR,PART,STEPK])=>{
   const SR=44100,STEP=128*(+STEPK||6),S=window.__dojo.snd,{audio,FXA,sim,VEH,VIEW,G24A}=S;window.__dojo.manual=true;S.mute();
   const ctx=new OfflineAudioContext(1,Math.round(SR*DUR),SR);
   if(sfx){let st='running';try{Object.defineProperty(ctx,'state',{get:()=>st,configurable:true});}catch(e){}}   // 效果音只在 running 時放；錄音中斷點裡是 suspended
   const sv={ctx:audio.ctx,on:audio.on,master:audio.master,parts:FXA.parts,state:S.state(),type:VEH.type,ck:VIEW.cockpit,sim:Object.assign({},sim),t:S.stats().t,ov:S.surf13?S.surf13():null};
   audio.ctx=ctx;audio.on=true;FXA.parts=null;VEH.type=car;VIEW.cockpit=CK;
   for(const k in G24A)if(!['rpm','engOn','engK','prof','lastT'].includes(k))delete G24A[k];Object.assign(G24A,{rpm:800,engOn:true,engK:1,prof:'',lastT:0});
   S.build(ctx);const B=S.bus(ctx);S.levels(ctx);
   // 效果音（喇叭、盲點嗶聲、速度提示音）接 audio.master → sfx 匯流排，跟遊戲裡一樣
   const mg=ctx.createGain();mg.gain.value=.6;mg.connect(B.sfx);audio.master=mg;   // 跟 initAudio 的 master 一樣 0.6
   if(PART==='eng'){B.sfx.disconnect();B.amb.disconnect();}else if(PART==='road'){B.eng.disconnect();}else if(PART==='fx'){B.eng.disconnect();B.amb.disconnect();}   // fx：只留效果音（1.3 起胎噪在 amb）
   let gravel=surf==='gravel';const key=gravel?'dry':surf;if(S.surf13)S.surf13(gravel?'gravel':null);
   const tr=[];let u=0,prevT=0;
   // 油門：0–1.5 秒怠速、加速到 60 km/h、巡航（輕油門）到 9 秒、之後鬆油門滑行
   const T_ACC=1.5,T_REL=9;let reached=false;
   const n=Math.floor(SR*DUR/STEP);const FXT=[[5.6,'thud'],[6.6,'horn'],[7.6,'bsm'],[8.4,'chime']];let fi=0;
   for(let k=1;k<n;k++){const tt=k*STEP/SR;ctx.suspend(tt).then(()=>{const dt=tt-prevT;prevT=tt;let thr=0;
     if(tt<T_ACC){thr=0;}
     else if(tt<T_REL){if(!reached){thr=.85;u=Math.min(16.7,u+dt*16.7/3.3);if(u>=16.7)reached=true;}else{thr=.2;u=16.7;}}
     else{thr=0;u=Math.max(0,u-dt*.9);}
     S.setState('run');Object.assign(sim,{u,speed:u,thr,brk:0,gear:'D',beta:0,lock:false,spin:false,absOn:false,haz:false,steer:0,r:0,keyF:key,keyR:key});S.stats().t=tt;
     try{S.drive(dt);}catch(e){tr.push({err:String(e)});}
     if(sfx&&S.fx){while(fi<FXT.length&&tt>=FXT[fi][0]){const w=FXT[fi][1];try{if(w==='thud'){sim.hitKind='car';S.fx.thud(.5);}else if(w==='horn')S.fx.horn(sim.x+25*Math.sin(sim.psi||0),sim.z+25*Math.cos(sim.psi||0));else if(w==='bsm')S.fx.bsm();else S.fx.chime();}catch(e){tr.push({err:w+' '+String(e)});}fi++;}}
     if(k%Math.max(1,Math.round(36/(+STEPK||6)))===0)tr.push([+tt.toFixed(2),Math.round(G24A.rpmNow||0),+(G24A.engK||0).toFixed(2),Math.round(u*3.6),+thr.toFixed(2)]);
     ctx.resume();});}
   const buf=await ctx.startRendering();const d=buf.getChannelData(0);
   const nodes=FXA.parts?Object.keys(FXA.parts).filter(k=>FXA.parts[k]&&FXA.parts[k].connect).length:0;
   if(S.surf13)S.surf13(sv.ov);
   FXA.parts=null;audio.ctx=sv.ctx;audio.on=sv.on;audio.master=sv.master;FXA.parts=sv.parts;S.setState(sv.state);VEH.type=sv.type;VIEW.cockpit=sv.ck;Object.assign(sim,sv.sim);S.stats().t=sv.t;
   const u8=new Uint8Array(d.buffer);let s='';for(let i=0;i<u8.length;i+=0x8000)s+=String.fromCharCode.apply(null,u8.subarray(i,i+0x8000));
   return {b64:btoa(s),tr,nodes,hasFx:!!S.fx};
  },[car,surf,CK,sfx,DUR,PART,process.env.STEPK||6]);
  const f=new Float32Array(new Uint8Array(Buffer.from(r.b64,'base64')).buffer);
  const name=car+'_'+surf+(CK?'_ck':'')+(sfx&&PART!=='fx'?'_sfx':'')+(PART?'_'+PART:'');
  fs.writeFileSync(path.join(OUT,name+'.f32'),Buffer.from(f.buffer));fs.writeFileSync(path.join(OUT,name+'.wav'),wav(f,44100));
  trace[name]={tr:r.tr,nodes:r.nodes};let pk=0;for(const x of f)pk=Math.max(pk,Math.abs(x));console.log(name,'nodes',r.nodes,'peak',pk.toFixed(3),sfx&&!r.hasFx?'(no fx hooks)':'');}
 {const tp=path.join(OUT,'trace.json');let old={};try{old=JSON.parse(fs.readFileSync(tp,'utf8'));}catch(e){}fs.writeFileSync(tp,JSON.stringify(Object.assign(old,trace)));}
 console.log('errs',JSON.stringify(errs));await br.close();})().catch(e=>{console.error(e);process.exit(1);});
