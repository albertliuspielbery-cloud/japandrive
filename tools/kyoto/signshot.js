// [1.4-KYOTO] 路線標誌改前／改後：富士（駐停車禁止、横断歩道、徐行）、沖繩（徐行）；KYS.off＝true 是改前
// 用法：flock /home/claude/wk/chromium.lock timeout 900 node tools/kyoto/signshot.js → tools/work/kyoto/raw/sign_<改前|改後>_<key>_<s>.png
const {open,frames}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const OUT=path.join(env.WORK,'kyoto','raw');fs.mkdirSync(OUT,{recursive:true});
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'other',tires:'summer',quality:'high',hq:'on',car:'yaris'});
const LIST=[['fuji',2575],['fuji',2790],['okinawa',610]];
(async()=>{const {br,pg,errs}=await open(360,360,2,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.lang','zh');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{for(const off of[true,false])for(const[key,s]of LIST){await pg.evaluate(async([key,s,off])=>{const D=window.__dojo,E=window.__ev;E('KYS.off='+off);D.manual=true;D.camHook=null;const i=D.LEVELS.findIndex(l=>l.key===key);D.LEVELS[i].tod='day';D.startLevel(i);
    for(const n of (D.LEVELS[i]._st&&D.LEVELS[i]._st.npc)||[])n.hide=1;D.teleport(s-13,0);for(let n=0;n<10;n++)D.runFrame(1/60,{thr:0,brk:1,steer:0});
    const car=E('car');const THREE=window.THREE;const V=new THREE.Vector3(),T=new THREE.Vector3();
    D.camHook=cam=>{car.updateMatrixWorld(true);V.set(.8,1.9,2);car.localToWorld(V);T.set(2.75,2.2,13);car.localToWorld(T);cam.position.copy(V);cam.up.set(0,1,0);cam.lookAt(T);cam.fov=22;cam.updateProjectionMatrix();};
    await new Promise(r=>{let n=0;const f=()=>{if(++n>=12)r();else requestAnimationFrame(f);};requestAnimationFrame(f);});
    let s2=document.getElementById('__hqhide');if(!s2){s2=document.createElement('style');s2.id='__hqhide';document.head.appendChild(s2);}s2.textContent='*{visibility:hidden!important}canvas{visibility:visible!important}';},[key,s,off]);
   await frames(pg,3);await pg.screenshot({path:path.join(OUT,`sign_${off?'before':'after'}_${key}_${s}.png`)});console.log(off?'before':'after',key,s);}
  await pg.evaluate(()=>{window.__ev('KYS.off=false');});
 }finally{console.log('errs',JSON.stringify(errs.slice(0,5)));await br.close();}})();
