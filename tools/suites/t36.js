// v24 RC 修正（遊戲端）：品質調節（更新率感知、30 fps 鎖定）、QL 暖機、自動 30 fps／省電解除、號誌圖不卡、練習場不配置、HUD 不重寫、後車停 3～5 m＋超車、規則練習救援、每台車引擎聲、跟車文字統一
// 用法：node t36.js（中文 test.html＋英文 en_test.html）；ONLY=gov,ql,rel,sign,ice,hud,fol,rules,snd,txt
const {chromium}=require('playwright-core');const fs=require('fs');
const exe=require('../lib/env').exe;
const route=async pg=>{await pg.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(require('../lib/env').three,'utf8'),contentType:'application/javascript'}));await pg.route('https://fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));};
const res=[];const ok=(id,cond,info)=>{res.push([id,!!cond,info]);console.log((cond?'PASS':'FAIL').padEnd(5),id.padEnd(24),info==null?'':JSON.stringify(info).slice(0,700));};
const ONLY=(process.env.ONLY||'gov,ql,rel,sign,ice,hud,fol,rules,snd,txt,autor,cam,body,dent,tail,snowbtn,spec,leak').split(',');const want=k=>ONLY.includes(k);
(async()=>{const br=await chromium.launch({executablePath:exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});const errs=[];
const open=async(file,vw,vh,mob)=>{const pg=await br.newPage({viewport:{width:vw||900,height:vh||560},hasTouch:!!mob,isMobile:!!mob,deviceScaleFactor:mob?2:1});pg.on('pageerror',e=>errs.push(file+': '+e.message));await route(pg);
 await pg.goto('file://'+process.cwd()+'/'+file,{timeout:900000,waitUntil:'domcontentloaded'});await pg.waitForFunction(()=>window.__bootOK&&window.__dojo&&window.__dojo.g24,null,{timeout:900000});await pg.waitForTimeout(600);return pg;};
const pg=await open(process.env.TF||'test.html');const ev=fn=>pg.evaluate(fn);

// ---- 1／2 品質調節：60 Hz 升得回去、30 fps 鎖定看實際每幀時間 ----
if(want('gov')){const pgG=await open(process.env.TF||'test.html',390,844,true);/* 手機的螢幕（2 倍）：電腦 1 倍螢幕沒有解析度可以降 */const G=await pgG.evaluate(()=>{const D=window.__dojo,X=D.g24,V=X.V22G,idx=k=>D.LEVELS.findIndex(l=>l.key===k);const o={};const dec=X.g24GovDecide;
 o.table={u60:dec(16.8,16.8,1000/60,false,1/60),d60:dec(27,27,1000/60,false,1/60),m60:dec(20,20,1000/60,false,1/60),capUp:dec(33.4,16.7,1000/60,true,1/60),capHold:dec(33.4,33.4,1000/60,true,1/60),capMiss:dec(50,50,1000/60,true,1/60),u120:dec(8.4,8.4,1000/120,false,1/60),hz30:dec(33.4,33.4,1000/30,true,1/30)};
 D.manual=true;D.openBrief(idx('free'));D.startLevel(idx('free'));D.runFrame(1/60,{thr:0,brk:1,steer:0});
 // [1.8.1] 開車中的品質改由一個調節器管（[1.8.1-FLICK] ②，餵的是 QL.sample）：一趟之內只降不升，下一趟才往回升；霧、樹、陰影（V22G.ext）不在開車中變。
 //   要守的事跟原本一樣：60 Hz 趕得上就要升得回去、太慢要降、鎖 30 fps 時每格 33 ms 是正常的不能降、鎖 30 時很快就要解開、鎖 30 還掉格要降
 const G=window.__flick.G,QL=X.QL,run=()=>{D.openBrief(idx('free'));D.startLevel(idx('free'));QL.warm.length=0;for(let i=0;i<90;i++)QL.warm.push(1/60);QL.target=1/60;},pr=()=>+window.__vis.renderer.getPixelRatio().toFixed(3);
 const feed=(ms,secs)=>{G.sim=true;for(let k=0;k<secs*1000/ms;k++)QL.sample(ms/1000);G.sim=false;},st=()=>({pr:pr(),ext:V.ext,ql:QL.lvl,cap:X.PERF().cap});const fc=D.settings.fpsCap,q0=D.settings.quality;D.settings.fpsCap='auto';D.settings.quality='auto';G.ses={};G.hk='';
 run();o.base=st();feed(16.7,40);o.noDrop=st();
 // 太慢（27 ms）→ 這一趟降；之後每趟都是 16.7 ms → 一趟之內不升、幾趟之後回到原本的解析度
 run();feed(27,30);o.heavy=st();o.recover={trips:0,mono:true};for(let i=0;i<12;i++){run();const a=pr();feed(16.7,40);if(pr()>a)o.recover.mono=false;o.recover.trips++;Object.assign(o.recover,st());if(pr()===o.base.pr&&!X.PERF().cap)break;}
 // 慢到鎖 30（60 ms）→ 鎖著的時候每格 33.4 ms 是正常的，不能再降；趕得上就要解開
 G.ses={};G.hk='';run();feed(60,60);o.locked=st();run();const L0=st();feed(33.4,40);o.capNoDrop={from:L0,to:st()};o.capUp={trips:0};for(let i=0;i<4;i++){run();o.capUp.trips++;Object.assign(o.capUp,st());if(!X.PERF().cap)break;feed(33.4,40);}
 // 設定成 30 fps、每格 50 ms → 降
 G.ses={};G.hk='';D.settings.fpsCap='30';run();o.capMiss0=st();feed(33.4,20);o.cap30=st();feed(50,20);o.capMiss=st();D.settings.fpsCap=fc;D.settings.quality=q0;G.ses={};G.hk='';
 // 換關重設（霧、樹、陰影）
 V.prCap=1;V.ext=0;D.startLevel(idx('free'));o.reset={prCap:V.prCap,ext:V.ext};D.openMenu();return o;});
 ok('gov-table',G.table.u60==='up'&&G.table.d60==='down'&&G.table.m60===null&&G.table.capUp==='up'&&G.table.capHold===null&&G.table.capMiss==='down'&&G.table.u120==='up'&&G.table.hz30==='up',G.table);
 ok('gov-60HzRecovers',G.noDrop.pr===G.base.pr&&G.recover.pr===G.base.pr&&G.recover.ext===2&&!G.recover.cap&&G.recover.mono&&G.recover.trips<=8,{base:G.base,recover:G.recover});
 ok('gov-heavyDrops',G.heavy.pr<G.base.pr&&G.heavy.ext===2,G.heavy);
 ok('gov-capNoFalseDrop',G.locked.cap&&G.capNoDrop.to.pr===G.capNoDrop.from.pr&&G.cap30.pr===G.capMiss0.pr,{locked:G.locked,capNoDrop:G.capNoDrop,set30:[G.capMiss0.pr,G.cap30.pr]});
 ok('gov-capUsesWorkTime',!G.capUp.cap&&G.capUp.trips<=2,G.capUp);
 ok('gov-capMissDrops',G.capMiss.pr<G.capMiss0.pr,[G.capMiss0,G.capMiss]);
 ok('gov-resetOnStart',G.reset.prCap===9&&G.reset.ext===2,G.reset);await pgG.close();}

// ---- 3 QL 暖機：60 Hz 螢幕上穩定 33 ms（GPU 吃緊）不當成鎖 30 Hz ----
if(want('ql')){const Q=await ev(()=>{const D=window.__dojo,X=D.g24,QL=X.QL,P=X.G24P,o={};const run=(vs,ms)=>{P.vs=vs;P.vsOK=true;QL.warm=[];QL.target=1/60;for(let i=0;i<90;i++)QL.sample(ms/1000+(i%3)*0.0002);return +(1/QL.target).toFixed(0);};
 o.gpuBusy60=run(1000/60,33.4);o.real30=run(1000/30,33.4);o.fast=run(1000/60,16.7);
 // 時鐘：沒畫圖的幀（選單）→ 量到螢幕更新間隔
 P.idleN=0;P.ii=0;P.vsOK=false;for(let i=0;i<40;i++)X.g24ClockSample(i%2?16.6:16.8,false);o.vs60=+P.vs.toFixed(1);P.idleN=0;P.ii=0;for(let i=0;i<40;i++)X.g24ClockSample(33.3,false);o.vs30=+P.vs.toFixed(1);
 P.idleN=0;P.ii=0;for(let i=0;i<40;i++)X.g24ClockSample(8.3,false);o.vs120=+P.vs.toFixed(1);P.vs=1000/60;QL.warm=[];QL.target=1/60;return o;});
 ok('ql-gpuBusyNot30Hz',Q.gpuBusy60===60&&Q.real30===30&&Q.fast===60,Q);ok('ql-vsyncMeasure',Q.vs60===16.7&&Q.vs30===33.3&&Q.vs120===8.3,Q);}

// ---- 4 自動 30 fps 與「吃力」省電會解除 ----
if(want('rel')){const R=await ev(()=>{const D=window.__dojo,X=D.g24,P=X.G24P,PF=X.PERF(),G=X.G23P(),QL=X.QL,o={};const fc=D.settings.fpsCap;D.settings.fpsCap='auto';
 const tick=(secs,cost)=>{P.costE=cost;P.costN=40;P.vs=1000/60;for(let k=0;k<secs*10;k++)X.g24PerfRelease(0.1);};
 PF.cap=true;QL.lvl=1;tick(12,16.8);o.capReleased=!PF.cap;
 PF.cap=true;tick(12,33.4);o.capHeldWhenHeavy=PF.cap;PF.cap=false;
 G.on=true;G.reason='slow';tick(16,16.8);o.powReleased=!G.on;G.on=false;G.reason=null;
 G.on=true;G.reason='battery';tick(16,16.8);o.batteryKept=G.on;G.on=false;G.reason=null;QL.lvl=0;D.settings.fpsCap=fc;return o;});
 ok('rel-autoCap',R.capReleased&&R.capHeldWhenHeavy,R);ok('rel-power',R.powReleased&&R.batteryKept,R);}

// ---- 5 號誌圖：不卡主執行緒、判斷題交通規則建關不卡 ----
if(want('sign')){const S=await ev(async()=>{const D=window.__dojo,o={};const syms=['stop','limit30','limit40','nopass','xwalk','slow','oneway','noentry','school','rail','merge','curveL','deer','board','down','slip','limit50','limit60'];let mx=0,tot=0;
 for(const s of syms){const t0=performance.now();try{D.gameSignCanvas(s,192).toDataURL();}catch(e){}const d=performance.now()-t0;mx=Math.max(mx,d);tot+=d;}
 o.max=+mx.toFixed(1);o.total=+tot.toFixed(1);const cv=D.gameSignCanvas('stop',64);o.cpu=!!(cv.getContext('2d').getContextAttributes&&cv.getContext('2d').getContextAttributes().willReadFrequently);
 const i=D.LEVELS.findIndex(l=>l.key==='judge2');const t1=performance.now();D.openBrief(i);D.startLevel(i);o.judge2=Math.round(performance.now()-t1);D.openMenu();return o;});
 ok('sign-fast',S.cpu&&S.max<200&&S.total<1500,S);ok('sign-judge2Build',S.judge2<3000,S);}

// ---- 6 打滑練習場：iceAt 不配置、結果一樣 ----
if(want('ice')){const I=await ev(()=>{const D=window.__dojo,X=D.g24,ICE=X.ICE,o={};const i=D.LEVELS.findIndex(l=>l.key==='pad');D.openBrief(i);D.startLevel(i);
 const a=X.padIceSurf(100,-50);let bad=0,same=true;const ref=(s,d)=>{const W=ICE.W,H=ICE.H;let fj=(s-ICE.s0)/ICE.step,fi=(d-ICE.d0)/ICE.step;fj=Math.min(Math.max(fj,0),H-1.001);fi=Math.min(Math.max(fi,0),W-1.001);const j=fj|0,ii=fi|0,tj=fj-j,ti=fi-ii,k=j*W+ii;
  const f=arr=>(arr[k]*(1-ti)+arr[k+1]*ti)*(1-tj)+(arr[k+W]*(1-ti)+arr[k+W+1]*ti)*tj;return[f(ICE.v),f(ICE.m)];};
 
 let r0=null;for(let n=0;n<500;n++){const s=12+Math.random()*340,d=-118+Math.random()*236,r=X.iceAt(s,d);if(r0&&r!==r0)same=false;r0=r;const q=ref(s,d);if(Math.abs(q[0]-r[0])>1e-6||Math.abs(q[1]-r[1])>1e-6)bad++;}
 const t0=performance.now();for(let n=0;n<200000;n++)X.iceAt(50+n%300,-100+n%200);o.ms200k=Math.round(performance.now()-t0);o.bad=bad;o.same=same;o.noLoop=!/for\(const\[/.test(X.iceAtSrc);D.openMenu();return o;});
 ok('ice-noAlloc',I.bad===0&&I.same&&I.noLoop,I);}

// ---- 7 HUD：值沒變不重寫 hidden、直向不每幀量版面 ----
if(want('hud')){const pp=await open(process.env.TF||'test.html',402,874,true);const H=await pp.evaluate(()=>{const D=window.__dojo,o={};const i=D.LEVELS.findIndex(l=>l.key==='free');o.m9=D.M9.on;D.openBrief(i);D.startLevel(i);for(let k=0;k<200&&D.state()!=='run';k++)D.runFrame(1/60,{thr:0,brk:1,steer:0});
 const X=D.g24;for(let k=0;k<5;k++){D.runFrame(1/60,{thr:0,brk:1,steer:0});X.updateHud(performance.now()+k*16);}
 let mut=0;o.who=[];const mo=new MutationObserver(l=>{for(const m of l)if(m.attributeName==='hidden'&&(m.oldValue!==null)===m.target.hidden){mut++;if(o.who.length<8)o.who.push((m.target.id||m.target.className)+':'+m.oldValue);}});for(const id of['m9snow','m9pad','m9lvl','m9kick','m9rot']){const e=document.getElementById(id);if(e)mo.observe(e,{attributes:true,attributeFilter:['hidden'],attributeOldValue:true});}
 const gb=Element.prototype.getBoundingClientRect;let nb=0;Element.prototype.getBoundingClientRect=function(){nb++;return gb.apply(this,arguments);};
 const t0=performance.now()+100;for(let k=0;k<120;k++){D.runFrame(1/60,{thr:0,brk:1,steer:0});X.updateHud(t0+k*16.7);}
 Element.prototype.getBoundingClientRect=gb;return new Promise(r=>setTimeout(()=>{mo.disconnect();o.hiddenWrites=mut;o.rects=nb;o.portrait=innerHeight>innerWidth;D.openMenu();r(o);},50));});
 ok('hud-noRewrite',H.m9&&H.hiddenWrites===0,H);ok('hud-layoutCached',H.portrait&&H.rects<=6,H);await pp.close();}

// ---- 8a 後車停在 3～5 m、安全時會超車 ----
if(want('fol')){const F=await ev(()=>{const D=window.__dojo,X=D.g24,G=9.81;const idx=k=>D.LEVELS.findIndex(l=>l.key===k);const lvF=D.LEVELS[idx('free')],sf0=lvF.surf;const out=[];
 const one=(sf,pd,kmh,gap0,T)=>{lvF.surf=()=>sf;D.openBrief(idx('free'));D.startLevel(idx('free'));D.runFrame(1/60,{thr:0,brk:1,steer:0});const s0=300;X.placeSim(s0,pd,0);const TR=X.TR;
  for(const t of TR.cars){t.active=false;t.obj.visible=false;t.wait=1e9;}const t=TR.cars[0];t.g24otk=null;t.g24slow=0;t.g24wait=0;const ph=D.car().userData.dims.len/2;t.s=s0-ph-t.half-gap0;t.d=1.5;t.v=kmh/3.6;t.active=true;t.obj.visible=true;X.G24.rear.length=0;
  let tm=0,stopG=null,otkT=null,minG=99;while(tm<T&&D.state()==='run'){D.runFrame(1/60,{thr:0,brk:1,steer:0});tm+=1/60;const g=D.sim.s-ph-t.s-t.half;if(!t.g24otk&&Math.abs(t.d-1.5)<0.2&&g>-3)minG=Math.min(minG,g);
   if(stopG==null&&t.v<0.05&&!t.g24otk)stopG=+g.toFixed(2);if(t.g24otk&&otkT==null)otkT=+tm.toFixed(1);if(!t.active)break;}
  return{sf,pd,kmh,stopG,otkT,minG:+minG.toFixed(2),rear:X.G24.rear.length,passed:t.s>D.sim.s,state:D.state()};};
 for(const[sf,kmh,g]of[['dry',50,30],['wet',40,30],['snow',25,30],['ice',15,30],['dry',30,20]])out.push(one(sf,1.5,kmh,g,20));
 for(const[sf,kmh]of[['dry',40],['snow',25]])out.push(one(sf,0.3,kmh,30,14));
 lvF.surf=sf0;D.openMenu();return out;});
 const lane=F.filter(x=>x.pd===1.5),part=F.filter(x=>x.pd===0.3);
 ok('fol-stop3to5m',F.every(x=>x.stopG!=null&&x.stopG>=2.5&&x.stopG<=5.5),F.map(x=>[x.sf,x.kmh,x.pd,x.stopG]));
 ok('fol-overtakes',lane.every(x=>x.otkT!=null&&x.otkT<=15&&x.passed),lane.map(x=>[x.sf,x.kmh,x.otkT,x.passed]));
 ok('fol-noOvertakeNoRoom',part.every(x=>x.otkT==null),part.map(x=>[x.sf,x.otkT]));
 ok('fol-noRear',F.every(x=>x.rear===0&&x.state==='run'),F.map(x=>[x.rear,x.state]));}

// ---- 8c 規則練習：失敗後有教練示範與從失誤前重練 ----
if(want('rules')){   // v24.2：往 steer:1 那邊只擦到護欄、會出卡住提示；改往另一邊衝出路面
const RU=await ev(async()=>{const D=window.__dojo,X=D.g24,o={};const wait=t=>new Promise(r=>setTimeout(r,t));const i=D.LEVELS.findIndex(l=>l.key==='rules');D.manual=true;D.openBrief(i);D.startLevel(i);
 let tm=0;while(tm<40&&D.state()==='run'&&D.sim.s<300){D.runFrame(1/60,D.coachPolicy());tm+=1/60;}o.sBefore=Math.round(D.sim.s);
 tm=0;while(tm<20&&D.state()==='run'){D.runFrame(1/60,{thr:1,brk:0,steer:-1});tm+=1/60;}
 tm=0;while(tm<5&&D.state()!=='result'){D.runFrame(1/60,{thr:0,brk:0,steer:0});tm+=1/60;}
 const r=D.lastResult();o.grade=r&&r.grade;o.state=D.state();const vis=id=>{const e=document.getElementById(id);return !!e&&!e.hidden&&!(e.parentElement&&e.parentElement.closest('[hidden]:not(#result)'));};
 o.guide=vis('rsGuide');o.demo=vis('rsDemo');o.practice=vis('rsPractice');o.label=(document.getElementById('rsPractice')||{}).textContent;
 const vN=X.GRU.v.length;document.getElementById('rsPractice').click();await wait(50);o.afterPractice={state:D.state(),s:Math.round(D.sim.s),v:X.GRU.v.length,vBefore:vN,done:X.GRU.spots.filter(sp=>sp.st.done).length,spots:X.GRU.spots.length};
 tm=0;while(tm<60&&D.state()==='run'){D.runFrame(1/60,D.coachPolicy());tm+=1/60;}o.practiceEnd={state:D.state(),grade:(D.lastResult()||{}).grade,s:Math.round(D.sim.s)};
 // 失敗 → 教練示範
 D.openBrief(i);D.startLevel(i);tm=0;while(tm<40&&D.state()==='run'&&D.sim.s<300){D.runFrame(1/60,D.coachPolicy());tm+=1/60;}tm=0;while(tm<20&&D.state()==='run'){D.runFrame(1/60,{thr:1,brk:0,steer:-1});tm+=1/60;}
 tm=0;while(tm<5&&D.state()!=='result'){D.runFrame(1/60,{thr:0,brk:0,steer:0});tm+=1/60;}
 document.getElementById('rsDemo').click();await wait(50);o.demoStarted=D.guide.demo;tm=0;while(tm<90&&D.guide.demo){D.runFrame(1/60,D.coachPolicy());tm+=1/60;}o.demoEnd=D.state();D.openMenu();return o;});
 ok('rules-failShowsGuide',RU.grade==='X'&&RU.guide&&RU.demo&&RU.practice,RU);
 ok('rules-practiceFromMistake',RU.afterPractice.state==='run'&&RU.afterPractice.s>50&&RU.afterPractice.v<=RU.afterPractice.vBefore&&RU.practiceEnd.state!=='run'||RU.practiceEnd.s>RU.afterPractice.s+100,RU.afterPractice);
 ok('rules-demo',RU.demoStarted&&RU.demoEnd==='demoend',{d:RU.demoStarted,e:RU.demoEnd});}

// [1.5] 新車：小跑車 rs15、露營車 camper 有引擎聲，算進來（14 台）；小型電動車 ev15 沒有引擎（理由同 ④），rs15o 是小跑車開頂的同一顆引擎，兩者不算。
// ---- 8d 引擎聲：12 台車 12 種指紋（同家族也不同），FX17.stats() 看得到 ----
if(want('snd')){const SN=await ev(async()=>{const D=window.__dojo,X=D.g24,o={fp:{},f50:{}};const wait=t=>new Promise(r=>setTimeout(r,t));const i=D.LEVELS.findIndex(l=>l.key==='free');D.openBrief(i);D.startLevel(i);D.initAudio();if(!D.audio.on)D.initAudio();await wait(300);
 // [1.4-OPT] 1.3 加了兩台電動概念車（流星 ryusei、北辰 hokushin），G24_CARX 變 14 台，這項一直不過；它們沒有引擎（理由同下方 spec ④），引擎聲指紋只比 12 台燃油／油電車。
 for(const k of Object.keys(X.G24_CARX).filter(k=>!['ryusei','hokushin','ev15','rs15o'].includes(k))){X.setCar(k);for(let q=0;q<30&&D.state()!=='run';q++)D.runFrame(1/60,{thr:0,brk:0,steer:0});X.placeSim(300,1.5,50/3.6);D.sim.gear='D';
  for(let n=0;n<60;n++){D.runFrame(1/60,{thr:0.3,brk:0,steer:0});if(n%6===0)D.updateAudioNow();}D.updateAudioNow();const st=window.FX17.stats();o.fp[k]=st.engine&&st.engine.fp;o.f50[k]=st.engine&&st.engine.f0;}
 X.setCar('yaris');D.openMenu();return o;});
 // [1.6.1-NCK／NCB] 之後加的車款（高頂輕自動車、輕卡車、中型轎車、大型休旅、雙門跑車…）也要各自不同：台數不寫死，至少 14 台、全部不同
 const fps=Object.values(SN.fp);ok('snd-12fingerprints',fps.length>=14&&fps.every(Boolean)&&new Set(fps).size===fps.length&&SN.fp.noah!==SN.fp.serena,{n:fps.length,uniq:new Set(fps).size,dup:Object.keys(SN.fp).filter((k,i,a)=>a.findIndex(j=>SN.fp[j]===SN.fp[k])!==i),fp:SN.fp});
 ok('snd-familyDiffers',SN.f50.noah!==SN.f50.serena&&SN.f50.freed!==SN.f50.sienta&&SN.f50.aqua!==SN.f50.prius&&SN.f50.fit!==SN.f50.yaris,SN.f50);}

// ---- 9 跟車距離文字：統一成「至少 2 秒，建議 3 秒（下雨再多 1 秒）」，無限自駕路（夏）評分也是 2 秒 ----
if(want('txt')){const T=await ev(()=>{const D=window.__dojo,X=D.g24,o={};const html=document.documentElement.innerHTML;o.old=['下雨 4 秒','乾燥路至少 2 秒','至少保持 2 秒（下雨時 3 秒）','2 秒以上（下雨 3 秒以上）'].filter(t=>html.includes(t));
 o.newN=(html.match(/至少 2 秒(車距)?，建議 3 秒（下雨再多 1 秒）/g)||[]).length;
 const i=D.LEVELS.findIndex(l=>l.key==='endless');const lv=D.LEVELS[i];const sea=D.settings.season;D.settings.season='other';try{D.g19SeasonSet&&D.g19SeasonSet('other');}catch(e){}D.openBrief(i);D.startLevel(i);o.sum=!!lv._sum23;o.gapLim=X.gapLim?X.gapLim():null;D.openMenu();return o;});
 ok('txt-unified',T.old.length===0&&T.newN>=6,T);
 const E=await (async()=>{const pe=await open('en_test.html');const r=await pe.evaluate(()=>{const D=window.__dojo,o={};const k=['跟車至少 2 秒，建議 3 秒（下雨再多 1 秒）：前車經過路標後，至少數到 2 你才經過。','跟車至少 2 秒，建議 3 秒（下雨再多 1 秒）：前車過路標後至少數到 2 你才經過。','車距太近：至少 2 秒，建議 3 秒（下雨再多 1 秒）：前車過路標後至少數到 2','至少 2 秒，建議 3 秒（下雨再多 1 秒）。','高速公路速限 80：走左側車道，車距至少 2 秒，建議 3 秒（下雨再多 1 秒）','至少 2 秒車距，建議 3 秒（下雨再多 1 秒）','跟前車太近共 12 秒。至少 2 秒車距，建議 3 秒（下雨再多 1 秒）：前車過路標後至少數到 2。'];
  o.t=k.map(s=>D.t(s));o.han=o.t.filter(s=>/[㐀-鿿]/.test(s));return o;});await pe.close();return r;})();
 ok('txt-english',E.han.length===0&&E.t.every(s=>/3 (seconds )?recommended/.test(s)),E.t);}

// ================= 玩家評審：自動 R、倒車提示、鏡頭碰撞、車身、護欄凹痕與撞擊時速、無限路後車、非雪季的雪地鈕、手機喇叭頻譜 =================
if(want('autor')){const A=await ev(()=>{const D=window.__dojo,X=D.g24,o={};const i=D.LEVELS.findIndex(l=>l.key==='free');D.openBrief(i);D.startLevel(i);for(let k=0;k<200&&D.state()!=='run';k++)D.runFrame(1/60,{thr:0,brk:1,steer:0});
 X.placeSim(300,1.5,0);for(let k=0;k<180;k++)D.runFrame(1/60,{thr:0,brk:1,steer:0});o.gear=D.sim.gear;const s0=D.sim.s;for(let k=0;k<120;k++)D.runFrame(1/60,{thr:0.3,brk:0,steer:0});o.ds=+(D.sim.s-s0).toFixed(2);
 X.placeSim(300,1.5,0);D.gameSetGear('R');X.updateHud(performance.now());const el=document.getElementById('g24Rev');o.rHud=!!el&&!el.hidden&&/R/.test(el.textContent);
 for(let k=0;k<90;k++)D.runFrame(1/60,{thr:0.5,brk:0,steer:0});o.back=+(D.sim.s-300).toFixed(2);X.placeSim(300,1.5,0);D.gameSetGear('D');X.updateHud(performance.now()+50);o.rHudOff=el.hidden;
 const html=document.documentElement.innerHTML;o.oldText=['停住按住煞車條也會自動排入','停住按住 ↓ 0.6 秒也會自動排入','停住時按住 ↓（煞車）0.6 秒自動排入','R 鈕（或停住按住煞車條）'].filter(t=>html.includes(t));D.openMenu();return o;});
 ok('autoR-off',A.gear==='D'&&A.ds>0.3,A);ok('autoR-hud',A.rHud&&A.back<-0.3&&A.rHudOff,A);ok('autoR-texts',A.oldText.length===0,A.oldText);}
if(want('cam')){const pc=await open(process.env.TF||'test.html',402,874,true);const C=await pc.evaluate(()=>{const D=window.__dojo,X=D.g24,o={};D.manual=true;
 for(const k of['okinawa','kyushu']){const i=D.LEVELS.findIndex(l=>l.key===k);D.openBrief(i);D.startLevel(i);for(let q=0;q<200&&D.state()!=='run';q++)D.runFrame(1/60,{thr:0,brk:1,steer:0});
  let t=0,bad=0,n=0,minClr=99,f0=X.G24C.n;while(t<150&&D.state()==='run'){D.runFrame(1/60,D.coachPolicy());t+=1/60;X.camUpd(1/60);if(Math.round(t*60)%3)continue;const cp=X.camera().position,q=X.locate(cp.x,cp.z,Math.max(0,D.sim.i-14));
   const lim=Math.max(4.4,Math.abs(D.sim.d)+1.2);n++;const clr=cp.y-X.terrY(q.s,q.d);minClr=Math.min(minClr,clr);if(Math.abs(q.d)>lim+0.4||clr<0.6)bad++;}
  o[k]={n,bad,minClr:+minClr.toFixed(2),fixes:X.G24C.n-f0};}
 // 路邊物件（畫面層 __v24props.near）：在車子和鏡頭中間放一棵樹，鏡頭要拉近到樹前面
 {const c=D.sim;X.G24C.pull=1;const cp0=X.camera().position.clone();for(let k=0;k<3;k++)X.camUpd(1/60);const cpa=X.camera().position;const mx=(c.x+cpa.x)/2,mz=(c.z+cpa.z)/2;const tree=[{x:mx,z:mz,r:0.6,y0:c.y-1,y1:c.y+12,k:'tree'}];
  const keep=window.__v24props;window.__v24props={ready:true,near:()=>tree};const d0=Math.hypot(cpa.x-c.x,cpa.z-c.z);for(let k=0;k<30;k++)X.camUpd(1/60);const cpb=X.camera().position;o.prop={d0:+d0.toFixed(2),d1:+Math.hypot(cpb.x-c.x,cpb.z-c.z).toFixed(2),toTree:+Math.hypot(mx-c.x,mz-c.z).toFixed(2)};window.__v24props=keep;for(let k=0;k<5;k++)X.camUpd(1/60);}
 // 人為把鏡頭放進山坡裡：要被拉回道路上方
 const cp=X.camera().position,p=D.posAt(D.sim.s-8,9);cp.set(p.x,p.y-2,p.z);X.G24C.k=0;X.G24C.up=0;const g=window.__dojo.g24;for(let k=0;k<40;k++){g.camUpd(1/60);}const q=X.locate(cp.x,cp.z,Math.max(0,D.sim.i-14));o.forced={d:+q.d.toFixed(2),clr:+(cp.y-X.terrY(q.s,q.d)).toFixed(2)};D.openMenu();return o;});
 ok('cam-noClip',C.okinawa.bad===0&&C.kyushu.bad===0&&C.okinawa.fixes>0,C);ok('cam-propsPullIn',C.prop.d1<C.prop.toTree-0.5,C.prop);await pc.close();}
if(want('body')){const B=await ev(()=>{const D=window.__dojo,X=D.g24,o={};const i=D.LEVELS.findIndex(l=>l.key==='pad');D.openBrief(i);D.startLevel(i);for(let q=0;q<200&&D.state()!=='run';q++)D.runFrame(1/60,{thr:0,brk:0,steer:0});
 X.placeSim(150,0,45/3.6,0);const c=D.sim;let now=performance.now(),mx=[0,0,0];const B=X.car().userData.body;
 for(let k=0;k<400;k++){if(k%40===0){c.r=2.2;c.hitVn=6;c.hitKind='snow';}D.runFrame(1/60,{thr:1,brk:0,steer:k%120<60?1:-1});X.susp.hv+=0.8;X.susp.pv+=0.6;now+=16.7;X.carVis(1/60,now);mx=[Math.max(mx[0],Math.abs(B.position.y-0.5)),Math.max(mx[1],Math.abs(B.rotation.x)),Math.max(mx[2],Math.abs(B.rotation.z))];}
 o.max=mx.map(v=>+v.toFixed(3));D.openMenu();return o;});ok('body-onWheels',B.max[0]<=0.081&&B.max[1]<=0.106&&B.max[2]<=0.106,B);}
if(want('dent')){   // v24.2：護欄法向 20 km/h 以上才算撞上 → 角度 0.5 改 0.6
const R=await ev(()=>{const D=window.__dojo,X=D.g24,o={};const i=D.LEVELS.findIndex(l=>l.key==='bridge');D.openBrief(i);D.startLevel(i);let sB=null;for(let s=50;s<1500;s+=5){const w=X.wallAt(s,4.2);if(w&&w.kind==='rail'){sB=s+30;break;}}
 let got=null;window.__v24rail.on((t,e)=>{if(t==='dent')got=e;});X.placeSim(sB,1.5,40/3.6,0.6);let tm=0;while(tm<4&&D.state()==='run'){D.runFrame(1/60,{thr:0.15,brk:0,steer:0});tm+=1/60;}tm=0;while(tm<3&&D.state()!=='result'){D.runFrame(1/60,{thr:0,brk:0,steer:0});tm+=1/60;}
 const r=D.lastResult();o.dent=got;o.breaks=window.__v24rail.list().length;o.title=r&&r.title;o.speed=r&&r.stats&&r.stats[0];D.openMenu();return o;});
 ok('rail-dentBelowBreak',R.dent&&R.dent.dent&&R.dent.impactKmh>=12&&R.dent.impactKmh<25&&R.breaks===0,R);ok('result-impactSpeed',R.speed&&/^時速$/.test(R.speed[0])&&parseInt(R.speed[1])>=35,R.speed);}
if(want('tail')){const T=await ev(()=>{const D=window.__dojo,X=D.g24,o={};for(const sea of['summer','winter']){try{D.g19SeasonSet(sea==='summer'?'other':'winter');}catch(e){}const i=D.LEVELS.findIndex(l=>l.key==='endless');D.openBrief(i);D.startLevel(i);for(let q=0;q<200&&D.state()!=='run';q++)D.runFrame(1/60,{thr:0,brk:1,steer:0});
  let t=0,seen=null,behind=0,stopG=null;const rear=X.G24.rear.length,TT=X.G24T;
  while(t<120&&D.state()==='run'){const tl=TT.car&&TT.car.active;const f=D.coachPolicy();if(tl&&seen!=null&&t>seen+8){f.thr=0;f.brk=1;}D.runFrame(1/60,f);t+=1/60;
   if(tl){if(seen==null)seen=+t.toFixed(1);const g=D.sim.s-D.car().userData.dims.len/2-TT.car.s-TT.car.half;if(g>0&&g<120)behind++;if(stopG==null&&TT.car.v<0.05&&D.sim.speed<0.1&&g>-1&&g<60)stopG=+g.toFixed(2);}}
  o[sea]={sum:!!X.lv()._sum23,seen,behind,stopG,rear:X.G24.rear.length-rear,acc:(X.st()||{}).acc||0,state:D.state()};}D.openMenu();return o;});
 ok('endless-tailTraffic',['summer','winter'].every(k=>T[k].seen!=null&&T[k].behind>60&&T[k].stopG!=null&&T[k].stopG>=1.0&&T[k].rear===0&&T[k].acc===0),T);}
if(want('snowbtn')){const S=await ev(()=>{const D=window.__dojo,X=D.g24,o={};for(const k of['okinawa','city','rain','mtnsnow','start']){const j=D.LEVELS.findIndex(l=>l.key===k);D.openBrief(j);D.startLevel(j);D.runFrame(1/60,{thr:0,brk:1,steer:0});X.updateHud(performance.now()+100);o[k]=!document.getElementById('tSnow').hidden;}D.openMenu();return o;});
 ok('snowBtn-nonSnowHidden',!S.okinawa&&!S.city&&!S.rain&&S.mtnsnow&&S.start,S);}
// [1.4-OPT] 修偶爾誤報：① 這段原本沒有自己設 manual，靠前面的段落留下 manual=true；單獨跑（ONLY=spec）時遊戲迴圈會在等待時繼續開車、減速，量到的不是設定的狀態。
//   ② 只量 6×70 ms：怠速轉速抖動（慢慢飄的亂數）、油電引擎熄火淡出都比這長，同一台車每次 hf 差很多（例：0.52～0.85）→ 改成 16×70 ms。
//   ③ 換車重建音訊節點時，舊的 eg 沒有從分析器拔掉。
//   ④ [1.3-CARS] 兩台未來概念車（流星 ryusei、北辰 hokushin）是電動車、沒有引擎：這裡量的 eg 是引擎聲那一條，它們量到 −70～−140 dB（等於靜音），
//      兩台讀起來一模一樣、音量也比其他車小 40 dB 以上，三項引擎聲檢查（phoneBand、loudnessBalanced、allDistinct）對它們沒有意義，所以不算；也因此車數仍是 12。
if(want('spec')){const SP=await ev(async()=>{const D=window.__dojo,X=D.g24,wait=t=>new Promise(r=>setTimeout(r,t));D.manual=true;const i=D.LEVELS.findIndex(l=>l.key==='free');D.openBrief(i);D.startLevel(i);D.initAudio();if(!D.audio.on)D.initAudio();await wait(300);const ctx=D.audio.ctx,o={st:ctx.state};
 const an=ctx.createAnalyser();an.fftSize=4096;an.smoothingTimeConstant=0.6;let P=X.FXA.parts;P.eg.connect(an);const buf=new Float32Array(an.frequencyBinCount);
 const meas=async()=>{const bw=ctx.sampleRate/an.fftSize;let e=0,eh=0,cen=0;for(let n=0;n<16;n++){an.getFloatFrequencyData(buf);for(let k=1;k<buf.length;k++){const f=k*bw;if(f>6000)break;const p=Math.pow(10,buf[k]/10);e+=p;if(f>300){eh+=p;cen+=p*f;}}await wait(70);}return{hf:+(eh/e).toFixed(3),cen:Math.round(cen/Math.max(eh,1e-30)),dbh:+(10*Math.log10(eh/6+1e-20)).toFixed(1)};};
 const step=async(n,f)=>{for(let k=0;k<n;k++){D.runFrame(1/60,f);if(k%6===0)D.updateAudioNow();}D.updateAudioNow();await wait(450);D.updateAudioNow();await wait(150);};
 for(const k of['warmup',...Object.keys(X.G24_CARX).filter(k=>!['ryusei','hokushin','ev15','rs15o'].includes(k))]){X.setCar(k==='warmup'?'yaris':k);if(X.FXA.parts!==P){try{P.eg.disconnect(an);}catch(_){}P=X.FXA.parts;P.eg.connect(an);}for(let q=0;q<30&&D.state()!=='run';q++)D.runFrame(1/60,{thr:0,brk:0,steer:0});
  X.placeSim(300,1.5,0);D.sim.gear='D';await step(60,{thr:0,brk:0,steer:0});const idle=await meas();X.placeSim(300,1.5,50/3.6);D.sim.gear='D';await step(40,{thr:0.5,brk:0,steer:0});const m50=await meas();if(k!=='warmup')o[k]={idle,m50};}
 D.openMenu();return o;});
 const cars=Object.keys(SP).filter(k=>k!=='st');const db=cars.map(k=>SP[k].m50.dbh).sort((a,b)=>a-b),med=db[db.length>>1];
 // [1.4-OPT] phoneBand 只檢查行駛中（時速 50、油門 0.5），不檢查怠速：1.3 使用者要求汽油引擎聲低一點（[1.3-SND]），怠速本來就以 300 Hz 以下為主（實測 0.1～0.45），這是設計不是 bug。
//   行駛中大型保母車（alphard）最低，實測 0.34～0.42；門檻 0.25＝至少四分之一的能量在手機喇叭放得出來的頻段，保留低音的設計又不會在手機上聽不到。怠速數值照樣列在輸出裡參考。
ok('spec-phoneBand',SP.st==='running'&&cars.length===19&&cars.every(k=>SP[k].m50.hf>=0.25),Object.fromEntries(cars.map(k=>[k,[SP[k].idle.hf,SP[k].m50.hf]])));   // [1.6.1] 多 5 台有引擎的新車：14→19（22 台扣掉 3 台電動車）；台數沒改的時候這項在合併版一定不過，不是不穩定
 ok('spec-loudnessBalanced',cars.every(k=>Math.abs(SP[k].m50.dbh-med)<=6),Object.fromEntries(cars.map(k=>[k,SP[k].m50.dbh])));
 let same=[];for(let a=0;a<cars.length;a++)for(let b=a+1;b<cars.length;b++){const A=SP[cars[a]],B=SP[cars[b]];const dC=Math.max(Math.abs(A.idle.cen-B.idle.cen),Math.abs(A.m50.cen-B.m50.cen)),dH=Math.max(Math.abs(A.idle.hf-B.idle.hf),Math.abs(A.m50.hf-B.m50.hf));if(dC<20&&dH<0.03)same.push(cars[a]+'='+cars[b]);}
 ok('spec-allDistinct',same.length===0,{same,cen:Object.fromEntries(cars.map(k=>[k,[SP[k].idle.cen,SP[k].m50.cen]]))});}

// [1.9.2] 暖身多一輪（開 6 次、從第 3 次以後不能再多）：有幾張全遊戲共用的貼圖（路面細紋、直式招牌…）第一次畫到才上傳，之後一直留著；第幾次才畫到不一定。
//   雲端實測 1.9.1 是 54、55、55…，1.9.2 是 53、54、55、55…，最後都停在 55／55／58／60，一張不差 → 只是晚一輪到，不是漏。真的每次換關多一張，後面 3 次一定抓得到
if(want('leak')){const LK=await ev(()=>{const D=window.__dojo,X=D.g24,o={};const R=X.renderer(),sc=X.scene(),cam=X.camera();for(const k of['city','rules','citysnow','okinawa']){const i=D.LEVELS.findIndex(l=>l.key===k);const out=[];
  for(let n=0;n<6;n++){D.openBrief(i);D.startLevel(i);for(let q=0;q<15;q++){D.runFrame(1/60,{thr:0.3,brk:0,steer:0});X.camUpd(1/60);X.carVis(1/60,performance.now()+q*16);R.render(sc,cam);}D.openMenu();R.render(sc,cam);out.push(R.info.memory.textures);}o[k]=out;}return o;});
 ok('leak-texturesFlat',Object.values(LK).every(a=>Math.max(...a.slice(3))<=a[2]),LK);}

ok('noPageErrors',errs.length===0,errs.slice(0,5));
await br.close();const pass=res.filter(x=>x[1]).length;console.log('SUMMARY',pass+'/'+res.length,'pass',res.filter(x=>!x[1]).map(x=>x[0]).join(','));})();
