/* ---------- 車輛甲板（框：路線 182 m；z＝0 船艏門、104 船艉門；x＝左） ---------- */
// 甲板亮度：四排日光燈（沿 z 的線光源）＋環境反射，寫進頂點色；牆、天花板、地板用不受場景燈影響的材質
const FY_LAMPX=[-6.75,-1.35,1.35,6.75];
function fyLit(x,y,z,nx,ny,nz){let e=.3+(ny<-.5?.12:0)+(Math.abs(nx)>.5?.03:0);const az=Math.abs(nz)>.5;for(const q of FY_LAMPX){const dx=q-x,dy=4.22-y,d=Math.hypot(dx,dy)+.35,c=az?.42:Math.max(0,(nx*dx+ny*dy)/d);e+=.95*c/d;}
 if(ny>.5&&y<.2)e*=1+.07*Math.cos(z/2.6*Math.PI*2)-.16*fySS(8.2,9.6,Math.abs(x));else if(y<.35)e*=.86;return[e*1.03,e,e*.95];}
function fyMarkM(){if(FY.mkM)return FY.mkM;const m=new THREE.MeshBasicMaterial({vertexColors:true,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});m.userData.shared=true;return FY.mkM=m;}
// 甲板停的車：玩家車道兩側滿排，其他車道幾台；誘導員 M3 站的地方（玩家停好後的右前方）空一格
function fyDeckLayout(){const L=fyL().L,near=[],far=[];let k=0;for(const x of[-5.4,-2.7,0,2.7,5.4,8.1]){if(Math.abs(x-L)<.1)continue;const nr=Math.abs(x-L)<2.8;let z=(nr?20:23)+((k*7)%5)*.35;const end=nr?87:80;
  while(true){const c=nr?FY_CARS[(k*3+1)%FY_CARS.length]:[['prius','aqua','kei','yaris'][k%4],[0xf2f2f0,0xb9bec4,0x24282e,0x2a4f8f,0xeeece6,0x4b4f55,0x9c1c25][(k*5+2)%7]],D=nr?fyDims(c[0],c[1]):{len:4.2,rear:2.1};k++;
   if(Math.abs(x-(L-2.7))<.1&&z+D.len>FY_SLOT-3&&z<FY_SLOT+3.6)z=FY_SLOT+3.6;if(z+D.len>end)break;(nr?near:far).push({type:c[0],col:c[1],x:x+((k*13)%7-3)*.018,z:z+D.rear,near:true,z1:z+D.len});z+=D.len+.42+(k%3)*.12;}}
 return{near,far};}
