/* ===== [1.5-SNOWGAP] 冬天路邊的入口不再被雪牆擋住（便利商店、加油站、店家停車場、民宅車庫） =====
   問題：有雪牆的關卡（v22 雪壁：雪地練習關、無限雪路、輕井澤／札幌／美瑛・富良野／白川鄉路線、市區大雪…），
     路邊的便利商店、加油站、店家停車場、北海道民宅的車庫前面都是連續的雪牆，碰撞也是整條（wallAt：|d|>3.85 一律是雪），
     看起來進不去、也不合理。日本除雪後，店家和住家會把入口剷開：雪牆在入口斷開，兩端是斜的剷雪斷面，入口和停車場是壓雪路面。
   做法（建世界的最後、[1.4.1-SIGNPOLE] 拉高牌子之前做一次；每幀不做事）：
   ① 入口清單：VIS2 便利商店／加油站（標準畫質）、[HQ] 便利商店／加油站（hqSites）、v25 店家（v25PutStore，有「駐車場」看板的停車場）、
      [HQ] 札幌北海道民宅的車庫（hqHokkaido 的鐵捲門）。「道の駅」在這些關卡只有預告看板（沒有設施），不用開。
      開口寬度對齊入口：標準畫質店家 10～11 m（停車場正面）、[HQ] 店家對齊停車場路緣的缺口再左右各留 1.1 m、車庫＝鐵捲門＋左右 0.9 m。
      開口和兩端斜坡上有路燈、電線桿、矢羽根、標誌（含 [1.4.1-SIGNPOLE] 量牆高的範圍）、消火栓就往旁邊挪、縮窄；躲不開的路燈、電線桿、矢羽根留在入口邊上（柱子接到地面），
      標誌與消火栓躲不開就不開（SNG.skip）。
   ② 地形（同一張雪牆網格，只改頂點高度／顏色／法線，不加網格、不加 draw call）：開口內雪牆壓到壓雪路面，兩端 2.5 m 斜坡（剷雪斷面）；
      店家牆後的停車場一起剷平，停車場兩側堆成雪堆（停車場外面還是雪，開不過去）；
      有停車場網格的店家（[HQ] 與 v25）原本放在牆後地形上（停車場比路面高約 0.9 m、前半被雪牆蓋住）→ 建的時候改放在路面高度（＋10 cm），停車場範圍的地形一起剷平。
   ③ 碰撞：開口附近（每個開口一段，含斜坡與雪堆）的雪牆碰撞改成照「看得到的雪」：地形高出路面 0.3 m 的地方是雪（跟雪牆一樣軟），
      其餘可以開；推回的方向取離空地最近的方向（往路、往外、沿路前後）。斷面、雪堆都照實際高度，看得到＝撞得到；其他地方的雪牆碰撞完全不變。
      路外 10 m（OPEN_D）照舊算衝出路面。
   ④ 開口裡原本站在雪牆上的小東西（反光柱、雪標桿）和樹收起來；路燈、電線桿、矢羽根往下接到剷過的地面（頂端不動）；地形高度變了的地方其他實例（含接地影子）跟著放到新的地面。
   ⑤ 開口內車開得到的合併網格（店面、停的車、看板桿…；[1.2-N5] 掃描會略過大於 30 m 的合併網格）補上 N5 路邊盒子（盒子＝畫的位置，跟著網格的畫質分級與可見性）。
   ⑥ 便利商店、加油站、店家停車場可以開進去停（見下方 ⑥）；民宅車庫照原規則（路外 10 m 算衝出路面）。
   效能：建關時一次（暖機後每關約 10～25 ms；第一次含 JIT 與網格外框計算，軟體繪圖測試機 20～210 ms，外框本來第一幀 N5 掃描也要算）；
     開車中 wallAt／surfAt 只在開口附近多查一張表；沒有新材質、不多編譯 shader；draw call 不變（雪地 7 關標準／高畫質逐點相同），三角形差 <0.5%。
   測試掛勾 window.__dojo.sng（SNG、check()）；測試 tools/suites/tsnowgap.js。 */
const SNG={mine:new Set(),fz:[],on:true,HC:.3,RL:2.5,PRL:1.5,BH:.95,F0:.07,PLZ:.02,lot:null,siteY:new Map(),DJ:.25,NJ:41,gaps:[],pend:[],skip:[],ents:[],boxes:[],bk:new Map(),gb:new Map(),old:new Map(),err:0,stats:null,w:null,hid:0,moved:0,ms:0,bms:0};
function sngLog(e,w){if(SNG.err++<5){console.warn('[1.5-SNOWGAP]',w,e);try{__elog(e,'snowgap '+w);}catch(_){}}}
const sngEase=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
function sngWallLv(lv){return SNG.on&&!!lv&&!lv.pad&&typeof v22wLevelOk==='function'&&v22wLevelOk(lv);}
// 離 (x,z) 最近的道路點（全掃；建關時少量呼叫）→ 道路座標
function sngLoc(x,z,hint){let r0=hint;if(r0==null){let bd=1e18;for(let i=0;i<pts.length;i++){const q=pts[i],d=(q.x-x)**2+(q.z-z)**2;if(d<bd){bd=d;r0=i;}}}return locate(x,z,r0);}

/* ---------- ① 建的時候記下入口（只在有雪牆的冬季關卡） ---------- */
// 有停車場網格的店家放在路面高度：只換掉店家中心那一次取地面高度（|d| ≥ lim 的位置）
function sngPlazaGy(lim){const g=V21S.gy;return(s,d)=>Math.abs(d)>=lim?posAt(s,0).y+SNG.PLZ:g(s,d);}
{const _p=v25PutStore;v25PutStore=function(s,side,d0,R,o){if(!(sngWallLv(L)&&V25.winter&&V21S.gy))return _p.apply(this,arguments);
  const g=V21S.gy;V21S.gy=sngPlazaGy(14);let ok;try{ok=_p.apply(this,arguments);}finally{V21S.gy=g;}
  try{if(ok)SNG.pend.push({k:'store',s,sd:side,dc:d0+9.5,hq:!!(typeof HQ_!=='undefined'&&HQ_.on),y0:posAt(s,0).y+SNG.PLZ});}catch(e){sngLog(e,'store');}return ok;};}
{const _h=hqSites;hqSites=function(lv,R){if(!(sngWallLv(lv)&&V25.winter&&V21S.gy))return _h.apply(this,arguments);const g=V21S.gy;V21S.gy=sngPlazaGy(16);
  try{return _h.apply(this,arguments);}finally{V21S.gy=g;
   try{for(const[k,s,sd]of VIS2.hqSites||[])if(k==='konbini'||k==='gas')SNG.pend.push({k,s,sd,hq:true,dc:k==='konbini'?17:17.5,y0:posAt(s,0).y+SNG.PLZ});}catch(e){sngLog(e,'hqsites');}}};}
// 北海道民宅（[HQ] 札幌）：一樓是車庫（鐵捲門）的房子 → 記下鐵捲門兩端的道路座標
{const _h=hqHokkaido;hqHokkaido=function(C,R,o){if(!sngWallLv(L))return _h.apply(this,arguments);const W=v25Win,rec=[];
  v25Win=function(C2,B,x,y,w,h,z,cell){if(C2===C&&cell==='shutter')rec.push([x,w,z]);return W.apply(this,arguments);};
  let r;try{r=_h.apply(this,arguments);}finally{v25Win=W;}
  try{for(const[x,w,z]of rec){const A=C.T([x-w/2,0,z]),B=C.T([x+w/2,0,z]),la=sngLoc(A[0],A[2]),lb=locate(B[0],B[2],la.i);
    SNG.pend.push({k:'garage',s:(la.s+lb.s)/2,sd:Math.sign(la.d+lb.d)||1,a0:Math.min(la.s,lb.s),a1:Math.max(la.s,lb.s),front:Math.min(Math.abs(la.d),Math.abs(lb.d)),hq:true});}}catch(e){sngLog(e,'garage');}
  return r;};}

// 標準畫質的便利商店／加油站：記下建的時候的地面高度（frame 的 y），開口後整組放到路面高度
{const _v=visBuildRoadside;visBuildRoadside=function(lv){const r=_v.apply(this,arguments);SNG.siteY=new Map();
  try{if(sngWallLv(lv))for(const[k,s,sd]of VIS2.siteList||[])if(k==='konbini'||k==='gas')SNG.siteY.set(k+':'+s+':'+sd,visTerrY(s,sd*(k==='konbini'?10:9)));}catch(e){sngLog(e,'siteY');}return r;};}
/* ---------- ② 地形 ---------- */
// 一列地形的橫向剖面（依離路中心距離排序；v22 唇口的第 1、2 欄前後對調也照實際位置）：回傳 [[距離, 相對路面高度]…]
function sngProf(o,r,Y){const p=pts[r],ch=Math.cos(p.h),sh=Math.sin(p.h),P=o.pos,out=[],nc=Math.min(o.cols,11);
 for(let c=0;c<nc;c++){const k=(r*o.cols+c)*3;out.push([Math.abs((P[k]-p.x)*ch-(P[k+2]-p.z)*sh),(Y?Y[c]:P[k+1])-p.y]);}
 out.sort((a,b)=>a[0]-b[0]);return out;}
