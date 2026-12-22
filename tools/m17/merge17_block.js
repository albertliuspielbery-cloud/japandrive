/* ===== [1.7-MERGE] 1.7 整合：各段落之間要互相配合的地方（一定放在最後一段） =====
   ① 「下一關」推薦（首頁、關卡頁、結果頁）跳過還鎖著的完整版關卡；免費的都練完時不說「全部完成」。
   ② 租車櫃台題依地區換：證件答案直接用 [1.7-REGION] 的 r17Doc、收費比較用 r17Toll，不另寫一份；台灣照 [1.7-RENT] 原句。
   ③ 撞到人：[1.6.1-CRASH] 不再轉動人和腳踏車（[1.6.1-PPL] 自己擺坐姿）；每一種關卡的行人被撞都坐到地上（原本只有教學關的人和通學路）。
   ④ 「清除練習紀錄」一併清掉 1.6／1.7 的新成績（租車還車章、渡輪船章、通學路／岔路成就、KYT、情境練習、休息次數）；購買狀態、地區、語言、玩法難度的選擇不動。
   ⑤ 關卡頁找得到「情境玩法」：列表的分段加一格「玩法」（原本沒有這格，整組被藏起來）、日本地圖放進「東京・出發前」（原本被當成沒列到的關卡丟到北海道、小標題空白）。
   ⑥ 錯過交流道：匝道、收費站的速限牌和超速判定改 40（ETC 車道 20），回本線才是 100。
   ⑦ 租車結算單：「完美還車」章量過字的位置再蓋（中英、窄螢幕都不壓字），三個按鈕在 320 寬也排得下。
   原始碼 tools/m17/merge17_block.js，python3 tools/m17/merge17.py block 放進 index.html。測試 tools/suites/tmerge17.js。 */
const M17={skip:false,res:null,dn:new Map(),person:false,desk0:null,err:0};
function m17Log(e,w){if(M17.err++<8){console.warn('[1.7-MERGE]',w,e);try{__elog(e,'m17 '+w);}catch(_){}}}
/* ---------- ① 下一關 ---------- */
const m17Free=()=>typeof IAP!=='undefined'&&IAP.active&&!IAP.owned;   // 有鎖、還沒買
{const _d=gameIsDone;gameIsDone=function(k){return M17.skip&&iapLocked(k)?true:_d.apply(this,arguments);};}
// 原本的順序（基礎→路線→雪地→題庫）都練過了，還有沒練的（情境玩法、雪地進階）就接著推薦；真的一關都不剩才是「全部完成」
{const _n=g19Next;g19Next=function(){M17.skip=m17Free();try{const r=_n.apply(this,arguments);if(r)return r;const S=gameSeq();for(const g of new Set([FK_GRP,...Object.keys(S)])){const k=(S[g]||[]).find(x=>x!=='warm'&&!gameIsDone(x)),lv=k&&LEVELS.find(l=>l.key===k);if(lv)return{lv,g};}return null;}finally{M17.skip=false;}};}
// 過關：先找後面還沒練的免費關，再找前面沒練的，都練過就給後面第一個免費的；沒過（「先跳過這關」）照原本 iapNextFix
// 排在最後一關（情境玩法的最後）後面沒有了：從頭找第一個還沒練、沒上鎖的
{const _k=gameNextKey;gameNextKey=function(k){const n=_k.apply(this,arguments);if(!n)return[].concat(...Object.values(gameSeq())).find(x=>x!=='warm'&&x!==k&&!gameIsDone(x)&&!(m17Free()&&iapLocked(x)))||null;if(!m17Free()||!iapLocked(n)||!M17.res||M17.res.grade==='X')return n;
  const flat=[].concat(...Object.values(gameSeq())).filter(x=>x!=='warm'),at=flat.indexOf(k),ok=x=>x!==k&&!iapLocked(x),A=flat.slice(at+1).filter(ok),B=flat.slice(0,Math.max(at,0)).filter(ok);
  return A.find(x=>!gameIsDone(x))||B.find(x=>!gameIsDone(x))||A[0]||null;};}
const M17_FREEDONE='免費的關卡都練完了';
{const _f=finish;finish=function(res){M17.res=res;let r;try{r=_f.apply(this,arguments);}finally{M17.res=null;}
  try{if(m17Free()&&!guide.demo){const t=$('rsTodo');if(t&&/^全部完成/.test(gameTxt(t)))t.textContent=M17_FREEDONE+'！';}}catch(e){m17Log(e,'todo');}return r;};}
