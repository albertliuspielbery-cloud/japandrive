/* ---------- 地形：右側是山、左側是溪谷，峠頂和山下是平的；路邊 10 m 以外照這個改形 ---------- */
const NIS_CUT=[[6.5,1.1],[10,2.4],[18,7.5],[32,16],[55,28],[100,48],[200,80],[420,105]],NIS_FILL=[[6.5,.4],[10,-.8],[18,-4.5],[32,-11],[55,-20],[100,-33],[200,-40],[420,-8]],
 NIS_FLAT=[[6.5,.35],[10,.4],[18,.6],[32,.9],[55,1.3],[100,1.8],[200,2.6],[420,6]],NIS_GORGE=[[4,-24],[10,-25],[18,-26],[32,-28],[55,-28],[100,-28],[200,-24],[420,-6]];
const NIS_KR=[[0,.45],[260,1],[1380,1],[1520,.1],[1790,.1],[1880,.85],[2700,.85],[2960,.12],[3040,0]],NIS_KL=[[0,.3],[280,.85],[1400,.85],[1520,.04],[1790,.04],[1880,.9],[2700,.8],[2960,.06],[3040,0]];
const NIS_KG=[[455,0],[530,1],[670,1],[745,0]];
function nisLin(K,d){if(d<=K[0][0])return K[0][1];for(let i=1;i<K.length;i++)if(d<=K[i][0]){const a=K[i-1],b=K[i];return a[1]+(b[1]-a[1])*(d-a[0])/(b[0]-a[0]);}return K[K.length-1][1];}
// 離路中心 d 公尺（side：1 左、-1 右）比路面高多少
function nisH(s,side,d){const k=nisKn(side>0?NIS_KL:NIS_KR,s),A=nisLin(side>0?NIS_FILL:NIS_CUT,d),F=nisLin(NIS_FLAT,d);let h=F+(A-F)*k;
 if(d>9)h+=(vnoise(s*.03,d*.05+(side>0?7:0),181)-.5)*Math.min(5,(d-8)*.16)*(.25+k);
 const g=nisKn(NIS_KG,s);if(g>0)h+=(nisLin(NIS_GORGE,d)-h)*g;
 if(side>0&&(nisIn([1586,1694],s)||nisIn([4034,4132],s))&&d<44)h=Math.min(h,.05+Math.max(0,d-40)*.2);
 return h;}
function nisTerrGrid(o,fn){const g=o.children[0].geometry,A=g.attributes.position,N=pts.length,cols=A.count/N;if(cols!==Math.round(cols))return;const P=A.array;
 for(let r=0;r<N;r++){const p=pts[r],ch=Math.cos(p.h),sh=Math.sin(p.h);for(let c=0;c<cols;c++){const q=(r*cols+c)*3,dd=(P[q]-p.x)*ch-(P[q+2]-p.z)*sh,y=fn(p,r,c,dd,P[q+1]-p.y);if(y!=null)P[q+1]=p.y+y;}}
 A.updateRange.offset=0;A.updateRange.count=-1;A.needsUpdate=true;const nm=g.attributes.normal;if(nm){nm.updateRange.offset=0;nm.updateRange.count=-1;}return{g,A,N,cols,P};}
function nisTerrDone(o,T){v19GridNormals(T.g,T.N,T.cols);const bx=new THREE.Box3(),v=new THREE.Vector3();for(const m of o.children){const ix=m.geometry.index.array;let lo=1e9,hi=-1;for(let i=0;i<ix.length;i++){if(ix[i]<lo)lo=ix[i];if(ix[i]>hi)hi=ix[i];}bx.makeEmpty();for(let k=lo;k<=hi;k++)bx.expandByPoint(v.fromArray(T.P,k*3));m.geometry.boundingBox=bx.clone();m.geometry.boundingSphere=bx.getBoundingSphere(new THREE.Sphere());}}
const nisTerrs=()=>world.children.filter(o=>o.isGroup&&o.children[0]&&o.children[0].material===MAT.terrain);
function nisTerrain(){for(const o of nisTerrs()){const T=nisTerrGrid(o,(p,r,c,dd)=>{const ad=Math.abs(dd);if(ad<8.5)return null;return nisH(p.s,dd>0?1:-1,ad);});if(T)nisTerrDone(o,T);}}
/* 減面：路邊 6.5 m 以外的地形，沿路每 4 列併成一格（形狀看不出差別）；停車場開口、橋頭、棚口附近照原樣 */
function nisThin(){const N=pts.length,fine=new Uint8Array(N);const mark=(a,b)=>{for(let r=Math.max(0,a|0);r<=Math.min(N-1,Math.ceil(b));r++)fine[r]=1;};for(const g of SNG.gaps)mark(g.R0-5,g.R1+5);const E=NIS_E;for(const q of[E.BRG,E.GAL,E.SHL]){mark(q[0]-6,q[0]+6);mark(q[1]-6,q[1]+6);}let n0=0,n1=0;
 for(const o of nisTerrs()){const A=o.children[0].geometry.attributes.position,cols=A.count/N,P=A.array;if(cols!==Math.round(cols)||cols<9)continue;const D=q=>Math.abs((P[q*3]-pts[1].x)*Math.cos(pts[1].h)-(P[q*3+2]-pts[1].z)*Math.sin(pts[1].h));let c0=0;for(let c=0;c<cols;c++)if(D(cols+c)<6.7)c0=c;if(c0<4||c0>cols-3)continue;
  for(const m of o.children){const I=m.geometry.index.array;let lo=1e9,hi=-1;for(let i=0;i<I.length;i++){const r=(I[i]/cols)|0;if(r<lo)lo=r;if(r>hi)hi=r;}if(hi-lo<4||I.length!==(hi-lo)*(cols-1)*6)continue;const rev=I[1]===I[0]+1,out=[],T=(x,y,z)=>rev?out.push(x,z,y):out.push(x,y,z),Q=(r,k,c)=>{const p=r*cols+c,q=(r+k)*cols+c;T(p,q,p+1);T(p+1,q,q+1);};n0+=I.length/3;
   for(let r=lo;r<hi;){let k=Math.min(4,hi-r);for(let j=0;j<=k;j++)if(fine[r+j]){k=1;break;}for(let j=0;j<k;j++)for(let c=0;c<c0;c++)Q(r+j,1,c);
    if(k===1)for(let c=c0;c<cols-1;c++)Q(r,1,c);else{const c=c0,A0=r*cols+c+1,B0=(r+k)*cols+c+1,mid=k>>1;for(let j=0;j<k;j++)T((r+j)*cols+c,(r+j+1)*cols+c,j<mid?A0:B0);T(A0,(r+mid)*cols+c,B0);for(let q=c0+1;q<cols-1;q++)Q(r,k,q);}r+=k;}
   m.geometry.setIndex(new THREE.BufferAttribute(new (P.length/3>65535?Uint32Array:Uint16Array)(out),1));n1+=out.length/3;}}
 NIS.stat.thin=[n0,n1];}
