/* ===== [2.0-SPEED] 蓋場景、第一次畫出來變快（畫面、碰撞、車流、亂數都跟原本一模一樣） =====
   使用者 2026-12-31：「點選關卡 和結束關卡 都得等一下 卡一下，有機會調整？」
   ① 算快：最花時間的函式換成同樣算式、同樣順序、不產生一堆小物件的版本（結果逐位元相同；原本的函式留在 SP20.old，測試拿來比）。
   ② 先做：跟關卡無關、只做一次的東西（車子的簡化外形、草地貼圖…）選單閒著的時候一小塊一小塊先做，點關卡時就不用等。
   開關：SP20.on=0（改回原本的函式要重新載入：網址加 ?sp20=0，測試用）。測試 tools/speed20/same.js（逐物件比新舊兩份世界）、tools/suites/tspeed20.js。
   原始檔 tools/speed20/speed.js，python3 tools/speed20/inject.py 放進 index.html。 */
const SP20={on:!/[?&]sp20=0/.test(location.search),old:{},err:0,stat:{},dbg:{}};
function sp20Log(e,w){if(SP20.err++<4){console.warn('[2.0-SPEED]',w,e);try{__elog(e,'sp20 '+w);}catch(_){}}}
/* ---------- three：法線、外接球（原本每個頂點都經過 Vector3，改成直接讀陣列；算式和存回去的順序照舊） ---------- */
const sp20V3=a=>!!a&&a.isBufferAttribute===true&&!a.isInterleavedBufferAttribute&&a.itemSize===3&&a.array instanceof Float32Array;
function sp20Normals(){const P=this.attributes.position,I=this.index;let N=this.attributes.normal;if(!sp20V3(P)||N&&!sp20V3(N)||N&&N.count!==P.count||I&&(I.itemSize!==1||I.isInterleavedBufferAttribute)||!I&&P.count%3||N===P)return SP20.old.vn.call(this);
 const p=P.array;if(!N){N=new THREE.BufferAttribute(new Float32Array(3*P.count),3);this.setAttribute('normal',N);}else N.array.fill(0);const n=N.array;
 if(I){const x=I.array;for(let u=0,d=I.count;u<d;u+=3){const a=x[u]*3,b=x[u+1]*3,c=x[u+2]*3,bx=p[b],by=p[b+1],bz=p[b+2],ux=p[c]-bx,uy=p[c+1]-by,uz=p[c+2]-bz,vx=p[a]-bx,vy=p[a+1]-by,vz=p[a+2]-bz,X=uy*vz-uz*vy,Y=uz*vx-ux*vz,Z=ux*vy-uy*vx;
   const a0=n[a]+X,a1=n[a+1]+Y,a2=n[a+2]+Z,b0=n[b]+X,b1=n[b+1]+Y,b2=n[b+2]+Z,c0=n[c]+X,c1=n[c+1]+Y,c2=n[c+2]+Z;n[a]=a0;n[a+1]=a1;n[a+2]=a2;n[b]=b0;n[b+1]=b1;n[b+2]=b2;n[c]=c0;n[c+1]=c1;n[c+2]=c2;}}
 else for(let a=0,d=P.count*3;a<d;a+=9){const bx=p[a+3],by=p[a+4],bz=p[a+5],ux=p[a+6]-bx,uy=p[a+7]-by,uz=p[a+8]-bz,vx=p[a]-bx,vy=p[a+1]-by,vz=p[a+2]-bz,X=uy*vz-uz*vy,Y=uz*vx-ux*vz,Z=ux*vy-uy*vx;n[a]=n[a+3]=n[a+6]=X;n[a+1]=n[a+4]=n[a+7]=Y;n[a+2]=n[a+5]=n[a+8]=Z;}
 for(let i=0,d=N.count*3;i<d;i+=3){const x=n[i],y=n[i+1],z=n[i+2],k=1/(Math.sqrt(x*x+y*y+z*z)||1);n[i]=x*k;n[i+1]=y*k;n[i+2]=z*k;}N.needsUpdate=true;}