function fyDeck(){const F=fyFr(FYS.door),g=fyGrp(F),W=FYS.W,Z=FYS.Z,H=FYS.H,dw=FYS.dw,dh=FYS.dh,b=new FyB(),nz=40;FYW.deck=g;FYW.FD=F;
 // 地板（鋼板塗裝＋繫固孔）
 const ft=canvasTex(512,512,(c,w,h)=>{const R=rng(1717);c.fillStyle='#7f8d86';c.fillRect(0,0,w,h);for(let i=0;i<4200;i++){const k=R();c.fillStyle=k<.5?'rgba(40,48,45,.10)':'rgba(190,200,195,.09)';c.fillRect(R()*w,R()*h,2+R()*3,2+R()*3);}
  for(let i=0;i<12;i++){c.strokeStyle='rgba(30,34,32,.10)';c.lineWidth=6+R()*10;c.beginPath();const x=R()*w;c.moveTo(x,0);c.bezierCurveTo(x+40,h*.3,x-40,h*.6,x,h);c.stroke();}
  for(const[x,y]of[[128,128],[384,128],[128,384],[384,384]]){c.fillStyle='#3d4441';c.beginPath();c.ellipse(x,y,15,11,0,0,7);c.fill();c.strokeStyle='#a4aea8';c.lineWidth=3;c.beginPath();c.ellipse(x,y,17,13,0,0,7);c.stroke();}});
 ft.wrapS=ft.wrapT=THREE.RepeatWrapping;ft.anisotropy=8;
 {const nx=16,P=[],U=[],C=[],I=[],n2=80;for(let j=0;j<=n2;j++)for(let i=0;i<=nx;i++){const x=-W+2*W*i/nx,z=Z*j/n2,e=fyLit(x,0,z,0,1,0);P.push(x,.004,z);U.push(x/2.7,z/2.7);C.push(e[0],e[1],e[2]);}
  for(let j=0;j<n2;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,q=a+1,c=a+nx+1,d=c+1;I.push(a,c,q,q,c,d);}const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));G.setAttribute('color',new THREE.Float32BufferAttribute(C,3));G.setIndex(I);G.computeVertexNormals();
  const m=new THREE.Mesh(G,new THREE.MeshBasicMaterial({map:ft,vertexColors:true}));m.userData.fy=1;g.add(m);}
 // 車道白線、靠牆的黃線、出入口前的停止線、箭頭
 {const m=new FyB();const q=(x0,x1,z0,z1,c)=>{for(let z=z0;z<z1-.01;z+=2.6){const e=Math.min(z1,z+2.6),k=fyLit((x0+x1)/2,0,z,0,1,0)[1],cc=fyC(c),kc={r:cc.r*k,g:cc.g*k,b:cc.b*k};m.quad([x0,.014,z],[x0,.014,e],[x1,.014,e],[x1,.014,z],kc);}};
  for(const x of[-6.75,-4.05,-1.35,1.35,4.05,6.75])q(x-.06,x+.06,18,88,'#f2f4f0');for(const s of[1,-1])q(s*8.95-.07,s*8.95+.07,1,Z-1,'#f0be2a');q(-3.4,3.4,Z-1.6,Z-1.3,'#f2f4f0');const mm=m.mesh(fyMarkM());mm.renderOrder=1;g.add(mm);}
 // 牆、肋骨、縱材、管線
 for(const s of[1,-1]){const x=s*W;b.box(.2,1.15,Z,x,.575,Z/2,'#46685a',0,0,[1,1,nz]);b.box(.2,H-1.15,Z,x,1.15+(H-1.15)/2,Z/2,'#d8dad2',0,0,[1,3,nz]);for(let z=1.3;z<Z;z+=2.6)b.box(.32,H-.05,.2,x-s*.16,H/2,z,'#c9ccc4',0,0,[1,3,1]);
  b.box(.36,.14,Z,x-s*.18,1.15,Z/2,'#b9bdb5',0,0,[1,1,nz]);b.box(.36,.14,Z,x-s*.18,3.05,Z/2,'#c4c7bf',0,0,[1,1,nz]);b.cyl(.07,.07,Z,x-s*.42,3.75,Z/2,'#7d8a90',8,Math.PI/2);b.cyl(.06,.06,Z,x-s*.42,3.55,Z/2,'#b23b2e',8,Math.PI/2);
  for(const z of[12,44,76])b.box(.26,.8,.6,x-s*.28,1.7,z,'#c0302a');fyHit(...fyW(F,s*(W-.17),Z/2),F.h,Z/2,.17,'wall');}
 // 天花板：鋼板、橫樑、縱樑；右側最外道往上層的坡道上方有開口
 const uz0=18,uz1=50,ux=-W+1.31,uo=-W+2.62;b.box(2*W-2.62,.12,Z,1.31,H,Z/2,'#8e9498',0,0,[7,1,nz]);b.box(2.62,.12,28,ux,H,14,'#8e9498',0,0,[1,1,10]);b.box(2.62,.12,Z-uz1,ux,H,(uz1+Z)/2,'#8e9498',0,0,[1,1,18]);
 for(let z=1.3;z<Z;z+=2.6){if(z>28&&z<uz1)b.box(2*W-2.62,.55,.26,1.31,H-.275,z,'#a3a8aa',0,0,[7,1,1]);else b.box(2*W,.55,.26,0,H-.275,z,'#a3a8aa',0,0,[8,1,1]);}
 for(const x of[-4.05,4.05])b.box(.3,.5,Z,x,H-.25,Z/2,'#9ba0a2',0,0,[1,1,nz]);b.box(2.7,.12,uz1-24,ux,H+4.2,(24+uz1)/2,'#565b5f');b.box(.15,4.2,uz1-26,uo,H+2.1,(26+uz1)/2,'#6b7074');
 b.box(.15,4.3,uz1-24,-W+.02,H+2.1,(24+uz1)/2,'#7d8386',0,0,[1,2,10]);b.box(2.7,4.3,.15,ux,H+2.1,uz1+.05,'#7d8386');b.box(2.7,4.3,.15,ux,H+2.1,27.95,'#6b7074');
 // 船艏／船艉的隔艙壁（門洞 7.2 m）
 for(const z of[0,Z]){const s=z?1:-1,zz=z+s*.12;for(const sx of[1,-1]){fySolid(b,F,W-dw,H,.3,sx*(W+dw)/2,H/2,zz,'#cfd1c9',{sg:[4,3,1]});b.box(.22,dh,.36,sx*(dw+.11),dh/2,zz,'#e0b020');}b.box(2*dw,H-dh,.3,0,(H+dh)/2,zz,'#cfd1c9',0,0,[4,1,1]);}
 b.box(1.4,2.2,.1,6.4,1.1,Z-.1,'#5d7f9a');b.box(1.4,2.2,.1,-6.4,1.1,.1,'#5d7f9a');
 // 往上部甲板的坡道：斜板、側板（實心）、黃黑緣石、扶手、前面放下的柵欄（今天只開這一層）
 {const n=16,t=(H+.05)/(uz1-uz0);for(let i=0;i<n;i++){const z0=uz0+(uz1-uz0)*i/n,z1=uz0+(uz1-uz0)*(i+1)/n,y0=(z0-uz0)*t,y1=(z1-uz0)*t;b.quad([-W+.1,y0,z0],[-W+.1,y1,z1],[uo,y1,z1],[uo,y0,z0],'#6c7772');b.quad([uo,0,z1],[uo,0,z0],[uo,y0,z0],[uo,y1,z1],'#7c8388');b.quad([uo+.1,0,z0],[uo+.1,0,z1],[uo+.1,y1+.3,z1],[uo+.1,y0+.3,z0],i%2?'#d9a91c':'#33373a');b.quad([uo+.1,y0+.3,z0],[uo+.1,y1+.3,z1],[uo-.1,y1+.3,z1],[uo-.1,y0+.3,z0],i%2?'#d9a91c':'#33373a');
   if(i%2===0)b.box(.06,1.0,.06,uo,y0+.75,z0,'#e2b322');}
  b.quad([uo,0,uz1],[uo,H,uz1],[-W+.1,H,uz1],[-W+.1,0,uz1],'#7c8388');fyHit(...fyW(F,uo+.0,(uz0+uz1)/2),F.h,(uz1-uz0)/2,.12,'wall');fyHit(...fyW(F,ux,uz1),F.h,.1,1.25,'wall');
  b.box(.14,1.1,.14,-W+.35,.55,uz0-.4,'#e2b322');b.box(.14,1.1,.14,uo-.05,.55,uz0-.4,'#e2b322');for(let i=0;i<6;i++)b.box(.4,.13,.08,-W+.62+i*.39,.98,uz0-.4,i%2?'#26292c':'#f0c020');fyHit(...fyW(F,ux,uz0-.4),F.h,.09,1.2,'rail');}
 b.lit(fyLit);g.add(b.mesh(fyBas()));
 // 燈管（發光）
 {const l=new FyB();for(let z=2.6;z<Z-1;z+=2.6)for(const x of FY_LAMPX)l.box(.16,.07,1.35,x,FYS.HB-.07,z,'#fffbec');g.add(l.mesh(fyBas()));}
 // 告示（日文，照實際常見的用語；字型、配色原創）
 const AT=fyAtlas(1024,1024,t=>new THREE.MeshBasicMaterial({map:t,color:new THREE.Color(.82,.82,.8)}));const lab=(txt,bg,fg,px,sub,bd)=>(c,w,h)=>{c.fillStyle=bg;c.fillRect(0,0,w,h);if(bd){c.strokeStyle=bd;c.lineWidth=8;c.strokeRect(7,7,w-14,h-14);}c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle';c.font='900 '+px+'px '+FY_JPF;c.fillText(txt,w/2,sub?h*.4:h/2+px*.04);if(sub){c.font='700 '+Math.round(px*.74)+'px '+FY_JPF;c.fillText(sub,w/2,h*.76);}};
 const ban=(c,w,h)=>{c.fillStyle='#f6f6f2';c.fillRect(0,0,w,h);c.strokeStyle='#c8231e';c.lineWidth=10;c.strokeRect(6,6,w-12,h-12);c.textAlign='center';c.textBaseline='middle';c.fillStyle='#c8231e';c.font='900 56px '+FY_JPF;c.fillText('航行中',w/2,60);c.fillStyle='#1d1d1d';c.font='900 64px '+FY_JPF;c.fillText('車両甲板',w/2,134);c.fillStyle='#c8231e';c.font='900 52px '+FY_JPF;c.fillText('立入禁止',w/2,204);};
 const D={ban:[0,0,512,256,ban],brk:[512,0,512,192,lab('サイドブレーキ','#1d4f9a','#fff',58,'確実に！')],up:[0,256,512,128,lab('↑ 上部車両甲板','#0f6e3a','#fff',56)],ex:[512,256,384,128,lab('出口 ↑','#0f6e3a','#fff',72,null,'#fff')],zb:[0,384,256,256,lab('B','#f2c200','#1a1a1a',160)],zc:[256,384,256,256,lab('C','#f2c200','#1a1a1a',160)]},put=(k,...a)=>AT.add(D[k][0],D[k][1],D[k][2],D[k][3],D[k][4],...a);
 for(const[z,k,w,h]of[[9.5,'ban',2,1],[29.9,'brk',1.9,.72],[40.3,'zb',1,1],[58.5,'brk',1.9,.72],[71.5,'zc',1,1],[92.3,'ban',2,1]]){put(k,w,h,W-.37,2.35,z,-Math.PI/2);if(z<16||z>52)put(k,w,h,-W+.37,2.35,z,Math.PI/2);}
 put('up',2.4,.6,ux,3.7,uz0-.3,Math.PI);put('ex',2.1,.7,0,3.86,Z-5.4,Math.PI);g.add(AT.mesh());
 // 停好的車、輪擋
 const lay=fyDeckLayout();FYW.lay=lay;const A=lay.near.filter(c=>c.z1<64),B=lay.near.filter(c=>c.z1>=64),fa=lay.far.filter(c=>c.z<64),fb=lay.far.filter(c=>c.z>=64);
 const g1=new THREE.Group();g.add(g1);FYW.deckCars=g1;FYW.dkA=null;FYW.nm=null;   // 前半的車（下船時已經開走）排在緩衝後段：下船時只畫前面 n1 個頂點，不用拆成兩組網格
 const ck=k=>b=>{for(const c of lay.near){if((c.z1<64?0:1)!==k)continue;const T=fyCarTpl(c.type,c.col,true),Q=T.o.userData.c161&&T.o.userData.c161.Q;if(!Q)continue;const w=T.D.wid/2-.2;for(const s of[1,-1])for(const z of[Q.axF+Q.rW+.1,Q.axR-Q.rW-.1])b.box(.26,.17,.2,c.x+s*w,.085,c.z+z,'#f2c200');}};
 FYW.tri=fyBake(g1,F,A.concat(B),{split:A.length})+fyBakeLo(g1,F,fa.concat(fb),{split:fa.length,ex:(b,k)=>ck(k)(b)});
 // 玩家車的輪擋（停好才出現）：位置在 fySync 設
 {FYW.chock=new THREE.Group();const m=new FyB();m.box(.26,.17,.2,0,.085,0,'#f2c200');const G=m.build();for(let i=0;i<4;i++)FYW.chock.add(new THREE.Mesh(G,fyLam()));FYW.chock.visible=false;FYW.root.add(FYW.chock);}
 // 從外面看進去：門口一片半透明暗色（眼睛還沒適應室內），進艙就淡掉
 FYW.veilM=new THREE.MeshBasicMaterial({color:0x14181b,transparent:true,opacity:.5,depthWrite:false,side:THREE.DoubleSide,fog:false});for(const z of[.35,Z-.35]){const m=fyPlane(2*dw,dh,FYW.veilM,0,dh/2,z,0);m.renderOrder=6;g.add(m);(FYW.veil=FYW.veil||[]).push(m);}}

