/* ---------- 房子：峠頂的休息站、二世谷的木屋（原創造型，不仿任何真實飯店） ---------- */
// 本地座標：x 沿牆、y 往上、z 朝馬路（+z＝面向路）；F＝世界矩陣
function nisFrameM(s,d,turn){const p=posAt(s,d),h=p.h+(d>0?-Math.PI/2:Math.PI/2)+(turn||0);return{M:new THREE.Matrix4().makeRotationY(h).setPosition(p.x,p.y,p.z),h,p};}
const nisBx=(W,F,x0,x1,y0,y1,z0,z1,c)=>{const g=new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0);g.translate((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);W.geo(g.applyMatrix4(F.M),c);};
const _nisV=new THREE.Vector3();const nisPt=(F,x,y,z)=>{_nisV.set(x,y,z).applyMatrix4(F.M);return[_nisV.x,_nisV.y,_nisV.z];};
const nisDir=(F,x,y,z)=>{_nisV.set(x,y,z).transformDirection(F.M);return[_nisV.x,_nisV.y,_nisV.z];};
// 窗：不吃光的亮面（k 亮度），一扇一扇
function nisWin(G,F,x0,x1,y0,y1,z,k,cool){const A=nisPt(F,x0,y0,z),B=nisPt(F,x1,y0,z),C=nisPt(F,x1,y1,z),D=nisPt(F,x0,y1,z),c=cool?[.42*k,.55*k,.66*k]:[1*k,.72*k,.4*k],t=cool?[.6*k,.7*k,.78*k]:[1*k,.82*k,.55*k];for(const[p,q]of[[A,c],[B,c],[C,t],[A,c],[C,t],[D,t]]){G.P.push(...p);G.C.push(...q);}}
// 斜屋頂＋厚積雪：屋脊沿 x（ridge='x'）或沿 z
function nisRoof(W,F,x0,x1,z0,z1,y,rise,ov,ridge,t,col,top){const SN=top||CM.lin(0xe3eaf2),SS=CM.lin(0xb3c2d6);x0-=ov;x1+=ov;z0-=ov;z1+=ov;const mz=(z0+z1)/2,mx=(x0+x1)/2,V=(x,yy,z)=>nisPt(F,x,yy,z);
 const f=(yo,c,cs)=>{if(ridge==='x'){W.quad(V(x0,y+yo,z1),V(x1,y+yo,z1),V(x0,y+rise+yo,mz),V(x1,y+rise+yo,mz),c,nisDir(F,0,1,.5));W.quad(V(x0,y+yo,z0),V(x1,y+yo,z0),V(x0,y+rise+yo,mz),V(x1,y+rise+yo,mz),c,nisDir(F,0,1,-.5));}
  else{W.quad(V(x1,y+yo,z0),V(x1,y+yo,z1),V(mx,y+rise+yo,z0),V(mx,y+rise+yo,z1),c,nisDir(F,.5,1,0));W.quad(V(x0,y+yo,z0),V(x0,y+yo,z1),V(mx,y+rise+yo,z0),V(mx,y+rise+yo,z1),c,nisDir(F,-.5,1,0));}};
 f(t,SN);
 // 簷口：雪的厚度＋屋簷板
 const edge=(a,b,n)=>{const e=(p,yy)=>[p[0],p[1]+yy,p[2]];W.quad(e(a,0),e(b,0),e(a,t),e(b,t),SS,n);W.quad(e(a,-.28),e(b,-.28),e(a,0),e(b,0),col,n);};
 if(ridge==='x'){edge(V(x0,y,z1),V(x1,y,z1),nisDir(F,0,0,1));edge(V(x0,y,z0),V(x1,y,z0),nisDir(F,0,0,-1));for(const x of[x0,x1]){const n=nisDir(F,x===x0?-1:1,0,0);edge(V(x,y,z0),V(x,y+rise,mz),n);edge(V(x,y+rise,mz),V(x,y,z1),n);}}
 else{edge(V(x1,y,z0),V(x1,y,z1),nisDir(F,1,0,0));edge(V(x0,y,z0),V(x0,y,z1),nisDir(F,-1,0,0));for(const z of[z0,z1]){const n=nisDir(F,0,0,z===z0?-1:1);edge(V(x0,y,z),V(mx,y+rise,z),n);edge(V(mx,y+rise,z),V(x1,y,z),n);}}}
