// [1.2.1-ASC] App Store 截圖原始畫面（1.2.1）：開車場景用 App 打包（tools/hq/lib，可設極高畫質），選車／結果頁用 appT 測試頁
// 用法（repo 根目錄，先 python3 app/mkapp.py、node tools/gen_pages.js）：
//   flock /home/claude/wk/chromium.lock timeout 880 node tools/shots/cap121.js drive zh|en [場景,…]   → tools/work/asc121/raw_<lang>/
//   flock /home/claude/wk/chromium.lock timeout 880 node tools/shots/cap121.js ui zh|en               → 7_car、8_result
// 尺寸 440×956（iPhone 6.9 吋邏輯尺寸），DPR 2.4 → 1056 寬，剛好是 compose121.py 裡畫面的寬度。
const MODE=process.argv[2]||'drive',LG=process.argv[3]||'zh';process.env.PAGE=LG==='en'?'en_appT.html':'appT.html';
const fs=require('fs'),path=require('path');const env=require('../lib/env');
const OUT=path.join(env.WORK,'asc121','raw_'+LG);fs.mkdirSync(OUT,{recursive:true});
const VW=440,VH=956,DPR=+(process.env.DPR||2.4);
const SAFE="(()=>{const add=()=>{const s=document.createElement('style');s.textContent=':root{--sal:0px!important;--sar:0px!important;--sat:62px!important;--sab:34px!important}';(document.head||document.documentElement).appendChild(s);};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',add);else add();})();";
const FLAGS="try{for(const k of['lpTip','lpHint','tabhint','rotHint','tut'])localStorage.setItem('snowdojo.'+k,'1');}catch(e){}";
// 開車場景：lv 關卡、s 位置、wx 天氣、tod（不給＝關卡預設）、ck 車內視角、car 車款
const SC={
 1:{n:'1_snow',lv:'karuizawa',s:1500,kmh:85,wx:'light',tod:'day',ck:0,car:'yaris'},
 2:{n:'2_nav',lv:'gifu',s:1750,kmh:75,wx:'light',tod:'day',ck:1,car:'yaris'},
 3:{n:'3_deer',lv:'abs',wx:'light',tod:'night',ck:1,car:'yaris',deer:150},
 '3b':{n:'3_deer_b',lv:'abs',wx:'light',tod:'night',ck:0,car:'yaris',deer:146},
 '3c':{n:'3_deer_c',lv:'abs',wx:'light',tod:'night',ck:1,car:'yaris',deer:158},
 4:{n:'4_okinawa',lv:'okinawa',s:2450,kmh:50,wx:'clear',tod:'day',ck:0,car:'yaris'},
 5:{n:'5_rain',lv:'rain',s:300,kmh:40,ck:1,car:'yaris'},
 6:{n:'6_crash',crash:1,ck:1},
 '6b':{n:'6_crash_b',crash:1,ck:0},
};
async function drive(){
 const {open,frames}=require('../hq/lib');
 const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:'ultra',car:'yaris'});
 const {br,pg,errs}=await open(VW,VH,DPR,{init:`window.__LANG=${JSON.stringify(LG)};window.__seed=s=>{Math.random=function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};window.__seed(777);if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});${FLAGS}}`+SAFE});
 const ONLY=(process.argv[4]||'1,2,3,4,5,6').split(',');
 try{for(const k of ONLY){const S=SC[k];if(!S)continue;const t0=Date.now();
  if(S.crash){await crash(pg,frames,S);console.log(S.n,((Date.now()-t0)/1000|0)+'s');continue;}
  const r=await pg.evaluate(async S=>{const D=window.__dojo,E=window.__ev;
   const st=E('settings');if(S.wx)st.weather=S.wx;if(S.tod)st.tod=S.tod;st.car=S.car;D.setCar(S.car);if(st.hq!=='ultra')E('hqSetLevel')('ultra');
   D.manual=true;D.camHook=null;E('visSetView')(!!S.ck);
   const i=D.LEVELS.findIndex(l=>l.key===S.lv);const t0=D.LEVELS[i].tod;if(S.tod)D.LEVELS[i].tod=S.tod;window.__seed(1000+i);D.startLevel(i);
   for(let n=0;n<20;n++)D.runFrame(1/60,D.coachPolicy());
   if(S.deer){D.teleport(130,E('sim.d')||0);for(let n=0;n<3;n++)D.runFrame(1/60,D.coachPolicy());D.teleport(S.deer,E('sim.d')||0);for(let n=0;n<6;n++)D.runFrame(1/60,{thr:0.3,brk:0,steer:0});}
   else{if(S.s)D.teleport(S.s,0);if(S.kmh){const sm=E('sim');sm.speed=sm.u=S.kmh/3.6;}E('cam').init=false;for(let n=0;n<120;n++)D.runFrame(1/60,D.coachPolicy());}
   if(S.ck){const LK=E('LOOK');LK.drag={};LK.ty=LK.yaw=0;LK.tp=LK.pitch=-.05;}
   await new Promise(r=>{let n=0;const f=()=>{if(++n>=10)r();else requestAnimationFrame(f);};requestAnimationFrame(f);});
   D.LEVELS[i].tod=t0;const n1=D.n1;if(n1)n1.frame(true);
   for(const e of document.querySelectorAll('.gm-tabhint'))e.remove();if(!document.getElementById('__nocount')){const c=document.createElement('style');c.id='__nocount';c.textContent='#count{display:none!important}';document.head.appendChild(c);}
   return{lvl:E('hqLevel()'),s:Math.round(E('sim.s')),kmh:Math.round(E('sim.speed')*3.6),st:D.state()};},S);
  await frames(pg,3);await pg.screenshot({path:path.join(OUT,S.n+'.png'),timeout:240000});
  await pg.evaluate(()=>{const LK=window.__ev('LOOK');LK.drag=null;LK.ty=LK.tp=0;});
  console.log(S.n,JSON.stringify(r),((Date.now()-t0)/1000|0)+'s');}
 }finally{console.log('errs',JSON.stringify(errs.slice(0,10)));await br.close();}}
