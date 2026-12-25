// [1.3-QTIP] 畫質與流暢度：預設對應、舊存檔相容、設定頁版面、設定分頁快捷、現在的狀態（每秒張數實測）、提示條次數與時機、「調整」流程、位置不蓋駕駛資訊、英文
// 用法：cd tools/work && flock /home/claude/wk/chromium.lock node ../suites/tqtip13.js     （TF=en_test.html 跑英文頁；ONLY=map,save,ui,hint,pos 只跑部分）
const {chromium}=require('playwright-core');const fs=require('fs');const env=require('../lib/env');
const TF=process.env.TF||'test.html',STUB=fs.readFileSync(__dirname+'/fxstub.js','utf8');const EN=/^en/.test(TF);
const ONLY=(process.env.ONLY||'map,save,ui,hint,pos').split(',');
const OKW=JSON.parse(fs.readFileSync(__dirname+'/l10n_ok.json','utf8')).sort((a,b)=>b.length-a.length);
const BASE={agreed:'2026-10-21.1',region:'tw',holdPref:'portrait',season:'winter',tires:'stud'};
const INIT0="try{for(const k of['lpTip','lpHint','tabhint','rotHint','tut'])localStorage.setItem('snowdojo.'+k,'1');}catch(e){}";
let pass=0,fail=0;const ok=(name,c,info)=>{if(c)pass++;else fail++;console.log((c?'PASS ':'FAIL ')+name+(info!==undefined?'  '+JSON.stringify(info):''));};
(async()=>{const br=await chromium.launch({executablePath:env.exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
 // seed：第一次載入時寫進 localStorage 的內容（重新整理不再覆寫）
 const open=async(vw,vh,seed,extra)=>{const ctx=await br.newContext({viewport:{width:vw,height:vh},isMobile:true,hasTouch:true});const pm=await ctx.newPage();pm.on('pageerror',e=>errs.push(vw+':'+e.message));
  const S=JSON.stringify(seed||{'snowdojo.settings':JSON.stringify(Object.assign({},BASE,{holdPref:vw>vh?'landscape':'portrait'}))});
  await pm.addInitScript(STUB);await pm.addInitScript(`if(!sessionStorage.getItem('__seed')){sessionStorage.setItem('__seed','1');try{const S=${S};for(const k in S)localStorage.setItem(k,S[k]);}catch(e){}}`+INIT0+(extra||''));
  await pm.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(env.three,'utf8'),contentType:'application/javascript'}));await pm.route('https://fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));
  await pm.goto(require('../lib/env').http+env.WORK+'/'+TF,{timeout:240000,waitUntil:'domcontentloaded'});await pm.waitForFunction(()=>window.__dojo&&window.__dojo.qtipCur&&window.__dojo.gameSettingsOpen,null,{timeout:240000});await pm.waitForTimeout(1200);
  await pm.evaluate(()=>{window.__dojo.QL.sample=()=>{};});return[ctx,pm];};
 const leak=async(pm,name,sel)=>{if(!EN)return;await pm.waitForTimeout(400);const o=await pm.evaluate(([sel,okw])=>{const H=/[㐀-鿿]/;const strip=t=>{for(const w of okw)t=t.split(w).join('');return t;};const out=[];
  for(const r of document.querySelectorAll(sel)){const w=document.createTreeWalker(r,NodeFilter.SHOW_TEXT);let n;while((n=w.nextNode()))if(H.test(strip(n.nodeValue))&&n.parentElement&&n.parentElement.getClientRects().length)out.push(n.nodeValue.trim().slice(0,40));
   for(const e of r.querySelectorAll('[aria-label]'))if(H.test(strip(e.getAttribute('aria-label'))))out.push('aria:'+e.getAttribute('aria-label'));}return out;},[sel,OKW]);ok('EN '+name+' 沒有中文',!o.length,o.slice(0,6));};
 const saved=pm=>pm.evaluate(()=>{try{return JSON.parse(localStorage.getItem('snowdojo.settings')||'{}');}catch(e){return {};}});
 // ---------- 預設對應 ----------
 if(ONLY.includes('map')){const[ctx,pm]=await open(393,852);
  const r=await pm.evaluate(async()=>{const D=window.__dojo,S=D.settings,w=t=>new Promise(r=>setTimeout(r,t)),o={};o.def=[D.qtipCur(),S.hq,S.quality||'auto',S.fpsCap,S.lowpower];o.best=D.qtipBestHq();
   D.gameSettingsOpen('perf');await w(300);const pick=async v=>{document.querySelector('#gmSec_perf .qt-pb[data-v="'+v+'"]').click();await w(150);const ss=JSON.parse(localStorage.getItem('snowdojo.settings'));
    return{cur:D.qtipCur(),hq:S.hq,q:S.quality,f:S.fpsCap,lp:S.lowpower,savedHq:ss.hq,checked:[...document.querySelectorAll('#gmSec_perf .qt-pb')].filter(b=>b.getAttribute('aria-checked')==='true').map(b=>b.dataset.v).join()};};
   o.fast=await pick('fast');o.best2=await pick('best');o.bal=await pick('bal');
   // 省電是獨立開關：打開不影響預設
   document.querySelector('#gmSec_perf [data-set="lowpower"] [data-v="on"]').click();await w(150);o.lpOn=[D.qtipCur(),S.lowpower];document.querySelector('#gmSec_perf [data-set="lowpower"] [data-v="off"]').click();await w(100);
   // 進階改了（解析度與雪花量鎖「低」）→ 自訂；再點預設 → 換回
   const adv=document.getElementById('qtAdv');adv.open=true;await w(100);document.querySelector('#gmSec_perf [data-gkey="quality"] [data-v="low"]').click();await w(150);
   o.custom=[D.qtipCur(),S.quality,!document.querySelector('#gmSec_perf .qt-custom').hidden,[...document.querySelectorAll('#gmSec_perf .qt-pb')].some(b=>b.classList.contains('on'))];
   await pick('fast');o.back=[D.qtipCur(),S.quality];await pick('bal');
   D.gameSettingsClose();return o;});
  ok('M1 出廠預設＝平衡（全自動）',r.def[0]==='bal'&&r.def[1]==='auto'&&r.def[2]==='auto'&&r.def[3]==='auto',r.def);
  ok('M2 流暢優先＝畫質標準＋其他自動，已存檔',r.fast.cur==='fast'&&r.fast.hq==='off'&&r.fast.q==='auto'&&r.fast.f==='auto'&&r.fast.savedHq==='off'&&r.fast.checked==='fast',r.fast);
  ok('M3 畫面優先＝依機型上限',r.best2.cur==='best'&&r.best2.hq===r.best&&['on','ultra'].includes(r.best)&&r.best2.q==='auto',{best:r.best,r:r.best2});
  ok('M4 平衡＝全自動',r.bal.cur==='bal'&&r.bal.hq==='auto'&&r.bal.q==='auto'&&r.bal.f==='auto',r.bal);
  ok('M5 省電是獨立開關（不改預設）',r.lpOn[0]==='bal'&&r.lpOn[1]==='on',r.lpOn);
  ok('M6 進階改了 → 自訂（有說明、三個都不選）',r.custom[0]==='custom'&&r.custom[1]==='low'&&r.custom[2]&&!r.custom[3],r.custom);
  ok('M7 再點預設會換回（流暢度回自動）',r.back[0]==='fast'&&r.back[1]==='auto',r.back);
  await ctx.close();}
 // ---------- 舊存檔相容：開設定頁不改任何值 ----------
 if(ONLY.includes('save')){const cases=[['hq off',{hq:'off'},'fast'],['hq auto＋流暢度低',{hq:'auto',quality:'low'},'custom'],['hq on',{hq:'on'},'best?'],['hq ultra',{hq:'ultra'},'best?'],
   ['畫面更新 30',{fpsCap:'30'},'custom'],['省電開',{lowpower:'on'},'bal'],['流暢度高＋省電',{quality:'high',lowpower:'on',hq:'off'},'custom'],['沒有 hq（舊版）',{},'bal']];
  for(const[nm,st,want]of cases){const seed={'snowdojo.settings':JSON.stringify(Object.assign({},BASE,st))};const[ctx,pm]=await open(393,852,seed);
   const r=await pm.evaluate(async st=>{const D=window.__dojo,S=D.settings,w=t=>new Promise(r=>setTimeout(r,t));const before=JSON.stringify(Object.keys(st).map(k=>[k,S[k]]));
    D.gameMenuTab('settings');await w(300);const pane=[...document.querySelectorAll('.qt-u26 .u26-onoff button')].filter(b=>b.getAttribute('aria-pressed')==='true').map(b=>b.dataset.v).join();
    D.gameSettingsOpen('perf');await w(300);const chk=[...document.querySelectorAll('#gmSec_perf .qt-pb')].filter(b=>b.classList.contains('on')).map(b=>b.dataset.v).join();const cu=!document.querySelector('#gmSec_perf .qt-custom').hidden;
    D.gameSettingsClose();await w(200);const after=JSON.stringify(Object.keys(st).map(k=>[k,S[k]]));const ss=JSON.parse(localStorage.getItem('snowdojo.settings'));
    return{cur:D.qtipCur(),best:D.qtipBestHq(),chk,cu,pane,same:before===after,savedSame:Object.keys(st).every(k=>ss[k]===st[k]),before,after};},st);
   const w2=want==='best?'?(r.best===st.hq?'best':'custom'):want;
   ok('S 舊存檔「'+nm+'」→ '+w2+'，設定不變',r.cur===w2&&r.same&&r.savedSame&&(w2==='custom'?r.cu&&!r.chk&&!r.pane:r.chk===w2&&r.pane===w2&&!r.cu),r);await ctx.close();}
  // 更舊的 snowdojo.hq＝on（沒有 settings.hq）照原本的沿用規則變成高畫質
  {const seed={'snowdojo.settings':JSON.stringify(BASE),'snowdojo.hq':'on'};const[ctx,pm]=await open(393,852,seed);const r=await pm.evaluate(()=>({hq:window.__dojo.settings.hq,cur:window.__dojo.qtipCur(),best:window.__dojo.qtipBestHq()}));
   ok('S 舊 snowdojo.hq＝on 照舊沿用',r.hq==='on'&&r.cur===(r.best==='on'?'best':'custom'),r);await ctx.close();}}
 // ---------- 設定頁版面、設定分頁快捷、現在的狀態 ----------
 if(ONLY.includes('ui')){for(const[vw,vh]of[[393,852],[852,393]]){const[ctx,pm]=await open(vw,vh);const tag=vw<vh?'直':'橫';
   const r=await pm.evaluate(async()=>{const D=window.__dojo,w=t=>new Promise(r=>setTimeout(r,t)),$=id=>document.getElementById(id),o={};
    D.gameSettingsOpen('perf');await w(400);const el=$('gmSettings');o.first=el.querySelector('.gm-sbody').firstElementChild.id;o.chip=el.querySelector('.gm-schips').firstElementChild.textContent;
    o.perfTop=Math.round($('gmSec_perf').getBoundingClientRect().top-el.querySelector('.gm-sbody').getBoundingClientRect().top+0);
    const inS=(sel,host)=>{const n=document.querySelector(sel);return !!n&&!!n.closest(host);};
    o.lp=inS('#gmSettings [data-set="lowpower"]','#qtLpHost');o.hq=inS('#hqRow','#qtAdv');o.q=inS('#gmSettings [data-gkey="quality"]','#qtAdv');o.fps=inS('#fpsCapSet','#qtAdv');
    o.qlab=document.querySelector('#gmSettings [data-gkey="quality"] label').textContent;o.viewHas=!!$('gmSec_view').querySelector('#hqRow,[data-gkey="quality"],[data-set="lowpower"],#fpsCapSet');
    o.state=[...document.querySelectorAll('#qtState dt')].map(e=>e.textContent);
    o.wide=Math.round(el.querySelector('.sheet').scrollWidth-el.querySelector('.sheet').clientWidth);o.docW=document.documentElement.scrollWidth-innerWidth;
    o.tgt=Math.min(...[...document.querySelectorAll('#gmSec_perf .qt-pb')].map(b=>b.getBoundingClientRect().height));
    D.gameSettingsClose();await w(200);D.gameSettingsOpen('view');await w(300);o.again=!!document.querySelector('#qtLpHost [data-set="lowpower"]')&&!!document.querySelector('#qtAdv #fpsCapSet');D.gameSettingsClose();
    // 設定分頁快捷
    D.gameMenuTab('settings');await w(400);const g=document.querySelector('#gmPane_settings .qt-u26');o.pane=!!g&&g.getBoundingClientRect().height>0;
    o.paneTgt=g?Math.min(...[...g.querySelectorAll('.u26-onoff button')].map(b=>b.getBoundingClientRect().height)):0;
    g.querySelector('.u26-onoff button[data-v="fast"]').click();await w(150);o.paneFast=[D.qtipCur(),D.settings.hq];g.querySelector('.u26-onoff button[data-v="bal"]').click();await w(100);
    g.querySelector('.u26-link').click();await w(500);o.link=!$('gmSettings').hidden&&Math.abs($('gmSec_perf').getBoundingClientRect().top-el.querySelector('.gm-sbody').getBoundingClientRect().top)<60;D.gameSettingsClose();
    return o;});
   ok('U1'+tag+' 「畫質與流暢度」是設定頁第一區、第一個頁籤',r.first==='gmSec_perf'&&/畫質|Graphics/.test(r.chip),r);
   ok('U2'+tag+' 省電在這一區、畫質／解析度與雪花量／畫面更新在進階；「畫面」區不再有',r.lp&&r.hq&&r.q&&r.fps&&!r.viewHas&&r.again,r);
   ok('U3'+tag+' 「流暢度」改名',EN?/Resolution/.test(r.qlab):r.qlab==='解析度與雪花量',r.qlab);
   ok('U4'+tag+' 狀態：畫質、解析度與雪花量、每秒最多；還沒開車時沒有「剛剛開車」',r.state.length===3,r.state);
   ok('U5'+tag+' 設定頁沒有被撐寬、按鈕 ≥44',r.wide<=1&&r.docW<=0&&r.tgt>=44&&r.paneTgt>=44,{wide:r.wide,docW:r.docW,tgt:r.tgt,paneTgt:r.paneTgt});
   ok('U6'+tag+' 設定分頁快捷：可切換、連到這一區',r.pane&&r.paneFast[0]==='fast'&&r.paneFast[1]==='off'&&r.link,r);
   if(vw<vh){await pm.evaluate(()=>window.__dojo.gameSettingsOpen('perf'));await leak(pm,'設定頁「畫質與流暢度」','#gmSec_perf');await pm.evaluate(()=>window.__dojo.gameSettingsClose());
    await pm.evaluate(()=>window.__dojo.gameMenuTab('settings'));await leak(pm,'設定分頁快捷','#gmPane_settings .qt-u26');}
   // 每秒張數：真的跑幾秒、暫停後才出現，數字是量出來的
   if(vw<vh){const f=await pm.evaluate(async()=>{const D=window.__dojo,w=t=>new Promise(r=>setTimeout(r,t));D.manual=true;D.startLevel(D.LEVELS.findIndex(l=>l.key==='karuizawa'));let t=0;while(D.state()!=='run'&&t<10){D.runFrame(1/60,D.coachPolicy());t+=1/60;}
     D.manual=false;const n0=D.QTIP.fps;let k=0;const t0=performance.now();await new Promise(r=>{const f=()=>{k++;if(performance.now()-t0>4500)r();else requestAnimationFrame(f);};requestAnimationFrame(f);});const real=Math.round(k/((performance.now()-t0)/1000));
     document.getElementById('bPause').click();await w(600);D.gameSettingsOpen('perf');await w(300);const rows=[...document.querySelectorAll('#qtState dd')].map(e=>e.textContent);D.gameSettingsClose();return{n0,fps:D.QTIP.fps,real,rows};});
    ok('U7 開車 4.5 秒後暫停：「剛剛開車」出現、數字是實測',f.n0==null&&f.fps>0&&Math.abs(f.fps-f.real)<=Math.max(3,f.real*0.35)&&f.rows.length===4&&f.rows[3].includes(String(f.fps)),f);}
   await ctx.close();}}
 // ---------- 提示條：次數、時機、「調整」流程 ----------
 if(ONLY.includes('hint')){const[ctx,pm]=await open(393,852);
  const homeHint=()=>pm.evaluate(async()=>{const D=window.__dojo;D.openMenu();D.gameMenuTab('home');await new Promise(r=>setTimeout(r,1500));const b=document.querySelector('#gmPane_home .qt-bar');return b&&b.getBoundingClientRect().height>0?b.textContent:'';});
  ok('H1 第一次開 App（還沒練完一關）首頁沒有提示',!(await homeHint()));
  await pm.evaluate(()=>{const D=window.__dojo;D.manual=true;D.startLevel(D.LEVELS.findIndex(l=>l.key==='abs'));let t=0;while(D.state()!=='result'&&t<120){D.runFrame(1/60,D.coachPolicy());t+=1/60;}});
  await pm.waitForFunction(()=>!document.getElementById('result').hidden,null,{timeout:30000}).catch(()=>{});await pm.waitForTimeout(800);
  const t1=await homeHint();const s1=await pm.evaluate(()=>window.__dojo.qtipStore());
  ok('H2 練完一關回到首頁 → 提示一次（去調整／知道了）',!!t1&&s1.first===1&&s1.n===1,{t1,s1});
  const pos=await pm.evaluate(()=>{const b=document.querySelector('#gmPane_home .qt-bar').getBoundingClientRect(),n=document.querySelector('#gmPane_home .g19-next');const r=n?n.getBoundingClientRect():null;
   const btn=[...document.querySelectorAll('#gmPane_home .qt-bar button')].map(x=>Math.round(x.getBoundingClientRect().height));return{over:r?!(b.bottom<=r.top||b.top>=r.bottom):null,btn};});
  ok('H3 首頁提示不蓋「下一步」卡、按鈕 ≥44',pos.over===false&&Math.min(...pos.btn)>=44,pos);
  if(EN){await leak(pm,'首頁提示','#gmPane_home .qt-bar');}
  await pm.evaluate(()=>document.querySelector('#gmPane_home .qt-bar .qt-no').click());await pm.waitForTimeout(400);
  ok('H4 「知道了」關掉後再回首頁不再出現',!(await homeHint()));
  // 開車中自動降畫質 → 提示條（第 2 次）
  const drv=async()=>pm.evaluate(()=>{const D=window.__dojo;D.manual=true;D.startLevel(D.LEVELS.findIndex(l=>l.key==='karuizawa'));let t=0;while(D.state()!=='run'&&t<10){D.runFrame(1/60,D.coachPolicy());t+=1/60;}for(let i=0;i<120;i++)D.runFrame(1/60,D.coachPolicy());return D.state();});
  const drop=()=>pm.evaluate(async()=>{const D=window.__dojo;D.hqToast('已自動降低畫質');await new Promise(r=>setTimeout(r,400));const b=document.querySelector('.qt-bar.qt-drive'),t=document.getElementById('hqToast');
   return{bar:!!b&&b.getBoundingClientRect().height>0,text:b?b.textContent:'',toast:!!t&&t.style.opacity==='1',store:D.qtipStore()};});
  await drv();const d1=await drop();
  ok('H5 開車中自動降畫質 → 提示條取代原本小字（總共第 2 次）',d1.bar&&!d1.toast&&d1.store.n===2,d1);
  if(EN)await leak(pm,'開車中提示','.qt-bar.qt-drive');
  await pm.evaluate(()=>document.querySelector('.qt-bar.qt-drive .qt-no').click());await pm.waitForTimeout(400);
  const d2=await drop();ok('H6 同一次開 App 第二次降畫質 → 照原本小字（不再出提示條）',!d2.bar&&d2.toast,d2);
  // 重開 App：已滿 2 次 → 不再出現
  await pm.reload({waitUntil:'domcontentloaded'});await pm.waitForFunction(()=>window.__dojo&&window.__dojo.qtipCur,null,{timeout:240000});await pm.waitForTimeout(1200);await pm.evaluate(()=>{window.__dojo.QL.sample=()=>{};});
  await drv();const d3=await drop();ok('H7 重開 App 後（已滿 2 次）不再出提示條',!d3.bar&&d3.toast&&d3.store.n===2,d3);
  await ctx.close();
  // 「調整」流程：新玩家開車中第一次降畫質 → 調整 → 暫停＋設定頁「畫質與流暢度」；之後不再出現
  {const[ctx,pm]=await open(852,393);
   const r=await pm.evaluate(async()=>{const D=window.__dojo,w=t=>new Promise(r=>setTimeout(r,t)),$=id=>document.getElementById(id);D.manual=true;D.startLevel(D.LEVELS.findIndex(l=>l.key==='karuizawa'));let t=0;while(D.state()!=='run'&&t<10){D.runFrame(1/60,D.coachPolicy());t+=1/60;}
    // 流暢度自動降到低檔（QL 3）也算
    D.manual=false;D.QL.apply(3);await w(300);const b=document.querySelector('.qt-bar.qt-drive');const o={qlBar:!!b,tgt:b?Math.min(...[...b.querySelectorAll('button')].map(x=>Math.round(x.getBoundingClientRect().height))):0};D.QL.apply(0);D.manual=true;
    b.querySelector('.qt-go').click();await w(500);o.state=D.state();o.set=!$('gmSettings').hidden;const sb=$('gmSettings').querySelector('.gm-sbody');o.perfTop=Math.round($('gmSec_perf').getBoundingClientRect().top-sb.getBoundingClientRect().top);
    o.store=D.qtipStore();D.gameSettingsClose();await w(300);o.pauseBack=!$('pause').hidden;
    document.getElementById('psGo').click();await w(300);D.hqToast('已自動降低畫質');await w(300);o.after=!!document.querySelector('.qt-bar.qt-drive');return o;});
   ok('H8 解析度自動降到低檔也提示、按鈕 ≥44',r.qlBar&&r.tgt>=44,r);
   ok('H9 「調整」＝先暫停、再打開「畫質與流暢度」；關掉回暫停',r.state==='pause'&&r.set&&Math.abs(r.perfTop)<60&&r.pauseBack&&r.store.go===1,r);
   ok('H10 按過「調整」就不再出現',!r.after,r);await ctx.close();}
  // 自己選過預設也不再提示
  {const[ctx,pm]=await open(393,852);const r=await pm.evaluate(()=>{const D=window.__dojo;D.qtipSet('best');D.manual=true;D.startLevel(D.LEVELS.findIndex(l=>l.key==='karuizawa'));let t=0;while(D.state()!=='run'&&t<10){D.runFrame(1/60,D.coachPolicy());t+=1/60;}
    D.hqToast('已自動降低畫質');const o={bar:!!document.querySelector('.qt-bar.qt-drive'),store:D.qtipStore()};D.qtipSet('bal');return o;});
   ok('H11 自己選過預設就不再提示',!r.bar&&r.store.go===1,r);await ctx.close();}
  // [1.3-MERGE2] 舊的低階手機省電提示（「⋯」黃點＋教練一句）和開車中提示條，同一次開車只出一個（提示條優先）
  {const LOW="try{for(const k of['lpTip','lpHint'])localStorage.removeItem('snowdojo.'+k);Object.defineProperty(navigator,'hardwareConcurrency',{get:()=>4});}catch(e){}";
   const[ctx,pm]=await open(393,852,null,LOW);
   const r=await pm.evaluate(async()=>{const D=window.__dojo,w=t=>new Promise(r=>setTimeout(r,t)),m=()=>document.getElementById('m9moreBtn'),badge=()=>!!(m()&&m().classList.contains('gm-lpbadge'));
    const go=()=>{D.manual=true;D.startLevel(D.LEVELS.findIndex(l=>l.key==='karuizawa'));let t=0;while(D.state()!=='run'&&t<10){D.runFrame(1/60,D.coachPolicy());t+=1/60;}};const o={};
    // ① 先出提示條 → 這一趟不出黃點，也不記成看過
    go();D.qtipDrop(true);await w(9000);o.a={badge:badge(),lpHint:localStorage.getItem('snowdojo.lpHint'),drop:D.M13B.drop};D.qtipBarHide();
    // ② 下一趟：舊提示照常出現；之後提示條出現 → 黃點拿掉、教練那句收掉
    go();o.b0=D.M13B.drop;await w(9000);o.b1=badge();await w(300);const ce=document.getElementById('coach');o.coach1=ce.hidden?'':ce.textContent;
    D.qtipDrop(true);await w(100);o.b2={badge:badge(),coachHidden:ce.hidden||!/⋯|省電|ower sav/.test(ce.textContent),bar:!!document.querySelector('.qt-bar.qt-drive')};D.qtipBarHide();return o;});
   ok('H12 提示條先出 → 同一趟不出舊的「⋯」黃點（也不記成看過）',!r.a.badge&&r.a.lpHint!=='1'&&r.a.drop,r.a);
   ok('H13 下一趟舊提示照常；提示條後出 → 黃點拿掉、教練那句收掉',!r.b0&&r.b1&&r.b2.badge===false&&r.b2.coachHidden&&r.b2.bar,r);await ctx.close();}}
 // ---------- 開車中提示條不蓋駕駛資訊 ----------
 if(ONLY.includes('pos')){for(const[vw,vh]of[[393,852],[852,393],[375,667],[667,375]]){const[ctx,pm]=await open(vw,vh);
   const r=await pm.evaluate(async()=>{const D=window.__dojo;D.manual=true;D.startLevel(D.LEVELS.findIndex(l=>l.key==='karuizawa'));let t=0;while(D.state()!=='run'&&t<10){D.runFrame(1/60,D.coachPolicy());t+=1/60;}for(let i=0;i<300;i++)D.runFrame(1/60,D.coachPolicy());
    await new Promise(r=>setTimeout(r,300));D.qtipDrop(true);await new Promise(r=>setTimeout(r,300));const b=document.querySelector('.qt-bar.qt-drive').getBoundingClientRect();
    const hit=[];for(const sel of['#m9spd','.v23-rnav','#m9gear','#wheelpad','#pBrk','#pGas','#hud .hud-btns']){const e=document.querySelector(sel);if(!e)continue;const q=e.getBoundingClientRect();if(!q.width||getComputedStyle(e).visibility==='hidden'||e.hidden)continue;
     const ix=Math.min(b.right,q.right)-Math.max(b.left,q.left),iy=Math.min(b.bottom,q.bottom)-Math.max(b.top,q.top);if(ix>1&&iy>1)hit.push(sel+' '+Math.round(ix)+'x'+Math.round(iy));}
    return{hit,in:b.left>=0&&b.right<=innerWidth&&b.top>=0&&b.bottom<=innerHeight,b:[Math.round(b.left),Math.round(b.top),Math.round(b.width),Math.round(b.height)]};});
   ok('P '+vw+'x'+vh+' 開車中提示條不蓋速度、導航、檔位、方向盤、踏板、工具列',!r.hit.length&&r.in,r);await ctx.close();}}
 ok('沒有頁面錯誤',!errs.length,errs.slice(0,5));
 console.log('SUMMARY tqtip13 '+pass+'/'+(pass+fail)+(fail?' FAIL':' PASS'));await br.close();})();
