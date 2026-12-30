// [1.9-RATE] 邀請評分：條件表（時間、次數注入）、結果頁真的走一遍（假外掛）、外掛壞掉／不在時不卡、設定頁「給我們評分」中英文、隱私說明
// 用法：node tools/suites/trate19.js（先 cd tools && node gen_pages.js）；ONLY=rule,flow,buy,web,set 只跑部分
const {chromium}=require('playwright-core');const fs=require('fs');const env=require('../lib/env');
const ONLY=(process.env.ONLY||'rule,flow,buy,web,set').split(',');const want=k=>ONLY.includes(k);
const R=[];const ok=(n,c,i)=>{R.push([n,!!c]);console.log((c?'PASS ':'FAIL ')+n+(i!=null?'  '+(typeof i==='string'?i:JSON.stringify(i)).slice(0,400):''));};
const HAN=/[\u3040-\u30ff\u3400-\u9fff\uf900-\ufaff\uff01-\uff60]/;
// 假外掛：mode＝ok／hang（永遠不回）／reject／throw
const CAP=(mode,iap)=>`window.__APP=1;window.__rvLog=[];window.__opened=[];window.open=u=>{window.__opened.push(String(u));return null;};
window.Capacitor={Plugins:{Haptics:{impact:()=>Promise.resolve(),notification:()=>Promise.resolve()},Share:{share:()=>Promise.resolve({})},
 Filesystem:{writeFile:()=>Promise.resolve({uri:'file:///x'}),readFile:()=>Promise.reject(new Error('File does not exist'))}
 ${mode==='none'?'':`,InAppReview:{requestReview:()=>{window.__rvLog.push(performance.now());${mode==='hang'?'return new Promise(()=>{});':mode==='reject'?"return Promise.reject(new Error('nope'));":mode==='throw'?"throw new Error('boom');":'return Promise.resolve();'}}}`}
 ${iap?`,NativePurchases:{getProducts:async()=>({products:[{identifier:'tw.starlight.japandrive.full',priceString:'NT$190',price:190}]}),getPurchases:async()=>({purchases:[]}),purchaseProduct:async()=>({productIdentifier:'tw.starlight.japandrive.full',transactionId:'1'}),restorePurchases:async()=>{},addListener:()=>Promise.resolve({remove(){}})}`:''}}};`;