// 撞擊：同 tools/n5 的 airbag 場景（自由練習，前方停一台車，50 km/h 撞上，車內視角），撞後數格各存一張
async function crash(pg,frames,C){
 await pg.evaluate(CK=>{const D=window.__dojo,E=window.__ev;const S={lv:'free',kmh:50,back:16,gap:4.4,pool:[420,1.5]};
  if(!document.getElementById('__nocount')){const c=document.createElement('style');c.id='__nocount';c.textContent='#count{display:none!important}';document.head.appendChild(c);}
  const st=E('settings');st.weather='clear';st.tod='day';E('hqSetLevel')('ultra');D.manual=true;D.camHook=null;E('visSetView')(!!CK);
  const i=D.LEVELS.findIndex(l=>l.key===S.lv);D.LEVELS[i].tod='day';D.openBrief(i);D.startLevel(i);for(let n=0;n<10;n++)D.runFrame(1/60,{thr:0,brk:1,steer:0});
  for(const t of D.TR.cars){t.active=false;t.obj.visible=false;t.wait=1e9;}
  const sim=E('sim');E('g19Pool')();const nc=E('G19.npc[1]');const q=D.posAt(S.pool[0],S.pool[1]);nc.visible=true;nc.position.set(q.x,q.y,q.z);nc.rotation.set(0,q.h,0);const tgt={x:q.x,z:q.z};
  const loc=E('locate')(tgt.x,tgt.z,E('locate')(tgt.x,tgt.z,S.pool[0]).i);const h=loc.h,fx=Math.sin(h),fz=Math.cos(h);
  const x0=tgt.x-fx*S.back,z0=tgt.z-fz*S.back,l0=E('locate')(x0,z0,E('locate')(x0,z0,S.pool[0]).i);
  Object.assign(sim,{x:x0,z:z0,psi:Math.atan2(fx,fz),u:S.kmh/3.6,v:0,r:0,speed:S.kmh/3.6,steer:0,i:l0.i,s:l0.s,d:l0.d,y:l0.y,roadH:l0.h,crashKind:'',hitVn:0});E('cam').init=false;
  const LK=E('LOOK');LK.drag={};LK.ty=LK.yaw=0;LK.tp=LK.pitch=-.05;
  const v0=S.kmh/3.6;window.__cinp=()=>({thr:sim.speed<v0?0.5:0,brk:0,steer:0});
  const dist=Math.max(0,S.back-S.gap-v0*0.2);let t=0;while(t<dist/v0&&D.state()==='run'){D.runFrame(1/60,window.__cinp());t+=1/60;}},C.ck);
 for(let f=0;f<(C.ck?4:6);f++){const r=await pg.evaluate(()=>{const D=window.__dojo,E=window.__ev;for(let n=0;n<6&&D.state()==='run';n++)D.runFrame(1/60,window.__cinp());const s=E('sim');return (s.speed*3.6).toFixed(0)+'/'+D.state();});
  if(f>=2){await frames(pg,2);await pg.screenshot({path:path.join(OUT,C.n+'_'+f+'.png'),timeout:240000});}console.log('crash',f,r);}
 await pg.evaluate(()=>{const LK=window.__ev('LOOK');LK.drag=null;LK.ty=LK.tp=0;});}
