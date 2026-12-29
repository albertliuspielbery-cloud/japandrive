/* ---------- 5. 換掉遊戲裡的鹿、熊、猴子（位置、碰撞範圍、出現時機、判定都照原本的程式） ---------- */
ANI.one=[];ANI.force={};   // force.deer：1 公鹿、-1 母鹿（測試、拍圖用）
const ANI_ONE_FUR={deer:'deer',higuma:'bear',tsuki:'bear'};
// 單獨一隻：Group →（子）Mesh＋地面圓影；近中遠換幾何、換畫質換材質
function aniOne(k,sw,sl){return visNoRand(()=>{const G=aniModel(k),B=aniUni(1,G.K.n);B.U.iB={value:new THREE.Vector4(0,.37,1,0)};const g=new THREE.Group(),A={k,g,K:G.K,B,geo:[0,1,2].map(l=>aniGeo(k,l,false)),mt:[],q:-1,lod:0,fur:ANI_FUR[ANI_ONE_FUR[k]],p:{},x:0,z:0,has:false,v:0,am:0,ph:0,gt:0,look:0,runT:-1,wasVis:false,sex:1,sd:1.7};
  const m=new THREE.Mesh(A.geo[0],null);A.mesh=m;m.customDepthMaterial=aniDepth(B.U);m.userData.ani=1;m.userData.lbNoRecv=1;g.add(m);m.renderOrder=1;m.position.y=ANI_UP;{const b=A.blob=addShadow(g,sw,sl);b.material=aniShMat();b.renderOrder=.5;}g.userData.ani=A;aniOneQ(A);ANI.one.push(A);return A;});}
