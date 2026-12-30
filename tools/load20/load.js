/* ===== [2.0-LOAD] 點關卡馬上有反應：簡介頁先出來、進度條；回選單不重蓋背景 =====
   使用者（iPhone 1.9.1，2026-12-31）：「點選關卡 和結束關卡 都得等一下 卡一下，有機會調整？ 或是進度條？」
   原因：點關卡時先把整個場景蓋完（同步，中間不能停）才換畫面；回選單每次又把後面的背景重蓋一次。
   1. 點關卡：簡介頁先出來（文字、地圖都在），開始鈕的位置是「準備場景…」＋進度條；頁面真的畫出來之後才開始蓋。蓋好先在頁面後面畫兩張
      （貼圖上傳、著色器編譯都在這時候做完），才換成可以按的開始鈕。準備中就按了 → 記住，好了自動開始。
      進度條用 CSS 的 transform 動畫：主執行緒在蓋場景時也會動（合成器自己跑）。時間照這一關上次花的時間（snowdojo.load），到 90% 放慢。
   2. 沒有簡介頁、直接進關又要重蓋的（玩過的「下一關」、無限雪路再試一次、暖身、KYT…）：同一個樣式的載入卡片。估計不到 150 ms 的直接做，不閃卡片。
   3. 回選單：背景沿用剛開的那一關（選單蓋著 80～93% 的深色，幾乎看不到），畫幾張就停住，不再每秒畫 20 張。
      選單裡改時段、天氣照舊重蓋雪路背景；改了會影響場景的設定（季節、畫質、車…）→ 下次進關一定重蓋（跟原本一樣）。
   只有玩家按的才走新流程（window.event 是點擊或按鍵）；程式直接呼叫 openBrief／startRun（KYT、測試…）照舊當場做完。
   原始檔 tools/load20/load.js，python3 tools/load20/inject.py 放進 index.html；測試 tools/suites/tload20.js；量時間 tools/load20/tap.js。 */
const LD20={on:true,job:null,stub:null,by:0,menu:0,keep:null,wsig:null,still:0,hold:false,soon:0,fresh:null,use:null,wall:null,quick:null,q:0,skipC:null,n:0,err:0,rec:{},maps:{},ui:null,last:null,FAST:150};
function ld20Log(e,w){if(LD20.err++<6){console.warn('[2.0-LOAD]',w,e);try{__elog(e,'load20 '+w);}catch(_){}}}
i18n17o('LOAD',{'收到，好了就開始':'Got it. Starting when ready','準備好了':'Ready','載入進度':'Loading progress'});
const ld20Rm=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches;}catch(e){return false;}};
// 玩家按的（點擊、按鍵）；購買完成、暖身結束是計時器叫的，用 soon 標
function ld20Ui(){const e=window.event;return !!e&&/^(click|pointerup|touchend|keydown|submit)$/.test(e.type)||performance.now()<LD20.soon;}
/* ---------- 每一關上次花的時間 ---------- */
try{const o=JSON.parse(localStorage.getItem('snowdojo.load')||'null');if(o&&o.v===1&&o.t&&typeof o.t==='object')for(const k in o.t)if(o.t[k]>0&&o.t[k]<60000)LD20.rec[k]=o.t[k];}catch(e){}
const ld20Key=lv=>HQL.eff+'|'+lv.key,ld20Base=k=>{const l=LEVELS.find(x=>x.key===k);return l&&(l.pad||l.endless||l.route3||l.g19||l.region)?1600:700;};
function ld20Guess(lv){const R=LD20.rec,k=ld20Key(lv);if(R[k])return R[k];let a=0,b=0;for(const q in R){const i=q.indexOf('|');if(+q.slice(0,i)===HQL.eff){a+=R[q];b+=ld20Base(q.slice(i+1));}}   // 沒開過這一關：照這支手機其他關的快慢估
 return clamp(ld20Base(lv.key)*(b?a/b:1),LD20.FAST+50,8000);}
function ld20Save(lv,ms,J){if(J&&J.bad)return;   // 準備中切到背景、斷線過，或沒有正常做完：那段時間不算這一關花的
 const k=ld20Key(lv),o=LD20.rec[k],v=Math.round(ms);if(!(v>0)||v>60000)return;LD20.rec[k]=v;if(o&&Math.abs(o-v)<o*.1)return;try{localStorage.setItem('snowdojo.load',JSON.stringify({v:1,t:LD20.rec}));}catch(e){}}
