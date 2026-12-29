/* ---------- 2. 骨架：給姿勢 → 算出每根骨頭的矩陣（只有數學，不碰畫面；tools/ani19/gen/pose.js 在 node 裡也用這一段看姿勢） ----------
   腳用反推：先決定蹄（腳掌）踩在哪裡，再算大腿、小腿的角度 → 著地的時候蹄相對地面不動，不會滑步。角度＝繞 x 軸，正的＝往前低頭。 */
const ANI_PI=Math.PI,aniSS=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);};
// K：這種動物的骨架（關節位置 J、上一節 P、名字→編號 B）＋步態參數；q：姿勢；out：寫進貼圖的陣列（每根骨頭 3×4）
const ANI_RIG={rx:new Float64Array(40),ry:new Float64Array(40),rz:new Float64Array(40),tx:new Float64Array(40),ty:new Float64Array(40),tz:new Float64Array(40),sc:new Float64Array(40),M:new Float64Array(40*12),ab:new Float64Array(40)};
function aniRigInit(K){const n=K.names.length;K.n=n;K.B={};K.names.forEach((s,i)=>K.B[s]=i);K.L=[];
 for(const[k,s,f]of[['h','L',0],['f','L',1],['h','R',0],['f','R',1]]){const a=K.B[k+'a'+s],b=K.B[k+'b'+s],c=K.B[k+'c'+s],d=K.B[k+'d'+s];if(a==null)continue;const J=K.J,v=(p,q)=>[J[q*3+1]-J[p*3+1],J[q*3+2]-J[p*3+2]],U=v(a,b),F=v(b,c),C=v(c,d);
  K.L.push({a,b,c,d,f,U,F,C,l1:Math.hypot(...U),l2:Math.hypot(...F),aU:Math.atan2(U[1],U[0]),aF:Math.atan2(F[1],F[0]),sg:Math.sign(U[0]*F[1]-U[1]*F[0])||1,y:J[d*3+1],z:J[d*3+2],i:K.L.length});}
 return K;}
function aniWrap(a){while(a>ANI_PI)a-=2*ANI_PI;while(a<-ANI_PI)a+=2*ANI_PI;return a;}
function aniFK1(K,i){const R=ANI_RIG,M=R.M,J=K.J,p=K.P[i],o=i*12,cx=Math.cos(R.rx[i]),sx=Math.sin(R.rx[i]),cy=Math.cos(R.ry[i]),sy=Math.sin(R.ry[i]),cz=Math.cos(R.rz[i]),sz=Math.sin(R.rz[i]),s=R.sc[i];
 // R＝Ry·Rx·Rz
 const a0=(cy*cz+sy*sx*sz)*s,a1=(-cy*sz+sy*sx*cz)*s,a2=sy*cx*s,b0=cx*sz*s,b1=cx*cz*s,b2=-sx*s,c0=(-sy*cz+cy*sx*sz)*s,c1=(sy*sz+cy*sx*cz)*s,c2=cy*cx*s;
 const x=J[i*3]-(p<0?0:J[p*3])+R.tx[i],y=J[i*3+1]-(p<0?0:J[p*3+1])+R.ty[i],z=J[i*3+2]-(p<0?0:J[p*3+2])+R.tz[i];
 if(p<0){M[o]=a0;M[o+1]=a1;M[o+2]=a2;M[o+3]=x;M[o+4]=b0;M[o+5]=b1;M[o+6]=b2;M[o+7]=y;M[o+8]=c0;M[o+9]=c1;M[o+10]=c2;M[o+11]=z;R.ab[i]=R.rx[i];return;}
 const q=p*12;for(let r=0;r<3;r++){const m0=M[q+r*4],m1=M[q+r*4+1],m2=M[q+r*4+2],m3=M[q+r*4+3];M[o+r*4]=m0*a0+m1*b0+m2*c0;M[o+r*4+1]=m0*a1+m1*b1+m2*c1;M[o+r*4+2]=m0*a2+m1*b2+m2*c2;M[o+r*4+3]=m0*x+m1*y+m2*z+m3;}R.ab[i]=R.ab[p]+R.rx[i];}
