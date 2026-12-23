/* ---------- 碰撞：牆面在哪裡，碰撞就在哪裡（車角那個高度的牆面；0.3 m 以下的薄雪照原本路緣） ---------- */
function hdWallAt(s,d){const sd=d>0?1:-1,i=clamp(Math.round(s),0,HD18.N-1),w=HD18.W[sd>0?0:1][i];const lim=w>.3?hdF(s,sd)+HD_BAT*.35:BANK,ad=Math.abs(d);if(ad<=lim)return false;
 WA.ax=0;WA.sgn=sd;WA.p=ad-lim;WA.kind=w>.3?'snow':'rail';return true;}
{const _w=v19Wall;v19Wall=function(s,d){if(!hdIs(L)||!HD18.W)return _w(s,d);if(s<0||s>totalLen)return null;return hdWallAt(s,d);};}
// 除雪機切出來的牆是壓實的雪：比路邊鬆雪硬，車角最多陷進去十幾公分（其他關卡的雪牆不變）
const HD_SNOWK={k:150000,c:16000,mu:.55,plow:5000,thr:18/KMH};
{const _wf=wallForce;wallForce=function(){if(!hdIs(L)||!HD18.W)return _wf.apply(this,arguments);const W=WALL.snow;WALL.snow=HD_SNOWK;try{return _wf.apply(this,arguments);}finally{WALL.snow=W;}};}
// 低速貼著牆：壓實的雪牆當硬邊（照 [1.3-STUCK] 的護欄作法），壓進去的車角推回牆面 → 打方向盤就開得出來，不會卡住
function hdSnowFix(){const c=sim;if(!hdIs(L)||!HD18.W||!c.wcMask||!(c.speed<STK.RV)||!car)return;const loc=locate(c.x,c.z,c.i),dpsi=wrapA(c.psi-loc.h),[lf,lr,hw]=carCorners(),sn=Math.sin(dpsi),cs=Math.cos(dpsi);let pm=0,sg=0;
 for(let i=0;i<4;i++){const l=i<2?lf:-lr,w=(i&1)?hw:-hw;if(!wallAt(loc.s+l*cs-w*sn,loc.d+l*sn+w*cs)||WA.kind!=='snow'||WA.ax)continue;if(WA.p>pm){pm=WA.p;sg=WA.sgn;}}
 if(pm<.002)return;const k=Math.min(pm,.03);c.x-=sg*k*Math.cos(loc.h);c.z+=sg*k*Math.sin(loc.h);}
{const _ps=physStep;physStep=function(dt,inp){const r=_ps.apply(this,arguments);try{hdSnowFix();}catch(e){hdLog(e,'snow fix');}return r;};}
{const _c=crashReason;crashReason=function(c){const r=_c(c);return hdIs(L)&&c.crashKind==='snow'&&/護欄/.test(r)?(c.crashScrape?hd18T('高速擦撞雪牆','Scraped the snow wall at speed'):hd18T('撞上雪牆','Hit the snow wall')):r;};}
{const _f=failLines;failLines=function(kind){return kind==='crash'&&hdIs(LEVELS[levelIdx])&&sim.crashKind==='snow'?[hd18T('你撞上了雪牆。這種牆是壓實的雪，跟水泥差不多硬。','You hit the snow wall. It\'s packed snow, about as hard as concrete.'),hd18T('彎前的直線先放慢，結冰的地方不要急打方向。','Slow down on the straight before a bend, and don\'t steer sharply on ice.')]:_f.apply(this,arguments);};}
// 路邊實體的碰撞盒（N5）是用整個網格的外框算的：雪牆一塊 40 m、合併的路邊物件不能那樣算（會變成橫在路上的隱形牆）→ 掃描時先不看；牆本身由 hdWallAt 擋
{const _b=n5StatBuild;n5StatBuild=function(){if(!hdIs(L)||!world)return _b.apply(this,arguments);const H=[];for(const o of world.children){const u=o.userData;if(o.visible&&(u.hdWall||u.hdProp||u.hdOv)){o.visible=false;H.push(o);}}try{return _b.apply(this,arguments);}finally{for(const o of H)o.visible=true;}};}
/* ---------- 地形：日光的山坡高度函數上面再蓋一層雪（雪深＝雪牆高度），前三欄改成貼著牆面後面 ---------- */
{const _p=nkProf;nkProf=function(lv){const P=_p(lv);if(hdIs(lv)&&!P.hd18){P.hd18=1;try{hdProf(lv,P);}catch(e){hdLog(e,'prof');}}return P;};}
function hdProf(lv,P){hdTab();const N=pts.length;
 for(let r=0;r<N;r++)for(const si of[0,1]){const side=si?-1:1,F=P[si][r],w=HD18.W[si][Math.min(r,HD18.N-1)],f=HD18.F[si][Math.min(r,HD18.N-1)],D0=F.D.slice(),H0=F.H.slice();F.kind='grass';
  if(w<=.02){continue;}
  const gnd=d=>{for(let c=1;c<12;c++)if(D0[c]>=d)return lerp(H0[c-1],H0[c],clamp((d-D0[c-1])/Math.max(D0[c]-D0[c-1],.01),0,1));return H0[11];};
  const k=CM.ss(.12,.4,w),dT=f+HD_BAT*w,ho=gnd(dT+3),C=[[3.85,.04],[f+.1,.05],[dT+.1,w-.07],[dT+1.7,w+.16]];
  for(let c=0;c<4;c++){F.D[c]=lerp(D0[c],C[c][0],k);F.H[c]=lerp(H0[c]+(c>1?w:0),C[c][1],k);}
  for(let c=4;c<12;c++){const d=Math.max(D0[c],F.D[c-1]+.6),dl=d-dT,g=gnd(d),nat=g+w*.95+.35*(vnoise(pts[r].s*.03,d*.07+si*7,817)-.5)*Math.min(2,w);
   F.D[c]=d;F.H[c]=lerp(H0[c]+w,lerp(w+.2,Math.max(nat,w*.35),CM.ss(0,16,dl)),k);}
  F.up=w>.55;}}