function nisGable(W,F,x0,x1,z,y,rise,c,axis){const n=axis==='x'?null:nisDir(F,0,0,z>0?1:-1);W.tri(nisPt(F,x0,y,z),nisPt(F,x1,y,z),nisPt(F,(x0+x1)/2,y+rise,z),c,n);}
/* 峠頂：道の駅風的木造兩層樓，正面大窗、門口的旗子和販賣機，停車場裡停著積雪的車 */
function nisPass(W,B,G){const F=nisFrameM(1640,30,0),L=CM.lin,WD=L(0x6b4a34),WD2=L(0x503627),CR=L(0xcfc7b8),BASE=L(0x75787a),DK=L(0x2c2622);
 nisBx(W,F,-20,20,0,.7,-9,3,BASE);nisBx(W,F,-20,20,.7,3.9,-9,2.6,CR);nisBx(W,F,-20,20,3.9,7.2,-9,2.6,WD);nisBx(W,F,-20.2,20.2,3.75,4.05,-9,2.9,WD2);
 for(let x=-20;x<=20.01;x+=5)nisBx(W,F,x-.16,x+.16,.7,7.2,2.5,2.85,DK);
 for(let i=0;i<8;i++){const x=-20+i*5;if(i!==3&&i!==4)nisWin(G,F,x+.5,x+4.5,1.3,3.3,2.63,.62);nisWin(G,F,x+.45,x+4.55,4.5,6.6,2.63,.5+.12*((i*7)%3));}
 nisRoof(W,F,-20,20,-9,2.6,7.2,4.2,1.5,'x',.75,DK);for(const x of[-20,20])W.tri(nisPt(F,x,7.2,-9),nisPt(F,x,7.2,2.6),nisPt(F,x,11.4,-3.2),WD,nisDir(F,x>0?1:-1,0,0));
 // 門廊
 nisBx(W,F,-5.4,5.4,3.6,3.85,2.6,6.4,DK);nisBx(W,F,-5.6,5.6,3.85,4.4,2.5,6.7,L(0xe3eaf2));for(const x of[-5,5])nisBx(W,F,x-.18,x+.18,0,3.6,5.9,6.25,DK);nisWin(G,F,-4,4,.75,3.2,2.66,.85);for(const x of[-1.35,1.35,0])nisBx(W,F,x-.06,x+.06,.7,3.3,2.6,2.72,DK);
 {const q=nisPt(F,0,5.3,2.95);nisBoard(B,'alt',q[0],q[1],q[2],F.h,5.4,2.4);const t=nisPt(F,12.4,2.6,2.9);nisBoard(B,'toi',t[0],t[1],t[2],F.h,1.7,1.0);}
 // 販賣機（沒有品牌）、揚げいも的旗子
 for(const[x,c]of[[-9.2,0xb8342f],[-7.9,0x2f62a8],[-6.6,0xe6e8ea]]){nisBx(W,F,x-.52,x+.52,0,1.86,2.95,3.75,L(c));nisWin(G,F,x-.42,x+.42,.95,1.72,3.77,.95,1);}
 for(let i=0;i<5;i++){const x=8+i*1.9,a=nisPt(F,x,1.75,5.2),b=nisPt(F,x-.42,1.55,5.2);W.geo(CM.T(new THREE.CylinderGeometry(.03,.03,3.1,5),b[0],b[1],b[2]),L(0xdfe3e6));nisBoard(B,'agi',a[0],a[1]+.2,a[2],F.h,.74,1.98);}
 // 除雪堆在停車場兩頭
 for(const[x,z,r]of[[-31,6,3.6],[-33,1,4.4],[31,5,4],[33.5,0,4.6]]){const q=nisPt(F,x,0,z),g=new THREE.SphereGeometry(1,12,6,0,Math.PI*2,0,Math.PI/2);g.scale(r*1.35,r*.62,r);W.geo(CM.T(g,q[0],q[1]-.1,q[2],0,F.h),L(0xdde5ee));}
 nisSign(B,W,'park',1608,4.8,1.1,1.1,2.4);}