/* 路邊 55 m 以外：一張 20 m 的高度網格（離路 420 m 內），溪谷、山坡都連著；不會折疊 */
function nisField(){const CS=20,RAD=420,near=[];let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<pts.length;i+=10){const p=pts[i];near.push(p);x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);z0=Math.min(z0,p.z);z1=Math.max(z1,p.z);}
 x0-=RAD;z0-=RAD;const nx=Math.ceil((x1+RAD-x0)/CS)+1,nz=Math.ceil((z1+RAD-z0)/CS)+1,H=new Float32Array(nx*nz),D=new Float32Array(nx*nz),S=new Float32Array(nx*nz),AL=new Float32Array(nx*nz);
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=x0+i*CS,z=z0+j*CS;let b=0,bd=1e18;for(let k=0;k<near.length;k++){const q=near[k],d=(q.x-x)**2+(q.z-z)**2;if(d<bd){bd=d;b=k;}}const p=near[b],d=Math.sqrt(bd),q=j*nx+i;D[q]=d;S[q]=p.s;const al=b===near.length-1?(x-p.x)*Math.sin(p.h)+(z-p.z)*Math.cos(p.h):-1;AL[q]=al;
   const dl=(x-p.x)*Math.cos(p.h)-(z-p.z)*Math.sin(p.h);H[q]=Math.max(-12,p.y+nisH(p.s,dl>0?1:-1,Math.max(d,30))+(d>60?(vnoise(x*.011,z*.011,77)-.5)*Math.min(26,(d-60)*.12)*(1-nisKn([[2900,0],[3100,.85]],p.s)):0));if(al>0&&al<72&&Math.abs(dl)<52)H[q]=p.y-.35;}
 for(let t=0;t<2;t++){const O=H.slice();for(let j=1;j<nz-1;j++)for(let i=1;i<nx-1;i++){const q=j*nx+i;if(D[q]<75||AL[q]>0&&AL[q]<72)continue;H[q]=(O[q]*2+O[q-1]+O[q+1]+O[q-nx]+O[q+nx])/6;}}
 const sink=new Float32Array(nx*nz);for(let q=0;q<H.length;q++)sink[q]=D[q]<54&&AL[q]<=0?3+6*(1-D[q]/54):0;
 const at=(x,z)=>{const u=clamp((x-x0)/CS,0,nx-1.001),v=clamp((z-z0)/CS,0,nz-1.001),i=u|0,j=v|0,a=u-i,b=v-j,q=j*nx+i;return(H[q]*(1-a)+H[q+1]*a)*(1-b)+(H[q+nx]*(1-a)+H[q+nx+1]*a)*b;};
 // 網格：每 8×8 格一塊（裁切用），共用一組頂點
 const P=new Float32Array(nx*nz*3),C=new Float32Array(nx*nz*3),U=new Float32Array(nx*nz*2);
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const q=j*nx+i;P[q*3]=x0+i*CS;P[q*3+1]=H[q]-sink[q];P[q*3+2]=z0+j*CS;U[q*2]=i*3.1;U[q*2+1]=j*3.1;
  const sx=(H[Math.min(q+1,H.length-1)]-H[Math.max(q-1,0)])/40,sz=(H[Math.min(q+nx,H.length-1)]-H[Math.max(q-nx,0)])/40,st=clamp(Math.hypot(sx,sz)*1.5,0,1),n=vnoise(i*.9,j*.9,5),f=st*.32+(n-.5)*.08;C[q*3]=.95-f*.62;C[q*3+1]=.962-f*.5;C[q*3+2]=.985-f*.34;}
 const nrm=new Float32Array(nx*nz*3);for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const q=j*nx+i,a=(H[j*nx+Math.max(0,i-1)]-H[j*nx+Math.min(nx-1,i+1)])/(2*CS),b=(H[Math.max(0,j-1)*nx+i]-H[Math.min(nz-1,j+1)*nx+i])/(2*CS),l=Math.hypot(a,1,b);nrm[q*3]=a/l;nrm[q*3+1]=1/l;nrm[q*3+2]=b/l;}
 const aP=new THREE.BufferAttribute(P,3),aC=new THREE.BufferAttribute(C,3),aU=new THREE.BufferAttribute(U,2),aN=new THREE.BufferAttribute(nrm,3),B=8,bx=new THREE.Box3(),v=new THREE.Vector3(),grp=new THREE.Group();let tri=0;
 for(let j=0;j<nz-1;j+=B)for(let i=0;i<nx-1;i+=B){const ix=[];bx.makeEmpty();for(let b=j;b<Math.min(j+B,nz-1);b++)for(let a=i;a<Math.min(i+B,nx-1);a++){const q=b*nx+a,m=Math.min(D[q],D[q+1],D[q+nx],D[q+nx+1]),M=Math.max(D[q],D[q+1],D[q+nx],D[q+nx+1]);if(m>RAD-20||M<30&&AL[q]<=0&&AL[q+nx+1]<=0&&AL[q+1]<=0&&AL[q+nx]<=0)continue;ix.push(q,q+nx,q+1,q+1,q+nx,q+nx+1);for(const k of[q,q+1,q+nx,q+nx+1])bx.expandByPoint(v.fromArray(P,k*3));}
  if(!ix.length)continue;tri+=ix.length/3;const g=new THREE.BufferGeometry();g.setAttribute('position',aP);g.setAttribute('normal',aN);g.setAttribute('color',aC);g.setAttribute('uv',aU);g.setIndex(ix);g.boundingBox=bx.clone();g.boundingSphere=bx.getBoundingSphere(new THREE.Sphere());const m=new THREE.Mesh(g,NIS.mat.field);m.userData.nis=1;grp.add(m);}
 grp.userData.nis='field';world.add(grp);NIS.stat.fieldTri=tri;return{at,nx,nz,x0,z0,CS,H,D,S};}
