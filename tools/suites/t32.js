// v22：對向車／後車反應 AI。腳本化的玩家越線，乾燥與雪地、不同 TTC；檢查反應時間、急煞／閃避、只有物理上躲不掉才相撞、NPC 不出路面不撞牆、示範不觸發、講評、可重現
const {chromium}=require('playwright-core');const fs=require('fs');
const exe=require('../lib/env').exe;
const route=async pg=>{await pg.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(require('../lib/env').three,'utf8'),contentType:'application/javascript'}));await pg.route('https://fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));};
const TF=process.env.TF||'test.html';
const res=[];const ok=(id,cond,info)=>{res.push([id,!!cond,info]);console.log((cond?'PASS':'FAIL').padEnd(5),id.padEnd(18),info==null?'':JSON.stringify(info).slice(0,600));};
(async()=>{const br=await chromium.launch({executablePath:exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});const errs=[];
const pg=await br.newPage({viewport:{width:900,height:560}});pg.on('pageerror',e=>errs.push(e.message));await route(pg);
await pg.goto('file://'+process.cwd()+'/'+TF,{timeout:900000,waitUntil:'domcontentloaded'});await pg.waitForFunction(()=>window.__bootOK&&window.__dojo&&window.__dojo.g22,null,{timeout:900000});await pg.waitForTimeout(800);
const R=await pg.evaluate(()=>{const D=window.__dojo,X=D.g22,G=9.81;D.manual=true;const idx=k=>D.LEVELS.findIndex(l=>l.key===k);const w=a=>{while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a;};
 const steerTo=(d)=>{const c=D.sim,a=D.posAt(c.s+8,d);return Math.max(-1,Math.min(1,w(Math.atan2(a.x-c.x,a.z-c.z)-c.psi)*2));};
 // 一台對向車（TR #2）迎面開來；玩家 mode：'stop' 停在對向車道、'drive' 以 pv km/h 在對向車道開、'back' 開一下再回左側
 function onc(o){D.openBrief(idx(o.lv||'free'));D.startLevel(idx(o.lv||'free'));D.runFrame(1/60,{thr:0,brk:1,steer:0});if(o.demo){D.guide.demo=true;}
  X.placeSim(o.sp,o.pd??-1.5,(o.pv||0)/3.6);const T=D.TR;for(const t of T.cars){t.active=false;t.obj.visible=false;t.wait=1e9;}
  const t=T.cars[2],D0=t.obj.userData.dims;t.s=o.sp+(o.gap)+t.half+D.car().userData.dims.len/2;t.d=-1.5;t.v=o.kmh/3.6;t.vBase=t.v;t.active=true;t.obj.visible=true;
  const out={gap:o.gap,kmh:o.kmh,mu:+X.g22Mu(t.s).toFixed(2),react:null,minG:99,minLat:99,maxSw:0,wall:false,off:false,hit:false,vHit:null,dEnd:null,vEnd:null,ev:null};let tm=0;const v0=t.v;
  while(tm<(o.T||12)&&D.state()==='run'){let f={thr:0,brk:1,steer:0};
   if(o.mode==='drive'||o.mode==='back'){const back=o.mode==='back'&&tm>(o.backAt||1);f={thr:D.sim.speed*3.6<(o.pv||0)?0.3:0,brk:0,steer:steerTo(back?1.5:-1.5)};}
   D.runFrame(1/60,f);tm+=1/60;const c=D.sim,ph=D.car().userData.dims.len/2,g=t.s-c.s-ph-t.half,lat=Math.abs(c.d-t.d)-(D0.wid/2+D.car().userData.dims.wid/2);
   const S=X.G22.S.get(t);if(S&&S.ph==='react'&&out.react==null)out.react=+tm.toFixed(2);out.minG=Math.min(out.minG,g);if(g<1)out.minLat=Math.min(out.minLat,lat);out.maxSw=Math.max(out.maxSw,Math.abs(t.d+1.5));
   const edge=t.d-D0.wid/2-0.05;if(X.wallAt(t.s,edge))out.wall=true;if(Math.abs(t.d)+D0.wid/2>3.85)out.off=true;
   if(!out.hit&&D.sim.hitKind==='car'&&D.sim.hitVn>0.3&&g<1.5){out.hit=true;out.vHit=+(t.v*3.6).toFixed(1);}
   if(!t.active)break;}
  const S=X.G22.S.get(t);out.dEnd=+t.d.toFixed(2);out.vEnd=+(t.v*3.6).toFixed(1);out.ph=S&&S.ph;out.ev=X.G22.ev.map(e=>e.kind+':'+e.react+(e.hit?':hit':'')+(e.near?':near':''));out.delays=X.G22.ev.map(e=>e.delay);out.state=D.state();
  out.delay=out.react!=null?out.react:null;out.v0=v0;
  // 物理界線：反應前開 v·delay，之後 μg 煞車
  const delayMax=1.2,aMax=Math.min(0.95*out.mu*G,9),need=v0*delayMax+v0*v0/(2*aMax),minNeed=v0*0.6;out.need=+need.toFixed(1);out.mustAvoid=o.gap>need+1;out.cantAvoid=o.gap<minNeed-1;
  D.guide.demo=false;return out;}
 const o={};
 // 1 乾燥／雪地，玩家停在對向車道，不同距離（TTC）
 o.dry=[8,15,25,40,60].map(gap=>onc({sp:60,gap,kmh:40,mode:'stop'}));
 o.snow=[8,15,25,40,60].map(gap=>onc({sp:1150,gap,kmh:40,mode:'stop'}));
 // 2 玩家迎面開過來（TTC 約 2／3／5 秒），1 秒後回到左側：對方急煞／閃避後回到車道繼續開
 o.back=[[2,0.8],[3,1.0],[5,1.5]].map(([ttc,bk])=>{const vc=(40+30)/3.6;return Object.assign(onc({sp:30,gap:ttc*vc,kmh:40,mode:'back',pv:30,backAt:bk,T:14}),{ttc});});
 // 3 示範中不觸發
 o.demo=onc({sp:60,gap:40,kmh:40,mode:'stop',demo:true});
 // 4 可重現
 o.rep=[onc({sp:60,gap:25,kmh:40,mode:'stop'}),onc({sp:60,gap:25,kmh:40,mode:'stop'})].map(x=>[x.react,x.minG.toFixed(2),x.hit,x.maxSw.toFixed(2)].join('|'));
 // 5 後車：玩家在前面急停（同向車 TR #0 在後方 25 m、45 km/h）
 o.same=(()=>{D.openBrief(idx('free'));D.startLevel(idx('free'));X.placeSim(80,1.5,30/3.6);const T=D.TR;for(const t of T.cars){t.active=false;t.obj.visible=false;t.wait=1e9;}
  const t=T.cars[0];t.s=80-25;t.d=1.5;t.v=45/3.6;t.active=true;t.obj.visible=true;let tm=0,minG=99,hit=false;
  while(tm<8&&D.state()==='run'){D.runFrame(1/60,{thr:0,brk:1,steer:steerTo(1.5)});tm+=1/60;const g=D.sim.s-t.s-t.half-D.car().userData.dims.len/2;minG=Math.min(minG,g);if(D.sim.hitKind==='car'&&D.sim.hitVn>0.3)hit=true;}
  return{minG:+minG.toFixed(2),hit,ev:X.G22.ev.map(e=>e.kind+':'+e.react),vEnd:+(t.v*3.6).toFixed(1)};})();
 // 6 講評：越線讓對向車閃避後完成關卡 → 有統計、降一級
 o.crit=(()=>{onc({sp:60,gap:30,kmh:40,mode:'back',pv:20,backAt:1.6,T:6});const n=X.G22.ev.length;D.finish({grade:'A',title:'t',stats:[],lines:['a']});const r=D.lastResult();return{n,grade:r.grade,stats:r.stats.map(x=>x.join(':')),lines:r.lines.slice(1)};})();
 // 7 山路大雪：對向大貨車（VIS NPC），玩家停在中線上
 o.truck=(()=>{const i=idx('mtnsnow');D.openBrief(i);D.startLevel(i);D.runFrame(1/60,{thr:0,brk:1,steer:0});X.placeSim(150,-0.6,0);let tm=0,react=false,hit=false,minG=99,wall=false;const lv=D.LEVELS[i];
  while(tm<25&&D.state()==='run'){D.runFrame(1/60,{thr:0,brk:1,steer:0});tm+=1/60;const st=lv._st;const tk=st&&st.npc&&st.npc.find(n=>n.id==='t1');if(!tk||tk.hide)continue;const S=X.G22.S.get(tk);if(S&&S.ph==='react')react=true;
   minG=Math.min(minG,tk.s-D.sim.s-4.5-2.3);if(X.wallAt(tk.s,tk.d-1.25-0.05))wall=true;}
  hit=D.state()!=='run'&&/大車/.test((D.lastResult()||{}).title||'');return{react,hit,minG:+minG.toFixed(1),wall,ev:X.G22.ev.map(e=>e.kind+':'+e.react+':'+e.npc)};})();
 // 8 一般駕駛（G19）高速公路以外的對向車：雨天夜間（lv.onc）
 o.g19=(()=>{const i=idx('rain');const lv=D.LEVELS[i];if(!lv.onc||!lv.onc.length)return{skip:true};D.openBrief(i);D.startLevel(i);D.runFrame(1/60,{thr:0,brk:1,steer:0});const s0=lv.onc[0]+2;X.placeSim(s0,-1.5,0);
  let tm=0,react=false,hit=false,minG=99;while(tm<20&&D.state()==='run'){D.runFrame(1/60,{thr:0,brk:1,steer:0});tm+=1/60;const g=lv._st.g;if(!g)continue;for(const q of g.cars){if(q.v>0||!q.on)continue;const S=X.G22.S.get(q);if(S&&S.ph==='react')react=true;minG=Math.min(minG,q.s-D.sim.s-4.6);}}
  hit=D.state()!=='run';return{react,hit,minG:+minG.toFixed(1),ev:X.G22.ev.map(e=>e.kind+':'+e.react)};})();
 D.manual=false;D.openMenu();return o;});
// ---- 斷言 ----
for(const k of['dry','snow'])R[k].forEach(x=>{const tag=k+'-gap'+x.gap;
 ok('reactDelay-'+tag,x.delays.length?x.delays.every(d=>d>=0.6&&d<=1.21):((x.hit&&x.gap<x.v0*1.25)||x.minG>15),{delays:x.delays,hit:x.hit,minG:+x.minG.toFixed(1)});
 ok('outcome-'+tag,(x.mustAvoid?!x.hit:true)&&(x.cantAvoid?x.hit:true)&&(!x.hit||x.vHit<=x.kmh+0.5),{hit:x.hit,vHit:x.vHit,need:x.need,mu:x.mu,minG:+x.minG.toFixed(2),sw:+x.maxSw.toFixed(2),ev:x.ev});
 ok('road-'+tag,!x.wall&&!x.off,{wall:x.wall,off:x.off,dEnd:x.dEnd});});
ok('reduced-impact',[...R.dry,...R.snow].filter(x=>x.hit&&x.gap>x.v0*1.2+1).every(x=>x.vHit<x.kmh-3),[...R.dry,...R.snow].filter(x=>x.hit).map(x=>({gap:x.gap,mu:x.mu,vHit:x.vHit})));
ok('swerveOnDry',R.dry.some(x=>x.maxSw>0.5&&!x.hit)&&R.dry.filter(x=>x.ev.some(e=>/swerve/.test(e))).length>=2,R.dry.map(x=>x.maxSw.toFixed(2)));
ok('snowLonger',R.snow.filter(x=>x.hit).length>R.dry.filter(x=>x.hit).length,{dryHits:R.dry.filter(x=>x.hit).map(x=>x.gap),snowHits:R.snow.filter(x=>x.hit).map(x=>x.gap)});
R.back.forEach(x=>ok('recover-ttc'+x.ttc,x.ttc>=4?(!x.hit&&!x.wall&&!x.off&&Math.abs(x.dEnd+1.5)<0.1):x.react!=null&&!x.wall&&!x.off&&(x.hit||(Math.abs(x.dEnd+1.5)<0.1&&(x.ph==='idle'||x.ph==null)&&x.vEnd>5)),{react:x.react,hit:x.hit,dEnd:x.dEnd,ph:x.ph,vEnd:x.vEnd,ev:x.ev}));
ok('demoNoReact',R.demo.react==null&&R.demo.ev.length===0,R.demo);
ok('deterministic',R.rep[0]===R.rep[1],R.rep);
ok('sameDirBrake',!R.same.hit&&R.same.minG>0,R.same);   // v24：後車看得到前方停住的玩家，平順煞停（不一定要觸發緊急煞車事件）
ok('critique',R.crit.n>=1&&R.crit.grade==='B'&&R.crit.stats.some(s=>/對向車緊急閃避／煞車/.test(s))&&R.crit.lines.some(l=>/越過中央線/.test(l)),R.crit);
ok('truckReact',R.truck.react&&!R.truck.hit&&!R.truck.wall,R.truck);
ok('g19React',R.g19.skip||(R.g19.react&&!R.g19.hit),R.g19);

// ================= 高速公路匯入：主線車不在 60 m 內生成、BSM、主線車讓、只有真的硬切才撞 =================
const M=await pg.evaluate(()=>{const D=window.__dojo,X=D.g22;D.manual=true;const i=D.LEVELS.findIndex(l=>l.key==='hwy');const w=a=>{while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a;};const out=[];
 const run=(mergeAt,cut)=>{D.openBrief(i);D.startLevel(i);const lv=D.LEVELS[i];let t=0,spawnGap=null,bsmBefore=false,bsmN=0,vMin=999,hit=null,merged=false;
  while(D.state()==='run'&&t<75){const c=D.sim,g=lv._st.g;const f=D.coachPolicy();const q=g&&g.cars.find(x=>x.role==='main');
   if(q&&spawnGap==null)spawnGap=q.s-c.s;
   if(cut&&q&&q.on&&c.s>cut&&!merged){q.s=c.s-6.5;q.v=100/3.6;merged=true;}
   const go=(cut?merged:c.s>mergeAt)&&c.s<440;if(go){const a=D.posAt(c.s+(cut?5:10),-1.5);f.steer=Math.max(-1,Math.min(1,w(Math.atan2(a.x-c.x,a.z-c.z)-c.psi)*(cut?3:2)));if(c.speed*3.6<66){f.thr=0.6;f.brk=0;}}
   const b=document.getElementById('gmBsm');const bon=!!(b&&!b.hidden);if(bon)bsmN++;if(bon&&!go&&c.s<mergeAt)bsmBefore=true;
   D.runFrame(1/60,f);t+=1/60;if(q&&q.on)vMin=Math.min(vMin,q.v*3.6);
   if(!hit&&D.state()!=='run'){const o=X.G19.npc[q?q.i:0],T3=window.THREE;o.updateMatrixWorld(true);const inv=new T3.Matrix4().copy(o.matrixWorld).invert(),bb=new T3.Box3();
    o.traverse(c=>{if(!c.isMesh||!c.visible||!c.geometry)return;c.geometry.computeBoundingBox();const b=c.geometry.boundingBox.clone().applyMatrix4(new T3.Matrix4().multiplyMatrices(inv,c.matrixWorld));if(b.max.y-b.min.y<0.05)return;bb.union(b);});
    const sz=bb.getSize(new T3.Vector3()),dims=o.userData.dims;
    hit={visible:o.visible,inScene:!!o.parent,len:+sz.z.toFixed(2),dimLen:+dims.len.toFixed(2),wid:+sz.x.toFixed(2),dimWid:+dims.wid.toFixed(2),title:(D.lastResult()||{}).title};}}
  if(D.state()==='run'){/* level still running at 75 s: fine */}
  return{ev:X.G22.ev.map(e=>e.kind+':'+e.react).join(','),mergeAt,cut:!!cut,spawnGap:spawnGap==null?null:+spawnGap.toFixed(1),bsmN,bsmBefore,vMin:+vMin.toFixed(1),hit,state:D.state(),res:(D.lastResult()||{}).title};};
 for(const m of[300,330,360,390])out.push(run(m,0));out.push(run(0,330));D.openMenu();return out;});
for(const r of M.filter(x=>!x.cut))ok('merge-'+r.mergeAt,!r.ev&&r.spawnGap!=null&&r.spawnGap<=-60&&!r.hit&&r.bsmN>0&&r.vMin<99,r);
{const r=M.find(x=>x.cut);ok('merge-cutIn',r.hit&&/匯入/.test(r.hit.title||'')&&r.hit.visible&&r.hit.inScene&&Math.abs(r.hit.len-r.hit.dimLen)<0.3&&Math.abs(r.hit.wid-r.hit.dimWid)<0.4&&r.bsmN>0,r);}
// ================= 停車場：教練示範四步都完成、A =================
const PK=await pg.evaluate(()=>{const D=window.__dojo,X=D.g22;D.manual=true;const i=D.LEVELS.findIndex(l=>l.key==='park');D.openBrief(i);D.startLevel(i);const lv=D.LEVELS[i];let t=0,steps=[];
 while(D.state()==='run'&&t<300){const g=lv._st.g;if(g&&g.fuel&&g.fuel.open&&!g.fuel.done)D.g19FuelPick(D.G19_FUEL[g.fuel.step].a);D.runFrame(1/60,D.coachPolicy());t+=1/60;const P=g&&g.p22;if(P&&steps[steps.length-1]!==P.step)steps.push(P.step);}
 const r=D.lastResult();const brief=D.LEVELS[i].tips.join('')+D.LEVELS[i].short;return{steps,grade:r&&r.grade,title:r&&r.title,stats:r&&r.stats.map(x=>x.join(':')),brief,prog:null};});
ok('park-coachA',PK.grade==='A'&&PK.steps.join('')==='1234'&&PK.stats.some(s=>/完成步驟:4／4/.test(s)),PK);
ok('park-brief',/入口/.test(PK.brief)&&/5 號車位/.test(PK.brief)&&/出口/.test(PK.brief),null);
// 第 2/4 步 HUD、車位檢查（腳本：不停車衝閘門 → 違規；壓線）
const PK2=await pg.evaluate(()=>{const D=window.__dojo,X=D.g22;D.manual=true;const i=D.LEVELS.findIndex(l=>l.key==='park');D.startLevel(i);const lv=D.LEVELS[i];let t=0,prog=[];
 while(D.state()==='run'&&t<120){const g=lv._st.g;if(g&&g.fuel&&g.fuel.open&&!g.fuel.done)D.g19FuelPick(D.G19_FUEL[g.fuel.step].a);const f=D.coachPolicy();const P=g&&g.p22;
  if(P&&P.step===2&&D.sim.s>170){f.brk=0;f.thr=0.3;}   // 不停車衝過入口
  D.runFrame(1/60,f);t+=1/60;if(P){const pi=X.gProgInfo();if(pi&&!prog.includes(pi.txt))prog.push(pi.txt);}if(P&&P.step>=3&&t>5)break;}
 return{prog,viol:D.GRU.v.map(v=>v.k)};});
ok('park-gateViol',PK2.viol.includes('gate')&&PK2.prog.some(x=>/^第 2\/4 步/.test(x))&&PK2.prog.some(x=>/^第 3\/4 步/.test(x)),PK2);
// ================= 傾斜轉向：各螢幕方向往左傾都是左轉 =================
// [1.4-OPT] 修偶爾誤報：新版 Chromium 也有 DeviceOrientationEvent.requestPermission()（以前只有 iPhone Safari 有），
//   無頭瀏覽器沒授權時回 'prompt' → 遊戲當成不支援、關掉傾斜，全部 0；有授權時是非同步的（約 0.1～0.2 秒），只等 50 ms 有時還沒開始聽。
//   改成：先授權動作感應，開啟後等到真的在聽（最多 3 秒）；設定頁那一列也等到出現。
await pg.context().grantPermissions(['accelerometer','gyroscope','magnetometer']);
const TL=await pg.evaluate(async()=>{const D=window.__dojo,X=D.g22,o={};const wait=t=>new Promise(r=>setTimeout(r,t));
 let WO=0,SA=null;Object.defineProperty(window,'orientation',{get:()=>WO,configurable:true});Object.defineProperty(screen,'orientation',{get:()=>SA==null?undefined:{angle:SA,type:'x',addEventListener(){}},configurable:true});
 D.gameTiltOn();for(let i=0;i<60&&!(X.GTL.listening&&X.GTL.on);i++)await wait(50);o.listen=X.GTL.listening&&X.GTL.on;const ev=(b,g)=>window.dispatchEvent(new DeviceOrientationEvent('deviceorientation',{alpha:0,beta:b,gamma:g}));
 const left={0:[0,-20],90:[-20,0],270:[20,0],180:[0,20]};const base={0:[10,0],90:[0,0],270:[0,0],180:[10,0]};
 const one=(wo,sa,rev)=>{WO=wo;SA=sa;D.settings.tiltRev=rev?'on':'off';X.GTL.got=false;const k=((wo%360)+360)%360;ev(...base[k]);ev(base[k][0]+left[k][0],base[k][1]+left[k][1]);return +D.gameTiltSteer().toFixed(2);};
 o.win=[0,90,-90,180].map(w=>one(w,null,false));o.iosBoth=[[90,-90],[-90,90],[0,0],[180,180]].map(([w,a])=>one(w,a,false));
 delete window.orientation;Object.defineProperty(window,'orientation',{get:()=>undefined,configurable:true});o.fallback=[[0,0],[90,90],[-90,270],[180,180]].map(([w,a])=>{SA=a;D.settings.tiltRev='off';X.GTL.got=false;const k=((w%360)+360)%360;ev(...base[k]);ev(base[k][0]+left[k][0],base[k][1]+left[k][1]);return +D.gameTiltSteer().toFixed(2);});
 Object.defineProperty(window,'orientation',{get:()=>WO,configurable:true});o.rev=one(90,null,true);D.settings.tiltRev='off';ev(10,0);const g1=X.GTL.got;window.dispatchEvent(new Event('orientationchange'));o.recenter=g1&&!X.GTL.got;D.gameTiltOff();
 D.gameSettingsOpen('ctrl');const rowOK=()=>!!document.querySelector('.g22-tiltrev')&&/往左傾就是左轉|tilt left to turn left/.test(document.querySelector('.g22-tiltrev').textContent);for(let i=0;i<60&&!rowOK();i++)await wait(50);o.row=rowOK();D.gameSettingsClose();return o;});
ok('tilt-sign',TL.win.every(x=>x>0.3)&&TL.iosBoth.every(x=>x>0.3)&&TL.fallback.every(x=>x>0.3),TL);
ok('tilt-reverse',TL.rev<-0.3&&TL.row&&TL.recenter,{rev:TL.rev,row:TL.row,recenter:TL.recenter,listen:TL.listen});

// ================= 音效：切背景回來引擎聲要回來（多次 hidden→visible、suspended→interrupted→running、context 被關掉重建、來源節點 ended） =================
const AU=await pg.evaluate(async()=>{const D=window.__dojo,X=D.g22,wait=t=>new Promise(r=>setTimeout(r,t));D.manual=true;const i=D.LEVELS.findIndex(l=>l.key==='free');D.openBrief(i);D.startLevel(i);
 D.initAudio();if(!D.audio.on)D.initAudio();await wait(300);
 let H=false;Object.defineProperty(document,'hidden',{get:()=>H,configurable:true});Object.defineProperty(document,'visibilityState',{get:()=>H?'hidden':'visible',configurable:true});
 const vis=async h=>{H=h;document.dispatchEvent(new Event('visibilitychange',{bubbles:true}));await wait(350);};
 const drive=async()=>{D.resume();for(let k=0;k<200&&D.state()!=='run';k++)D.runFrame(1/60,{thr:0,brk:0,steer:0});for(let r=0;r<4;r++){for(let k=0;k<6;k++)D.runFrame(1/60,{thr:0.5,brk:0,steer:0});D.updateAudioNow();await wait(120);}
  const P=X.FXA.parts,c=D.audio.ctx;return{st:c&&c.state,same:!!P&&P.ctx===c,dead:!!(P&&P.dead),g:P?+P.eg.gain.value.toFixed(3):0,run:D.state()};};
 const o={cyc:[],r0:X.GAU22.rebuilt};o.first=await drive();
 for(let k=0;k<3;k++){await vis(true);const hid={st:D.audio.ctx.state,g:+X.FXA.parts.eg.gain.value.toFixed(3),run:D.state()};await vis(false);o.cyc.push({hid,after:await drive()});}
 // suspended → interrupted → running（iOS 中斷）
 {const AC=D.audio.ctx;let S='running';Object.defineProperty(AC,'state',{get:()=>S,configurable:true});const _r=AC.resume.bind(AC);AC.resume=()=>{S='running';return _r();};
  await vis(true);S='suspended';AC.dispatchEvent(new Event('statechange'));S='interrupted';AC.dispatchEvent(new Event('statechange'));await vis(false);S='running';AC.dispatchEvent(new Event('statechange'));await wait(300);
  o.intr={after:await drive(),rebuilt:X.GAU22.rebuilt-o.r0,why:X.GAU22.last};delete AC.state;AC.resume=_r;}
 // context 被關掉 → 重建 context；引擎節點要跟著接到新的 context（v21 的 bug：沿用舊 context 上的節點，引擎永遠沒聲）
 {const AC=D.audio.ctx;let S='closed';Object.defineProperty(AC,'state',{get:()=>S,configurable:true});await vis(true);await vis(false);AC.dispatchEvent(new Event('statechange'));await wait(400);
  o.closed={newCtx:D.audio.ctx!==AC,after:await drive()};}
 // 來源節點 ended → 看門狗重建
 {const d0=X.GAU22.dog;try{X.FXA.parts.o1.stop();}catch(e){}await wait(200);o.ended={after:await drive(),dog:X.GAU22.dog-d0};}
 D.openMenu();return o;});
ok('audio-hideResume',AU.first.g>0.02&&AU.cyc.every(c=>c.hid.run==='pause'&&c.after.st==='running'&&c.after.same&&c.after.g>0.02),AU.cyc);
ok('audio-interrupted',AU.intr.after.g>0.02&&AU.intr.after.same&&AU.intr.rebuilt>=1,AU.intr);
ok('audio-ctxRebuilt',AU.closed.newCtx&&AU.closed.after.same&&AU.closed.after.st==='running'&&AU.closed.after.g>0.02,AU.closed);
ok('audio-watchdog',AU.ended.dog>=1&&AU.ended.after.g>0.02&&!AU.ended.after.dead,AU.ended);

const pass=res.filter(x=>x[1]).length;console.log('SUMMARY',pass+'/'+res.length,'pass',res.filter(x=>!x[1]).map(x=>x[0]).join(','));
console.log('errs',JSON.stringify(errs));await br.close();})();