async function ui(){
 const {open,frames,clickText,clickLast}=require('./lib');
 const T=LG==='en'?{port:'Portrait',win:'Winter snowYou'}:{port:'直拿',win:'會開到下雪'};
 const {br,pg,errs}=await open(VW,VH,DPR,{init:FLAGS,safe:[0,0,62,34]});
 const clean=()=>pg.evaluate(()=>{for(const e of document.querySelectorAll('.gm-tabhint'))e.remove();const m=document.getElementById('m9moreBtn');if(m)m.classList.remove('gm-lpbadge');});
 const snap=async n=>{await clean();await frames(pg,3);await pg.screenshot({path:path.join(OUT,n+'.png')});console.log('shot',n);};
 try{await pg.waitForTimeout(800);if(await pg.$('#gmConsentOK'))await pg.click('#gmConsentOK').catch(()=>{});await require('../first18/agree')(pg);await pg.waitForTimeout(400);await clickText(pg,T.port);await pg.waitForTimeout(400);await clickLast(pg,T.win);await pg.waitForTimeout(600);
  await pg.evaluate(()=>{const D=window.__dojo;D.QL.sample=()=>{};D.QL.apply(0);D.gameSelectCar('yaris');D.openMenu();D.gameMenuTab('home');});await pg.waitForTimeout(900);
  await snap('8_home');
  await pg.evaluate(()=>document.querySelector('.gm-mycar .gm-mc-go').click());await pg.waitForTimeout(900);
  console.log('pick',await pg.evaluate(()=>{const el=document.getElementById('gmCarPick');const c=el.querySelector('.gm-car[data-v="noah"]');c.scrollIntoView({block:'center'});c.click();const sw=el.querySelector('#uxPickBar [data-v="blue"]');if(sw)sw.click();return !!sw;}));
  await pg.waitForTimeout(600);await snap('7_car');
  await pg.evaluate(()=>{const x=[...document.querySelectorAll('#gmCarPick button')].find(b=>b.offsetParent&&/關閉|Close/.test(b.textContent));if(x)x.click();});await pg.waitForTimeout(500);
  await pg.evaluate(()=>{const D=window.__dojo;D.manual=true;D.startLevel(D.LEVELS.findIndex(l=>l.key==='abs'));let t=0;while(D.state()==='run'&&t<240){D.runFrame(1/60,D.coachPolicy());t+=1/60;}});
  await pg.waitForTimeout(4500);await snap('8_result');
 }catch(e){console.log('ERR',e.message);}console.log('errs',errs);await br.close();}
(MODE==='ui'?ui:drive)();
