// [1.2-deer] 擬真鹿近拍（直拿 430×932）：flock /home/claude/wk/chromium.lock timeout 900 node tools/deer/shots.js <tag> <ultra|on|off> [場景]
// 輸出 tools/work/deer/<tag>_<場景>.png
// 用法：flock /home/claude/wk/chromium.lock timeout 900 node tools/n4/shots.js <tag> <on|ultra|off> [場景,…]
//   APP_HTML=<main 打包的 index.html> 拍改前。輸出 tools/work/N4/raw/<tag>_<hq>_<場景>.png
const {open,frames}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const TAG=process.argv[2]||'x',HQV=process.argv[3]||'on',DPR=+(process.env.DPR||2);
const OUT=path.join(env.WORK,'deer');fs.mkdirSync(OUT,{recursive:true});
// 每個場景：lv 關卡、tod、wx 天氣、s 車子位置、pre 開車幀數、setup（頁面內執行，回傳鏡頭設定）
const SHOTS={
 night:{lv:'abs',tod:'night',wx:'light',s:100,setup:`trig(152);camObj(OB(),[4.4,1.5,1.3],[0,1.35,.3],46);`},
 day:{lv:'abs',tod:'day',wx:'light',s:100,setup:`trig();camObj(OB(),[4.4,1.5,1.3],[0,1.35,.3],46);`},
 nightcar:{lv:'abs',tod:'night',wx:'light',s:100,setup:`trig(152);camCar([0,1.15,-.2],[0,1.0,25],30);`},
 side:{lv:'abs',tod:'day',wx:'light',s:100,setup:`trig();camObj(OB(),[4.2,1.2,-.4],[0,1.05,0],34);`},
};
const ONLY=(process.argv[4]||Object.keys(SHOTS).join(',')).split(',');
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:HQV,car:'yaris'});
const HELP=`var D=window.__dojo,E=window.__ev,THREE=window.THREE;var rf=n=>new Promise(r=>{let k=0;var f=()=>{if(++k>=n)r();else requestAnimationFrame(f);};requestAnimationFrame(f);});
 var OB=()=>E('obstacleObj');var V3=id=>E('VIS3').objs[id];
 var trig=(back)=>{D.teleport(130,E('sim.d')||0);for(let n=0;n<3;n++)D.runFrame(1/60,D.coachPolicy());D.teleport(back||100,E('sim.d')||0);D.runFrame(1/60,D.coachPolicy());};
 var placeS=(o,s,d,dh)=>{const p=E('posAt')(s,d);o.position.set(p.x,p.y,p.z);o.rotation.set(0,p.h+(dh||0),0);o.visible=true;return p;};
 var V=new THREE.Vector3(),T=new THREE.Vector3();
 var camObj=(o,c,t,fov)=>{D.camHook=cam=>{o.updateMatrixWorld(true);V.set(...c);o.localToWorld(V);T.set(...t);o.localToWorld(T);cam.position.copy(V);cam.up.set(0,1,0);cam.lookAt(T);cam.fov=fov;cam.updateProjectionMatrix();};};
 var camCar=(c,t,fov)=>camObj(E('car'),c,t,fov);
 var ani=(type,p,h,anim)=>window.__v23animal.spawn(type,{x:p.x,y:p.y,z:p.z,h,anim});
 var crossers=(types,ds)=>{const s0=E('sim.s');types.forEach((t,i)=>{const s=s0+ds+(i%2)*1.3,d=-3.2+i*1.35,p=E('posAt')(s,d);window.__v23ped.spawn(t,{x:p.x,y:p.y,z:p.z,h:p.h+(i%2?Math.PI/2:-Math.PI/2),anim:'walk'});});};`;
(async()=>{const {br,pg,errs}=await open(430,932,DPR,{init:`window.__seed=s=>{Math.random=function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};window.__seed(777);if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{for(const k of ONLY){const S=SHOTS[k];if(!S)continue;const t0=Date.now();try{
  const r=await pg.evaluate(async([S,HQV,HELP])=>{eval(HELP);
   const st=E('settings');st.weather=S.wx;st.tod=S.tod;st.car='yaris';if(st.hq!==HQV)E('hqSetLevel')(HQV);
   D.manual=true;D.camHook=null;E('visSetView')(false);
   const i=D.LEVELS.findIndex(l=>l.key===S.lv);D.LEVELS[i].tod=S.tod;window.__seed(1000+i);D.startLevel(i);
   for(let n=0;n<20;n++)D.runFrame(1/60,D.coachPolicy());if(S.s)D.teleport(S.s,0);
   for(let n=0;n<(S.pre||60);n++){D.runFrame(1/60,D.coachPolicy());if(E('state')!=='run')break;}
   const car=E('car');car.visible=true;
   await eval('(async()=>{'+S.setup+'})()');
   await rf(14);
   let s2=document.getElementById('__hqhide');if(!s2){s2=document.createElement('style');s2.id='__hqhide';document.head.appendChild(s2);}s2.textContent='*{visibility:hidden!important}canvas{visibility:visible!important}';
   const R=E('renderer');R.info.autoReset=false;R.info.reset();await rf(1);const calls=R.info.render.calls,tris=R.info.render.triangles;const ob=OB();ob.visible=false;R.info.reset();await rf(1);const callsNoDeer=R.info.render.calls;ob.visible=true;R.info.autoReset=true;await rf(2);
   return{lvl:E('hqLevel()'),state:E('state'),calls,tris,deerCalls:calls-callsNoDeer,meshes:(()=>{let n=0;ob.traverse(c=>{if(c.isMesh)n++;});return n;})()};},[S,HQV,HELP]);
  await frames(pg,3);const f=path.join(OUT,`${TAG}_${k}.png`);await pg.screenshot({path:f,timeout:240000});
  await pg.evaluate(()=>{const h=document.getElementById('__hqhide');if(h)h.textContent='';window.__dojo.camHook=null;});
  console.log(k,JSON.stringify(r),((Date.now()-t0)/1000|0)+'s');}catch(e){console.log(k,'ERR',e.message.slice(0,300));try{await pg.evaluate(()=>{window.__dojo.camHook=null;const h=document.getElementById('__hqhide');if(h)h.textContent='';});}catch(e2){}}}
 const dsp=await pg.evaluate(()=>{const E=window.__ev;const g=E('makeDeer')();let ok=1;try{E('n4DeerDispose')(g);}catch(e){ok=0;}return{ok,errN4:E('N4').err};});console.log('dispose',JSON.stringify(dsp));
 }finally{console.log('errs',JSON.stringify(errs.slice(0,10)));await br.close();}})();
