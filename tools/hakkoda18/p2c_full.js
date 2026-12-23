/* ---------- 完整版：山麓、開始有雪、酸ヶ湯、地獄沼、雪原、睡蓮沼 ---------- */
const HD_JPF='"Hiragino Sans","Noto Sans CJK JP","Noto Sans JP","Noto Sans TC",sans-serif';
const hdC=h=>CM.lin(h);
// 一個地點的小座標：x＝往左、y＝往上、z＝沿著路往前；ry 再轉
function hdSite(s,d,ry){const p=posAt(s,d),H=p.h+(ry||0),c=Math.cos(H),n=Math.sin(H);return{p,H,T:(x,y,z)=>[p.x+x*c+z*n,p.y+y,p.z-x*n+z*c],put:(g,x,y,z,a)=>CM.T(g,p.x+x*c+z*n,p.y+y,p.z-x*n+z*c,0,H+(a||0),0)};}
const hdBox=(b,S,w,h,l,x,y,z,col,a)=>b.geo(S.put(new THREE.BoxGeometry(w,h,l),x,y,z,a),col);
// 一區一個網格（視線外不畫）：dist＝超過多遠不畫；tag 讓「路邊實體」的碰撞掃描跳過（都在牆後面，車碰不到）
function hdAddMesh(b,mat,dist,tag){if(!b.P.length)return null;const m=new THREE.Mesh(b.build(),mat||hdLam());m.geometry.computeBoundingSphere();m.userData.hdProp=tag||1;world.add(m);if(dist)HD18.dress.push({m,x:m.geometry.boundingSphere.center.x,z:m.geometry.boundingSphere.center.z,r:dist+m.geometry.boundingSphere.radius});return m;}
let HD_LAM=null;function hdLam(){if(HD_LAM)return HD_LAM;HD_LAM=new THREE.MeshLambertMaterial({vertexColors:true});HD_LAM.userData.shared=true;return HD_LAM;}
/* ---------- 樹枝、樹影：跟著每一組樹（同一個順序、同一個數量），樹少畫時影子也跟著少 ---------- */
let HD_TWT=null,HD_SHT=null;
function hdTwigTex(){if(HD_TWT)return HD_TWT;const R=rng(18611);HD_TWT=canvasTex(256,256,(g,W,H)=>{g.clearRect(0,0,W,H);g.lineCap='round';
  const br=(x,y,a,l,w,n)=>{const x1=x+Math.cos(a)*l,y1=y-Math.sin(a)*l;g.strokeStyle=n>2?'#a39a90':n>0?'#a5988c':'#b39c8e';g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo((x+x1)/2+(R()-.5)*l*.25,(y+y1)/2,x1,y1);g.stroke();if(n<=0)return;const k=n>2?3:2+(R()<.6?1:0);for(let i=0;i<k;i++)br(lerp(x,x1,.5+.5*R()),lerp(y,y1,.5+.5*R()),lerp(a+(i-(k-1)/2)*(.55+R()*.3)+(R()-.5)*.2,1.57,.14),l*(.58+R()*.16),Math.max(1.2,w*.56),n-1);};
  for(const[x,a,l]of[[128,1.57,96],[122,1.98,84],[134,1.16,84],[126,2.4,60],[131,.74,60]])br(x,212,a,l*.86,6,4);g.strokeStyle='#a39a90';g.lineWidth=9;g.beginPath();g.moveTo(128,256);g.lineTo(128,208);g.stroke();});HD_TWT.anisotropy=4;return HD_TWT;}
// 影子圖：左半＝トドマツ、右半＝沒有葉子的樹；v＝0 樹根、1 樹梢。樹根周圍一圈是融雪露出來的地面（根開き）
function hdShTex(){if(HD_SHT)return HD_SHT;const S=256,c=document.createElement('canvas');c.width=S;c.height=S;const g=c.getContext('2d'),R=rng(18621);
 g.filter='blur(2.2px)';g.fillStyle=g.strokeStyle='rgba(34,56,98,1)';const Y=t=>S-34-t*(S-44);
 for(let i=0;i<9;i++){const t=.05+i/9*.95,w=(1-t)*46+3;g.beginPath();g.moveTo(64-w,Y(t-.05)+R()*4);g.lineTo(64,Y(Math.min(1,t+.17)));g.lineTo(64+w,Y(t-.05)+R()*4);g.closePath();g.fill();}
 g.lineWidth=7;g.beginPath();g.moveTo(64,Y(0));g.lineTo(64,Y(.2));g.stroke();
 g.globalAlpha=.8;const br=(x,t,a,l,w,n)=>{const x1=x+Math.cos(a)*l,t1=t+Math.sin(a)*l/190;g.lineWidth=w;g.beginPath();g.moveTo(x,Y(t));g.lineTo(x1,Y(t1));g.stroke();if(n)for(const q of[-.5,.45])br(x1,t1,a+q+(R()-.5)*.3,l*.68,Math.max(1.6,w*.62),n-1);};g.lineWidth=6;g.beginPath();g.moveTo(192,Y(0));g.lineTo(192,Y(.42));g.stroke();for(const a of[1.57,2.2,.95,2.6,.55])br(192,.3+R()*.12,a,36,4,3);
 g.globalAlpha=1;g.filter='blur(4px)';for(const x of[64,192]){g.fillStyle='rgba(66,56,42,.95)';g.beginPath();g.ellipse(x,Y(0),x<128?25:19,20,0,0,6.3);g.fill();}
 const tx=new THREE.CanvasTexture(c);tx.encoding=THREE.sRGBEncoding;tx.anisotropy=4;return HD_SHT=tx;}
let HD_TM=null;
function hdTreeMats(){if(HD_TM)return HD_TM;const q=(u0,u1)=>{const g=new THREE.BufferGeometry(),z0=-34/212,P=[-.5,0,z0,.5,0,z0,.5,0,1,-.5,0,1];g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute([u0,0,u1,0,u1,.961,u0,.961],2));g.setIndex([0,2,1,0,3,2]);g.userData.shared=true;return g;};
 const sh=new THREE.MeshBasicMaterial({map:hdShTex(),transparent:true,depthWrite:false,opacity:.46,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6});sh.userData.shared=true;
 const tw=new THREE.MeshLambertMaterial({map:hdTwigTex(),alphaTest:.30,side:THREE.DoubleSide});tw.userData.shared=true;const T=new THREE.BufferGeometry(),P=[],U=[],N=[],I=[];for(let k=0;k<3;k++){const a=k*Math.PI/3+.2,x=Math.cos(a)*2.7,z=Math.sin(a)*2.7,o=k*4;P.push(-x,-.1,-z,x,-.1,z,x,8.4,z,-x,8.4,-z);U.push(0,0,1,0,1,1,0,1);for(let i=0;i<4;i++)N.push(0,1,0);I.push(o,o+1,o+2,o,o+2,o+3);}
 T.setAttribute('position',new THREE.Float32BufferAttribute(P,3));T.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));T.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));T.setIndex(I);T.userData.shared=true;return HD_TM={sh,tw,T,g:[q(0,.5),q(.5,1)]};}