function sngProfAt(pr,ad){if(ad<=pr[0][0])return pr[0][1];for(let i=1;i<pr.length;i++)if(ad<=pr[i][0]){const a=pr[i-1],b=pr[i],t=(ad-a[0])/Math.max(1e-4,b[0]-a[0]);return a[1]+(b[1]-a[1])*t;}return pr[pr.length-1][1];}
// 入口 → 開口（通道）與牆後剷平範圍（沿路的 s 區間）；local x＝沿路方向×側別（VIS2 frame 的 z、v21sProp 的 x 都是這樣）
function sngSpec(e){const k=e.k,X=(a,b)=>e.sd>0?[e.s+a,e.s+b]:[e.s-b,e.s-a];
 if(k==='garage')return{c:[e.a0-.9,e.a1+.9],p:[e.a0-.9,e.a1+.9],fl:.15,deep:false,min:3.8,shift:1.2};
 if(!e.hq&&k==='konbini')return{c:X(-5.5,5.5),p:X(-7.5,7.5),fl:null,deep:true,min:6,shift:3};
 if(!e.hq&&k==='gas')return{c:X(-5.5,4.6),p:X(-8,6.6),fl:null,deep:true,min:7,shift:1};
 if(!e.hq&&k==='store')return{c:X(-5,5),p:X(-8.2,8.2),fl:null,deep:true,min:5,shift:4};
 if(k==='gas')return{c:X(-5.5,5.5),p:X(-8.7,8.7),fl:null,deep:true,min:6,shift:3};
 return{c:X(-2.6,4.6),p:X(-9.2,9.2),fl:null,deep:true,min:5.5,shift:1.5};}   // [HQ] 便利商店／店家：停車場路緣缺口 x −1.5～3.5
// 16 m 格子 → 附近的入口／開口（建關時只看開口附近的東西）
function sngGridMk(items){const G=new Map();for(const it of items){const x0=Math.floor((it.x-it.R)/16),x1=Math.floor((it.x+it.R)/16),z0=Math.floor((it.z-it.R)/16),z1=Math.floor((it.z+it.R)/16);
  for(let i=x0;i<=x1;i++)for(let j=z0;j<=z1;j++){const k=i*65536+j;let a=G.get(k);if(!a)G.set(k,a=[]);if(!a.includes(it))a.push(it);}}return G;}
function sngGridAt(G,x,z){return G.get(Math.floor(x/16)*65536+Math.floor(z/16));}
// 實例的矩陣陣列（[VIS] 遠景分級的實例用排序後的完整副本 MS；每幀照它複製一段到 instanceMatrix）
function sngInstArr(o){const w=VIS2.win.find(q=>q.o===o);return w?{n:w.n,arr:w.MS}:{n:o.userData.full||o.instanceMatrix.count,arr:o.instanceMatrix.array};}
// 擋住開口的東西（開口＋斜坡不能壓到）：路邊標誌（含 [1.4.1-SIGNPOLE] 量牆高的 6 m）、高的實例（路燈、電線桿、矢羽根…）、消火栓
function sngAnchors(lv,ents){const A=[[],[]],put=(sd,a,b,why,s,d)=>A[sd>0?0:1].push([a,b,why,s,d]);
 for(const sg of lv.signs||[])put(1,sg.s-6.5,sg.s+1.5,'sign');
 const G=sngGridMk(ents.map(e=>{const p=posAt(e.s,e.sd*5);return{x:p.x,z:p.z,R:34,r:Math.round(e.s)};}));
 try{for(const e of SGP.list){if(!e.pl.parent)continue;const v=e.pl.getWorldPosition(new THREE.Vector3()),c=sngGridAt(G,v.x,v.z);if(!c)continue;const l=locate(v.x,v.z,c[0].r);if(Math.abs(l.d)<3.3||Math.abs(l.d)>8)continue;put(Math.sign(l.d),l.s-6.5,l.s+1.5,'post');}}catch(e){sngLog(e,'anc post');}
 world.traverse(o=>{if(!o.isInstancedMesh||treeIMs.includes(o)||o.material===MAT.tree)return;const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();if(g.boundingBox.max.y-g.boundingBox.min.y<2)return;
  const{n,arr}=sngInstArr(o);for(let i=0;i<n;i++){const k=i*16;if(arr[k]===0&&arr[k+5]===0)continue;const x=arr[k+12],z=arr[k+14],c=sngGridAt(G,x,z);if(!c)continue;const l=locate(x,z,c[0].r);
   if(Math.abs(l.d)<3.3||Math.abs(l.d)>7.2)continue;put(Math.sign(l.d),l.s-1.2,l.s+1.2,'pole',l.s,Math.abs(l.d));}});
 for(const e of V25.dbg||[])if(e[0]==='hyd'){const d=e[2];put(Math.sign(d),e[1]-1,e[1]+1,'hyd',e[1],Math.abs(d));}
 for(const sd of[0,1])A[sd].sort((a,b)=>a[0]-b[0]);return A;}
// 開口位置：照規格的位置，被擋就在可以挪的範圍內找最近的、再不行就縮窄（不小於 min）
//   第一輪什麼都躲；躲不開時：路燈、電線桿、矢羽根（實例）可以在開口裡 → 柱子往下接到剷過的地面（頂端不動，見 sngInstances）；
//   消火栓（合併網格，不能動）只能在兩端斜坡上（離開口地面 2.5 m 以外），四周留一堆雪；標誌一律躲開。回傳 [開口, 留雪的消火栓]
function sngPlace(sp,anc,R){const w0=sp.c[1]-sp.c[0],mid=(sp.c[0]+sp.c[1])/2;
 const bad=(a,b,soft)=>{for(const x of anc){if(soft&&x[2]==='pole')continue;if(soft&&x[2]==='hyd'){if(x[3]>a-2.5&&x[3]<b+2.5)return x[2];continue;}if(x[1]>a-R&&x[0]<b+R)return x[2];}return null;};
 for(const soft of[false,true])for(let w=w0;w>=sp.min-1e-6;w-=.5)for(let k=0;k<=sp.shift/.25+1e-6;k++)for(const sg of k?[1,-1]:[1]){const m=mid+sg*k*.25;if(bad(m-w/2,m+w/2,soft))continue;
   const c=[m-w/2,m+w/2];return[c,soft?anc.filter(x=>x[2]==='hyd'&&x[3]>c[0]-R-1.5&&x[3]<c[1]+R+1.5):[]];}
 return null;}
function sngCut(lv){const t0=performance.now();SNG.gaps=[];SNG.skip=[];SNG.ents=[];SNG.gb.clear();SNG.boxes=[];SNG.bk.clear();SNG.old.clear();SNG.w=null;SNG.hid=0;SNG.moved=0;SNG.stats=null;
 const pend=SNG.pend;SNG.pend=[];
 if(!sngWallLv(lv)||typeof VISD==='undefined'||!VISD.sides||!VISD.sides[0]||!VISD.sides[1]||!world||pts.length<20)return;
 const N=pts.length,ents=pend.slice();
 if(!(VIS2.hqSites&&VIS2.hqSites.length))for(const[k,s,sd]of VIS2.siteList||[])if(k==='konbini'||k==='gas')ents.push({k,s,sd,hq:false,y0:posAt(s,0).y+SNG.PLZ,fy:SNG.siteY.get(k+':'+s+':'+sd)});
 SNG.ents=ents;if(!ents.length)return;
 const anc=sngAnchors(lv,ents),RL=SNG.RL;SNG.anc=anc;
 for(const e of ents){const sp=sngSpec(e),sd=e.sd>0?1:-1;
  let pl=sngPlace(sp,anc[sd>0?0:1],RL+.3),noch=false;
  if(!pl){SNG.skip.push({k:e.k,s:+e.s.toFixed(1),sd,why:'blocked'});if(!sp.deep)continue;
   // 停車場已經放在路面高度的店家：開不了口也要把停車場剷平（不然店埋進雪裡），前面的雪牆留著
   noch=true;const m=(sp.c[0]+sp.c[1])/2;pl=[[m,m],[]];}
  const c=pl[0];
  const p=[Math.min(sp.p[0],c[0]),Math.max(sp.p[1],c[1])],R0=Math.floor(Math.min(c[0],p[0])-RL-3.5),R1=Math.ceil(Math.max(c[1],p[1])+RL+3.5);
  if(R0<2||R1>N-3){SNG.skip.push({k:e.k,s:+e.s.toFixed(1),sd,why:'end'});continue;}
  // 開口＋斜坡碰到橋、路口（那幾列本來就沒有雪牆）就不開；附近的路口列只是不動（見 sngSideApply）
  let no=null;for(let r=Math.floor(c[0]-RL);r<=Math.ceil(c[1]+RL);r++){if(inBridge(r)||inCrossing(r)){no='cross';break;}}for(let r=R0;r<=R1&&!no;r++)if(lv.hw&&gameHwK(lv,r)>0)no='hw';
  if(no){if(!noch)SNG.skip.push({k:e.k,s:+e.s.toFixed(1),sd,why:no});if(!sp.deep)continue;noch=true;}
  SNG.gaps.push({k:e.k,hq:!!e.hq,s:e.s,sd,c,p,R0,R1,fl:sp.fl,deep:sp.deep,noch,y0:e.y0,fy:e.fy,lotD:e.k==='garage'?0:22,front:e.front,keep:pl[1].map(x=>[x[3],x[4],x[2]]),tab:null,wall0:0,boxes:0});}
 for(const sd of[1,-1]){const G=SNG.gaps.filter(g=>g.sd===sd);if(G.length)try{sngSideApply(lv,sd,G);}catch(e){sngLog(e,'side');}}
 for(const g of SNG.gaps)if(!g.hq&&g.fy!=null)try{sngShiftStd(g);}catch(e){sngLog(e,'shift');}
 for(const g of SNG.gaps)for(let k=Math.floor(g.R0/16);k<=Math.floor(g.R1/16);k++){let a=SNG.gb.get(k);if(!a)SNG.gb.set(k,a=[]);a.push(g);}
 try{sngInstances();}catch(e){sngLog(e,'inst');}
 try{sngBoxes();}catch(e){sngLog(e,'boxes');}
 VISG.dirty=true;SNG.ms=+(performance.now()-t0).toFixed(1);}