const seed=o=>`(()=>{if(localStorage.getItem('__seed'))return;localStorage.setItem('__seed','1');const o=${JSON.stringify(o)};for(const k in o)localStorage.setItem(k,o[k]);})();`;
const DAY=864e5,YES='2026-12-01',OLD={'snowdojo.tut':'1','snowdojo.best':JSON.stringify({city:'A',park:'B',hwy:'A',__rec:{}}),'snowdojo.rate19':JSON.stringify({d0:YES,v:'',t:0})};
(async()=>{const br=await chromium.launch({executablePath:env.exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
const open=async(tag,init,file)=>{const ctx=await br.newContext({viewport:{width:402,height:874},deviceScaleFactor:1,isMobile:true,hasTouch:true,locale:'zh-TW'});const pg=await ctx.newPage();pg.on('pageerror',e=>errs.push(tag+': '+e.message));
 for(const s of init||[])await pg.addInitScript(s);await pg.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(env.three,'utf8'),contentType:'application/javascript'}));await pg.route('https://fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));
 await pg.goto(env.http+env.WORK+'/'+(file||'test.html'),{timeout:240000,waitUntil:'domcontentloaded'});await pg.waitForFunction(()=>window.__bootOK&&window.__dojo&&window.__rate19,null,{timeout:240000});await pg.waitForTimeout(700);return[ctx,pg];};
// 開一關、直接給成績、等 wait 毫秒；回傳叫了幾次
const LIB=`window.T={w:t=>new Promise(r=>setTimeout(r,t)),D:window.__dojo,V:window.__rate19,idx:k=>window.__dojo.LEVELS.findIndex(l=>l.key===k),
 reset(){const R=T.V.RV;R.v='';R.t=0;R.bought=false;R.sheetRun=-1;R.d0='${YES}';window.__rvLog.length=0;},
 async play(k,g,o){const D=T.D;D.openMenu();D.openBrief(T.idx(k));D.startRun(false);await T.w(60);D.manual=true;if(o&&o.pre)o.pre(D);T.V.finish({grade:g,title:'測試',stats:[],lines:['甲','乙']});const t=performance.now();return t;}};`;
if(want('rule')){const[ctx,pg]=await open('rule',[seed(OLD),CAP('ok')]);await pg.evaluate(LIB+';0');
 const r=await pg.evaluate(()=>{const V=window.__rate19,DAY=864e5,now=new Date(2026,11,29,12).getTime();
  const base={app:true,plugin:true,ready:true,state:'result',demo:false,practice:false,grade:'A',d0:'2026-12-01',now,done:3,ver:'1.9.0',lastV:'',lastT:0,buying:false,bought:false};
  const W=o=>V.why(Object.assign({},base,o));
  return{all:W({}),web:W({app:false}),plugin:W({plugin:false}),tut:W({ready:false}),run:W({state:'run'}),menu:W({state:'menu'}),B:W({grade:'B'}),C:W({grade:'C'}),X:W({grade:'X'}),dash:W({grade:'—'}),demo:W({demo:true}),prac:W({practice:true}),
   d1:W({d0:'2026-12-29'}),d1late:W({d0:'2026-12-29',now:new Date(2026,11,29,23,59).getTime()}),d2:W({d0:'2026-12-29',now:new Date(2026,11,30,0,1).getTime()}),back:W({d0:'2027-01-03'}),noday:W({d0:''}),oldp:W({d0:'old'}),
   n2:W({done:2}),n0:W({done:0}),n9:W({done:40}),same:W({lastV:'1.9.0',lastT:now-300*DAY}),g59:W({lastV:'1.8.9',lastT:now-59.9*DAY}),g60:W({lastV:'1.8.9',lastT:now-60*DAY}),fut:W({lastV:'1.8.9',lastT:now+5*DAY}),buying:W({buying:true}),bought:W({bought:true})};});
 const E={all:'',web:'web',plugin:'plugin',tut:'tutorial',run:'state',menu:'state',B:'grade',C:'grade',X:'grade',dash:'grade',demo:'grade',prac:'grade',d1:'day1',d1late:'day1',d2:'',back:'day1',noday:'day1',oldp:'',n2:'count',n0:'count',n9:'',same:'version',g59:'gap',g60:'',fut:'gap',buying:'buying',bought:'bought'};
 const bad=Object.keys(E).filter(k=>r[k]!==E[k]);ok('條件表 '+Object.keys(E).length+' 種情況都對',!bad.length,bad.map(k=>k+':'+r[k]+'≠'+E[k]).join(' ')||'全部符合');await ctx.close();}
if(want('flow')){const[ctx,pg]=await open('flow',[seed(OLD),CAP('ok')]);await pg.evaluate(LIB+';0');
 const r=await pg.evaluate(async()=>{const o={},T=window.T,L=window.__rvLog,V=T.V.RV;const q=(t,e,x)=>dispatchEvent(new PointerEvent(t,{bubbles:true,...x}));
  T.reset();let t=await T.play('city','A');await T.w(1300);o.early=L.length;await T.w(2700);o.once=L.length;o.at=Math.round((L[0]||0)-t);o.stored=JSON.parse(localStorage.getItem('snowdojo.rate19'));o.keys=Object.keys(o.stored).sort().join();o.st=T.D.state();
  t=await T.play('city','A');await T.w(2600);o.again=L.length;
  T.reset();await T.play('city','B');await T.w(2600);o.B=L.length;await T.play('city','X');await T.w(3000);o.X=L.length;
  T.reset();await T.play('city','A',{pre:D=>{D.guide.practice=true;}});await T.w(2600);o.prac=L.length;T.D.guide.practice=false;
  T.reset();T.D.openMenu();T.D.openBrief(T.idx('city'));T.D.startRun(false);await T.w(50);T.D.guide.demo=true;try{T.V.finish({grade:'A',title:'x',stats:[],lines:['a','b']});}catch(e){}await T.w(2400);o.demo=L.length;T.D.guide.demo=false;
  // 手一直按著 → 不問；放開 1.5 秒後才問
  T.reset();await T.play('city','A');q('pointerdown');await T.w(2800);o.hold=L.length;q('pointerup');const u=performance.now();await T.w(1200);o.rel1=L.length;await T.w(900);o.rel2=L.length;o.relAt=Math.round((L[0]||0)-u);
  // 一直捲 → 不問
  T.reset();await T.play('city','A');for(let i=0;i<9;i++){await T.w(330);document.getElementById('result').dispatchEvent(new Event('scroll'));}o.scroll=L.length;
  // 蓋著別的頁 → 不問；離開結果頁 → 不問
  T.reset();await T.play('city','A');await T.w(500);T.D.gameAboutOpen&&T.D.gameAboutOpen();o.cover=T.D.gameAboutOpen?1:0;await T.w(2600);o.over=L.length;document.querySelector('#gmAbout .u22-x').click();o.shut=document.getElementById('gmAbout').hidden;T.D.openMenu();await T.w(1800);o.left=L.length;
  T.reset();await T.play('city','A');await T.w(700);T.D.openBrief(T.idx('park'));T.D.startRun(false);await T.w(2300);o.driving=L.length;o.drv=T.D.state();
  // 第一天、關數不夠
  T.reset();V.d0=T.V.day(Date.now());await T.play('city','A');await T.w(2600);o.day1=L.length;V.d0='2026-12-01';o.n=T.V.doneN();
  // 隔 60 天、換版本
  T.reset();V.v='1.0.0';V.t=Date.now()-30*864e5;await T.play('city','A');await T.w(4000);o.gap30=L.length;V.t=Date.now()-61*864e5;await T.play('city','A');await T.w(4000);o.gap61=L.length;return o;});
 ok('拿 A 停 1.5 秒以後問一次（1.5 秒前不問）',r.early===0&&r.once===1&&r.at>=1750&&r.at<3900,{early:r.early,once:r.once,ms:r.at});
 ok('只存三個值、問完還在結果頁',r.keys==='d0,t,v'&&r.st==='result',r.stored);
 ok('同一個版本不再問',r.again===1,r.again);ok('B、沒過都不問',r.B===0&&r.X===0,[r.B,r.X]);ok('中途練習、教練示範不問',r.prac===0&&r.demo===0,[r.prac,r.demo]);
 ok('手按著不問，放開 1.5 秒後才問',r.hold===0&&r.rel1===0&&r.rel2===1&&r.relAt>=1480,r);ok('一直捲動不問',r.scroll===0);
 ok('蓋著別的頁、離開結果頁不問',r.cover===1&&r.shut&&r.over===0&&r.left===0,[r.cover,r.over,r.left]);ok('已經開始下一關（開車中）不問',r.driving===0&&r.drv==='run',[r.driving,r.drv]);
 ok('第一天不問',r.day1===0&&r.n>=3,[r.day1,r.n]);ok('隔 30 天不問、隔 61 天問',r.gap30===0&&r.gap61===1,[r.gap30,r.gap61]);await ctx.close();
 // 全新的人：第一天記日期；前 2 關不問；已經有成績的舊玩家＝不是第一天
 {const[c2,p2]=await open('new',[seed({'snowdojo.tut':'1'}),CAP('ok')]);await p2.evaluate(LIB+';0');const n=await p2.evaluate(async()=>{const T=window.T,V=T.V.RV,o={d0:V.d0,today:T.V.day(Date.now())};V.now=()=>Date.now()+2*864e5;const L=window.__rvLog;
   await T.play('city','A');await T.w(2300);o.n1=[T.V.doneN(),L.length];await T.play('park','A');await T.w(2300);o.n2=[T.V.doneN(),L.length];await T.play('hwy','A');await T.w(4000);o.n3=[T.V.doneN(),L.length];return o;});
  ok('全新的人：記下第一天；第 1、2 關不問，第 3 關（隔兩天）才問',n.d0===n.today&&n.n1.join()==='1,0'&&n.n2.join()==='2,0'&&n.n3.join()==='3,1',n);await c2.close();
  const[c3,p3]=await open('oldp',[seed({'snowdojo.tut':'1','snowdojo.best':OLD['snowdojo.best']}),CAP('ok')]);const d=await p3.evaluate(()=>window.__rate19.RV.d0);ok('更新前就在玩的人不算第一天',d==='old',d);await c3.close();}
 // 外掛永遠不回、失敗、丟錯：不卡、不出錯
 for(const m of['hang','reject','throw']){const[c4,p4]=await open(m,[seed(OLD),CAP(m)]);await p4.evaluate(LIB+';0');const x=await p4.evaluate(async()=>{const T=window.T;await T.play('city','A');await T.w(4500);const a=window.__rvLog.length;document.getElementById('rsMenu').click();await T.w(300);const b=T.D.state();await T.play('park','A');await T.w(600);return{a,b,s:T.D.state(),vis:!document.getElementById('result').hidden};});
  ok('外掛'+({hang:'不回應',reject:'回失敗',throw:'丟錯'})[m]+'：遊戲照常',x.a===1&&x.b==='menu'&&x.s==='result'&&x.vis,x);await c4.close();}}
if(want('buy')){const[ctx,pg]=await open('buy',[seed(OLD),CAP('ok',1)]);await pg.evaluate(LIB+';0');
 const r=await pg.evaluate(async()=>{const T=window.T,o={},L=window.__rvLog,D=T.D;T.reset();o.act=D.IAP.active&&!D.IAP.owned;
  await T.play('city','A');await T.w(500);T.V.sheet();await T.w(2500);o.sheet=L.length;D.iapClose();await T.w(2600);o.closed=L.length;
  T.reset();await T.play('city','A');await T.w(4000);o.next=L.length;
  T.reset();T.V.grant('purchase');o.b=T.V.RV.bought;await T.w(200);await T.play('city','A');await T.w(2600);o.after=L.length;o.own=D.IAP.owned;return o;});
 ok('完整版那一頁開著、剛關掉都不問',r.act&&r.sheet===0&&r.closed===0,r);ok('沒買、下一次拿 A 照常可以問',r.next===1);ok('剛買完，這次開 App 都不問',r.own&&r.b&&r.after===0,r);await ctx.close();}
if(want('web')){const[ctx,pg]=await open('web',[seed(OLD),"window.__rvLog=[];"]);await pg.evaluate(LIB+';0');const r=await pg.evaluate(async()=>{const T=window.T;await T.play('city','A');await T.w(2500);return{asked:T.V.RV.asked,why:T.V.RV.why,s:T.D.state()};});ok('網頁版安靜不動作',r.asked===0&&r.why==='web'&&r.s==='result',r);await ctx.close();
 const[c2,p2]=await open('noplug',[seed(OLD),CAP('none')]);await p2.evaluate(LIB+';0');const x=await p2.evaluate(async()=>{const T=window.T;await T.play('city','A');await T.w(2500);return{asked:T.V.RV.asked,why:T.V.RV.why};});ok('App 裡沒有外掛也安靜',x.asked===0&&x.why==='plugin',x);await c2.close();}
if(want('set'))for(const lg of['zh','en']){const[ctx,pg]=await open('set-'+lg,[seed(OLD),CAP('ok')],lg==='en'?'en_test.html':'test.html');
 const r=await pg.evaluate(async()=>{const D=window.__dojo;D.openMenu();D.gameMenuTab('settings');await new Promise(r=>setTimeout(r,400));const b=document.querySelector('#gmPane_settings .rv19-row');b.scrollIntoView({block:'center'});const q=b.getBoundingClientRect(),h=document.elementFromPoint(q.left+q.width/2,q.top+q.height/2);
  const o={n:document.querySelectorAll('.rv19-row').length,t:b.textContent,hgt:Math.round(q.height),hit:!!h&&b.contains(h),next:b.nextElementSibling.textContent};b.click();o.open=window.__opened.slice();o.v=window.__rate19.RV.v;const P=D.GPRIVACY.find(t=>/第一次開 App/.test(t));o.priv=P||'';D.gameAboutOpen&&D.gameAboutOpen();await new Promise(r=>setTimeout(r,500));o.about=document.body.innerText.includes(window.__dojo.I18N&&window.__dojo.I18N.on?'invited you to rate':'上次邀請你評分');const lic=window.__rate19.lic();o.lic=/in-app-review/.test(lic);return o;});
 ok(lg+' 設定頁有「給我們評分」一列、按得到、44 點以上',r.n===1&&r.hit&&r.hgt>=44&&(lg==='en'?/Rate us/.test(r.t)&&!HAN.test(r.t):/給我們評分/.test(r.t)),r);
 ok(lg+' 打開寫評論頁；自己去評過就不再邀請',r.open.length===1&&r.open[0]==='https://apps.apple.com/app/id6823452470?action=write-review'&&!!r.v,r.open);ok(lg+' 隱私說明、授權有寫',!!r.priv&&r.lic,{about:r.about});await ctx.close();}
ok('沒有網頁錯誤',!errs.length,errs.slice(0,4));const f=R.filter(x=>!x[1]);console.log('SUMMARY trate19 '+(R.length-f.length)+'/'+R.length+' pass'+(f.length?'  FAIL: '+f.map(x=>x[0]).join('；'):''));await br.close();process.exit(f.length?1:0);})().catch(e=>{console.log('FAIL crash',e);process.exit(2);});
