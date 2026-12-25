// v22 UI：每個覆蓋頁不捲動就看得到關閉／返回鈕（也測捲到底後仍在畫面內），實際點一下要能關；另測 Esc、左緣右滑、選擇卡片點外面
const {chromium}=require('playwright-core');const fs=require('fs');
const exe=require('../lib/env').exe;
const CAP=fs.readFileSync(require('../lib/env').tapp,'utf8').match(/const CAP=`([\s\S]*?)`;/)[1];
const SAFE=(l,r,t,b)=>`(()=>{const add=()=>{const s=document.createElement('style');s.textContent=':root{--sal:${l}px!important;--sar:${r}px!important;--sat:${t}px!important;--sab:${b}px!important}';(document.head||document.documentElement).appendChild(s);};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',add);else add();})()`;
const res=[];const ok=(id,c,info)=>{res.push([id,!!c]);console.log((c?'PASS':'FAIL').padEnd(5),id.padEnd(30),info==null?'':JSON.stringify(info).slice(0,240));};
const route=async pg=>{await pg.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(require('../lib/env').three,'utf8'),contentType:'application/javascript'}));await pg.route('https://fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));};
const CASES=[
 ['iap',"D.iapOpen()",'#iapSheet .u22-x',"$('iapSheet').hidden"],
 ['settings',"D.gameSettingsOpen()",'#gmSetX',"$('gmSettings').hidden"],
 ['about',"D.gameAboutOpen()",'#gmAboutX',"$('gmAbout').hidden"],
 ['privacy',"D.gameDocOpen('gmPrivacy')",'#gmPrivacy .gm-bhead .gm-docx',"$('gmPrivacy').hidden"],
 ['license',"D.gameDocOpen('gmLicense')",'#gmLicense .gm-bhead .gm-docx',"$('gmLicense').hidden"],
 ['cert',"D.gameCertOpen()",'#gmCert .gm-bhead .gm-docx',"$('gmCert').hidden"],
 ['book',"D.gameBookOpen()",'#gmBookX',"$('gmBook').hidden"],
 ['signs',"D.gameSignsOpen()",'#gmSignsX',"$('gmSigns').hidden"],
 ['brief',"D.openBrief(idx('abs'))",'#brief .u22-back',"D.state()==='menu'&&!$('menu').hidden"],
 ['result',"D.startLevel(idx('abs'));D.finish({grade:'B',title:'t',stats:[['a','1'],['b','2'],['c','3']],lines:['a','b','c','d','e','f','g']})",'#result .u22-back',"D.state()==='menu'"],
 ['pause',"D.startLevel(idx('abs'));for(let i=0;i<60;i++)D.runFrame(1/60,D.coachPolicy());D.pause()",'#psGo',"D.state()==='run'"],   // v26：暫停不放 ✕，大「▶ 繼續開」
 ['carpick',"D.gameCarPickOpen()",'#gmPickX',"$('gmCarPick').hidden"],
];
(async()=>{const br=await chromium.launch({executablePath:exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
for(const[vw,vh,mode]of[[402,874,'web'],[375,667,'web'],[874,402,'web'],[844,390,'web'],[667,375,'web'],[740,360,'web'],[402,874,'app'],[874,402,'app'],[440,956,'app'],[1100,700,'desk']]){const tag=vw+'x'+vh+'-'+mode;if(process.env.ONLY&&!process.env.ONLY.split(',').includes(tag))continue;
 const ctx=await br.newContext(mode==='desk'?{viewport:{width:vw,height:vh}}:{viewport:{width:vw,height:vh},deviceScaleFactor:1,isMobile:true,hasTouch:true});const pg=await ctx.newPage();pg.on('pageerror',e=>errs.push(tag+': '+e.message));
 if(mode==='app'){await pg.addInitScript(CAP);await pg.addInitScript(vw>vh?SAFE(47,47,0,21):SAFE(0,0,59,34));}await route(pg);
 await pg.goto(require('../lib/env').http+process.cwd()+'/'+(process.env.TF||'test.html'),{timeout:240000,waitUntil:'domcontentloaded'});await pg.waitForFunction(()=>window.__bootOK&&window.__dojo&&window.__dojo.ui22Top,null,{timeout:240000});await pg.waitForTimeout(800);
 for(const[name,open,sel,closed]of CASES){
  const r=await pg.evaluate(async([open,sel,name])=>{const D=window.__dojo,$=id=>document.getElementById(id),idx=k=>D.LEVELS.findIndex(l=>l.key===k);D.manual=true;D.openMenu();await new Promise(r=>setTimeout(r,350));eval(open);if(name==='result')await new Promise(r=>{const t0=performance.now();const f=()=>{const R=document.getElementById('result');if((R&&R.classList.contains('u26-xok'))||performance.now()-t0>4000)r();else setTimeout(f,50);};f();});else await new Promise(r=>setTimeout(r,500));   // v26：✕ 在結果頁出現後 1 秒才出現（1.0.1 起從結果頁出現起算），等 u26-xok：結果頁 ✕ 晚 1 秒出現
   const chk=()=>{const b=document.querySelector(sel);if(!b)return{missing:true};const q=b.getBoundingClientRect();const cx=q.left+q.width/2,cy=q.top+q.height/2;const hit=document.elementFromPoint(cx,cy);
    return{inView:q.top>=0&&q.left>=0&&q.bottom<=innerHeight&&q.right<=innerWidth&&q.width>0,size:[Math.round(q.width),Math.round(q.height)],top:Math.round(q.top),onTop:!!hit&&(hit===b||b.contains(hit)),cx,cy};};
   const a=chk();
   // 底部主要按鈕：不捲動就要整顆在畫面內、沒被擋住（簡報：開始駕駛；結果：底部列每一顆；暫停：繼續或頂端 ✕ 繼續）
   const vis=e=>e&&!e.hidden&&getComputedStyle(e).display!=='none'&&e.getBoundingClientRect().width>0;const inV=e=>{const q=e.getBoundingClientRect();const h=document.elementFromPoint(q.left+q.width/2,q.top+q.height/2);return q.top>=0&&q.left>=0&&q.bottom<=innerHeight+0.5&&q.right<=innerWidth+0.5&&!!h&&(h===e||e.contains(h));};
   let prim=null;if(name==='iap'){const e=$('iapBuy');prim={n:1,ok:vis(e)};}/* 1.1 購買頁表格優先：「購買」在表格下面，要捲動才看得到（tbuy 另外檢查捲到後可見、可點） */else if(name==='brief'){const e=$('brGo');prim={n:1,ok:vis(e)&&inV(e)};}else if(name==='result'){const bs=[...document.querySelectorAll('#result .g20-bar button')].filter(vis);prim={n:bs.length,ok:bs.length>0&&bs.every(inV),bad:bs.filter(b=>!inV(b)).map(b=>b.textContent+':'+Math.round(b.getBoundingClientRect().top))};}else if(name==='pause'){const e=[$('psGo')].filter(vis);prim={n:e.length,ok:e.some(inV),noX:!vis(document.querySelector('#pause .u22-back'))};prim.ok=prim.ok&&prim.noX;}
   // v26：關閉鈕統一「✕ 關閉」膠囊（寫字、44 高）；結果頁 ✕ 剛出來時還看不到
   const cb=document.querySelector(sel);const cap=name==='pause'||(cb&&cb.classList.contains('u26-cap')&&/關閉|Close/.test(cb.textContent));if(prim)prim.cap=cap;else prim={n:0,ok:cap,cap};if(prim&&!cap)prim.ok=false;const ov=D.ui22Top();if(ov){ov.scrollTop=1e5;const s=ov.querySelector('.sheet');}await new Promise(r=>setTimeout(r,120));const b=chk();return{a,b,ov:ov&&ov.id,prim};},[open,sel,name]);
  const pass=r.a.inView&&r.a.onTop&&r.a.size[0]>=44&&r.a.size[1]>=44&&r.b.inView&&r.b.onTop&&(!r.prim||r.prim.ok);
  // 真的點一下（觸控用 tap、桌機用滑鼠）
  if(mode==='desk')await pg.mouse.click(r.b.cx,r.b.cy);else await pg.touchscreen.tap(r.b.cx,r.b.cy);await pg.waitForTimeout(500);
  const shut=await pg.evaluate(c=>{const D=window.__dojo,$=id=>document.getElementById(id);return !!eval(c);},closed);
  ok(tag+' '+name,pass&&shut,{prim:r.prim,ov:r.ov,noScroll:r.a,scrolled:{inView:r.b.inView,onTop:r.b.onTop},closed:shut});
  await pg.evaluate(()=>{const D=window.__dojo;if(D.state()==='run'||D.state()==='pause'){D.openMenu();}D.manual=false;});await pg.waitForTimeout(400);}
 if(mode==='desk'){// Esc：簡報、結果
  for(const[name,open,closed]of[['esc-brief',"D.openBrief(idx('abs'))","D.state()==='menu'"],['esc-result',"D.startLevel(idx('abs'));D.finish({grade:'B',title:'t',stats:[],lines:['a']})","D.state()==='menu'"],['esc-settings',"D.gameSettingsOpen()","$('gmSettings').hidden"],['esc-book',"D.gameBookOpen()","$('gmBook').hidden"]]){
   await pg.evaluate(async open=>{const D=window.__dojo,idx=k=>D.LEVELS.findIndex(l=>l.key===k);D.manual=true;D.openMenu();await new Promise(r=>setTimeout(r,350));eval(open);await new Promise(r=>setTimeout(r,1300));if(document.getElementById('result')&&!document.getElementById('result').hidden)await new Promise(r=>{const t0=performance.now();const f=()=>{const R=document.getElementById('result');if((R&&R.classList.contains('u26-xok'))||performance.now()-t0>4000)r();else setTimeout(f,50);};f();});},open);
   await pg.keyboard.press('Escape');await pg.waitForTimeout(400);const s=await pg.evaluate(c=>{const D=window.__dojo,$=id=>document.getElementById(id);return !!eval(c);},closed);ok(tag+' '+name,s);await pg.evaluate(()=>{window.__dojo.manual=false;window.__dojo.openMenu();});await pg.waitForTimeout(400);}}
 if(mode!=='desk'&&vw<vh){// 左緣右滑：大補帖、簡報、選單分頁回首頁
  const cdp=await ctx.newCDPSession(pg);const swipe=async()=>{const y=Math.round(vh*0.5);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:6,y}]});for(const x of[30,60,100,150])await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y+4}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await pg.waitForTimeout(500);};
  for(const[name,open,closed]of[['swipe-book',"D.gameBookOpen()","$('gmBook').hidden"],['swipe-brief',"D.openBrief(idx('abs'))","D.state()==='menu'"],['swipe-tab',"D.gameMenuTab('check')","D.GTAB.cur==='home'"],['swipe-settings',"D.gameSettingsOpen()","$('gmSettings').hidden"]]){
   await pg.evaluate(async open=>{const D=window.__dojo,idx=k=>D.LEVELS.findIndex(l=>l.key===k);D.openMenu();await new Promise(r=>setTimeout(r,350));eval(open);await new Promise(r=>setTimeout(r,600));},open);
   await swipe();const s=await pg.evaluate(c=>{const D=window.__dojo,$=id=>document.getElementById(id);return !!eval(c);},closed);ok(tag+' '+name,s);}
  // v26：往下滑關閉（覆蓋頁在頂端時）；暫停往下滑＝繼續開
  const down=async()=>{const x=Math.round(vw*0.4);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y:40}]});for(const y of[90,150,220,290])await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+4,y}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await pg.waitForTimeout(500);};
  for(const[name,open,closed]of[['down-book',"D.gameBookOpen()","$('gmBook').hidden"],['down-carpick',"D.gameCarPickOpen()","$('gmCarPick').hidden"],['down-brief',"D.openBrief(idx('abs'))","D.state()==='menu'"],['down-pause',"D.startLevel(idx('abs'));for(let i=0;i<30;i++)D.runFrame(1/60,D.coachPolicy());D.pause()","D.state()==='run'"]]){
   await pg.evaluate(async open=>{const D=window.__dojo,idx=k=>D.LEVELS.findIndex(l=>l.key===k);D.openMenu();await new Promise(r=>setTimeout(r,350));D.manual=true;eval(open);await new Promise(r=>setTimeout(r,600));},open);
   await down();const s=await pg.evaluate(c=>{const D=window.__dojo,$=id=>document.getElementById(id);return !!eval(c);},closed);ok(tag+' '+name,s,await pg.evaluate(()=>window.__u26sw));await pg.evaluate(()=>{const D=window.__dojo;D.openMenu();D.manual=false;});}
  // 往下捲（不是右滑）不應關閉
  await pg.evaluate(async()=>{window.__dojo.openMenu();await new Promise(r=>setTimeout(r,300));window.__dojo.gameBookOpen();});await pg.waitForTimeout(500);
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:8,y:500}]});for(const y of[450,380,300])await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:20,y}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await pg.waitForTimeout(400);
  ok(tag+' swipe-vertical-keeps',await pg.evaluate(()=>!document.getElementById('gmBook').hidden));await pg.evaluate(()=>window.__dojo.openMenu());}
 await ctx.close();}
