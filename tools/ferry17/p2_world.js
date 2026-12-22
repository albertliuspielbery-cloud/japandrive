/* ---------- 建模小工具：頂點色緩衝、碰撞盒、路線帶 ---------- */
const FY_JPF='"Hiragino Sans","Hiragino Kaku Gothic ProN","Noto Sans JP","Noto Sans CJK JP","Noto Sans TC",sans-serif';
const _fyCol={};function fyC(h){return _fyCol[h]||(_fyCol[h]=new THREE.Color(h).convertSRGBToLinear());}
function FyB(){this.P=[];this.N=[];this.C=[];}
FyB.prototype.geo=function(g,col){g=g.index?g.toNonIndexed():g;const p=g.attributes.position,n=g.attributes.normal,c=typeof col==='string'?fyC(col):col;for(let i=0;i<p.count;i++){this.P.push(p.getX(i),p.getY(i),p.getZ(i));this.N.push(n.getX(i),n.getY(i),n.getZ(i));this.C.push(c.r,c.g,c.b);}g.dispose();return this;};
FyB.prototype.box=function(w,h,l,x,y,z,col,ry,rx,sg){const g=sg?new THREE.BoxGeometry(w,h,l,sg[0],sg[1],sg[2]):new THREE.BoxGeometry(w,h,l);if(rx)g.rotateX(rx);if(ry)g.rotateY(ry);g.translate(x,y,z);return this.geo(g,col);};
FyB.prototype.cyl=function(r0,r1,h,x,y,z,col,seg,rx,rz){const g=new THREE.CylinderGeometry(r0,r1,h,seg||8);if(rx)g.rotateX(rx);if(rz)g.rotateZ(rz);g.translate(x,y,z);return this.geo(g,col);};
FyB.prototype.quad=function(a,b,c,d,col){const k=typeof col==='string'?fyC(col):col,ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
 for(const q of[a,b,c,a,c,d]){this.P.push(q[0],q[1],q[2]);this.N.push(nx,ny,nz);this.C.push(k.r,k.g,k.b);}return this;};
FyB.prototype.lit=function(f){const P=this.P,N=this.N,C=this.C;for(let i=0;i<P.length;i+=3){const k=f(P[i],P[i+1],P[i+2],N[i],N[i+1],N[i+2]);C[i]*=k[0];C[i+1]*=k[1];C[i+2]*=k[2];}return this;};
FyB.prototype.build=function(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(this.C,3));g.computeBoundingSphere();return g;};
FyB.prototype.mesh=function(mat){const m=new THREE.Mesh(this.build(),mat||fyLam());m.userData.fy=1;return m;};
let _fyLam=null;const fyLam=()=>_fyLam||(_fyLam=(()=>{const m=new THREE.MeshLambertMaterial({vertexColors:true});m.userData.shared=true;return m;})());
let _fyLamD=null;const fyLamD=()=>_fyLamD||(_fyLamD=(()=>{const m=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});m.userData.shared=true;return m;})());
let _fyBas=null;const fyBas=()=>_fyBas||(_fyBas=(()=>{const m=new THREE.MeshBasicMaterial({vertexColors:true});m.userData.shared=true;return m;})());
const FYW={root:null,A:null,B:null,ship:null,deck:null,col:[],cb:new Map(),cv:[],mk:[],chock:null};
// 座標框：原點＝路線上 s 的點，+z＝往前、+x＝往左；THREE.Group 直接用同一個旋轉
function fyFr(s){const p=posAt(s,0);return{x:p.x,y:p.y,z:p.z,h:p.h,c:Math.cos(p.h),n:Math.sin(p.h)};}
const fyW=(F,x,z)=>[F.x+x*F.c+z*F.n,F.z-x*F.n+z*F.c];
const fyInv=(F,X,Z)=>{const dx=X-F.x,dz=Z-F.z;return[dx*F.c-dz*F.n,dx*F.n+dz*F.c];};
function fyGrp(F,parent){const g=new THREE.Group();g.position.set(F.x,F.y,F.z);g.rotation.y=F.h;(parent||FYW.root).add(g);return g;}
// 登記碰撞盒（世界座標）：hl＝沿 h 方向半長、hw＝半寬；k 種類（car／wall／rail）；ph：哪個階段有效（'a' 上船前、'b' 下船後、空＝一直）
function fyHit(X,Z,h,hl,hw,k,ph){const B=mkOBB(X,Z,h,hl,hw);B.r=Math.hypot(hl,hw);B.k=k||'wall';B.ph=ph||'';FYW.col.push(B);return B;}
// 畫一塊＋登記同樣大小的盒子（F 框裡的座標；y＝中心高）
function fySolid(b,F,w,h,l,x,y,z,col,o){o=o||{};b.box(w,h,l,x,y,z,col,o.ry,0,o.sg);if(o.hit!==0){const[X,Z]=fyW(F,x,z);fyHit(X,Z,F.h+(o.ry||0),l/2,w/2,o.k,o.ph);}}
// 白鐵柵欄（世界座標折線）：兩根橫管＋立柱＋反光片；每段一個碰撞盒
function fyFence(b,Ps,o){o=o||{};const top=o.top||.95,c1=o.c||'#e8ebec';for(let i=0;i<Ps.length;i++){const a=Ps[i];b.cyl(.035,.04,top+.05,a[0],a[1]+(top+.05)/2,a[2],'#b9bfc3',6);if(i%2===0)b.box(.09,.09,.09,a[0],a[1]+top-.18,a[2],'#ff8a2a');
  const n=Ps[i+1];if(!n)break;const dx=n[0]-a[0],dy=n[1]-a[1],dz=n[2]-a[2],L=Math.hypot(dx,dz),h=Math.atan2(dx,dz),rx=-Math.atan2(dy,L);
  for(const y of[top,top*.52])b.box(.055,.055,Math.hypot(L,dy)+.04,(a[0]+n[0])/2,(a[1]+n[1])/2+y,(a[2]+n[2])/2,c1,h,rx);
  fyHit((a[0]+n[0])/2,(a[2]+n[2])/2,h,L/2+.02,.05,'rail',o.ph);}}