/* 二世谷：三種造型的木屋（尖屋頂 A-frame、兩層木屋、方盒子），前面是雪堆、招牌、燈 */
function nisLodge(W,B,G,s,d,kind,seed,sign){const R=rng(seed),F=nisFrameM(s,d,(R()-.5)*.1),L=CM.lin,wd=[0x7a553a,0x5b4032,0x8a6a4c,0x3f3a38][seed%4],WD=L(wd),DK=L(0x2a2523),CON=L(0x8d8f8f),lit=.55+R()*.35;
 if(kind===0){const w=5.4,h=11,dp=6;const V=(x,y,z)=>nisPt(F,x,y,z);W.tri(V(-w,0,dp),V(w,0,dp),V(0,h,dp),WD,nisDir(F,0,0,1));W.tri(V(-w,0,-dp),V(w,0,-dp),V(0,h,-dp),WD,nisDir(F,0,0,-1));
  nisRoof(W,F,-w,w,-dp,dp,0,h,.7,'z',.12,DK,L(0x4a4340));{const q=.42,xx=(w+.7)*(1-q),yy=h*q;for(const sx of[1,-1])for(let k=0;k<6;k++){const z0=-dp-.7+k*(2*dp+1.4)/6,z1=z0+(2*dp+1.4)/6,j=.10*Math.sin(k*2.3+seed),j2=.10*Math.sin((k+1)*2.3+seed);W.quad(V(sx*xx*(1+j),yy-h*j*(1-q)+.55,z0),V(sx*xx*(1+j2),yy-h*j2*(1-q)+.55,z1),V(0,h+.6,z0),V(0,h+.6,z1),L(0xe3eaf2),nisDir(F,sx*.9,.5,0));W.quad(V(sx*xx*(1+j),yy-h*j*(1-q)+.1,z0),V(sx*xx*(1+j2),yy-h*j2*(1-q)+.1,z1),V(sx*xx*(1+j),yy-h*j*(1-q)+.55,z0),V(sx*xx*(1+j2),yy-h*j2*(1-q)+.55,z1),L(0xb3c2d6),nisDir(F,sx,-.3,0));}}for(let r=0;r<4;r++){const y0=.5+r*2.3,hw=(w-.9)*(1-(y0+2)/h);if(hw<.5)break;const n=Math.max(1,Math.round(hw/1.1));for(let k=-n;k<n;k++)nisWin(G,F,k*hw/n+.07,(k+1)*hw/n-.07,y0,y0+1.9,dp+.04,lit*(R()<.25?.35:1));nisBx(W,F,-hw-.9,hw+.9,y0+2.02,y0+2.2,dp-.05,dp+.12,DK);}
  nisBx(W,F,-3.4,3.4,2.35,2.55,dp,dp+1.6,DK);nisBx(W,F,-3.5,3.5,2.55,2.85,dp+.1,dp+1.65,L(0xe3eaf2));}
 else if(kind===1){const w=7+R()*2,dp=5,fl=R()<.5?3:2,H=.6+fl*2.9;nisBx(W,F,-w,w,0,3.1,-dp,dp,CON);nisBx(W,F,-w-.1,w+.1,3.1,H,-dp-.1,dp+.1,WD);
  for(let k=1;k<fl;k++)nisBx(W,F,-w*.7,w*.7,3.0+(k-1)*2.9,3.2+(k-1)*2.9,dp,dp+1.35,DK);for(let k=0;k<fl;k++)for(let x=-w+.8;x<w-1.6;x+=2.35)if(R()<.86)nisWin(G,F,x,x+1.6,.85+k*2.9,2.55+k*2.9,dp+(k?.14:.04),lit*(R()<.3?.3:1));
  for(let k=1;k<fl;k++){nisBx(W,F,-w*.7,w*.7,4.05+(k-1)*2.9,4.15+(k-1)*2.9,dp+1.25,dp+1.33,DK);nisBx(W,F,-w*.7,w*.7,3.2+(k-1)*2.9,3.42+(k-1)*2.9,dp+.3,dp+1.33,L(0xe3eaf2));}
  const rz=3.2+R();nisRoof(W,F,-w,w,-dp,dp,H,rz,1.1,'z',.62,DK);nisGable(W,F,-w,w,dp+.1,H,rz,WD);nisGable(W,F,-w,w,-dp-.1,H,rz,WD);nisWin(G,F,-1.4,1.4,H+.35,H+rz*.55,dp+.14,lit);}
 else{const w=8,dp=5.5,H=8.6+R()*2.6;nisBx(W,F,-w,w,0,H,-dp,dp,L(0x3b3e42));nisBx(W,F,-w*.15,w+.12,3.2,H-.6,dp-.2,dp+.16,WD);nisBx(W,F,-w-.3,w+.3,H,H+.75,-dp-.3,dp+.4,L(0xe3eaf2));nisBx(W,F,-w-.35,w+.35,H-.25,H,-dp-.35,dp+.45,DK);
  for(let y=.7;y<H-2;y+=2.8)for(let x=-w+.6;x<w-2;x+=2.9)if(R()<.88)nisWin(G,F,x,x+2.3,y,y+2.05,dp+.19,lit*(R()<.3?.32:1));}
 const zf=kind===0?7.6:kind===1?6.6:6;if(sign){const q=nisPt(F,-3.2,1.9,zf);W.geo(CM.T(new THREE.BoxGeometry(2.5,1.35,.1),q[0],q[1],q[2],0,F.h),DK);const a=nisPt(F,-3.2,1.9,zf+.07);nisBoard(B,sign,a[0],a[1],a[2],F.h,2.3,1.15);for(const x of[-4.2,-2.2]){const p=nisPt(F,x,.7,zf);W.geo(CM.T(new THREE.BoxGeometry(.12,1.6,.12),p[0],p[1],p[2]),DK);}}
 for(let k=0;k<3;k++){const q=nisPt(F,(k-1)*6+R()*2,-.1,zf+.6+R()),g=new THREE.SphereGeometry(1,9,5,0,Math.PI*2,0,Math.PI/2),r=1+R();g.scale(r*1.7,r*.8,r);W.geo(CM.T(g,q[0],q[1],q[2],0,F.h),L(0xd8e1ec));}}
