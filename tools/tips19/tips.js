/* ===== [1.9-TIPS] 開車提示：導航卡唸完就收、提示可以關 =====
   使用者 2026-12-30 試玩 1.9.0：「提示不會消失？ 另外可以有提示的開關嗎？」
   1. 日文導航字幕條（[1.7-FORK] fkSub）：原本唸完只變淡、一直留著（給「跟著日文導航開」「錯過交流道」重聽用）。
      阿蘇也用這一條，第 2 句（742 m）到第 3 句（2590 m）中間整整 1.8 公里都蓋在儀表前面。→ 那兩關以外，唸完淡出就收掉。
   2. 「開車提示」三段（settings.tips）：all 全部／key 只留危險和違規（coach 的 danger）／off 不顯示。設定 → 畫面，開車中右上「⋯」也能切。
      只藏文字：coach() 照跑，所以暫停頁「最近的教練提示」、教練語音（另外的設定）、結果講評、評分都不變。
      暖身（要照提示做動作）不受影響；「跟著日文導航開」「錯過交流道」的導航字幕是題目，也不受影響。
   3. 「車內的時速條」（使用者 2026-12-30：「駕駛視角，時速表也可以收掉 或是有開關」）：settings.cabSpd on 顯示／off 隱藏。只有車內視角會收，
      因為車上的儀表看得到時速（車子自己的儀表不動）；車後視角、暖身照樣顯示。同一條上的路面、電量也一起收。設定 → 畫面、開車中「⋯」（車內視角才有這顆）。
   原始檔 tools/tips19/tips.js，python3 tools/tips19/inject.py 放進 index.html；測試 tools/suites/ttips19.js。 */
const TIPS19={m:'',t:0,hid:0,c:null};
if(!['all','key','off'].includes(settings.tips))settings.tips='all';
function tipsMode(){return tut?'all':settings.tips;}
function tipsSync(){const m=tipsMode();if(m===TIPS19.m)return;TIPS19.m=m;const h=$('hud');if(h){h.classList.toggle('tp-off',m==='off');h.classList.toggle('tp-key',m==='key');}try{HP.sig='';}catch(e){}}
// 車內視角收起下面那條時速（車上的儀表有時速）
if(settings.cabSpd!=='off')settings.cabSpd='on';
// 22 種車、橫拿直拿、標準和高畫質都拍過（2026-12-30）：這幾種車上的儀表被遮罩或方向盤蓋住、或直拿時在畫面外 → 不整條拿掉，留一個小小的數字，不然不知道自己開多快
const CAB_ALL=new Set(['camper','keitr','hiace']),CAB_PORT=new Set(['keiht']),CAB_STD=new Set(['kei','forester','ryusei','freed','suv16','cpe16']),CAB_STDPORT=new Set(['sienta']);
function cabMode(){if(!VIEW.cockpit||settings.cabSpd!=='off'||tut)return '';const c=car&&car.userData?car.userData.type:'',po=innerWidth<innerHeight,sd=!(typeof HQ!=='undefined'&&HQ.on);
 return CAB_ALL.has(c)||po&&CAB_PORT.has(c)||sd&&(CAB_STD.has(c)||po&&CAB_STDPORT.has(c))?'mini':'off';}
function cabSync(){const v=cabMode();if(v===TIPS19.c)return;TIPS19.c=v;const h=$('hud');if(h){h.classList.toggle('cs-off',v==='off');h.classList.toggle('cs-mini',v==='mini');}try{HP.sig='';}catch(e){}}
const CAB_OPT=[['on','顯示'],['off','隱藏']];
function cabSet(v){settings.cabSpd=v;persist();cabSync();for(const b of document.querySelectorAll('[data-gkey="cabSpd"] button'))b.setAttribute('aria-pressed',String(b.dataset.v===v));tipsBtn();}
// 導航字幕條：題目用的那兩關（L.fk17）照舊；其他關卡關掉提示就不出現，沒關就唸完淡出、收掉
function tipsNavKeep(){return !!(L&&L.fk17);}
{const _fs=fkSub;fkSub=function(o){const r=_fs.apply(this,arguments),e=$('fkSub');clearTimeout(TIPS19.t);if(!e)return r;const keep=tipsNavKeep();e.classList.toggle('gone',!keep);
  if(!keep){if(tipsMode()!=='all')fkSubHide();else TIPS19.t=setTimeout(()=>{if(FK.subLast===o){fkSubHide();TIPS19.hid++;}},((o&&o.sec)||7)*1000+350);}return r;};}