// 地形顏色：山下春天的草地 → 殘雪 → 全白（同日光每 2 m 一列、12 欄；三角形數不變）
const HD_GR=[[.34,.33,.16],[.42,.39,.22],[.27,.3,.13],[.38,.32,.2]];
{const _t=nkTerrain;nkTerrain=function(lv){if(!hdIs(lv))return _t(lv);try{return hdTerrain(lv);}catch(e){hdLog(e,'terrain');return _t(lv);}};}
function hdTerrain(lv){v19RmTerrain();const N=pts.length,P=nkProf(lv),NR=Math.ceil((N-1)/2)+1;
 for(const side of[1,-1]){const si=side>0?0:1;
  world.add(splitGrid(NR,12,(r2,c)=>{const r=Math.min(r2*2,N-1),p=pts[r],F=P[si][r],d=F.D[c],h=F.H[c],w=HD18.W[si][Math.min(r,HD18.N-1)],f=HD18.F[si][Math.min(r,HD18.N-1)];
   const n2=vnoise(p.s*.12,c*1.3+si*5,821),n3=vnoise(p.s*.045+c*.4,si*7+c,823);let col;
   if(c<=1&&w>.3)col=[.20,.21,.225];
   else if(c===0)col=[.3,.3,.31];
   else{const a=HD_GR[(n3*3.999)|0],b=HD_GR[(n2*3.999)|0],g=mixC(a,b,.5),hi=clamp(d/60,0,1);
    const sn=w>.02?CM.ss(.05,.5,w+(n2-.5)*.5+hi*.3):CM.ss(.80,1.02,n3*.8+n2*.3+(p.s/430)*.26+hi*.10)*.95;   // 山下：背陰的凹處留幾塊殘雪
    col=mixC(g,[.66+.08*n2,.72+.07*n2,.815+.06*n2],sn);}
   const k=.96+.05*n2;return{x:p.x+side*d*Math.cos(p.h),y:p.y+h,z:p.z-side*d*Math.sin(p.h),c:col.map(v=>v*k),u:d/9,v:p.s/9};},MAT.terrain,80));}}
