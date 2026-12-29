/* ---------- 4. 牛群（給 [1.9-ASO] 等路線用） ----------
   aniHerd(list,opt)：list＝[{x,y,z,h,pose,breed,seed,sc}]
     x,y,z 位置（y＝地面高度）、h 朝向（弧度，0＝朝 +z，跟 posAt 的 h 一樣）
     pose：'graze' 低頭吃草、'stand' 站著看、'lie' 趴著反芻、'walk' 慢慢走（在 h 方向來回，len＝走多遠，預設 10 m；要貼地給 opt.gy）
     breed：'akaushi' 赤牛、'holstein' 乳牛；seed 任意數字（花紋、明暗、動作的時間差；同一個 seed 每次都一樣）；sc 大小（預設 1，小牛 .6）
   opt：{far 看不到的距離（預設 240 m）, gy:(x,z)=>地面高度, parent（預設 world）}
   回傳 {n, free()}；換關時（buildWorld）自動收掉，不用自己清。繪製次數：近（15 m 內）一個品種一種體態各 1 次；中距離站、趴各 1 次（乳牛用赤牛的外形換顏色，看不出差）；遠的整群 1 次。 */
const ANI_SC={akaushi:.94,holstein:1};
function aniRnd(s,k){const v=Math.sin(s*127.1+k*311.7+7.3)*43758.5453;return v-Math.floor(v);}
const ANI_HK=['akaushi','holstein','akaushiL','holsteinL'];
function aniHerd(list,opt){opt=opt||{};const par=opt.parent||world,H={list:[],im:[],far:opt.far||240,gy:opt.gy||null,par,n:0,tick:0,q:-1,mt:[],B:null};
 try{visNoRand(()=>{for(const a of list){const hol=a.breed==='holstein',ly=a.pose==='lie',sd=a.seed==null?H.list.length*7.13+a.x:+a.seed,r=j=>aniRnd(sd,j);
   H.list.push({x:a.x,y:a.y,z:a.z,h:a.h||0,p:ly?2:a.pose==='stand'?1:a.pose==='walk'?3:0,ly:ly?1:0,hol:hol?1:0,sd,sc:(a.sc||1)*ANI_SC[hol?'holstein':'akaushi']*(.95+.09*r(1)),row:H.list.length,lod:null,mk:-1,ph:0,q:{},t0:r(3)*60,len:a.len||10,wk:r(4)*20,am:0,tint:hol?.94+.1*r(5):.78+.42*r(5),pat:hol?.36+.36*r(6):0,calf:(a.sc||1)<.75,x0:a.x,z0:a.z,yaw:0,look:null,sf:r(37)});}
  const N=H.n=H.list.length;if(!N)return;const n=k=>H.list.filter(c=>c.ly===(k>>1)&&(c.hol===(k&1))).length,L=H.list.filter(c=>c.ly).length;H.B=aniUni(N,aniModel('akaushi').K.n);H.depth=aniDepth(H.B.U);
  // 0～3 近的四種、4 中距離站、5 中距離趴、6 遠
  for(let k=0;k<4;k++)H.im.push(n(k)?aniInst(aniGeo(ANI_HK[k],0,true),n(k),H.B,null,1):null);H.im.push(N-L?aniInst(aniGeo('akaushi',1,true),N-L,H.B,null,1):null,L?aniInst(aniGeo('akaushiL',1,true),L,H.B,null,1):null,aniInst(aniFar(['akaushi','akaushiL'],2),N,H.B,null,0));
  for(const S of H.im)if(S){S.im.customDepthMaterial=H.depth;par.add(S.im);}});
  H.free=()=>{for(const S of H.im)if(S){if(S.im.parent)S.im.parent.remove(S.im);S.im.dispose();S.im.geometry.dispose();}H.im.length=0;if(H.B)H.B.t.dispose();for(const m of H.mt)if(m){m.dispose();ANI.mats.delete(m);}if(H.depth)H.depth.dispose();const i=ANI.herds.indexOf(H);if(i>=0)ANI.herds.splice(i,1);};ANI.herds.push(H);if(H.n)aniHerdFrame(H,0,true);}catch(e){aniLog(e,'herd');}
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
function aniHerdFrame(H,dt,all){if(!H.n)return;const cx=camera.position.x,cz=camera.position.z,t=ANI.t;H.tick++;let dirty=false;
 const hq=n4HQ()?1:0;if(H.q!==hq){H.q=hq;if(!H.mt[hq])H.mt[hq]=visNoRand(()=>aniMat(hq,ANI_FUR.cow,H.B.U));for(const S of H.im)if(S)S.im.material=H.mt[hq];}
 _anF.setFromProjectionMatrix(_anPV.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));let near=1e9;for(const S of H.im)if(S)S.n=0;
 for(let i=0;i<H.list.length;i++){const c=H.list[i],d=Math.hypot(c.x-cx,c.z-cz);if(d>H.far&&!all)continue;
  _anP.set(c.x,c.y,c.z);_anSp.center.set(c.x,c.y+.8,c.z);_anSp.radius=1.7*c.sc;const vis=_anF.intersectsSphere(_anSp);if(!vis&&d>45&&!all)continue;const l=vis?aniLod(d,c.lod):2;if(vis)c.lod=l;
  if(!c.st){c.st=[-.05-.10*aniRnd(c.sd,31),.10*aniRnd(c.sd,32)+(c.p===0?.10:0),.06*aniRnd(c.sd,33),-.06*aniRnd(c.sd,34)-(c.p===0?.10:0)];if(aniRnd(c.sd,35)<.5)c.st=[c.st[2],c.st[3],c.st[0],c.st[1]];}
  if(c.p===3&&dt){const u=c.wk+=dt*.8,L=c.len,f=Math.floor(u/L),v=u-f*L,e=f%2?L-v:v,to=f%2?ANI_PI:0;c.am=1;c.ph=u/(ANI_SPEC.cow.S*c.sc);c.x=c.x0+Math.sin(c.h)*e;c.z=c.z0+Math.cos(c.h)*e;if(H.gy)c.y=H.gy(c.x,c.z);c.yaw+=aniWrap(to-c.yaw)*Math.min(1,dt*1.2);_anP.set(c.x,c.y,c.z);}
  // 看車：玩家的車在 28 m 內、不在正後方，頭慢慢轉過去
  if(car){const qx=car.position.x-c.x,qz=car.position.z-c.z,dd=Math.hypot(qx,qz);let w=null;if(dd<28){const a=aniWrap(Math.atan2(qx,qz)-c.h);if(Math.abs(a)<2.1&&aniRnd(c.sd,36)<.75)w=Math.max(-1.0,Math.min(1.0,a));}if(w!=null)c.look=(c.look||0)+(w-(c.look||0))*Math.min(1,dt*1.5);else if(c.look!=null){c.look*=1-Math.min(1,dt*.8);if(Math.abs(c.look)<.01)c.look=null;}}
  // 用哪個網格：近的各品種自己的，中、遠用赤牛的外形（骨架也要跟著換）
  const mk=l===0?c.ly*2+c.hol:c.ly*2,ev=l===0?1:l===1?2:5;if(all||mk!==c.mk||(H.tick+i)%ev===0){c.mk=mk;aniPose(aniModel(ANI_HK[mk]).K,aniCowPose(c,t+c.t0,c.q),H.B.a,c.row*H.B.st);dirty=true;}
  const S=H.im[l===0?mk:l===1?4+c.ly:6];if(!S||S.n>=S.N)continue;if(l<2)near=Math.min(near,Math.hypot(c.x-sim.x,c.z-sim.z));
  _anQ.setFromAxisAngle(_anY,c.h+c.yaw);_anS.set(c.sc,c.sc,c.sc);_anM.compose(_anP,_anQ,_anS);S.im.setMatrixAt(S.n,_anM);S.iB.setXYZW(S.n++,c.row,c.sf,l===2&&c.ly?-c.tint:c.tint,c.hol&&l?c.pat+2:c.pat);}
 if(dirty)H.B.t.needsUpdate=true;const cast=!!VIS2.shAct&&near<30;   // 太陽影子只蓋車子周圍 26 m：附近沒有牛就不畫影子那一次
 for(const S of H.im)if(S){const im=S.im;im.count=S.n;im.visible=S.n>0;im.castShadow=cast&&S!==H.im[6];if(S.n){im.instanceMatrix.needsUpdate=true;S.iB.needsUpdate=true;}}}
