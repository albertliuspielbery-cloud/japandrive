// 引擎聲錄音：用 OfflineAudioContext 跑遊戲本身的音訊鏈（fxBuildCar＋fxDrive），每台車「怠速 → 加速到 60 → 鬆油門」6.5 秒
// 用法：flock /home/claude/wk/chromium.lock node tools/snd/render.js <輸出資料夾> [cockpit]
// 只錄引擎匯流排（胎噪、風聲斷開），輸出 <car>.wav（16-bit 44.1 kHz 單聲道）與 trace.json（每步轉速、基頻）
const {chromium}=require('playwright-core');const fs=require('fs'),path=require('path');
const env=require('../lib/env');
const OUT=path.resolve(process.argv[2]||path.join(env.WORK,'snd_shots'));const CK=process.argv[3]==='cockpit';
const CARS=process.env.CARS?process.env.CARS.split(','):['kei','yaris','fit','aqua','prius','forester','freed','sienta','noah','serena','alphard','hiace'];   // CARS=freed,noah 只錄部分車
fs.mkdirSync(OUT,{recursive:true});
function wav(f32,sr){const n=f32.length,b=Buffer.alloc(44+n*2);b.write('RIFF',0);b.writeUInt32LE(36+n*2,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);
 b.writeUInt32LE(sr,24);b.writeUInt32LE(sr*2,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(n*2,40);
 for(let i=0;i<n;i++)b.writeInt16LE(Math.max(-32767,Math.min(32767,Math.round(f32[i]*32767))),44+i*2);return b;}
(async()=>{const br=await chromium.launch({executablePath:env.exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
 const errs=[];const pg=await (await br.newContext({viewport:{width:402,height:874}})).newPage();
 pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text());});
 await pg.addInitScript('window.__SND_TEST=1;');   // 遊戲只在測試頁掛 window.__dojo.snd
 await pg.goto('file://'+env.app,{timeout:600000,waitUntil:'domcontentloaded'});
 await pg.waitForFunction(()=>window.__bootOK&&window.__dojo,null,{timeout:600000});await pg.waitForTimeout(800);
 const trace={};const TUNE=process.env.TUNE?JSON.parse(fs.readFileSync(process.env.TUNE,'utf8')):null;
 if(TUNE)await pg.evaluate(T=>{for(const k in T)window.__dojo.snd.tune(k,T[k]);},TUNE);
 for(const car of CARS){
  const r=await pg.evaluate(async([car,CK])=>{
   const SR=44100,DUR=6.5,STEP=128*6,S=window.__dojo.snd,{audio,FXA,sim,VEH,VIEW,G24A}=S;window.__dojo.manual=true;S.mute();
   const ctx=new OfflineAudioContext(1,Math.round(SR*DUR),SR);
   const sv={ctx:audio.ctx,on:audio.on,parts:FXA.parts,state:S.state(),type:VEH.type,ck:VIEW.cockpit,sim:Object.assign({},sim),t:S.stats().t};
   audio.ctx=ctx;audio.on=true;FXA.parts=null;VEH.type=car;VIEW.cockpit=CK;
   for(const k in G24A)if(!['rpm','engOn','engK','prof','lastT'].includes(k))delete G24A[k];Object.assign(G24A,{rpm:800,engOn:true,engK:1,prof:'',lastT:0});
   S.build(ctx);const B=S.bus(ctx);S.levels(ctx);B.sfx.disconnect();B.amb.disconnect();
   const tr=[];let u=0,prevT=0;
   const scen=t=>t<1?0:t<4.5?.85:0;   // 油門
   const n=Math.floor(SR*DUR/STEP);
   for(let k=1;k<n;k++){const tt=k*STEP/SR;ctx.suspend(tt).then(()=>{const dt=tt-prevT;prevT=tt;const thr=scen(tt);
     if(thr>0)u=Math.min(16.7,u+dt*16.7/3.3);else if(tt>=4.5)u=Math.max(0,u-dt*1.2);
     S.setState('run');Object.assign(sim,{u,speed:u,thr,brk:0,gear:'D',beta:0,lock:false,spin:false,absOn:false,haz:false,steer:0,r:0});S.stats().t=tt;
     try{S.drive(dt);}catch(e){tr.push({err:String(e)});}
     if(k%6===0)tr.push([+tt.toFixed(2),Math.round(G24A.rpmNow||0),+(G24A.f0||0).toFixed(1),+(G24A.engK||0).toFixed(2),Math.round(u*3.6)]);
     ctx.resume();});}
   const buf=await ctx.startRendering();const d=buf.getChannelData(0);
   const nodes=FXA.parts?Object.keys(FXA.parts).filter(k=>FXA.parts[k]&&FXA.parts[k].connect).length:0;
   const src=FXA.parts?Object.keys(FXA.parts).filter(k=>FXA.parts[k]&&FXA.parts[k].start).length:0;
   FXA.parts=null;audio.ctx=sv.ctx;audio.on=sv.on;FXA.parts=sv.parts;S.setState(sv.state);VEH.type=sv.type;VIEW.cockpit=sv.ck;Object.assign(sim,sv.sim);S.stats().t=sv.t;
   const u8=new Uint8Array(d.buffer);let s='';for(let i=0;i<u8.length;i+=0x8000)s+=String.fromCharCode.apply(null,u8.subarray(i,i+0x8000));
   return {b64:btoa(s),tr,nodes,src,peak:FX17.stats().peak};
  },[car,CK]);
  const f=new Float32Array(new Uint8Array(Buffer.from(r.b64,'base64')).buffer);
  fs.writeFileSync(path.join(OUT,car+'.f32'),Buffer.from(f.buffer));fs.writeFileSync(path.join(OUT,car+'.wav'),wav(f,44100));
  trace[car]={tr:r.tr,nodes:r.nodes,src:r.src};let pk=0;for(const x of f)pk=Math.max(pk,Math.abs(x));console.log(car,'nodes',r.nodes,'src',r.src,'peak',pk.toFixed(3));}
 {const tp=path.join(OUT,'trace.json');let old={};try{if(process.env.CARS)old=JSON.parse(fs.readFileSync(tp,'utf8'));}catch(e){}fs.writeFileSync(tp,JSON.stringify(Object.assign(old,trace)));}
 console.log('errs',JSON.stringify(errs));await br.close();})().catch(e=>{console.error(e);process.exit(1);});
