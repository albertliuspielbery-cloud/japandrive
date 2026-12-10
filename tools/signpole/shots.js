// [1.4.1-SIGNPOLE] 駕駛視角看路邊標誌（改前／改後對照用）
// 用法：flock /home/claude/wk/chromium.lock node tools/signpole/shots.js <tag> <off|on|ultra> <關卡:s:lat:y:back:fov,…>
//   s／lat／y＝牌面位置（probe.js 印的）；back＝車在牌前幾公尺；fov＝鏡頭視角（小＝放大）。鏡頭在自己車道、離地 1.2 m，看向牌面中心。
//   可多給 :eyeLat:eyeH（鏡頭橫向位置、離路面高度；預設自己車道、1.2 m），檢查支柱底用。APP_HTML 指到改前的打包＝改前。輸出 tools/work/signpole/raw/<tag>_<hq>_<關卡>_<s>.png
const {open,frames}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const TAG=process.argv[2]||'x',HQV=process.argv[3]||'off',LIST=(process.argv[4]||'fuji:720:4.3:2.29:22:24').split(',');
const W=+(process.env.SW||540),H=+(process.env.SH||420);
const OUT=path.join(env.WORK,'signpole','raw');fs.mkdirSync(OUT,{recursive:true});
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'other',tires:'summer',quality:'high',hq:HQV,car:'yaris'});
(async()=>{const {br,pg,errs}=await open(W,H,1,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.lang','zh');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{for(const it of LIST){const [lv,s,lat,y,back,fov,eL,eH]=it.split(':');const S={lv,s:+s,lat:+lat,y:+y,back:+back,fov:+fov,eL:eL!=null?+eL:null,eH:eH!=null?+eH:1.2};
  const r=await pg.evaluate(async([S,HQV])=>{const D=window.__dojo,E=window.__ev;
   const st=E('settings');st.weather='clear';st.car='yaris';if(st.hq!==HQV)E('hqSetLevel')(HQV);
   D.manual=true;D.camHook=null;E('visSetView')(false);
   const i=D.LEVELS.findIndex(l=>l.key===S.lv);if(S.lv==='fuji')D.LEVELS[i].tod='day';D.startLevel(i);
   for(let n=0;n<10;n++)D.runFrame(1/60,{thr:0,brk:0,steer:0});D.teleport(Math.max(2,S.s-S.back-6),0);for(let n=0;n<10;n++)D.runFrame(1/60,{thr:0,brk:0,steer:0});
   const THREE=window.THREE,posAt=E('posAt'),LANE=E('LANE'),car=E('car');car.visible=false;
   const e=posAt(S.s-S.back,S.eL!=null?S.eL:LANE),f=posAt(S.s,S.lat),eye=new THREE.Vector3(e.x,e.y+S.eH,e.z),tg=new THREE.Vector3(f.x,f.y+S.y,f.z);
   D.camHook=cam=>{cam.position.copy(eye);cam.up.set(0,1,0);cam.lookAt(tg);cam.fov=S.fov;cam.updateProjectionMatrix();};
   await new Promise(r=>{let n=0;const f=()=>{if(++n>=10)r();else requestAnimationFrame(f);};requestAnimationFrame(f);});
   let s2=document.getElementById('__hqhide');if(!s2){s2=document.createElement('style');s2.id='__hqhide';document.head.appendChild(s2);}
   s2.textContent='*{visibility:hidden!important}canvas{visibility:visible!important}';
   return{lvl:E('hqLevel()'),state:D.state()};},[S,HQV]);
  await frames(pg,3);const f=path.join(OUT,`${TAG}_${HQV}_${lv}_${s}.png`);await pg.screenshot({path:f,timeout:240000});
  await pg.evaluate(()=>{const h=document.getElementById('__hqhide');if(h)h.textContent='';window.__dojo.camHook=null;window.__ev('car').visible=true;});
  console.log(it,JSON.stringify(r));}
 }finally{console.log('errs',JSON.stringify(errs.slice(0,10)));await br.close();}})();
