/* ===== [1.8-TREE] 針葉樹有大有小（使用者看八甲田「酸ヶ湯」：「松樹可以有大有小 各關」） =====
   做法：樹照原本種好（位置、棵數、樹種、亂數都不變），種完那一刻只改每一棵 instance 的「高」和「寬」。
     所以三角形不變；近景／遠景／「借」到近景群組、樹影、腳下暗影、碰撞框、鏡頭避讓，都是讀同一個 instance 的大小，自動一致。
   大小怎麼決定（wdPlan）：只看「哪一關＋這棵樹的位置」算出來的亂數（不吃 R()／Math.random／visR）→ 同一關每次進來都一樣，也不會動到別的東西。
     先挑大樹（大樹之間至少隔 8 m），大樹 10 m 內多半配小樹、樹苗；路邊第一排樹苗多一點（林緣）。大約：樹苗 1.5 成、小樹 2 成、中等 4.5 成、大樹 2 成。
     高：樹苗 2.2～4.4 m、大樹到這一關原本最高的樹（八甲田、日光、箱根原本整批偏矮，放寬到 13.5／16 m）。
     寬：跟高不是等比（小樹比較胖、大樹比較瘦高），另外每棵胖瘦 ±12%；樹幹跟著寬走。
     八甲田上山到地獄沼（使用者看的那一段）路邊前排照順序排（WD_MIX）：每十棵有 4 棵樹苗、2 棵小樹、1 棵中等、1 棵偏高、2 棵大樹，胖瘦 ±20%。
   不會變差的保證：每一棵的樹冠都不比原本寬（只有八甲田前排的大樹可以，而且樹冠邊緣要離路中心 7.2 m 以上）→ 不會伸進車道、不會多擋標誌號誌、不會插進房子電線護欄雪牆；
     看得到主要景色的路段（WD_LV 的 view：二世谷羊蹄山、八甲田迴廊以後、日光的湖；az：從路上看過去擋在富士山前面的樹）每一棵都不比原本高。
     樹頂不超出原本裁切用的包圍球 → 裁切、遠近換幾何的時機跟原本一樣，三角形一模一樣。
   哪些樹：分層樹（VIS4，雪地關和一般關）、美瑛防風林（v19Inst）、F24 路線樹、日光／箱根／八甲田山坡樹（nkTreesAdd）、二世谷樹林、
     高畫質街景樹（輕井澤落葉松・杉）、葉片卡樹（s2MakeIMs，高速公路等，跟標準畫質同一棵同樣高）、烤進地形塊的杉林（V21P.cedar）。
     闊葉樹、椰子、竹、行道樹、生垣、庭木、結霜的落葉樹不動。
   WD18.on=false（測試、對照圖用）再進關＝改前。原始檔 tools/tree18/p1_trees.js，python3 tools/tree18/inject.py 放進 index.html。測試 tools/suites/ttree18.js。 */
const WD18={on:true,err:0,rec:new Map(),seed:0,view:null,o:null,st:{},big:8,sz:new Map(),sg:new Map()};
// hx＝這一關大樹最高幾公尺（沒寫＝原本最高的那棵）；lo＝樹苗最矮；view＝這些里程的樹不能比原本高；az＝富士山的方位（fjBuild／hkBuild 同一個算法），開車時擋在它前面的樹不能比原本高（aw＝左右各多寬，at＝只看這段里程的眼睛；八甲田＝快到酸ヶ湯時，正前方的兩座山和閘門）；mix＝這一段路邊前排照順序排高矮（WD_MIX），每一眼都看得到高、中、矮
const WD_LV={hakkoda:{hx:13.5,lo:2.6,view:lv=>[[1400,1e9]],mix:{s0:560,s1:1400,d:30,ph:[0,0]},az:lv=>posAt(893,0).h,aw:.13,at:[880,908]},niseko:{view:lv=>[[2750,1e9]]},fuji:{az:lv=>posAt(3175,0).h+.35},hakone:{hx:16,az:lv=>lv.nk&&lv.nk.LAKE?posAt(lv.nk.LAKE[1]-40,0).h-.32:null},nikko:{hx:16,view:lv=>lv.nk&&lv.nk.LAKE?[[lv.nk.LAKE[0]-150,1e9]]:null},nikko2:{hx:16}};
function wdLog(e,w){if(WD18.err++<6){console.warn('[1.8-TREE]',w,e);try{__elog(e,'trees18 '+w);}catch(_){}}}
function wdH(x,z,k){let h=(Math.imul(Math.round(x*16),374761393)^Math.imul(Math.round(z*16),668265263)^Math.imul(k+1,1274126177)^WD18.seed)|0;h=Math.imul(h^h>>>15,2246822519);h=Math.imul(h^h>>>13,3266489917);return((h^h>>>16)>>>0)/4294967296;}
const wdKey=(x,z)=>Math.round(x*8)+','+Math.round(z*8);
{const _b=buildWorld;buildWorld=function(lv){const W=WD18;W.rec.clear();W.st={n:0,pm:0};W.seen=null;W.cp=null;W.sz.clear();W.sg.clear();const k=lv&&lv.key||'';let h=2166136261;for(let i=0;i<k.length;i++)h=Math.imul(h^k.charCodeAt(i),16777619);W.seed=h|0;W.o=WD_LV[k]||{};W.view=null;W.az=null;W.vk=null;return _b.apply(this,arguments);};}
// 最近的路點：[里程, 離路中心]（粗略，每 8 m 一點）
function wdNear(x,z){const W=WD18;if(!pts||!pts.length||L&&L.pad)return[0,99];if(W.cp!==pts||W.cn!==pts.length||W.c0!==pts[0].x){W.cp=pts;W.cn=pts.length;W.c0=pts[0].x;const n=Math.ceil(pts.length/8);W.cx=new Float64Array(n);W.cz=new Float64Array(n);for(let i=0;i<n;i++){W.cx[i]=pts[i*8].x;W.cz[i]=pts[i*8].z;}}
 const X=W.cx,Z=W.cz;let b=0,bd=1e18;for(let i=0;i<X.length;i++){const p=X[i]-x,q=Z[i]-z,d=p*p+q*q;if(d<bd){bd=d;b=i;}}return[pts[b*8].s,Math.sqrt(bd)];}