const fyAlong=(s0,s1,ds,dF)=>{const o=[];for(let s=s0;s<=s1+1e-6;s+=ds){const p=posAt(s,typeof dF==='function'?dF(s):dF);o.push([p.x,p.y,p.z]);}return o;};
// 沿路線的帶狀面（世界座標）
function fyStrip(b,s0,s1,ds,d0,d1,lift,col){for(let s=s0;s<s1-1e-6;s+=ds){const e=Math.min(s1,s+ds),a=posAt(s,d0),c=posAt(s,d1),f=posAt(e,d0),g=posAt(e,d1),k=typeof col==='function'?col(s):col;
  b.quad([a.x,a.y+lift,a.z],[f.x,f.y+lift,f.z],[g.x,g.y+lift,g.z],[c.x,c.y+lift,c.z],k);}}
function fyPlane(w,h,mat,x,y,z,ry,rx){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat);m.position.set(x,y,z);m.rotation.order='YXZ';m.rotation.y=ry||0;m.rotation.x=rx||0;m.userData.fy=1;return m;}
const fyTxM=(t,o)=>new THREE.MeshBasicMaterial(Object.assign({map:t},o||{}));
function fyLabel(txt,w,h,bg,fg,px,sub,bd){return canvasTex(w,h,(g,W,H)=>{g.fillStyle=bg;g.fillRect(0,0,W,H);if(bd){g.strokeStyle=bd;g.lineWidth=Math.max(6,W*.018);g.strokeRect(g.lineWidth,g.lineWidth,W-2*g.lineWidth,H-2*g.lineWidth);}
 g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.font='900 '+px+'px '+FY_JPF;g.fillText(txt,W/2,sub?H*.42:H/2+px*.04);if(sub){g.font='700 '+Math.round(px*.42)+'px '+FY_JPF;g.fillText(sub,W/2,H*.8);}});}