function sngSideApply(lv,sd,G){const o=VISD.sides[sd>0?0:1],cols=o.cols,P=o.pos,O=o.orig,C=o.geo.attributes.color.array,OC=o.ocol,RL=SNG.RL,PRL=SNG.PRL,nc=Math.min(cols,10);
 let r0=1e9,r1=-1;for(const g of G){r0=Math.min(r0,g.R0);r1=Math.max(r1,g.R1);}
 const nr=r1-r0+1,OLD=new Float32Array(nr*nc);for(let r=r0;r<=r1;r++)for(let c=0;c<nc;c++)OLD[(r-r0)*nc+c]=P[(r*cols+c)*3+1];
 SNG.old.set(sd,{r0,r1,nc,Y:OLD});
 // v22 雪壁的切面權重屬性（v22f：雪牆切面的刮痕／藍色陰影；跟這一側的地形網格共用位置陣列）
 let F=null,FA=null;for(const g of world.children){if(!g.isGroup||!g.children[0]||!g.children[0].geometry||g.children[0].geometry.attributes.position!==o.geo.attributes.position)continue;FA=g.children[0].geometry.attributes.v22f||null;if(FA)F=FA.array;break;}
 // 路肩接觸陰影（v22 把靠牆那兩欄路面調暗 0.72／0.9）：開口內還原
 let RCA=null;for(const g of world.children){if(!g.isGroup||!g.children[0]||g.children[0].material!==MAT.road)continue;const A=g.children[0].geometry.attributes;if(A.position.count/pts.length!==17)continue;RCA=A.color;break;}
 const PACK=[.83,.84,.86],PLAZ=[.88,.895,.915];
 for(let r=r0;r<=r1;r++){if(inBridge(r)||inCrossing(r))continue;const p=pts[r],py=p.y,ch=Math.cos(p.h),sh=Math.sin(p.h);
  const D=[],Y0=[];for(let c=0;c<nc;c++){const k=(r*cols+c)*3;D.push(Math.abs((P[k]-p.x)*ch-(P[k+2]-p.z)*sh));Y0.push(P[k+1]);}
  const i6=D.findIndex(x=>x>6.2),i7=D.findIndex(x=>x>8.5),D7=i7>=0?D[i7]:10;
  let lo=null,hi=null,kwMin=1,kfMax=0;
  for(const g of G){if(r<g.R0||r>g.R1)continue;
   const dc=Math.max(g.c[0]-r,r-g.c[1],0),kw=g.noch||dc>=RL?1:dc<=0?0:sngEase(dc/RL),dp=Math.max(g.p[0]-r,r-g.p[1],0);
   const FL7=g.fl!=null?py+g.fl:Math.min(py+SNG.PLZ,g.y0),fl0=py+SNG.F0,floorAt=d=>fl0+(FL7-fl0)*Math.min(1,Math.max(0,(d-3.85)/Math.max(1,D7-3.85)));
   const T=Y0.slice(),km=D.map(()=>0);for(const[ps,pd]of g.keep){const a=Math.min(1,(2.4-Math.abs(r-ps))/1.2);if(a<=0)continue;for(let c=1;c<nc;c++){const b=Math.min(1,(1.7-Math.abs(D[c]-pd))/.9);if(b>0)km[c]=Math.max(km[c],sngEase(a)*sngEase(b));}}   // 柱子前後 1.2 m、左右 0.8 m 內雪不動，外面 1.2／0.9 m 斜下去
   for(let c=1;c<nc;c++){const d=D[c],y0=Y0[c],f=d<=D7+.01?floorAt(d):FL7;
    if(i6>=0&&c>=i6&&(c<=i7||(g.deep&&D[c]<19))){const ban=Math.max(y0,py+SNG.BH);let t;
     if(dp<=0)t=f;else if(dp<1.2)t=f+(ban-f)*sngEase(dp/1.2);else if(dp<3)t=ban+(y0-ban)*sngEase((dp-1.2)/1.8);else t=y0;
     if(c>i7)t=dp<=0?f:dp<PRL?f+(y0-f)*sngEase(dp/PRL):y0;   // 有停車場的店家：18 m 那一欄也剷平（不堆雪堆）
     T[c]=t;}
    else if(i6<0||c<i6)T[c]=f+(y0-f)*kw;
    if(km[c]>0)T[c]=T[c]+(Math.max(y0,T[c])-T[c])*km[c];}
   if(!lo){lo=T.slice();hi=T.slice();}else for(let c=0;c<nc;c++){lo[c]=Math.min(lo[c],T[c]);hi[c]=Math.max(hi[c],T[c]);}
   kwMin=Math.min(kwMin,kw);kfMax=Math.max(kfMax,dp<=0?1:dp<1.2?1-sngEase(dp/1.2):0);}
  if(!lo)continue;const best=lo.map((v,c)=>v<Y0[c]-1e-4?v:hi[c]);   // 有開口要剷就剷（剷雪優先），沒有才堆雪堆
  for(const g of G)if(r>=Math.ceil(g.c[0])&&r<=Math.floor(g.c[1])){let m=0;for(let c=1;c<Math.min(nc,6);c++)m=Math.max(m,Y0[c]-py);g.wall0=Math.max(g.wall0,m);}
  for(let c=1;c<nc;c++){const k=(r*cols+c)*3;if(Math.abs(best[c]-Y0[c])<1e-4)continue;P[k+1]=best[c];O[k+1]=best[c];}
  // 顏色：開口地面＝壓雪路面（略灰）、牆後停車場＝較白的壓雪；雪堆維持原本的雪色
  for(let c=0;c<nc;c++){const k=(r*cols+c)*3,isWall=i6<0||c<i6,kk=isWall?1-kwMin:kfMax;if(kk<=0)continue;const nz=.985+.03*hash2(r,c,31),tg=isWall?PACK:PLAZ;
   for(let j=0;j<3;j++){const v=OC[k+j]+(tg[j]*nz-OC[k+j])*kk;C[k+j]=v;OC[k+j]=v;}}
  if(F)for(let c=0;c<Math.min(nc,7);c++){const q=(r*cols+c)*2;if(c<=2)F[q]*=kwMin;F[q+1]=P[(r*cols+c)*3+1]-py;}
  if(RCA&&kwMin<1){const A=RCA.array;for(const[c,k]of sd>0?[[16,.72],[15,.9]]:[[0,.72],[1,.9]]){if(inBridge(r)||inCrossing(r))continue;const i=(r*17+c)*3,f=1+(1/k-1)*(1-kwMin);A[i]*=f;A[i+1]*=f;A[i+2]*=f/1.02*(1+.02*kwMin);}}}
 // 法線：跟 v22wBuild／visDentApply 同一個算法；翻過的那一側（[1.4.1-RSIDE]）取反
 const nrm=o.geo.attributes.normal.array,flip=typeof RS!=='undefined'&&RS.flip.has(o.geo.attributes.position)?-1:1;
 for(let r=Math.max(1,r0-1);r<=Math.min(pts.length-2,r1+1);r++)for(let c=0;c<nc;c++){const k=(r*cols+c)*3,ka=((r+1)*cols+c)*3,kb=((r-1)*cols+c)*3,kc=(r*cols+Math.min(cols-1,c+1))*3,kd=(r*cols+Math.max(0,c-1))*3;
  const ax=P[ka]-P[kb],ay=P[ka+1]-P[kb+1],az=P[ka+2]-P[kb+2],bx=P[kc]-P[kd],by=P[kc+1]-P[kd+1],bz=P[kc+2]-P[kd+2],nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx,l=(Math.hypot(nx,ny,nz)||1)*flip;
  nrm[k]=nx/l;nrm[k+1]=ny/l;nrm[k+2]=nz/l;}
 for(const nm of['position','normal','color']){const a=o.geo.attributes[nm];a.updateRange.offset=0;a.updateRange.count=-1;a.needsUpdate=true;}
 if(FA)FA.needsUpdate=true;if(RCA)RCA.needsUpdate=true;
 // 碰撞表：每個開口一段（列 × 橫向每 0.25 m 到 13.85 m），值＝地形高出路面多少
 //   每列每欄的橫向距離與高度（照網格的三角形算高度，跟畫出來的面一樣）
 const tc=Math.min(cols,11);for(const g of G){const n=g.R1-g.R0+2,TD=new Float32Array(n*tc),TY=new Float32Array(n*tc);
  for(let r=g.R0;r<=g.R1+1;r++){const p=pts[Math.min(pts.length-1,r)],ch=Math.cos(p.h),sh=Math.sin(p.h);for(let c=0;c<tc;c++){const k=(Math.min(pts.length-1,r)*cols+c)*3,q=(r-g.R0)*tc+c;TD[q]=Math.abs((P[k]-p.x)*ch-(P[k+2]-p.z)*sh);TY[q]=P[k+1]-p.y;}}
  g.tab={D:TD,Y:TY,nc:tc,n};}}