/* ---------- 坡道、跳板（照路線高度鋪，車輪一定貼地） ---------- */
function fyRamps(){const rib=(a,c)=>s=>Math.round(s/.4)%2?a:c,side=(b,s0,s1,w,t,col,low)=>{for(let s=s0;s<s1-.01;s+=2){const e=Math.min(s1,s+2);for(const q of[1,-1]){const a=posAt(s,q*w),c=posAt(e,q*w),ya=low!=null?low:a.y-t,yc=low!=null?low:c.y-t;const P=[[a.x,ya,a.z],[c.x,yc,c.z],[c.x,c.y+.012,c.z],[a.x,a.y+.012,a.z]];if(q<0)P.reverse();b.quad(...P,col);}}};
 const st=new THREE.MeshLambertMaterial({map:gameStripeTex()});const joint=(s,grp)=>{const p=posAt(s,0),m=new THREE.Mesh(new THREE.BoxGeometry(7,.05,.34),st);m.position.set(p.x,p.y+.02,p.z);m.rotation.y=p.h;m.rotation.x=-Math.atan(fyGrade(s));m.rotation.order='YXZ';grp.add(m);};
 const RA=new THREE.Group(),RB=new THREE.Group();FYW.root.add(RA,RB);FYW.RA=RA;FYW.RB=RB;
 // 岸上坡道（混凝土）
 const c1=new FyB();fyStrip(c1,147,FYS.rj,.8,-3.7,3.7,.012,s=>Math.round(s/.8)%2?'#8b908c':'#979c97');side(c1,148,FYS.rj,3.7,0,'#7f8480',-.02);fyFence(c1,fyAlong(148,FYS.rj,2,3.5),{c:'#f0c020',ph:'a'});fyFence(c1,fyAlong(148,FYS.rj,2,-3.5),{c:'#f0c020',ph:'a'});{const m=c1.mesh();m.receiveShadow=true;FYW.A.add(m);}joint(FYS.rf+1.2,FYW.A);
 const c2=new FyB();fyStrip(c2,FYS.rj,FYS.door+.1,.4,-3.6,3.6,.012,rib('#4d5255','#5d6265'));side(c2,FYS.rj,FYS.door,3.6,.35,'#3f4447');fyFence(c2,fyAlong(FYS.rj,FYS.door-.4,1.95,3.5),{c:'#f0c020',ph:'a'});fyFence(c2,fyAlong(FYS.rj,FYS.door-.4,1.95,-3.5),{c:'#f0c020',ph:'a'});RA.add(c2.mesh(fyLamD()));joint(FYS.rj,RA);joint(FYS.door-.1,RA);
 const c3=new FyB();fyStrip(c3,FYS.stern-.1,FYS.rj2,.4,-3.6,3.6,.012,rib('#4d5255','#5d6265'));side(c3,FYS.trans,FYS.rj2,3.6,.35,'#3f4447');fyFence(c3,fyAlong(FYS.trans,FYS.rj2,2,3.5),{c:'#f0c020',ph:'b'});fyFence(c3,fyAlong(FYS.trans,FYS.rj2,2,-3.5),{c:'#f0c020',ph:'b'});RB.add(c3.mesh(fyLamD()));joint(FYS.trans,RB);joint(FYS.rj2,RB);
 const c4=new FyB();fyStrip(c4,FYS.rj2,FYS.rb+1,.8,-3.7,3.7,.012,s=>Math.round(s/.8)%2?'#8b908c':'#979c97');side(c4,FYS.rj2,FYS.rb,3.7,0,'#7f8480',-.02);fyFence(c4,fyAlong(FYS.rj2,FYS.rb,2,3.5),{c:'#f0c020',ph:'b'});fyFence(c4,fyAlong(FYS.rj2,FYS.rb,2,-3.5),{c:'#f0c020',ph:'b'});{const m=c4.mesh();m.receiveShadow=true;FYW.B.add(m);}
 // 船艙門（關著的時候擋住）
 const FD=FYW.FD;fyHit(...fyW(FD,0,.16),FD.h,.16,FYS.dw,'wall','b');fyHit(...fyW(FD,0,FYS.Z+1.6),FD.h,.16,FYS.dw,'wall','a');}