/* ---------- 雪牆貼圖：一整年的積雪一層一層的線、除雪機的刮痕（1024×1024＝寬 14 m × 高 10.5 m，左右接得起來） ---------- */
function hdWallTex(){if(HD18.wallTex)return HD18.wallTex;const S=1024,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d'),im=g.createImageData(S,S),D=im.data,R=rng(18403);
 // 每一列（高度）的底色與層線：強的層＝春天的黃砂、融過再凍的冰層
 const tone=new Float32Array(S),dust=new Float32Array(S),ice=new Float32Array(S);let y=6,t=.5;
 while(y<S){const th=14+R()*R()*70,a=y,b=Math.min(S,y+th);t=clamp(t+(R()-.5)*.6,0,1);for(let i=a|0;i<b;i++)tone[i]=t;const kind=R(),w=1.1+R()*2.6,st=kind<.25?1:kind<.55?.6:.3;
  for(let i=-7;i<=7;i++){const j=(a+i)|0;if(j<0||j>=S)continue;const e=Math.exp(-(i*i)/(w*w));if(kind<.24)dust[j]=Math.max(dust[j],e*(.55+R()*.05));else ice[j]=Math.max(ice[j],e*st);}y=b;}
 // 左右接得起來的一維雜訊（每一層自己上下起伏）
 const per=(n,s0)=>{const v=new Float32Array(n);for(let i=0;i<n;i++)v[i]=vnoise(i,s0,831);return x=>{const q=x*n/S,i=Math.floor(q),f=q-i,u=f*f*(3-2*f);return lerp(v[((i%n)+n)%n],v[(((i+1)%n)+n)%n],u);};};
 const w1=per(5,1.5),w2=per(13,4.5),w3=per(41,7.5),str=[];for(let b=0;b<9;b++)str.push(per(90+b*23,11.5+b));
 for(let x=0;x<S;x++){const wob=(w1(x)-.5)*34+(w2(x)-.5)*12+(w3(x)-.5)*4;
  for(let py=0;py<S;py++){const yy=S-1-py,q=clamp(yy+wob*(.35+.65*yy/S),0,S-1),i=q|0,o=(py*S+x)*4;
   const band=(yy/S)*8.999,bi=band|0,scr=lerp(str[bi](x+yy*.13),str[Math.min(8,bi+1)](x+yy*.13),band-bi);            // 斜斜往下的刮痕
   const gr=hash2(x,py,7)-.5,gr2=vnoise(x*.09,py*.16,835)-.5;
   let v=.90+.13*(tone[i]-.5)+.07*(scr-.5)+.035*gr+.06*gr2,dk=ice[i]*(.55+.45*w3(x*1.7)),du=dust[i]*(.6+.4*w2(x*2.1));
   const up=i+3<S?ice[i+3]:0;v+=.07*up-.24*dk-.26*du;                                                             // 層線下緣亮、線本身暗：看起來有一點凹凸
   D[o]=255*clamp(v*(1-.0*dk)+.03*du,0,1);D[o+1]=255*clamp(v*(1+.012*dk)+.005*du,0,1);D[o+2]=255*clamp(v*(1+.06*dk)-.075*du+.018,0,1);D[o+3]=255;}}
 g.putImageData(im,0,0);const tx=new THREE.CanvasTexture(c);tx.encoding=THREE.sRGBEncoding;tx.wrapS=tx.wrapT=THREE.RepeatWrapping;tx.anisotropy=8;return HD18.wallTex=tx;}
