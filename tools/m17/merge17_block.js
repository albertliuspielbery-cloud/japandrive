/* ===== [1.7-MERGE] 1.7 整合：各段落之間要互相配合的地方（一定放在最後一段） =====
   ① 「下一關」推薦（首頁、關卡頁、結果頁）跳過還鎖著的完整版關卡；免費的都練完時不說「全部完成」。
   ② 租車櫃台題依地區換：證件答案直接用 [1.7-REGION] 的 r17Doc、收費比較用 r17Toll，不另寫一份；台灣照 [1.7-RENT] 原句。
   ③ 撞到人：[1.6.1-CRASH] 不再轉動人和腳踏車（[1.6.1-PPL] 自己擺坐姿）；每一種關卡的行人被撞都坐到地上（原本只有教學關的人和通學路）。
   原始碼 tools/m17/merge17_block.js，python3 tools/m17/merge17.py block 放進 index.html。測試 tools/suites/tmerge17.js。 */
const M17={skip:false,res:null,dn:new Set(),person:false,desk0:null,err:0};
function m17Log(e,w){if(M17.err++<8){console.warn('[1.7-MERGE]',w,e);try{__elog(e,'m17 '+w);}catch(_){}}}
/* ---------- ① 下一關 ---------- */
const m17Free=()=>typeof IAP!=='undefined'&&IAP.active&&!IAP.owned;   // 有鎖、還沒買
{const _d=gameIsDone;gameIsDone=function(k){return M17.skip&&iapLocked(k)?true:_d.apply(this,arguments);};}
{const _n=g19Next;g19Next=function(){if(!m17Free())return _n.apply(this,arguments);M17.skip=true;try{return _n.apply(this,arguments);}finally{M17.skip=false;}};}
// 過關：先找後面還沒練的免費關，再找前面沒練的，都練過就給後面第一個免費的；沒過（「先跳過這關」）照原本 iapNextFix
{const _k=gameNextKey;gameNextKey=function(k){const n=_k.apply(this,arguments);if(!n||!m17Free()||!iapLocked(n)||!M17.res||M17.res.grade==='X')return n;
  const flat=[].concat(...Object.values(gameSeq())).filter(x=>x!=='warm'),at=flat.indexOf(k),ok=x=>x!==k&&!iapLocked(x),A=flat.slice(at+1).filter(ok),B=flat.slice(0,Math.max(at,0)).filter(ok);
  return A.find(x=>!gameIsDone(x))||B.find(x=>!gameIsDone(x))||A[0]||null;};}
const M17_FREEDONE='免費的關卡都練完了';
{const _f=finish;finish=function(res){M17.res=res;let r;try{r=_f.apply(this,arguments);}finally{M17.res=null;}
  try{if(m17Free()&&!guide.demo){const t=$('rsTodo');if(t&&/^全部完成/.test(gameTxt(t)))t.textContent=M17_FREEDONE+'！';}}catch(e){m17Log(e,'todo');}return r;};}
function m17Home(){try{if(!m17Free()||g19Next())return;const c=document.querySelector('#gmHome .g19-next');if(c)for(const el of c.querySelectorAll('small,.u22-kick'))if(!el.children.length&&/^全部完成/.test(gameTxt(el)))el.textContent=M17_FREEDONE;}catch(e){m17Log(e,'home');}}
{const _r=renderLevels;renderLevels=function(){const r=_r.apply(this,arguments);m17Home();return r;};}
{const _h=u26Home;u26Home=function(){const r=_h.apply(this,arguments);m17Home();return r;};}   // 首頁大卡的小字是這裡寫的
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
 if(b&&!b.down)M17.dn.add(b.key);return !!b;}
{const _s=c161Serious;c161Serious=function(){try{M17.person=m17Hit();}catch(e){m17Log(e,'hit');}try{return _s.apply(this,arguments);}finally{M17.person=false;}};}
{const _g=v23Gather;v23Gather=function(){const out=_g.apply(this,arguments);if(M17.dn.size)try{if(state!=='run'&&state!=='pause'&&state!=='result'&&state!=='replay')M17.dn.clear();else for(const a of out)if(a.key&&!a.down&&M17.dn.has(a.key)){a.down=true;pplDownPrep(a);PPL.downs.push(a);}}catch(e){m17Log(e,'down');}return out;};}
{const _s=startRun;startRun=function(){M17.dn.clear();return _s.apply(this,arguments);};}
{const _b=buildWorld;buildWorld=function(){M17.dn.clear();return _b.apply(this,arguments);};}
{const _e=endlessRespawn;endlessRespawn=function(){M17.dn.clear();return _e.apply(this,arguments);};}
try{if(window.__dojo)window.__dojo.m17={M17,desk:m17Desk,own:m17Own,hit:m17Hit,free:m17Free};}catch(e){}
/* ===== [1.7-MERGE] end ===== */