/* 樹林：針葉樹（近 45 個、遠 20 個三角形）和結霜的落葉樹（枝條朝上），每 160 m 一塊；路邊 13 m 到 300 m */
function nisTreeGeo(kind){const b=new CM.Buf(),L=CM.lin,G1=L(0x14211c),G2=L(0x2b3f36),SN=L(0xdde5ee),SM=L(0x9fb0bb),BK=L(0x5f5a58),FR=L(0xc6d0db),R=rng(77+kind),tmp=new THREE.Color();
 if(kind===2){b.geo(CM.cyl([0,0,0],[.12,6.4,0],.15,.03,3,true),(x,y)=>tmp.copy(BK).lerp(FR,clamp(y/9,0,1)).clone());for(let i=0;i<15;i++){const a=i*2.4,y=1.7+i*.31,l=2.6-i*.12,c=Math.cos(a),q=Math.sin(a),w=.075;b.tri([-q*w,y,c*w],[q*w,y,-c*w],[c*l*.6,y+l*1.08,q*l*.6],i%2?FR:SM,null);}return b.build();}
 const T=kind===0?[[2.0,2.9,.5],[1.68,2.7,2.1],[1.3,2.5,3.7],[.85,2.5,5.2]]:[[1.95,3.6,.5],[1.45,3.2,2.7],[.9,3,4.7]],sg=kind===0?7:5;
 for(const[r,h,y]of T){const g=new THREE.ConeGeometry(r,h,sg,kind===0?2:1,true),P=g.attributes.position,rim=[];for(let i=0;i<=sg;i++)rim.push(i===sg?rim[0]:[.8+.4*R(),.45*R()]);for(let i=0;i<P.count;i++){const f=clamp(.5-P.getY(i)/h,0,1),k=rim[i%(sg+1)];if(f<.1)continue;P.setX(i,P.getX(i)*(1+(k[0]-1)*f));P.setZ(i,P.getZ(i)*(1+(k[0]-1)*f));P.setY(i,P.getY(i)-k[1]*f*f);}
  g.translate(0,y+h/2,0);b.geo(g,(x,yy,z)=>{const t=clamp((yy-y)/h,0,1),n=.5+.5*Math.sin(Math.atan2(z,x)*3+y*2.1);return(kind===0?t>.8?tmp.copy(G2):t>.3?tmp.copy(SN).lerp(G2,.25+.4*n):tmp.copy(G1).lerp(SM,.06*n):t>.8?tmp.copy(SN).lerp(G2,.5):tmp.copy(G1).lerp(SM,.05+.14*n)).clone();});}
 return b.build();}
function nisForest(F){const R=rng(18231),B=new Map(),put=(_,x,z,kind,v)=>{const q=kind+','+Math.floor(x/160)+','+Math.floor(z/160);let a=B.get(q);if(!a)B.set(q,a=[]);a.push(v);};let n=0;const E=NIS_E,yp=posAt(3250,0);
 const ok=(x,z,s,d)=>{const flat=nisKn([[2820,0],[3040,1]],s);if(flat>0&&R()<flat*.95)return false;if(s>2950){const a=Math.atan2(x-yp.x,z-yp.z);if(Math.abs(wrapA(a-yp.h))<.2&&d<250)return false;}return vnoise(x*.011,z*.011,33)>.16;};
 const add=(x,y,z,s,far)=>{const br=vnoise(x*.02,z*.02,61)+(nisIn([1300,2000],s)?.18:0)>.58?R()<.8:R()<.22,k=br?2:far?1:0,sc=k===2?.95+R()*.7:.75+R()*.75,t=.75+R()*.45;put(0,x,z,k,[x,y,z,sc,R()*6.3,t]);n++;};
 // 路邊 13～58 m：照路走，密密的
 for(let s=20;s<totalLen-30;s+=1.75)for(const sd of[1,-1]){if(R()<.16)continue;const d=13+Math.pow(R(),1.25)*45;if(nisIn(E.BRG,s,8)&&d<14||sd>0&&nisIn([1586,1694],s)&&d<47||s>E.VIL[0]-20&&d<60||nisIn(E.SHL,s,4)&&d<15&&sd<0)continue;const p=posAt(s+(R()-.5)*3,sd*d);if(!ok(p.x,p.z,s,d))continue;let cl=false;for(let k=Math.max(0,s-220|0);k<Math.min(pts.length,s+220);k+=9){const q=pts[k];if((q.x-p.x)**2+(q.z-p.z)**2<130){cl=true;break;}}if(cl)continue;add(p.x,p.y+nisH(s,sd,d)-.4,p.z,s,d>26);}
 // 58～300 m：照高度網格撒
 for(let t=0,m=0;t<42000&&m<4300;t++){const i=(R()*(F.nx-1))|0,j=(R()*(F.nz-1))|0,q=j*F.nx+i,d=F.D[q],s=F.S[q];if(d<66||d>300||d>170&&R()<.45)continue;const x=F.x0+(i+R())*F.CS,z=F.z0+(j+R())*F.CS;if(!ok(x,z,s,d))continue;add(x,F.at(x,z)-.8,z,s,true);m++;}
 const G=[nisTreeGeo(0),nisTreeGeo(1),nisTreeGeo(2)],M=new THREE.Matrix4(),Q=new THREE.Quaternion(),Eu=new THREE.Euler(),S=new THREE.Vector3(),V=new THREE.Vector3(),C=new THREE.Color(),bx=new THREE.Box3();
 NIS.forest=[];for(const[key,a]of B){for(let i=a.length-1;i>0;i--){const j=R()*(i+1)|0,t=a[i];a[i]=a[j];a[j]=t;}const g0=G[+key[0]],g=new THREE.BufferGeometry();for(const k in g0.attributes)g.setAttribute(k,g0.attributes[k]);const im=new THREE.InstancedMesh(g,NIS.mat.tree,a.length);bx.makeEmpty();
  a.forEach((t,i)=>{Eu.set(0,t[4],0);Q.setFromEuler(Eu);S.set(t[3],t[3]*1.22,t[3]);V.set(t[0],t[1],t[2]);im.setMatrixAt(i,M.compose(V,Q,S));im.setColorAt(i,C.setRGB(t[5],t[5],t[5]*1.03));bx.expandByPoint(V);});
  g.boundingSphere=bx.getBoundingSphere(new THREE.Sphere());g.boundingSphere.radius+=16;im.frustumCulled=true;im.userData.nis='forest';im.userData.v19=1;im.userData.nisN=a.length;world.add(im);NIS.forest.push(im);}
 NIS.forestQ=-1;NIS.stat.trees=n;NIS.stat.treeIM=B.size;}
// 近的樹（遊戲本來就種的）跟著新的地面走；覆道、防雪棚、停車場、聚落裡的收掉
function nisReseat(){const E=NIS_E,M=new THREE.Matrix4(),P=new THREE.Vector3(),Q=new THREE.Quaternion(),S=new THREE.Vector3();
 for(let t=treeIMs.length-1;t>=0;t--){const im=treeIMs[t],leaf=im.material===MAT.birch||im.material===MAT.twig,N=im.instanceMatrix.count,A=im.geometry.attributes.vtp,C=im.instanceColor;let k=0;
  if(!leaf)for(let i=0;i<N;i++){im.getMatrixAt(i,M);M.decompose(P,Q,S);if(S.x===0)continue;let b=0,bd=1e18;for(let q=0;q<pts.length;q+=10){const p=pts[q],d=(p.x-P.x)**2+(p.z-P.z)**2;if(d<bd){bd=d;b=q;}}
   const l=locate(P.x,P.z,b),ad=Math.abs(l.d);if(ad>27||nisIn(E.GAL,l.s,8)&&ad<12||nisIn(E.SHL,l.s,8)&&ad<12||nisIn(E.BRG,l.s,14)||l.d>0&&nisIn([1586,1694],l.s)||l.s>E.VIL[0]-20||nisIn([3010,3500],l.s)&&ad<22)continue;
   P.y=l.y+nisH(l.s,l.d>0?1:-1,ad)-.2;im.setMatrixAt(k,M.compose(P,Q,S));if(A)for(let c=0;c<4;c++)A.array[k*4+c]=A.array[i*4+c];if(C)for(let c=0;c<3;c++)C.array[k*3+c]=C.array[i*3+c];k++;}
  if(!k){world.remove(im);im.geometry.dispose();im.dispose();treeIMs.splice(t,1);continue;}im.instanceMatrix.needsUpdate=true;if(A)A.needsUpdate=true;if(C)C.needsUpdate=true;im.userData.full=k;im.count=Math.round(k*QL.trees);}}
