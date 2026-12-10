/* ===== [1.5-NIKKO] 新路線「日光いろは坂」設計預覽原型（還沒核准；只有 window.__nikProto 為真時才加進關卡，平常玩家看不到） =====
   目的：給使用者看髮夾彎段、紅葉、いろは標示牌的樣子。核准後才做完整路線（市區、清滝、明智平、中禪寺湖、事件、評分、導航、地圖圖釘）。
   原型內容（遊戲內壓縮版，約 1.1 公里）：馬返（いろは坂入口）→ 第二いろは坂（上山單行、兩車道）的前 6 個髮夾彎「い～へ」。
   - 髮夾彎：半徑 16 m、180°（坡度 5%），彎與彎之間 90 m 直線（坡度 9%），左右交替 → 路一層一層疊在山坡上（往上看得到上一層的路）。
   - 地形：疊起來的路之間原本的 v19 地形會互相穿過去 → 日光自己算：每一點往兩側找「另一層的路」，地形只鋪到兩層路的中間、高度接到兩層的平均；
     髮夾彎內側鋪到圓心。v19TerrAt 跟著用同一份斷面（樹、路邊東西的高度一致）。
   - いろは標示牌（原創設計：米白底、深咖啡框、紅圈裡一個平假名、下面「1 / 48」，0.9×1.1 m），立在每個髮夾彎外側護欄外；入口前「つづら折りあり」（警戒標識 206）。
   - 路面濕落葉（髮夾彎內側最多）、楓樹。單行道：不生對向車。
   載入時建立的 THREE 物件走自己的 rng，不吃遊戲的 Math.random。 */
const NK={err:0,prof:null,ptsRef:null,arcs:[],signTex:{},leafMat:null,signGeo:null};
const NK_KANA='いろはにほへとちりぬるをわかよたれそつねならむうゐのおくやまけふこえてあさきゆめみしゑひもせすん';
const NK_EV={R:16,LEG:90,N:6,APP:150};
VIS4_MIX.nikko={con:[[0,.45],[6,.45],[5,.1]],toDec:.45,dec:[[15,.6],[16,.4]],und:[[21,.5],[24,.3],[22,.2]],snow:0};
F24_REG.nikko={con:[['cedar',.6],['larch',.4]],brd:[['maple',.65],['ginkgo',.1],['broad',.25]]};
{const _r=f24Region;f24Region=function(lv){if(lv&&lv.key==='nikko')return'nikko';return _r(lv);};}
G20_REGION.nikko='栃木';GTOPIC.nikko='栃木';USE.nikko=['油門','煞車','方向盤'];
/* ---------- 路線：入口直線＋6 個髮夾彎 ---------- */
function nkSegs(){const E=NK_EV,L0=Math.round(Math.PI*E.R),r=L0/Math.PI,segs=[{len:E.APP-40},{len:40,r:-400}];let dir=-1;
 for(let i=0;i<E.N;i++){segs.push({len:L0,r:dir*r,nk:i});segs.push({len:i===E.N-1?140:E.LEG});dir=-dir;}return segs;}
