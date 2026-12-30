// 只在雲端模擬器自我測試時放進 App（SELFTEST=1 python3 mkapp.py 才會加）：自動走過主要畫面，結果用 console 印出來
// 第一階段（直拿）：免責同意 → 直接開車（拿法、季節已預設）→ 換季節 → 停進黃框看結果卡 → 首頁 → 暖身跳過 → 一關（教練自動駕駛跑完）→ 結果頁 → 設定頁
// 第二階段（workflow 把模擬器轉橫後重開 App）：檢查同意與進度有留下來、橫向畫面截圖
(function(){
 const SRV='http://127.0.0.1:8765';let srvOk=true;
 const post=(path)=>srvOk?fetch(SRV+path,{mode:'cors'}).then(r=>r.ok).catch(()=>{srvOk=false;return false}):Promise.resolve(false);
 const L=(...a)=>{const m='SELFTEST '+a.join(' ');console.log(m);post('/log?m='+encodeURIComponent(m))};
 window.addEventListener('error',e=>L('PAGEERR',e.message,e.filename?e.filename.split('/').pop():'',e.lineno||''));
 window.addEventListener('unhandledrejection',e=>L('PAGEERR','promise',String(e.reason&&e.reason.message||e.reason)));
 const W=ms=>new Promise(r=>setTimeout(r,ms));
 const shot=async(n,hold=4500)=>{await W(700);const done=await post('/shot?n='+encodeURIComponent(n));if(done){await W(400);return}L('SHOT',n);await W(hold)};
 const $=id=>document.getElementById(id);
 const vis=el=>!!el&&!el.hidden&&el.getClientRects().length>0&&getComputedStyle(el).visibility!=='hidden';
 const ok=(c,...a)=>L(c?'PASS':'FAIL',...a);
 // v24：App 宣告了英文，模擬器是英文系統時會自動顯示英文。先記下語言，再固定用中文跑下面的中文比對
 if(!localStorage.getItem('selftest_lang')){L('INFO','navigator.language',navigator.language,'ui',document.documentElement.lang||'',(window.I18N&&I18N.lang)||'');localStorage.setItem('selftest_lang','1');localStorage.setItem('snowdojo.lang','zh');setTimeout(()=>location.reload(),300);return;}
 // 用「手指點得到」的方式按：先確認按鈕中心點沒有被別的東西蓋住
 const tap=(el,name)=>{if(!el){L('FAIL','tap',name,'not found');return false}el.scrollIntoView({block:'center'});const r=el.getBoundingClientRect();const hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
  if(!(hit&&(hit===el||el.contains(hit))))L('NOTE','tap',name,'covered by',hit?(hit.id||hit.className||hit.tagName):'nothing');el.click();return true};
 const btnText=(re,root=document)=>[...root.querySelectorAll('button')].find(b=>vis(b)&&re.test(b.textContent));
 const closeSettings=()=>{const el=$('gmSettings');if(vis(el))tap(btnText(/^\s*關閉\s*$/,el),'close settings')};
 const tab=k=>tap(document.querySelector('.gm-tab[data-tab="'+k+'"]'),'tab '+k);
 const phase=localStorage.getItem('selftest_phase')||'1';
 const T0=Date.now(),loads=+(localStorage.getItem('selftest_loads_'+phase)||0)+1;localStorage.setItem('selftest_loads_'+phase,loads);
 const step=n=>{try{localStorage.setItem('selftest_step',n)}catch(e){}L('STEP',n,((Date.now()-T0)/1000).toFixed(1)+'s')};
 const D=()=>window.__dojo;
 function envChecks(){
  ok(window.__APP===1,'app flag');
  ok(typeof THREE!=='undefined'&&THREE.REVISION==='128','three.js r128 loaded locally',typeof THREE!=='undefined'?THREE.REVISION:'none');
  ok(!!D()&&typeof D().state==='function','game loaded','state',D()?D().state():'');
  const ext=performance.getEntriesByType('resource').map(e=>e.name).filter(u=>/^https?:/.test(u)&&!u.startsWith(SRV));
  ok(!ext.length,'no external resources',ext.slice(0,5).join(' '));
  ok(document.fonts.check('700 20px "Barlow Condensed"'),'Barlow Condensed font available');
  const cs=getComputedStyle(document.body);L('INFO','body font',cs.fontFamily.slice(0,60));
  L('INFO','viewport',innerWidth+'x'+innerHeight,'dpr',devicePixelRatio,'touch',matchMedia('(pointer: coarse)').matches);
  try{const C=window.Capacitor;L('INFO','capacitor',C?C.getPlatform():'none','share',C&&C.isPluginAvailable?C.isPluginAvailable('Share'):'-','filesystem',C&&C.isPluginAvailable?C.isPluginAvailable('Filesystem'):'-','haptics',C&&C.isPluginAvailable?C.isPluginAvailable('Haptics'):'-','navigator.share',!!navigator.share)}catch(e){L('NOTE','capacitor',e.message)}
  {const C=window.Capacitor;if(C&&C.isNativePlatform&&C.isNativePlatform())ok(!!C.isPluginAvailable&&C.isPluginAvailable('NativePurchases'),'IAP plugin NativePurchases available (otherwise everything is free and the IAP is hidden)');else L('NOTE','not native, NativePurchases check skipped')}
  // [2.0-GLOW] 半透明漸層傳給顯示卡再讀回來：沒處理的會不會有顏色繞回 0（彩色雜點）；遊戲自己的光暈貼圖不能有
  try{const G2=D().glow20,mk=()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.25,'rgba(255,255,255,.8)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return c;};
   const gc=document.createElement('canvas'),gl=gc.getContext('webgl2')||gc.getContext('webgl');const rd=(c,fmt)=>{const x=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,x);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);
     const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,x,0);const w=c.width,h=c.height,d=new Uint8Array(w*h*4);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,d);gl.bindFramebuffer(gl.FRAMEBUFFER,null);let bad=0,n=0;for(let i=0;i<d.length;i+=4)if(d[i+3]>20){n++;if(Math.min(d[i],d[i+1],d[i+2])<200)bad++;}return bad+'/'+n;};
   L('INFO','glow raw gradient bad pixels',rd(mk()));const a=rd(G2.wash(mk())),b=rd(G2.tex()[0]),c=rd(G2.tex()[1]);ok(/^0\//.test(a)&&/^0\//.test(b)&&/^0\//.test(c),'light glow textures have no coloured dots','washed',a,'lightTex',b,'flakeTex',c,'n',G2.G.n,'ms',G2.G.ms.toFixed(1));}catch(e){L('NOTE','glow check',e.message)}
  // [1.9-RATE] 邀請評分：只看外掛在不在，不真的叫（自我測試不能跳出評分視窗）
  {const C=window.Capacitor,V=window.__rate19;if(C&&C.isNativePlatform&&C.isNativePlatform())ok(!!C.isPluginAvailable&&C.isPluginAvailable('InAppReview')&&!!V&&!!V.plugin(),'rating plugin InAppReview available');else ok(!!V&&!V.plugin(),'rating: not native, stays silent')}
  try{const v=speechSynthesis.getVoices();L('INFO','tts voices',v.length,'zh',v.filter(x=>/^zh/.test(x.lang)).length,'ja',v.filter(x=>/^ja/.test(x.lang)).length)}catch(e){L('NOTE','tts',e.message)}
  {const t=document.createElement('div');t.style.cssText='position:fixed;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px);padding-left:env(safe-area-inset-left,0px)';document.body.appendChild(t);const c=getComputedStyle(t);L('INFO','safe area','top',c.paddingTop,'bottom',c.paddingBottom,'left',c.paddingLeft);t.remove()}
 }
 // 教練自動駕駛把這一關開完（每 30 格讓畫面喘口氣，避免 WebView 以為卡死）
 async function autopilot(maxSec){const d=D();d.manual=true;let t=0;
  while(d.state()==='run'&&t<maxSec){for(let i=0;i<30&&d.state()==='run';i++){d.runFrame(1/60,d.coachPolicy());t+=1/60}await W(0)}
  d.manual=false;return t}
 async function startLevel(key){
  const d=D();const lv=d.LEVELS.find(l=>l.key===key);if(!lv){L('FAIL','level not found',key);return false}
  tab('levels');await W(900);
  // 1.3：關卡頁預設是日本地圖（列表藏起來）→ 照使用者的做法：點這關所在地區的圖釘，再點清單裡的這一關
  {const d=D(),m=$('u13Map');if(m&&vis(m)&&d.U13_REG&&d.u13RegKeys){const sel='#u13Sheet .u13-lv[data-k="'+key+'"]';
    if(!vis(document.querySelector(sel))){const pin=[...document.querySelectorAll('#u13Map .u13-pin')].find(p=>{const r=d.U13_REG.find(r=>r.k===p.dataset.r);return r&&d.u13RegKeys(r).includes(key)});
     if(!tap(pin,'map pin '+key))return false;await W(600)}
    if(!tap(document.querySelector(sel),'level '+key))return false;await W(1200);
    ok(vis($('brief')),'brief opens',lv.name);return true}}
  // v26：關卡分成「基礎／雪地／路線…」分段，先切到這關所在的分段
  const has=x=>{const d=D();const t=x.querySelector('.t');const src=t&&d&&d.gameTxt?d.gameTxt(t):'';return src===lv.name||x.textContent.includes(lv.name)};
  {const row=[...document.querySelectorAll('#levels .lv')].find(has);const grp=row&&row.closest('.gm-lvgrp');
   if(grp&&grp.classList.contains('u26-off')){const sb=document.querySelector('#u26LvSeg button[data-g="'+grp.dataset.g+'"]');if(sb){tap(sb,'segment '+grp.dataset.g);await W(600)}}}
  const b=[...document.querySelectorAll('#levels .lv')].find(x=>vis(x)&&has(x))||[...document.querySelectorAll('#menu button')].find(x=>vis(x)&&x.textContent.includes(lv.name));
  if(!tap(b,'level '+key))return false;await W(1200);
  ok(vis($('brief')),'brief opens',lv.name);return true}
 async function run1(){
  if(loads>1)L('NOTE reloaded during phase 1, last step was',localStorage.getItem('selftest_step'),'load',loads);
  await W(6000);step('consent');
  envChecks();
  const c=$('gmConsent');ok(vis(c),'first launch shows terms & disclaimer');await shot('01consent');
  // 1.8：同意後直接進暖身，不再問拿法、季節
  ok(D().state()==='menu','no driving before agreeing',D().state());
  {const t=Date.now();tap($('gmConsentOK'),'agree');while(D().state()!=='run'&&Date.now()-t<8000)await W(50);ok(D().state()==='run','driving right after agree',(Date.now()-t)+' ms',D().state())}
  await W(1500);ok(!vis($('gmConsent')),'consent closes after agree');
  step('first');{const s=D().settings,m=new Date(Date.now()+9*3600e3).getUTCMonth()+1,w=m===12||m<=3;ok(!$('gmHold')&&!$('g19Season')&&!$('r17Ask'),'no more questions after agree');
   ok(s.holdPref===(innerWidth>innerHeight?'landscape':'portrait')&&s.season===(w?'winter':'other')&&s.tires===(w?'stud':'summer'),'defaults set from orientation and month',s.holdPref,s.season,s.tires)}
  await shot('02first');
  step('trip');if(tap($('f18Trip'),'season chip')){await W(700);ok(vis($('f18Ov')),'season & phone card opens');await shot('02trip');tap(document.querySelector('#f18Ov [data-v="winter"]'),'winter');await W(300);ok(D().settings.season==='winter'&&D().settings.tires==='stud','season can be changed in the card',D().settings.season,D().settings.tires);tap($('f18Next'),'keep driving');await W(900);ok(D().state()==='run','back to driving',D().state())}
  // 停進黃框：用重算好的位置停一次，看結果卡
  step('firststop');{const d=D();d.f18.again();await W(500);d.teleport(107,0);d.manual=true;for(let i=0;i<60&&d.state()==='run';i++)d.runFrame(1/60,{thr:0,brk:.8,steer:0,analog:true,steerAnalog:true});d.manual=false;await W(1200);ok(vis($('f18Ov'))&&d.state()==='f18','first drive result card shows',JSON.stringify(d.f18.F18.last));await shot('02result');tap($('f18Home'),'home');await W(1500)}
  step('home');ok(!$('r17Ask'),'no region question after warm-up');tab('home');await W(800);await shot('03home');
  ok(D().state()==='menu','menu state',D().state());
  // 暖身再開一次、按「跳過」：回首頁，而且不會點到底下的卡片
  step('warmup');D().startTutorial();await W(2500);ok(D().state()==='run'&&vis($('f18Skip')),'warm-up runs, skip button shows',D().state());await shot('04warmup');tap($('f18Skip'),'skip');await W(1500);ok(D().state()==='menu','skip goes home',D().state());
  // 一關：雪坡起步 → 教練自動開完 → 結果頁
  step('level');
  if(await startLevel('start')){await shot('05brief',2500);tap($('brGo'),'start driving');await W(3500);ok(D().state()==='run','level runs',D().state());await shot('06drive');
   const t=await autopilot(150);await W(3000);
   const r=D().lastResult&&D().lastResult();
   ok(vis($('result')),'result page shows','state',D().state(),'sim',t.toFixed(1)+'s','grade',r&&r.grade,'title',r&&r.title);
   await shot('07result');
   tap($('rsMenu'),'back to menu');await W(1500)}
  // 設定頁
  step('settings');tab('settings');await W(1500);
  ok(vis($('gmSettings'))||vis($('gmPane_settings'))||!!btnText(/方向盤靈敏度|畫質/),'settings page shows');await shot('08settings');
  closeSettings();await W(800);ok(!vis($('gmSettings')),'settings closes');tab('home');await W(800);
  localStorage.setItem('selftest_keys',JSON.stringify(Object.keys(localStorage).filter(k=>!k.startsWith('selftest_'))));
  localStorage.setItem('selftest_phase','2');
  ok(loads===1||(loads===2&&localStorage.getItem('selftest_lang')==='1'),'page loaded only once in phase 1 (one extra reload allowed after switching language)',loads);L('PHASE1 DONE')}
 async function run2(){
  await W(6000);step('relaunch');
  envChecks();
  ok(!vis($('gmConsent')),'agreement remembered after relaunch');
  ok(!$('gmHold'),'hold choice remembered after relaunch',D().settings.holdPref);
  const keys=JSON.parse(localStorage.getItem('selftest_keys')||'[]');const miss=keys.filter(k=>localStorage.getItem(k)==null);
  ok(keys.length>0&&!miss.length,'saved data survives relaunch','keys',keys.length,'missing',miss.join(','));
  const land=innerWidth>innerHeight;L(land?'PASS':'NOTE','landscape after rotate',innerWidth+'x'+innerHeight);
  await shot('L1home');
  if(await startLevel('start')){tap($('brGo'),'start driving');await W(4000);ok(D().state()==='run','level runs in landscape',D().state());await shot('L2drive');D().openMenu();await W(1500)}
  tab('settings');await W(1500);await shot('L3settings');closeSettings();await W(800);tab('home');await W(500);
  localStorage.setItem('selftest_phase','done');L('PHASE2 DONE')}
 window.addEventListener('load',()=>{(phase==='1'?run1:phase==='2'?run2:()=>L('IDLE'))().catch(e=>L('FAIL','runner',e.message))});
})();
