/* ===== [1.6.1-CAR] 小型車升級到 1.6 緊急車輛的水準（使用者 2026-12-20：所有交通工具都提高到救護車、警車水準；本區塊管小型車） =====
   對象：玩家車（全部車款）、車流／路線 NPC／路口劇本車／教練示範車／停著的車（都是 newCar 的參數化車殼）、計程車、街景裡停的車（院子、店家、停車場）。
   大型車（卡車、巴士、工程車）與機車／腳踏車不在這裡。不改原本函式本體，全部包一層。
   ① 車殼細節（每種車型算一次、快取，放進玻璃／鍍鉻網格，不多 draw call）：
      頭燈外側四分之一改成琥珀色方向燈；尾燈外側琥珀色方向燈、內側白色倒車燈（直立尾燈：中段琥珀、下段白）；前葉子板側方向燈；
      頭燈裡加投射燈（鍍鉻圈＋深色鏡片）。打方向燈時另一個發光網格一閃一閃（平常不畫）：NPC 換車道／轉彎時自動判斷，玩家車跟雙黃燈。
   ② 車牌：NPC 車 12 種（白牌 8、輕型黃牌 4），號碼是程式產生的、不是真實車牌；共用材質（不多 draw call）。玩家車照舊（租車「わ」）。
   ③ LOD（效能）：NPC 車依離鏡頭距離換幾何——近（< 32 m）原本＋細節、中（32～72 m）約 3k 三角形、遠（> 72 m）約 600。
      頂點分群簡化（同一格的頂點合併、各三角形保留自己的顏色；疊在車身上的細節優先）；輪子中距離 10 段、遠距離 6 段的簡化輪胎（同一張貼圖）。
      碰撞框（userData.dims）、可見性都不變；被撞凹（幾何被換掉）的車不再換。距離依鏡頭視角修正（望遠時用近的）。
   ④ 街景裡停的車（[HQ] hqCar、V21P.car：原本是幾個方塊）改成真的車型外形（簡化約 1k 三角形，直接畫進原本的街景網格、不多 draw call），
      外形尺寸＝原本方塊的長寬（停車場的碰撞照三角形量，跟著外形走），顏色、亂數消耗都和原本一樣。
   ⑥ 輕自動車（黃牌）改成一般高度（車高 1.52 m、四扇一般車門、760 kg），見下面。
   ⑤ 計程車：標準畫質的屋頂燈箱也改用 [1.2-N4] 的燈箱造型；車門「TAXI」字樣、擋風玻璃左下「空車」紅字（原創，沒有公司名稱）。
   測試掛勾 window.__dojo.car161（CAR161.on=false 可以關掉 ①②⑤、lodOn／sceneOn 分別關 ③④）。 */
const CAR161={scList:[],on:true,lodOn:true,sceneOn:true,up:new WeakMap(),reg:[],err:0,n:0,frame:0,sc:null,tpl:{},wl:{},ptex:{},pmat:{},mats:null,taxiT:null,
 D:[32,72],H:3,stat:{kit:0,kitMs:0,lodBuild:0,lodMs:0,scene:0,sceneTris:0,swap:0,lv:[0,0,0],taxi:0,reg:0}};
// 自己的亂數（不動 Math.random 的序列：測試、教練的事件靠固定種子；這裡重建玩家車、預算 LOD 時如果有程式用到 Math.random 也不影響）
//   THREE 每建一個物件（網格、材質、幾何）都會用 Math.random 產生 uuid → 這個區塊建的東西一律在這裡面建，車流、事件的亂數序列才跟原本一樣
let _c161s=16101;const _c161r=()=>((_c161s=(Math.imul(_c161s,48271)>>>0)%2147483647)||(_c161s=1))/2147483647;
function c161NR(fn){const mr=Math.random;if(mr===_c161r)return fn();Math.random=_c161r;try{return fn();}finally{Math.random=mr;}}
function c161Log(e,w){if(CAR161.err++<6){console.warn('[1.6.1-CAR]',w,e);try{__elog(e,'car161 '+w);}catch(_){}}}
const C161_SKIP=k=>/16(lo)?$/.test(k||'');   // 緊急車輛用 [1.6-EMG] 自己的做法
function c161Mats(){if(CAR161.mats)return CAR161.mats;const turn=new THREE.MeshBasicMaterial({color:0xffa21a});turn.userData.shared=true;return CAR161.mats={turn};}
const c161tc=g=>g?(g.index?g.index.count:g.attributes.position.count)/3:0;

/* ---------- ① 車殼細節 ---------- */
function c161TriList(geo,pred){if(geo.index)geo=geo.toNonIndexed();const p=geo.attributes.position,n=geo.attributes.normal,out=[];
 for(let t=0,nt=p.count/3|0;t<nt;t++){const i=t*3,v=[],nn=[];for(let k=0;k<3;k++){v.push([p.getX(i+k),p.getY(i+k),p.getZ(i+k)]);nn.push(n?[n.getX(i+k),n.getY(i+k),n.getZ(i+k)]:[0,0,1]);}
  const q={v,n:nn,cx:(v[0][0]+v[1][0]+v[2][0])/3,cy:(v[0][1]+v[1][1]+v[2][1])/3,cz:(v[0][2]+v[1][2]+v[2][2])/3};if(!pred||pred(q))out.push(q);}return out;}
function c161Box(T,s){const S=T.filter(q=>(q.cx>=0?1:-1)===s);if(!S.length)return null;let x0=9,x1=0,y0=9,y1=-9;
 for(const q of S)for(const v of q.v){const a=Math.abs(v[0]);x0=Math.min(x0,a);x1=Math.max(x1,a);y0=Math.min(y0,v[1]);y1=Math.max(y1,v[1]);}return{T:S,x0,x1,y0,y1,w:x1-x0,h:y1-y0};}
// 三角形沿各頂點法線往外推 off（疊在燈上面）
function c161Off(q,off,col){return{v:q.v.map((p,k)=>[p[0]+q.n[k][0]*off,p[1]+q.n[k][1]*off,p[2]+q.n[k][2]*off]),n:q.n,col};}
// 一片平的小圓（中心 c、法線 nn、半徑 r）
function c161Disc(out,c,nn,r,col,seg){const n=new THREE.Vector3(...nn).normalize(),u=new THREE.Vector3(0,1,0).cross(n);if(u.lengthSq()<1e-6)u.set(1,0,0);u.normalize();const w=n.clone().cross(u);
 for(let i=0;i<seg;i++){const a0=i/seg*Math.PI*2,a1=(i+1)/seg*Math.PI*2,P=a=>[c[0]+(u.x*Math.cos(a)+w.x*Math.sin(a))*r,c[1]+(u.y*Math.cos(a)+w.y*Math.sin(a))*r,c[2]+(u.z*Math.cos(a)+w.z*Math.sin(a))*r];
  out.push({v:[c.slice(),P(a0),P(a1)],n:[nn,nn,nn],col});}}
function c161Ring(out,c,nn,r0,r1,col,seg){const n=new THREE.Vector3(...nn).normalize(),u=new THREE.Vector3(0,1,0).cross(n);if(u.lengthSq()<1e-6)u.set(1,0,0);u.normalize();const w=n.clone().cross(u);
 const P=(a,r)=>[c[0]+(u.x*Math.cos(a)+w.x*Math.sin(a))*r,c[1]+(u.y*Math.cos(a)+w.y*Math.sin(a))*r,c[2]+(u.z*Math.cos(a)+w.z*Math.sin(a))*r];
 for(let i=0;i<seg;i++){const a0=i/seg*Math.PI*2,a1=(i+1)/seg*Math.PI*2;out.push({v:[P(a0,r0),P(a0,r1),P(a1,r1)],n:[nn,nn,nn],col},{v:[P(a0,r0),P(a1,r1),P(a1,r0)],n:[nn,nn,nn],col});}}
// 正面的三角形順序要跟法線一致（不然被背面剔除）
function c161Wind(q){const[a,b,c]=q.v,ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,m=q.n[0];
 if(nx*m[0]+ny*m[1]+nz*m[2]<0){q.v=[a,c,b];q.n=[q.n[0],q.n[2],q.n[1]];}return q;}