function sp20Sphere(){const P=this.attributes.position;if(!sp20V3(P)||this.morphAttributes.position)return SP20.old.bs.call(this);const p=P.array,m=P.count*3;let a=Infinity,b=Infinity,c=Infinity,d=-Infinity,e=-Infinity,f=-Infinity;
 for(let i=0;i<m;i+=3){const x=p[i],y=p[i+1],z=p[i+2];if(x<a)a=x;if(y<b)b=y;if(z<c)c=z;if(x>d)d=x;if(y>e)e=y;if(z>f)f=z;}
 let X=0,Y=0,Z=0;if(!(d<a||e<b||f<c)){X=(a+d)*.5;Y=(b+e)*.5;Z=(c+f)*.5;}let r=0;for(let i=0;i<m;i+=3){const x=X-p[i],y=Y-p[i+1],z=Z-p[i+2],q=x*x+y*y+z*z;if(!(q<=r)){r=q;if(q!==q)return SP20.old.bs.call(this);}}
 if(this.boundingSphere===null)this.boundingSphere=new THREE.Sphere();this.boundingSphere.center.set(X,Y,Z);this.boundingSphere.radius=Math.sqrt(r);}
{const B=THREE.BufferGeometry.prototype;SP20.old.vn=B.computeVertexNormals;SP20.old.bs=B.computeBoundingSphere;if(SP20.on){B.computeVertexNormals=sp20Normals;B.computeBoundingSphere=sp20Sphere;}}
/* ---------- 地形、路面的網格：外接盒直接讀陣列；要整片翻正的地形（[1.4.1-RSIDE]）先翻好再算一次法線（原本算一次、翻面、再算一次） ---------- */
function sp20Grid(rows,cols,vert,mat){const n=rows*cols,pos=new Float32Array(n*3),col=new Float32Array(n*3),uv=new Float32Array(n*2);
 for(let r=0,k=0;r<rows;r++)for(let c=0;c<cols;c++,k++){const v=vert(r,c),k3=k*3,q=v.c;pos[k3]=v.x;pos[k3+1]=v.y;pos[k3+2]=v.z;col[k3]=q[0];col[k3+1]=q[1];col[k3+2]=q[2];uv[k*2]=v.u||0;uv[k*2+1]=v.v||0;}
 let flip=false;if(mat===MAT.terrain){let dn=0,up=0;const t=(a,b,c)=>{a*=3;b*=3;c*=3;const y=(pos[b+2]-pos[a+2])*(pos[c]-pos[a])-(pos[b]-pos[a])*(pos[c+2]-pos[a+2]);if(y<-1e-6)dn++;else if(y>1e-6)up++;};for(let r=0;r<rows-1;r++)for(let c=0;c<cols-1;c++){const a=r*cols+c;t(a,a+cols,a+1);t(a+1,a+cols,a+cols+1);}flip=dn>up;}
 const idx=new(n>65535?Uint32Array:Uint16Array)((rows-1)*(cols-1)*6);let j=0;for(let r=0;r<rows-1;r++)for(let c=0;c<cols-1;c++,j+=6){const a=r*cols+c,b=a+1,d=a+cols;idx[j]=a;idx[j+3]=b;if(flip){idx[j+1]=b;idx[j+2]=d;idx[j+4]=d+1;idx[j+5]=d;}else{idx[j+1]=d;idx[j+2]=b;idx[j+4]=d;idx[j+5]=d+1;}}
 const g=new THREE.BufferGeometry(),A=new THREE.BufferAttribute(pos,3);g.setAttribute('position',A);g.setAttribute('color',new THREE.BufferAttribute(col,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setIndex(new THREE.BufferAttribute(idx,1));g.computeVertexNormals();if(flip){RS.flip.add(A);RS.n++;}return new THREE.Mesh(g,mat);}
// 第 a～b 個頂點的外接盒
function sp20Box(P,a,b){let x0=Infinity,y0=Infinity,z0=Infinity,x1=-Infinity,y1=-Infinity,z1=-Infinity;for(let i=a*3,e=b*3;i<e;i+=3){const x=P[i],y=P[i+1],z=P[i+2];if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;if(z<z0)z0=z;if(z>z1)z1=z;}return new THREE.Box3(new THREE.Vector3(x0,y0,z0),new THREE.Vector3(x1,y1,z1));}
function sp20Chunk(A,idx,per,cols,r0,r1,mat){const g=new THREE.BufferGeometry();for(const k in A)g.setAttribute(k,A[k]);g.setIndex(new THREE.BufferAttribute(idx.slice(r0*per,r1*per),1));g.boundingBox=sp20Box(A.position.array,r0*cols,(r1+1)*cols);g.boundingSphere=g.boundingBox.getBoundingSphere(new THREE.Sphere());return new THREE.Mesh(g,mat);}
{SP20.old.grid=gridMesh;SP20.old.gn=v19GridNormals;SP20.old.rechunk=v19Rechunk;if(SP20.on){gridMesh=sp20Grid;
 splitGrid=function(rows,cols,vert,mat,CH=64){const full=gridMesh(rows,cols,vert,mat).geometry,A=full.attributes,idx=full.index.array,grp=new THREE.Group(),per=(cols-1)*6;for(let r0=0;r0<rows-1;r0+=CH)grp.add(sp20Chunk(A,idx,per,cols,r0,Math.min(rows-1,r0+CH),mat));return grp;};
 splitGridM=function(rows,cols,vert,mats,matOfRow,CH=64){const full=gridMesh(rows,cols,vert,mats[0]).geometry,A=full.attributes,idx=full.index.array,grp=new THREE.Group(),per=(cols-1)*6;let r0=0;while(r0<rows-1){const m=matOfRow(r0);let r1=r0+1;while(r1<rows-1&&r1-r0<CH&&matOfRow(r1)===m)r1++;grp.add(sp20Chunk(A,idx,per,cols,r0,r1,mats[m]));r0=r1;}return grp;};
 v19GridNormals=function(geo,N,cols){const P=geo.attributes.position.array,NA=geo.attributes.normal;if(!NA)return;const n=NA.array;n.fill(0);
  for(let r=0;r<N-1;r++)for(let c=0;c<cols-1;c++){const a=(r*cols+c)*3,b=a+3,d=a+cols*3,e=d+3,u0=P[b]-P[a],u1=P[b+1]-P[a+1],u2=P[b+2]-P[a+2],w0=P[d]-P[a],w1=P[d+1]-P[a+1],w2=P[d+2]-P[a+2];let x=u1*w2-u2*w1,y=u2*w0-u0*w2,z=u0*w1-u1*w0;if(y<0){x=-x;y=-y;z=-z;}
   n[a]+=x;n[a+1]+=y;n[a+2]+=z;n[b]+=x;n[b+1]+=y;n[b+2]+=z;n[d]+=x;n[d+1]+=y;n[d+2]+=z;n[e]+=x;n[e+1]+=y;n[e+2]+=z;}
  for(let i=0;i<n.length;i+=3){const l=Math.hypot(n[i],n[i+1],n[i+2])||1;n[i]/=l;n[i+1]/=l;n[i+2]/=l;}NA.needsUpdate=true;};
 v19Rechunk=function(){const bx=new THREE.Box3();for(const g of world.children){if(!g.isGroup||g.children.length<3)continue;const m0=g.children[0].material;if(!(m0===MAT.terrain||m0===MAT.road||m0===MAT.roadGloss||m0===MAT.roadWet))continue;const kids=g.children.slice(),A=kids[0].geometry.attributes;if(!kids.every(k=>k.isMesh&&k.geometry.attributes.position===A.position))continue;
   const out=[];let cur=null;for(const k of kids){if(cur&&cur.m===k.material&&cur.list.length<3)cur.list.push(k);else{cur={m:k.material,list:[k]};out.push(cur);}}if(out.length===kids.length)continue;const big=A.position.array.length/3>65535;
   for(const c of out){if(c.list.length<2)continue;let n=0;for(const k of c.list)n+=k.geometry.index.array.length;const ia=new(big?Uint32Array:Uint16Array)(n);n=0;for(const k of c.list){const x=k.geometry.index.array;ia.set(x,n);n+=x.length;}
    const ng=new THREE.BufferGeometry();for(const q in A)ng.setAttribute(q,A[q]);ng.setIndex(new THREE.BufferAttribute(ia,1));bx.makeEmpty();for(const k of c.list){const b=k.geometry.boundingBox;if(b)bx.union(b);else{k.geometry.computeBoundingBox();bx.union(k.geometry.boundingBox);}}
    ng.boundingBox=bx.clone();ng.boundingSphere=bx.getBoundingSphere(new THREE.Sphere());const nm=new THREE.Mesh(ng,c.m);nm.receiveShadow=c.list[0].receiveShadow;nm.renderOrder=c.list[0].renderOrder;const at=g.children.indexOf(c.list[0]);for(const k of c.list){g.remove(k);k.geometry.index=null;}g.children.splice(at,0,nm);nm.parent=g;}}};}}
/* ---------- 影子要貼的地面高度（[1.4-LOOKB] lbRecvY）：同樣的三角形、同樣的算式；只轉用得到的那一段頂點、連續的三角形不用每個都查一次表 ---------- */
function sp20Recv0(e){const o=e.o,g=o.geometry,P=g.attributes.position,I=g.index,n=I?I.count/3:P.count/3,m=o.matrixWorld.elements,IA=I?I.array:null,COR=LBR.cor,flat=!P.isInterleavedBufferAttribute&&P.itemSize===3,A=flat?P.array:P.isInterleavedBufferAttribute?P.data.array:null,st=flat?3:A?P.data.stride:0,of=flat?0:A?P.offset:0;
 let lo=0,hi=P.count-1;if(IA){lo=1e9;hi=-1;for(let i=0,c=n*3;i<c;i++){const k=IA[i];if(k<lo)lo=k;if(k>hi)hi=k;}}const W=new Float32Array(Math.max(0,hi-lo+1)*3),m0=m[0],m1=m[1],m2=m[2],m4=m[4],m5=m[5],m6=m[6],m8=m[8],m9=m[9],m10=m[10],m12=m[12],m13=m[13],m14=m[14];
 for(let i=lo,q=0;i<=hi;i++,q+=3){let x,y,z;if(A){const j=i*st+of;x=A[j];y=A[j+1];z=A[j+2];}else{x=P.getX(i);y=P.getY(i);z=P.getZ(i);}W[q]=m0*x+m4*y+m8*z+m12;W[q+1]=m1*x+m5*y+m9*z+m13;W[q+2]=m2*x+m6*y+m10*z+m14;}
 let T=new Int32Array(1024),nt=0,lk=NaN,lv=false,tk=NaN,tl=null;const tiles=new Map(),tile=k=>{if(k===tk)return tl;let L=tiles.get(k);if(!L)tiles.set(k,L=[]);tk=k;return tl=L;};
 for(let t=0;t<n;t++){const a=((IA?IA[t*3]:t*3)-lo)*3,ax=W[a],az=W[a+2],tx=Math.floor(ax/32),tz=Math.floor(az/32);if(COR){const k=tx*100003+tz;if(k!==lk){lk=k;lv=COR.has(k);}if(!lv)continue;}   // 離路太遠的塊不要
  const b=((IA?IA[t*3+1]:t*3+1)-lo)*3,c=((IA?IA[t*3+2]:t*3+2)-lo)*3,ay=W[a+1],bx=W[b],by=W[b+1],bz=W[b+2],cx=W[c],cy=W[c+1],cz=W[c+2],ux=bx-ax,uy=by-ay,uz=bz-az,vx=cx-ax,vy=cy-ay,vz=cz-az,nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,s=Math.sqrt(nx*nx+ny*ny+nz*nz),q=Math.abs(ny);
  if(s<1.1e-9||Math.abs(q-.35*s)<1e-9*s){const l=Math.hypot(nx,ny,nz);if(l<1e-9||q/l<.35)continue;}else if(q<.35*s)continue;   // 只要朝上（雙面的也算）的面
  if(nt*3+3>T.length){const N=new Int32Array(T.length*2);N.set(T);T=N;}const ti=nt++;T[ti*3]=a;T[ti*3+1]=b;T[ti*3+2]=c;const x0=Math.floor(Math.min(ax,bx,cx)/32),x1=Math.floor(Math.max(ax,bx,cx)/32),z0=Math.floor(Math.min(az,bz,cz)/32),z1=Math.floor(Math.max(az,bz,cz)/32);if((x1-x0+1)*(z1-z0+1)>16)continue;for(let p=x0;p<=x1;p++)for(let r=z0;r<=z1;r++)tile(p*100003+r).push(ti);}
 LBR.tris+=nt;return e.gr={W,T:T.slice(0,nt*3),tiles,fine:new Map()};}
function sp20RecvFine(gr,tk){let C=gr.fine.get(tk);if(C)return C;C=new Map();gr.fine.set(tk,C);const L1=gr.tiles.get(tk);if(!L1)return C;const W=gr.W,T=gr.T;for(let i=0;i<L1.length;i++){const ti=L1[i],a=T[ti*3],b=T[ti*3+1],c=T[ti*3+2],x0=Math.floor(Math.min(W[a],W[b],W[c])/2),x1=Math.floor(Math.max(W[a],W[b],W[c])/2),z0=Math.floor(Math.min(W[a+2],W[b+2],W[c+2])/2),z1=Math.floor(Math.max(W[a+2],W[b+2],W[c+2])/2);
  if((x1-x0+1)*(z1-z0+1)>400)continue;for(let p=x0;p<=x1;p++)for(let q=z0;q<=z1;q++){const k=p*100003+q;let L2=C.get(k);if(!L2)C.set(k,L2=[]);L2.push(ti);}}return C;}
function sp20RecvT(e,x,z,lim,best){if(x<e.x0||x>e.x1||z<e.z0||z>e.z1||e.y0>lim||!lbRecvVis(e.o))return best;const gr=e.gr||lbRecvGrid(e),L2=lbRecvFine(gr,Math.floor(x/32)*100003+Math.floor(z/32)).get(Math.floor(x/2)*100003+Math.floor(z/2));if(!L2)return best;const W=gr.W,T=gr.T;
 for(let i=0;i<L2.length;i++){const ti=L2[i]*3,a=T[ti],b=T[ti+1],c=T[ti+2],ax=W[a],az=W[a+2],bx=W[b],bz=W[b+2],cx=W[c],cz=W[c+2],d=(bz-cz)*(ax-cx)+(cx-bx)*(az-cz);if(Math.abs(d)<1e-12)continue;const l1=((bz-cz)*(x-cx)+(cx-bx)*(z-cz))/d,l2=((cz-az)*(x-cx)+(ax-cx)*(z-cz))/d,l3=1-l1-l2;if(l1<-1e-4||l2<-1e-4||l3<-1e-4)continue;const y=l1*W[a+1]+l2*W[b+1]+l3*W[c+1];if(y<=lim&&(best===null||y>best))best=y;}return best;}
{SP20.old.recvY=lbRecvY;if(SP20.on){lbRecvGrid0=sp20Recv0;lbRecvFine=sp20RecvFine;lbRecvY=function(x,z,lim){if(!LBR.G)return null;const L1=LBR.G.get(Math.floor(x/16)*100003+Math.floor(z/16));let best=null;if(L1)for(let i=0;i<L1.length;i++)best=sp20RecvT(L1[i],x,z,lim,best);for(let i=0;i<LBR.big.length;i++)best=sp20RecvT(LBR.big[i],x,z,lim,best);return best;};}}
/* ---------- 路口街廓找空位（[1.3-TURN] tnOcc）：每個頂點都要問「離路口多遠」，路口中心先算好 ---------- */
if(SP20.on){const _o=tnOcc;tnOcc=function(J0){const a=[...arguments];try{a[0]=J0.map(J=>{const c=J.P(J.R,0),q=Object.create(J);q.P=(xi,la)=>xi===J.R&&la===0?c:J.P(xi,la);return q;});}catch(e){a[0]=J0;}return _o.apply(this,a);};}
/* ---------- 預先編譯（renderer.compile）：同一種材質、同一種畫法只看一次（原本每個物件都組一次一千多字的鑰匙） ---------- */
if(SP20.on){const _c=renderer.compile;renderer.compile=function(sc,cm){const own=Object.prototype.hasOwnProperty.call(sc,'traverse'),t0=sc.traverse,seen=new Map();if(sc!==scene)return _c.apply(this,arguments);
 sc.traverse=f=>{t0.call(sc,o=>{const m=o.material;if(!m)return;if(Array.isArray(m)){f(o);return;}const A=o.geometry&&o.geometry.attributes&&o.geometry.attributes.color,k=(o.isInstancedMesh?1:0)|(o.instanceColor?2:0)|(A?4:0)|(A&&A.itemSize===4?8:0)|(o.isSkinnedMesh?16:0),q=seen.get(m)||0;if(!o.geometry){f(o);return;}if(q>>>k&1)return;seen.set(m,q|1<<k);f(o);});};
 try{return _c.apply(this,arguments);}finally{if(own)sc.traverse=t0;else delete sc.traverse;}};}
/* ---------- 一般關卡：路邊東西的地面高度（v21sPrep 的 V21S.gy）。原本每問一點就把整條路的地形三角形都打一遍 → 先照 8 m 一格分好，只打那一格的 ---------- */
function sp20Gy(lv){if(!lv||lv.v19||!world)return;const tm=[];world.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&(o.material===MAT.terrain||(o.userData.g8&&o.geometry&&o.geometry.type==='PlaneGeometry'&&o.geometry.parameters&&o.geometry.parameters.width>200)))tm.push(o);});
 const old=SP20.old.gy=V21S.gy,rc=new THREE.Raycaster(),dn=new THREE.Vector3(0,-1,0),O=new THREE.Vector3(),pt=new THREE.Vector3(),A=new THREE.Vector3(),B=new THREE.Vector3(),C=new THREE.Vector3(),ray=new THREE.Ray(),CL=8,T=[];
 for(const o of tm){const g=o.geometry,P=g.attributes.position,I=g.index,e=o.matrixWorld.elements,m=o.material;if(Array.isArray(m)||!sp20V3(P)||!I||g.morphAttributes.position||!g.isBufferGeometry)return;if(g.boundingSphere===null)g.computeBoundingSphere();
  const id=e.every((v,i)=>v===(i%5?0:1));T.push({o,g,s:new THREE.Sphere().copy(g.boundingSphere).applyMatrix4(o.matrixWorld),inv:id?new THREE.Matrix4().copy(o.matrixWorld).invert():null,cell:null});}
 // 一塊地形第一次被問到才分格
 const cells=t=>{const M=new Map(),p=t.g.attributes.position.array,ix=t.g.index.array,a=Math.max(0,t.g.drawRange.start),n=Math.min(t.g.index.count,t.g.drawRange.start+t.g.drawRange.count);for(let i=a;i<n;i+=3){const u=ix[i]*3,v=ix[i+1]*3,w=ix[i+2]*3,x0=Math.floor((Math.min(p[u],p[v],p[w])-.01)/CL),x1=Math.floor((Math.max(p[u],p[v],p[w])+.01)/CL),z0=Math.floor((Math.min(p[u+2],p[v+2],p[w+2])-.01)/CL),z1=Math.floor((Math.max(p[u+2],p[v+2],p[w+2])+.01)/CL);
   for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){const k=x*100003+z;let L=M.get(k);if(!L)M.set(k,L=[]);L.push(i);}}return t.cell=M;};
 V21S.gy=(s,d)=>{const p=posAt(s,d);O.set(p.x,p.y+120,p.z);rc.set(O,dn);rc.far=400;let best=null,by=0;
  for(const t of T){if(!t.o.layers.test(rc.layers))continue;const c=t.s,dx=c.center.x-O.x,dz=c.center.z-O.z;if(dx*dx+dz*dz>(c.radius+1)*(c.radius+1))continue;
   if(!t.inv){const h=[];t.o.raycast(rc,h);for(const q of h)if(best===null||q.distance<best){best=q.distance;by=q.point.y;}continue;}
   if(!rc.ray.intersectsSphere(c))continue;ray.copy(rc.ray).applyMatrix4(t.inv);if(t.g.boundingBox!==null&&!ray.intersectsBox(t.g.boundingBox))continue;
   const L=(t.cell||cells(t)).get(Math.floor(O.x/CL)*100003+Math.floor(O.z/CL));if(!L)continue;const a=t.g.attributes.position.array,ix=t.g.index.array,sd=t.o.material.side;
   for(const i of L){A.fromArray(a,ix[i]*3);B.fromArray(a,ix[i+1]*3);C.fromArray(a,ix[i+2]*3);if((sd===THREE.BackSide?ray.intersectTriangle(C,B,A,true,pt):ray.intersectTriangle(A,B,C,sd!==THREE.DoubleSide,pt))===null)continue;pt.applyMatrix4(t.o.matrixWorld);
    const q=rc.ray.origin.distanceTo(pt);if(q<rc.near||q>rc.far)continue;if(best===null||q<best){best=q;by=pt.y;}}}
  return best===null?p.y:by;};SP20.stat.gy=T.length;if(SP20.dbg.gy){const f=V21S.gy;V21S.gy=(s,d)=>{const a=f(s,d),b=old(s,d);SP20.dbg.gyN=(SP20.dbg.gyN||0)+1;if(a!==b)(SP20.dbg.gyBad=SP20.dbg.gyBad||[]).push([s,d,a,b]);return a;};}}
if(SP20.on){const _p=v21sPrep;v21sPrep=function(lv){const r=_p.apply(this,arguments);try{sp20Gy(lv);}catch(e){sp20Log(e,'gy');}return r;};}
/* ---------- 車子的簡化外形（c161Dec、c161Qem）：同樣的演算法、同樣的先後，換成型別陣列；可以分段做（選單先做時用） ---------- */
// 雜湊表：鍵是整數（用 double 存，最大 2^53）→ 編號
function sp20Hash(n){let c=16;while(c<n*2)c*=2;return{m:c-1,K:new Float64Array(c),V:new Int32Array(c).fill(-1)};}
const sp20Hi=k=>{let h=Math.imul((k>>>0)^Math.imul((k/4294967296)>>>0,-1640531527),-2048144789);h^=h>>>15;return h;};
// 頂點分群：先把同位置的頂點編號（算一次，試 13 種格子大小都共用）
function sp20ClPre(geo){const p=geo.attributes.position.array,n=p.length/3|0,nt=n/3|0,id=new Int32Array(n),H=new Map(),U=[];const h=sp20Hash(n),F=new Float32Array(3),B=new Int32Array(F.buffer);let nu=0;const cap=h.m;
 for(let i=0;i<n;i++){const x=p[i*3],y=p[i*3+1],z=p[i*3+2];F[0]=x;F[1]=y;F[2]=z;let q=Math.imul(B[0]^Math.imul(B[1],-1640531527)^Math.imul(B[2],-2048144777),-2048144789);q=(q^q>>>15)&cap;for(;;){const v=h.V[q];if(v<0){h.V[q]=nu;U.push(x,y,z);id[i]=nu++;break;}if(U[v*3]===x&&U[v*3+1]===y&&U[v*3+2]===z){id[i]=v;break;}q=q+1&cap;}}
 const O=new Float64Array(nt*3);for(let t=0,a=0;t<nt;t++,a+=9){O[t*3]=(p[a+4]-p[a+1])*(p[a+8]-p[a+2])-(p[a+5]-p[a+2])*(p[a+7]-p[a+1]);O[t*3+1]=(p[a+5]-p[a+2])*(p[a+6]-p[a])-(p[a+3]-p[a])*(p[a+8]-p[a+2]);O[t*3+2]=(p[a+3]-p[a])*(p[a+7]-p[a+1])-(p[a+4]-p[a+1])*(p[a+6]-p[a]);}
 return{p,n,nt,nu,id,U:Float64Array.from(U),O,ku:new Int32Array(nu),cid:new Int32Array(n),hv:sp20Hash(nu),ht:sp20Hash(nt),S:new Float64Array(nu*4),C:new Float32Array(nu*3)};}