function aniOneQ(A){const q=n4HQ()?1:0;if(A.q===q)return;A.q=q;if(!A.mt[q]){A.mt[q]=visNoRand(()=>aniMat(q,A.fur,A.B.U));A.mt[q].userData.b14U=A.b14U;}A.mesh.material=A.mt[q];}
function aniOneLod(A){_anP.setFromMatrixPosition(A.g.matrixWorld);const l=aniLod(_anP.distanceTo(camera.position)*(A.k==='deer'?1.15:1),A.lod);if(l!==A.lod||A.mesh.geometry!==A.geo[l]){A.lod=l;A.mesh.geometry=A.geo[l];}}
function aniInScene(o){while(o){if(o===scene)return true;o=o.parent;}return false;}
// 腳下的圓影：原本是半透明、最後才畫，離地 4～6 公分，會蓋在腳掌上（看起來像鞋底）。改成先畫影子、再畫動物，樣子不變
let ANI_SM=null;function aniShMat(){if(!ANI_SM){ANI_SM=visNoRand(()=>shadowMat.clone());ANI_SM.transparent=false;ANI_SM.blending=THREE.CustomBlending;ANI_SM.blendSrc=THREE.SrcAlphaFactor;ANI_SM.blendDst=THREE.OneMinusSrcAlphaFactor;ANI_SM.blendEquation=THREE.AddEquation;ANI_SM.userData.shared=true;}return ANI_SM;}
const _anQ2=new THREE.Quaternion(),_anQ3=new THREE.Quaternion(),_anId=new THREE.Quaternion(),_anX=new THREE.Vector3(),_anZ=new THREE.Vector3(),_anUp=new THREE.Vector3(0,1,0),_anFw=new THREE.Vector3(0,0,1);
const ANI_UP=.02;   // 路面比 posAt().y 高 2 公分，動物跟著墊高，腳掌才不會陷進去（只有外形，碰撞用的位置沒動）
// 倒多少、往哪邊倒，全部看遊戲給群組的傾斜（1.8.1 的 c161Fall：0.55 秒往車頭方向倒）；重播、清除都跟著走，不自己計時
//   結果畫面一出來遊戲的時間就停了，鹿、熊會停在倒一半、斜斜撐著的樣子 → 只在畫面上接著倒完（A.xt）
function aniTilt(A,dt){const Q=A.g.quaternion,th=Math.acos(Math.max(-1,Math.min(1,1-2*(Q.x*Q.x+Q.z*Q.z))));if(state==='run'||th<=.05)A.xt=0;else if(state==='result'&&!GR.on)A.xt=Math.min(1.5,(A.xt||0)+dt*3);return Math.min(1.5,th+(A.xt||0));}
// 側躺：r 倒幾度（身體側面和下面兩隻腳同時碰到地）、l 墊高、c 身體中心多高、nk hd lk rl 頭頸放鬆的角度（lk、rl 以往 −x 側倒為準）。數字用實際頂點算出來的
const ANI_LAY={deer:{r:1.501,l:.118,c:.82,nk:.15,hd:.10,lk:.1,rl:-.1},higuma:{r:1.396,l:.242,c:.62,nk:.10,hd:.05,lk:-.7,rl:0},tsuki:{r:1.414,l:.175,c:.43,nk:.10,hd:.05,lk:-.7,rl:0},macaque:{r:1.484,l:.093,c:.32,nk:.12,hd:.12,lk:-.6,rl:0}};
// 地面的法線（路面照坡度；路外照地形）→ 躺下來貼著坡，不會一頭浮空、一頭插進去
function aniGndY(s,d){const p=posAt(clamp(s,0,totalLen-1),d);return p.y+(Math.abs(d)>BANK?mk15Gnd(s,d,p.y):0);}
function aniNorm(s,d,out){const c=v=>Math.max(-.5,Math.min(.5,v)),h=posAt(clamp(s,0,totalLen-1),0).h,gs=c(aniGndY(s+.5,d)-aniGndY(s-.5,d)),q=d>0?1:-1,gd=Math.abs(d)>BANK?c((aniGndY(s,d+q*.4)-aniGndY(s,d))/.4*q):0,S=Math.sin(h),C=Math.cos(h);return out.set(-gs*S-gd*C,1,-gs*C+gd*S).normalize();}
const _anN=new THREE.Vector3(),_anQ4=new THREE.Quaternion();
function aniLayQ(q,k,e,sd){q.nk=q.nk*(1-e)+k.nk*e;q.hd=q.hd*(1-e)+k.hd*e;q.lk=q.lk*(1-e)+k.lk*sd*e;q.rl=(q.rl||0)*(1-e)+k.rl*sd*e;q.br*=1-e;}
function aniLay(A,th,k){const g=A.g,m=A.mesh,b=A.blob;if(th<=.05){A.lay=0;if(A.laid){m.quaternion.copy(_anId);m.position.x=0;m.position.y=ANI_UP;A.laid=0;b.quaternion.copy(_anId);b.position.set(0,A.b0[0],A.b0[1]);b.scale.x=A.b0[2];}return;}
 // 想要的樣子：身體繞自己的長軸倒下、側面貼著坡面；群組的旋轉不能改（遊戲在管），所以在子網格補回來
 const e=A.lay=Math.min(1,th/1.4);_anX.set(0,1,0).applyQuaternion(g.quaternion);_anQ3.setFromUnitVectors(_anX,_anUp).multiply(g.quaternion);   // 還沒倒之前的朝向
 if(!A.laid){A.laid=1;A.b0=[b.position.y,b.position.z,b.scale.x];_anZ.set(1,0,0).applyQuaternion(_anQ3);const u=_anX.x*_anZ.x+_anX.z*_anZ.z;A.side=u>0?-1:1;A.nm=A.nm||new THREE.Vector3();try{const l=locate(g.position.x,g.position.z,Math.round(sim.s));aniNorm(l.s,l.d,A.nm);}catch(x){A.nm.copy(_anUp);}}
 const sc=m.scale.x;_anQ4.setFromUnitVectors(_anUp,A.nm);_anQ2.copy(_anId).slerp(_anQ4,e);_anQ3.premultiply(_anQ2);_anQ4.copy(_anQ3);   // Q4＝沒有倒、只貼坡
 _anQ2.setFromAxisAngle(_anFw,k.r*A.side*e);_anQ3.multiply(_anQ2);const bz=m.position.z;_anN.set(0,k.c*sc,0).applyQuaternion(_anQ3);_anN.addScaledVector(A.nm,-_anN.dot(A.nm));   // 身體中心偏到哪裡
 _anQ2.copy(g.quaternion).invert();m.quaternion.copy(_anQ2).multiply(_anQ3);m.position.copy(A.nm).multiplyScalar(k.l*sc*Math.sin(k.r*e)/Math.sin(k.r)+ANI_UP).applyQuaternion(_anQ2);m.position.z+=bz*(1-e);
 b.quaternion.copy(_anQ2).multiply(_anQ4);_anZ.set(0,0,A.b0[1]).applyQuaternion(_anQ4);b.position.copy(A.nm).multiplyScalar(A.b0[0]*.7).add(_anN).add(_anZ).applyQuaternion(_anQ2);b.scale.x=A.b0[2]*(1+.7*e);   // 圓影跟到身體下面
 aniLayQ(A.p,k,e,A.side);}
/* 猴子被撞之後（st 4）：位置、時間都是遊戲的；遊戲在結果畫面一出來就停住，猴子會頭下腳上停在半空。
   這裡只改畫的樣子：沿著原本的拋物線落完，倒成側躺，貼著坡面。重播時照撞到的時間（c161Now）決定，撞到以前是站著的 */