/* ---------- 牌子（一張貼圖） ---------- */
const NIS_CELL={guide:[0,0,512,384],alt:[512,0,512,256],eki:[512,256,256,256],eng:[768,256,256,256],shl:[0,384,512,128],exit:[0,512,512,128],junc:[0,640,512,384],inn:[512,512,256,128],cafe:[768,512,256,128],ski:[512,640,256,128],agi:[768,640,96,256],toi:[864,640,160,128],shut:[864,768,160,128],park:[512,768,256,256]};
function nisTex(){return canvasTex(1024,1024,g=>{const JP='"Hiragino Sans","Noto Sans JP","Noto Sans CJK JP","Noto Sans TC",sans-serif',T=(t,x,y,f,c,al)=>{g.font=f+' '+JP;g.fillStyle=c||'#fff';g.textAlign=al||'center';g.textBaseline='middle';g.fillText(t,x,y);},
  board=(x,y,w,h,bg,bd)=>{g.fillStyle=bg;g.fillRect(x,y,w,h);if(bd){g.strokeStyle=bd;g.lineWidth=7;g.strokeRect(x+9,y+9,w-18,h-18);}},
  shield=(x,y,n)=>{g.fillStyle='#fff';g.beginPath();g.moveTo(x-34,y-26);g.quadraticCurveTo(x,y-40,x+34,y-26);g.quadraticCurveTo(x+34,y+14,x,y+38);g.quadraticCurveTo(x-34,y+14,x-34,y-26);g.fill();g.fillStyle='#1c4fa1';g.beginPath();g.moveTo(x-29,y-22);g.quadraticCurveTo(x,y-34,x+29,y-22);g.quadraticCurveTo(x+28,y+11,x,y+31);g.quadraticCurveTo(x-28,y+11,x-29,y-22);g.fill();T(n,x,y,'900 27px','#fff');},
  up=(x,y)=>{g.fillStyle='#fff';g.fillRect(x-9,y-34,18,92);g.beginPath();g.moveTo(x,y-74);g.lineTo(x+32,y-26);g.lineTo(x-32,y-26);g.fill();};
  board(0,0,512,384,'#1c4fa1','#fff');shield(72,64,'230');T('中山峠',300,64,'900 62px');up(80,220);T('ニセコ',300,170,'900 72px');T('Niseko',300,232,'700 34px');T('洞爺湖',300,300,'900 60px');
  board(512,0,512,256,'#2f6a4a','#fff');T('中山峠',768,86,'900 96px');T('標高 835 m',768,186,'900 62px');
  board(512,256,256,256,'#1c4fa1','#fff');T('道の駅',640,346,'900 66px');T('P',596,440,'900 84px');T('←',686,436,'900 84px');
  board(768,256,256,256,'#ffcf1f','#111');T('下り坂',896,330,'900 62px','#111');T('エンジン',896,402,'900 46px','#111');T('ブレーキ',896,456,'900 46px','#111');
  board(0,384,512,128,'#1c4fa1','#fff');T('スノーシェルター',256,450,'900 54px');
  board(0,512,512,128,'#ffcf1f','#111');T('出口 凍結注意',256,578,'900 62px','#111');
  board(0,640,512,384,'#1c4fa1','#fff');up(92,850);T('ニセコ',310,770,'900 84px');T('真狩',310,880,'900 72px');T('Niseko / Makkari',310,956,'700 34px');
  board(512,512,256,128,'#3a2a1e');T('LODGE',640,578,'700 60px','#f6e6c8');board(768,512,256,128,'#20303a');T('CAFE',896,578,'700 64px','#ffe7b8');board(512,640,256,128,'#8a2f2a');T('SKI RENTAL',640,706,'700 40px','#fff');
  board(768,640,96,256,'#c8452c');[...'揚げいも'].forEach((c,i)=>T(c,816,680+i*58,'900 50px'));board(864,640,160,128,'#f2f2ee');T('トイレ',944,706,'900 42px','#1c4fa1');board(864,768,160,128,'#f2f2ee');T('バス',944,834,'900 48px','#2a6a4a');
  board(512,768,256,256,'#1d55b8');T('P',640,904,'900 190px');});}
// 一塊面向 (h) 的牌：中心 (x,y,z)，寬 w 高 hh
function nisBoard(B,cell,x,y,z,h,w,hh){const c=NIS_CELL[cell],u0=(c[0]+2)/1024,u1=(c[0]+c[2]-2)/1024,v1=1-(c[1]+2)/1024,v0=1-(c[1]+c[3]-2)/1024,rx=Math.cos(h),rz=-Math.sin(h);
 const q=(a,b)=>[x+rx*a*w/2,y+b*hh/2,z+rz*a*w/2];const A=q(-1,-1),C=q(1,-1),D=q(1,1),E=q(-1,1);B.P.push(...A,...C,...D,...A,...D,...E);B.U.push(u0,v0,u1,v0,u1,v1,u0,v0,u1,v1,u0,v1);}
// 路邊的牌：朝來車；柱子在牌子後面
function nisSign(B,W,cell,s,d,w,hh,y0,two){const p=posAt(s,d),h=p.h+Math.PI,fx=Math.sin(p.h),fz=Math.cos(p.h),GAL=CM.lin(0x8d949b),SN=CM.lin(0xeef3f8),lx=Math.cos(p.h),lz=-Math.sin(p.h);nisBoard(B,cell,p.x-fx*.09,p.y+y0+hh/2,p.z-fz*.09,h,w,hh);
 for(const k of two?[-.32,.32]:[0])W.geo(CM.T(new THREE.CylinderGeometry(.07,.08,y0+hh,7),p.x+lx*k*w,p.y+(y0+hh)/2,p.z+lz*k*w),GAL);
 W.geo(CM.T(new THREE.BoxGeometry(w+.06,hh+.06,.05),p.x-fx*.04,p.y+y0+hh/2,p.z-fz*.04,0,p.h,0),GAL);W.geo(CM.T(new THREE.BoxGeometry(w+.1,.14,.24),p.x,p.y+y0+hh+.07,p.z,0,p.h,0),SN);}