function wdView(s,x,z){const W=WD18;if(W.vk!==L){W.vk=L;W.view=W.o.view?W.o.view(L):null;W.az=W.o.az?W.o.az(L):null;}const tn=L&&L.tunnel;if(tn&&tn.s0!=null&&s>tn.s0-25&&s<tn.s1+25)return true;   // 隧道上面的山坡、洞口旁：不長高
 if(W.view&&W.view.some(v=>s>v[0]&&s<v[1]))return true;
 if(W.az!=null)for(let A=W.o.at,i=A?A[0]:Math.max(0,Math.round(s)-140),n=A?A[1]:Math.min(pts.length,s+12);i<n;i+=8){const q=pts[i];if(Math.abs(wrapA(q.h-W.az))<1&&Math.abs(wrapA(Math.atan2(x-q.x,z-q.z)-W.az))<(W.o.aw||.42))return true;}return false;}
// 前排的順序：1 樹苗、2 小樹、3 中等、4 偏高、5 大樹（10 棵一輪；高度、胖瘦另外照每一棵的亂數）
const WD_MIX=[1,2,5,1,3,2,1,4,1,5];
// 視線：從玩家車道往前 30～80 m 看路兩邊（標誌、號誌、反射鏡、看板會在的地方：離中心 4.8～7.5 m 和正上方，離地 1.5～5.5 m），
//   這棵樹長高以後會不會擋到「原本沒擋到」的地方。樹當圓錐算（比畫出來的胖）；會的話 wdPlan 就不讓它比原本高、比原本寬
const _wdQ=[-7.5,-6,-4.8,0,4.8,6,7.5],_wdC=[];
function wdSight(t){const n=pts.length;if(!n||L.pad||t.dr>26)return false;const R=Math.max(t.R,t.r),y0=t.y,i0=Math.round(t.s);if(y0==null)return false;
 for(let e=Math.max(0,i0-84);e<Math.min(n,i0+12);e+=4){const p=pts[e],ex=p.x+LANE*Math.cos(p.h),ez=p.z-LANE*Math.sin(p.h),ax=t.x-ex,az=t.z-ez,ta=Math.hypot(ax,az);if(ta<4||ta>84)continue;
  for(let g=30;g<=80;g+=5){const q=pts[e+g];if(!q)break;for(const d of _wdQ){const bx=q.x+d*Math.cos(q.h)-ex,bz=q.z-d*Math.sin(q.h)-ez,L2=bx*bx+bz*bz,u=(ax*bx+az*bz)/L2;if(u<=0||u>=1)continue;const w=Math.abs(ax*bz-az*bx)/Math.sqrt(L2);if(w>=R+.15)continue;
    for(const h of[1.25,2.9])for(const k of[1.5,3,5.5]){const y=p.y+h+(q.y+k-p.y-h)*u-y0;if(y<0)continue;const a=1-.95*y/t.h,b=1-.95*y/t.H;if(y<t.h&&w<t.r*a+.15&&!(y<t.H&&w<t.R*b))return true;}}}}return false;}