function m17Home(){try{if(!m17Free()||g19Next())return;const c=document.querySelector('#gmHome .g19-next');if(c)for(const el of c.querySelectorAll('small,.u22-kick'))if(!el.children.length&&/^全部完成/.test(gameTxt(el)))el.textContent=M17_FREEDONE;}catch(e){m17Log(e,'home');}}
{const _r=renderLevels;renderLevels=function(){const r=_r.apply(this,arguments);m17Home();return r;};}
{const _h=u26Home;u26Home=function(){const r=_h.apply(this,arguments);m17Home();return r;};}   // 首頁大卡的小字是這裡寫的
// 「拿 A」的分子：自由練習沒有等級（記「—」），練過就算，不然分母 38 永遠湊不滿
function m17A(){try{const n=LEVELS.filter(l=>best[l.key]==='A'||l.free&&best[l.key]==='—').length,t=gameProg().all[1],a=document.querySelector('#gmHomeX .u26-certs .u26-ch span'),b=document.querySelector('#gmPane_levels .u26-acount');if(a)u26Txt(a,'全部 '+n+'／'+t+' 關');if(b)u26Txt(b,'拿 A：'+n+'／'+t);}catch(e){m17Log(e,'count');}}
{const _h=u26Home;u26Home=function(){const r=_h.apply(this,arguments);m17A();return r;};}{const _v=u26Levels;u26Levels=function(){const r=_v.apply(this,arguments);m17A();return r;};}
i18n17o('MERGE',{'免費的關卡都練完了':'All free levels done','免費的關卡都練完了！':'You have finished all the free levels!'});
/* ---------- ② 租車櫃台題 ---------- */
const m17Cap=s=>s.charAt(0).toUpperCase()+s.slice(1),m17T=(zh,en)=>i18n17('MERGE',zh,en);
function m17Desk(){const A=R17_DESK[0],B=R17_DESK[1];if(!M17.desk0)M17.desk0=[{o:A.o,x:A.x,xo:A.xo},{o:B.o,x:B.x,xo:B.xo}];
 const r=REGION17[RG17.cur]||REGION17.tw;if(r.home){Object.assign(A,M17.desk0[0]);Object.assign(B,M17.desk0[1]);return;}
 const D=r17Doc(r)[0],zh=D[0].split(/[，。]/)[0],en=m17Cap(D[1].split(/;|\. /)[0]),why=m17T(D[0],m17Cap(D[1]));   // 答案＝REGION 的「要帶什麼」那一段；說明＝整句
 const jp=r===REGION17.jp;
 A.o=[m17T(zh,en),m17T('只帶國際駕照就好','Just the International Driving Permit'),jp?m17T('駕照的照片就好','Just a photo of the license'):
  r.a?m17T('只帶'+r.z+'駕照正本就好','Just the '+r.a+' driver\'s license'):m17T('只帶原駕照正本就好','Just my home driver\'s license')];
 A.x=why;A.xo=null;
 const tl=r17Toll(r);B.o=[M17.desk0[1].o[0],M17.desk0[1].o[1],m17T('不用：用我平常的收費感應器就好','No need: the toll tag I use at home will work')];B.x=M17.desk0[1].x;
 B.xo=Object.assign({},M17.desk0[1].xo,{2:m17T('日本的 ETC 要插卡。'+tl[0],'Japanese ETC needs a card. '+tl[1])});}
{const _d=r17DeskShow;r17DeskShow=function(){try{m17Desk();}catch(e){m17Log(e,'desk');}return _d.apply(this,arguments);};}
/* ---------- ③ 撞到人、腳踏車 ---------- */
// 這個物件是人形系統／腳踏車系統畫的（自己有被撞的姿勢）→ CRASH 不要轉它（轉了會把人的朝向弄亂，車子也會倒兩次）
function m17Own(o){if(typeof PPL==='undefined'||!PPL.on||!o)return false;const u=o.userData||{};return u.v23k!=null||u.v23s!=null||u.v23p!=null||!!(o.geometry&&o.geometry.userData.mvBike)||MV_BK_ENT.has(o);}
{const _f=c161Fall;c161Fall=function(o){if(M17.person||m17Own(o))return;return _f.apply(this,arguments);};}
// 撞到的是誰：離撞擊對象（有給物件就用它的位置，沒有就用撞擊點）最近的人；已經有坐姿的（教學關 v3、通學路）不重複
function m17Hit(){if(typeof PPL==='undefined'||!PPL.on)return false;const st=L&&L._st,why=(st&&st.pend&&st.pend.reason)||(stats.t-C161.whyT<.5?C161.why:'')||'';if(!/行人|小孩|小朋友|高齡者|志工|路人/.test(why))return false;
 const lo=C161.lastObj&&stats.t-C161.lastObj.t<.5&&C161.lastObj.o,p=lo&&lo.position,x=p?p.x:sim.hitX,z=p?p.z:sim.hitZ,R=p?1.3:2.2;let b=null,bd=R*R;
 for(const a of V23C.out){if(!a.key||!(a.type==='auto'||V23_HUMS.has(a.type)))continue;const d=(a.x-x)**2+(a.z-z)**2;if(d<bd){bd=d;b=a;}}
 if(b&&!b.down)M17.dn.set(b.key,stats.t);return !!b;}
{const _s=c161Serious;c161Serious=function(){try{M17.person=m17Hit();}catch(e){m17Log(e,'hit');}try{return _s.apply(this,arguments);}finally{M17.person=false;}};}
{const _g=v23Gather;v23Gather=function(){const out=_g.apply(this,arguments),W=V23C.stat;if(W)for(const a of W)if(a.m17){a.x=a.m17[0];a.z=a.m17[1];a.down=false;a.m17=null;}if(M17.dn.size)try{if(state!=='run'&&state!=='pause'&&state!=='result'&&state!=='replay')M17.dn.clear();else for(const a of out)if(a.key&&!a.down&&M17.dn.has(a.key)&&c161After(M17.dn.get(a.key))){if(W&&W.includes(a))a.m17=[a.x,a.z];a.down=true;pplDownPrep(a);PPL.downs.push(a);}}catch(e){m17Log(e,'down');}return out;};}
{const _s=startRun;startRun=function(){M17.dn.clear();return _s.apply(this,arguments);};}
// 看教練怎麼救、從失誤前重練：回到撞擊之前，誰都還沒被撞（不清掉的話，同一秒一到那位行人會自己坐下）
{const _r=restoreSnap;restoreSnap=function(sn,visual){if(visual)M17.dn.clear();return _r.apply(this,arguments);};}
{const _b=buildWorld;buildWorld=function(){M17.dn.clear();return _b.apply(this,arguments);};}
{const _e=endlessRespawn;endlessRespawn=function(){M17.dn.clear();return _e.apply(this,arguments);};}
/* ---------- ④ 清除練習紀錄 ---------- */
const M17_REC=['svc16','rest16','rent17','ferry17','sch17ach','ach17','kyt17'];   // 不清：iap（購買）、settings（地區也在裡面）、lang、ex17mode、nav17lv、kyt17live
function m17Zero(o,keep){for(const k in o)if(!(keep||[]).includes(k)){const v=o[k];o[k]=Array.isArray(v)?[]:v&&typeof v==='object'?{}:typeof v==='number'?0:typeof v==='boolean'?false:v;}}   // 記憶體裡的也要清，不然下次存檔又寫回去
function m17Reset(){for(const k of M17_REC)for(const p of['snowdojo.','jdojo.'])try{localStorage.removeItem(p+k);}catch(e){}
 try{SVC.best={};}catch(e){m17Log(e,'reset svc');}try{m17Zero(R17.store);}catch(e){m17Log(e,'reset rent');}try{m17Zero(FY.store,['line']);fySave();}catch(e){m17Log(e,'reset ferry');}
 try{const b=$('gmBook');if(b&&b.hidden){try{if(UI22&&UI22.obs)UI22.obs.delete(b);}catch(e){}b.remove();}}catch(e){m17Log(e,'reset book');}}   // 大補帖卡片上的最佳成績：下次打開重建
{const _r=gameResetProgress;gameResetProgress=function(){m17Reset();return _r.apply(this,arguments);};}
/* ---------- ⑤ 關卡頁：分段、地圖 ---------- */
try{if(!U26_SEG.some(x=>x[0]===FK_GRP)){const at=U26_SEG.findIndex(x=>x[0]==='trip')+1;U26_SEG.splice(at,0,[FK_GRP,'玩法']);U26_NEXTG[FK_GRP]='情境玩法';U13_SEGN[FK_GRP]='情境玩法';
  const seg=$('u26LvSeg');if(seg&&!seg.querySelector('[data-g="'+FK_GRP+'"]')){const b=gameEl('button','','玩法',null);b.type='button';b.dataset.g=FK_GRP;b.setAttribute('aria-pressed','false');b.addEventListener('click',()=>{u26LvSeg(FK_GRP,true);try{gameSfx('tap');}catch(e){}});seg.insertBefore(b,seg.children[at]||null);}}   // 分段列在 gameBoot 就建好了，這裡補一格
 const T=U13_REG.find(r=>r.k==='tyo');if(T)T.keys=['warm','rules','hwy','city','park','rain','school17','jnav17','rent17','ferry17','icmiss17','judge3','kyt17','judge2','judge'];
 gameCss('#u26LvSeg.u26-lvseg{grid-template-columns:repeat('+(I18N.on?3:6)+',minmax(0,1fr))}@media (min-width:640px){#u26LvSeg.u26-lvseg{grid-template-columns:repeat(6,minmax(0,1fr))}}');   // 英文字長：直拿排兩列
}catch(e){m17Log(e,'levels page');}
/* ---------- ⑥ 錯過交流道：匝道與收費站的速限 ---------- */
// 原本整關只有一面 100 的速限牌，開上匝道、進收費站時 HUD 還是 100，超速也照 100 判。匝道鼻端後立一面 40，HUD、導航卡、超速判定都用同一個數字（GRU.limit）；
//   插著 ETC 卡進 ETC 車道顯示 20（跟車道上「専用 20km/h」、[1.7-EXIT] 的 etc20 判定一樣；那一段的違規由 etc20 判，不重複算）；回到本線就是 100。
const M17_RAMP=40,M17_ETC=20,m17RampS=g=>g.sN+30;
function m17ExLim(){const c=sim,ic=EX_IC.find(x=>c.s>=x.g.sA&&c.s<x.g.sE+4),g=ic&&ic.g,E=L._st&&L._st.ex;if(!GRU.limit&&c.s<40)return;
 let v=100,z='ex100';
 if(g&&c.d>BANK+.5&&c.s>=m17RampS(g)){v=M17_RAMP;z='ex40'+ic.k;const k=c.d>g.isl.A[1]?'L':c.d>g.isl.B[1]?'M':'R',ln=(E&&E.lane)||k;if(E&&E.etc&&ln!=='L'&&c.s>g.sI0-14){v=M17_ETC;z='ex20'+ic.k;}}
 if(E&&g&&!guide.demo&&c.s>g.sT&&c.s<g.sN&&c.d>3.2&&E.m17Ramp!==ic.k+E.ret){E.m17Ramp=ic.k+E.ret;coach('前面匝道速限 '+M17_RAMP+'：在減速車道先慢下來','info',2.6,3);}
 if(GRU.limit===v)return;const first=!GRU.limit;GRU.limit=v;GRU.limZone=z;GRU.limOverT=0;if(v===M17_ETC)GRU.limViolZone=z;if(!guide.demo&&(first||v!==100))coach(v===M17_ETC?'ETC 車道要時速 20 以下':'速限 '+v+'（紅框藍字圓牌）','info',2.2,3);}
{const _r=gameRulesTick;gameRulesTick=function(){try{if(L&&L.ex17)m17ExLim();}catch(e){m17Log(e,'ex limit');}return _r.apply(this,arguments);};}
{const _b=fkBuild;fkBuild=function(lv){const r=_b.apply(this,arguments);try{if(lv&&lv.ex17&&FK.grp)for(const ic of EX_IC){const g=ic.g,s=m17RampS(g),p=posAt(s,g.wallOut(s)+.5);gSignPost(FK.grp,{x:p.x,y:p.y-.1,z:p.z},p.h,'limit'+M17_RAMP,.9,2.7);}}catch(e){m17Log(e,'ramp sign');}return r;};}   // 護欄外側，撞不到
i18n17('MERGE','前面匝道速限 40：在減速車道先慢下來','Ramp limit ahead: 40. Slow down in the deceleration lane');
// 找舊傷位置前車身先擺正：上一場煞車、撞擊的車頭下沉／側傾還留在車身上，照那個姿勢打射線會把「保險桿的傷」找到保險桿上面去；
//   高畫質的車頂積雪是另外一層，從雪地（選單的背景就是）過來要 1～2 秒才化掉 → 直接化掉，也不能把傷貼在雪上（雪一化，車頂那一處傷就跟著看不到）
{const _m=r17Meshes;r17Meshes=function(){const a=_m.apply(this,arguments),s=car&&car.userData.hqSnowM;return s?a.filter(o=>o!==s):a;};}
{const _g=r17Gen;r17Gen=function(){try{if(state!=='run'){Object.assign(susp,{p:0,pv:0,r:0,rv:0,h:0,hv:0});updateCarVisual(1/60,performance.now());if(typeof HQC!=='undefined'&&HQC.uSnowD)HQC.uSnowD.value=0;if(car&&car.userData.hqSnowM)car.userData.hqSnowM.visible=false;}}catch(e){m17Log(e,'rest pose');}return _g.apply(this,arguments);};}
/* ---------- ⑦ 還車結算單：「完美還車」章不壓字、窄螢幕三個按鈕排得下 ---------- */
// 章的位置原本是固定的（左 33%、下 62 px）：英文的字比較長、窄螢幕的列比較擠，會壓到還車時間或「ETC 卡」那一列 → 量出每一行字的位置，找離原位最近、完全不壓字的地方，真的放不下才縮小
function m17Stamp(){const st=$('r17Stamp'),box=st&&st.offsetParent;if(!box||!box.offsetWidth)return;const B=box.getBoundingClientRect(),T=[],rg=document.createRange(),w=document.createTreeWalker(box,NodeFilter.SHOW_TEXT);
 for(let n=w.nextNode();n;n=w.nextNode()){if(st.contains(n)||!n.nodeValue.trim())continue;rg.selectNodeContents(n);for(const c of rg.getClientRects())T.push([c.left-B.left,c.top-B.top+2,c.right-B.left,c.bottom-B.top-2]);}   // 行高比字高：上下各讓 2 px
 const W=B.width,H=B.height,x0=W*.33+49,y0=H-111;let best=null;
 for(const D of[98,90,82,74,66,58]){const r=D/2+2;let bd=1e9;for(let y=r+2;y<=H-r;y+=3)for(let x=r+4;x<=W-r-4;x+=3){const d=(x-x0)**2+(y-y0)**2;if(d>=bd)continue;if(T.some(t=>{const a=Math.max(t[0]-x,0,x-t[2]),b=Math.max(t[1]-y,0,y-t[3]);return a*a+b*b<r*r;}))continue;bd=d;best=[x,y,D];}if(best)break;}
 if(!best)return;const[x,y,D]=best;Object.assign(st.style,{boxSizing:'border-box',left:(x-D/2)+'px',top:(y-D/2)+'px',bottom:'auto',width:D+'px',height:D+'px',fontSize:(17*D/98).toFixed(1)+'px',borderWidth:(5*D/98).toFixed(1)+'px'});}
{const _s=r17SettleOpen;r17SettleOpen=function(){const r=_s.apply(this,arguments);try{m17Stamp();}catch(e){m17Log(e,'stamp');}return r;};}
addEventListener('resize',()=>{if($('r17Stamp'))requestAnimationFrame(()=>{try{m17Stamp();}catch(e){m17Log(e,'stamp');}});});
gameCss('.r17-fin{grid-template-columns:minmax(0,1.2fr) minmax(0,1fr) minmax(0,1fr)!important}@media (max-width:430px){.r17-fin .btn{padding-left:5px;padding-right:5px;line-height:1.15;white-space:normal}}@media (max-width:374px){.r17-fin .btn{font-size:14px}.r17-rr span,.r17-rr b{min-width:0}}');
try{if(window.__dojo)window.__dojo.m17={M17,reset:()=>gameResetProgress(),desk:m17Desk,own:m17Own,hit:m17Hit,free:m17Free,exLim:m17ExLim,rampS:m17RampS};}catch(e){}
/* ===== [1.7-MERGE] end ===== */