/* ---------- 畫面：簡介頁的準備鈕、載入卡片 ---------- */
gameCss('.ld-sr{position:absolute!important;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap;border:0}'+
 '.ld-row{display:none}#brief.ld-on .g20-bar>*:not(.ld-row){display:none!important}#brief.ld-on .fy-gorow{display:none!important}#brief.ld-on .ld-row{display:block;min-width:0}'+
 '.ld-row .btn{position:relative;display:flex!important;flex-direction:column;align-items:stretch;justify-content:center;gap:9px;width:100%;min-height:52px!important;padding:8px 18px 9px!important;font-size:16px!important;font-weight:800;color:#e8eff5;background:rgba(255,255,255,.07)!important;border:1px solid var(--u-line2)!important}'+
 '.ld-row .btn.got{border-color:var(--u-y)!important;color:var(--u-y)}.ld-t{display:block;line-height:1.2;text-align:center}'+
 '.ld-tr{position:relative;display:block;height:6px;border-radius:99px;background:rgba(255,255,255,.14);overflow:hidden}.ld-tr i{position:absolute;inset:0;border-radius:99px;background:var(--u-y);transform:translate3d(-100%,0,0);will-change:transform}'+
 '.ld-tr.go i{animation:ld20 var(--ld,6s) linear forwards}@keyframes ld20{0%{transform:translate3d(-97%,0,0)}25%{transform:translate3d(-10%,0,0)}100%{transform:translate3d(-2%,0,0)}}'+
 '.ld-card{position:absolute;inset:0;z-index:58;display:flex;align-items:center;justify-content:center;padding:calc(var(--sat,0px) + 20px) calc(var(--sar,0px) + 24px) calc(var(--sab,0px) + 20px) calc(var(--sal,0px) + 24px);background:linear-gradient(180deg,#13202c,#0b131b);color:#eef3f7;transition:opacity .16s linear}.ld-card[hidden]{display:none!important}.ld-card.off{opacity:0;pointer-events:none}'+
 '.ld-box{display:grid;gap:10px;width:min(420px,100%)}.ld-box small{color:var(--u-y);font-size:14px;font-weight:800;line-height:1.3}.ld-box b{font-size:28px;line-height:1.25;font-weight:900;overflow-wrap:anywhere}.ld-box .ld-tr{height:8px;margin-top:8px}.ld-box .ld-s{margin:0;font-size:15px;font-weight:700;color:#d5dfe7}.ld-box .ld-tip{margin:8px 0 0;padding-top:12px;border-top:1px solid var(--u-line);font-size:15px;line-height:1.6;color:var(--u-mut)}.ld-box .ld-tip:empty{display:none}'+
 '@media (orientation:landscape) and (max-height:560px){.ld-box{width:min(520px,100%);gap:7px}.ld-box b{font-size:24px}.ld-box .ld-tip{margin-top:4px;padding-top:8px;font-size:14px}}'+
 '@media (prefers-reduced-motion:reduce){.ld-tr{display:none!important}.ld-card{transition:none}}');
function ld20Dom(){if(LD20.ui)return LD20.ui;const bar=$('brGo').parentNode,row=gameEl('div','ld-row','<button type="button" class="btn" id="ldGo"><span class="ld-t"></span><span class="ld-tr" aria-hidden="true"><i></i></span></button><span class="ld-sr" role="progressbar" aria-label="載入進度"></span>',null);bar.insertBefore(row,bar.firstChild);
 const card=gameEl('div','ld-card','<div class="ld-box"><small></small><b></b><span class="ld-tr" role="progressbar" aria-label="載入進度"><i></i></span><p class="ld-s"></p><p class="ld-tip"></p></div>',$('app')),live=gameEl('div','ld-sr',null,$('app'));card.id='ldCard';card.hidden=true;card.tabIndex=-1;card.setAttribute('role','dialog');card.setAttribute('aria-modal','true');card.setAttribute('aria-labelledby','ldName');card.setAttribute('aria-describedby','ldSay');card.querySelector('b').id='ldName';card.querySelector('.ld-s').id='ldSay';live.id='ldLive';live.setAttribute('role','status');live.setAttribute('aria-live','polite');
 const q=s=>card.querySelector(s),U=LD20.ui={row,go:$('ldGo'),t:row.querySelector('.ld-t'),bar:row.querySelector('.ld-tr'),card,ck:q('small'),cn:q('b'),cb:q('.ld-tr'),cs:q('.ld-s'),ct:q('.ld-tip'),live};
 U.go.addEventListener('click',e=>{e.stopPropagation();const J=LD20.job;if(J&&!J.card)ld20Auto(J);});
 try{new MutationObserver(R=>{if($('brief').hidden||R.some(r=>r.oldValue===null))ld20Unauto();}).observe($('brief'),{attributes:true,attributeFilter:['hidden'],attributeOldValue:true});}catch(e){ld20Log(e,'watch');}return U;}