/* T：[{x,z,H 原本多高,R 原本樹冠半徑}] → 每棵加 h（新的高）、r（新的樹冠半徑，≤R）。o.lo／o.hx 覆寫；o.row＝人種的防風林（一排，變化小）；o.pine＝赤松（傘狀，不做樹苗） */
function wdPlan(T,o){const t0=performance.now();wdPlan0(T,o);WD18.st.pm=+(WD18.st.pm+performance.now()-t0).toFixed(1);}
function wdPlan0(T,o){o=o||{};const W=WD18,n=T.length;if(!n)return;const hs=T.map(t=>t.H).sort((a,b)=>a-b),mid=hs[n>>1],h0=hs[0],h1=hs[n-1],hx=Math.max(o.hx||W.o.hx||0,h1),lo=o.lo||W.o.lo||2.2,rm=T.map(t=>t.R/t.H).sort((a,b)=>a-b)[n>>1];
 const C=9,G=new Map(),ck=(x,z)=>Math.floor(x/C)*65536+Math.floor(z/C),near=(t,r,f)=>{const m=Math.ceil(r/C),i0=Math.floor(t.x/C),j0=Math.floor(t.z/C);for(let i=i0-m;i<=i0+m;i++)for(let j=j0-m;j<=j0+m;j++){const a=G.get(i*65536+j);if(a)for(const q of a)if((q.x-t.x)**2+(q.z-t.z)**2<r*r&&f(q))return true;}return false;};
 for(const t of T){t.u=wdH(t.x,t.z,1);t.q=.6*t.u+.4*(t.H-h0)/Math.max(.5,h1-h0);const e=wdNear(t.x,t.z);t.s=e[0];t.sv=wdView(e[0],t.x,t.z);t.dr=e[1];}
 const mx=W.o.mix;if(mx&&!o.town){const F=[[],[]];for(const t of T)if(!t.sv&&t.s>mx.s0&&t.s<mx.s1&&t.dr<mx.d){const l=locate(t.x,t.z,clamp(Math.round(t.s),0,pts.length-1));t.s=l.s;t.dr=Math.min(t.dr,Math.abs(l.d));F[l.d>0?0:1].push(t);}F.forEach((a,k)=>a.sort((p,q)=>p.s-q.s||p.dr-q.dr).forEach((t,i)=>{t.mx=WD_MIX[(i+mx.ph[k])%10];}));}
 const S=T.filter(t=>!t.mx).sort((a,b)=>b.q-a.q||a.x-b.x||a.z-b.z),nb=o.row?0:Math.max(1,Math.round(n*.2));let c=0;
 for(const t of S){if(c>=nb)break;if(t.q<.45)break;if(near(t,W.big,()=>true))continue;t.big=1;c++;const k=ck(t.x,t.z);let a=G.get(k);if(!a)G.set(k,a=[]);a.push(t);}
 for(const t of T)if(t.mx===5)G.set(ck(t.x,t.z),(G.get(ck(t.x,t.z))||[]).concat(t));
 for(const t of T){const v=wdH(t.x,t.z,2),w=wdH(t.x,t.z,3),f=wdH(t.x,t.z,4);let h;
  if(o.row)h=v<.13?t.H*(.42+.25*w):t.H*(.78+.3*w);
  else if(t.mx)h=[0,lerp(lo,3.7,w),lerp(3.9,4.9,w),lerp(6,7.4,w),lerp(8.2,9.6,w),lerp(hx-2.2,hx,w)][t.mx];
  else if(t.big)h=lerp(Math.min(mid*1.28,hx),hx,Math.pow(w,1.1));
  else{const nx=near(t,10,()=>true),ed=t.dr<17,pa=(nx?.2:.1)+(ed?.05:0),pb=pa+(nx?.23:.15);
   h=v<pa?(o.pine?4.6+1.6*w:lerp(lo,Math.max(lo+1,Math.min(4.4,mid*.55)),w)):v<pb?lerp(Math.min(4.4,mid*.55),mid*.78,w):mid*(.84+.46*w);}
  if(o.town)h=Math.max(3.4,h);
  h=t.mx?Math.min(h,hx):Math.min(h,Math.max(t.H,t.R/rm*1.5),hx);if(t.sv||o.town)h=Math.min(h,t.H);if(t.cap)h=Math.min(h,Math.max(t.H,t.cap));
  t.h=h;t.r=Math.min(t.R,t.R*Math.pow(h/t.H,.74)*(.9+.24*f));
  if(t.mx)t.r=Math.min(rm*h*Math.pow(mid/h,.26)*(.8+.42*f),Math.max(t.R,Math.abs(t.s-HD_P.GATE)<16?0:t.dr-7.2));   // 前排：胖瘦照新的高度算；要比原本寬，樹冠邊緣得離路中心 7.2 m 以上（標誌、雪牆頂的外面），閘門旁不放寬
  if((h>t.H||t.r>t.R)&&wdSight(t)){t.h=Math.min(h,t.H);t.r=Math.min(t.r,t.R);W.st.sg=(W.st.sg||0)+1;}}
 W.st.n+=n;}
const _wdM=new THREE.Matrix4(),_wdB=new Map();
// 幾何的頂高、最寬半徑（樹幹不算）
function wdGeo(g){const P=g.attributes.position;let b=_wdB.get(P);if(!b){let y=0,r=0;for(let i=0;i<P.count;i++){y=Math.max(y,P.getY(i));r=Math.max(r,P.getX(i)**2+P.getZ(i)**2);}_wdB.set(P,b=[y,Math.sqrt(r)]);}return b;}
// 記下每棵樹原本的方向和大小（矩陣前三欄）＋改了幾倍（寬、高）：算影子時用
function wdOrg(Z,a,k,x,z,fw,fh){const q=wdKey(x,z);if(!Z.has(q))Z.set(q,[a[k],a[k+1],a[k+2],a[k+4],a[k+5],a[k+6],a[k+8],a[k+9],a[k+10],fw,fh]);}
const wdLen=(a,k)=>Math.hypot(a[k],a[k+1],a[k+2]);
// 樹頂要在原本的包圍球裡（球不變＝裁切和換遠近幾何的時機不變）
function wdCap(sp,x,y,z){if(!sp)return 0;const c=sp.center,h2=(x-c.x)**2+(z-c.z)**2,r=sp.radius-.3,q=r*r-h2;return q>0?c.y+Math.sqrt(q)-y:0;}
/* 一批 InstancedMesh：E＝[{a 矩陣陣列, n 棵數, g 幾何, sp 包圍球, im, vtp}]。vtp 有樹種時只動針葉（sp<4.5），高度算進 shader 的個別高矮 */
const WD_W4=[.8,1,1.6,.62,.82];
function wdList(E){const T=[];for(const e of E){const gb=wdGeo(e.g);for(let i=0;i<e.n;i++){const k=i*16,a=e.a,sx=wdLen(a,k),sy=wdLen(a,k+4);if(sx<1e-4||sy<1e-4)continue;let hv=1,wv=1,top=gb[0],pine=false;
   if(e.vtp){const s=e.vtp.getX(i);if(s>4.5)continue;const z=e.vtp.getZ(i);hv=e.vtp.getW(i)||1;wv=(z<1?1:Math.floor(z)/100)*WD_W4[Math.round(s)];pine=s>1.5&&s<2.5;if(pine)top=7.4;}
   T.push({x:a[k+12],y:a[k+13],z:a[k+14],H:top*sy*hv,R:gb[1]*sx*wv,e,k,sx,sy,pine});}}return T;}
function wdApply(E,o){const T=[],P=[];for(const t of wdList(E)){t.cap=wdCap(t.e.sp,t.x,t.y,t.z);(t.pine?P:T).push(t);}
 wdPlan(T,o);wdPlan(P,Object.assign({pine:1},o));
 for(const A of[T,P])for(const t of A){const a=t.e.a,k=t.k,fw=t.r/t.R,fh=t.h/t.H;wdOrg(t.e.sg?WD18.sg:WD18.sz,a,k,t.x,t.z,fw,fh);if(o&&o.rec)WD18.rec.set(wdKey(t.x,t.z),{sx:t.sx,sy:t.sy,fw,h:t.h});for(let j=0;j<3;j++){a[k+j]*=fw;a[k+4+j]*=fh;a[k+8+j]*=fw;}}
 for(const e of E)if(e.im)e.im.instanceMatrix.needsUpdate=true;}