// 標準畫質店家（VIS2 合併網格）整組往下放到路面高度：建物、加油島、看板、郵筒、燈（店家範圍內的頂點）
function sngShiftStd(g){const dl=g.fy-g.y0;if(!(dl>.02))return;const dc=g.k==='konbini'?10:9,P0=posAt(g.s,g.sd*dc),h=P0.h,Xx=Math.cos(h)*g.sd,Xz=-Math.sin(h)*g.sd,Zx=Math.sin(h)*g.sd,Zz=Math.cos(h)*g.sd;
 const box=g.k==='konbini'?[-3.7,12,-9.4,11.4]:[-3.2,17,-7.8,7.8],inF=(x,z)=>{const dx=x-P0.x,dz=z-P0.z,lx=dx*Xx+dz*Xz,lz=dx*Zx+dz*Zz;return lx>=box[0]&&lx<=box[1]&&lz>=box[2]&&lz<=box[3];};
 for(const m of world.children){if(!m.isMesh||(m.material!==visSiteMat&&m.material!==visAtlasMat))continue;const A=m.geometry.attributes.position;let n=0;
  for(let i=0;i<A.count;i++)if(inF(A.getX(i),A.getZ(i))){A.setY(i,A.getY(i)-dl);n++;}if(n){A.needsUpdate=true;m.geometry.computeBoundingSphere();m.geometry.computeBoundingBox();}}
 for(const l of VIS2.lights||[])if(l.shop&&inF(l.x,l.z))l.y-=dl;g.shift=+dl.toFixed(2);}
// 開口附近的地形高度（相對路面；s 任意、ad＝|d|）
function sngH(g,s,ad){const T=g.tab,nc=T.nc,D=T.D,Y=T.Y,u=Math.min(T.n-1.0001,Math.max(0,s-g.R0)),i=Math.floor(u),t=u-i,a=i*nc,b=a+nc;let best=-1e9;
 for(let c=0;c<nc-1;c++){const d0=D[a+c],d1=D[a+c+1];if(ad<Math.min(d0,d1)||ad>Math.max(d0,d1)||Math.abs(d1-d0)<1e-5)continue;const v=(ad-d0)/(d1-d0),ya=Y[a+c],yb=Y[a+c+1],yd=Y[b+c],ye=Y[b+c+1];
  const h=t+v<=1?ya+t*(yd-ya)+v*(yb-ya):ye+(1-t)*(yb-ye)+(1-v)*(yd-ye);if(h>best)best=h;}   // 三角形對角線＝（這列下一欄）—（下一列這欄），跟 gridMesh 一樣
 if(best>-1e8)return best;const c=ad<=D[a]?0:nc-1;return Y[a+c]+(Y[b+c]-Y[a+c])*t;}
function sngGapAt(s,d){const a=SNG.gb.get(Math.floor(s/16));if(!a)return null;const sd=d>0?1:-1;for(const g of a)if(g.sd===sd&&s>=g.R0&&s<=g.R1&&g.tab)return g;return null;}
// 開口附近的雪：高出路面 HC 以上＝雪；推回方向＝離空地最近的方向（往路、往外、沿路前後）
function sngWall(g,s,d){const HC=SNG.HC,ad=Math.abs(d),sg=d>0?1:-1;if(sngH(g,s,ad)<HC){WA.p=0;return false;}
 let best=1e9,ax=0,sn=sg;const ref=(f,a,b)=>{for(let k=0;k<4;k++){const m=(a+b)/2;if(f(m))b=m;else a=m;}return b;};
 {let x=ad;for(let k=1;k<=60;k++){x=ad-k*.1;if(x<=3.85){x=3.85;break;}if(sngH(g,s,x)<HC){x=ad-ref(t=>sngH(g,s,ad-t)<HC,(k-1)*.1,k*.1);break;}}const p=ad-x;if(p<best){best=p;ax=0;sn=sg;}}
 for(let k=1;k<=120;k++){const x=ad+k*.1;if(x>(g.lotD?g.lotD+4:13.8))break;if(sngH(g,s,x)<HC){const p=ref(t=>sngH(g,s,ad+t)<HC,(k-1)*.1,k*.1);if(p<best){best=p;ax=0;sn=-sg;}break;}}
 for(const dir of[1,-1])for(let k=1;k<=50;k++){const t=k*.1;if(s+dir*t<g.R0||s+dir*t>g.R1)break;if(sngH(g,s+dir*t,ad)<HC){const p=ref(q=>sngH(g,s+dir*q,ad)<HC,(k-1)*.1,k*.1);if(p<best){best=p;ax=1;sn=-dir;}break;}}
 if(best>=1e9){best=ad-BANK;ax=0;sn=sg;}
 WA.ax=ax;WA.sgn=sn;WA.p=Math.max(1e-4,best);WA.kind='snow';return true;}
// 剷過的地方是壓雪路面（原本路外一律當新雪 fresh）
{const _sa=surfAt;surfAt=function(s,d){const k=_sa(s,d);if(k!=='fresh'||!SNG.gaps.length)return k;const g=sngGapAt(s,d);return g&&sngH(g,s,Math.abs(d))<SNG.HC?'snow':k;};}
{const _w=wallAt;wallAt=function(s,d){const r=_w(s,d);if(!r||!SNG.gaps.length||WA.kind!=='snow'||L.padWalls)return r;const g=sngGapAt(s,d);return g?sngWall(g,s,d):r;};}

/* ---------- ④ 實例：開口裡站在雪牆上的小東西、樹收起來；地形高度變了的地方放到新的地面 ---------- */
function sngOldH(sd,s,ad){const q=SNG.old.get(sd),o=VISD.sides[sd>0?0:1];if(!q)return null;const r=Math.round(s);if(r<q.r0||r>q.r1)return null;
 const Y=[];for(let c=0;c<q.nc;c++)Y.push(q.Y[(r-q.r0)*q.nc+c]);const pr=sngProf(o,r,Y.concat(Array.from({length:Math.max(0,Math.min(o.cols,11)-q.nc)},(_,c)=>o.pos[(r*o.cols+q.nc+c)*3+1])));return pts[r].y+sngProfAt(pr,ad);}