/* ---------- 覆道（靠溪谷那一側開放：柱子之間看得到外面）：清水混凝土的版縫和水痕、梁、簷口冰柱、吹進來的雪、牆上的反光片 ---------- */
const nisGw=h=>{const c=CM.lin(h);c.gw=1;return c;},nisPm=h=>{const c=CM.lin(h);c.pm=1;return c;};   // gw＝混凝土紋、pm＝木板紋（NIS.mat.site 的 shader 畫）
function nisGallery(W){const[a,b]=NIS_E.GAL,L=CM.lin,CON=nisGw(0x9b9d99),DK=nisGw(0x62676a),CE=nisGw(0x6a6f71),SN=L(0xe3eaf2),SH=L(0xb3c2d6),ICE=L(0xcfe2f2),R=rng(3401);
 const st=(d0,y0,d1,y1,c0,up,n)=>{for(let s=a;s<b-.1;s+=n||4){const e=Math.min(b,s+(n||4)),A=posAt(s,d0),B=posAt(s,d1),C=posAt(e,d0),D=posAt(e,d1),cx=posAt((s+e)/2,0);const o=up===1?[0,1,0]:up===-1?[0,-1,0]:up===2?[cx.x-(A.x+C.x)/2,0,cx.z-(A.z+C.z)/2]:[(A.x+C.x)/2-cx.x,0,(A.z+C.z)/2-cx.z];W.quad([A.x,A.y+y0,A.z],[B.x,B.y+y1,B.z],[C.x,C.y+y0,C.z],[D.x,D.y+y1,D.z],c0,o);}};
 st(-3.95,-.2,-3.95,5.2,DK,2);st(4.75,5.2,-3.95,5.2,CE,-1);st(-5.2,6.1,4.95,5.75,SN,1);st(4.95,5.12,4.95,5.5,CON,3);st(4.95,5.5,4.95,5.8,SH,3);st(3.95,0,3.95,.85,CON,2);st(4.35,.85,3.95,.85,SN,1);
 for(let s=a+2;s<b;s+=5){const p=posAt(s,4.2),g=new THREE.BoxGeometry(.52,5.3,.8),P=g.attributes.position;for(let i=0;i<P.count;i++)if(P.getY(i)>0){P.setZ(i,P.getZ(i)*1.5);P.setX(i,P.getX(i)-(P.getX(i)<0?.25:0));}W.geo(CM.T(g,p.x,p.y+2.6,p.z,0,p.h,0),CON);const q=posAt(s,.4);W.geo(CM.T(new THREE.BoxGeometry(8.7,.46,.5),q.x,q.y+4.98,q.z,0,q.h,0),CE);}
 // 吹進來的雪：靠柱子那一側，貼地一條不規則的邊
 {let pd=3.93,pe=0;for(let s=a+.5;s<b-.6;s+=2){const n=s+2,ne=clamp(Math.min(n-a-.5,b-.5-n)/9,0,1),nd=lerp(3.93,3.35-.75*vnoise(s*.11,2,77)+.12*Math.sin(s*1.9),ne),A=posAt(s,3.94),B=posAt(s,pd),C=posAt(n,3.94),D=posAt(n,nd);W.quad([A.x,A.y+.045+.2*pe,A.z],[B.x,B.y+.03+.045*pe,B.z],[C.x,C.y+.045+.2*ne,C.z],[D.x,D.y+.03+.045*ne,D.z],SN,[0,1,0]);pd=nd;pe=ne;}}
 // 冰柱（簷口外緣）、牆上的反光片
 for(let s=a+.6;s<b-.5;s+=.7+R()*1.3){const l=.25+R()*.75,p=posAt(s,4.9),g=new THREE.ConeGeometry(.045+l*.03,l,4,1,true);g.rotateX(Math.PI);W.geo(CM.T(g,p.x,p.y+5.12-l/2,p.z),ICE);}
 for(let s=a+4;s<b;s+=8){const p=posAt(s,-3.9);for(const k of[0]){const A=posAt(s,-3.9),B=posAt(s+.22,-3.9);W.quad([A.x,A.y+1.0,A.z],[B.x,B.y+1.0,B.z],[A.x,A.y+1.22,A.z],[B.x,B.y+1.22,B.z],L(0xffb02e),[Math.cos(p.h),0,-Math.sin(p.h)]);}}
 for(const s of[a,b]){const p=posAt(s,.4);W.geo(CM.T(new THREE.BoxGeometry(9.6,1.05,.7),p.x,p.y+5.6,p.z,0,p.h,0),CON);const q=posAt(s,-4.35);W.geo(CM.T(new THREE.BoxGeometry(.8,5.6,.8),q.x,q.y+2.6,q.z,0,q.h,0),CON);W.geo(CM.T(new THREE.BoxGeometry(9.8,.42,1.1),p.x,p.y+6.3,p.z,0,p.h,0),SN);
  for(let k=0;k<5;k++){const y=.5+k*.62,f=s===a?-1:1,A=posAt(s+f*.42,-3.94),B=posAt(s+f*.42,-4.74);W.quad([A.x,A.y+y,A.z],[B.x,B.y+y+.3,B.z],[A.x,A.y+y+.31,A.z],[B.x,B.y+y+.61,B.z],k%2?L(0x1c1c1c):L(0xf0b400),[Math.sin(p.h)*f,0,Math.cos(p.h)*f]);}}
 nisRoadShade();}
// 覆道裡的路面：靠牆暗、靠溪谷亮，柱子的影子一條一條（只改路面頂點顏色）
function nisRoadShade(){const[a,b]=NIS_E.GAL;for(const o of world.children){if(!o.isGroup||!o.children[0]||o.children[0].material!==MAT.road&&o.children[0].material!==MAT.roadGloss&&o.children[0].material!==MAT.roadWet)continue;const C=o.children[0].geometry.attributes.color,N=pts.length,nc=C.count/N;if(nc!==17)continue;const RC=[-3.85,-3,-2.55,-2.3,-2.05,-.95,-.7,-.45,0,.45,.7,.95,2.05,2.3,2.55,3,3.85];
  for(let r=a;r<=b;r++){const e=Math.min(1,Math.min(r-a,b-r)/5),col=Math.abs(((r-a-2)%5+5)%5);for(let c=0;c<17;c++){const f=(RC[c]+3.85)/7.7,k=lerp(1.15,(.42+.5*f*f)*((col<1||col>4)&&f>.35?.78:1),e),q=(r*17+c)*3;C.array[q]*=k*.97;C.array[q+1]*=k;C.array[q+2]*=k*1.05;}}C.needsUpdate=true;return;}}