function hdNearI(x,z){let b=0,bd=1e18;for(let i=0;i<pts.length;i+=8){const q=pts[i],d=(q.x-x)**2+(q.z-z)**2;if(d<bd){bd=d;b=i;}}return b;}
function hdTreeDress(lv){const TM=hdTreeMats(),bareG=f24TreeGeo('hdbare').hi,M=new THREE.Matrix4(),P=new THREE.Vector3(),Q=new THREE.Quaternion(),S=new THREE.Vector3(),X=new THREE.Vector3(),Y=new THREE.Vector3(0,1,0),Z=new THREE.Vector3(),sd=HD18.sun,hl=Math.hypot(sd.x,sd.z),dx=-sd.x/hl,dz=-sd.z/hl,cot=hl/sd.y;HD18.tdr=[];
 for(const im of NK.treeIMs||[]){const n=im.userData.full,bare=im.userData.f24.hi===bareG,sh=new THREE.InstancedMesh(TM.g[bare?1:0],TM.sh,n);sh.frustumCulled=false;sh.renderOrder=0;
  for(let i=0;i<n;i++){im.getMatrixAt(i,M);M.decompose(P,Q,S);const k=S.y,i0=hdNearI(P.x,P.z),l=locate(P.x,P.z,i0),h=(bare?7.2:8.2)*k,yAt=(x,z)=>{const q=locate(x,z,l.i),w=hdW(q.s,q.d>0?1:-1),e=w>.3?hdF(q.s,q.d>0?1:-1)+HD_BAT*w+.45:4.6;return Math.abs(q.d)<e?null:v19TerrAt(lv,q.s,q.d);};
   const y0=v19TerrAt(lv,l.s,l.d);let f=1,y1=null;for(;f>.2;f-=.16){y1=yAt(P.x+dx*h*cot*f,P.z+dz*h*cot*f);if(y1!=null)break;}if(y1==null){f=.2;y1=y0;}
   const L=h*cot*f,w=k*(bare?6.2:4.4),a=yAt(P.x+dz*w*.4,P.z-dx*w*.4),b=yAt(P.x-dz*w*.4,P.z+dx*w*.4),sl=a!=null&&b!=null?(a-b)/.8:0;
   X.set(dz*w,sl,-dx*w);Z.set(dx*L,y1-y0,dz*L);M.makeBasis(X,Y,Z);M.setPosition(P.x,y0+.09,P.z);sh.setMatrixAt(i,M);}
  sh.userData.hdProp=6;sh.userData.g8=true;world.add(sh);let tw=null;if(bare){tw=new THREE.InstancedMesh(TM.T,TM.tw,n);tw.instanceMatrix=im.instanceMatrix;tw.frustumCulled=false;tw.userData.hdProp=6;tw.userData.g8=true;world.add(tw);}
  HD18.tdr.push({im,sh,tw});}}
function hdDressFrame(c){const A=HD18.tdr||[];for(let i=0;i<A.length;i++){const t=A[i],u=t.im.userData.f24.sph,d=Math.hypot(u.center.x-c.x,u.center.z-c.z)-u.radius,v=t.im.visible;t.sh.visible=v&&d<80;t.sh.count=t.im.count;if(t.tw){t.tw.visible=v;t.tw.count=t.im.count;if(v&&d>55)t.im.visible=false;}}   // 遠的闊葉樹只畫樹枝貼片（樹幹畫在同一張圖上）

 const B=HD18.dress;for(let i=0;i<B.length;i++){const q=B[i],x=q.x-c.x,z=q.z-c.z;q.m.visible=x*x+z*z<q.r*q.r;}}
// 遊戲原本的樹腳暗影會算到「這個畫質沒畫出來的樹」（雪地上會多出沒有樹的影子）；這一關的樹有自己的影子 → 那一套只留樹以外的東西
{const _b=lbShBuild;lbShBuild=function(){if(!hdIs(L)||!HD18.tdr)return _b.apply(this,arguments);const A=[],d=V22.decT,n=d&&d.count;for(const t of HD18.tdr)for(const o of[t.im,t.sh,t.tw])if(o&&!o.userData.lbNo){o.userData.lbNo=1;A.push(o);}if(d)d.count=0;try{return _b.apply(this,arguments);}finally{for(const o of A)o.userData.lbNo=0;if(d)d.count=n;}};}
/* ---------- 水面：小溪（往下流）、熱水池（乳白偏綠）、睡蓮沼還沒結冰的水 ---------- */
let HD_WAT=null;
function hdWatMat(){if(HD_WAT)return HD_WAT;HD_WAT=new THREE.ShaderMaterial({transparent:true,side:THREE.DoubleSide,uniforms:{tm:{value:0},fogC:{value:new THREE.Color()},fogD:{value:.004},skyC:{value:new THREE.Color(.36,.55,.84)}},
  // hdQ：x 橫向 −1～1（池子＝離中心 0～1）、y 沿著水流（m）、z 種類 0 溪 1 熱水池 2 沼
  vertexShader:'attribute vec3 hdQ;varying vec3 vQ;varying vec3 vW;varying float vZ;void main(){vQ=hdQ;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vec4 mv=viewMatrix*w;vZ=-mv.z;gl_Position=projectionMatrix*mv;}',
  fragmentShader:`uniform vec3 fogC,skyC;uniform float fogD,tm;varying vec3 vQ,vW;varying float vZ;
float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x),f.y);}
void main(){vec3 V=normalize(cameraPosition-vW);float fr=pow(1.-clamp(V.y,0.,1.),3.),ns=smoothstep(140.,50.,vZ);vec3 c;float al=1.;
 if(vQ.z<.5){float a=n2(vec2(vQ.x*2.6,vQ.y*.55+tm*1.5)),b=n2(vec2(vQ.x*6.,vQ.y*1.5+tm*2.6)),e=abs(vQ.x);
  c=mix(vec3(.055,.085,.075),vec3(.10,.13,.10),a)+skyC*(.10+.55*fr);float foam=smoothstep(.56,.80,a*.55+b*.5+.22*smoothstep(.45,1.,e));c=mix(c,vec3(.72,.78,.82),foam*.75*mix(.6,1.,ns));al=smoothstep(1.,.86,e);}
 else if(vQ.z<1.5){float a=n2(vW.xz*.35+vec2(tm*.10,0.)),b=n2(vW.xz*1.6-vec2(0.,tm*.35));c=mix(vec3(.30,.40,.36),vec3(.48,.56,.49),a*.7+b*.2);c=mix(c,vec3(.55,.52,.38),smoothstep(.72,1.,vQ.x+(a-.5)*.2));c+=skyC*fr*.35;al=smoothstep(1.,.95,vQ.x);}
 else{float a=n2(vW.xz*.9+vec2(tm*.2,tm*.1));c=vec3(.030,.055,.085)+skyC*(.16+.75*fr)*(.85+.3*a);c=mix(c,vec3(.45,.56,.66),smoothstep(.70,.96,vQ.x+(a-.5)*.16)*.8);al=smoothstep(1.,.93,vQ.x);}
 float fg=1.-exp(-fogD*fogD*vZ*vZ);gl_FragColor=linearToOutputTexel(vec4(mix(c,fogC,fg),al));}`});HD_WAT.userData.shared=true;return HD_WAT;}