function nkArcs(lv){const out=[];let a=0;for(const sg of lv.segs){if(sg.nk!=null)out.push({s0:a,s1:a+sg.len,i:sg.nk,dir:sg.r>0?1:-1,R:Math.abs(sg.r)});a+=sg.len;}return out;}
function nkGrade(s){const A=NK.arcs;for(const q of A)if(s>=q.s0&&s<q.s1)return .045;return s<NK_EV.APP-60?.03:.09;}
function nkSurf(s){for(const q of NK.arcs){if(s>=q.s0-6&&s<q.s1+4)return'leaves';}return'dry';}
function nkRoute(){const E=NK_EV;
 const lv=v19Lv({key:'nikko',name:'日光いろは坂（原型）',tag:'路線 · 栃木',cardN:'N',region:'nikko',lat:36.74,lng:139.55,season:'autumn',tod:'day',weather:'clear',
  short:'設計預覽原型：第二いろは坂（上山單行、兩車道）的前 6 個髮夾彎，紅葉、いろは標示牌。',
  segs:nkSegs(),surf:nkSurf,grade:nkGrade,shade:[],crossings:[],
  startS:8,finishS:0,parkS:0,
  gpY:-8,gpCol:0x4a4230,
  
  v19v:s=>32,
  signs:[{s:60,sym:'n_zzR',plate:'いろは坂',say:'路標「つづら折りあり」：前方連續髮夾彎，彎前的直線就減速'},
         {s:110,sym:'a23_monkey',plate:'サル注意',say:'路標「サル注意」：日光的猴子常坐在路邊，不要停車餵牠'}],
  zones:[{s:0,name:'馬返・第二いろは坂入口',say:'第二いろは坂：上山專用的單行道、兩車道。走左側車道，彎前就減速'}],
  rulesKeepLeft:false,rules:[{k:'limit',s:20,v:40}],
  scene:'設計預覽原型：第二いろは坂的前 6 個髮夾彎。',tips:['彎前的直線就減速，彎裡不煞車。'],goal:'設計預覽原型。',
  evalParts:[],
  v19extra(lv){nkBuild(lv);}});
 lv.land=(s,side)=>nkLand(lv,s,side);lv.noRail=(s,side)=>nkUp(lv,s,side);
 lv.finishS=lv.segs.reduce((a,b)=>a+b.len,0)-20;lv.parkS=lv.finishS-20;NK.arcs=nkArcs(lv);return lv;}
/* ---------- 地形：整片山坡一個高度函數（路疊起來也不會互相穿過） ----------
   Hf(x,z)：附近每個路點「自己的高度＋整體山坡坡度×距離」，用距離加權平均（近的權重大）；離路 60 m 以上淡出成整體坡面。
   每一點往兩側鋪地形，終點：髮夾彎內側＝圓心、兩層路之間＝中間（兩邊算的是同一個 Hf，接得起來）、其他＝95 m 或碰到別層路前 5.5 m。
   路邊 4.5～9 m 從路面高度接到 Hf（上坡側＝切土、下坡側＝填土）；靠近別層路時往下壓，不蓋到別層的路面。 */