// 簡介頁真的看得到、開始的位置沒有被別的東西蓋住
function ld20Front(){if(state!=='brief'||$('brief').hidden)return false;const b=ld20Dom().go.getBoundingClientRect();if(b.width<2)return true;const e=document.elementFromPoint(b.left+b.width/2,b.top+b.height/2);return !e||!!e.closest('#brief');}
// 先按了開始、又打開選車／設定／圖鑑（都會把簡介頁收起來）→ 不要在後面自己開走，回到簡介頁再按一次
function ld20Unauto(){const J=LD20.job;if(!J||J.card||!J.auto)return;J.auto=false;const U=ld20Dom();U.go.classList.remove('got');ld20Put(U.t,'準備場景…');}
function ld20Put(el,s){if(gameTxt(el)!==s)el.textContent=s;}
function ld20Bar(el,ms){el.classList.remove('go');const i=el.firstElementChild;i.style.cssText='';el.style.setProperty('--ld',(ms*4/1000).toFixed(2)+'s');void el.offsetWidth;if(!ld20Rm())el.classList.add('go');}
function ld20Full(el){if(ld20Rm())return;const i=el.firstElementChild;let m='';try{m=getComputedStyle(i).transform;}catch(e){}el.classList.remove('go');if(m&&m!=='none')i.style.transform=m;void el.offsetWidth;i.style.transition='transform .12s ease-out';i.style.transform='translate3d(0,0,0)';}   // 從現在的位置補滿
function ld20Show(J,ms){const U=ld20Dom();J.t1=performance.now();J.g=ms;ld20Put(U.live,'準備場景…');
 if(J.card){const n=J.name||J.lv.name,t=J.tip!=null?J.tip:(J.lv.tips||[])[0]||'';ld20Put(U.ck,J.tag!=null?J.tag:J.lv.tag||'');ld20Put(U.cn,n);ld20Put(U.ct,t);ld20Put(U.cs,'準備場景…');U.card.classList.remove('off');U.card.hidden=false;const f=document.activeElement;if(f&&f!==document.body&&f!==U.card)U.back=f;try{U.card.focus({preventScroll:true});}catch(e){}ld20Bar(U.cb,ms);return;}   // 焦點移到卡片：旁白會唸關名和「準備場景…」，後面的頁面唸不到
 U.go.classList.remove('got');ld20Put(U.t,'準備場景…');$('brief').classList.add('ld-on');ld20Bar(U.bar,ms);
 setTimeout(()=>{if(LD20.job===J&&!J.card)U.go.focus({preventScroll:true});},30);}
