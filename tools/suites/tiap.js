// v24 [IAP]：免費下載＋「解鎖完整版」內購（假的 Capacitor NativePurchases 外掛）
// 鎖定狀態、購買成功（立即解鎖、重開仍保留）、取消、等待核准、恢復購買、離線啟動沿用快取、退款後重新上鎖、網頁版全部解鎖、sheet 的關閉慣例
const {chromium}=require('playwright-core');const fs=require('fs');
const exe=require('../lib/env').exe;
const CAP=fs.readFileSync(require('../lib/env').tapp,'utf8').match(/const CAP=`([\s\S]*?)`;/)[1];
const PID='tw.starlight.japandrive.full';
// [1.2-N3] 英文頁（TF=en_test.html）：關卡名用 D.t() 翻譯後比對，訊息用中英兩種寫法都接受
const EN=/(^|\/)en_/.test(process.env.TF||'');const L=(zh,en)=>EN?en:zh;
const FAKE=o=>`(()=>{const O=${JSON.stringify(o)};window.__iapLog=[];const L=s=>window.__iapLog.push(s);
 const st=()=>{try{return JSON.parse(localStorage.getItem('__fakeiap')||'{}')}catch(e){return{}}};const sv=x=>localStorage.setItem('__fakeiap',JSON.stringify(x));
 if(localStorage.getItem('__fakeiap')==null)sv(O);const lis={};
 const P={getProducts:async()=>{L('getProducts');if(st().offline)throw new Error('The Internet connection appears to be offline.');if(st().noproduct)return{products:[]};return{products:[{identifier:'${PID}',priceString:'NT$190',price:190,currencyCode:'TWD',title:'解鎖完整版'}]};},
  getPurchases:async()=>{L('getPurchases');const s=st();if(s.offline)throw new Error('StoreKit unavailable');if(s.revoked)return{purchases:[{productIdentifier:'${PID}',transactionId:'1000001',revocationDate:'2026-10-19T00:00:00Z'}]};return{purchases:s.owned?[{productIdentifier:'${PID}',transactionId:'1000001'}]:[]};},
  purchaseProduct:async x=>{L('purchase:'+x.productIdentifier);const s=st();await new Promise(r=>setTimeout(r,150));if(s.mode==='cancel')throw new Error('User cancelled');if(s.mode==='pending')throw new Error('Transaction pending');if(s.mode==='fail')throw new Error('Payment failed');if(s.mode==='noproduct')throw new Error('Cannot find product for id ${PID}');s.owned=true;sv(s);return{productIdentifier:x.productIdentifier,transactionId:'1000002'};},
  restorePurchases:async()=>{L('restore');const s=st();if(s.restorable){s.owned=true;sv(s);}},
  addListener:(ev,fn)=>{lis[ev]=fn;return Promise.resolve({remove(){}});}};
 window.Capacitor=window.Capacitor||{Plugins:{}};window.Capacitor.Plugins=window.Capacitor.Plugins||{};window.Capacitor.Plugins.NativePurchases=P;window.__fakeIAP={P,st,sv,emit:(ev,d)=>lis[ev]&&lis[ev](d)};})();`;
