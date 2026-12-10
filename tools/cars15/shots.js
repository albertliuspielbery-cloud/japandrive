// [1.5-CARS] 完成圖（實際遊戲畫面）：小跑車車頂開的車內（極高／標準）、車外追車視角、電動車的電量 HUD（直拿手機）
// 用法：flock /home/claude/wk/chromium.lock timeout 880 node tools/cars15/shots.js → tools/work/cars15/game/（ONLY=名稱,… 只拍某幾張）
const {open,frames}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const OUT=path.join(env.WORK,'cars15','game');fs.mkdirSync(OUT,{recursive:true});
const SET=c=>JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:'ultra',car:c,drive:'ff',tod:'day',weather:'clear'});
const SHOTS=[ // [名稱, 車, 車頂開, 畫質, 關卡, 位置, 車內, 寬, 高]
 ['rs_open_ck_ultra','rs15',1,'ultra','kyushu',1200,1,932,430],['rs_open_ck_off','rs15',1,'off','kyushu',1200,1,932,430],['rs_closed_ck_ultra','rs15',0,'ultra','kyushu',1200,1,932,430],
 ['rs_open_chase','rs15',1,'ultra','okinawa',600,0,430,932],['ev_hud','ev15',0,'ultra','biei',400,0,430,932],
 ['camper_chase','camper',0,'ultra','okinawa',292,0,430,932],['camper_sign','camper',0,'ultra','okinawa',2607,1,932,430],['camper_ck','camper',0,'ultra','okinawa',292,1,932,430],['camper_snow','camper',0,'ultra','biei',400,0,430,932]];
const ONLY=process.env.ONLY?process.env.ONLY.split(','):null;
(async()=>{for(const [name,car,op,hq,lv,s,ck,w,h] of SHOTS){if(ONLY&&!ONLY.includes(name))continue;const {br,pg,errs}=await open(w,h,1.5,{init:`window.__seed=s=>{Math.random=function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};window.__seed(777);localStorage.setItem('snowdojo.settings',${JSON.stringify(SET(car))});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');localStorage.setItem('snowdojo.roof15','${op}');localStorage.setItem('snowdojo.lang','zh');`});
 try{const r=await pg.evaluate(async([car,hq,lv,s,ck])=>{const D=window.__dojo,E=window.__ev;const st=E('settings');if(st.hq!==hq)E('hqSetLevel')(hq);
   D.setCar(car);E('visSetView')(!!ck);const i=D.LEVELS.findIndex(l=>l.key===lv);window.__seed(1000+i);D.startLevel(i);D.manual=true;
   for(let n=0;n<20;n++)D.runFrame(1/60,D.coachPolicy());D.teleport(s,0);for(let n=0;n<90;n++)D.runFrame(1/60,D.coachPolicy());
   await new Promise(r=>{let n=0;const f=()=>{if(++n>=10)r();else requestAnimationFrame(f);};requestAnimationFrame(f);});
   return{lvl:E('hqLevel()'),type:E('car.userData.type'),open:E('C15.open'),kmh:Math.round(E('sim.speed')*3.6),bat:(document.getElementById('c15bat')||{}).textContent};},[car,hq,lv,s,ck]);
  await frames(pg,2);await pg.screenshot({path:path.join(OUT,name+'.png'),timeout:240000});console.log(name,JSON.stringify(r));
 }finally{console.log('errs',JSON.stringify(errs.slice(0,5)));await br.close();}}})();
