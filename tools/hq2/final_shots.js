// 1.1 總對照圖原始畫面：同位置同鏡頭，直拿 430×932（DPR 2）。
// 用法：APP_HTML=<main 的 app/www/index.html> flock /home/claude/wk/chromium.lock timeout 900 node tools/hq2/final_shots.js main off
//       flock /home/claude/wk/chromium.lock timeout 900 node tools/hq2/final_shots.js v11u ultra   （ONLY=a,b 只拍部分）
// 輸出 tools/work/hq2_shots/final/raw/<tag>_<場景>.png、info_<tag>.json
const {open,frames}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const TAG=process.argv[2]||'x',HQV=process.argv[3]||'off',DPR=+(process.env.DPR||2);
const OUT=path.join(env.WORK,'hq2_shots','final','raw');fs.mkdirSync(OUT,{recursive:true});
const CH=[0,2.7,-7.6,0,1.1,14,55],CHN=[0,3.6,-10,0,.2,24,55];
const SHOTS={
 city:{lv:'city',tod:'day',wx:'clear',s:300,t:2,cam:CH},
 karuizawa:{lv:'karuizawa',tod:'day',wx:'light',s:420,t:2,cam:CH},
 sapporo:{lv:'sapporo',tod:'day',wx:'clear',s:420,t:2,cam:CH},
 okinawa:{lv:'okinawa',tod:'day',wx:'clear',s:420,t:2,cam:CH},
 night:{lv:'city',tod:'night',wx:'clear',s:340,t:2.5,cam:CHN},
 rainnight:{lv:'rain',tod:'night',wx:'clear',s:300,t:2.5,cam:CHN,hl:1},
 snowroof:{lv:'gifu',tod:'day',wx:'heavy',s:300,t:4,cam:[-2.9,3.3,-4.8,0,.95,.1,44],snowT:150},
 ckday:{lv:'city',tod:'day',wx:'clear',s:300,t:2,ck:1,yaw:.12,pitch:-.1},
 ckrain:{lv:'rain',tod:'day',wx:'clear',s:300,t:4,ck:1,yaw:0,pitch:-.06,rain:1},
 side:{lv:'city',tod:'day',wx:'clear',s:300,t:2,cam:[3.6,1.15,4.4,.1,.72,.75,34]},
};
const ONLY=(process.env.ONLY||Object.keys(SHOTS).join(',')).split(',');
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:HQV,car:'yaris'});
(async()=>{const {br,pg,errs}=await open(430,932,DPR,{init:`window.__seed=s=>{Math.random=function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};window.__seed(777);if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
 const info={};try{
 for(const k of Object.keys(SHOTS)){if(!ONLY.includes(k))continue;const S=SHOTS[k];
  const r=await pg.evaluate(async([S,HQV])=>{const D=window.__dojo,E=window.__ev;E('renderer').debug.checkShaderErrors=true;
   const st=E('settings');st.weather=S.wx;st.tod=S.tod;st.car='yaris';if(E('typeof hqSetLevel')==='function'&&st.hq!==HQV)E('hqSetLevel')(HQV);
   D.manual=true;D.camHook=null;E('visSetView')(!!S.ck);
   const i=D.LEVELS.findIndex(l=>l.key===S.lv);D.LEVELS[i].tod=S.tod;window.__seed(1000+i);D.startLevel(i);
   for(let n=0;n<20;n++)D.runFrame(1/60,D.coachPolicy());if(S.s)D.teleport(S.s,0);
   if(S.snowT)E('stats').t=S.snowT;
   for(let n=0;n<S.t*60;n++)D.runFrame(1/60,D.coachPolicy());
   if(S.hl!=null&&E('typeof g19HlSet')==='function'&&E('L').g19hl)E('g19HlSet')(S.hl);
   const car=E('car');car.visible=true;const THREE=window.THREE;const V=new THREE.Vector3(),Tt=new THREE.Vector3(),c=S.cam;
   if(c)D.camHook=cam=>{car.updateMatrixWorld(true);V.set(c[0],c[1],c[2]);car.localToWorld(V);Tt.set(c[3],c[4],c[5]);car.localToWorld(Tt);cam.position.copy(V);cam.up.set(0,1,0);cam.lookAt(Tt);cam.fov=c[6];cam.updateProjectionMatrix();};
   const LK=E('LOOK');LK.drag=null;LK.yaw=LK.pitch=LK.ty=LK.tp=0;if(S.ck){LK.drag={};LK.ty=LK.yaw=S.yaw;LK.tp=LK.pitch=S.pitch;}
   await new Promise(r=>{let n=0;const f=()=>{if(++n>=16)r();else requestAnimationFrame(f);};requestAnimationFrame(f);});
   const R=E('renderer');R.info.autoReset=false;R.info.reset();await new Promise(r=>requestAnimationFrame(r));
   const out={calls:R.info.render.calls,tris:R.info.render.triangles,lvl:E("typeof hqLevel==='function'?hqLevel():-1"),pr:R.getPixelRatio(),s:Math.round(E('sim.s'))};R.info.autoReset=true;
   {let st2=document.getElementById('__hqhide');if(!st2){st2=document.createElement('style');st2.id='__hqhide';document.head.appendChild(st2);}st2.textContent='*{visibility:hidden!important}canvas{visibility:visible!important}';}
   return out;},[S,HQV]);
  await frames(pg,3);await pg.screenshot({path:path.join(OUT,TAG+'_'+k+'.png'),timeout:240000});
  await pg.evaluate(()=>{document.getElementById('__hqhide').textContent='';const LK=window.__ev('LOOK');LK.drag=null;LK.ty=LK.tp=0;window.__dojo.camHook=null;});
  info[k]=r;console.log(TAG,k,JSON.stringify(r));}
 fs.writeFileSync(path.join(OUT,'info_'+TAG+'.json'),JSON.stringify(info,null,1));
}finally{console.log('errs',JSON.stringify(errs.slice(0,10)));await br.close();}})();
