// v16／v17：設定頁、分頁、暖身引導、三星與破紀錄、證書、震動
const {chromium}=require('playwright-core');const fs=require('fs');
const exe=require('../lib/env').exe;
const route=async pg=>{await pg.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(require('../lib/env').three,'utf8'),contentType:'application/javascript'}));await pg.route('https://fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));};
const TF=process.env.TF||'test.html',STUB=fs.readFileSync(__dirname+'/fxstub.js','utf8');
(async()=>{const br=await chromium.launch({executablePath:exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});const errs=[];const R={};
const open=async(vw,vh,mob,file)=>{const ctx=await br.newContext({viewport:{width:vw,height:vh},isMobile:!!mob,hasTouch:!!mob});const pm=await ctx.newPage();pm.on('pageerror',e=>errs.push(vw+':'+e.message));await pm.addInitScript(STUB);await route(pm);
 await pm.goto(require('../lib/env').http+process.cwd()+'/'+(file||TF),{timeout:240000,waitUntil:'domcontentloaded'});await pm.waitForFunction(()=>window.__dojo&&window.__dojo.gameSettingsOpen,null,{timeout:240000});await pm.waitForTimeout(1500);return[ctx,pm];};
// ---------- 手機：設定存讀、靈敏度、踏板對調、字級、暖身引導、分頁 ----------
{const[ctx,pm]=await open(390,844,true);
 R.settingsSave=await pm.evaluate(()=>{const D=window.__dojo;D.gameSettingsOpen();const set=(k,v)=>{const i=document.getElementById('gmS_'+k);i.value=v;i.dispatchEvent(new Event('input'));i.dispatchEvent(new Event('change'));};
  set('volMaster',0.5);set('volEngine',0.4);set('volSfx',0.3);set('volVoice',0.7);set('steerSens',1.4);
  const seg=(k,v)=>document.querySelector('#gmSettings [data-gkey="'+k+'"] [data-v="'+v+'"]').click();seg('pedalSwap','on');seg('fontScale','l');seg('quality','low');seg('haptics','off');
  D.gameSettingsClose();const s=JSON.parse(localStorage.getItem('snowdojo.settings'));return{stored:{volMaster:s.volMaster,volEngine:s.volEngine,volSfx:s.volSfx,volVoice:s.volVoice,steerSens:s.steerSens,pedalSwap:s.pedalSwap,fontScale:s.fontScale,quality:s.quality,haptics:s.haptics}};});
 await pm.reload({waitUntil:'domcontentloaded'});await pm.waitForFunction(()=>window.__dojo&&window.__dojo.gameSettingsOpen,null,{timeout:240000});await pm.waitForTimeout(1500);
 R.afterReload=await pm.evaluate(()=>{const D=window.__dojo,S=D.settings;D.gameSettingsOpen();const vals=['volMaster','volEngine','steerSens'].map(k=>k+'='+document.getElementById('gmS_'+k).value);
  const pressed=[...document.querySelectorAll('#gmSettings .gm-srow [aria-pressed="true"]')].map(b=>b.closest('.gm-srow').dataset.gkey+'='+b.dataset.v);D.gameSettingsClose();
  return{settings:{volMaster:S.volMaster,steerSens:S.steerSens,pedalSwap:S.pedalSwap,fontScale:S.fontScale,quality:S.quality},sliders:vals,pressed,qlLvl:D.QL.lvl,htmlClass:document.documentElement.className};});
 R.effects=await pm.evaluate(()=>{const D=window.__dojo,S=D.settings,o={};D.manual=true;D.startLevel(1);D.hud();
  // 靈敏度
  D.touch.steerOn=true;D.touch.steer=0.4;S.steerSens=1;const s1=D.readInput().steer;S.steerSens=1.4;const s14=D.readInput().steer;S.steerSens=0.6;const s06=D.readInput().steer;D.touch.steerOn=false;D.touch.steer=0;S.steerSens=1;o.steer={'×1.0':s1,'×1.4':+s14.toFixed(3),'×0.6':+s06.toFixed(3)};
  // 踏板對調：位置與按下的效果
  const b=document.getElementById('pBrk').getBoundingClientRect(),g=document.getElementById('pGas').getBoundingClientRect();o.pedalSwapOn={brakeX:Math.round(b.left),gasX:Math.round(g.left),gasLeftOfBrake:g.left<b.left};
  const pb=document.getElementById('pBrk');pb.dispatchEvent(new PointerEvent('pointerdown',{pointerId:7,pointerType:'touch',clientX:b.left+b.width/2,clientY:b.top+15,bubbles:true}));o.pressBrakeGivesBrake=D.touch.brk;pb.dispatchEvent(new PointerEvent('pointerup',{pointerId:7,pointerType:'touch',clientX:b.left+b.width/2,clientY:b.top+15,bubbles:true}));
  // 字級
  D.coachSayK('前方彎道：直線上先降到 30','warn');const fsL=getComputedStyle(document.getElementById('coach')).fontSize;S.fontScale='std';document.documentElement.classList.remove('gm-fs-l');const fsStd=getComputedStyle(document.getElementById('coach')).fontSize;
  document.documentElement.classList.add('gm-fs-xl');const fsXL=getComputedStyle(document.getElementById('coach')).fontSize;document.documentElement.classList.remove('gm-fs-xl');
  const minFine=Math.min(...[...document.querySelectorAll('#menu .fine,#gmSettings .fine')].map(e=>parseFloat(getComputedStyle(e).fontSize)));o.font={coachStd:fsStd,coachL:fsL,coachXL:fsXL,minFineMenu:minFine};
  // 音量欄位（FX17 讀）＋遊戲音效主增益
  o.volFields={volMaster:S.volMaster,volEngine:S.volEngine,volSfx:S.volSfx,volVoice:S.volVoice};
  S.pedalSwap='off';return o;});
 R.audioGain=await pm.evaluate(async()=>{const D=window.__dojo;document.getElementById('bSound').click();await new Promise(r=>setTimeout(r,300));D.hud&&0;const a=window.__dojo;return 'see desktop';});
 // 暖身引導
 R.tutorial=await pm.evaluate(()=>{const D=window.__dojo,o=[];D.manual=true;window.__fx.length=0;D.startTutorial();D.tutTick();const cur=()=>[...document.querySelectorAll('.gm-tutfocus')].map(e=>e.id).join(',')+' finger:'+(document.getElementById('gmFinger')||{}).className;
  o.push('step1 '+cur());D.sim.speed=6.2;D.tutTick();o.push('step2 '+cur());D.sim.steer=0.7;D.tutTick();D.sim.steer=-0.7;D.tutTick();o.push('step3 '+cur());D.sim.speed=0;D.sim.brk=0.6;D.tutTick();o.push('done '+cur());return{steps:o,sfx:window.__fx.filter(x=>x.startsWith('sfx:ok')).length};});
 // 分頁與直向首頁高度
 R.tabs=await pm.evaluate(async()=>{const D=window.__dojo;D.openMenu();const o={};for(const t of['home','levels','guide','check']){D.gameMenuTab(t);await new Promise(r=>setTimeout(r,50));const m=document.getElementById('menu');o[t]={shown:[...document.querySelectorAll('#menu .gm-pane')].filter(p=>!p.hidden).map(p=>p.dataset.p).join(','),screens:+(m.scrollHeight/innerHeight).toFixed(2)};}
  D.gameMenuTab('settings');o.settingsOpens=!(document.getElementById('gmPane_settings')||{hidden:true}).hidden||!document.getElementById('gmSettings').hidden;   // v26：設定是一般分頁
  D.gameSettingsClose();D.gameMenuTab('home');
  const tb=[...document.querySelectorAll('#gmTabs button')].map(b=>{const r=b.getBoundingClientRect();return Math.round(r.width)+'x'+Math.round(r.height);});o.tabSizes=tb;o.guideHasQuiz=!!document.querySelector('#gmPane_guide .g19-qlinks .btn');o.levelsHasQuiz=!!document.querySelector('#gmPane_levels .gm-lvgrp[data-g="quiz"]');o.guideHasBook=!!document.querySelector('#gmPane_guide #gmBookBtn');return o;});
 await ctx.close();}
// ---------- 桌機：三星與破紀錄、證書、震動、重置 ----------
{const[ctx,pg]=await open(1280,760,false);
 R.stars=await pg.evaluate(()=>{const D=window.__dojo,L=k=>D.LEVELS.find(l=>l.key===k);const o=[];const u=(k,g,t,title)=>{const r=D.gameRecUpdate(L(k),{grade:g,title:title||''},t);return k+' '+g+(t?' '+t+'s':'')+(title?' '+title:'')+' → ★'+r.stars+(r.isRecord?' 破紀錄:'+r.why.join('/'):'')+(r.first?' 首次':'')+' best='+JSON.stringify(r.rec);};
  o.push(u('start','B',50));o.push(u('start','A',60));o.push(u('start','A',55));o.push(u('start','B',40));o.push(u('start','X',30));
  o.push(u('judge','B',0,'出發前的判斷：冬季：9／13 題'));o.push(u('judge','A',0,'出發前的判斷：冬季：12／13 題'));o.push(u('karuizawa','A',300));
  const best=D.best();return{log:o,oldFormatKept:typeof best.start,bestKeys:Object.keys(best)};});
 R.resultPage=await pg.evaluate(async()=>{const D=window.__dojo;D.manual=true;window.__fx.length=0;window.__vib.length=0;D.settings.haptics='on';D.startLevel(D.LEVELS.findIndex(l=>l.key==='abs'));
  for(let i=0;i<3000&&D.state()==='run';i++)D.runFrame(1/60,D.coachPolicy());await new Promise(r=>setTimeout(r,800));
  return{state:D.state(),stars:(document.querySelector('#gmRsStars .gm-st')||{}).textContent,record:(document.querySelector('#gmRsStars .gm-record,#gmRsStars .gm-first')||{}).textContent,best:(document.querySelector('#gmRsStars .gm-rsbest')||{}).textContent,fx:window.__fx.slice(),vib:window.__vib.slice(0,6),hapticLast:D.GHAPT.last,hapticN:D.GHAPT.n};});
 R.haptic=await pg.evaluate(()=>{const D=window.__dojo;window.__vib.length=0;D.settings.haptics='on';const a=D.gameHaptic('impact');D.settings.haptics='off';const b=D.gameHaptic('impact');D.settings.haptics='on';return{onCalled:a,offCalled:b,vib:window.__vib};});
 R.cert=await pg.evaluate(()=>{const D=window.__dojo,B=D.best();const o={};for(const k of['rules','hwy','city','park','rain','start','abs','cross','over'])delete B[k];o.locked={basic:D.gameCertUnlocked('basic').missing.map(l=>l.name),snow:D.gameCertUnlocked('snow').missing.map(l=>l.name)};
  // v19：雪地證書＝原本的條件（起步、ABS、路口鏡面冰、甩尾全 A）；交通規則移到「日本自駕基礎」證書
  B.rules='A';B.start='A';B.abs='A';B.cross='B';B.over='A';o.oneB={ok:D.gameCertUnlocked('snow').ok,missing:D.gameCertUnlocked('snow').missing.map(l=>l.name)};B.cross='A';o.allA=D.gameCertUnlocked('snow').ok;o.basicStillLocked=!D.gameCertUnlocked('basic').ok;
  D.openMenu();D.gameCertOpen('snow');document.getElementById('gmCertName').value='小明';document.getElementById('gmCertMake').click();const cv=document.querySelector('#gmCert canvas');
  const btns=[...document.querySelectorAll('#gmCert .actions button')].map(b=>b.textContent+(b.hidden?'(隱藏)':''));const call=window.__fx.find(x=>x.startsWith('cert:'));const data=call?JSON.parse(call.slice(5)):null;
  o.canvas=cv?cv.width+'x'+cv.height:null;o.buttons=btns;o.data=data&&{name:data.name,title:data.title,kind:data.kind,levels:data.levels.map(l=>l.label+':'+l.grade+':'+l.stars),total:data.total,version:data.version};o.nameStored=localStorage.getItem('snowdojo.certName');return o;});
 R.reset=await pg.evaluate(async()=>{const D=window.__dojo;const b0=Object.keys(D.best()).length;D.gameSettingsOpen('data');const btn=document.getElementById('gmReset');btn.click();const afterFirst=Object.keys(D.best()).length,label=btn.textContent;btn.click();
  const afterSecond=Object.keys(D.best()).length;D.gameSettingsClose();return{before:b0,afterFirstClick:afterFirst,firstLabel:label,afterSecondClick:afterSecond,doneCleared:localStorage.getItem('snowdojo.done')};});
 R.a11y=await pg.evaluate(()=>({lang:document.documentElement.lang,coachLive:document.getElementById('coach').getAttribute('aria-live'),version:window.__dojo.GAME_VERSION}));
 R.pauseLabels=await pg.evaluate(()=>{const D=window.__dojo;D.startLevel(1);D.pause();const t=[...document.querySelectorAll('#pause button')].map(b=>b.textContent).filter(x=>/：|設定|視角/.test(x));D.resume();return t;});
 await ctx.close();}
// ---------- 首次：1.8 起同意後直接開車，拿法＝當下方向（testC） ----------
{const[ctx,pm]=await open(390,844,true,'testC.html');R.hold=await pm.evaluate(async()=>{document.getElementById('gmConsentOK').click();await new Promise(r=>setTimeout(r,700));const h=document.getElementById('gmHold');const shown=!!h;
  return{askedAfterConsent:shown,saved:window.__dojo.settings.holdPref,state:window.__dojo.state()};});await ctx.close();}
for(const k in R)console.log(k.padEnd(13),JSON.stringify(R[k]));console.log('errs',errs);
// 其他幾段只印資料；「第一次開」這段有判斷（1.8）
const H=R.hold,okH=!H.askedAfterConsent&&H.saved==='portrait'&&H.state==='run';console.log((okH?'PASS':'FAIL')+' 同意後直接開車、不問拿法、拿法＝直拿');console.log('SUMMARY t28 hold '+(okH?'1/1 PASS':'0/1 FAIL'));await br.close();process.exitCode=okH?0:1;})();