function nisVillage(W,B,G){const V=NIS_E.VIL;[[3672,17,1,31,'inn'],[3700,-18,2,12,null],[3722,16,0,13,null],[3752,-17,1,22,'ski'],[3768,18,2,15,'cafe'],[3800,-17,0,17,null],[3812,17,1,41,null],[3846,-19,2,18,'inn'],[3862,16.5,0,19,'ski'],[3896,17,1,33,null],[3902,-17,1,23,'cafe'],[3956,-18,2,24,null],[3972,17.5,0,25,'inn'],[4006,-17,1,26,null],[4048,-18,0,27,null],[4052,18,1,36,null]].forEach(([s,d,k,sd,sg])=>nisLodge(W,B,G,s,d,k,sd,sg));
 for(const[s,d,k,sd]of[[3690,44,1,51],[3740,-42,1,52],[3790,46,2,53],[3850,-46,1,54],[3930,44,1,55],[3990,-44,2,56]])nisLodge(W,B,G,s,d,k,sd,null);
 // 街燈（柱子站在雪牆後面，撞不到）：燈頭＋光暈
 const L=CM.lin,GAL=L(0x4a4f55),gl=[];for(let s=V[0]+16,k=0;s<V[1]-10;s+=27,k++){const sd=k%2?-1:1;if(Math.abs(s-NIS_E.CW)<8)continue;const p=posAt(s,sd*5.4),q=posAt(s,sd*4.2);W.geo(CM.T(new THREE.CylinderGeometry(.07,.1,5.2,7),p.x,p.y+2.6,p.z),GAL);W.geo(CM.T(new THREE.BoxGeometry(1.5,.09,.09),(p.x+q.x)/2,p.y+5.15,(p.z+q.z)/2,0,p.h),GAL);W.geo(CM.T(new THREE.BoxGeometry(.5,.14,.26),q.x,q.y+5.08,q.z,0,p.h),GAL);gl.push(q.x,q.y+4.95,q.z);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(gl,3));const m=new THREE.Points(g,NIS.mat.glow);m.frustumCulled=false;m.renderOrder=5;m.userData.nis='glow';world.add(m);NIS.glow=m;}