// 一種格子大小：回傳留下幾個三角形；lim＝超過就不用再數；keep＝true 時 W.ht.V 存每組留下的三角形
function sp20ClRun(W,cell,lim,first){const{p,n,nt,nu,id,U,O,ku,cid,S,C}=W,inv=1/cell,hv=W.hv,ht=W.ht;hv.V.fill(-1);ht.V.fill(-1);let nc=0;
 for(let i=0;i<nu;i++){const k=(Math.floor(U[i*3]*inv)+2048)*16777216+(Math.floor(U[i*3+1]*inv)+2048)*4096+(Math.floor(U[i*3+2]*inv)+2048);let q=sp20Hi(k)&hv.m;for(;;){const v=hv.V[q];if(v<0){hv.V[q]=nc;hv.K[q]=k;ku[i]=nc++;break;}if(hv.K[q]===k){ku[i]=v;break;}q=q+1&hv.m;}}
 S.fill(0,0,nc*4);for(let i=0;i<n;i++){const c=cid[i]=ku[id[i]],o=c*4,a=i*3;S[o]+=p[a];S[o+1]+=p[a+1];S[o+2]+=p[a+2];S[o+3]++;}
 for(let c=0;c<nc;c++){const w=S[c*4+3];C[c*3]=S[c*4]/w;C[c*3+1]=S[c*4+1]/w;C[c*3+2]=S[c*4+2]/w;}
 let m=0;const K=131072;for(let t=0;t<nt;t++){const a=cid[t*3],b=cid[t*3+1],c=cid[t*3+2];if(a===b||b===c||a===c)continue;const A=a*3,B=b*3,D=c*3,ax=C[A],ay=C[A+1],az=C[A+2],ux=C[B]-ax,uy=C[B+1]-ay,uz=C[B+2]-az,vx=C[D]-ax,vy=C[D+1]-ay,vz=C[D+2]-az;
  const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;if(nx*O[t*3]+ny*O[t*3+1]+nz*O[t*3+2]<=0)continue;
  let s0=a,s1=b,s2=c,x;if(s0>s1){x=s0;s0=s1;s1=x;}if(s1>s2){x=s1;s1=s2;s2=x;}if(s0>s1){x=s0;s0=s1;s1=x;}const k=(s0*K+s1)*K+s2;let q=sp20Hi(k)&ht.m;for(;;){const v=ht.V[q];if(v<0){ht.V[q]=t;ht.K[q]=k;if(++m>lim)return m;break;}if(ht.K[q]===k){if(!first)ht.V[q]=t;break;}q=q+1&ht.m;}}
 return m;}