const res=[];const ok=(id,c,info)=>{res.push([id,!!c]);console.log((c?'PASS':'FAIL').padEnd(5),id.padEnd(26),info==null?'':JSON.stringify(info).slice(0,300));};
const route=async pg=>{await pg.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(require('../lib/env').three,'utf8'),contentType:'application/javascript'}));await pg.route('https://fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));};
(async()=>{const br=await chromium.launch({executablePath:exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
const open=async(tag,init,file,vw,vh)=>{const ctx=await br.newContext({viewport:{width:vw||402,height:vh||874},deviceScaleFactor:1,isMobile:true,hasTouch:true});const pg=await ctx.newPage();pg.on('pageerror',e=>errs.push(tag+': '+e.message));
 for(const s of init||[])await pg.addInitScript(s);await route(pg);await pg.goto(require('../lib/env').http+process.cwd()+'/'+(file||process.env.TF||'test.html'),{timeout:240000,waitUntil:'domcontentloaded'});
 await pg.waitForFunction(()=>window.__bootOK&&window.__dojo&&window.__dojo.IAP,null,{timeout:240000});await pg.waitForTimeout(900);return[ctx,pg];};
// [1.4-OPT] 修偶爾誤報（約 4 次有 1 次「重開後 owned=false」）：Playwright 的 context 像無痕視窗，localStorage 只放在瀏覽器記憶體；
//   reload 那一瞬間如果沒有任何同來源的頁面開著，Chromium 會把這個儲存區卸載再重載，還沒寫回的變更偶爾不見，退回到剛開頁時的內容
//   （實測重開後只剩 __seed、__fakeiap 的初始值：購買紀錄、遊戲寫的設定都不見；sessionStorage 也會）。不是遊戲的問題（App 是 WKWebView，重開還會向 StoreKit 確認）。
//   做法：重開時另外開一個同來源的空白頁撐著（見下方 3）；假 StoreKit 的狀態和種資料記號改放 localStorage；新 context 本來就是空的，seed 不再 clear。
const seed=o=>`(()=>{if(localStorage.getItem('__seed'))return;localStorage.setItem('__seed','1');const o=${JSON.stringify(o)};for(const k in o)localStorage.setItem(k,o[k]);})();`;
const idxJS="const D=window.__dojo,$=id=>document.getElementById(id),idx=k=>D.LEVELS.findIndex(l=>l.key===k),T=s=>(D.t?D.t(s):s),w=t=>new Promise(r=>setTimeout(r,t));";
// 1 鎖定狀態
{const[ctx,pg]=await open('locked',[seed({}),CAP,FAKE({owned:false})]);
 const r=await pg.evaluate(new Function('return (async()=>{'+idxJS+`const o={};D.openMenu();D.gameMenuTab('levels');await w(200);
  o.active=D.IAP.active;o.owned=D.IAP.owned;const card=k=>[...document.querySelectorAll('#levels .lv')].find(b=>(b.querySelector(".t")||b.children[1])&&(b.querySelector(".t")||b.children[1]).textContent===T(D.LEVELS[idx(k)].name));
  o.lockAbs=!!card('abs').querySelector('.iap-lk');o.lockRules=!!card('rules').querySelector('.iap-lk');o.lockStart=!!card('start').querySelector('.iap-lk');o.lockOk=!!card('okinawa').querySelector('.iap-lk');o.lockKz=!!card('karuizawa').querySelector('.iap-lk');
  o.locked=D.LEVELS.filter(l=>D.iapLocked(l.key)).map(l=>l.key).sort().join(',');o.free=D.LEVELS.filter(l=>!D.iapLocked(l.key)).map(l=>l.key).sort().join(',');
  D.openBrief(idx('abs'));await w(100);o.absSheet=!$('iapSheet').hidden&&D.state()!=='brief';await w(300);o.price=$('iapPrice').textContent;o.buyTxt=$('iapBuy').textContent;o.inc=$('iapInc').children.length;o.note=/一次購買，永久使用，之後的更新也包含在內|One-time purchase\. Yours to keep, including future updates/.test($('iapSheet').textContent);
  D.iapClose();D.openBrief(idx('rules'));o.rulesBrief=D.state()==='brief';D.openMenu();
  D.manual=true;D.startLevel(idx('pad'));o.padBlocked=D.state()!=='run'&&!$('iapSheet').hidden;D.iapClose();D.manual=false;D.openMenu();
  D.gameCertOpen('basic');o.certSheet=!$('iapSheet').hidden&&$('gmCert')?$('gmCert').hidden:!$('iapSheet').hidden;D.iapClose();
  D.gameMenuTab('guide');await w(100);o.quizLock=[...document.querySelectorAll('.g19-qlinks .g19-qbtns .btn')].map(b=>b.textContent+(b.querySelector('.iap-lk')?'🔒':'')).join('|');
  D.gameBookOpen();await w(100);o.bookLocked=document.querySelectorAll('#gmBook .iap-more').length;o.bookFree=document.querySelectorAll('#gmBook section.panel:not(.iap-locked)').length;$('gmBookX').click();
  D.gameAboutOpen();await w(100);o.about=!!$('iapAbout')&&/尚未解鎖|not unlocked yet/.test($('iapAbout').textContent);D.gameAboutClose();await w(400);
  D.gameMenuTab('home');o.homeLock=document.querySelectorAll('#gmHome .iap-lk').length;return o;})()`));
 ok('locked-state',r.active&&!r.owned&&r.lockAbs&&!r.lockRules&&!r.lockStart&&!r.lockOk&&r.lockKz,r);
 ok('locked-free-set',r.free==='city,hwy,icmiss17,judge3,kyt17,okinawa,park,rain,right18,rules,school17,start'&&/ferry17/.test(r.locked)&&/jnav17/.test(r.locked)&&/rent17/.test(r.locked)&&/hakone/.test(r.locked)&&/abs/.test(r.locked)&&/endless/.test(r.locked)&&/pad/.test(r.locked)&&/free/.test(r.locked)&&/judge2/.test(r.locked)&&/sapporo/.test(r.locked),{free:r.free,locked:r.locked});
 ok('locked-sheet',r.absSheet&&r.price==='NT$190'&&/NT\$190/.test(r.buyTxt)&&r.inc>=5&&r.note&&r.rulesBrief&&r.padBlocked&&r.certSheet,r);
 ok('locked-content',/(一般駕駛|general driving)[^🔒|]*\|/i.test(r.quizLock+'|')&&/(交通規則|traffic rules).*🔒/i.test(r.quizLock)&&r.bookLocked>=5&&r.bookFree>=6&&r.about&&r.homeLock>=1,r);
 // 2 取消、等待核准、失敗、購買成功
 const b=await pg.evaluate(new Function('return (async()=>{'+idxJS+`const o={};const F=window.__fakeIAP;const buy=async m=>{const s=F.st();s.mode=m;F.sv(s);D.iapOpen();await w(50);$('iapBuy').click();await w(500);return{msg:$('iapSt').textContent,owned:D.IAP.owned,open:!$('iapSheet').hidden};};
  o.cancel=await buy('cancel');o.fail=await buy('fail');o.pending=await buy('pending');
  F.emit('transactionUpdated',{productIdentifier:'${PID}',transactionId:'9'});await w(200);o.afterApprove={owned:D.IAP.owned,closed:$('iapSheet').hidden,toast:!!document.querySelector('.iap-toast')};
  o.cache=localStorage.getItem('snowdojo.iap');D.openMenu();D.gameMenuTab('levels');await w(100);o.locks=document.querySelectorAll('.iap-lk').length;D.openBrief(idx('abs'));o.absOpen=D.state()==='brief';D.openMenu();return o;})()`));
 ok('cancel',/已取消|canceled/i.test(b.cancel.msg)&&!b.cancel.owned&&b.cancel.open,b.cancel);
 ok('fail',/沒有完成|didn.t go through|didn.t complete/i.test(b.fail.msg)&&!b.fail.owned,b.fail);
 ok('pending-then-approve',/等待核准|Waiting for approval/.test(b.pending.msg)&&!b.pending.owned&&b.afterApprove.owned&&b.afterApprove.closed&&b.afterApprove.toast&&/"owned":true/.test(b.cache)&&b.locks===0&&b.absOpen,b);
 await ctx.close();}
// 3 購買成功 → 立即解鎖，重開後仍解鎖
{const[ctx,pg]=await open('buy',[seed({}),CAP,FAKE({owned:false})]);
 const r=await pg.evaluate(new Function('return (async()=>{'+idxJS+`const o={};D.openBrief(idx('karuizawa'));await w(400);$('iapBuy').click();for(let i=0;i<40&&!(D.IAP.owned&&D.state()==='brief');i++)await w(100);o.owned=D.IAP.owned;o.closed=$('iapSheet').hidden;o.toast=(document.querySelector('.iap-toast')||{}).textContent||'';o.locks=document.querySelectorAll('.iap-lk').length;o.log=window.__iapLog.join(',');o.state=D.state();o.lvl=D.LEVELS[D.levelIdx?D.levelIdx():-1]&&1;o.brTitle=($('brTitle')||{}).textContent;return o;})()`));
 // [1.4-OPT] 重開時開著一個同來源空白頁，localStorage 儲存區不會在 reload 那一瞬間被卸載（原因見檔頭 seed 的說明）
 const bf=require('path').join(process.cwd(),'__blank_iap.html');fs.writeFileSync(bf,'<!doctype html><meta charset="utf-8"><title>x</title>');const keep=await ctx.newPage();await keep.goto(require('../lib/env').http+bf);
 await pg.reload({waitUntil:'domcontentloaded'});await pg.waitForFunction(()=>window.__bootOK&&window.__dojo&&window.__dojo.IAP,null,{timeout:240000});await pg.waitForTimeout(900);
 const r2=await pg.evaluate(()=>({owned:window.__dojo.IAP.owned,locks:document.querySelectorAll('.iap-lk').length,ls:localStorage.getItem('snowdojo.iap')}));await keep.close();
 ok('purchase',r.owned&&r.closed&&/已解鎖|unlocked/i.test(r.toast)&&r.locks===0&&r.state==='brief'&&/purchase:tw\.starlight\.japandrive\.full/.test(r.log)&&r2.owned&&r2.locks===0,{r,r2});await ctx.close();}
// 4 恢復購買（設定 → 關於）
{const[ctx,pg]=await open('restore',[seed({}),CAP,FAKE({owned:false,restorable:true})]);
 const r=await pg.evaluate(new Function('return (async()=>{'+idxJS+`const o={};o.before=D.IAP.owned;D.gameAboutOpen();await w(100);const b=[...$('iapAbout').querySelectorAll('.btn')].find(x=>x.textContent===T('恢復購買'));const q=b.getBoundingClientRect();o.btnH=Math.round(q.height);b.click();await w(500);
  o.after=D.IAP.owned;o.stat=$('iapAbout').querySelector('.iap-astat').textContent;o.unlockHidden=$('iapAbout').querySelector('.iap-aunlock').hidden;D.gameAboutClose();await w(300);
  D.gameSettingsOpen();await w(150);o.set=!!$('iapSet');D.gameSettingsClose();return o;})()`));
 ok('restore',!r.before&&r.after&&/已解鎖|unlocked/i.test(r.stat)&&r.unlockHidden&&r.btnH>=44&&r.set,r);
 const n=await pg.evaluate(new Function('return (async()=>{'+idxJS+`const F=window.__fakeIAP;const s=F.st();s.owned=false;s.restorable=false;F.sv(s);localStorage.removeItem('snowdojo.iap');D.IAP.owned=false;D.iapOpen();$('iapRestore').click();await w(400);return{msg:$('iapSt').textContent,owned:D.IAP.owned};})()`));
 ok('restore-none',/沒有找到|No "|not found|couldn.t find/i.test(n.msg)&&!n.owned,n);await ctx.close();}
// 5 離線啟動：有快取 → 解鎖；沒有快取 → 鎖、價格讀取中
{const[ctx,pg]=await open('offline',[seed({'snowdojo.iap':JSON.stringify({owned:true,at:'2026-10-01',via:'purchase'})}),CAP,FAKE({owned:true,offline:true})]);
 const r=await pg.evaluate(new Function('return (async()=>{'+idxJS+`await w(300);const o={owned:D.IAP.owned,locks:document.querySelectorAll('.iap-lk').length,cache:localStorage.getItem('snowdojo.iap')};D.openBrief(idx('abs'));o.brief=D.state()==='brief';D.openMenu();return o;})()`));
 ok('offline-cached',r.owned&&r.locks===0&&r.brief&&/"owned":true/.test(r.cache),r);await ctx.close();}
{const[ctx,pg]=await open('offline2',[seed({}),CAP,FAKE({owned:false,offline:true})]);
 const r=await pg.evaluate(new Function('return (async()=>{'+idxJS+`D.iapOpen();await w(400);const o={owned:D.IAP.owned,price:$('iapPrice').textContent,buy:$('iapBuy').textContent,dis:$('iapBuy').disabled};$('iapBuy').click();await w(400);o.msg=$('iapSt').textContent;return o;})()`));
 ok('offline-nocache',!r.owned&&r.price===L('價格讀取中','Loading price')&&r.buy===L('購買','Buy')&&r.dis,r);await ctx.close();}
// 6 退款：交易有 revocationDate → 重新上鎖；StoreKit 回空清單 → 不上鎖（RC：避免誤鎖已購買的人）；transactionUpdated 帶撤銷 → 上鎖
{const[ctx,pg]=await open('revoked',[seed({'snowdojo.iap':JSON.stringify({owned:true,at:'2026-10-01',via:'purchase'})}),CAP,FAKE({owned:false,revoked:true})]);
 const r=await pg.evaluate(new Function('return (async()=>{'+idxJS+`await w(400);return{owned:D.IAP.owned,cache:localStorage.getItem('snowdojo.iap'),locks:document.querySelectorAll('.iap-lk').length};})()`));
 ok('revoked-online',!r.owned&&/"owned":false/.test(r.cache),r);await ctx.close();}
{const[ctx,pg]=await open('empty',[seed({'snowdojo.iap':JSON.stringify({owned:true,at:'2026-10-01',via:'purchase'})}),CAP,FAKE({owned:false})]);
 const r=await pg.evaluate(new Function('return (async()=>{'+idxJS+`await w(400);D.iapVerify();await w(300);const o={owned:D.IAP.owned,cache:localStorage.getItem('snowdojo.iap'),emptyN:D.IAP.emptyN};
  window.__fakeIAP.emit('transactionUpdated',{productIdentifier:'${PID}',transactionId:'1000001',revocationDate:'2026-10-20T00:00:00Z'});await w(200);o.afterRevokeEvent=D.IAP.owned;return o;})()`));
 ok('empty-list-keeps-unlock',r.owned&&/"owned":true/.test(r.cache)&&r.emptyN>=2&&r.afterRevokeEvent===false,r);await ctx.close();}
// 6b 讀不到商品：8 秒（測試縮成 0.8 秒）後顯示「暫時無法取得價格」（1.1 起；原本是「目前無法連線到 App Store」）＋重新整理；之前「購買」不能按；外掛原始錯誤不顯示
{const[ctx,pg]=await open('noproduct',[seed({}),CAP,'window.__IAP_PRICE_MS=800;',FAKE({owned:false,noproduct:true})]);
 const r=await pg.evaluate(new Function('return (async()=>{'+idxJS+`const o={};D.iapOpen();await w(200);o.early={price:$('iapPrice').textContent,dis:$('iapBuy').disabled,retry:!$('iapRetry').hidden};await w(1000);
  o.late={price:$('iapPrice').textContent,dis:$('iapBuy').disabled,retry:!$('iapRetry').hidden,msg:$('iapSt').textContent};
  const F=window.__fakeIAP;const s=F.st();s.noproduct=false;F.sv(s);$('iapRetry').click();await w(400);o.after={price:$('iapPrice').textContent,dis:$('iapBuy').disabled,retry:!$('iapRetry').hidden,msg:$('iapSt').textContent};
  s.mode='noproduct';F.sv(s);$('iapBuy').click();await w(500);o.raw=$('iapSt').textContent;return o;})()`));
 ok('price-unavailable',r.early.price===L('價格讀取中','Loading price')&&r.early.dis&&!r.early.retry&&r.late.price===L('暫時無法取得價格','Price unavailable')&&r.late.dis&&r.late.retry&&/重新整理|Retry|稍後再試|try again/i.test(r.late.msg)&&r.after.price==='NT$190'&&!r.after.dis&&!r.after.retry&&!/Cannot|product for id|NativePurchases/i.test(r.raw)&&/App Store/.test(r.raw),r);await ctx.close();}
// 6c 從大補帖打開解鎖頁 → 關掉回到大補帖；題庫可以用 Esc 離開
{const[ctx,pg]=await open('bookback',[seed({}),CAP,FAKE({owned:false})]);
 const r=await pg.evaluate(new Function('return (async()=>{'+idxJS+`const o={};D.openMenu();D.gameBookOpen();await w(300);const b=document.querySelector('#gmBook .iap-more .btn');o.btn=!!b;b.click();await w(300);o.sheet=!$('iapSheet').hidden;$('iapX').click();await w(300);
  o.book=!!$('gmBook')&&!$('gmBook').hidden;o.sheetClosed=$('iapSheet').hidden;$('gmBookX').click();await w(300);
  D.openMenu();D.openBrief(idx('judge3'));await w(300);$('brGo').click();await w(400);o.quiz=!$('gmQuiz').hidden;document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));await w(300);o.quizClosed=$('gmQuiz').hidden;o.state=D.state();return o;})()`));
 ok('book-return-and-quiz-esc',r.btn&&r.sheet&&r.book&&r.sheetClosed&&r.quiz&&r.quizClosed,r);await ctx.close();}
// 6d 英文版：關卡卡片、首頁路線卡也要有鎖頭（QA M1）
if(fs.existsSync('en_test.html')){const[ctx,pg]=await open('locks-en',[seed({}),CAP,FAKE({owned:false})],'en_test.html');
 const r=await pg.evaluate(new Function('return (async()=>{'+idxJS+`D.openMenu();D.gameMenuTab('levels');await w(300);D.iapRefresh();await w(200);const o={lv:document.querySelectorAll('#levels .iap-lk').length,home:document.querySelectorAll('#gmHome .iap-lk').length};D.gameMenuTab('home');await w(300);o.home2=document.querySelectorAll('#gmHome .iap-lk').length;return o;})()`));
 ok('locks-en',r.lv>=19&&r.home2>=1,r);await ctx.close();}
// 7 網頁版：全部解鎖、沒有內購介面
{const[ctx,pg]=await open('web',[seed({})]);
 const r=await pg.evaluate(new Function('return (async()=>{'+idxJS+`const o={active:D.IAP.active,locks:document.querySelectorAll('.iap-lk').length};D.openBrief(idx('abs'));o.brief=D.state()==='brief';D.openMenu();D.gameAboutOpen();await w(100);o.about=!!$('iapAbout');D.gameAboutClose();return o;})()`));
 ok('web-unlocked',!r.active&&r.locks===0&&r.brief&&!r.about,r);await ctx.close();}
// 8 解鎖 sheet 的關閉慣例：不捲動看得到 ✕、44px、點了會關；捲到底仍在；Esc；左緣右滑（直向、橫向）
for(const[vw,vh]of[[402,874],[375,667],[874,402]]){const[ctx,pg]=await open('sheet'+vw,[seed({}),CAP,FAKE({owned:false})],process.env.TF||'test.html',vw,vh);
 const chk=()=>pg.evaluate(()=>{const b=document.querySelector('#iapSheet .gm-bhead .u22-x');if(!b)return null;const q=b.getBoundingClientRect();const h=document.elementFromPoint(q.left+q.width/2,q.top+q.height/2);return{v:q.top>=0&&q.bottom<=innerHeight&&q.width>=44&&q.height>=44&&!!h&&(h===b||b.contains(h)),x:q.left+q.width/2,y:q.top+q.height/2};});
 await pg.evaluate(()=>window.__dojo.iapOpen());await pg.waitForTimeout(400);const a=await chk();await pg.evaluate(()=>{document.getElementById('iapSheet').scrollTop=1e5;});await pg.waitForTimeout(200);const b=await chk();
 const buy=await pg.evaluate(()=>{const e=document.getElementById('iapBuy'),r=document.getElementById('iapRestore');document.getElementById('iapSheet').scrollTop=0;const f=x=>{x.scrollIntoView({block:'nearest'});const q=x.getBoundingClientRect();return q.height>=43.5&&q.top>=-1&&q.bottom<=innerHeight+1;};const o={buy:f(e),restore:f(r)};document.getElementById('iapSheet').scrollTop=0;return o;   /* [1.2-N3] 1.1 購買頁改「表格優先」，購買／恢復購買在表格下面：捲過去看得到、夠大就好（同意文字整段可見由 tbuy.js 檢查） */});
 await pg.touchscreen.tap(b.x,b.y);await pg.waitForTimeout(400);const closed=await pg.evaluate(()=>document.getElementById('iapSheet').hidden&&!document.getElementById('menu').hidden);
 await pg.evaluate(()=>window.__dojo.iapOpen());await pg.waitForTimeout(300);await pg.keyboard.press('Escape');await pg.waitForTimeout(300);const esc=await pg.evaluate(()=>document.getElementById('iapSheet').hidden);
 let swipe=null;if(vw<vh){await pg.evaluate(()=>window.__dojo.iapOpen());await pg.waitForTimeout(300);const cdp=await ctx.newCDPSession(pg);const y=Math.round(vh/2);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:6,y}]});for(const x of[30,60,100,150])await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y+3}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await pg.waitForTimeout(400);swipe=await pg.evaluate(()=>document.getElementById('iapSheet').hidden);}
 ok('sheet-close-'+vw+'x'+vh,a&&a.v&&b&&b.v&&closed&&esc&&(swipe===null||swipe)&&buy.buy&&buy.restore,{a,b:b&&b.v,closed,esc,swipe,buy});await ctx.close();}
const f=res.filter(x=>!x[1]);console.log('\nSUMMARY',res.length-f.length+'/'+res.length,f.length?'FAIL: '+f.map(x=>x[0]).join(','):'');console.log('errs',JSON.stringify(errs));await br.close();})();
