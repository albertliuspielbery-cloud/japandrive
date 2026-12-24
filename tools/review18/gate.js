// 免費／完整版的門：沒買的人從每一個入口點進去（關卡列表、首頁卡、地圖圖釘、路線頁、題庫、結果頁下一關、直接 startLevel／示範／重練），鎖住的一律只出現購買頁；右轉考題做到一半離開後，別的題庫不會變成右轉題
const L=require('./lib');(async()=>{await L.boot();const P=await L.open({lock:1,ls:L.LS()}),pg=P.pg;
const r=await pg.evaluate(async()=>{const D=window.__dojo,E=window.__ev,w=window.__w,o={};D.manual=true;const all=D.LEVELS.map(l=>l.key),paid=all.filter(k=>E('iapPaid')(k));o.free=all.filter(k=>!paid.includes(k));o.paid=paid;
 const st=()=>D.state()+':'+window.__dlg().join('+');const back=async()=>{E('iapClose()');D.openMenu();await w(30);};
 // 1 函式入口
 o.fn=[];for(const k of all){const i=window.__li(k);E('openBrief')(i);await w(20);const a=st();await back();let b='-';if(paid.includes(k)){D.startLevel(i);await w(20);b=st();await back();}const lockOK=/iapSheet/.test(a)&&/iapSheet/.test(b)&&!/run|brief:/.test(b.split(':')[0]);const freeOK=/^brief/.test(a)&&!/iap/.test(a);if(paid.includes(k)?!lockOK:!freeOK)o.fn.push([k,a,b]);}
 return o;});
L.ok('入口 openBrief／startLevel：鎖的只有購買頁、免費的進說明頁',!r.fn.length,r.fn);console.log('免費',r.free.join(' '));console.log('完整版',r.paid.join(' '));
// 2 DOM 入口：各分頁上每一個會進關卡的東西都點一次
const dom=await pg.evaluate(async()=>{const D=window.__dojo,E=window.__ev,w=window.__w,o={n:{},bad:[]};const name=t=>{const l=D.LEVELS.find(l=>t.includes(l.name));return l&&l.key;};
 for(const[tab,sel]of[['levels','#levels .lv'],['levels','.u13-pin,[data-u13],.u13-map button,.u13-map [role="button"]'],['home','#gmHome button,#gmHomeX button'],['guide','#gmQuizHost button']]){E('gameMenuTab')(tab);await w(200);const n=document.querySelectorAll(sel).length;o.n[tab+' '+sel.slice(0,20)]=n;
  for(let i=0;i<n&&i<90;i++){E('gameMenuTab')(tab);await w(15);const b=document.querySelectorAll(sel)[i];if(!b||!b.getClientRects().length)continue;const t=(b.innerText||b.getAttribute('aria-label')||'').replace(/\s+/g,' ').slice(0,60);b.click();await w(40);const s=D.state(),dl=window.__dlg(),li=D.levelIdx(),k=D.LEVELS[li]&&D.LEVELS[li].key;if((s==='brief'||s==='run'||s==='quiz')&&E('iapLocked')(k)&&!dl.includes('iapSheet'))o.bad.push([tab,t,s,k,dl]);E('iapClose()');if(s==='run')D.pause();for(const id of['gmCert','gmBook','gmSigns','v24Routes','v24Story','v24Badges','gmSettings','gmAbout']){const e=document.getElementById(id);if(e)e.hidden=true;}D.openMenu();await w(15);}}
 return o;});L.ok('畫面上每一顆按鈕點過，沒有一顆能進鎖住的關',!dom.bad.length,dom);console.log(JSON.stringify(dom.n));
// 3 地圖：區域 → 路線
const map=await pg.evaluate(async()=>{const E=window.__ev,D=window.__dojo,w=window.__w;E('gameMenuTab')('levels');await w(200);const R=E('U13_REG').map(r=>[r.k,r.keys]);const miss=D.LEVELS.map(l=>l.key).filter(k=>!R.some(r=>r[1].includes(k)));return{R,miss,dup:D.LEVELS.map(l=>l.key).filter(k=>R.filter(r=>r[1].includes(k)).length>1)};});L.ok('地圖：每一關都有歸到一個圖釘、不重複',!map.miss.length&&!map.dup.length,map);
// 4 右轉關結果頁、暫停、說明頁、考題之後的下一步
const q=await pg.evaluate(async()=>{const D=window.__dojo,E=window.__ev,w=window.__w,o={};const $=id=>document.getElementById(id);const open=()=>{E('openBrief')(window.__li('right18'));};const Q=()=>({tag:$('gqTag').textContent,st:D.state(),dl:window.__dlg()});
 const pick=async good=>{const q=E('gameQB()')[E('GQ.i')],ord=E('GQ.ord');const b=[...$('gqOpts').children][good?ord.indexOf(q.a):ord.findIndex(x=>x!==q.a)];b.click();await w(10);};
 open();await w(100);$('rtQuizBtn').click();await w(60);o.a=Q();await pick(true);$('gqNext').click();await w(20);await pick(false);
 // 中途按 Esc
 dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));await w(80);o.esc=Q();o.qz=!!E('RT.qz');
 D.openMenu();await w(30);E('openBrief')(window.__li('judge3'));await w(50);$('brGo').click();await w(120);o.j3={...Q(),n:E('gameQB().length')};$('u26QuizX').click();await w(50);o.j3x=Q();
 // 考題做完 → 看成績 → 回開始頁 → 開車
 open();await w(50);$('rtQuizBtn').click();await w(40);for(let i=0;i<6;i++){await pick(true);$('gqNext').click();await w(15);}o.end={...Q(),q:$('gqQ').textContent,nx:$('gqNext').textContent,rec:localStorage.getItem('snowdojo.rt18quiz'),best:D.best().right18||null,done:E('gameIsDone')('right18')};$('gqNext').click();await w(60);o.back={...Q(),small:$('rtQuizBtn').querySelector('small').textContent};$('brGo').click();await w(120);o.run=Q();D.pause();D.openMenu();
 // 連點兩下「考考看」
 open();await w(40);$('rtQuizBtn').click();$('rtQuizBtn').click();await w(40);o.dbl=Q();$('u26QuizX').click();await w(40);o.dblb=Q();D.openMenu();
 // 免費題庫、考題中間收到購買頁：不會蓋掉
 open();await w(40);$('rtQuizBtn').click();await w(40);E('iapOpen()');await w(40);o.iap=Q();E('iapClose()');await w(40);o.iap2=Q();return o;});
