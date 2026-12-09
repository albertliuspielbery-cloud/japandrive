// 1.0.1 整合版（L 介面 v26 × G 碰撞／卡住 × H 重播構圖 × J 效能）互相影響的檢查
// 用法：node tmerge.js（中文 test.html）；TF=en_test.html node tmerge.js；VW=874 VH=402 換橫拿（預設 430x932 直拿）
const {chromium}=require('playwright-core');const fs=require('fs');const env=require('../lib/env');
const res=[];const ok=(id,cond,info)=>{res.push([id,!!cond,info]);console.log((cond?'PASS':'FAIL').padEnd(5),id.padEnd(24),info==null?'':JSON.stringify(info).slice(0,700));};
(async()=>{const br=await chromium.launch({executablePath:env.exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});const errs=[];
const TF=process.env.TF||'test.html',EN=/^en/.test(TF);const VW=+(process.env.VW||430),VH=+(process.env.VH||932);
const ctx=await br.newContext({viewport:{width:VW,height:VH},isMobile:true,hasTouch:true});const pg=await ctx.newPage();pg.on('pageerror',e=>errs.push(e.message));
await pg.addInitScript(()=>{try{for(const k of['lpTip','lpHint','tabhint','rotHint'])localStorage.setItem('snowdojo.'+k,'1');}catch(e){}});
await pg.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(env.three,'utf8'),contentType:'application/javascript'}));await pg.route('https://fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));
await pg.goto('file://'+process.cwd()+'/'+TF,{timeout:900000,waitUntil:'domcontentloaded'});await pg.waitForFunction(()=>window.__bootOK&&window.__dojo&&window.__dojo.CRX&&window.__dojo.U26,null,{timeout:900000});await pg.waitForTimeout(1500);
const ev=(f,a)=>pg.evaluate(f,a);
const swipe=(sel,dy)=>ev(([sel,dy])=>{const el=document.querySelector(sel);if(!el)return 'no-el';const r=el.getBoundingClientRect();const x=r.left+r.width/2,y=r.top+Math.min(40,r.height/3);
 const mk=(yy)=>new Touch({identifier:7,target:el,clientX:x,clientY:yy});
 el.dispatchEvent(new TouchEvent('touchstart',{bubbles:true,cancelable:true,touches:[mk(y)],targetTouches:[mk(y)],changedTouches:[mk(y)]}));
 for(let k=1;k<=5;k++)el.dispatchEvent(new TouchEvent('touchmove',{bubbles:true,cancelable:true,touches:[mk(y+dy*k/5)],changedTouches:[mk(y+dy*k/5)]}));
 el.dispatchEvent(new TouchEvent('touchend',{bubbles:true,cancelable:true,touches:[],changedTouches:[mk(y+dy)]}));return window.__u26sw;},[sel,dy]);

// ---- J × L：選單 20 fps 下分頁照常切換；從關卡列表（v26）開說明頁仍會預建路人模型 ----
{await ev(()=>window.__dojo.openMenu());await pg.waitForTimeout(400);
 const before=await ev(()=>({n:window.__perf.p2V23.filter(k=>window.__dojo.V23C.types[k]).length,skip:window.__perf.p2.skip}));
 const tabs={};for(const k of['levels','guide','settings','home']){tabs[k]=await ev(k=>{const t0=performance.now();document.querySelector('#gmTabs .gm-tab[data-tab="'+k+'"]').click();const p=document.getElementById('gmPane_'+k);
  return !!(p&&!p.hidden&&p.getBoundingClientRect().height>0)&&document.querySelector('#gmTabs .gm-tab[data-tab="'+k+'"]').getAttribute('aria-selected')==='true'?Math.round(performance.now()-t0):-1;},k);await pg.waitForTimeout(400);}
 await pg.waitForTimeout(1000);const fps=await ev(async()=>{const P=window.__perf.p2,d0=P.draw;await new Promise(r=>setTimeout(r,2000));return +((P.draw-d0)/2).toFixed(1);});
 ok('menu20-tabs',Object.values(tabs).every(v=>v>=0&&v<300)&&fps<=24,{tabs,fps,before});
 // 關卡分頁 → 點第一個非暖身的關卡列（v26 一行）
 await pg.click('#gmTabs .gm-tab[data-tab="levels"]');await pg.waitForTimeout(300);
 // 1.3 起關卡分頁預設是地圖：切到「列表」才有關卡列（結果頁的重播改成縮圖 #u13Thumb，上面也一起認）
 await ev(()=>{const b=document.querySelector('.u13-vt button[data-v="list"]');if(b&&b.offsetParent)b.click();});await pg.waitForTimeout(300);
 const clicked=await ev(()=>{const b=[...document.querySelectorAll('#levels .lv')].find(b=>b.offsetParent&&!b.classList.contains('gm-warm')&&!b.classList.contains('iap-locked'));if(!b)return null;b.click();return b.querySelector('.t')&&b.querySelector('.t').textContent;});
 let V=null;for(let k=0;k<40;k++){await pg.waitForTimeout(400);V=await ev(()=>({have:window.__perf.p2V23.filter(k=>window.__dojo.V23C.types[k]).length,n:window.__perf.p2V23.length,st:window.__dojo.state(),u26:!!document.querySelector('#brief .u26-scene')}));if(V.have===V.n)break;}
 ok('v23pre-from-u26brief',V&&V.st==='brief'&&V.u26&&V.have===V.n,{clicked,V,before:before.n});}

// ---- G × L：卡住提示卡 ----
const stuck=()=>ev(()=>{const D=window.__dojo,X=D.g22,c=()=>D.sim,idx=k=>D.LEVELS.findIndex(l=>l.key===k);
 D.manual=true;D.openBrief(idx('free'));D.startLevel(idx('free'));D.runFrame(1/60,{thr:0,brk:1,steer:0});for(const t of D.TR.cars){t.active=false;t.obj.visible=false;t.wait=1e9;}
 X.placeSim(300,2.0,3,0.3);D.runFrame(1/60,{thr:0,brk:0,steer:0});const d0=c().d;D.runFrame(1/60,{thr:0,brk:0,steer:0});D.runFrame(1/60,{thr:0,brk:0,steer:0});const g=c().d>d0?1:-1;
 X.placeSim(300,3.3,14/3.6,g*0.9);let t=0;while(t<8&&D.state()==='run'){D.runFrame(1/60,{thr:t>0.6?0.6:0,brk:0,steer:0});t+=1/60;}D.manual=false;
 const el=document.getElementById('crStuck');return{state:D.state(),card:!!(el&&!el.hidden),t:+t.toFixed(2)};});
const cardInfo=()=>ev(()=>{const el=document.getElementById('crStuck'),D=window.__dojo;const vis=e=>!!e&&e.getClientRects().length>0&&getComputedStyle(e).visibility!=='hidden';
 const top=(()=>{const c=[...document.querySelectorAll('#app>.overlay,body>.overlay')].filter(e=>!e.hidden&&getComputedStyle(e).display!=='none');c.sort((a,b)=>(+getComputedStyle(a).zIndex||0)-(+getComputedStyle(b).zIndex||0));return c.length?c[c.length-1].id:null;})();
 const caps=[...el.querySelectorAll('.u26-cap,.u22-top,.u22-back,.u22-x')].filter(vis).length;
 const btns=[...el.querySelectorAll('button')].filter(vis).map(b=>{const r=b.getBoundingClientRect();const cx=r.left+r.width/2,cy=r.top+r.height/2;const hit=document.elementFromPoint(cx,cy);return{id:b.id,h:Math.round(r.height),in:r.left>=0&&r.right<=innerWidth+0.5&&r.top>=0&&r.bottom<=innerHeight+0.5,hit:!!hit&&(hit===b||b.contains(hit))};});
 const s=e=>getComputedStyle(e);const pr=document.getElementById('crRoad');
 return{vis:!el.hidden,state:D.state(),top,caps,btns,title:+parseFloat(s(document.getElementById('crTitle')).fontSize),why:+parseFloat(s(document.getElementById('crWhy')).fontSize),btnFs:+parseFloat(s(pr).fontSize),
  bg:s(pr).backgroundColor+'|'+s(pr).backgroundImage.slice(0,60),fg:s(pr).color,hscroll:document.documentElement.scrollWidth>innerWidth||el.scrollWidth>el.clientWidth+1};});
{const st=await stuck();const ci=await cardInfo();ok('stuck-card-shown',st.card&&st.state==='pause'&&ci.top==='crStuck',{st,top:ci.top});
 ok('stuck-no-close-cap',ci.caps===0,{caps:ci.caps});
 ok('stuck-btns-visible',ci.btns.length>=3&&ci.btns.every(b=>b.in&&b.hit&&b.h>=44),ci.btns);
 ok('stuck-no-hscroll',!ci.hscroll,ci);
 // 主按鈕：要和 v26 其他頁的主按鈕（黃色）一樣
 const pri=await ev(()=>{const b=document.createElement('button');b.className='btn primary';document.getElementById('crStuck').querySelector('.sheet').appendChild(b);const p=document.getElementById('brGo')||b;const r=getComputedStyle(b).backgroundColor;b.remove();return{ref:getComputedStyle(document.querySelector('#gmTabs .gm-tab.on')||document.body).backgroundColor,inCard:r};});
 const yellow=c=>{const m=/rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(c)||[];return +m[1]>200&&+m[2]>170&&+m[3]<90;};
 ok('stuck-style-v26',yellow(ci.bg)&&ci.title>=22&&ci.btnFs>=16&&ci.btns.every(b=>b.h>=50),{bg:ci.bg,fg:ci.fg,title:ci.title,why:ci.why,btnFs:ci.btnFs,pri});
 // 往下滑：不能只把卡片滑掉（要嘛不動，要嘛等同「自己倒車試試」）
 const sw=await swipe('#crStuck>.sheet',260);await pg.waitForTimeout(300);
 const a1=await ev(()=>{const D=window.__dojo,el=document.getElementById('crStuck');return{card:!el.hidden,state:D.state(),hud:!document.getElementById('hud').hidden,mute:+(D.CRX.mute-D.stats().t).toFixed(1)};});
 ok('stuck-swipe',(a1.card&&a1.state==='pause')||(!a1.card&&a1.state==='run'&&a1.hud&&a1.mute>2),{sw,a1});
 // 鍵盤：P／Enter 不會繞過卡片；Esc＝自己倒車試試（或不動）
 if(!a1.card){await stuck();}
 await pg.keyboard.press('p');await pg.waitForTimeout(150);
 const a2=await ev(()=>({card:!document.getElementById('crStuck').hidden,state:window.__dojo.state(),pause:!document.getElementById('pause').hidden,focus:document.activeElement&&document.activeElement.id}));
 ok('stuck-keys-no-bypass',a2.card&&a2.state==='pause'&&!a2.pause&&a2.focus==='crRoad',a2);
 await pg.keyboard.press('Escape');await pg.waitForTimeout(200);
 const a3=await ev(()=>{const D=window.__dojo,el=document.getElementById('crStuck');return{card:!el.hidden,state:D.state(),hud:!document.getElementById('hud').hidden,mute:+(D.CRX.mute-D.stats().t).toFixed(1)};});
 ok('stuck-esc',(a3.card&&a3.state==='pause')||(!a3.card&&a3.state==='run'&&a3.hud&&a3.mute>2),a3);
 // 點卡片外面（遮罩）：不能讓卡片消失而沒處理
 if(!a3.card)await stuck();
 await ev(()=>{const el=document.getElementById('crStuck');el.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}));});await pg.waitForTimeout(150);
 const a4=await ev(()=>({card:!document.getElementById('crStuck').hidden,state:window.__dojo.state()}));
 ok('stuck-backdrop',(a4.card&&a4.state==='pause')||(!a4.card&&a4.state==='run'),a4);
 if(!a4.card)await stuck();
 // 自己倒車試試 → 回到開車；之後暫停（v26 底部面板）與繼續都正常
 await pg.click('#crSelf');await pg.waitForTimeout(200);
 const p1=await ev(()=>{const D=window.__dojo;const s0=D.state();D.pause();const P=document.getElementById('pause');const vis=e=>!!e&&e.getClientRects().length>0&&getComputedStyle(e).visibility!=='hidden';
  return{s0,state:D.state(),vis:!P.hidden,u26:P.classList.contains('u26-pause'),go:document.getElementById('psGo').textContent.trim(),caps:[...P.querySelectorAll('.u26-cap,.u22-back')].filter(vis).length,card:!document.getElementById('crStuck').hidden};});
 const goBox=await pg.$eval('#psGo',b=>{const r=b.getBoundingClientRect();const h=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return{in:r.bottom<=innerHeight&&r.top>=0,hit:h===b||b.contains(h)};});
 await pg.click('#psGo');await pg.waitForTimeout(200);const p2=await ev(()=>({state:window.__dojo.state(),pause:!document.getElementById('pause').hidden,hud:!document.getElementById('hud').hidden}));
 ok('pause-resume-after-card',p1.s0==='run'&&p1.state==='pause'&&p1.vis&&p1.u26&&/繼續開|Keep driving|Continue|Resume/i.test(p1.go)&&p1.caps===0&&!p1.card&&goBox.in&&goBox.hit&&p2.state==='run'&&!p2.pause&&p2.hud,{p1,goBox,p2});
 // 回到路上
 await stuck();await pg.click('#crRoad');await pg.waitForTimeout(200);
 const r1=await ev(()=>({state:window.__dojo.state(),card:!document.getElementById('crStuck').hidden,rescue:window.__dojo.CRX.rescueN}));ok('to-road',r1.state==='run'&&!r1.card&&r1.rescue===1,r1);
 await ev(()=>{const D=window.__dojo;D.manual=false;D.openMenu();});}

