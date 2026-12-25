// v8b: 判斷力兩部分 / 大補帖 / 號誌圖鑑 / 手機版面
const {chromium}=require('playwright-core');const fs=require('fs');
const exe=require('../lib/env').exe;
const route=async pg=>{await pg.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(require('../lib/env').three,'utf8'),contentType:'application/javascript'}));await pg.route('https://fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));};
(async()=>{const br=await chromium.launch({executablePath:exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});const errs=[];const R={};
const pg=await br.newPage({viewport:{width:1280,height:760}});pg.on('pageerror',e=>errs.push(e.stack.split('\n').slice(0,3).join(' | ')));await route(pg);
await pg.goto(require('../lib/env').http+process.cwd()+'/'+(process.env.TF||'test.html'),{timeout:120000});await pg.waitForTimeout(2500);
R.quiz=await pg.evaluate(()=>{const D=window.__dojo;D.manual=true;const idx=k=>D.LEVELS.findIndex(l=>l.key===k);const out={};
 for(const key of['judge','judge2']){const run=right=>{D.startLevel(idx(key));const bank=D.gameQB(),info={imgs:0,shuffled:0};
   for(let i=0;i<bank.length;i++){const Q=bank[i],ord=D.GQ.ord;if(ord.some((v,k)=>v!==k))info.shuffled++;const f=document.getElementById('gqImg');if(Q.img&&f&&!f.hidden&&f.querySelector('img').src.startsWith('data:image/png'))info.imgs++;
    const k=ord.findIndex(v=>right?v===Q.a:v!==Q.a);D.gameQuizPick(k);D.gameQuizNext();}
   const r=D.lastResult();return{grade:r.grade,title:r.title,questions:bank.length,signQuestions:bank.filter(q=>q.img).length,imgsShown:info.imgs,shuffledQs:info.shuffled};};
  out[key]={allRight:run(true),allWrong:run(false),doneLabel:document.getElementById('rsTag').textContent};}
 return out;});
// 建議下一關 / 已完成 n/8: preset the 8 courses as done, reload
await pg.evaluate(()=>{localStorage.setItem('snowdojo.best',JSON.stringify({start:'A',abs:'A',down:'A',cross:'A',under:'A',over:'A',bridge:'A',white:'A'}));});
await pg.reload();await pg.waitForTimeout(2500);
R.suggest=await pg.evaluate(()=>{const D=window.__dojo;D.manual=true;const nextName=()=>{const b=document.querySelector('#levels .lv.next,#gmQuizHost .lv.next');return b?b.querySelector('.t').textContent:null;};
 const o={after8:nextName()};const idx=k=>D.LEVELS.findIndex(l=>l.key===k);
 D.startLevel(idx('judge'));for(const Q of D.gameQB()){D.gameQuizPick(D.GQ.ord.findIndex(v=>v===Q.a));D.gameQuizNext();}o.doneLabelAfterQ1=document.getElementById('rsTag').textContent;D.openMenu();o.afterQ1=nextName();
 D.startLevel(idx('judge2'));for(const Q of D.gameQB()){D.gameQuizPick(D.GQ.ord.findIndex(v=>v===Q.a));D.gameQuizNext();}o.doneLabelAfterQ2=document.getElementById('rsTag').textContent;D.openMenu();o.afterQ2=nextName();
 o.cards=[...document.querySelectorAll('#levels .lv,#gmQuizHost .lv')].slice(13).map(b=>b.querySelector('.n').textContent+' '+b.querySelector('.t').textContent);localStorage.removeItem('snowdojo.best');return o;});
// handbook + sign gallery open/close (desktop)
R.bookDesktop=await pg.evaluate(async()=>{const D=window.__dojo;D.openMenu();const o={};document.getElementById('gmBookBtn').click();await new Promise(r=>setTimeout(r,200));const b=document.getElementById('gmBook');
 o.bookOpen=!b.hidden;o.menuHidden=document.getElementById('menu').hidden;o.chapters=b.querySelectorAll('section.panel').length;o.twMarks=b.querySelectorAll('.gm-tw').length-1;o.chapterTitles=[...b.querySelectorAll('section.panel h2')].map(h=>h.textContent).join('｜');
 document.getElementById('gmBookX').click();await new Promise(r=>setTimeout(r,100));o.closed=b.hidden&&!document.getElementById('menu').hidden;
 document.getElementById('gmSignsBtn').click();await new Promise(r=>setTimeout(r,300));const s=document.getElementById('gmSigns');o.signsOpen=!s.hidden;o.signs=s.querySelectorAll('.gm-sign').length;
 o.imgsOk=[...s.querySelectorAll('.gm-sign img')].every(i=>i.complete&&i.naturalWidth===192);o.signNames=[...s.querySelectorAll('.gm-sign h3')].map(h=>h.firstChild.textContent).join('、');
 document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}));window.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}));await new Promise(r=>setTimeout(r,100));o.escClosed=s.hidden&&!document.getElementById('menu').hidden;return o;});