function nkProf(lv){if(NK.prof&&NK.ptsRef===pts)return NK.prof;NK.ptsRef=pts;NK.arcs=nkArcs(lv);const N=pts.length,seed=lv.key.length*131+7;
 const cell=10,G=new Map(),key=(i,j)=>i*100003+j;
 for(let k=0;k<N;k++){const q=pts[k],kk=key(Math.floor(q.x/cell),Math.floor(q.z/cell));let a=G.get(kk);if(!a)G.set(kk,a=[]);a.push(k);}
 const near=(x,z,rad,fn)=>{const i0=Math.floor((x-rad)/cell),i1=Math.floor((x+rad)/cell),j0=Math.floor((z-rad)/cell),j1=Math.floor((z+rad)/cell);for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const a=G.get(key(i,j));if(a)for(const k of a)fn(k);}};
 // 整體坡度：髮夾彎段路點的最小平方平面 y＝a·x＋b·z＋c
 let n=0,sx=0,sz=0,sy=0,sxx=0,szz=0,sxz=0,sxy=0,szy=0;for(let k=0;k<N;k+=2){const q=pts[k];if(q.s<NK_EV.APP-20)continue;n++;sx+=q.x;sz+=q.z;sy+=q.y;sxx+=q.x*q.x;szz+=q.z*q.z;sxz+=q.x*q.z;sxy+=q.x*q.y;szy+=q.z*q.y;}
 const mx=sx/n,mz=sz/n,my=sy/n,cxx=sxx/n-mx*mx,czz=szz/n-mz*mz,cxz=sxz/n-mx*mz,cxy=sxy/n-mx*my,czy=szy/n-mz*my,det=cxx*czz-cxz*cxz||1;
 const ga=(cxy*czz-czy*cxz)/det,gb=(czy*cxx-cxy*cxz)/det,gc=my-ga*mx-gb*mz;NK.grad=[ga,gb];
 const W0=1/Math.pow(3600,1.5);
 const Hf=(x,z)=>{let sw=W0,sh=W0*(ga*x+gb*z+gc);near(x,z,60,k=>{if(k&1)return;const q=pts[k],dx=x-q.x,dz=z-q.z,d2=dx*dx+dz*dz;if(d2>3600)return;const w=1/Math.pow(d2+16,1.5);sw+=w;sh+=w*(q.y+ga*dx+gb*dz);});return sh/sw;};
 const other=(x,z,r,rad)=>{let b=1e18;near(x,z,rad,k=>{if(Math.abs(k-r)<25)return;const q=pts[k],d2=(x-q.x)**2+(z-q.z)**2;if(d2<b)b=d2;});return Math.sqrt(b);};
 const arcAt=s=>{for(const q of NK.arcs)if(s>=q.s0&&s<=q.s1)return q;return null;};
 // 每一點兩側的地形終點；相鄰兩點的終點差 ≤1.5 m（不然長長的細三角形會像一條線浮在空中）
 const E=[new Float32Array(N),new Float32Array(N)],MID=[new Uint8Array(N),new Uint8Array(N)];
 for(let r=0;r<N;r++){const p=pts[r],q=arcAt(p.s),ch=Math.cos(p.h),sh=Math.sin(p.h);
  for(let si=0;si<2;si++){const side=si?-1:1,nx=side*ch,nz=-side*sh;let dEnd=95,mid=0;
   if(q&&q.dir===side){dEnd=q.R;mid=1;}
   for(let d=6;d<=dEnd;d+=2){const o=other(p.x+nx*d,p.z+nz*d,r,12);if(o<12){dEnd=Math.max(7,Math.min(dEnd,(d+o)/2+.8,d));mid=1;break;}}
   E[si][r]=dEnd;MID[si][r]=mid;}}
 for(let si=0;si<2;si++){const e=E[si];for(let r=1;r<N;r++)e[r]=Math.min(e[r],e[r-1]+1.5);for(let r=N-2;r>=0;r--)e[r]=Math.min(e[r],e[r+1]+1.5);}
 const floor=(lv.gpY??-8)+.6;
 const P=[[],[]];
 for(let r=0;r<N;r++){const p=pts[r],ch=Math.cos(p.h),sh=Math.sin(p.h);
  for(let si=0;si<2;si++){const side=si?-1:1,nx=side*ch,nz=-side*sh,dEnd=E[si][r],mid=MID[si][r];
   const D=[3.85,4.05,4.5],H=[.04,-.12,.05];
   for(let c=3;c<12;c++){const t=(c-2)/9,d=4.5+(dEnd-4.5)*Math.pow(t,1.3),x=p.x+nx*d,z=p.z+nz*d;let h=Math.max(Hf(x,z),floor)-p.y;
    h=lerp(.05,h,CM.ss(4.5,9,d));const o=other(x,z,r,10);if(o<10)h-=(10-o)*.12;if(c>=4&&(c<11||!mid))h+=(vnoise(p.s*.035,c*.7+si*9,seed)-.5)*(c>=7?1.4:.5);D.push(d);H.push(h);}
   P[si].push({D,H,up:H[6]>.6});}}
 return NK.prof=P;}
