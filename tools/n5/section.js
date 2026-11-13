/* ===== [1.2-N5] 撞到東西不穿模＋撞擊感 =====
   使用者回饋：「撞車時，不喜歡直接穿過模型，應該要有撞擊感受。」
   原因：① 關卡判定撞到後（pendFail）等結算的 1.2 秒內，關卡不再檢查碰撞，車子照油門直直開過去；
         ② 市區／路線的 NPC 車、行人、動物只檢查「有沒有重疊」，不會把車推開；③ 路邊的電線桿、號誌、樹、房子沒有碰撞。
   做法（全部在 runFrame 之後，關卡自己的判定、講評、評分照舊先跑，這裡只負責「擋住」與「感覺」）：
   ① 不穿模：每幀把玩家車和附近的實體解開（obbHit），消掉朝對方的速度、依撞擊點給一點偏轉：
      - 車（newCar 建的：車流、市區／路線車、路口來車、停車、前方事故車…）＝有方向的盒子，取「中心盒」和「carOBB」的交集，
        一定不比關卡判定用的盒子大 → 關卡一定先判定到；大車（公車、貨車、除雪車、火車）＝盒子（比判定小一點）。
      - 行人、自行車、動物：關卡判定撞到後，在撞到的位置放一根固定圓柱（不推人），車子馬上停下；判定與講評照舊。
      - 路邊實體（電線桿、號誌、路燈、樹、房子、牆、販賣機…）：換關時掃一次場景，只留「車開得到」的（沒被雪牆／護欄擋住、
        也不在車道上），存成沿道路 s 分桶的盒子。撞上時速 ≥20（和護欄同一條線）算事故（沿用 pendFail／無限路 endlessAccident），
        5–20 記一次輕微擦撞（沿用 crBump：A 降 B、講評提醒報警），更輕只有凹痕。
      - NPC 車被撞：被推開（視覺位移＋減速滑行）、亮雙黃燈 8 秒；關卡結算期間 NPC 本來就停住。
   ② 撞擊感依法向相對速度分三級（km/h）：輕 <8、中 8–22、重 ≥22（行人、動物最多算中，不出玻璃、氣囊、閃白）。
      輕：Haptics LIGHT、小喀聲、鏡頭小晃、凹痕（原本就有）；中：MEDIUM、撞擊聲＋金屬聲、鏡頭晃、反彈偏轉、
        高畫質以上：塑膠／玻璃碎片、火花、正面撞擊冒白煙；重：HEAVY 兩下、大撞擊聲＋玻璃碎裂、畫面閃白 0.18 秒、車停下，
        高畫質以上車內視角安全氣囊彈出，之後接原本的結算／講評／重播。
      護欄擦過：刮擦聲（標準也有）、火花（高畫質）、車頭慢慢被帶回和護欄平行；雪牆：揚起雪粉、多一點阻力。
   標準畫質：震動、聲音、鏡頭晃、反彈、不穿模、閃白都有；粒子、白煙、氣囊只在 hqLevel()>=1。
   不碰：示範（guide.demo）照樣擋住但不判事故；教練離線模擬（guide.quiet，直接呼叫 physStep）完全不經過這裡。
   效能：每幀只看 12 m 內的車（約 0–4 台 SAT）＋所在 s 附近的路邊盒子；粒子各一個 Points（固定大小、重複使用）；
         音效是一次性節點（播完 disconnect），刮擦聲是一條固定的鏈。 */
const N5={inCrash:0,baseC:new WeakMap(),cars:[],seen:new WeakSet(),trk:new WeakMap(),push:new Map(),haz:new Map(),hzMat:null,soft:[],bl:[],
 stat:null,statB:null,statW:null,statL:null,statN:0,statT:0,statMs:0,statKids:-1,
 inRF:false,heavyT:-99,softT:-99,lastHit:null,cnt:[0,0,0,0],log:[],sg:null,scr:null,spk:null,stm:null,stmT:0,stmOn:false,ab:null,abT:-1,flash:null,flashN:0,snowT:0,railAlign:0,frameMs:0};
const N5_LIGHT=8,N5_HEAVY=22,N5_STAT_CRASH=20,N5_STAT_BUMP=5;   // km/h
const N5_SOFT=/行人|小孩|自行車|鹿|動物|山豬|猴|狐|狸|雞|熊|羚|貓|野生/;
function n5Hq(){try{return hqLevel();}catch(e){return 0;}}
function n5Tier(kmh,kind){let t=kmh<N5_LIGHT?1:kmh<N5_HEAVY?2:3;if(kind==='deer'||kind==='soft')t=Math.min(t,2);return t;}
/* ---- 車的登記：newCar 建出來的全部登記（WeakRef，不留住已丟掉的車）；換關時再掃一次場景補漏 ---- */
function n5Reg(o){if(!o||N5.seen.has(o))return;N5.seen.add(o);N5.cars.push(typeof WeakRef==='function'?new WeakRef(o):{deref:()=>o});}
{const _n=newCar;newCar=function(){const o=_n.apply(this,arguments);try{n5Reg(o);}catch(e){}return o;};}
function n5Sweep(){try{const f=o=>{if(o&&o.userData&&o.userData.dims&&o.userData.wheels&&o!==car)n5Reg(o);};for(const o of scene.children)f(o);if(world)for(const o of world.children){f(o);for(const k of o.children)f(k);}
  for(let i=N5.cars.length-1;i>=0;i--)if(!N5.cars[i].deref())N5.cars.splice(i,1);}catch(e){}}
