/* ===== [1.9-RATE] 邀請評分：Apple 內建的評分視窗＋設定頁「給我們評分」 =====
   全部成立才問（rv19Why 回空字串）：① App 版、外掛在 ② 首次說明看完、已同意條款 ③ 不是第一次開 App 的那一天 ④ 累計完成 3 關以上（不同的關）
   ⑤ 這一關剛拿到 A（不是示範、不是從中途練習）⑥ 這一版沒問過、離上次 ≥60 天 ⑦ 沒有正在買、這次開 App 沒有剛買完、這個結果頁沒有打開過完整版那一頁
   ⑧ 結果頁在最上面，停了 1.5 秒而且手沒有在碰畫面。
   視窗由系統決定要不要跳（Apple 一年最多 3 次），叫了就算問過；不等它、不看結果、不自己畫視窗、不先問喜不喜歡、不給獎勵。
   只在手機裡記三個值：第一次開的日期、上次問的版本和時間（snowdojo.rate19），不傳出去。
   外掛：@capacitor-community/in-app-review 8.0.0（MIT）。原始碼 tools/rate19/rate19.js，python3 tools/rate19/inject.py 放進 index.html。測試 tools/suites/trate19.js。 */
const RV19={key:'snowdojo.rate19',need:3,gap:60,stay:1500,tick:250,max:60000,url:'https://apps.apple.com/app/id6823452470?action=write-review',
 now:()=>Date.now(),mono:()=>performance.now(),d0:'',v:'',t:0,bought:false,run:0,sheetRun:-1,touch:-1e9,down:false,tm:0,why:'',asked:0,opened:0};
const rv19Day=t=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');};
function rv19Save(){try{localStorage.setItem(RV19.key,JSON.stringify({d0:RV19.d0,v:RV19.v,t:RV19.t}));}catch(e){}}
const rv19DoneN=()=>LEVELS.filter(l=>gameIsDone(l.key)).length;
// 第一次開的日期：沒有紀錄但已經有成績＝以前的版本就在玩了，記 'old'（不是第一天）
function rv19Boot(){let o=null;try{o=JSON.parse(localStorage.getItem(RV19.key)||'null');}catch(e){}
 if(o&&typeof o==='object'){RV19.d0=typeof o.d0==='string'?o.d0:'';RV19.v=typeof o.v==='string'?o.v:'';RV19.t=+o.t||0;}
 if(!RV19.d0){RV19.d0=Object.keys(best||{}).some(k=>k!=='__rec')||GDONE.size?'old':rv19Day(RV19.now());rv19Save();}}
function rv19Plugin(){try{const c=window.Capacitor;if(!GAPP||!c)return null;const P=(c.Plugins&&c.Plugins.InAppReview)||(c.isPluginAvailable&&c.isPluginAvailable('InAppReview')&&c.registerPlugin&&c.registerPlugin('InAppReview'));return P&&typeof P.requestReview==='function'?P:null;}catch(e){return null;}}
// 判斷只看傳進來的東西（測試可以注入時間和次數）；回傳不能問的原因，空字串＝可以問
function rv19Why(c){
 if(!c.app)return'web';if(!c.plugin)return'plugin';
 if(!c.ready)return'tutorial';
 if(c.state!=='result')return'state';
 if(c.demo||c.practice||c.grade!=='A')return'grade';
 if(!c.d0||c.d0!=='old'&&rv19Day(c.now)<=c.d0)return'day1';
 if(!(c.done>=RV19.need))return'count';
 if(c.lastV&&c.lastV===c.ver)return'version';
 if(c.lastT&&c.now-c.lastT<RV19.gap*864e5)return'gap';   // 手機時間往回調＝還沒到，不問
 if(c.buying)return'buying';if(c.bought)return'bought';
 return'';}
function rv19Ctx(res){const sh=$('iapSheet');return{app:GAPP,plugin:!!rv19Plugin(),ready:tutDone()&&!gameConsentNeeded(),state,demo:!!guide.demo,practice:!!guide.practice,grade:res&&res.grade,d0:RV19.d0,now:RV19.now(),done:rv19DoneN(),
 ver:APP_VERSION,lastV:RV19.v,lastT:RV19.t,buying:!!IAP.busy||!!(IAP.rdUntil&&Date.now()<IAP.rdUntil)||!!(sh&&!sh.hidden)||RV19.sheetRun===RV19.run,bought:RV19.bought};}
function rv19Mark(){RV19.v=APP_VERSION;RV19.t=RV19.now();rv19Save();}
function rv19Ask(){const P=rv19Plugin();if(!P)return false;rv19Mark();RV19.asked++;   // 先記再叫：系統不會告訴我們有沒有跳出來
 try{const p=P.requestReview();if(p&&p.catch)p.catch(e=>gAppErr(e,'review'));}catch(e){gAppErr(e,'review');}return true;}
