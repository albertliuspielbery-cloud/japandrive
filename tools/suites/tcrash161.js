// [1.6.1-CRASH] 碰撞效果增強＋車損分區
// 用法（先 node tools/gen_pages.js && python3 app/mkapp.py）：flock /home/claude/wk/chromium.lock node tools/suites/tcrash161.js
//   PART=mat,dmg,same,drive,perf,en（預設全部）；HQS=off,on（mat／perf 跑哪些畫質）；JSON=<檔> 存數字
//   mat：各材質撞擊觸發對的效果（車＝碎片＋玻璃、護欄、雪牆＝雪粉雪塊、路邊柱子／牆、鹿＝嚴重事故提示＋倒下不飛、粒子 3 秒內消失、沒有碰撞）
//   dmg：損壞分區累積、車殼真的變形、輪子歪、駕駛中圖示、結果頁、重來／從失誤前重練／換關恢復
//   same：同一段操作 C161.off（＝改前）和開著比：關卡結果、事故原因、輕撞次數、車子位置、車流位置完全一樣（不吃遊戲亂數、不改判定）
//   drive：重損會偏、最高速 60、還開得動；沒損壞時輸入完全不變
//   perf：撞擊那一幀與前後的 CPU（runFrame＋畫面），撞擊不編譯 shader
//   rv17：交叉審查 B 的 7 點（拖回再撞、後方左右、兩側各自保留＋換畫質、重播、記憶體、練習場、撞腳踏車）；review 的車款檢查＝每台車前左、前右、後左、後右
//   steps：車殼外觀分到撞擊後幾幀做＝和一次做完逐頂點相同；state：撞完馬上進結果頁、暫停、繼續，外觀也會補完
//   en：英文頁的提示、圖示、結果頁沒有中文
const {open}=require('../hq/lib');const fs=require('fs');
const PART=(process.env.PART||'mat,dmg,same,drive,review,rv17,steps,state,perf,en').split(','),HQS=(process.env.HQS||'off,on').split(',');
const res=[];const ok=(id,cond,info)=>{res.push([id,!!cond]);console.log((cond?'PASS':'FAIL').padEnd(5),id.padEnd(30),info==null?'':JSON.stringify(info).slice(0,500));};
const SET=(lang)=>JSON.stringify({agreed:'2026-10-21.1',region:'tw',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:'off',car:'yaris',tod:'day',weather:'clear'});
const INIT=lang=>`(s=>{Math.random=function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};})(4242);if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET(lang))});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');localStorage.setItem('snowdojo.lang','${lang}');}`;
// 頁面裡共用的工具（字串，evaluate 時先跑）
const LIB=`(()=>{const D=window.__dojo,E=window.__ev,THREE=window.THREE,C=D.C161;D.manual=true;D.camHook=null;D.runFrame=E('(dt,inp)=>runFrame(dt,inp)');   /* __dojo.runFrame 是開機時的舊參照，不會經過檔尾的 [1.6.1-CRASH] 包裝（偏向、限速） */
 if(!window.__fl){window.__fl=1;E('{const _h=c161Hit;c161Hit=function(){const r=_h.apply(this,arguments);if(!window.__noFl)c161Flush();return r;};}');}   /* 車殼等外觀分到撞擊後幾幀做（c161Later）：這裡大多直接看結果 → 撞完馬上補完；分幀本身由 steps 段測 */
 const idx=k=>D.LEVELS.findIndex(l=>l.key===k),c=()=>D.sim,place=E('placeSim'),tv=E('trafficVisual'),TRo=E('TR'),hold=[],N5=E('N5');
 const start=(k,keepTr)=>{hold.length=0;D.startLevel(idx(k));E('setTimeOfDay')('day');D.runFrame(1/60,{thr:0,brk:1,steer:0});if(!keepTr)for(const t of D.TR.cars){t.active=false;t.obj.visible=false;t.wait=1e9;}};
 const run=(sec,inp,stop)=>{let t=0;while(t<sec&&D.state()==='run'){for(const h of hold){h.v=0;h.vBase=0;}D.runFrame(1/60,typeof inp==='function'?inp():inp);if(TRo.on)tv(1/60);t+=1/60;if(stop&&stop())break;}return +t.toFixed(2);};
 const vis=()=>{try{E('visNoRand')(()=>E('visFrame')());E('c161JoltRestore')();}catch(e){}};   // 鏡頭頓一下在遊戲裡畫完就還原；測試不畫，直接還原   // 和遊戲一樣在 visR 底下跑（不吃遊戲的 Math.random）   // 畫面每幀（粒子、倒下、圖示）：測試不等 rAF，直接呼叫
 const runV=(sec,inp,stop)=>{let t=0;while(t<sec&&D.state()==='run'){for(const h of hold){h.v=0;h.vBase=0;}D.runFrame(1/60,typeof inp==='function'?inp():inp);if(TRo.on)tv(1/60);vis();t+=1/60;if(stop&&stop())break;}return +t.toFixed(2);};
 const parked=(s,d,i)=>{const T=D.TR.cars[i||0];T.s=s;T.d=d;T.v=0;T.active=true;T.obj.visible=true;T.wait=0;hold.push(T);return T;};
 const NR=f=>{let g;try{g=E('cr161NR');}catch(e){g=E('cr161NR');}return g(f);};
 const live=()=>{const P=C.pts;if(!P)return 0;let n=0;for(let i=0;i<P.L.length;i++)if(P.L[i]>0)n++;return n;};
 const kinds=()=>{const P=C.pts,o={};if(!P)return o;for(let i=0;i<P.L.length;i++)if(P.L[i]>0){const k=P.K[i]+':'+P.RGB[i*3].toFixed(1);o[k]=(o[k]||0)+1;}return o;};
 const last=()=>C.log[C.log.length-1]||null;
 const top=n0=>{let b=null;for(const e of C.log.slice(-Math.max(1,C.cnt.hit-n0)))if(!b||e.tier>b.tier)b=e;return b;};   // n0 之後最重的一下
 const clr=()=>{const s0=D.L()._st;if(s0)s0.pend=null;c().crashKind='';};   // 測試安排：撞完把「等結算」拿掉，繼續撞下一下
 return {D,E,THREE,C,idx,c,place,start,run,runV,vis,parked,live,kinds,last,top,clr,N5,hold,NR};})()`;