function n5Root(o){let p=o,n=0;while(p&&n<8){if(!p.visible)return false;if(p===scene)return true;p=p.parent;n++;}return false;}
const _n5v=new THREE.Vector3();
function n5Pos(o){if(o.parent===scene||o.parent===world)return o.position;o.parent.updateWorldMatrix(true,false);_n5v.copy(o.position).applyMatrix4(o.parent.matrixWorld);return _n5v;}
// 車的碰撞盒：中心盒（gameNpcHit 用）和 carOBB 的交集，略小 3 cm
function n5CarOBB(o,x,z,h){const D=o.userData.dims,off=((D.front||D.len/2)-(D.rear||D.len/2))/2,hl=Math.max(0.5,(D.len||4)/2-Math.abs(off)/2-0.03);return mkOBB(x+Math.sin(h)*off/2,z+Math.cos(h)*off/2,h,hl,Math.max(0.4,(D.wid||1.7)/2-0.03));}
// 非 newCar 物件（大車、除雪車）：本身座標系下的外框，縮小 0.3 m
const _n5m=new THREE.Matrix4(),_n5b=new THREE.Box3(),_n5b2=new THREE.Box3();
function n5LocalBox(o){if(o.userData.n5lb)return o.userData.n5lb;o.updateWorldMatrix(true,true);_n5m.copy(o.matrixWorld).invert();_n5b.makeEmpty();
 o.traverse(ch=>{if(!ch.isMesh||!ch.geometry||ch.isSprite)return;const g=ch.geometry;if(!g.boundingBox)g.computeBoundingBox();_n5b2.copy(g.boundingBox).applyMatrix4(new THREE.Matrix4().multiplyMatrices(_n5m,ch.matrixWorld));_n5b.union(_n5b2);});
 if(_n5b.isEmpty())return o.userData.n5lb={cx:0,cz:0,hl:1,hw:0.8};
 return o.userData.n5lb={cx:(_n5b.min.x+_n5b.max.x)/2,cz:(_n5b.min.z+_n5b.max.z)/2,hl:Math.max(0.4,(_n5b.max.z-_n5b.min.z)/2-0.3),hw:Math.max(0.4,(_n5b.max.x-_n5b.min.x)/2-0.3)};}
function n5ObjOBB(o){const lb=n5LocalBox(o),h=o.rotation.y,p=n5Pos(o),c=Math.cos(h),s=Math.sin(h);return mkOBB(p.x+lb.cx*c+lb.cz*s,p.z-lb.cx*s+lb.cz*c,h,lb.hl,lb.hw);}
function n5Vel(o,x,z){const p=N5.trk.get(o),t=stats.t;if(!p){N5.trk.set(o,{x,z,t,vx:0,vz:0});return[0,0];}const dt=t-p.t;
 if(dt>0.004){if(dt<0.5){p.vx=(x-p.x)/dt;p.vz=(z-p.z)/dt;}else{p.vx=0;p.vz=0;}p.x=x;p.z=z;p.t=t;}return[p.vx,p.vz];}
// 這一幀附近的實體：[{B,m,vx,vz,o,kind}]
function n5Bodies(){const out=N5.bl;out.length=0;const c=sim,R2=14*14;
 for(let i=N5.cars.length-1;i>=0;i--){const o=N5.cars[i].deref();if(!o){N5.cars.splice(i,1);continue;}
  if(o===car||o===GG.objB||o===GG.objR||!o.userData.dims||!o.userData.wheels)continue;if(!n5Root(o))continue;const p=n5Pos(o),dx=p.x-c.x,dz=p.z-c.z;if(dx*dx+dz*dz>R2){N5.trk.delete(o);continue;}
  const[vx,vz]=n5Vel(o,p.x,p.z);out.push({B:n5CarOBB(o,p.x,p.z,o.rotation.y),m:300*(o.userData.dims.len||4.3),vx,vz,o,kind:'car'});}
 try{if(GN.train&&n5Root(GN.train)){const tr=GN.train,p=tr.position,f=[Math.sin(tr.rotation.y),Math.cos(tr.rotation.y)];const[vx,vz]=n5Vel(tr,p.x,p.z);
   for(const k of[-10,10]){const x=p.x+f[0]*k,z=p.z+f[1]*k,dx=x-c.x,dz=z-c.z;if(dx*dx+dz*dz<30*30)out.push({B:mkOBB(x,z,tr.rotation.y,9.6,1.35),m:1e6,vx,vz,o:null,kind:'car'});}}}catch(e){}
 try{for(const k in GT.objs){const o=GT.objs[k];if(!o||!n5Root(o))continue;const p=n5Pos(o),dx=p.x-c.x,dz=p.z-c.z;if(dx*dx+dz*dz>20*20)continue;const[vx,vz]=n5Vel(o,p.x,p.z);out.push({B:n5ObjOBB(o),m:9000,vx,vz,o:null,kind:'car'});}}catch(e){}
 try{const st=L&&L._st;if(L&&L.visLv&&st&&st.npc)for(const n of st.npc){if(n.hide||!(n.kind==='bus'||n.kind==='truck'||n.kind==='stk'))continue;const o=VIS3.objs[n.id];if(!o||o.userData.dims&&!o.userData.visBig)continue;
   const B=visNpcOBB(n),dx=B.x-c.x,dz=B.z-c.z;if(dx*dx+dz*dz>20*20)continue;B.hl-=0.1;B.hw-=0.1;const[vx,vz]=n5Vel(o,B.x,B.z);out.push({B,m:VIS_MASS[n.kind]||9000,vx,vz,o:null,kind:'car'});}}catch(e){}
 return out;}
