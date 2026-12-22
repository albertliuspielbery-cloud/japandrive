// [1.6-SVC] 情境練習（自助加油、投幣停車場）：大補帖卡片、四個情境整套點完（含答錯、壓擋板效果、數字鍵）、評等與最佳紀錄、
// 加油說明單一來源（大補帖條目＝SVC_FUEL、G19_FUEL 解說＝SVC_FUEL 組合且和原本文字相同）、完整版鎖（App 模式未購買）、英文沒漏翻、手機寬度不超出
// 用法：node tools/suites/tsvc16.js（先 cd tools && node gen_pages.js）；ONLY=zh,lock,en,phone 只跑部分；SHOT=<資料夾> 另存完成畫面
const {chromium}=require('playwright-core');const fs=require('fs'),path=require('path');
const env=require('../lib/env');
const ONLY=(process.env.ONLY||'zh,lock,en,phone').split(',');const want=k=>ONLY.includes(k);
const R=[];const ok=(name,cond,info)=>{R.push([name,!!cond]);console.log((cond?'PASS ':'FAIL ')+name+(info!=null?'  '+(typeof info==='string'?info:JSON.stringify(info)):''));};
const route=async pg=>{await pg.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(env.three,'utf8'),contentType:'application/javascript'}));await pg.route('https://fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));};
// 英文裡允許的日文：l10n_ok.json＋本情境刻意保留的機器／看板用語
const OKW=JSON.parse(fs.readFileSync(path.join(__dirname,'l10n_ok.json'),'utf8')).concat(['レギュラー','ハイオク','軽油','満タン','精算機','領収書','1回限り','繰り返し','夜間最大','現金','クレジットカード','セルフ','「軽」']).sort((a,b)=>b.length-a.length);
const HAN=/[\u3040-\u30ff\u3400-\u9fff\uf900-\ufaff\uff01-\uff60]/;
const OLD={g0:'レギュラー＝一般汽油（紅色）。軽油是柴油（綠色），「軽」不是「比較輕的油」，汽油車加錯會讓引擎損壞。不確定就看油箱蓋內側的標示或問店員。',
 g1:'先摸靜電消除墊，去掉身上的靜電；加油時引擎要熄火，也不要用手機。',g2:'油槍掛回原位、油箱蓋關緊（聽見喀一聲）。還車前加滿（満タン）是一般規定。'};

// 在頁面裡把某個情境點完：每一步先點一個錯的（數字鍵先輸 3），再點對的；回傳每一步的紀錄
const PLAY=async(pg,k,wrong)=>pg.evaluate(async([k,wrong])=>{const D=window.__dojo,V=D.svc16,w=ms=>new Promise(r=>setTimeout(r,ms));const log=[];
 const card=document.querySelector('#gmBook .svc-card[data-k="'+k+'"]');if(!card)return{err:'no card '+k};card.click();await w(80);
 const el=document.getElementById('gmSvc');if(!el||el.hidden)return{err:'not open'};const c=V.SVC_SC[k];
 for(let i=0;i<c.steps.length;i++){const S=c.steps[i];const r={i,txt:'',bad:false,good:false,shake:false,next:false};
  if(S.pad){if(wrong){for(const v of['3','OK'])document.querySelector('#svcBody .svc-key[data-v="'+v+'"]').click();await w(20);r.bad=document.getElementById('svcX2').classList.contains('bad');}
   for(const v of['5','OK'])document.querySelector('#svcBody .svc-key[data-v="'+v+'"]').click();}
  else{const wi=S.fx?+Object.keys(S.fx)[0]:S.xo?Math.max(...Object.keys(S.xo).map(Number)):(S.a===0?1:0);if(wrong){const sh=el.querySelector('.sheet');sh.classList.remove('svc-shake');document.querySelector('#svcBody .svc-opt[data-i="'+wi+'"]').click();await w(20);
    r.bad=document.getElementById('svcX2').classList.contains('bad')&&document.querySelector('#svcBody .svc-opt[data-i="'+wi+'"]').disabled;r.shake=sh.classList.contains('svc-shake');r.badTxt=document.getElementById('svcX2').innerText;}
   document.querySelector('#svcBody .svc-opt[data-i="'+S.a+'"]').click();}
  await w(20);const x=document.getElementById('svcX2');r.good=!x.hidden&&x.classList.contains('ok');const n=document.getElementById('svcNext');r.next=!!n&&!n.hidden;r.txt=el.innerText;
  log.push(r);n.click();await w(40);}
 const res=document.querySelector('#svcBody .svc-res');return{log,grade:res?res.querySelector('.svc-grade').textContent:null,resTxt:el.innerText,mis:V.SVC.mis};},[k,wrong]);

(async()=>{const br=await chromium.launch({executablePath:env.exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
 const open=async(file,extra,vp)=>{const ctx=await br.newContext({viewport:vp||{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});const pg=await ctx.newPage();
  pg.on('pageerror',e=>errs.push(file+': '+e.message));if(extra)await pg.addInitScript(extra);await route(pg);
  await pg.goto('file://'+env.WORK+'/'+file,{timeout:240000,waitUntil:'domcontentloaded'});await pg.waitForFunction(()=>window.__dojo&&window.__dojo.svc16&&window.__dojo.gameBookOpen&&window.__bootOK,null,{timeout:240000});await pg.waitForTimeout(500);return[ctx,pg];};
 const KS=['fuel','park','camper','night'];
 if(want('zh')){const[ctx,pg]=await open('test.html',`try{localStorage.removeItem('snowdojo.svc16')}catch(e){}`);
  const src=await pg.evaluate(o=>{const D=window.__dojo,V=D.svc16,F=V.SVC_FUEL;const P=D.BOOK.find(c=>c[0]==='停車與加油');const it=P?P[1]:[];
   const has=k=>it.some(t=>t===F[k][0]||t.startsWith(F[k][0]));const G=V.G19_FUEL||[];
   return{book:['self','color','static','full'].map(has),oldFuelChapter:D.BOOK.some(c=>c[0]==='加油'),g:[G[0]&&G[0].e===o.g0,G[1]&&G[1].e===o.g1,G[2]&&G[2].e===o.g2],
    gSrc:G[0]&&G[0].e===V.svcJ('reg','kei','lid'),en:[o.g0,o.g1,o.g2].map(s=>!!window.__dojo.svc16.SVC_EN[s])};},OLD).catch(e=>({err:e.message}));
  ok('book fuel items come from SVC_FUEL',src.book&&src.book.every(Boolean),src);ok('G19_FUEL texts unchanged & built from SVC_FUEL',src.g&&src.g.every(Boolean)&&src.gSrc,src.g);
  const cards=await pg.evaluate(()=>{window.__dojo.gameBookOpen();const i=window.__dojo.BOOK.findIndex(c=>c[0]==='停車與加油');const s=document.getElementById('gmB'+i);const b=s&&s.querySelector('.svc-box');
   return{n:b?b.querySelectorAll('.svc-card').length:0,afterH2:!!(b&&b.previousElementSibling&&b.previousElementSibling.tagName==='H2'),locked:b?b.querySelectorAll('.svc-lk').length:-1,txt:b?b.innerText:''};});
  ok('4 practice cards under 停車與加油 heading',cards.n===4&&cards.afterH2,cards);ok('web: no lock',cards.locked===0,cards.locked);
  for(const k of KS){const r=await PLAY(pg,k,true);if(r.err){ok(k+' play',false,r.err);continue;}
   ok(k+' every step: wrong marked, right shown, next',r.log.every(s=>s.bad&&s.good&&s.next),r.log.filter(s=>!(s.bad&&s.good&&s.next)).map(s=>s.i));
   ok(k+' grade C with mistakes',r.grade==='C'&&r.mis===r.log.length,{g:r.grade,mis:r.mis});
   if(k==='park')ok('park drive-off without paying: shake + scrape text',r.log[2].shake&&/ガリッ/.test(r.log[2].badTxt),{shake:r.log[2].shake});
   if(k==='fuel')ok('fuel wrong 軽油 explains: do not start engine',/不要發動引擎/.test(r.log[2].badTxt||''),(r.log[2].badTxt||'').slice(0,60));
   const again=await pg.evaluate(()=>{document.getElementById('svcAgain').click();return document.querySelector('#svcBody .svc-prog').innerText;});
   ok(k+' try again restarts',/第 1／/.test(again),again);
   const r2=await pg.evaluate(async k=>{const V=window.__dojo.svc16,w=ms=>new Promise(r=>setTimeout(r,ms));const c=V.SVC_SC[k];
    for(const S of c.steps){if(S.pad){V.svcKey('5');V.svcKey('OK');}else V.svcPick(S.a);await w(5);V.svcNext();await w(5);}
    const g=document.querySelector('#svcBody .svc-grade').textContent;document.getElementById('svcBack').click();await w(80);const b=document.getElementById('gmBook');
    const best=b&&b.querySelector('.svc-card[data-k="'+k+'"] .svc-best');return{g,book:!!b&&!b.hidden,best:best?best.textContent:null,svcHidden:document.getElementById('gmSvc').hidden,store:localStorage.getItem('snowdojo.svc16')};},k);
   ok(k+' perfect run A, back to guide, best shown',r2.g==='A'&&r2.book&&r2.svcHidden&&/A/.test(r2.best||''),r2);}
  // Escape 關閉回大補帖
  const esc=await pg.evaluate(async()=>{document.querySelector('#gmBook .svc-card[data-k="fuel"]').click();await new Promise(r=>setTimeout(r,50));document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));await new Promise(r=>setTimeout(r,80));
   return{svc:document.getElementById('gmSvc').hidden,book:!document.getElementById('gmBook').hidden};});
  ok('Escape closes back to guide',esc.svc&&esc.book,esc);
  if(process.env.SHOT){const O=process.env.SHOT;fs.mkdirSync(O,{recursive:true});await ctx.close();
   const c2=await br.newContext({viewport:{width:360,height:640},deviceScaleFactor:3,isMobile:true,hasTouch:true});const p2=await c2.newPage();await route(p2);
   await p2.goto('file://'+env.WORK+'/test.html',{timeout:240000,waitUntil:'domcontentloaded'});await p2.waitForFunction(()=>window.__dojo&&window.__dojo.svc16&&window.__bootOK,null,{timeout:240000});await p2.waitForTimeout(500);
   await p2.evaluate(()=>{window.__dojo.gameBookOpen();const i=window.__dojo.BOOK.findIndex(c=>c[0]==='停車與加油');const s=document.getElementById('gmB'+i),b=document.getElementById('gmBook');b.scrollTop=s.offsetTop-8;});await p2.waitForTimeout(300);
   await p2.screenshot({path:path.join(O,'a_book.png')});
   await p2.evaluate(async()=>{const V=window.__dojo.svc16;V.svcOpen('fuel');for(let i=0;i<2;i++){V.svcPick(0);V.svcNext();}V.svcPick(2);await new Promise(r=>setTimeout(r,50));const e=document.getElementById('gmSvc');e.scrollTop=0;});await p2.waitForTimeout(300);
   await p2.screenshot({path:path.join(O,'b_fuel.png')});
   await p2.evaluate(async()=>{const e=document.getElementById('gmSvc');const x=document.getElementById('svcX2');e.scrollTop=Math.max(0,x.offsetTop-260);});await p2.waitForTimeout(200);await p2.screenshot({path:path.join(O,'b_fuel2.png')});
   await p2.evaluate(async()=>{const V=window.__dojo.svc16;V.svcOpen('park');V.svcPick(0);V.svcNext();V.svcPick(0);V.svcNext();V.svcPick(1);await new Promise(r=>setTimeout(r,50));document.getElementById('gmSvc').scrollTop=0;});await p2.waitForTimeout(600);
   await p2.screenshot({path:path.join(O,'c_park.png')});
   await p2.evaluate(async()=>{const V=window.__dojo.svc16;V.svcPick(0);V.svcNext();V.svcKey('5');await new Promise(r=>setTimeout(r,50));document.getElementById('gmSvc').scrollTop=0;});await p2.waitForTimeout(300);
   await p2.screenshot({path:path.join(O,'d_pad.png')});await c2.close();}
  else await ctx.close();}
 if(want('lock')){const[ctx,pg]=await open('test.html',`window.__APP=1;window.__IAP_FORCE=1;try{localStorage.removeItem('snowdojo.svc16')}catch(e){}`);
  const r=await pg.evaluate(async()=>{const D=window.__dojo,V=D.svc16;D.gameBookOpen();const w=ms=>new Promise(r=>setTimeout(r,ms));const box=document.querySelector('#gmBook .svc-box');
   const lk=[...box.querySelectorAll('.svc-card')].map(b=>b.dataset.k+':'+b.classList.contains('svc-lk'));box.querySelector('[data-k="camper"]').click();await w(80);
   const iap=document.getElementById('iapSheet');const iapOn=!!iap&&!iap.hidden;const svcOff=!document.getElementById('gmSvc')||document.getElementById('gmSvc').hidden;
   const direct=V.svcOpen('night');if(iap)iap.hidden=true;D.gameBookOpen();document.querySelector('#gmBook .svc-card[data-k="fuel"]').click();await w(80);const freeOk=!document.getElementById('gmSvc').hidden;
   return{active:typeof IAP==='undefined'?null:true,lk,iapOn,svcOff,direct,freeOk};});
  ok('app unpaid: camper/night locked, fuel/park free',r.lk.join()==='fuel:false,park:false,camper:true,night:true',r.lk);ok('locked card opens purchase sheet',r.iapOn&&r.svcOff,r);ok('svcOpen refuses locked',r.direct===false);ok('free card opens in app',r.freeOk);
const cmp=await pg.evaluate(async()=>{const V=window.__dojo.svc16;V.iapOpen();await new Promise(r=>setTimeout(r,120));const rows=[...document.querySelectorAll('#iapInc .iap-row')];const i=rows.findIndex(r=>r.querySelector('.iap-k').textContent==='情境練習');const prev=i>0?rows[i-1].querySelector('.iap-k').textContent:null;return{i,prev,txt:i>=0?rows[i].innerText.replace(/\n/g,' | '):null};});
  ok('compare sheet: 情境練習 row after 大補帖, free 2/4 with names, full all',cmp.i>=0&&cmp.prev==='大補帖'&&/2\/4 項/.test(cmp.txt)&&/一般租車加油/.test(cmp.txt)&&/白天停車場/.test(cmp.txt)&&/全部 4 項/.test(cmp.txt),cmp);
  await ctx.close();}
 if(want('en')){const[ctx,pg]=await open('en_test.html');const miss=[];
  const card=await pg.evaluate(async()=>{window.__dojo.gameBookOpen();await new Promise(r=>setTimeout(r,60));return document.querySelector('#gmBook .svc-box').innerText;});
  const bad=t=>{let s=t;for(const w of OKW)s=s.split(w).join('');return[...new Set(s.split('\n').filter(l=>HAN.test(l)))];};
  // 日文機器畫面（data-noi18n）不算
  const visible=()=>pg.evaluate(()=>{const e=document.getElementById('gmSvc');const c=e.cloneNode(true);c.querySelectorAll('[data-noi18n]').forEach(n=>n.remove());document.body.appendChild(c);c.hidden=false;c.style.position='fixed';c.style.left='-9999px';const t=c.innerText;c.remove();return t;});
  miss.push(...bad(card).map(l=>'card: '+l));
  for(const k of['fuel','park','camper','night']){await pg.evaluate(()=>{const b=document.getElementById('gmBook');if(b)b.remove();window.__dojo.gameBookOpen();});
   const n=await pg.evaluate(k=>window.__dojo.svc16.SVC_SC[k].steps.length,k);await pg.evaluate(k=>document.querySelector('#gmBook .svc-card[data-k="'+k+'"]').click(),k);await pg.waitForTimeout(60);
   for(let i=0;i<n;i++){const S=await pg.evaluate(()=>{const V=window.__dojo.svc16;const S=V.SVC_SC[V.SVC.k].steps[V.SVC.i];return{pad:!!S.pad,a:S.a,n:S.o?S.o.length:0,xo:S.xo?Object.keys(S.xo).map(Number):[]};});
    miss.push(...bad(await visible()).map(l=>k+i+'q: '+l));
    if(S.pad){await pg.evaluate(()=>{const V=window.__dojo.svc16;V.svcKey('3');V.svcKey('OK');});await pg.waitForTimeout(30);miss.push(...bad(await visible()).map(l=>k+i+'w: '+l));await pg.evaluate(()=>{const V=window.__dojo.svc16;V.svcKey('5');V.svcKey('OK');});}
    else{for(let j=0;j<S.n;j++){if(j===S.a)continue;await pg.evaluate(j=>window.__dojo.svc16.svcPick(j),j);await pg.waitForTimeout(30);miss.push(...bad(await visible()).map(l=>k+i+'w'+j+': '+l));}await pg.evaluate(a=>window.__dojo.svc16.svcPick(a),S.a);}
    await pg.waitForTimeout(30);miss.push(...bad(await visible()).map(l=>k+i+'ok: '+l));await pg.evaluate(()=>window.__dojo.svc16.svcNext());await pg.waitForTimeout(30);}
   miss.push(...bad(await visible()).map(l=>k+' result: '+l));}
  const u=[...new Set(miss.map(l=>l.replace(/^[^:]*: /,'')))];ok('en: no untranslated text in practice scenarios',u.length===0,u.slice(0,12));
  const smp=await pg.evaluate(async()=>{window.__dojo.svc16.svcOpen('fuel');await new Promise(r=>setTimeout(r,60));return document.querySelector('#svcBody .svc-prog').innerText+' | '+document.querySelector('#svcBody .svc-q').innerText;});console.log('en sample',smp);
const cmpE=await pg.evaluate(async()=>{const V=window.__dojo.svc16;V.iapOpen();await new Promise(r=>setTimeout(r,120));const rows=[...document.querySelectorAll('#iapInc .iap-row')];const i=rows.findIndex(r=>r.querySelector('.iap-k').textContent==='Practice scenarios');const prev=i>0?rows[i-1].querySelector('.iap-k').textContent:null;return{i,prev,txt:i>=0?rows[i].innerText.replace(/\n/g,' | '):null};});
  ok('en compare sheet row translated',cmpE.i>=0&&!HAN.test(cmpE.txt||'x'),cmpE);
  await ctx.close();}
 if(want('phone')){const[ctx,pg]=await open('test.html',null,{width:360,height:640});const out=[];
  for(const k of KS){const r=await pg.evaluate(async k=>{const V=window.__dojo.svc16,w=ms=>new Promise(r=>setTimeout(r,ms));V.svcOpen(k);const c=V.SVC_SC[k];const o=[];
    for(let i=0;i<c.steps.length;i++){const S=c.steps[i];if(S.pad){V.svcKey('5');V.svcKey('OK');}else V.svcPick(S.a);await w(10);const sh=document.querySelector('#gmSvc .sheet');
     const over=[...document.querySelectorAll('#svcBody *')].filter(e=>{const b=e.getBoundingClientRect();return b.width>0&&(b.right>window.innerWidth+1||b.left<-1);}).length;
     const small=[...document.querySelectorAll('#svcBody button')].filter(b=>b.getBoundingClientRect().height<44).length;o.push({i,over,small,sw:sh.scrollWidth>sh.clientWidth+1});V.svcNext();await w(10);}
    return o;},k);out.push([k,r.filter(x=>x.over||x.small||x.sw)]);}
  ok('phone 360px: nothing overflows, buttons ≥44px',out.every(([k,b])=>b.length===0),out.filter(([k,b])=>b.length));await ctx.close();}
 ok('no page errors',errs.length===0,errs.slice(0,5));
 console.log('SUMMARY',R.filter(r=>r[1]).length+'/'+R.length,'FAIL',R.filter(r=>!r[1]).map(r=>r[0]).join(' | '));await br.close();})();