/* 步態：每隻腳的相位差、著地比例。0 走（左後→左前→右後→右前）、1 小跑（對角兩隻一起）、2 跑（後腳一起蹬、前腳一起收） */
const ANI_GAIT=[{o:[0,.25,.5,.75],d:.64},{o:[0,.5,.5,0],d:.46},{o:[0,.42,.10,.54],d:.32}];
// 一隻腳：p＝這隻腳自己的相位 0～1；S＝步幅；回傳寫在 ANI_F（前後位移、抬高、離地程度、著地後半）
const ANI_F=[0,0,0,0];
function aniFoot(p,d,S,hl){const tr=S*d;if(p<d){const u=p/d;ANI_F[0]=tr*(.5-u);ANI_F[1]=0;ANI_F[2]=0;ANI_F[3]=aniSS(.72,1,u);}
 else{const u=(p-d)/(1-d),e=u*u*(3-2*u),k=tr*(1-d)/d;   // 離地、落地時的速度接得上（三次曲線＋兩端斜率）
  ANI_F[0]=-tr*.5+tr*e-k*(u-3*u*u+2*u*u*u)*(1);ANI_F[1]=hl*Math.sin(ANI_PI*Math.pow(u,.8));ANI_F[2]=Math.sin(ANI_PI*Math.pow(u,.72));ANI_F[3]=1-aniSS(0,.25,u);}}