/* ---- 路邊實體：換關時掃一次 ---- */
function n5StatBuild(){const lv=L,t0=performance.now();N5.stat=[];N5.statB=new Map();N5.statW=world;N5.statL=lv;N5.statT=stats.t||0;N5.statKids=world?world.children.length:-1;
 if(!lv||lv.pad||lv.quiz||!world||!pts||pts.length<4)return;
 const G=new Map(),K=(x,z)=>Math.floor(x/12)+','+Math.floor(z/12);for(let i=0;i<pts.length;i++){const p=pts[i],k=K(p.x,p.z);let a=G.get(k);if(!a)G.set(k,a=[]);a.push(i);}
 const near=(x,z)=>{let b=-1,bd=1e18;const cx=Math.floor(x/12),cz=Math.floor(z/12);for(let r=0;r<=2&&b<0;r++)for(let a=-r;a<=r;a++)for(let q=-r;q<=r;q++){if(Math.max(Math.abs(a),Math.abs(q))!==r)continue;const L2=G.get((cx+a)+','+(cz+q));if(!L2)continue;for(const i of L2){const p=pts[i],d=(p.x-x)**2+(p.z-z)**2;if(d<bd){bd=d;b=i;}}}return b<0||bd>40*40?-1:b;};
 const SD=(x,z)=>{const i=near(x,z);if(i<0)return null;const l=locate(x,z,i);return l;};
 // 車身邊緣到得了的點：沒有牆，或是雪牆裡 0.45 m 內（雪是軟的，撞進去會陷一點）；護欄後面的東西碰不到
 const reach=(s,d)=>{if(s<-3||s>totalLen+3||Math.abs(d)>OPEN_D+3)return false;let w=wallAt(s,d);if(w&&WA.kind==='snow'&&WA.p<0.45)w=false;return !w;};
 const skip=new Set([car,VCK.grp,obstacleObj,typeof DEER!=='undefined'?DEER:null,GG.objB,GG.objR,typeof sky!=='undefined'?sky:null].filter(Boolean));
 const M=new THREE.Matrix4(),bb=new THREE.Box3(),c0=new THREE.Vector3(),ax=new THREE.Vector3(),az=new THREE.Vector3();const out=N5.stat;let seen=0;
 // 碰撞範圍用「離地 1.2 m 內的頂點」的外框（電線桿、號誌桿、矢羽根的板子或樹冠伸到路上也不會變成看不見的牆）
 const base=g=>{let r=N5.baseC.get(g);if(r)return r;const P=g.attributes&&g.attributes.position;const bb0=g.boundingBox;r=bb0;
  if(P&&P.count<=60000){let y0=Infinity;for(let i=0;i<P.count;i++){const y=P.getY(i);if(y<y0)y0=y;}const lim=y0+1.2;let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;
   for(let i=0;i<P.count;i++){if(P.getY(i)>lim)continue;const x=P.getX(i),z=P.getZ(i);if(x<x0)x0=x;if(x>x1)x1=x;if(z<z0)z0=z;if(z>z1)z1=z;}
   if(x1>=x0)r=new THREE.Box3(new THREE.Vector3(x0,y0,z0),new THREE.Vector3(x1,lim,z1));}
  N5.baseC.set(g,r);return r;};
 const add=(g,Mw,name)=>{bb.copy(g.boundingBox).applyMatrix4(Mw);const w=bb.max.x-bb.min.x,dp=bb.max.z-bb.min.z,h=bb.max.y-bb.min.y;if(h<0.8||w>30||dp>30)return;seen++;
  const cx=(bb.min.x+bb.max.x)/2,cz=(bb.min.z+bb.max.z)/2,l=SD(cx,cz);if(!l)return;if(bb.min.y>l.y+0.7||bb.max.y<l.y+0.6)return;
  const lb=base(g);lb.getCenter(c0).applyMatrix4(Mw);ax.setFromMatrixColumn(Mw,0);az.setFromMatrixColumn(Mw,2);const sx=Math.hypot(ax.x,ax.z),sz=Math.hypot(az.x,az.z);if(sx<1e-4||sz<1e-4)return;
  let hw=(lb.max.x-lb.min.x)/2*sx,hl=(lb.max.z-lb.min.z)/2*sz;const fx=az.x/sz,fz=az.z/sz;
  if(Math.max(hw,hl)<0.07&&h<1.6)return;   // 細的反光標桿、雪標桿：會彎，不擋
  const kind=Math.max(hw,hl)<=0.6?'pole':(name==='inst'&&h>2.4&&Math.max(hw,hl)<2.5)?'tree':'big';
  if(Math.max(hw,hl)>15||!isFinite(hw+hl))return;
  hw=Math.max(hw,0.1);hl=Math.max(hl,0.1);
  const B=mkOBB(c0.x,c0.z,Math.atan2(fx,fz),hl,hw);
  // 角落與中心的道路座標：在車道上（|d|<2.4）不要（柵欄桿、門架、路中央的東西另外判定）；車開得到才要
  let onLane=false,ok=false,s0=1e9,s1=-1e9;
  for(const[a,b]of[[0,0],[1,1],[1,-1],[-1,1],[-1,-1],[1,0],[-1,0],[0,1],[0,-1]]){const x=B.x+B.fx*hl*a+B.lx*hw*b,z=B.z+B.fz*hl*a+B.lz*hw*b,q=SD(x,z);if(!q)continue;if(Math.abs(q.s-l.s)>40)continue;
   if(Math.abs(q.d)<2.4&&q.s>0&&q.s<totalLen)onLane=true;if(reach(q.s,q.d))ok=true;s0=Math.min(s0,q.s);s1=Math.max(s1,q.s);}
  if(onLane||!ok)return;B.kind=kind;B.r=Math.hypot(hl,hw);B.s0=s0;B.s1=s1;B.h=+h.toFixed(1);out.push(B);};
 scene.updateMatrixWorld(true);
 const walk=o=>{if(!o.visible||skip.has(o)||(o.userData&&o.userData.dims))return;
  if((o.isMesh||o.isInstancedMesh)&&o.geometry&&!o.isSprite){const m=o.material,mm=Array.isArray(m)?m[0]:m;
   if(mm&&mm!==MAT.terrain&&mm.depthWrite!==false&&!(mm.transparent&&mm.opacity<0.5)){const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();
    if(g.boundingBox&&isFinite(g.boundingBox.min.x)){if(o.isInstancedMesh){for(let k=0;k<o.count;k++){o.getMatrixAt(k,M);M.premultiply(o.matrixWorld);add(g,M,'inst');}}else add(g,o.matrixWorld,'mesh');}}}
  for(const ch of o.children)walk(ch);};
 walk(world);for(const o of scene.children)if(o!==world&&!(o.userData&&o.userData.dims)&&o.isInstancedMesh)walk(o);
 for(const B of out){for(let k=Math.floor((B.s0-2)/10);k<=Math.floor((B.s1+2)/10);k++){let a=N5.statB.get(k);if(!a)N5.statB.set(k,a=[]);a.push(B);}}
 N5.statN=out.length;N5.statSeen=seen;N5.statMs=+(performance.now()-t0).toFixed(1);}
function n5StatNear(cb){const st=N5.statB;if(!st||!st.size)return;const k0=Math.floor((sim.s-7)/10),k1=Math.floor((sim.s+7)/10);const c=sim;let last=null;
 for(let k=k0;k<=k1;k++){const a=st.get(k);if(!a)continue;for(const B of a){if(B===last||B._f===N5.fid)continue;B._f=N5.fid;const dx=B.x-c.x,dz=B.z-c.z,r=B.r+3;if(dx*dx+dz*dz>r*r)continue;cb(B);}}}
