// [1.4.1-PLOG] 效能紀錄（給開發者）
//  ring    環狀緩衝有上限：1000 個慢幀只留 120 個、最差 5 幀、直方圖；15 趟只留 10 趟；JSON 超過上限會丟最舊的
//  cost    每幀成本：同一個外層包裝，紀錄開／關各跑 2 萬次（假的 inner＝只算「畫了一張」）的差（要 < 0.05 ms）；
//          真的遊戲幀（非 manual、真的物理＋繪製）開／關交替各 N 幀，CPU 中位數（只報告、寬鬆判定：軟體繪圖雜訊大）
//  unlock  關於頁版本點 6 下不開、7 下開；設定分頁「其他」、詳細設定「資料」出現入口；重新載入後還在
//  copy    真的開一趟（rAF 迴圈）→ 回選單後存起來；面板列出這趟；複製：navigator.clipboard、Capacitor Clipboard、都不行時顯示文字框；
//          內容是合法 JSON（欄位、事件列長度、裝置、設定）；tools/plog/read.js 讀得懂；清除兩下才清
//  net     這段程式沒有任何網路呼叫（fetch／XHR／sendBeacon／WebSocket／EventSource）
//  en      英文：入口、面板、複製訊息、解鎖提示沒有中文
// 用法：flock /home/claude/wk/chromium.lock node tools/suites/tplog141.js（用 App 打包；先 python3 app/mkapp.py）。ONLY=ring,cost,unlock,copy,net,en
const {open}=require('../hq/lib');const fs=require('fs'),path=require('path'),cp=require('child_process');const env=require('../lib/env');
const res=[];const ok=(id,cond,info)=>{res.push([id,!!cond]);console.log((cond?'PASS':'FAIL').padEnd(5),id.padEnd(26),info==null?'':JSON.stringify(info).slice(0,700));};
const ONLY=(process.env.ONLY||'ring,cost,unlock,copy,net,en').split(',');
const SET=JSON.stringify({agreed:'2026-10-21.1',region:'tw',holdPref:'portrait',season:'winter',tires:'stud',hq:'off'});
const init=lang=>`try{if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});}localStorage.setItem('snowdojo.lang','${lang}');for(const k of['lpTip','lpHint','tabhint','rotHint','tut'])localStorage.setItem('snowdojo.'+k,'1');}catch(e){}`;
const HAN=/[㐀-鿿぀-ヿ]/;
(async()=>{
 if(ONLY.includes('net')){const src=fs.readFileSync(env.index,'utf8');const a=src.indexOf('/* ===== [1.4.1-PLOG]'),b=src.indexOf('/* ===== [1.4.1-PLOG] end');const blk=src.slice(a,b);
  const code=blk.replace(/\/\*[\s\S]*?\*\//g,'');const bad=['fetch(','XMLHttpRequest','sendBeacon','WebSocket','EventSource','navigator.share','.share('].filter(k=>code.includes(k));
  ok('net no network calls',a>0&&b>a&&!bad.length&&/絕對不會經由網路送出/.test(blk),{bad,len:blk.length});}
 const {br,pg,errs}=await open(390,844,1,{http:true,init:init('zh')});
 const E=s=>pg.evaluate(s);
 const go=k=>E(`(()=>{const D=window.__dojo;const i=D.LEVELS.findIndex(l=>l.key==='${k}');D.openBrief(i);D.startLevel(i);return D.state();})()`);
 if(ONLY.includes('ring')){
  const r=await E(`(()=>{const D=window.__dojo,P=D.PLOG;const sv={on:P.on};D.manual=true;const i=D.LEVELS.findIndex(l=>l.key==='sapporo');D.openBrief(i);D.startLevel(i);
   // 同步呼叫（中間不會插進真的 rAF）：假的 inner 只算「畫了一張」
   const f=D.plogWrapFrame(function(){P.drawN++;});let t=1e6;f(t);
   for(let k=0;k<1000;k++){t+=(k%10===0)?120:60;f(t);}
   const E=P.E,W=P.W,hist=P.hist;let hs=0;for(let b=0;b<hist.length;b++)hs+=hist[b];
   const out={evN:E.n,evTot:E.tot,drop:E.drop,wN:W.n,wMax:Math.max(...W.ms),n:P.n,n34:P.n34,n100:P.n100,hs,histLen:hist.length};
   P.lastNow=-1;P.reset=true;
   const rec=window.__ev('plogRec')('test');out.recEv=rec.ev.length;out.recWorst=rec.worst.length;out.cols=rec.ev[0].length;out.fps=rec.fps;out.low1=rec.low1;
   // 15 趟（每趟 120 個事件）→ 只留 10 趟
   localStorage.removeItem(P.KEY);for(let j=0;j<15;j++){const x=JSON.parse(JSON.stringify(rec));x.id=1000+j;D.plogStore(x);}
   const s1=localStorage.getItem(P.KEY),o1=JSON.parse(s1);out.runs=o1.runs.length;out.firstId=o1.runs[0].id;out.bytes=s1.length;
   // 上限調小：超過就丟最舊的
   const mb=P.MAXB;P.MAXB=30000;const x=JSON.parse(JSON.stringify(rec));x.id=5000;D.plogStore(x);const s2=localStorage.getItem(P.KEY),o2=JSON.parse(s2);P.MAXB=mb;
   out.capRuns=o2.runs.length;out.capBytes=s2.length;out.capLast=o2.runs[o2.runs.length-1].id;
   localStorage.removeItem(P.KEY);D.manual=false;window.__ev('openMenu')();return out;})()`);
  ok('ring bounded',r.evN===120&&r.evTot===1000&&r.drop===880&&r.wN===5&&r.recEv===120&&r.recWorst===5&&r.cols===15&&r.hs===r.n&&r.n===1000&&r.n100===100&&r.n34===1000,r);
  ok('store max 10 runs',r.runs===10&&r.firstId===1005&&r.bytes<200000,{runs:r.runs,firstId:r.firstId,bytes:r.bytes});
  ok('store byte cap',r.capBytes<=30000&&r.capRuns<10&&r.capLast===5000,{capRuns:r.capRuns,capBytes:r.capBytes});}
 if(ONLY.includes('cost')){
  const m=await E(`(()=>{const D=window.__dojo,P=D.PLOG;D.manual=true;const i=D.LEVELS.findIndex(l=>l.key==='sapporo');D.openBrief(i);D.startLevel(i);
   const inner=function(){P.drawN++;},f=D.plogWrapFrame(inner),N=20000;const run=on=>{P.on=on;let t=2e6;P.lastNow=-1;P.reset=true;const a=performance.now();for(let k=0;k<N;k++){t+=16.7;f(t);}return(performance.now()-a)/N;};
   const A=[],B=[];for(let rep=0;rep<5;rep++){B.push(run(false));A.push(run(true));}P.on=true;
   let a=performance.now();for(let k=0;k<200000;k++)performance.now();const pn=(performance.now()-a)/200000;
   const med=x=>x.slice().sort((p,q)=>p-q)[x.length>>1];D.manual=false;return{on:med(A)*1000,off:med(B)*1000,pnow:pn*1000};})()`);
  const per=(m.on-m.off)+4*m.pnow;   // 外層包裝的差＋runFrame／render 兩對 performance.now
  ok('cost per frame (micro)',per<50,{us_per_frame:+per.toFixed(2),wrapper_us:+(m.on-m.off).toFixed(2),perfnow_us:+m.pnow.toFixed(3)});
  // 真的遊戲幀：開／關交替；requestAnimationFrame 暫時換成空的（不要多排迴圈）
  await go('sapporo');await pg.waitForTimeout(3000);
  const g=await E(`(()=>{const D=window.__dojo,P=D.PLOG,F=window.__ev('frame'),raf=window.requestAnimationFrame;window.requestAnimationFrame=()=>0;
   const on=[],off=[];let t=performance.now();window.__ev('cd=0');
   try{for(let k=0;k<240;k++){const o=((k/20)|0)%2===0;P.on=o;t+=33.4;const a=performance.now();F(t);(o?on:off).push(performance.now()-a);}}finally{P.on=true;window.requestAnimationFrame=raf;}
   const med=x=>x.slice().sort((p,q)=>p-q)[x.length>>1];return{on:med(on),off:med(off),st:D.state(),n:on.length};})()`);
  ok('cost real frames',g.st==='run'&&g.on<=g.off*1.1+1,{ms_on:+g.on.toFixed(3),ms_off:+g.off.toFixed(3),diff_ms:+(g.on-g.off).toFixed(3),frames:g.n*2});
  await E(`window.__ev('openMenu')()`);}
 if(ONLY.includes('unlock')){
  await E(`localStorage.removeItem('jddPlog.unlock');window.__dojo.plogUnlock(false)`);
  const pre=await E(`(()=>{window.__ev('gameMenuTab')('settings');window.__ev('gameMenuTab')('home');window.__ev('gameSettingsOpen')('data');const a=!!document.getElementById('plogTabBtn'),b=!!document.getElementById('plogSetBtn');window.__ev('gameSettingsClose')();return{a,b};})()`);
  await E(`window.__ev('gameAboutOpen')()`);await pg.waitForTimeout(300);
  const tap=async n=>{const box=await E(`(()=>{const r=document.querySelector('#gmAbout .lede').getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2};})()`);for(let i=0;i<n;i++){await pg.mouse.click(box.x,box.y);await pg.waitForTimeout(90);}};
  await tap(6);const u6=await E(`window.__dojo.PLOG.unlock`);await pg.waitForTimeout(1700);
  await tap(4);await pg.waitForTimeout(1700);await tap(3);const u43=await E(`window.__dojo.PLOG.unlock`);   // 中間停太久：重算
  await pg.waitForTimeout(1700);await tap(7);
  const u7=await E(`({on:window.__dojo.PLOG.unlock,ls:localStorage.getItem('jddPlog.unlock'),toast:[...document.querySelectorAll('.u26-toast')].map(e=>e.textContent).join('|')})`);
  await E(`window.__ev('gameAboutClose')()`);
  const post=await E(`(()=>{window.__ev('gameMenuTab')('settings');const a=document.getElementById('plogTabBtn');const at=a&&a.textContent;const vis=a&&a.getBoundingClientRect().height>30;
   const nx=a&&a.nextElementSibling&&a.nextElementSibling.classList.contains('u26-reset');window.__ev('gameMenuTab')('home');window.__ev('gameSettingsOpen')('data');const b=document.getElementById('plogSetBtn');const bt=b&&b.textContent;window.__ev('gameSettingsClose')();return{at,vis,nx,bt};})()`);
  ok('unlock 7 taps',!pre.a&&!pre.b&&!u6&&!u43&&u7.on&&u7.ls==='1'&&/效能紀錄/.test(u7.toast),{pre,u6,u43,u7});
  ok('unlock entries',post.at==='效能紀錄（給開發者）'&&post.vis&&post.nx&&post.bt==='效能紀錄（給開發者）',post);
  await pg.reload({waitUntil:'domcontentloaded'});await pg.waitForFunction(()=>window.__dojo&&window.__ev,null,{timeout:300000});await pg.waitForTimeout(800);
  const rl=await E(`(()=>{window.__ev('gameMenuTab')('settings');const a=!!document.getElementById('plogTabBtn');window.__ev('gameMenuTab')('home');return{a,on:window.__dojo.PLOG.unlock};})()`);
  ok('unlock persists',rl.a&&rl.on,rl);}
 if(ONLY.includes('copy')){
  await E(`window.__ev('openMenu')()`);await pg.waitForTimeout(1500);   // 前面的測試留下的這趟先存完，再清掉
  await E(`localStorage.removeItem('jddPlog.v1');window.__dojo.plogUnlock(true)`);
  // 真的開一趟：rAF 迴圈、非 manual
  await go('free');await E(`window.__ev('cd=0')`);await pg.waitForTimeout(6000);
  await E(`window.__ev('finish')({grade:'B',title:'t',stats:[],lines:['a','b']})`);await pg.waitForTimeout(800);await E(`window.__ev('openMenu')()`);await pg.waitForTimeout(1200);
  const st=await E(`(()=>{const o=window.__dojo.plogLoad();return{runs:o.runs.length,r:o.runs[0]&&{lv:o.runs[0].lv,fr:o.runs[0].fr,fps:o.runs[0].fps,g:o.runs[0].g,end:o.runs[0].end,k:o.runs[0].k,ev:o.runs[0].ev.length,q:o.runs[0].q,first:o.runs[0].first}};})()`);
  ok('run stored',st.runs===1&&st.r.lv==='free'&&st.r.fr>30&&st.r.fps>0&&st.r.g==='B'&&st.r.end==='menu'&&st.r.k==='run'&&st.r.q&&st.r.q.px.length===2,st);
  // 面板＋navigator.clipboard
  const c1=await E(`(async()=>{window.__clip=null;Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async t=>{window.__clip=t;}}});
   window.__ev('gameMenuTab')('settings');document.getElementById('plogTabBtn').click();await new Promise(r=>setTimeout(r,300));const el=document.getElementById('gmPlog');
   const rows=el.querySelectorAll('.plog-tb tbody tr').length,first=el.querySelector('.plog-tb tbody td b').textContent,menuHidden=document.getElementById('menu').hidden;
   document.getElementById('plogCopy').click();await new Promise(r=>setTimeout(r,300));
   return{vis:!el.hidden&&el.getBoundingClientRect().height>200,rows,first,menuHidden,msg:document.getElementById('plogMsg').textContent,taHidden:document.getElementById('plogTxt').hidden,clip:window.__clip};})()`);
  let J=null;try{J=JSON.parse(c1.clip);}catch(e){}
  const evOk=J&&J.runs.every(r=>r.ev.every(e=>e.length===J.cols.length));
  ok('copy clipboard JSON',c1.vis&&c1.rows===1&&c1.menuHidden&&/已複製/.test(c1.msg)&&c1.taHidden&&J&&J.plog==='japan-drive-dojo'&&J.v===1&&J.cols.length===15&&J.tags.length>=12&&J.dev&&J.dev.ua&&J.dev.app&&J.dev.game&&J.runs[0].set&&J.runs[0].set.hq&&evOk&&J.runs[0].worst.length===5,
   {vis:c1.vis,rows:c1.rows,first:c1.first,msg:c1.msg,len:c1.clip&&c1.clip.length,dev:J&&{app:J.dev.app,game:J.dev.game,gpu:J.dev.gpu,dpr:J.dev.dpr},run:J&&{fps:J.runs[0].fps,low1:J.runs[0].low1,n34:J.runs[0].n34,cpu:J.runs[0].cpu,rnd:J.runs[0].rnd,run:J.runs[0].run}});
  // 個人資料：輸入的證書姓名不能出現在紀錄裡
  ok('copy no personal text',c1.clip&&!/certName|"name"/.test(c1.clip),{});
  // read.js
  const tmp=path.join(env.WORK,'plog_copy.json');fs.writeFileSync(tmp,'這是紀錄：\n'+(c1.clip||'')+'\n');let rd='',rc=0;try{rd=cp.execFileSync('node',[path.join(env.TOOLS,'plog','read.js'),tmp]).toString();}catch(e){rc=1;rd=String(e.stdout||'')+e.message;}
  ok('read.js parses',rc===0&&/每關最卡/.test(rd)&&/free/.test(rd)&&/hq=off/.test(rd),{lines:rd.split('\n').length,head:rd.split('\n').slice(0,3)});
  // Capacitor Clipboard
  const c2=await E(`(async()=>{window.__clip2=null;window.Capacitor={isPluginAvailable:n=>n==='Clipboard',Plugins:{Clipboard:{write:async o=>{window.__clip2=o.string;}}}};
   document.getElementById('plogCopy').click();await new Promise(r=>setTimeout(r,300));const m=document.getElementById('plogMsg').textContent;window.Capacitor=undefined;return{ok:!!window.__clip2&&window.__clip2.length>100,m};})()`);
  ok('copy capacitor',c2.ok&&/已複製/.test(c2.m),c2);
  // 都不行：顯示文字框
  const c3=await E(`(async()=>{Object.defineProperty(navigator,'clipboard',{configurable:true,value:undefined});const ex=document.execCommand;document.execCommand=()=>false;
   document.getElementById('plogCopy').click();await new Promise(r=>setTimeout(r,200));document.execCommand=ex;const ta=document.getElementById('plogTxt');
   let j=null;try{j=JSON.parse(ta.value);}catch(e){}return{vis:!ta.hidden&&ta.getBoundingClientRect().height>60,json:!!j&&j.runs.length>=1,m:document.getElementById('plogMsg').textContent};})()`);
  ok('copy fallback textarea',c3.vis&&c3.json&&/長按/.test(c3.m),c3);
  // 清除：按兩下
  const c4=await E(`(async()=>{const b=document.getElementById('plogClear');b.click();const one=!!localStorage.getItem('jddPlog.v1');b.click();await new Promise(r=>setTimeout(r,100));
   return{one,gone:!localStorage.getItem('jddPlog.v1'),empty:/還沒有紀錄/.test(document.getElementById('plogList').textContent)};})()`);
  ok('clear needs 2 taps',c4.one&&c4.gone&&c4.empty,c4);
  await E(`window.__ev('gameDocClose')()`);}
 ok('no page errors (zh)',!errs.length,errs.slice(0,5));await br.close();
 if(ONLY.includes('en')){const {br,pg,errs}=await open(390,844,1,{init:init('en')+`try{localStorage.setItem('jddPlog.unlock','1');}catch(e){}`});const E=s=>pg.evaluate(s);
  const lang=await E(`document.documentElement.lang`);
  await E(`(()=>{const D=window.__dojo;const i=D.LEVELS.findIndex(l=>l.key==='sapporo');D.openBrief(i);D.startLevel(i);})()`);await pg.waitForTimeout(4000);
  await E(`window.__ev('finish')({grade:'X',title:'t',stats:[],lines:['a','b']})`);await pg.waitForTimeout(600);await E(`window.__ev('openMenu')()`);await pg.waitForTimeout(1000);
  const r=await E(`(async()=>{Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async t=>{window.__clip=t;}}});const w=ms=>new Promise(r=>setTimeout(r,ms));
   window.__ev('gameMenuTab')('settings');await w(200);const a=document.getElementById('plogTabBtn');const at=a&&a.textContent;a.click();await w(400);const el=document.getElementById('gmPlog');
   const txt=[...el.querySelectorAll('h2,p,th,td,button')].filter(x=>x.offsetParent).map(x=>x.textContent).join(' | ');document.getElementById('plogCopy').click();await w(300);const msg=document.getElementById('plogMsg').textContent;
   const b=document.getElementById('plogClear');b.click();await w(100);const arm=b.textContent;window.__ev('gameDocClose')();
   window.__ev('gameMenuTab')('home');window.__ev('gameSettingsOpen')('data');await w(200);const s=document.getElementById('plogSetBtn');const st=s&&s.textContent;window.__ev('gameSettingsClose')();
   await w(500);window.__dojo.plogUnlock(false);window.__ev('gameAboutOpen')();await w(300);return{at,txt,msg,arm,st,clip:!!window.__clip};})()`);
  const box=await E(`(()=>{const r=document.querySelector('#gmAbout .lede').getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2};})()`);
  for(let i=0;i<7;i++){await pg.mouse.click(box.x,box.y);await pg.waitForTimeout(90);}await pg.waitForTimeout(150);
  const toast=await E(`[...document.querySelectorAll('.u26-toast')].map(e=>e.textContent).join('|')+(window.__dojo.PLOG.unlock?'':' (not unlocked)')`);
  const all=[r.at,r.txt,r.msg,r.arm,r.st,toast].join(' ');
  ok('en no Chinese',lang==='en'&&!HAN.test(all)&&/Performance log/.test(r.at||'')&&/Copied/.test(r.msg)&&r.clip&&/Performance log/.test(toast),{lang,at:r.at,st:r.st,msg:r.msg,arm:r.arm,toast,txt:r.txt.slice(0,400),han:(all.match(new RegExp(HAN.source,'g'))||[]).slice(0,10)});
  ok('no page errors (en)',!errs.length,errs.slice(0,5));await br.close();}
 const nf=res.filter(r=>!r[1]).length;console.log(`SUMMARY tplog141: ${res.length-nf}/${res.length} PASS`);process.exit(nf?1:0);})();