function aniFrame(){const now=performance.now(),dt=Math.min(.1,Math.max(0,(now-(ANI.last||now))/1000));ANI.last=now;ANI.dt=dt;ANI.t+=dt;if(!ANI.on)return;{const k=TOD.key;ANI.eye.value=k==='night'?1:k==='dusk'?.6:k==='dawn'?.4:0;}   // 夜間程度：標準畫質也要（N4.eye 在標準一律是 0 → 車燈照到會發白、眼睛不反光）
for(let i=0;i<ANI.herds.length;i++){const H=ANI.herds[i];if(!H.par||(H.par!==world&&H.par!==scene)){H.free();i--;continue;}aniHerdFrame(H,dt,false);}}
{const _vf=visFrame;visFrame=function(){const r=_vf.apply(this,arguments);try{aniFrame();}catch(e){aniLog(e,'frame');}return r;};}
{const _bw=buildWorld;buildWorld=function(){try{while(ANI.herds.length)ANI.herds[0].free();}catch(e){aniLog(e,'free');}return _bw.apply(this,arguments);};}
try{WARM_LIST.push({k:'ani19',need:()=>ANI.herds.length>0,key:()=>'ani19'+(n4HQ()?1:0),mk:()=>{const B=aniUni(1,2);return warmIM(warmGeo(),aniMat(n4HQ()?1:0,ANI_FUR.cow,B.U));}});}catch(e){aniLog(e,'warm');}
try{window.__dojo.ani19={ANI,aniHerd,aniPose,aniModel,aniMat,aniUni,ANI_SPEC,ANI_FUR,ANI_DATA,ANI_NT};}catch(e){}