// 牆面材質：Lambert＋貼圖；太陽直射的部分用「陰影線高度」切掉（對面那道牆的影子），牆腳被車輪濺髒
function hdWallMat(){if(HD18.wallMat)return HD18.wallMat;const m=new THREE.MeshLambertMaterial({map:hdWallTex(),vertexColors:true});m.userData.shared=true;
 m.onBeforeCompile=sh=>{sh.vertexShader='attribute vec3 hdA;varying vec3 vHd;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n\tvHd=hdA;');
  sh.fragmentShader='varying vec3 vHd;\n'+sh.fragmentShader.replace('#include <aomap_fragment>','#include <aomap_fragment>\n\t{float sh18=smoothstep(-.12,.12,vHd.x-vHd.y);reflectedLight.directDiffuse*=sh18*vec3(.80,.81,.84);reflectedLight.indirectDiffuse*=mix(vec3(.80,.90,1.06),vec3(1.),sh18*vHd.z);}');};
 m.customProgramCacheKey=()=>'hd18wall';return HD18.wallMat=m;}
/* ---------- 雪牆網格：每 1 m 一列、高度 9 段＋頂上 3 段（不規則的雪簷），每 40 m 一塊 ---------- */
const HD_WC=[0,.05,.13,.25,.38,.52,.66,.8,.92,1];
function hdWallBuild(){const T=hdTab(),NC=HD_WC.length+3,mat=hdWallMat();HD18.mesh=[];HD18.dents=[];
 for(const si of[0,1]){const sd=si?-1:1,W=T.W[si];
  for(let a=0;a<T.N-1;){while(a<T.N-1&&W[a]<.16)a++;let b=a;while(b<T.N-1&&W[b]>=.16)b++;
   for(let s0=a;s0<b;s0+=40){const s1=Math.min(b,s0+40);if(s1-s0<1)break;const nr=s1-s0+1,g=new THREE.BufferGeometry(),Pp=new Float32Array(nr*NC*3),C=new Float32Array(nr*NC*3),U=new Float32Array(nr*NC*2),A=new Float32Array(nr*NC*3),Nn=new Float32Array(nr*NC*3),idx=[];
    const at=(s,c)=>hdWallV(T,si,s,c);
    for(let r=0;r<nr;r++){const s=s0+r,p=pts[Math.min(s,pts.length-1)],ch=Math.cos(p.h),sn=Math.sin(p.h),w=W[s],dF=T.F[si][s],away=sd*(T.sun.x*ch-T.sun.z*sn)>0,shy=away?-9:hdShY(s,sd*(dF+HD_BAT*w*.5));   // 背光面本來就照不到太陽（法線），不用陰影線
     for(let c=0;c<NC;c++){const q=at(s,c),k=r*NC+c,d=sd*q.d;Pp[k*3]=p.x+d*ch;Pp[k*3+1]=p.y+q.y;Pp[k*3+2]=p.z-d*sn;
      U[k*2]=s/14+(sd>0?0:.37);U[k*2+1]=(q.y+(q.x||0)*.8+.5*hdNz(s,.013,si*4+2,841))/10.5;A[k*3]=q.y;A[k*3+1]=shy;A[k*3+2]=c>=HD_WC.length?1:CM.ss(-.02,.30,-sd*(T.sun.x*ch-T.sun.z*sn));
      // 明暗：深的牆底照不到天光（偏藍、暗），牆腳有車輪濺的髒
      const op=clamp(q.y/Math.max(w,.5),0,1),deep=CM.ss(1.5,7,w),ao=1-deep*.42*(1-op)*(1-op*.25),dirt=(1-CM.ss(.1,.75,q.y+.25*hdNz(s,.4,3,843)))*(c<HD_WC.length?.42:0);
      let cr=ao*lerp(1,.93,deep*(1-op)),cg=ao*lerp(1,.975,deep*(1-op)),cb=ao*1.02;cr*=1-dirt;cg*=1-dirt*1.03;cb*=1-dirt*1.12;C[k*3]=cr;C[k*3+1]=cg;C[k*3+2]=cb;
      const e1=at(Math.min(s+1,T.N-1),c),e0=at(Math.max(s-1,0),c),f1=at(s,Math.min(NC-1,c+1)),f0=at(s,Math.max(0,c-1));      // 法線：道路座標裡的差分（s、d、y）
      const as=2,ad=e1.d-e0.d,ay=e1.y-e0.y,bd=f1.d-f0.d,by=f1.y-f0.y;let nd=-(as*by),ny=as*bd,ns=ad*by-ay*bd;const l=Math.hypot(nd,ny,ns)||1;nd/=l;ny/=l;ns/=l;
      const X=sd*nd*ch+ns*sn,Z=-sd*nd*sn+ns*ch;Nn[k*3]=X;Nn[k*3+1]=ny;Nn[k*3+2]=Z;}}
    for(let r=0;r<nr-1;r++)for(let c=0;c<NC-1;c++){const i=r*NC+c,j=i+NC;if(sd>0)idx.push(i,j,i+1,i+1,j,j+1);else idx.push(i,i+1,j,i+1,j+1,j);}
    g.setAttribute('position',new THREE.BufferAttribute(Pp,3));g.setAttribute('normal',new THREE.BufferAttribute(Nn,3));g.setAttribute('color',new THREE.BufferAttribute(C,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2));g.setAttribute('hdA',new THREE.BufferAttribute(A,3));g.setIndex(idx);g.computeBoundingSphere();
    // 遠的一塊（120 m 外）用粗的索引：每 4 m 一列、6 欄，同一份頂點
    const lo=[],cs=[0,3,6,9,10,12];for(let r=0;r<nr-1;r+=4){const r2=Math.min(nr-1,r+4);for(let q=0;q<cs.length-1;q++){const i=r*NC+cs[q],i2=r*NC+cs[q+1],j=r2*NC+cs[q],j2=r2*NC+cs[q+1];if(sd>0)lo.push(i,j,i2,i2,j,j2);else lo.push(i,i2,j,i2,j2,j);}}
    const gl=new THREE.BufferGeometry();for(const n in g.attributes)gl.setAttribute(n,g.attributes[n]);gl.setIndex(lo);gl.boundingSphere=g.boundingSphere.clone();
    const m=new THREE.Mesh(g,mat);m.userData.hdWall={si,s0,s1,nc:NC,base:null,hi:g,lo:gl};m.receiveShadow=false;world.add(m);HD18.mesh.push(m);}
   a=b+1;}}}
