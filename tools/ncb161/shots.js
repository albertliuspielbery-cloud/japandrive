// [1.6.1-NCB] 遊戲畫面截圖：車內（高畫質／標準）、選車視窗（加入前／後）
// 用法（repo 根目錄，先 python3 app/mkapp.py）：
//   flock /home/claude/wk/chromium.lock timeout 880 node tools/ncb161/shots.js cabin [車,…]   → tools/work/ncb161/game/ck_<車>_<畫質>_<視角>.png
//   flock … node tools/ncb161/shots.js pick <tag>   （APP_HTML 指到 main 的打包＝加入前）  → tools/work/ncb161/game/pick_<tag>_<n>.png
const {open,frames}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const OUT=path.join(env.WORK,'ncb161','game');fs.mkdirSync(OUT,{recursive:true});
const PART=process.argv[2]||'cabin';
const SET=(car,col,land,hq)=>JSON.stringify({agreed:'2026-10-21.1',holdPref:land?'landscape':'portrait',season:'winter',tires:'stud',quality:'high',hq:hq||'ultra',car,carColor:col,tod:'day',weather:'clear'});
const SEED=`window.__seed=s=>{Math.random=function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};window.__seed(777);`;
const CAMHOOK='{const _vu=visCockpitUpdate;visCockpitUpdate=function(dt,P,wk){const r=_vu.apply(this,arguments);const o=window.__ck14cam;if(o&&VCK.grp.visible){const q=VCK.grp.quaternion,p=VCK.grp.position;\n const a=new THREE.Vector3(...o.p).applyQuaternion(q).add(p),t=new THREE.Vector3(...o.t).applyQuaternion(q).add(p),up=new THREE.Vector3(0,1,0).applyQuaternion(q);camera.position.copy(a);camera.up.copy(up);camera.lookAt(t);camera.fov=o.fov||70;camera.updateProjectionMatrix();camera.updateMatrixWorld();}return r;};}\n';
async function cabin(){
 const CARS=(process.argv[3]||'sed16,suv16,cpe16').split(','),HQS=(process.env.HQS||'ultra').split(','),VIEWS=(process.env.VIEWS||'main,over').split(',');
 const VIEW={main:{yaw:0,pitch:-.06},mir:{yaw:.32,pitch:.3},over:{yaw:0,pitch:0,cam:{p:[-.1,.14,.52],t:[-.3,-.33,-.75],fov:62}}};
 const {br,pg,errs}=await open(932,430,1.2,{init:SEED+`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET('yaris','silver',true))});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{await pg.evaluate(src=>window.__ev(src),CAMHOOK);const info={};
  for(const hq of HQS)for(const car of CARS){
   const r=await pg.evaluate(async([car,hq])=>{const D=window.__dojo,E=window.__ev;const MAIN={sed16:'n16_navy',suv16:'n16_olive',cpe16:'n16_orange'};
    const st=E('settings');st.weather='clear';st.tod='day';E('gameSelectCar')(car);st.carColor=MAIN[car]||'silver';E('setPlayerPaint')();if(E('hqLevel()')!==({off:0,on:1,ultra:2})[hq])E('hqSetLevel')(hq);
    D.manual=true;D.camHook=null;E('visSetView')(true);const i=D.LEVELS.findIndex(l=>l.key==='kyushu');window.__seed(1000+i);D.startLevel(i);
    for(let n=0;n<20;n++)D.runFrame(1/60,D.coachPolicy());D.teleport(1200,0);for(let n=0;n<60;n++)D.runFrame(1/60,D.coachPolicy());E('coachEl').hidden=true;
    let s2=document.getElementById('__hqhide');if(!s2){s2=document.createElement('style');s2.id='__hqhide';document.head.appendChild(s2);}s2.textContent='*{visibility:hidden!important}canvas{visibility:visible!important}';
    await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
    return{lvl:E('hqLevel()'),type:E('car.userData.type'),ck:E('HQC.ck&&HQC.ck.k14type'),f24:E('F24.ckType||""'),eye:+E('camera.position.y').toFixed(2)};},[car,hq]);
   for(const v of VIEWS){const V=VIEW[v];
    await pg.evaluate(async V=>{const E=window.__ev;if(window.__dojo.state()==='pause')E('resume()');const LK=E('LOOK');LK.drag={};LK.ty=LK.yaw=V.yaw;LK.tp=LK.pitch=V.pitch;window.__ck14cam=V.cam||null;if(V.cam){LK.drag=null;LK.ty=LK.tp=LK.yaw=LK.pitch=0;}
     await new Promise(r=>{let n=0;const f=()=>{if(++n>=8)r();else requestAnimationFrame(f);};requestAnimationFrame(f);});},V);
    await frames(pg,2);await pg.screenshot({path:path.join(OUT,`ck_${car}_${hq}_${v}.png`),timeout:240000});}
   await pg.evaluate(()=>{window.__ck14cam=null;const LK=window.__ev('LOOK');LK.drag=null;LK.ty=LK.tp=0;const h=document.getElementById('__hqhide');if(h)h.textContent='';});
   info[car+'_'+hq]=r;console.log(car,hq,JSON.stringify(r));}
 }finally{console.log('errs',JSON.stringify(errs.slice(0,10)));await br.close();}}
// 選車視窗（直式手機 430×932 @2x）：開視窗、捲到新車那一段各拍一張；加入前（main）拍同樣位置
async function pick(){const tag=process.argv[3]||'after';
 const {br,pg,errs}=await open(430,932,2,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET('prius','silver',false,'on'))});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');localStorage.setItem('snowdojo.lang','zh');}`});
 try{await pg.evaluate(async()=>{const E=window.__ev;E('gameCarPickOpen')();await new Promise(r=>setTimeout(r,500));});
  const spots=[['fit',0],['ev15',1]];   // 第一張：轎車、跑車那兩列；第二張：跑車、大型休旅那兩列
  for(const [k,n] of spots){const r=await pg.evaluate(async k=>{const el=document.getElementById('gmCarPick');const c=el.querySelector('.gm-car[data-v="'+k+'"]');if(!c)return null;
    const sc=el.querySelector('.sheet')||el;c.scrollIntoView({block:'start'});const body=el.querySelector('.gm-pick-body');if(body)body.scrollTop-=8;await new Promise(r=>setTimeout(r,400));
    return [...el.querySelectorAll('.gm-car')].map(b=>b.dataset.v).join(',');},k);
   await frames(pg,3);await pg.screenshot({path:path.join(OUT,`pick_${tag}_${n}.png`)});console.log(tag,n,r);}
 }finally{console.log('errs',JSON.stringify(errs.slice(0,10)));await br.close();}}
(async()=>{if(PART==='cabin')await cabin();if(PART==='pick')await pick();})();