// 車身側面（彩繪面）在 (y,z) 的 x：取車身頂點 |x| 最大的
function c161SideX(body,y,z,dy,dz){const p=body.attributes.position,pm=body.attributes.pm;let x=-1;dy=dy||.035;dz=dz||.05;
 for(let i=0;i<p.count;i++){if(pm&&pm.getX(i)<.5)continue;if(Math.abs(p.getY(i)-y)<dy&&Math.abs(p.getZ(i)-z)<dz)x=Math.max(x,Math.abs(p.getX(i)));}return x;}
// 把三角形接到玻璃網格後面（其他屬性照玻璃第一個非玻璃面頂點的值；gw=0 → 一般的鍍鉻／塑膠算法）
function c161Append(geo,tris){if(!tris.length)return geo;if(geo.index)geo=geo.toNonIndexed();const n0=geo.attributes.position.count,n1=tris.length*3,out=new THREE.BufferGeometry();
 const gw=geo.attributes.gw;let ref=0;if(gw)for(let i=0;i<n0;i++)if(gw.getX(i)<.5){ref=i;break;}
 for(const k in geo.attributes){const A=geo.attributes[k],sz=A.itemSize,arr=new Float32Array((n0+n1)*sz);arr.set(A.array.subarray(0,n0*sz));let o=n0*sz;
  for(const q of tris)for(let v=0;v<3;v++){if(k==='position')arr.set(q.v[v],o);else if(k==='normal')arr.set(q.n[v],o);else if(k==='color')arr.set([q.col.r,q.col.g,q.col.b],o);
   else if(k==='gw')arr[o]=0;else for(let j=0;j<sz;j++)arr[o+j]=A.array[ref*sz+j];o+=sz;}
  out.setAttribute(k,new THREE.BufferAttribute(arr,sz));}
 out.computeBoundingSphere();out.userData.shared=true;return out;}
function c161Geo(tris){const P=new Float32Array(tris.length*9),N=new Float32Array(tris.length*9);let o=0;for(const q of tris)for(let v=0;v<3;v++){P.set(q.v[v],o);N.set(q.n[v],o);o+=3;}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.computeBoundingSphere();g.userData.shared=true;return g;}
function c161Kit(P,type){const t0=performance.now(),lin=CM.lin,AMB=lin(0xc8700e),REV=lin(0xd9dcde),CHR=lin(0xc4c9cf),DKL=lin(0x15191e),D=P.dims;
 const zF=D.front,zR=D.rear<0?D.rear:-D.rear,tailY=D.tailY||.95,glassAdd=[],turn=[[],[]],cnt={amF:0,refl:0,amR:0,rev:0,mark:0};
 // 頭燈：前半部的 head 三角形，左右各算範圍
 const hq=!!P.hqStyle,head=c161TriList(P.head,q=>q.cz>zF*.45);
 for(const s of[1,-1]){const B=c161Box(head,s);if(!B||B.w<.06)continue;
  for(const q of B.T)if(Math.abs(q.cx)>B.x1-.26*B.w){if(!hq)glassAdd.push(c161Off(q,.0032,AMB));turn[s>0?0:1].push(c161Off(q,.0045));cnt.amF++;}
  if(B.h>=.04&&!hq){const cxp=s*(B.x0+.3*B.w),cyp=(B.y0+B.y1)/2;let best=null,bd=1e9;for(const q of B.T){const d=(q.cx-cxp)**2+(q.cy-cyp)**2;if(d<bd){bd=d;best=q;}}
   if(best&&bd<.0025){const nn=best.n[0],r=CM.cl(B.h*.34,.017,.045),c=[cxp,cyp,best.cz];const pc=k=>[c[0]+nn[0]*k,c[1]+nn[1]*k,c[2]+nn[2]*k];
    c161Ring(glassAdd,pc(.0028),nn,r*.62,r,CHR,14);c161Disc(glassAdd,pc(.0032),nn,r*.62,DKL,12);c161Disc(glassAdd,pc(.0036),nn,r*.22,CHR,8);cnt.refl++;}}}
 // 尾燈：後半部的 lamp 三角形（不含高位煞車燈）
 const lamp=c161TriList(P.lamp,q=>q.cz<zR*.45&&q.cy<tailY+.38&&Math.abs(q.cx)>.09);
 for(const s of[1,-1]){const B=c161Box(lamp,s);if(!B||B.w<.04)continue;const vert=B.h>1.3*B.w;
  for(const q of B.T){const ax=Math.abs(q.cx),ty=(q.cy-B.y0)/Math.max(B.h,1e-3);
   const am=vert?(ty>.36&&ty<.6):ax>B.x1-.25*B.w,rv=vert?ty<.2:(B.w>.25&&ax<B.x0+.2*B.w);
   if(am){glassAdd.push(c161Off(q,.0032,AMB));turn[s>0?0:1].push(c161Off(q,.0045));cnt.amR++;}else if(rv&&!hq){glassAdd.push(c161Off(q,.0032,REV));cnt.rev++;}}}
 // 前葉子板側方向燈（前輪拱後面、拱頂高度附近）
 {const z=P.axF-(P.arR||P.rW*1.23)-.11,y=P.rW*2+.08;if(z>zR+1&&!hq){const xs=c161SideX(P.body,y,z);if(xs>.3)for(const s of[1,-1]){
   const x=s*(xs+.004),q=(dz0,dz1,dy0,dy1,off,col)=>{const X=s*(xs+off),nn=[s,0,0];return c161Wind({v:[[X,y+dy0,z+dz0],[X,y+dy0,z+dz1],[X,y+dy1,z+dz1]],n:[nn,nn,nn],col});},
    q2=(dz0,dz1,dy0,dy1,off,col)=>{const X=s*(xs+off),nn=[s,0,0];return c161Wind({v:[[X,y+dy0,z+dz0],[X,y+dy1,z+dz1],[X,y+dy1,z+dz0]],n:[nn,nn,nn],col});};
   glassAdd.push(q(-.04,.04,-.013,.013,.004,AMB),q2(-.04,.04,-.013,.013,.004,AMB));turn[s>0?0:1].push(q(-.04,.04,-.013,.013,.0055),q2(-.04,.04,-.013,.013,.0055));cnt.mark++;void x;}}}
 for(const q of glassAdd)c161Wind(q);for(const L of turn)for(const q of L)c161Wind(q);
 const Q=Object.assign({},P,{glass:c161Append(P.glass,glassAdd)});
 Q.c161={type,turn:turn.map(L=>L.length?c161Geo(L):null),lod:null,add:glassAdd.length,cnt};
 CAR161.stat.kit++;CAR161.stat.kitMs+=performance.now()-t0;return Q;}
/* ---------- ⑥ 輕自動車（黃牌）改成一般高度（使用者 2026-12-22 核准：原本的高頂滑門型跟新的高頂 K-car 重複） ----------
   車長 3.395、車寬 1.475（輕自動車規格上限）不變，車高 1.79 → 1.52 m；小型 5 門掀背輪廓（主控 12-22 回饋：不要像高頂箱型車壓扁）：
   引擎蓋稍長往前下斜、擋風玻璃更斜、車頂從 B 柱後往後下收、後擋玻璃斜、車角更圓；四扇一般鉸鏈車門（拿掉滑門軌道）、車頂車身色；
   燈組原創（往側面包的頭燈＋細格柵、包到側面的尾燈、後擋上緣小擾流＋高位煞車燈）；前驅（四驅照原本的規則可選）、車重 920 → 760 kg、重心降低。
   碰撞框＝外形（userData.dims 由車殼算）；車內鏡頭、儀表板位置跟著車高調整。 */
