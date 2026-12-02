// [1.3-STREET2] 各關 S2 統計（建關時間、區塊數、三角形、房子種類）＋頁面錯誤
const {open}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const HQV=process.argv[2]||'ultra',ONLY=(process.argv[3]||'okinawa,kyushu,hwy,city,park,rain,fuji').split(',');
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'other',tires:'summer',quality:'high',hq:HQV,car:'yaris'});
(async()=>{const {br,pg,errs}=await open(430,932,1,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{for(const k of ONLY){const r=await pg.evaluate(async k=>{const D=window.__dojo,E=window.__ev;const i=D.LEVELS.findIndex(l=>l.key===k);D.manual=true;const t0=performance.now();D.startLevel(i);const bt=performance.now()-t0;for(let n=0;n<30;n++)D.runFrame(1/60,D.coachPolicy());
   await new Promise(r=>requestAnimationFrame(r));return{bt:Math.round(bt),st:E('S2.stats'),elog:E("typeof __ELOG!=='undefined'?__ELOG.slice(-3):null")};},k);console.log(k,JSON.stringify(r));}
 }finally{console.log('errs',JSON.stringify(errs.slice(0,10)));await br.close();}})();