function nkLand(lv,s,side){return'grass';}
function nkUp(lv,s,side){if(!pts.length)return false;const P=nkProf(lv);return P[side>0?0:1][clamp(Math.round(s),0,pts.length-1)].up;}
// 秋天的林床：落葉（咖啡、橘）、苔綠；路邊 1～2 格是草
const NK_FLOOR=[[.27,.2,.13],[.22,.16,.1],[.2,.23,.13],[.36,.23,.12],[.25,.25,.16]];
function nkTerrain(lv){v19RmTerrain();const N=pts.length,sea=v19SeaN(lv),seed=lv.key.length*131+7,P=nkProf(lv);
 for(const side of[1,-1]){const si=side>0?0:1;
  // 右側（side −1）欄位反過來排：gridMesh 的三角形順序固定，往右長的那一側法線會朝下（從上面看會被背面剔除）
  world.add(splitGrid(N,12,(r,c0)=>{const c=side>0?c0:11-c0,p=pts[r],F=P[si][r],d=F.D[c],h=F.H[c],n2=vnoise(p.s*.12,c*1.3+si*5,seed+3),n3=vnoise(p.s*.05+c*.4,si*7+c,seed+9),k=.94+.08*n2;
   let col;if(c<=2)col=v19Col('grass',c,sea,n2,0);else if(c<=3)col=mixC([.42,.42,.27],NK_FLOOR[0],.35);else{const a=NK_FLOOR[(n3*NK_FLOOR.length)|0],b=NK_FLOOR[(n2*NK_FLOOR.length)|0];col=mixC(a,b,.5);}
   return{x:p.x+side*d*Math.cos(p.h),y:p.y+h,z:p.z-side*d*Math.sin(p.h),c:col.map(v=>v*k),u:c/3,v:p.s/3};},MAT.terrain,160));}}
{const _t=v19Terrain;v19Terrain=function(lv){if(!lv||lv.key!=='nikko')return _t(lv);try{return nkTerrain(lv);}catch(e){NK.err++;__elog(e,'nikko terrain');return _t(lv);}};}
{const _t=v19TerrAt;v19TerrAt=function(lv,s,d){if(!lv||lv.key!=='nikko'||!pts.length)return _t(lv,s,d);const P=nkProf(lv),r=clamp(Math.round(s),0,pts.length-1),F=P[d>=0?0:1][r],ad=Math.abs(d);
 let pd=0,ph=0;for(let c=0;c<12;c++){if(F.D[c]>=ad)return pts[r].y+(c===0?F.H[0]:lerp(ph,F.H[c],(ad-pd)/Math.max(F.D[c]-pd,1e-3)));pd=F.D[c];ph=F.H[c];}return pts[r].y+ph;};}
// 山路沒有路燈（[VIS] 路燈每 45 m 一支是市區／幹道的樣子）
{const _b=visBuildLamps;visBuildLamps=function(lv){if(lv&&lv.key==='nikko'){VISL.list.length=0;VISL.im=null;VISL.glow=null;return;}return _b.apply(this,arguments);};}
// 單行道：不生對向車
{const _s=spawnOncoming;spawnOncoming=function(t,c){if(L&&L.key==='nikko')return false;return _s(t,c);};}
/* ---------- 標誌：いろは標示牌、つづら折りあり ---------- */
function nkKanaTex(i){if(NK.signTex[i])return NK.signTex[i];const ch=NK_KANA[i];
 return NK.signTex[i]=canvasTex(256,320,(g)=>{const JP='"Hiragino Mincho ProN","Noto Serif CJK JP","Noto Sans CJK JP","Noto Sans TC",serif';
  g.fillStyle='#4a3424';g.fillRect(0,0,256,320);g.fillStyle='#f3ecdc';g.fillRect(12,12,232,296);g.strokeStyle='#4a3424';g.lineWidth=3;g.strokeRect(20,20,216,280);
  g.strokeStyle='#c4432b';g.lineWidth=10;g.beginPath();g.arc(128,122,82,0,Math.PI*2);g.stroke();
  g.fillStyle='#1c1814';g.textAlign='center';g.textBaseline='middle';g.font='700 122px '+JP;g.fillText(ch,128,128);
  g.fillStyle='#4a3424';g.fillRect(44,222,168,3);g.font='700 44px "Noto Sans CJK JP","Noto Sans TC",sans-serif';g.fillText((i+1)+' / 48',128,264);});}
{const _sc=gameSignCanvas;gameSignCanvas=function(sym,S){if(sym!=='n_zzR'&&sym!=='n_zzL')return _sc(sym,S);S=S||256;const cv=document.createElement('canvas');cv.width=cv.height=S;const g=cv.getContext('2d');g.scale(S/256,S/256);
  // 警戒標識 206「右（左）つづら折りあり」：黃底黑框菱形，往上連續折返的箭頭（原創繪製）
  g.fillStyle='#111';g.beginPath();g.moveTo(128,4);g.lineTo(252,128);g.lineTo(128,252);g.lineTo(4,128);g.closePath();g.fill();
  g.fillStyle='#f6c800';g.beginPath();g.moveTo(128,16);g.lineTo(240,128);g.lineTo(128,240);g.lineTo(16,128);g.closePath();g.fill();
  if(sym==='n_zzL'){g.translate(256,0);g.scale(-1,1);}
  g.strokeStyle='#111';g.fillStyle='#111';g.lineWidth=15;g.lineJoin='round';g.lineCap='butt';g.beginPath();g.moveTo(112,212);g.lineTo(112,190);g.lineTo(152,170);g.lineTo(106,144);g.lineTo(152,118);g.lineTo(128,104);g.lineTo(128,84);g.stroke();
  g.beginPath();g.moveTo(102,88);g.lineTo(154,88);g.lineTo(128,50);g.closePath();g.fill();return cv;};}