/* ---------- 停著的車：真車（newCar）的零件簡化後依材質合併；外側用街景車外形 ---------- */
const FY_CARS=[['prius',0xf2f2f0],['sienta',0xb9bec4],['kei',0xf2f2f0],['noah',0x24282e],['aqua',0x2a4f8f],['forester',0x24282e],['freed',0x9c1c25],['keiht',0xf2f2f0]];   // 只用 [1.6.1-CAR] 有簡化幾何的車型（名稱結尾 16 的沒有 → 會變成看不見的車）
function fyCarTpl(type,col,near){const key=type+col+(near?'n':'m')+(hqOn()?'h':'');if(FYW.tpl[key])return FYW.tpl[key];const o=c161NR(()=>newCar(col,false,type));N5.seen.delete(o);const out=[],u=o.userData,Q=u.c161&&u.c161.Q;o.updateMatrixWorld(true);
 const D=u.dims;if(!Q)fyLog(new Error('no lod '+type),'tpl');const push=(geo,mat,M)=>{if(geo&&geo.attributes.position.count)out.push({geo,mat,M:M||new THREE.Matrix4()});};
 if(Q){const m=u.c161.m,L=near?null:(Q.c161.lod||c161NR(()=>c161Lod(Q)))[1],T={body:near?3000:0,glass:near?620:0,lamp:near?130:0,head:near?110:0};
  for(const k of['body','glass','lamp','head'])if(m[k])push(near?c161NR(()=>c161Dec(Q[k],T[k],false,k==='glass')):L[k],k==='lamp'?(FYW.lampM||(FYW.lampM=m[k].material)):m[k].material);
  if(m.plate){const kk=Q.kei?'k':'w'+(type.length%2),P=FYW.plM||(FYW.plM={});push(m.plate.geometry,P[kk]||(P[kk]=m.plate.material));}   // 尾燈、車牌共用材質，少幾個 draw call
  const wg=c161NR(()=>c161WheelSet(o,Q,1,false));if(wg)push(wg,carShared().wheel,new THREE.Matrix4().makeTranslation(0,Q.rW,0));}
 for(const c of o.children)if(c.geometry===shadowGeo){c.updateMatrix();push(shadowGeo,shadowMat,c.matrix.clone());}
 return FYW.tpl[key]={parts:out,D,o};}
// list：[{type,col,x,z,ry,near}]（框 F 裡；車頭朝 +z）→ 加到群組 g；回傳三角形數
function fyBake(g,F,list,o){o=o||{};const B=new Map();const v=new THREE.Vector3(),n=new THREE.Vector3(),M=new THREE.Matrix4(),Mc=new THREE.Matrix4(),N3=new THREE.Matrix3(),E=new THREE.Euler(),Q=new THREE.Quaternion(),S=new THREE.Vector3(1,1,1),V=new THREE.Vector3();
 let ci=0;for(const c of list){const fr=o.split!=null&&ci++>=o.split;const T=fyCarTpl(c.type,c.col,c.near);E.set(0,c.ry||0,0);Q.setFromEuler(E);V.set(c.x,o.y||0,c.z);Mc.compose(V,Q,S);
  for(const p of T.parts){let geo=p.geo;if(geo.index){if(!geo.userData.fyNI){geo.userData.fyNI=geo.toNonIndexed();}geo=geo.userData.fyNI;}const ks=Object.keys(geo.attributes).sort(),key=p.mat.uuid+'|'+ks.join(',');let b=B.get(key);if(!b)B.set(key,b={mat:p.mat,ks,sz:{},L:[],n:0,n1:0,sh:p.geo===shadowGeo});b.L.push([geo,M.multiplyMatrices(Mc,p.M).clone()]);b.n+=geo.attributes.position.count;if(!fr)b.n1=b.n;for(const k of ks)b.sz[k]=geo.attributes[k].itemSize;}
  if(o.hit!==0){const D=T.D,off=(D.front-D.rear)/2,[X,Z]=fyW(F,c.x+Math.sin(c.ry||0)*off,c.z+Math.cos(c.ry||0)*off);fyHit(X,Z,F.h+(c.ry||0),D.len/2-.03,D.wid/2-.03,'car',fr?'a':o.ph);}}
 let tri=0;for(const b of B.values()){const A={};for(const k of b.ks)A[k]=new Float32Array(b.n*b.sz[k]);let i0=0;
  for(const[geo,m]of b.L){N3.getNormalMatrix(m);const cnt=geo.attributes.position.count;for(const k of b.ks){const s=geo.attributes[k],a=A[k],sz=b.sz[k];
    if(k==='position')for(let i=0;i<cnt;i++){v.fromBufferAttribute(s,i).applyMatrix4(m);a[(i0+i)*3]=v.x;a[(i0+i)*3+1]=v.y;a[(i0+i)*3+2]=v.z;}
    else if(k==='normal')for(let i=0;i<cnt;i++){n.fromBufferAttribute(s,i).applyMatrix3(N3).normalize();a[(i0+i)*3]=n.x;a[(i0+i)*3+1]=n.y;a[(i0+i)*3+2]=n.z;}
    else a.set(s.array.subarray(0,cnt*sz),i0*sz);}i0+=cnt;}
  const G=new THREE.BufferGeometry();for(const k of b.ks)G.setAttribute(k,new THREE.BufferAttribute(A[k],b.sz[k]));G.computeBoundingSphere();const m=new THREE.Mesh(G,b.mat);if(b.sh)m.renderOrder=1;m.userData.fy=1;m.userData.fyCar=1;m.userData.n1=b.n1;g.add(m);tri+=b.n/3;}
 return tri;}