function ld20Hide(){const U=LD20.ui;if(!U)return;$('brief').classList.remove('ld-on');U.bar.classList.remove('go');if(!U.card.hidden){const a=document.activeElement,k=U.back;U.back=null;if(a===U.card||!a||a===document.body){const g=k&&k.isConnected&&k.getClientRects().length?k:state==='run'?canvas:null;try{if(g)g.focus({preventScroll:true});else U.card.blur();}catch(e){}}U.card.classList.add('off');clearTimeout(U.ht);U.ht=setTimeout(()=>{if(U.card.classList.contains('off')){U.card.hidden=true;U.cb.classList.remove('go');}},ld20Rm()?0:180);}}
/* ---------- 準備一關：wait（等頁面畫出來）→ build（蓋）→ warm（後面先畫兩張）→ end（補滿）→ 換成開始鈕；載入卡片多一段 run（開車畫面畫出來才收） ---------- */
// 兩次 rAF 再 setTimeout：第一次把頁面送上螢幕，第二次進度條的動畫交給合成器，之後才佔住主執行緒
function ld20Next(J,fn){const go=()=>{if(LD20.job!==J)return;if(PERF.lost||document.hidden){J.bad=true;setTimeout(go,120);return;}try{fn(J);}catch(e){ld20Log(e,'step');if(J.card&&J.ph!=='run')ld20Fire(J);else ld20Drop();}};requestAnimationFrame(()=>{J.same=false;requestAnimationFrame(()=>setTimeout(go,0));});}
function ld20Drop(){LD20.job=null;ld20Hide();}
function ld20New(lv,o){const p=LD20.job,wait=p&&p.ph==='wait';return Object.assign({id:++LD20.n,lv,ph:'wait',need:false,auto:false,card:false,draw:0,tod:wait?p.tod:TOD.key,wx:wait?p.wx:VISW.sel},o);}
// run＝原本的整串流程（簡介頁文字、季節、輪胎、時段…都照跑），只有「蓋場景」先記下來
function ld20Open(lv,run,force){const J=ld20New(lv);if(LD20.job)ld20Drop();
 if(lv.endless&&(force||L!==lv||!world||LD20.fresh!==world)){J.need=J.rg=true;try{lv.regen(newSeed());}catch(e){ld20Log(e,'regen');}if(L===lv)LD20.hold=true;}   // 無限雪路：這一趟的路先抽好 → 簡介的路線圖就是等一下要開的那條
 LD20.stub=J;let r;try{r=run();}finally{LD20.stub=null;}if(state!=='brief')return r;
 if(force)J.need=true;if(!J.need){ld20Label($('brGo'));return r;}
 const g=ld20Guess(lv);if(g<LD20.FAST){const t=performance.now();ld20Build(J);J.t1=t;J.ph='quick';LD20.quick=J;return r;}
 LD20.job=J;J.same=true;ld20Show(J,g);ld20Next(J,ld20Build);return r;}
function ld20Build(J){const lv=J.lv,t=performance.now();J.ph='build';LD20.by++;
 try{if(lv.endless&&!J.rg)lv.regen(newSeed());buildWorld(lv);resetSim();cam.init=false;}catch(e){ld20Log(e,'build');}finally{LD20.by--;}
 LD20.fresh=lv.endless?world:null;ld20Prep(lv);J.b=performance.now()-t;try{GC.precompile={key:lv.key,ms:0,programs:renderer.info.programs.length};}catch(e){}
 VIS2.warmWorld=world;VIS2.warmAt=-1e9;J.ph='warm';J.draw=J.try=0;J.tw=performance.now();}   // warmAt：簡介頁的預先編譯原本要等 0.6 秒（那時候又停一下），改成跟第一張一起做
// 原本按「開始」那一下才做的（車子撞凹用的表、車流的車、牆的碰撞表）：也趁這時候先做，結果一樣，做過的不會再做
function ld20Prep(lv){if(!world||L!==lv||lv.quiz)return;const go=(w,f)=>{try{f();}catch(e){ld20Log(e,'prep '+w);}};ld20Crash();
 const E=typeof SP20_E!=='undefined'?SP20_E:null;   // [2.0-SPEED] 先建好、還沒有哪一關用過的車：改畫質時丟掉重建（跟「第一次用到才建」一樣）
 if(!TR.built&&(lv.route3||lv.g19||lv.free||lv.endless))go('traffic',()=>{buildTraffic();if(E)E.tr=1;});
 if(!GN.train&&(GRU.spots.length||lv.rulesKeepLeft))go('npc',()=>{gameNpcPool();if(E)E.npc=1;});if(lv.g19&&!G19.built)go('pool',()=>{g19Pool();LD20.g19=1;});
}
function ld20Crash(){if(C161.acc||(C161.z||[]).some(v=>v>0))return;LD20.car=car;try{c161Prep();c161Warm();}catch(e){ld20Log(e,'prep crash');}}   // 車子還凹著就不要算（開始時會先還原再算）
{const _p=g19Pool;g19Pool=function(){LD20.g19=0;return _p.apply(this,arguments);};}
{const _h=hqCarApply;hqCarApply=function(){if(LD20.g19){LD20.g19=0;for(const o of G19.npc.concat(G19.ped))if(o.parent)o.parent.remove(o);G19.npc.length=G19.ped.length=0;G19.built=false;G19.v21=0;}return _h.apply(this,arguments);};}
// 牆的碰撞表看得到的才算（遠近切換過的）→ 畫過兩張之後才切，跟原本按「開始」時切的一樣。租車的場地繞車時還會變，照原本
function ld20Wall(){if(m18WallOK()&&L.key!=='rent17')try{m18WallPre();LD20.wall=M18W.pre;}catch(e){ld20Log(e,'prep wall');}}
function ld20Ready(J){J.ph='end';ld20Wall();J.T=performance.now()-J.t1;LD20.last={k:J.lv.key,b:Math.round(J.b||0),T:Math.round(J.T),g:Math.round(J.g||0)};LD20.skipC=world;ld20Save(J.lv,J.T,J);
 if(J.lv.fy17&&state==='brief')try{fyHero();}catch(e){ld20Log(e,'hero');}
 if(J.card){ld20Fire(J);return;}ld20Full(ld20Dom().bar);const end=()=>{if(LD20.job!==J)return;if(document.hidden){setTimeout(end,200);return;}ld20Done(J);};if(ld20Rm())end();else setTimeout(end,130);}