/* ---- 解開＋衝量（e＝恢復係數）；回傳 {vn,j,nx,nz,px,pz} ---- */
function n5Solve(B,mB,vBx,vBz,e){const A=playerOBB(),h=obbHit(A,B);if(!h)return null;const c=sim,mA=VEH.m;
 const[vx,vz]=playerVW(),vrel=(vx-vBx)*h.nx+(vz-vBz)*h.nz;c.x+=h.nx*h.depth;c.z+=h.nz*h.depth;
 const ext=A.hl*Math.abs(A.fx*h.nx+A.fz*h.nz)+A.hw*Math.abs(A.lx*h.nx+A.lz*h.nz),px=c.x-h.nx*ext,pz=c.z-h.nz*ext;
 let j=0;if(vrel<0){const inv=1/mA+(mB>0&&isFinite(mB)?1/mB:0);j=-(1+e)*vrel/inv;setPlayerVW(vx+j/mA*h.nx,vz+j/mA*h.nz);
  const rx=px-c.x,rz=pz-c.z,lat=rx*Math.cos(c.psi)-rz*Math.sin(c.psi),lon=rx*Math.sin(c.psi)+rz*Math.cos(c.psi);
  const Jl=j*h.nx*Math.cos(c.psi)-j*h.nz*Math.sin(c.psi),Jf=j*h.nx*Math.sin(c.psi)+j*h.nz*Math.cos(c.psi);c.r+=clamp((lon*Jl-lat*Jf)/VEH.Iz,-0.9,0.9)*0.6;}
 return{vn:Math.max(0,-vrel),j,nx:h.nx,nz:h.nz,px,pz,depth:h.depth};}
// hitKind 用 'car'（原本的 impactFx 對非 car／rail 會噴一大把雪），真正的種類記在 N5.lastHit
function n5Mark(h,kind){const c=sim;if(h.vn>c.hitVn){c.hitVn=h.vn;c.hitKind='car';c.hitX=h.px;c.hitZ=h.pz;c.hitY=c.y+0.55;}if(!N5.lastHit||N5.lastHit.t!==stats.t||h.vn>N5.lastHit.vn)N5.lastHit={t:stats.t,vn:h.vn,kind};}
/* ---- NPC 被推開：視覺位移（關卡自己重設位置時，位移慢慢回到 0）＋雙黃燈 ---- */
function n5Push(o,dvx,dvz,dyaw){if(!o)return;let P=N5.push.get(o);if(!P){P={vx:0,vz:0,ox:0,oz:0,yr:0,oy:0,wx:NaN,wz:NaN,wy:NaN};N5.push.set(o,P);}
 const k=Math.hypot(dvx,dvz),cap=12;const f=k>cap?cap/k:1;P.vx+=dvx*f;P.vz+=dvz*f;P.yr+=clamp(dyaw||0,-1.5,1.5);}
function n5PushTick(dt){for(const[o,P]of N5.push){const moved=!(o.position.x===P.wx&&o.position.z===P.wz);let bx=o.position.x-(moved?0:P.ox),bz=o.position.z-(moved?0:P.oz),by=o.rotation.y-(o.rotation.y===P.wy?P.oy:0);
  const sp=Math.hypot(P.vx,P.vz);if(sp>0){const ns=Math.max(0,sp-7*dt);P.vx*=ns/sp;P.vz*=ns/sp;}P.ox+=P.vx*dt;P.oz+=P.vz*dt;P.oy+=P.yr*dt;P.yr*=Math.exp(-3*dt);
  if(moved&&sp<0.05){const k=Math.exp(-1.6*dt);P.ox*=k;P.oz*=k;P.oy*=k;}
  o.position.x=bx+P.ox;o.position.z=bz+P.oz;o.rotation.y=by+P.oy;P.wx=o.position.x;P.wz=o.position.z;P.wy=o.rotation.y;
  if(Math.hypot(P.ox,P.oz)<0.003&&Math.abs(P.oy)<0.001&&Math.hypot(P.vx,P.vz)<0.01&&Math.abs(P.yr)<0.01){o.position.x=bx;o.position.z=bz;o.rotation.y=by;N5.push.delete(o);}}}
function n5HazOn(o,sec){if(!o||!o.userData||!o.userData.dims)return;let H=o.userData.n5haz;
 if(!H){if(!N5.hzMat)N5.hzMat=new THREE.SpriteMaterial({map:lightTex,color:0xffa21a,transparent:true,depthWrite:false,opacity:0.95});N5.hzMat.userData.shared=true;
  const D=o.userData.dims,hx=(D.wid||1.7)/2-0.12,fr=(D.front||2),rr=(D.rear||2.2);H=[];
  for(const[x,z]of[[-hx,fr+0.02],[hx,fr+0.02],[-hx,-(rr+0.03)],[hx,-(rr+0.03)]]){const sp=new THREE.Sprite(N5.hzMat);sp.scale.set(0.7,0.7,1);sp.position.set(x,0.78,z);sp.visible=false;sp.userData.n5=1;o.add(sp);H.push(sp);}o.userData.n5haz=H;}
 N5.haz.set(o,stats.t+(sec||8));}
function n5HazTick(){const on=Math.floor(performance.now()/450)%2===0;for(const[o,until]of N5.haz){const H=o.userData.n5haz,live=stats.t<until&&o.visible;if(H)for(const s of H)s.visible=live&&on;if(!live){if(H)for(const s of H)s.visible=false;N5.haz.delete(o);}}}
function n5Clear(){for(const[o]of N5.haz){const H=o.userData.n5haz;if(H)for(const s of H)s.visible=false;}N5.haz.clear();N5.push.clear();N5.soft.length=0;N5.heavyT=-99;N5.softT=-99;N5.stmT=0;N5.lastHit=null;
 if(N5.ab){N5.ab.visible=false;N5.abT=-1;}if(N5.spk){N5.spk.L.fill(0);N5.spk.P.fill(-999);N5.spk.g.attributes.position.needsUpdate=true;}if(N5.stm){N5.stm.L.fill(0);N5.stm.P.fill(-999);N5.stm.g.attributes.position.needsUpdate=true;}
 n5ScrapeGain(0,0);}