/* ---------- 地面、海 ---------- */
function fyGround(grp,F,x0,x1,z0,z1,y,wuv){const nx=Math.round((x1-x0)/8),nz=Math.round((z1-z0)/8),P=[],U=[],C=[],I=[],c=SURF.dry.c;for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=x0+(x1-x0)*i/nx,z=z0+(z1-z0)*j/nz,k=.93+.08*Math.sin(i*1.7+j*2.3);P.push(x,y||0,z);if(wuv){const q=fyW(F,x,z);U.push(q[0]/4,q[1]/4);}else U.push(x/4,z/4);C.push(c[0]*k,c[1]*k,c[2]*k);}
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+1,d=a+nx+1,e=d+1;I.push(a,d,b,b,d,e);}const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));G.setAttribute('color',new THREE.Float32BufferAttribute(C,3));G.setIndex(I);G.computeVertexNormals();
 const m=new THREE.Mesh(G,MAT.road);m.receiveShadow=true;m.userData.fy=1;grp.add(m);return m;}
function fySea(){const m=V19_SEA_MAT.clone();m.userData={};FYW.seaM=m;const N=10,S=900,P=[],U=[],C=[],I=[],F=FYW.FD,cx=fyW(F,0,50);for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){const x=-S/2+S*i/N,z=-S/2+S*j/N;P.push(x,0,z);U.push(x/30,z/30);C.push(.045,.2,.27);}
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i,b=a+1,d=a+N+1,e=d+1;I.push(a,d,b,b,d,e);}const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));G.setAttribute('color',new THREE.Float32BufferAttribute(C,3));G.setIndex(I);G.computeVertexNormals();
 const o=new THREE.Mesh(G,m);o.position.set(cx[0],-2.6,cx[1]);o.userData.fy=1;FYW.root.add(o);FYW.sea=o;}

