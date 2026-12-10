// [1.5-CARS] 選車畫面截圖（App、還沒買完整版）：露營車卡片的鎖頭與「完整版」徽章 → tools/work/cars15/game/pick_lock.png
// 用法：flock /home/claude/wk/chromium.lock timeout 600 node tools/cars15/pickshot.js
const {open,frames}=require('../hq/lib');const path=require('path');const env=require('../lib/env');
(async()=>{const set=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:'on',car:'hiace',carColor:'pearl',tod:'day',weather:'clear'});
 const {br,pg,errs}=await open(430,932,1.5,{init:`window.__APP=1;window.__IAP_FORCE=1;localStorage.setItem('snowdojo.settings',${JSON.stringify(set)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.lang','zh');`});
 try{const r=await pg.evaluate(async()=>{const E=window.__ev;E('gameCarPickOpen')();await new Promise(r=>setTimeout(r,400));const c=document.querySelector('#gmCarPick .gm-car[data-v="camper"]');if(c)c.scrollIntoView({block:'center'});
   await new Promise(r=>setTimeout(r,300));return{lock:c&&c.classList.contains('iap-locked'),y:c?c.getBoundingClientRect().top:null};});
  await frames(pg,3);await pg.screenshot({path:path.join(env.WORK,'cars15','game','pick_lock.png')});console.log(JSON.stringify(r));
 }finally{console.log('errs',JSON.stringify(errs.slice(0,5)));await br.close();}})();