function sngNewH(sd,s,ad){const o=VISD.sides[sd>0?0:1],r=Math.max(0,Math.min(pts.length-1,Math.round(s)));return pts[r].y+sngProfAt(sngProf(o,r),ad);}
function sngInstances(){SNG.ipole=[];if(!SNG.gaps.length)return;const G=sngGridMk(SNG.gaps.map(g=>{const m=Math.round((g.R0+g.R1)/2),p=posAt(m,g.sd*10);return{x:p.x,z:p.z,R:(g.R1-g.R0)/2+14,r:m};}));
 world.traverse(o=>{if(!o.isInstancedMesh)return;const{n,arr}=sngInstArr(o);
  const tree=treeIMs.includes(o)||o.material===MAT.tree||!!(o.userData&&(o.userData.lbTree||o.userData.hqTree));let ch=false;
  const gb=o.geometry.boundingBox||(o.geometry.computeBoundingBox(),o.geometry.boundingBox),tall=!tree&&gb.max.y-gb.min.y>=2,flat=gb.max.y-gb.min.y<.05;   // 路燈、電線桿（留雪堆的柱子）只跟著地面高度，不收
  for(let i=0;i<n;i++){const k=i*16;if(arr[k]===0&&arr[k+5]===0&&arr[k+10]===0)continue;const x=arr[k+12],y=arr[k+13],z=arr[k+14],cg=sngGridAt(G,x,z);if(!cg)continue;
   const l=locate(x,z,cg[0].r),sd=l.d>0?1:-1,ad=Math.abs(l.d);if(ad<3.7||ad>20)continue;const g=sngGapAt(l.s,l.d);if(!g)continue;
   const oh=sngOldH(sd,l.s,ad),nh=sngNewH(sd,l.s,ad);if(oh==null)continue;const rest=y-oh;if(rest>.45)continue;
   // 站在雪上的跟著地面高度走；埋在雪裡的（街樹、柱子底）只有雪剷掉後浮起來才往下放
   const dl=rest>=-.03?nh-oh:(nh<y?nh-y:0);const free=sngH(g,l.s,ad)<SNG.HC;
   const deepLot=!flat&&g.lotD&&ad>12&&sngH(g,l.s,ad)<SNG.HC+.15;
   if(Math.abs(dl)<.03){if((tall||tree)&&deepLot)SNG.ipole.push([o,k,arr,gb,Math.round(l.s)]);   // 停車場深處（含後面雪堆腳下）的柱子、樹幹補盒子（N5 只登記路外 13 m 內）
    else if(free&&!tall&&!flat&&g.lotD&&ad>12){for(let j=0;j<11;j++)arr[k+j]=0;arr[k+15]=1;SNG.hid++;ch=true;}   // 停車場深處車開得到的小東西（矮樹叢等）沒有碰撞→收起來
    continue;}
   if(free&&!tall&&!flat&&(tree||dl<-.15)){for(let j=0;j<11;j++)arr[k+j]=0;arr[k+15]=1;SNG.hid++;}
   else if(tall&&dl<0){SNG.ipole.push([o,k,arr,gb,Math.round(l.s)]);// 柱子：底部接到新的地面、頂端不動（y 方向拉長；燈頭、矢羽根的板子位置不變）
    const sy=Math.hypot(arr[k+4],arr[k+5],arr[k+6]),yb=y+sy*gb.min.y,yt=y+sy*gb.max.y,ybn=Math.min(yb,y+dl+sy*gb.min.y),f=(yt-ybn)/Math.max(1e-3,yt-yb);
    for(let j=4;j<7;j++)arr[k+j]*=f;arr[k+13]=ybn-sy*f*gb.min.y;SNG.str=(SNG.str||0)+1;}
   else{arr[k+13]+=dl;SNG.moved++;if(tree&&deepLot)SNG.ipole.push([o,k,arr,gb,Math.round(l.s)]);}ch=true;}
  if(ch)o.instanceMatrix.needsUpdate=true;});
 VIS2.lastWinS=-1e9;}   // 分級視窗下一幀重新從 MS 複製

/* ---------- ⑤ 開口內車開得到的合併網格補 N5 路邊盒子 ---------- */
function sngSkipGrp(o){for(let p=o;p;p=p.parent){if(typeof ST!=='undefined'&&p===ST.grp)return true;if(typeof S2!=='undefined'&&p===S2.grp)return true;if(typeof TN!=='undefined'&&(p===TN.sgn||p===TN.hqm))return true;if(p.userData&&(p.userData.lbNo||p.userData.lbTree))return true;}return false;}
// 外框四角換成道路座標，四角都在某個開口那側、離路中心 ≥3.85 m、在開口範圍（R0～R1）內才由這裡補盒子並在 N5 掃描時藏起來；
// 其他（路肩上的牌柱、號誌桿、斜放外框延伸到對側的）照舊交給 N5
function sngMineOk(o,BB){const C=[[BB.min.x,BB.min.z],[BB.min.x,BB.max.z],[BB.max.x,BB.min.z],[BB.max.x,BB.max.z]],V=new THREE.Vector3();
 for(let i=0;i<SNG.gaps.length;i++){const g=SNG.gaps[i],f=SNG.fz[i];if(!(BB.max.x>f[0]&&BB.min.x<f[1]&&BB.max.z>f[2]&&BB.min.z<f[3]))continue;const hint=Math.round((g.R0+g.R1)/2);
  const inG=l=>Math.sign(l.d)===g.sd&&Math.abs(l.d)>=3.85&&l.s>=g.R0&&l.s<=g.R1;
  if(C.every(([x,z])=>inG(locate(x,z,hint))))return true;
  // 外框是世界座標的軸向方框，路斜的時候四角會伸到路肩（例如店家整組合併的網格）：再逐點看實際的頂點
  const P=o.geometry.attributes.position,M=o.matrixWorld;let h=hint,ok=true;
  for(let k=0;k<P.count;k++){V.fromBufferAttribute(P,k).applyMatrix4(M);const l=locate(V.x,V.z,h);h=l.s;if(!inG(l)){ok=false;break;}}
  if(ok)return true;}
 return false;}
