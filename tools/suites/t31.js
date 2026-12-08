// v21：QA-B（壓力與穩定）、QA-C（真實玩家）必修項目，每項至少一個斷言；S- 開頭是建議項目
const {chromium}=require('playwright-core');const fs=require('fs');
const exe=require('../lib/env').exe;
const route=async pg=>{await pg.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(require('../lib/env').three,'utf8'),contentType:'application/javascript'}));await pg.route('https://fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));};
const TF=process.env.TF||'test.html',IDX=require('../lib/env').index;const only=process.argv.slice(2);const want=n=>!only.length||only.includes(n);
const CAP=fs.readFileSync(require('../lib/env').tapp,'utf8').match(/const CAP=`([\s\S]*?)`;/)[1];
const H=fs.readFileSync(IDX,'utf8').replace(/\/\* \[I18N\] v24[\s\S]*?\/\* \[I18N\] v24 end \*\//,'');/* l10n2：英文字典的中文 key 不算進原始碼字數檢查 */const has=(t,n)=>{const c=H.split(t).length-1;return n==null?c>0:c===n;};
const res=[];const ok=(id,cond,info)=>{res.push([id,!!cond,info]);console.log((cond?'PASS':'FAIL').padEnd(5),id.padEnd(16),info==null?'':JSON.stringify(info).slice(0,400));};
(async()=>{const br=await chromium.launch({executablePath:exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});const errs=[];
const open=async(init,opt={})=>{const ctx=await br.newContext(opt.mobile?{viewport:{width:844,height:390},deviceScaleFactor:1,isMobile:true,hasTouch:true}:{viewport:{width:900,height:560}});const pg=await ctx.newPage();
 pg.on('pageerror',e=>errs.push((opt.tag||'')+': '+e.message));if(init)await pg.addInitScript(init);await route(pg);await pg.goto('file://'+process.cwd()+'/'+(opt.file||TF),{timeout:900000,waitUntil:'domcontentloaded'});
 await pg.waitForFunction(()=>(window.__bootOK&&window.__dojo&&window.__dojo.G21)||window.__bootFailed,null,{timeout:900000});await pg.waitForTimeout(800);return[ctx,pg];};
const seed=o=>`(()=>{if(sessionStorage.getItem('__seeded'))return;sessionStorage.setItem('__seeded','1');localStorage.clear();const o=${JSON.stringify(o)};for(const k in o)localStorage.setItem(k,o[k]);})();`;
const GOOD='{"__rec":{"start":{"n":1,"g":"A","s":3,"t":33.7}},"start":"A","abs":"B"}';
ok('ver',has("const GAME_VERSION='28.3'"));

// ================= B1／B2／B7：存檔損壞 =================
if(want('data')){
 const cases={bestString:{'snowdojo.best':'"A"'},bestNumber:{'snowdojo.best':'7'},bestArray:{'snowdojo.best':'["A","B"]'},
  bestRecBad:{'snowdojo.best':'{"__rec":{"start":null,"abs":{"n":"x","g":5,"s":"9","t":null},"down":{"n":2,"s":-6}},"start":{"g":"A"},"karuizawa":42,"cross":"A"}'},
  settingsCorrupt:{'snowdojo.settings':'{"car":"prius",','snowdojo.best':GOOD},
  settingsBadVals:{'snowdojo.settings':JSON.stringify({tires:'chains',drive:'6wd',abs:'maybe',vsc:{},quality:'ultra',fontScale:'huge',fpsCap:'120',volMaster:'loud',volEngine:-3,steerSens:'x',pedalSwap:7,haptics:0,lookSwipe:[],holdPref:'diagonal',season:'monsoon'})},
  doneString:{'snowdojo.done':'"abs"','snowdojo.best':GOOD}};
 for(const[name,ls] of Object.entries(cases)){const[ctx,pg]=await open(seed(ls),{tag:name});
  const r=await pg.evaluate(async name=>{const D=window.__dojo,o={boot:!!window.__bootOK&&!window.__bootFailed};if(!o.boot)return o;
   o.cards=document.querySelectorAll('#levels .lv').length;o.best=JSON.stringify(D.best());o.bad=Object.keys(localStorage).filter(k=>/\.bad$/.test(k));
   try{D.openMenu();D.gameMenuTab&&['home','levels','more','settings'].forEach(t=>D.gameMenuTab(t));o.menuOK=true;}catch(e){o.menuErr=e.message;}
   o.stars=[...document.querySelectorAll('.gm-stars')].map(s=>s.textContent).join('|');
   if(name==='settingsCorrupt'){D.persist();o.after=localStorage.getItem('snowdojo.best');o.badRaw=localStorage.getItem('snowdojo.settings.bad');}
   if(name==='settingsBadVals'){o.s={tires:D.settings.tires,drive:D.settings.drive,abs:D.settings.abs,vsc:D.settings.vsc,q:D.settings.quality,font:D.settings.fontScale,fps:D.settings.fpsCap,vol:D.settings.volMaster,ve:D.settings.volEngine,ss:D.settings.steerSens,ps:D.settings.pedalSwap,hp:D.settings.haptics,season:D.settings.season};
    D.manual=true;D.startLevel(D.LEVELS.findIndex(l=>l.key==='start'));for(let i=0;i<20000&&D.state()==='run';i++)D.runFrame(1/60,D.coachPolicy());o.coach=D.lastResult()&&D.lastResult().grade;D.manual=false;}
   if(name==='doneString')o.done=[...D.GDONE];
   return o;},name);
  if(name.startsWith('best'))ok('B1-'+name,r.boot&&r.menuOK&&r.cards>20&&!/NaN|undefined/.test(r.stars),r);
  if(name==='bestString')ok('B2-badKey',r.bad&&r.bad.includes('snowdojo.best.bad'),r.bad);
  if(name==='bestRecBad')ok('B1-recSan',r.boot&&/"cross":"A"/.test(r.best)&&!/karuizawa/.test(r.best)&&/"abs":\{"n":0,"s":3/.test(r.best)&&/"down":\{"n":2,"s":0/.test(r.best),r.best);
  if(name==='settingsCorrupt')ok('B2-keepBest',r.boot&&/"abs":"B"/.test(r.after||'')&&r.badRaw==='{"car":"prius",',{after:r.after,raw:r.badRaw});
  if(name==='settingsBadVals')ok('B7-whitelist',r.s&&r.s.tires==='stud'&&r.s.drive==='4wd'&&r.s.abs==='on'&&r.s.vsc==='on'&&r.s.q==='auto'&&r.s.font==='std'&&r.s.fps==='auto'&&r.s.vol===1&&r.s.ve===1&&r.s.ss===1&&r.s.ps==='off'&&r.s.hp==='on'&&r.coach==='A',r);
  if(name==='doneString')ok('B7-done',r.boot&&Array.isArray(r.done)&&r.done.length===0,r.done);
  await ctx.close();}
 // gStarStr、gameRecs 範圍保護
 const[ctx,pg]=await open(null,{tag:'star'});
 const r=await pg.evaluate(()=>{const D=window.__dojo;return{a:D.gStarStr(-6),b:D.gStarStr(9),c:D.gStarStr('2'),d:D.gStarStr(null)};});
 ok('B1-gStarStr',r.a==='☆☆☆'&&r.b==='★★★'&&r.c==='★★☆'&&r.d==='',r);await ctx.close();
 // App：settings 壞掉 → 從 App 資料夾備份取回；這次啟動前的備份不被覆寫
 {const fsd={'DATA/snowdojo_save.json':JSON.stringify({v:1,game:'20',keys:{'snowdojo.settings':'{"car":"prius","agreed":"2026-10-16.2"}','snowdojo.best':GOOD}})};
  const init=CAP+`(()=>{if(sessionStorage.getItem('__seeded'))return;sessionStorage.setItem('__seeded','1');localStorage.clear();localStorage.setItem('snowdojo.settings','{"car":"prius",');localStorage.setItem('snowdojo.best','{"start":"A","abs":"B"}');sessionStorage.setItem('__fakefs',${JSON.stringify(JSON.stringify(fsd))});})();`;
  const[ctx,pg]=await open(init,{tag:'appRestore',mobile:true});await pg.waitForFunction(()=>window.__bootOK&&sessionStorage.getItem('snowdojo.restored')==='1',null,{timeout:240000}).catch(()=>{});await pg.waitForTimeout(800);
  const r=await pg.evaluate(()=>({restored:sessionStorage.getItem('snowdojo.restored'),car:window.__dojo.settings.car,bad:localStorage.getItem('snowdojo.settings.bad'),best:localStorage.getItem('snowdojo.best')}));
  ok('B2-appRestore',r.restored==='1'&&r.car==='prius'&&r.bad==='{"car":"prius",'&&/"abs":"B"/.test(r.best||''),r);await ctx.close();}
 {const init=CAP+`(()=>{if(sessionStorage.getItem('__seeded'))return;sessionStorage.setItem('__seeded','1');localStorage.clear();localStorage.setItem('snowdojo.settings','{"car":"prius",');localStorage.setItem('snowdojo.best',${JSON.stringify(GOOD)});})();`;
  const[ctx,pg]=await open(init,{tag:'appNoMirror',mobile:true});
  const r=await pg.evaluate(async()=>{const D=window.__dojo;window.__capLog.length=0;D.persist();await new Promise(r=>setTimeout(r,900));return{writes:window.__capLog.filter(x=>/^write:DATA/.test(x)).length,bad:D.GLOAD.bad.slice(),best:localStorage.getItem('snowdojo.best')};});
  ok('B2-noMirror',r.writes===0&&r.bad.includes('snowdojo.settings')&&/"abs":"B"/.test(r.best),r);await ctx.close();}
 // App 版本文字
 {const[ctx,pg]=await open(CAP,{tag:'appAbout',mobile:true});const t=await pg.evaluate(()=>{const el=window.__dojo.gameAboutEl();const l=el.querySelector('.lede');return l&&l.textContent;});
  ok('ver-app',/App 版本 1\.3\.0　·　發行[\s\S]*內容版本 28\.3/.test(t||''),t);await ctx.close();}
}

// ================= 行為：一般頁 =================
if(want('main')){const[ctx,pg]=await open(null,{tag:'main',mobile:true});
 const r=await pg.evaluate(async()=>{const D=window.__dojo,o={};const idx=k=>D.LEVELS.findIndex(l=>l.key===k);const wait=t=>new Promise(r=>setTimeout(r,t));
  const vis=id=>{const e=document.getElementById(id);return !!e&&!e.hidden;};
  // B3 結果頁延遲顯示：先確認 state
  D.manual=false;D.startLevel(idx('endless'));D.finish({grade:'A',title:'t',stats:[],lines:['a','b']});D.openMenu();await wait(1300);o.b3menu={st:D.state(),menu:vis('menu'),result:vis('result')};
  D.startLevel(idx('start'));D.finish({grade:'X',title:'t',stats:[],lines:['a','b']});await wait(50);document.getElementById('rsRetry').click();await wait(1300);o.b3retry={st:D.state(),hud:vis('hud'),result:vis('result')};
  D.openMenu();
  // B5 方向盤：第二指放上、放開，第一指仍可轉向
  const wp=document.getElementById('wheelpad'),pg2=document.getElementById('pGas');wp.setPointerCapture=()=>{};pg2.setPointerCapture=()=>{};
  const pe=(el,t,id,x,y)=>el.dispatchEvent(new PointerEvent(t,{pointerId:id,clientX:x,clientY:y||0,bubbles:true,cancelable:true,pointerType:'touch'}));
  const r0=wp.getBoundingClientRect();const cx=r0.left+r0.width/2,cy=r0.top+r0.height/2;
  pe(wp,'pointerdown',11,cx,cy);pe(wp,'pointermove',11,cx-60,cy);const s1=D.touch.steer;pe(wp,'pointerdown',12,cx+30,cy);const s2=D.touch.steer;pe(wp,'pointerup',12,cx+30,cy);pe(wp,'pointermove',11,cx-90,cy);
  o.b5wheel={s1,s2,on:D.touch.steerOn,s3:D.touch.steer};pe(wp,'pointerup',11,cx-90,cy);
  const rg=pg2.getBoundingClientRect();pe(pg2,'pointerdown',21,rg.left+5,rg.top+rg.height*0.3);pe(pg2,'pointerdown',22,rg.left+5,rg.top+rg.height*0.8);pe(pg2,'pointerup',22,rg.left+5,rg.top+rg.height*0.8);
  o.b5gas={on:D.touch.gasOn,g:D.touch.gas};
  // B7 手指壓著油門 → 下一關開始時清掉
  D.openBrief(idx('abs'));document.getElementById('brGo').click();await wait(30);o.b7touch={gasOn:D.touch.gasOn,gas:D.touch.gas};pe(pg2,'pointerup',21,0,0);
  // 清掉後新的手指可以用
  pe(pg2,'pointerdown',23,rg.left+5,rg.top+rg.height*0.3);o.b7touch.newFinger=D.touch.gasOn;pe(pg2,'pointerup',23,0,0);
  // B7 教練示範中回選單
  D.manual=true;D.startLevel(idx('start'));for(let i=0;i<6000&&D.state()==='run';i++)D.runFrame(1/60,D.coachPolicy());D.startDemo(true);o.demoOn=D.guide.demo;D.openMenu();o.b7demo={demo:D.guide.demo,cls:document.getElementById('hud').classList.contains('demo'),bar:vis('demoBar')};D.manual=false;
  // B7 存檔寫入失敗 → 提示一次
  const si=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(String(k).startsWith('snowdojo.'))throw new DOMException('QuotaExceededError','QuotaExceededError');return si.call(this,k,v);};
  D.persist();D.persist();Storage.prototype.setItem=si;o.b7save={n:document.querySelectorAll('#gmSaveWarn').length,txt:(document.getElementById('gmSaveWarn')||{}).textContent};
  // C6 題庫
  const banks=[['Q1',D.JUDGE_Q],['Q2',D.JUDGE_Q2],['Q3',D.JUDGE_Q3]];let bad=[],longest=0,n=0;
  for(const[k,B] of banks)B.forEach((Q,i)=>{n++;const c=Q.o[Q.a].length,mx=Math.max(...Q.o.map(x=>x.length));if(c===mx&&Q.o.filter(x=>x.length===mx).length===1)longest++;Q.o.forEach((x,j)=>{if(j!==Q.a&&(x.length<c*0.7||x.length>c*1.3))bad.push(k+'-'+(i+1));});});
  for(const Q of D.G19_FUEL){const c=Q.o[Q.a].length;Q.o.forEach((x,j)=>{if(j!==Q.a&&(x.length<c*0.7||x.length>c*1.3))bad.push('fuel');});}
  o.quiz={n,longest,bad};const ql=D.LEVELS.filter(l=>l.quiz);o.stars={A:D.gameStars(ql[0],{grade:'A'}),B:D.gameStars(ql[0],{grade:'B'}),C:D.gameStars(ql[0],{grade:'C'}),goal:ql.map(l=>l.goal)};
  o.q34=D.JUDGE_Q3[3].e;o.dup=[D.JUDGE_Q3[5].q,D.JUDGE_Q3[7].q];
  // C6 加油對話框洗牌
  D.manual=true;D.startLevel(idx('park'));const orders=new Set();let t=0;while(D.state()==='run'&&t<200){const f=D.coachPolicy();D.runFrame(1/60,f);t+=1/60;const box=document.getElementById('g19FOpts');const fu=document.getElementById('g19Fuel');
   if(fu&&!fu.hidden&&box){orders.add([...box.children].map(b=>b.dataset.i).join(''));const F=D.LEVELS[idx('park')]._st.g.fuel;D.g19FuelPick(D.G19_FUEL[F.step].a);}}
  o.fuel={orders:[...orders],grade:D.lastResult()&&D.lastResult().grade};
  // C7 夏季、一般駕駛結果頁不出現「真實冰面」
  for(const k of['okinawa','kyushu','hwy','start']){D.startLevel(idx(k));D.finish({grade:'A',title:'t',stats:[],lines:['a']});o['ice_'+k]=[...document.querySelectorAll('#rsLines li')].some(li=>/真實冰面/.test(li.textContent))||(D.lastResult().lines||[]).some(x=>/真實冰面/.test(x));}
  D.manual=false;D.openMenu();
  // C7 數字對齊
  o.goals={ok:D.LEVELS[idx('okinawa')].goal,biei:D.LEVELS[idx('biei')].goal,gifu:D.LEVELS[idx('gifu')].goal,ky:D.LEVELS[idx('kyushu')].goal,white:D.LEVELS[idx('white')].goal};
  // 建議：路線簡報只留 3 條
  D.openBrief(idx('okinawa'));o.brief={vis:[...document.querySelectorAll('#brTips li')].filter(li=>!li.hidden&&!li.classList.contains('g21-morebtn')).length,more:!!document.querySelector('#brTips .g21-morebtn button')};D.openMenu();
  o.stuck=D.STUCK_FAIL;
  return o;});
 ok('B3-menu',r.b3menu.st==='menu'&&r.b3menu.menu&&!r.b3menu.result,r.b3menu);
 ok('B3-retry',r.b3retry.st==='run'&&r.b3retry.hud&&!r.b3retry.result,r.b3retry);
 ok('B5-wheel',r.b5wheel.on&&Math.abs(r.b5wheel.s3)>Math.abs(r.b5wheel.s1)*0.9&&r.b5wheel.s2===r.b5wheel.s1,r.b5wheel);
 ok('B5-pedal',r.b5gas.on===true,r.b5gas);
 ok('B7-touchClear',r.b7touch.gasOn===false&&r.b7touch.gas===0&&r.b7touch.newFinger===true,r.b7touch);
 ok('B7-demoMenu',r.demoOn&&!r.b7demo.demo&&!r.b7demo.cls&&!r.b7demo.bar,r.b7demo);
 ok('B7-saveWarn',r.b7save.n===1&&/無法儲存/.test(r.b7save.txt||''),r.b7save);
 ok('C6-optLen',r.quiz.bad.length===0,r.quiz);
 ok('C6-notLongest',r.quiz.longest<=r.quiz.n*0.5,r.quiz);
 ok('C6-fuelShuffle',r.fuel.orders.length>=1&&!r.fuel.orders.includes('012')&&r.fuel.grade==='A',r.fuel);
 ok('C6-stars',r.stars.A===3&&r.stars.B===2&&r.stars.C===1&&r.stars.goal.every(g=>/8 成以上是 A（★★★）/.test(g)),r.stars);
 ok('C7-summerText',!r.ice_okinawa&&!r.ice_kyushu&&!r.ice_hwy&&r.ice_start,{ok:r.ice_okinawa,ky:r.ice_kyushu,hwy:r.ice_hwy,start:r.ice_start});
 ok('C7-q4',/黃色實線＝駐停車禁止/.test(r.q34)&&/黃色虛線＝駐車禁止/.test(r.q34)&&!/不用紅黃線/.test(r.q34),r.q34.slice(0,80));
 ok('C7-numbers',/ETC 柵欄 20 以下（≤22 仍算 A）/.test(r.goals.ok)&&/40 左右（≤52 仍算 A）/.test(r.goals.ok)&&/30 左右（≤35 仍算 A）/.test(r.goals.biei)&&/≤22 仍算 A/.test(r.goals.gifu)&&/≤22 仍算 A/.test(r.goals.ky)&&/各容許 1 km\/h/.test(r.goals.white)&&has("時速壓在 30 以下")&&!has("時速壓在 28 以下"),r.goals);
 ok('S-brief3',r.brief.vis===3&&r.brief.more,r.brief);
 ok('S-quizDup',/故障/.test(r.dup[0])&&/方向燈/.test(r.dup[1]),r.dup);
 ok('S-stuck12',r.stuck===12);
 await ctx.close();}
// C7 文字（來源）
ok('C7-oncoming',has("else if(lv.g19||v19Sea(lv)){pendFail(rear?'追撞前車':'和對向車相撞'")&&has('超車需要的距離比想像中長'));
ok('C7-train',has("concat(why==='被火車撞上'||v19Sea(L)||L.g19?[]:failLines('hit').slice(1,2))"));
ok('S-etcIsland',has('posAt(G.s,-.3)')&&has('for(const x of[4.8,-4.5])'));

// ================= 教練／評分（QA-C 1–5） =================
if(want('coach')){const[ctx,pg]=await open(null,{tag:'coach'});
 const r=await pg.evaluate(()=>{const D=window.__dojo,o={};D.manual=true;const idx=k=>D.LEVELS.findIndex(l=>l.key===k);const w=a=>{while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a;};
  const run=(k,car,fn,T)=>{if(car)D.setCar(car);const i=idx(k);D.openBrief(i);D.startLevel(i);let t=0;const lv=D.LEVELS[i];while(D.state()==='run'&&t<(T||300)){const f=D.coachPolicy();if(fn)fn(f,t,lv);D.runFrame(1/60,f);t+=1/60;}const res=D.lastResult();return{g:res&&res.grade,st:res&&res.stats.map(x=>x.join(':')).join('|'),title:res&&res.title,lines:res&&res.lines,t:+t.toFixed(1),lv};};
  // C1 左轉讓自行車：玩家靠左 0.3／0.45 m
  o.bike=[];for(const key of['city','rules'])for(const off of[0.3,0.45]){const i=idx(key);D.openBrief(i);D.startLevel(i);const sp=D.GRU.spots.find(x=>x.k==='lturn');let t=0,wait=0,maxWait=0;
   while(D.state()==='run'&&t<400){const c=D.sim;const g=D.LEVELS[i]._st&&D.LEVELS[i]._st.g;if(g&&g.fuel&&g.fuel.open)D.g19FuelPick(0);const f=D.coachPolicy();
    if(sp&&c.s>sp.s-60&&c.s<sp.s-6){const a=D.posAt(Math.min(c.s+6,sp.s-6),1.5+off);f.steer=Math.max(-1,Math.min(1,w(Math.atan2(a.x-c.x,a.z-c.z)-c.psi)*2.0));}
    if(c.speed<0.3&&f.brk>0&&sp&&Math.abs(c.s-sp.s)<15){wait+=1/60;maxWait=Math.max(maxWait,wait);}else wait=0;D.runFrame(1/60,f);t+=1/60;}
   const res=D.lastResult();o.bike.push({k:key+'+'+off,g:res&&res.grade,maxWait:+maxWait.toFixed(1),viol:D.GRU.v.map(v=>v.k)});}
  // C2 雪坡起步
  const thr=(v,snow)=>(f)=>{D.sim.snow=snow;if(snow)D.stats().snowUsed=true;f.thr=v;f.brk=0;};
  o.start={};for(const car of['yaris','alphard','hiace','kei'])o.start[car]=run('start',car,thr(0.3,true),60).g;D.setCar('yaris');
  o.startB=run('start','yaris',thr(0.4,false),60).g;
  const lo=run('start','yaris',thr(0.06,true),60);o.startLow={g:lo.g,title:lo.title,line:lo.lines&&lo.lines[1]};
  D.stats().spinT=6;o.startHi=D.failLines('timeout')[1];o.startGoal=D.LEVELS[idx('start')].goal;
  // C3 甩尾：救回來不因靠左降級
  o.over={};for(const car of['yaris','kei','hiace','alphard','prius'])o.over[car]=run('over',car).g;D.setCar('yaris');
  // C4 推頭
  const u=run('under','yaris');o.under={g:u.g,st:u.st};const U=D.LEVELS[idx('under')];o.under32=U.evaluate({entry:32,t:1},U).grade;o.under33=U.evaluate({entry:33.4,t:1},U).grade;
  // C5 黑冰橋
  const b=run('bridge','yaris');o.bridge={g:b.g,st:b.st};const BR=D.LEVELS[idx('bridge')];o.bridge32=BR.evaluate({entry:32,bBrk:0,t:1},BR).grade;o.bridge33=BR.evaluate({entry:33,bBrk:0,t:1},BR).grade;
  // 煞車點：第一次踩煞車的位置（橋從 250 開始）
  {const i=idx('bridge');D.startLevel(i);let t=0,fb=null;while(D.state()==='run'&&t<120){const f=D.coachPolicy();if(fb==null&&f.brk>0.05&&D.sim.s>100)fb=D.sim.s;D.runFrame(1/60,f);t+=1/60;}o.bridgeBrakeAt=fb&&+fb.toFixed(0);}
  // 建議：輕井澤冰上超過 30 共 2 秒仍 A
  const K=D.LEVELS[idx('karuizawa')];o.kz=K.evaluate.call(K,{iceOverT:2,closeT:0,gapT:0,gapSum:0,iceMax:33,t:500},K).grade;
  return o;});
 ok('C1-bike',r.bike.every(x=>x.g==='A'&&x.maxWait<10&&x.viol.length===0),r.bike);
 ok('C2-snow30',Object.values(r.start).every(g=>g==='A'),r.start);
 ok('C2-bandB',r.startB==='B',r.startB);
 ok('C2-msgLow',r.startLow.g==='X'&&/油門再多一點/.test(r.startLow.line||''),r.startLow);
 ok('C2-msgHigh',/油門要更輕/.test(r.startHi||'')&&/2 秒以內是 A、8 秒以內是 B/.test(r.startGoal),r.startHi);
 ok('C3-over',Object.values(r.over).every(g=>g==='A'),r.over);
 ok('C4-under',r.under.g==='A'&&+(/入彎時速（km\/h）:(\d+)/.exec(r.under.st)||[0,99])[1]<=29&&r.under32==='A'&&r.under33==='B',r);
 ok('C5-bridge',r.bridge.g==='A'&&r.bridge32==='A'&&r.bridge33==='B'&&r.bridgeBrakeAt!=null,{b:r.bridge,b32:r.bridge32,brakeAt:r.bridgeBrakeAt});
 ok('S-kzIce',r.kz==='A',r.kz);
 await ctx.close();}


// ================= QA-A =================
if(want('qaA')){const[ctx,pg]=await open(null,{tag:'qaA',mobile:true});
 const r=await pg.evaluate(async()=>{const D=window.__dojo,o={};const idx=k=>D.LEVELS.findIndex(l=>l.key===k);const wait=t=>new Promise(r=>setTimeout(r,t));D.QL.sample=()=>{};
  // A1 示範：就算示範中 guide.demo 被意外清掉，失敗也不寫成績、不加次數
  D.manual=true;D.startLevel(idx('down'));for(let i=0;i<20000&&D.state()==='run';i++)D.runFrame(1/60,D.coachPolicy());const g0=D.best().down,n0=D.gameRecs().down.n;
  D.manual=false;D.gameRepOpen();await wait(1200);D.gameRepClose();D.manual=true;D.startDemo(true);const dm=D.guide.demo;D.guide.demo=false;D.finish({grade:'X',title:'卡在雪堆裡',stats:[],lines:['a','b']});
  o.a1={dm,st:D.state(),best:D.best().down,n:D.gameRecs().down.n,g0,n0};
  D.startDemo(true);let t=0;while(D.state()==='run'&&t<200){D.runFrame(1/60,D.coachPolicy());t+=1/60;}o.a1.full=D.state();o.a1.n2=D.gameRecs().down.n;
  // A2 無限雪路：沒評分不寫「過關」、沒有負數
  D.startLevel(idx('endless'));D.runFrame(1/60,{thr:0,brk:0,steer:0});const st=D.LEVELS[idx('endless')]._st;st.odoBase=0;st.s0=D.sim.s+12;D.endlessFinish();
  o.a2={stats:[...document.querySelectorAll('#rsStats .stat')].map(x=>x.textContent).join('|'),todo:document.getElementById('rsTodo').textContent,lines:document.getElementById('rsLines').textContent};
  // A5 練習場「想拿 A：」後面有字
  D.startLevel(idx('pad'));D.finish({grade:'B',title:'t',stats:[],lines:['a']});o.a5=document.getElementById('rsTodo').textContent;
  // A8 題庫全錯：未過、不記成績
  D.openBrief(idx('judge3'));document.getElementById('brGo').click();await wait(50);const n=D.JUDGE_Q3.length;
  for(let i=0;i<n;i++){const Q=D.JUDGE_Q3[D.GQ.i];const k=D.GQ.ord.findIndex(oi=>oi!==Q.a);D.gameQuizPick(k);D.gameQuizNext();}
  o.a8={g:D.lastResult().grade,best:D.best().judge3||null,pr:document.getElementById('rsPractice').hidden,todo:document.getElementById('rsTodo').textContent};
  // A9 乾燥路面關卡
  D.startLevel(idx('rules'));D.finish({grade:'A',title:'t',stats:[],lines:['a']});o.a9={ice:[...document.querySelectorAll('#rsLines li')].some(li=>/真實冰面/.test(li.textContent)),dry:D.gDryLv(D.LEVELS[idx('rules')]),absDry:D.gDryLv(D.LEVELS[idx('abs')])};
  D.startLevel(idx('rules'));for(let i=0;i<30;i++)D.runFrame(1/60,{thr:0,brk:0,steer:0});o.a9.crash=D.crashReason(Object.assign({},D.sim,{stuckT:0,crashKind:'snow',crashScrape:false}));o.a9.lines=D.failLines('crash').join('');
  // A10 結果頁：捲到底時「看教練示範／從失誤前重練」在按鈕列上方
  D.manual=false;D.startLevel(idx('abs'));D.finish({grade:'X',title:'撞上了',stats:[['時速','54 km/h']],lines:['a','b','c','d','e','f']});await wait(1300);D.g21Pad();
  const sc=document.getElementById('result');sc.scrollTop=1e5;const sh=sc.querySelector('.sheet');if(sh)sh.scrollTop=1e5;await wait(100);
  const g=document.getElementById('rsGuide').getBoundingClientRect(),bar=document.querySelector('#result .g20-bar');o.a10={guideBottom:Math.round(g.bottom),barTop:bar?Math.round(bar.getBoundingClientRect().top):null,hidden:document.getElementById('rsGuide').hidden};
  // A11 關卡頁：最後一張卡能捲到分頁列上方
  D.openMenu();D.gameMenuTab('levels');await wait(200);D.g21Pad();const m=document.getElementById('menu');m.scrollTop=1e5;const ms=m.querySelector('.sheet');if(ms)ms.scrollTop=1e5;await wait(100);
  const cards=[...document.querySelectorAll('#menu .lv,#u13Map .u13-stage,#u13Map .u13-next,#u13Map .u13-lv')].filter(b=>b.offsetParent);const last=cards.sort((x,y)=>x.getBoundingClientRect().bottom-y.getBoundingClientRect().bottom)[cards.length-1];const tabs=document.getElementById('gmTabs');   /* [1.3-MERGE] 關卡頁預設是地圖（[1.3-UI]）：列表卡片藏起來，改看地圖／下一關按鈕的最下緣 */{const lr=last&&last.getBoundingClientRect(),tr=tabs&&tabs.getBoundingClientRect();o.a11={lastBottom:lr&&Math.round(lr.bottom),tabsTop:tr&&Math.round(tr.top),rail:!!tr&&tr.height>tr.width,lastLeft:lr&&Math.round(lr.left),tabsRight:tr&&Math.round(tr.right),vh:innerHeight};}   // v26：橫拿時分頁列在左側直欄
  // A3 提示框不擋點擊；傾斜轉向不會因為滑動轉頭被關掉
  const toast=document.createElement('div');toast.className='gm-toast';document.getElementById('app').appendChild(toast);o.a3pe=getComputedStyle(toast).pointerEvents;toast.remove();
  // A4 觸控版簡報沒有鍵盤操作說明
  o.a4={};for(const k of['start','down','pad','endless','sapporo','rain','abs']){D.openBrief(idx(k));const txt=document.getElementById('brief').innerText;o.a4[k]=(txt.match(/Shift\+|按 [A-Z](?![A-Za-z])|按住 ↓|V 切換|按 ↑|\(K\)|\(C\)/g)||[]).join(',');}
  o.abs=D.LEVELS[idx('abs')].note;D.openMenu();
  // A6 夏季路線開場提示
  D.startLevel(idx('okinawa'));o.a6=[D.gameShortCoach('白天：陽光強、路面乾燥。午後常有短暫陣雨，路面會突然變濕、變滑。'),D.gameShortCoach('清晨：氣溫低，橋面和背陰的彎道可能結冰，先輕踩煞車試試路面。')];
  // 小：未過頁時速單位、重播按鈕文字
  D.manual=true;D.startLevel(idx('abs'));D.fail&&0;o.rep=(document.getElementById('gmRepBtn')||{}).textContent||'';
  o.check=[...document.querySelectorAll('#gmPane_check li, #menu section.panel ul.list li')].slice(0,8).map(li=>li.innerHTML.slice(0,40));
  D.manual=false;D.openMenu();return o;});
 ok('A1-demoNoWrite',r.a1.dm&&r.a1.st==='demoend'&&r.a1.best==='A'&&r.a1.n===r.a1.n0&&r.a1.full==='demoend'&&r.a1.n2===r.a1.n0,r.a1);
 ok('A2-endless',!/-0|-\d/.test(r.a2.stats+r.a2.lines)&&!/過關/.test(r.a2.todo)&&/0\.5 公里/.test(r.a2.todo),r.a2);
 ok('A3-toast',r.a3pe==='none',r.a3pe);
 ok('A4-touchText',Object.values(r.a4).every(x=>x===''),r.a4);
 ok('A5-padTodo',r.a5.length>8&&/甩尾/.test(r.a5),r.a5);
 ok('A6-season',!/結冰/.test(r.a6[0])&&/結冰/.test(r.a6[1]),r.a6);
 ok('A8-quiz0',r.a8.g==='X'&&!r.a8.best&&r.a8.pr,r.a8);
 ok('A9-dry',!r.a9.ice&&r.a9.dry&&!r.a9.absDry&&!/雪/.test(r.a9.crash+r.a9.lines),r.a9);
 ok('A10-resultPad',!r.a10.hidden&&r.a10.barTop!=null&&r.a10.guideBottom<=r.a10.barTop,r.a10);
 ok('A11-menuPad',r.a11.lastBottom!=null&&(r.a11.tabsTop==null||(r.a11.rail?r.a11.lastBottom<=r.a11.vh&&r.a11.lastLeft>=r.a11.tabsRight:r.a11.lastBottom<=r.a11.tabsTop)),r.a11);
 ok('A-min-abs',/設定 → 車輛/.test(r.abs),r.abs);
 ok('A-min-unit',has("stats:[['時速',(sim.speed*KMH).toFixed(0)+' km/h']"));
 ok('A-min-check',has('<li><b>除雪</b>：')&&has('<li><b>車距</b>：')&&has('<li><b>過夜停車</b>：'));
 ok('A-min-rep',(has("b.textContent='看重播（20 秒）'")||has("b.textContent='看重播（45 秒）'"))&&has('.gr-ann{max-width:calc(100vw - 40px)'));
 await ctx.close();}
// A7 教練：無限雪路不違規
if(want('qaA7')){const[ctx,pg]=await open(null,{tag:'qaA7'});
 const r=await pg.evaluate(()=>{const D=window.__dojo;D.manual=true;const i=D.LEVELS.findIndex(l=>l.key==='endless');D.openBrief(i);D.startLevel(i);let t=0;while(D.state()==='run'&&t<300){D.runFrame(1/60,D.coachPolicy());t+=1/60;}
  return{v:D.GRU.v.map(x=>x.k+':'+x.txt),t:+t.toFixed(0)};});
 ok('A7-endlessRules',r.v.length===0,r);await ctx.close();}


// ================= iPhone 實機：轉向、煞車條、ABS、卡住提示 =================
if(want('ios')){const ctx=await br.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});const pg=await ctx.newPage();pg.on('pageerror',e=>errs.push('ios: '+e.message));await route(pg);
 await pg.goto('file://'+process.cwd()+'/'+TF,{timeout:900000,waitUntil:'domcontentloaded'});await pg.waitForFunction(()=>window.__bootOK&&window.__dojo&&window.__dojo.G21V,null,{timeout:900000});await pg.waitForTimeout(800);
 await pg.evaluate(()=>{const D=window.__dojo;D.manual=true;D.startLevel(D.LEVELS.findIndex(l=>l.key==='kyushu'));});
 const chk=()=>pg.evaluate(()=>{const D=window.__dojo,c=document.getElementById('gl'),cam=D.cam&&D.cam.camera||window.__dojo.camera;const r=D.renderer;const pr=r.getPixelRatio();const w=c.clientWidth,h=c.clientHeight;
  const a=(window.__g21cam||(()=>{let A=null;try{A=r.__cam;}catch(e){}return A;})());return{w,h,bw:c.width,bh:c.height,pr,n:D.G21V.n,vw:D.G21V.w,vh:D.G21V.h};});
 const p0=await chk();await pg.setViewportSize({width:844,height:390});await pg.waitForTimeout(800);const p1=await chk();
 const st=await pg.evaluate(async()=>{const D=window.__dojo;const n0=D.G21V.n;D.G21V.w=1;await new Promise(r=>setTimeout(r,1500));return{fixed:D.G21V.n>n0&&D.G21V.w===document.getElementById('gl').clientWidth};});
 ok('iOS-resize',p1.w===844&&p1.h===390&&Math.abs(p1.bw-Math.floor(844*p1.pr))<=1&&Math.abs(p1.bh-Math.floor(390*p1.pr))<=1&&p1.vw===844&&st.fixed,{p0,p1,st});
 const b=await pg.evaluate(async()=>{const D=window.__dojo,o={};const pb=document.getElementById('pBrk'),r=pb.getBoundingClientRect();const y=f=>r.top+r.height*(1-f);
  o.map={b05:D.gBrakeMap(pb,y(0.05)),b25:D.gBrakeMap(pb,y(0.25)),b50:D.gBrakeMap(pb,y(0.5)),b95:D.gBrakeMap(pb,y(0.97))};pb.setPointerCapture=()=>{};
  const pp=document.querySelector('#touch .pedalpad');const ev=(t,id,yy)=>pb.dispatchEvent(new PointerEvent(t,{pointerId:id,clientX:r.left+r.width/2,clientY:yy,bubbles:true,cancelable:true,pointerType:'touch'}));
  ev('pointerdown',31,y(0.1));o.down=D.touch.brk;ev('pointermove',31,y(0.95));o.move=D.touch.brk;ev('pointerup',31,y(0.95));o.up=D.touch.brk;
  o.ems=[...pb.querySelectorAll('em')].map(e=>e.textContent);
  // ABS：乾燥柏油中等煞車不作動；停住後踩死也不算作動
  D.setCar('hiace');const i=D.LEVELS.findIndex(l=>l.key==='hwy');D.openBrief(i);D.startLevel(i);let t=0;while(D.sim.speed*3.6<50&&t<40){D.runFrame(1/60,{thr:1,brk:0,steer:D.coachPolicy().steer,analog:true,steerAnalog:true});t+=1/60;}
  let abs=0;for(let k=0;k<600;k++){D.runFrame(1/60,{thr:0,brk:0.6,steer:D.coachPolicy().steer,analog:true,steerAnalog:true});if(D.sim.absOn)abs++;}o.absMid=abs;
  let still=0;for(let k=0;k<120;k++){D.runFrame(1/60,{thr:0,brk:1,steer:0,analog:true,steerAnalog:true});if(D.sim.absOn)still++;}o.absStill=still;D.setCar('yaris');return o;});
 ok('iOS-brakeMap',b.map.b05>=0.15&&b.map.b05<=0.25&&b.map.b25>0.25&&b.map.b25<=0.35&&b.map.b50>0.4&&b.map.b50<0.7&&b.map.b95>=0.95&&b.down<0.35&&b.move>0.9&&b.up===0,b);
 ok('iOS-brakeMarks',/^(輕,重|Light,Hard)$/.test(b.ems.join(',')),b.ems);   // [1.2-N3] 英文頁是 Light／Hard
 ok('iOS-absDry',b.absMid===0&&b.absStill===0,{mid:b.absMid,still:b.absStill});
 await ctx.close();}
ok('iOS-stuckHint',has(' if(mask&&c.speed<1){if(c.thr>0.1)c.stuckT+=dt;}')&&has('function stuckCoach(){const c=sim;if(c.stuckT>2.5&&'));


// ================= iPhone：放開煞車後 ABS 聲不停、背景回來沒聲音 =================
if(want('audio')){const[ctx,pg]=await open(null,{tag:'audio',mobile:true});
 const r=await pg.evaluate(async()=>{const D=window.__dojo,o={};const wait=t=>new Promise(r=>setTimeout(r,t));
  D.initAudio();await wait(300);o.st0=D.audio.ctx&&D.audio.ctx.state;
  // 煞車：手指滑出踏板、在別處放開 → 煞車清掉
  D.manual=true;D.startLevel(D.LEVELS.findIndex(l=>l.key==='hwy'));const pb=document.getElementById('pBrk');pb.setPointerCapture=()=>{};const rc=pb.getBoundingClientRect();
  pb.dispatchEvent(new PointerEvent('pointerdown',{pointerId:41,clientX:rc.left+5,clientY:rc.top+5,bubbles:true,pointerType:'touch'}));o.brkDown=D.touch.brk;
  document.body.dispatchEvent(new PointerEvent('pointerup',{pointerId:41,clientX:5,clientY:5,bubbles:true,pointerType:'touch'}));o.brkUp={on:D.touch.brkOn,b:D.touch.brk};
  pb.dispatchEvent(new PointerEvent('pointerdown',{pointerId:42,clientX:rc.left+5,clientY:rc.top+5,bubbles:true,pointerType:'touch'}));
  pb.dispatchEvent(new PointerEvent('pointerleave',{pointerId:42,bubbles:false,pointerType:'touch'}));o.brkLeave={on:D.touch.brkOn,b:D.touch.brk};
  D.touch.brkOn=true;D.touch.brk=0.8;document.dispatchEvent(new TouchEvent('touchend',{touches:[],bubbles:true}));o.touchEnd={on:D.touch.brkOn,b:D.touch.brk};
  // ABS 聲：沒踩煞車就不響
  {const g=D.audio.abs.gain,_s=g.setTargetAtTime.bind(g);let last=null;g.setTargetAtTime=(v,t,k)=>{last=v;return _s(v,t,k);};D.sim.absOn=true;D.sim.brk=0;D.updateAudioNow();o.absGain=last;D.sim.brk=0.9;D.updateAudioNow();o.absGainOn=last;D.sim.absOn=false;D.sim.brk=0;}
  // 暫停：所有迴圈音立刻靜音
  D.audio.engG.gain.value=0.05;D.audio.abs.gain.value=0.11;D.manual=false;D.pause&&D.pause();D.gAudioSilence();o.paused=[D.audio.engG.gain.value,D.audio.abs.gain.value];
  // 背景 → 前景：context 被暫停後要恢復
  const AC=D.audio.ctx;let S='running',block=false;Object.defineProperty(AC,'state',{get:()=>S,configurable:true});
  AC.suspend=()=>{S='suspended';AC.dispatchEvent(new Event('statechange'));return Promise.resolve();};AC.resume=()=>{if(!block)S='running';return Promise.resolve();};
  let H=false;Object.defineProperty(document,'hidden',{get:()=>H,configurable:true});Object.defineProperty(document,'visibilityState',{get:()=>H?'hidden':'visible',configurable:true});
  H=true;document.dispatchEvent(new Event('visibilitychange',{bubbles:true}));await wait(400);o.hiddenState=D.audio.ctx.state;
  H=false;document.dispatchEvent(new Event('visibilitychange',{bubbles:true}));await wait(800);o.visibleState=D.audio.ctx.state;o.fgNewCtx=D.audio.ctx!==AC;   // v25：回到前景一律重建 context
  // 前景時被系統暫停（interrupted／suspended）→ 下一次點擊恢復
  block=true;S='interrupted';AC.dispatchEvent(new Event('statechange'));D.gAudioWake();await wait(400);o.stillInt=S;o.armed=D.GAU.armed;block=false;document.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));await wait(800);o.afterTap=D.audio.ctx.state;
  // context 被關掉 → 重建，聲音開關保留
  const on0=D.audio.on;const old=D.audio.ctx;let S2='running';Object.defineProperty(old,'state',{get:()=>S2,configurable:true});S2='closed';old.dispatchEvent(new Event('statechange'));await wait(300);D.gAudioWake();await wait(800);o.rebuilt={n:D.GAU.rebuilt,newCtx:D.audio.ctx!==old,state:D.audio.ctx&&D.audio.ctx.state,on:D.audio.on===on0};
  return o;});
 ok('iOS-brakeRelease',r.brkDown>0&&!r.brkUp.on&&r.brkUp.b===0&&!r.brkLeave.on&&!r.touchEnd.on&&r.touchEnd.b===0,r);
 ok('iOS-absSound',r.absGain===0&&r.absGainOn>0.05&&r.paused[0]===0&&r.paused[1]===0,{abs:r.absGain,paused:r.paused});
 ok('iOS-audioResume',r.hiddenState==='suspended'&&r.visibleState==='running'&&r.fgNewCtx&&r.stillInt==='interrupted'&&r.armed&&r.afterTap==='running'&&r.rebuilt.n>=1&&r.rebuilt.newCtx&&r.rebuilt.state==='running'&&r.rebuilt.on,r);
 await ctx.close();}


// ================= iPhone：從失誤前重練（App 模式） =================
if(want('practice')){const[ctx,pg]=await open(CAP,{tag:'practice',mobile:true});
 const r=await pg.evaluate(async()=>{const D=window.__dojo,o={};const wait=t=>new Promise(r=>setTimeout(r,t));const idx=k=>D.LEVELS.findIndex(l=>l.key===k);D.QL.sample=()=>{};
  const plans={abs:(f,t)=>{f.brk=0;f.thr=0;},cross:(f,t)=>{f.brk=0;f.thr=1;},kyushu:(f,t)=>{if(t>45){f.steer=-1;f.brk=0;f.thr=1;}}}; // v24.2：kyushu 原本那一邊只會擦到護欄（法向 < 20 km/h 不算事故、之後出卡住提示），改打另一邊撞斷護欄
  for(const k of Object.keys(plans)){D.manual=true;D.openBrief(idx(k));D.startLevel(idx(k));let t=0;while(D.state()==='run'&&t<300){const f=D.coachPolicy();plans[k](f,t);D.runFrame(1/60,f);t+=1/60;}
   const res=D.lastResult();const failT=D.guide.failT,failS=D.guide.failS;await wait(1100);
   D.manual=false;try{D.gameRepOpen();await wait(800);D.gameRepClose();}catch(e){}D.manual=true;
   const btn=document.getElementById('rsPractice');const lab=btn.textContent,vis=!btn.hidden&&!document.getElementById('rsGuide').hidden;btn.click();await wait(50);
   o[k]={grade:res&&res.grade,title:res&&res.title,failT:+(failT||0).toFixed(1),lab,vis,st:D.state(),practice:D.guide.practice,t:+D.sim.t.toFixed(1),s:+D.sim.s.toFixed(0),failS:+(failS||0).toFixed(0),
    coach:(document.getElementById('coach')||{}).textContent||'',demoBtn:!document.getElementById('rsDemo').hidden};
   D.openMenu();}
  return o;});
 for(const k of Object.keys(r)){const x=r[k];ok('iOS-practice-'+k,x.grade==='X'&&x.vis&&/從失誤前 \d+ 秒重練|Retry from \d+ s before the mistake/.test(x.lab)&&x.st==='run'&&x.practice&&x.t>=x.failT-6.6&&x.t<=x.failT-1.5&&x.s<x.failS&&x.s>15&&/從失誤前 \d+ 秒重練|Retry from \d+ s before the mistake/.test(x.coach),x);}
 await ctx.close();}


// ================= HUD 進度（直向 402×874、橫向 874×402） =================
if(want('prog')){for(const[vw,vh] of[[402,874],[874,402]]){const ctx=await br.newContext({viewport:{width:vw,height:vh},deviceScaleFactor:2,isMobile:true,hasTouch:true});const pg=await ctx.newPage();pg.on('pageerror',e=>errs.push('prog: '+e.message));await pg.addInitScript(CAP);await route(pg);
 await pg.goto('file://'+process.cwd()+'/'+TF,{timeout:900000,waitUntil:'domcontentloaded'});await pg.waitForFunction(()=>window.__bootOK&&window.__dojo&&window.__dojo.GPROG,null,{timeout:900000});await pg.waitForTimeout(800);
 const r=await pg.evaluate(async()=>{const D=window.__dojo,o={rem:[],txt:[]};const wait=t=>new Promise(r=>setTimeout(r,t));const idx=k=>D.LEVELS.findIndex(l=>l.key===k);D.QL.sample=()=>{};
  const rem=()=>{const m=/剩 ([\d.]+) (km|m)/.exec(D.GPROG.txt);return m?(+m[1])*(m[2]==='km'?1000:1):null;};
  D.manual=true;D.openBrief(idx('kyushu'));document.getElementById('brGo').click();await wait(50);let t=0;
  while(D.state()==='run'&&t<60){D.runFrame(1/60,D.coachPolicy());t+=1/60;if(Math.round(t*60)%300===0){D.gProgUpdate(true);o.rem.push(rem());o.txt.push(D.GPROG.txt);}}
  const el=document.getElementById('gmProg'),rc=el.getBoundingClientRect();o.vis=!el.hidden&&rc.width>0&&rc.height>0;o.rc=[rc.left,rc.top,rc.right,rc.bottom].map(Math.round);o.vh=innerHeight;
  o.overlap=['pBrk','pGas','wheelpad'].filter(id=>{const e=document.getElementById(id);if(!e||!e.offsetParent)return false;const b=e.getBoundingClientRect();return !(b.right<rc.left||b.left>rc.right||b.bottom<rc.top||b.top>rc.bottom);});
  // 失誤 → 從失誤前重練：剩餘距離跟著回到失誤前
  while(D.state()==='run'&&t<200){const f=D.coachPolicy();f.steer=1;f.thr=0.6;f.brk=0;D.runFrame(1/60,f);t+=1/60;}D.gProgUpdate(true);const atFail=D.sim.s;await wait(1100);
  document.getElementById('rsPractice').click();await wait(50);D.runFrame(1/60,D.coachPolicy());D.gProgUpdate(true);o.afterPractice={rem:rem(),s:D.sim.s,failS:atFail,txt:D.GPROG.txt};
  D.openMenu();D.openBrief(idx('endless'));document.getElementById('brGo').click();await wait(50);for(let i=0;i<600;i++)D.runFrame(1/60,D.coachPolicy());D.gProgUpdate(true);o.endless=D.GPROG.txt;D.openMenu();return o;});
 const mono=r.rem.every((x,i)=>x!=null&&(i===0||x<=r.rem[i-1]+1));
 ok('Prog-'+vw+'x'+vh,r.vis&&mono&&r.rem.length>=8&&r.overlap.length===0&&r.rc[3]<r.vh*0.5&&/下一段：|終點：/.test(r.txt[0])&&r.afterPractice.rem!=null&&/已開 [\d.]+ k?m/.test(r.endless),{rem:r.rem.slice(0,4).concat(['…',r.rem[r.rem.length-1]]),txt:r.txt[0],rc:r.rc,overlap:r.overlap,practice:r.afterPractice,endless:r.endless});
 await ctx.close();}}

// ================= B6 貼圖：反覆進出持平（7 輪進出：後 3 輪不超過前 4 輪的最大值） =================
// [1.4-OPT] 修偶爾誤報：無限雪路原本每次進去都是新的亂數路線，路線上的標誌等貼圖每次不同，貼圖數會慢慢多 1～2 張（不是漏，是路線不同）。
//   改成每輪都用同一個路線種子（D.seed），每輪內容相同；真的有漏的話照樣會一輪比一輪多。
if(want('tex')){const[ctx,pg]=await open(null,{tag:'tex'});
 const r=await pg.evaluate(async()=>{const D=window.__dojo,o={};const idx=k=>D.LEVELS.findIndex(l=>l.key===k);const wait=t=>new Promise(r=>setTimeout(r,t));D.QL.sample=()=>{};
  for(const k of['hwy','city','endless']){const T=[];for(let n=0;n<7;n++){D.manual=false;if(k==='endless')D.seed(20261208);D.startLevel(idx(k));await wait(900);D.openMenu();await wait(500);T.push(D.renderer.info.memory.textures);}o[k]=T;}
  o.plates=Object.keys(D.plateCache).filter(x=>/\d/.test(x));return o;});
 ok('B6-tex',['hwy','city','endless'].every(k=>Math.max(...r[k].slice(4))<=Math.max(...r[k].slice(0,4))),r);await ctx.close();}

// ================= B4 WebGL context 遺失 =================
if(want('gl')){const[ctx,pg]=await open(null,{tag:'gl'});
 const r=await pg.evaluate(async()=>{const D=window.__dojo,o={};const wait=t=>new Promise(r=>setTimeout(r,t));const gl=D.renderer.getContext();const ext=gl.getExtension('WEBGL_lose_context');if(!ext)return{noExt:true};
  ext.loseContext();await wait(1500);o.early=!!document.getElementById('gmGlRestart');await wait(4500);const b=document.getElementById('gmGlRestart');o.btn=!!b&&!document.getElementById('perfLost').hidden;
  ext.restoreContext();await wait(1500);o.after=document.getElementById('perfLost').hidden;return o;});
 ok('B4-restart',r.noExt||(!r.early&&r.btn&&r.after),r);await ctx.close();}

const pass=res.filter(x=>x[1]).length;console.log('SUMMARY',pass+'/'+res.length,'pass',res.filter(x=>!x[1]).map(x=>x[0]).join(','));
console.log('errs',JSON.stringify(errs.filter(e=>!/setPointerCapture/.test(e)),null,1));await br.close();})();