/* 溪谷大橋：圓形鋼管橋腳、箱梁側面、欄杆上的雪、橋兩端的伸縮縫、谷底結冰的溪 */
function nisBridge(W,F){const L=CM.lin,C=L(0x7d8a86),ST=L(0x62736d),ST2=L(0x55645f),SN=L(0xe3eaf2),[a,b]=NIS_E.BRG;for(const s of[545,580,620,655]){const p=posAt(s,0);W.geo(CM.T(new THREE.CylinderGeometry(1.5,1.7,26,12,1,true),p.x,p.y-14,p.z),C);W.geo(CM.T(new THREE.BoxGeometry(7.4,1.3,2),p.x,p.y-1.9,p.z,0,p.h,0),C);}
 for(let s=a-2;s<b+2;s+=4)for(const sd of[1,-1]){const e=s+4,q=(d,y,k)=>{const p=posAt(k,sd*d);return[p.x,p.y+y,p.z];},p=posAt(s,0),n=[Math.cos(p.h)*sd,0,-Math.sin(p.h)*sd];W.quad(q(4.15,.14,s),q(4.15,.14,e),q(4.15,-.35,s),q(4.15,-.35,e),L(0x8f9698),n);W.quad(q(3.5,-.35,s),q(3.5,-.35,e),q(3.1,-1.75,s),q(3.1,-1.75,e),((s-a)/4|0)%2?ST:ST2,n);W.quad(q(4.15,.14,s),q(4.15,.14,e),q(3.84,.14,s),q(3.84,.14,e),SN,[0,1,0]);W.quad(q(3.9,1.17,s),q(3.9,1.17,e),q(3.72,1.17,s),q(3.72,1.17,e),SN,[0,1,0]);W.quad(q(3.71,1.17,s),q(3.71,1.17,e),q(3.71,1.09,s),q(3.71,1.09,e),L(0xb3c2d6),[-n[0],0,-n[2]]);}
 for(const s of[a,b]){const k=0,A=posAt(s+k,-3.7),B=posAt(s+k,3.7),D=posAt(s+k+.09,-3.7),E=posAt(s+k+.09,3.7);W.quad([A.x,A.y+.045,A.z],[B.x,B.y+.045,B.z],[D.x,D.y+.045,D.z],[E.x,E.y+.045,E.z],L(0x8b949c),[0,1,0]);}
 // 溪：橫過橋下，中間是深色的水，兩邊是冰和雪
 const m=posAt(600,0),P=d=>{const w=Math.sin(d*.045)*9+Math.sin(d*.11)*3,x=m.x+d*Math.cos(m.h)+w*Math.sin(m.h),z=m.z-d*Math.sin(m.h)+w*Math.cos(m.h),ad=Math.abs(d);let y=ad<58?m.y+nisLin(NIS_GORGE,Math.max(7,ad))+.9:F.at(x,z)+.7;return[x,y,z];};
 let pv=null;for(let d=-230;d<=230;d+=11){const q=P(d),r=[Math.sin(m.h),Math.cos(m.h)],w=[-6.5,-3.4,3.2,6.2].map((u,i)=>[q[0]+r[0]*(u+Math.sin(d*.3+i)*.8),q[1]+(i===0||i===3?.35:0),q[2]+r[1]*(u+Math.sin(d*.3+i)*.8)]);if(pv)for(let i=0;i<3;i++)W.quad(pv[i],pv[i+1],w[i],w[i+1],i===1?L(0x223440):L(0xa9c3d8),[0,1,0]);pv=w;}}
/* 上山段右側山坡：雪崩予防柵（一排一排的鋼柵）——雪大時只看得到最近的幾排 */
function nisFence(Wat){let W;const L=CM.lin,ST=L(0x5a4a42),ST2=L(0x6e625c),SN=L(0xdde5ee);for(let s=812,k=0;s<1370;s+=8.5,k++){const d=[14,20.5,17][k%3];if(vnoise(s*.02,3,19)<.34)continue;W=Wat(s);const y=nisH(s,-1,d),q=(ss,dd,yy)=>{const p=posAt(ss,-dd);return[p.x,p.y+yy,p.z];},p=posAt(s,0),n=[Math.cos(p.h),.4,-Math.sin(p.h)];
  for(let j=0;j<4;j++){const h0=.55+j*.62,o=j*.12;W.quad(q(s,d+o,y+h0),q(s+6.6,d+o,y+h0),q(s,d+o,y+h0+.2),q(s+6.6,d+o,y+h0+.2),ST,n);}for(const e of[.2,3.3,6.4])W.quad(q(s+e,d-.1,y-.5),q(s+e+.18,d-.1,y-.5),q(s+e,d+.42,y+3.05),q(s+e+.18,d+.42,y+3.05),ST2,n);W.quad(q(s,d+.55,y+2.62),q(s+6.6,d+.55,y+2.62),q(s,d+.9,y+2.7),q(s+6.6,d+.9,y+2.7),SN,[0,1,0]);}}