// 首次啟動：同意鈕不捲動就看得到、點了直接開車（1.8）；拿法、季節卡片（1.7 只按過同意、還沒選的玩家才會看到）有 ✕、點外面可關
for(const[vw,vh]of[[375,667],[402,874],[874,402]]){const tag='first-'+vw+'x'+vh;if(process.env.ONLY&&!process.env.ONLY.split(',').includes(tag))continue;const ctx=await br.newContext({viewport:{width:vw,height:vh},deviceScaleFactor:1,isMobile:true,hasTouch:true});const pg=await ctx.newPage();pg.on('pageerror',e=>errs.push(tag+': '+e.message));await route(pg);
 await pg.goto(require('../lib/env').http+process.cwd()+'/'+(process.env.TF||'test.html').replace('test.html','testC.html'),{timeout:240000,waitUntil:'domcontentloaded'});await pg.waitForFunction(()=>window.__bootOK&&window.__dojo&&window.__dojo.ui22Top,null,{timeout:240000});await pg.waitForTimeout(800);
 const inv=sel=>pg.evaluate(sel=>{const b=document.querySelector(sel);if(!b)return null;const q=b.getBoundingClientRect();const h=document.elementFromPoint(q.left+q.width/2,q.top+q.height/2);return{v:q.top>=0&&q.bottom<=innerHeight&&q.height>=44&&!!h&&(h===b||b.contains(h)),x:q.left+q.width/2,y:q.top+q.height/2};},sel);
 const c=await inv('#gmConsentOK');ok(tag+' consent-ok-visible',c&&c.v,c);await pg.touchscreen.tap(c.x,c.y);await pg.waitForFunction(()=>window.__dojo.state()==='run',null,{timeout:15000}).catch(()=>{});ok(tag+' consent-goes-driving',await pg.evaluate(()=>window.__dojo.state()==='run'&&!document.querySelector('#gmHold,#g19Season')));
 await pg.evaluate(()=>{const v=window.__dojo.TERMS_VERSION;localStorage.clear();localStorage.setItem('snowdojo.settings',JSON.stringify({agreed:v,region:'tw'}));});await pg.reload({waitUntil:'domcontentloaded'});await pg.waitForFunction(()=>window.__bootOK&&window.__dojo&&window.__dojo.ui22Top,null,{timeout:240000});await pg.waitForFunction(()=>document.getElementById('gmHold'),null,{timeout:15000}).catch(()=>{});await pg.waitForTimeout(400);
 const h=await inv('#gmHold .u22-cx');ok(tag+' hold-x-visible',h&&h.v,h);
 await pg.touchscreen.tap(5,5);await pg.waitForTimeout(400);ok(tag+' hold-outside-closes',await pg.evaluate(()=>!document.getElementById('gmHold')));
 await pg.evaluate(()=>{window.__dojo.g19SeasonAsk();});await pg.waitForTimeout(500);
 const s=await inv('#g19Season .u22-cx');ok(tag+' season-x',s&&s.v,s);if(s){await pg.touchscreen.tap(s.x,s.y);await pg.waitForTimeout(400);ok(tag+' season-x-closes',await pg.evaluate(()=>!document.getElementById('g19Season')));}
 await ctx.close();}
const f=res.filter(x=>!x[1]);console.log('\nSUMMARY',res.length-f.length+'/'+res.length,f.length?'FAIL: '+f.map(x=>x[0]).join(','):'');console.log('errs',JSON.stringify(errs));await br.close();})();