KYS.shape.n_zzR='dia';KYS.shape.n_zzL='dia';
function nkSignGeo(){if(NK.signGeo)return NK.signGeo;const b=new CM.Buf(),R0=CM.raw,POLE=R0(0x6b5a48),BK=R0(0x3a2c20);
 b.geo(CM.T(new THREE.CylinderGeometry(.05,.055,2.75,8),0,1.375,-.09),POLE);b.geo(CM.T(new THREE.BoxGeometry(.96,1.18,.05),0,2.2,-.035),BK);
 const g=b.build();g.userData.shared=true;return NK.signGeo=g;}
function nkBuild(lv){const R=rng(15071),Mt=new THREE.MeshLambertMaterial({vertexColors:true});
 // いろは標示牌：每個髮夾彎外側、彎道 35% 處，面向進彎的車
 NK.signs=[];for(const q of NK.arcs){const s=q.s0+(q.s1-q.s0)*.35,d=-q.dir*5.2,p=posAt(s,d),v=posAt(q.s0-12,LANE),y=v19TerrAt(lv,s,d);
  const grp=new THREE.Group();grp.add(new THREE.Mesh(nkSignGeo(),Mt));const f=new THREE.Mesh(new THREE.PlaneGeometry(.9,1.125),new THREE.MeshBasicMaterial({map:nkKanaTex(q.i)}));f.position.set(0,2.2,.002);grp.add(f);
  grp.position.set(p.x,y,p.z);grp.rotation.y=Math.atan2(v.x-p.x,v.z-p.z);world.add(grp);NK.signs.push({i:q.i,s,x:p.x,y,z:p.z});}
 // 路上的濕落葉：髮夾彎內側最多、直線路邊一些
 const list=[];const add=(s,d)=>list.push([s,d,R()*6.28,.55+R()*.5,R()]);
 for(const q of NK.arcs){const den=q.i%2===0?1:.45;for(let s=q.s0-8;s<q.s1+6;s+=.22){if(R()>den*.8)continue;const inner=R()<.7;add(s+R()*.2,inner?q.dir*(1.4+R()*2.4):(R()-.5)*5.6);}}
 for(let s=0;s<totalLen;s+=.8)if(R()<.5)add(s,(R()<.5?1:-1)*(3.0+R()*.8));
 const geo=new THREE.PlaneGeometry(.6,.6);geo.rotateX(-Math.PI/2);if(!NK.leafMat){NK.leafMat=new THREE.MeshLambertMaterial({map:FJ_LEAF_TEX,alphaTest:.5,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});NK.leafMat.userData.shared=true;}
 const im=new THREE.InstancedMesh(geo,NK.leafMat,list.length),M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),S=new THREE.Vector3(),V=new THREE.Vector3(),C=new THREE.Color();
 const cols=[[.85,.16,.06],[.95,.42,.08],[.95,.7,.15],[.55,.3,.14],[.75,.22,.1]];
 list.forEach(([s,d,rot,sc,k],i)=>{const p=posAt(s,d);E.set((R()-.5)*.2,rot,(R()-.5)*.2);Q.setFromEuler(E);S.set(sc,1,sc);V.set(p.x,p.y+.035,p.z);M.compose(V,Q,S);im.setMatrixAt(i,M);const c=cols[(k*cols.length)|0];im.setColorAt(i,C.setRGB(c[0],c[1],c[2]));});
 im.frustumCulled=false;world.add(im);
 // 兩層路之間的山坡：楓樹為主（v19 樹種 6＝楓、5＝杉、15＝闊葉）；離任何一層路都 ≥6.5 m
 const P=nkProf(lv),mp=[],far=(x,z)=>{for(let k=0;k<pts.length;k+=3){const q=pts[k];if((q.x-x)**2+(q.z-z)**2<42)return false;}return true;};
 for(let s=20;s<totalLen-4;s+=3+R()*3)for(const sd of[1,-1]){const r=clamp(Math.round(s),0,pts.length-1),F=P[sd>0?0:1][r],dm=Math.min(F.D[11]-1,70);if(dm<8)continue;
  for(let n=0;n<3;n++){const d=sd*(7+R()*(dm-7)),pp=posAt(s,d);if(!far(pp.x,pp.z))continue;const sp=R()<.62?6:R()<.5?15:5;
   mp.push({x:pp.x,y:v19TerrAt(lv,s,d)-.15,z:pp.z,sc:.8+R()*.4,sy:1,tint:.85+R()*.25,sp,h:R(),ry:R()*6.3});}}
 if(mp.length)v19Inst(TREE_GEO,MAT.tree,mp);NK.trees=mp.length;}