/* ---------- 防雪棚（スノーシェルター）：棚內一張不吃光的網格（暗、兩端漸亮、溪谷側一排小窗）、外殼、洞口框 ---------- */
const NIS_ARCH=(()=>{const A=[[3.93,-.1],[3.93,1.2],[3.93,2.5]];for(let k=1;k<=9;k++){const t=k/10*Math.PI;A.push([3.93*Math.cos(t),2.5+3.2*Math.sin(t)]);}A.push([-3.93,2.5],[-3.93,1.2],[-3.93,-.1]);return A;})();
function nisShelter(W,B){const[a,b]=NIS_E.SHL,n=NIS_ARCH.length;
 for(let c0=a;c0<b;c0+=58){const c1=Math.min(b,c0+58),P=[],C=[],I=[];let rows=0;const row=(s,off,dk)=>{const p=posAt(s,0),ch=Math.cos(p.h),sh=Math.sin(p.h),pe=Math.exp(-(s-a)/13)*.5+Math.exp(-(b-s)/20)*.95;
   NIS_ARCH.forEach(([d,y],k)=>{const f=1-off/3.93,dd=d*f,yy=y<2.4?y:2.5+(y-2.5)*f;P.push(p.x+dd*ch,p.y+yy,p.z-dd*sh);const win=k>=2&&k<=4?.10:0,up=y>4.6?.7:1,v=(.085+win*.55+pe*(y<1.3?.95:.7))*dk*up;C.push(v*.94,v,v*1.06);});rows++;};
  for(let s=c0;s<c1-.01;s+=3){row(s,0,1);row(Math.min(c1,s+.08),.16,1.35);row(Math.min(c1,s+.34),.16,1.3);row(Math.min(c1,s+.42),0,.8);}row(c1,0,1);
  for(let r=0;r<rows-1;r++)for(let k=0;k<n-1;k++){const q=r*n+k;I.push(q,q+n,q+1,q+1,q+n,q+n+1);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeBoundingSphere();const m=new THREE.Mesh(g,NIS.mat.tube);m.userData.nis='tube';world.add(m);}
 // 小窗（溪谷側，每 6 m 一扇）和棚頂的燈
 {const P=[],C=[],q=(s,d0,y0,s1,d1,y1,c)=>{const A=posAt(s,d0),D=posAt(s1,d0),E=posAt(s,d1),F=posAt(s1,d1);for(const[o,y]of[[A,y0],[D,y0],[F,y1],[A,y0],[F,y1],[E,y1]]){P.push(o.x,o.y+y,o.z);C.push(...c);}};
  for(let s=a+4.4;s<b-3;s+=6)q(s,3.86,2.45,s+1.7,3.7,3.35,[.62,.72,.82]);for(let s=a+16;s<b-10;s+=24)q(s,.35,5.52,s+1.3,-.35,5.52,[1,.95,.82]);for(let s=a+6;s<b;s+=12)for(const sd of[1,-1])q(s,sd*3.86,1.0,s+.24,sd*3.86,1.2,sd>0?[1,.98,.9]:[1,.62,.12]);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));const m=new THREE.Mesh(g,NIS.mat.tube);m.userData.nis='win';world.add(m);}
 // 外殼：波浪鋼板＋頂上的積雪；兩端的洞口框
 const L=CM.lin,ST=L(0x6f7c82),ST2=L(0x5f6b71),SN=L(0xf0f5f9),FR=L(0x9aa0a2),out=(k,e)=>{const[d,y]=NIS_ARCH[k];return y<2.4?[d*(1+e/3.93),y]:[d*(1+e/3.93),2.5+(y-2.5)*(1+e/3.2)];};
 for(let s=a;s<b-.1;s+=5){const e=Math.min(b,s+5);for(let k=0;k<n-1;k++){const sn=k>=4&&k<=n-6,E0=sn?.75:.38,[d0,y0]=out(k,E0),[d1,y1]=out(k+1,E0),A=posAt(s,d0),B1=posAt(s,d1),C=posAt(e,d0),D=posAt(e,d1),m=posAt((s+e)/2,0);W.quad([A.x,A.y+y0,A.z],[B1.x,B1.y+y1,B1.z],[C.x,C.y+y0,C.z],[D.x,D.y+y1,D.z],sn?SN:((s-a)/5|0)%2?ST:ST2,[(A.x+D.x)/2-m.x,(y0+y1)/2-2,(A.z+D.z)/2-m.z]);}}
 for(const[s,dir]of[[a,-1],[b,1]]){const p=posAt(s,0),ch=Math.cos(p.h),sh=Math.sin(p.h),fx=Math.sin(p.h)*dir,fz=Math.cos(p.h)*dir,V=(k,e,f)=>{const[d,y]=e?out(k,e):NIS_ARCH[k];return[p.x+d*ch+fx*f,p.y+y,p.z-d*sh+fz*f];};
  for(let k=0;k<n-1;k++){W.quad(V(k,0,.5),V(k+1,0,.5),V(k,1.15,.5),V(k+1,1.15,.5),FR,[fx,0,fz]);W.quad(V(k,1.15,.5),V(k+1,1.15,.5),V(k,1.15,-.5),V(k+1,1.15,-.5),k>=4&&k<=n-6?SN:FR,[0,1,0]);W.quad(V(k,0,.5),V(k+1,0,.5),V(k,0,-.05),V(k+1,0,-.05),L(0x55595b),[0,-1,0]);}}
 {const p=posAt(a-.62,0);nisBoard(B,'shl',p.x,p.y+6.25,p.z,p.h+Math.PI,4.4,1.1);const q=posAt(b-27,.35);nisBoard(B,'exit',q.x,q.y+4.6,q.z,q.h+Math.PI,3.0,.75);}
 for(const[s0,f]of[[a-.52,-1],[b+.52,1]])for(const sd of[1,-1])for(let k=0;k<4;k++){const y=.35+k*.6,p=posAt(s0,0),A=posAt(s0,sd*3.97),D=posAt(s0,sd*4.7);W.quad([A.x,A.y+y,A.z],[D.x,D.y+y+.28,D.z],[A.x,A.y+y+.3,A.z],[D.x,D.y+y+.58,D.z],k%2?L(0x1c1c1c):L(0xf0b400),[Math.sin(p.h)*f,0,Math.cos(p.h)*f]);}
 // 出口的亮光：從棚裡看出去是一片白，越靠近越看得清楚（nisFrame 調透明度）
 {const S=new THREE.Shape();NIS_ARCH.forEach(([d,y],k)=>k?S.lineTo(d,y):S.moveTo(d,y));const g=new THREE.ShapeGeometry(S),p=posAt(b-.2,0),m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0xf4f8ff,transparent:true,opacity:0,depthWrite:false,fog:false,side:THREE.DoubleSide}));m.position.set(p.x,p.y,p.z);m.rotation.y=p.h;m.renderOrder=4;m.visible=false;m.userData.nis='exit';world.add(m);NIS.exit=m;}
 v19RoadDarken(a,b,.42);}
{const _t=v19TunnelBuild;v19TunnelBuild=function(lv){if(nisIs(lv))return;return _t.apply(this,arguments);};}   // 防雪棚自己畫
/* ---------- 羊蹄山（天空層，只在這一關）：雪白的圓錐、放射狀的溝、山腰以下的林帶；放晴時從雲裡露出來 ---------- */
function nisYotei(){if(NIS.yo)return NIS.yo;const N=98,M=28,R=410,TOP=122,BASE=-24,P=[],C=[],I=[],AT=[],cc=new THREE.Color(),L=CM.lin,SNOW=L(0xfbfcff),SHAD=L(0x7c99c8),WARM=L(0xffe4c2),HAZ=L(0xcfdded);
 const hz=posAt(3250,0).h,A0=hz+Math.PI-1.8,AR=3.6,la=hz+Math.PI-1.15,sd=[Math.sin(la)*.86,.5,Math.cos(la)*.86];
 const rid=(a,t)=>{const w=.10*(vnoise(a*4,t*3.2,61)-.5)+.05*(vnoise(a*11,t*7,62)-.5);let v=0;for(const[f,g,k]of[[5.5,.8,.40],[12.5,1.7,.34],[27,3.2,.26]]){const n=1-Math.abs(2*vnoise((a+w)*f+7,t*g+f,63)-1);v+=n*n*k;}return v;};
 const hf=(a,t)=>{const rim=.05,q=t<rim?1-.01*(1-t/rim):Math.pow(1-(t-rim)/(1-rim),1.78)*.988+.012*(1-t),cr=t<.1?.014*Math.sin(a*2+.6)+.008*Math.sin(a*5):0;return q+cr*(1-t/.1)-(.6-rid(a,t))*.10*Math.sin(Math.min(1,t*3.2)*Math.PI*.5)*Math.pow(1-t,.7);};
 for(let i=0;i<=N;i++){const a=A0+i/N*AR;for(let j=0;j<M;j++){const t=Math.pow(j/(M-1),1.3),r=t*R;P.push(Math.sin(a)*r,BASE+(TOP-BASE)*hf(a,t),Math.cos(a)*r);}}
 for(let i=0;i<N;i++)for(let j=0;j<M-1;j++){const a=i*M+j,b=a+M;I.push(a,a+1,b,b,a+1,b+1);}
 // 天空層不寫深度：三角形照離玩家遠近排好（遠的先畫），山稜才不會被後面的蓋過去
 {const cx=Math.sin(hz+Math.PI),cz=Math.cos(hz+Math.PI),F=[];for(let k=0;k<I.length;k+=3)F.push([I[k],I[k+1],I[k+2],(P[I[k]*3]+P[I[k+1]*3]+P[I[k+2]*3])*cx+(P[I[k]*3+2]+P[I[k+1]*3+2]+P[I[k+2]*3+2])*cz]);F.sort((a,b)=>a[3]-b[3]);I.length=0;for(const f of F)I.push(f[0],f[1],f[2]);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();const NM=g.attributes.normal;
 for(let v=0;v<(N+1)*M;v++){const i=(v/M)|0,j=v%M,a=A0+i/N*AR,t=Math.pow(j/(M-1),1.3),hr=(P[v*3+1]-BASE)/(TOP-BASE);let nx=NM.getX(v),ny=NM.getY(v),nz=NM.getZ(v);if(ny<0){nx=-nx;ny=-ny;nz=-nz;}
  const lit=clamp((nx*sd[0]+ny*sd[1]+nz*sd[2]-.38)/.42,0,1);cc.copy(SHAD).lerp(SNOW,lit*lit*(3-2*lit)).lerp(WARM,lit*.16);
  const fl=.37+.10*(vnoise(a*5,t*3,71)-.5)+.17*(rid(a,t)-.5);AT.push(a,t,clamp((fl-hr)/.16,-.4,1.1));
  cc.lerp(HAZ,.03+.30*Math.pow(clamp(1-hr*3,0,1),1.4));C.push(cc.r,cc.g,cc.b);}
 g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setAttribute('at',new THREE.Float32BufferAttribute(AT,3));g.deleteAttribute('normal');g.computeBoundingSphere();
 NIS.yoU={k:{value:0},hor:sky.userData.mtnMat.uniforms.hor,warm:{value:0}};
 const m=new THREE.Mesh(g,new THREE.ShaderMaterial({vertexColors:true,depthWrite:false,fog:false,blending:THREE.CustomBlending,blendSrc:THREE.SrcAlphaFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:NIS.yoU,
  vertexShader:'attribute vec3 at;varying vec3 vC,vP,vT;void main(){vC=color;vP=position;vT=at;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform float k,warm;uniform vec3 hor;varying vec3 vC,vP,vT;float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1.,0.)),f.x),mix(h1(i+vec2(0.,1.)),h1(i+1.),f.x),f.y);}
void main(){float n=vn(vP.xz*.013+vP.y*.02)*.6+vn(vP.xz*.034+7.)*.4;float a=smoothstep(0.,1.,clamp(k*1.7-n*.7,0.,1.));vec3 c=vC;
 float w=vn(vT.xy*vec2(9.,7.))*.9,g1=1.-abs(2.*vn(vec2(vT.x*52.+w*3.,vT.y*5.+w))-1.),g2=vn(vec2(vT.x*120.+w*4.,vT.y*26.)),s2=vn(vec2(vT.x*230.,vT.y*95.)),s3=vn(vec2(vT.x*520.,vT.y*210.));
 float up=smoothstep(.02,.12,vT.y);c*=1.+up*((g1-.55)*.20+(g2-.5)*.12);
 float tr=smoothstep(.42,.86,vT.z+(s2-.5)*.85+(s3-.5)*.55-(g1-.5)*.35);vec3 fc=mix(vec3(.10,.15,.20),vec3(.26,.33,.42),s3*.7+.2*g2);c=mix(c,fc,tr*.78);
 c*=mix(vec3(1.),vec3(1.05,.95,.86),warm);c=mix(c,hor,.05+.30*(1.-smoothstep(-20.,20.,vP.y)));gl_FragColor=linearToOutputTexel(vec4(mix(hor,c,.35+.65*a),a));}`}));
 m.renderOrder=-1.9;m.frustumCulled=false;m.visible=false;m.userData.nis='yotei';sky.add(m);return NIS.yo=m;}
/* ---------- 矢羽根（固定式視線誘導柱）：柱子在雪牆後面，手臂把紅白箭頭伸到路肩上方 5 公尺 ---------- */
function nisArrows(){const L=[[],[]],E=NIS_E;for(let s=24;s<E.VIL[0]-10;s+=Math.abs(pts[s|0].curv)>0?34:52)for(const sd of[1,-1])if(!(inBridge(s)||inBridge(s+6)||inBridge(s-6))&&!nisIn(E.GAL,s,8)&&!nisIn(E.SHL,s,8)&&!(sd>0&&nisIn([1606,1674],s)))L[sd>0?0:1].push(s|0);
 const G=CM.lin(0x8d949b),GD=CM.lin(0x6c7279),SN=CM.lin(0xf0f4f8),M=new THREE.Matrix4(),Q=new THREE.Quaternion(),Eu=new THREE.Euler(),S=new THREE.Vector3(1,1,1),V=new THREE.Vector3(),all=[];
 const bx=new THREE.Box3();for(const si of[0,1]){const sd=si?-1:1,dir=-sd,b=new CM.Buf();b.geo(CM.T(new THREE.CylinderGeometry(.055,.075,6.1,5,1,true),0,2.75,0),G);b.geo(CM.cyl([0,5.62,0],[dir*1.2,5.62,0],.045,.04,4),G);b.geo(CM.cyl([0,4.9,0],[dir*.62,5.6,0],.026,.026,3,true),GD);b.geo(CM.cyl([dir*1.12,5.62,.03],[dir*1.12,4.36,.03],.02,.02,3,true),GD);b.geo(CM.T(new THREE.PlaneGeometry(1.1,.1),dir*.6,5.68,0,-Math.PI/2),SN);const g0=b.build();
  for(let c=0;c<L[si].length;c+=9){const A=L[si].slice(c,c+9),g=new THREE.BufferGeometry();for(const k in g0.attributes)g.setAttribute(k,g0.attributes[k]);const im=new THREE.InstancedMesh(g,NIS.mat.pole,A.length);bx.makeEmpty();A.forEach((s,i)=>{const p=posAt(s,sd*4.95);Eu.set(0,p.h,0);im.setMatrixAt(i,M.compose(V.set(p.x,p.y+.2,p.z),Q.setFromEuler(Eu),S));bx.expandByPoint(V);const f=posAt(s,sd*3.83);all.push([f.x,f.y+5.2,f.z,f.h]);});g.boundingSphere=bx.getBoundingSphere(new THREE.Sphere());g.boundingSphere.radius+=7;im.frustumCulled=true;im.userData.v19=1;world.add(im);}}
 const fg=new THREE.PlaneGeometry(.32,1.2),fm=new THREE.InstancedMesh(fg,new THREE.MeshBasicMaterial({map:arrowTex,transparent:true,side:THREE.DoubleSide,alphaTest:.5}),all.length);all.forEach((a,i)=>{Eu.set(0,a[3]+Math.PI,0);fm.setMatrixAt(i,M.compose(V.set(a[0],a[1],a[2]),Q.setFromEuler(Eu),S));});fm.userData.v19=1;fm.frustumCulled=false;world.add(fm);}