function hdWatMesh(P,Q,I){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('hdQ',new THREE.Float32BufferAttribute(Q,3));g.setIndex(I);g.computeBoundingSphere();const m=new THREE.Mesh(g,hdWatMat());m.userData.hdProp=7;m.userData.lbNoRecv=1;m.renderOrder=1;world.add(m);return m;}
function hdFan(P,Q,I,x,y,z,rad,kind,seed,sx){const n=28,o=P.length/3;P.push(x,y,z);Q.push(0,0,kind);for(let i=0;i<n;i++){const a=i/n*Math.PI*2,r=rad*(1+.20*hdNz(Math.cos(a)*2+seed*7,1,Math.sin(a)*2+seed,893));P.push(x+Math.cos(a)*r*(sx||1),y,z+Math.sin(a)*r);Q.push(1,a,kind);I.push(o,o+1+(i+1)%n,o+1+i);}}
function hdWater(lv){for(let a=HD_STR[0]+8;a<HD_STR[1]-6;a+=110){const b=Math.min(HD_STR[1]-6,a+110),P=[],Q=[],I=[];let k=0;for(let s=a;s<=b;s+=3,k++){const D=hdStrD(s),e=hdStrE(s),p=pts[Math.round(s)],y=v19TerrAt(lv,Math.round(s/2)*2,D)-p.y+.34*e-.12*(1-e);for(const q of[-1,0,1]){const d=D+q*(1.75+.25*hdNz(s,.2,q+2,894));P.push(p.x+d*Math.cos(p.h),p.y+y,p.z-d*Math.sin(p.h));Q.push(q,s,0);}if(k){const i=k*3;for(const c of[0,1])I.push(i+c-3,i+c,i+c-2,i+c-2,i+c,i+c+1);}}hdWatMesh(P,Q,I);}
 {const W=hdPondC(),P=[],Q=[],I=[];hdFan(P,Q,I,W.x,W.y,W.z,W.R+1.2,1,1);hdWatMesh(P,Q,I);}
 {const P=[],Q=[],I=[],y=hdNumaY()+.05;for(const[s,d,r,sx]of[[2962,30,6.5,1.5],[2986,43,9,1.3],[3018,34,5,1.7],[3040,52,8,1.2],[2948,55,6,1.4]]){const p=posAt(s,d);hdFan(P,Q,I,p.x,y,p.z,r,2,s,sx);}hdWatMesh(P,Q,I);}}
/* ---------- 山麓：殘雪、溪石、ふきのとう、作業小屋、方向看板 ---------- */
function hdFoot(lv){const R=rng(18701);
 // 殘雪：越往上越大塊、越密，最後連成一片；邊緣融得髒髒的
 {const G=new Map(),SN=[.80,.85,.92],DT=[.40,.41,.42];for(let s=118;s<700;s+=1.5+R()*4.5){const t=CM.ss(110,600,s);if(R()>.22+.78*t)continue;const sd=R()<.58?1:-1,far=R(),d=sd*((s>436?4.5:5.1)+far*far*24),a=(.7+2.8*R())*(.5+1.35*t),b=(.35+.9*R())*(.6+1.2*t),h=(.07+.16*R())*(.7+.9*t);if(sd<0&&hdStrE(s)>.1&&Math.abs(d-hdStrD(s))<2.4+b)continue;if(sd>0&&s>286&&s<318&&Math.abs(d)>11)continue;
   const ck=Math.floor(s/90);let q=G.get(ck);if(!q)G.set(ck,q=new CM.Buf());const n=9,yw=(s2,d2)=>{const p=posAt(s2,d2);return[p.x,v19TerrAt(lv,s2,d2),p.z];},O=[],M=[];const c=yw(s,d);if(Math.abs(d)-b<(s>436?4.0:4.75))continue;
   for(let i=0;i<n;i++){const an=i/n*Math.PI*2,rr=.72+.5*R(),u=Math.cos(an)*a*rr,v=Math.sin(an)*b*rr,o=yw(s+u,d+v),m=yw(s+u*.68,d+v*.68);o[1]+=.015;m[1]+=h*.8;O.push(o);M.push(m);}
   c[1]+=h;hdTriCol(q,c,O,M,n,SN,DT);}
  for(const q of G.values())hdAddMesh(hdTriBuf(q),null,150,8);}
 // 溪石
 {const b=new CM.Buf();for(let s=HD_STR[0]+20;s<HD_STR[1]-16;s+=1.6+R()*3.4){const e=R()<.5?-1:1,d=hdStrD(s)+e*(.9+R()*1.0),p=posAt(s,d),r=.13+R()*R()*.42,y=v19TerrAt(lv,s,d)+r*.25+.1,g=new THREE.IcosahedronGeometry(1,0),v=.24+R()*.16;b.geo(CM.T(g,p.x,y,p.z,R()*3,R()*6,0,r*1.3,r*.8,r),new THREE.Color(v,v*.98,v*.93));if(R()<.3)b.geo(CM.T(new THREE.IcosahedronGeometry(1,0),p.x,y+r*.55,p.z,0,R()*6,0,r*1.05,r*.35,r*.85),new THREE.Color(.80,.85,.92));}hdAddMesh(b,null,130,8);}
 // ふきのとう：融雪後最早冒出來的淡綠色花芽，長在殘雪旁邊
 {const g=new CM.Buf(),A=new THREE.Color(.62,.72,.24),B=new THREE.Color(.40,.55,.16),C=new THREE.Color(.86,.86,.62);g.geo(CM.T(new THREE.IcosahedronGeometry(1,0),0,.075,0,0,0,0,.055,.075,.055),A);g.geo(CM.T(new THREE.IcosahedronGeometry(1,0),0,.135,0,0,.5,0,.036,.03,.036),C);for(let i=0;i<4;i++){const a=i*1.57+.3;g.geo(CM.T(new THREE.PlaneGeometry(.10,.13),Math.cos(a)*.06,.055,Math.sin(a)*.06,-.75,Math.PI/2-a,0),B);}
  const G=g.build(),L0=[];for(let s=100;s<520;s+=2.2+R()*3.5){const sd=R()<.5?1:-1,n=2+(R()*4|0),d0=sd*(4.95+R()*2.4);for(let i=0;i<n;i++){const s1=s+(R()-.5)*1.2,d=d0+(R()-.5)*.7;if(Math.abs(d)<4.75)continue;const p=posAt(s1,d);L0.push([s1,p.x,v19TerrAt(lv,s1,d),p.z,.8+R()*1.0,R()*6]);}}
  const by=new Map();for(const q of L0){const k=Math.floor(q[0]/90);let a=by.get(k);if(!a)by.set(k,a=[]);a.push(q);}const mt=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),M=new THREE.Matrix4(),Qn=new THREE.Quaternion(),E=new THREE.Euler(),V=new THREE.Vector3(),S=new THREE.Vector3();
  for(const a of by.values()){const im=new THREE.InstancedMesh(G,mt,a.length);let x=0,z=0;a.forEach((q,i)=>{E.set(0,q[5],0);Qn.setFromEuler(E);M.compose(V.set(q[1],q[2],q[3]),Qn,S.setScalar(q[4]));im.setMatrixAt(i,M);x+=q[1]/a.length;z+=q[3]/a.length;});im.frustumCulled=false;im.userData.hdProp=8;im.userData.g8=true;world.add(im);HD18.dress.push({m:im,x,z,r:85});}}
 // 作業小屋（鏽紅鐵皮屋頂，背陰的一面還有雪）、堆著的木柴
 {const b=new CM.Buf(),S=hdSite(302,17.5,.22),y=v19TerrAt(lv,302,17.5)-S.p.y,WD=hdC(0x6b5644),W2=hdC(0x57463a),RF=hdC(0x8a4a38),SN=hdC(0xe9eef5);hdBox(b,S,5.4,2.7,7,0,y+1.25,0,WD);for(let i=0;i<9;i++)hdBox(b,S,.05,2.7,.07,-2.73,y+1.25,-3.2+i*.8,W2);hdBox(b,S,.06,2.0,2.4,-2.74,y+1.0,.6,hdC(0x3d332c));hdBox(b,S,.07,.7,1.0,-2.74,y+1.6,-2.2,hdC(0x2c3640));
  for(const e of[1,-1]){const g=new THREE.BoxGeometry(3.5,.1,7.8);g.rotateZ(-e*.42);b.geo(S.put(g,e*1.5,y+3.25,0),RF);if(e>0){const q=new THREE.BoxGeometry(2.9,.26,7.2);q.rotateZ(-e*.42);b.geo(S.put(q,1.72,y+3.34,0),SN);}}
  for(let i=0;i<22;i++)b.geo(S.put(CM.cyl([-.0,0,0],[.7,0,0],.11,.11,6,true),-3.5,y+.12+(i/8|0)*.21,-1.4+(i%8)*.235+((i/8|0)%2)*.11),i%3?hdC(0xb08a5e):hdC(0x93724c));hdAddMesh(b,null,190,1);}
 {const b=new CM.Buf();for(const dd of[4.75,7.05]){const S=hdSite(214,dd);hdBox(b,S,.13,5.0,.13,0,2.5,.12,hdC(0x9aa1a8));}hdAddMesh(b,null,220,1);hdBoards([[214,5.9,3.95,2.9,1.95,[0,.5,.5,1],0]]);}}