// 牆面上的一點：c＜10 是切面（凹凸一點點），之後 3 欄是頂上往外的雪（高低不一、有的地方翹出來一點）
function hdWallV(T,si,s,c){const w=T.W[si][s],f=T.F[si][s],k=Math.min(1,w/1.5),nw=HD_WC.length;
 if(c<nw){const y=w*HD_WC[c],top=c===nw-1,lip=top?.10*hdNz(s,.33,si*3+1,851)*k:0,rel=c?(.045*hdNz(s,.31,c*1.7+si*9,852)+.03*hdNz(s,.8,c*.9+si*5,853))*k:0;return{d:f+HD_BAT*y+rel-(top?.07*k*(.5+.5*hdNz(s,.17,si+6,854)):0),y:y+lip,x:0};}
 const j=c-nw,dT=f+HD_BAT*w,o=[.28,.85,2.1][j],b=[.10,.24,.12][j];return{d:dT+o*k+.05*k*hdNz(s,.5,j+si*4,855),y:w+(b+.16*hdNz(s,.27,j*2.1+si*3,856)+.08*hdNz(s,.9,j+si*3,857))*k-(j===2?.1:0),x:o};}
// 每幀：近的牆用細的、遠的用粗的；小雪塊只畫 110 m 內
function hdLod(){const c=camera.position;for(let i=0;i<HD18.mesh.length;i++){const m=HD18.mesh[i],u=m.userData.hdWall,b=u.hi.boundingSphere,x=b.center.x-c.x,z=b.center.z-c.z,g=x*x+z*z<145*145?u.hi:u.lo;if(m.geometry!==g)m.geometry=g;}
 for(let i=0;i<HD18.lump.length;i++){const m=HD18.lump[i],b=m.geometry.boundingSphere,x=b.center.x-c.x,z=b.center.z-c.z;m.visible=x*x+z*z<130*130;}}
{const _d=disposeWorld;disposeWorld=function(){for(const m of HD18.mesh){const u=m.userData.hdWall;u.hi.dispose();u.lo.dispose();}HD18.mesh=[];HD18.lump=[];HD18.dents.length=0;return _d.apply(this,arguments);};}
// 車道標線原本整條路一個網格（永遠全畫）→ 每 400 m 一塊，視線外的不畫
function hdMarkSplit(){for(const o of world.children.slice()){if(!o.isMesh||o.material!==MAT.mark||o.geometry.index)continue;const A=o.geometry.attributes.position;if(A.count<6000||Object.keys(o.geometry.attributes).length>2)continue;const n=Math.ceil(A.count/6/1000)*6*1000/Math.ceil(A.count/6/1000);
  const nn=Math.round(n/6)*6;for(let a=0;a<A.count;a+=nn){const g=new THREE.BufferGeometry();for(const k in o.geometry.attributes){const q=o.geometry.attributes[k];g.setAttribute(k,new THREE.BufferAttribute(q.array.slice(a*q.itemSize,Math.min(A.count,a+nn)*q.itemSize),q.itemSize));}g.computeBoundingSphere();const m=new THREE.Mesh(g,o.material);m.renderOrder=o.renderOrder;world.add(m);}
  world.remove(o);o.geometry.dispose();}}