function ld20Label(b){if(b.classList.contains('gm-prep')||gameTxt(b)==='開始（3 秒倒數）'){b.textContent='開始駕駛';b.classList.remove('gm-prep');}}   // 同一關再開一次時，原本會留著「開始（3 秒倒數）」
function ld20Done(J){const U=ld20Dom(),b=$('brGo'),f=document.activeElement===U.go,front=ld20Front();ld20Drop();ld20Put(U.live,'準備好了');
 ld20Label(b);
 if(f&&!J.auto){const g=ld20Main();try{g.focus({preventScroll:true});}catch(e){}}if(J.auto&&front)ld20Main().click();}
// 這一頁的主要按鈕：租車、渡輪有自己的一排
function ld20Main(){for(const id of['r17Go','fyGo']){const b=$(id);if(b&&b.offsetParent)return b;}return $('brGo');}
function ld20Auto(J){if(J.card)return;if(J.same){J.same=false;J.card=true;$('brief').classList.remove('ld-on');ld20Show(J,J.g);return;}   // 同一下就要開始（玩過的「下一關」）→ 不用給人看簡介，換成載入卡片
 if(J.auto)return;J.auto=true;const U=ld20Dom();U.go.classList.add('got');ld20Put(U.t,'收到，好了就開始');ld20Put(U.live,'收到，好了就開始');}
// 載入卡片：真的開始；開車畫面畫出兩張才收掉
function ld20Fire(J){J.ph='run';J.draw=J.try=0;J.tw=performance.now();LD20.by++;try{if(J.fn)J.fn();else startRun();}catch(e){ld20Log(e,'fire');}finally{LD20.by--;}if(LD20.job===J&&state!=='run'&&state!=='kyt')ld20End(J);}
function ld20End(J){if(LD20.job!==J)return;if(!J.T&&J.t1){J.T=performance.now()-J.t1;ld20Save(J.lv,J.T,J);LD20.last={k:J.lv.key,b:0,T:Math.round(J.T),g:Math.round(J.g||0)};}ld20Full(ld20Dom().cb);ld20Drop();if(state==='brief'&&$('brief').hidden&&!document.querySelector('#r17Sheet:not([hidden]),#fyOv:not([hidden])'))try{openMenu();}catch(e){}}
// 沒有簡介頁的入口。o.raw＝fn 自己會蓋（KYT）；不然先蓋好、在卡片後面畫兩張，再呼叫 fn
function ld20Card(lv,fn,o){const J=ld20New(lv,Object.assign({card:true,fn},o));if(LD20.job)ld20Drop();LD20.job=J;ld20Show(J,ld20Guess(lv));
 ld20Next(J,()=>{if(J.raw){ld20Fire(J);return;}tut=null;state='brief';const k=visResolveTod(lv,false);if(k!==TOD.key)setTimeOfDay(k);ld20Build(J);});}