ANI.mh=[0,1,2,3].map(()=>({L:null,s:0,d:0,v:0,y:0,t0:0,tau:0,sd:1,ns:NaN,nd:NaN,n:new THREE.Vector3(0,1,0)}));ANI.mhi=0;
function aniMkHit(A,m,sh,bi){const V=m.L,k=ANI_LAY.macaque;let R=null;for(const r of ANI.mh)if(r.L===V)R=r;
 if(!R){R=ANI.mh[ANI.mhi=(ANI.mhi+1)%4];const t=V[6],u=-V[0]*Math.sin(m.a)+V[1]*Math.cos(m.a);R.L=V;R.s=m.s-V[0]*t;R.d=m.d-V[1]*t;R.v=V[2]+9.8*t;R.y=Math.max(0,m.y-R.v*t+4.9*t*t);R.t0=c161Now()-t;R.tau=t;R.ns=NaN;R.sd=Math.abs(u)<.15*Math.hypot(V[0],V[1])?(V[5]>0?1:-1):u>0?-1:1;}
 if(state==='run')R.tau=V[6];else if(state==='result'&&!GR.on)R.tau+=ANI.dt;
 let t=R.tau,s=m.s,d=m.d;if(GR.on){t=c161Now()-R.t0;const j=Math.max(0,Math.min(1,t/Math.max(.05,V[6])));s=lerp(R.s,m.s,j);d=lerp(R.d,m.d,j);}t=Math.max(0,t);
 const y=Math.max(0,R.y+R.v*t-4.9*t*t),tl=(R.v+Math.sqrt(R.v*R.v+19.6*R.y))/9.8,e=aniSS(0,Math.max(.12,Math.min(.42,tl)),t);let p=posAt(clamp(s,0,totalLen-1),d);
 if(car&&e>0){const C=carCorners(),h=car.rotation.y,S=Math.sin(h),K=Math.cos(h),dx=p.x-car.position.x,dz=p.z-car.position.z,lon=dx*S+dz*K,lat=dx*K-dz*S,w=C[0]+.42-lon;if(w>0&&lon>-C[1]&&Math.abs(lat)<C[2]+.15){s+=w*e*Math.cos(h-p.h);d+=w*e*Math.sin(h-p.h);p=posAt(clamp(s,0,totalLen-1),d);}}   // 車子還在往前滑：被保險桿推著走，不會躺到車底下（只有畫面）
 const gy=Math.abs(d)>BANK?mk15Gnd(s,d,p.y):0,sc=m.sc;
 if(s!==R.ns||d!==R.nd){aniNorm(s,d,R.n);R.ns=s;R.nd=d;}
 _anQ4.setFromUnitVectors(_anUp,R.n);_anQ2.copy(_anId).slerp(_anQ4,e);_anQ3.setFromAxisAngle(_anUp,p.h+m.a).premultiply(_anQ2);_anQ4.copy(_anQ3);_anQ2.setFromAxisAngle(_anFw,k.r*R.sd*e);_anQ3.multiply(_anQ2);
 _anN.set(0,k.c*sc,0).applyQuaternion(_anQ3);_anN.addScaledVector(R.n,-_anN.dot(R.n));_anX.set(p.x,p.y+gy+y,p.z);
 if(sh&&bi>=0){const w=(1-Math.min(.6,y))*sc;_anZ.copy(_anX).addScaledVector(R.n,.04);_anZ.y-=y;_anS.set((.085+.03*e)*w,1,.1*w);_anM.compose(_anZ,_anQ4,_anS).toArray(sh.instanceMatrix.array,bi*16);sh.instanceMatrix.needsUpdate=true;}
 _anX.addScaledVector(R.n,k.l*sc*Math.sin(k.r*e)/Math.sin(k.r)).addScaledVector(_anN,-e);_anS.set(sc,sc,sc);_anM.compose(_anX,_anQ3,_anS).toArray(A.im.instanceMatrix.array,m.ix*16);A.im.instanceMatrix.needsUpdate=true;A.ly[m.ix]=e;A.lsd[m.ix]=R.sd;}
/* 鹿：ABS 關的障礙、路線／無限雪路走出來的那隻。公鹿有角、母鹿沒角（小一號）；夏天有白斑，冬天灰褐 */
{const _md=makeDeer;makeDeer=function(){if(!ANI.on)return _md.apply(this,arguments);
  let A=ANI.one.find(a=>a.k==='deer'&&!aniInScene(a.g)&&a.g!==DEER);
  if(A){if(A.g.parent)A.g.parent.remove(A.g);A.g.position.set(0,0,0);A.g.rotation.set(0,0,0);A.g.visible=true;delete A.g.userData.home;}else A=aniOne('deer',.5,.45);
  A.wasVis=false;A.has=false;A.runT=-1;A.v=A.am=0;A.n=(A.n||0);Object.defineProperty(A.g.userData,'n4hq',{configurable:true,get:()=>n4HQ()});return A.g;};}