// 外側的車：街景車外形（頂點色一個網格）
function fyBakeLo(g,F,list,o){o=o||{};const b=new FyB(),P=b.P,N=b.N,C=b.C,cc=new THREE.Color();let ci=0,n1=0;for(const c of list){const fr=o.split!=null&&ci++>=o.split;if(fr&&!n1){if(o.ex)o.ex(b,0);n1=P.length/3;}const T=c161NR(()=>c161Tpl(c.type)),a=T.a,s=Math.sin(c.ry||0),k=Math.cos(c.ry||0);cc.setHex(c.col).convertSRGBToLinear();
  for(let i=0;i<a.length;i+=10){P.push(c.x+a[i]*k+a[i+2]*s,(o.y||0)+a[i+1],c.z-a[i]*s+a[i+2]*k);N.push(a[i+3]*k+a[i+5]*s,a[i+4],-a[i+3]*s+a[i+5]*k);const pm=a[i+9];C.push(pm?a[i+6]*cc.r:a[i+6],pm?a[i+7]*cc.g:a[i+7],pm?a[i+8]*cc.b:a[i+8]);}
  if(o.hit!==0){const[X,Z]=fyW(F,c.x+s*T.cz,c.z+k*T.cz);fyHit(X,Z,F.h+(c.ry||0),T.len/2-.03,T.wid/2-.03,'car',fr?'a':o.ph);}}
 if(o.ex)o.ex(b,1);const m=b.mesh();m.userData.fyCar=1;m.userData.n1=n1;g.add(m);return P.length/9;}
const fyDims=(t,c)=>fyCarTpl(t,c,true).D;

