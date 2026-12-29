/* ---------- 4. 牛群（給 [1.9-ASO] 等路線用） ----------
   aniHerd(list,opt)：list＝[{x,y,z,h,pose,breed,seed,sc}]
     x,y,z 位置（y＝地面高度）、h 朝向（弧度，0＝朝 +z，跟 posAt 的 h 一樣）
     pose：'graze' 低頭吃草、'stand' 站著看、'lie' 趴著反芻、'walk' 慢慢走（在 h 方向來回，len＝走多遠，預設 10 m；要貼地給 opt.gy）
     breed：'akaushi' 赤牛、'holstein' 乳牛；seed 任意數字（花紋、明暗、動作的時間差；同一個 seed 每次都一樣）；sc 大小（預設 1，小牛 .6）
   opt：{far 看不到的距離（預設 240 m）, gy:(x,z)=>地面高度, parent（預設 world）}
   回傳 {n, free()}；換關時（buildWorld）自動收掉，不用自己清。整群共用網格：一個品種、一種體態、一級距離＝1 次繪製。 */
const ANI_SC={akaushi:.94,holstein:1};
function aniRnd(s,k){const v=Math.sin(s*127.1+k*311.7+7.3)*43758.5453;return v-Math.floor(v);}
function aniHerd(list,opt){opt=opt||{};const par=opt.parent||world,H={list:[],sets:{},far:opt.far||240,gy:opt.gy||null,par,n:0,tick:0};
 try{for(const a of list){const br=a.breed==='holstein'?'holstein':'akaushi',ly=a.pose==='lie',k=br+(ly?'L':'');const S=H.sets[k]||(H.sets[k]={k,A:[]}),sd=a.seed==null?S.A.length*7.13+a.x:+a.seed,r=j=>aniRnd(sd,j);
   const c={x:a.x,y:a.y,z:a.z,h:a.h||0,p:ly?2:a.pose==='stand'?1:a.pose==='walk'?3:0,sd,sc:(a.sc||1)*ANI_SC[br]*(.95+.09*r(1)),row:S.A.length,lod:null,ph:r(2),q:{},t0:r(3)*60,len:a.len||10,wk:r(4)*20,tint:br==='holstein'?.94+.1*r(5):.78+.42*r(5),pat:br==='holstein'?.36+.36*r(6):0,calf:(a.sc||1)<.75,seen:-1,x0:a.x,z0:a.z};S.A.push(c);H.list.push(c);}
  for(const k in H.sets){const A=H.sets[k].A;H.sets[k]=aniSet(k,A.length);H.sets[k].A=A;for(const im of H.sets[k].im)par.add(im);}
  H.n=H.list.length;H.free=()=>{for(const k in H.sets)aniSetFree(H.sets[k]);const i=ANI.herds.indexOf(H);if(i>=0)ANI.herds.splice(i,1);};ANI.herds.push(H);aniHerdFrame(H,0,true);}catch(e){aniLog(e,'herd');}
 return H;}
// 牛的姿勢：吃草（頭慢慢左右移、偶爾抬頭看）、站著（轉頭、甩尾、動耳朵）、趴著（嘴巴磨）
function aniCowPose(c,t,q){const s=c.sd,w=(f,k)=>Math.sin(t*f+aniRnd(s,k)*6.283),pl=(T,k,d)=>{const u=((t+aniRnd(s,k)*T)%T)/d;return u<1?Math.sin(ANI_PI*u):0;};   // pl：每 T 秒一次、持續 d 秒
 q.ph=0;q.am=0;q.g=0;q.lie=0;q.jw=0;q.cp=0;q.dy=0;q.br=.012*w(1.5,11);q.hs=c.calf?1.16:0;q.rl=0;q.ey=0;
 q.el=.10*w(.31,12)+.55*pl(5.3+3*aniRnd(s,13),14,.35);q.er=.10*w(.27,15)+.55*pl(6.1+3*aniRnd(s,16),17,.35);
 const sw=pl(7+6*aniRnd(s,18),19,2.4);q.tz=.05*w(.6,20)+sw*.75*Math.sin(t*4.6);q.tx=-.10*sw;
 if(c.p===0){const T=26+14*aniRnd(s,21),u=((t+aniRnd(s,22)*T)%T)/T,up=aniSS(.80,.86,u)*(1-aniSS(.94,1,u));   // 大部分時間低頭，偶爾抬頭看一下
  const lo=1-up;q.nk=1.30*lo-.30*up+.035*w(.9,23)*lo;q.hd=-.50*lo+.32*up+.05*w(1.7,24)*lo;q.cp=.06*lo;q.dy=-.025*lo;q.lk=(.38*w(.23,25)+.10*w(1.1,26))*lo+(c.look||0)*up;q.jw=(.05+.05*Math.sin(t*6.5+s))*lo;q.rl=.06*w(.8,27)*lo;q.el-=.22*lo;q.er-=.22*lo;q.st=c.st;}
 else if(c.p===1){q.nk=-.34+.06*w(.17,23);q.hd=.34+.05*w(.4,24);q.lk=c.look!=null?c.look:.45*w(.13,25);q.jw=aniRnd(s,28)<.6?.05*(1+Math.sin(t*5.2+s)):0;q.st=c.st;}
 else if(c.p===2){q.lie=1;q.nk=-.52+.05*w(.19,23);q.hd=.55+.04*w(.4,24);q.lk=c.look!=null?c.look*.8:.35*w(.11,25);q.jw=.06*(1+Math.sin(t*5.4+s));q.rl=.03*Math.sin(t*5.4+s+1.2);q.tx=0;q.tz=0;}
 else{q.nk=-.08;q.hd=.20;q.lk=.12*w(.4,25);q.am=c.am;q.ph=c.ph;}
 return q;}