/* ---------- 只有原型旗標時才加進關卡 ---------- */
queueMicrotask(()=>{try{if(!window.__nikProto||LEVELS.some(l=>l.key==='nikko'))return;const K=nkRoute();LEVELS.push(K);if(window.__dojo)Object.assign(window.__dojo,{NK,nkNIKKO:K,NK_EV});}catch(e){NK.err++;__elog(e,'nikko proto');}});
Object.assign(I18N_EN,{'日光いろは坂（原型）':'Nikko Irohazaka (prototype)','路線 · 栃木':'Route · Tochigi','栃木':'Tochigi',
'設計預覽原型：第二いろは坂（上山單行、兩車道）的前 6 個髮夾彎，紅葉、いろは標示牌。':'Design preview prototype: the first 6 hairpins of the 2nd Irohazaka (one-way uphill, two lanes), autumn leaves and Iroha signs.',
'路標「つづら折りあり」：前方連續髮夾彎，彎前的直線就減速':'Sign "つづら折りあり" (winding road): hairpins ahead, slow down on the straight before each bend',
'路標「サル注意」：日光的猴子常坐在路邊，不要停車餵牠':'Sign "サル注意" (monkeys): monkeys often sit by the road in Nikko; do not stop to feed them',
'馬返・第二いろは坂入口':'Umagaeshi: entrance to the 2nd Irohazaka','第二いろは坂：上山專用的單行道、兩車道。走左側車道，彎前就減速':'2nd Irohazaka: one-way uphill, two lanes. Keep to the left lane and slow down before each bend',
'設計預覽原型：第二いろは坂的前 6 個髮夾彎。':'Design preview prototype: the first 6 hairpins of the 2nd Irohazaka.','彎前的直線就減速，彎裡不煞車。':'Slow down on the straight before the bend; don\'t brake in the bend.','設計預覽原型。':'Design preview prototype.'});
/* ===== [1.5-NIKKO] end ===== */