const C161_KEI={wid:1.475,ht:1.52,ZF:1.70,ZR:-1.695,axF:1.2,axR:-1.32,rW:.278,arR:.335,trk:.645,tw:.155,H0:.735,kei:true,lod:1,
 cF:[.44,.2],cR:[.32,.15],sh:[.94,.97],top:[.42,.76,.89],xbF:.89,
 sill:z=>.31+.04*CM.ss(-1.45,-1.695,z)+.03*CM.ss(1.45,1.7,z),yF:.15,
 // 引擎蓋往前下斜（擋風玻璃下緣 z .70 → 車頭 .74 m）；後段腰線微微上揚
 belt:z=>z>.7?.92-.18*Math.pow((z-.7)/1.0,1.2):.92+.04*CM.ss(-.5,-1.6,z),
 warp:(y,z)=>{let d=0;if(z>1.25){const t=CM.ss(1.25,1.7,z);d-=t*(.13*Math.pow(CM.cl((y-.48)/.24,0,1),1.3)+.05*CM.cl((.34-y)/.1,0,1));}
  if(z<-1.45){const t=CM.ss(-1.45,-1.695,z);d+=t*(.04*CM.cl((.42-y)/.15,0,1)+.05*CM.cl((y-.78)/.18,0,1));}return d;},
 SIDE:[[.68,.998],[.56,1],[.42,.98]],cladY:()=>0,cladCol:'PAINT',cy:.58,darkF:.33,darkR:.38,
 doorZ:[.78,-.18,-1.0],rail:null,zx:[1.45,-1.45],
 // 斜的擋風玻璃（z .70→−.05）、車頂從 B 柱後往後下收、後擋玻璃斜（z −1.05→−1.60，車頂 1.45 → 1.0 m）
 zRf:-.05,zRr:-1.05,
 yRoof:z=>{if(z>=-.05){const y0=.97,t=CM.cl((.7-z)/.75,0,1);return y0+(1.515-y0)*(1-Math.pow(1-t,1.45));}
  if(z>=-1.05){const u=(-.05-z)/1.0;return 1.515+.01*Math.sin(Math.PI*u*.6)-.075*Math.pow(u,1.6);}
  const yE=1.515+.01*Math.sin(Math.PI*.6)-.075,y0=1.0,t=CM.cl((z+1.6)/.55,0,1);return y0+(yE-y0)*(1-Math.pow(1-t,1.3));},
 gz:[-1.6,-1.595,-1.585,-1.57,-1.54,-1.48,-1.38,-1.25,-1.12,-.8,-.5,-.25,.1,.25,.4,.55,.7],
 xr:z=>.63-.06*CM.ss(-.9,-1.6,z)-.03*CM.ss(-.05,.7,z),
 bands:[[-.22,-.14,'b'],[-.98,.6,'g']],wsW:.885,blW:.87,aCol:'PAINT',cCol:'PAINT',roofCol:'PAINT',beltCol:'BLK',
 mir:.66,plF:.4,plR:.5,tailY:.82,tailX:.6,hoodZ:1.2,hoodTilt:.3,
 details({C,body,glassB,lampB,headB,ribbon,patch,K,sym,onEnd,faceZ,crY}){
  ribbon(body,1,.575,.705,onEnd(.36,.2),.003,C.BLK);ribbon(headB,1,.595,.685,onEnd(.39,.18),.007,C.WHT);        // 往側面包的頭燈
  patch(body,1,K(-.36),K(.36),.605,.66,.004,C.BLK,1);                                                            // 細格柵
  patch(body,1,...sym(y=>lerp(.38,.33,(y-.32)/.16)),.32,.48,.004,C.DARK,2);                                     // 下進氣口
  ribbon(body,-1,.72,.93,onEnd(.5,.12),.003,C.BLK);ribbon(lampB,-1,.735,.915,onEnd(.52,.1),.007,C.WHT);          // 包到側面的尾燈
  patch(body,-1,K(-.55),K(.55),.33,.4,.004,C.DARK,1);patch(body,-1,K(-.19),K(.19),.42,.58,.004,C.BLK,1);         // 後保桿、車牌凹槽
  {const y=crY(0,-1.03);body.geo(CM.box([0,y+.006,-.97],[0,y-.004,-1.13],1.0,.025),C.PAINT);const hm=new THREE.BoxGeometry(.22,.016,.012);hm.translate(0,y-.008,-1.13);lampB.geo(hm,C.WHT);}}};   // 後擋上緣小擾流＋高位煞車燈
function c161KeiApply(){if(CAR161.keiOn===false)return;
 try{vcarDebrand(C161_KEI);}catch(e){c161Log(e,'kei debrand');}
 if(CAR_SPECS.kei!==C161_KEI)CAR161.keiOld=CAR_SPECS.kei;CAR_SPECS.kei=C161_KEI;delete CAR_PARTS.kei;try{delete HQC.parts.kei;delete HQC.wmerge.kei;}catch(e){}
 const PH={m:760,Iz:1100,a:1.20,b:1.32,h:.58,Fmax:2550,P:33000};
 try{Object.assign(GCARS.kei,PH,{note:'一般高度的黃牌輕自動車：最便宜、車很輕（約 760 kg），雪地側風和煞車距離都要多留。'});
  if(CARS.kei)Object.assign(CARS.kei,PH);else CARS.kei=Object.assign({},PH);CAR_DESC.kei=GCARS.kei.n+'：'+GCARS.kei.note;}catch(e){c161Log(e,'kei phys');}
 try{TMASS.kei=760;GAERO.kei=.42;}catch(e){}
 try{I18N_EN['一般高度的黃牌輕自動車：最便宜、車很輕（約 760 kg），雪地側風和煞車距離都要多留。']='Standard-height yellow-plate kei car: the cheapest and very light (about 760 kg). Allow extra room for crosswinds and braking distance on snow.';}catch(e){}
 // 車內：座位較低、擋風玻璃較斜（照小型掀背的比例，A 柱間距維持輕自動車的窄）
 try{Object.assign(CK14_SPEC.kei,{gB:-.22,gZ:-1.2,tY:.31,tZ:-.48,pR:.33,pL:-1.07,pw:.08,qw:.15,dY:-.27,dZ:-.64,face:-.58,fZ:-.6,lip:.03,eye:-.02});}catch(e){c161Log(e,'kei ck');}
 try{F24_CARFAM.kei='compact';CAR_INT.kei=[-.25,-1.05,-99,1.12,.3,-.95];}catch(e){}}
c161KeiApply();
// 選車小圖（tools/carimg/render.js 同一台相機重拍、pack.py 同樣量化）
try{if(CAR161.keiOn!==false)GCAR_IMG.kei='data:image/png;base64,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';}catch(e){}
// 亂數中立：原本第一次建輕自動車車殼時，THREE 建物件會消耗 Math.random（uuid）；新外形的物件數不同 → 之後車流、事件的亂數會全部錯開。
//   做法：新車殼在 c161NR 裡建（不動 Math.random），再照「舊外形建一次會用掉幾個」補消耗同樣個數（舊外形只算數、建完丟掉）
function c161KeiOldN(){if(CAR161.keiN!=null)return CAR161.keiN;const O=CAR161.keiOld;if(!O)return CAR161.keiN=0;let n=0;const mr=Math.random;
 Math.random=()=>{n++;return _c161r();};try{const P=buildCarGen(O);for(const k of['body','glass','lamp','head','plate','snow'])if(P[k]&&P[k].dispose)P[k].dispose();}catch(e){c161Log(e,'kei count');}finally{Math.random=mr;}return CAR161.keiN=n;}
{const _cp=carParts;carParts=function(type){if(type==='kei'&&!CAR_PARTS.kei&&CAR_SPECS.kei===C161_KEI&&CAR161.keiOld){const n=c161KeiOldN();const P=c161NR(()=>_cp.apply(this,arguments));for(let i=0;i<n;i++)Math.random();CAR161.stat.keiN=n;return carParts(type);}
  const P=_cp.apply(this,arguments);if(!CAR161.on||!P||C161_SKIP(type))return P;let Q=CAR161.up.get(P);
  if(!Q){try{Q=c161NR(()=>c161Kit(P,type));}catch(e){c161Log(e,'kit '+type);Q=P;}CAR161.up.set(P,Q);}return Q;};}

