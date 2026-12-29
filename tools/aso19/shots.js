// [1.9-ASO] 阿蘇截圖（引擎實拍、直拿手機）。先 python3 tools/aso19/inject.py && python3 app/mkapp.py
// 用法：flock /home/claude/wk/chromium.lock timeout 880 node tools/aso19/shots.js <tag> <off|on|ultra> [WxH] [場景,…]
// 輸出 tools/work/aso19/raw/<tag>_<場景>.png
const {open,frames}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const TAG=process.argv[2]||'x',HQV=process.argv[3]||'on',SZ=(process.argv[4]||'390x844').split('x').map(Number),DPR=+(process.env.DPR||2);
const OUT=path.join(env.WORK,'aso19','raw');fs.mkdirSync(OUT,{recursive:true});
// cam：[車的座標系 鏡頭 xyz, 看的點 xyz, fov]；+x＝車的左邊。at＝路線位置、d＝離路中心、u＝時速、t＝跑幾秒；js＝截圖前跑的式子
const SHOTS={
 town:{at:120,u:30,t:.6,ui:1},r57:{at:480,u:30,t:.6,ui:1},up1:{at:850,u:30,t:.6,ui:1},up2:{at:1060,u:30,t:.6,ui:1},up3:{at:1300,u:30,t:.6,ui:1},
 fog1:{at:1560,u:26,t:1,ui:1,hl:1},fog2:{at:1700,u:26,t:1,ui:1,hl:1},fog3:{at:1800,u:24,t:1,ui:1,hl:1},out:{at:1955,u:34,t:.6,ui:1},
 r1:{at:2050,u:38,t:.6,ui:1},r2:{at:2180,u:38,t:.6,ui:1},r3:{at:2300,u:38,t:.6,ui:1},r4:{at:2420,u:38,t:.6,ui:1},r5:{at:2520,u:38,t:.6,ui:1},r6:{at:2620,u:28,t:.6,ui:1},
 ck1:{at:2560,u:38,t:.6,ck:1,ui:1},ck2:{at:2300,u:38,t:.6,ck:1,ui:1},ck3:{at:2610,u:34,t:.6,ck:1,ui:1},lot:{at:2690,u:10,t:.6,ui:1},lot2:{at:2748,u:8,t:.8,ui:1},
 over:{at:2480,u:0,t:.2,cam:[14,22,-40,-6,0,60,56]},overl:{at:2700,u:0,t:.2,cam:[-26,30,-44,20,0,40,60]},cow:{at:2150,u:0,t:.2,cam:[2,1.7,-3,17,1.2,6,40]},cow2:{at:2310,u:0,t:.2,cam:[2.5,1.6,-3,14,1.1,5,30]}};