// 準備中按返回：還沒開始蓋就不蓋，時段、天氣放回去；已經蓋完就留著
function ld20Cancel(){const J=LD20.job;if(!J)return;ld20Drop();if(J.ph==='wait'&&world&&L)try{if(TOD.key!==J.tod)setTimeOfDay(J.tod);visSetWeather(J.wx,L);}catch(e){ld20Log(e,'cancel');}}
// 程式直接叫 startRun（不是玩家按的）時還在準備 → 當場做完
function ld20Flush(J){if(!J.card&&J.ph==='wait')ld20Build(J);ld20Drop();}
/* ---------- 要不要重蓋 ---------- */
const LD20_NS=new Set(['tires','drive','abs','vsc','agreed','holdPref','carColor','tod','weather','lookAuto','voice','lookSwipe','volMaster','volEngine','volSfx','volVoice','haptics','steerSens','pedalSwap','fontScale','fpsCap','tips','cabSpd','tilt','tiltRev','hudLH','hud13','lvview','ghost','autoR','diff','f18','r17new']);   // 不影響場景的設定（時段、天氣另外比）
function ld20Sig(){let s=HQL.eff+'';for(const k in settings)if(!LD20_NS.has(k))s+='|'+k+'='+settings[k];return s;}
const ld20Kept=()=>state==='menu'&&!!world&&LD20.keep===world;
function ld20Needs(lv){if(!world||L!==lv)return true;if(ld20Kept()&&LD20.wsig!==ld20Sig())return true;if(lv.endless)return LD20.fresh!==world;
 const k=visResolveTod(lv,false),w=visResolveWeather(lv);return k!==TOD.builtKey||(w==='auto'?'light':w)!==VIS3.builtW;}