function aniPat(){const s=n4Season();return s==='S'?-1:s==='M'?-.55:-.02;}
function aniDeerTick(A,dt){const g=A.g,th=aniTilt(A,dt),fly=th>.05,isObs=typeof obstacleObj!=='undefined'&&obstacleObj===g,now=ANI.t,U=A.B.U.iB.value,q=A.p;
 if(g.visible&&!A.wasVis){if(isObs)A.runT=0;A.n++;const r=aniRnd(A.n+.31,3);A.sex=ANI.force.deer||(r<.6?1:-1);A.has=false;A.gt=isObs?2:0;U.y=r;U.z=.86+.26*aniRnd(A.n,5);U.w=aniPat();A.sc=A.sex>0?1:.92;A.mesh.scale.setScalar(A.sc);}A.wasVis=g.visible;if(!g.visible)return;
 g.updateMatrixWorld();_anP.setFromMatrixPosition(g.matrixWorld);let sp=0;if(A.has&&dt>0)sp=Math.hypot(_anP.x-A.x,_anP.z-A.z)/dt;A.x=_anP.x;A.z=_anP.z;A.has=true;if(sp>15)sp=0;
 let off=0;if(A.runT>=0){A.runT+=dt;const k=Math.min(1,A.runT/.45);off=-2.4*(1-k)*(1-k);sp=k<1?10.67*(1-k):sp;if(A.runT>1.2)A.runT=-1;}   // 從路邊跑進原位：速度＝位移的微分，蹄不滑
 A.mesh.position.z=off;A.v=fly?0:A.runT>=0?sp:A.v+(sp-A.v)*Math.min(1,dt*8);const v=A.v;if(A.am<.1&&v>.1)A.gt=v>3?2:0;
 const S=(A.gt===2?ANI_SPEC.deer.Sr:ANI_SPEC.deer.S)*A.sc;A.ph+=dt*v/S;A.am+=((v>.12?1:0)-A.am)*Math.min(1,dt*(A.runT>=0?14:7));
 let want=0;if(car&&!fly){const dx=car.position.x-_anP.x,dz=car.position.z-_anP.z,d=Math.hypot(dx,dz);if(d<45){const a=aniWrap(Math.atan2(dx,dz)-g.rotation.y);if(Math.abs(a)<1.9)want=Math.max(-1.25,Math.min(1.25,a))*(v>2.5?.45:1);}}
 const idle=v<.3&&!fly,w=(f,k)=>Math.sin(now*f+k);if(idle&&want===0)want=.55*w(.37,1)*w(.13,1.3);A.look+=(want-A.look)*Math.min(1,dt*(idle?2:4));
 const pl=(T,k,d)=>{const u=((now+k)%T)/d;return u<1?Math.sin(ANI_PI*u):0;};
 q.g=A.gt;q.ph=A.ph;q.am=A.am;q.S=S/A.sc;q.nk=-.42+.16*A.am+(A.gt===2?.12*A.am:0);q.hd=.30-.08*A.am;q.lk=A.look;q.hn=A.sex>0?1:.001;q.hs=A.sex>0?1:.96;q.br=fly?0:.012*w(idle?1.7:2.8,0);q.el=.08*w(.5,2)+.6*pl(4.3,0,.3);q.er=.08*w(.43,4)+.6*pl(5.9,2,.3);q.ey=.25*w(.21,1);q.tx=-.5*pl(6.7,1,.5)-.25*A.am;q.tz=.35*pl(6.7,1,.5)*w(16,0);q.jw=0;
 if(fly){q.am=0;q.nk=-.1;q.hd=.1;}q.rl=0;A.mesh.position.z=off;aniLay(A,th,ANI_LAY.deer);
 aniPose(A.K,q,A.B.a,0);A.B.t.needsUpdate=true;}
/* 熊：同一種只建一隻、重複使用；b14Pose 算好的相位、走路程度、轉頭放在 b14U，這裡拿來算姿勢 */
{const _mb=makeBear;makeBear=function(sp){if(!ANI.on)return _mb.apply(this,arguments);const key=sp+'_ani';if(B14.obj[key])return B14.obj[key];
  const A=aniOne(sp,1,1),U={uPh:{value:0},uAm:{value:0},uLk:{value:0}};A.b14U=U;for(const m of A.mt)if(m)m.userData.b14U=U;const g=A.g;for(let i=g.children.length-1;i>=0;i--)if(g.children[i]!==A.mesh)g.remove(g.children[i]);
  const bg=new THREE.BufferGeometry(),S=B14_SP[sp];bg.boundingBox=new THREE.Box3(new THREE.Vector3(-S.hw,0,S.cz-S.hl),new THREE.Vector3(S.hw,1,S.cz+S.hl));{const b=A.blob=aniShadow(g,bg);b.material=aniShMat();b.renderOrder=.5;}
  g.userData.b14={sp,mesh:A.mesh,get hq(){return n4HQ();},ph:0,look:0};g.visible=false;return B14.obj[key]=g;};}
