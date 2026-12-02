// [1.3-STREET2] 改前／改後截圖（直拿手機）：同一關、同一位置、同一鏡頭
// 用法：flock /home/claude/wk/chromium.lock timeout 900 node tools/street2/shots.js <tag> <off|on|ultra> <場景清單.json|預設> [場景,…]
//   改前：APP_HTML=<main 的 app/www/index.html>。輸出 tools/work/street2/raw/<tag>_<hq>_<場景>.png（WxH 用 SZ=390x844，DPR=2）
//   場景：{key, s, u(km/h), t(秒), tod, cam:[車座標鏡頭 xyz, 看的點 xyz, fov]}，或 road:[s,d,h, s2,d2,h2, fov]（道路座標：s 沿路、d 左正右負）
const {open,frames}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const TAG=process.argv[2]||'x',HQV=process.argv[3]||'ultra',SZ=(process.env.SZ||'390x844').split('x').map(Number),DPR=+(process.env.DPR||2);
const OUT=path.join(env.WORK,'street2','raw');fs.mkdirSync(OUT,{recursive:true});
const SC=JSON.parse(fs.readFileSync(process.argv[4]||path.join(__dirname,'scenes.json'),'utf8'));
const ONLY=process.argv[5]?process.argv[5].split(','):Object.keys(SC);
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'other',tires:'summer',quality:'high',hq:HQV,car:'yaris'});
(async()=>{const {br,pg,errs}=await open(SZ[0],SZ[1],DPR,{init:`window.__seed=s=>{Math.random=function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};window.__seed(777);if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.lang','zh');localStorage.setItem('snowdojo.tabhint','1');}`});
 const info={};
 try{let lastKey=null;for(const k of ONLY){const S=SC[k];if(!S)continue;const t0=Date.now();
  const r=await pg.evaluate(async([S,HQV,same])=>{const D=window.__dojo,E=window.__ev;
   const st=E('settings');st.weather='clear';st.car='yaris';if(st.hq!==HQV)E('hqSetLevel')(HQV);st.tod=S.tod||'day';
   D.manual=true;D.camHook=null;E('visSetView')(false);
   const i=D.LEVELS.findIndex(l=>l.key===S.key);if(S.tod)D.LEVELS[i].tod=S.tod;
   if(!same){window.__seed(1000+i);D.startLevel(i);for(let n=0;n<20;n++)D.runFrame(1/60,{thr:0,brk:1,steer:0});}
   D.teleport(S.s,(S.u||0)/3.6);if(S.d!=null)E('placeSim('+S.s+','+S.d+',0,0)');
   for(let n=0;n<(S.t||1)*60;n++)D.runFrame(1/60,S.u?D.coachPolicy():{thr:0,brk:1,steer:0});
   const car=E('car');car.visible=!S.nocar;const THREE=window.THREE;const V=new THREE.Vector3(),Tt=new THREE.Vector3(),c=S.cam;
   if(c)D.camHook=cam=>{car.updateMatrixWorld(true);V.set(c[0],c[1],c[2]);car.localToWorld(V);Tt.set(c[3],c[4],c[5]);car.localToWorld(Tt);cam.position.copy(V);cam.up.set(0,1,0);cam.lookAt(Tt);cam.fov=c[6];cam.updateProjectionMatrix();};
   if(S.road){const q=S.road,pa=E('posAt')(q[0],q[1]),pb=E('posAt')(q[3],q[4]);const ga=E('visTerrYsafe')(q[0],q[1]);D.camHook=cam=>{cam.position.set(pa.x,Math.max(pa.y,ga)+q[2],pa.z);cam.up.set(0,1,0);cam.lookAt(pb.x,pb.y+q[5],pb.z);cam.fov=q[6];cam.updateProjectionMatrix();};}
   const LK=E('LOOK');LK.drag=null;LK.yaw=LK.pitch=LK.ty=LK.tp=0;
   await new Promise(r=>{let n=0;const f=()=>{if(++n>=14)r();else requestAnimationFrame(f);};requestAnimationFrame(f);});
   let s2=document.getElementById('__hqhide');if(!s2){s2=document.createElement('style');s2.id='__hqhide';document.head.appendChild(s2);}
   s2.textContent='*{visibility:hidden!important}canvas{visibility:visible!important}';
   const R=E('renderer');R.info.autoReset=false;R.info.reset();await new Promise(r=>requestAnimationFrame(r));const calls=R.info.render.calls,tris=R.info.render.triangles;R.info.autoReset=true;
   return{lvl:E('hqLevel()'),s:Math.round(E('sim.s')),calls,tris,state:D.state()};},[S,HQV,lastKey===S.key&&!S.fresh]);
  lastKey=S.key;
  await frames(pg,3);const f=path.join(OUT,`${TAG}_${HQV}_${k}.png`);await pg.screenshot({path:f,timeout:240000});info[k]=r;
  await pg.evaluate(()=>{const h=document.getElementById('__hqhide');if(h)h.textContent='';window.__dojo.camHook=null;});
  console.log(k,JSON.stringify(r),((Date.now()-t0)/1000|0)+'s');}
 }finally{const jf=path.join(OUT,`${TAG}_${HQV}_info.json`);let old={};try{old=JSON.parse(fs.readFileSync(jf,'utf8'));}catch(e){}fs.writeFileSync(jf,JSON.stringify(Object.assign(old,info),null,1));console.log('errs',JSON.stringify(errs.slice(0,10)));await br.close();}})();