/* ---------- 港口（出發） ---------- */
const FY_Q0={x:0,y:0,z:0,h:0,c:1,n:0};
function fyBig(type,x,zF,grp,F){const S=bgSpecFor(type,false),tl=new THREE.MeshBasicMaterial({color:0x5a0c0c,vertexColors:true}),l=bgMake(S,BG_PAINT[type],tl),g=new THREE.Group();g.add(l);const bx=new THREE.Box3();l.levels[0].object.updateMatrixWorld(true);l.levels[0].object.traverse(o=>{if(o.isMesh&&o.geometry){if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();bx.union(o.geometry.boundingBox);}});
 const f=bx.max.z,r=-bx.min.z,w=2.5;addShadow(g,w/1.9,(f+r)/4.6);g.position.set(x,0,zF-f);grp.add(g);const[X,Z]=fyW(F,x,zF-(f+r)/2);fyHit(X,Z,F.h,(f+r)/2-.06,w/2-.02,'car');return zF-(f+r);}
function fyPortA(){const A=fyL(),g=new THREE.Group();FYW.root.add(g);FYW.A=g;const FD=FYW.FD,FA=Object.assign({},FD,{y:0}),b=new FyB(),ga=fyGrp(FA,g);
 fyGround(ga,FA,-85,180,-250,-13.2,0,true);
 {const q=new FyB();q.box(265,2.7,.6,47,-1.36,-12.95,'#a9aca8');for(let x=-78;x<176;x+=14){if(Math.abs(x)<9)continue;q.cyl(.28,.3,.55,x,.28,-14,'#2b2e31',10);q.cyl(.42,.42,.12,x,.6,-14,'#2b2e31',12);q.box(1.4,1.2,.5,x+5,-1.2,-12.5,'#1d1f21');}ga.add(q.mesh());
  const sm=gameStripeTex().clone();sm.needsUpdate=true;sm.wrapS=THREE.RepeatWrapping;sm.repeat.set(20,1);const sM=new THREE.MeshLambertMaterial({map:sm});for(const[x,w]of[[-44.6,81],[92,176]]){const m=new THREE.Mesh(new THREE.BoxGeometry(w,.22,.45),sM);m.position.set(x,.11,-13.5);ga.add(m);}}
 // 待機車道：白線、停止線、地上號碼、門形看板（要排的那條加黃框和箭頭）
 {const m=new FyB();for(const x of[-7.5,-4.5,-1.5,1.5,4.5,7.5])m.quad([x-.07,.02,2],[x-.07,.02,64],[x+.07,.02,64],[x+.07,.02,2],'#eef0ec');m.quad([-7.5,.02,FYS.stop-.2],[-7.5,.02,FYS.stop+.2],[7.5,.02,FYS.stop+.2],[7.5,.02,FYS.stop-.2],'#eef0ec');
  // 往船的導引線（黃色虛線）
  for(let s=68;s<146;s+=4){const p=[posAt(s,-.09),posAt(s+2,-.09),posAt(s+2,.09),posAt(s,.09)].map(q=>[q.x,q.y+.02,q.z]);m.quad(...p,'#f0be2a');}
  const o=m.mesh(FY.mkL||(FY.mkL=(()=>{const q=new THREE.MeshLambertMaterial({vertexColors:true,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});q.userData.shared=true;return q;})()));o.renderOrder=1;g.add(o);FYW.mkL=FY.mkL;}
 const GZ=37,LN=[[6,2],[3,3],[0,4],[-3,5],[-6,6]],AR=fyAtlas(1280,256,t=>new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,opacity:.9,polygonOffset:true,polygonOffsetFactor:-4})),AB=fyAtlas(1280,256,t=>fyTxM(t));for(const[x,n]of LN){const me=n===A.lane,ax=(n-2)*256,num=(c,W,H)=>{c.fillStyle='#f4f4f4';c.textAlign='center';c.textBaseline='middle';c.font='900 230px Arial,sans-serif';c.fillText(String(n),W/2,H/2+14);};for(const z of[8,44])AR.add(ax,0,256,256,z===8?num:null,1.9,2.5,x,.03,z,Math.PI,-Math.PI/2);
  const bt=(c,W,H)=>{c.fillStyle=me?'#ffd100':'#1d4f9a';c.fillRect(0,0,W,H);c.strokeStyle=me?'#111':'#fff';c.lineWidth=12;c.strokeRect(9,9,W-18,H-18);c.fillStyle=me?'#111':'#fff';c.textAlign='center';c.textBaseline='middle';c.font='900 158px Arial,sans-serif';c.fillText(String(n),W/2,H/2+20);c.font='800 42px '+FY_JPF;c.fillText('待機',W/2,46);};
  AB.add(ax,0,256,256,bt,1.35,1.35,x,7.0,GZ-.18,Math.PI);b.box(1.42,1.42,.08,x,7.0,GZ-.1,'#6d747a');b.box(.1,.6,.1,x,7.9,GZ,'#9aa1a6');}
 {const r=AR.mesh();r.renderOrder=2;g.add(r,AB.mesh());}
 for(const x of[-9.3,9.3])fySolid(b,FY_Q0,.26,8.3,.26,x,4.15,GZ,'#9aa1a6',{k:'rail'});b.box(18.9,.3,.3,0,8.2,GZ,'#9aa1a6');
 {const t=canvasTex(1024,128,(c,W,H)=>{c.fillStyle=A.c2;c.fillRect(0,0,W,H);c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.font='900 78px '+FY_JPF;c.fillText('お車のりば　'+A.ship,W/2,H/2+4,W-30);});g.add(fyPlane(10,1.25,fyTxM(t),A.ld,9.1,GZ-.18,Math.PI));b.box(10.1,1.35,.1,A.ld,9.1,GZ-.1,'#6d747a');}
 // 柵欄：車道兩側、後面、往船的走道
 const fr=x=>{const o=[];for(let z=1.5;z<=63.6;z+=2.27)o.push([x,0,z]);o.push([x,0,65.2]);return o;};const bk=[];for(let x=-8.9;x<=8.91;x+=2.225)bk.push([x,0,1.5]);fyFence(b,bk);
 const dW=s=>lerp(5.2,3.6,fySS(134,148,s));for(const q of[1,-1]){fyFence(b,fr(q*8.9).concat(fyAlong(74,146,2,s=>q*dW(s))).concat(fyAlong(148,148,1,q*3.5)));}
 // 照明柱：左邊只放在待機區後段，不擋到船名；燈具
 for(const[x,z]of[[-14,14],[-14,52],[24,10],[24,30],[-40,96]]){b.cyl(.12,.16,12,x,6,z,'#8d949b',8);b.box(1.8,.2,.5,x+(x<0?.7:-.7),12,z,'#5c6166');}
 // 候船樓、受付、貨櫃
 b.box(18,9,36,-36,4.5,30,'#e9ebe8');b.box(18.2,2.0,36.2,-36,6.4,30,'#36505f');b.box(18.2,1.6,36.2,-36,2.5,30,'#4a6474');b.box(20,.4,38,-36,9.2,30,'#c9cdca');
 {const t=canvasTex(1024,160,(c,W,H)=>{c.fillStyle='#ffffff';c.fillRect(0,0,W,H);c.fillStyle=A.c;c.textAlign='center';c.textBaseline='middle';c.font='900 96px '+FY_JPF;c.fillText('フェリーのりば',W/2,H/2+6);});g.add(fyPlane(14,2.2,new THREE.MeshLambertMaterial({map:t}),-26.85,8.0,30,Math.PI/2));}
 fySolid(b,FY_Q0,2.4,2.7,3.2,11.2,1.35,16,'#f0f1ee');b.box(2.7,.25,3.6,11.2,2.8,16,A.c);b.box(.05,.9,1.6,9.98,1.7,16,'#2a3a48');{const t=fyLabel('乗船受付',512,128,'#fff',A.c2,84);g.add(fyPlane(1.8,.45,new THREE.MeshLambertMaterial({map:t}),9.96,2.42,16,-Math.PI/2));}
 for(const[x,z,c,n]of[[-46,76,'#a8452f',2],[-46,84,'#3b6a8a',1],[-52,92,'#7a8a48',2],[44,60,'#3b6a8a',2],[44,68,'#a8452f',1],[52,46,'#8a8f94',1]])for(let k=0;k<n;k++){b.box(2.44,2.5,6.0,x,1.27+k*2.55,z,c,.05*(k+1));}
 const m=b.mesh();m.receiveShadow=true;g.add(m);
 // 旁邊車道等上船的車
 const adj=[A.ld+3,A.ld-3],near=[],far=[];const bigs=A.ld===0?['t10','coach']:['coach','t10'];adj.forEach((x,i)=>{let z=fyBig(bigs[i],x,63.2,g,FY_Q0)-1.8;let k=i*3+2;while(z>22){const c=FY_CARS[(k*3+1)%FY_CARS.length],D=fyDims(c[0],c[1]);k++;if(z-D.len<18)break;near.push({type:c[0],col:c[1],x:x+(k%3-1)*.12,z:z-D.front,near:true});z-=D.len+1.7;}});
 for(const[x]of LN){if(Math.abs(x-A.ld)<4)continue;let z=62.6-(Math.abs(x)*.7)%3,k=Math.abs(x)+1;while(z>16){const t=['prius','kei','aqua','yaris'][k%4];far.push({type:t,col:[0xf2f2f0,0xb9bec4,0x24282e,0x2a4f8f,0x9c1c25][(k*3)%5],x:x+(k%3-1)*.15,z:z-2.1});k++;z-=6.3;}}
 FYW.triA=fyBake(g,FY_Q0,near,{})+fyBakeLo(g,FY_Q0,far,{});}