// 結果頁出來以後看幾次：最上層是結果頁、停夠久、手沒有在碰。離開結果頁、換成別的結果、超過一分鐘就算了
function rv19Watch(res){clearTimeout(RV19.tm);const run=RV19.run,t0=RV19.mono();let since=-1;
 const step=()=>{try{if(run!==RV19.run||state!=='result'||lastResult!==res||RV19.mono()-t0>RV19.max)return;
   const w=rv19Why(rv19Ctx(res));if(w){RV19.why=w;return;}
   const top=ui22Top(),on=!document.hidden&&!!top&&top.id==='result',n=RV19.mono();if(!on)since=-1;else if(since<0)since=n;
   if(on&&!RV19.down&&n-Math.max(since,RV19.touch)>=RV19.stay){RV19.why='';rv19Ask();return;}
   RV19.tm=setTimeout(step,RV19.tick);}catch(e){__elog(e,'rate19');}};
 step();}
{const _f=finish;finish=function(res){const demo=guide.demo;const r=_f.apply(this,arguments);if(!demo){RV19.run++;clearTimeout(RV19.tm);if(state==='result'&&res)rv19Watch(res);}return r;};}
{const _g=iapGrant;iapGrant=function(){const was=IAP.owned;const r=_g.apply(this,arguments);if(!was&&IAP.owned)RV19.bought=true;return r;};}
{const _o=iapOpen;iapOpen=function(){RV19.sheetRun=RV19.run;return _o.apply(this,arguments);};}
{const t=()=>{RV19.touch=RV19.mono();},o={capture:true,passive:true};
 for(const k of['pointerdown','touchstart'])addEventListener(k,()=>{RV19.down=true;t();},o);
 for(const k of['pointerup','pointercancel','touchend','touchcancel'])addEventListener(k,e=>{RV19.down=!!(e.touches&&e.touches.length);t();},o);
 for(const k of['wheel','keydown'])addEventListener(k,t,o);document.addEventListener('scroll',t,o);
 document.addEventListener('visibilitychange',()=>{RV19.down=false;t();});}
/* 設定頁「給我們評分」：打開 App Store 的寫評論頁（跟其他外部連結一樣交給系統）。自己去評過就不用再邀請，當作問過 */
function rv19Open(){RV19.opened++;if(GAPP)rv19Mark();try{window.open(RV19.url,'_blank');}catch(e){gAppErr(e,'open review');}}
function rv19Row(sp){try{const c=sp&&sp.querySelector('.u26-cert');if(!c||sp.querySelector('.rv19-row'))return;c.after(u26Link(c.parentNode,'給我們評分','App Store',rv19Open,'rv19-row'));}catch(e){__elog(e,'rate19 row');}}
{const _b=u26SetBuild;u26SetBuild=function(sp){const r=_b.apply(this,arguments);rv19Row(sp);return r;};}rv19Row($('gmPane_settings'));   // 選單已經建好就直接補上
/* 隱私說明、授權 */
const RV19_LIC='MIT License · Copyright (c) 2022 Daniel Suchý（邀請評分功能）。授權條款全文與上方的 MIT License 相同。';
i18n17o('RATE',{'給我們評分':'Rate us',[RV19_LIC]:'MIT License · Copyright (c) 2022 Daniel Suchý (rating prompt). The full license text is the same as the MIT License above.'});
if(GAPP){const p='第一次開 App 的日期、上次邀請你評分的日期和版本，也只存在這支手機上，不會上傳。評分由 Apple 處理，我們看不到是誰評的。';
 i18n17('RATE',p,'The date you first opened the app, and the date and version when we last invited you to rate it, also stay on this phone and are never uploaded. Apple handles ratings; we cannot see who left them.');
 const i=GPRIVACY.findIndex(t=>/^設定、成績與練習進度/.test(t));GPRIVACY.splice(i+1,0,p);}
{const _l=gameLicenseHTML;gameLicenseHTML=function(){const h=_l.apply(this,arguments);return GAPP?h+'<h3>@capacitor-community/in-app-review</h3><p>'+RV19_LIC+'</p>':h;};}
try{rv19Boot();}catch(e){__elog(e,'rate19 boot');}
window.__rate19={RV:RV19,finish:r=>finish(r),lic:()=>gameLicenseHTML(),grant:(...a)=>iapGrant(...a),sheet:i=>iapOpen(i),why:rv19Why,ctx:rv19Ctx,day:rv19Day,ask:rv19Ask,open:rv19Open,boot:rv19Boot,plugin:rv19Plugin,doneN:rv19DoneN};if(window.__dojo)window.__dojo.rate19=window.__rate19;
/* ===== [1.9-RATE] end ===== */
