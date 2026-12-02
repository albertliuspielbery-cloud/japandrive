// [1.3-SND] 聲音更真實：路噪／胎噪／風切隨車速與路面（含 [1.3-MERGE] 落葉、結霜）、時速 40 聽得到胎噪、車內隔音、油電低速只剩胎噪、馬達變小、燃油車巡航退到背景、效果音響時路噪壓低、安全提示音比背景大 12 dB 以上（12 台車）、節點數、暫停靜音
// 用法：node tools/suites/tsnd13.js（先 node tools/gen_pages.js）。每個量測用 OfflineAudioContext 跑遊戲本身的音訊鏈幾秒，取最後 0.6 秒的 RMS
const {chromium}=require('playwright-core');const fs=require('fs');const env=require('../lib/env');
const route=async pg=>{await pg.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(env.three,'utf8'),contentType:'application/javascript'}));await pg.route('https://fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));await pg.route('https://fonts.gstatic.com/**',r=>r.abort());};
const TF=process.env.TF||'test.html';
const res=[];const ok=(id,cond,info)=>{res.push([id,!!cond,info]);console.log((cond?'PASS':'FAIL').padEnd(5),id.padEnd(20),info==null?'':JSON.stringify(info).slice(0,700));};
(async()=>{const br=await chromium.launch({executablePath:env.exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});const errs=[];
 const pg=await br.newPage({viewport:{width:900,height:560}});pg.on('pageerror',e=>errs.push(e.message));await route(pg);
 await pg.addInitScript('window.__SND_TEST=1;');
 await pg.goto('file://'+process.cwd()+'/'+TF,{timeout:900000,waitUntil:'domcontentloaded'});await pg.waitForFunction(()=>window.__bootOK&&window.__dojo&&window.__dojo.snd,null,{timeout:900000});await pg.waitForTimeout(800);
 const R=await pg.evaluate(async()=>{const S=window.__dojo.snd,{audio,FXA,sim,VEH,VIEW,G24A}=S;window.__dojo.manual=true;S.mute();const SR=22050;
  // 穩定狀態量測：car、路面、車速 km/h、油門、車內；part＝'eng'｜'road'｜''（全部）
  async function rend(o){const dur=o.dur||3,STEP=128*8,ctx=new OfflineAudioContext(1,Math.round(SR*dur),SR);
   const sv={ctx:audio.ctx,on:audio.on,parts:FXA.parts,state:S.state(),type:VEH.type,ck:VIEW.cockpit,sim:Object.assign({},sim),t:S.stats().t,ov:S.surf13()};
   audio.ctx=ctx;audio.on=true;FXA.parts=null;VEH.type=o.car;VIEW.cockpit=!!o.ck;
   for(const k in G24A)if(!['rpm','engOn','engK','prof','lastT'].includes(k))delete G24A[k];Object.assign(G24A,{rpm:800,engOn:true,engK:1,prof:'',lastT:0});
   S.build(ctx);const B=S.bus(ctx);S.levels(ctx);const mg=ctx.createGain();mg.gain.value=.6;mg.connect(B.sfx);const am=audio.master;audio.master=mg;
   if(o.band){B.out.disconnect();const f=Math.sqrt(o.band[0]*o.band[1]),Q=f/(o.band[1]-o.band[0]);let n=B.out;for(let i=0;i<2;i++){const b=ctx.createBiquadFilter();b.type='bandpass';b.frequency.value=f;b.Q.value=Q;n.connect(b);n=b;}n.connect(ctx.destination);}
   if(o.fxOnly){B.eng.disconnect();B.amb.disconnect();}
   if(o.alert){let st='running';Object.defineProperty(ctx,'state',{get:()=>st,configurable:true});}
   if(o.part==='eng'){B.sfx.disconnect();B.amb.disconnect();}else if(o.part==='road'){B.eng.disconnect();B.sfx.disconnect();}
   S.surf13(o.surf==='gravel'?'gravel':null);const key=o.surf==='gravel'?'dry':o.surf;let prev=0;const u=o.kmh/3.6;const info={};
   for(let k=1;k<Math.floor(SR*dur/STEP);k++){const tt=k*STEP/SR;ctx.suspend(tt).then(()=>{const dt=tt-prev;prev=tt;S.setState(o.pause&&tt>dur-1?'pause':'run');
     Object.assign(sim,{u,speed:u,thr:o.thr||0,brk:0,gear:'D',beta:0,lock:false,spin:false,absOn:false,haz:false,steer:0,r:0,keyF:key,keyR:key,d:-1.5});S.stats().t=tt;S.drive(dt);
     if(o.alert&&Math.abs(tt-(dur-.6))<STEP/SR/2){info.tA=tt;if(o.noSound)S.duck13('alert');else if(o.alert==='bsm')S.fx.bsm();else S.fx.chime();}
     if(o.duck&&Math.abs(tt-(dur-.5))<STEP/SR/2){S.fx.bsm&&S.fx.bsm();info.duck0=FXA.parts.s13bus.gain.value;}
     if(o.duck&&Math.abs(tt-(dur-.35))<STEP/SR/2)info.duck1=FXA.parts.s13bus.gain.value;
     ctx.resume();});}
   const buf=await ctx.startRendering(),d=buf.getChannelData(0);let e=0;const w=o.win||[.6,0],n0=Math.round(SR*(info.tA!=null?info.tA+.015:dur-w[0])),n1=n0+Math.round(SR*(w[0]-w[1]-(info.tA!=null?.015:0)));/* 提示音：從響起 15 ms 後開始量（嗶聲本身 10 ms 才升到最大） */for(let i=n0;i<n1;i++)e+=d[i]*d[i];
   info.db=+(10*Math.log10(e/(n1-n0)+1e-18)).toFixed(1);audio.master=am;info.engK=+G24A.engK.toFixed(3);info.n=FXA.parts.n;info.s13=!!FXA.parts.s13ok;
   info.keys=Object.keys(FXA.parts).filter(k=>FXA.parts[k]&&FXA.parts[k].connect).length;info.rg=FXA.parts.s13rg.gain.value;info.tg=FXA.parts.tg.gain.value;
   S.surf13(sv.ov);FXA.parts=null;audio.ctx=sv.ctx;audio.on=sv.on;FXA.parts=sv.parts;S.setState(sv.state);VEH.type=sv.type;VIEW.cockpit=sv.ck;Object.assign(sim,sv.sim);S.stats().t=sv.t;return info;}
  const o={};const r=async(k,x)=>{o[k]=await rend(x);return o[k].db;};
  // 1 路噪隨車速（乾路、車外）
  o.spd={};for(const kmh of[0,20,40,60,100])o.spd[kmh]=await r('v'+kmh,{car:'yaris',surf:'dry',kmh,thr:.2,part:'road'});
  // 2 路面
  o.surf={};for(const s of['dry','wet','snow','ice','gravel','leaves','frost'])o.surf[s]=await r('s_'+s,{car:'yaris',surf:s,kmh:60,thr:.2,part:'road'});
  // 2b [1.3-MERGE] 時速 40 還聽得到輪胎聲：胎噪頻帶（700–1400 Hz）裡路噪比引擎大
  o.tyre40={};for(const c of['yaris','prius','alphard','hiace']){const rd=await r(c+'t40r',{car:c,surf:'dry',kmh:40,thr:.2,part:'road',band:[700,1400]}),en=await r(c+'t40e',{car:c,surf:'dry',kmh:40,thr:.2,part:'eng',band:[700,1400]});o.tyre40[c]=+(rd-en).toFixed(1);}
  // 3 車內隔音：豪華保母車（ins .8）壓得比輕自動車（ins 0）多
  o.ins={alOut:await r('alo',{car:'alphard',surf:'dry',kmh:60,thr:.2,part:'road'}),alIn:await r('ali',{car:'alphard',surf:'dry',kmh:60,thr:.2,part:'road',ck:1}),
   keiOut:await r('ko',{car:'kei',surf:'dry',kmh:60,thr:.2,part:'road'}),keiIn:await r('ki',{car:'kei',surf:'dry',kmh:60,thr:.2,part:'road',ck:1})};
  // 4 油電：低速輕油門 → 引擎熄火，引擎匯流排（含馬達）遠小於胎噪；起步加速時馬達＋引擎聽得到
  o.hyb={evEng:await r('he',{car:'prius',surf:'dry',kmh:25,thr:.1,part:'eng',dur:4}),evRoad:await r('hr',{car:'prius',surf:'dry',kmh:25,thr:.1,part:'road',dur:4}),engK:o.he.engK,
   accEng:await r('ha',{car:'prius',surf:'dry',kmh:10,thr:.8,part:'eng'})};
  // 5 燃油車：巡航 vs 重踩（引擎匯流排）、巡航時路噪比引擎大、重踩時引擎比路噪大
  o.gas={};for(const c of['yaris','alphard','hiace']){o.gas[c]={cru:await r(c+'c',{car:c,surf:'dry',kmh:60,thr:.2,part:'eng'}),wot:await r(c+'w',{car:c,surf:'dry',kmh:50,thr:.9,part:'eng'}),road:await r(c+'r',{car:c,surf:'dry',kmh:60,thr:.2,part:'road'})};}
  // 6 效果音響時路噪壓低、暫停時路噪歸零
  await r('duck',{car:'yaris',surf:'dry',kmh:60,thr:.2,part:'road',duck:1});o.duck=[o.duck.duck0,o.duck.duck1];
  await r('pz',{car:'yaris',surf:'dry',kmh:60,thr:.2,pause:1,dur:3});o.pause={db:o.pz.db,rg:o.pz.rg,tg:o.pz.tg,loopG:(S.loopG||[]).includes('s13rg')};
  // 7 每幀成本：同一條音訊鏈連續呼叫 fxDrive 3000 次，有／沒有 [1.3-SND] 的差（P.s13ok=false 時這段直接跳過）
  {const sv={ctx:audio.ctx,on:audio.on,parts:FXA.parts,state:S.state()};const ctx=new OfflineAudioContext(1,22050,22050);audio.ctx=ctx;audio.on=true;FXA.parts=null;VEH.type='yaris';S.build(ctx);S.setState('run');
   Object.assign(sim,{u:16,speed:16,thr:.3,keyF:'snow',keyR:'snow'});const P=FXA.parts,tm=on=>{P.s13ok=on;const t0=performance.now();for(let i=0;i<3000;i++)S.drive(1/60);return(performance.now()-t0)/3000;};
   tm(true);tm(false);const a=[],b=[];for(let k=0;k<3;k++){a.push(tm(true));b.push(tm(false));}P.s13ok=true;
   o.cpu={with:+Math.min(...a).toFixed(4),without:+Math.min(...b).toFixed(4)};FXA.parts=null;audio.ctx=sv.ctx;audio.on=sv.on;FXA.parts=sv.parts;S.setState(sv.state);}
  // 8 安全提示音：乾路 60 km/h 巡航，12 台車，提示音在自己頻帶裡比背景（提示音響時壓低後的引擎＋路噪）大多少
  {const AL={bsm:{band:[1580,1720],win:[.6,.38]},chime:{band:[820,1420],win:[.6,.32]}};o.alert={};
   for(const k in AL){const sig=(await rend({car:'yaris',surf:'dry',kmh:60,thr:.2,alert:k,fxOnly:1,band:AL[k].band,win:AL[k].win,dur:1.6})).db;
    for(const c of['kei','yaris','fit','aqua','prius','forester','freed','sienta','noah','serena','alphard','hiace']){const bg=(await rend({car:c,surf:'dry',kmh:60,thr:.2,alert:k,noSound:1,band:AL[k].band,win:AL[k].win,dur:1.6})).db;o.alert[k+':'+c]=+(sig-bg).toFixed(1);}}}
  o.nodes={n:o.v0.n,keys:o.v0.keys,s13:o.v0.s13};o.loopG=window.__dojo.g22&&true;
  return o;});
 const d=R.spd;ok('road-speed',d[0]<-80&&d[20]<d[40]-6&&d[40]<d[60]-2&&d[60]<d[100]-4&&d[60]>-40&&d[60]<-31,d);   /* [1.3-SND2] 路噪再降約 6 dB：60 km/h 乾路約 −36 dBFS */
 const s=R.surf;ok('road-surface',s.ice<s.dry-6&&s.ice<s.snow-5&&s.snow<s.dry+1&&s.wet>s.dry-2&&s.gravel>s.dry-2&&Math.abs(s.wet-s.snow)>.5&&s.frost<s.dry-4&&s.frost>s.ice&&s.leaves<s.dry+1&&s.leaves>s.frost+2,s);
 ok('tyre-audible-40',Object.entries(R.tyre40).every(([c,x])=>x>=(c==='hiace'?-13:-8)),R.tyre40);   /* [1.3-SND2] 路噪再降 6 dB 後：胎噪比引擎小也要在 8 dB（柴油 13 dB）以內，還聽得到 */   // [1.3-MERGE] 胎噪頻帶（700–1400 Hz）：汽油／油電車路噪不小於引擎；柴油車引擎聲本來就在這個頻帶，路噪不被蓋過 6 dB 以上
 const i=R.ins;ok('cockpit-insulation',i.alOut-i.alIn>3&&i.alOut-i.alIn>i.keiOut-i.keiIn+2&&i.keiOut-i.keiIn>.5&&i.keiOut-i.keiIn<3,i);
 const h=R.hyb;ok('hybrid-ev-quiet',h.engK<.05&&h.evEng<h.evRoad-15&&h.accEng>h.evEng+20,h);
 const g=R.gas;/* [1.3-MERGE] 路噪降約 5 dB 後：巡航時路噪不小於引擎（原本 +3 dB） */ok('gas-cruise-recede',Object.values(g).every(x=>x.wot-x.cru>6&&x.road>x.cru-6&&x.wot>x.road-12),g);   /* [1.3-SND2] 巡航時路噪比引擎小不超過 6 dB */
 ok('sfx-duck',R.duck[0]>.9&&R.duck[1]<.2,R.duck);
 ok('pause-silent',R.pause.rg<.002&&R.pause.tg<.002&&R.pause.db<-45&&R.pause.loopG,R.pause);   // 風聲在真的暫停時由 gLoopFade 立刻淡掉（s13rg 也在名單裡）
 ok('nodes',R.nodes.s13&&R.nodes.keys<=49,R.nodes);
 ok('alert-clear',Object.values(R.alert).every(x=>x>=12),R.alert);   // 盲點嗶聲、速度提示音 ≥ +12 dB
 ok('cpu-per-frame',R.cpu.with-R.cpu.without<.05,R.cpu);   // 毫秒／幀
 ok('no-errors',!errs.length,errs);
 const f=res.filter(x=>!x[1]).length;console.log(f?'FAILED '+f+'/'+res.length:'ALL PASS '+res.length);await br.close();process.exit(f?1:0);})().catch(e=>{console.error(e);process.exit(1);});