/* ---- 每幀（runFrame 之後） ---- */
function n5Frame(dt){const c=sim,lv=L;if(!lv||state!=='run'||guide.quiet||tut||lv.quiz||GR.on)return;const t0=performance.now();N5.fid=(N5.fid||0)+1;
 if(N5.statW!==world||N5.statL!==lv)N5.statReb=0;
 if(N5.statW!==world||N5.statL!==lv||(world&&world.children.length!==N5.statKids&&stats.t-N5.statT>2&&N5.statReb<2&&++N5.statReb))n5StatBuild();   // 換關後有晚一點才建的街景：最多再掃 2 次
 const st=lv._st||{},pend=!!st.pend,wreck=lv.endless&&st.wreck>0,live=crLive();
 // 1 車、大車
 for(const b of n5Bodies()){const h=n5Solve(b.B,b.m,b.vx,b.vz,0.18);if(!h)continue;
  if(h.vn>0.3){n5Mark(h,'car');if(b.o&&h.j>0){const dv=h.j/b.m;n5Push(b.o,-h.nx*dv,-h.nz*dv,(Math.random()-.5)*dv*0.25);if(h.vn>1)n5HazOn(b.o,8);}}}
 // 2 撞到的行人／動物：固定圓柱
 for(const S of N5.soft){const B=mkOBB(S.x,S.z,0,S.r,S.r);const h0=obbHit(playerOBB(),B);if(!h0)continue;if(h0.depth>0.9){S.dead=1;continue;}const h=n5Solve(B,Infinity,0,0,0);if(h&&h.vn>0.3)N5.lastHit={t:stats.t,vn:h.vn,kind:'soft'};}
 // 3 路邊實體
 let sh=null;n5StatNear(B=>{const h=n5Solve(B,Infinity,0,0,B.kind==='big'?0.12:0.2);if(h&&(!sh||h.vn>sh.vn)){sh=h;sh.B=B;}});
 if(sh&&sh.vn>0.25){n5Mark(sh,'static');const kmh=sh.vn*KMH,nm=sh.B.kind==='pole'?'路邊的柱子':sh.B.kind==='tree'?'路邊的樹':'路邊的建築';
  if(live&&!pend&&!wreck&&!lv.pad){
   if(kmh>=N5_STAT_CRASH){gameRecEv('hit','撞上'+nm);if(lv.endless)endlessAccident('撞上'+nm);else pendFail('撞上'+nm,['你撞上了'+nm+'。','過彎、會車前先減速；路邊的電線桿、號誌桿、圍牆撞上去車子會整個停下來，乘客也會受傷。','撞到路邊設施在日本也要報警（110），租車要通知租車公司。']);}
   else if(kmh>=N5_STAT_BUMP){if(crBump('擦撞'+nm,sh.vn))coach('擦撞到'+nm+'：車身有凹痕。慢一點、方向盤小幅修正','warn',2.4,6);}}}
 // 4 撞上之後：重撞或撞到人／動物 → 車子很快停下（不會繼續往前滑過去）
 if(pend||wreck){const hard=stats.t-N5.heavyT<2.5||stats.t-N5.softT<2.5;if(hard&&c.speed>0.05){const ns=Math.max(0,c.speed-11*dt),k=ns/c.speed;c.u*=k;c.v*=k;c.speed=ns;c.r*=Math.exp(-6*dt);}}
 // 5 護欄／雪牆
 n5WallTick(dt);
 n5PushTick(dt);n5HazTick();
 // 重播紀錄：這一幀的位置在上面被推開過 → 改寫最後一筆（重播時也不會看到穿過去）
 try{const b=GR.buf[GR.buf.length-1];if(b&&b.t===stats.t){b.x=c.x;b.z=c.z;b.psi=c.psi;b.u=c.u;b.v=c.v;b.speed=c.speed;}}catch(e){}
 N5.frameMs=N5.frameMs*0.95+(performance.now()-t0)*0.05;}
function n5WallTick(dt){const c=sim,on=c.onWall&&state==='run';
 if(on&&c.wallKind==='rail'&&c.speed>2.5){const side=Math.sign(c.d)||1,dp=wrapA(c.psi-c.roadH);
  // 擦著護欄：車頭慢慢帶回和護欄平行（只在小角度，大角度就是撞上）
  if(Math.sign(dp)===side&&Math.abs(dp)<0.5)c.r-=side*Math.min(Math.abs(dp),0.25)*4*dt;
  const k=clamp((c.speed-2.5)/20,0,1);n5ScrapeGain(0.05+0.2*k,1300+c.speed*55,'rail');
  if(n5Hq()>=1){const p=posAt(c.s,c.d+side*0.95);N5.sparkAcc=(N5.sparkAcc||0)+dt*(20+c.speed*5);while(N5.sparkAcc>=1){N5.sparkAcc--;n5Spark(p.x,c.y+0.45,p.z,1,Math.sin(c.psi)*c.speed,Math.cos(c.psi)*c.speed);}}}
 else if(on&&c.wallKind==='snow'&&c.speed>2&&c.wallPen>0.02){n5ScrapeGain(0.03+0.06*clamp(c.speed/15,0,1),380,'snow');
  N5.snowT+=dt;if(N5.snowT>0.07){N5.snowT=0;const side=Math.sign(c.d)||1,p=posAt(c.s,c.d+side*1.0),[vx,vz]=playerVW();sprayBurst(p.x,c.y+0.3,p.z,Math.round(3+c.speed*0.8),vx*0.6,vz*0.6);}
  const k=Math.exp(-0.35*Math.min(c.wallPen,1)*dt);c.u*=k;c.v*=k;}
 else n5ScrapeGain(0,0);}
