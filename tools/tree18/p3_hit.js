/* ---------- 樹的碰撞盒：每一棵都照「看得到的樣子」登記（看得到＝撞得到，撞得到＝看得到；不分樹種） ----------
   原本的掃描（n5StatBuild）拿建模用的原始形狀當碰撞框，有三種對不上：
   ・楓樹、闊葉樹、椰子是用針葉樹的錐形在著色器裡變形成的 → 畫出來是一根 0.4 m 的樹幹，碰撞框卻是 3～4 m 寬的錐形（富士湖畔、京都河岸的楓樹）；芒草叢也有一樣的框。
   ・掃的那一刻在遠處的樹是遠景模型（沒有樹幹）、在鏡頭外的整組藏著、山坡少畫幾棵 → 沒登記。
   ・庭木跟房子併在同一塊 → 沒登記。
   現在：原本的掃描跳過所有的樹（和草叢），掃完由這裡一棵一棵補。
   ・樹幹、竹稈、榕樹的氣根：各一個框。枝葉：離樹腳 1 m（引擎蓋高度）以下的才算，合成一個框；更高的、只有尖端垂到 0.8～1 m 的不擋。
   ・要不要登記跟原本同一個判斷（s2Reach：離路 13 m 內、沒有牆或雪堤擋著；不在車道上）；髮夾彎每一層路都看。草叢、灌木不登記（原本的規則）。
   只動碰撞登記，不動畫面。 */
const WD_LOW=1,_wdP=new WeakMap();
// 一份幾何離地 lim 以下的部分（幾何自己的座標；sh＝著色器的變形，hv＝它的高度倍率）→ [[x0,x1,z0,z1],…]：連在一起的三角形是一件；著地而且細的各一個，其他合成一個
function wdParts(g,lim,sh,hv){const P=g.attributes.position,I=g.index&&g.index.array,tk=g.attributes.vtk,k=Math.ceil(lim*10-.01);let C=null;if(!sh){C=_wdP.get(P);if(!C)_wdP.set(P,C=new Map());if(C.has(k))return C.get(k);lim=k/10;}
 const id=new Map(),up=[],V=[],v=[0,0,0],top=i=>{while(up[i]!==i)i=up[i]=up[up[i]];return i;},n=I?I.length:P.count,A=P.array,s=P.isInterleavedBufferAttribute?0:P.itemSize,Y=s?i=>A[i*s+1]:i=>P.getY(i),cut=lim/(hv||1);
 const at=i=>{const x=P.getX(i),y=P.getY(i),z=P.getZ(i),q=(Math.round(x*200)+5000)*1e8+(Math.round(y*200)+5000)*1e4+Math.round(z*200)+5000;let j=id.get(q);if(j===undefined){id.set(q,j=up.length);up.push(j);v[0]=x;v[1]=y;v[2]=z;if(sh)sh(v,tk?tk.getX(i):0);V.push([v[0],v[1],v[2]]);}return j;};
 const E=[];   // 跨過這個高度的三角形：切在那一高度的點也算（葉片只有尖端垂下來的）
 for(let t=0;t+2<n;t+=3){const i=I?I[t]:t,j=I?I[t+1]:t+1,l=I?I[t+2]:t+2;if(Y(i)>cut&&Y(j)>cut&&Y(l)>cut)continue;const q=[at(i),at(j),at(l)],w=q.filter(e=>V[e][1]<=lim).length;if(!w)continue;const r=top(q[0]);up[top(q[1])]=r;up[top(q[2])]=r;
  if(w<3)for(let e=0;e<3;e++){const c=V[q[e]],d=V[q[(e+1)%3]];if(c[1]<=lim!==d[1]<=lim){const f=(lim-c[1])/(d[1]-c[1]);E.push([q[0],c[0]+(d[0]-c[0])*f,c[2]+(d[2]-c[2])*f]);}}}
 const B=new Map(),add=(i,x,y,z)=>{const r=top(i);let b=B.get(r);if(!b)B.set(r,b=[1e9,-1e9,1e9,-1e9,1e9]);b[0]=Math.min(b[0],x);b[1]=Math.max(b[1],x);b[2]=Math.min(b[2],z);b[3]=Math.max(b[3],z);b[4]=Math.min(b[4],y);};
 V.forEach((q,i)=>{if(q[1]<=lim)add(i,q[0],q[1],q[2]);});for(const e of E)add(e[0],e[1],lim,e[2]);
 const out=[];let F=null;for(const b of B.values()){if(b[4]<=.15&&b[1]-b[0]<1.2&&b[3]-b[2]<1.2)out.push(b);else if(b[4]>lim*.8)continue;else if(!F)F=b;else{F[0]=Math.min(F[0],b[0]);F[1]=Math.max(F[1],b[1]);F[2]=Math.min(F[2],b[2]);F[3]=Math.max(F[3],b[3]);}}
 if(F&&F[1]-F[0]<.6&&F[3]-F[2]<.6)F=null;   // 只有一片葉子的角（貼圖的角是透明的）
 const R=(F?[F]:[]).concat(out.filter(b=>!F||b[0]<F[0]||b[1]>F[1]||b[2]<F[2]||b[3]>F[3]));if(C)C.set(k,R);return R;}
