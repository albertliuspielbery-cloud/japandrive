// [1.2-N2] 畫面修正前後截圖：同一個 browser 依序拍多個畫質等級
// 用法：flock /home/claude/wk/chromium.lock timeout 900 node tools/n2/shots.js <tag> <hq,hq…> <scenes.js> [scene,scene…]
// scenes.js（module.exports=）：{name:{lv,tod,wx,s,d?,t,cam?:[ex,ey,ez,tx,ty,tz,fov],ck?,yaw?,pitch?,snowT?,hl?,pre?:'js', post?:'js'}}
// APP_HTML 指到別的打包檔可拍修正前。輸出 tools/work/N2/raw/<tag>_<hq>_<場景>.png；POST 的結果印出來
const {open,frames}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const TAG=process.argv[2]||'x',HQS=(process.argv[3]||'off,on,ultra').split(','),SC=require(path.resolve(env.ROOT,process.argv[4]));
const SZ=(process.env.SZ||'430x932').split('x').map(Number),DPR=+(process.env.DPR||2);
const OUT=path.join(env.WORK,'N2','raw');fs.mkdirSync(OUT,{recursive:true});
const ONLY=(process.argv[5]||Object.keys(SC).join(',')).split(',');
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:SZ[0]>SZ[1]?'landscape':'portrait',season:'winter',tires:'stud',quality:'high',hq:HQS[0],car:'yaris'});
(async()=>{const {br,pg,errs}=await open(SZ[0],SZ[1],DPR,{init:`window.__seed=s=>{Math.random=function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};window.__seed(777);if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{for(const HQV of HQS)for(const k of ONLY){const S=SC[k];if(!S)continue;const t0=Date.now();
  const r=await pg.evaluate(async([S,HQV])=>{const D=window.__dojo,E=window.__ev;
   const st=E('settings');st.weather=S.wx||'clear';st.tod=S.tod;st.car=S.car||'yaris';if(E('typeof hqSetLevel')==='function'&&st.hq!==HQV)E('hqSetLevel')(HQV);
   D.manual=true;D.camHook=null;E('visSetView')(!!S.ck);
   const i=D.LEVELS.findIndex(l=>l.key===S.lv);D.LEVELS[i].tod=S.tod;window.__seed(1000+i);D.startLevel(i);
   for(let n=0;n<20;n++)D.runFrame(1/60,D.coachPolicy());if(S.s)D.teleport(S.s,S.d||0);
   if(S.snowT)E('stats').t=S.snowT;
   for(let n=0;n<S.t*60;n++)D.runFrame(1/60,D.coachPolicy());
   if(S.hl!=null&&E('typeof g19HlSet')==='function'&&E('L').g19hl)E('g19HlSet')(S.hl);
   const car=E('car');car.visible=true;const THREE=window.THREE;const V=new THREE.Vector3(),Tt=new THREE.Vector3(),c=S.cam;
   if(S.stop){const sim=E('sim');sim.v=0;}
   if(c)D.camHook=cam=>{car.updateMatrixWorld(true);V.set(c[0],c[1],c[2]);car.localToWorld(V);Tt.set(c[3],c[4],c[5]);car.localToWorld(Tt);cam.position.copy(V);cam.up.set(0,1,0);cam.lookAt(Tt);cam.fov=c[6];cam.updateProjectionMatrix();};
   if(S.pre)eval(S.pre);
   const LK=E('LOOK');LK.drag=null;LK.yaw=LK.pitch=LK.ty=LK.tp=0;if(S.ck){LK.drag={};LK.ty=LK.yaw=S.yaw||0;LK.tp=LK.pitch=S.pitch||-.06;}
   await new Promise(r=>{let n=0;const f=()=>{if(++n>=12)r();else requestAnimationFrame(f);};requestAnimationFrame(f);});
   let s2=document.getElementById('__hqhide');if(!s2){s2=document.createElement('style');s2.id='__hqhide';document.head.appendChild(s2);}s2.textContent='*{visibility:hidden!important}canvas{visibility:visible!important}';
   const hq=E("typeof hqLevel==='function'");return{lvl:hq?E('hqLevel()'):-1,s:Math.round(E('sim.s'))};},[S,HQV]);
  await frames(pg,3);const f=path.join(OUT,`${TAG}_${HQV}_${k}.png`);await pg.screenshot({path:f,timeout:240000});
  if(S.post)console.log('POST',k,await pg.evaluate(c=>{const E=window.__ev;try{return JSON.stringify(eval(c));}catch(e){return 'ERR '+e.message;}},S.post));
  await pg.evaluate(()=>{const h=document.getElementById('__hqhide');if(h)h.textContent='';const LK=window.__ev('LOOK');LK.drag=null;LK.ty=LK.tp=0;window.__dojo.camHook=null;});
  console.log(HQV,k,JSON.stringify(r),((Date.now()-t0)/1000|0)+'s');}
 }finally{console.log('errs',JSON.stringify(errs.slice(0,10)));await br.close();}})();