/* ---------- 材質、整體建造 ---------- */
function nisMats(){if(NIS.mat)return;const L=o=>new THREE.MeshLambertMaterial(Object.assign({vertexColors:true},o));
 const T=NIS.mat={field:L({map:MAT.terrain.map}),tree:L({side:THREE.DoubleSide}),site:L({side:THREE.DoubleSide}),tube:new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}),win:new THREE.MeshBasicMaterial({vertexColors:true}),
  sign:new THREE.MeshBasicMaterial({map:nisTex()}),ski:L({}),
  glow:new THREE.PointsMaterial({map:lightTex,color:0xffd9a0,size:2.2,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending}),
  puff:new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:0},map:{value:lightTex},px:{value:500},col:{value:new THREE.Color(.93,.95,.98)}},
   vertexShader:'attribute vec4 pv;uniform float t,px;varying float vA;void main(){float a=t-pv.w,k=clamp(a/2.6,0.,1.);vec3 p=position+pv.xyz*a*(1.-.45*k);p.y+=.35*a;vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;vA=(a<0.||a>2.6)?0.:smoothstep(0.,.12,k)*(1.-smoothstep(.35,1.,k));gl_PointSize=vA>0.?clamp(px*(2.2+5.2*k)/max(-mv.z,.8),2.,900.):0.;vA*=smoothstep(.6,3.,-mv.z);}',
   fragmentShader:'uniform sampler2D map;uniform vec3 col;varying float vA;void main(){vec2 q=gl_PointCoord-.5;float r=length(q)*2.;float a=smoothstep(1.,.1,r+.16*sin(q.x*17.+q.y*9.)*sin(q.y*21.-q.x*5.))*vA*.42;if(a<.01)discard;gl_FragColor=linearToOutputTexel(vec4(col,a));}'})};
 for(const k in T)T[k].userData.shared=true;}