function aniBearTick(A,dt){const g=A.g,q=A.p,U=A.b14U,t=ANI.t,th=aniTilt(A,dt),fly=th>.05,big=A.k==='higuma',w=(f,k)=>Math.sin(t*f+k);if(!g.visible)return;g.updateMatrixWorld();
 const am=fly?0:Math.min(1,U.uAm.value*2),lk=U.uLk.value;q.g=0;q.ph=U.uPh.value/(2*ANI_PI)*1.5;q.am=am;q.S=B14_SP[A.k].len*.6;   // 步幅比原本短、步頻快一點（前進的距離一樣，腳不滑）

 // 走路：頭低低的、跟著肩膀左右擺；停下來：頭抬高一點看車、聞味道
 q.nk=.16*am-.20*(1-am);q.hd=.10*am+.10*(1-am)+.05*(1-am)*w(2.1,0);q.lk=lk*.9+.10*am*Math.sin(2*ANI_PI*q.ph);q.rl=.05*am*Math.sin(2*ANI_PI*q.ph+.8);q.br=.016*w(1.4,0);q.el=.05*w(.7,1);q.er=.05*w(.6,2);q.jw=(1-am)*.05*(1+w(1.3,0));q.tx=q.tz=0;A.B.U.iB.value.z=big?1.05:1;A.mesh.position.z=big?.10:.085;aniLay(A,th,ANI_LAY[A.k]);   // 模型中心對到碰撞範圍的中心（B14_SP.cz），前後各差 6 公分以內

 aniPose(A.K,q,A.B.a,0);A.B.t.needsUpdate=true;}
/* 猴子（[1.5-MONKEY] 的群、[1.2] 路況事件的猴子和鹿）：沿用原本的 InstancedMesh 流程（位置、大小、隻數、有沒有畫），幾何和姿勢換新的 */
function aniIM(k,N,extra){return visNoRand(()=>{const G=aniModel(k),B=aniUni(N,G.K.n),gs=[0,1,2].map(l=>aniGeo(k,l,true)),iB=new THREE.InstancedBufferAttribute(new Float32Array(N*4),4),at={iB};for(const[n,s]of extra)at[n]=new THREE.InstancedBufferAttribute(new Float32Array(N*s),s);for(const g of gs)for(const n in at)g.setAttribute(n,at[n]);
 for(let i=0;i<N;i++)iB.setXYZW(i,i,aniRnd(i,1),1,0);const im=new THREE.InstancedMesh(gs[0],null,N);im.count=0;im.frustumCulled=false;im.visible=false;im.renderOrder=1;im.position.y=ANI_UP;im.customDepthMaterial=aniDepth(B.U);im.userData.lbNoRecv=1;
 const A={k,N,K:G.K,B,gs,iB,im,mt:[],q:-1,fur:ANI_FUR[ANI_DATA[k].sp],lod:0,sx:new Float32Array(N),sz:new Float32Array(N),sp:new Float32Array(N).fill(-1),sa:new Float32Array(N),ly:new Float32Array(N),lsd:new Float32Array(N),ry:new Float32Array(N),p:{jp:null}};im.userData.aniI=A;aniIMQ(A);return A;});}
function aniIMQ(A){const q=n4HQ()?1:0;if(A.q===q)return;A.q=q;if(!A.mt[q])A.mt[q]=visNoRand(()=>aniMat(q,A.fur,A.B.U));A.im.material=A.mt[q];}
// 整群用同一級：看最近的那隻（小動物換級的距離照體型縮短）
function aniIMLod(A,k,min){aniIMQ(A);const im=A.im,M=im.instanceMatrix.array;let d=1e9;for(let i=0;i<im.count;i++)d=Math.min(d,Math.hypot(M[i*16+12]-camera.position.x,M[i*16+14]-camera.position.z));if(!im.count)return;const l=Math.max(min||0,aniLod(d*k,A.lod));if(l!==A.lod||im.geometry!==A.gs[l]){A.lod=l;im.geometry=A.gs[l];}}
{const _im=mk15IMs;mk15IMs=function(lo){if(!ANI.on)return _im.apply(this,arguments);const k=lo?'lo':'hi';if(MK15.im[k])return MK15.im[k];
  if(!ANI.mk){const Q=aniIM('macaque',MK15.N,[['iA',4]]),S=aniIM('macaqueS',MK15.N,[['iA',4]]);Q.im.userData.mk15=S.im.userData.mk15=1;const sh=visNoRand(()=>new THREE.InstancedMesh(shadowGeo,aniShMat(),MK15.N));sh.count=0;sh.frustumCulled=false;sh.visible=false;sh.renderOrder=.5;sh.userData.mk15=1;ANI.mk={Q,S,I:{quad:Q.im,sit:S.im,sh}};}
  return MK15.im.hi=MK15.im.lo=ANI.mk.I;};}