/* ---- 撞擊感 ---- */
function n5Fx(vn,kind,x,y,z){const kmh=vn*KMH,soft=kind==='deer'||kind==='soft',tier=n5Tier(kmh,kind),hq=n5Hq(),c=sim;N5.cnt[tier]++;
 N5.log.push({t:+stats.t.toFixed(2),kmh:+kmh.toFixed(1),kind,tier});if(N5.log.length>40)N5.log.shift();
 n5Haptic(tier);n5Snd(tier,kind,kmh);
 cam.shake=Math.max(cam.shake||0,[0,0.06,0.2,0.5][tier]*(VIEW.cockpit?0.6:1));
 const metal=!soft&&kind!=='snow';
 if(hq>=1&&tier>=2&&metal){const[vx,vz]=playerVW();n5Spark(x,y,z,tier===3?26:12,vx*0.3,vz*0.3);
  try{v21dDebris(x,y,z,0);const R=Math.random,n=tier===3?18:7;for(let k=0;k<n;k++){if(V21D.live.length>=V21D.debN)V21D.live.shift();V21D.live.push({x:x+(R()-.5)*.4,y:y+.25,z:z+(R()-.5)*.4,vx:(R()-.5)*3.5+vx*.25,vy:1+R()*2.4,vz:(R()-.5)*3.5+vz*.25,rx:R()*6,ry:R()*6,s:.03+R()*.05,age:0,life:1.8+R()*.8,col:R()<.6?[.72,.84,.9]:[.05,.05,.06],gy:c.y+.02});}}catch(e){}
  // 正面撞擊：散熱器冒白煙
  const fx=Math.sin(c.psi),fz=Math.cos(c.psi);if((x-c.x)*fx+(z-c.z)*fz>0.6)N5.stmT=Math.max(N5.stmT,tier===3?7:3.5);}
 if(tier===3&&!soft){N5.heavyT=stats.t;n5Flash();if(hq>=1)n5Airbag();}
 else if(tier===3)N5.heavyT=stats.t;}
function n5Haptic(tier){N5.hapN=(N5.hapN||0)+1;N5.hapLast=tier;GHAPT.last='impact';GHAPT.n=(GHAPT.n||0)+1;if(settings.haptics!=='on')return;
 try{if(typeof GAPP!=='undefined'&&GAPP){const H=gPlug('Haptics');if(H){const st=tier>=3?'HEAVY':tier===2?'MEDIUM':'LIGHT';const p=H.impact({style:st});if(p&&p.catch)p.catch(()=>{});
    if(tier>=3)setTimeout(()=>{try{const q=H.impact({style:'HEAVY'});if(q&&q.catch)q.catch(()=>{});}catch(e){}},120);return;}}
  if(navigator.vibrate)navigator.vibrate(tier>=3?[90,50,140]:tier===2?[45,25,35]:16);}catch(e){}}
// 原本「hitVn 變大就 HEAVY 震一下」的那段改由上面分級（直接呼叫 gameHaptic('impact') 的仍照舊）
{const _h=gameHaptic;gameHaptic=function(kind){if(kind==='impact'&&N5.inRF){GHAPT.last='impact';return false;}return _h.apply(this,arguments);};}
/* 音效：一次性節點（播完 disconnect）；刮擦聲一條固定的鏈 */
function n5Bus(){const A=audio;if(!A.ctx||!A.on||!A.buf)return null;if(!N5.sg){const g=A.ctx.createGain();g.connect(A.ctx.destination);N5.sg=g;}
 N5.sg.gain.value=0.6*clamp(+settings.volMaster,0,1)*clamp(settings.volSfx==null?1:+settings.volSfx,0,1);return N5.sg;}
function n5Noise(bus,t0,type,f,q,peak,att,dec){const ctx=audio.ctx,s=ctx.createBufferSource();s.buffer=audio.buf;const fl=ctx.createBiquadFilter();fl.type=type;fl.frequency.value=f;if(q)fl.Q.value=q;const g=ctx.createGain();
 g.gain.setValueAtTime(0.0001,t0);g.gain.exponentialRampToValueAtTime(Math.max(0.0002,peak),t0+att);g.gain.exponentialRampToValueAtTime(0.0001,t0+att+dec);
 s.connect(fl).connect(g).connect(bus);s.start(t0,Math.random()*1.2,att+dec+0.05);s.onended=()=>{try{s.disconnect();fl.disconnect();g.disconnect();}catch(e){}};}
function n5Tone(bus,t0,type,f0,f1,peak,dec){const ctx=audio.ctx,o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(f0,t0);o.frequency.exponentialRampToValueAtTime(f1,t0+dec);
 g.gain.setValueAtTime(0.0001,t0);g.gain.exponentialRampToValueAtTime(peak,t0+0.006);g.gain.exponentialRampToValueAtTime(0.0001,t0+dec);o.connect(g).connect(bus);o.start(t0);o.stop(t0+dec+0.03);o.onended=()=>{try{o.disconnect();g.disconnect();}catch(e){}};}
function n5Snd(tier,kind,kmh){const bus=n5Bus();if(!bus)return;N5.sndN=(N5.sndN||0)+1;try{const t=audio.ctx.currentTime+0.005,soft=kind==='deer'||kind==='soft',snow=kind==='snow';
 if(snow){n5Noise(bus,t,'lowpass',260+tier*90,0,0.18*tier,0.01,0.25+tier*0.15);n5Noise(bus,t+0.02,'bandpass',1200,0.8,0.05*tier,0.02,0.35);return;}
 if(soft){n5Noise(bus,t,'lowpass',180,0,0.22+0.12*tier,0.006,0.22);return;}
 if(tier===1){n5Noise(bus,t,'bandpass',1900,2.2,0.12,0.003,0.06);n5Noise(bus,t,'lowpass',260,0,0.1,0.004,0.1);return;}
 n5Noise(bus,t,'lowpass',tier===3?110:170,0,tier===3?0.75:0.4,0.006,tier===3?0.6:0.3);           // 低頻撞擊
 n5Noise(bus,t+0.004,'bandpass',tier===3?700:1000,0.9,tier===3?0.4:0.22,0.004,tier===3?0.45:0.22);  // 鈑金擠壓
 const mf=kind==='rail'?520:kind==='static'?380:300;n5Tone(bus,t,'triangle',mf,mf*0.82,tier===3?0.09:0.06,0.35);n5Tone(bus,t,'triangle',mf*1.47,mf*1.2,tier===3?0.05:0.035,0.25);
 if(tier===3){for(let k=0;k<12;k++)n5Noise(bus,t+0.03+Math.random()*0.32,'highpass',4200+Math.random()*3000,0,0.05+Math.random()*0.07,0.002,0.03+Math.random()*0.05);   // 玻璃碎裂
  n5Noise(bus,t+0.02,'highpass',3000,0,0.12,0.004,0.18);}}catch(e){}}