/* ---------- 到着港：斜坡 → 直路 → 止まれ → T 字路口右轉（左邊那條是關起來的港區出入口） ---------- */
function fyPortB(){const A=fyL(),g=new THREE.Group();FYW.root.add(g);FYW.B=g;const FB=Object.assign(fyFr(FYS.rb),{y:0}),gb=fyGrp(FB,g),b=new FyB();
 const e=posAt(FYS.turn,0),hx=e.h,R=14/(Math.PI/2),X={x:e.x+Math.sin(hx)*R,z:e.z+Math.cos(hx)*R},FX={x:X.x,y:0,z:X.z,h:hx-Math.PI/2,c:Math.cos(hx-Math.PI/2),n:Math.sin(hx-Math.PI/2)};
 fyGround(gb,FB,-100,100,-15,85);{const q=new FyB();q.box(200,2.7,.6,0,-1.36,-15.2,'#a9aca8');q.box(600,.4,360,0,-.28,85+178,'#7d8f56');for(let x=-91;x<96;x+=14){if(Math.abs(x)<9)continue;q.cyl(.28,.3,.55,x,.28,-14.2,'#2b2e31',10);q.box(1.4,1.2,.5,x+5,-1.2,-15.7,'#1d1f21');}gb.add(q.mesh());
  for(const sx of[1,-1]){const m=new THREE.Mesh(new THREE.BoxGeometry(95,.22,.45),new THREE.MeshLambertMaterial({map:gameStripeTex()}));m.position.set(sx*52,.11,-14.7);gb.add(m);}}
 // 標線
 {const m=new FyB();const q4=(F,x0,x1,z0,z1,c)=>{const P=[[x0,z0],[x0,z1],[x1,z1],[x1,z0]].map(([x,z])=>{const w=fyW(F,x,z);return[w[0],.02,w[1]];});m.quad(...P,c||'#eef0ec');};
  q4(FB,3.2,3.35,2,FYS.line-FYS.rb,null);q4(FB,-3.35,-3.2,2,FYS.line-FYS.rb,null);for(let z=4;z<22;z+=6)q4(FB,-.07,.07,z,z+3,null);q4(FB,0,3.2,FYS.line-FYS.rb,FYS.line-FYS.rb+.45,null);
  for(let z=-14;z<76;z+=8)if(z<-6||z>8)q4(FX,-.07,.07,z,z+4,null);q4(FX,3.2,3.35,-15,78,null);q4(FX,-3.35,-3.2,8.2,78,null);q4(FX,-3.35,-3.2,-15,-5.2,null);
  const o=m.mesh(FY.mkL);o.renderOrder=1;g.add(o);}
 {const p=fyPlane(2.4,3.4,new THREE.MeshBasicMaterial({map:gameRoadText('止まれ'),transparent:true,depthWrite:false,opacity:.92,polygonOffset:true,polygonOffsetFactor:-4}),1.6,.03,FYS.line-FYS.rb-4.6,Math.PI,-Math.PI/2);p.renderOrder=2;gb.add(p);}
 {const pp=posAt(FYS.line,5.1);gSignPost(g,{x:pp.x,y:0,z:pp.z},pp.h,'stop',.9,2.7);}
 // 柵欄：直路兩側、T 字路口四邊、左邊那條的門
 const wd=s=>lerp(3.5,4.7,fySS(320,328,s)),fz=(x,z0,z1)=>{const o=[],n=Math.max(1,Math.round(Math.abs(z1-z0)/2));for(let i=0;i<=n;i++){const w=fyW(FX,x,z0+(z1-z0)*i/n);o.push([w[0],0,w[1]]);}return o;},cx=(z,x)=>{const w=fyW(FX,x,z);return[[w[0],0,w[1]]];};
 fyFence(b,fyAlong(320,344,2,s=>wd(s)).concat(cx(-4.7,-4.7)).concat(fz(-4.7,-6.5,-16)));fyFence(b,fyAlong(320,344,2,s=>-wd(s)).concat(cx(4.7,-4.7)).concat(fz(-4.7,6.5,78)));fyFence(b,fz(4.7,-16,78));{const o=[];for(let x=-4.7;x<=4.71;x+=1.88)o.push(cx(-16,x)[0]);fyFence(b,o,{c:'#f0c020'});const o2=[];for(let x=-4.7;x<=4.71;x+=1.88)o2.push(cx(78,x)[0]);fyFence(b,o2,{c:'#f0c020'});}
 {const t=fyLabel('出口 →',384,192,'#0f6e3a','#fff',92,'EXIT','#fff'),w=fyW(FX,6.2,0),m=fyPlane(2.8,1.4,fyTxM(t),w[0],2.6,w[1],hx+Math.PI);g.add(m);for(const q of[-1,1]){const v=fyW(FX,6.32,q);b.cyl(.05,.05,3.3,v[0],1.65,v[1],'#8d949b',6);}const t2=fyLabel(A.port+'へようこそ',768,160,A.c2,'#fff',84),w2=fyW(FX,12,-9);g.add(fyPlane(8,1.7,new THREE.MeshLambertMaterial({map:t2}),w2[0],6.0,w2[1],hx+Math.PI));for(const q of[-3,3]){const v=fyW(FX,12.1,-9+q);b.cyl(.12,.14,6.8,v[0],3.4,v[1],'#8d949b',8);}}
 // 到着港的建築、停著的車、樹
 const put=(x,z,w,h,l,c)=>{const v=fyW(FX,x,z);b.box(w,h,l,v[0],h/2,v[1],c,FX.h);};put(24,14,12,8,40,'#e6e8e4');put(24,14,12.2,1.8,40.2,'#3b5563');for(const y of[3.4,5.6]){const v=fyW(FX,24,14);b.box(12.15,1.1,37,v[0],y,v[1],'#4a6474',FX.h);}{const t=fyLabel('フェリーターミナル',1024,128,A.c,'#fff',88),v=fyW(FX,17.85,14);g.add(fyPlane(13,1.6,new THREE.MeshLambertMaterial({map:t}),v[0],7.1,v[1],hx+Math.PI));}put(26,52,14,5.5,22,'#d8d2c4');put(-26,58,12,6.5,20,'#cfd6d8');put(-30,30,10,4.5,14,'#dcd8cc');
 const cs=[];for(let i=0;i<9;i++)if(i!==3&&i!==6)cs.push({type:['prius','kei','aqua','yaris'][i%4],col:[0xf2f2f0,0xb9bec4,0x24282e,0x2a4f8f,0x9c1c25][(i*2)%5],x:12,z:20+i*2.7,ry:Math.PI/2});fyBakeLo(fyGrp(FX,g),FX,cs,{});
 for(let i=0;i<26;i++){const r=(i*37)%23,zt=-20+i*4.2;if(!(i%2)&&zt<16)continue;const v=fyW(FX,(i%2?14:-12)+(i%2?1:-1)*(r*.9+4),zt),h=4.5+(r%5)*.7;b.cyl(.16,.22,h*.5,v[0],h*.25,v[1],'#5b4a38',6);const q=new THREE.IcosahedronGeometry(1,1);q.scale(1.7+(r%3)*.3,h*.42,1.7+(r%4)*.25);q.translate(v[0],h*.68,v[1]);b.geo(q,r%2?'#4c6b3a':'#587743');}
 for(const z of[-12,20,48]){const v=fyW(FX,6.4,z);b.cyl(.09,.12,8,v[0],4,v[1],'#8d949b',8);}
 const m=b.mesh();m.receiveShadow=true;g.add(m);FYW.FX=FX;}

