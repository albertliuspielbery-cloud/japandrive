// [1.5-CARS] 鐵道橋（ガード下）預覽：「日本交通規則練習」s 1205，改前／改後 × 車內／追車（極高畫質、露營車）
// 用法：flock /home/claude/wk/chromium.lock timeout 880 node tools/cars15/rail_shots.js → tools/work/cars15/rail/（ONLY=名稱,…）
const {open,frames}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const OUT=path.join(env.WORK,'cars15','rail');fs.mkdirSync(OUT,{recursive:true});
const SRC=fs.readFileSync(path.join(__dirname,'rail15.js'),'utf8');
const SET=c=>JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:'ultra',car:c,drive:'4wd',tod:'day',weather:'clear'});
const S0=1205,SHOTS=[ // [名稱, 加橋, 位置, 車內, 寬, 高, 跑幾格]
 ['ck_before',0,S0-56,1,932,430,6],['ck_after',1,S0-56,1,932,430,6],['ck_under',1,S0-22,1,932,430,6],
 ['chase_before',0,S0-6,0,430,932,6],['chase_after',1,S0-6,0,430,932,6],['side_after',1,S0-6,2,932,430,6]];   // 診斷用的俯視：['top_after',1,S0-6,3,932,430,6]
const ONLY=process.env.ONLY?process.env.ONLY.split(','):null;
(async()=>{for(const [name,add,s,ck,w,h,nf] of SHOTS){if(ONLY&&!ONLY.includes(name))continue;
 const {br,pg,errs}=await open(w,h,1.5,{init:`window.__seed=s=>{Math.random=function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET('camper'))});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}localStorage.setItem('snowdojo.lang','zh');localStorage.setItem('snowdojo.lpTip','1');window.__LANG='zh';`});
 try{if(add)await pg.evaluate(src=>{if(!(window.__dojo.c15&&window.__dojo.c15.R15))window.__ev(src);},SRC);   // 已經放進遊戲（game15.js）就不再加原型   // 遊戲的變數在主程式的範圍裡：用 __ev 在那裡執行
  const r=await pg.evaluate(async([s,ck,nf])=>{const D=window.__dojo,E=window.__ev;const st=E('settings');if(st.hq!=='ultra')E('hqSetLevel')('ultra');
   D.setCar('camper');E('visSetView')(ck===1);const i=D.LEVELS.findIndex(l=>l.key==='rules');window.__seed(1000+i);D.startLevel(i);D.manual=true;
   for(let n=0;n<20;n++)D.runFrame(1/60,D.coachPolicy());E('cd=0');document.getElementById('count').hidden=true;D.teleport(s,4);   // 開場倒數直接跳過for(let n=0;n<nf;n++)D.runFrame(1/60,{thr:.12,brk:0,steer:0});
   const S1=1205;if(ck===2){const P=E('posAt'),p=P(S1-17,-3.7),q=P(S1-1,1.2);D.camHook=cam=>{cam.position.set(p.x,p.y+1.6,p.z);cam.lookAt(q.x,q.y+2.6,q.z);};}
   if(ck===3){const P=E('posAt'),p=P(S1-60,0),q=P(S1,0);D.camHook=cam=>{cam.position.set(p.x,p.y+70,p.z);cam.lookAt(q.x,q.y,q.z);};}
   try{D.hud();}catch(e){}   // 手動跑格時 HUD 不會自己更新（速度）
   await new Promise(r=>{let n=0;const f=()=>{if(++n>=10)r();else requestAnimationFrame(f);};requestAnimationFrame(f);});
   const R=window.__r15||(D.c15&&D.c15.R15)||{};return{s:+D.sim.s.toFixed(1),d:+D.sim.d.toFixed(2),type:E('car.userData.type'),gb:R.gb,hid:R.hid,big:R.big,err:R.err,
    signs:(E('L.signs')||[]).filter(q=>q.c15).map(q=>q.s+'/'+q.sym+'/'+(q.say||'').slice(0,12)),calls:E('renderer.info.render.calls')};},[s,ck,nf]);
  await frames(pg,2);await pg.screenshot({path:path.join(OUT,name+'.png'),timeout:240000});console.log(name,JSON.stringify(r));
 }finally{console.log('errs',JSON.stringify(errs.slice(0,5)));await br.close();}}})();