/* ---------- ③ LOD：頂點分群簡化 ---------- */
// 一格 cell：同一格的頂點用平均位置；三角形保留自己的屬性（顏色、paint 標記…）；退化、翻面的丟掉；同三格的三角形只留最後一個（疊在上面的細節）
function c161Clust(geo,cell,flat,count,first){const p=geo.attributes.position.array,n=p.length/3|0,nt=n/3|0,inv=1/cell,cid=new Int32Array(n),M=new Map(),S=[];
 for(let i=0;i<n;i++){const k=(Math.floor(p[i*3]*inv)+2048)*16777216+(Math.floor(p[i*3+1]*inv)+2048)*4096+(Math.floor(p[i*3+2]*inv)+2048);let c=M.get(k);if(c===undefined){c=S.length/4;M.set(k,c);S.push(0,0,0,0);}cid[i]=c;S[c*4]+=p[i*3];S[c*4+1]+=p[i*3+1];S[c*4+2]+=p[i*3+2];S[c*4+3]++;}
 const C=new Float32Array(S.length/4*3);for(let c=0;c<S.length/4;c++){C[c*3]=S[c*4]/S[c*4+3];C[c*3+1]=S[c*4+1]/S[c*4+3];C[c*3+2]=S[c*4+2]/S[c*4+3];}
 const keep=new Map(),K=2**17;
 for(let t=0;t<nt;t++){const a=cid[t*3],b=cid[t*3+1],c=cid[t*3+2];if(a===b||b===c||a===c)continue;
  const ox=(p[t*9+4]-p[t*9+1])*(p[t*9+8]-p[t*9+2])-(p[t*9+5]-p[t*9+2])*(p[t*9+7]-p[t*9+1]),oy=(p[t*9+5]-p[t*9+2])*(p[t*9+6]-p[t*9])-(p[t*9+3]-p[t*9])*(p[t*9+8]-p[t*9+2]),oz=(p[t*9+3]-p[t*9])*(p[t*9+7]-p[t*9+1])-(p[t*9+4]-p[t*9+1])*(p[t*9+6]-p[t*9]);
  const A=a*3,B=b*3,Cc=c*3,nx=(C[B+1]-C[A+1])*(C[Cc+2]-C[A+2])-(C[B+2]-C[A+2])*(C[Cc+1]-C[A+1]),ny=(C[B+2]-C[A+2])*(C[Cc]-C[A])-(C[B]-C[A])*(C[Cc+2]-C[A+2]),nz=(C[B]-C[A])*(C[Cc+1]-C[A+1])-(C[B+1]-C[A+1])*(C[Cc]-C[A]);
  if(nx*ox+ny*oy+nz*oz<=0)continue;const s=[a,b,c].sort((x,y)=>x-y),kk=(s[0]*K+s[1])*K+s[2];if(!first||!keep.has(kk))keep.set(kk,t);}
 if(count)return keep.size;
 const T=[...keep.values()].sort((x,y)=>x-y),out=new THREE.BufferGeometry(),m=T.length*3;
 for(const k in geo.attributes){const A=geo.attributes[k],sz=A.itemSize,src=A.array,arr=new Float32Array(m*sz);let o=0;
  for(const t of T)for(let v=0;v<3;v++){const i=t*3+v;if(k==='position'){const c=cid[i];arr[o]=C[c*3];arr[o+1]=C[c*3+1];arr[o+2]=C[c*3+2];}else for(let j=0;j<sz;j++)arr[o+j]=src[i*sz+j];o+=sz;}
  out.setAttribute(k,new THREE.BufferAttribute(arr,sz));}
 if(flat){const P2=out.attributes.position.array,N2=out.attributes.normal&&out.attributes.normal.array;if(N2)for(let i=0;i<m;i+=3){const a=i*3,b=a+3,c=a+6;
   const ux=P2[b]-P2[a],uy=P2[b+1]-P2[a+1],uz=P2[b+2]-P2[a+2],vx=P2[c]-P2[a],vy=P2[c+1]-P2[a+1],vz=P2[c+2]-P2[a+2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
   for(let k=0;k<3;k++){const q=a+k*3,on=N2[q]*nx+N2[q+1]*ny+N2[q+2]*nz;N2[q]=N2[q]*.35+nx*.65;N2[q+1]=N2[q+1]*.35+ny*.65;N2[q+2]=N2[q+2]*.35+nz*.65;const l2=Math.hypot(N2[q],N2[q+1],N2[q+2])||1;N2[q]/=l2;N2[q+1]/=l2;N2[q+2]/=l2;void on;}}}
 out.computeBoundingSphere();out.userData.shared=true;return out;}
// 二次誤差簡化（QEM，邊收縮）：遠距離 LOD、街景車用（同樣三角形數，外形比分群乾淨）。焊接同位置頂點；邊界邊加權保留；收縮會翻面就不收。
//   輸出：留下來的原始三角形（屬性照原本各角），位置換成收縮後的位置；flat＝法線改成面法線
function c161Qem(geo,target,flat){if(geo.index)geo=geo.toNonIndexed();const pa=geo.attributes.position.array,nt=pa.length/9|0;if(nt<=target){const g=geo.clone();g.userData.shared=true;return g;}
 const M=new Map(),V=[],fv=new Int32Array(nt*3);const key=(x,y,z)=>(Math.round(x*1e4)+60000)*14400000000+(Math.round(y*1e4)+60000)*120000+(Math.round(z*1e4)+60000);
 for(let i=0;i<nt*3;i++){const x=pa[i*3],y=pa[i*3+1],z=pa[i*3+2],k=key(x,y,z);let id=M.get(k);if(id===undefined){id=V.length/3;M.set(k,id);V.push(x,y,z);}fv[i]=id;}
 const nv=V.length/3,P=new Float64Array(V),Qd=new Float64Array(nv*10),alive=new Uint8Array(nt).fill(1),VF=Array.from({length:nv},()=>[]),ver=new Int32Array(nv),dead=new Uint8Array(nv);
 const addQ=(v,a,b,c,d,w)=>{const q=Qd,o=v*10;q[o]+=w*a*a;q[o+1]+=w*a*b;q[o+2]+=w*a*c;q[o+3]+=w*a*d;q[o+4]+=w*b*b;q[o+5]+=w*b*c;q[o+6]+=w*b*d;q[o+7]+=w*c*c;q[o+8]+=w*c*d;q[o+9]+=w*d*d;};
 const fn=(f,out)=>{const a=fv[f*3]*3,b=fv[f*3+1]*3,c=fv[f*3+2]*3,ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2];out[0]=uy*vz-uz*vy;out[1]=uz*vx-ux*vz;out[2]=ux*vy-uy*vx;return out;};
 const tn=[0,0,0];let live=0;
 for(let f=0;f<nt;f++){const a=fv[f*3],b=fv[f*3+1],c=fv[f*3+2];if(a===b||b===c||a===c){alive[f]=0;continue;}live++;fn(f,tn);const L=Math.hypot(tn[0],tn[1],tn[2]);if(L<1e-12)continue;
  const nx=tn[0]/L,ny=tn[1]/L,nz=tn[2]/L,d=-(nx*P[a*3]+ny*P[a*3+1]+nz*P[a*3+2]),w=L*.5;for(const v of[a,b,c]){addQ(v,nx,ny,nz,d,w);VF[v].push(f);}}
 // 邊界邊：加一個垂直面（權重大）
 const E=new Map();for(let f=0;f<nt;f++){if(!alive[f])continue;for(let k=0;k<3;k++){const a=fv[f*3+k],b=fv[f*3+(k+1)%3],kk=a<b?a*nv+b:b*nv+a;const e=E.get(kk);if(e)e.n++;else E.set(kk,{a,b,f,n:1});}}
 for(const e of E.values()){if(e.n!==1)continue;fn(e.f,tn);const a=e.a*3,b=e.b*3,dx=P[b]-P[a],dy=P[b+1]-P[a+1],dz=P[b+2]-P[a+2];let px=dy*tn[2]-dz*tn[1],py=dz*tn[0]-dx*tn[2],pz=dx*tn[1]-dy*tn[0];const L=Math.hypot(px,py,pz);if(L<1e-12)continue;
  px/=L;py/=L;pz/=L;const d=-(px*P[a]+py*P[a+1]+pz*P[a+2]),w=Math.hypot(dx,dy,dz)*.6;addQ(e.a,px,py,pz,d,w);addQ(e.b,px,py,pz,d,w);}
 const err=(q,x,y,z)=>q[0]*x*x+2*q[1]*x*y+2*q[2]*x*z+2*q[3]*x+q[4]*y*y+2*q[5]*y*z+2*q[6]*y+q[7]*z*z+2*q[8]*z+q[9];
 const tq=new Float64Array(10),H=[];const push=(c,a,b)=>{H.push([c,a,b,ver[a],ver[b]]);let i=H.length-1;while(i>0){const p=(i-1)>>1;if(H[p][0]<=H[i][0])break;[H[p],H[i]]=[H[i],H[p]];i=p;}};
 const pop=()=>{const top=H[0],last=H.pop();if(H.length){H[0]=last;let i=0;for(;;){const l=i*2+1,r=l+1;let m=i;if(l<H.length&&H[l][0]<H[m][0])m=l;if(r<H.length&&H[r][0]<H[m][0])m=r;if(m===i)break;[H[m],H[i]]=[H[i],H[m]];i=m;}}return top;};
 const best=(a,b)=>{for(let k=0;k<10;k++)tq[k]=Qd[a*10+k]+Qd[b*10+k];const A=a*3,B=b*3;let bc=1e30,bx=0,by=0,bz=0;
  for(const t of[0,1,.5]){const x=P[A]+(P[B]-P[A])*t,y=P[A+1]+(P[B+1]-P[A+1])*t,z=P[A+2]+(P[B+2]-P[A+2])*t,c=err(tq,x,y,z);if(c<bc){bc=c;bx=x;by=y;bz=z;}}return[bc,bx,by,bz];};
 for(const e of E.values())push(best(e.a,e.b)[0],e.a,e.b);
 const on=[0,0,0];
 while(live>target&&H.length){const [c0,a,b,va,vb]=pop();if(dead[a]||dead[b]||ver[a]!==va||ver[b]!==vb)continue;const [c,x,y,z]=best(a,b);if(c>c0+1e-12){push(c,a,b);continue;}
  // 翻面檢查
  let bad=false;for(const v of[a,b]){if(bad)break;for(const f of VF[v]){if(!alive[f])continue;const ia=fv[f*3],ib=fv[f*3+1],ic=fv[f*3+2];if((ia===a||ib===a||ic===a)&&(ia===b||ib===b||ic===b))continue;
   fn(f,on);const sv=[ia,ib,ic].map(q=>q===v?-1:q),Q3=q=>q<0?[x,y,z]:[P[q*3],P[q*3+1],P[q*3+2]],p0=Q3(sv[0]),p1=Q3(sv[1]),p2=Q3(sv[2]);
   const ux=p1[0]-p0[0],uy=p1[1]-p0[1],uz=p1[2]-p0[2],wx=p2[0]-p0[0],wy=p2[1]-p0[1],wz=p2[2]-p0[2],nx=uy*wz-uz*wy,ny=uz*wx-ux*wz,nz=ux*wy-uy*wx;
   const l0=Math.hypot(on[0],on[1],on[2]),l1=Math.hypot(nx,ny,nz);if(l1<1e-14||(nx*on[0]+ny*on[1]+nz*on[2])<.25*l0*l1){bad=true;break;}}}
  if(bad)continue;   // 這條邊先不收；端點之後有變（鄰邊收縮）會再放回來
  for(const f of VF[b]){if(!alive[f])continue;let hasA=false;for(let k=0;k<3;k++)if(fv[f*3+k]===a)hasA=true;if(hasA){alive[f]=0;live--;continue;}for(let k=0;k<3;k++)if(fv[f*3+k]===b)fv[f*3+k]=a;VF[a].push(f);}
  P[a*3]=x;P[a*3+1]=y;P[a*3+2]=z;for(let k=0;k<10;k++)Qd[a*10+k]+=Qd[b*10+k];dead[b]=1;VF[b]=[];ver[a]++;
  VF[a]=VF[a].filter(f=>alive[f]);const nb=new Set();for(const f of VF[a])for(let k=0;k<3;k++){const q=fv[f*3+k];if(q!==a)nb.add(q);}
  for(const q of nb)if(!dead[q])push(best(a,q)[0],a,q);}
 const T=[];for(let f=0;f<nt;f++)if(alive[f])T.push(f);const m=T.length*3,out=new THREE.BufferGeometry();
 for(const k in geo.attributes){const A=geo.attributes[k],sz=A.itemSize,src=A.array,arr=new Float32Array(m*sz);let o=0;
  for(const f of T)for(let v=0;v<3;v++){const i=f*3+v;if(k==='position'){const q=fv[i]*3;arr[o]=P[q];arr[o+1]=P[q+1];arr[o+2]=P[q+2];}else for(let j=0;j<sz;j++)arr[o+j]=src[i*sz+j];o+=sz;}
  out.setAttribute(k,new THREE.BufferAttribute(arr,sz));}
 if(flat&&out.attributes.normal){const P2=out.attributes.position.array,N2=out.attributes.normal.array;for(let i=0;i<m;i+=3){const a=i*3,b=a+3,c=a+6,ux=P2[b]-P2[a],uy=P2[b+1]-P2[a+1],uz=P2[b+2]-P2[a+2],vx=P2[c]-P2[a],vy=P2[c+1]-P2[a+1],vz=P2[c+2]-P2[a+2];
   let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;for(let k=0;k<3;k++){N2[a+k*3]=nx;N2[a+k*3+1]=ny;N2[a+k*3+2]=nz;}}}
 out.computeBoundingSphere();out.userData.shared=true;return out;}