const wdIM=(im,g,sp,vtp)=>({a:im.instanceMatrix.array,n:im.userData.full||im.instanceMatrix.count,g,sp,im,vtp});
/* ---------- 分層樹（VIS4；針葉樹在白樺那一次呼叫才建，所以看回傳的每一個） ---------- */
{const _i=instChunks;instChunks=function(geo,mat,list,place,CH){const out=_i.apply(this,arguments);if(WD18.on&&L&&!(f24Sum(L)&&L.v19))try{   // 非雪季路線的樹等一下會整批換成 F24 的樹種，在那裡處理
  const E=out.filter(m=>m.isInstancedMesh&&m.material===MAT.tree&&m.geometry.attributes.vtp&&m.geometry.attributes.position===TREE_GEO.attributes.position).map(m=>wdIM(m,TREE_GEO,m.geometry.boundingSphere,m.geometry.attributes.vtp));if(E.length)wdApply(E,{rec:1});}catch(e){wdLog(e,'chunks');}return out;};}
/* ---------- 美瑛遠處的防風林：一排一排人種的，只有小變化、偶爾一棵補種的小樹 ---------- */
{const _v=v19Inst;v19Inst=function(geo,mat,list){const im=_v.apply(this,arguments);if(WD18.on&&mat===MAT.tree)try{wdApply([wdIM(im,TREE_GEO,null,im.geometry.attributes.vtp)],{row:1,rec:1});}catch(e){wdLog(e,'rows');}return im;};}
/* ---------- F24 路線樹（富士、京都、九州）；日光／箱根／八甲田的山坡樹 ---------- */
const WD_SP=/^(cedar|larch|hinoki|hdfir)$/;
const wdF24=ims=>ims.filter(m=>{const G=F24.trees.geo;for(const k in G)if(G[k].hi===m.userData.f24.hi)return WD_SP.test(k);return false;}).map(m=>wdIM(m,m.userData.f24.hi,m.userData.f24.sph));
{const _f=f24TreeSwap;f24TreeSwap=function(lv){const r=_f.apply(this,arguments);if(WD18.on&&!nkIs(lv)&&F24.trees.ims.length)try{wdApply(wdF24(F24.trees.ims));}catch(e){wdLog(e,'f24');}return r;};}
{const _n=nkTreesAdd;nkTreesAdd=function(){const r=_n.apply(this,arguments);if(WD18.on&&NK.treeIMs)try{wdApply(wdF24(NK.treeIMs));}catch(e){wdLog(e,'hill');}return r;};}
// 八甲田地上的樹影：長度本來就照樹高，寬度改照樹冠（原本是用高算的）
{const _d=hdTreeDress;hdTreeDress=function(){const r=_d.apply(this,arguments);if(WD18.on)try{for(const t of HD18.tdr||[]){if(t.tw)continue;const a=t.im.instanceMatrix.array,b=t.sh.instanceMatrix.array;for(let i=0;i<t.im.userData.full;i++){const k=i*16,q=wdLen(a,k)/Math.max(1e-4,wdLen(a,k+4));for(let j=0;j<3;j++)b[k+j]*=q;}t.sh.instanceMatrix.needsUpdate=true;}}catch(e){wdLog(e,'hd shade');}return r;};}
/* ---------- 二世谷樹林（0／1＝針葉近／遠，2＝結霜的落葉樹不動） ---------- */
{const _g=nisTreeGeo;nisTreeGeo=function(k){const g=_g.apply(this,arguments);(WD18.nis||(WD18.nis=new WeakMap())).set(g.attributes.position,k);return g;};
 const _f=nisForest;nisForest=function(){const r=_f.apply(this,arguments);if(WD18.on)try{wdApply(NIS.forest.filter(m=>WD18.nis.get(m.geometry.attributes.position)<2).map(m=>wdIM(m,m.geometry,m.geometry.boundingSphere)));}catch(e){wdLog(e,'niseko');}return r;};}
/* ---------- 高畫質街景樹（輕井澤的落葉松和杉、鎮上零星的杉） ---------- */
{const _h=hqTreesBuild;hqTreesBuild=function(){const r=_h.apply(this,arguments);if(WD18.on)try{const E=[];if(R2.on)for(const q of R2.tims){if(WD_SP.test(q.sp))E.push({a:q.mx,n:q.N,g:q.hi.geometry,sp:null});}else for(const m of HQ_.ims)for(const k in HQ_.geo)if(WD_SP.test(k)&&HQ_.geo[k].hi===m.userData.hq.hi)E.push({a:m.instanceMatrix.array,n:m.instanceMatrix.count,g:m.userData.hq.hi,sp:m.userData.hq.sph,im:m});
   if(E.length)wdApply(E,{town:L.key!=='karuizawa'});}catch(e){wdLog(e,'hq');}return r;};}
