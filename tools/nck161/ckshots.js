// [1.6.1-NCK] 實際遊戲畫面：新車的車內視角（極高／標準）＋追車視角
// 用法：flock /home/claude/wk/chromium.lock timeout 880 node tools/nck161/ckshots.js [名稱,…] → tools/work/nck161/g_<名稱>.png
const {open,frames}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const OUT=path.join(env.WORK,'nck161');fs.mkdirSync(OUT,{recursive:true});
const SET=(c,hq,season)=>JSON.stringify({agreed:'2026-10-21.1',holdPref:'landscape',season:season||'other',tires:'summer',quality:'high',hq,car:c,carColor:'pearl',drive:'4wd',tod:'day',weather:'clear'});
const SHOTS=[ // [名稱, 車, 畫質, 關卡, 位置, 車內, 寬, 高]
 ['ck_keiht_ultra','keiht','ultra','okinawa',600,1,932,430],['ck_keitr_ultra','keitr','ultra','okinawa',600,1,932,430],
 ['ck_keiht_off','keiht','off','okinawa',600,1,932,430],['ck_keitr_off','keitr','off','okinawa',600,1,932,430],
 ['ch_keiht_ultra','keiht','ultra','okinawa',600,0,430,932],['ch_keitr_ultra','keitr','ultra','biei',400,0,430,932]];
const ONLY=process.argv[2]?process.argv[2].split(','):null;
(async()=>{let cur=null;for(const [name,car,hq,lv,s,ck,w,h] of SHOTS){if(ONLY&&!ONLY.includes(name))continue;const {br,pg,errs}=await open(w,h,1.5,{init:`window.__seed=s=>{Math.random=function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};window.__seed(777);localStorage.setItem('snowdojo.settings',${JSON.stringify(SET(car,hq,lv==='biei'?'winter':'other'))});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');localStorage.setItem('snowdojo.lang','zh');`});
 try{const r=await pg.evaluate(async([car,hq,lv,s,ck])=>{const D=window.__dojo,E=window.__ev;if(E('hqLevel()')!==({off:0,on:1,ultra:2})[hq])E('hqSetLevel')(hq);
   D.setCar(car);E('visSetView')(!!ck);const i=D.LEVELS.findIndex(l=>l.key===lv);window.__seed(1000+i);D.startLevel(i);D.manual=true;
   for(let n=0;n<20;n++)D.runFrame(1/60,D.coachPolicy());D.teleport(s,0);for(let n=0;n<90;n++)D.runFrame(1/60,D.coachPolicy());
   await new Promise(r=>{let n=0;const f=()=>{if(++n>=10)r();else requestAnimationFrame(f);};requestAnimationFrame(f);});
   const R=E('renderer');R.info.autoReset=false;R.info.reset();await new Promise(r=>requestAnimationFrame(r));const calls=R.info.render.calls,tris=R.info.render.triangles;R.info.autoReset=true;
   return{lvl:E('hqLevel()'),type:E('car.userData.type'),kmh:Math.round(E('sim.speed')*3.6),calls,tris,err:E('NCK.err'),msg:E('NCK.msg'),ck:!!E('HQC.ck'),k14:E('HQC.ck&&HQC.ck.k14type')};},[car,hq,lv,s,ck]);
  await frames(pg,2);await pg.screenshot({path:path.join(OUT,'g_'+name+'.png'),timeout:240000});console.log(name,JSON.stringify(r));
 }finally{console.log('errs',JSON.stringify(errs.slice(0,5)));await br.close();}}})();