Object.assign(SHOTS,{fogF:{at:1716,u:24,t:1,hl:1,cam:[-3.0,1.25,8.6,.35,.75,0,44]},hero:{at:2440,u:0,t:.2,cam:[1.7,2.5,-8.2,-1.4,1.55,10,58]},hero2:{at:2520,u:0,t:.2,cam:[2.2,2.3,-7.6,-1.6,1.7,10,56]},hero3:{at:2230,u:0,t:.2,cam:[1.6,2.4,-8,-1.2,1.6,10,58]},lotH:{at:2762,u:0,t:.2,cam:[7,3.2,-14,-1,1.6,14,54]}});
Object.assign(SHOTS,{hero:{at:2448,u:0,t:.2,cam:[2.6,3.4,-12.5,-2.2,1.5,14,50]},hero2:{at:2500,u:0,t:.2,cam:[2.6,3.2,-12,-2.0,1.7,14,48]},hero3:{at:2216,u:0,t:.2,cam:[2.4,3.4,-12.5,-2.6,1.7,14,50]},lotP:{at:2700,u:9,t:45,until:'L._st.parked',cam:[7.5,2.6,-13,1.2,1.7,10,54]},lotQ:{at:2700,u:9,t:45,until:'L._st.parked',cam:[15,3.4,-19,3,2.0,16,48]},lotR:{at:2700,u:9,t:45,until:'L._st.parked',cam:[34,2.6,-24,20,2.2,10,50]}});
Object.assign(SHOTS,{hA:{at:2216,u:0,t:.2,cam:[6.6,2.7,-12,-4.6,1.4,16,50]},hB:{at:2216,u:0,t:.2,cam:[-7.6,2.5,-12,-5.0,1.6,16,52]},hC:{at:2205,u:0,t:.2,cam:[2.4,3.2,-12.5,-5.2,1.3,16,52]},hD:{at:2486,u:0,t:.2,cam:[6.4,2.9,-12,-2.6,1.5,14,52]},lotS:{at:2700,u:9,t:45,until:'L._st.parked',cam:[19,7.5,-50,4,.6,30,46]},lotT:{at:2700,u:9,t:45,until:'L._st.parked',cam:[5.6,3.0,-15,3.4,1.9,20,54]}});
Object.assign(SHOTS,{F1:{at:2482,u:0,t:.2,cam:[6.2,2.9,-12.5,-4.0,1.5,14,54]},F1b:{at:2208,u:0,t:.2,cam:[6.4,3.0,-13,-5.2,1.6,15,54]},F2:{at:1716,u:24,t:1,hl:1,cam:[-3.3,1.45,9.4,.5,.95,0,46]},F3:{at:2566,u:36,t:.8,ck:1,ui:1},F3b:{at:2516,u:36,t:.8,ck:1,ui:1},F4:{at:2700,u:9,t:45,until:'L._st.parked',cam:[17,8.2,-55,1.2,.6,30,48]},F4b:{at:2700,u:9,t:45,until:'L._st.parked',cam:[3.6,2.5,-9.8,1.6,1.5,14,58]},ped:{at:2700,u:9,t:45,until:'L._st.parked',cam:[7,1.7,20,10.5,1.2,30,30]}});
Object.assign(SHOTS,{F2:{at:1690,u:24,t:1,hl:1,cam:[-3.6,1.5,10.2,.7,1.0,0,46]},F2b:{at:1556,u:24,t:1,hl:1,cam:[-3.6,1.5,10.2,.7,1.0,0,46]},F3a:{at:2486,u:34,t:.8,ck:1,ui:1},F3c:{at:2596,u:30,t:.8,ck:1,ui:1},F4:{at:2700,u:9,t:45,until:'L._st.parked',cam:[11.2,4.3,-30,.6,1.1,30,50]},F4c:{at:2700,u:9,t:45,until:'L._st.parked',cam:[8.2,3.3,-21,1.0,1.4,30,54]},F4d:{at:2700,u:9,t:45,until:'L._st.parked',cam:[-6.5,3.0,-15,3.2,1.5,18,54]}});
Object.assign(SHOTS,{F3:SHOTS.F3a,F4:{at:2700,u:9,t:45,until:'L._st.parked',cam:[-4.9,2.5,-11.4,1.9,1.35,18,54]}});
{const PK="state!=='run'||(L._st.inT||0)>.15",f=(s,c)=>({at:s,u:24,t:1,hl:1,cam:c});Object.assign(SHOTS,{G1:f(1790,[-3.4,1.5,10.5,.6,1.1,0,46]),G2:f(1826,[-3.4,1.5,10.5,.6,1.1,0,46]),G3:f(1846,[3.6,1.6,11,-.5,1.1,0,46]),G4:f(1760,[3.6,1.6,11,-.5,1.1,0,46]),
 F4:{at:2700,u:9,t:45,until:PK,cam:[-4.4,2.5,-12.8,.7,1.25,18,54]},F4e:{at:2700,u:9,t:45,until:PK,cam:[-3.6,2.3,-11,.9,1.35,18,56]}});}