// 找最小的格子大小讓三角形數 ≤ target
function c161Dec(geo,target,flat,first){if(!geo)return geo;if(geo.index)geo=geo.toNonIndexed();if(c161tc(geo)<=target){const g=geo.clone();g.userData.shared=true;return g;}
 let lo=.002,hi=.8;for(let i=0;i<13;i++){const mid=Math.sqrt(lo*hi);if(c161Clust(geo,mid,false,true,first)>target)lo=mid;else hi=mid;}return c161Clust(geo,hi,flat,false,first);}
function c161Lod(Q){const c=Q.c161;if(c.lod)return c.lod;const t0=performance.now();
 c.lod=[null,{body:c161Dec(Q.body,1900),glass:c161Dec(Q.glass,360,false,true),lamp:c161Dec(Q.lamp,80),head:c161Dec(Q.head,70)},
  {body:c161Qem(Q.body,300,true),glass:c161Qem(Q.glass,60,true),lamp:c161Qem(Q.lamp,16,true),head:c161Qem(Q.head,14,true)}];
 CAR161.stat.lodBuild++;CAR161.stat.lodMs+=performance.now()-t0;return c.lod;}
// 簡化輪胎：跟 wheelGeo 同一套斷面與 UV（胎面、胎壁、輪框），段數少
function c161WheelLow(side,seg,far){const prof=far?[[-.1,.3,'s'],[-.098,.334,'t'],[.098,.334,'t'],[.1,.3,'s'],[.098,.228,'r'],[.072,.2,'r'],[.083,0,'r']]:
  [[-.08,0,'s'],[-.104,.3,'s'],[-.1,.332,'t'],[-.05,.338,'t'],[.05,.338,'t'],[.1,.332,'t'],[.104,.3,'s'],[.098,.228,'r'],[.072,.2,'r'],[.068,.11,'r'],[.083,0,'r']];
 const P=[],U=[],I=[];prof.forEach(([x,r,k])=>{for(let j=0;j<=seg;j++){const a=j/seg*Math.PI*2,y=Math.cos(a)*r,z=Math.sin(a)*r;P.push(x,y,z);
   if(k==='t')U.push(.5+.5*j/seg,1-.5*(x+.104)/.208);else if(k==='r')U.push(.25+.245*y/.226,.5+.49*z/.226);else U.push(.5+.5*j/seg,.02+.46*CM.cl((r-.226)/.112,0,1));}});
 for(let i=0;i<prof.length-1;i++)for(let j=0;j<seg;j++){const a=i*(seg+1)+j,b=a+1,c=a+seg+1,d=c+1;I.push(a,b,c,b,d,c);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();
 if(side<0)g.rotateY(Math.PI);return g.toNonIndexed();}
// 四顆合併（跟 [1.6-REST] 標準畫質／[1.2.1-HQ] 高畫質的合併輪同一個擺法；標準畫質多一個 wc 屬性給 shader 轉動）
function c161WheelSet(g,Q,lvl,wc){const W=g.userData.wheels;if(!W||W.length!==4)return null;const key=Q.c161.type+':'+lvl+':'+(wc?1:0)+':'+W.map(p=>p.position.x.toFixed(3)+','+p.position.z.toFixed(3)).join('|');
 let mg=CAR161.wl[key];if(mg)return mg;const s=Q.rW/.338,sx=Q.tw/.208,parts=[];
 for(const p of W){const q=c161WheelLow(p.position.x>0?1:-1,lvl===1?10:6,lvl===2);q.scale(sx,s,s);q.translate(p.position.x,0,p.position.z);
  if(wc){const a=new Float32Array(q.attributes.position.count*2);for(let k=0;k<a.length;k+=2){a[k]=p.position.x;a[k+1]=p.position.z;}q.setAttribute('wc',new THREE.BufferAttribute(a,2));}parts.push(q);}
 mg=new THREE.BufferGeometry();for(const k of Object.keys(parts[0].attributes)){const sz=parts[0].attributes[k].itemSize,arr=[];for(const q of parts)arr.push(...q.attributes[k].array);mg.setAttribute(k,new THREE.Float32BufferAttribute(arr,sz));}
 for(const q of parts)q.dispose();mg.computeBoundingSphere();mg.computeBoundingBox();mg.userData.shared=true;return CAR161.wl[key]=mg;}

/* ---------- ② 車牌（NPC 車） ---------- */
const C161_PL={reg:['札幌','函館','旭川','品川','練馬','横浜','湘南','名古屋','京都','なにわ','神戸','福岡','長野','静岡','宮城','沖縄'],kana:'さすせそたちつてとなにぬねのはひふほまみむめもやゆよらりるろ'};
function c161PlateTex(kind,i){const k=kind+i;if(CAR161.ptex[k])return CAR161.ptex[k];let s=(i+1)*2654435761+(kind==='k'?97:13);const R=()=>{s=(Math.imul(s,1103515245)+12345)&0x7fffffff;return s/2147483648;};
 const reg=C161_PL.reg[R()*C161_PL.reg.length|0],cls=kind==='k'?['580','50','583'][R()*3|0]:['300','500','330','530','501'][R()*5|0],kana=C161_PL.kana[R()*C161_PL.kana.length|0];
 const num=1+(R()*9998|0),d=String(num),txt=num<100?'・・'+(num<10?'・'+d:d.slice(0,1)+' '+d.slice(1)).replace(' ',''):d.padStart(4,'0').replace(/^(\d\d)(\d\d)$/,'$1-$2').replace(/^0(\d)-/,'・$1-');
 const t=canvasTex(256,128,(g,w,h)=>{const bg=kind==='k'?'#f2c200':'#f4f4ee',fg=kind==='k'?'#1a1a1a':'#1d6b3a';g.fillStyle=bg;g.fillRect(0,0,w,h);g.strokeStyle=fg;g.lineWidth=5;g.strokeRect(4,4,w-8,h-8);
  g.fillStyle=fg;g.textAlign='center';g.font='700 30px "Hiragino Sans","Noto Sans JP",sans-serif';g.fillText(reg+' '+cls,w/2,40);g.fillText(kana,36,100);g.font='700 58px Arial';g.fillText(txt,150,108);});
 return CAR161.ptex[k]=t;}
function c161PlateMat(base,kei){const kind=kei?'k':'w',n=kei?4:8,i=(Math.imul(++CAR161.n,2654435761)>>>8)%n,key=base.uuid+kind+i;let m=CAR161.pmat[key];
 if(!m){m=base.clone();m.map=c161PlateTex(kind,i);m.userData.shared=true;CAR161.pmat[key]=m;}return m;}

/* ---------- makeCar 包一層：方向燈網格、車牌、登記 LOD ---------- */
function c161Dress(g,type){const SH=carShared();if(C161_SKIP(type))return;let Q=null;
 const tp=CAR_SPECS[type]?type:'yaris';Q=carParts(tp);if(!Q||!Q.c161)return;
 const u=g.userData,player=!!(typeof HQC!=='undefined'&&HQC.player),M=c161Mats(),m={};
 for(const o of g.children){if(!o.isMesh)continue;const G=o.geometry;if(G===Q.body)m.body=o;else if(G===Q.glass)m.glass=o;else if(G===Q.lamp)m.lamp=o;else if(G===Q.head)m.head=o;else if(G===Q.plate)m.plate=o;
  else if(o.userData&&o.userData.rs16w)m.wheel=o,m.wc=true;else if(typeof HQC!=='undefined'&&HQC.wmerge&&HQC.wmerge[tp]===G)m.wheel=o;}
 if(!m.body||!m.glass)return;
 const tn=Q.c161.turn.map(G=>{if(!G)return null;const t=new THREE.Mesh(G,M.turn);t.visible=false;t.userData.c161t=1;g.add(t);return t;});
 if(!player&&m.plate&&m.plate.material&&m.plate.material.map){try{m.plate.material=c161PlateMat(m.plate.material,!!Q.kei);}catch(e){c161Log(e,'plate');}}
 u.c161={Q,m,tn,lvl:0,w0:m.wheel?m.wheel.geometry:null,player,bl:0,bs:0,on:-1};
 if(!player&&CAR161.lodOn){if(!Q.c161.lod){if(typeof state!=='undefined'&&state==='run')setTimeout(()=>{try{c161NR(()=>c161Lod(Q));}catch(e){c161Log(e,'lod late');}},0);else c161Lod(Q);}CAR161.reg.push(typeof WeakRef==='function'?new WeakRef(g):{deref:()=>g});CAR161.stat.reg++;}}
{const _mk=makeCar;makeCar=function(color,parked,type){const g=_mk.apply(this,arguments);if(CAR161.on)try{c161NR(()=>c161Dress(g,type||'yaris'));}catch(e){c161Log(e,'dress');}
  // 修 bug（原本就有）：停著的車尾燈光暈用 dims.rear 定位，同車型第二台起 dims.rear 已被 newCar 改成正數 → 光暈跑到車頭。一律放到車尾
  if(parked)try{for(const o of g.children)if(o.isSprite&&o.position.z>0)o.position.z=-o.position.z;}catch(e){}
  return g;};}
// 換一台車的 LOD 等級（幾何被別人換過＝撞凹了，就不再管）
function c161Set(u,L){const m=u.m,Q=u.Q,lod=Q.c161.lod,cur=u.lvl?lod[u.lvl]:Q,nx=L?lod[L]:Q;
 for(const k of['body','glass','lamp','head'])if(m[k]&&m[k].geometry!==cur[k]){u.dead=true;return false;}
 if(m.wheel&&m.wheel.geometry!==(u.lvl?u.wl:u.w0)){u.dead=true;return false;}
 for(const k of['body','glass','lamp','head'])if(m[k])m[k].geometry=nx[k];
 if(m.wheel){let w=u.w0;if(L){const g=u.g;w=g?c161NR(()=>c161WheelSet(g,Q,L,!!m.wc))||u.w0:u.w0;}m.wheel.geometry=w;u.wl=w;}
 u.lvl=L;CAR161.stat.swap++;return true;}
function c161Root(o){for(let p=o;p;p=p.parent)if(p===scene)return true;return false;}
const _c161v=new THREE.Vector3();
function c161Tick(){const R=CAR161.reg;if(!camera)return;CAR161.frame++;const cp=camera.position,k=Math.tan((camera.fov||50)*Math.PI/360)/Math.tan(25*Math.PI/180);
 const D0=CAR161.D[0],D1=CAR161.D[1],H=CAR161.H,t=VIS.t||0,ph=Math.floor(t*3)%2===0,lv=CAR161.stat.lv;lv[0]=lv[1]=lv[2]=0;const purge=CAR161.frame%180===0;
 for(let i=R.length-1;i>=0;i--){const g=R[i].deref();const u=g&&g.userData.c161;if(!u||u.dead){R.splice(i,1);continue;}u.g=g;
  if(purge&&!c161Root(g)){if(u.lvl)c161Set(u,0);R.splice(i,1);continue;}
  if(!g.visible||!g.parent)continue;const e=g.matrixWorld.elements,dx=e[12]-cp.x,dy=e[13]-cp.y,dz=e[14]-cp.z,d=Math.sqrt(dx*dx+dy*dy+dz*dz)*k;
  let L=u.lvl;if(!CAR161.lodOn||!u.Q.c161.lod)L=0;else{if(d>D1+H)L=2;else if(d<D0-H)L=0;else if(d>D0+H&&d<D1-H)L=1;else if(L===0&&d>D0+H)L=1;else if(L===2&&d<D1-H)L=1;}
  if(L!==u.lvl&&!c161Set(u,L))continue;lv[u.lvl]++;
  // 方向燈：這幀的橫向速度或轉向角速度（跟 [VIS] v21 車燈同一個判斷）
  if(u.tn&&d<120){const yaw=Math.atan2(e[8],e[10]),dt=VIS.dt||1/60;if(u.px!=null&&dt>0){const vx=(e[12]-u.px)/dt,vz=(e[14]-u.pz)/dt,sp=Math.hypot(vx,vz);
    if(sp<60){const fx=Math.sin(yaw),fz=Math.cos(yaw),lat=vx*fz-vz*fx;let dy2=yaw-u.py;while(dy2>Math.PI)dy2-=2*Math.PI;while(dy2<-Math.PI)dy2+=2*Math.PI;const yr=dy2/dt;
     u.sv=(u.sv||0)*.6+sp*.4;if(u.sv>.4&&(Math.abs(lat)>.35||Math.abs(yr)>.18)){u.bl=t+1.5;u.bs=(Math.abs(yr)>.18?yr:lat)>0?1:-1;}}}
   u.px=e[12];u.pz=e[14];u.py=yaw;const on=u.bl>t&&ph&&u.lvl<2?u.bs:0;if(on!==u.on){u.on=on;if(u.tn[0])u.tn[0].visible=on===1;if(u.tn[1])u.tn[1].visible=on===-1;}}
  else if(u.on){u.on=0;for(const m of u.tn)if(m)m.visible=false;}}
 // 玩家車：雙黃燈
 try{const u=car&&car.userData.c161;if(u&&u.tn){const hz=!!(sim&&sim.haz)&&Math.floor(performance.now()/450)%2===0;for(const m of u.tn)if(m&&m.visible!==hz)m.visible=hz;}}catch(e){}}
{const _vf=visFrame;visFrame=function(){const r=_vf.apply(this,arguments);try{if(CAR161.on)c161Tick();}catch(e){c161Log(e,'tick');}return r;};}
// 換畫質會重建車（新的幾何）：舊的登記會在幾何不符時自動丟掉

/* ---------- ④ 街景裡停的車：方塊 → 車型外形 ---------- */
function c161Tpl(type){const hq=hqOn()?1:0,key=type+hq;if(CAR161.tpl[key])return CAR161.tpl[key];const Q=carParts(type),lin=CM.lin,out=[];
 const add=(geo,tg,a3,a4)=>{const fn=typeof a3==='function'?a3:a4,first=a3===true,g=c161Qem(geo,tg,true),p=g.attributes.position.array,n=g.attributes.normal.array,c=g.attributes.color?g.attributes.color.array:null,pm=g.attributes.pm?g.attributes.pm.array:null,gw=g.attributes.gw?g.attributes.gw.array:null;
  for(let i=0;i<p.length/3;i++){const col=fn(c?[c[i*3],c[i*3+1],c[i*3+2]]:[1,1,1],pm?pm[i]:0,gw?gw[i]:0);out.push(p[i*3],p[i*3+1],p[i*3+2],n[i*3],n[i*3+1],n[i*3+2],col[0],col[1],col[2],pm&&pm[i]>.5?1:0);}g.dispose();};
 add(Q.body,430,true,(c)=>c);add(Q.glass,70,true,(c,pm,gw)=>gw>.5?[c[0]*1.3+.035,c[1]*1.3+.04,c[2]*1.3+.05]:c);
 add(Q.lamp,12,c=>[c[0]*.5,c[1]*.05,c[2]*.04]);add(Q.head,12,()=>[.8,.83,.86]);
 // 輪子：9 段，胎面＋側面（胎壁深灰、輪框銀）
 const TI=[.018,.018,.02],TS=[.03,.03,.032],HB=lin(0x9aa0a6),r=Q.rW,w=Q.tw,N=9;
 for(const z of[Q.axF,Q.axR])for(const s of[1,-1]){const xi=s*(Q.trk-w/2),xo=s*(Q.trk+w/2);
  const tri=(A,B,C,nn,col)=>{for(const V of(s>0?[A,B,C]:[A,C,B]))out.push(V[0],V[1],V[2],nn[0],nn[1],nn[2],col[0],col[1],col[2],0);};
  const P=(x,rr,a)=>[x,r+Math.cos(a)*rr,z+Math.sin(a)*rr];
  for(let j=0;j<N;j++){const a0=j/N*Math.PI*2,a1=(j+1)/N*Math.PI*2,am=(a0+a1)/2,nr=[0,Math.cos(am),Math.sin(am)];
   tri(P(xi,r,a0),P(xo,r,a0),P(xo,r,a1),nr,TI);tri(P(xi,r,a0),P(xo,r,a1),P(xi,r,a1),nr,TI);
   tri(P(xo,r,a0),P(xo,r*.62,a0),P(xo,r*.62,a1),[s,0,0],TS);tri(P(xo,r,a0),P(xo,r*.62,a1),P(xo,r,a1),[s,0,0],TS);
   tri([xo,r,z],P(xo,r*.62,a0),P(xo,r*.62,a1),[s,0,0],[HB.r,HB.g,HB.b]);}}
 const D=Q.dims,zr=D.rear<0?D.rear:-D.rear;return CAR161.tpl[key]={a:new Float32Array(out),len:D.len,wid:D.wid,cz:(D.front+zr)/2};}
// C.T：街景局部座標（x 往車頭、y 往上、z 往旁邊）→ 世界；方塊長 2·L0、寬 2·W
function c161SceneCar(C,B,L0,W,col){const T=C.T,h=T([0,0,0]),hs=Math.abs(Math.round(h[0]*3.1+h[2]*7.7))%3,type=L0<2?'kei':['prius','aqua','yaris'][hs];
 const P=c161NR(()=>c161Tpl(type)),a=P.a,sl=2*L0/P.len,sw=2*W/P.wid,o0=T([0,0,0]),ex=T([1,0,0]),ey=T([0,1,0]),ez=T([0,0,1]);
 const X=[ex[0]-o0[0],ex[1]-o0[1],ex[2]-o0[2]],Y=[ey[0]-o0[0],ey[1]-o0[1],ey[2]-o0[2]],Z=[ez[0]-o0[0],ez[1]-o0[1],ez[2]-o0[2]];
 for(let i=0;i<a.length;i+=10){const bx=(a[i+2]-P.cz)*sl,by=a[i+1],bz=-a[i]*sw,nx=a[i+5],ny=a[i+4],nz=-a[i+3],pm=a[i+9];
  B.push(o0[0]+bx*X[0]+by*Y[0]+bz*Z[0],o0[1]+bx*X[1]+by*Y[1]+bz*Z[1],o0[2]+bx*X[2]+by*Y[2]+bz*Z[2],nx*X[0]+ny*Y[0]+nz*Z[0],nx*X[1]+ny*Y[1]+nz*Z[1],nx*X[2]+ny*Y[2]+nz*Z[2],
   pm?a[i+6]*col[0]:a[i+6],pm?a[i+7]*col[1]:a[i+7],pm?a[i+8]*col[2]:a[i+8]);}
 CAR161.stat.scene++;CAR161.stat.sceneTris+=a.length/30;if(CAR161.scList.length<400)CAR161.scList.push([o0[0],o0[1],o0[2],Math.atan2(X[0],X[2]),type]);}
// 原本的函式照跑（亂數消耗、圍牆開口登記都一樣），只把它畫方塊的那幾筆換成車型：第一個方塊（車身）的位置、長寬、顏色 → 畫車；其餘方塊、面略過
function c161SceneWrap(fn){return function(){if(!CAR161.sceneOn||!CAR161.on)return fn.apply(this,arguments);const prev=CAR161.sc;CAR161.sc={done:false};try{return fn.apply(this,arguments);}finally{CAR161.sc=prev;}};}
hqCar=c161SceneWrap(hqCar);
{const _bw=buildWorld;buildWorld=function(){CAR161.scList.length=0;return _bw.apply(this,arguments);};}
try{V21P.car=c161SceneWrap(V21P.car);}catch(e){c161Log(e,'v21p');}
{const _b=v21sBox;v21sBox=function(C,B,x0,y0,z0,x1,y1,z1,col){const st=CAR161.sc;if(!st)return _b.apply(this,arguments);
  if(!st.done){st.done=true;try{c161SceneCar(C,B,(x1-x0)/2,(z1-z0)/2,col);}catch(e){c161Log(e,'scene');st.fail=true;}}if(st.fail)return _b.apply(this,arguments);};}
{const _q=v21sQuad;v21sQuad=function(){const st=CAR161.sc;if(st&&!st.fail)return;return _q.apply(this,arguments);};}

/* ---------- ⑤ 計程車 ---------- */
function c161TaxiTex(){if(CAR161.taxiT)return CAR161.taxiT;const t=canvasTex(256,128,(g,w,h)=>{g.clearRect(0,0,w,h);
  g.fillStyle='#1f2f4a';g.font='900 54px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText('TAXI',w/2,34);
  g.fillStyle='#14161a';g.fillRect(8,74,112,46);g.fillStyle='#ff3a24';g.font='800 34px "Hiragino Sans","Noto Sans JP",sans-serif';g.fillText('空車',64,98);});
 const m=new THREE.MeshBasicMaterial({map:t,transparent:true,alphaTest:.3,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});m.userData.shared=true;
 return CAR161.taxiT=m;}
function c161Quad(w,h,u0,v0,u1,v1){const g=new THREE.PlaneGeometry(w,h),uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,u0+(u1-u0)*uv.getX(i),v0+(v1-v0)*uv.getY(i));g.userData.shared=true;return g;}
function c161Taxi(o){const D=o.userData.dims,u=o.userData.c161;if(!D||!u)return;const Q=u.Q;
 // 標準畫質：方塊燈箱 → [1.2-N4] 的梯形燈箱
 const lamp=o.children.find(c=>c.userData&&c.userData.v21===1&&c.geometry===V21C.taxiGeo);if(lamp&&typeof n4TaxiLamp==='function'){const T=n4TaxiLamp();lamp.geometry=T.geo;lamp.material=T.mat;lamp.position.y+=-.06;lamp.userData.n4=1;}
 const M=c161TaxiTex();if(!CAR161.taxiG)CAR161.taxiG={door:c161Quad(.42,.11,0,1-.5,1,1),sign:c161Quad(.2,.08,0,0,.5,.42)};
 // 車門字樣：前門中間、腰線下面（貼在車身側面）
 const z=(Q.axF+Q.axR)/2+.35,y=Math.min(D.height*.48,.8),xs=c161SideX(Q.body,y,z,.04,.08);
 if(xs>.3)for(const s of[1,-1]){const m=new THREE.Mesh(CAR161.taxiG.door,M);m.position.set(s*(xs+.008),y,z);m.rotation.y=s*Math.PI/2;m.userData.c161t=2;o.add(m);}
 // 「空車」：擋風玻璃內側左下（副駕駛座側＝左＝+x）
 {const zs=Q.axF-.05,yw=Math.min(D.height-.28,1.05);let zf=-9;const G=Q.glass.attributes.position,gw=Q.glass.attributes.gw;
  for(let i=0;i<G.count;i++){if(gw&&gw.getX(i)<.5)continue;const x=G.getX(i),yy=G.getY(i),zz=G.getZ(i);if(x>.2&&x<.5&&Math.abs(yy-yw)<.06&&zz>zf)zf=zz;}
  if(zf>0){const m=new THREE.Mesh(CAR161.taxiG.sign,M);m.position.set(.34,yw,zf-.03);m.rotation.x=-.5;m.userData.c161t=3;o.add(m);}void zs;}
 // 營業用綠牌（[VIS] v21 原本只換標準畫質的白牌；車牌換成多種之後也要換）
 try{const gp=v21cGreenPlate();for(const c of o.children)if(c.isMesh&&c.geometry===Q.plate)c.material=gp;}catch(e){}
 CAR161.stat.taxi++;}
{const _t=v21cTaxi;v21cTaxi=function(o){const had=o&&o.userData&&o.userData.v21taxi;const r=_t.apply(this,arguments);if(!had&&CAR161.on)try{c161NR(()=>c161Taxi(o));}catch(e){c161Log(e,'taxi');}return r;};}

