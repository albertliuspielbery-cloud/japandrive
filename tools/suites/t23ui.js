// v23 [UI]：開車畫面精簡、震動分類、結果頁小地圖、一鍵看失誤重播（含遊戲端 API 樁）
const {chromium}=require('playwright-core');const fs=require('fs');
const exe=require('../lib/env').exe;
const CAP=fs.readFileSync(require('../lib/env').tapp,'utf8').match(/const CAP=`([\s\S]*?)`;/)[1];
const res=[];const ok=(id,c,info)=>{res.push([id,!!c]);console.log((c?'PASS':'FAIL').padEnd(5),id.padEnd(26),info==null?'':JSON.stringify(info).slice(0,300));};
const route=async pg=>{await pg.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(require('../lib/env').three,'utf8'),contentType:'application/javascript'}));await pg.route('https://fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));};
(async()=>{const br=await chromium.launch({executablePath:exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
for(const[vw,vh,app]of[[402,874,false],[874,402,true]]){const tag=vw+'x'+vh+(app?'-app':'');
 const ctx=await br.newContext({viewport:{width:vw,height:vh},deviceScaleFactor:1,isMobile:true,hasTouch:true});const pg=await ctx.newPage();pg.on('pageerror',e=>errs.push(tag+': '+e.message));if(app)await pg.addInitScript(CAP);await route(pg);
 await pg.goto('file://'+process.cwd()+'/'+(process.env.TF||'test.html'),{timeout:240000,waitUntil:'domcontentloaded'});await pg.waitForFunction(()=>window.__bootOK&&window.__dojo&&window.__dojo.UI23,null,{timeout:240000});await pg.waitForTimeout(800);
 // 4. 開車畫面
 const d=await pg.evaluate(async()=>{const D=window.__dojo,w=t=>new Promise(r=>setTimeout(r,t));D.manual=true;D.startLevel(D.LEVELS.findIndex(l=>l.key==='karuizawa'));for(let i=0;i<200;i++)D.runFrame(1/60,D.coachPolicy());D.hud();D.updateHud();
  D.coachSayK('車距太近：雪地至少保持 4 秒','warn');D.UI23.lastCoach='';D.ui23Wake(300);await w(80);const c=document.getElementById('coach');const shown0=!c.classList.contains('v23-out');
  D.UI23.coachT&&clearTimeout(D.UI23.coachT);c.classList.remove('v23-out');D.UI23.coachT=setTimeout(()=>c.classList.add('v23-out'),200);await w(1500);
  {const st=document.createElement('style');st.textContent='#hud .v23-sec,#hud .v23-sec *{transition:none!important}';document.head.appendChild(st);await w(50);}
  const op=id=>{const e=document.getElementById(id);return e&&!e.closest('[hidden]')?+getComputedStyle(e).opacity:null;};
  const o={calm:document.getElementById('hud').classList.contains('v23-calm'),coachOut:c.classList.contains('v23-out'),shown0,
   ess:{spd:op('m9spd'),gear:op('m9gear'),prog:op('gmProg'),pause:op('bPause')},sec:{snow:op('tSnow'),view:op('bView'),name:op('m9lvlName'),cls:document.getElementById('tSnow').className}};
  D.coachSayK('車距太近：雪地至少保持 4 秒','warn');c.classList.add('v23-out');document.getElementById('gl').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerType:'touch'}));await w(60);o.wake=!document.getElementById('hud').classList.contains('v23-calm');o.coachBack=c.hidden||!c.classList.contains('v23-out');
  // 方向盤不叫醒
  D.ui23Wake(50);await w(150);document.getElementById('wheelpad').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerType:'touch',pointerId:5}));document.getElementById('wheelpad').dispatchEvent(new PointerEvent('pointerup',{bubbles:true,pointerType:'touch',pointerId:5}));o.wheelStaysCalm=document.getElementById('hud').classList.contains('v23-calm');
  D.manual=false;D.openMenu();return o;});
 ok(tag+' drive-calm',d.calm&&d.ess.spd===1&&d.ess.gear===1&&d.ess.prog===1&&d.ess.pause===1&&d.sec.snow<0.3&&d.sec.view<0.3&&d.sec.name<0.3,d);
 ok(tag+' coach-fade',d.shown0&&d.coachOut,d);ok(tag+' tap-wakes',d.wake&&d.coachBack&&d.wheelStaysCalm,d);
 // 5. 震動分類
 const h=await pg.evaluate(async()=>{const D=window.__dojo;D.settings.haptics='on';D.gameSettingsOpen('haptic');await new Promise(r=>setTimeout(r,200));const rows=[...document.querySelectorAll('#v23Hap .v23-hrow')];
  const o={n:rows.length,keys:rows.map(r=>r.dataset.hk)};const slip=rows.find(r=>r.dataset.hk==='slip');slip.querySelector('[data-v="off"]').click();
  o.stored=localStorage.getItem('snowdojo.hcat');D.GHAPT.n=0;const cl0=(window.__capLog||[]).length;const r1=D.gameHaptic('slide');const r2=D.gameHaptic('abs');o.gate={slide:r1,abs:r2};
  const tb=slip.querySelector('.v23-try');const n0=D.GHAPT.n;tb.click();o.tryCalls=D.GHAPT.n-n0;slip.querySelector('[data-v="on"]').click();o.back=D.gameHaptic('slide');
  const q=tb.getBoundingClientRect();o.tryH=Math.round(q.height);D.gameSettingsClose();return o;});
 ok(tag+' haptic-cats',h.n===4&&h.keys.join()==='abs,slip,rumble,alert'&&/"slip":false/.test(h.stored||'')&&h.gate.slide===false&&h.tryCalls>=1&&h.tryH>=44,h);
 // 6／7. 結果頁（備援：重播緩衝）
 await pg.waitForTimeout(400);
 const r=await pg.evaluate(async()=>{const D=window.__dojo,w=t=>new Promise(r=>setTimeout(r,t));D.manual=true;const i=D.LEVELS.findIndex(l=>l.key==='abs');D.openBrief(i);D.startLevel(i);let t=0;while(D.state()==='run'&&t<120){const f=D.coachPolicy();if(t>4){f.brk=0;f.thr=1;}D.runFrame(1/60,f);t+=1/60;}D.manual=false;await w(1300);
  {const um=document.getElementById('u13More');if(um&&document.getElementById('result').classList.contains('u13-fold'))um.click();}   // [1.3-UI] 其他資訊預設收起，先展開再量小地圖
  const o={grade:D.lastResult().grade,map:!!document.querySelector('#result .v23-map svg'),mk:document.querySelectorAll('#result .v23-mk').length,jump:!!document.getElementById('v23Jump'),segs:document.querySelectorAll('#result .v23-map polyline').length};
  const mk=document.querySelector('#result .v23-mk');if(mk){const q=mk.getBoundingClientRect();o.mkSize=[Math.round(q.width),Math.round(q.height)];mk.click();const pop=document.querySelector('#result .v23-pop');o.pop=!pop.hidden&&pop.textContent.slice(0,40);
   const rb=[...pop.querySelectorAll('button')].find(b=>b.textContent==='看這段重播');rb.click();await w(300);o.repOn=D.GR.on;o.repT=+D.GR.t.toFixed(2);o.mT=+D.UI23.rcur.t.toFixed(2);
   o.nav=!document.getElementById('v23RNav').hidden;const t0=D.GR.t;document.getElementById('v23Next').click();o.next=+(D.GR.t-t0).toFixed(2);document.getElementById('v23Prev').click();o.prev=+(D.GR.t).toFixed(2);o.lab=document.getElementById('v23RLab').textContent;D.gameRepClose();await w(200);}
  o.backResult=D.state()==='result'&&!document.getElementById('result').hidden;
  document.getElementById('v23Jump').click();await w(300);const W=D.ui23Mistakes().filter(m=>m.rep).sort((a,b)=>b.sev-a.sev)[0];o.jumpT=+D.GR.t.toFixed(2);o.worstT=W&&+(W.t-1.6).toFixed(2);D.gameRepClose();D.openMenu();return o;});
 ok(tag+' result-map',r.map&&r.mk>=1&&r.segs>=1&&r.mkSize[0]>=44&&r.pop,r);
 ok(tag+' marker-replay',r.repOn&&Math.abs(r.repT-(r.mT-1.6))<0.7&&r.backResult,r);
 ok(tag+' replay-nav',r.nav&&/／/.test(r.lab),r);
 ok(tag+' jump-worst',Math.abs(r.jumpT-Math.max(r.worstT,0))<0.7||r.jumpT<=r.worstT+0.7,r);
 // 遊戲端 API 樁：整段路線＋教練速度＋失誤
 const s=await pg.evaluate(async()=>{const D=window.__dojo,w=t=>new Promise(r=>setTimeout(r,t));D.manual=true;const i=D.LEVELS.findIndex(l=>l.key==='hwy');D.openBrief(i);D.startLevel(i);for(let k=0;k<600;k++)D.runFrame(1/60,D.coachPolicy());
  const pts=[];for(let k=0;k<=100;k++){const s=k*10,p=D.posAt(s,0);pts.push({t:k*0.5,s,x:p.x,z:p.z,v:k<40?50:k<70?62:80,ref:50});}
  window.__v23trace={key:'hwy',pts};window.__v23mistakes=[{t:5,s:100,kind:'rule',sev:2,txt:'沒打方向燈'},{t:9,kind:'hit',sev:3,txt:'擦撞護欄'}];
  D.finish({grade:'B',title:'t',stats:[],lines:['a']});await w(300);const cols=[...document.querySelectorAll('#result .v23-map polyline')].map(p=>p.getAttribute('stroke'));
  const o={src:document.querySelector('#result .v23-mapbox h2 small').textContent,cols:[...new Set(cols)],mk:document.querySelectorAll('#result .v23-mk').length};delete window.__v23trace;delete window.__v23mistakes;D.manual=false;D.openMenu();return o;});
 ok(tag+' stub-api',/^(整段路線|Full route)$/.test(s.src)&&s.cols.includes('#6fd6a0')&&s.cols.includes('#ffb020')&&s.cols.includes('#ff5b4f')&&s.mk>=1,s);
 await ctx.close();}
const f=res.filter(x=>!x[1]);console.log('\nSUMMARY',res.length-f.length+'/'+res.length,f.length?'FAIL: '+f.map(x=>x[0]).join(','):'');console.log('errs',JSON.stringify(errs));await br.close();})();