// 殘雪的三角形（頂點色：中間白、邊緣髒）
function hdTriCol(q,c,O,M,n,SN,DT){const L=q.hdL||(q.hdL={P:[],C:[]}),v=(p,k)=>{L.P.push(p[0],p[1],p[2]);L.C.push(k[0],k[1],k[2]);};for(let i=0;i<n;i++){const j=(i+1)%n;v(c,SN);v(M[j],SN);v(M[i],SN);v(M[i],SN);v(M[j],SN);v(O[i],DT);v(O[i],DT);v(M[j],SN);v(O[j],DT);}}
function hdTriBuf(q){return{P:[1],build(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(q.hdL.P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(q.hdL.C,3));g.computeVertexNormals();return g;}};}
// 牌子（同一張圖，uv 取一格）：[s,d,y,寬,高,[u0,v0,u1,v1],轉]
let HD_TXB=null;
function hdSignTex2(){if(HD_TXB)return HD_TXB;return HD_TXB=canvasTex(1024,1024,g=>{g.textAlign='center';g.textBaseline='middle';const f=(w,p,t,x,y,c)=>{g.fillStyle=c||'#fff';g.font=w+' '+p+'px '+HD_JPF;g.fillText(t,x,y);};
  // 左上：藍色方向看板（直走：酸ヶ湯、十和田湖，國道 103 盾牌）
  g.fillStyle='#1f4f9a';g.fillRect(0,0,512,512);g.strokeStyle='#fff';g.lineWidth=10;g.strokeRect(14,14,484,484);f('900',92,'十和田湖',310,120);f('700',38,'Lake Towada',310,186);f('900',92,'酸ヶ湯',310,300);f('700',38,'Sukayu',310,366);
  g.fillStyle='#fff';g.beginPath();g.moveTo(96,70);g.lineTo(152,140);g.lineTo(118,140);g.lineTo(118,300);g.lineTo(74,300);g.lineTo(74,140);g.lineTo(40,140);g.closePath();g.fill();
  g.beginPath();g.moveTo(40,346);g.lineTo(152,346);g.quadraticCurveTo(152,430,96,468);g.quadraticCurveTo(40,430,40,346);g.closePath();g.fill();g.fillStyle='#1b46a8';g.beginPath();g.moveTo(48,354);g.lineTo(144,354);g.quadraticCurveTo(143,424,96,458);g.quadraticCurveTo(49,424,48,354);g.closePath();g.fill();f('900',42,'103',96,396);
  // 右上：睡蓮沼的木頭說明板
  g.fillStyle='#6d4f34';g.fillRect(512,0,512,512);g.fillStyle='#f3efe2';g.fillRect(536,24,464,464);f('900',84,'睡蓮沼',768,92,'#26323a');f('700',34,'Suirennuma',768,150,'#4d5a62');
  g.fillStyle='#bfd9ee';g.fillRect(560,186,416,180);g.fillStyle='#f7fafd';for(const[x,h,w]of[[610,70,80],[700,118,120],[820,96,110],[920,64,90]]){g.beginPath();g.moveTo(x-w/2,366);g.lineTo(x,366-h);g.lineTo(x+w/2,366);g.closePath();g.fill();}g.strokeStyle='#7f9fb8';g.lineWidth=3;for(const[x,h,w]of[[610,70,80],[700,118,120],[820,96,110],[920,64,90]]){g.beginPath();g.moveTo(x-w/2,366);g.lineTo(x,366-h);g.lineTo(x+w/2,366);g.stroke();}
  f('700',38,'八甲田の山々',768,404,'#26323a');f('700',30,'Hakkoda Mountains',768,448,'#4d5a62');
  // 左下：暖簾「ゆ」；旁邊：直的數字 1～9（雪牆高度桿）
  g.fillStyle='#1d3a66';g.fillRect(0,512,512,256);g.fillStyle='rgba(255,255,255,.16)';for(const x of[126,254,382])g.fillRect(x,560,5,208);f('900',190,'ゆ',256,650);
  for(let i=0;i<9;i++){g.fillStyle='#fff';g.fillRect(i*112,800,104,104);f('900',96,String(i+1),i*112+52,856,'#b3211c');}});}