L.ok('右轉考題：Esc 離開回開始頁、之後的「事故」題庫是自己的題目',/右轉/.test(q.a.tag)&&q.esc.st==='brief'&&!q.qz&&q.j3.n!==6&&!/右轉/.test(q.j3.tag)&&q.j3x.st==='menu',q);
L.ok('右轉考題：做完看成績、回開始頁、能開車；不算進關卡成績',/6／6|6\/6/.test(q.end.q)&&!q.end.best&&!q.end.done&&q.back.st==='brief'&&q.run.st==='run'&&q.dblb.st==='brief',q);console.log(JSON.stringify({iap:q.iap,iap2:q.iap2,dbl:q.dbl}));
// 5 每個免費關開完（A／C／X）的按鈕都不會把人帶進鎖住的東西
const nx=await pg.evaluate(async()=>{const D=window.__dojo,E=window.__ev,w=window.__w,o=[];const B=D.best();for(const g of['A','C','X'])for(const l of D.LEVELS){if(E('iapPaid')(l.key))continue;for(const k in B)if(k!=='__rec')delete B[k];D.GDONE.clear();E("levelIdx="+window.__li(l.key)+";state='run';L=LEVELS[levelIdx]");E('finish')({grade:g,title:'t',stats:[],lines:['a','b']});await w(25);const b=document.getElementById('rsNext');const nk=b.hidden?null:b.dataset.next;if(nk){b.click();await w(30);const s=D.state(),dl=window.__dlg();if(dl.includes('iapSheet')||E('iapLocked')(nk)||!['brief','quiz','run','menu'].includes(s))o.push([l.key,g,nk,s,dl]);E('iapClose()');}D.openMenu();}return o;});L.ok('免費關的「下一關」都不會撞到購買頁',!nx.length,nx);
console.log('errs',P.errs.slice(0,8));await P.close();await L.end();})().catch(e=>{console.error(e);process.exit(1);});