/* ---------- 組裝 ---------- */
function fyBuildAll(){const A=fyL();for(const k in FYW)if(!['tpl'].includes(k))delete FYW[k];Object.assign(FYW,{root:new THREE.Group(),col:[],cb:new Map(),cv:[],mk:[],tpl:{},hq:hqLevel(),line:FY.line,veil:[]});world.add(FYW.root);const t0=performance.now();
 const ph=(n,p)=>{for(let i=n;i<FYW.col.length;i++)if(!FYW.col[i].ph)FYW.col[i].ph=p;return FYW.col.length;};
 fyDeck();let n0=FYW.col.length;fyPortA();n0=ph(n0,'a');fyPortB();n0=ph(n0,'b');fyRamps();fySea();   // 港口的東西只在看得到的時候擋車
 {const S=fyShip(),F=fyFr(FYS.trans),g=new THREE.Group();g.position.set(F.x,FYW.FD.y-FY_SH.yC-.03,F.z);g.rotation.y=F.h+Math.PI;g.add(S.g);FYW.root.add(g);FYW.ship=g;FYW.sh=S;}
 // 會動的車（newCar：碰撞由 [1.2-N5] 處理）：前面三台、後面一台
 const T=A.k==='hok'?[['freed',0xaeb3b8],['aqua',0xf2f2f0],['prius',0x1d3152],['sienta',0xf2f2f0]]:[['noah',0xf2f2f0],['kei',0x9c1c25],['sienta',0x2a4f8f],['fit',0xb9bec4]];
 for(const[ty,c]of T){const o=c161NR(()=>newCar(c,false,ty));o.rotation.order='YXZ';o.userData.fyCv=1;FYW.root.add(o);FYW.cv.push(o);try{VIS2.parked.push(o);}catch(e){}}
 // 誘導員：待機車道前、坡道上、甲板入口、停車位右前、船艉門
 const sg=Math.sign(A.L),ms=A.ld===0?-1:1;/* 誘導員的碰撞盒半寬 0.26：都站在車道線外面，車子沒壓線就碰不到 */FYW.mp=[[65.0,A.ld+ms*2.15],[163,-2.75],[FYS.door+17,-sg*1.72],[FYS.door+FY_SLOT+.4,A.L-2.1],[FYS.door+100.3,sg*4.75]];
 for(const[s,d]of FYW.mp){const m=fyCrewMake(),p=posAt(s,d);m.position.set(p.x,p.y,p.z);m.userData.s=s;m.userData.d=d;FYW.root.add(m);FYW.mk.push(m);}
 // 碰撞盒依路線 s 分桶
 for(const B of FYW.col){let s0=1e9,s1=-1e9;for(const[a,c]of[[0,0],[1,1],[1,-1],[-1,1],[-1,-1]]){const q=fyNear(B.x+B.fx*B.hl*a+B.lx*B.hw*c,B.z+B.fz*B.hl*a+B.lz*B.hw*c);s0=Math.min(s0,q);s1=Math.max(s1,q);}B.s0=s0;B.s1=s1;for(let k=Math.floor((s0-3)/10);k<=Math.floor((s1+3)/10);k++){let a=FYW.cb.get(k);if(!a)FYW.cb.set(k,a=[]);a.push(B);}}
 FYW.root.traverse(o=>{o.userData.fy=1;});FYW.ms=Math.round(performance.now()-t0);}
function fyNear(x,z){let b=0,bd=1e18;for(let i=0;i<pts.length;i+=2){const d=(pts[i].x-x)**2+(pts[i].z-z)**2;if(d<bd){bd=d;b=i;}}return b;}