await pg.close();
// phone portrait + landscape: no horizontal overflow in the handbook, the gallery, the quiz and the replay overlay
const overflow=`(()=>{const W=innerWidth,bad=[];const els=[...document.querySelectorAll('#gmBook:not([hidden]) *, #gmSigns:not([hidden]) *, #gmQuiz:not([hidden]) *, #gmRep:not([hidden]) *')];
 for(const e of els){const r=e.getBoundingClientRect();if(!r.width||!r.height)continue;let p=e.parentElement,inScroller=false;while(p){const cs=getComputedStyle(p);if((cs.overflowX==='auto'||cs.overflowX==='scroll')&&p.scrollWidth>p.clientWidth+1&&p.id!=='gmBook'&&p.id!=='gmSigns'){inScroller=true;break;}p=p.parentElement;}
  if(!inScroller&&(r.right>W+1||r.left<-1))bad.push((e.id||e.className||e.tagName)+':'+Math.round(r.left)+'..'+Math.round(r.right));}
 const ov=[...document.querySelectorAll('#gmBook,#gmSigns,#gmQuiz,#gmRep')].filter(e=>!e.hidden).map(e=>e.id+' '+e.scrollWidth+'/'+e.clientWidth);return{W,bad:bad.slice(0,8),badCount:bad.length,scroll:ov,docScroll:document.documentElement.scrollWidth};})()`;
for(const[vw,vh,tag]of[[390,844,'phonePortrait'],[844,390,'phoneLandscape']]){const ctx=await br.newContext({viewport:{width:vw,height:vh},deviceScaleFactor:2,isMobile:true,hasTouch:true});const pm=await ctx.newPage();pm.on('pageerror',e=>errs.push(tag+':'+e.message));await route(pm);
 await pm.goto(require('../lib/env').http+process.cwd()+'/'+(process.env.TF||'test.html'),{timeout:120000});await pm.waitForTimeout(2500);const o={};
 await pm.evaluate(()=>window.__dojo.gameBookOpen());await pm.waitForTimeout(300);o.book=await pm.evaluate(overflow);await pm.evaluate(()=>document.getElementById('gmBookX').click());
 await pm.evaluate(()=>window.__dojo.gameSignsOpen());await pm.waitForTimeout(400);o.signs=await pm.evaluate(overflow);await pm.evaluate(()=>document.getElementById('gmSignsX').click());
 await pm.evaluate(()=>{const D=window.__dojo;D.manual=true;D.startLevel(D.LEVELS.findIndex(l=>l.key==='judge2'));});await pm.waitForTimeout(300);o.quiz=await pm.evaluate(overflow);
 await pm.evaluate(()=>{const D=window.__dojo;D.manual=true;D.startLevel(1);const s=D.sim;let t=0;while(D.state()==='run'&&t<60){const st=D.LEVELS[1]._st;const a=D.posAt(s.s+10,1.5);let g=Math.atan2(a.x-s.x,a.z-s.z)-s.psi;while(g>Math.PI)g-=2*Math.PI;while(g<-Math.PI)g+=2*Math.PI;
   D.runFrame(1/60,(st.trig&&D.stats().t-st.trigT>1.6)?{thr:0,brk:1,steer:0,analog:false}:{thr:s.speed*3.6<50?0.4:0,brk:0,steer:Math.max(-1,Math.min(1,g*2.2)),analog:true,steerAnalog:true});t+=1/60;}D.gameRepOpen('result');});
 await pm.waitForTimeout(800);o.replay=await pm.evaluate(overflow);
 o.replayButtons=await pm.evaluate(()=>[...document.querySelectorAll('#gmRep button')].filter(b=>b.offsetParent).map(b=>Math.round(b.getBoundingClientRect().height)).reduce((m,h)=>Math.min(m,h),99));
 o.timelineH=await pm.evaluate(()=>Math.round(document.getElementById('grTl').getBoundingClientRect().height));
 // touch drag on the timeline
 const bb=await pm.locator('#grTl').boundingBox();await pm.evaluate(([x0,x1,y])=>{const tl=document.getElementById('grTl');const ev=(type,x)=>tl.dispatchEvent(new PointerEvent(type,{pointerId:7,pointerType:'touch',clientX:x,clientY:y,bubbles:true,isPrimary:true}));ev('pointerdown',x0);ev('pointermove',(x0+x1)/2);ev('pointermove',x1);ev('pointerup',x1);},[bb.x+bb.width*0.1,bb.x+bb.width*0.9,bb.y+bb.height/2]);
 o.touchDrag=await pm.evaluate(()=>{const G=window.__dojo.GR;return +((G.t-G.buf[0].t)/(G.buf[G.buf.length-1].t-G.buf[0].t)).toFixed(3);});
 R[tag]=o;await ctx.close();}
for(const k in R)console.log(k.padEnd(15),JSON.stringify(R[k]));console.log('errs',errs);await br.close();})();