function n5ScrapeGain(g,f,kind){const A=audio;if(!A.ctx||!A.on||!A.buf){return;}if(!N5.scr){if(g<=0)return;const bus=n5Bus();if(!bus)return;const ctx=A.ctx,s=ctx.createBufferSource();s.buffer=A.buf;s.loop=true;
  const fl=ctx.createBiquadFilter();fl.type='bandpass';fl.frequency.value=1500;fl.Q.value=2.5;const gg=ctx.createGain();gg.gain.value=0;s.connect(fl).connect(gg).connect(bus);s.start();N5.scr={s,fl,g:gg,k:''};}
 const S=N5.scr,t=A.ctx.currentTime;if(kind&&kind!==S.k){S.k=kind;S.fl.type=kind==='snow'?'lowpass':'bandpass';S.fl.Q.value=kind==='snow'?0.7:2.5;}if(f)S.fl.frequency.setTargetAtTime(f,t,0.05);
 const want=state==='run'?g:0;if(Math.abs((S.last||0)-want)>0.004||want===0&&S.last){S.g.gain.setTargetAtTime(want,t,want>0?0.03:0.06);S.last=want;}}
/* 粒子（高畫質以上）：火花、白煙；各一個 Points，固定大小、重複使用 */
function n5Pts(N,size,color,blend,op){const g=new THREE.BufferGeometry(),P=new Float32Array(N*3);for(let i=0;i<N;i++)P[i*3+1]=-999;g.setAttribute('position',new THREE.BufferAttribute(P,3));
 const m=new THREE.PointsMaterial({map:blend?lightTex:flakeTex,size,color,transparent:true,depthWrite:false,opacity:op,blending:blend?THREE.AdditiveBlending:THREE.NormalBlending});
 const o=new THREE.Points(g,m);o.frustumCulled=false;o.visible=false;scene.add(o);return{g,P,V:new Float32Array(N*3),L:new Float32Array(N),N,i:0,o,any:false};}
function n5Spark(x,y,z,n,vx,vz){if(!N5.spk)N5.spk=n5Pts(120,0.13,0xffb347,true,1);const S=N5.spk,R=Math.random;
 for(let k=0;k<n;k++){const i=S.i;S.i=(S.i+1)%S.N;S.P[i*3]=x;S.P[i*3+1]=y;S.P[i*3+2]=z;const a=R()*Math.PI*2,sp=1.5+R()*4;S.V[i*3]=Math.cos(a)*sp+(vx||0)*0.5;S.V[i*3+1]=0.8+R()*2.6;S.V[i*3+2]=Math.sin(a)*sp+(vz||0)*0.5;S.L[i]=0.18+R()*0.3;}S.any=true;}
function n5SteamEmit(dt){const c=sim;if(!(N5.stmT>0)||!car)return;N5.stmT-=dt;if(n5Hq()<1)return;if(!N5.stm)N5.stm=n5Pts(70,0.9,0xeef1f4,false,0.32);const S=N5.stm,R=Math.random,D=car.userData.dims;
 N5.stmAcc=(N5.stmAcc||0)+dt*14;const fx=Math.sin(c.psi),fz=Math.cos(c.psi);while(N5.stmAcc>=1){N5.stmAcc--;const i=S.i;S.i=(S.i+1)%S.N;const f=(D.front||2)-0.5;
  S.P[i*3]=c.x+fx*f+(R()-.5)*.6;S.P[i*3+1]=c.y+0.85;S.P[i*3+2]=c.z+fz*f+(R()-.5)*.6;S.V[i*3]=(R()-.5)*.4;S.V[i*3+1]=0.6+R()*0.6;S.V[i*3+2]=(R()-.5)*.4;S.L[i]=1.4+R()*1.2;}S.any=true;}
function n5PtsTick(S,dt,grav,drag){if(!S||!S.any){if(S)S.o.visible=false;return;}let any=false;for(let i=0;i<S.N;i++){if(S.L[i]<=0)continue;S.L[i]-=dt;const k=i*3;
  if(S.L[i]<=0){S.P[k+1]=-999;continue;}any=true;S.V[k+1]-=grav*dt;const d=Math.exp(-drag*dt);S.V[k]*=d;S.V[k+2]*=d;S.P[k]+=S.V[k]*dt;S.P[k+1]+=S.V[k+1]*dt;S.P[k+2]+=S.V[k+2]*dt;}
 S.g.attributes.position.needsUpdate=true;S.any=any;S.o.visible=any;}
/* 閃白（0.18 秒） */
function n5Flash(){N5.flashN++;try{let el=N5.flash;if(!el){el=document.createElement('div');el.id='n5Flash';el.setAttribute('aria-hidden','true');el.style.cssText='position:fixed;inset:0;background:#fff;opacity:0;pointer-events:none;z-index:40';($('app')||document.body).appendChild(el);N5.flash=el;}
  const rm=matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches,a=rm?0.35:0.7;if(el.animate)el.animate([{opacity:a},{opacity:0}],{duration:180,easing:'ease-out'});}catch(e){}}
/* 安全氣囊（車內視角、高畫質以上） */
function n5Airbag(){try{if(!VCK||!VCK.wheel||!VCK.wheel.parent)return;if(!N5.ab){const g=new THREE.SphereGeometry(0.2,18,12),m=new THREE.MeshLambertMaterial({color:0xc9c4ba});const o=new THREE.Mesh(g,m);o.renderOrder=13;o.visible=false;o.position.set(0,0.01,0.1);VCK.wheel.parent.add(o);N5.ab=o;}
  // [M12] 高畫質車內（HQC.ck）在清掉深度後才畫（renderOrder 100+），掛在舊方向盤上的氣囊會被新儀表板蓋掉 → 改掛到高畫質方向盤、排在它後面畫
  try{const C=typeof HQC!=='undefined'&&HQC.ck,hq=C&&C.grp.visible&&C.wheel.parent,par=hq?C.wheel.parent:VCK.wheel.parent,m=N5.ab.material;
   if(N5.ab.parent!==par){par.add(N5.ab);N5.ab.renderOrder=hq?105:13;m.transparent=!!hq;m.depthTest=true;m.depthWrite=true;m.needsUpdate=true;N5.ab.frustumCulled=!hq;}}catch(e){}
  N5.abT=0;N5.ab.visible=true;N5.ab.scale.set(0.01,0.01,0.01);N5.abN=(N5.abN||0)+1;}catch(e){}}