/* ---------- 誘導員：[1.6.1-PPL] 的工作人員模型拆成身體＋上臂＋前臂（肩、肘可以轉），指揮棒是亮橘紅色（頂點色調亮，暗的甲板也看得到） ---------- */
const _fyPT=[0,0,0,0];   // 每幀重用
const FY_POSE={rest:[[7,3,10,0],[7,3,10,0]],stop:[[165,8,0,52],[165,8,0,52]],come:[[22,72,98,0],[22,72,98,0]],right:[[90,4,6,0],[8,10,10,0]],left:[[8,10,10,0],[90,4,6,0]],slow:[[42,48,12,0],[42,48,12,0]],ok:[[10,6,14,0],[168,6,4,0]]};
function fyCrewParts(){const q=hqLevel()>=1?2:1,key='q'+q;if(FY.crew&&FY.crew.key===key)return FY.crew;const G=pplGeo('worker','M',q),A=G.attributes,n=A.position.count,D=Math.PI/180;
 const S1=fyC('#2b3a55'),PT=fyC('#23304a'),COL={1:S1,2:PT,15:fyC('#dcae8c'),17:fyC('#1c1c1e'),6:fyC('#1d1a18'),21:fyC('#f2d21e'),16:fyC('#efefea'),18:fyC('#22304e')},one={r:1,g:1,b:1},drop={3:1,12:1,13:1,22:1};
 const mk=()=>({P:[],N:[],C:[]}),R={body:mk(),uL:mk(),uR:mk(),fL:mk(),fR:mk()};const v=new THREE.Vector3(),nn=new THREE.Vector3(),bM=new THREE.Matrix4().makeRotationX(105*D);
 for(let t=0;t<n;t+=3){if(drop[Math.round(A.aSlot.getX(t))])continue;const k=A.aKind.getX(t),lx=A.aLimb.getX(t),sx=A.aLimb.getZ(t)<0?1:-1,arm=k>.5&&k<1.5&&lx>1.2,fore=k>4.5&&k<5.5,bat=fore&&A.aPP&&Math.abs(A.aPP.getX(t)-4)<.1;
  const T=arm?(sx>0?R.uL:R.uR):fore?(sx>0?R.fL:R.fR):R.body;
  for(let i=t;i<t+3;i++){v.fromBufferAttribute(A.position,i);nn.fromBufferAttribute(A.normal,i);const c=COL[Math.round(A.aSlot.getX(i))]||one;
   if(arm)v.sub(_fyS.set(sx*.193,1.41,0));else if(fore){if(bat){_fyH.set(sx*.212,.845,.012);v.sub(_fyH).applyMatrix4(bM).add(_fyH);nn.applyMatrix4(bM);}v.sub(_fyS.set(sx*.224,1.105,0));}
   T.P.push(v.x,v.y,v.z);T.N.push(nn.x,nn.y,nn.z);if(bat&&A.color.getX(i)>.3)T.C.push(2.2,.3,.1);else T.C.push(A.color.getX(i)*c.r,A.color.getY(i)*c.g,A.color.getZ(i)*c.b);}}
 const out={key};for(const k in R){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(R[k].P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(R[k].N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(R[k].C,3));g.computeBoundingSphere();g.userData.shared=true;out[k]=g;}
 return FY.crew=out;}
const _fyS=new THREE.Vector3(),_fyH=new THREE.Vector3();
function fyCrewMake(){const R=fyCrewParts(),g=new THREE.Group(),mat=fyLamD();const M=x=>{const m=new THREE.Mesh(x,mat);m.userData.fy=1;return m;};g.add(M(R.body));const arm=(sx,u,f)=>{const s=new THREE.Group();s.position.set(sx*.193,1.41,0);s.rotation.order='ZXY';s.add(M(u));const e=new THREE.Group();e.position.set(sx*.031,-.305,0);e.rotation.order='ZXY';e.add(M(f));s.add(e);g.add(s);return[s,e];};
 const l=arm(1,R.uL,R.fL),r=arm(-1,R.uR,R.fR);const sh=addShadow(g,.42,.2);sh.position.y=.012;g.userData.fyM={a:[l,r],p:[FY_POSE.rest[0].slice(),FY_POSE.rest[1].slice()]};return g;}
// 手勢動畫：基本姿勢＋節奏（來回擺），關節角度平滑靠過去
function fyCrewPose(g,name,t,dt){const U=g.userData.fyM,B=FY_POSE[name]||FY_POSE.rest,D=Math.PI/180,w=Math.sin(t*Math.PI*2*(name==='slow'?.85:name==='come'?1.35:1.55)),k=dt>=1?1:1-Math.exp(-11*dt);
 for(let i=0;i<2;i++){const T=_fyPT,b0=B[i];T[0]=b0[0];T[1]=b0[1];T[2]=b0[2];T[3]=b0[3];if(name==='come'){T[1]+=w*11;T[2]+=w*24;}else if(name==='slow')T[1]+=w*13;else if(name==='stop'){T[0]+=w*2.5;T[3]+=w*3;}else if((name==='right'&&i===0)||(name==='left'&&i===1)){T[0]+=w*9;T[2]+=(1-w)*9;}else if(name==='ok'&&i===1)T[1]+=w*8;else if(name==='rest')T[1]+=w*.8;
  const p=U.p[i];for(let j=0;j<4;j++)p[j]+=(T[j]-p[j])*k;const sx=i?-1:1,[s,e]=U.a[i];s.rotation.set(-p[1]*D,0,sx*p[0]*D);e.rotation.set(-p[2]*D,0,sx*p[3]*D);}}

/* ---------- 船 ---------- */
const FY_SH={L:118,B:26,Lb:36,yK:-6,yD:15,yC:5,cut:12};   // 船身：長 118、寬 26；船首 36 m 收尖；車輛甲板 yC、主甲板 yD；z＝0 船艉
const fyHW=z=>{const t=(FY_SH.L-z)/FY_SH.Lb;if(t>=1)return 1;const u=Math.max(0,t);return .05+.95*Math.sqrt(1-(1-u)*(1-u));};
function fyHullShape(sc,hole){const S=FY_SH,r=4,w=S.B/2*sc,rr=r*sc,s=new THREE.Shape();const YS=[.6,1.3,S.yC-1.2,S.yC,8.2,9.5,9.9,10.3];s.moveTo(-w+rr,S.yK);s.lineTo(w-rr,S.yK);s.quadraticCurveTo(w,S.yK,w,S.yK+r);for(const y of YS)s.lineTo(w,y);s.lineTo(w,S.yD-r);s.quadraticCurveTo(w,S.yD,w-rr,S.yD);
 s.lineTo(-w+rr,S.yD);s.quadraticCurveTo(-w,S.yD,-w,S.yD-r);for(const y of YS.slice().reverse())s.lineTo(-w,y);s.lineTo(-w,S.yK+r);s.quadraticCurveTo(-w,S.yK,-w+rr,S.yK);
 if(hole){const h=new THREE.Path();h.moveTo(-FYS.dw,S.yC);h.lineTo(-FYS.dw,S.yC+FYS.dh);h.lineTo(FYS.dw,S.yC+FYS.dh);h.lineTo(FYS.dw,S.yC);h.closePath();s.holes.push(h);}return s;}
function fyShip(){const S=FY_SH,A=fyL(),L=S.L,G0=new THREE.Group(),g=new THREE.Group(),zc=L-S.cut;G0.add(g);const col=y=>y<.6?A.c3:y<1.3?'#b8332e':(y>8.2&&y<9.5)?A.c:(y>9.9&&y<10.3)?A.c:'#f2f3f0';
 const hg=new THREE.ExtrudeGeometry(fyHullShape(1),{depth:L,steps:59,curveSegments:6,bevelEnabled:false}),P=hg.attributes.position;for(let i=0;i<P.count;i++)P.setX(i,P.getX(i)*fyHW(P.getZ(i)));hg.deleteAttribute('normal');hg.computeVertexNormals();
 const N=hg.attributes.normal,keep=new FyB(),vis=new FyB();for(let t=0;t<P.count;t+=3){let y=0,z=0,z0=1e9,z1=-1e9;for(let k=0;k<3;k++){y+=P.getY(t+k)/3;const q=P.getZ(t+k);z+=q/3;z0=Math.min(z0,q);z1=Math.max(z1,q);}
  if(z1<.01||z0>L-.01)continue;   // 船艉那片平面另外畫（有門洞）；船首尖端也另外補（原本的大三角形會跨過艏門分界、戳到跳板上面）
  const T=(z>zc+.01&&y>S.yC-1.2)?vis:keep,c=fyC(col(y));for(let k=0;k<3;k++){const i=t+k;T.P.push(P.getX(i),P.getY(i),P.getZ(i));T.N.push(N.getX(i),N.getY(i),N.getZ(i));T.C.push(c.r,c.g,c.b);}}
 {const w=S.B/2*fyHW(L),y=S.yC-1.2;keep.quad([-w,S.yK,L],[w,S.yK,L],[w,y,L],[-w,y,L],'#f2f3f0');vis.quad([-w,y,L],[w,y,L],[w,S.yD,L],[-w,S.yD,L],'#f2f3f0');}
 hg.dispose();const hull=keep.mesh(fyLamD());hull.castShadow=false;g.add(hull);
 // 艏門：開（往上掀）、關各一份
 const vg=vis.build(),vo=vg.clone();vo.translate(0,-S.yD,-zc);vo.rotateX(-1.42);vo.translate(0,S.yD,zc);vo.computeBoundingSphere();const V1=new THREE.Group();V1.add(new THREE.Mesh(vo,fyLam()));V1.add(new THREE.Mesh(vo,new THREE.MeshLambertMaterial({color:0x4e5458,side:THREE.BackSide})));const V0=new THREE.Mesh(vg,fyLamD());g.add(V1,V0);
 // 船首的隔艙壁（門洞）、船艉（門洞）、門框黃黑條、門上燈
 const wm=new THREE.MeshLambertMaterial({color:0xd9dcd9,side:THREE.DoubleSide}),st=new THREE.MeshLambertMaterial({map:gameStripeTex()});const cap=(sc,z,mat)=>{const G=new THREE.ShapeGeometry(fyHullShape(sc,true),6);const m=new THREE.Mesh(G,mat);m.position.z=z;g.add(m);return m;};
 cap(fyHW(zc)*.995,zc,wm);{const m=cap(1,.02,new THREE.MeshLambertMaterial({color:0xf2f3f0,side:THREE.DoubleSide}));void m;}
 const b=new FyB(),y0=S.yC,dw=FYS.dw,dh=y0+FYS.dh,sg=[],lg=new FyB();
 for(const[z,dz]of[[zc,.09],[0,-.07]]){for(const[w,h,x,y]of[[2*dw+.8,.4,0,dh+.2],[.4,dh-y0,-dw-.2,(y0+dh)/2],[.4,dh-y0,dw+.2,(y0+dh)/2]])sg.push(new THREE.BoxGeometry(w,h,.12).translate(x,y,z+dz));
  for(const x of[-2.4,0,2.4])lg.box(1.2,.25,.15,x,dh+.75,z+dz*1.2,'#fff3d6');}
 g.add(new THREE.Mesh(fyMergeUv(sg),st),lg.mesh(fyBas()));
 // 門板（關起來才看得到）
 const door=z=>{const d=new FyB();d.box(2*dw,FYS.dh,.16,0,y0+FYS.dh/2,z,'#b9bfc2');for(let i=-3;i<=3;i++)d.box(.12,FYS.dh-.2,.1,i*1.05,y0+FYS.dh/2,z+(z>50?-.12:.12),'#8e979c');const q=d.mesh();G0.add(q);return q;};
 const D0=door(zc-.12),D1=door(.35);
 {const q=new FyB();for(let z=zc;z<L-.01;z+=1.5){const a=S.B/2*fyHW(z)*.99,c=S.B/2*fyHW(Math.min(L,z+1.5))*.99,y=S.yC-1.22;q.quad([-a,y,z],[-c,y,z+1.5],[c,y,z+1.5],[a,y,z],'#5b6064');}g.add(q.mesh(fyLamD()));}   // 船艏門打開後露出來的平台（在跳板下面）
 for(const x of[-5,5]){const a=new THREE.Vector3(x,S.yD,zc-1.5),c=new THREE.Vector3(x,S.yD+7.6,zc+1.2),m=new THREE.Mesh(new THREE.CylinderGeometry(.22,.22,a.distanceTo(c),8),new THREE.MeshLambertMaterial({color:0xc9cdd0}));m.position.copy(a).add(c).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),c.clone().sub(a).normalize());V1.add(m);}
 // 上部構造（側面輪廓擠出）、窗列、船橋、煙囪、救生艇
 const T=canvasTex(128,256,(c,W,H)=>{c.fillStyle='#f3f4f1';c.fillRect(0,0,W,H);c.fillStyle='#c9ccc8';c.fillRect(0,H-6,W,6);const q=c.createLinearGradient(0,96,0,176);q.addColorStop(0,'#3a4c5e');q.addColorStop(1,'#17212c');c.fillStyle=q;c.fillRect(18,92,92,78);c.fillStyle='rgba(255,255,255,.18)';c.fillRect(22,96,40,10);});T.wrapS=T.wrapT=THREE.RepeatWrapping;T.repeat.set(.5,.25);
 {const s=new THREE.Shape(),y=S.yD,zf=L-30;s.moveTo(14,y);s.lineTo(zf,y);s.lineTo(zf-1.2,y+4);s.lineTo(zf-2.6,y+8);s.lineTo(zf-4.4,y+12.4);s.lineTo(26,y+12.4);s.lineTo(26,y+8);s.lineTo(14,y+8);s.closePath();const G=new THREE.ExtrudeGeometry(s,{depth:S.B-1.4,bevelEnabled:false,curveSegments:2});G.rotateY(-Math.PI/2);G.translate(S.B/2-.7,0,0);
  g.add(new THREE.Mesh(G,[new THREE.MeshLambertMaterial({map:T}),new THREE.MeshLambertMaterial({color:0xf1f2ef})]));
  const NT=canvasTex(64,128,(c,W,H)=>{c.fillStyle='#000';c.fillRect(0,0,W,H);c.fillStyle='#ffdf9e';c.fillRect(9,46,46,39);});NT.wrapS=NT.wrapT=THREE.RepeatWrapping;NT.repeat.set(.5,.25);const nm=new THREE.MeshBasicMaterial({map:NT,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});FYW.win=new THREE.Mesh(G,[nm,new THREE.MeshBasicMaterial({visible:false})]);FYW.win.visible=false;g.add(FYW.win);
  const gl=(w,h,yy,z,rx)=>b.geo(new THREE.PlaneGeometry(w,h).rotateX(rx).translate(0,yy,z),'#1b2733');gl(S.B-2.4,1.5,y+10.9,zf-3.68,-.42);gl(S.B-3,1.1,y+6.2,zf-1.9,-.34);gl(S.B-3,1.1,y+2.3,zf-.58,-.3);
  const mk=canvasTex(256,256,(c,W,H)=>{c.fillStyle=A.c;c.fillRect(0,0,W,H);c.fillStyle='#fff';c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?34:80;c.lineTo(128+Math.cos(a)*r,104+Math.sin(a)*r);}c.closePath();c.fill();c.strokeStyle='#fff';c.lineWidth=12;for(const q of[190,222]){c.beginPath();c.moveTo(28,q);c.bezierCurveTo(80,q-26,120,q+26,170,q);c.bezierCurveTo(200,q-14,215,q-10,228,q);c.stroke();}});
  const mm=()=>new THREE.MeshLambertMaterial({map:mk}),c2=()=>new THREE.MeshLambertMaterial({color:new THREE.Color(A.c)});const fn=new THREE.Mesh(new THREE.BoxGeometry(5,7,8),[mm(),mm(),new THREE.MeshLambertMaterial({color:new THREE.Color(A.c2)}),c2(),c2(),c2()]);fn.position.set(0,y+15.9,34);g.add(fn);
  b.cyl(.18,.25,7,0,y+15.9,zf-10,'#e9eae6',8);b.box(3.2,.16,.16,0,y+17.4,zf-10,'#e9eae6');
  for(const sx of[1,-1])for(const z of[34,46,58]){const q=new THREE.SphereGeometry(1,10,6);q.scale(1.1,1.0,3.4);q.translate(sx*(S.B/2+.55),y+2.6,z);b.geo(q,'#f08a2c');b.box(1.6,.12,5.2,sx*(S.B/2+.4),y+3.9,z,'#e9eae6');}
  for(const sx of[1,-1]){b.box(.06,.06,zf-14,sx*(S.B/2-.3),y+1.0,(zf+14)/2,'#dfe2e2');}
  b.box(S.B*.7,.06,.06,0,y+1.0,L-13.5,'#dfe2e2');}
 g.add(b.mesh());
 // 船名：貼在船首側面（跟著船殼彎），字高約 4 m（使用者看過原型：要夠大、不被擋到）；看得到的那一側從船艉往船艏讀，另一側反過來。公司名在後面平的那段
 const nt=canvasTex(2048,384,(c,W,H)=>{c.clearRect(0,0,W,H);c.fillStyle=A.c2;c.textAlign='center';c.textBaseline='middle';c.font='900 332px '+FY_JPF;c.fillText(A.ship,W/2,H/2+8,W-24);}),
  rt=canvasTex(1024,64,(c,W,H)=>{c.clearRect(0,0,W,H);c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.font='800 50px Arial,sans-serif';c.fillText(A.rom,W/2,H/2+3,W-20);}),
  ct=canvasTex(1024,160,(c,W,H)=>{c.clearRect(0,0,W,H);c.fillStyle=A.c;c.textAlign='center';c.textBaseline='middle';c.font='900 118px '+FY_JPF;c.fillText(FY_CO.jp,W/2,H/2+4,W-20);});
 const strip=(z0,z1,yb,yt,tx,seg)=>{for(const sx of[1,-1]){const p=[],uv=[],ix=[],nn=[];for(let i=0;i<=seg;i++){const z=z0+(z1-z0)*i/seg,x=sx*(S.B/2*fyHW(z)+.07),u=sx<0?i/seg:1-i/seg;p.push(x,yb,z,x,yt,z);uv.push(u,0,u,1);nn.push(sx,0,.15,sx,0,.15);if(i<seg){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2);}}
   const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(p,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(nn,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));G.setIndex(ix);const m=new THREE.Mesh(G,new THREE.MeshLambertMaterial({map:tx,transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2}));m.renderOrder=1;m.userData.fyName=1;g.add(m);}};
 strip(80.6,105.2,10.35,14.95,nt,14);strip(85,101,8.36,9.36,rt,10);strip(30,62,10.7,14.5,ct,2);
 return{g:G0,ext:g,V1,V0,D0,D1};}
function fyMergeUv(L){const P=[],N=[],U=[];for(let g of L){g=g.toNonIndexed();P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);U.push(...g.attributes.uv.array);}const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));return G;}
// 好幾塊牌子畫在同一張貼圖（圖集）：add(畫法, 圖集裡的 x,y,w,h, 牌子寬,高, 位置, 轉向) → 一個網格
function fyAtlas(W,H,mat){const cv=[],gs=[];return{add(x,y,w,h,draw,gw,gh,px,py,pz,ry,rx){if(draw)cv.push([x,y,w,h,draw]);const g=new THREE.PlaneGeometry(gw,gh),u=g.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,(x+u.getX(i)*w)/W,1-(y+(1-u.getY(i))*h)/H);if(rx)g.rotateX(rx);if(ry)g.rotateY(ry);g.translate(px,py,pz);gs.push(g);return this;},
 mesh(){const t=canvasTex(W,H,c=>{for(const[x,y,w,h,f]of cv){c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x,y);f(c,w,h);c.restore();}});t.anisotropy=4;const m=mat(t),o=new THREE.Mesh(fyMergeUv(gs),m);o.userData.fy=1;return o;}};}