/* ---------- 葉片卡樹（高畫質的高速公路、雨天…）：照原本的大小建（亂數、包圍球不變），再改成跟標準畫質那一棵同樣高 ---------- */
{const _m=s2MakeIMs;s2MakeIMs=function(inst){if(!WD18.on||!WD18.rec.size)return _m.apply(this,arguments);const W=WD18,n0=S2.gims.length;for(const t of inst){const q=W.rec.get(wdKey(t.x,t.z));if(q)t.sc=clamp(q.sy,.3,1.5);}
  const r=_m.apply(this,arguments);try{const E=[];for(const m of S2.gims.slice(n0)){const u=m.userData.s2t;if(!WD_SP.test(u.sp))continue;const a=m.instanceMatrix.array,top=wdGeo(u.hi)[0],b=[];
    for(let i=0;i<u.full;i++){const k=i*16,q=W.rec.get(wdKey(a[k+12],a[k+14]));if(!q){b.push(i);continue;}const sy=wdLen(a,k+4),h=Math.min(q.h,Math.max(top*sy,wdCap(u.sph,a[k+12],a[k+13],a[k+14]))),fh=h/(top*sy);wdOrg(W.sg,a,k,a[k+12],a[k+14],q.fw,fh);for(let j=0;j<3;j++){a[k+j]*=q.fw;a[k+4+j]*=fh;a[k+8+j]*=q.fw;}}
    m.instanceMatrix.needsUpdate=true;if(b.length){const c=new Float32Array(b.length*16);b.forEach((i,j)=>c.set(a.subarray(i*16,i*16+16),j*16));E.push({a:c,n:b.length,g:u.hi,sp:u.sph,to:a,b,m});}}
   if(E.length){for(const e of E)e.sg=1;wdApply(E,{lo:4.5});for(const e of E)e.b.forEach((i,j)=>e.to.set(e.a.subarray(j*16,j*16+16),i*16));}   // 原本是闊葉樹、高畫質換成杉的那幾棵：不做樹苗（標準畫質那裡是一棵大樹）
  }catch(e){wdLog(e,'cards');}return r;};}
/* ---------- 烤進地形塊的杉林（v21sForest、神社後面）：換一個「以樹腳為中心縮放」的座標函式；高度在畫第一個頂點時才算（那時已經抽完原本的亂數） ---------- */
{const _c=V21P.cedar;V21P.cedar=function(C,R,x,z,k){if(!WD18.on||S2.dry||!C||!C.T)return _c.apply(this,arguments);if(WD18.soft){const o=C.T([x,0,z]);WD18.soft.push([o[0],o[2]]);}const a=[...arguments];try{const T=C.T,o=T([x,0,z]),rv=[],leaf=s2Use(C),W=WD18,R0=(leaf?2.3:1.7)*(k||1);let f=null;
   const fit=()=>{const H=leaf?13.3*(k||1):(9+(rv[1]??.5)*5)*(k||1),u=wdH(o[0],o[2],1),v=wdH(o[0],o[2],2),w=wdH(o[0],o[2],3),big=!C._wd&&u>.45;let h=big?lerp(13,17,w):v<(C._wd?.3:.15)?lerp(2.6,4.4,w):v<.6?lerp(4.6,8.5,w):lerp(8.5,12,w);if(big)C._wd=1;
    const e=wdNear(o[0],o[2]);h=Math.min(h,H*1.35);if(h>H&&(wdView(e[0],o[0],o[2])||wdSight({x:o[0],y:o[1],z:o[2],H,R:R0,h,r:R0,s:e[0],dr:e[1]})))h=H;W.st.n++;f=[Math.min(1,Math.pow(h/H,.74)*(.9+.24*wdH(o[0],o[2],4))),h/H,h];if(W.bk)W.bk.push([o[0],o[1],o[2],H,h,f[0],R0]);};
   a[0]=Object.assign({},C,{T:p=>{if(!f)fit();return T([x+(p[0]-x)*f[0],p[1]*f[1],z+(p[2]-z)*f[0]]);}});a[1]=()=>{const q=R();rv.push(q);return q;};}catch(e){wdLog(e,'cedar');return _c.apply(this,arguments);}return _c.apply(this,a);};}