(async()=>{const J={};
 const page=async(lang)=>open(430,932,1,{init:INIT(lang)});
 let {br,pg,errs}=await page('zh');
 try{
 if(PART.includes('mat'))for(const HQ of HQS){
  const r=await pg.evaluate(async([LIB,HQ])=>{const T=eval(LIB),{D,E,C,c,place,start,runV,parked,live,last,top,N5}=T;E('hqSetLevel')(HQ);const o={};
   const snd=()=>E('N5').sndN||0;
   // 1 追撞停著的車 18 km/h（中）
   start('free');parked(318,1.5,1);place(300,1.5,0,18/3.6);let n0=C.cnt.hit;runV(3,{thr:.1,brk:0,steer:0},()=>C.cnt.hit>n0);runV(.1,{thr:0,brk:1,steer:0});
   o.car={L:top(n0),pts:live(),z0:+C.z[0].toFixed(3),lvl:C.lvl,jolt:C.jolt.a};
   {const V=E('V21D'),im=V.deb,a=im&&im.instanceColor&&im.instanceColor.array;let mx=0;if(a)for(let i=0;i<im.count*3;i++)mx=Math.max(mx,a[i]);o.deb={n:im?im.count:0,len:a?a.length:0,need:V.debN*3,mx:+mx.toFixed(2)};}   // 碎片有顏色（不是全黑）
   // 2 護欄（bridge）
   start('bridge');let sB=null;for(let s=20;s<D.totalLen()-20;s+=2)if(D.wallAt(s,3.82)){sB=s;break;}
   place(sB+8,2.5,0.3,3);D.runFrame(1/60,{thr:0,brk:0,steer:0});const d0=c().d;D.runFrame(1/60,{thr:0,brk:0,steer:0});const sg=c().d>d0?1:-1;
   start('bridge');place(sB+8,2.6,sg*0.30,44/3.6);n0=C.cnt.hit;runV(2,{thr:.15,brk:0,steer:0},()=>C.cnt.hit>n0);runV(.1,{thr:0,brk:0,steer:0});o.rail={L:top(n0),pts:live(),zone:last()&&last().zone,sg};
   // 3 雪牆（free）
   start('free');let sS=null;for(let s=120;s<700&&sS==null;s+=4)for(const d of[3.6,4.2,4.8,5.4]){if(D.wallAt(s,d)&&E('WA').kind==='snow'){sS=s;break;}}
   place(sS-11,1.5,0.34,30/3.6);n0=C.cnt.hit;runV(2.5,{thr:.12,brk:0,steer:0},()=>C.cnt.hit>n0);runV(.1,{thr:0,brk:0,steer:0});o.snow={L:top(n0),pts:live(),z:C.z.map(v=>+v.toFixed(3))};
   // 3 秒後粒子全部消失（不會留下看得到、撞不到的東西）
   {let k=0;while(k++<400&&D.state()==='run'&&D.stats().t-(last()?last().t:0)<3.2)runV(1/60,{thr:0,brk:1,steer:0});}o.snow.after3=live();o.snow.ptsVisible=!!(C.pts&&C.pts.o.visible);o.snow.st=D.state();
   // 4 路邊柱子／牆（N5 路邊實體，時速 14：輕擦，不算事故）
   // 路邊柱子／樹／建築：N5 記成路邊實體撞擊（kind 'static'）時，用最近的盒子分材質；直接餵一筆撞擊（車開過去常先擦到路邊牆）
   o.stat=null;for(const k of['city','sapporo','karuizawa','kyoto']){start(k);E('n5StatBuild')();const S=N5.stat||[];const B=S.find(b=>b.kind==='pole'&&b.s0>60&&b.s1<D.totalLen()-60);if(!B)continue;
    const sM=(B.s0+B.s1)/2;place(sM-3,0,0,0);D.runFrame(1/60,{thr:0,brk:1,steer:0});N5.lastHit={t:D.stats().t,vn:4,kind:'static'};n0=C.cnt.hit;T.NR(()=>E('c161Hit')(14/3.6,'car',B.x,c().y+.6,B.z));T.vis();
    o.stat={lv:k,kind:B.kind,L:last(),pts:live(),hit:C.cnt.hit-n0};break;}
   // 5 鹿（abs）：嚴重事故提示、倒下（不飛：FLY 沒有這隻鹿）、沒有粒子、畫面變暗
   start('abs');const L0=D.L();runV(30,{thr:.45,brk:0,steer:0},()=>L0._st&&L0._st.deerHit);const fly0=E('FLY').length;runV(.7,{thr:0,brk:0,steer:0});
   const ban=document.getElementById('c161Ban'),dim=document.getElementById('c161Dim'),deer=E('obstacleObj');
   const up=deer?new window.THREE.Vector3(0,1,0).applyQuaternion(deer.quaternion):null;
   o.deer={L:last(),tiltAll:up?+Math.acos(Math.min(1,up.y)).toFixed(2):null,fly:fly0,fall:C.fall.length,ban:ban&&!ban.hidden,banTxt:ban&&ban.textContent,dim:dim&&!dim.hidden,pts:live(),tilt:deer?+(new window.THREE.Euler().setFromQuaternion(deer.quaternion,'YXZ').x).toFixed(2):null,
    tiltZ:deer?+(new window.THREE.Euler().setFromQuaternion(deer.quaternion,'YXZ').z).toFixed(2):null,y:deer?+(deer.position.y-deer.userData.home.y).toFixed(2):null,why:L0._st.pend&&L0._st.pend.reason};
   return o;},[LIB,HQ]);
  const t=r;J['mat_'+HQ]=t;
  ok('mat-car-'+HQ,t.car.L&&t.car.L.mat==='car'&&t.car.L.tier>=2&&t.car.pts>=4&&t.car.z0>0&&t.car.jolt>0,t.car);
  ok('mat-debris-color-'+HQ,t.deb.n>0&&t.deb.len>=t.deb.need&&t.deb.mx>0.2,t.deb);
  ok('mat-rail-'+HQ,t.rail.L&&t.rail.L.mat==='rail'&&t.rail.L.tier>=2&&t.rail.pts>=2,t.rail);
  ok('mat-snow-'+HQ,t.snow.L&&t.snow.L.mat==='snow'&&t.snow.pts>=4&&t.snow.z.every(v=>v<0.3),t.snow);
  ok('mat-gone3s-'+HQ,t.snow.after3===0&&!t.snow.ptsVisible,{after3:t.snow.after3,vis:t.snow.ptsVisible});
  ok('mat-static-'+HQ,t.stat&&t.stat.hit===1&&['pole','concrete','wood'].includes(t.stat.L.mat)&&t.stat.pts>0,t.stat);
  ok('mat-deer-'+HQ,t.deer.L&&t.deer.L.mat==='soft'&&t.deer.ban&&/嚴重事故/.test(t.deer.banTxt)&&/撞到動物/.test(t.deer.banTxt)&&t.deer.dim&&t.deer.pts===0,t.deer);
  ok('mat-deerNoFly-'+HQ,t.deer.fly===0&&t.deer.fall>=1&&Math.abs(t.deer.y)<0.05&&t.deer.tiltAll>0.6,t.deer);
 }
 if(PART.includes('dmg')){
  const r=await pg.evaluate(async(LIB)=>{const T=eval(LIB),{D,E,C,c,place,start,run,runV,parked,live}=T;E('hqSetLevel')('on');const o={};
   const P=()=>E('V21D').parts,body=()=>{const p=P();return p&&p.find(q=>q.kind==='body');};
   const maxMove=()=>{const b=body();if(!b||b.o.geometry===b.g0)return 0;const a=b.o.geometry.attributes.position.array,u=b.o.geometry.userData,g=u&&u.c161rest?u.c161rest.pos:b.g0.attributes.position.array;/* 細分過的車殼和自己的原始位置比 */let m=0;for(let i=0;i<a.length;i++)m=Math.max(m,Math.abs(a[i]-g[i]));return +m.toFixed(3);};
   const wz=()=>D.car().userData.wheels.map(w=>+w.rotation.z.toFixed(3));
   start('free');const Tc=parked(318,1.5,1);const w=D.car().userData.dims.wid,tw=Tc.obj.userData.dims.wid;
   place(300,1.5+0.55,0,24/3.6);let n0=C.cnt.hit;runV(3,{thr:.1,brk:0,steer:0},()=>C.cnt.hit>n0);runV(.1,{thr:0,brk:1,steer:0});T.clr();runV(.3,{thr:0,brk:1,steer:0});o.h1={z:C.z.map(v=>+v.toFixed(3)),lvl:C.lvl,mv:maxMove(),hud:!document.getElementById('c161Dmg').hidden};
   place(Tc.s-8,1.5+0.2,0,21/3.6);n0=C.cnt.hit;runV(3,{thr:.1,brk:0,steer:0},()=>C.cnt.hit>n0);runV(.1,{thr:0,brk:1,steer:0});T.clr();runV(.3,{thr:0,brk:1,steer:0});
   place(Tc.s-3,1.5+(w+tw)/2+0.25,-0.22,14/3.6);n0=C.cnt.hit;runV(3,{thr:.1,brk:0,steer:0},()=>C.cnt.hit>n0);runV(.1,{thr:0,brk:1,steer:0});T.clr();runV(.4,{thr:0,brk:1,steer:0});
   Tc.obj.visible=false;Tc.active=false;T.hold.length=0;T.clr();place(c().s+2,1.5,0,0);runV(1.2,{thr:0,brk:1,steer:0});o.h3st=D.state();
   const fills=[...document.querySelectorAll('#c161Dmg [data-z]')].map(e=>e.getAttribute('fill'));
   o.h3={z:C.z.map(v=>+v.toFixed(3)),lvl:C.lvl,mv:maxMove(),wz:wz(),hud:!document.getElementById('c161Dmg').hidden,fills,shape:C.cnt.shape,smoke:live()};
   o.acc=o.h3.z.reduce((a,b)=>a+b,0)>o.h1.z.reduce((a,b)=>a+b,0)+0.1;
   // 撞到嚴重 → 結果頁（自由練習：撞雪牆）
   place(c().s+5,1.5,0.55,45/3.6);run(4,{thr:.4,brk:0,steer:0});for(let i=0;i<200&&D.state()==='run';i++)run(.05,{thr:0,brk:1,steer:0});
   const rs=document.getElementById('c161Rs');o.result={state:D.state(),shown:rs&&!rs.hidden,txt:rs&&rs.textContent,lvl:C.lvl};
   // 重來：全部恢復
   start('free');o.reset={z:C.z.slice(),lvl:C.lvl,mv:maxMove(),wz:wz(),hud:!document.getElementById('c161Dmg').hidden,rsHidden:document.getElementById('c161Rs').hidden||D.state()!=='result'};
   // 從失誤前重練（課程關 bridge：撞上護欄 → 未過 → 從失誤前重練）
   start('bridge');let sB=null;for(let s=20;s<D.totalLen()-20;s+=2)if(D.wallAt(s,3.82)){sB=s;break;}
   place(sB+8,2.5,0.3,3);D.runFrame(1/60,{thr:0,brk:0,steer:0});const d0=c().d;D.runFrame(1/60,{thr:0,brk:0,steer:0});const sg=c().d>d0?1:-1;
   start('bridge');run(2,{thr:.4,brk:0,steer:0});place(sB+8,2.6,sg*0.55,60/3.6);run(3,{thr:.3,brk:0,steer:0});for(let i=0;i<100&&D.state()==='run';i++)run(.05,{thr:0,brk:1,steer:0});
   o.bridge={state:D.state(),z:C.z.map(v=>+v.toFixed(3)),lvl:C.lvl};
   try{E('startPractice')();}catch(e){o.prErr=String(e);}o.practice={z:C.z.slice(),lvl:C.lvl,mv:maxMove(),state:D.state()};
   // 換關
   start('free');parked(318,1.5,1);place(300,1.5,0,30/3.6);n0=C.cnt.hit;runV(3,{thr:.1,brk:0,steer:0},()=>C.cnt.hit>n0);const zb=C.z[0];start('under');o.nextLv={before:+zb.toFixed(3),after:C.z.slice(),mv:maxMove()};
   return o;},LIB);J.dmg=r;
  ok('dmg-zone-front',r.h1.z[0]>0.15&&r.h1.mv>0.03&&r.h1.hud,r.h1);
  ok('dmg-accumulate',r.acc&&r.h3.lvl>=2&&r.h3.mv>r.h1.mv&&r.h3.shape>=2,{h1:r.h1.z,h3:r.h3.z,lvl:r.h3.lvl,mv:r.h3.mv});
  ok('dmg-wheel',r.h3.wz.some(v=>Math.abs(v)>0.02),r.h3.wz);
  ok('dmg-hud',r.h3.hud&&r.h3.fills.some(f=>/#eb5757|#f2994a/.test(f)),r.h3.fills);
  ok('dmg-result',r.result.state==='result'&&r.result.shown&&/車損/.test(r.result.txt)&&/(中度|嚴重)/.test(r.result.txt),r.result);
  ok('dmg-reset-start',r.reset.z.every(v=>v===0)&&r.reset.lvl===0&&r.reset.mv===0&&r.reset.wz.every(v=>v===0)&&!r.reset.hud,r.reset);
  ok('dmg-reset-practice',r.bridge.lvl>0&&r.practice.z.every(v=>v===0)&&r.practice.mv===0,{b:r.bridge,p:r.practice,err:r.prErr});
  ok('dmg-reset-nextlevel',r.nextLv.before>0&&r.nextLv.after.every(v=>v===0)&&r.nextLv.mv===0,r.nextLv);
 }
 if(PART.includes('same')){
  // 同一段操作：C161.off（＝改前）vs 開著；有車流（無限雪路）＋追撞＋護欄＋鹿
  const r=await pg.evaluate(async(LIB)=>{const T=eval(LIB),{D,E,C,c,place,start,run,runV,parked}=T;E('hqSetLevel')('on');
   const mk=s=>function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
   const scen=async(off)=>{C.off=off;const o={};Math.random=mk(777);
    // a 自由練習追撞 26 km/h（事故）
    start('free');parked(318,1.5,1);place(300,1.5,0,26/3.6);runV(3,{thr:.2,brk:0,steer:0});for(let i=0;i<60&&D.state()==='run';i++)runV(.05,{thr:0,brk:1,steer:0});
    o.a={st:D.state(),gr:E('lastResult')&&E('lastResult').grade,ti:E('lastResult')&&E('lastResult').title,x:+c().x.toFixed(4),z:+c().z.toFixed(4)};
    // b 輕撞（無限雪路 6 km/h 追撞，有車流）→ 輕撞次數與之後 6 秒的車流位置
    if(typeof D.seed==='function')D.seed(20261220);start('endless',true);run(2,{thr:.3,brk:0,steer:0});const t0=D.TR.cars.find(t=>t.active&&t.dir>0);let bump=null;
    if(t0){t0.v=0;t0.vBase=0;T.hold.push(t0);place(Math.max(5,t0.s-6),t0.d,0,6/3.6);runV(2,{thr:.05,brk:0,steer:0});T.hold.length=0;runV(6,{thr:.3,brk:0,steer:0});}
    o.b={bump:E('CRX').bumpN,st:D.state(),x:+c().x.toFixed(4),z:+c().z.toFixed(4),tr:D.TR.cars.filter(t=>t.active).map(t=>+t.s.toFixed(3)).slice(0,6),r:Math.random()};
    // c 課程關 bridge 撞護欄（事故原因）
    start('bridge');let sB=null;for(let s=20;s<D.totalLen()-20;s+=2)if(D.wallAt(s,3.82)){sB=s;break;}place(sB+8,2.6,0.5,55/3.6);runV(3,{thr:.3,brk:0,steer:0});for(let i=0;i<60&&D.state()==='run';i++)runV(.05,{thr:0,brk:1,steer:0});
    o.c={st:D.state(),ti:E('lastResult')&&E('lastResult').title,gr:E('lastResult')&&E('lastResult').grade};
    // d 鹿
    start('abs');const L0=D.L();runV(30,{thr:.45,brk:0,steer:0},()=>L0._st&&L0._st.deerHit);for(let i=0;i<60&&D.state()==='run';i++)runV(.05,{thr:0,brk:0,steer:0});
    o.d={st:D.state(),ti:E('lastResult')&&E('lastResult').title,x:+c().x.toFixed(4),z:+c().z.toFixed(4)};
    C.off=false;return o;};
   const A=await scen(true),A2=await scen(true),B=await scen(false);return{A,A2,B};},LIB);J.same=r;
  for(const k of['a','b','c','d']){const det=JSON.stringify(r.A[k])===JSON.stringify(r.A2[k]);   // 改前自己跑兩次就不一樣（無限雪路有依時間的東西）→ 只比判定結果
  const pick=o=>det?o:{bump:o.bump,st:o.st,gr:o.gr,ti:o.ti};ok('same-'+k,JSON.stringify(pick(r.A[k]))===JSON.stringify(pick(r.B[k])),{det,off:r.A[k],off2:det?undefined:r.A2[k],on:r.B[k]});}
 }
 if(PART.includes('drive')){
  const r=await pg.evaluate(async(LIB)=>{const T=eval(LIB),{D,E,C,c,place,start,run}=T;const o={};   // 不切畫質（切畫質會非同步重建世界）
   start('free');o.st0=D.state();const inp={thr:0,brk:0,steer:0};const F=E('c161Drive');o.none=F(inp)===inp;
   // 直接設成嚴重（前方＋左側）
   C.acc=true;C.z=[0.9,0,0.6,0];C.fs=1;/* 事故造成的重損 */E('c161Level')();E('c161Shape')();o.lvl=C.lvl;
   const keep=thr=>()=>{const a=E('autopilot')(200);return{thr,brk:0,steer:a.steer,analog:true,steerAnalog:true};};   // 跟著車道開（重損會偏，要自己修方向）
   place(150,1.5,0,70/3.6);D.runFrame(1/60,{thr:0,brk:0,steer:0});const q1=F({thr:1,brk:0,steer:0});o.st1=D.state();o.cap70={thr:q1.thr,steer:+q1.steer.toFixed(3)};o.pull=C.drive.pull;o.cap=C.drive.cap;
   place(150,1.5,0,40/3.6);D.runFrame(1/60,{thr:0,brk:0,steer:0});const q2=F({thr:1,brk:0,steer:0});o.cap40={thr:q2.thr,steer:+q2.steer.toFixed(3)};
   // 真的開：放開方向盤 2 秒，和沒損壞的車比橫向位置（往受損的左邊偏）；全油門 5 秒的最高時速；停住後開得動
   const sev=on=>{start(o.lv||'free');if(on){C.acc=true;C.z=[0.9,0,0.6,0];C.fs=1;E('c161Level')();E('c161Shape')();}};
   const roll=on=>{sev(on);place(150,1.5,0,30/3.6);const d0=c().d;run(2,{thr:.2,brk:0,steer:0});return{dd:+(c().d-d0).toFixed(3),st:D.state()};};
   o.roll={ok:roll(false),bad:roll(true)};
   const fast=on=>{sev(on);place(400,1.5,0,52/3.6);let m=0;run(5,keep(1),()=>{m=Math.max(m,c().speed*3.6);return false;});return{max:+m.toFixed(1),st:D.state()};};
   o.lv='hwy';o.fast={ok:fast(false),bad:fast(true)};o.lv='free';
   sev(true);place(150,1.5,0,0);const s0=c().s;run(3,keep(.6));o.moved=+(c().s-s0).toFixed(1);
   // 教練示範不受影響
   const g=E('guide');g.demo=true;o.demo=F(inp)===inp;g.demo=false;
   return o;},LIB);J.drive=r;
  ok('drive-none',r.none,r);ok('drive-cap',r.lvl===3&&r.cap===60&&r.cap70.thr===0&&r.cap40.thr===1,r);ok('drive-pull',r.pull>0.01&&r.pull<0.035&&r.roll.bad.dd-r.roll.ok.dd>0.1&&r.roll.bad.st==='run',r.roll);ok('drive-vmax',r.fast.bad.max<=62&&r.fast.ok.max>r.fast.bad.max+3,r.fast);ok('drive-moves',r.moved>3,r);ok('drive-demo',r.demo,r);
 }
 if(PART.includes('review')){
  // 交叉審查：①無限雪路撞鹿拖回後鹿不站在車道上 ②側面位移場不長期累積 ③重建玩家車保留損壞 ④車頭內縮 ≤0.16 m ⑤輕擦最多中度、不偏不限速 ⑥同一幾何不重複套
  const r=await pg.evaluate(async(LIB)=>{const T=eval(LIB),{D,E,C,c,place,start,run}=T;E('hqSetLevel')('on');const o={};
   const P=()=>E('V21D').parts,body=()=>{const p=P();return p&&p.find(q=>q.kind==='body');};
   const mv=()=>{const b=body();if(!b||b.o.geometry===b.g0)return{max:0,back:0};const a=b.o.geometry.attributes.position.array,u=b.o.geometry.userData,g=u&&u.c161rest?u.c161rest.pos:b.g0.attributes.position.array;let m=0,bk=0;for(let i=0;i<a.length;i++){const d=a[i]-g[i];m=Math.max(m,Math.abs(d));if(i%3===2)bk=Math.max(bk,-d);}return{max:+m.toFixed(3),back:+bk.toFixed(3)};};
   const F=E('c161Drive'),inp={thr:0,brk:0,steer:0},hit=(kmh,x,z)=>{T.NR(()=>E('c161Hit')(kmh/3.6,'rail',x,c().y+.6,z));E('stats.t+=0.6');};
   // ⑤ 輕擦（沒有事故）重複撞同一區：最多 0.55、等級 ≤ 中度、不偏不限速
   start('free');place(150,1.5,0,0);D.runFrame(1/60,{thr:0,brk:1,steer:0});const fx=Math.sin(c().psi),fz=Math.cos(c().psi);
   for(let i=0;i<12;i++)hit(19,c().x+fx*2,c().z+fz*2);o.light={z0:+C.z[0].toFixed(3),lvl:C.lvl,acc:!!C.acc,drive:F(inp)===inp};
   c().crashKind='rail';hit(40,c().x+fx*2,c().z+fz*2);c().crashKind='';o.acc={z0:+C.z[0].toFixed(3),lvl:C.lvl,acc:!!C.acc};
   // ④ 只看這段的位移：前方 1.0 → 往車內最多 0.16 m
   start('free');place(150,1.5,0,0);D.runFrame(1/60,{thr:0,brk:1,steer:0});const cc0=E('carCorners')()[0];E('V21D.parts||hitchPPartsInit()');C.acc=true;C.fs=1;C.z=[1,0,0,0];E('c161Level')();E('c161Shape')();
   // 車殼檢查：不裂縫（原本同位置的頂點位移後還在同位置；引擎蓋邊故意的縫除外）、不翻面（三角形法線沒反過來）、沒有拉長 6 倍以上的三角形
   const geo=()=>{const b=body(),g=b.o.geometry,u=g.userData||{},R=u.c161rest,A=g.attributes.position.array,q={sub:u.c161sub||null,tri:A.length/9,added:C.subAdded||0};if(!R)return q;
    let bk=0,nan=0,W2=0,y0=1e9,y1=-1e9;for(let i=0;i<A.length;i++){if(!isFinite(A[i]))nan++;const v=R.pos[i];if(i%3===2)bk=Math.max(bk,v-A[i]);else if(i%3===0)W2=Math.max(W2,Math.abs(v));else{y0=Math.min(y0,v);y1=Math.max(y1,v);}}q.back=+bk.toFixed(3);q.nan=nan;
    const M=new Map();let crack=0;for(let i=0;i<A.length/3;i++){const k=Math.round(R.pos[i*3]*2e4)+','+Math.round(R.pos[i*3+1]*2e4)+','+Math.round(R.pos[i*3+2]*2e4),gap=R.nor&&R.nor[i*3+1]>0.48&&Math.abs(R.pos[i*3])/W2>0.53&&(R.pos[i*3+1]-y0)/(y1-y0)>0.49;
     const e=M.get(k);if(!e){M.set(k,{x:A[i*3],y:A[i*3+1],z:A[i*3+2],gap});continue;}if(gap||e.gap)continue;crack=Math.max(crack,Math.hypot(A[i*3]-e.x,A[i*3+1]-e.y,A[i*3+2]-e.z));}
    let flip=0,big=0,ar=0;const cr=(P,o)=>{const ax=P[o+3]-P[o],ay=P[o+4]-P[o+1],az=P[o+5]-P[o+2],bx=P[o+6]-P[o],by=P[o+7]-P[o+1],bz=P[o+8]-P[o+2];return[ay*bz-az*by,az*bx-ax*bz,ax*by-ay*bx];};
    for(let t=0;t<A.length/9;t++){const a=cr(R.pos,t*9),c2=cr(A,t*9),la=Math.hypot(...a),lc=Math.hypot(...c2);if(la<1e-9)continue;if((a[0]*c2[0]+a[1]*c2[1]+a[2]*c2[2])<0){flip++;ar+=lc*5e3;}if(lc>la*6)big++;}
    q.crack=+crack.toFixed(4);q.flip=flip;q.flipCm2=+ar.toFixed(1);q.stretch=big;return q;};
   const side=zn=>{const b=body(),g=b.o.geometry,R=g.userData.c161rest.pos,A=g.attributes.position.array,bb=b.g0.boundingBox,W=(bb.max.x-bb.min.x)/2;let l=0,r=0;for(let i=0;i<A.length;i+=3){if((R[i+2]>0)!==(zn===0))continue;const d=(zn?1:-1)*(A[i+2]-R[i+2]);if(R[i]>.7*W)l=Math.max(l,d);else if(R[i]<-.7*W)r=Math.max(r,d);}return[+(l*100).toFixed(1),+(r*100).toFixed(1)];};   // 左、右角各縮幾公分
   o.front=geo();o.front.cc=+(cc0-E('carCorners')()[0]).toFixed(3);
   // ⑥ 再套一次不動；幾何換掉再換回來也不重複套
   const dif=(a,b)=>{let m=0;for(let i=0;i<a.length;i++)m=Math.max(m,Math.abs(a[i]-b[i]));return m;};const b=body(),G1=b.o.geometry,s1=G1.attributes.position.array.slice();E('c161Shape')();const same1=dif(G1.attributes.position.array,s1)===0;
   const G2=b.g0.clone();b.o.geometry=G2;E('c161Shape')();const Gn=b.o.geometry;b.o.geometry=G1;E('c161Shape')();o.reapply={same1,same2:dif(G1.attributes.position.array,s1)===0,g2moved:Gn!==G2?!!(Gn.userData&&Gn.userData.c161sub):dif(G2.attributes.position.array,b.g0.attributes.position.array)>0.05};
   // ③ 重建玩家車：損壞值、等級保留，新車殼重套
   const z0=C.z.slice(),l0=C.lvl;E('rebuildPlayerCar')();o.rebuild={zSame:JSON.stringify(C.z)===JSON.stringify(z0),lvl:C.lvl,l0,mv:mv()};
   // ② 側面撞 8 次（撞擊點都不同）→ 側面快取只留在這一局，重來就清掉
   start('free');place(150,1.5,0,0);D.runFrame(1/60,{thr:0,brk:1,steer:0});const lx=Math.cos(c().psi),lz=-Math.sin(c().psi);
   for(let i=0;i<8;i++){C.zc[2]=0;C.z[2]=0;hit(15,c().x+lx*1+fx*(i*0.25-1),c().z+lz*1+fz*(i*0.25-1));}
   let n=0;if(C.sideC)for(const[,m]of C.sideC)n+=Object.keys(m).length;o.side={keys:n};start('free');o.side.after=C.sideC?C.sideC.size:0;
   // ① 無限雪路撞鹿（被推倒）→ 拖回車道：鹿藏起來，不會扶正站在車道上
   start('endless');let DEER=E('DEER');if(!DEER)DEER=E('(DEER=makeDeer(),scene.add(DEER),DEER)');if(DEER){DEER.visible=true;C.tame=1;E('launch')(DEER,3,2,3,4,DEER.position.y,Math.PI/2);const fell=C.fall.some(f=>f.o===DEER&&f.tamed);E('endlessRespawn')(D.L()._st);
    const up=new window.THREE.Vector3(0,1,0).applyQuaternion(DEER.quaternion);o.deer={fell,vis:DEER.visible,upright:up.y>0.99,fall:C.fall.length};}
   // ⑦ 每一台車（玩家可選的全部車款）都撞到底：前左、前右、後左、後右，不裂不翻，撞的那一側縮比較多
   {const st=E('settings'),car0=st.car;o.cars={};start('free');for(const t of E('Object.keys(CARS)')){try{st.car=t;E('ensurePlayerCar')();const q={};for(const[k,zn,sd]of[['fl',0,1],['fr',0,-1],['rl',1,1],['rr',1,-1]]){E('v21dReset')();E('c161Reset')('test');E('c161Prep')();E('hitchPPartsInit')();place(150,1.5,0,0);const D0=D.car().userData.dims,lz=zn?-D0.rear+.05:D0.front-.05,lx=sd*D0.wid*.3,cp=Math.cos(c().psi),sp=Math.sin(c().psi);
      const st=D.L()._st;st.pend={t0:1e9,reason:'測試'};T.NR(()=>{const wx=c().x+lx*cp+lz*sp,wz=c().z-lx*sp+lz*cp;E('c161PreSwap')(17,'car',wx,wz);E('c161Hit')(17,'car',wx,c().y+.6,wz);});st.pend=null;E('stats.t+=1');const g=geo();q[k]=[g.tri-g.added,g.added,g.flip,g.flipCm2,g.crack,...side(zn)];if(k==='fl')q.prep=C.prepMs;}o.cars[t]=q;}catch(e){o.cars[t]={err:String(e).slice(0,120)};}}
    st.car=car0;E('ensurePlayerCar')();}
   return o;},LIB);J.review=r;
  {const bad=Object.entries(r.cars).filter(([,q])=>q.err||['fl','fr','rl','rr'].some(k=>!(q[k]&&q[k][1]>0&&q[k][3]<=50&&q[k][4]<0.002&&(k[1]==='l'?q[k][5]>q[k][6]+5:q[k][6]>q[k][5]+5))));   // 翻面：車底、輪拱內側的細長小三角形合計 50 cm² 以內（看不到），不能有大片的
   console.log('車款 [原三角形,新增,翻面數,翻面 cm²,裂縫 m,左角縮 cm,右角縮 cm]',JSON.stringify(r.cars));ok('rv-all-cars',Object.keys(r.cars).length>=12&&bad.length===0,{n:Object.keys(r.cars).length,bad});}
  ok('rv-light-max-moderate',r.light.z0>0.5&&r.light.z0<=0.551&&r.light.lvl<=2&&!r.light.acc&&r.light.drive,r.light);
  ok('rv-accident-severe',r.acc.acc&&r.acc.z0>0.6,r.acc);
  ok('rv-front-retract',r.front.back>0.35&&r.front.back<=0.52&&r.front.cc>0.2,r.front);
  ok('rv-subdiv',!!r.front.sub&&r.front.added>=800&&r.front.added<=6000&&r.front.nan===0,r.front);
  ok('rv-no-crack-flip',r.front.crack<0.002&&r.front.flip===0&&r.front.stretch<20,r.front);
  ok('rv-no-reapply',r.reapply.same1&&r.reapply.same2&&r.reapply.g2moved,r.reapply);
  ok('rv-rebuild-keep',r.rebuild.zSame&&r.rebuild.lvl===r.rebuild.l0&&r.rebuild.mv.back>0.05,r.rebuild);
  ok('rv-side-cache',r.side.keys>0&&r.side.keys<=64&&r.side.after===0,r.side);
  ok('rv-endless-deer',r.deer&&r.deer.fell&&!r.deer.vis&&r.deer.fall===0,r.deer);
 }
 if(PART.includes('steps')){
  // 外觀分到撞擊後幾幀做：撞擊那一幀不做，小圖示一幀、外觀最多 5 幀補完，每幀一段；補完的每個頂點和「撞完馬上一次做完」相同；中途再撞、重播、重來都不會留半套
  const r=await pg.evaluate(async(LIB)=>{const T=eval(LIB),{D,E,C,place,start,vis}=T;const o={};const NRr=E('rng');
   const snap=()=>{const q=[];for(const p of E('c161Parts')()){const A=p.o.geometry.attributes;for(const k of['position','normal','color'])if(A[k])q.push([p.kind+'.'+k,A[k].array.slice()]);}const m=E('C161').scuff;const L=C.lamps||[];for(const l of L){const g=l.m.geometry;q.push(['lamp'+l.k,g.attributes.position.array.slice(0,g.drawRange.count*3)]);}E('car').traverse(z=>{if(z.isMesh&&z.visible&&z.userData.c161&&z.geometry.attributes.fa)q.push(['scuff',z.geometry.attributes.position.array.slice(0,z.geometry.drawRange.count*3)]);});void m;return q;};
   const dif=(a,b)=>{if(a.length!==b.length)return'數量 '+a.length+'/'+b.length;let m=0,w='';for(let i=0;i<a.length;i++){const x=a[i][1],y=b[i][1];if(a[i][0]!==b[i][0]||x.length!==y.length)return a[i][0]+' '+x.length+'/'+y.length;for(let j=0;j<x.length;j++){const d=Math.abs(x[j]-y[j]);if(d>m){m=d;w=a[i][0];}}}return[+m.toExponential(1),w];};
   const hit=(lx,lz,kmh,kind)=>{const s=D.sim,cp=Math.cos(s.psi),sp=Math.sin(s.psi),D0=D.car().userData.dims,x=lx*D0.wid*.45,z=lz>0?D0.front-.05:lz<0?-D0.rear+.05:0,st=D.L()._st,p0=st&&st.pend;if(st)st.pend={t0:1e9,reason:'測試'};s.hitVn=kmh/3.6;s.hitKind=kind||'car';s.hitX=s.x+x*cp+z*sp;s.hitZ=s.z-x*sp+z*cp;s.hitY=s.y+.6;E('DMG.R=rng(5311);V21D.R=rng(4242);V21D.U=rng(4243)');E('impactFx')();if(st)st.pend=p0||null;};
   const go=(L,flush)=>{start('free');place(150,1.5,0,0);D.runFrame(1/60,{thr:0,brk:1,steer:0});window.__noFl=!flush;const n=[];C.stepMs=null;for(const h of L){hit(...h);const q0=C.q;let k=0;while((C.q||C.uq)&&k<20){vis();k++;}n.push([q0,k]);E('stats.t+=1');}window.__noFl=false;return{n,g:snap(),ms:C.stepMs,err:C.err||0,ret:[C.retF,C.retR].map(v=>+v.toFixed(3))};};
   for(const hq of['off','on']){E('hqSetLevel')(hq);for(const[k,L]of[['前左',[[1,1,50]]],['護欄右前',[[-1,1,40,'rail']]],['後右',[[-1,-1,50]]],['右側',[[-1,0,40]]],['先前左再後右',[[1,1,50],[-1,-1,50]]]]){const a=go(L,false),b=go(L,true);o[hq+k]={n:a.n,d:dif(a.g,b.g),ms:a.ms,err:a.err+b.err,ret:a.ret.join()===b.ret.join(),nb:b.n};}}
   // 還沒補完：再撞一下、開重播、重來
   {start('free');place(150,1.5,0,0);D.runFrame(1/60,{thr:0,brk:1,steer:0});window.__noFl=true;hit(1,1,50);vis();vis();vis();vis();hit(1,1,50);let k=0;while((C.q||C.uq)&&k<20){vis();k++;}const a=snap();E('c161Shape')();o.again={k,same:dif(a,snap()),err:C.err||0};
    hit(-1,1,50);vis();const q1=C.q;E('c161Reset')('start');o.reset={q1,q:C.q||C.uq,z:Math.max(...C.z)};
    const ic=document.getElementById('c161Dmg');hit(1,1,50);const i0=ic.hidden;vis();const i1=ic.hidden;vis();const i2=ic.hidden;o.icon={i0,i1,i2};E('c161Reset')('start');vis();o.icon.after=ic.hidden;window.__noFl=false;}
   return o;},LIB);J.steps=r;
  const bad=Object.entries(r).filter(([k,v])=>k==='again'?(v.k<1||v.k>11||!Array.isArray(v.same)||v.same[0]>1e-6||v.err):k==='reset'?!(v.q1>0&&v.q===0&&v.z===0):k==='icon'?!(v.i0&&v.i1&&!v.i2&&v.after):(v.n.some(q=>q[0]!==1||q[1]<3||q[1]>7)||v.nb.some(q=>q[0]!==0)||!Array.isArray(v.d)||v.d[0]>1e-6||v.err||!v.ret));
  ok('steps-same-result',!bad.length,bad.length?Object.fromEntries(bad):r);
 }
 if(PART.includes('state')){
  // 撞完馬上進結果頁、跳出嚴重事故提示、按暫停：外觀還是要補完（主控 2026-12-23）。用遊戲自己的畫面迴圈（requestAnimationFrame → frame → visFrame），撞完等 10 張，再和 c161Shape() 一次做完比
  const r=await pg.evaluate(async(LIB)=>{const T=eval(LIB),{D,E,C,place,start,run,parked}=T;const o={};
   const snap=()=>{const q=[];for(const p of E('c161Parts')()){const A=p.o.geometry.attributes;for(const k of['position','normal','color'])if(A[k])q.push([p.kind+'.'+k,A[k].array.slice()]);}for(const l of C.lamps||[]){const g=l.m.geometry;q.push(['lamp'+l.k,g.attributes.position.array.slice(0,g.drawRange.count*3)]);}let sc=0;E('car').traverse(z=>{if(z.isMesh&&z.visible&&z.userData.c161&&z.geometry.attributes.fa){sc=z.geometry.drawRange.count;q.push(['scuff',z.geometry.attributes.position.array.slice(0,sc*3)]);}});q.sc=sc;q.lamp=(C.lamps||[]).filter(l=>l.m.geometry.drawRange.count>0).length;return q;};
   const dif=(a,b)=>{if(a.length!==b.length)return'數量 '+a.length+'/'+b.length;let m=0;for(let i=0;i<a.length;i++){const x=a[i][1],y=b[i][1];if(a[i][0]!==b[i][0]||x.length!==y.length)return a[i][0]+' '+x.length+'/'+y.length;for(let j=0;j<x.length;j++)m=Math.max(m,Math.abs(x[j]-y[j]));}return+m.toExponential(1);};
   const draws=async n=>{const f0=E('VIS.frameN');let k=0;while(E('VIS.frameN')-f0<n&&k++<600)await new Promise(q=>requestAnimationFrame(q));return E('VIS.frameN')-f0;};
   const chk=()=>{const a=snap(),q=C.q||C.uq||0,b0=a.sc,l0=a.lamp;E('c161Shape')();return{st:D.state(),q,dif:dif(a,snap()),scuff:b0,lamp:l0,z:+Math.max(...C.z).toFixed(2),err:C.err||0};};
   const hit=(kind,kmh)=>{const s=D.sim,cp=Math.cos(s.psi),sp=Math.sin(s.psi),D0=D.car().userData.dims,x=D0.wid*.4,z=D0.front-.05;s.hitVn=(kmh||50)/3.6;s.hitKind=kind;s.hitX=s.x+x*cp+z*sp;s.hitZ=s.z-x*sp+z*cp;s.hitY=s.y+.6;E('impactFx')();return C.q;};
   const go=()=>{D.manual=true;start('free');place(150,1.5,0,0);D.runFrame(1/60,{thr:0,brk:1,steer:0});};
   const res={grade:'X',title:'未過',stats:[],lines:['測試一','測試二']};window.__noFl=true;
   for(const hq of['off','on']){E('hqSetLevel')(hq);
    // 同一刻進結果頁
    go();let q0=hit('car');const pre=snap();E('finish')(res);D.manual=false;const st=D.state(),n=await draws(10);o[hq+' 撞→立刻結果頁']=Object.assign({q0,st0:st,n},chk());o[hq+' 撞→立刻結果頁'].rs=!document.getElementById('c161Rs').hidden;o[hq+' 撞→立刻結果頁'].half=dif(pre,snap());
    // 立刻暫停 → 等 → 繼續 → 等
    go();q0=hit('car');E('pause')();D.manual=false;const p1={q0,st0:D.state(),n:await draws(10)};Object.assign(p1,chk());o[hq+' 撞→立刻暫停']=p1;D.manual=true;E('resume')();const n2=await draws(10);o[hq+' 暫停後繼續']=Object.assign({q0,st0:'run',n:n2},chk());
    // 做到一半（畫了 3 張）才暫停，暫停中只畫 1 張就繼續
    go();q0=hit('car');await draws(3);const qm=C.q;E('pause')();await draws(1);E('resume')();const n3=await draws(10);o[hq+' 做到一半暫停又繼續']=Object.assign({q0,qm,st0:'run',n:n3},chk());
    // 撞到人：那一刻跳出嚴重事故提示，遊戲自己等到結算、進結果頁
    D.manual=true;go();E('pendFail')('撞到行人',[]);q0=hit('deer',50);const ban0=!C.ui.ban.hidden;await draws(1);const s0=D.state();let f2=0;while(D.state()==='run'&&f2++<600){D.runFrame(1/60,{thr:0,brk:1,steer:0});if(f2%10===0)await draws(1);}await draws(10);o[hq+' 撞到人→提示→結果頁']=Object.assign({q0,ban0,s0,st0:D.state(),n:f2},chk());
    // 真的開：時速 30 正撞停著的車，照遊戲自己的流程判失敗、進結果頁
    D.manual=true;start('free');parked(318,1.5);place(300,1.5,0,30/3.6);let fr=0;while(D.state()==='run'&&fr++<600){for(const t of T.hold){t.v=0;t.vBase=0;}D.runFrame(1/60,{thr:C.cnt&&Math.max(...C.z)>0?0:.3,brk:Math.max(...C.z)>0?1:0,steer:0});if(fr%2===0)await draws(1);}const s1=D.state();const n4=await draws(10);o[hq+' 時速30正撞→遊戲判失敗']=Object.assign({q0:1,st0:s1,n:n4},chk());
   }
   window.__noFl=false;D.manual=true;return o;},LIB);J.state=r;
  const bad=Object.entries(r).filter(([k,v])=>!(v.q0===1&&v.q===0&&typeof v.dif==='number'&&v.dif<=1e-6&&(/撞到人/.test(k)?v.ban0&&v.z>0:v.scuff>0&&v.lamp>0)&&!v.err&&(/結果頁|判失敗/.test(k)?v.st==='result':/立刻暫停/.test(k)?v.st==='pause':v.st==='run')));
  for(const k in r)console.log('  ',k,JSON.stringify(r[k]));ok('state-finish-shape',!bad.length,bad.length?Object.fromEntries(bad):{n:Object.keys(r).length});
 }
 if(PART.includes('rv17')){
  // 交叉審查 B（2026-12-22）：走 impactFx（遊戲撞擊的入口：原本的凹痕、破燈＋這段的車損）
  const r=await pg.evaluate(async(LIB)=>{const T=eval(LIB),{D,E,C,c,place,start,run,runV,vis}=T;E('hqSetLevel')('on');const o={},THREE=window.THREE;
   const tryc=async(k,f)=>{try{o[k]=await f();}catch(e){o[k]={err:String(e&&e.stack||e).slice(0,260)};}};
   const body=()=>{const p=E('V21D').parts;return p&&p.find(q=>q.kind==='body');};
   const back=()=>{const b=body();if(!b||b.o.geometry===b.g0)return{fl:0,fr:0,rl:0,rr:0};const g=b.o.geometry,u=g.userData,R=u&&u.c161rest?u.c161rest.pos:b.g0.attributes.position.array,A=g.attributes.position.array;let W=0;for(let i=0;i<R.length;i+=3)W=Math.max(W,Math.abs(R[i]));const q={fl:0,fr:0,rl:0,rr:0};
    for(let i=0;i<A.length;i+=3){const s=R[i]>.7*W?'l':R[i]<-.7*W?'r':'';if(!s)continue;const f=R[i+2]>0,d=(f?-1:1)*(A[i+2]-R[i+2]),k=(f?'f':'r')+s;q[k]=Math.max(q[k],d);}for(const k in q)q[k]=+(q[k]*100).toFixed(1);return q;};
   const hit=(lx,lz,kmh,acc)=>{const s=D.sim,cp=Math.cos(s.psi),sp=Math.sin(s.psi),D0=D.car().userData.dims,x=lx*D0.wid*.3,z=lz>0?D0.front-.05:-D0.rear+.05,st=D.L()._st,p0=st&&st.pend;if(acc==='kind')s.crashKind='rail';else if(st)st.pend={t0:1e9,reason:'測試'};s.hitVn=kmh/3.6;s.hitKind='car';s.hitX=s.x+x*cp+z*sp;s.hitZ=s.z-x*sp+z*cp;s.hitY=s.y+.6;E('impactFx')();if(st)st.pend=p0||null;if(acc==='kind')s.crashKind='';E('stats.t+=1');};
   const said=E('(()=>{const L=[];const _c=coach;coach=function(t){L.push(String(t));return _c.apply(this,arguments);};return L;})()');
   // 1 無限雪路：撞 → 拖回 → 再撞（連 3 次）：車頭縮的量＝第一次，拖回後車殼是原廠的
   await tryc('tow',()=>{start('endless');place(150,1.5,0,0);D.runFrame(1/60,{thr:0,brk:1,steer:0});const a=[],clean=[];for(let i=0;i<4;i++){hit(1,1,50);a.push(back().fl);E('endlessRespawn')(D.L()._st);const b=body();clean.push(!b||b.o.geometry===b.g0||back().fl===0);D.runFrame(1/60,{thr:0,brk:1,steer:0});}return{a,clean};});
   // 2 後方撞右／撞左；前左再前右；後右再前左；換畫質重建後左右都在
   await tryc('rear',()=>{const q={};for(const[k,sd]of[['rr',-1],['rl',1]]){start('free');place(150,1.5,0,0);hit(sd,-1,50);q[k]=back();}return q;});
   await tryc('two',()=>{const q={};for(const[k,A,B]of[['flfr',[1,1],[-1,1]],['rrfl',[-1,-1],[1,1]]]){start('free');place(150,1.5,0,0);hit(A[0],A[1],50);const h1=back();hit(B[0],B[1],50);const h2=back(),sc=(C.scuffQ||[]).slice();E('rebuildPlayerCar')();q[k]={h1,h2,re:back(),z:C.z.map(v=>+v.toFixed(2)),scuff:sc.length};}return q;});
   // 2 破燈的缺角貼圖：撞哪個角就是哪個角的燈（前左＝左頭燈、後右＝右尾燈）；車牌不被車殼蓋住由 offline.js 檢查
   await tryc('lamp',()=>{const q={};for(const[k,A]of[['fl',[1,1]],['rr',[-1,-1]]]){start('free');place(150,1.5,0,0);hit(A[0],A[1],50);q[k]=(C.lamps||[]).map(l=>({side:l.k?'l':'r',f:l.c.z1>0,b:l.c.z0<0,chip:l.m.material===C.lmat2}));}return q;});
   // 3 重播：a 輪子不歪、車殼原廠；關掉重播後照損壞重套
   await tryc('repWheel',()=>{start('bridge');run(1.5,{thr:.4,brk:0,steer:0});C.acc=true;hit(1,1,50);vis();const wz=()=>+Math.max(...D.car().userData.wheels.map(w=>Math.abs(w.rotation.z))).toFixed(3),w0=wz();run(.6,{thr:0,brk:1,steer:0});for(let i=0;i<80&&D.state()==='run';i++){D.L()._st.pend||E('pendFail')('撞上護欄',[]);run(.05,{thr:0,brk:1,steer:0});}
    const st0=D.state();E('gameRepOpen')('result');vis();vis();const w1=wz(),b1=back().fl;E('gameRepClose')();vis();return{st0,w0,rep:{w:w1,b:b1},after:{w:wz(),b:back().fl,st:D.state()}};});
   // 3 b 路線／市區關的行人：重播到撞擊那一刻才倒
   await tryc('repPed',()=>{start('citysnow');run(1.5,{thr:.2,brk:0,steer:0});vis();const n=(D.L()._st.npc||[]).find(q=>q.kind==='ped');if(!n)return{err:'沒有行人'};n.hide=false;const O=E('VIS3').objs[n.id],GR=E('GR'),rx=()=>+O.rotation.x.toFixed(2);const r0=rx(),t0=D.stats().t;n.down=1;vis();const r1=rx();run(1,{thr:0,brk:1,steer:0});vis();
    E('gameRepOpen')('result',GR.buf[0].t);n.hide=false;GR.play=false;GR.t=Math.max(GR.buf[0].t,t0-1);vis();const before=rx();GR.t=t0+.5;vis();const after=rx();const keep=!!n.down;E('gameRepClose')();vis();return{r0,r1,before,after,close:rx(),keep};});
   // 3 c 鹿（有錄進重播）：撞之前站著、撞之後側倒一次（不是轉兩倍）
   await tryc('repDeer',()=>{start('abs');const L0=D.L();runV(30,{thr:.45,brk:0,steer:0},()=>L0._st&&L0._st.deerHit);const th=D.stats().t;for(let i=0;i<200&&D.state()==='run';i++)runV(1/60,{thr:0,brk:0,steer:0});const O=E('obstacleObj'),GR=E('GR'),B=()=>GR.buf,tilt=()=>+Math.acos(Math.max(-1,Math.min(1,new THREE.Vector3(0,1,0).applyQuaternion(O.quaternion).y))).toFixed(2);const end=tilt();
    E('gameRepOpen')('result');GR.play=false;const at=t=>{GR.t=t;E('gameRepApply')(true);vis();vis();return tilt();};const before=at(Math.max(B()[0].t,th-1)),after=at(B()[B().length-1].t);E('gameRepClose')();vis();return{st:D.state(),end,before,after,close:tilt()};});
   // 5 記憶體：換車後，前一台的細分表、位移場不留；備用幾何、燈罩碎裂紋有 dispose
   await tryc('mem',()=>{const S=E('settings'),car0=S.car;start('free');place(150,1.5,0,0);hit(1,1,50);const b=body(),G=b.g0,sp=C.spare&&Object.values(C.spare).map(q=>q.g)||[],lamps=(C.lamps||[]).map(q=>q.m.geometry);let d1=0,d2=0;for(const g of sp)g.addEventListener('dispose',()=>d1++);for(const g of lamps)g.addEventListener('dispose',()=>d2++);const had=!!(C.plans&&C.plans.has(G)),k0=C.cache;
    E('c161Reset')('t');S.car='prius';E('ensurePlayerCar')();start('free');const r={had,left:!!(C.plans&&C.plans.has(G)),newCache:C.cache!==k0,sp:sp.length,d1,lamps:lamps.length,d2};S.car=car0;E('ensurePlayerCar')();return r;});
   // 6 打滑練習場累積到嚴重：不說「會偏、跑不快」（練習場不套）；一般關卡照說
   await tryc('pad',()=>{const k=D.LEVELS.find(l=>l.pad).key,q={};for(const lv of[k,'free']){start(lv);said.length=0;E('coachUntil=0');for(let i=0;i<3;i++)hit(1,1,50,'kind');q[lv===k?'pad':'free']={lvl:C.lvl,said:said.filter(t=>/跑不快/.test(t)).length};if(D.L()._st)D.L()._st.pend=null;}return q;});
   // 7 撞到誰：腳踏車、人力車＝「撞到人」；行人、小朋友＝「撞到行人」；鹿＝「撞到動物」
   await tryc('who',()=>{const q={};for(const w of['撞到腳踏車','左轉時撞到自行車','撞到人力車','撞到行人','撞到小朋友','撞到鹿了']){start('free');place(150,1.5,0,0);C.ui.banS.textContent='';/* 不自己清 C.ban：重新開始要清掉，不然第二次撞到不提示 */E('pendFail')(w,[]);const s=D.sim;s.hitVn=5;s.hitKind='deer';s.hitX=s.x+1.5*Math.sin(s.psi);s.hitZ=s.z+1.5*Math.cos(s.psi);s.hitY=s.y+.6;E('impactFx')();q[w]=C.ui.banS&&C.ui.banS.textContent;D.L()._st.pend=null;}return q;});
   return o;},LIB);J.rv17=r;const nr=(a,b,e)=>Math.abs(a-b)<=e;
  ok('rv17-tow-same',!r.tow.err&&r.tow.a[0]>25&&r.tow.a.every(v=>nr(v,r.tow.a[0],4))&&r.tow.clean.every(Boolean),r.tow);
  ok('rv17-rear-side',!r.rear.err&&r.rear.rr.rr>r.rear.rr.rl+8&&r.rear.rl.rl>r.rear.rl.rr+8,r.rear);
  ok('rv17-two-sides',!r.two.err&&r.two.flfr.h2.fl>=r.two.flfr.h1.fl-2&&r.two.flfr.h2.fr>r.two.flfr.h1.fr+8&&r.two.rrfl.h2.rr>=r.two.rrfl.h1.rr-2&&r.two.rrfl.h2.fl>25&&r.two.flfr.scuff===2&&r.two.rrfl.scuff===2,r.two);
  ok('rv17-two-rebuild',!r.two.err&&r.two.flfr.re.fl>r.two.flfr.h2.fl*.7&&r.two.flfr.re.fr>r.two.flfr.h2.fr*.7&&r.two.rrfl.re.rr>r.two.rrfl.re.rl+8&&r.two.rrfl.re.fl>r.two.rrfl.re.fr+8,r.two);
  ok('rv17-lamp-side',!r.lamp.err&&r.lamp.fl.some(l=>l.side==='l'&&l.f&&l.chip)&&r.lamp.rr.some(l=>l.side==='r'&&l.b&&l.chip)&&!r.lamp.fl.some(l=>l.side==='r'&&l.chip)&&!r.lamp.rr.some(l=>l.side==='l'&&l.chip),r.lamp);
  ok('rv17-replay-wheel',!r.repWheel.err&&r.repWheel.w0>.05&&r.repWheel.rep.w===0&&r.repWheel.rep.b===0&&r.repWheel.after.w>.05&&r.repWheel.after.b>20,r.repWheel);
  ok('rv17-replay-ped',!r.repPed.err&&r.repPed.r1<-1&&Math.abs(r.repPed.before)<.6&&r.repPed.after<-1&&r.repPed.close<-1&&r.repPed.keep,r.repPed);
  ok('rv17-replay-deer',!r.repDeer.err&&r.repDeer.end>.6&&r.repDeer.before<.3&&nr(r.repDeer.after,r.repDeer.end,.3)&&nr(r.repDeer.close,r.repDeer.end,.3),r.repDeer);
  ok('rv17-memory',!r.mem.err&&r.mem.had&&!r.mem.left&&r.mem.newCache&&r.mem.sp>0&&r.mem.d1===r.mem.sp&&r.mem.lamps>0&&r.mem.d2===r.mem.lamps,r.mem);
  ok('rv17-pad-quiet',!r.pad.err&&r.pad.pad.lvl===3&&r.pad.pad.said===0&&r.pad.free.lvl===3&&r.pad.free.said>0,r.pad);
  ok('rv17-who',!r.who.err&&['撞到腳踏車','左轉時撞到自行車','撞到人力車'].every(k=>r.who[k]==='撞到人')&&['撞到行人','撞到小朋友'].every(k=>r.who[k]==='撞到行人')&&r.who['撞到鹿了']==='撞到動物',r.who);
 }
 if(PART.includes('perf'))for(const HQ of HQS){
  // 撞擊前後每幀 CPU（runFrame＋visFrame＋render，含 gl.finish 前的提交）；C161.off 量改前；撞擊不編譯 shader
  const r=await pg.evaluate(async([LIB,HQ])=>{const T=eval(LIB),{D,E,C,c,place,start,parked}=T;E('hqSetLevel')(HQ);const R=E('renderer'),S=E('scene'),CAM=E('camera');
   const one=async(off,kmh)=>{C.off=off;C.cnt.maxMs=0;C.tmMax=null;C.subAdded=0;C.scuffN=0;start('free');parked(318,1.5,1);place(306,1.5,0,kmh/3.6);for(let i=0;i<20;i++){D.runFrame(1/60,{thr:.12,brk:0,steer:0});E('trafficVisual')(1/60);R.render(S,CAM);}
    const ft=[];let hitI=-1;const p0=R.info.programs.length;const h0=E('N5').cnt.slice(1).reduce((a,b)=>a+b,0);
    for(let i=0;i<110;i++){const t0=performance.now();for(const h of T.hold){h.v=0;h.vBase=0;}D.runFrame(1/60,{thr:.12,brk:0,steer:0});E('trafficVisual')(1/60);R.render(S,CAM);ft.push(performance.now()-t0);
     if(hitI<0&&E('N5').cnt.slice(1).reduce((a,b)=>a+b,0)>h0)hitI=i;}
    const pre=ft.slice(Math.max(0,hitI-30),hitI-1).sort((a,b)=>a-b),med=pre[pre.length>>1]||0;
    const a10=ft.slice(hitI,hitI+11).sort((a,b)=>a-b);const o={hitI,med10:+(a10[5]||0).toFixed(2),med:+med.toFixed(2),impact:+(ft[hitI]||0).toFixed(2),max10:+Math.max(...ft.slice(hitI,hitI+11)).toFixed(2),post:+(ft.slice(hitI+11,hitI+41).sort((a,b)=>a-b)[15]||0).toFixed(2),newProg:R.info.programs.length-p0,c161max:C.cnt.maxMs,addTri:C.subAdded||0,tm:C.tmMax,spare:C.cnt.spare||0,scuffTri:C.scuffN||0};C.off=false;return o;};
   const out={};for(const k of[20,30]){out['off'+k]=await one(true,k);out['on'+k]=await one(false,k);}return out;},[LIB,HQ]);J['perf_'+HQ]=r;
  for(const k of[20,30]){const a=r['off'+k],b=r['on'+k];
   ok('perf-'+HQ+'-'+k+'kmh',b.hitI>0&&b.newProg===0&&b.med10<=a.med10+6&&b.post<=a.post*1.3+3&&b.c161max<=24,{off:a,on:b});}
 }
 }finally{if(errs.length)console.log('errs',JSON.stringify(errs.slice(0,5)));const E2=errs.filter(e=>!/Failed to load resource/.test(e));ok('no-page-errors',E2.length===0,E2.slice(0,3));await br.close();}
 if(PART.includes('en')){({br,pg,errs}=await page('en'));try{
  const r=await pg.evaluate(async(LIB)=>{const T=eval(LIB),{D,E,C,c,place,start,run,runV,parked}=T;const o={};
   start('free');const Tc=parked(318,1.5,1);place(300,1.5,0,30/3.6);runV(3,{thr:.2,brk:0,steer:0});await new Promise(r=>setTimeout(r,300));
   o.hud=document.getElementById('c161Dmg').getAttribute('aria-label')+'|'+document.getElementById('c161Dmg').textContent;
   for(let i=0;i<60&&D.state()==='run';i++)run(.05,{thr:0,brk:1,steer:0});await new Promise(r=>setTimeout(r,1400));o.rs=document.getElementById('c161Rs').textContent;o.rsShown=!document.getElementById('c161Rs').hidden;
   start('abs');const L0=D.L();runV(30,{thr:.45,brk:0,steer:0},()=>L0._st&&L0._st.deerHit);runV(.3,{thr:0,brk:0,steer:0});await new Promise(r=>setTimeout(r,300));o.ban=document.getElementById('c161Ban').textContent;
   return o;},LIB);J.en=r;const han=/[\u3400-\u9fff]/;
  ok('en-text',!han.test(r.hud)&&!han.test(r.ban)&&(!r.rsShown||!han.test(r.rs))&&/Serious accident/.test(r.ban),r);
 }finally{if(errs.length)console.log('errs',JSON.stringify(errs.slice(0,5)));{const E2=errs.filter(e=>!/Failed to load resource/.test(e));ok('no-page-errors-en',E2.length===0,E2.slice(0,3));}await br.close();}}
 if(process.env.JSON)fs.writeFileSync(process.env.JSON,JSON.stringify(J,null,1));
 const f=res.filter(x=>!x[1]);console.log('SUMMARY',res.length-f.length+'/'+res.length,f.length?'FAIL: '+f.map(x=>x[0]).join(','):'');})();