// 簡報頁／結果頁的空檔先把常見車型（車殼已經建好的）的 LOD 算好（一次一種、間隔 300 ms；選單、開車中不算），開車中第一次出現的車型才不會頓一下
const C161_PRE=['kei','yaris','prius','sienta','aqua','fit','freed','noah','serena','forester','hiace','alphard'];
function c161Pre(){try{if(!CAR161.on||!CAR161.lodOn)return;if(typeof state==='undefined'||(state!=='brief'&&state!=='result')){CAR161.preT=setTimeout(c161Pre,2000);return;}
  for(const t of C161_PRE){if(!CAR_PARTS[t]||(hqOn()&&!(typeof HQC!=='undefined'&&HQC.parts[t])))continue;const Q=c161NR(()=>carParts(t));if(Q&&Q.c161&&!Q.c161.lod){c161NR(()=>c161Lod(Q));CAR161.preT=setTimeout(c161Pre,300);return;}}CAR161.preT=0;}catch(e){c161Log(e,'pre');}}
{const _a=hqCarApply;hqCarApply=function(){const r=_a.apply(this,arguments);try{if(!CAR161.preT)CAR161.preT=setTimeout(c161Pre,1200);}catch(e){}return r;};}
/* ---------- 玩家車：在這個區塊載入前就建好了 → 重建一次（拿到新的細節） ---------- */
try{if(window.__dojo)window.__dojo.car161={CAR161,kit:c161Kit,dec:c161Dec,clust:c161Clust,lod:c161Lod,tick:c161Tick,tpl:c161Tpl,set:c161Set,wheel:c161WheelSet};}catch(e){}
{const _gb=gameBoot;gameBoot=function(){const r=_gb.apply(this,arguments);try{if(CAR161.on&&car&&!car.userData.c161)c161NR(()=>rebuildPlayerCar(car.userData.type||settings.car));if(settings.car==='kei')applyCar('kei');}catch(e){c161Log(e,'player');}try{if(!CAR161.preT)CAR161.preT=setTimeout(c161Pre,2500);}catch(e){}try{window.__dojo.car161={CAR161,kit:c161Kit,dec:c161Dec,clust:c161Clust,lod:c161Lod,tick:c161Tick,tpl:c161Tpl,set:c161Set,wheel:c161WheelSet};}catch(e){}return r;};}
/* ===== [1.6.1-CAR] end ===== */