// 沒有文字時，踏板和方向盤也不要跟著閃黃框（看不懂在講什麼）
{const _gh=gameCoachHint;gameCoachHint=function(){const m=tipsMode();if(m==='off'||m==='key'&&coachKind!=='danger')return;return _gh.apply(this,arguments);};}
{const _uh=updateHud;updateHud=function(){tipsSync();cabSync();return _uh.apply(this,arguments);};}
const TIPS_OPT=[['all','全部'],['key','只留重要的'],['off','關']];
function tipsSet(v){settings.tips=v;persist();tipsSync();if(v!=='all'&&!tipsNavKeep())fkSubHide();
 for(const b of document.querySelectorAll('[data-gkey="tips"] button'))b.setAttribute('aria-pressed',String(b.dataset.v===v));tipsBtn();}
function tipsBtn(){const q=I18N.on?': ':'：',b=$('m9tips'),c=$('m9cab');if(b)b.textContent=i18nT('開車提示')+q+i18nT(TIPS_OPT.find(o=>o[0]===settings.tips)[1]);
 if(c){c.hidden=!VIEW.cockpit;c.textContent=i18nT('車內的時速條')+q+i18nT(settings.cabSpd==='off'?'隱藏':'顯示');}}
// 「⋯」裡的按鈕：遊戲開機（gameBoot）在這一段之前就跑過了，直接加；後來才換成觸控版面的，開車前再補一次
function tipsInit(){try{const mo=$('m9more');if(!mo||$('m9tips'))return;const b=gameEl('button','hbtn','',null);b.id='m9tips';b.type='button';const s=$('m9set');mo.insertBefore(b,s&&s.parentNode===mo?s.nextSibling:mo.firstChild);
  b.addEventListener('click',()=>{const i=TIPS_OPT.findIndex(o=>o[0]===settings.tips);tipsSet(TIPS_OPT[(i+1)%3][0]);});
  const c=gameEl('button','hbtn','',null);c.id='m9cab';c.type='button';b.after(c);c.addEventListener('click',()=>cabSet(settings.cabSpd==='off'?'on':'off'));tipsBtn();}catch(e){__elog(e,'tips19 btn');}}
{const _mm=gameM9More;gameM9More=function(){tipsInit();tipsBtn();return _mm.apply(this,arguments);};}   // 換過語言再打開，字也要跟著換
{const _sr=startRun;startRun=function(){tipsInit();return _sr.apply(this,arguments);};}
{const _se=gameSettingsEl;gameSettingsEl=function(){const el=_se.apply(this,arguments);try{const s=$('gmSec_view');if(s&&!s.querySelector('[data-gkey="tips"]')){
   const d=gameSegRow('開車提示','tips',TIPS_OPT,'只留重要的：只顯示危險和違規。關：開車時不跳提示，暫停頁和過關講評還是看得到。暖身和日文導航練習不受影響。',tipsSet);
   const e=gameSegRow('車內的時速條','cabSpd',CAB_OPT,'只影響車內視角：隱藏後看車上的儀表；儀表被擋住的車會留一個小數字。車後視角照樣顯示。',cabSet);
   const h=s.querySelector('h2,h3');s.insertBefore(e,h?h.nextSibling:s.firstChild);s.insertBefore(d,e);}}catch(e){__elog(e,'tips19 set');}return el;};}
i18n17o('TIPS',{'車內的時速條':'Speed bar inside the car','顯示':'Show','隱藏':'Hide','只影響車內視角：隱藏後看車上的儀表；儀表被擋住的車會留一個小數字。車後視角照樣顯示。':'Driver view only: when hidden, read the car’s own dashboard (cars whose dial is blocked keep a small number). The view from behind still shows it.',
 '開車提示':'Driving tips','只留重要的':'Important only',
 '只留重要的：只顯示危險和違規。關：開車時不跳提示，暫停頁和過關講評還是看得到。暖身和日文導航練習不受影響。':'Important only: just dangers and violations. Off: no tips while driving; you can still read them on the pause page and in the review. The warm-up and Japanese satnav practice are not affected.'});
{const st=document.createElement('style');st.textContent='#app.touch-mode #hud.cs-off #m9spd,#hud.cs-off #m9spd{display:none!important}#app.touch-mode #hud.cs-mini #m9spd{background:none;border-color:transparent;height:26px;padding:0 4px;gap:4px;text-shadow:0 1px 3px #000,0 0 2px #000}#app.touch-mode #hud.cs-mini #m9spd>:not(b):not(small){display:none!important}#app.touch-mode #hud.cs-mini #m9spd b{font-size:20px}#hud.tp-off #coach,#hud.tp-key #coach:not(.danger){display:none!important}#hud .fk-sub.gone.old,#hud .fk-sub.gone.top.old{opacity:0}#hud .fk-sub.gone.old .fk-rp{pointer-events:none}';document.head.appendChild(st);}
tipsInit();
try{if(window.__dojo)Object.assign(window.__dojo,{TIPS19,cabSet,cabMode,tipsSet,tipsMode,tipsSync});}catch(e){}
/* ===== [1.9-TIPS] end ===== */