// 原本的 mk15Draw 會把「另一種畫質」的那組收起來；兩種畫質現在共用同一組，MK15.im 的 hi、lo 是同一個物件，不會收錯
const ANI_JP=new Float64Array(8),ANI_JL=[.05,.05,-.02,.05,.02,.04,-.05,.06];
function aniMonkeyFrame(){const K=ANI.mk;if(!K)return;const{Q,S}=K,t=ANI.t,st=L&&L._st&&L._st.mk15;if(!Q.im.visible&&!S.im.visible)return;const cast=hqLevel()>=2&&!!VIS2.shAct;   // 原本猴子只有腳下的圓影；真的影子只給極高，不多畫
 // 這一隻是誰（顏色、動作的時間差跟著猴子，不跟著格子）
 let nb=0,xb=0;Q.ly.fill(0);if(st)for(const g of st.G)if(g)for(const m of g.m)if(m.ix>=0&&m.y<.6)nb++;let bi=0;
 if(st)for(const g of st.G)if(g)for(let i=0;i<g.m.length;i++){const m=g.m[i];if(m.ix<0)continue;const lowY=m.y<.6,b0=lowY?bi++:-1;if(m.st===4&&m.L&&m.ix<Q.im.count){const sh=K.I.sh,b=lowY?b0:nb+xb<sh.instanceMatrix.count?nb+xb++:-1;aniMkHit(Q,m,sh,b);if(!lowY&&b>=0){sh.count=Math.max(sh.count,b+1);sh.visible=true;}}const A=m.pz2===2?S:Q,sd=g.gi*17.3+i*3.7+1;{const rl=A===S&&m.y>.4;A.iB.setXYZW(m.ix,m.ix,aniRnd(sd,1),.86+.30*aniRnd(sd,2),rl?-.0005:0);A.ry[m.ix]=rl?Math.abs(m.d):0;}A.sa[m.ix]=sd;}
 for(const A of[Q,S]){const im=A.im;if(!im.count||!im.visible)continue;aniIMLod(A,2.3);im.castShadow=cast&&A.lod<2;A.iB.needsUpdate=true;const M=im.instanceMatrix.array,ia=A.gs[0].attributes.iA.array,sit=A===S;
  for(let i=0;i<im.count;i++){const q=A.p,sd=A.sa[i],sc=Math.hypot(M[i*16],M[i*16+1],M[i*16+2]),ph=ia[i*4],am=ia[i*4+1],lp=ia[i*4+2],lk=ia[i*4+3],w=(f,k)=>Math.sin(t*f+aniRnd(sd,k)*6.283);
   q.hs=sc<.76?1.20:1.03;q.lk=lk;q.g=0;q.rl=0;q.jp=null;q.jf=0;q.dy=0;q.dz=0;q.bp=0;q.el=q.er=q.ey=0;q.tx=0;q.tz=0;q.br=.02*w(2.2,3);q.jw=0;
   if(sit){q.lie=1;q.am=0;if(A.ry[i]){q.dy=-(ANI_UP+.012)/sc;q.dz=.10+(A.ry[i]-4.27)/sc;}   // 坐在護欄上：不用墊路面那 2 公分，屁股（模型 z＝−0.10）移到最上面那根鋼管（離路中心 4.27 m）正上方；小腿垂下來在著色器裡（iB.w＝−.0005）
    q.nk=.05*w(.3,4)+.10*Math.max(0,w(.21,5));q.hd=.04*w(.5,6);q.lk=lk+.22*w(.27,7)*(1-Math.min(1,Math.abs(lk)));q.rl=.07*w(.19,8);q.jw=.04*Math.max(0,w(3.1,9));}
   else if(A.ly[i]>0){const e=A.ly[i];q.lie=0;q.S=.6;q.ph=0;q.am=0;q.nk=-.10;q.hd=.06;q.lk=lk*.7;aniLayQ(q,ANI_LAY.macaque,e,A.lsd[i]);q.jp=ANI_JP;q.jf=.35*e;for(let j=0;j<8;j++)ANI_JP[j]=ANI_JL[j]*e;}   // 被撞之後：手腳鬆鬆地縮一點
   else{q.lie=0;q.S=.84/sc/1.4;q.ph=ph/(2*ANI_PI)*1.4;q.am=Math.min(1,am*2);q.nk=-.10+.04*w(.5,4);q.hd=.06;q.lk=lk*.7;
    if(lp>.01){// 跳：起跳後腳蹬直、空中縮起來、落地前腳先往前伸
     const k=ph,a=aniSS(0,.35,k),b=aniSS(.55,1,k),bk=-.20*(1-a)+.10*a*(1-b)+.10*b,J=ANI_JP;q.am=0;q.ph=0;const tuck=a*(1-b)*lp;for(let j=0;j<4;j++){const f=j&1;J[j*2]=((f?.10+.06*b:bk-.02)+(f?-.05:.10)*tuck)*lp;J[j*2+1]=.07*tuck;}q.jp=J;q.jf=.5*tuck;q.nk=-.25*lp;q.S=.84;}}
   aniPose(A.K,q,A.B.a,i*A.B.st);}
  A.B.t.needsUpdate=true;}}
{const _dr=mk15Draw;mk15Draw=function(){const r=_dr.apply(this,arguments);return r;};}
/* 路況事件、路邊的動物（v23Chars 畫的）：鹿、猴子 */
// k 模型、lk 換級的距離照體型縮短、g 快的時候用哪種步態、vr 多快開始跑
const ANI_V23={deer:{k:'deer',lk:1.15,g:1,vr:2.2},macaque:{k:'macaque',lk:2.3,g:0,vr:99},fox:{k:'fox',lk:2.1,g:2,vr:2.0},cat:{k:'cat',lk:3.2,g:2,vr:1.6}};
{const _t=v23Type;v23Type=function(k){if(!ANI.on||!ANI_V23[k])return _t.apply(this,arguments);const key=k+'@ani';if(V23C.types[key])return V23C.types[key];const ex=[['iA',4],['iC1',3],['iC2',3]],near=aniIM(ANI_V23[k].k,16,ex),far=aniIM(ANI_V23[k].k,16,ex);for(const A of[near,far]){A.im.userData.v23=1;scene.add(A.im);}(ANI.v23||(ANI.v23=[])).push([k,near,far]);return V23C.types[k]=V23C.types[key]={near:near.im,far:far.im,N:16};   // 原本的鍵也指過來：[PERF2] 的閒置預建看 V23C.types[k] 有沒有，沒有會一直卡在這一種
};}
{const _c=v23Chars;v23Chars=function(){const r=_c.apply(this,arguments);if(ANI.v23)try{aniV23Frame();}catch(e){aniLog(e,'v23');}return r;};}
function aniV23Frame(){const dt=Math.min(.1,V23.dt||0),t=ANI.t;for(const[k,N,F]of ANI.v23)for(const A of[N,F]){const im=A.im,Z=ANI_V23[k],SP=ANI_SPEC[ANI_DATA[Z.k].sp];if(!im.count){A.sp[0]=-1;continue;}aniIMLod(A,Z.lk);const M=im.instanceMatrix.array,ia=A.gs[0].attributes.iA.array,c1=A.gs[0].attributes.iC1.array;
  for(let i=0;i<im.count;i++){const q=A.p,x=M[i*16+12],z=M[i*16+14],sc=Math.hypot(M[i*16],M[i*16+1],M[i*16+2]),sd=1+c1[i*3]*7.7+i,w=(f,j)=>Math.sin(t*f+aniRnd(sd,j)*6.283);
   if(A.sp[i]<0||Math.hypot(x-A.sx[i],z-A.sz[i])>3){A.sp[i]=0;A.sa[i]=aniRnd(sd,9);A['v'+i]=0;A['g'+i]=0;A['a'+i]=0;}else if(dt>0){const v0=Math.hypot(x-A.sx[i],z-A.sz[i])/dt;A['v'+i]+=(v0-A['v'+i])*Math.min(1,dt*8);}A.sx[i]=x;A.sz[i]=z;
   const v=A['v'+i];if(A['a'+i]<.12)A['g'+i]=v>Z.vr?Z.g:0;A['a'+i]+=((v>.12?1:0)-A['a'+i])*Math.min(1,dt*7);const g=A['g'+i],S=g===2?SP.Sr:g===1?SP.S*1.25:SP.S;A.sa[i]+=dt*v/(S*sc);
   const stag=k==='deer'&&(ANI.force.deer||(aniRnd(c1[i*3]*31.7,2)<.55?1:-1))>0;q.g=A['g'+i];q.ph=A.sa[i];q.am=A['a'+i];q.S=S;q.lie=0;q.jp=null;q.lk=ia[i*4+2]||.25*w(.4,3)*(1-q.am);q.br=.013*w(1.8,1);q.rl=0;q.el=.1*w(.6,4);q.er=.1*w(.5,5);q.ey=0;q.tx=q.tz=0;q.jw=0;q.dy=0;
   if(car){const dx=car.position.x-x,dz=car.position.z-z,d=Math.hypot(dx,dz);if(d<40&&v<1.5){const h=Math.atan2(M[i*16+8],M[i*16+10]),a=aniWrap(Math.atan2(dx,dz)-h);if(Math.abs(a)<1.9)q.lk=Math.max(-1.2,Math.min(1.2,a));}}
   if(k==='deer'){q.nk=-.42+.16*q.am;q.hd=.30-.08*q.am;q.hn=stag?1:.001;q.hs=stag?1:.96;A.iB.setXYZW(i,i,aniRnd(sd,6),.86+.26*aniRnd(sd,7),aniPat());}else if(k==='macaque'){q.nk=-.10;q.hd=.06;q.hs=1.03;A.iB.setXYZW(i,i,aniRnd(sd,6),.86+.3*aniRnd(sd,7),0);}
   else{const f=k==='fox',r=q.am*(q.g===2?1:.3);q.nk=(f?.10:.05)*r-.06*(1-q.am);q.hd=.05;q.hs=0;q.tx=f?.22*r+.05*w(.7,8):-.50*r+.06*w(.7,8);q.tz=(1-r)*(.12*w(.8,9)+(f?0:.18*w(1.9,10)));A.iB.setXYZW(i,i,aniRnd(sd,6),.80+.40*aniRnd(sd,7),0);}
   aniPose(A.K,q,A.B.a,i*A.B.st);}
  A.iB.needsUpdate=true;A.B.t.needsUpdate=true;}}
{const _f=aniFrame;aniFrame=function(){_f();if(!ANI.on)return;const dt=ANI.dt;for(const A of ANI.one){if(!A.g.parent||!aniInScene(A.g)){A.wasVis=false;continue;}if(A.k==='deer')aniDeerTick(A,dt);else aniBearTick(A,dt);if(A.g.visible){aniOneQ(A);aniOneLod(A);}}aniMonkeyFrame();};}
// 撞到人或動物：車上掉的碎片改成灰黑色塑膠（紅色車漆的碎片掉在動物旁邊像血）。數量、大小、車損不變
const ANI_PLA=[[.05,.05,.055],[.12,.12,.13],[.24,.25,.26]];
// 撞擊種類在碎片產生前就被清掉了，從凹陷的入口先記下來
{const _d=v21dDent;v21dDent=function(x,y,z,vn,kind){ANI.hk=kind;try{return _d.apply(this,arguments);}finally{ANI.hk=null;}};}
{const _d=v21dDebris;v21dDebris=function(x,y,z,n){const r=_d.apply(this,arguments);try{const w=L&&L._st&&L._st.pend&&L._st.pend.reason||(stats.t-C161.whyT<1?C161.why:'')||'';/* 只看 1 秒內那次撞擊：之後再擦護欄，碎片是車的顏色 */if(c161Mat(ANI.hk||sim.hitKind,x,z)==='soft'||/山羊|カモシカ/.test(w)){const A=V21D.live;for(let i=Math.max(0,A.length-n);i<A.length;i++)A[i].col=ANI_PLA[i%3];}}catch(e){aniLog(e,'deb');}return r;};}
// 會出現鹿、熊的關卡：建世界的時候就把模型解開（開車中第一次出現才解會頓一下）
{const _bw=buildWorld;buildWorld=function(lv){const r=_bw.apply(this,arguments);if(ANI.on)try{if(lv&&(lv.deer||lv.endless))aniModel('deer');const C=b14Cfg(lv);if(C&&C.sp)aniModel(C.sp);}catch(e){aniLog(e,'pre');}return r;};}
// 舊的鹿、熊、猴子材質用不到了，不用預先編譯；新的（單隻、一群、影子）在簡報頁先編好
if(ANI.on)try{for(const it of WARM_LIST)if(it.k==='deer'||it.k==='bear'||it.k==='mk15')it.need=()=>false;
 WARM_LIST.push({k:'ani19s',need:()=>true,key:()=>'ani19s'+(n4HQ()?1:0),mk:()=>{const B=aniUni(1,2);B.U.iB={value:new THREE.Vector4(0,0,1,0)};return new THREE.Mesh(warmGeo(),aniMat(n4HQ()?1:0,ANI_FUR.cow,B.U));}});
 for(const it of WARM_LIST)if(it.k==='ani19')it.need=()=>ANI.herds.length>0||!!MK15.lvOn||!!ANI.v23;
 for(const ins of[0,1])WARM_LIST.push({k:'ani19d'+ins,sh:1,need:()=>renderer.shadowMap.enabled&&sun.castShadow&&(!ins||ANI.herds.length>0||!!MK15.lvOn),mk:()=>{const B=aniUni(1,2);B.U.iB={value:new THREE.Vector4(0,0,1,0)};const m=aniMat(0,ANI_FUR.cow,B.U),o=ins?warmIM(warmGeo(),m):new THREE.Mesh(warmGeo(),m);o.customDepthMaterial=aniDepth(B.U);o.castShadow=true;return o;}});}catch(e){aniLog(e,'warm5');}
try{Object.assign(window.__dojo.ani19,{aniOne,aniDeerTick,aniMonkeyFrame});}catch(e){}
