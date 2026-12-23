// v24（iPhone 實測回饋）：① 同向車看得到停在車道上的玩家 ② 對向車不過度緊張 ③ 護欄會斷 ④ 打滑練習場（不重置、3 倍大、更多冰面、標線）⑤ 每台車不同的引擎聲
const {chromium}=require('playwright-core');const fs=require('fs');
const exe=require('../lib/env').exe;
const route=async pg=>{await pg.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(require('../lib/env').three,'utf8'),contentType:'application/javascript'}));await pg.route('https://fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));};
const TF=process.env.TF||'test.html';
const res=[];const ok=(id,cond,info)=>{res.push([id,!!cond,info]);console.log((cond?'PASS':'FAIL').padEnd(5),id.padEnd(22),info==null?'':JSON.stringify(info).slice(0,700));};
const ONLY=(process.env.ONLY||'1,2,3,4,5').split(',');
(async()=>{const br=await chromium.launch({executablePath:exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});const errs=[];
const pg=await br.newPage({viewport:{width:900,height:560}});pg.on('pageerror',e=>errs.push(e.message));await route(pg);
await pg.goto('file://'+process.cwd()+'/'+TF,{timeout:900000,waitUntil:'domcontentloaded'});await pg.waitForFunction(()=>window.__bootOK&&window.__dojo&&window.__dojo.g24,null,{timeout:900000});await pg.waitForTimeout(800);
const ev=fn=>pg.evaluate(fn);
ok('version',await ev(()=>window.__dojo.GAME_VERSION==='33'||/GAME_VERSION='33'/.test(document.documentElement.innerHTML)));

// ================= ① 同向車：玩家停在車道（含壓到一部分）上，乾燥／濕／雪／冰，後車煞停或超車；物理上夠的距離 0 次追撞 =================
if(ONLY.includes('1')){
const F=await ev(()=>{const D=window.__dojo,X=D.g24,G=9.81;D.manual=true;const idx=k=>D.LEVELS.findIndex(l=>l.key===k);const out=[];
 const lvF=D.LEVELS[idx('free')],sf0=lvF.surf;
 const one=(sf,pd,kmh,k)=>{lvF.surf=()=>sf;D.openBrief(idx('free'));D.startLevel(idx('free'));D.runFrame(1/60,{thr:0,brk:1,steer:0});
  const s0=300;X.placeSim(s0,pd,0);const T=X.TR;for(const t of T.cars){t.active=false;t.obj.visible=false;t.wait=1e9;}
  const t=T.cars[0];t.g24otk=null;t.g24slow=0;t.g24wait=0;const mu=X.g22Mu(s0),aMax=Math.min(0.9*mu*G,8),v=kmh/3.6,need=v*v/(2*aMax),gap=need*k+1;if(gap>33)return null;
  const ph=D.car().userData.dims.len/2;t.s=s0-ph-t.half-gap;t.d=1.5;t.v=v;t.active=true;t.obj.visible=true;X.G24.rear.length=0;
  let tm=0,minG=99,otk=false,fail=null;
  // [1.8-TAIL] 剛被遊戲放到路上的 8 秒內被撞不算玩家的錯（例：拖回車道）；這裡是用 placeSim 假裝「自己停在車道上」，所以把寬限時間歸零
  while(tm<14&&D.state()==='run'){if(D.t18)D.t18.gr=0;D.runFrame(1/60,{thr:0,brk:1,steer:0});tm+=1/60;const g=D.sim.s-ph-t.s-t.half;if(t.active&&!t.g24otk&&Math.abs(t.d-1.5)<0.2&&g>-3)minG=Math.min(minG,g);if(t.g24otk)otk=true;if(!t.active)break;}
  if(D.state()!=='run'){const r=D.lastResult();fail=r&&r.title;}
  return{sys:'tr',sf,mu:+mu.toFixed(2),pd,kmh,k,gap:+gap.toFixed(1),need:+need.toFixed(1),minG:+minG.toFixed(2),rear:X.G24.rear.length,fail,otk,vEnd:+(t.v*3.6).toFixed(1)};};
 for(const sf of['dry','wet','snow','ice'])for(const pd of[1.5,0.9,0.3])for(const kmh of[20,30,40,50,60])for(const k of[1.25,1.8]){const r=one(sf,pd,kmh,k);if(r)out.push(r);}
 // 物理上不夠（在停車距離內急停）：冰上仍會撞
 const bc=[one('ice',1.5,30,0.35),one('snow',1.5,40,0.35)];
 lvF.surf=sf0;
 // 一般駕駛高速公路匯入的主線車（G19）、沖繩路線的主線車（v19 NPC）：玩家停在主線車道
 for(const L0 of['hwy','okinawa'])for(const sf of['dry','wet'])for(const pd of[-1.5,-0.8,-0.2]){const i=idx(L0),lv=D.LEVELS[i],s0f=lv.surf;lv.surf=()=>sf;D.openBrief(i);D.startLevel(i);D.runFrame(1/60,{thr:0,brk:1,steer:0});
  const s0=L0==='hwy'?340:900;X.placeSim(s0,pd,0);X.G24.rear.length=0;let tm=0,minG=99,seen=0,fail=null,vMax=0,sys='';
  while(tm<16&&D.state()==='run'){D.runFrame(1/60,{thr:0,brk:1,steer:0});tm+=1/60;const c=D.sim,ph=D.car().userData.dims.len/2;
   for(const Fo of X.g24FolList()){if(Fo.dir<0)continue;const ov=(Fo.hw+0.9)-Math.abs(c.d-Fo.d);if(ov<=0)continue;const g=c.s-ph-Fo.s-Fo.hl;if(g<-2)continue;seen=1;sys=Fo.sys;minG=Math.min(minG,g);vMax=Math.max(vMax,Fo.v);}}
  if(D.state()!=='run'){const r=D.lastResult();fail=r&&r.title;}const mu=X.g22Mu(s0),aMax=Math.min(0.9*mu*G,8);
  out.push({sys,L0,sf,mu:+mu.toFixed(2),pd,seen,minG:+minG.toFixed(2),rear:X.G24.rear.length,fail,gap:64,need:+((vMax*vMax)/(2*aMax)).toFixed(1)});lv.surf=s0f;}
 // 無限自駕路（夏、冬）：真的從後方跟上來的同向車（v24 RC：無限路會從後方 80～110 m 放車），教練開、看到後車 8 秒後玩家在車道上踩死煞車
 const en=[];for(const sea of['summer','winter']){try{D.g19SeasonSet(sea==='summer'?'other':'winter');}catch(e){}const i=idx('endless');D.openBrief(i);D.startLevel(i);for(let q=0;q<200&&D.state()!=='run';q++)D.runFrame(1/60,{thr:0,brk:1,steer:0});
  const TT=X.G24T;let tm=0,seen=null,behind=0,minG=99,stopG=null;X.G24.rear.length=0;const acc0=(X.st()||{}).acc||0;
  while(tm<120&&D.state()==='run'){const tl=TT.car&&TT.car.active;const f=D.coachPolicy();if(tl&&seen!=null&&tm>seen+8){f.thr=0;f.brk=1;}D.runFrame(1/60,f);tm+=1/60;
   if(tl){if(seen==null)seen=tm;const g=D.sim.s-D.car().userData.dims.len/2-TT.car.s-TT.car.half;if(g>0&&g<120)behind++;if(g>-1&&Math.abs(TT.car.d-1.5)<0.3)minG=Math.min(minG,g);if(stopG==null&&TT.car.v<0.05&&D.sim.speed<0.1&&g>-1&&g<60)stopG=+g.toFixed(2);}}
  en.push({sea,mu:+X.g22Mu(D.sim.s).toFixed(2),seen:seen&&+seen.toFixed(1),behind,minG:+minG.toFixed(2),stopG,rear:X.G24.rear.length,acc:((X.st()||{}).acc||0)-acc0,state:D.state()});}
 D.openMenu();return{out,bc,en,guardN:X.G24.guardN,otk:X.G24.otk};});
const suff=F.out.filter(x=>x.gap>=x.need+1);
ok('fol-cases>=50',suff.length>=50,{n:suff.length,all:F.out.length});
ok('fol-noRearEnd',suff.every(x=>x.rear===0&&!x.fail),suff.filter(x=>x.rear||x.fail).slice(0,6));
ok('fol-stopBehind',F.out.filter(x=>x.sys==='tr'&&!x.otk).every(x=>x.minG>=1.0),F.out.filter(x=>x.sys==='tr'&&!x.otk&&x.minG<1.0).slice(0,6));
ok('fol-surfaces',['dry','wet','snow','ice'].every(s=>suff.some(x=>x.sf===s)),[...new Set(suff.map(x=>x.sf))]);
ok('fol-partlyAcross',suff.filter(x=>x.pd===0.3||x.pd===-0.2).length>=12&&suff.filter(x=>x.pd===0.3||x.pd===-0.2).every(x=>!x.rear),suff.filter(x=>x.pd===0.3||x.pd===-0.2).length);
ok('fol-allSystems',['tr','g19','npc'].every(s=>F.out.some(x=>x.sys===s&&x.seen!==0)),[...new Set(F.out.map(x=>x.sys))]);
ok('fol-overtake',F.out.some(x=>x.otk&&x.pd===1.5)&&F.out.filter(x=>x.pd===0.3).every(x=>!x.otk),{otk:F.otk,n:F.out.filter(x=>x.otk).length});
ok('fol-brakeCheckPhysics',F.bc.filter(Boolean).every(x=>/被後車追撞/.test(x.fail||'')),F.bc);
ok('fol-endless',F.en.every(x=>x.seen!=null&&x.behind>60&&x.stopG!=null&&x.rear===0&&x.acc===0&&x.state==='run'),F.en);
}

// ================= ② 對向車：只有真的侵入（重疊 > 0.3 m）且 TTC 短才反應；正常會車沒有喇叭、閃避、閃燈 =================
if(ONLY.includes('2')){
const O=await ev(()=>{const D=window.__dojo,X=D.g24,G=9.81;D.manual=true;const idx=k=>D.LEVELS.findIndex(l=>l.key===k);
 function onc(o){D.openBrief(idx('free'));D.startLevel(idx('free'));D.runFrame(1/60,{thr:0,brk:1,steer:0});
  X.placeSim(o.sp,o.pd,0);const T=X.TR;for(const t of T.cars){t.active=false;t.obj.visible=false;t.wait=1e9;}
  const t=T.cars[2],D0=t.obj.userData.dims;t.s=o.sp+o.gap+t.half+D.car().userData.dims.len/2;t.d=-1.5;t.v=o.kmh/3.6;t.vBase=t.v;t.active=true;t.obj.visible=true;
  const out={pd:o.pd,gap:o.gap,mu:+X.g22Mu(t.s).toFixed(2),maxSw:0,maxVd:0,hit:false,flash:false,react:null,gapAtReact:null};let tm=0,prevD=t.d;
  while(tm<(o.T||10)&&D.state()==='run'){D.runFrame(1/60,{thr:0,brk:1,steer:0});tm+=1/60;const S=X.G22.S.get(t);
   out.maxSw=Math.max(out.maxSw,Math.abs(t.d+1.5));out.maxVd=Math.max(out.maxVd,Math.abs(t.d-prevD)*60);prevD=t.d;if(S&&S.flash)out.flash=true;
   const g=t.s-D.sim.s-D.car().userData.dims.len/2-t.half;if(S&&S.ph==='react'&&out.react==null){out.react=+tm.toFixed(2);out.gapAtReact=+g.toFixed(1);}
   if(D.sim.hitKind==='car'&&D.sim.hitVn>0.3&&g<1.5)out.hit=true;if(!t.active)break;}
  out.ev=X.G22.ev.map(e=>({k:e.kind,r:e.react,horn:e.horn,ttc:e.ttc,ov:e.ov,hit:e.hit}));out.state=D.state();out.dEnd=+t.d.toFixed(2);return out;}
 const o={};
 o.close=[1.5,0.9].map(pd=>onc({sp:60,pd,gap:40,kmh:50}));              // 完全在自己車道內的會車（車身右緣在中線上或左邊）
 o.slight=[0.5,0.3,0.2].map(pd=>onc({sp:60,pd,gap:40,kmh:50}));        // 稍微壓到中線（和對向車重疊 ≤ 0.3 m）：不按喇叭、不閃燈，對向車只往左讓一點
 o.enc=[[-1.5,60],[-0.6,60],[-1.5,30],[-1.5,14],[-1.5,8]].map(([pd,gap])=>onc({sp:60,pd,gap,kmh:40}));
 o.snow=onc({sp:850,pd:-1.5,gap:60,kmh:40});o.snowClose=onc({sp:850,pd:-1.5,gap:8,kmh:40});
 D.openMenu();return o;});
const fine=[...O.close,...O.slight];
ok('onc-closePassQuiet',fine.every(x=>x.ev.length===0&&!x.flash&&!x.hit),fine.map(x=>({pd:x.pd,ev:x.ev.length,flash:x.flash,sw:+x.maxSw.toFixed(2)})));
ok('onc-noSwerveInLane',O.close.every(x=>x.maxSw<=0.02)&&O.slight.every(x=>x.maxSw<=0.6&&Math.abs(x.dEnd+1.5)<0.6),fine.map(x=>[x.pd,+x.maxSw.toFixed(2),x.dEnd]));
ok('onc-encroachReacts',O.enc.every(x=>x.ev.length>=1||(x.gap<10&&x.hit)),O.enc.map(x=>[x.gap,x.hit,x.ev]));
ok('onc-ttcGate',O.enc.filter(x=>x.gap>=30).every(x=>x.gapAtReact!=null&&x.ev[0].ttc<=3.2),O.enc.map(x=>({gap:x.gap,gr:x.gapAtReact,ev:x.ev[0]})));
ok('onc-smallSmoothSwerve',[...O.enc,O.snow].every(x=>x.maxSw<=1.25&&x.maxVd<=1.75),[...O.enc,O.snow].map(x=>[+x.maxSw.toFixed(2),+x.maxVd.toFixed(2)]));
ok('onc-hornRare',O.enc.filter(x=>x.gap>=30).every(x=>x.ev.every(e=>!e.horn))&&O.enc.some(x=>x.gap===14&&x.ev.some(e=>e.horn)),O.enc.map(x=>x.ev.map(e=>e.horn)));
ok('onc-unavoidableHits',O.snowClose.hit&&!O.snow.hit,{close:O.snowClose.hit,far:O.snow.hit,ttc:O.snow.ev[0]&&O.snow.ev[0].ttc});
ok('onc-snowEarlier',O.snow.ev[0]&&O.snow.gapAtReact>O.enc[0].gapAtReact,{snow:O.snow,dry:O.enc[0].gapAtReact});
}

// ================= ③ 護欄：≥25 km/h 法向撞上會斷、車子穿過、記事故；低於門檻維持護欄；__v24rail 事件、重來清空 =================
if(ONLY.includes('3')){
const R=await ev(()=>{const D=window.__dojo,X=D.g24;D.manual=true;const idx=k=>D.LEVELS.findIndex(l=>l.key===k);const o={cb:[]};
 window.__v24rail.on((type,e)=>o.cb.push(type+(e?':'+e.side:'')));
 const run=(key,s,d,kmh,dpsi)=>{const i=idx(key);D.openBrief(i);D.startLevel(i);D.runFrame(1/60,{thr:0,brk:0,steer:0});X.placeSim(s,d,kmh/3.6,dpsi);let tm=0,maxD=0,minD=0;
  while(tm<4&&D.state()==='run'){D.runFrame(1/60,{thr:0.15,brk:0,steer:0});tm+=1/60;maxD=Math.max(maxD,D.sim.d);minD=Math.min(minD,D.sim.d);}
  const r=D.lastResult();return{key,kmh,ev:window.__v24rail.list(),state:D.state(),title:r&&D.state()!=='run'?r.title:null,lines:r&&r.lines?r.lines.slice(0,2):null,maxD:+maxD.toFixed(2),minD:+minD.toFixed(2),wall:X.wallAt(D.sim.s,D.sim.d)};};
 const lv=D.LEVELS[idx('bridge')];const BR=D.BR||null;
 // 橋：找有護欄的位置
 let sB=null;{const i=idx('bridge');D.openBrief(i);D.startLevel(i);for(let s=50;s<1500;s+=5){const w=X.wallAt(s,4.2);if(w&&w.kind==='rail'){sB=s+30;break;}}}
 o.sB=sB;
 o.hi=run('bridge',sB,1.5,70,0.55);o.cb0=o.cb.slice();
 o.mid=run('bridge',sB,1.5,40,0.6);   // v24.2：護欄法向 20 km/h 以上才算撞上（40／0.45 現在只是擦到）
 o.lo=run('bridge',sB,1.5,18,0.3);
 o.afterRestart=window.__v24rail.list().length;
 // 高速公路中央分隔的護欄（右側）
 let sH=null;{const i=idx('hwy');D.openBrief(i);D.startLevel(i);for(let s=500;s<1500;s+=10){const w=X.wallAt(s,-6);if(w&&w.kind==='rail'){sH=s;break;}}}
 o.sH=sH;o.hwy=sH!=null?run('hwy',sH,-1.5,90,-0.4):null;
 D.openMenu();o.menu=window.__v24rail.list().length;return o;});
ok('rail-break',R.hi.ev.length===1&&R.hi.ev[0].impact>=25&&R.hi.ev[0].side===1&&R.hi.maxD>R.hi.ev[0].d+0.8,R.hi);
ok('rail-accident',/撞斷護欄/.test(R.hi.title||'')&&R.hi.lines&&/護欄被撞斷/.test(R.hi.lines.join('')),{t:R.hi.title,l:R.hi.lines});
ok('rail-api',R.cb0.includes('break:1')&&typeof R.hi.ev[0].s==='number'&&'impact' in R.hi.ev[0]&&'side' in R.hi.ev[0],R.cb0);
ok('rail-belowNoBreak',R.mid.ev.length===0&&R.lo.ev.length===0&&R.mid.maxD<4.6&&R.lo.maxD<4.6,{mid:[R.mid.title,R.mid.maxD,R.mid.ev.length],lo:[R.lo.title,R.lo.maxD,R.lo.state]});
ok('rail-midCrash',/護欄/.test(R.mid.title||'')&&!/撞斷/.test(R.mid.title||''),R.mid.title);
ok('rail-resetOnRestart',R.cb.includes('reset')&&R.mid.ev.length===0&&R.menu===0,R.cb);
ok('rail-hwyMedian',R.hwy&&R.hwy.ev.length===1&&R.hwy.ev[0].side===-1&&/撞斷護欄/.test(R.hwy.title||''),R.hwy&&{ev:R.hwy.ev,t:R.hwy.title,minD:R.hwy.minD});
}

// ================= ④ 打滑練習場 =================
if(ONLY.includes('4')){
const PD=await ev(async()=>{const D=window.__dojo,X=D.g24;D.manual=true;const idx=k=>D.LEVELS.findIndex(l=>l.key==='pad');const i=idx();const o={};
 const V=window.__v24pad;o.size=V.size;const cnt={snow:0,mixed:0,ice:0,mirror:0};let n=0;for(let s=12;s<358;s+=2)for(let d=-118;d<118;d+=2){cnt[X.padIceSurf(s,d)]++;n++;}for(const k in cnt)cnt[k]=+(cnt[k]/n).toFixed(3);o.surf=cnt;
 D.openBrief(i);D.startLevel(i);D.runFrame(1/60,{thr:0,brk:0,steer:0});o.cones=X.PADC.length;o.ringOnIce=X.PADC.slice(0,24).every(c=>X.padIceSurf(c.obj.position.z,c.obj.position.x)==='ice');
 o.slalom=X.PADC.slice(24).map(c=>X.padIceSurf(c.obj.position.z,c.obj.position.x));
 // 地上的標線：藍色圓、紅色蛇行線
 {const T=X.padTex();const lv=X.lv();const cv=lv._iceTex.map.image,g=cv.getContext('2d'),im=g.getImageData(0,0,cv.width,cv.height).data;let blue=0,red=0;for(let p=0;p<im.length;p+=4){const r=im[p],gg=im[p+1],b=im[p+2];if(b>r+60&&b>gg+30)blue++;if(r>gg+60&&r>b+60)red++;}o.tex={W:cv.width,H:cv.height,blue,red};}
 const st=()=>X.st(),c=()=>D.sim;
 // 打轉：不重置、不結束（位置連續）
 X.placeSim(150,0,45/3.6,0);let tm=0,jump=0,px=c().x,pz=c().z;c().r=3.2;c().rearMul=0.2;c().rearMulT=1.5;let spun=false;
 while(tm<8){D.runFrame(1/60,{thr:0.6,brk:0,steer:1});tm+=1/60;const dx=Math.hypot(c().x-px,c().z-pz);jump=Math.max(jump,dx);px=c().x;pz=c().z;if(Math.abs(c().beta)>1.2)spun=true;}
 o.spin={spun,state:D.state(),jump:+jump.toFixed(2),resetN:st().resetN||0,spinN:st().spinN||0,att:(st().att||[]).map(a=>a.why)};
 // 撞牆：1 秒後拉回安全位置
 X.placeSim(200,104,50/3.6,1.2);tm=0;let wall0=st().wallN;while(tm<5&&D.state()==='run'){D.runFrame(1/60,{thr:0.3,brk:0,steer:0});tm+=1/60;}
 o.wall={wallN:st().wallN-wall0,resetN:st().resetN||0,x:+c().x.toFixed(1),z:+c().z.toFixed(1),speed:+c().speed.toFixed(2),state:D.state()};
 // 卡住約 2 秒：拉回（v24.2 起；舊版 12 秒）
 X.placeSim(355.5,0,0.5,0);const r0=st().resetN||0;tm=0;while(tm<14&&D.state()==='run'){D.runFrame(1/60,{thr:0.6,brk:0,steer:0});tm+=1/60;}
 o.stuck={resetN:(st().resetN||0)-r0,z:+c().z.toFixed(1),state:D.state()};
 // 三種練習都還在：甩尾救援（教練示範）、繞圈、緊急閃避
 D.padMode?D.padMode(1):null;X.placeSim(120,10,35/3.6,0);const st1=st();st1.demoNext=true;st1.kickReq=true;tm=0;while(tm<12){D.runFrame(1/60,{thr:0.25,brk:0,steer:0});tm+=1/60;if((st1.demoLog||[]).length)break;}
 o.kick={demo:(st1.demoLog||[]).length,mode:st1.mode};
 D.openMenu();D.openBrief(i);D.startLevel(i);D.runFrame(1/60,{thr:0,brk:0,steer:0});const s3=st();s3.mode=3;X.placeSim(60,0,32/3.6,0);s3.avForce=true;tm=0;while(tm<10){D.runFrame(1/60,{thr:0.1,brk:s3.av?1:0,steer:0});tm+=1/60;if(s3.avN)break;}
 o.avoid={avN:s3.avN,mode:s3.mode};
 const s2=st();s2.mode=2;X.placeSim(X.PAD_RING.s-24,X.PAD_RING.d,6,Math.PI/2);tm=0;while(tm<14){const dx=c().x-X.PAD_RING.d,dz=c().z-X.PAD_RING.s,r=Math.hypot(dx,dz);D.runFrame(1/60,{thr:c().speed<6?0.3:0,brk:0,steer:Math.max(-1,Math.min(1,0.35+(r-24)*0.08))});tm+=1/60;}
 o.circle={lap:+Math.abs(s2.lapAcc||0).toFixed(2)};
 D.padFinish();const r=D.lastResult();o.finish={title:r&&r.title,stats:r&&r.stats.length};D.openMenu();return o;});
ok('pad-3x',PD.size.area>=3*140*200*0.98,PD.size);
ok('pad-surfMix',PD.surf.snow>0.25&&PD.surf.mixed>0.05&&PD.surf.ice>0.12&&PD.surf.mirror>0.03,PD.surf);
ok('pad-coneRingSlalom',PD.cones===34&&PD.ringOnIce&&PD.slalom.length===10,{n:PD.cones,ring:PD.ringOnIce,sl:PD.slalom});
ok('pad-markings',PD.tex.blue>400&&PD.tex.red>400,PD.tex);
ok('pad-spinNoReset',PD.spin.spun&&PD.spin.state==='run'&&PD.spin.jump<1.2&&PD.spin.resetN===0,PD.spin);
ok('pad-wallReset',PD.wall.wallN===1&&PD.wall.resetN>=1&&PD.wall.state==='run'&&Math.abs(PD.wall.x)<=108.1,PD.wall);
ok('pad-stuckReset',PD.stuck.resetN>=1&&PD.stuck.state==='run'&&PD.stuck.z<=348.1,PD.stuck);
ok('pad-drills',PD.kick.demo>=1&&PD.avoid.avN>=1&&PD.circle.lap>0.5,{kick:PD.kick,avoid:PD.avoid,circle:PD.circle});
ok('pad-finish',PD.finish.title==='打滑練習場成績',PD.finish);
}

// ================= ⑤ 引擎聲：12 台車對應 7 種聲音；音色參數不同；油電低速熄火；柴油怠速喀啦聲；重建時新節點跟著重建 =================
if(ONLY.includes('5')){
const AU=await ev(async()=>{const D=window.__dojo,X=D.g24,X2=D.g22,wait=t=>new Promise(r=>setTimeout(r,t));D.manual=true;const i=D.LEVELS.findIndex(l=>l.key==='free');const o={cars:{}};
 D.openBrief(i);D.startLevel(i);D.initAudio();if(!D.audio.on)D.initAudio();await wait(300);
 const step=async(n,f,ms)=>{for(let k=0;k<n;k++){D.runFrame(1/60,f);if(k%6===0)D.updateAudioNow();}D.updateAudioNow();await wait(ms||150);D.updateAudioNow();};
 const keys=['kei','yaris','fit','aqua','prius','forester','freed','sienta','noah','serena','alphard','hiace'];
 for(const k of keys){X.setCar(k);D.resume&&D.resume();for(let q=0;q<60&&D.state()!=='run';q++)D.runFrame(1/60,{thr:0,brk:1,steer:0});X.placeSim(300,1.5,0);D.sim.gear='D';await step(90,{thr:0,brk:0,steer:0},250);
  const P=X.FXA.parts,a={prof:X.g24Prof(),ok:!!(P&&P.g24ok),idleF:+X.G24A.f0.toFixed(1),clat:+P.g24cg.gain.value.toFixed(4),lump:+P.g24lfd.gain.value.toFixed(3),drive:+P.g24dg.gain.value.toFixed(3)};
  X.placeSim(300,1.5,50/3.6);D.sim.gear='D';await step(30,{thr:0.3,brk:0,steer:0},200);a.f50=+X.G24A.f0.toFixed(1);a.rpm50=Math.round(X.G24A.tgt);a.dbg=[X.G24A.thr,+X.G24A.v.toFixed(1),D.state(),D.sim.gear];
  if(a.prof==='hybrid'){X.placeSim(300,1.5,15/3.6);D.sim.gear='D';await step(150,{thr:0.1,brk:0,steer:0},400);a.lowOn=X.G24A.engOn;a.lowEng=+P.eg.gain.value.toFixed(4);a.lowEv=+P.g24evg.gain.value.toFixed(4);
   await step(60,{thr:0.9,brk:0,steer:0},400);a.hiOn=X.G24A.engOn;a.hiEng=+P.eg.gain.value.toFixed(4);}
  o.cars[k]=a;}
 // v22 的重建／淡出／看門狗：新節點一起處理
 const P0=X.FXA.parts;X2.gLoopRebuild(D.audio.ctx,'t35');const P1=X.FXA.parts;o.rebuild={newParts:P1!==P0,ok:!!P1.g24ok,same:P1.ctx===D.audio.ctx};
 try{P1.g24lfo.stop();}catch(e){}await wait(200);await step(10,{thr:0.4,brk:0,steer:0},200);o.watch={dead:!!X.FXA.parts.dead,ok:!!X.FXA.parts.g24ok,newParts:X.FXA.parts!==P1};
 o.loopG=['g24evg','g24cg'].every(k=>D.g22&&true);
 D.openMenu();X.setCar('yaris');return o;});
const C=AU.cars,profs=new Set(Object.values(C).map(a=>a.prof));
ok('snd-allMapped',Object.keys(C).length===12&&Object.values(C).every(a=>a.ok)&&profs.size===7,{profs:[...profs],map:Object.fromEntries(Object.entries(C).map(([k,a])=>[k,a.prof]))});
ok('snd-timbreDiffers',new Set(Object.values(C).map(a=>a.f50)).size>=6&&C.kei.rpm50>C.yaris.rpm50&&C.hiace.rpm50<C.yaris.rpm50&&C.alphard.rpm50<C.noah.rpm50,Object.fromEntries(Object.entries(C).map(([k,a])=>[k,[a.idleF,a.f50,a.rpm50]])));
ok('snd-dieselClatter',C.hiace.clat>0.02&&Object.entries(C).filter(([k])=>k!=='hiace').every(([k,a])=>a.clat<0.005),{hiace:C.hiace.clat,kei:C.kei.clat});
ok('snd-boxerLumpy',C.forester.lump>0.3&&C.alphard.lump<0.05,{forester:C.forester.lump,v6:C.alphard.lump});
ok('snd-keiBuzzy',C.kei.drive>C.alphard.drive&&C.kei.drive>C.prius.drive,{kei:C.kei.drive,v6:C.alphard.drive});
/* [1.3-SND] 油電低速的馬達聲刻意改小（約剩 1/6，使用者回饋「電動車嗡的聲音太大」）：門檻 0.003 → 0.0002（還聽得到、但很小） */ok('snd-hybridCutsInOut',['aqua','prius'].every(k=>C[k].lowOn===false&&C[k].lowEv>0.0002&&C[k].lowEng<C[k].hiEng*0.3&&C[k].hiOn===true),{aqua:C.aqua,prius:C.prius});
ok('snd-rebuildCovers',AU.rebuild.newParts&&AU.rebuild.ok&&AU.rebuild.same&&AU.watch.ok,{r:AU.rebuild,w:AU.watch});
}
ok('noPageErrors',errs.length===0,errs.slice(0,5));
await br.close();
const pass=res.filter(x=>x[1]).length;console.log('SUMMARY',pass+'/'+res.length,'pass',res.filter(x=>!x[1]).map(x=>x[0]).join(','));})();