// ---- G × L：結果頁（輕微擦撞列、A→B 講評、底部三顆、✕ 晚 1 秒） ----
{await ev(()=>{const R=document.getElementById('result');window.__xT={};new MutationObserver(()=>{const n=performance.now();if(!R.hidden&&window.__xT.show==null)window.__xT.show=n;if(R.classList.contains('u26-xok')&&window.__xT.ok==null)window.__xT.ok=n;}).observe(R,{attributes:true});});
 const r=await ev(()=>{const D=window.__dojo;D.manual=true;const i=D.LEVELS.findIndex(l=>l.key==='under');D.openBrief(i);D.startLevel(i);let t=0;
  const lane=(s,kmh)=>{const a=D.posAt(Math.min(s.s+7+Math.max(s.u,0)*0.7,D.totalLen()-1),1.5);const w=x=>{while(x>Math.PI)x-=2*Math.PI;while(x<-Math.PI)x+=2*Math.PI;return x;};return{thr:s.speed*3.6<kmh?0.5:0,brk:0,steer:Math.max(-1,Math.min(1,w(Math.atan2(a.x-s.x,a.z-s.z)-s.psi)*2.2)),analog:true,steerAnalog:true};};
  let set=false;while(D.state()==='run'&&t<150){if(!set&&t>3){D.CRX.bumpN=1;set=true;}D.runFrame(1/60,D.coachPolicy?D.coachPolicy():lane(D.sim,40));t+=1/60;}
  let n=0;while(D.state()==='run'&&n<900){D.runFrame(1/60,{thr:0,brk:0.3,steer:0});n++;}D.manual=false;const lr=D.lastResult();return{state:D.state(),grade:lr&&lr.grade,t:+t.toFixed(1)};});
 await pg.waitForFunction(()=>!document.getElementById('result').hidden,null,{timeout:5000});await pg.waitForTimeout(300);
 const x0=await ev(()=>{const b=document.querySelector('#result>.u22-top .u26-cap');return b?getComputedStyle(b).visibility:'none';});
 await pg.waitForTimeout(1300);
 const R=await ev(()=>{const vis=e=>!!e&&e.getClientRects().length>0&&getComputedStyle(e).visibility!=='hidden'&&getComputedStyle(e).display!=='none';
  const st=document.getElementById('rsStats').innerText,ln=document.getElementById('rsLines').innerText;const bar=document.getElementById('rsNext').parentNode;
  const order=[...bar.children].filter(vis).map(b=>b.id);const bt=['rsRetry','rsNext','rsMenu'].map(id=>{const b=document.getElementById(id);const r=b.getBoundingClientRect();return{id,vis:vis(b),txt:b.innerText.replace(/\s+/g,' ').trim(),pri:b.classList.contains('primary'),r:[Math.round(r.left),Math.round(r.top),Math.round(r.right),Math.round(r.bottom)]};});
  const cap=document.querySelector('#result>.u22-top .u26-cap');return{grade:document.getElementById('rsGrade').innerText.trim(),bumpRow:/輕微擦撞|minor|bump|scrape/i.test(st),bumpN:/1 次|1 time/i.test(st),lineBump:/擦撞|bump|scrape/i.test(ln),lineCap:/最高 B|best grade this time is B|B at best|max(imum)? B|capped/i.test(ln),order,bt,cap:cap?getComputedStyle(cap).visibility:'none',hscroll:document.documentElement.scrollWidth>innerWidth,stats:st.replace(/\n+/g,' | ').slice(0,300)};});
 const xT=await ev(()=>window.__xT);const xd=xT.show!=null&&xT.ok!=null?Math.round(xT.ok-xT.show):null;
 ok('result-x-delay',xd!=null&&xd>=900&&xd<=1500&&R.cap==='visible',{xd,x0,x1:R.cap});
 ok('result-bump-row',R.bumpRow&&R.bumpN&&R.lineBump,{stats:R.stats,r});
 ok('result-grade-cap',r.grade!=='A'&&(r.grade!=='B'||R.lineCap),{grade:r.grade,shown:R.grade,lineCap:R.lineCap});
 ok('result-buttons',R.bt.filter(b=>b.vis).map(b=>b.id).join()==='rsRetry,rsNext,rsMenu'||R.bt[0].vis&&R.bt[2].vis,{bt:R.bt,order:R.order});
 ok('result-retry-primary',r.grade==='A'||R.bt[0].pri,R.bt.map(b=>b.id+':'+b.pri));
 ok('result-no-hscroll',!R.hscroll,null);
 // ---- H × L：重播構圖（車在上下控制列之間、不被關閉膠囊擋到） ----
 const how=await ev(()=>{const t=document.getElementById('u13Thumb');if(t&&t.offsetParent&&!t.disabled){t.click();return 'thumb';}const b=document.getElementById('gmRepBtn');if(b&&b.offsetParent){b.click();return 'repBtn';}const j=document.getElementById('v23Jump');if(j&&j.offsetParent){j.click();return 'jump';}window.__dojo.gameRepOpen();return 'api';});
 await pg.waitForTimeout(1200);
 const meas=()=>ev(()=>{const D=window.__dojo,cam=D.camera3(),car=D.car();const p=car.getWorldPosition(new THREE.Vector3());p.y+=0.7;cam.updateMatrixWorld();const v=p.clone().project(cam);
  const H=innerHeight,W=innerWidth;const y=(1-v.y)/2*H,x=(v.x+1)/2*W;const tp=document.querySelector('#gmRep .gr-top').getBoundingClientRect(),bt=document.querySelector('#gmRep .gr-bot').getBoundingClientRect();
  const cap=document.getElementById('grClose');const cr=cap?cap.getBoundingClientRect():null;const capIn=cr&&x>=cr.left&&x<=cr.right&&y>=cr.top&&y<=cr.bottom;
  const blockers=[...document.querySelectorAll('#gmRep *')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom&&getComputedStyle(e).visibility!=='hidden';}).map(e=>e.id||e.className).slice(0,4);
  return{view:D.GR.view,on:D.GR.on,x:Math.round(x),y:Math.round(y),top:Math.round(tp.bottom),bot:Math.round(bt.top),capIn,blockers,cap:cr?[Math.round(cr.left),Math.round(cr.top),Math.round(cr.right),Math.round(cr.bottom)]:null,capTxt:cap?cap.innerText.trim():null};});
 const views={};for(const v of['chase','top','side','cockpit']){const has=await ev(v=>{const b=document.querySelector('#gmRep .gr-views button[data-v="'+v+'"]');if(b){b.click();return true;}return false;},v);if(!has)continue;await pg.waitForTimeout(900);views[v]=await meas();}
 const okv=Object.entries(views).filter(([k])=>k!=='cockpit').every(([k,m])=>m.on&&m.y>m.top+8&&m.y<m.bot-8&&m.x>0&&m.x<VW&&!m.capIn&&m.blockers.length===0);
 ok('replay-car-visible',how!=='api'&&Object.keys(views).length>=2&&okv,{how,views});
 ok('replay-close-cap',Object.values(views).every(m=>m.capTxt&&/關閉|Close/.test(m.capTxt)),Object.values(views)[0]&&Object.values(views)[0].capTxt);
 await ev(()=>window.__dojo.gameRepClose());await pg.waitForTimeout(300);
 const off=await ev(()=>{const c=window.__dojo.camera3();return{voff:!!(c.view&&c.view.enabled),rep:!document.getElementById('gmRep')||document.getElementById('gmRep').hidden,state:window.__dojo.state()};});
 ok('replay-close-reset',!off.voff&&off.rep,off);}

