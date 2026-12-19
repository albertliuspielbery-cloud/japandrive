// [1.6.1-PPL] 人形棚拍：市區關人行道上排一列所有型別（站／走），鏡頭近拍。用法：node lineup.js <tag> <off|on|ultra> [季節 tod]
// APP_HTML 指改前打包＝改前（改前沒有 office/student/worker，會畫成 adult）
const {open,frames}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const TAG=process.argv[2]||'x',HQV=process.argv[3]||'on',LVK=process.env.LV||'city',TOD=process.env.TOD||'day';
const OUT=path.join(env.WORK,'ppl161');fs.mkdirSync(OUT,{recursive:true});
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'landscape',season:'other',tires:'summer',quality:'high',hq:HQV,car:'yaris'});
const VW=+(process.env.VW||900),VH=+(process.env.VH||600);
(async()=>{const {br,pg,errs}=await open(VW,VH,+(process.env.DPR||1.5),{init:`window.__seed=s=>{Math.random=function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};window.__seed(777);if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{await pg.waitForTimeout(1500);
 const scenes=(process.env.SC||'stand,walk').split(',');
 for(const sc of scenes){
 const r=await pg.evaluate(async({sc,LVK,TOD})=>{const D=window.__dojo,E=window.__ev,THREE=window.THREE;E('renderer').debug.checkShaderErrors=true;const st=E('settings');st.weather='clear';st.tod=TOD;D.manual=true;D.camHook=null;E('visSetView')(false);
   const i=D.LEVELS.findIndex(l=>l.key===LVK),lv=D.LEVELS[i],t0=lv.tod;lv.tod=TOD;window.__seed(1000+i);D.startLevel(i);for(let n=0;n<20;n++)D.runFrame(1/60,D.coachPolicy());const S0=+(window.__S0||104);D.teleport(S0,0);
   for(let n=0;n<30;n++)D.runFrame(1/60,{thr:0,brk:1,steer:0});lv.tod=t0;E('coachEl').hidden=true;const posAt=E('posAt');
   const objs=[];E('world').traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&o.geometry&&o.geometry.attributes.position&&o.visible)objs.push(o);});const rc=new THREE.Raycaster();rc.camera=E('camera');
   const gy=p=>{rc.set(new THREE.Vector3(p.x,p.y+3,p.z),new THREE.Vector3(0,-1,0));const h=rc.intersectObjects(objs,false).find(h=>h.face&&h.face.normal.y>.5);return h?h.point.y:p.y;};
   const T=(window.__TYPES||'adult,office,student,coat,down,kid,elder,umbrella,worker').split(',');const L=[];const walk=sc==='walk';
   for(let j=0;j<T.length;j++){const p=posAt(S0+14+j*1.05,4.2+(j%2)*.25);L.push({id:500+j*7,type:T[j],x:p.x,z:p.z,y:gy(p),heading:p.h+(walk?(j%2?Math.PI/2:-Math.PI/2):-Math.PI/2+.25),anim:walk?'walk':'stand',speed:walk?1.25:0});}
   window.__v23ped=L;const rf=n=>new Promise(r=>{let k=0;const f=()=>{if(++k>=n)r();else requestAnimationFrame(f);};requestAnimationFrame(f);});
   const a=posAt(S0+14+T.length*.52,.3),b=posAt(S0+14+T.length*.52,4.3),cp=new THREE.Vector3(a.x,a.y+1.45,a.z),tp=new THREE.Vector3(b.x,b.y+1.0,b.z);
   D.camHook=cam=>{cam.position.copy(cp);cam.up.set(0,1,0);cam.lookAt(tp);cam.fov=+(window.__FOV||62);cam.updateProjectionMatrix();};
   let s2=document.getElementById('__hqhide');if(!s2){s2=document.createElement('style');s2.id='__hqhide';document.head.appendChild(s2);}s2.textContent='*{visibility:hidden!important}canvas{visibility:visible!important}';
   E('renderer').shadowMap.needsUpdate=true;await rf(14);const R=E('renderer');R.info.autoReset=false;R.info.reset();await rf(1);const calls=R.info.render.calls,tris=R.info.render.triangles;R.info.autoReset=true;
   return{calls,tris,types:D.ppl?D.ppl.types():null};},{sc,LVK,TOD});
  await frames(pg,2);await pg.screenshot({path:path.join(OUT,`lu_${TAG}_${HQV}_${sc}.png`)});console.log(sc,JSON.stringify(r));
  await pg.evaluate(()=>{window.__dojo.camHook=null;window.__v23ped=null;});}
 }finally{console.log('errs',JSON.stringify(errs.slice(0,8)));await br.close();}})();