// 撞到的地方凹一塊（車角高度），看到的牆面跟著退：碰撞位置不變，只是把被車角壓到的雪推平
function hdDent(s,sd,amt){const si=sd>0?0:1;for(const m of HD18.mesh){const u=m.userData.hdWall;if(u.si!==si||s<u.s0-2||s>u.s1+2)continue;const g=m.geometry,P=g.attributes.position,NC=u.nc;if(!u.base)u.base=P.array.slice();
  for(let r=0;r<=u.s1-u.s0;r++){const q=u.s0+r,ds=Math.abs(q-s);if(ds>1.9)continue;const p=pts[q],nx=sd*Math.cos(p.h),nz=-sd*Math.sin(p.h);for(let c=0;c<HD_WC.length;c++){const y=P.getY(r*NC+c)-p.y;if(y>1.7)break;const k=amt*(1-ds/1.9)*(1-CM.ss(.9,1.7,y)),i=r*NC+c,dx=P.getX(i)-u.base[i*3],dz=P.getZ(i)-u.base[i*3+2];if(dx*nx+dz*nz>=k)continue;P.setX(i,u.base[i*3]+nx*k);P.setZ(i,u.base[i*3+2]+nz*k);}}
  P.needsUpdate=true;if(!HD18.dents.includes(m))HD18.dents.push(m);}}
function hdDentReset(){for(const m of HD18.dents){const u=m.userData.hdWall;if(u.base&&m.geometry){m.geometry.attributes.position.array.set(u.base);m.geometry.attributes.position.needsUpdate=true;}}HD18.dents.length=0;}
{const _v=nkVisTerr;nkVisTerr=function(lv){const r=_v(lv);if(hdIs(lv))for(const o of VISD.sides)if(o&&!o.geo.attributes.normal)o.geo.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(o.pos.length),3));return r;};}   // 凹痕也會寫法線：替身網格補上
{const _d=visDentAdd;visDentAdd=function(s,sd,depth,len){const r=_d.apply(this,arguments);if(hdIs(L)&&HD18.mesh.length)try{hdDent(s,sd,clamp(depth*.55,.03,.32));}catch(e){hdLog(e,'dent');}return r;};}
/* ---------- 路面上的光影：陰影、再結的冰、太陽下的融雪水（一條貼著路面的帶子，1 個網格 1 個材質） ----------
   每一列只存左右兩邊的「陰影線高度」，中間是直線 → 陰影邊跟牆的高低、路的方向走；冰只在 hdSurf／surfAt 說是冰的地方。 */