let HD_SGM=null;function hdSgm(){if(!HD_SGM){HD_SGM=new THREE.MeshLambertMaterial({map:hdSignTex2(),side:THREE.DoubleSide});HD_SGM.userData.shared=true;}return HD_SGM;}
function hdBoards(A){const P=[],U=[],I=[];for(const[s,d,y,w,h,[u0,v0,u1,v1],ry,abs]of A){const p=posAt(s,d),a=p.h+Math.PI+(ry||0),cs=Math.cos(a),sn=Math.sin(a),o=P.length/3;for(const[lx,ly,u,v]of[[-w/2,-h/2,u0,v0],[w/2,-h/2,u1,v0],[w/2,h/2,u1,v1],[-w/2,h/2,u0,v1]]){P.push(p.x+lx*cs+sn*.03,p.y+y+ly,p.z-lx*sn+cs*.03);U.push(u,v);}I.push(o,o+1,o+2,o,o+2,o+3);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();g.computeBoundingSphere();const m=new THREE.Mesh(g,hdSgm());m.userData.hdProp=2;world.add(m);return m;}
/* ---------- 酸ヶ湯：木造的大溫泉旅館（原創、沒有店名）、ゲート旁的小屋、停在凹處的旋轉式除雪車 ---------- */
function hdSukayu(lv){const b=new CM.Buf(),S=hdSite(955,11.2,0),WD=hdC(0x54392a),W2=hdC(0x6e5140),W3=hdC(0x3e2b21),GL=hdC(0x2a343d),LT=hdC(0xf0cf92),SJ=hdC(0xe9e4d6),SN=hdC(0xeef2f8),SB=hdC(0xc9d6e6),RF=hdC(0x3a322d),D=11,L=54,y0=.3;
 hdBox(b,S,D,6.7,L,D/2,y0+3.35,0,WD);for(const y of[3.45,6.55])hdBox(b,S,D+.5,.22,L+.5,D/2,y0+y,0,W3);hdBox(b,S,1.1,.16,L+.8,-.5,y0+3.62,0,RF);hdBox(b,S,1.0,.20,L+.8,-.5,y0+3.80,0,SN);      // 一樓的雨遮和上面的雪
 for(let k=0;k<17;k++){const z=-L/2+2+k*3.12,ent=k>=7&&k<=9;for(const f of[0,1]){if(ent&&!f)continue;const y=y0+(f?5.05:2.1),lit=(k*7+f*3)%5<2;hdBox(b,S,.08,1.75,2.4,-.03,y,z,W3);for(const q of[-.58,.58]){hdBox(b,S,.08,1.5,1.05,-.06,y,z+q,lit?LT:f?SJ:GL);}hdBox(b,S,.05,.05,2.3,-.10,y+.1,z,W2);}if(!(k%2))hdBox(b,S,.16,6.5,.2,-.06,y0+3.3,z-1.56,W3);}
 for(const e of[-1,1]){const z=e*(L/2+.03);for(let i=0;i<4;i++)for(const f of[0,1]){const x=1.6+i*2.6,y=y0+(f?5.05:2.1);hdBox(b,S,1.7,1.6,.08,x,y,z,W3);for(const q of[-.4,.4])hdBox(b,S,.72,1.4,.08,x+q,y,z+e*.03,(i+f)%3===1?LT:f?SJ:GL);}for(let i=0;i<=4;i++)hdBox(b,S,.2,6.6,.12,.3+i*2.6,y0+3.3,z,W3);for(const y of[.1,3.5,6.5])hdBox(b,S,D,.2,.14,D/2,y0+y,z,W3);
  const t=new THREE.Shape();t.moveTo(-D/2-.2,0);t.lineTo(0,4.1);t.lineTo(D/2+.2,0);t.closePath();const g=new THREE.ShapeGeometry(t);if(e<0)g.rotateY(Math.PI);b.geo(S.put(g,D/2,y0+6.65,z+e*.84),W2);hdBox(b,S,1.6,1.1,.1,D/2,y0+8.4,z+e*.88,W3);for(const q of[-.38,.38])hdBox(b,S,.66,.9,.1,D/2+q,y0+8.4,z+e*.92,SJ);}
 // 玄關：突出來的山形屋頂、柱子、「ゆ」的暖簾、兩盞燈籠
 {for(const z of[-3.1,3.1])for(const x of[-3.1,-.3])hdBox(b,S,.3,3.4,.3,x,y0+1.7,z,W2);hdBox(b,S,3.2,.3,6.8,-1.7,y0+3.4,0,W3);for(const e of[1,-1]){const g=new THREE.BoxGeometry(4.2,.2,4.3);g.rotateX(e*.46);b.geo(S.put(g,-1.7,y0+4.4,e*1.85),RF);const q=new THREE.BoxGeometry(4.3,.5,4.1);q.rotateX(e*.46);b.geo(S.put(q,-1.75,y0+4.74,e*1.78),SN);}
  const t=new THREE.Shape();t.moveTo(-3.3,0);t.lineTo(0,1.75);t.lineTo(3.3,0);t.closePath();const g=new THREE.ShapeGeometry(t);g.rotateY(-Math.PI/2);b.geo(S.put(g,-3.35,y0+3.5,0),W2);hdBox(b,S,.1,2.6,5.4,-.12,y0+1.5,0,LT);for(const z of[-2.3,2.3]){b.geo(S.put(new THREE.CylinderGeometry(.24,.24,.62,8),-3.2,y0+2.7,z),hdC(0xfbe9bf));hdBox(b,S,.3,.06,.3,-3.2,y0+3.04,z,W3);}}
 // 大屋頂、厚厚的雪（邊緣往外垂）、湯気抜き、冰柱
 {const pr=(pt,dp,z0,col)=>{const s=new THREE.Shape();pt.forEach((q,i)=>i?s.lineTo(q[0],q[1]):s.moveTo(q[0],q[1]));s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:dp,bevelEnabled:false});b.geo(S.put(g,D/2,y0+6.65,z0),col);};const hw=D/2+1.3;pr([[-hw,0],[0,4.5],[hw,0]],L+1.6,-(L+1.6)/2,RF);pr([[-hw-.15,-.05],[-hw-.22,.55],[-hw+.4,1.25],[-3,4.05],[-.9,5.25],[0,5.42],[.9,5.25],[3,4.05],[hw-.4,1.25],[hw+.22,.55],[hw+.15,-.05],[0,4.5]],L+2,-(L+2)/2,SN);
  for(const z of[-15,13]){hdBox(b,S,2.4,1.5,4.4,D/2,y0+12.0,z,W2);hdBox(b,S,3.0,.45,5.0,D/2,y0+12.95,z,SN);for(let i=0;i<5;i++)hdBox(b,S,2.46,.1,4.46,D/2,y0+11.5+i*.24,z,W3);}
  const R=rng(18711);for(let i=0;i<46;i++){const z=-L/2+R()*L,h=.25+R()*.75,g=new THREE.ConeGeometry(.045,h,4);g.rotateX(Math.PI);b.geo(S.put(g,-hw+D/2+.03,y0+6.6-h/2,z),SB);}}
 hdAddMesh(b,null,260,1);
 world.add(hdNoren(hdSite(955,11.2-3.33),y0+2.55));
 // ゲート旁邊的小屋（控制箱）、三角錐
 {const b2=new CM.Buf(),s=1016,f=hdF(s,-1),Q=hdSite(s,-(f+2.1)),y=v19TerrAt(lv,s,-(f+2.1))-Q.p.y-.5;hdBox(b2,Q,2.0,2.5,2.4,0,y+1.25,0,hdC(0xd9dcd6));hdBox(b2,Q,.06,1.0,1.2,1.01,y+1.55,0,GL);hdBox(b2,Q,1.2,.9,.06,0,y+1.6,-1.21,GL);hdBox(b2,Q,2.5,.16,2.9,0,y+2.58,0,hdC(0x4b5a68));hdBox(b2,Q,2.4,.42,2.8,0,y+2.86,0,SN);b2.geo(Q.put(new THREE.CylinderGeometry(.13,.13,.26,8),.8,y+3.2,-1),hdC(0xf2a01e));hdAddMesh(b2,null,200,1);}
 hdPlow();}
