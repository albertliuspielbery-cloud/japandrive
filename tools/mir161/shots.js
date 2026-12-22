// [1.6.1-MIR] 車內後照鏡檢查截圖（改自 cabin14/shots.js；ROOF=1 小跑車車頂開；VIEWS 加 mir／dl／dr 近看）
// [1.4-CABIN] 每台車的車內預覽截圖（橫拿，白天晴天）：在 App 打包副本上拍（tools/hq/lib.js 掛 window.__ev）
// 用法：flock /home/claude/wk/chromium.lock timeout 880 node tools/cabin14/shots.js <tag> <off|on|ultra> [車,車…|all]
// 環境變數：LV=kyushu S=1200（關卡與位置）、VIEWS=main,over（over＝鏡頭往後拉看整個儀表板，車內留在駕駛眼睛）、APP_HTML 指到別的打包（改前）
// 輸出 tools/work/cabin14/<tag>_<hq>_<車>_<view>.png
const {open,frames}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const TAG=process.argv[2]||'x',HQV=process.argv[3]||'ultra',DPR=+(process.env.DPR||1.2),VW=+(process.env.VW||932),VH=+(process.env.VH||430);
const ALL=['kei','aqua','fit','yaris','prius','forester','freed','sienta','noah','serena','alphard','hiace','ryusei','hokushin'];
const CARS=(!process.argv[4]||process.argv[4]==='all')?ALL:process.argv[4].split(',');
const VIEWS=(process.env.VIEWS||'main,over').split(',');
const LV=process.env.LV||'kyushu',S0=+(process.env.S||1200),TOD=process.env.TOD||'day',WX=process.env.WX||'clear';
const OUT=path.join(env.WORK,'mir161');fs.mkdirSync(OUT,{recursive:true});
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'landscape',season:'winter',tires:'stud',quality:'high',hq:HQV,car:CARS[0]});
const VIEW={wide:{yaw:0,pitch:0,cam:{p:[0,0,0],t:[-.3,.05,-1],fov:88}},mir:{yaw:0,pitch:0,cam:{p:[0,0,0],t:[-.44,.26,-.56],fov:34}},dl:{yaw:0,pitch:0,cam:{p:[0,0,0],t:[-1.25,-.08,-.75],fov:34}},dr:{yaw:0,pitch:0,cam:{p:[0,0,0],t:[.62,-.08,-.75],fov:34}},main:{yaw:0,pitch:-.06},over:{yaw:0,pitch:0,cam:{p:[-.1,.14,.52],t:[-.3,-.33,-.75],fov:62}}};
// 預覽用：鏡頭搬到別的位置，但車內留在駕駛眼睛（window.__ck14cam={p,t,fov}，鏡頭空間座標）
const CAMHOOK='// 預覽用：鏡頭搬到別的位置，但車內留在駕駛眼睛（window.__ck14cam={p:[x,y,z],t:[x,y,z],fov}，鏡頭空間座標）\n{const _vu=visCockpitUpdate;visCockpitUpdate=function(dt,P,wk){const r=_vu.apply(this,arguments);const o=window.__ck14cam;if(o&&VCK.grp.visible){const q=VCK.grp.quaternion,p=VCK.grp.position;\n const a=new THREE.Vector3(...o.p).applyQuaternion(q).add(p),t=new THREE.Vector3(...o.t).applyQuaternion(q).add(p),up=new THREE.Vector3(0,1,0).applyQuaternion(q);camera.position.copy(a);camera.up.copy(up);camera.lookAt(t);camera.fov=o.fov||70;camera.updateProjectionMatrix();camera.updateMatrixWorld();}return r;};}\n';
(async()=>{const {br,pg,errs}=await open(VW,VH,DPR,{init:`window.__ROOF=${process.env.ROOF==='1'};window.__seed=s=>{Math.random=function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};window.__seed(777);if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{for(let k=0;k<5;k++){try{await pg.waitForFunction(()=>window.__dojo&&window.__ev,null,{timeout:300000});await pg.waitForTimeout(1500);if(!await pg.evaluate(()=>window.__ck14hook))await pg.evaluate(src=>{window.__ev(src);window.__ck14hook=1;},CAMHOOK);break;}catch(e){console.log('retry',e.message.slice(0,80));}}
  const info={};
  for(const car of CARS){const t0=Date.now();
   const r=await pg.evaluate(async([car,HQV,LV,S0,TOD,WX])=>{const D=window.__dojo,E=window.__ev;
    const st=E('settings');st.weather=WX;st.tod=TOD;st.car=car;D.setCar(car);try{D.c15&&D.c15.c15RoofSet(window.__ROOF);}catch(e){}if(st.hq!==HQV)E('hqSetLevel')(HQV);
    D.manual=true;D.camHook=null;E('visSetView')(true);
    const i=D.LEVELS.findIndex(l=>l.key===LV);const t0=D.LEVELS[i].tod;D.LEVELS[i].tod=TOD;window.__seed(1000+i);D.startLevel(i);
    for(let n=0;n<20;n++)D.runFrame(1/60,D.coachPolicy());D.teleport(S0,0);
    for(let n=0;n<60;n++)D.runFrame(1/60,D.coachPolicy());
    D.LEVELS[i].tod=t0;E('coachEl').hidden=true;
    let s2=document.getElementById('__hqhide');if(!s2){s2=document.createElement('style');s2.id='__hqhide';document.head.appendChild(s2);}s2.textContent='*{visibility:hidden!important}canvas{visibility:visible!important}';
    const R=E('renderer');R.info.autoReset=false;R.info.reset();await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));R.info.reset();await new Promise(r=>requestAnimationFrame(r));
    const calls=R.info.render.calls,tris=R.info.render.triangles;R.info.autoReset=true;
    return{lvl:E('hqLevel()'),s:Math.round(E('sim.s')),calls,tris,eye:+E('camera.position.y').toFixed(2),dbg:(()=>{try{return E('typeof M161!=="undefined"?M161.dbg:null');}catch(e){return null;}})()};},[car,HQV,LV,S0,TOD,WX]);
   for(const v of VIEWS){const V=VIEW[v];
    await pg.evaluate(async V=>{const E=window.__ev;const LK=E('LOOK');LK.drag={};LK.ty=LK.yaw=V.yaw;LK.tp=LK.pitch=V.pitch;window.__ck14cam=V.cam||null;if(V.cam){LK.drag=null;LK.ty=LK.tp=LK.yaw=LK.pitch=0;}
     await new Promise(r=>{let n=0;const f=()=>{if(++n>=8)r();else requestAnimationFrame(f);};requestAnimationFrame(f);});},V);
    await frames(pg,2);await pg.screenshot({path:path.join(OUT,`${TAG}_${HQV}_${TOD}_${car}${process.env.ROOF==='1'?'o':''}_${v}.png`),timeout:240000});}
   await pg.evaluate(()=>{window.__ck14cam=null;const LK=window.__ev('LOOK');LK.drag=null;LK.ty=LK.tp=0;const h=document.getElementById('__hqhide');if(h)h.textContent='';});
   info[car]=r;console.log(car,JSON.stringify(r),((Date.now()-t0)/1000|0)+'s');
   {const fn=path.join(OUT,`${TAG}_${HQV}_info.json`);let o={};try{o=JSON.parse(fs.readFileSync(fn,'utf8'));}catch(e){}o[car]=r;fs.writeFileSync(fn,JSON.stringify(o,null,1));}}
 }finally{console.log('errs',JSON.stringify(errs.slice(0,10)));await br.close();}})();