/* ---------- 房子、看板、防雪柵旁邊：整關蓋好以後，樹冠會插進去的那幾棵縮小，縮到碰不到為止 ----------
   （原本就有一些樹的枝葉長進房子裡；房子是後來才蓋的，種樹時不知道。）只看人造物：街景塊、方塊樓、看板、二世谷的柵欄和建築；離樹腳 0.8 m 以下、枯草色的東西 2.6 m 以下不算。
   同一棵樹的每一份（標準、高畫質、腳下暗影、鏡頭避讓）一起改。只縮小，不搬不刪。 */
{const _b=V21P.bush;V21P.bush=function(C,R,x,z){if(C&&C.T&&!S2.dry&&WD18.soft)try{const o=C.T([x,0,z]);WD18.soft.push([o[0],o[2]]);}catch(e){}return _b.apply(this,arguments);};}
function wdHouses(lv){const W=WD18;if(!W.on||!world||!L||L.pad||L.endless)return;const E=[];
 for(const m of treeIMs)if(m.material===MAT.tree){const g=m.userData.visHi||m.geometry;if(g.attributes.vtp&&g.attributes.position===TREE_GEO.attributes.position)E.push(wdIM(m,TREE_GEO,null,g.attributes.vtp));}
 E.push(...wdF24(F24.trees.ims));if(typeof NIS!=='undefined'&&L.key==='niseko')for(const m of NIS.forest||[])if(W.nis.get(m.geometry.attributes.position)<2)E.push(wdIM(m,m.geometry,null));
 for(const m of S2.gims)if(WD_SP.test(m.userData.s2t.sp))E.push(wdIM(m,m.userData.s2t.hi,null));
 if(R2.on||R2.tims.length)for(const q of R2.tims)if(WD_SP.test(q.sp)&&q.hi.parent)E.push({a:q.mx,n:q.N,g:q.hi.geometry});for(const m of HQ_.ims)for(const k in HQ_.geo)if(WD_SP.test(k)&&HQ_.geo[k].hi===m.userData.hq.hi)E.push(wdIM(m,m.userData.hq.hi,null));
 const T=wdList(E),n=T.length;if(!n)return;if(W.sn!==n||!W.seen){W.sn=n;W.seen=new WeakMap();}const seen=W.seen;   // 看過而且沒變的東西，第二次以後不再看
 // 樹的格子（8 m，整數陣列）：head[格]→nx 串起來的樹
 const C=8,hit=new Map(),soft=new Map(),K=(a,b)=>a*65536+b,F=x=>Math.floor(x/C);let gx=1e9,gz=1e9,gX=-1e9,gZ=-1e9;for(const t of T){t.h=t.H;t.r=t.R;t.lo=Math.min(t.H,lerp(2.4,3.2,wdH(t.x,t.z,5)));gx=Math.min(gx,t.x-t.R);gX=Math.max(gX,t.x+t.R);gz=Math.min(gz,t.z-t.R);gZ=Math.max(gZ,t.z+t.R);}
 const nx=((gX-gx)/C|0)+1,nz=((gZ-gz)/C|0)+1;if(nx*nz>4e6)return;const head=new Int32Array(nx*nz).fill(-1),nxt=[],own=[];T.forEach((t,j)=>{for(let a=(t.x-t.R-gx)/C|0,A=(t.x+t.R-gx)/C|0;a<=A;a++)for(let b=(t.z-t.R-gz)/C|0,B=(t.z+t.R-gz)/C|0;b<=B;b++){nxt.push(head[a*nz+b]);own.push(j);head[a*nz+b]=nxt.length-1;}});
 for(const o of W.soft){const k=K(F(o[0]),F(o[1]));let q=soft.get(k);if(!q)soft.set(k,q=[]);q.push(o);}
 const sf=(x,z)=>{for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const q=soft.get(K(F(x)+a,F(z)+b));if(q)for(const o of q)if((o[0]-x)**2+(o[1]-z)**2<5.8)return true;}return false;};   // 烤進地形塊的樹、灌木旁邊 2.4 m：碰到的是葉子，不算
 // 盒子碰得到哪幾棵（放進 hot）；離樹腳 lo 以下不算
 const hot=[],box=(x0,x1,y0,y1,z0,z1,lo)=>{hot.length=0;if(x1<gx||x0>gX||z1<gz||z0>gZ)return 0;const a0=Math.max(0,(x0-gx)/C|0),a1=Math.min(nx-1,(x1-gx)/C|0),b0=Math.max(0,(z0-gz)/C|0),b1=Math.min(nz-1,(z1-gz)/C|0);
  for(let a=a0;a<=a1;a++)for(let b=b0;b<=b1;b++)for(let j=head[a*nz+b];j>=0;j=nxt[j]){const t=T[own[j]];if(t.h>t.lo&&y1>t.y+lo&&y0<t.y+t.h&&t.x+t.r>x0&&t.x-t.r<x1&&t.z+t.r>z0&&t.z-t.r<z1&&(a0===a1&&b0===b1||hot.indexOf(t)<0))hot.push(t);}return hot.length;};
 const bx=new THREE.Box3(),M=new THREE.Matrix4(),big=(g,mm)=>{if(!g.boundingBox)g.computeBoundingBox();bx.copy(g.boundingBox).applyMatrix4(mm);const p=bx.min,q=bx.max;return box(p.x,q.x,p.y,q.y,p.z,q.z,.8);};
 // 一個網格的每個三角形：先用盒子濾掉附近沒有樹的，剩下的每 0.5 m 取一點，看在不在樹冠（圓錐）裡；在就一級一級縮，縮到碰不到為止（最小 2.4～3.2 m）
 const go=(g,id,co,ch,lo0)=>{const p=g.attributes.position,ix=g.index&&g.index.array,il=p.isInterleavedBufferAttribute,P=il?p.data.array:p.array,sd=il?p.data.stride:3,of=il?p.offset:0;if(p.itemSize!==3)return;const cnt=ix?ix.length:p.count,q=id.elements,same=q[0]===1&&q[5]===1&&q[10]===1&&q[12]===0&&q[13]===0&&q[14]===0,V=[0,0,0,0,0,0,0,0,0];
  for(let i=0;i+2<cnt;i+=3){const v0=ix?ix[i]:i;for(let c=0;c<3;c++){const v=(ix?ix[i+c]:i+c)*sd+of,x=P[v],y=P[v+1],z=P[v+2];if(same){V[c*3]=x;V[c*3+1]=y;V[c*3+2]=z;}else{V[c*3]=q[0]*x+q[4]*y+q[8]*z+q[12];V[c*3+1]=q[1]*x+q[5]*y+q[9]*z+q[13];V[c*3+2]=q[2]*x+q[6]*y+q[10]*z+q[14];}}
   const ax=V[0],ay=V[1],az=V[2],ux=V[3],uy=V[4],uz=V[5],wx=V[6],wy=V[7],wz=V[8],x0=Math.min(ax,ux,wx),x1=Math.max(ax,ux,wx),z0=Math.min(az,uz,wz),z1=Math.max(az,uz,wz);if(x1-x0>40||z1-z0>40)continue;const y0=Math.min(ay,uy,wy),y1=Math.max(ay,uy,wy);if(!box(x0,x1,y0,y1,z0,z1,lo0))continue;
   let lo=lo0;if(ch&&co){const c1=co.getY(v0),c2=co.getZ(v0);if(c1>co.getX(v0)*1.08&&c1>c2*1.08)continue;if(c1>c2*1.25)lo=2.6;}   // 綠的＝樹葉、草；枯草色的矮東西不算
   const k=Math.max(1,Math.ceil((x1-x0+y1-y0+z1-z0)/.5));for(let e=0;e<=k;e++)for(let f=0;f<=k-e;f++){const v=e/k,w=f/k,z=1-v-w,X=ax*z+ux*v+wx*w,Y=ay*z+uy*v+wy*w,Z=az*z+uz*v+wz*w;
    for(let j=0;j<hot.length;j++){const t=hot[j],h=Y-t.y;if(h<lo||h>t.h||t.h<=t.lo)continue;const d2=(X-t.x)**2+(Z-t.z)**2;let c=t.r*(1-.95*h/t.h);if(d2>=c*c||ch&&sf(X,Z))continue;do{t.h=Math.max(t.lo,t.h*.84);t.r=t.R*Math.pow(t.h/t.H,.74);c=h<t.h?t.r*(1-.95*h/t.h):0;}while(t.h>t.lo&&d2<c*c);const kk=wdKey(t.x,t.z);hit.set(kk,Math.min(hit.get(kk)||99,t.h));}}}};
 const ground=new Set([MAT.terrain,MAT.road,MAT.roadGloss,MAT.roadWet,MAT.mark,MAT.tree,MAT.birch,MAT.twig]),ppl=new Set([...(P14.ims||[]),V22.dec,V22.decT,V22S.signIM,V22S.blade]);for(const k in V23C.types){ppl.add(V23C.types[k].near);ppl.add(V23C.types[k].far);}
 world.updateMatrixWorld(true);world.traverse(o=>{if(!o.isMesh||!o.geometry||!o.material)return;const u=o.userData,m=Array.isArray(o.material)?o.material[0]:o.material,g=o.geometry,p=g.attributes.position;if(!o.visible&&!u.s2&&!u.v21s)return;if(!p||m.transparent&&m.opacity<.5||m.depthWrite===false||ground.has(m)||u.hdWall)return;
  if(ppl.has(o))return;   // 路人；店門口的小招牌每次進關位置都不一樣（本來就這樣），跟著它縮樹會變成每次不同
  if(!u.v21s&&!u.s2&&!u.v25&&!u.nis&&o.parent!==world)return;   // 車、人、動物（會動的）不看：只看直接放在世界裡、不會動的
  if(o.isInstancedMesh){if(p.count>1500||ppl.has(o)||m.alphaTest>0||u.f24||u.s2t||u.r2t||u.hq||u.nis||u.hdProp||u.lbTree||u.lbNo||u.v19||treeIMs.includes(o))return;const w=VIS2.win&&VIS2.win.find(q=>q.o===o),n=w?w.n:o.count;if(seen.get(o)===n)return;seen.set(o,n);
   for(let i=0;i<n;i++){if(w)M.fromArray(w.MS,i*16);else o.getMatrixAt(i,M);const e=M.elements;if(e[0]===0&&e[5]===0)continue;if(o.matrixWorld.elements[12]||o.matrixWorld.elements[14])M.premultiply(o.matrixWorld);if(big(g,M)&&bx.max.x-bx.min.x<12&&bx.max.z-bx.min.z<12)go(g,M,null,false,1.4);}return;}   // 標誌、桿子、路燈
  const site=u.nis==='site',ch=!!(u.v21s||u.s2||u.v25);if(!site&&!ch&&(u.nis||p.count>=(m.map?12000:2400)))return;if(seen.get(o)===p.count)return;seen.set(o,p.count);if(!big(g,o.matrixWorld))return;if(!site&&!ch&&!m.map&&p.count>400&&(bx.max.x-bx.min.x>30||bx.max.z-bx.min.z>30||bx.max.y-bx.min.y<1.5))return;
  go(g,o.matrixWorld,g.attributes.color,ch,.8);});
 W.st.hs=(W.st.hs||0)+hit.size;if(!hit.size)return;const up=new Set(),fk=new Map();for(const t of T){const h=hit.get(wdKey(t.x,t.z));if(!h||h>=t.H)continue;const f=h/t.H,q=Math.pow(f,.74),a=t.e.a;fk.set(wdKey(t.x,t.z),q);for(let j=0;j<3;j++){a[t.k+j]*=q;a[t.k+4+j]*=f;a[t.k+8+j]*=q;}if(t.e.im)up.add(t.e.im);}
 for(const[k,q]of fk)for(const Z of[W.sz,W.sg]){const z=Z.get(k);if(z){z[9]*=q;z[10]*=Math.pow(q,1/.74);}}for(const m of up)m.instanceMatrix.needsUpdate=true;R2.tcam=null;const d=V22.decT;if(d){const a=d.instanceMatrix.array;for(let i=0;i<d.instanceMatrix.count;i++){const h=hit.get(wdKey(a[i*16+12],a[i*16+14]));if(h)for(let j=0;j<11;j++)a[i*16+j]*=fk.get(wdKey(a[i*16+12],a[i*16+14]))||1;}d.instanceMatrix.needsUpdate=true;}
 visTreesCollect();if(F24P.L===lv)for(const t of T){const h=hit.get(wdKey(t.x,t.z));if(!h||h>=t.H)continue;const q=F24P.grid.get(Math.floor(t.x/16)*65536+Math.floor(t.z/16));if(q)for(const o of q)if(o.k==='tree'&&!o.wd&&Math.abs(o.x-t.x)<.02&&Math.abs(o.z-t.z)<.02){o.wd=1;const f=h/t.H,sc=(o.y1-o.y0)/8*f;o.y1=o.y0+8*sc;o.r=.35*Math.max(.6,sc);}}}