function sngBoxes(){const t0=performance.now();SNG.bt=SNG.bc=SNG.bsm=0;SNG.boxes=[];SNG.bk.clear();SNG.mine=new Set();SNG.w=world;if(!SNG.gaps.length||!world)return;
 // 每個開口車開得到的範圍（世界座標外框）
 SNG.fz=SNG.gaps.map(g=>{let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let s=g.R0;s<=g.R1;s+=2)for(const d of[3.6,8,14,g.lotD?g.lotD+3:14]){const p=posAt(s,g.sd*d);x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);z0=Math.min(z0,p.z);z1=Math.max(z1,p.z);}return[x0-1,x1+1,z0-1,z1+1];});
 const BB=new THREE.Box3(),meshes=[];world.updateMatrixWorld(true);
 world.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.isSprite||!o.geometry||!o.geometry.attributes.position)return;const m=Array.isArray(o.material)?o.material[0]:o.material;
  if(!m||m===MAT.terrain||m===MAT.road||m===MAT.roadGloss||m===MAT.roadWet||m.depthWrite===false||(m.transparent&&m.opacity<.5))return;if(typeof VISG!=='undefined'&&o===VISG.mesh)return;
  const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();BB.copy(g.boundingBox).applyMatrix4(o.matrixWorld);
  if(sngSkipGrp(o))return;for(let p=o;p&&p!==world;p=p.parent)if((p.userData&&p.userData.dims)||p===obstacleObj||(typeof DEER!=='undefined'&&p===DEER)||p===GG.objB||p===GG.objR)return;
  // 開口附近的靜態網格全部由這裡照三角形補盒子；≤30 m 的（[1.2-N5] 會把整個網格當一個盒子，合併了好幾件東西時會變成看不見的大盒子）在 N5 掃描時藏起來
  if(!SNG.fz.some(f=>BB.max.x>f[0]&&BB.min.x<f[1]&&BB.max.z>f[2]&&BB.min.z<f[3]))return;meshes.push({o,BB:BB.clone()});if(!(BB.max.x-BB.min.x>30||BB.max.z-BB.min.z>30)&&sngMineOk(o,BB))SNG.mine.add(o);});
 const DJ=SNG.DJ,QQ=SNG.gaps.map(g=>{const NJ=g.lotD?Math.ceil((g.lotD+3-3.85)/DJ):SNG.NJ-1;const m=Math.round((g.R0+g.R1)/2),p=posAt(m,g.sd*9),ns=(g.R1-g.R0)*4,free=new Uint8Array(ns*NJ),flo=new Float32Array(ns*NJ);
   for(let i=0;i<ns;i++)for(let j=0;j<NJ;j++){const h=sngH(g,g.R0+(i+.5)*.25,3.85+(j+.5)*DJ);free[i*NJ+j]=h<SNG.HC+.12?1:0;flo[i*NJ+j]=Math.min(h,SNG.HC);}
   {const rch=new Uint8Array(ns*NJ),st=[];for(let i=Math.max(0,Math.floor((g.c[0]-g.R0)*4));i<Math.min(ns,Math.ceil((g.c[1]-g.R0)*4));i++)for(let j=0;j<6;j++){const q=i*NJ+j;if(free[q]&&!rch[q]){rch[q]=1;st.push(q);}}
    while(st.length){const q=st.pop(),i=Math.floor(q/NJ),j=q%NJ;for(const[di,dj]of[[1,0],[-1,0],[0,1],[0,-1]]){const i2=i+di,j2=j+dj;if(i2<0||i2>=ns||j2<0||j2>=NJ)continue;const q2=i2*NJ+j2;if(free[q2]&&!rch[q2]){rch[q2]=1;st.push(q2);}}}
    free.set(rch);}/* 從開口連得到的空地才算（雪堆後面看得到但開不到的不補） *//* 邊界附近（雪剛好 0.3 m 上下）也算，寧可多補 */const c=pts[m];return{NJ,g,x:p.x,z:p.z,R:(g.R1-g.R0)/2+9+(g.lotD?10:0),r:m,ns,free,flo,ext:new Float32Array(ns*NJ*6),has:new Uint8Array(ns*NJ),src:new Map(),cx:c.x,cz:c.z,ch:Math.cos(c.h),sh:Math.sin(c.h),hl:(g.R1-g.R0)/2+2};}),G=sngGridMk(QQ);
 const ext=QQ.reduce((e,q)=>[Math.min(e[0],q.x-q.R),Math.max(e[1],q.x+q.R),Math.min(e[2],q.z-q.R),Math.max(e[3],q.z+q.R)],[1e9,-1e9,1e9,-1e9]),V=[0,0,0,0,0,0,0,0,0];
 for(let mi=0;mi<meshes.length;mi++){const{o,BB}=meshes[mi];if(BB.min.x>ext[1]||BB.max.x<ext[0]||BB.min.z>ext[3]||BB.max.z<ext[2])continue;
  const geo=o.geometry,P=geo.attributes.position,I=geo.index?geo.index.array:null,il=!!P.isInterleavedBufferAttribute,arr=il?P.data.array:P.array,st=il?P.data.stride:3,of=il?P.offset:0;
  const nt=I?I.length/3:P.count/3,dr=geo.drawRange,t0i=Math.floor(dr.start/3),t1i=Math.min(nt,dr.count===Infinity?nt:Math.floor((dr.start+dr.count)/3)),mw=o.matrixWorld.elements,id=o.matrixWorld.equals(SNG.I4||(SNG.I4=new THREE.Matrix4()));
  for(let t=t0i;t<t1i;t++){let cx=0,cz=0;const ix=[0,0,0];
   for(let q=0;q<3;q++){const vi=I?I[t*3+q]:t*3+q;ix[q]=vi;const b=vi*st+of;let x=arr[b],y=arr[b+1],z=arr[b+2];if(!id){const X=mw[0]*x+mw[4]*y+mw[8]*z+mw[12],Y=mw[1]*x+mw[5]*y+mw[9]*z+mw[13],Z=mw[2]*x+mw[6]*y+mw[10]*z+mw[14];x=X;y=Y;z=Z;}V[q*3]=x;V[q*3+1]=y;V[q*3+2]=z;cx+=x;cz+=z;}
   SNG.bt++;const cand=sngGridAt(G,cx/3,cz/3);if(!cand)continue;
   for(const Q of cand){let m=15;for(let q=0;q<3;q++){const dx=V[q*3]-Q.cx,dz=V[q*3+2]-Q.cz,d=(dx*Q.ch-dz*Q.sh)*Q.g.sd,a=dx*Q.sh+dz*Q.ch;m&=(d<3.2?1:0)|(d>3.85+Q.NJ*DJ+.75?2:0)|(a<-Q.hl?4:0)|(a>Q.hl?8:0);}if(m)continue;   // 直線近似先篩掉
    SNG.bc++;const g=Q.g,la=locate(V[0],V[2],Q.r),lb=locate(V[3],V[5],la.i),lc=locate(V[6],V[8],lb.i);
    const W=[[la.s,la.d*g.sd,V[1]-la.y],[lb.s,lb.d*g.sd,V[4]-lb.y],[lc.s,lc.d*g.sd,V[7]-lc.y]];
    if(Math.max(W[0][1],W[1][1],W[2][1])<3.85||Math.min(W[0][1],W[1][1],W[2][1])>3.85+Q.NJ*DJ)continue;if(Math.max(W[0][0],W[1][0],W[2][0])<g.R0||Math.min(W[0][0],W[1][0],W[2][0])>g.R1)continue;
    if(Math.max(W[0][2],W[1][2],W[2][2])<.25||Math.min(W[0][2],W[1][2],W[2][2])>1.7)continue;
    {const i0=Math.max(0,Math.floor((Math.min(W[0][0],W[1][0],W[2][0])-g.R0)*4)),i1=Math.min(Q.ns-1,Math.floor((Math.max(W[0][0],W[1][0],W[2][0])-g.R0)*4)),j0=Math.max(0,Math.floor((Math.min(W[0][1],W[1][1],W[2][1])-3.85)/DJ)),j1=Math.min(Q.NJ-1,Math.floor((Math.max(W[0][1],W[1][1],W[2][1])-3.85)/DJ));
     let any=false;for(let i=i0;i<=i1&&!any;i++)for(let j=j0;j<=j1;j++)if(Q.free[i*Q.NJ+j]){any=true;break;}if(!any)continue;}   // 碰不到車開得到的格子就不取樣
    const e=Math.max(Math.hypot(W[1][0]-W[0][0],W[1][1]-W[0][1]),Math.hypot(W[2][0]-W[0][0],W[2][1]-W[0][1]),Math.hypot(W[2][0]-W[1][0],W[2][1]-W[1][1]),Math.abs(W[1][2]-W[0][2]),Math.abs(W[2][2]-W[0][2])),n=Math.min(48,Math.max(1,Math.ceil(e/.12)));
    for(let a=0;a<=n;a++)for(let b=0;b<=n-a;b++){const u=a/n,v=b/n,w=1-u-v,s=W[0][0]*w+W[1][0]*u+W[2][0]*v,d=W[0][1]*w+W[1][1]*u+W[2][1]*v,y=W[0][2]*w+W[1][2]*u+W[2][2]*v;
     const i=Math.floor((s-g.R0)*4),j=Math.floor((d-3.85)/DJ);if(i<0||i>=Q.ns||j<0||j>=Q.NJ)continue;const q=i*Q.NJ+j;if(!Q.free[q])continue;const fh=Q.flo[q];if(y<fh+.25||y>fh+1.25)continue;
     const E=Q.ext,e6=q*6,vi=Math.min(ix[0],ix[1],ix[2]);if(!Q.has[q]){Q.has[q]=1;E[e6]=E[e6+1]=s;E[e6+2]=E[e6+3]=d;E[e6+4]=E[e6+5]=y;SNG.bsm++;}
     else{if(s<E[e6])E[e6]=s;if(s>E[e6+1])E[e6+1]=s;if(d<E[e6+2])E[e6+2]=d;if(d>E[e6+3])E[e6+3]=d;if(y<E[e6+4])E[e6+4]=y;if(y>E[e6+5])E[e6+5]=y;}
     let sm=Q.src.get(q);if(!sm)Q.src.set(q,sm=new Map());const ov=sm.get(mi);if(ov==null||vi<ov)sm.set(mi,vi);}}}}
 // 連在一起的格子＝一件東西
 // 有東西的格子拆成長方形（每列沿 d 連續的一段，上下列同一段就接起來）→ 盒子＝畫的範圍（不會把好幾件東西包成一個大盒子）
 for(const Q of QQ){const g=Q.g,E=Q.ext;let open=new Map();const emit=b=>{const fh=sngH(g,(b.s0+b.s1)/2,(b.d0+b.d1)/2);if(b.y1-fh<.55)return;
   const sm=(b.s0+b.s1)/2,dm=(b.d0+b.d1)/2,P0=posAt(sm,dm*g.sd),hl=Math.max(.08,(b.s1-b.s0)/2+.03),hw=Math.max(.08,(b.d1-b.d0)/2+.03),Bx=mkOBB(P0.x,P0.z,P0.h,hl,hw);
   Bx.kind=Math.max(hl,hw)<=.6?'pole':'big';Bx.r=Math.hypot(hl,hw);Bx.s0=b.s0;Bx.s1=b.s1;Bx.h=+(b.y1-fh).toFixed(1);Bx.sng=1;Bx.src=[...b.src].map(([mi,vi])=>[meshes[mi].o,vi]);SNG.boxes.push(Bx);g.boxes++;};
  for(let i=0;i<=Q.ns;i++){const now=new Map();
   if(i<Q.ns)for(let j=0;j<Q.NJ;j++){if(!Q.has[i*Q.NJ+j])continue;let j1=j;while(j1+1<Q.NJ&&Q.has[i*Q.NJ+j1+1])j1++;
    const r={s0:1e9,s1:-1e9,d0:1e9,d1:-1e9,y1:-1e9,src:new Map()};for(let jj=j;jj<=j1;jj++){const q=i*Q.NJ+jj,e6=q*6;r.s0=Math.min(r.s0,E[e6]);r.s1=Math.max(r.s1,E[e6+1]);r.d0=Math.min(r.d0,E[e6+2]);r.d1=Math.max(r.d1,E[e6+3]);r.y1=Math.max(r.y1,E[e6+5]);for(const[mi,vi]of Q.src.get(q))r.src.set(mi,Math.min(r.src.has(mi)?r.src.get(mi):1e9,vi));}
    const key=j+','+j1,ob=open.get(key);if(ob){ob.s0=Math.min(ob.s0,r.s0);ob.s1=Math.max(ob.s1,r.s1);ob.d0=Math.min(ob.d0,r.d0);ob.d1=Math.max(ob.d1,r.d1);ob.y1=Math.max(ob.y1,r.y1);for(const[mi,vi]of r.src)ob.src.set(mi,Math.min(ob.src.has(mi)?ob.src.get(mi):1e9,vi));now.set(key,ob);open.delete(key);}else now.set(key,r);j=j1;}
   for(const b of open.values())emit(b);open=now;}}
 for(const B of SNG.boxes)for(let k=Math.floor((B.s0-2)/10);k<=Math.floor((B.s1+2)/10);k++){let a=SNG.bk.get(k);if(!a)SNG.bk.set(k,a=[]);a.push(B);}
 // 開口裡的柱子（實例：路燈、電線桿、矢羽根）：[VIS] 遠景分級的實例在 N5 掃描時不一定在畫的那一段裡 → 這裡照柱子底部 1.2 m 的外框補盒子
 for(const[o,k,arr,gb,hr]of SNG.ipole||[]){const e=arr.subarray(k,k+16),M=new THREE.Matrix4().fromArray(e).premultiply(o.matrixWorld),P=o.geometry.attributes.position,lo=gb.min.y+1.2;let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;
  for(let i=0;i<P.count;i++){if(P.getY(i)>lo)continue;const x=P.getX(i),z=P.getZ(i);x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z);}if(x1<x0)continue;
  const c=new THREE.Vector3((x0+x1)/2,0,(z0+z1)/2).applyMatrix4(M),ax=new THREE.Vector3().setFromMatrixColumn(M,0),az=new THREE.Vector3().setFromMatrixColumn(M,2),sx=Math.hypot(ax.x,ax.z),sz=Math.hypot(az.x,az.z);
  const hw=Math.max(.08,(x1-x0)/2*sx),hl=Math.max(.08,(z1-z0)/2*sz),l=locate(c.x,c.z,hr);const Bx=mkOBB(c.x,c.z,Math.atan2(az.x/sz,az.z/sz),hl,hw);
  Bx.kind='pole';Bx.r=Math.hypot(hl,hw);Bx.s0=l.s-Bx.r;Bx.s1=l.s+Bx.r;Bx.h=+(gb.max.y-gb.min.y).toFixed(1);Bx.sng=1;Bx.inst=o;Bx.src=[[o,-1]];SNG.boxes.push(Bx);
  for(let q=Math.floor((Bx.s0-2)/10);q<=Math.floor((Bx.s1+2)/10);q++){let a=SNG.bk.get(q);if(!a)SNG.bk.set(q,a=[]);a.push(Bx);}}
 SNG.bms=+(performance.now()-t0).toFixed(1);}
{const _sb=n5StatBuild;n5StatBuild=function(){const hid=[];if(SNG.w===world)for(const o of SNG.mine)if(o.visible){o.visible=false;hid.push(o);}try{return _sb.apply(this,arguments);}finally{for(const o of hid)o.visible=true;}};}
// [1.3-STREET]（高畫質的路邊小東西，建在開口之後）不要擺在開口和兩端斜坡上（電線桿、反射鏡、公車站牌擋在入口中間）
{const _b=stBlockers;stBlockers=function(lv){const r=_b.apply(this,arguments);try{if(Array.isArray(r))for(const g of SNG.gaps)r.push([g.c[0]-SNG.RL-.5,g.c[1]+SNG.RL+.5]);}catch(e){sngLog(e,'st');}return r;};}
//   電線桿（離路 6.2／6.4 m，一路每 30 多 m 一根，不看擋住的範圍）、矢羽根等落在開口地面上 → 挪到開口外 0.9 m（電線跟著柱子的位置，不斷）
{const _b=stBuild;stBuild=function(){SNG.stb=1;SNG.stSh=[];try{return _b.apply(this,arguments);}finally{SNG.stb=0;
  // ST.dbg（[種類,s,d]，盤點／測試用）記的是挪之前的 s：改成挪過去的位置（跟網格、碰撞盒一致）
  try{if(SNG.stSh.length&&ST.dbg)for(const e of ST.dbg){const i=SNG.stSh.findIndex(q=>Math.round(q[0])===e[1]&&+q[1].toFixed(2)===e[2]);if(i>=0){e[1]=+SNG.stSh[i][2].toFixed(1);SNG.stSh.splice(i,1);}}}catch(e){sngLog(e,'stdbg');}}};}
{const _f=stFrame;stFrame=function(s,d,y){if(SNG.stb&&SNG.gaps.length){const ad=Math.abs(d);if(ad>4.4&&ad<9){const g=sngGapAt(s,d);if(g&&s>g.c[0]-.9&&s<g.c[1]+.9){const m=(g.c[0]+g.c[1])/2,s0=s;s=s<m?g.c[0]-.9:g.c[1]+.9;if(SNG.stSh)SNG.stSh.push([s0,d,s]);}}}return _f.apply(this,[s,d,y].concat([].slice.call(arguments,3)));};}
// 盒子有效＝來源網格這一幀畫得出來（可見、畫質分級的 drawRange 包含這件東西）
function sngBoxOn(B){if(B.inst)return n5Root(B.inst);for(const[o,vi]of B.src){if(!n5Root(o))continue;const dr=o.geometry.drawRange,I=o.geometry.index;if(dr.count===Infinity)return true;
  if(!I){if(vi>=dr.start&&vi<dr.start+dr.count)return true;}else return true;}return false;}
{const _sn=n5StatNear;n5StatNear=function(cb){_sn.apply(this,arguments);if(!SNG.bk.size||SNG.w!==world)return;const k0=Math.floor((sim.s-7)/10),k1=Math.floor((sim.s+7)/10),c=sim;
  for(let k=k0;k<=k1;k++){const a=SNG.bk.get(k);if(!a)continue;for(const B of a){if(B._f===N5.fid)continue;B._f=N5.fid;const dx=B.x-c.x,dz=B.z-c.z,r=B.r+3;if(dx*dx+dz*dz>r*r)continue;if(!sngBoxOn(B))continue;cb(B);}}};}