function hdNoren(S,y){const g=new THREE.PlaneGeometry(5.0,1.35,8,1);const A=g.attributes.position;for(let i=0;i<A.count;i++)A.setZ(i,.07*Math.sin(i*1.9));g.rotateY(-Math.PI/2);const U=g.attributes.uv;for(let i=0;i<U.count;i++)U.setXY(i,U.getX(i)*.5,.25+U.getY(i)*.25);const m=new THREE.Mesh(S.put(g,0,y,0),hdSgm());m.userData.hdProp=2;return m;}
// 旋轉式除雪車（原創外形）：有碰撞（單獨一個網格，路邊實體的掃描會算到它）
function hdPlow(){const b=new CM.Buf(),OR=hdC(0xe8701c),O2=hdC(0xc65a12),BK=hdC(0x1d2024),GL=hdC(0x2b3a46),YL=hdC(0xf3b41b),GY=hdC(0x8d949a),B=(w,h,l,x,y,z,c,rx)=>b.geo(CM.T(new THREE.BoxGeometry(w,h,l),x,y,z,rx||0,0,0),c),C=(a,q,r,c,n,r2)=>b.geo(CM.cyl(a,q,r,r2==null?r:r2,n||8,true),c);
 B(1.5,.4,5.2,0,.78,-.6,BK);B(2.05,1.25,2.5,0,1.6,-1.75,OR);B(2.1,.1,2.55,0,2.27,-1.75,O2);for(let i=0;i<5;i++)B(2.09,.05,1.6,0,1.3+i*.17,-1.9,BK);B(2.0,1.0,1.7,0,1.5,.55,OR);B(1.96,1.05,1.62,0,2.5,.55,GL);B(2.08,.14,1.8,0,3.1,.55,OR);for(const x of[-.95,.95])for(const z of[-.24,1.34])B(.1,1.05,.1,x,2.5,z,OR);C([0,3.17,.55],[0,3.42,.55],.13,YL);
 for(const x of[-.95,.95])for(const z of[1.2,-1.75]){C([x-.2,.62,z],[x+.2,.62,z],.62,BK,14);C([x-.22,.62,z],[x+.22,.62,z],.3,YL,10);}
 // 前面的絞龍箱：開口、兩圈螺旋、中間的噴雪筒
 B(2.5,.12,1.1,0,1.36,2.75,OR);B(2.5,1.2,.14,0,.75,2.2,O2);for(const x of[-1.2,1.2])B(.1,1.3,1.15,x,.75,2.75,OR);B(2.5,.08,.9,0,.14,2.7,GY);C([-1.15,.72,2.85],[1.15,.72,2.85],.1,GY,6);for(const e of[1,-1])for(let i=0;i<6;i++){const x=e*(.18+i*.17),g=new THREE.TorusGeometry(.42,.055,4,10);g.rotateY(Math.PI/2+e*.32);g.translate(x,.72,2.85);b.geo(g,YL);}
 C([0,1.3,2.3],[-.25,2.9,2.1],.24,OR,10);C([-.25,2.9,2.1],[-1.0,3.25,2.0],.22,O2,10,.17);for(let i=0;i<6;i++)B(.38,.16,.04,-.95+i*.38,.98,-3.02,i%2?BK:YL);for(const x of[-.8,.8])B(.3,.16,.06,x,1.95,1.42,hdC(0xf4f4ea));
 const m=new THREE.Mesh(b.build(),hdLam()),s=(HD_PL[0]+HD_PL[1])/2,p=posAt(s,-5.35);m.position.set(p.x,p.y+.06,p.z);m.rotation.y=p.h+Math.PI;m.geometry.computeBoundingBox();m.geometry.computeBoundingSphere();m.name='hdPlow';world.add(m);HD18.dress.push({m,x:p.x,z:p.z,r:170});HD18.plow=m;}
/* ---------- 迴廊：靠在左牆上的高度桿（1 m 一格，寫 1～9） ---------- */
const HD_POLE=1722;
function hdPole(){const b=new CM.Buf(),s=HD_POLE,w=Math.min(9,Math.floor(hdW(s,1))),f=hdF(s,1),A=[];for(let i=0;i<w;i++){const d=f+HD_BAT*(i+.5)-.10,S=hdSite(s,d);const g=new THREE.BoxGeometry(.14,1,.14);g.rotateZ(-HD_BAT);b.geo(S.put(g,0,i+.5,0),i%2?hdC(0xf4f5f3):hdC(0xd3261f));A.push([s-.1,d-.02,i+.94,.46,.46,[i*112/1024,1-904/1024,(i*112+104)/1024,1-800/1024],-.35]);}hdAddMesh(b,null,150,1);if(A.length)hdBoards(A);}
/* ---------- 過峠後的雪原：滑雪的人留下的 S 形痕跡、三個正在往上爬的人 ---------- */
function hdSnowField(lv){const P=[],I=[],strip=(F,w,n)=>{const o=P.length/3;let k=0;for(let i=0;i<=n;i++){const t=i/n,[s,d]=F(t),[s2,d2]=F(Math.min(1,t+.01)),[s1,d1]=F(Math.max(0,t-.01)),q=posAt(s,d),a=posAt(s2,d2),c=posAt(s1,d1);let nx=a.z-c.z,nz=-(a.x-c.x);const l=Math.hypot(nx,nz)||1;nx*=w/l;nz*=w/l;for(const e of[1,-1]){const x=q.x+nx*e,z=q.z+nz*e;P.push(x,v19TerrAt(lv,s,d)+.07,z);}if(k++){const j=o+k*2-2;I.push(j-2,j,j-1,j-1,j,j+1);}}};
 for(const[s0,s1,d0,d1,am,fr]of[[2520,2585,13,66,3.6,7],[2560,2600,12,74,4.2,6],[2610,2668,14,60,3.2,8],[2705,2752,12,70,4.0,6.5]])for(const e of[-.16,.16])strip(t=>[lerp(s0,s1,t)+Math.sin(t*fr*Math.PI)*am+e,lerp(d0,d1,t)],.075,64);
 for(const[s0,d0,s1,d1]of[[2480,11,2660,58],[2790,-14,2690,-48]])for(const e of[-.14,.14])strip(t=>[lerp(s0,s1,t),lerp(d0,d1,t)+Math.sin(t*9)*1.4+e],.06,48);     // 往上爬的登山路線
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeBoundingSphere();const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0x86a3c8,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}));m.userData.hdProp=9;m.userData.lbNoRecv=1;world.add(m);
 const b=new CM.Buf();[[2632,51,0xd8412f],[2622,48.6,0x2d6fb8],[2609,45,0xe8b22a]].forEach(([s,d,c],i)=>{const S=hdSite(s,d,1.15),y=v19TerrAt(lv,s,d)-S.p.y,CO=hdC(c),BK=hdC(0x23262c),SK=hdC(0xd9b28c);for(const x of[-.14,.14]){hdBox(b,S,.08,.03,1.75,x,y+.05,.1,hdC(0x3a4654));b.geo(CM.cyl(S.T(x,y+.08,x*.9),S.T(x*.6,y+.86,-.02),.075,.09,6),BK);}
  b.geo(CM.cyl(S.T(0,y+.84,-.02),S.T(0,y+1.42,.10),.17,.2,8),CO);b.geo(S.put(new THREE.SphereGeometry(.12,8,6),0,y+1.6,.14),SK);b.geo(S.put(new THREE.SphereGeometry(.135,8,5,0,6.3,0,1.6),0,y+1.63,.13),i%2?BK:hdC(0xf0f0ee));hdBox(b,S,.3,.5,.2,0,y+1.18,-.2,i%2?hdC(0xe8701c):hdC(0x3d6b52));
  for(const x of[-1,1]){b.geo(CM.cyl(S.T(x*.2,y+1.32,.08),S.T(x*.32,y+1.0,.38),.055,.05,6),CO);b.geo(CM.cyl(S.T(x*.33,y+1.05,.4),S.T(x*.40,y+.06,.34-x*.2),.014,.014,4),BK);}});hdAddMesh(b,null,230,1);}