function n5AirbagTick(dt){const o=N5.ab;if(!o||N5.abT<0)return;N5.abT+=dt;const t=N5.abT;let k=t<0.05?t/0.05:t<0.35?1:Math.max(0.55,1-(t-0.35)/1.4*0.45);
 o.scale.set(1.35*k,1.15*k,0.85*k);o.position.y=0.01-(t>0.35?(1-k)*0.12:0);}
/* 掛勾 */
{const _rf=runFrame;runFrame=function(dt,inp){N5.inRF=true;let r;try{r=_rf.apply(this,arguments);}finally{N5.inRF=false;}
  try{n5Frame(dt);if(state==='run'){n5SteamEmit(dt);n5PtsTick(N5.spk,dt,9.8,1.5);n5PtsTick(N5.stm,dt,-0.15,0.8);n5AirbagTick(dt);}}catch(e){__elog(e,'n5 frame');}return r;};}
{const _f=impactFx;impactFx=function(){const c=sim,vn=c.hitVn,k=c.hitKind,x=c.hitX,y=c.hitY,z=c.hitZ;const r=_f.apply(this,arguments);
  try{if(vn>=1.0&&state==='run'&&!guide.quiet){const H=N5.lastHit,rec=H&&stats.t-H.t<0.1;n5Fx(vn,rec&&H.kind==='soft'?'soft':rec&&H.kind==='static'&&H.vn>=vn-0.01?'static':k,x,y==null?c.y+0.6:y,z);}}catch(e){__elog(e,'n5 fx');}return r;};}
// 撞到行人／動物：記下位置（固定圓柱擋住），車子馬上停下；判定、講評照舊
function n5SoftAt(x,z){if(x==null||z==null||!isFinite(x)||!isFinite(z))return;if(N5.soft.length>4)N5.soft.shift();N5.soft.push({x,z,r:0.3});N5.softT=stats.t;N5.lastHit={t:stats.t,vn:sim.speed,kind:'soft'};}
{const _g=g19Crash;g19Crash=function(why,obj){const pre=L&&L._st&&L._st.pend;N5.inCrash++;let r;try{r=_g.apply(this,arguments);}finally{N5.inCrash--;}try{if(!pre&&L._st&&L._st.pend&&N5_SOFT.test(why)&&obj&&obj.position)n5SoftAt(obj.position.x,obj.position.z);}catch(e){}return r;};}
{const _g=gameNpcCrash;gameNpcCrash=function(why,obj){const pre=L&&L._st&&L._st.pend;N5.inCrash++;let r;try{r=_g.apply(this,arguments);}finally{N5.inCrash--;}try{if(!pre&&L._st&&L._st.pend&&N5_SOFT.test(why)&&obj&&obj.position)n5SoftAt(obj.position.x,obj.position.z);}catch(e){}return r;};}
{const _p=pendFail;pendFail=function(reason){const pre=L&&L._st&&L._st.pend;const r=_p.apply(this,arguments);try{if(!pre&&L._st&&L._st.pend&&N5_SOFT.test(reason)&&!N5.inCrash)n5SoftAt(sim.hitX,sim.hitZ);}catch(e){}return r;};}
{const _e=endlessAccident;endlessAccident=function(why){const pre=L&&L._st&&L._st.wreck>0;const r=_e.apply(this,arguments);try{if(!pre&&L._st&&L._st.wreck>0&&N5_SOFT.test(why||'')&&!N5.inCrash)n5SoftAt(sim.hitX,sim.hitZ);}catch(e){}return r;};}
{const _s=startRun;startRun=function(){n5Clear();n5Sweep();N5.statW=null;return _s.apply(this,arguments);};}
{const _s=startPractice;startPractice=function(){n5Clear();return _s.apply(this,arguments);};}
{const _r=restoreSnap;restoreSnap=function(sn,visual){if(visual)n5Clear();return _r.apply(this,arguments);};}
{const _o=gameRepOpen;gameRepOpen=function(){n5ScrapeGain(0,0);if(N5.ab)N5.ab.visible=false;return _o.apply(this,arguments);};}
{const _t=crToRoad;crToRoad=function(){N5.soft.length=0;N5.heavyT=-99;N5.softT=-99;return _t.apply(this,arguments);};}
{const _s=show;show=function(id){if(id!=='hud')n5ScrapeGain(0,0);return _s.apply(this,arguments);};}
{const _u=updateAudio;updateAudio=function(){const r=_u.apply(this,arguments);if(state!=='run'&&N5.scr&&N5.scr.last)n5ScrapeGain(0,0);return r;};}
{const _gb=gameBoot;gameBoot=function(){const r=_gb.apply(this,arguments);try{Object.assign(window.__dojo,{N5,n5StatBuild,n5Bodies,n5Fx,n5Tier,n5Airbag,n5Flash});
  if(typeof I18N_EN==='object'&&I18N_EN)Object.assign(I18N_EN,{
   '撞上路邊的柱子':'Hit a roadside pole','撞上路邊的樹':'Hit a roadside tree','撞上路邊的建築':'Hit a roadside building',
   '你撞上了路邊的柱子。':'You hit a roadside pole.','你撞上了路邊的樹。':'You hit a roadside tree.','你撞上了路邊的建築。':'You hit a roadside building.',
   '過彎、會車前先減速；路邊的電線桿、號誌桿、圍牆撞上去車子會整個停下來，乘客也會受傷。':'Slow down before bends and when passing oncoming cars. Utility poles, signal poles and walls stop a car dead, and people inside get hurt.',
   '撞到路邊設施在日本也要報警（110），租車要通知租車公司。':'In Japan, hitting roadside property must also be reported to the police (110); tell the rental company too.',
   '擦撞路邊的柱子':'Scraped a roadside pole','擦撞路邊的樹':'Scraped a roadside tree','擦撞路邊的建築':'Scraped a roadside building',
   '擦撞到路邊的柱子：車身有凹痕。慢一點、方向盤小幅修正':'Scraped a roadside pole: the body is dented. Slow down and steer in small amounts.',
   '擦撞到路邊的樹：車身有凹痕。慢一點、方向盤小幅修正':'Scraped a roadside tree: the body is dented. Slow down and steer in small amounts.',
   '擦撞到路邊的建築：車身有凹痕。慢一點、方向盤小幅修正':'Scraped a roadside building: the body is dented. Slow down and steer in small amounts.'});}catch(e){}return r;};}
/* [1.2-N5] end */