function hdIceTex(){const F=hdIceTab();if(F.tex)return F.tex;const D=new Uint8Array(F.n*F.nd*4);for(let i=0;i<F.n;i++)for(let j=0;j<F.nd;j++){const v=Math.round(F.a[i*F.nd+j]*255),k=(i*F.nd+j)*4;D[k]=D[k+1]=D[k+2]=v;D[k+3]=255;}
 const t=new THREE.DataTexture(D,F.nd,F.n,THREE.RGBAFormat);t.magFilter=t.minFilter=THREE.LinearFilter;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.needsUpdate=true;return F.tex=t;}
function hdOvMat(){if(HD18.ovMat)return HD18.ovMat;const F=hdIceTab(),m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,
  uniforms:{fogC:{value:new THREE.Color()},fogD:{value:.004},skyC:{value:new THREE.Color(.36,.55,.84)},ice:{value:hdIceTex()},iR:{value:new THREE.Vector4(F.s0,F.ds,F.n,F.nd)}},
  // hdB：x 離路中心、y 陰影線離路面的高度、z 路線位置、w 離牆腳多遠（沒有雪的地方給 9）
  vertexShader:'attribute vec4 hdB;varying vec4 vB;varying vec3 vW;varying float vZ;void main(){vB=hdB;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vec4 mv=viewMatrix*w;vZ=-mv.z;gl_Position=projectionMatrix*mv;}',
  fragmentShader:`uniform vec3 fogC,skyC;uniform float fogD;uniform sampler2D ice;uniform vec4 iR;varying vec4 vB;varying vec3 vW;varying float vZ;
float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x),f.y);}
void over(inout vec3 c,inout float a,vec3 c2,float a2){float o=a2+a*(1.-a2);c=o>0.?(c2*a2+c*a*(1.-a2))/o:c;a=o;}
void main(){float d=vB.x,s=vB.z,ns=smoothstep(110.,45.,vZ);
 vec3 V=normalize(cameraPosition-vW);float fr=pow(1.-clamp(V.y,0.,1.),4.);
 float a=n2(vec2(d*1.1+s*.05,s*.31)),b=n2(vec2(d*3.7,s*1.9)),c=mix(.5,n2(vec2(d*13.,s*8.)),ns);
 // 陰影邊：照牆頂的高低起伏，半影約 40 cm
 float sh=smoothstep(-.26,.26,vB.y+(n2(vec2(s*.55,d*.35))-.5)*.75+(b-.5)*.18);
 // 融雪水：整片路面都是濕的（深色、順著路有深有淡），越靠牆腳越濕，低角度反一點天光
 float str=n2(vec2(d*1.7+s*.035,s*.085)),wet=mix(.26,.56,smoothstep(.25,.75,str*.7+a*.3));wet=max(wet,.66*smoothstep(1.15,.25,vB.w+(a-.5)*.9+(b-.5)*.35));
 wet*=smoothstep(8.5,3.,vB.w)*(1.-.35*sh);vec3 col=vec3(.040,.047,.058)+skyC*fr*(.20+.30*str);float al=wet;
 over(col,al,vec3(.028,.042,.070)+skyC*fr*.06,.60*sh);
 // 冰：同一張「厚薄」表（0.5 以上＝真的會滑）；薄的地方透得到柏油和標線
 vec2 uv=vec2((d+3.9)/7.8*(iR.w-1.)+.5,(s-iR.x)/iR.y+.5)/iR.wz;float f=(s>iR.x&&s<iR.x+iR.y*iR.z)?texture2D(ice,uv).r:0.;
 f+=((b-.5)*.13+(c-.5)*.07)*smoothstep(.05,.3,f);float ia=smoothstep(.30,.74,f);
 float rut=exp(-pow((abs(d)-2.26)*2.4,2.))+exp(-pow((abs(d)-.74)*2.4,2.));                                         // 車輪走過的兩條磨得比較薄
 vec3 ic=mix(vec3(.27,.36,.47),vec3(.60,.69,.79),smoothstep(.42,.95,f)*.80+(b-.5)*.30+(c-.5)*.16)+skyC*fr*.42;
 float rim=smoothstep(.24,.36,f)*(1.-smoothstep(.36,.52,f));over(col,al,vec3(.022,.028,.038)+skyC*fr*.35,rim*.42);   // 冰邊一圈化開的水
 over(col,al,ic,ia*(.77-.15*rut+.10*(b-.5)));
 // 牆腳：零碎的殘雪（貼地、很薄，壓得過去）
 float sn=n2(vec2(d*2.3+s*.2,s*1.15))*.62+b*.28+c*.14+.62*smoothstep(.85,-.05,vB.w+(a-.5)*.7)-.12*sh;float sa=smoothstep(.80,.93,sn)*smoothstep(8.,3.,vB.w);
 over(col,al,mix(vec3(.74,.80,.86),vec3(.33,.43,.60),sh)*(.9+.2*c),sa*.88);
 float fg=1.-exp(-fogD*fogD*vZ*vZ);al*=smoothstep(4.15,4.0,abs(d));if(al<.01)discard;gl_FragColor=linearToOutputTexel(vec4(mix(col,fogC,fg),al));}`});
 m.userData.shared=true;return HD18.ovMat=m;}
