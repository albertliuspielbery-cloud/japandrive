// [1.4.1-FIX] 畫質修正的改前／改後截圖。node tools/fix141/shots.js <off|on|ultra> <場景,…>（APP_HTML 指改前的打包＝改前；TAG 決定輸出資料夾）
//   → tools/work/fix141/<TAG>/<hq>_<場景>.png ＋ info.json（draw call、三角形）
// 場景：lv 關卡、tod、rain（夜雨強度）、wx、season、s／u（放車的位置與時速 km/h）、t（自動駕駛秒數）、brk（最後幾幀踩煞車）、
//       SCFILE＝另外的場景檔（module.exports={名稱:{…}}）；cam＝[車身座標的鏡頭位置 x,y,z, 看的點 x,y,z, fov]；top＝[s,d,高度]（俯視）；pre＝建關前執行的程式、js＝建關後執行的程式（字串）
const {open,frames}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const HQV=process.argv[2]||'off',TAG=process.env.TAG||'after',OUT=path.join(env.WORK,'fix141',TAG);fs.mkdirSync(OUT,{recursive:true});
const CH=[0,2.7,-7.6,0,1.1,14,58];
const SC=Object.assign({
 // 1 夜雨煞車：沖繩市區，玩家車踩煞車（後方鏡頭）
 rainBrk:{lv:'okinawa',tod:'night',rain:.7,s:420,u:40,t:2,brk:40,cam:CH},
 rainBrkHw:{lv:'hwy',tod:'night',rain:.7,s:900,u:80,t:2,brk:40,cam:CH},
 // 2 富士隧道左牆
 tun:{lv:'fuji',tod:'day',s:1492,u:70,t:.8,cam:CH},
 tunIn:{lv:'fuji',tod:'day',s:1440,u:70,t:.8,cam:[0,2.0,-3,-2.5,1.6,12,62]},
 // 3 沖繩鎮上房子（標準）
 okTown:{lv:'okinawa',tod:'day',s:420,u:40,t:2,cam:CH},
 // 4 中距離樹
 trees:{lv:'gifu',tod:'day',wx:'light',s:300,u:35,t:2,cam:CH,season:'winter'},
 // 7 下雨的夜晚星星
 stars:{lv:'gifu',tod:'night',wx:'light',s:300,u:35,t:2,cam:[0,1.6,-2,0,9,30,62],season:'winter'},
 starsRain:{lv:'kyoto',tod:'night',rain:.7,s:205,u:25,t:1,cam:[0,2,-3,0,12,30,62]},
 // 8 對向車道
 oppHw:{lv:'hwy',tod:'day',s:900,u:80,t:2,cam:[0,3.2,-9,-6,1,30,62]},
 oppOk:{lv:'okinawa',tod:'day',s:1200,u:70,t:2,cam:[0,3.2,-9,-6,1,30,62]},
 topHw:{lv:'hwy',tod:'day',s:900,u:80,t:1,top:[920,-6,60]},
 topOk:{lv:'okinawa',tod:'day',s:1200,u:70,t:1,top:[1220,-6,60]},
},process.env.SCFILE?require(process.env.SCFILE):{});
const ONLY=(process.argv[3]||Object.keys(SC).join(',')).split(',');
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'other',tires:'summer',quality:'high',hq:HQV,car:'yaris'});
const VW=+(process.env.VW||540),VH=+(process.env.VH||960);
(async()=>{const {br,pg,errs}=await open(VW,VH,1,{init:`window.__seed=s=>{Math.random=function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};window.__seed(777);if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.lang','zh');localStorage.setItem('snowdojo.tabhint','1');}`});
 const info={};const fi=path.join(OUT,'info_'+HQV+'.json');try{Object.assign(info,JSON.parse(fs.readFileSync(fi,'utf8')));}catch(e){}
 try{for(const k of ONLY){const S=SC[k];if(!S)continue;const t0=Date.now();
  const r=await pg.evaluate(async([S,HQV])=>{const D=window.__dojo,E=window.__ev;E('renderer').debug.checkShaderErrors=true;
   const st=E('settings');st.weather=S.wx||'clear';st.tod=S.tod;st.car='yaris';st.season=S.season||'other';if(st.hq!==HQV)E('hqSetLevel')(HQV);
   window.__v23weather=S.rain?{rain:S.rain}:null;
   D.manual=true;D.camHook=null;E('visSetView')(false);
   const i=D.LEVELS.findIndex(l=>l.key===S.lv);D.LEVELS[i].tod=S.tod;window.__seed(1000+i);if(S.pre)eval(S.pre);D.startLevel(i);
   if(S.js)eval(S.js);
   for(let n=0;n<20;n++)D.runFrame(1/60,D.coachPolicy());D.teleport(S.s,(S.u||0)/3.6);
   for(let n=0;n<S.t*60;n++)D.runFrame(1/60,D.coachPolicy());
   for(let n=0;n<(S.brk||0);n++)D.runFrame(1/60,{thr:0,brk:1,steer:0});
   if(S.js2)eval(S.js2);
   const car=E('car');car.visible=true;const THREE=window.THREE;const V=new THREE.Vector3(),Tt=new THREE.Vector3(),c=S.cam;
   if(c)D.camHook=cam=>{car.updateMatrixWorld(true);V.set(c[0],c[1],c[2]);car.localToWorld(V);Tt.set(c[3],c[4],c[5]);car.localToWorld(Tt);cam.position.copy(V);cam.up.set(0,1,0);cam.lookAt(Tt);cam.fov=c[6];cam.updateProjectionMatrix();};
   if(S.top){const p=D.posAt(S.top[0],S.top[1]);D.camHook=cam=>{cam.position.set(p.x,p.y+S.top[2],p.z);cam.up.set(Math.sin(p.h),0,Math.cos(p.h));cam.lookAt(p.x,p.y,p.z);cam.fov=60;cam.updateProjectionMatrix();};}
   const LK=E('LOOK');LK.drag=null;LK.yaw=LK.pitch=LK.ty=LK.tp=0;
   await new Promise(r=>{let n=0;const f=()=>{if(++n>=16)r();else requestAnimationFrame(f);};requestAnimationFrame(f);});
   const R=E('renderer');R.info.autoReset=false;R.info.reset();await new Promise(r=>requestAnimationFrame(r));
   const out={calls:R.info.render.calls,tris:R.info.render.triangles,lvl:E('hqLevel()'),s:Math.round(E('sim.s')),progs:R.info.programs.length};R.info.autoReset=true;
   if(S.rep)try{out.rep=eval(S.rep);}catch(e){out.rep='ERR '+e.message;}
   let s2=document.getElementById('__hqhide');if(!s2){s2=document.createElement('style');s2.id='__hqhide';document.head.appendChild(s2);}
   s2.textContent='*{visibility:hidden!important}canvas{visibility:visible!important}';return out;},[S,HQV]);
  await frames(pg,3);await pg.screenshot({path:path.join(OUT,HQV+'_'+k+'.png')});
  await pg.evaluate(()=>{document.getElementById('__hqhide').textContent='';const LK=window.__ev('LOOK');LK.drag=null;LK.ty=LK.tp=0;window.__dojo.camHook=null;window.__v23weather=null;});
  info[k]=r;console.log(TAG,HQV,k,JSON.stringify(r),((Date.now()-t0)/1000|0)+'s');fs.writeFileSync(fi,JSON.stringify(info,null,1));}
 }finally{console.log('errs',JSON.stringify(errs.slice(0,10)));await br.close();}})();