/* q：ph 步態相位（0～1 一個循環）、g 步態、am 走路程度 0～1、S 步幅（m）、nk 脖子往下、hd 頭往下、lk 轉頭、rl 歪頭、jw 張嘴、el er 耳朵、tx tz 尾巴、br 呼吸、dy 身體高低、bp 身體前後傾、lie 趴著（腳不動）、t 時間、fw 前腳站開 */
function aniPose(K,q,out,o){const R=ANI_RIG,B=K.B,n=K.n,am=q.am||0,G=ANI_GAIT[q.g||0],ph=q.ph||0,C=K.c;R.rx.fill(0,0,n);R.ry.fill(0,0,n);R.rz.fill(0,0,n);R.tx.fill(0,0,n);R.ty.fill(0,0,n);R.tz.fill(0,0,n);R.sc.fill(1,0,n);
 const w2=4*ANI_PI*ph,w1=2*ANI_PI*ph,run=(q.g||0)===2;
 // 身體：一個循環上下兩次；大型動物左右重心轉移、肩膀和屁股輪流往前
 R.ty[B.root]=(q.dy||0)-am*C.low+am*C.bob*(run?1.8*Math.sin(w1+.6):-Math.cos(w2+.5));R.tx[B.root]=am*C.sway*Math.sin(w1+.4);R.tz[B.root]=q.dz||0;R.rx[B.root]=(q.bp||0)+(run?am*C.pitch*Math.sin(w1-1.0):0);
 R.ry[B.root]=am*C.yaw*Math.sin(w1);R.rz[B.root]=am*C.roll*Math.sin(w1+.7);
 R.rx[B.spine]=run?am*C.flex*Math.cos(w1):0;R.ry[B.spine]=-am*C.yaw*Math.sin(w1);R.rx[B.chest]=(q.cp||0)+(run?am*C.flex*Math.cos(w1):0);R.ry[B.chest]=-am*C.yaw*.6*Math.sin(w1);R.rz[B.chest]=-am*C.roll*1.4*Math.sin(w1+.7);
 {const b=1+(q.br||0);R.sc[B.spine]=b;}
 const nod=am*C.nod*Math.sin(w2+1.1),nk=(q.nk||0)+nod,lk=q.lk||0;
 R.rx[B.neck1]=nk*.56-(q.cp||0);R.ry[B.neck1]=lk*.34;R.rx[B.neck2]=nk*.44;R.ry[B.neck2]=lk*.32;R.rx[B.head]=(q.hd||0)-nod*.7;R.ry[B.head]=lk*.34;R.rz[B.head]=q.rl||0;if(q.hs)R.sc[B.head]=q.hs;
 if(B.jaw!=null)R.rx[B.jaw]=(q.jw||0);if(B.horn!=null)R.sc[B.horn]=q.hn==null?1:q.hn;
 if(B.earL!=null){R.rz[B.earL]=q.el||0;R.rz[B.earR]=-(q.er||0);R.ry[B.earL]=(q.ey||0);R.ry[B.earR]=-(q.ey||0);}
 if(B.tail1!=null){const tx=(q.tx||0),tz=(q.tz||0)+am*C.tail*Math.sin(w1);R.rx[B.tail1]=tx;R.rz[B.tail1]=tz*.5;if(B.tail2!=null){R.rx[B.tail2]=tx*(C.tc||.4);R.rz[B.tail2]=tz*.7;}if(B.tail3!=null){R.rx[B.tail3]=tx*(C.tc||.3);R.rz[B.tail3]=tz*.9;}}
 for(let i=0;i<n;i++){const s=K.names[i];if(K.leg[i])continue;aniFK1(K,i);}
 // 腳
 for(let k=0;k<K.L.length;k++){const L=K.L[k],par=K.P[L.a];
  if(q.lie){aniFK1(K,L.a);aniFK1(K,L.b);aniFK1(K,L.c);aniFK1(K,L.d);continue;}
  let p=ph+G.o[k];p-=Math.floor(p);aniFoot(p,G.d,(q.S||C.S),(L.f?C.liftF:C.liftH)*(run?1.7:1));
  const st=q.st?q.st[k]:0;let dz=ANI_F[0]*am+st*(1-am),dy=ANI_F[1]*am,sw=ANI_F[2]*am,la=ANI_F[3]*am;
  if(q.jp){dy+=q.jp[k*2+1];dz+=q.jp[k*2];sw=Math.max(sw,q.jf||0);}
  const kf=L.f?C.kf:C.kh,T0=L.y+dy,T1=L.z+dz;let D0=T0,D1=T1;
  let t3=-dz/Math.max(.2,(K.J[L.a*3+1]-L.y))*kf+sw*(L.f?C.fF:C.fH);
  if(C.plant){t3=sw*(L.f?C.fF:C.fH)+la*(L.f?C.hF:C.hH);   // 腳掌整個著地的（熊、猴）：後半腳跟先離地（以腳尖為支點）
   }
  // 解兩次：第一次照身體沒有左右擺來算，再把蹄差的一點點補回來
  for(let it=0;it<3;it++){
  const c3=Math.cos(t3),s3=Math.sin(t3),cy=D0-(L.C[0]*c3-L.C[1]*s3),cz=D1-(L.C[0]*s3+L.C[1]*c3);
  // 髖（肩）的位置：跟著身體
  const m=par*12,dx0=K.J[L.a*3]-K.J[par*3],dy0=K.J[L.a*3+1]-K.J[par*3+1],dz0=K.J[L.a*3+2]-K.J[par*3+2],ay=R.M[m+4]*dx0+R.M[m+5]*dy0+R.M[m+6]*dz0+R.M[m+7],az=R.M[m+8]*dx0+R.M[m+9]*dy0+R.M[m+10]*dz0+R.M[m+11];
  // 肩胛也會跟著前後滑一點（四腳動物的肩胛沒有跟身體用關節鎖死）
  const sy=0,sz=dz*(L.f?C.sl:C.sl*.3);const vy=cy-ay-sy,vz=cz-az-sz;let r=Math.hypot(vy,vz);const mx=(L.l1+L.l2)*.9995,mn=Math.abs(L.l1-L.l2)*1.02+1e-4;const rr=Math.min(mx,Math.max(mn,r));
  const ph0=Math.atan2(vz,vy),al=Math.acos(Math.max(-1,Math.min(1,(L.l1*L.l1+rr*rr-L.l2*L.l2)/(2*L.l1*rr)))),aU=ph0-L.sg*al,by=ay+sy+Math.cos(aU)*L.l1,bz=az+sz+Math.sin(aU)*L.l1,aF=Math.atan2(cz-bz,cy-by);
  const t1=aniWrap(aU-L.aU),t2=aniWrap(aF-L.aF),t4=C.plant?(L.f?0:0)+sw*C.toe-0*la:sw*C.toe+la*C.toe*.5;
  R.tz[L.a]=sz;R.rx[L.a]=t1-R.ab[par];aniFK1(K,L.a);R.rx[L.b]=aniWrap(t2-t1);aniFK1(K,L.b);R.rx[L.c]=aniWrap(t3-t2);aniFK1(K,L.c);R.rx[L.d]=t4-t3;aniFK1(K,L.d);
   const e=L.d*12,ey=T0-R.M[e+7],ez=T1-R.M[e+11];if(ey*ey+ez*ez<1e-6)break;D0+=ey;D1+=ez;}}
 // 寫出：骨頭矩陣 × 把關節移回原點
 const M=R.M,J=K.J;for(let i=0;i<n;i++){const a=i*12,x=J[i*3],y=J[i*3+1],z=J[i*3+2],e=o+a;for(let r=0;r<12;r+=4){const m0=M[a+r],m1=M[a+r+1],m2=M[a+r+2];out[e+r]=m0;out[e+r+1]=m1;out[e+r+2]=m2;out[e+r+3]=M[a+r+3]-m0*x-m1*y-m2*z;}}}