// ---- H × L：示範（教練示範車）：車不被說明列／HUD 擋 ----
{await ev(()=>{const D=window.__dojo;D.openMenu();const i=D.LEVELS.findIndex(l=>l.key==='under');D.openBrief(i);D.startDemo(false);});await pg.waitForTimeout(2500);
 const m=await ev(()=>{const D=window.__dojo,cam=D.camera3(),car=D.car();const p=car.getWorldPosition(new THREE.Vector3());p.y+=0.7;cam.updateMatrixWorld();const v=p.clone().project(cam);
  const x=(v.x+1)/2*innerWidth,y=(1-v.y)/2*innerHeight;const vis=e=>{const s=getComputedStyle(e);return s.visibility!=='hidden'&&s.display!=='none'&&+s.opacity>0.05&&e.getClientRects().length>0;};
  const els=[...document.querySelectorAll('#hud *,#demoBar,#demoBar *')].filter(e=>e.id&&vis(e));const hit=els.filter(e=>{const r=e.getBoundingClientRect();if(r.width*r.height>innerWidth*innerHeight*0.3)return false;return r.width>2&&r.height>2&&x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom;}).map(e=>e.id);
  const db=document.getElementById('demoBar');const dr=db&&vis(db)?db.getBoundingClientRect():null;
  return{demo:D.guide.demo,state:D.state(),x:Math.round(x),y:Math.round(y),hit,demoBar:dr?[Math.round(dr.left),Math.round(dr.top),Math.round(dr.right),Math.round(dr.bottom)]:null,hscroll:document.documentElement.scrollWidth>innerWidth};});
 ok('demo-car-visible',m.demo&&m.x>0&&m.x<VW&&m.y>0&&m.y<VH&&m.hit.length===0&&!m.hscroll,m);
 await ev(()=>{const D=window.__dojo;D.guide.demo=false;D.openMenu();});}

ok('no-page-errors',errs.length===0,errs.slice(0,5));
const nf=res.filter(r=>!r[1]).length;console.log('SUMMARY',res.length-nf+'/'+res.length,nf?'FAIL':'PASS');await br.close();})().catch(e=>{console.error(e);process.exit(1);});