function sp20ClGeo(geo,W,flat){const V=W.ht.V,L=[];for(let i=0;i<V.length;i++)if(V[i]>=0)L.push(V[i]);const T=Int32Array.from(L).sort(),{cid,C}=W,out=new THREE.BufferGeometry(),m=T.length*3;
 for(const k in geo.attributes){const A=geo.attributes[k],sz=A.itemSize,src=A.array,arr=new Float32Array(m*sz);let o=0;for(let u=0;u<T.length;u++)for(let v=0;v<3;v++){const i=T[u]*3+v;if(k==='position'){const c=cid[i]*3;arr[o]=C[c];arr[o+1]=C[c+1];arr[o+2]=C[c+2];}else for(let j=0;j<sz;j++)arr[o+j]=src[i*sz+j];o+=sz;}
  out.setAttribute(k,new THREE.BufferAttribute(arr,sz));}
 if(flat){const P2=out.attributes.position.array,N2=out.attributes.normal&&out.attributes.normal.array;if(N2)for(let i=0;i<m;i+=3){const a=i*3,b=a+3,c=a+6,ux=P2[b]-P2[a],uy=P2[b+1]-P2[a+1],uz=P2[b+2]-P2[a+2],vx=P2[c]-P2[a],vy=P2[c+1]-P2[a+1],vz=P2[c+2]-P2[a+2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
   for(let k=0;k<3;k++){const q=a+k*3;N2[q]=N2[q]*.35+nx*.65;N2[q+1]=N2[q+1]*.35+ny*.65;N2[q+2]=N2[q+2]*.35+nz*.65;const l2=Math.hypot(N2[q],N2[q+1],N2[q+2])||1;N2[q]/=l2;N2[q+1]/=l2;N2[q+2]/=l2;}}}
 out.computeBoundingSphere();out.userData.shared=true;return out;}
// 分段的工作：每次呼叫 step() 做一小塊，回傳 true＝做完，結果在 .out
function sp20DecJob(geo,target,flat,first){if(!geo)return{out:geo,step:()=>true};if(geo.index)geo=geo.toNonIndexed();if(c161tc(geo)<=target){const g=geo.clone();g.userData.shared=true;return{out:g,step:()=>true};}
 let W=null,lo=.002,hi=.8,i=0;const J={out:null,step(){if(!W){W=sp20ClPre(geo);return false;}if(i<13){const mid=Math.sqrt(lo*hi);if(sp20ClRun(W,mid,target,first)>target)lo=mid;else hi=mid;i++;return false;}sp20ClRun(W,hi,Infinity,first);J.out=sp20ClGeo(geo,W,flat);return true;}};return J;}
function sp20QemJob(geo,target,flat,more){if(geo.index)geo=geo.toNonIndexed();const pa=geo.attributes.position.array,nt=pa.length/9|0;if(nt<=target){const g=geo.clone();g.userData.shared=true;return{out:g,step:()=>true};}
 const J={geo,pa,nt,target,flat,st:0,nv:0,live:0,ne:0,hn:0,fv:new Int32Array(nt*3),alive:new Uint8Array(nt).fill(1),out:null,step(max){if(J.st===4)return sp20QemLoop(J,max),false;if(J.st<4){sp20QemPre(J);return false;}const g=sp20QemOut(J);if(!J.out)J.out=g;else J.extra.push([J.target,g]);if(more&&more.length){J.target=more.shift();J.st=4;return false;}return true;},extra:[]};return J;}
// 準備：焊接頂點 → 每個頂點的二次誤差 → 邊界邊 → 每條邊的誤差放進堆
function sp20QemPre(J){const{pa,nt,fv,alive}=J,O=[0,0,0];
 const addQ=(Q,v,a,b,c,d,w)=>{const o=v*10;Q[o]+=w*a*a;Q[o+1]+=w*a*b;Q[o+2]+=w*a*c;Q[o+3]+=w*a*d;Q[o+4]+=w*b*b;Q[o+5]+=w*b*c;Q[o+6]+=w*b*d;Q[o+7]+=w*c*c;Q[o+8]+=w*c*d;Q[o+9]+=w*d*d;};
 const fn=f=>{const P=J.P,a=fv[f*3]*3,b=fv[f*3+1]*3,c=fv[f*3+2]*3,ax=P[a],ay=P[a+1],az=P[a+2],ux=P[b]-ax,uy=P[b+1]-ay,uz=P[b+2]-az,vx=P[c]-ax,vy=P[c+1]-ay,vz=P[c+2]-az;O[0]=uy*vz-uz*vy;O[1]=uz*vx-ux*vz;O[2]=ux*vy-uy*vx;};
 if(J.st===0){let nv=0;const H=sp20Hash(nt*3),m=H.m,K=H.K,U=H.V,V=new Float64Array(nt*9);for(let i=0;i<nt*3;i++){const x=pa[i*3],y=pa[i*3+1],z=pa[i*3+2],k=(Math.round(x*1e4)+60000)*14400000000+(Math.round(y*1e4)+60000)*120000+(Math.round(z*1e4)+60000);let q=sp20Hi(k)&m;for(;;){const v=U[q];if(v<0){U[q]=nv;K[q]=k;V[nv*3]=x;V[nv*3+1]=y;V[nv*3+2]=z;fv[i]=nv++;break;}if(K[q]===k){fv[i]=v;break;}q=q+1&m;}}
  J.nv=nv;J.P=V.slice(0,nv*3);J.Q=new Float64Array(nv*10);J.VF=[];for(let i=0;i<nv;i++)J.VF.push([]);J.ver=new Int32Array(nv);J.dead=new Uint8Array(nv);J.st=1;return;}
 const P=J.P,Q=J.Q,VF=J.VF,nv=J.nv;
 if(J.st===1){let live=0;for(let f=0;f<nt;f++){const a=fv[f*3],b=fv[f*3+1],c=fv[f*3+2];if(a===b||b===c||a===c){alive[f]=0;continue;}live++;fn(f);const L=Math.hypot(O[0],O[1],O[2]);if(L<1e-12)continue;const nx=O[0]/L,ny=O[1]/L,nz=O[2]/L,d=-(nx*P[a*3]+ny*P[a*3+1]+nz*P[a*3+2]),w=L*.5;addQ(Q,a,nx,ny,nz,d,w);VF[a].push(f);addQ(Q,b,nx,ny,nz,d,w);VF[b].push(f);addQ(Q,c,nx,ny,nz,d,w);VF[c].push(f);}J.live=live;J.st=2;return;}
 if(J.st===2){let ne=0;const H=sp20Hash(nt*3),m=H.m,K=H.K,U=H.V,A=new Int32Array(nt*3),B=new Int32Array(nt*3),F=new Int32Array(nt*3),N=new Int32Array(nt*3);for(let f=0;f<nt;f++){if(!alive[f])continue;for(let k=0;k<3;k++){const a=fv[f*3+k],b=fv[f*3+(k===2?0:k+1)],kk=a<b?a*nv+b:b*nv+a;let q=sp20Hi(kk)&m;for(;;){const v=U[q];if(v<0){U[q]=ne;K[q]=kk;A[ne]=a;B[ne]=b;F[ne]=f;N[ne++]=1;break;}if(K[q]===kk){N[v]++;break;}q=q+1&m;}}}
  for(let e=0;e<ne;e++){if(N[e]!==1)continue;fn(F[e]);const a=A[e]*3,b=B[e]*3,dx=P[b]-P[a],dy=P[b+1]-P[a+1],dz=P[b+2]-P[a+2];let px=dy*O[2]-dz*O[1],py=dz*O[0]-dx*O[2],pz=dx*O[1]-dy*O[0];const L=Math.hypot(px,py,pz);if(L<1e-12)continue;px/=L;py/=L;pz/=L;const d=-(px*P[a]+py*P[a+1]+pz*P[a+2]),w=Math.hypot(dx,dy,dz)*.6;addQ(Q,A[e],px,py,pz,d,w);addQ(Q,B[e],px,py,pz,d,w);}
  J.ne=ne;J.E=[A,B];J.st=3;return;}
 const[A,B]=J.E,ne=J.ne,c=J.cap=ne*2+64;J.hc=new Float64Array(c);J.hd=new Int32Array(c*4);const o=new Float64Array(4);for(let e=0;e<ne;e++)sp20Push(J,sp20Best(P,Q,A[e],B[e],o),A[e],B[e]);J.E=null;J.st=4;}
// 邊 a–b 收成一點：兩個端點、中點三個位置挑誤差最小的（o[1..3]＝位置）
function sp20Best(P,Q,a,b,o){const i=a*10,j=b*10,q0=Q[i]+Q[j],q1=Q[i+1]+Q[j+1],q2=Q[i+2]+Q[j+2],q3=Q[i+3]+Q[j+3],q4=Q[i+4]+Q[j+4],q5=Q[i+5]+Q[j+5],q6=Q[i+6]+Q[j+6],q7=Q[i+7]+Q[j+7],q8=Q[i+8]+Q[j+8],q9=Q[i+9]+Q[j+9];
 const A=a*3,B=b*3,px=P[A],py=P[A+1],pz=P[A+2],dx=P[B]-px,dy=P[B+1]-py,dz=P[B+2]-pz;let bc=1e30,bx=0,by=0,bz=0;
 for(let u=0;u<3;u++){const t=u===2?.5:u,x=px+dx*t,y=py+dy*t,z=pz+dz*t,c=q0*x*x+2*q1*x*y+2*q2*x*z+2*q3*x+q4*y*y+2*q5*y*z+2*q6*y+q7*z*z+2*q8*z+q9;if(c<bc){bc=c;bx=x;by=y;bz=z;}}o[1]=bx;o[2]=by;o[3]=bz;return bc;}
// 最小堆：比較和交換的先後跟原本一樣（同分的誰先出來才會一樣）
function sp20Push(J,c,a,b){if(J.hn===J.cap){const n=J.cap*2,x=new Float64Array(n),y=new Int32Array(n*4);x.set(J.hc);y.set(J.hd);J.hc=x;J.hd=y;J.cap=n;}
 const C=J.hc,D=J.hd,va=J.ver[a],vb=J.ver[b];let i=J.hn++;while(i>0){const p=(i-1)>>1;if(C[p]<=c)break;C[i]=C[p];const q=p*4,r=i*4;D[r]=D[q];D[r+1]=D[q+1];D[r+2]=D[q+2];D[r+3]=D[q+3];i=p;}C[i]=c;const r=i*4;D[r]=a;D[r+1]=b;D[r+2]=va;D[r+3]=vb;}
function sp20Pop(J){const n=--J.hn;if(!n)return;const C=J.hc,D=J.hd,c=C[n],z=n*4,a=D[z],b=D[z+1],x=D[z+2],y=D[z+3];let i=0;for(;;){const l=i*2+1,r=l+1;let m=i,mc=c;if(l<n){const cl=C[l];if(cl<mc){m=l;mc=cl;}if(r<n){const cr=C[r];if(cr<mc){m=r;mc=cr;}}}if(m===i)break;C[i]=mc;const q=m*4,o=i*4;D[o]=D[q];D[o+1]=D[q+1];D[o+2]=D[q+2];D[o+3]=D[q+3];i=m;}C[i]=c;const o=i*4;D[o]=a;D[o+1]=b;D[o+2]=x;D[o+3]=y;}
// 收縮 v 這一端會不會有三角形翻面
function sp20Flip(P,fv,alive,F,v,a,b,x,y,z){for(let u=0,n=F.length;u<n;u++){const f=F[u];if(!alive[f])continue;const o=f*3,ia=fv[o],ib=fv[o+1],ic=fv[o+2];if((ia===a||ib===a||ic===a)&&(ia===b||ib===b||ic===b))continue;
  const A=ia*3,B=ib*3,C=ic*3,ax=P[A],ay=P[A+1],az=P[A+2],bx=P[B],by=P[B+1],bz=P[B+2],cx=P[C],cy=P[C+1],cz=P[C+2],ux=bx-ax,uy=by-ay,uz=bz-az,vx=cx-ax,vy=cy-ay,vz=cz-az,n0=uy*vz-uz*vy,n1=uz*vx-ux*vz,n2=ux*vy-uy*vx;
  let x0=ax,y0=ay,z0=az,x1=bx,y1=by,z1=bz,x2=cx,y2=cy,z2=cz;if(ia===v){x0=x;y0=y;z0=z;}if(ib===v){x1=x;y1=y;z1=z;}if(ic===v){x2=x;y2=y;z2=z;}const sx=x1-x0,sy=y1-y0,sz=z1-z0,wx=x2-x0,wy=y2-y0,wz=z2-z0,nx=sy*wz-sz*wy,ny=sz*wx-sx*wz,nz=sx*wy-sy*wx;
  // 先用開根號比，離門檻很近才用原本的 Math.hypot（最後一位可能不同）
  const s1=Math.sqrt(nx*nx+ny*ny+nz*nz),d=nx*n0+ny*n1+nz*n2,r=.25*Math.sqrt(n0*n0+n1*n1+n2*n2)*s1;if(s1>1.0000001e-14&&d>r*1.0000001)continue;if(s1<.9999999e-14||d<r*.9999999)return true;const l0=Math.hypot(n0,n1,n2),l1=Math.hypot(nx,ny,nz);if(l1<1e-14||d<.25*l0*l1)return true;}return false;}
function sp20QemLoop(J,max){const{P,Q,VF,ver,dead,alive,fv,target}=J,t0=max?performance.now():0,mark=J.mark||(J.mark=new Int32Array(J.nv)),o=new Float64Array(4),nb=new Int32Array(J.nv);let it=0,mk=J.mk||0,live=J.live;
 while(live>target&&J.hn){if(max&&(++it&31)===0&&performance.now()-t0>max){J.mk=mk;J.live=live;return;}const D=J.hd,c0=J.hc[0],a=D[0],b=D[1],va=D[2],vb=D[3];sp20Pop(J);if(dead[a]||dead[b]||ver[a]!==va||ver[b]!==vb)continue;const c=sp20Best(P,Q,a,b,o);if(c>c0+1e-12){sp20Push(J,c,a,b);continue;}
  const x=o[1],y=o[2],z=o[3],Fa=VF[a],Fb=VF[b];if(sp20Flip(P,fv,alive,Fa,a,a,b,x,y,z)||sp20Flip(P,fv,alive,Fb,b,a,b,x,y,z))continue;   // 這條邊先不收；端點之後有變（鄰邊收縮）會再放回來
  for(let u=0;u<Fb.length;u++){const f=Fb[u];if(!alive[f])continue;const q=f*3;if(fv[q]===a||fv[q+1]===a||fv[q+2]===a){alive[f]=0;live--;continue;}if(fv[q]===b)fv[q]=a;if(fv[q+1]===b)fv[q+1]=a;if(fv[q+2]===b)fv[q+2]=a;Fa.push(f);}
  P[a*3]=x;P[a*3+1]=y;P[a*3+2]=z;const qa=a*10,qb=b*10;for(let k=0;k<10;k++)Q[qa+k]+=Q[qb+k];dead[b]=1;VF[b]=null;ver[a]++;let w=0,n=0;mk++;
  for(let u=0;u<Fa.length;u++){const f=Fa[u];if(!alive[f])continue;Fa[w++]=f;const q=f*3;for(let k=0;k<3;k++){const v=fv[q+k];if(v!==a&&mark[v]!==mk){mark[v]=mk;nb[n++]=v;}}}Fa.length=w;
  for(let u=0;u<n;u++){const v=nb[u];if(!dead[v])sp20Push(J,sp20Best(P,Q,a,v,o),a,v);}}
 J.mk=mk;J.live=live;J.st=5;}
function sp20QemOut(J){const{geo,nt,fv,alive,P,flat}=J;let m=0;for(let f=0;f<nt;f++)if(alive[f])m++;const T=new Int32Array(m);m=0;for(let f=0;f<nt;f++)if(alive[f])T[m++]=f;m*=3;const out=new THREE.BufferGeometry();
 for(const k in geo.attributes){const A=geo.attributes[k],sz=A.itemSize,src=A.array,arr=new Float32Array(m*sz);let o=0;for(let u=0;u<T.length;u++)for(let v=0;v<3;v++){const i=T[u]*3+v;if(k==='position'){const q=fv[i]*3;arr[o]=P[q];arr[o+1]=P[q+1];arr[o+2]=P[q+2];}else for(let j=0;j<sz;j++)arr[o+j]=src[i*sz+j];o+=sz;}out.setAttribute(k,new THREE.BufferAttribute(arr,sz));}
 if(flat&&out.attributes.normal){const P2=out.attributes.position.array,N2=out.attributes.normal.array;for(let i=0;i<m;i+=3){const a=i*3,b=a+3,c=a+6,ux=P2[b]-P2[a],uy=P2[b+1]-P2[a+1],uz=P2[b+2]-P2[a+2],vx=P2[c]-P2[a],vy=P2[c+1]-P2[a+1],vz=P2[c+2]-P2[a+2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;for(let k=0;k<3;k++){N2[a+k*3]=nx;N2[a+k*3+1]=ny;N2[a+k*3+2]=nz;}}}
 out.computeBoundingSphere();out.userData.shared=true;return out;}
const sp20Do=J=>{while(!J.step());return J.out;};
// 先做好的簡化外形（鍵：原幾何 → 目標數）；拿走就不留。街景裡停的車用 430／70，車流的遠景用 300／60：同一串收縮的前後兩站，做前面那個時順便把後面的也做好
const SP20_Q=new WeakMap(),SP20_QN={430:300,70:60};
function sp20QemPut(g,t,o){let m=SP20_Q.get(g);if(!m)SP20_Q.set(g,m=new Map());m.set(t,o);}
function sp20QemGet(g,t,f){const m=f===true&&SP20_Q.get(g),o=m&&m.get(t);if(o)m.delete(t);return o||null;}
function sp20QemNew(g,t,f){const n=f===true&&SP20_QN[t],J=sp20QemJob(g,t,f,n?[n]:null),st=J.step;J.step=max=>{if(!st(max))return false;for(const[q,o]of J.extra||[])sp20QemPut(g,q,o);return true;};return J;}
{SP20.old.qem=c161Qem;SP20.old.dec=c161Dec;if(SP20.on){c161Qem=function(g,t,f){return sp20QemGet(g,t,f)||sp20Do(sp20QemNew(g,t,f));};c161Dec=function(g,t,f,first){return sp20Do(sp20DecJob(g,t,f,first));};}}
/* ---------- 車身、濕路倒影用的街景帶（[1.9-REF] r19Bake）：同一套算法、同樣先後（加總的順序不同，最後一位就會不同）。
   省在：路的位置和方向先存成陣列、切三角形用自己的堆疊（不用 21 個參數的遞迴）、離路太遠或太高的一開始就不算顏色、同一點只查一次里程 ---------- */
const SP20_BK={S:new Float64Array(16*64)};
function sp20Near(){const N=pts.length;let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<N;i+=4){const p=pts[i];if(p.x<x0)x0=p.x;if(p.x>x1)x1=p.x;if(p.z<z0)z0=p.z;if(p.z>z1)z1=p.z;}
 x0-=52;z0-=52;x1+=52;z1+=52;let c=4;while((x1-x0)/c*(z1-z0)/c>1e6)c*=1.4;const nx=Math.ceil((x1-x0)/c),nz=Math.ceil((z1-z0)/c),G=new Int32Array(nx*nz).fill(-1),B=new Float32Array(nx*nz).fill(1e9),R=Math.ceil(48/c),st=Math.max(1,Math.round(c/2));
 for(let i=0;i<N;i+=st){const p=pts[i],a=(p.x-x0)/c,b=(p.z-z0)/c,ia=a|0,ib=b|0,v0=Math.max(0,ia-R),v1=Math.min(nx-1,ia+R),u1=Math.min(nz-1,ib+R);for(let u=Math.max(0,ib-R);u<=u1;u++){const dz=u+.5-b,dz2=dz*dz;let k=u*nx+v0;for(let v=v0;v<=v1;v++,k++){const dx=v+.5-a,q=dx*dx+dz2;if(q<B[k]){B[k]=q;G[k]=i;}}}}
 const f=(x,z)=>{const a=(x-x0)/c|0,b=(z-z0)/c|0;return a<0||b<0||a>=nx||b>=nz?-1:G[b*nx+a];};f.x0=x0;f.z0=z0;f.c=c;f.nx=nx;f.nz=nz;f.G=G;return f;}
function sp20Bake(){const t0=performance.now(),R=REF19,N=pts.length,H=R.H;R.wid=world.id;R.key=TOD.key;R.n=N;R.at=new Map();
 const n=N*H*2,A=new Float32Array(n*4),E=new Float32Array(n*4),near=R.near=sp20Near(),DW=9,YV=1.1,gx0=near.x0,gz0=near.z0,gc=near.c,gnx=near.nx,gnz=near.nz,GG=near.G;let tri=0,spl=0;
 const X=new Float64Array(N),Y=new Float64Array(N),Z=new Float64Array(N),SN=new Float64Array(N),CS=new Float64Array(N);for(let i=0;i<N;i++){const p=pts[i];X[i]=p.x;Y[i]=p.y;Z[i]=p.z;SN[i]=Math.sin(p.h);CS[i]=Math.cos(p.h);}
 // 一小塊面積 ar（投影到路旁那面牆）；i0＝最近的里程、ad＝離路多遠、yy＝牆上的高度（都先算好了）
 const put=(i0,s,d,ad,k,yy,ar,r,g,b,er,eg,eb)=>{const a=ar*k*k,w=a*k*k,sd=d>0?0:H,sf=s-.5,i=Math.floor(sf),j=Math.floor(yy),u=sf-i,v=yy-j;spl++;const rw=r*w,gw=g*w,bw=b*w,lit=er!==0||eg!==0||eb!==0,i0k=i>=0&&i<N,i1k=i>=-1&&i<N-1,u0=1-u,v0=1-v;
  if(j>=0&&j<H){let q=((sd+j)*N+i)*4;if(i0k){const f=u0*v0;A[q]+=rw*f;A[q+1]+=gw*f;A[q+2]+=bw*f;A[q+3]+=w*f;E[q+3]+=a*f;if(lit){E[q]+=er*w*f;E[q+1]+=eg*w*f;E[q+2]+=eb*w*f;}}if(i1k){q+=4;const f=u*v0;A[q]+=rw*f;A[q+1]+=gw*f;A[q+2]+=bw*f;A[q+3]+=w*f;E[q+3]+=a*f;if(lit){E[q]+=er*w*f;E[q+1]+=eg*w*f;E[q+2]+=eb*w*f;}}}
  if(j>=-1&&j<H-1){let q=((sd+j+1)*N+i)*4;if(i0k){const f=u0*v;A[q]+=rw*f;A[q+1]+=gw*f;A[q+2]+=bw*f;A[q+3]+=w*f;E[q+3]+=a*f;if(lit){E[q]+=er*w*f;E[q+1]+=eg*w*f;E[q+2]+=eb*w*f;}}if(i1k){q+=4;const f=u*v;A[q]+=rw*f;A[q+1]+=gw*f;A[q+2]+=bw*f;A[q+3]+=w*f;E[q+3]+=a*f;if(lit){E[q]+=er*w*f;E[q+1]+=eg*w*f;E[q+2]+=eb*w*f;}}}};
 const S=SP20_BK.S,NB=Math.ceil(N/16)+1,GB=new Float32Array(NB*8);let SP=2.2,cr=0,cg=0,cb=0,m1=null,m2=null;
 const px=(t,u,v)=>{const S=t.S;let a=u-Math.trunc(u)+1,b=v-Math.trunc(v)+1;a-=Math.floor(a);b-=Math.floor(b);const vv=b*S|0;return((t.fy?S-1-vv:vv)*S+(a*S|0))*4;};   // ＝((u%1)+1)%1，不用很慢的浮點取餘數
 // 切成小塊、一塊一塊放進牆上（S 的前 16 格＝要切的三角形）；堆疊順序＝原本遞迴的順序。顏色等到真的有一塊要放才算（col）
 const walk=(col)=>{let sp=1,ok=false;S[15]=0;
  while(sp>0){const o=--sp*16,x0=S[o],y0=S[o+1],z0=S[o+2],x1=S[o+3],y1=S[o+4],z1=S[o+5],x2=S[o+6],y2=S[o+7],z2=S[o+8],lv=S[o+15];
   const e=Math.max(Math.abs(x0-x1)+Math.abs(y0-y1)+Math.abs(z0-z1),Math.abs(x1-x2)+Math.abs(y1-y2)+Math.abs(z1-z2),Math.abs(x2-x0)+Math.abs(y2-y0)+Math.abs(z2-z0)),x=(x0+x1+x2)/3,z=(z0+z1+z2)/3,ga=(x-gx0)/gc|0,gb=(z-gz0)/gc|0,i0=ga<0||gb<0||ga>=gnx||gb>=gnz?-1:GG[gb*gnx+ga];
   if(e<30){if(i0<0)continue;if(e>1.5){const q=(x-X[i0])*CS[i0]-(z-Z[i0])*SN[i0];if(q>30+e*.6||q<-30-e*.6)continue;}}   // 離路太遠的不用切
   if(e>SP&&lv<5){const u0=S[o+9],v0=S[o+10],u1=S[o+11],v1=S[o+12],u2=S[o+13],v2=S[o+14],xa=(x0+x1)/2,ya=(y0+y1)/2,za=(z0+z1)/2,ua=(u0+u1)/2,va=(v0+v1)/2,xb=(x1+x2)/2,yb=(y1+y2)/2,zb=(z1+z2)/2,ub=(u1+u2)/2,vb=(v1+v2)/2,xc=(x2+x0)/2,yc=(y2+y0)/2,zc=(z2+z0)/2,uc=(u2+u0)/2,vc=(v2+v0)/2,l=lv+1;let q=o;
    S[q]=xa;S[q+1]=ya;S[q+2]=za;S[q+3]=xb;S[q+4]=yb;S[q+5]=zb;S[q+6]=xc;S[q+7]=yc;S[q+8]=zc;S[q+9]=ua;S[q+10]=va;S[q+11]=ub;S[q+12]=vb;S[q+13]=uc;S[q+14]=vc;S[q+15]=l;q+=16;
    S[q]=xc;S[q+1]=yc;S[q+2]=zc;S[q+3]=xb;S[q+4]=yb;S[q+5]=zb;S[q+6]=x2;S[q+7]=y2;S[q+8]=z2;S[q+9]=uc;S[q+10]=vc;S[q+11]=ub;S[q+12]=vb;S[q+13]=u2;S[q+14]=v2;S[q+15]=l;q+=16;
    S[q]=xa;S[q+1]=ya;S[q+2]=za;S[q+3]=x1;S[q+4]=y1;S[q+5]=z1;S[q+6]=xb;S[q+7]=yb;S[q+8]=zb;S[q+9]=ua;S[q+10]=va;S[q+11]=u1;S[q+12]=v1;S[q+13]=ub;S[q+14]=vb;S[q+15]=l;q+=16;
    S[q]=x0;S[q+1]=y0;S[q+2]=z0;S[q+3]=xa;S[q+4]=ya;S[q+5]=za;S[q+6]=xc;S[q+7]=yc;S[q+8]=zc;S[q+9]=u0;S[q+10]=v0;S[q+11]=ua;S[q+12]=va;S[q+13]=uc;S[q+14]=vc;S[q+15]=l;sp+=4;continue;}
   if(i0<0)continue;const y=(y0+y1+y2)/3,ax=(y1-y0)*(z2-z0)-(z1-z0)*(y2-y0),az=(x1-x0)*(y2-y0)-(y1-y0)*(x2-x0),fx=SN[i0],fz=CS[i0],nl=Math.abs(ax*fz-az*fx)*.5;if(nl<.0004)continue;
   const qx=x-X[i0],qz=z-Z[i0],d=qx*fz-qz*fx,ad=Math.abs(d);if(ad<4.2||ad>30)continue;const k=DW/ad,yy=YV+(y-Y[i0]-YV)*k-.5;if(yy<-.5||yy>H-.5)continue;
   if(!ok){ok=true;if(col)col();}let r=cr,g=cg,b=cb,er=0,eg=0,eb=0;if(m1||m2){const u=(S[o+9]+S[o+11]+S[o+13])/3,v=(S[o+10]+S[o+12]+S[o+14])/3;if(m1){const k2=px(m1,u,v),c=m1.o;if(c[k2+3]<.3)continue;r*=c[k2];g*=c[k2+1];b*=c[k2+2];}if(m2){const k2=px(m2,u,v),c=m2.o;er=c[k2];eg=c[k2+1];eb=c[k2+2];}}
   put(i0,i0+qx*fx+qz*fz,d,ad,k,yy,nl*.8,r,g,b,er,eg,eb);}};
 const MM=new THREE.Matrix4();
 world.updateMatrixWorld();world.traverse(o=>{if(!o.isMesh||!o.geometry||!o.visible||o===VISG.mesh)return;const m=Array.isArray(o.material)?o.material[0]:o.material,g=o.geometry,PA=g.attributes.position;if(!m||m.transparent||m.isShaderMaterial||!PA||m===MAT.mark)return;
  const C=m.vertexColors&&g.attributes.color,U=g.attributes.uv,mc=m.color||{r:1,g:1,b:1},few=(g.index?g.index.count:PA.count)<600&&!o.isInstancedMesh;m1=m.map&&U?r19Atlas(m.map,few):null;
  if(o.isInstancedMesh){   // 樹：外形當成橢圓，顏色取平均
   if(!(m===MAT.tree||m===MAT.birch||o.userData.s2t||o.userData.r2t))return;if(!g.boundingBox)g.computeBoundingBox();const bb=g.boundingBox,h=bb.max.y-bb.min.y,w=(bb.max.x-bb.min.x)*.8;if(h<1.5)return;let r=0,gg=0,b=0,c=0;const st=Math.max(1,PA.count/64|0);
   for(let i=0;i<PA.count;i+=st){let k=1,q=1,e=1;if(m1){const a=px(m1,U.getX(i),U.getY(i));if(m1.o[a+3]<.3)continue;k=m1.o[a];q=m1.o[a+1];e=m1.o[a+2];}r+=k*(C?C.getX(i):1);gg+=q*(C?C.getY(i):1);b+=e*(C?C.getZ(i):1);c++;}
   if(!c)return;r*=mc.r/c;gg*=mc.g/c;b*=mc.b/c;for(let i=0;i<o.count;i++){o.getMatrixAt(i,MM);const e=MM.elements,sy=Math.hypot(e[4],e[5],e[6]),sx=Math.hypot(e[0],e[1],e[2]);if(sy<.05)continue;const hh=h*sy,ww=Math.min(8,w*sx),i0=near(e[12],e[14]);if(i0<0)continue;const fx=SN[i0],fz=CS[i0],ad=Math.abs((e[12]-X[i0])*fz-(e[14]-Z[i0])*fx);if(ad<4.2||ad>30)continue;const pk=Math.min(1,DW/ad),ny=Math.max(2,Math.min(14,Math.ceil(hh*pk))),nx=Math.max(1,Math.ceil(ww*pk));
    for(let j=0;j<ny;j++){const f=(j+.5)/ny,hw=f<.2?.25:Math.sqrt(Math.max(0,1-Math.pow((f-.55)/.5,2))),y=e[13]+f*hh;for(let q=0;q<nx;q++){const a=((q+.5)/nx-.5)*2;if(Math.abs(a)>hw)continue;const l=a*ww/2,x=e[12]+fx*l,z=e[14]+fz*l,j0=near(x,z);if(j0<0)continue;const f1=SN[j0],f2=CS[j0],qx=x-X[j0],qz=z-Z[j0],d=qx*f2-qz*f1,a2=Math.abs(d);if(a2<4.2||a2>30)continue;const k=DW/a2,yy=YV+(y-Y[j0]-YV)*k-.5;if(yy<-.5||yy>H-.5)continue;put(j0,j0+qx*f1+qz*f2,d,a2,k,yy,hh/ny*ww/nx*.9,r,gg,b,0,0,0);}}}return;}
  const ter=m===MAT.terrain,road=m===MAT.road||m===MAT.roadGloss||m===MAT.roadWet,I=g.index,cnt=I?I.count:PA.count,e=o.matrixWorld.elements;m2=m.emissiveMap&&U&&!few?r19Atlas(m.emissiveMap):null;if(PA.data)return;
  const PP=PA.array,ix=I&&I.array,ua=U&&U.array,q=C&&C.array,z=C?C.itemSize:0,e0=e[0],e1=e[1],e2=e[2],e4=e[4],e5=e[5],e6=e[6],e8=e[8],e9=e[9],e10=e[10],e12=e[12],e13=e[13],e14=e[14],mr=mc.r,mg=mc.g,mb=mc.b;if(ter)m1=null;
  let a=0,b=0,c=0;const col=()=>{cr=mr;cg=mg;cb=mb;if(q){cr*=(q[a*z]+q[b*z]+q[c*z])/3;cg*=(q[a*z+1]+q[b*z+1]+q[c*z+1])/3;cb*=(q[a*z+2]+q[b*z+2]+q[c*z+2])/3;}};
  const st=(ter?2:1)*3;SP=ter?6:2.2;for(let i=0;i<cnt;i+=st){a=ix?ix[i]:i;b=ix?ix[i+1]:i+1;c=ix?ix[i+2]:i+2;tri++;
   if(road&&tri%3)continue;   // 路面只取三分之一的顏色
   {const j=a*3,x=PP[j],y=PP[j+1],w=PP[j+2];S[0]=e0*x+e4*y+e8*w+e12;S[1]=e1*x+e5*y+e9*w+e13;S[2]=e2*x+e6*y+e10*w+e14;}
   if((road||ter)&&tri%3===0){const i0=near(S[0],S[2]);if(i0>=0){col();const G=(i0>>4)*8+(road?0:4);GB[G]+=cr;GB[G+1]+=cg;GB[G+2]+=cb;GB[G+3]++;}}if(road)continue;
   {const j=b*3,x=PP[j],y=PP[j+1],w=PP[j+2];S[3]=e0*x+e4*y+e8*w+e12;S[4]=e1*x+e5*y+e9*w+e13;S[5]=e2*x+e6*y+e10*w+e14;}{const j=c*3,x=PP[j],y=PP[j+1],w=PP[j+2];S[6]=e0*x+e4*y+e8*w+e12;S[7]=e1*x+e5*y+e9*w+e13;S[8]=e2*x+e6*y+e10*w+e14;}
   if(ua){S[9]=ua[a*2];S[10]=ua[a*2+1];S[11]=ua[b*2];S[12]=ua[b*2+1];S[13]=ua[c*2];S[14]=ua[c*2+1];}walk(col);}});
 R.xw=r19Cross(near);
 // 隧道：兩側、上方都是牆
 R.tun=null;const Tn=L.tunnel;if(Tn&&Tn.s0!=null)R.tun=[Tn.s0,Tn.s1];else{const r=(L.rules||[]).find(x=>x.k==='tunnel');if(r)R.tun=[r.s,r.s+r.len];}
 if(R.tun)for(let i=Math.max(0,Math.ceil(R.tun[0]));i<Math.min(N,R.tun[1]);i++)for(let j=0;j<H*2;j++){const q=(j*N+i)*4,k=(j%H)<3?1:.55,l=Math.abs((i%12)-6)<1.2&&(j%H)>=4&&(j%H)<6?1:0;A[q]=.34*k;A[q+1]=.31*k;A[q+2]=.27*k;A[q+3]=1;E[q]=.16*k+l;E[q+1]=.14*k+l*.85;E[q+2]=.11*k+l*.6;E[q+3]=9;}
 for(let q=0;q<2;q++){let l=null;for(let pass=0;pass<2;pass++)for(let i=pass?NB-1:0;pass?i>=0:i<NB;pass?i--:i++){const o=i*8+q*4;if(GB[o+3]>0){if(GB[o+3]!==1){for(let k=0;k<3;k++)GB[o+k]/=GB[o+3];GB[o+3]=1;}l=o;}else if(l!=null){for(let k=0;k<3;k++)GB[o+k]=GB[l+k];if(pass)GB[o+3]=1;}else if(pass){GB[o]=.2;GB[o+1]=.22;GB[o+2]=q?.12:.2;}}}R.gb=GB;R.nb=NB;
 // 存成：顏色（線性、0–1）＋遮住的比例；發光另外一份
 const B=new Uint8Array(n*4),M=new Uint8Array(n*3);for(let q=0,o=0;q<n;q++,o+=4){const w=A[o+3];if(w<=1e-6)continue;for(let k=0;k<3;k++){B[o+k]=Math.min(255,Math.sqrt(A[o+k]/w)*255);const v=E[o+k];if(v!==0)M[q*3+k]=Math.min(255,Math.sqrt(Math.min(1,v/w))*255);}B[o+3]=255*(1-Math.exp(-1.6*E[o+3]));}
 if(SP20.on)sp20Upload(B,M);else r19Upload(B,M);R.at=R.cb=null;R.stat={ms:+(performance.now()-t0).toFixed(1),tri,spl,N};}
// 照光算成最後的顏色：上下抹開只算有東西的高度（空的加進去還是 0）
function sp20Upload(B,M){const R=REF19,H=R.H,N=R.n,W=R.W=Math.min(N,renderer.capabilities.maxTextureSize||4096),D=new Uint8Array(W*64*4),ei=TOD.key==='night'?1:TOD.key==='dusk'?.8:TOD.key==='dawn'?.5:.12,wet=ei>.7?3.2:1,cL=[0,0,0],cR=[0,0,0],col=new Float32Array(H*4),nz=new Int32Array(H),fr=Math.fround;
 for(let x=0;x<W;x++){const p=pts[x];if(!(x&3)){const lx=Math.cos(p.h),lz=-Math.sin(p.h);r19Light(cL,-lx,-lz);r19Light(cR,lx,lz);}
  for(let sd=0;sd<2;sd++){const c=sd?cR:cL,c0=c[0],c1=c[1],c2=c[2];let any=0;for(let j=0;j<H;j++){const q=(sd*H+j)*N+x,o=q*4,m=q*3,a=B[o+3]/255;if(!a)continue;nz[any++]=j;const t=((sd*H+j)*W+x)*4,g=j<1?.7:1,z=j*4;
     let al=B[o]/255,em=M[m]/255,l=al*al*c0,e=em*em*ei;col[z]=(l+e*wet)*a;D[t]=Math.min(255,Math.sqrt((l*g+e)*a)*255);al=B[o+1]/255;em=M[m+1]/255;l=al*al*c1;e=em*em*ei;col[z+1]=(l+e*wet)*a;D[t+1]=Math.min(255,Math.sqrt((l*g+e)*a)*255);al=B[o+2]/255;em=M[m+2]/255;l=al*al*c2;e=em*em*ei;col[z+2]=(l+e*wet)*a;D[t+2]=Math.min(255,Math.sqrt((l*g+e)*a)*255);col[z+3]=a;D[t+3]=a*255;}
   if(any)for(let j=0;j<H;j++){let r=0,g=0,b=0,a=0;const G=j*H;for(let u=0;u<any;u++){const k=nz[u],f=R19_G[G+k],z=k*4;r=fr(r+col[z]*f);g=fr(g+col[z+1]*f);b=fr(b+col[z+2]*f);a=fr(a+col[z+3]*f);}const t=((32+sd*H+j)*W+x)*4;D[t]=Math.min(255,Math.sqrt(r)*255);D[t+1]=Math.min(255,Math.sqrt(g)*255);D[t+2]=Math.min(255,Math.sqrt(b)*255);D[t+3]=a*255;}}}
 if(R.tex)R.tex.dispose();const t=R.tex=visNoRand(()=>new THREE.DataTexture(D,W,64,THREE.RGBAFormat));t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.needsUpdate=true;R19_U.r19T.value=t;R.lum=r19Lum()||1;R.ups++;R.mb=+(W*64*4*1.34/1048576).toFixed(2);}
/* ---------- 撞擊外觀的事先準備（[1.6.1-CRASH] c161Prep：開始關卡時算車殼要怎麼凹）：同樣的切法、同樣的順序，頂點用編號查、不用一串字當鍵 ---------- */
// 頂點照 0.05 mm 取整數後編號
function sp20Vid(O,n){const id=new Int32Array(n);let c=16;while(c<n*2)c*=2;const m=c-1,H=new Int32Array(c).fill(-1),Q=new Int32Array(n*3);let nv=0;for(let i=0;i<n;i++){const x=Math.round(O[i*3]*2e4)|0,y=Math.round(O[i*3+1]*2e4)|0,z=Math.round(O[i*3+2]*2e4)|0;let q=Math.imul(x^Math.imul(y,-1640531527)^Math.imul(z,-2048144777),-2048144789);q=(q^q>>>15)&m;for(;;){const v=H[q];if(v<0){H[q]=nv;Q[nv*3]=x;Q[nv*3+1]=y;Q[nv*3+2]=z;id[i]=nv++;break;}if(Q[v*3]===x&&Q[v*3+1]===y&&Q[v*3+2]===z){id[i]=v;break;}q=q+1&m;}}return{id,nv};}
// 邊（兩個編號，不分先後）→ 值；用完 clear
function sp20Edges(n){let c=64;while(c<n*2)c*=2;let m=c-1,K=new Float64Array(c),V=new Int32Array(c).fill(-1);const key=(a,b)=>a<b?a*4194304+b:b*4194304+a;const E={size:0,get(a,b){const k=key(a,b);let q=sp20Hi(k)&m;for(;;){const v=V[q];if(v<0)return -1;if(K[q]===k)return v;q=q+1&m;}},
  add(a,b,v){if(E.size*2>m){const K0=K,V0=V;c*=2;m=c-1;K=new Float64Array(c);V=new Int32Array(c).fill(-1);for(let i=0;i<V0.length;i++)if(V0[i]>=0){let q=sp20Hi(K0[i])&m;while(V[q]>=0)q=q+1&m;K[q]=K0[i];V[q]=V0[i];}}const k=key(a,b);let q=sp20Hi(k)&m;for(;;){if(V[q]<0){V[q]=v;K[q]=k;E.size++;return true;}if(K[q]===k)return false;q=q+1&m;}},clear(){V.fill(-1);E.size=0;}};return E;}
// 1→2、1→3、1→4 的切法（0–2＝原本的角、3–5＝三邊中點），照哪幾邊要切（位元 1、2、4）
const SP20_CUT=[[0,1,2],[0,3,2,3,1,2],[0,1,4,0,4,2],[0,3,4,3,1,4,0,4,2],[0,1,5,5,1,2],[0,3,5,3,1,2,3,2,5],[0,1,4,0,4,5,5,4,2],[0,3,5,3,1,4,5,4,2,3,4,5]].map(a=>Int32Array.from(a));
const SP20_BW=[[1,0,0],[0,1,0],[0,0,1],[.5,.5,0],[0,.5,.5],[.5,0,.5]];
function sp20Plan(g0,bb,zone,sd){const key=zone+'|'+sd,PL=C161.plans||(C161.plans=new WeakMap());let m=PL.get(g0);if(!m){m={};PL.set(g0,m);}if(m[key])return m[key];
 const A=g0.attributes.position;if(!A||g0.index||A.isInterleavedBufferAttribute||A.itemSize!==3||A.count%3)return m[key]=null;
 if(zone===1)return m[key]=sp20PlanR(g0,bb,sd);
 const O=A.array,T=A.count/3,P=c161Prm(bb,zone,sd),sg=zone===0?1:-1,ze=sg>0?P.zf:-P.zr,D=sp20Vid(O,T*3).id,cut=sp20Edges(4096);let nR=0,zm=Infinity,xm=Infinity;
 for(let t=0;t<T;t++){const i=t*3,o=t*9,cz=(O[o+2]+O[o+5]+O[o+8])/3,cx=(O[o]+O[o+3]+O[o+6])/3;if(sg*cz<ze-P.Lz-0.06||cx*sd<-0.18)continue;nR++;cut.add(D[i],D[i+1],1);cut.add(D[i+1],D[i+2],1);cut.add(D[i+2],D[i],1);
  for(let k=0;k<3;k++){zm=Math.min(zm,sg*O[o+k*3+2]);xm=Math.min(xm,sd*O[o+k*3]);}}
 if(!nR)return m[key]=null;
 // 被切的邊兩端都在撞擊區外框裡 → 其他三角形不用查
 const M=new Uint8Array(T);let N=0;for(let t=0;t<T;t++){const i=t*3,o=t*9;let c=0,e=0;for(let k=0;k<3;k++)if(sg*O[o+k*3+2]>=zm-1e-3&&sd*O[o+k*3]>=xm-1e-3)c++;if(c>=2)e=(cut.get(D[i],D[i+1])>=0?1:0)|(cut.get(D[i+1],D[i+2])>=0?2:0)|(cut.get(D[i+2],D[i])>=0?4:0);M[t]=e;N+=SP20_CUT[e].length;}
 const S=new Int32Array(N),W=new Float32Array(N*3);let j=0;for(let t=0;t<T;t++){const L=SP20_CUT[M[t]];for(let u=0;u<L.length;u++,j++){const w=SP20_BW[L[u]];S[j]=t;W[j*3]=w[0];W[j*3+1]=w[1];W[j*3+2]=w[2];}}
 const pos=new Float32Array(N*3),NA=g0.attributes.normal,nor=NA?new Float32Array(N*3):null;c161Interp(O,3,S,W,pos);if(NA){c161Interp(NA.array,3,S,W,nor);c161Norm(nor);}
 return m[key]={src:S,w:W,n:N,added:(N-A.count)/3,nR,rest:{pos,nor}};}
function sp20PlanR(g0,bb,sd){const O=g0.attributes.position.array,T=O.length/9,P=c161Prm(bb,1,sd),zb=-P.zr-P.Lz,X=[],Y=[],Z=[];   // X＝左右、Y＝高；Z＝往車尾的距離
 let V=new Int32Array(T*3),S=new Int32Array(T),W=new Float64Array(T*9);{const H=sp20Hash(T*3),q=v=>Math.round(v*2e4)+65536;for(let i=0;i<T*3;i++){const x=O[i*3],z=O[i*3+2],k=(q(x)*131072+q(O[i*3+1]))*131072+q(z);let h=sp20Hi(k)&H.m;for(;;){const v=H.V[h];if(v<0){H.V[h]=V[i]=X.length;H.K[h]=k;X.push(x);Y.push(O[i*3+1]);Z.push(-z);break;}if(H.K[h]===k){V[i]=v;break;}h=h+1&H.m;}}}
 for(let t=0;t<T;t++){S[t]=t;W[t*9]=W[t*9+4]=W[t*9+8]=1;}
 const cut=sp20Edges(4096),add=(a,b)=>{if(cut.add(a,b,X.length)){X.push((X[a]+X[b])/2);Y.push((Y[a]+Y[b])/2);Z.push((Z[a]+Z[b])/2);}},len=(a,b)=>Math.sqrt((X[a]-X[b])**2+(Y[a]-Y[b])**2+(Z[a]-Z[b])**2);
 const split=()=>{const n=S.length,M=new Uint8Array(n),I=new Int32Array(n*3);let N=0;for(let t=0;t<n;t++){const o=t*3,a=V[o],b=V[o+1],c=V[o+2];let e=0;const ab=cut.get(a,b),bc=cut.get(b,c),ca=cut.get(c,a);if(ab>=0)e|=1;if(bc>=0)e|=2;if(ca>=0)e|=4;I[o]=ab;I[o+1]=bc;I[o+2]=ca;M[t]=e;N+=SP20_CUT[e].length;}
  const V2=new Int32Array(N),S2=new Int32Array(N/3),W2=new Float64Array(N*3);let j=0;for(let t=0;t<n;t++){const L=SP20_CUT[M[t]],o=t*3,w=t*9;for(let u=0;u<L.length;u++,j++){const q=L[u],d=j*3;if(q<3){V2[j]=V[o+q];W2[d]=W[w+q*3];W2[d+1]=W[w+q*3+1];W2[d+2]=W[w+q*3+2];}else{const p=w+(q-3)*3,r=w+((q-2)%3)*3;V2[j]=I[o+q-3];W2[d]=(W[p]+W[r])/2;W2[d+1]=(W[p+1]+W[r+1])/2;W2[d+2]=(W[p+2]+W[r+2])/2;}if(u%3===0)S2[j/3]=S[t];}}
  V=V2;S=S2;W=W2;cut.clear();};
 for(let r=0;r<4;r++){for(let i=0;i<V.length;i+=3){const v0=V[i],v1=V[i+1],v2=V[i+2];if(Math.max(Z[v0],Z[v1],Z[v2])<=zb+0.02)continue;const l=len(v0,v1),m=len(v1,v2),n=len(v2,v0),h=(l+m+n)/2,th=2*Math.sqrt(Math.max(0,h*(h-l)*(h-m)*(h-n)))<0.05*Math.max(l,m,n),w=th?0.45:0.8,lz=th?0.25:0.5;   // 高不到 5 cm 的細長三角形
   for(let k=0;k<3;k++){const a=V[i+k],b=V[i+(k+1)%3];if(Math.max(Z[a],Z[b])>zb+0.02&&(Math.abs(Z[a]-Z[b])>lz||Math.abs(X[a]-X[b])>w))add(a,b);}}if(!cut.size)break;split();}
 let nR=0;for(let i=0;i<V.length;i+=3){const a=V[i],b=V[i+1],c=V[i+2];if((Z[a]+Z[b]+Z[c])/3<zb-0.06||(X[a]+X[b]+X[c])/3*sd<-0.18)continue;nR++;add(a,b);add(b,c);add(c,a);}
 if(!nR)return null;split();
 const N=V.length,src=new Int32Array(N);for(let j=0;j<N;j++)src[j]=S[(j/3)|0];const w=Float32Array.from(W),pos=new Float32Array(N*3),NA=g0.attributes.normal,nor=NA?new Float32Array(N*3):null;
 c161Interp(O,3,src,w,pos);if(NA){c161Interp(NA.array,3,src,w,nor);c161Norm(nor);}return{src,w,n:N,added:N/3-T,nR,rest:{pos,nor}};}
// 位移場：不在撞擊區的頂點先跳過；位置和法線都一樣的頂點只算一次
function sp20Field(p,zone,bb,g,sd){const P=c161Prm(bb,zone,sd),R=c161Rest(p,g||p.o.geometry),key=R.pos,ck=zone+'|'+(zone<2||zone>=4?P.sd:P.zc.toFixed(2))+'|'+bb.max.z.toFixed(3);
 const store=(zone<2||zone>=4)?C161.cache:(C161.sideC||(C161.sideC=new Map()));let m=store.get(key);if(!m){m={};store.set(key,m);}if(m[ck])return m[ck];
 const O=R.pos,NO=R.nor,n=O.length/3,E=0.008,end=zone<2||zone>=4,sg=end?(zone===0||zone===4?1:-1):zone===2?1:-1,z0=end?(sg>0?P.zf:-P.zr)-P.Lz:P.W2-P.Lx,L=end?P.Lz:P.Lx,off=end?2:0;let c=0;const I=new Int32Array(n);for(let i=0;i<n;i++)if(!((sg*O[i*3+off]-z0)/L<=0))I[c++]=i;
 let cap=16;while(cap<c*2)cap*=2;const mk=cap-1,H=new Int32Array(cap).fill(-1),F=new Float32Array(6),B=new Int32Array(F.buffer),id=new Int32Array(c),G=new Float32Array(c*3),J=new Float32Array(c*9),w=new Float32Array(c),X=new Int32Array(c);let k=0;
 for(let u=0;u<c;u++){const i=I[u],x=O[i*3],y=O[i*3+1],z=O[i*3+2],nx=NO?NO[i*3]:0,ny=NO?NO[i*3+1]:0,nz=NO?NO[i*3+2]:1;F[0]=x;F[1]=y;F[2]=z;F[3]=nx;F[4]=ny;F[5]=nz;let q=0;for(let e=0;e<6;e++)q=Math.imul(q^B[e],-1640531527)^q>>>13;q=(q^q>>>15)&mk;let hit=-1;
  for(;;){const v=H[q];if(v<0)break;const j=I[v];if(O[j*3]===x&&O[j*3+1]===y&&O[j*3+2]===z&&(!NO||NO[j*3]===nx&&NO[j*3+1]===ny&&NO[j*3+2]===nz)){hit=v;break;}q=q+1&mk;}
  if(hit>=0){const a=id[hit];if(a<0){id[u]=-1;continue;}for(let e=0;e<3;e++)G[k*3+e]=G[a*3+e];for(let e=0;e<9;e++)J[k*9+e]=J[a*9+e];w[k]=w[a];id[u]=k;X[k++]=i;continue;}
  H[q]=u;const kk=c161G(x,y,z,zone,P,_c161o,nx,ny,nz);if(kk<=0){id[u]=-1;continue;}const g0=_c161o[0],g1=_c161o[1],g2=_c161o[2],o=k*9;G[k*3]=g0;G[k*3+1]=g1;G[k*3+2]=g2;w[k]=kk;
  c161G(x+E,y,z,zone,P,_c161a,nx,ny,nz);J[o]=(_c161a[0]-g0)/E;J[o+1]=(_c161a[1]-g1)/E;J[o+2]=(_c161a[2]-g2)/E;c161G(x,y+E,z,zone,P,_c161a,nx,ny,nz);J[o+3]=(_c161a[0]-g0)/E;J[o+4]=(_c161a[1]-g1)/E;J[o+5]=(_c161a[2]-g2)/E;c161G(x,y,z+E,zone,P,_c161a,nx,ny,nz);J[o+6]=(_c161a[0]-g0)/E;J[o+7]=(_c161a[1]-g1)/E;J[o+8]=(_c161a[2]-g2)/E;id[u]=k;X[k++]=i;}
 return m[ck]={idx:X.slice(0,k),g:G.slice(0,k*3),J:J.slice(0,k*9),w:w.slice(0,k)};}
{SP20.old.plan=c161Plan;SP20.old.field=c161Field;if(SP20.on){c161Plan=sp20Plan;c161Field=sp20Field;}}
/* ---------- 可以中途停的工作：k＝名字。選單閒的時候一小步一小步做（sp20Idle）；真的要用時 sp20Run 從停的地方一次做完 ---------- */
SP20.gen={};SP20.max=0;   // max＝這一步最多做幾毫秒（0＝不限）
function sp20Gen(k,mk){return SP20.gen[k]||(SP20.gen[k]=mk());}
function sp20Run(k,mk){const g=sp20Gen(k,mk),m=SP20.max;SP20.max=0;try{let r;do r=g.next();while(!r.done);return r.value;}finally{SP20.max=m;delete SP20.gen[k];}}
/* 一種車：車殼（建、烘暗部、高畫質零件）→ 中、遠兩級簡化外形；tpl＝街景裡停的車也會用到 */
function*sp20CarG(type,tpl){const tp=CAR_SPECS[type]?type:'yaris';if(C161_SKIP(type))return;
 if(!CAR_PARTS[tp]&&tp!=='rs15'){if(tp==='kei'&&CAR161.keiN==null){c161KeiOldN();yield;}const q=SP20.pc={S:tp==='yaris'?'ref':CAR_SPECS[tp],P:null,b:null};const P=c161NR(()=>tp==='yaris'?buildRefSUV():buildCarGen(CAR_SPECS[tp]));q.P=P;yield;if(SP20.pc===q&&q.P===P){c161NR(()=>carBake(P,tp));q.b=P;yield;}}
 const Q=carParts(tp);if(!Q||!Q.c161||!CAR161.on)return;yield;
 const J=(g,t)=>c161NR(()=>sp20QemNew(g,t,true));
 if(tpl&&!CAR161.tpl[type+(hqOn()?1:0)]){for(const[g,t]of[[Q.body,430],[Q.glass,70],[Q.lamp,12],[Q.head,12]]){const m=SP20_Q.get(g);if(m&&m.get(t))continue;const j=J(g,t);while(!c161NR(()=>j.step(SP20.max)))yield;sp20QemPut(g,t,j.out);yield;}c161NR(()=>c161Tpl(type));yield;}
 if(!CAR161.lodOn||Q.c161.lod)return;const D=[],a=Q.c161;for(const[g,t,first]of[[Q.body,1900],[Q.glass,360,true],[Q.lamp,80],[Q.head,70]]){const j=c161NR(()=>sp20DecJob(g,t,false,first));while(!c161NR(()=>j.step(SP20.max)))yield;D.push(j.out);yield;}
 for(const[g,t]of[[Q.body,300],[Q.glass,60],[Q.lamp,16],[Q.head,14]]){const m=SP20_Q.get(g);if(m&&m.get(t))continue;const j=J(g,t);while(!c161NR(()=>j.step(SP20.max)))yield;sp20QemPut(g,t,j.out);yield;}
 if(!a.lod){a.lod=[null,{body:D[0],glass:D[1],lamp:D[2],head:D[3]},c161NR(()=>({body:c161Qem(Q.body,300,true),glass:c161Qem(Q.glass,60,true),lamp:c161Qem(Q.lamp,16,true),head:c161Qem(Q.head,14,true)}))];CAR161.stat.lodBuild++;}}
if(SP20.on){const _b=buildCarGen;buildCarGen=function(S){const q=SP20.pc;if(q&&q.P&&q.S===S&&S!==undefined){const P=q.P;q.P=null;return P;}return _b.apply(this,arguments);};
 const _r=buildRefSUV;buildRefSUV=function(){const q=SP20.pc;if(q&&q.P&&q.S==='ref'){const P=q.P;q.P=null;return P;}return _r.apply(this,arguments);};
 const _k=carBake;carBake=function(P,type){const q=SP20.pc;if(q&&q.b===P&&P){SP20.pc=null;return;}return _k.apply(this,arguments);};
 // 車流的 4 台（原本第一次按開始時一口氣建）：一台一台建；挑車種、顏色的亂數先後跟原本一樣
 const _t=buildTraffic;SP20.old.traffic=_t;buildTraffic=function(){SP20_E.tr=0;if(TR.built)return;sp20Run('traffic',sp20TrafficG);};
 const _n=gameNpcPool;gameNpcPool=function(){if(!SP20_E.busy)SP20_E.npc=0;return _n.apply(this,arguments);};
 const _h=hqCarApply;hqCarApply=function(){try{sp20Drop();}catch(e){sp20Log(e,'drop');}return _h.apply(this,arguments);};}
// 空檔先建好、還沒有哪一關用過的車：這時候改畫質（或自動判成高畫質）就整批丟掉，用到時再照新的畫質建 → 跟原本「第一次用到才建」一樣。
//   （用過的照原本：車流的車會換成新畫質，規則用的 4 台不換，1.9.1 就是這樣）
function sp20Drop(){const E=SP20_E;if(E.tr){for(const t of TR.cars)if(t.obj.parent)t.obj.parent.remove(t.obj);TR.cars.length=0;TR.built=false;TR.v21=TR.v22t=0;delete SP20.gen.traffic;E.tr=0;SP20.stat.drop=(SP20.stat.drop||0)+1;}
 if(E.npc){for(const o of GN.all)if(o&&o.parent)o.parent.remove(o);GN.all=[];GN.cars=[];GN.bike=GN.train=null;E.npc=0;}}
const SP20_E={tr:0,npc:0,busy:0};
function*sp20TrafficG(){const types=['kei','kei','yaris','prius','sienta','aqua','fit','freed','noah','serena','forester','hiace'];
 while(TR.cars.length<4){const i=TR.cars.length,type=types[Math.random()*types.length|0],col=TCOL[Math.random()*TCOL.length|0];yield*sp20CarG(type);
  const o=newCar(col,false,type);o.visible=false;o.rotation.order='YXZ';scene.add(o);const tl=o.userData.tl;
  TR.cars.push({obj:o,type,dir:i<2?1:-1,d:i<2?LANE:-LANE,half:o.userData.dims.len/2,active:false,s:0,v:0,vBase:0,wait:0,nextSlow:0,slowUntil:0,slowV:0,brake:false,tlBase:tl?tl.color.getHex():0x5a0c0c});yield;}TR.built=true;}
/* 草地貼圖（[1.9-GND] gndTexData、gndTexLow）：同一套算法、同一串亂數，分段算 */
function*sp20GndG(){const t0=performance.now(),S=512,n=S*S,W=S-1,R=rng(1909),o=new Uint8Array(n*4);
 const fbm=function*(f0,oct,g){const a=new Float32Array(n);let am=1;for(let k=0,f=f0;k<oct;k++,f*=2,am*=g){const L=new Float32Array(f*f);for(let i=0;i<L.length;i++)L[i]=R()-.5;const xi=new Int32Array(S),xj=new Int32Array(S),xt=new Float32Array(S);for(let i=0;i<S;i++){const p=i/S*f,q=Math.floor(p),t=p-q;xi[i]=q;xj[i]=(q+1)%f;xt[i]=t*t*(3-2*t);}
   for(let y=0,j=0;y<S;y++){const a0=xi[y]*f,b0=xj[y]*f,v=xt[y],v1=1-v;for(let x=0;x<S;x++,j++){const u=xt[x],c=xi[x],d=xj[x],p=L[a0+c],q=L[b0+c];a[j]+=am*((p+(L[a0+d]-p)*u)*v1+(q+(L[b0+d]-q)*u)*v);}if((y&127)===127)yield;}}return a;};
 const cl=new Float32Array(n),nz=yield*fbm(24,3,.6);
 for(let i=0,m=S*S/300|0;i<m;i++){const cx=R()*S,cy=R()*S,r=S*(.02+.055*R()*R()),h=.35+.65*R(),r2=Math.ceil(r*1.25),rr=r*r;for(let y=-r2;y<=r2;y++){const b=((cy+y)&W)*S,y2=y*y;for(let x=-r2;x<=r2;x++){const j=b+((cx+x)&W),d=(x*x+y2)/rr+nz[j]*1.1;if(d>=1)continue;const z=h*(1-(d<0?0:d))+.12*nz[j];if(z>cl[j])cl[j]=z;}}if(i%80===79)yield;}
 for(let j=0;j<n;j++)cl[j]+=nz[j]*.22;yield;
 const bl=new Float32Array(n),fl=yield*fbm(4,2,.5);for(let j=0;j<n;j++)bl[j]=.16+.2*cl[j];yield;
 for(let i=0,m=S*S/22|0;i<m;i++){let x=R()*S,y=R()*S;const j0=(y&W)*S+(x&W),a=.9+fl[j0]*3+(R()-.5)*1.5,l=S*(.012+.03*R()),dx=Math.cos(a),dy=Math.sin(a),b0=.1+.25*cl[j0]+.12*R(),b1=b0+.3+.4*R(),k=Math.ceil(l);for(let t=0;t<k;t++){const j=(y&W)*S+(x&W),v=b0+(b1-b0)*t/k;bl[j]=v;x+=dx+(t/k)*.25;y+=dy;if(x<0)x+=S;if(y<0)y+=S;}if(i%3000===2999)yield;}
 const mean=(a,k)=>{let s=0;for(let i=0;i<n;i++)s+=a[i];s/=n;for(let i=0;i<n;i++)a[i]=.5+(a[i]-s)*k;},c=v=>v<0?0:v>1?255:v*255+.5|0;mean(bl,1);mean(cl,.95);yield;
 const H=new Float64Array(n);for(let j=0;j<n;j++)H[j]=cl[j]+.22*bl[j];yield;
 for(let y=0,j=0;y<S;y++){const b=y*S,u=((y-3)&W)*S,d=((y+3)&W)*S;for(let x=0;x<S;x++,j++){o[j*4]=c(bl[j]);o[j*4+1]=c(cl[j]);o[j*4+2]=c(.5+(H[b+((x-3)&W)]-H[b+((x+3)&W)])*.8);o[j*4+3]=c(.5+(H[u+x]-H[d+x])*.8);}if((y&127)===127)yield;}
 const K=gndTexKit(128,77),F=[];for(const q of[[3,5,.55],[5,4,.62],[14,3,.7],[4,4,.55]]){F.push(K.fbm(...q));yield;}F.forEach(K.flat);const low=new Uint8Array(128*128*4);for(let j=0;j<low.length;j++)low[j]=c(F[j&3][j>>2]);yield;
 const mk=(d,S,f)=>{const t=new THREE.DataTexture(d,S,S,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=f;t.generateMipmaps=true;t.anisotropy=1;t.needsUpdate=true;return t;};
 const B=new Float32Array(1024);for(let j=0;j<128*128;j++)for(let e=0;e<4;e++)B[((j>>10)*16+((j&127)>>3))*4+e]+=low[j*4+e]/64;const T=mk(o,S,THREE.LinearMipmapLinearFilter),L2=mk(low,128,THREE.LinearMipmapNearestFilter);GND.low=B;GND.L.value=L2;GND.T.value=T;GND.texMs=+(performance.now()-t0).toFixed(1);}
{SP20.old.gndData=gndTexData;SP20.old.gndLow=gndTexLow;const _g=gndTex;if(SP20.on)gndTex=function(){if(GND.T.value)return;if(SP20.gen.gnd)sp20Run('gnd',sp20GndG);else _g();/* 還沒開始先做：一次做完時原本的寫法比較快，結果一樣 */};}
/* 撞擊外觀：玩家這台車的細分表、位移場（開始關卡時 c161Prep 會用到，算好會留著） */
function*sp20CrashG(){const c0=car;if(!car||!car.userData.body)return;const P=V21D.parts||v21dParts();if(!P||!P.length)return;const body=P.find(p=>p.kind==='body');if(!body)return;const nb=!body.g0.boundingBox,bb=c161BB(P);if(nb)body.g0.boundingBox=null;/* 開始關卡時才留著（跟原本一樣） */c161MemKey(body.g0);
 const ok=()=>car===c0&&C161.memG===body.g0;for(const sd of[1,-1]){const L=[];for(const zn of[0,1]){L[zn]=c161Plan(body.g0,bb,zn,sd);yield;if(!ok())return;}
  for(const p of P){const A=p.g0.attributes.position;if(!A||A.isInterleavedBufferAttribute||A.itemSize!==3)continue;for(const zn of[0,1,4,5]){if(p===body&&L[zn%4])continue;c161Field(p,zn,bb,p.g0,sd);yield;if(!ok())return;}}
  for(const zn of[0,1]){const q=L[zn];if(!q)continue;c161FieldRest(q.rest,zn,bb,sd);yield;if(!ok())return;c161FieldRest(q.rest,zn+4,bb,sd);yield;if(!ok())return;c161ScuffCand(q.rest.pos,bb,zn,sd);yield;if(!ok())return;}}}
/* ---------- 選單（和簡介頁）閒著時先做：一次最多 5 毫秒，做完讓一下；有人在點、在滑就停半秒；點了關卡就停（沒做完的部分，用到時從停的地方接著做） ---------- */
const SP20_I={on:SP20.on&&!window.__SP20_NOIDLE,t:0,tc:-1e9,st:'',ts:0,key:'',L:null,i:0,ms:0,n:0,big:0,err:0,log:[]};
function sp20Season(){try{return settings.season==='winter';}catch(e){return false;}}
// 要先做哪些：照用得到的機會排；跟這支手機的畫質、季節、車有關的，換了就重排
function sp20List(){const hq=hqOn(),w=sp20Season(),L=[],car=(t,tpl)=>L.push(['car '+t,()=>sp20Gen('car',()=>sp20CarG(t,tpl)),'car']);
 for(const t of['yaris','kei','aqua','prius'])car(t,true);L.push(['traffic',()=>{if(TR.built)return null;if(!TR.cars.length)SP20_E.tr=1;return sp20Gen('traffic',sp20TrafficG);},'traffic']);
 if(!w&&GND.on)L.push(['gnd',()=>GND.T.value?null:sp20Gen('gnd',sp20GndG),'gnd']);
 if(hq&&!w){L.push(['s2',()=>S2.tex?null:sp20Gen('s2',s2Tex0G),'s2']);if(BLD.F.tex)L.push(['bs2',()=>S2.bld||!S2.tex?null:sp20Gen('bs2',bldS2TexG),'bs2',()=>{S2.bld=1;}]);}
 if(w){L.push(['v25',()=>V25_TEX?null:sp20Gen('v25',v25TexG),'v25']);if(BLD.F.tex)L.push(['bv25',()=>!V25_TEX||V25_TEX.bld?null:sp20Gen('bv25',()=>bldV25TexG(V25_TEX)),'bv25']);}
 L.push(['shader',()=>sp20Gen('shader',sp20ShaderG),'shader'],['ask',()=>sp20Gen('ask',sp20AskG),'ask']);L.push(['crash',()=>sp20Gen('crash',sp20CrashG),'crash']);car('sienta');L.push(['npc',()=>{if(!GN.train){SP20_E.busy=1;try{gameNpcPool();SP20_E.npc=1;}finally{SP20_E.busy=0;}}return null;},'npc']);car('freed');return L;}
function sp20Step(){const I=SP20_I;const q=I.L[I.i];if(!q)return false;let g=null;const mr=Math.random;
 try{Math.random=I.R||(I.R=rng(20260));if(q[2]==='traffic')Math.random=mr;/* 挑車種、顏色照原本用一般的亂數 */SP20.max=4;g=q[1]();if(!g){I.i++;return true;}const r=g.next();if(r.done){delete SP20.gen[q[2]];if(q[3])q[3]();I.i++;I.n++;}}
 catch(e){delete SP20.gen[q[2]];SP20.pc=null;I.i++;I.err++;sp20Log(e,'idle '+q[0]);}finally{Math.random=mr;SP20.max=0;}return true;}
// 自動畫質測試正在量（會量慢）、省電模式（不要為了以後先燒電）、選車頁開著（正在轉車、換車）→ 先不做
function sp20Busy(){try{if(HQB.on||settings.lowpower==='on')return true;}catch(e){}const p=document.getElementById('gmCarPick');return !!p&&!p.hidden;}
function sp20Idle(){const I=SP20_I,now=performance.now();I.t=0;const next=d=>{I.t=setTimeout(sp20Idle,d);};if(!I.on)return;
 if(state!==I.st){I.st=state;I.ts=now;if(state!=='menu'&&SP20.gen.car)delete SP20.gen.car;}
 if((state!=='menu'&&state!=='brief')||document.hidden||PERF.lost||typeof LD20!=='undefined'&&LD20.job/* [2.0-LOAD] 正在蓋 */||window.__dojo&&window.__dojo.manual||sp20Busy()){I.ts=now;next(700);return;}
 const wait=state==='menu'?900:1600,ask=I.L&&I.L[I.i]&&I.L[I.i][0]==='ask';if(now-I.ts<wait||now-I.tc<(ask?1500:500)||ask&&now<I.ask){next(250);return;}
 const k=(hqOn()?1:0)+'|'+(sp20Season()?1:0)+'|'+(car&&car.userData.type)+'|'+(car?car.uuid:'');if(k!==I.key){I.key=k;for(const g of['car','crash'])delete SP20.gen[g];SP20.pc=null;I.L=sp20List();I.i=0;}
 if(I.i>=I.L.length){next(1500);return;}
 let more=true,t=now,d=0,t1=0;const nm=I.L[I.i][0];while(more&&d<5&&(!t1||I.L[I.i]&&I.L[I.i][0]!=='ask')){t1=1;more=sp20Step();const e=performance.now(),q=e-t;t=e;d=e-now;if(q>I.big){I.big=q;I.bigN=nm;}if(SP20.dbg.log)I.log.push([nm,+q.toFixed(1)]);}
 I.ms+=d;next(I.L[I.i]&&I.L[I.i][0]==='ask'?120:d>9?90:24);}
if(SP20_I.on){for(const e of['pointerdown','pointermove','touchstart','touchmove','wheel','keydown','scroll'])addEventListener(e,()=>{SP20_I.tc=performance.now();},{capture:true,passive:true});SP20_I.t=setTimeout(sp20Idle,2500);}
/* ---------- 著色器 ----------
   ① 編好的留著：原本換關時材質一釋放，著色器跟著刪掉，下一關又編同一支。改成留著（最多多留 SP20_SK 支，超過就刪最舊的）。
   ② 選單閒著時先把「幾乎每一關都要、選單卻還沒有」的送去編譯。先只送出、不問結果（問了才會卡住）。
      過一會兒（至少 1.5 秒沒有人碰螢幕）再一支一支問結果，問到的留著 → 點關卡時不用再問。
      用跟遊戲同一把鑰匙（customProgramCacheKey＋參數）的替身去送，遊戲的材質本身不動 → 畫面不變。
   KHR_parallel_shader_compile（問「編好了沒」不擋住）沒有用：iOS 上是不是真的不擋住，查不到可靠的說法。 */
const SP20_SK=48;SP20.sh={pre:0,keep:0,drop:0,n0:0};
function sp20Keep(){const P=renderer.info.programs;if(!P)return;for(const p of P)if(!p.sp20){p.sp20=1;p.usedTimes++;}
 // 只剩我們留著的（目前沒有材質在用）超過上限 → 刪最舊的
 const L=P.filter(p=>p.sp20&&p.usedTimes===1);SP20.sh.keep=L.length;if(L.length<=SP20_SK)return;L.sort((a,b)=>a.sp20-b.sp20||a.id-b.id);for(let i=0;i<L.length-SP20_SK;i++){const p=L[i],e=P.indexOf(p);if(e<0)continue;P[e]=P[P.length-1];P.pop();p.destroy();SP20.sh.drop++;}SP20.sh.keep=SP20_SK;}
if(SP20.on){const _d=disposeWorld;disposeWorld=function(){const had=!!world;try{if(had)sp20Keep();}catch(e){sp20Log(e,'keep');}return _d.apply(this,arguments);};}
const SP20_NU={seq:[],map:{}},SP20_ASK=[];
// 送一支去編譯：材質 m、怎麼畫 o（inst＝很多份、ic＝每份自己的顏色）
function sp20Send(m,o){const P=renderer.info.programs,n=P.length,ob={material:m,isMesh:true,isInstancedMesh:!!(o&&o.inst),instanceColor:o&&o.ic?{}:null,geometry:{attributes:m.vertexColors?{color:{itemSize:3}}:{}}},mr=Math.random;let g=null,q=null;
 P.push=function(p){q=p;g=p.getUniforms;p.getUniforms=()=>SP20_NU;return Array.prototype.push.call(this,p);};scene.traverse=f=>{f(ob);};
 try{Math.random=SP20_I.R||mr;renderer.compile(scene,camera);}finally{Math.random=mr;delete scene.traverse;delete P.push;if(q)q.getUniforms=g;}if(P.length>n&&q){SP20.sh.pre++;SP20_ASK.push(q);}}
// 替身：參數、掛勾都跟本尊一樣，但是自己的一份設定（不碰本尊）
function sp20Twin(m){const t=Object.create(m);t.userData=Object.assign({},m.userData);t._listeners=undefined;if(Object.prototype.hasOwnProperty.call(m,'customProgramCacheKey'))t.customProgramCacheKey=()=>m.customProgramCacheKey();return t;}
function*sp20ShaderG(){const D=THREE.DoubleSide,tx=visNoRand(()=>{const t=new THREE.DataTexture(new Uint8Array([255,255,255,255]),1,1,THREE.RGBAFormat);t.encoding=THREE.sRGBEncoding;return t;}),tl=visNoRand(()=>new THREE.DataTexture(new Uint8Array([255,255,255,255]),1,1,THREE.RGBAFormat));
 const La=o=>new THREE.MeshLambertMaterial(o),Ba=o=>new THREE.MeshBasicMaterial(o),A=[];
 for(const f of[()=>La({side:D}),()=>La({side:D,vertexColors:true}),()=>La({side:D,map:tx}),()=>La({side:D,map:tx,alphaTest:.35}),()=>Ba({map:tx,vertexColors:true}),()=>Ba({map:tl}),()=>Ba({map:tx,alphaTest:.3,side:D})])A.push([f]);
 A.push([()=>MAT.pole&&sp20Twin(MAT.pole),{inst:1}],[()=>sp20Twin(lbShMat()),{inst:1}],[()=>sp20Twin(rl19Mat())],[()=>sp20Twin(rl19LMat())],[()=>sp20Twin(flkWireMat())]);
 if(!sp20Season()){if(GND.on)A.push([()=>sp20Twin(gndPlaneMat())],[()=>sp20Twin(gndTuftMat()),{inst:1,ic:1}]);
  if(hqOn()&&S2.tex)A.push([()=>{const t=sp20Twin(s2Mat());if(BLD.F.tex&&BLD.F.fx&&t.userData.bld==null)bldPatch(t,'s2',1);return t;}],[()=>sp20Twin(s2TreeMat()),{inst:1,ic:1}]);}
 for(const[f,o]of A){let m=null;try{m=visNoRand(f);if(m)sp20Send(m,o);}catch(e){sp20Log(e,'shader');}yield;}}
// 一支一支問結果：編好了只要一來一回；有的平台要問了才真的去編（一支十幾毫秒）→ 只在沒有人碰螢幕的時候問，問一支隔一下
function*sp20AskG(){SP20_I.ask=performance.now()+1500;yield'ask';while(SP20_ASK.length){const p=SP20_ASK.shift();if(p.program)try{p.getUniforms();p.getAttributes();}catch(e){sp20Log(e,'ask');}yield'ask';}}
try{window.__dojo.sp20={SP20,I:SP20_I,qem:sp20QemJob,dec:sp20DecJob,run:sp20Do,idle:()=>{let n=0;SP20_I.L=sp20List();SP20_I.i=0;while(sp20Step()&&n++<1e5);return n;}};}catch(e){}
/* ===== [2.0-SPEED] end ===== */