const HD_OVC=[[4.1,.08],[3,.08],[2.5,.045],[-2.5,.045],[-3,.08],[-4.1,.08]];   // 路面剖面：|d|≥3 的路肩比車道高 4 cm，疊層跟著走
function hdOvBuild(){const T=hdTab(),mat=hdOvMat(),a=430,b=T.N-1;for(let s0=a;s0<b;s0+=60){const s1=Math.min(b,s0+60),nr=s1-s0+1,P=[],B=[],idx=[];
  for(let r=0;r<nr;r++){const s=s0+r,p=pts[Math.min(s,pts.length-1)],w9=[0,1].map(q=>T.W[q][s]>.12?T.F[q][s]:99);HD_OVC.forEach(([d,y],c)=>{P.push(p.x+d*Math.cos(p.h),p.y+y,p.z-d*Math.sin(p.h));B.push(d,hdE(s,d),s,Math.min(9,w9[d>0?0:1]-Math.abs(d)));if(r&&c){const k=r*6+c;idx.push(k-7,k-6,k-1,k-6,k,k-1);}});}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('hdB',new THREE.Float32BufferAttribute(B,4));g.setIndex(idx);g.computeBoundingSphere();
  const m=new THREE.Mesh(g,mat);m.renderOrder=1;m.userData.hdOv=1;m.userData.lbNoRecv=1;world.add(m);}}
// 路面底色：路肩（|d|≥3）原本畫得比車道淺一截，像人行道 → 有雪的路段改成和車道一樣，再由上面的疊層做濕邊和殘雪
function hdRoadTone(){const N=pts.length;for(const o of world.children){if(!o.isGroup||!o.children[0]||!(o.children[0].material===MAT.road||o.children[0].material===MAT.roadWet||o.children[0].material===MAT.roadGloss))continue;const C=o.children[0].geometry.attributes.color;if(C.count!==N*17)continue;const A=C.array;
  for(let r=440;r<N;r++){const k=CM.ss(440,520,r);for(const[c,q]of[[0,3],[1,3],[2,3],[14,13],[15,13],[16,13]])for(let j=0;j<3;j++){const i=(r*17+c)*3+j;A[i]=lerp(A[i],A[(r*17+q)*3+j],k);}}C.needsUpdate=true;return;}}