/* ---------- 接到流程：排在所有包裝的最外層（別的段落有些是好幾層 queueMicrotask 才包） ---------- */
const ld20Late=(f,n)=>queueMicrotask(()=>n>1?ld20Late(f,n-1):f());
ld20Late(()=>{
 {const _b=buildWorld;buildWorld=function(lv){if(LD20.stub){LD20.stub.need=true;return;}if(LD20.menu||LD20.use&&LD20.use===lv&&world)return;const r=_b.apply(this,arguments);LD20.wsig=ld20Sig();return r;};}
 {const _d=disposeWorld;disposeWorld=function(){if(LD20.stub){LD20.stub.need=true;return;}if(LD20.menu||LD20.sea)return;return _d.apply(this,arguments);};}
 {const _s=setTimeOfDay;setTimeOfDay=function(){if(LD20.menu)return;return _s.apply(this,arguments);};}
 {const _o=openBrief;openBrief=function(i){const lv=LEVELS[i],a=arguments;if(!LD20.on||LD20.stub||LD20.by||!lv||KYT.inWorld||iapLvLocked(i))return _o.apply(this,a);
   const ui=ld20Ui(),kept=ld20Kept(),force=kept&&LD20.wsig!==ld20Sig();if(LD20.job&&(!ui||lv.quiz))ld20Cancel();
   if(ui&&!lv.quiz)return ld20Open(lv,()=>_o.apply(this,a),force);
   if(ui&&lv.kyt17){const w=kytWorldLv('school17');if(ld20Needs(w)){ld20Card(lv,()=>_o.apply(this,a),{raw:true});return;}}
   else if(kept)disposeWorld();   // 程式直接開：跟原本一樣，從選單進來一定重蓋
   return _o.apply(this,a);};}
 {const _m=openMenu;openMenu=function(){if(LD20.job)ld20Cancel();LD20.fresh=null;if(!LD20.on||!world||!L||PERF.lost||settings.hq==='auto'&&!HQL.rec)return _m.apply(this,arguments);   // 自動畫質還沒測過：測試的門檻是用雪路背景訂的，照原本重蓋
   const pr=renderer.getPixelRatio();LD20.menu=1;try{return _m.apply(this,arguments);}finally{LD20.menu=0;LD20.keep=world;LD20.still=12;LD20.hold=false;ld20Ref();VISW.heavy=0;/* 大雪關回來：選單的風聲跟平常一樣小；進關時會照那一關重設 */LD20.q=renderer.getPixelRatio()===pr?performance.now()+100:0;}};}
 {const _s=startRun;startRun=function(){const a=arguments,J=LD20.job;if(!LD20.on||LD20.by)return ld20Run(_s,this,a);const ui=ld20Ui();
   if(J){if(ui&&!J.card){ld20Auto(J);return;}if(ui)return;ld20Flush(J);}
   const lv=LEVELS[levelIdx];if(lv&&!iapLvLocked(levelIdx)&&(!lv.quiz||tut)){if(!ui&&ld20Kept())disposeWorld();
    if(!lv.tod&&settings.tod==='random'&&!TOD.pend&&!tut)TOD.pend=visResolveTod(lv,true);   // 先抽好時段，才知道要不要重蓋（從簡介頁按開始：場景已經準備好，不會走到卡片）
    if(ui&&!tut&&state!=='brief'&&ld20Needs(lv)&&ld20Guess(lv)>=LD20.FAST){ld20Card(lv,()=>startRun());return;}}
   return ld20Run(_s,this,a);};}
 {const _t=startTutorial;startTutorial=function(){const a=arguments,lv=LEVELS[gameTutLevel()];if(LD20.on&&!LD20.by&&!LD20.job&&ld20Ui()&&lv&&ld20Needs(lv)&&ld20Guess(lv)>=LD20.FAST){ld20Card(lv,()=>_t.apply(this,a),{name:'暖身 30 秒',tag:'',tip:'方向盤、油門、煞車怎麼用'});return;}return _t.apply(this,a);};}
 {const _g=gameApplyTod;gameApplyTod=function(lv){const a=arguments;if(LD20.on&&!LD20.stub&&!LD20.by&&state==='brief'&&ld20Ui()&&LEVELS[levelIdx]===lv)return ld20Open(lv,()=>_g.apply(this,a));return _g.apply(this,a);};}   // 簡介頁換時段：一樣有進度
 {const _k=kytNext;kytNext=function(){const a=arguments,S=KYT.sess,q=S&&KQ_BY[S.ids[S.i+1]],lv=q&&kytWorldLv(q.w);if(LD20.on&&!LD20.by&&!LD20.job&&ld20Ui()&&lv&&ld20Needs(lv)&&ld20Guess(lv)>=LD20.FAST){ld20Card(lv,()=>_k.apply(this,a),{raw:true,name:LEVELS.find(l=>l.key===KYT.key).name,tag:'',tip:''});return;}return _k.apply(this,a);};}   // KYT 換到另一個場景的題目
},5);
// 簡介頁換了車：撞凹用的表趁還在看簡介時先算，按開始才不會停
{const _c=gameCarPickClose;gameCarPickClose=function(){const r=_c.apply(this,arguments);if(LD20.on&&state==='brief'&&!LD20.job&&car&&LD20.car!==car)gameIdle(()=>{if(state==='brief'&&!LD20.job&&LD20.car!==car)ld20Crash();});return r;};}
// 無限雪路：簡介頁已經蓋好這一趟的路 → 按開始不用再蓋一次
function ld20Run(f,t,a){const lv=LEVELS[levelIdx],use=!!(lv&&lv.endless&&!tut&&LD20.fresh&&!ld20Needs(lv));LD20.fresh=null;LD20.skipC=null;if(!use)return f.apply(t,a);const rg=lv.regen;lv.regen=()=>lv.route;LD20.use=lv;try{return f.apply(t,a);}finally{LD20.use=null;lv.regen=rg;}}
{const _s=sgpSwapWorld;sgpSwapWorld=function(fn){return LD20.use?fn():_s.apply(this,arguments);};}
{const _w=m18WallPre;m18WallPre=function(){if(LD20.wall&&M18W.pre===LD20.wall&&M18W.pre.w===world)return;LD20.wall=null;return _w.apply(this,arguments);};}
{const _m=gameRouteMap;gameRouteMap=function(lv){if(L===lv&&!(LD20.stub&&lv.endless))return _m.apply(this,arguments);if(LD20.maps[lv.key]&&!lv.endless)return LD20.maps[lv.key];   // 場景還沒蓋：地圖只要路線
  const o=[pts,totalLen,BR,CR,L];try{L=lv;BR=bridgesOf(lv);CR=crossingsOf(lv);pts=buildPath(lv);totalLen=pts.length-1;return LD20.maps[lv.key]=_m.apply(this,arguments);}finally{pts=o[0];totalLen=o[1];BR=o[2];CR=o[3];L=o[4];}};}
{const _g=iapGrant;iapGrant=function(){LD20.soon=performance.now()+1e4;try{return _g.apply(this,arguments);}finally{LD20.soon=0;}};}   // 買完直接打開剛剛點的那一關
{const _t=tutTick;tutTick=function(){const r=_t.apply(this,arguments);if(!tut&&state==='run')LD20.soon=performance.now()+1800;return r;};}   // 舊玩家的暖身：1.3 秒後自動開下一關的簡介
// 選單換季節：無限雪路、交通規則關的資料會換成那一季的，跟後面留著的場景對不上 → 場景不丟、但不要再畫；下次進關因為季節不同（ld20Sig）一定重蓋
{const _g=g19SeasonSet;g19SeasonSet=function(){const k=ld20Kept();LD20.sea=k?1:0;try{return _g.apply(this,arguments);}finally{LD20.sea=0;if(k&&L&&(L.endless||L.key==='rules')){LD20.hold=true;LD20.still=0;}}};}
// 簡介頁閒置時還會再編譯一次（原本的）：剛剛已經編譯過，跳過
{const _c=renderer.compile;renderer.compile=function(sc){if(LD20.stub||LD20.job&&LD20.job.ph==='wait')return;if(LD20.skipC){const w=LD20.skipC;LD20.skipC=null;if(w===world&&state==='brief'&&sc===scene&&VIS2.warmFor===world)return;}return _c.apply(this,arguments);};}
{const _f=frame;frame=function(now){const J=LD20.job;
  if(J&&J.ph!=='warm'&&J.ph!=='run'){requestAnimationFrame(frame);return;}   // 準備中：後面的舊場景不更新、不畫（畫面留著最後一張）
  if(!J&&(LD20.still<=0||now<LD20.q)&&ld20Kept()&&!HQB.on&&!GR.on&&!document.hidden){requestAnimationFrame(frame);return;}   // 選單：先讓選單出來再畫背景，畫幾張就停住
  if(J&&!PERF.lost&&!document.hidden){J.try++;if(J.try>60||J.try>3&&now-J.tw>5000){J.bad=true;ld20Log('畫不出來 '+J.try+' 次','stuck');if(J.ph==='run'){ld20End(J);}else ld20Ready(J);}}   // 畫面一直出錯（例外丟出去，走不到下面數張數的地方）→ 不要永遠停在「準備場景…」
  const n=renderer.info.render.frame;if(J){PERF2.lastDraw=-1e9;idleAcc=1;}const r=_f.apply(this,arguments);if(renderer.info.render.frame===n)return r;
  if(!J){if(LD20.still>0&&state==='menu')LD20.still--;const Q=LD20.quick;if(Q&&state==='brief'){if(++Q.draw>=2){LD20.quick=null;ld20Save(Q.lv,performance.now()-Q.t1,Q);}}else LD20.quick=null;return r;}
  if(LD20.job!==J)return r;J.draw++;if(J.ph==='run'){if(J.draw>=2||state!=='run'&&state!=='kyt')ld20End(J);}else if(J.draw>=2)ld20Ready(J);return r;};}