const _anM=new THREE.Matrix4(),_anQ=new THREE.Quaternion(),_anP=new THREE.Vector3(),_anS=new THREE.Vector3(),_anY=new THREE.Vector3(0,1,0),_anF=new THREE.Frustum(),_anPV=new THREE.Matrix4(),_anSp=new THREE.Sphere();
function aniHerdFrame(H,dt,all){const cx=camera.position.x,cy=camera.position.y,cz=camera.position.z,t=ANI.t;H.tick++;let any=false;
 _anF.setFromProjectionMatrix(_anPV.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));const cast=typeof VIS2!=='undefined'&&!!VIS2.shAct;
 for(const k in H.sets){const S=H.sets[k],K=S.K;aniBegin(S);for(let i=0;i<S.A.length;i++){const c=S.A[i],dx=c.x-cx,dz=c.z-cz,d=Math.hypot(dx,dz);if(d>H.far&&!all)continue;
   _anP.set(c.x,c.y,c.z);_anSp.center.set(c.x,c.y+.8,c.z);_anSp.radius=1.7*c.sc;const vis=_anF.intersectsSphere(_anSp);if(!vis&&d>45&&!all)continue;const l=vis?aniLod(d,c.lod):2;if(vis)c.lod=l;
   if(!c.st){c.st=[-.05-.10*aniRnd(c.sd,31),.10*aniRnd(c.sd,32)+(c.p===0?.10:0),.06*aniRnd(c.sd,33),-.06*aniRnd(c.sd,34)-(c.p===0?.10:0)];if(aniRnd(c.sd,35)<.5)c.st=[c.st[2],c.st[3],c.st[0],c.st[1]];}
   if(c.p===3&&dt){const u=c.wk+=dt*.8,L=c.len,f=Math.floor(u/L);c.am=1;c.ph=u*c.sc/(K.c.S*c.sc*c.sc);const v=u-f*L,e=f%2?L-v:v;c.x=c.x0+Math.sin(c.h)*e;c.z=c.z0+Math.cos(c.h)*e;if(H.gy)c.y=H.gy(c.x,c.z);c.yw=aniWrap((f%2?ANI_PI:0)-(c.yw||0));c.yaw=(c.yaw==null?(f%2?ANI_PI:0):c.yaw+aniWrap((f%2?ANI_PI:0)-c.yaw)*Math.min(1,dt*1.2));c.yw=0;_anP.set(c.x,c.y,c.z);}
   // 看車：玩家的車在 28 m 內、不在正後方，頭慢慢轉過去
   if(typeof car!=='undefined'&&car){const qx=car.position.x-c.x,qz=car.position.z-c.z,dd=Math.hypot(qx,qz);let w=null;if(dd<28){const a=aniWrap(Math.atan2(qx,qz)-c.h);if(Math.abs(a)<2.1&&aniRnd(c.sd,36)<.75)w=Math.max(-1.0,Math.min(1.0,a));}if(w!=null)c.look=(c.look||0)+(w-(c.look||0))*Math.min(1,dt*1.5);else if(c.look!=null){c.look*=1-Math.min(1,dt*.8);if(Math.abs(c.look)<.01)c.look=null;}}
   const ev=l===0?1:l===1?2:5;if(all||c.seen<0||(H.tick+i)%ev===0){c.seen=H.tick;aniPose(K,aniCowPose(c,t+c.t0,c.q),S.B.a,c.row*S.B.st);S.dirty=true;}
   _anQ.setFromAxisAngle(_anY,c.h+(c.yaw||0));_anS.set(c.sc,c.sc,c.sc);_anM.compose(_anP,_anQ,_anS);aniPut(S,c.row,l,_anM,aniRnd(c.sd,37),c.tint,c.pat);}
  aniEnd(S,cast);}}
function aniFrame(){const now=performance.now(),dt=Math.min(.1,Math.max(0,(now-(ANI.last||now))/1000));ANI.last=now;ANI.dt=dt;ANI.t+=dt;if(!ANI.on)return;for(let i=0;i<ANI.herds.length;i++){const H=ANI.herds[i];if(!H.par||(H.par!==world&&H.par!==scene)){H.free();i--;continue;}aniHerdFrame(H,dt,false);}}
{const _vf=visFrame;visFrame=function(){const r=_vf.apply(this,arguments);try{aniFrame();}catch(e){aniLog(e,'frame');}return r;};}
{const _bw=buildWorld;buildWorld=function(){try{while(ANI.herds.length)ANI.herds[0].free();}catch(e){aniLog(e,'free');}return _bw.apply(this,arguments);};}
try{WARM_LIST.push({k:'ani19',need:()=>ANI.herds.length>0,key:()=>'ani19'+(n4HQ()?1:0),mk:()=>{const B=aniUni(1,2);return warmIM(warmGeo(),aniMat(n4HQ()?1:0,ANI_FUR.cow,B.U));}});}catch(e){aniLog(e,'warm');}
try{window.__dojo.ani19={ANI,aniHerd,aniSet,aniPose,aniModel,aniPut,aniBegin,aniEnd,aniMat,aniUni,ANI_SPEC,ANI_FUR,ANI_DATA};}catch(e){}