function wdPass(lv){try{const t=performance.now();wdHouses(lv);WD18.st.ms=+((WD18.st.ms||0)+performance.now()-t).toFixed(1);}catch(e){wdLog(e,'houses');}}
// 有的關（通學路、KYT…）蓋完世界、進關時才再加房子：開車前場景東西變多就再看一次（最多 4 次），碰撞掃描（開車 2 秒內）之前也看；之後不再動
function wdLate(end){const W=WD18;if(W.pw===world&&world&&world.children.length!==W.pc){W.pc=world.children.length;wdPass(L);if(++W.pn>3)end=true;}if(end){W.pw=null;W.soft=[];}}
// 碰撞掃描（換關時掃一次）用每棵針葉樹近看的樣子掃：掃的那一刻在遠處的樹是遠景模型（沒有樹幹、最低的枝葉離地太高就不登記）、在鏡頭外的整組藏著、山坡的遠樹少畫幾棵
//   → 這些樹開到旁邊時看得到卻撞不到（長高的樹更容易這樣）。掃的時候暫時換成近景模型、顯示、用近看時的棵數，掃完放回去
function wdHit(f,th,ar){const sv=[];if(WD18.on&&!WD18.noHit&&world)for(const m of new Set([...treeIMs,...F24.trees.ims])){const u=m.userData,g=u.visHi||u.f24&&u.f24.hi;if(!g||u.f24&&!wdF24([m]).length)continue;sv.push([m,m.geometry,m.visible,m.count]);m.geometry=g;if(u.f24)m.visible=true;if(u.nkTree)m.count=Math.round(u.full*(NK.kt??.8)*(QL.trees??1));}
 // 高畫質街景樹：近、遠兩個網格只放鏡頭附近分到的那幾棵 → 掃的時候把每一棵都放進近景那一個
 const rv=[];if(WD18.on&&!WD18.noHit&&world)for(const q of R2.tims){if(!WD_SP.test(q.sp)||!q.hi.parent)continue;for(const m of[q.hi,q.lo])rv.push([m,m.instanceMatrix.array.slice(),m.visible,m.count]);q.hi.instanceMatrix.array.set(q.mx);q.hi.count=q.N;q.hi.visible=true;q.lo.visible=false;}
 try{return f.apply(th,ar);}finally{for(const[m,a,v,c]of rv){m.instanceMatrix.array.set(a);m.visible=v;m.count=c;}for(const[m,g,v,c]of sv){m.geometry=g;m.visible=v;m.count=c;}}}
{let w=()=>{const _b=buildWorld;buildWorld=function(lv){WD18.soft=[];let r;try{r=_b.apply(this,arguments);}finally{WD18.pn=0;wdPass(lv);WD18.pw=world;WD18.pc=world?world.children.length:0;}return r;};const _vf=visFrame;visFrame=function(){if(WD18.pw&&(state!=='run'||stats.t<.3))wdLate();return _vf.apply(this,arguments);};const _n=n5StatBuild;n5StatBuild=function(){if(WD18.pw)wdLate(stats.t>1);return wdHit(_n,this,arguments);};};for(let i=0;i<6;i++){const f=w;w=()=>queueMicrotask(f);}w();}   // 包在最外層：高畫質換樹、房子都蓋完之後
/* ---------- 樹影：片數不能比改前多 ----------
   影子是一條一條貼地的方片，樹的大小一變，切成幾片、哪幾片貼不平要丟掉都會跟著變 → 算影子來源時先把每棵樹暫時換回原本的大小：
   中等以上的樹（原本的七成以上）就用原本那棵的影子，一片不差；變成小樹的：分層樹只留腳下那一圈暗影，其他的照新的大小畫、離路 15 m 外的不畫，
   而且一棵一棵跟原本比，片數不超過原本（影子貼不平的片會被丟掉（lbShFilter），小影子比較不會被丟）。 */
{const _s=lbShSources;lbShSources=function(){const W=WD18;if(!W.on||!W.sz.size)return _s.apply(this,arguments);const sv=[],ims=new Set([...treeIMs,...F24.trees.ims,...S2.gims]);for(const o of world.children)if(o.isInstancedMesh&&(o.userData.v19||o.userData.nis))ims.add(o);let out;
  try{for(const m of ims){const Z=m.userData.s2t?W.sg:W.sz,a=m.instanceMatrix.array,n=m.instanceMatrix.count;let c=null;for(let i=0;i<n;i++){const k=i*16;if(a[k]===0&&a[k+5]===0)continue;const q=Z.get(wdKey(a[k+12],a[k+14]));if(!q)continue;if(!c)c=a.slice();for(let j=0;j<3;j++){a[k+j]=q[j];a[k+4+j]=q[3+j];a[k+8+j]=q[6+j];}}if(c)sv.push([a,c]);}
   out=_s.apply(this,arguments);}finally{for(const[a,c]of sv)a.set(c);}
  try{return out.filter(o=>{if(o.t==='box'&&o.fl)return true;const k=wdKey(o.x,o.z),q=W.sg.get(k)||W.sz.get(k);if(!q||q[10]>=.72)return true;if(o.t==='con'||Math.abs(o.d)>15)return false;o.wdO=Object.assign({},o);if(o.top!=null)o.top-=o.H*(1-q[10]);o.H*=q[10];o.hx*=q[9];o.hz*=q[9];o.r*=q[9];return true;});}catch(e){wdLog(e,'shade');return out;}};}
{const st=()=>({max:0,raw:0,n:0,drop:0}),f=lbShFilter,g=lbShInst;lbShInst=function(src,sun,gc){if(!src.some(o=>o.wdO))return g.apply(this,arguments);const out=g.call(this,src.filter(o=>!o.wdO),sun,gc);for(const o of src)if(o.wdO){const G=new Map(),a=f(g.call(this,[o],sun,G),st()),n=f(g.call(this,[o.wdO],sun,G),st()).length;for(let i=0;i<a.length&&i<n;i++)out.push(a[i]);}return out;};
 lbShFilter=function(list,s0){const k=f.apply(this,arguments);if(!WD18.on||!WD18.sz.size)return k;return k.filter(o=>{if(o.k!==8)return true;const q=WD18.sz.get(wdKey(o.m[12],o.m[14]));if(!q||q[9]>.95)return true;const m=Float32Array.from(o.m);for(let j=0;j<11;j++)m[j]/=q[9];return f([Object.assign({},o,{m})],st()).length>0;});};}