// 選單的背景只是蓋在深色底下的一張圖：整條路的反光（[1.9-REF] r19，換場景時要掃一遍街景）、隱藏物件的預先編譯都不做；再進同一關時，原本算好的反光直接接回來
function ld20Ref(){R19_U.r19T.value=r19Blank();R19_U.r19C.value.set(0,1,0,1);}
{const _r=r19Frame;r19Frame=function(){if(ld20Kept()){ld20Ref();return;}return _r.apply(this,arguments);};}
{const _p=visPrewarm;visPrewarm=function(){if(ld20Kept())return;return _p.apply(this,arguments);};}
{const bad=()=>{for(const J of[LD20.job,LD20.quick])if(J)J.bad=true;};document.addEventListener('visibilitychange',()=>{if(document.hidden)bad();});canvas.addEventListener('webglcontextlost',bad);}
// 選單裡點了東西、轉方向、回到前景：背景再畫幾張
const ld20Wake=()=>{if(!LD20.hold)LD20.still=Math.max(LD20.still,4);};
for(const e of['click','resize','orientationchange'])addEventListener(e,ld20Wake,{capture:true,passive:true});document.addEventListener('visibilitychange',ld20Wake);canvas.addEventListener('webglcontextrestored',ld20Wake);
try{if(window.__dojo)window.__dojo.load20=Object.assign(LD20,{guess:ld20Guess,sig:ld20Sig,needs:ld20Needs,kept:ld20Kept,dom:ld20Dom});}catch(e){}
/* ===== [2.0-LOAD] end ===== */
