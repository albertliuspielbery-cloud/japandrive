// [1.6.1-PPL] 腳踏車騎士近拍（京都：kyc1 學生、kyc2 觀光）。用法：node rider.js <tag> <hq>（APP_HTML＝改前打包）→ tools/work/ppl161/rider_<tag>_<hq>.png
const {open,frames}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const TAG=process.argv[2]||'a',HQV=process.argv[3]||'on';const OUT=path.join(env.WORK,'ppl161');fs.mkdirSync(OUT,{recursive:true});
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'landscape',season:'other',tires:'summer',quality:'high',hq:HQV,car:'yaris'});
(async()=>{const {br,pg,errs}=await open(900,540,1.2,{init:`window.__seed=s=>{Math.random=function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};window.__seed(777);if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{await pg.waitForTimeout(1500);
  const r=await pg.evaluate(async()=>{const D=window.__dojo,E=window.__ev,THREE=window.THREE;const st=E('settings');st.weather='clear';st.tod='day';D.manual=true;D.camHook=null;E('visSetView')(false);
   const i=D.LEVELS.findIndex(l=>l.key==='kyoto');window.__seed(1000+i);D.startLevel(i);for(let n=0;n<20;n++)D.runFrame(1/60,D.coachPolicy());D.teleport(752,0);for(let n=0;n<20;n++)D.runFrame(1/60,{thr:0,brk:1,steer:0});
   E('coachEl').hidden=true;const npc=E('L')._st.npc,f=id=>npc.find(n=>n.id===id);const k1=f('kyc1'),k2=f('kyc2');if(k1)Object.assign(k1,{ph:'ride',hide:0,s:771,v:0});if(k2)Object.assign(k2,{ph:'ride',hide:0,s:774.5,v:0,d:1.4});
   for(let n=0;n<4;n++)D.runFrame(1/60,{thr:0,brk:1,steer:0});const posAt=E('posAt');
   const rf=n=>new Promise(r=>{let k=0;const g=()=>{if(++k>=n)r();else requestAnimationFrame(g);};requestAnimationFrame(g);});
   const a=posAt(768.4,-.2),b=posAt(773,0),cp=new THREE.Vector3(a.x,a.y+1.45,a.z),tp=new THREE.Vector3(b.x,b.y+1.0,b.z);
   D.camHook=cam=>{cam.position.copy(cp);cam.up.set(0,1,0);cam.lookAt(tp);cam.fov=48;cam.updateProjectionMatrix();};
   let s2=document.getElementById('__hqhide');if(!s2){s2=document.createElement('style');s2.id='__hqhide';document.head.appendChild(s2);}s2.textContent='*{visibility:hidden!important}canvas{visibility:visible!important}';
   await rf(14);return{k1:k1&&[k1.s,k1.d,k1.ph],mv:D.mv&&D.mv.stats?D.mv.stats():null};});
  await frames(pg,2);await pg.screenshot({path:path.join(OUT,`rider_${TAG}_${HQV}.png`)});console.log(JSON.stringify(r));
 }finally{console.log('errs',JSON.stringify(errs.slice(0,6)));await br.close();}})();