function nisBuild(lv){nisMats();const E=NIS_E,W=new CM.Buf(),W2=new CM.Buf(),W3=new CM.Buf(),mk=()=>({P:[],U:[],C:[]}),B=mk(),G1=mk(),G2=mk();
 nisTerrain();const F=nisField();nisForest(F);nisReseat();
 nisGallery(W);nisPiers(W);nisArrows();nisShelter(W2,B);nisPass(W2,B,G1);nisVillage(W3,B,G2);
 nisSign(B,W,'guide',86,5.6,3.6,2.7,2.6,1);nisSign(B,W2,'alt',1532,5.6,3.6,1.8,2.7,1);nisSign(B,W2,'eki',1566,5.2,1.9,1.9,2.5,1);nisSign(B,W2,'eng',1890,5.1,1.7,1.7,2.4,1);nisSign(B,W3,'junc',3560,5.6,3.4,2.55,2.6,1);
 for(const b of[W,W2,W3]){const m=new THREE.Mesh(b.build(),NIS.mat.site);m.userData.nis='site';world.add(m);}
 {const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(B.P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(B.U,2));g.computeBoundingSphere();const m=new THREE.Mesh(g,NIS.mat.sign);m.userData.nis='sign';world.add(m);}
 NIS.win=null;for(const G of[G1,G2]){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(G.P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(G.C,3));g.computeBoundingSphere();const m=new THREE.Mesh(g,NIS.mat.win);m.userData.nis='win';world.add(m);}
 // 對向大車的雪煙：90 顆，重複使用
 {const n=90,g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));const a=new Float32Array(n*4);for(let i=0;i<n;i++)a[i*4+3]=-99;g.setAttribute('pv',new THREE.BufferAttribute(a,4));const m=new THREE.Points(g,NIS.mat.puff);m.frustumCulled=false;m.renderOrder=6;m.visible=false;m.userData.nis='puff';world.add(m);NIS.puff={m,n,i:0,acc:0,t:0,R:rng(551)};}
 // 滑雪客扛的雪板（跟著人走）
 {const b=new CM.Buf();for(const x of[-.05,.05])b.geo(CM.T(new THREE.BoxGeometry(.075,.03,1.72),x,0,0),CM.lin(x<0?0x9c3a34:0x35597f));const im=new THREE.InstancedMesh(b.build(),NIS.mat.ski,NIS_WK.length);im.count=0;im.frustumCulled=false;im.userData.nis=im.userData.v19=1;world.add(im);NIS.skis=im;}
 // 峠頂停車場的入口：交給雪牆開口系統（開口、碰撞、出來要先停）
 for(const k of['nisIn','nisOut'])SNG.pend.push({k,s:E.LOT,sd:1,hq:true,y0:posAt(E.LOT,0).y+SNG.PLZ});   // 入口在前、出口在後，開進去不用倒車就能出來
 const y=nisYotei(),h=posAt(3250,0).h;y.position.set(Math.sin(h-.015)*560,0,Math.cos(h-.015)*560);
 lv.gameWall=nisWall;}
{const _s=sngSpec;sngSpec=function(e){if(e.k==='nisIn'||e.k==='nisOut'){const m=e.s+(e.k==='nisIn'?-20:21);return{c:[m-7,m+7],p:[e.s-36,e.s+36],fl:null,deep:true,min:12,shift:3};}return _s.apply(this,arguments);};}
// 覆道、防雪棚裡兩側是硬的牆；其他地方照原本（雪牆、橋欄杆）
function nisWall(s,d){const E=NIS_E;if(!nisIn(E.GAL,s,.5)&&!nisIn(E.SHL,s,.5))return null;const ad=Math.abs(d);if(ad<=BANK)return false;WA.ax=0;WA.sgn=d>0?1:-1;WA.p=ad-BANK;WA.kind='rail';return true;}
{const _b=visBuildLamps;visBuildLamps=function(lv){if(nisIs(lv)){VISL.list.length=0;VISL.im=null;VISL.glow=null;return;}return _b.apply(this,arguments);};}   // 山路沒有路燈；聚落的燈自己放
{const _b=stBlockers;stBlockers=function(lv){const X=_b.apply(this,arguments);if(nisIs(lv))X.push([-50,1e5]);return X;};}
{const _p=stPlan;stPlan=function(lv){const r=_p.apply(this,arguments);if(nisIs(lv)&&r)r.noDec=[[-50,1e5]];return r;};}   // 山路不放人孔蓋、修補痕、路邊雜物
/* 世界都建好之後：覆道和防雪棚裡面的雪牆、反光桿、矢羽根收掉；羊蹄山那一段雪牆放低（看得到田野） */
const NIS_WK_H=[[2900,1],[3000,.5],[3480,.5],[3620,.85]];
function nisFinal(lv){const on=nisIs(lv)&&!!world;if(NIS.yo)NIS.yo.visible=false;for(const m of FJ.rings)if(on)m.scale.y=.5;else if(NIS.on&&!(lv&&lv.key==='fuji'))m.scale.y=1;NIS.on=on;if(!on){NIS.puff=NIS.skis=NIS.glow=NIS.exit=null;return;}
 const E=NIS_E,inS=s=>nisIn(E.SHL,s,.6),inG=s=>nisIn(E.GAL,s,.6);
 for(const o of nisTerrs()){const vs=VISD.sides.find(q=>q&&q.geo.attributes.position===o.children[0].geometry.attributes.position),T=nisTerrGrid(o,(p,r,c,dd,y)=>{const ad=Math.abs(dd),s=p.s;let h=null;
   if(inS(s)&&ad<9)h=ad<4.75?-.5:dd<0?Math.min(4.6,1.6+(ad-4.8)*2.2):1.1+(ad-4.8)*.25;
   else if(inG(s)&&ad<9)h=ad<4.75?-.6:dd<0?5.7+(ad-4.8)*.25:-1.1-(ad-4.8)*.5;
   else if(ad<7&&s>2900&&y>.1&&!inBridge(s))h=.06+(y-.06)*nisKn(NIS_WK_H,s);
   if(h!=null&&vs)vs.orig[(r*vs.cols+c)*3+1]=p.y+h;return h;});if(T)nisTerrDone(o,T);}
 // 收掉站在裡面的小東西（反光桿、矢羽根…）
 const gone=(s,ad)=>(nisIn(E.SHL,s,3)||nisIn(E.GAL,s,3))&&ad<7.5;let hid=0;world.traverse(o=>{if(!o.isInstancedMesh||o.userData.nis||treeIMs.includes(o))return;const{n,arr}=sngInstArr(o);let ch=false,hint=0;for(let i=0;i<n;i++){const k=i*16;if(arr[k]===0&&arr[k+5]===0)continue;const x=arr[k+12],z=arr[k+14];let b=-1;for(const s of[348,398,448,2070,2120,2175,2230,2280]){const q=pts[s];if((q.x-x)**2+(q.z-z)**2<1300){b=s;break;}}if(b<0)continue;const l=locate(x,z,b);if(!gone(l.s,Math.abs(l.d)))continue;for(let j=0;j<11;j++)arr[k+j]=0;hid++;ch=true;}if(ch)o.instanceMatrix.needsUpdate=true;});
 VIS2.lastWinS=-1e9;VISG.dirty=true;NIS.stat.hid=hid;N5.statW=null;}
queueMicrotask(()=>{const _bw=buildWorld;buildWorld=function(lv){const mr=Math.random;const r=_bw.apply(this,arguments);Math.random=visR;try{nisFinal(lv);}catch(e){nisLog(e,'final');}finally{Math.random=mr;}return r;};});