// 分層樹著色器裡針葉樹的變形（visTreeShape）：0 杉 1 檜 2 赤松 3 椴松 4 蝦夷松
const wdShape=(sp,z,hv)=>{const hs=z-Math.floor(z),wv=z<1?1:Math.floor(z)/100;return(v,t)=>{const a=Math.atan2(v[2],v[0]),h=clamp(v[1]/8.3,0,1),tk=t>.5;let y=v[1],k=sp<.5?.8:sp<1.5?.9+.45*Math.sin(3.1416*h):sp<3.5?.62:.82;
  if(sp>1.5&&sp<2.5){if(tk){y*=3.3;k=.8;}else{const q=clamp((y-.3)/8,0,1);y=(t<-.5?1.8:3.6)+q*3.8;k=lerp(.5,2.3,THREE.MathUtils.smoothstep(q,.2,.95));}}
  if(!tk)k*=1+.13*Math.sin(a*2+hs*31+y*.8)+.06*Math.sin(a*5+hs*17);v[0]*=k*wv;v[2]*=k*wv;v[1]=y*hv;};};
const wdRod=r=>[[-r,r,-r,r]];
// 分層樹（vtp：樹種、雪、寬窄、高矮）第 i 棵離地 1 m 以下的樣子；不是樹（矮叢、芒草）＝null
function wdVis(S,i,sy){const sp=S.vt.getX(i),z=S.vt.getZ(i),wv=z<1?1:Math.floor(z)/100;if(S.tk)return sp>19.5?null:wdRod(.2*wv*(sp<10.5?1:sp<11.5?.8:sp<12.5?1.5:sp<13.5?1.35:1));   // 有樹皮的樹幹（白樺、落葉松、闊葉…）
 if(sp>4.5)return sp<6.5?wdRod(.375*wv):sp<7.5?wdRod(.155*wv):null;const hv=S.vt.getW(i)||1;return wdParts(S.g,WD_LOW/sy,wdShape(sp,z,hv),hv);}
// 這一關會畫的每一組樹（棵數＝開到旁邊時畫的）：{a 矩陣陣列, n 棵數, g 近看的幾何, vt, tk 樹幹}
function wdTrees(){const S=[],q=QL.trees??1;world.traverse(im=>{if(!im.isInstancedMesh)return;const u=im.userData,m=im.material;if(u.lbTree||u.lbNo||u.r2t)return;let g=null,n=0,vt=null;
  if(u.f24){g=u.s2sp&&m===S2.tmat&&S2.geo[u.s2sp]?S2.geo[u.s2sp].hi:u.f24.hi;n=Math.round(u.full*(u.nkTree?(NK.kt??.8):1)*q);}else if(u.s2t){g=u.s2t.hi;n=s2TreeN(u.s2t,q);}else if(u.hq&&u.hq.hi){g=u.hq.hi;n=im.instanceMatrix.count;}else if(u.nis==='forest'){g=im.geometry;n=im.count;}
  else if(m===MAT.tree||m===MAT.birch){g=u.visHi||im.geometry;vt=g.attributes.vtp;if(!vt||u.v19&&!im.visible)return;n=u.v19?im.count:Math.round(u.full*q);}else return;
  S.push({im,a:im.instanceMatrix.array,n,g,vt,tk:m===MAT.birch});});
 for(const q of R2.tims)if(q.hi.parent)S.push({im:q.hi,lo:q.lo,a:q.mx,n:q.N,g:q.hi.geometry});return S;}
