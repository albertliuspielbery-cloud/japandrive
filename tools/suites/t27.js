// v14／v15：廠牌車名 0 筆、用詞、首次同意、分組編號與進度、結果頁橫向按鈕、隱私／授權
const {chromium}=require('playwright-core');const fs=require('fs');
const exe=require('../lib/env').exe;
const route=async pg=>{await pg.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(require('../lib/env').three,'utf8'),contentType:'application/javascript'}));await pg.route('https://fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));};
const WORDS=['Toyota','TOYOTA','Honda','HONDA','Subaru','SUBARU','Nissan','NISSAN','Suzuki','Daihatsu','Mazda','Lexus','Yaris','YARIS','Prius','PRIUS','Sienta','Alphard','ALPHARD','Aqua','N-BOX','NBOX','N-Box','Forester','Freed','Noah','Voxy','Serena','Hiace','HiAce','HIACE','E-Four','Tanto','トヨタ','ホンダ','スバル','日産','ニッサン','スズキ','ダイハツ','プリウス','アルファード','ハイエース','ヤリス','アクア','フィット','フリード','シエンタ','ノア','セレナ','フォレスター','豐田','本田','速霸陸','日產'];
const TERMS2=['停車線','輪胎鏈','鏈條'];
const count=(s)=>{const o={};for(const w of WORDS){const n=s.split(w).length-1;if(n)o[w]=n;}const fit=(s.match(/\bFit\b/g)||[]).length;if(fit)o['Fit(單字)']=fit;for(const w of TERMS2){const n=s.split(w).length-1;if(n)o[w]=n;}return o;};
(async()=>{const br=await chromium.launch({executablePath:exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});const errs=[];const R={};
 R.fileHits=count(fs.readFileSync(require('../lib/env').index,'utf8'));R.wordsSearched=WORDS.length+1+TERMS2.length;
 // ---- runtime DOM／資料文字
 {const pg=await br.newPage({viewport:{width:1100,height:760}});pg.on('pageerror',e=>errs.push(e.message));await route(pg);await pg.goto(require('../lib/env').http+process.cwd()+'/test.html',{timeout:120000});await pg.waitForTimeout(2000);
  const txt=await pg.evaluate(()=>{const D=window.__dojo;const out=[];D.openMenu();document.querySelectorAll('#menu details').forEach(d=>d.open=true);out.push(document.body.textContent);
   for(const b of[...document.querySelectorAll('#menu button')].filter(b=>/大補帖|號誌圖鑑/.test(b.textContent)||b.id==='gmBookBtn'||b.id==='gmSignsBtn')){b.click();out.push(document.body.textContent);D.openMenu();}
   D.gameAboutOpen();out.push(document.getElementById('gmAbout').textContent);D.gameAboutClose();D.gameDocOpen('gmPrivacy');out.push(document.getElementById('gmPrivacy').textContent);D.gameDocClose();D.gameDocOpen('gmLicense');out.push(document.getElementById('gmLicense').textContent);D.gameDocClose();
   for(const lv of D.LEVELS)out.push(JSON.stringify({n:lv.name,s:lv.short,sc:lv.scene,g:lv.goal,t:lv.tips,tag:lv.tag,signs:lv.signs}));
   for(const k in D.GCARS)out.push(D.GCARS[k].n+' '+D.GCARS[k].note+' '+D.GCARS[k].d);
   // 結果頁：路線對照（大型豪華 MPV）、甩尾關講評
   D.manual=true;for(const c of['alphard','hiace','yaris']){D.settings.car=c;D.setCar(c);D.startLevel(D.LEVELS.findIndex(l=>l.key==='karuizawa'));const r=D.L().evaluate(D.L()._st);out.push(JSON.stringify(r));}
   return out.join('\n');});
  R.domHits=count(txt);R.domChars=txt.length;
  // ---- 分組編號、沒成績不顯示框、進度
  R.cards=await pg.evaluate(()=>{const D=window.__dojo;D.openMenu();const g=[...document.querySelectorAll('.gm-lvgrp')].map(s=>s.dataset.g+':'+[...s.querySelectorAll('.lv .n')].map(n=>n.textContent).join(','));
   const shownEmpty=[...document.querySelectorAll('#levels .lv .g')].filter(e=>getComputedStyle(e).display!=='none'&&e.offsetWidth>0&&!e.textContent.trim()).length;
   const dash=[...document.querySelectorAll('#levels .lv .g')].filter(e=>getComputedStyle(e).display!=='none'&&e.textContent.trim()==='—').length;
   return{groups:g,emptyBoxesShown:shownEmpty,dashShown:dash,oldMarks:[...document.querySelectorAll('#levels .lv .n')].map(n=>n.textContent).filter(t=>/^(00|R|K|H|P|S\d|Q\d)$/.test(t)),tags:D.LEVELS.map(l=>l.tag)};});
  R.progress=await pg.evaluate(()=>{const D=window.__dojo;D.manual=true;const idx=k=>D.LEVELS.findIndex(l=>l.key===k);const o={};
   D.startLevel(idx('start'));D.finish({grade:'B',title:'t',stats:[],lines:['a','b']});o.afterStart={tag:document.getElementById('rsTag').textContent,prog:document.getElementById('gmRsProg').textContent,next:document.getElementById('rsNext').textContent};
   D.startLevel(idx('over'));D.finish({grade:'A',title:'t',stats:[],lines:['a','b']});o.afterOver_lastBasic={prog:document.getElementById('gmRsProg').textContent,next:document.getElementById('rsNext').textContent};
   D.startLevel(idx('free'));D.finish({grade:'—',title:'練習結束',stats:[],lines:['a']});o.afterFree={prog:document.getElementById('gmRsProg').textContent};
   D.openMenu();o.menu={all:document.getElementById('gmProgAll').textContent,heads:[...document.querySelectorAll('.gm-lvgrp h3')].map(h=>h.textContent),freeMark:[...document.querySelectorAll('#levels .lv')].filter(b=>/自由練習/.test(b.textContent)).map(b=>b.children[2].textContent)};
   const nb=document.getElementById('rsNext');D.startLevel(idx('start'));D.finish({grade:'B',title:'t',stats:[],lines:['a','b']});nb.click();o.nextOpensBrief={state:D.state(),level:D.LEVELS[D.levelIdx()].key};
   o.asof={book:(()=>{const b=document.getElementById('gmBookBtn')||[...document.querySelectorAll('#menu button')].find(b=>/大補帖/.test(b.textContent));D.openMenu();b.click();return(document.querySelector('#gmBook .gm-asof')||{}).textContent;})()};
   o.privacyContact=(()=>{D.gameDocOpen('gmPrivacy');const t=/客服信箱：待公布/.test(document.getElementById('gmPrivacy').textContent);D.gameDocClose();return t;})();
   o.aboutVersion=D.GAME_VERSION;o.routeScene=/示意壓縮/.test(D.LEVELS[idx('karuizawa')].scene)&&/示意壓縮/.test(D.LEVELS[idx('sapporo')].scene);
   try{localStorage.removeItem('snowdojo.done');localStorage.removeItem('snowdojo.best');}catch(e){}return o;});
  await pg.close();}
 // ---- 首次同意（testC.html 沒有略過旗標）
 {const ctx=await br.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});const pm=await ctx.newPage();pm.on('pageerror',e=>errs.push('c:'+e.message));await route(pm);
  const url=require('../lib/env').http+process.cwd()+'/testC.html';await pm.goto(url,{timeout:120000});await pm.waitForTimeout(2000);const C={};
  C.first=await pm.evaluate(()=>{const el=document.getElementById('gmConsent');const top=document.elementFromPoint(innerWidth/2,innerHeight*0.15);return{shown:!!el&&!el.hidden,coversMenu:!!top&&el.contains(top),agreed:window.__dojo.settings.agreed||null};});
  await pm.evaluate(()=>document.activeElement&&document.activeElement.blur());await pm.keyboard.press('Escape');await pm.keyboard.press('Enter');await pm.keyboard.press('p');C.keysBlocked=await pm.evaluate(()=>({stillShown:!document.getElementById('gmConsent').hidden,state:window.__dojo.state()}));
  await pm.tap('#gmConsentOK');await pm.waitForTimeout(300);C.afterAgree=await pm.evaluate(()=>({hidden:document.getElementById('gmConsent').hidden,agreed:window.__dojo.settings.agreed,stored:JSON.parse(localStorage.getItem('snowdojo.settings')).agreed}));
  await pm.reload();await pm.waitForTimeout(2000);C.afterReload=await pm.evaluate(()=>({shown:!!document.getElementById('gmConsent')&&!document.getElementById('gmConsent').hidden}));
  await pm.evaluate(()=>{const s=JSON.parse(localStorage.getItem('snowdojo.settings'));s.agreed='2025-01-01';localStorage.setItem('snowdojo.settings',JSON.stringify(s));});await pm.reload();await pm.waitForTimeout(2000);
  C.termsVersionChanged=await pm.evaluate(()=>({shown:!!document.getElementById('gmConsent')&&!document.getElementById('gmConsent').hidden,current:window.__dojo.TERMS_VERSION}));
  R.consent=C;await ctx.close();}
 // ---- 結果頁橫向：主要按鈕都在畫面內
 for(const[vw,vh]of[[844,390],[667,375],[740,360]]){const ctx=await br.newContext({viewport:{width:vw,height:vh},isMobile:true,hasTouch:true});const pm=await ctx.newPage();await route(pm);await pm.goto(require('../lib/env').http+process.cwd()+'/test.html',{timeout:120000});await pm.waitForTimeout(1800);
  R['result'+vw]=await pm.evaluate(async()=>{const D=window.__dojo;D.manual=true;D.startLevel(D.LEVELS.findIndex(l=>l.key==='abs'));for(let i=0;i<3000&&D.state()==='run';i++)D.runFrame(1/60,D.coachPolicy());await new Promise(r=>setTimeout(r,1500));
   const bs=[...document.querySelectorAll('#result .actions:last-child button')].filter(b=>!b.hidden&&getComputedStyle(b).display!=='none');return{grade:document.getElementById('rsGrade').textContent,buttons:bs.map(b=>{const r=b.getBoundingClientRect();return b.textContent+(r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth?' ✓':' ✗')}),fixed:getComputedStyle(document.querySelector('#result .actions:last-child')).position};});await ctx.close();}
 for(const k in R)console.log(k.padEnd(14),JSON.stringify(R[k]));console.log('errs',errs);await br.close();})();
