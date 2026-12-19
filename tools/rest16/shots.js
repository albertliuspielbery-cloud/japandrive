// [1.6-REST] 同位置同鏡頭截圖（改前／改後；SEASON=other 夏天、SEED＝無限路種子；由 snowgap/shots.js 改）
// 用法：flock /home/claude/wk/chromium.lock node tools/snowgap/shots.js <tag> <off|on|ultra> <關卡:s:d:back:eyeLat:eyeH:fov[:ty],…>
//   鏡頭在 posAt(s−back, eyeLat) 離路面 eyeH，看向 posAt(s,d) 離路面 ty（預設 1）。back<0＝從後面看。APP_HTML 指改前打包＝改前。
//   輸出 tools/work/snowgap/raw/<tag>_<hq>_<關卡>_<s>_<d>.png；HIDECAR=0 留著玩家車。
const {open,frames}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const TAG=process.argv[2]||'x',HQV=process.argv[3]||'off',LIST=(process.argv[4]||'sapporo:2304.8:10:30:1.5:1.2:50').split(',');
const W=+(process.env.SW||540),H=+(process.env.SH||420),TOD=process.env.TOD||'day';
const OUT=path.join(env.WORK,'rest16','raw');fs.mkdirSync(OUT,{recursive:true});
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:process.env.SEASON||'snow',tires:'studless',quality:'high',hq:HQV,car:'yaris',tod:TOD,weather:'clear'});
(async()=>{const {br,pg,errs}=await open(W,H,1,{init:`window.__SEED=${JSON.stringify(process.env.SEED||'')};window.__EX=${JSON.stringify(process.env.EXTRA||'')};if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.lang','zh');localStorage.setItem('snowdojo.tabhint','1');}`});
 let last='';
 try{for(const it of LIST){const [lv,s,d,back,eL,eH,fov,ty]=it.split(':');const S={lv,s:+s,d:+d,back:+back,eL:+eL,eH:+eH,fov:+fov,ty:ty!=null?+ty:1,rebuild:lv!==last,hide:process.env.HIDECAR!=='0'};last=lv;
  const r=await pg.evaluate(async([S,HQV])=>{const D=window.__dojo,E=window.__ev;
   const st=E('settings');st.weather='clear';st.car='yaris';if(st.hq!==HQV)E('hqSetLevel')(HQV);
   D.manual=true;D.camHook=null;E('visSetView')(false);
   const i=D.LEVELS.findIndex(l=>l.key===S.lv);if(S.rebuild){if(window.__SEED)E('endlessSeedNext='+window.__SEED);D.startLevel(i);for(let n=0;n<10;n++)D.runFrame(1/60,{thr:0,brk:0,steer:0});}
   D.teleport(Math.max(2,S.s-Math.abs(S.back)-8),0);for(let n=0;n<10;n++)D.runFrame(1/60,{thr:0,brk:1,steer:0});
   const THREE=window.THREE,posAt=E('posAt'),car=E('car');car.visible=!S.hide;
   const e=posAt(S.s-S.back,S.eL),f=posAt(S.s,S.d),eye=new THREE.Vector3(e.x,e.y+S.eH,e.z),tg=new THREE.Vector3(f.x,f.y+S.ty,f.z);
   D.camHook=cam=>{cam.position.copy(eye);cam.up.set(0,1,0);cam.lookAt(tg);cam.fov=S.fov;cam.updateProjectionMatrix();};
   if(window.__EX)try{E(window.__EX);}catch(e){console.warn(e);}   // EXTRA＝截圖前在頁面裡算的式子（除錯用）
   await new Promise(r=>{let n=0;const f=()=>{if(++n>=12)r();else requestAnimationFrame(f);};requestAnimationFrame(f);});
   let s2=document.getElementById('__hqhide');if(!s2){s2=document.createElement('style');s2.id='__hqhide';document.head.appendChild(s2);}
   s2.textContent='*{visibility:hidden!important}canvas{visibility:visible!important}';
   return{lvl:E('hqLevel()'),state:D.state(),gaps:E('typeof SNG!=="undefined"?SNG.gaps.length:-1')};},[S,HQV]);
  await frames(pg,3);const f=path.join(OUT,`${TAG}_${HQV}_${lv}_${s}_${d}_${back}.png`);await pg.screenshot({path:f,timeout:240000});
  await pg.evaluate(()=>{const h=document.getElementById('__hqhide');if(h)h.textContent='';window.__dojo.camHook=null;window.__ev('car').visible=true;});
  console.log(it,JSON.stringify(r));}
 }finally{console.log('errs',JSON.stringify(errs.slice(0,10)));await br.close();}})();