// 庭木（併進房子那一塊的）：畫的時候記下來 {x,y,z,r 樹幹,c 枝葉中心高,h 枝葉半高,w 枝葉半寬,H 樹高}
const wdYard=(C,x,z,k)=>{if(!WD18.on||!WD18.bt||S2.dry||!C||!C.T||C.s2dry)return;const o=C.T([x,0,z]);WD18.bt.push(Object.assign(k,{x:o[0],y:o[1],z:o[2]}));};
{const _n=hqNiwaki;hqNiwaki=function(C,B,x,z,R,k){const q=k||1;wdYard(C,x,z,{r:.09,c:1.5*q,h:.44*q,w:.86*q,H:2.8*q});return _n.apply(this,arguments);};
 const _f=f24Tree;f24Tree=function(C,R,x,z,h,w){wdYard(C,x,z,{r:Math.max(.08,w*.06),c:.48*h,h:.17*h,w:.525*w,H:h});return _f.apply(this,arguments);};
 const _c=V21P.cedar;V21P.cedar=function(C,R,x,z,k){wdYard(C,x,z,{r:.22*(k||1),c:9,h:1,w:1,H:10});return _c.apply(this,arguments);};}
function wdBoxes(S){const G=new Map(),C=18,out=[];for(let i=0;i<pts.length;i+=2){const k=Math.floor(pts[i].x/C)*65536+Math.floor(pts[i].z/C);let a=G.get(k);if(!a)G.set(k,a=[]);a.push(i);}
 // 附近每一層路最近的那一點
 const near=(x,z)=>{const a=Math.floor(x/C),b=Math.floor(z/C);let I=null;for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const q=G.get((a+i)*65536+b+j);if(q)I=I?I.concat(q):q;}if(!I)return[];if(I.length>18)I=I.slice().sort((p,q)=>p-q);
  const r=[];let bi=-1,bd=1e18;for(let j=0;j<=I.length;j++){if(j&&(j===I.length||I[j]-I[j-1]>30)){if(bd<289)r.push(bi);bd=1e18;}if(j<I.length){const p=pts[I[j]],d=(p.x-x)**2+(p.z-z)**2;if(d<bd){bd=d;bi=I[j];}}}return r;};
 // 樹腳 (x,y,z)、樹高 H、最寬 R；axis＝幾何的 x、z 軸在世界裡的方向和倍率；get()＝[[x0,x1,z0,z1],…]
 const put=(x,y,z,H,R,A,get)=>{for(const b of near(x,z)){const l=locate(x,z,b);if(y>l.y+.7||y+H<l.y+.6)continue;let ok=s2Reach(l.s,l.d);for(let q=1;q<=3&&!ok;q++)for(let w=0;w<8&&!ok;w++)ok=s2Reach(l.s+Math.cos(w*.7854)*R*q/3,l.d+Math.sin(w*.7854)*R*q/3);if(!ok)continue;const F=get();if(!F)return;
   for(const f of F){const cx=(f[0]+f[1])/2,cz=(f[2]+f[3])/2,sx=Math.hypot(A[0],A[1]),sz=Math.hypot(A[2],A[3]),hw=Math.max(.1,(f[1]-f[0])/2*sx),hl=Math.max(.1,(f[3]-f[2])/2*sz),B=mkOBB(x+A[0]*cx+A[2]*cz,z+A[1]*cx+A[3]*cz,Math.atan2(A[2],A[3]),hl,hw);
    let lane=false,go=false,s0=1e9,s1=-1e9;for(let p=-1;p<=1;p+=.5)for(let q=-1;q<=1;q+=.5){const w=locate(B.x+B.fx*hl*p+B.lx*hw*q,B.z+B.fz*hl*p+B.lz*hw*q,l.i);if(Math.abs(w.s-l.s)>40)continue;if(Math.abs(w.d)<2.4&&w.s>0&&w.s<totalLen)lane=true;if(s2Reach(w.s,w.d))go=true;s0=Math.min(s0,w.s);s1=Math.max(s1,w.s);}
    if(lane||!go)continue;B.kind='tree';B.r=Math.hypot(hl,hw);B.s0=s0;B.s1=s1;B.h=+H.toFixed(1);B.tx=x;B.tz=z;out.push(B);}}};
 const M=new THREE.Matrix4(),e=M.elements;for(const T of S){const gb=wdGeo(T.g),R=T.tk?.35:gb[1];for(let i=0;i<T.n;i++){M.fromArray(T.a,i*16).premultiply(T.im.matrixWorld);const sx=wdLen(e,0),sy=wdLen(e,4);if(sx<1e-3||sy<1e-3)continue;
   put(e[12],e[13],e[14],gb[0]*sy,R*sx,[e[0],e[2],e[8],e[10]],()=>T.vt?wdVis(T,i,sy):wdParts(T.g,WD_LOW/sy));}}
 // 庭木：真的有畫出來的才算（有的院子後來讓給路或停車場，整塊拿掉了）
 const Y=(WD18.bt||[]).filter(t=>near(t.x,t.z).some(b=>{const l=locate(t.x,t.z,b);return s2Reach(l.s,l.d);}));if(Y.length){const bx=new THREE.Box3(),see=new Set(),v=new THREE.Vector3();
  world.traverse(o=>{const u=o.userData;if(!o.isMesh||o.isInstancedMesh||!(u.v21s||u.v25||u.s2))return;const g=o.geometry,P=g.attributes.position;if(!g.boundingBox)g.computeBoundingBox();bx.copy(g.boundingBox).applyMatrix4(o.matrixWorld);const Q=Y.filter(t=>!see.has(t)&&t.x>bx.min.x&&t.x<bx.max.x&&t.z>bx.min.z&&t.z<bx.max.z);if(!Q.length)return;
   const m=o.matrixWorld.elements,mv=m[0]!==1||m[5]!==1||m[10]!==1||m[12]||m[13]||m[14],il=P.isInterleavedBufferAttribute,A=il?P.data.array:P.array,sd=il?P.data.stride:P.itemSize,of=il?P.offset:0,x0=Math.min(...Q.map(t=>t.x-t.r))-.03,x1=Math.max(...Q.map(t=>t.x+t.r))+.03;   // 樹幹的上端（離地 .4 m 以上）還在才算有畫：讓給路的整塊會被壓平
   for(let i=of;i<A.length;i+=sd){let x=A[i],y=A[i+1],z=A[i+2];if(mv){v.set(x,y,z).applyMatrix4(o.matrixWorld);x=v.x;y=v.y;z=v.z;}if(x<x0||x>x1)continue;for(const t of Q)if(Math.abs(x-t.x)<t.r+.03&&Math.abs(z-t.z)<t.r+.03&&y>t.y+.4&&y<t.y+t.H*.75)see.add(t);}});
  for(const t of see){const y=t.c-WD_LOW,w=y<=0?t.w:y<t.h?t.w*Math.sqrt(1-(y/t.h)**2):0,r=Math.max(t.r,w*.85);put(t.x,t.y,t.z,t.H,r,[1,0,0,1],()=>wdRod(r));}}
 return out;}