/* ---------- 睡蓮沼停車場：說明板、小雪人、鏟雪堆出來的雪堆 ---------- */
function hdLotDress(lv){const b=new CM.Buf(),WD=hdC(0x6d4f34),SN=hdC(0xe9eef6),SB=hdC(0xcfdbea),R=rng(18741);{const s=3013,d=hdF(s,1)+.95,S=hdSite(s,d),y=v19TerrAt(lv,s,d)-S.p.y;for(const x of[-.95,.95])hdBox(b,S,.14,2.1,.14,x,y+.9,.1,WD);hdBox(b,S,2.5,.14,.5,0,y+2.02,.05,WD);hdBox(b,S,2.4,.16,.46,0,y+2.17,.05,SN);hdBoards([[s,d,y+1.18,1.9,1.45,[.5,.5,1,1],-.42]]);}
 {const s=3022.5,d=hdF(s,1)+.75,S=hdSite(s,d,-2.2),y=v19TerrAt(lv,s,d)-S.p.y-.08,Q=(r,yy,c)=>b.geo(S.put(new THREE.SphereGeometry(r,12,8),0,y+yy,0),c);Q(.42,.34,SN);Q(.30,.92,SN);for(const x of[-.1,.1])b.geo(S.put(new THREE.SphereGeometry(.035,6,4),x,y+1.0,.27),hdC(0x1d2024));{const g=new THREE.ConeGeometry(.045,.26,6);g.rotateX(Math.PI/2);b.geo(S.put(g,0,y+.92,.4),hdC(0xe8701c));}b.geo(S.put(new THREE.CylinderGeometry(.2,.16,.26,10),0,y+1.26,0),hdC(0xc8322f));b.geo(CM.cyl(S.T(.36,y+.55,0),S.T(.72,y+.86,.08),.018,.012,4),WD);b.geo(CM.cyl(S.T(-.36,y+.55,0),S.T(-.7,y+.78,.1),.018,.012,4),WD);}
 for(let s=2946;s<3050;s+=2.2+R()*4){const f=hdF(s,1),d=f-.12-R()*.35,p=posAt(s,d),r=.09+R()*R()*.30;b.geo(CM.T(new THREE.IcosahedronGeometry(1,0),p.x,p.y+.07+r*.3,p.z,R()*3,R()*6,0,r*1.35,r*.75,r),R()<.5?SN:SB);}
 hdAddMesh(b,null,190,1);}
function hdFullBuild(lv){for(const[n,f]of[['foot',()=>hdFoot(lv)],['water',()=>hdWater(lv)],['sukayu',()=>hdSukayu(lv)],['pole',()=>hdPole()],['field',()=>hdSnowField(lv)],['lot',()=>hdLotDress(lv)]])try{f();}catch(e){hdLog(e,n);}}
/* ---------- 車子在牆影裡：車身跟著暗（只在畫主畫面那一刻改材質的顏色，畫完馬上還原，別的地方拿到的都是原本的顏色） ---------- */
const HDS={car:null,n:-1,ms:[],k:0,bus:null,busO:null,bn:-1,bms:[],bk:0,i:0,bi:0,t:0,in:0};
function hdMsOf(o,A){A.length=0;const S=new Set();o.traverse(m=>{if(!m.isMesh||!m.material)return;for(const q of Array.isArray(m.material)?m.material:[m.material])if(q.color&&(q.isMeshPhongMaterial||q.isMeshLambertMaterial||q.isMeshStandardMaterial)&&!S.has(q)){S.add(q);A.push({m:q,r:0,g:0,b:0,sr:0,sg:0,sb:0,e:0});}});return A;}
function hdShLoc(x,z,hint){let l=locate(x,z,clamp(hint|0,0,pts.length-1));if(Math.abs(l.d)>12){l=locate(x,z,hdNearI(x,z));}return l;}
// (s,d) 附近、離路面 h 高的地方有多少在陰影裡（0～1）
function hdShAt(s,d,h){return CM.ss(-.25,.45,hdE(s,clamp(d,-3.9,3.9))-h);}
function hdDimSet(A,k){const v=1-.52*k,w=1-.9*k;for(let i=0;i<A.length;i++){const q=A[i],m=q.m;q.r=m.color.r;q.g=m.color.g;q.b=m.color.b;m.color.setRGB(q.r*v*(1-.05*k),q.g*v,q.b*v*(1+.10*k));if(m.specular){q.sr=m.specular.r;q.sg=m.specular.g;q.sb=m.specular.b;m.specular.multiplyScalar(w);}if(m.isMeshStandardMaterial){q.e=m.envMapIntensity;m.envMapIntensity*=1-.35*k;}}}
function hdDimOff(A){for(let i=A.length-1;i>=0;i--){const q=A[i],m=q.m;m.color.setRGB(q.r,q.g,q.b);if(m.specular)m.specular.setRGB(q.sr,q.sg,q.sb);if(m.isMeshStandardMaterial)m.envMapIntensity=q.e;}}
function hdShadeFrame(){const H=HDS;H.on=0;if(!hdIs(L)||!world||!car||!HD18.W||!HD18.ovMat)return;const U=HD18.ovMat.uniforms,p=car.position,h=car.rotation.y,l=hdShLoc(p.x,p.z,H.i);H.i=l.i;const[lf,lr,hw]=carCorners();
 let a=0;for(const z of[lf*.8,0,-lr*.8])for(const x of[-hw*.8,hw*.8])a+=hdShAt(l.s+z,l.d+x,.75);H.k=a/6;
 U.cP.value[0].set(p.x,p.z,Math.sin(h),Math.cos(h));U.cE.value[0].set(hw-.08,lf-.25,lr-.2,car.visible?.86:0);
 const b=typeof VIS3!=='undefined'&&VIS3.objs&&VIS3.objs.hdb,on=b&&b.visible&&b.parent;if(on){H.busO=b;const q=hdShLoc(b.position.x,b.position.z,H.bi);H.bi=q.i;let c=0;for(const z of[-4,0,4])for(const x of[-1,1])c+=hdShAt(q.s+z,q.d+x,1.6);H.bk=c/6;U.cP.value[1].set(b.position.x,b.position.z,Math.sin(b.rotation.y),Math.cos(b.rotation.y));U.cE.value[1].set(1.2,5.3,5.3,.86);}else{H.busO=null;H.bk=0;U.cE.value[1].w=0;}
 H.on=1;}