/* ---------- 接到建世界：開始時清掉這一關的入口清單；[1.4.1-SIGNPOLE] 量牆高、拉高牌子之前開口 ---------- */
queueMicrotask(()=>{const _bw=buildWorld;buildWorld=function(lv){SNG.pend=[];SNG.gaps=[];SNG.gb.clear();SNG.boxes=[];SNG.bk.clear();return _bw.apply(this,arguments);};});
{const _r=sgpRaise;sgpRaise=function(lv){try{sngCut(lv);}catch(e){sngLog(e,'cut');}return _r.apply(this,arguments);};}
/* ---------- ⑥ 店家停車場可以停進去（使用者決定）：便利商店、加油站、店家停車場（民宅車庫照原規則） ----------
   入口與停車場範圍內不算「衝出路面」（OPEN_D）；停車場外圍的雪堆、建物、柱子照樣撞得到（碰撞照上面的雪高與盒子）。
   開進停車場不扣分：在入口／停車場裡、或轉進轉出右側的店（穿過對向車道）時，原本的「靠左」判斷不累計。
   出來回到路上：開到路邊要先停（時速 3 以下）再開出去，出來後靠左；有交通規則的關卡記成違規（gameViol，跟原本的靠左同一套），
   其他關卡記在結果講評（有違規不給 A）。離開停車場時教練提示一次。車流、示範、教練離線模擬不受影響。 */
// 整個 bucket 找（相鄰的民宅車庫範圍可能伸進店家停車場，不能只看第一個開口）
function sngLotGap(s,d){if(!SNG.gaps.length)return null;for(const g of SNG.gb.get(Math.floor(s/16))||[])if(g.sd===(d>0?1:-1)&&g.lotD&&!g.noch&&s>=g.p[0]-.5&&s<=g.p[1]+.5&&Math.abs(d)<=g.lotD)return g;return null;}
{const _o=openOff;openOff=function(c){if(!_o(c))return false;return !sngLotGap(c.s,c.d);};}
function sngLotExempt(c){for(const g of SNG.gaps){if(!g.lotD||g.noch||c.s<g.c[0]-10||c.s>g.c[1]+10)continue;
  if(Math.sign(c.d)===g.sd&&Math.abs(c.d)>EDGE)return true;                                   // 在入口／停車場裡
  if(g.sd<0&&c.d<0&&Math.abs(wrapA(c.psi-c.roadH))>.35)return true;}                          // 右側的店：轉進去／轉出來穿過對向車道
 return false;}
{const _t=gameRulesTick;gameRulesTick=function(dt){const ex=SNG.gaps.length&&sngLotExempt(sim);const r=_t.apply(this,arguments);if(ex)GRU.klT=0;return r;};}
{const _t=gameCourseTick;gameCourseTick=function(dt){const st=L&&L._st,ex=st&&SNG.gaps.length&&sngLotExempt(sim),k0=st?st.gKLsum||0:0;const r=_t.apply(this,arguments);if(ex){st.gKLT=0;st.gKLsum=k0;}return r;};}
function sngLotReset(){SNG.lot={ph:'out',minV:99,said:false,kl:null,viol:[],n:0,lastD:0};}sngLotReset();
function sngLotViol(k,txt,say){const K=SNG.lot;if(typeof GRU!=='undefined'&&(GRU.spots.length||(L&&L.rulesKeepLeft)))gameViol(k,txt,say);
 else{if(guide.demo||guide.quiet)return;K.viol.push({k,txt});coach(say,'danger',4,5);try{gameRecEv('rule','違規：'+txt);}catch(e){}}}