function wdHit(f,th,ar){if(!WD18.on||WD18.noHit||!world)return f.apply(th,ar);try{lbTreeRestore();}catch(e){}   // 鏡頭旁邊借去放大畫的樹先還回來（原本的掃描也會還）
 let S=null;const vis=[],dw=[];try{S=wdTrees();}catch(e){wdLog(e,'hit list');return f.apply(th,ar);}
 for(const m of[MAT.tree,MAT.birch,MAT.twig]){dw.push([m,m.depthWrite]);m.depthWrite=false;}   // 原本的掃描會跳過不寫深度的材質：分層樹、草叢（高畫質掃描時會暫時放回場景）
 for(const o of new Set([...S.flatMap(q=>q.lo?[q.im,q.lo]:[q.im]),...F24.trees.ims]))if(o.visible&&o.material!==MAT.tree&&o.material!==MAT.birch){vis.push(o);o.visible=false;}
 let r;try{r=f.apply(th,ar);}finally{for(const[m,d]of dw)m.depthWrite=d;for(const o of vis)o.visible=true;}
 if(!L||L.pad||L.quiz||L.fy17||!pts||pts.length<4||!N5.stat)return r;const t0=performance.now();try{world.updateMatrixWorld();const B=wdBoxes(S);for(const b of B){N5.stat.push(b);for(let k=Math.floor((b.s0-2)/10);k<=Math.floor((b.s1+2)/10);k++){let a=N5.statB.get(k);if(!a)N5.statB.set(k,a=[]);a.push(b);}}N5.statN=N5.stat.length;WD18.st.hit=B.length;}catch(e){wdLog(e,'hit');}WD18.st.hms=+(performance.now()-t0).toFixed(1);return r;}
/* ===== [1.8-TREE] end ===== */