// 材質清單只在開始畫之前抓：visFrame 有時是在畫的過程中才跑，那時候抓會抓到變暗的顏色
function hdShList(){const H=HDS,n=H.t++;if(H.car!==car||n%40===0){H.car=car;if(car)hdMsOf(car,H.ms);else H.ms.length=0;}if(H.busO&&(H.bus!==H.busO||n%40===1)){H.bus=H.busO;hdMsOf(H.busO,H.bms);}}
queueMicrotask(()=>{const _r=renderer.render;renderer.render=function(sc,cm){if(sc!==scene||HDS.in||!hdIs(L)||!HDS.on||state==='menu')return _r.apply(this,arguments);hdShList();const a=HDS.k>.02,b=HDS.bk>.02&&HDS.bms.length;HDS.in=1;if(a)hdDimSet(HDS.ms,HDS.k);if(b)hdDimSet(HDS.bms,HDS.bk);try{return _r.apply(this,arguments);}finally{if(b)hdDimOff(HDS.bms);if(a)hdDimOff(HDS.ms);HDS.in=0;}};});
/* ---------- 聲音：融雪的水聲、滴水、雪牆把車聲彈回來 ---------- */
const HDA={ctx:null,n:null,dT:0,w:0,wet:0,dl:0};
function hdWatK(s){const a=hdStrE(s)*.95,b=.50*CM.ss(430,540,s)*(1-CM.ss(1380,1470,s)),c=.24*CM.ss(1440,1500,s)*(1-CM.ss(2260,2400,s)),d=.16*CM.ss(2260,2400,s);return Math.max(a,b,c,d);}
function hdAudBuild(ctx){const B=fxBus(ctx),n={},t=ctx.currentTime,s=ctx.createBufferSource();s.buffer=fxNoiseBuf(ctx);s.loop=true;s.playbackRate.value=.83;const f1=ctx.createBiquadFilter();f1.type='bandpass';f1.frequency.value=1500;f1.Q.value=.45;const f2=ctx.createBiquadFilter();f2.type='bandpass';f2.frequency.value=430;f2.Q.value=1.6;n.lp=ctx.createBiquadFilter();n.lp.type='lowpass';n.lp.frequency.value=9000;const g1=ctx.createGain(),g2=ctx.createGain();g1.gain.value=.55;g2.gain.value=.75;n.w=ctx.createGain();n.w.gain.value=0;
 const lf=ctx.createOscillator(),lg=ctx.createGain();lf.frequency.value=.9;lf.setPeriodicWave(s13CrunchWave(ctx));lg.gain.value=150;lf.connect(lg).connect(f2.frequency);lf.start(t);const l2=ctx.createGain();l2.gain.value=.22;lf.connect(l2).connect(g2.gain);
 s.connect(f1).connect(g1).connect(n.lp);s.connect(f2).connect(g2).connect(n.lp);n.lp.connect(n.w).connect(B.amb);s.start(t);
 // 回音：左右兩道牆各一條很短的延遲，互相彈一點點，高音被雪吃掉
 n.i=ctx.createGain();n.i.gain.value=1;n.d1=ctx.createDelay(.12);n.d2=ctx.createDelay(.12);n.d1.delayTime.value=.03;n.d2.delayTime.value=.041;const q1=ctx.createBiquadFilter(),q2=ctx.createBiquadFilter();for(const q of[q1,q2]){q.type='lowpass';q.frequency.value=2300;}n.f=ctx.createGain();n.f.gain.value=.34;n.f2=ctx.createGain();n.f2.gain.value=.34;n.g=ctx.createGain();n.g.gain.value=0;
 n.i.connect(n.d1);n.i.connect(n.d2);n.d1.connect(q1);n.d2.connect(q2);q1.connect(n.g);q2.connect(n.g);q1.connect(n.f).connect(n.d2);q2.connect(n.f2).connect(n.d1);n.g.connect(B.out);n.src=s;n.lf=lf;n.B=B;n.on=false;HDA.ctx=ctx;HDA.n=n;HDA.w=HDA.wet=0;return n;}
function hdAudFrame(){const A=audio,run=hdIs(L)&&state==='run'&&!GR.on&&!!A.ctx&&A.on;let n=HDA.n;if(n&&HDA.ctx!==A.ctx)n=HDA.n=null;if(!n){if(!run)return;try{n=hdAudBuild(A.ctx);}catch(e){hdLog(e,'audio');return;}}
 const t=A.ctx.currentTime,s=sim.s,ck=VIEW.cockpit?1:0,w=run?hdWatK(s)*.34*(ck?.55:1):0,h=run?Math.min(hdW(s,1),hdW(s,-1)):0,wet=run?.62*CM.ss(1.6,8,h)*(ck?.55:1):0;
 if(run!==n.on){n.on=run;for(const k of['eng','amb','sfx'])try{if(run)n.B[k].connect(n.i);else n.B[k].disconnect(n.i);}catch(e){}}                                 // 離開、暫停就拆掉，不留回音
 if(Math.abs(w-HDA.w)>.004||(!w&&HDA.w)){HDA.w=w;n.w.gain.setTargetAtTime(w,t,run?.35:.06);n.lp.frequency.setTargetAtTime(ck?1500:9000,t,.1);}
 if(Math.abs(wet-HDA.wet)>.01||(!wet&&HDA.wet)){HDA.wet=wet;n.g.gain.setTargetAtTime(wet,t,run?.3:.05);}
 if(run&&wet>0){const d1=2*Math.max(.8,hdF(s,1)-sim.d)/340,d2=2*Math.max(.8,hdF(s,-1)+sim.d)/340,k=1+1.6*(1-CM.ss(2,7.5,h));if(Math.abs(d1*k-HDA.dl)>.0008){HDA.dl=d1*k;n.d1.delayTime.setTargetAtTime(Math.min(.11,d1*k+.006),t,.12);n.d2.delayTime.setTargetAtTime(Math.min(.11,d2*k+.006),t,.12);}}   // 牆越高越近，聲音回來得越快
 if(run&&s>1180&&s<2300&&!guide.quiet){HDA.dT-=1/60;if(HDA.dT<=0){HDA.dT=.16+Math.random()*.75;const f=1300+Math.random()*1500,a=(.012+Math.random()*.022)*(ck?.4:1);fxVoice(A.ctx,n.B.amb,t0=>[fxTone(A.ctx,n.B.amb,t0,{type:'sine',f0:f*1.5,f1:f*.8,dur:.07,a,att:.003})]);HDA.drip=(HDA.drip||0)+1;}}}
/* ---------- 照片存起來或分享（App 走原本證書用的 Filesystem／Share；網頁用系統分享或下載） ---------- */
function hdB64Blob(u){const b=atob(u.split(',')[1]),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return new Blob([a],{type:'image/jpeg'});}
async function hdPhotoCard(){const im=new Image();await new Promise((r,j)=>{im.onload=r;im.onerror=j;im.src=HD18.photo;});const W=1080,H=1000,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.fillStyle='#fbfaf6';g.fillRect(0,0,W,H);g.drawImage(im,36,36,1008,756);g.fillStyle='#1b1f24';g.font='800 50px '+HD_JPF;g.textBaseline='middle';g.fillText(i18nT(hd18T('睡蓮沼・八甲田','Suirennuma, Hakkoda')),44,860);g.fillStyle='#5b6470';g.font='600 34px '+HD_JPF;g.fillText(i18nT(hd18T('4 月，八甲田的雪','April snow on Hakkoda')),44,924);g.textAlign='right';g.fillText(i18nT('日本自駕道場'),W-44,924);return c.toDataURL('image/jpeg',.9);}
async function hdPhotoShare(note){const say=t=>{if(note)note.textContent=i18nT(t);};try{const url=await hdPhotoCard(),title=i18nT(hd18T('青森八甲田 雪之迴廊','Hakkoda Snow Corridor, Aomori')),text=i18nT(hd18T('我在日本自駕道場開過了八甲田的雪之迴廊。','I drove the Hakkoda snow corridor in Japan Drive Dojo.'));
  if(GAPP){const FS=gPlug('Filesystem'),SH=gPlug('Share');if(!FS||!SH)throw new Error('沒有分享功能（Filesystem／Share 外掛未載入）');const w=await FS.writeFile({path:'snowdojo_hakkoda.jpg',data:url.split(',')[1],directory:'CACHE'});if(!w||!w.uri)throw new Error('寫入暫存檔失敗');await SH.share({title,text,files:[w.uri],dialogTitle:i18nT(hd18T('儲存或分享照片','Save or share the photo'))});say('完成。');return;}
  const b=hdB64Blob(url);try{const f=new File([b],'hakkoda.jpg',{type:'image/jpeg'});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({title,text,files:[f]});say('完成。');return;}}catch(e){if(/abort|cancel/i.test(String(e&&(e.name+e.message))))return say('已取消。');}
  pkDownload(b,'hakkoda.jpg');say(hd18T('已下載照片。','Photo downloaded.'));}
 catch(e){if(/cancel/i.test(String(e&&e.message||e)))return say('已取消。');hdLog(e,'share');say('沒有辦法儲存或分享，請再試一次。');}}