Object.assign(SHOTS,{F2:SHOTS.G4,F4:SHOTS.F4e});
Object.assign(SHOTS,JSON.parse(process.env.SHOTS||'{}'));
const ONLY=(process.argv[5]||Object.keys(SHOTS).join(',')).split(',');
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'other',tires:'summer',quality:'high',hq:HQV,car:process.env.CAR||'yaris',region:'tw'});
(async()=>{const {br,pg,errs}=await open(SZ[0],SZ[1],DPR,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.lang','${process.env.LANG2||'zh'}');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{for(const k of ONLY){const S=SHOTS[k];if(!S){console.log('沒有這個場景',k);continue;}const t0=Date.now();
  if(S.page){await pg.evaluate(async([p])=>{const D=window.__dojo,Ev=window.__ev;D.manual=true;if(p==='brief')Ev('openBrief')(D.LEVELS.findIndex(l=>l.key==='aso'));else{D.openMenu();Ev('gameMenuTab')('levels');}},[S.page]);await pg.waitForTimeout(2500);if(S.page==='brief')await pg.waitForFunction(()=>/開始駕駛|Start/.test((document.getElementById('brGo')||{}).textContent||''),null,{timeout:60000}).catch(()=>{});if(S.scroll)await pg.evaluate(y=>{for(const e of document.querySelectorAll('#brief,#brief .sheet,#brief *'))if(e.scrollHeight>e.clientHeight+40&&getComputedStyle(e).overflowY!=='visible')e.scrollTop=y;},S.scroll);await pg.waitForTimeout(500);await pg.screenshot({path:path.join(OUT,`${TAG}_${k}.png`),timeout:240000});console.log(k);continue;}
  const r=await pg.evaluate(async([S,HQV])=>{const D=window.__dojo,Ev=window.__ev;D.manual=true;D.camHook=null;Ev('visSetView')(false);if(Ev('settings.hq')!==HQV)Ev('hqSetLevel')(HQV);
   try{Ev('QL.sample=function(){}');}catch(e){}const i=D.LEVELS.findIndex(l=>l.key==='aso'),lv=D.LEVELS[i];D.startLevel(i);
   for(let n=0;n<10;n++)D.runFrame(1/60,D.coachPolicy());D.teleport(S.at,(S.u||0)/3.6);Ev('g19HlSet('+(S.hl||0)+')');const st=lv._st;if(st)for(const q of['stopT','stopCnt'])st[q]=0;
   for(let n=0;n<S.t*60;n++){D.runFrame(1/60,D.coachPolicy());if(S.until&&Ev(S.until))break;}if(S.js)Ev(S.js);
   const car=Ev('car');car.visible=true;const T=window.THREE,V=new T.Vector3(),W=new T.Vector3(),c=S.cam;if(S.ck)Ev('visSetView')(true);
   if(c)D.camHook=cam=>{car.updateMatrixWorld(true);V.set(c[0],c[1],c[2]);car.localToWorld(V);W.set(c[3],c[4],c[5]);car.localToWorld(W);cam.position.copy(V);cam.up.set(0,1,0);cam.lookAt(W);cam.fov=c[6];cam.updateProjectionMatrix();};
   
   const LK=Ev('LOOK');LK.drag=null;LK.yaw=LK.pitch=LK.ty=LK.tp=0;Ev('cam.init=false');
   for(let q=0;q<3;q++){await new Promise(r=>setTimeout(r,130));D.runFrame(1/60,D.coachPolicy());}
   await new Promise(r=>{let n=0;const f=()=>{if(++n>=14)r();else requestAnimationFrame(f);};requestAnimationFrame(f);});
   let s2=document.getElementById('__hqhide');if(!s2){s2=document.createElement('style');s2.id='__hqhide';document.head.appendChild(s2);}
   s2.textContent=S.ui?'#count{display:none!important}':'*{visibility:hidden!important}canvas{visibility:visible!important}';
   return{s:Math.round(Ev('sim.s')),d:+Ev('sim.d').toFixed(2),kmh:Math.round(D.sim.speed*3.6),st:D.state(),err:Ev('AS19.err'),nkErr:Ev('NK').err,trees:Ev('NK').trees,tri:Ev('VIS.info&&VIS.info.triangles'),calls:Ev('VIS.info&&VIS.info.calls'),far:Math.round(Ev('camera.far')),fd:+Ev('scene.fog.density').toFixed(5),lvl:Ev('hqLevel()')};},[S,HQV]);
  await pg.waitForTimeout(S.wait||900);if(S.post){await pg.evaluate(x=>window.__ev(x),S.post);await pg.waitForTimeout(600);}await frames(pg,3);await pg.screenshot({path:path.join(OUT,`${TAG}_${k}.png`),timeout:240000});await pg.evaluate(()=>{const h=document.getElementById('__hqhide');if(h)h.textContent='';window.__dojo.camHook=null;});console.log(k,JSON.stringify(r),((Date.now()-t0)/1000|0)+'s');}
 }catch(e){console.log('例外',String(e).slice(0,900));}finally{console.log('errs',JSON.stringify(errs.slice(0,8)));const lg=await pg.evaluate(()=>{try{return window.__ev("typeof ERRLOG!=='undefined'?ERRLOG.slice(-6):[]");}catch(e){return[];}}).catch(()=>[]);if(lg.length)console.log('log',JSON.stringify(lg).slice(0,900));await br.close();}})();