function sngLotTick(dt){if(state!=='run'||guide.demo||guide.quiet||!SNG.gaps.length||!L||!L._st||L._st.pend)return;const c=sim,K=SNG.lot,ad=Math.abs(c.d);
 const g=sngLotGap(c.s,c.d),inLot=!!g&&ad>EDGE+.9,vd=dt>0?(ad-K.lastD)/dt:0;K.lastD=ad;
 if(inLot){if(K.ph!=='in'){K.ph='in';K.n++;K.said=false;K.minV=99;}
  if(ad>7.5)K.minV=99;else K.minV=Math.min(K.minV,c.speed*KMH);                              // 路邊那一段（離路中心 7.5 m 內）最低時速
  if(!K.said&&vd<-.3&&ad<9){K.said=true;coach('出停車場：開到路邊先停車，看左右來車，再開進左側車道','info',3.2,4);}}
 else if(K.ph==='in'&&ad<EDGE+.9){K.ph='out';
  if(K.minV>3)sngLotViol('lotstop','出停車場沒有先停車','出停車場要先停車，看左右來車再開出去');
  const own=!(L.rulesKeepLeft||(typeof COURSE8!=='undefined'&&COURSE8.includes(L.key)));K.kl=own?{t:0,r:0}:null;}  // 原本就有靠左判斷的關卡交給原本的
 if(K.kl){K.kl.t+=dt;if(c.d<-.3&&Math.abs(wrapA(c.psi-c.roadH))<.35&&!sngLotExempt(c))K.kl.r+=dt;
  if(K.kl.r>1.5){K.kl=null;sngLotViol('lotleft','出停車場後沒有靠左','出停車場後要開在中央線左邊（靠左）');}else if(K.kl.t>10)K.kl=null;}}
// 每幀（開車中、不在示範）：接在 gameGhostStep 後面（[GAME] v8 的 runFrame 掛勾每幀都叫它；測試的 __dojo.runFrame 也走這條）
{const _g=gameGhostStep;gameGhostStep=function(dt){const r=_g.apply(this,arguments);try{sngLotTick(dt);}catch(e){sngLog(e,'lot');}return r;};}
{const _s=startRun;startRun=function(){sngLotReset();return _s.apply(this,arguments);};}
// 「從失誤前重練」「教練示範」也要重置；重練時照快照還原後車的位置設階段（在停車場裡＝'in'，停著就算停過）
{const _p=startPractice;startPractice=function(){sngLotReset();const r=_p.apply(this,arguments);try{sngLotReset();const c=sim,ad=Math.abs(c.d);
  if(sngLotGap(c.s,c.d)&&ad>EDGE+.9){const K=SNG.lot;K.ph='in';K.n=1;K.lastD=ad;K.minV=ad>7.5?99:c.speed*KMH;}else SNG.lot.lastD=ad;}catch(e){sngLog(e,'practice');}return r;};}
{const _d=startDemo;startDemo=function(){sngLotReset();const r=_d.apply(this,arguments);sngLotReset();return r;};}
// 停車場裡調頭、倒車入格時車頭會轉超過 100°：原本的「打轉」（不看速度、位置）在停車場裡只算真的打滑（時速 >3 且側滑角 >60°）
function sngSpinOk(){const c=sim;return !!(L&&SNG.gaps.length&&Math.abs(c.d)>EDGE&&sngLotGap(c.s,c.d))&&!(c.speed>3&&Math.abs(c.beta)>1.05);}   // 車中心在路外（停車場那側）才算
{const _f=fail;fail=function(reason){if(reason==='車子打轉了'&&state==='run'&&sngSpinOk()){sngAfterSpin();return;}return _f.apply(this,arguments);};}
// runTick 在打轉那行 return 了：後面原本要做的（時間到、車流、終點、教練）在這裡照做；前車／鹿只在路上，停車場裡不用看
function sngAfterSpin(){const lv=L,c=sim,dt=c.dtAcc||1/60;
 if(lv.timeLimit&&stats.t>lv.timeLimit)return fail('時間到',failLines('timeout'));
 trafficTick(dt);if(state!=='run')return;
 if(c.s>=lv.finishS){Object.assign(lv._st,stats);return finish(lv.evaluate(lv._st,lv));}
 if(guide.demo)demoCaption();else liveCoach();}
{const _a=endlessAccident;endlessAccident=function(why){if(why==='打轉'&&sngSpinOk())return;return _a.apply(this,arguments);};}
// 沒有交通規則統計的關卡：結果講評加一句、有違規不給 A
queueMicrotask(()=>{for(const lv of LEVELS){if(!lv||typeof lv.evaluate!=='function'||!sngWallLv(lv))continue;const _e=lv.evaluate;lv.evaluate=function(){const r=_e.apply(this,arguments);
  try{const V=SNG.lot.viol;if(r&&V.length){const a=V.filter(v=>v.k==='lotstop').length,b=V.length-a;if(Array.isArray(r.lines)){if(a)r.lines.push('從停車場出來沒有先停車：出停車場、加油站時，要在路邊先停，看左右來車再開出去。');
    if(b)r.lines.push('從停車場出來後開在右側車道：日本靠左行駛，出來後要開在中央線左邊。');}if(r.grade==='A')r.grade='B';}}catch(e){sngLog(e,'eval');}return r;};}});
try{GSHORT.push([/^出停車場：開到路邊先停車/,'出停車場：先停、看左右、靠左'],[/^出停車場要先停車/,'出停車場要先停車'],[/^出停車場後要開在中央線左邊/,'出停車場後要靠左']);}catch(e){}
try{Object.assign(I18N_EN,{'出停車場：開到路邊先停車，看左右來車，再開進左側車道':'Leaving the lot: stop at the road edge, check both ways, then pull into the left lane',
 '出停車場：先停、看左右、靠左':'Leaving the lot: stop, look, keep left','出停車場要先停車，看左右來車再開出去':'Stop before leaving the lot and check both ways before pulling out',
 '出停車場要先停車':'Stop before leaving the lot','出停車場沒有先停車':"Didn't stop before leaving the lot",'出停車場後沒有靠左':"Didn't keep left after leaving the lot",
 '出停車場後要開在中央線左邊（靠左）':'After leaving the lot, drive left of the center line (keep left)','出停車場後要靠左':'Keep left after leaving the lot',
 '違規：出停車場沒有先停車':"Violation: didn't stop before leaving the lot",'違規：出停車場後沒有靠左':"Violation: didn't keep left after leaving the lot",
 '從停車場出來沒有先停車：出停車場、加油站時，要在路邊先停，看左右來車再開出去。':"Didn't stop when leaving a parking lot: when leaving a lot or gas station, stop at the road edge and check both ways before pulling out.",
 '從停車場出來後開在右側車道：日本靠左行駛，出來後要開在中央線左邊。':'Drove in the right lane after leaving a parking lot: Japan drives on the left, so pull in left of the center line.'});}catch(e){sngLog(e,'i18n');}
// 測試／盤點：每個開口的位置、原本牆高、開口地面高度、碰撞兩端（離路 4.5 m／8 m 處）、補的盒子
function sngCheck(){return SNG.gaps.map(g=>{const ends=ad=>{let a=null,b=null;const m=(g.c[0]+g.c[1])/2;for(let s=m;s>=g.R0;s-=.05)if(sngH(g,s,ad)>=SNG.HC){a=s;break;}for(let s=m;s<=g.R1;s+=.05)if(sngH(g,s,ad)>=SNG.HC){b=s;break;}return[a==null?null:+a.toFixed(2),b==null?null:+b.toFixed(2)];};
 let fmax=0;for(let s=Math.ceil(g.c[0]);s<=g.c[1];s++)for(let d=3.9;d<=9.5;d+=.25)fmax=Math.max(fmax,sngH(g,s,d));
 return{k:g.k,hq:g.hq,s:+g.s.toFixed(1),sd:g.sd,c:g.c.map(x=>+x.toFixed(2)),p:g.p.map(x=>+x.toFixed(2)),wall0:+g.wall0.toFixed(2),floor:+fmax.toFixed(2),e45:ends(4.5),e8:ends(8),boxes:g.boxes};});}
try{if(window.__dojo)window.__dojo.sng={SNG,check:sngCheck,H:(s,d)=>{const g=sngGapAt(s,d);return g?sngH(g,s,Math.abs(d)):null;}};}catch(e){}
/* ===== [1.5-SNOWGAP] end ===== */
