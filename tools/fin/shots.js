// 1.1 最終修正（FIN）修正前後截圖：同 tools/rev2/shots.js，多了隧道場景；APP_HTML 指到 main 也能拍（沒有 hq 函式時略過）
// 用法：flock /home/claude/wk/chromium.lock timeout 900 node tools/fin/shots.js <tag> <hq:off|on|ultra> <WxH> [scene,scene…]
// 輸出 tools/work/fin/raw/<tag>_<hq>_<WxH>_<場景>.png
const {open,frames}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const TAG=process.argv[2]||'x',HQV=process.argv[3]||'ultra',SZ=(process.argv[4]||'430x932').split('x').map(Number),DPR=+(process.env.DPR||2);
const OUT=path.join(env.WORK,'fin','raw');fs.mkdirSync(OUT,{recursive:true});
const CH=[0,2.7,-7.6,0,1.1,14,55],CHN=[0,3.6,-10,0,.2,24,55],CHL=[0,2.2,-6.4,0,1.2,14,50];
const REAR=[-1.9,.55,-3.6,0,.45,0,40],SIDE=[3.6,1.15,4.4,.1,.72,.75,34];
const SHOTS={
 kz:{lv:'karuizawa',tod:'day',wx:'light',s:420,t:2,cam:CH},
 kzrear:{lv:'karuizawa',tod:'day',wx:'light',s:420,t:2,cam:REAR},
 kzdusk:{lv:'karuizawa',tod:'dusk',wx:'light',s:420,t:2,cam:CH},
 kzck:{lv:'karuizawa',tod:'day',wx:'light',s:420,t:3,ck:1,yaw:0,pitch:-.06},
 csnow:{lv:'citysnow',tod:'night',wx:'heavy',s:300,t:3,cam:CHN},
 csnowck:{lv:'citysnow',tod:'night',wx:'heavy',s:300,t:4,ck:1,yaw:0,pitch:-.06},
 mtn:{lv:'mtnsnow',tod:'dusk',wx:'heavy',s:300,t:3,cam:CH},
 mtnrear:{lv:'mtnsnow',tod:'dusk',wx:'heavy',s:300,t:3,cam:REAR},
 gifuck:{lv:'gifu',tod:'day',wx:'heavy',s:300,t:4,ck:1,yaw:0,pitch:-.06},
 gifuside:{lv:'gifu',tod:'day',wx:'heavy',s:300,t:4,cam:SIDE,snowT:150},
 rainn:{lv:'rain',tod:'night',wx:'clear',s:300,t:2.5,cam:CHN,hl:1},
 rainnck:{lv:'rain',tod:'night',wx:'clear',s:300,t:5,ck:1,yaw:0,pitch:-.06},
 rainnck2:{lv:'rain',tod:'night',wx:'clear',s:300,t:12,ck:1,yaw:0,pitch:-.06},
 raindck:{lv:'rain',tod:'day',wx:'clear',s:300,t:5,ck:1,yaw:0,pitch:-.06},
 rainside:{lv:'rain',tod:'night',wx:'clear',s:300,t:2.5,cam:SIDE},
 cityn:{lv:'city',tod:'night',wx:'clear',s:340,t:2.5,cam:CHN},
 citynck:{lv:'city',tod:'night',wx:'clear',s:340,t:2.5,ck:1,yaw:0,pitch:-.06},
 cityd:{lv:'city',tod:'day',wx:'clear',s:300,t:2,cam:CH},
 cityside:{lv:'city',tod:'day',wx:'clear',s:300,t:2,cam:SIDE},
 oki:{lv:'okinawa',tod:'day',wx:'clear',s:420,t:2,cam:CH},
 okick:{lv:'okinawa',tod:'day',wx:'clear',s:420,t:2,ck:1,yaw:.1,pitch:-.06},
 hwy:{lv:'hwy',tod:'day',wx:'clear',s:600,t:2,cam:CH},
 kyu:{lv:'kyushu',tod:'day',wx:'clear',s:400,t:2,cam:CH},
 biei:{lv:'biei',tod:'dusk',wx:'clear',s:400,t:2,cam:CH},
 sap:{lv:'sapporo',tod:'dawn',wx:'clear',s:420,t:2,cam:CH},
 sapn:{lv:'sapporo',tod:'night',wx:'clear',s:420,t:2,cam:CHN},
 park:{lv:'park',tod:'day',wx:'clear',s:150,t:2,cam:CH},
 tunck:{lv:'rain',tod:'night',wx:'clear',s:300,t:12,ck:1,yaw:0,pitch:-.06},
 tun:{lv:'rain',tod:'night',wx:'clear',s:300,t:12,cam:CHN},
 gifunear:{lv:'gifu',tod:'day',wx:'heavy',s:300,t:4,cam:[-2.9,3.3,-4.8,0,.95,.1,44],snowT:150},
 gifufront:{lv:'gifu',tod:'day',wx:'heavy',s:300,t:4,cam:[1.6,1.6,4.6,0,.7,1.2,40],snowT:150},
};
const ONLY=(process.argv[5]||Object.keys(SHOTS).join(',')).split(',');const UI=process.env.UI==='1';
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:SZ[0]>SZ[1]?'landscape':'portrait',season:'winter',tires:'stud',quality:'high',hq:HQV,car:'yaris'});
(async()=>{const {br,pg,errs}=await open(SZ[0],SZ[1],DPR,{init:`window.__seed=s=>{Math.random=function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};window.__seed(777);if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{for(const k of ONLY){const S=SHOTS[k];if(!S)continue;const t0=Date.now();
  const r=await pg.evaluate(async([S,HQV,UI,PRE])=>{const D=window.__dojo,E=window.__ev;
   const st=E('settings');st.weather=S.wx;st.tod=S.tod;st.car='yaris';if(E('typeof hqSetLevel')==='function'&&st.hq!==HQV)E('hqSetLevel')(HQV);
   D.manual=true;D.camHook=null;E('visSetView')(!!S.ck);
   const i=D.LEVELS.findIndex(l=>l.key===S.lv);D.LEVELS[i].tod=S.tod;window.__seed(1000+i);D.startLevel(i);
   for(let n=0;n<20;n++)D.runFrame(1/60,D.coachPolicy());if(S.s)D.teleport(S.s,0);
   if(S.snowT)E('stats').t=S.snowT;
   for(let n=0;n<S.t*60;n++)D.runFrame(1/60,D.coachPolicy());
   if(S.hl!=null&&E('typeof g19HlSet')==='function'&&E('L').g19hl)E('g19HlSet')(S.hl);
   const car=E('car');car.visible=true;const THREE=window.THREE;const V=new THREE.Vector3(),Tt=new THREE.Vector3(),c=S.cam;
   if(c)D.camHook=cam=>{car.updateMatrixWorld(true);V.set(c[0],c[1],c[2]);car.localToWorld(V);Tt.set(c[3],c[4],c[5]);car.localToWorld(Tt);cam.position.copy(V);cam.up.set(0,1,0);cam.lookAt(Tt);cam.fov=c[6];cam.updateProjectionMatrix();};
   if(PRE)eval(PRE);
   const LK=E('LOOK');LK.drag=null;LK.yaw=LK.pitch=LK.ty=LK.tp=0;if(S.ck){LK.drag={};LK.ty=LK.yaw=S.yaw;LK.tp=LK.pitch=S.pitch;}
   await new Promise(r=>{let n=0;const f=()=>{if(++n>=12)r();else requestAnimationFrame(f);};requestAnimationFrame(f);});
   if(!UI){let s2=document.getElementById('__hqhide');if(!s2){s2=document.createElement('style');s2.id='__hqhide';document.head.appendChild(s2);}s2.textContent='*{visibility:hidden!important}canvas{visibility:visible!important}';}
   const hq=E("typeof hqLevel==='function'");return{lvl:hq?E('hqLevel()'):-1,s:Math.round(E('sim.s'))};},[S,HQV,UI,process.env.PRE||'']);
  await frames(pg,3);const f=path.join(OUT,`${TAG}_${HQV}_${SZ.join('x')}_${k}.png`);await pg.screenshot({path:f,timeout:240000});
  if(process.env.POST)console.log('POST',await pg.evaluate(c=>{const E=window.__ev;return JSON.stringify(eval(c));},process.env.POST));
  await pg.evaluate(()=>{const h=document.getElementById('__hqhide');if(h)h.textContent='';const LK=window.__ev('LOOK');LK.drag=null;LK.ty=LK.tp=0;window.__dojo.camHook=null;});
  console.log(k,JSON.stringify(r),((Date.now()-t0)/1000|0)+'s');}
 }finally{console.log('errs',JSON.stringify(errs.slice(0,10)));await br.close();}})();
