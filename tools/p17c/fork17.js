/* ===== [1.7-FORK] 岔路核心（1.7 新玩法 1「跟著日文導航開」、6「錯過交流道」共用）：主線＋分支路段（開得進去的支路／出口匝道）、導流帶、出口預告標誌、轉錯後重新規劃 =====
   原因：遊戲的路只有一條中心線（s,d），岔路口另一邊的路原本只是畫出來的（開進去就判「衝出路面」或「打轉」）。
   做法：
   ・分支（FK.B）＝世界座標裡的一條帶狀區域：左右兩條邊界折線（同點數），第一段是接主線的口（開放），最後一段是盡頭（有牆）或開放。
     關卡給規格 lv.fk17，建關後換成折線：
       kind 'sd'  ＝出口匝道／車道分岔：在主線「直線段」上用 (s,d) 函式產生（dIn 內緣、dOut 外緣；主線是直線所以 (s,d) 就是直角座標，碰撞完全準）。
       kind 'ray' ＝路口支路：從路口裡的一點沿某方向的直線帶（寬 w、長 len，口部可加寬 flare 當轉角）。
       kind 'box' ＝路口方框（沒有自己的牆，補轉角）。
   ・碰撞（不能有幽靈）：關卡的 gameWall 包一層，只管分支附近的 s 範圍——在主線（|d|≤BANK）或任一分支裡＝沒有牆；
     其他地方＝牆，深度＝離最近可開區域邊界的距離，方向換成 (s,d) 的軸（wallForce 只吃 s 或 d 方向）。牆的位置都畫成看得到的東西：
     護欄、路緣石＋人行道、房子、緩衝筒；N5 掃路邊實體時，牆後面的東西本來就碰不到。
   ・路面：分支裡 surfAt＝主線路面（原本 |d|>3.1 當成路肩）；衝出路面（|d|>10）在分支裡不算；打轉判定用分支的方向（physStep 後把 roadH 換成分支方向）。
   ・畫面：分支柏油、標線、導流帶（白框＋斜紋）、護欄、路緣、盡頭的房子；原本場景裡落在分支上的東西（房子、樹、電線桿）清掉，地形壓平。
     標準畫質＝柏油＋標線＋護欄（2～3 個 draw call）；高畫質以上多房子細節（同一個網格）。
   ・API：fkWhere()（車在哪個分支、離口多遠、在不在導流帶）、fkReroute()（淡出＋小地圖＋放回岔路前）、fkBoard()（綠底白字的高速公路標誌）。
   亂數：用自己的 rng（關卡 key＋分支 id），建 THREE 物件時換掉 Math.random，不吃遊戲的亂數。 */
const FK={lv:null,w:null,B:[],G:[],grp:null,R:null,s0:1e9,s1:-1e9,where:null,frz:null,ov:null,err:0,stat:{}};
const FK_U=rng(71717);
function fkNR(f){const m=Math.random;Math.random=FK_U;try{return f();}finally{Math.random=m;}}
function fkLog(e,w){if(FK.err++<6){console.warn('[1.7-FORK]',w,e);try{__elog(e,'fork17 '+w);}catch(_){}}}
const fkOn=()=>!!(L&&FK.lv===L&&FK.w===world&&FK.B.length);
/* ---------- 幾何小工具 ---------- */
function fkH(s){return pts[clamp(Math.round(s),0,pts.length-1)].h;}
function fkSegD(px,pz,ax,az,bx,bz){const ex=bx-ax,ez=bz-az,l2=ex*ex+ez*ez||1e-9;let t=((px-ax)*ex+(pz-az)*ez)/l2;t=t<0?0:t>1?1:t;const qx=ax+ex*t,qz=az+ez*t,dx=px-qx,dz=pz-qz;return{d:Math.sqrt(dx*dx+dz*dz),qx,qz,t};}
function fkCross(ax,az,bx,bz,px,pz){return(bx-ax)*(pz-az)-(bz-az)*(px-ax);}
function fkInQuad(q,px,pz){if(px<q.x0||px>q.x1||pz<q.z0||pz>q.z1)return false;const P=q.p;let sg=0;
 for(let i=0;i<4;i++){const a=P[i],b=P[(i+1)&3];const c=fkCross(a[0],a[1],b[0],b[1],px,pz);if(Math.abs(c)<1e-9)continue;const s=c>0?1:-1;if(!sg)sg=s;else if(s!==sg)return false;}return true;}
// 最近的主線點（建關時用，暴力搜尋 hint±R）
function fkLoc(x,z,hint,R){let best=0,bd=1e18;const i0=clamp(Math.round(hint-(R||260)),0,pts.length-1),i1=clamp(Math.round(hint+(R||260)),0,pts.length-1);
 for(let i=i0;i<=i1;i++){const p=pts[i],dx=p.x-x,dz=p.z-z,d=dx*dx+dz*dz;if(d<bd){bd=d;best=i;}}return locate(x,z,best);}
/* ---------- 規格 → 分支 ---------- */
function fkMake(sp,lv){const b={id:sp.id,sp,kind:sp.kind,L:[],R:[],C:[],U:[],Q:[],cap:sp.cap!==false,wall:sp.wall||'snow',gore:null,lane:sp.lane||null,y:0,smin:1e9,smax:-1e9,h:0};
 if(sp.kind==='sd'){const st=sp.step||4,SS=[];for(let s=sp.s0;s<sp.s1-1e-6;s+=st)SS.push(s);SS.push(sp.s1);for(const k of sp.breaks||[])if(k>sp.s0&&k<sp.s1)SS.push(k);SS.sort((a,b)=>a-b);   // breaks＝邊界跳一階的地方（鼻端），要有剛好的點
  b.S=SS;for(const s2 of SS){const a=posAt(s2,sp.dOut(s2)),c=posAt(s2,sp.dIn(s2));b.L.push([a.x,a.z]);b.R.push([c.x,c.z]);}
  if(sp.gore){const G=sp.gore,P=[];for(let s=G.s0;s<=G.s1+1e-6;s+=2){const a=posAt(s,G.dB(s));P.push([a.x,a.z]);}for(let s=G.s1;s>=G.s0-1e-6;s-=2){const a=posAt(s,G.dA(s));P.push([a.x,a.z]);}b.gore={P,s0:G.s0,s1:G.s1,dA:G.dA,dB:G.dB};}
  b.y=posAt((sp.s0+sp.s1)/2,0).y;b.h=fkH(sp.s0);}
 else if(sp.kind==='ray'||sp.kind==='box'){const X=sp.X,h0=fkH(X),B0=posAt(X,0),o=gAt(B0,h0,sp.xi||0,sp.la||0),H=h0+(sp.ang||0),f=gFwd(H),l=gLeft(H),hw=sp.w/2,fl=sp.flare||0,len=sp.len,u0=sp.u0||0;
  const sec=[u0,u0+0.01];if(fl>0){sec.push(u0+fl*0.5,u0+fl);}for(let u=u0+Math.max(fl,4);u<len;u+=6)sec.push(u);sec.push(len);sec.sort((a,b)=>a-b);
  for(const u of sec){const ex=u<u0+fl?fl*(1-Math.sqrt(Math.max(0,(u-u0)/fl))):0,wl=(sp.hwL!=null?sp.hwL:hw)+ex,wr=(sp.hwR!=null?sp.hwR:hw)+ex;
   b.L.push([o.x+f[0]*u+l[0]*wl,o.z+f[1]*u+l[1]*wl]);b.R.push([o.x+f[0]*u-l[0]*wr,o.z+f[1]*u-l[1]*wr]);}
  b.y=B0.y;b.h=H;b.o=o;b.f=f;b.l=l;b.X=X;if(sp.kind==='box')b.cap=false;}
 // 中心線、累積長度、四邊形
 let u=0;for(let i=0;i<b.L.length;i++){const c=[(b.L[i][0]+b.R[i][0])/2,(b.L[i][1]+b.R[i][1])/2];if(i)u+=Math.hypot(c[0]-b.C[i-1][0],c[1]-b.C[i-1][1]);b.C.push(c);b.U.push(u);}b.len=u;
 b.HS=[];{let hp=null;const ref=sp.kind==='sd'?b.L:b.C;for(let i=0;i<ref.length-1;i++){const dx=ref[i+1][0]-ref[i][0],dz=ref[i+1][1]-ref[i][1];if(Math.hypot(dx,dz)>0.3)hp=Math.atan2(dx,dz);b.HS.push(hp);}for(let i=b.HS.length-1;i>=0;i--)if(b.HS[i]==null)b.HS[i]=i<b.HS.length-1?b.HS[i+1]:b.h;}   // 每段方向：'sd' 用外側邊界（內側在鼻端會跳一階，中心線方向不能用）
 for(let i=0;i<b.L.length-1;i++){const p=[b.L[i],b.L[i+1],b.R[i+1],b.R[i]];let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const q of p){x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);z0=Math.min(z0,q[1]);z1=Math.max(z1,q[1]);}b.Q.push({p,x0,x1,z0,z1,i});}
 // 主線 s 範圍
 const hint=sp.kind==='sd'?(sp.s0+sp.s1)/2:sp.X;for(const q of b.L.concat(b.R)){const l=fkLoc(q[0],q[1],hint,Math.max(260,b.len+80));b.smin=Math.min(b.smin,l.s);b.smax=Math.max(b.smax,l.s);}
 // 牆的邊（側邊每段、盡頭）；開口（第 0 段橫邊）不是牆；sp.noWallL／noWallR：[u0,u1] 範圍內這側不是牆（接另一個分支）
 b.E=[];const nwl=sp.noWallL||[],nwr=sp.noWallR||[],free=(arr,i)=>arr.some(r=>b.U[i]>=r[0]-1e-6&&b.U[i+1]<=r[1]+1e-6);
 for(let i=0;i<b.L.length-1;i++){if(!free(nwl,i))b.E.push([b.L[i],b.L[i+1]]);if(!free(nwr,i))b.E.push([b.R[i],b.R[i+1]]);}
 if(b.cap)b.E.push([b.L[b.L.length-1],b.R[b.R.length-1]]);
 if(sp.kind==='box')b.E=[];
 return b;}
function fkInB(b,x,z){for(const q of b.Q)if(fkInQuad(q,x,z))return q;return null;}
function fkInGore(b,x,z){const G=b.gore;if(!G)return false;const P=G.P;let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],d=P[j];if((a[1]>z)!==(d[1]>z)&&x<(d[0]-a[0])*(z-a[1])/(d[1]-a[1])+a[0])c=!c;}return c;}
// 分支中心線上的投影：u（離口的距離）、該處方向
function fkProj(b,x,z){let best=1e18,bu=0,bh=b.h;for(let i=0;i<b.C.length-1;i++){const a=b.C[i],c=b.C[i+1],r=fkSegD(x,z,a[0],a[1],c[0],c[1]);if(r.d<best){best=r.d;bu=b.U[i]+(b.U[i+1]-b.U[i])*r.t;bh=b.HS[i];}}return{u:bu,h:bh,dist:best};}
function fkNear(s){const out=FK._near;out.length=0;for(const b of FK.B)if(s>=b.smin-3&&s<=b.smax+3)out.push(b);return out;}
FK._near=[];
/* ---------- 牆：關卡 gameWall 的最外層 ---------- */
function fkMainLim(lv,s,d){return BANK;}
function fkMainKind(lv,s,d){const f=lv.fk17Kind;if(f){const k=f(s,d);if(k)return k;}return 'snow';}
/* (s,d) 在急彎附近、離中心線遠的地方會變形（1 m 的 s 在外側可能是好幾公尺），所以：
   ・locate 包一層：分支附近、主線外的點，用牛頓法把 s 修到「posAt(s,d) 剛好回到這一點」（posAt 的精確反函數）；
   ・wallForce 包一層：算牆的那一刻記下車子中心的 (s,d) 與車頭方向，fkWall 收到的車角 (s,d) 先換回車身座標 (l,w)，再用世界座標算真正的車角位置。 */
function fkKap(s){const a=pts[clamp(Math.floor(s),0,pts.length-2)],b=pts[clamp(Math.floor(s)+1,0,pts.length-1)];return b.h-a.h;}
function fkRefine(px,pz,r){let s=r.s;for(let k=0;k<5;k++){const p=sampleAt(s),sh=Math.sin(p.h),ch=Math.cos(p.h),ex=px-p.x,ez=pz-p.z,g=ex*sh+ez*ch;if(Math.abs(g)<2e-4)break;
  const d=ex*ch-ez*sh;let der=1-d*fkKap(s);if(der<0.25)der=0.25;s=clamp(s+clamp(g/der,-4,4),0,totalLen);}
 const p=sampleAt(s),d=(px-p.x)*Math.cos(p.h)-(pz-p.z)*Math.sin(p.h);return{i:p.i,s,d,h:p.h,y:p.y};}
{const _lc=locate;locate=function(px,pz,hint){const r=_lc(px,pz,hint);try{if(FK.B.length&&FK.lv===L&&FK.w===world&&Math.abs(r.d)>BANK-0.8&&r.s>=FK.s0-8&&r.s<=FK.s1+8)return fkRefine(px,pz,r);}catch(e){}return r;};}
{const _wf=wallForce;wallForce=function(c,u,v,r,dpsi,loc,dt){if(c===sim&&fkOn()&&loc&&loc.s>=FK.s0-12&&loc.s<=FK.s1+12){FK.wc={ls:loc.s,ld:loc.d,cs:Math.cos(dpsi),sn:Math.sin(dpsi),x:c.x,z:c.z,sp:Math.sin(c.psi),cp:Math.cos(c.psi),hc:c.psi-dpsi};
   try{return _wf.apply(this,arguments);}finally{FK.wc=null;}}return _wf.apply(this,arguments);};}
function fkWall(s,d){const lv=L;if(!fkOn()||s<FK.s0-3||s>FK.s1+3)return undefined;const near=fkNear(s);if(!near.length)return undefined;
 if(lv.hw&&d<0)return undefined;   // 高速公路右側＝中央分隔島（原本的 gameWall）
 let x,z,h,dd=d,ss=s;const W=FK.wc;
 if(W){const ds=s-W.ls,dl=d-W.ld,l=ds*W.cs+dl*W.sn,w=-ds*W.sn+dl*W.cs;x=W.x+l*W.sp+w*W.cp;z=W.z+l*W.cp-w*W.sp;h=W.hc;const q=fkRefine(x,z,{s});dd=q.d;ss=q.s;}
 else{const P=posAt(s,d);x=P.x;z=P.z;h=P.h;}
 const ad=Math.abs(dd),lim=fkMainLim(lv,ss,dd);if(ad<=lim)return false;
 for(const b of near)if(fkInB(b,x,z)){const H=b.sp.holes;if(H)for(const q of H){if(ss>q[0]&&ss<q[1]&&dd>q[2]&&dd<q[3]){const e=[ss-q[0],q[1]-ss,dd-q[2],q[3]-dd],m=Math.min(...e),k=e.indexOf(m);WA.ax=k<2?1:0;WA.sgn=k===0||k===2?1:-1;WA.p=Math.max(1e-4,m);WA.kind=q[4]||'rail';return true;}}return false;}
 let best=ad-lim,ax=0,sgn=dd>0?1:-1,kind=fkMainKind(lv,ss,dd);
 for(const b of near){for(const e of b.E){const a=e[0],c=e[1];const r=fkSegD(x,z,a[0],a[1],c[0],c[1]);if(r.d>=best)continue;
   let nx=x-r.qx,nz=z-r.qz;const nl=Math.hypot(nx,nz);if(nl<1e-6)continue;nx/=nl;nz/=nl;const cs=nx*Math.sin(h)+nz*Math.cos(h),cd=nx*Math.cos(h)-nz*Math.sin(h);
   if(Math.abs(cd)>=Math.abs(cs)){best=r.d;ax=0;sgn=cd>0?1:-1;}else{best=r.d;ax=1;sgn=cs>0?1:-1;}kind=b.wall;}}
 WA.ax=ax;WA.sgn=sgn;WA.p=Math.max(1e-4,best);WA.kind=kind;return true;}
function fkWrapWall(lv){if(lv.gameWall&&lv.gameWall._fk17)return;const base=lv.gameWall;const w=function(s,d){const r=fkWall(s,d);if(r!==undefined)return r;return base?base(s,d):null;};w._fk17=true;w._base=base;lv.gameWall=w;}
// 路面：分支裡＝主線的路面
{const _sa=surfAt;surfAt=function(s,d){if(Math.abs(d)>EDGE+0.1&&fkOn()&&s>=FK.s0-3&&s<=FK.s1+3&&!(L.hw&&d<0)){const P=posAt(s,d);for(const b of fkNear(s))if(fkInB(b,P.x,P.z))return L.surf(s);}return _sa(s,d);};}
// 衝出路面：在分支裡不算
{const _oo=openOff;openOff=function(c){if(fkOn()&&c===sim&&c.s>=FK.s0-6&&c.s<=FK.s1+6){const W=fkWhere();if(W.b&&W.out)return false;}return _oo(c);};}
// 打轉判定（runTick 用 c.roadH）：在主線外的分支裡，roadH 換成分支方向
{const _ps=physStep;physStep=function(dt,inp){_ps(dt,inp);try{if(!fkOn())return;const c=sim;if(Math.abs(c.d)<=BANK-0.2||c.s<FK.s0-3||c.s>FK.s1+3)return;
  for(const b of fkNear(c.s))if(fkInB(b,c.x,c.z)){const pr=fkProj(b,c.x,c.z);if(b.kind!=='box')c.roadH=pr.h;return;}}catch(e){fkLog(e,'phys');}};}
{const _hc=hitCheck;hitCheck=function(){const r=_hc();if(r==='crash'&&fkOn()&&FK.where&&FK.where.b&&FK.where.out&&!sim.crashKind&&!(sim.stuckT>STUCK_FAIL))return null;return r;};}
/* ---------- 車在哪裡（每幀一次） ---------- */
function fkWhere(){const c=sim,W={b:null,u:0,out:false,gore:null,h:0,dist:0};if(!fkOn()){FK.where=W;return W;}
 W.out=Math.abs(c.d)>BANK;if(c.s>=FK.s0-3&&c.s<=FK.s1+3){for(const b of fkNear(c.s)){if(b.gore&&!W.gore&&fkInGore(b,c.x,c.z))W.gore=b;if(!W.b&&b.kind!=='box'&&fkInB(b,c.x,c.z)){const pr=fkProj(b,c.x,c.z);W.b=b;W.u=pr.u;W.h=pr.h;W.dist=pr.dist;}}}
 FK.where=W;return W;}
/* ---------- 建關 ---------- */
function fkMats(){if(FK.M)return FK.M;const M={};
 M.asph=new THREE.MeshLambertMaterial({color:0x5f646a});M.asph.userData.shared=true;
 M.mark=new THREE.MeshBasicMaterial({color:0xeef0f2,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});M.mark.userData.shared=true;
 M.yel=new THREE.MeshBasicMaterial({color:0xf0b800,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});M.yel.userData.shared=true;
 M.rail=new THREE.MeshLambertMaterial({color:0xe8ebee});M.rail.userData.shared=true;
 M.post=new THREE.MeshLambertMaterial({color:0xb9bec3});M.post.userData.shared=true;
 M.curb=new THREE.MeshLambertMaterial({color:0xb9b7b0});M.curb.userData.shared=true;
 M.walk=new THREE.MeshLambertMaterial({color:0xa9a59c});M.walk.userData.shared=true;
 M.grass=new THREE.MeshLambertMaterial({color:0x5d7f45});M.grass.userData.shared=true;
 M.vc=new THREE.MeshLambertMaterial({vertexColors:true});M.vc.userData.shared=true;
 M.vc2=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});M.vc2.userData.shared=true;
 return FK.M=M;}
// 一般的緩衝：頂點、索引、法線向上
function fkBuf(){return{P:[],I:[],C:[]};}
// 平面三角形：一律讓正面朝上（從上往下看是逆時針），不然會被背面剔除看不到
function fkTri(B,a,b,c,y,col){const n=B.P.length/3;const cr=(b[1]-a[1])*(c[0]-a[0])-(b[0]-a[0])*(c[1]-a[1]);if(cr<0){const t=b;b=c;c=t;}
 for(const q of[a,b,c])B.P.push(q[0],q[2]!=null?q[2]:y,q[1]);if(col)for(let k=0;k<3;k++)B.C.push(col[0],col[1],col[2]);B.I.push(n,n+1,n+2);}
function fkQuadF(B,a,b,c,d,y,col){fkTri(B,a,b,c,y,col);fkTri(B,a,c,d,y,col);}
function fkGeo(B,vc){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(B.P,3));if(vc&&B.C.length)g.setAttribute('color',new THREE.Float32BufferAttribute(B.C,3));g.setIndex(B.I);g.computeVertexNormals();
 const N=g.attributes.normal;for(let i=0;i<N.count;i++)if(N.getY(i)<0)N.setXYZ(i,-N.getX(i),-N.getY(i),-N.getZ(i));g.computeBoundingSphere();return g;}
// 立體盒（世界座標，方向 h）加到頂點色緩衝
function fkBox(B,cx,cz,y0,y1,h,hl,hw,col){const f=gFwd(h),l=gLeft(h),P=[];for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]])P.push([cx+f[0]*hl*a+l[0]*hw*b,cz+f[1]*hl*a+l[1]*hw*b]);
 const n0=B.P.length/3;for(const y of[y0,y1])for(const p of P)B.P.push(p[0],y,p[1]);for(let k=0;k<8;k++)B.C.push(col[0],col[1],col[2]);
 const F=[[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7],[4,5,6,7]],V=i=>[B.P[(n0+i)*3],B.P[(n0+i)*3+1],B.P[(n0+i)*3+2]],cy=(y0+y1)/2;
 for(const q of F){const a=V(q[0]),b=V(q[1]),c=V(q[2]),d=V(q[3]);const e1=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],e2=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],nn=[e1[1]*e2[2]-e1[2]*e2[1],e1[2]*e2[0]-e1[0]*e2[2],e1[0]*e2[1]-e1[1]*e2[0]];
  const fc=[(a[0]+b[0]+c[0]+d[0])/4-cx,(a[1]+b[1]+c[1]+d[1])/4-cy,(a[2]+b[2]+c[2]+d[2])/4-cz],out=nn[0]*fc[0]+nn[1]*fc[1]+nn[2]*fc[2]>=0;
  if(out)B.I.push(n0+q[0],n0+q[1],n0+q[2],n0+q[0],n0+q[2],n0+q[3]);else B.I.push(n0+q[0],n0+q[2],n0+q[1],n0+q[0],n0+q[3],n0+q[2]);}}
// 沿折線的帶子（標線、路緣、人行道）：pts 世界 [x,z]，左右偏移 o0..o1（正＝前進方向左邊），y
function fkStrip(B,P,o0,o1,y,dash,col){let acc=0;for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],dx=b[0]-a[0],dz=b[1]-a[1],L0=Math.hypot(dx,dz);if(L0<1e-4)continue;const lx=dz/L0,lz=-dx/L0;
  const seg=(t0,t1)=>{const ax=a[0]+dx*t0,az=a[1]+dz*t0,bx=a[0]+dx*t1,bz=a[1]+dz*t1;fkQuadF(B,[ax+lx*o0,az+lz*o0],[bx+lx*o0,bz+lz*o0],[bx+lx*o1,bz+lz*o1],[ax+lx*o1,az+lz*o1],y,col);};
  if(!dash){seg(0,1);continue;}const[on,off]=dash;let t=0;while(t<L0){const ph=acc%(on+off);if(ph<on){const e=Math.min(L0,t+(on-ph));seg(t/L0,e/L0);acc+=e-t;t=e;}else{const e=Math.min(L0,t+(on+off-ph));acc+=e-t;t=e;}}}}
// 左右各偏移的折線（多邊形邊界 → 邊線）
function fkOff(P,o){const out=[];for(let i=0;i<P.length;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],L0=Math.hypot(dx,dz)||1;out.push([P[i][0]+dz/L0*o,P[i][1]-dx/L0*o]);}return out;}
// 護欄（白色波形梁＋柱）：沿折線，世界 [x,z]，y
function fkRail(B,P,y,col,colP){const yb=y+0.6,yt=y+0.95;let acc=0;for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],dx=b[0]-a[0],dz=b[1]-a[1],L0=Math.hypot(dx,dz);if(L0<1e-4)continue;const lx=dz/L0*0.03,lz=-dx/L0*0.03;
  const n0=B.P.length/3;B.P.push(a[0]+lx,yb,a[1]+lz,b[0]+lx,yb,b[1]+lz,b[0]+lx,yt,b[1]+lz,a[0]+lx,yt,a[1]+lz,a[0]-lx,yb,a[1]-lz,b[0]-lx,yb,b[1]-lz,b[0]-lx,yt,b[1]-lz,a[0]-lx,yt,a[1]-lz);
  for(let k=0;k<8;k++)B.C.push(col[0],col[1],col[2]);B.I.push(n0,n0+1,n0+2,n0,n0+2,n0+3,n0+5,n0+4,n0+7,n0+5,n0+7,n0+6,n0+3,n0+2,n0+6,n0+3,n0+6,n0+7);
  for(let t=(4-acc%4)%4;t<=L0;t+=4){const px=a[0]+dx*t/L0,pz=a[1]+dz*t/L0;fkBox(B,px,pz,y,y+0.85,Math.atan2(dx,dz),0.06,0.06,colP);}acc+=L0;}}
// 斑馬紋（導流帶）：多邊形 P（世界 [x,z]）內，方向 h 的斜線
function fkZebra(B,b,y,col){const G=b.gore;if(!G)return;const sp=b.sp.gore,step=sp.step||4,ang=sp.ang||0.7;
 for(let s=G.s0+step*0.5;s<G.s1;s+=step){const dA=G.dA(s),dB=G.dB(s);if(dB-dA<0.5)continue;
  // 一條斜紋：從內緣 (s,dA) 斜到外緣 (s+Δ,dB)，寬 0.45 m（沿 s）
  const dd=dB-dA,ds=dd*Math.tan(ang),w=0.45,c=[[s,dA+0.15],[s+ds,dB-0.15]];if(c[1][0]>G.s1)continue;
  const p0=posAt(c[0][0],c[0][1]),p1=posAt(c[1][0],c[1][1]),p2=posAt(c[1][0]+w,c[1][1]),p3=posAt(c[0][0]+w,c[0][1]);fkQuadF(B,[p0.x,p0.z],[p1.x,p1.z],[p2.x,p2.z],[p3.x,p3.z],y,col);}
 // 白框
 const A=[],Bd=[];for(let s=G.s0;s<=G.s1+1e-6;s+=2){const a=posAt(s,G.dA(s)+0.1),bb=posAt(s,G.dB(s)-0.1);A.push([a.x,a.z]);Bd.push([bb.x,bb.z]);}
 fkStrip(B,A,0.1,-0.1,y,null,col);fkStrip(B,Bd,0.1,-0.1,y,null,col);}
// 柏油：每一段 4 個點；sp.drawIn(s)＝畫面從哪裡開始（主線那一側不用重複鋪）
function fkAsph(A,b,y){const c=SURF.dry.c,sd=b.kind==='sd';for(let i=0;i<b.L.length-1;i++){const Ls=[b.L[i],b.L[i+1]],Rs=[b.R[i],b.R[i+1]],n0=A.P.length/3;
  for(let k=0;k<2;k++){let l=Ls[k],r=Rs[k],ul,ur,v;if(sd){const s=b.S[i+k],di=Math.max(b.sp.dIn(s),b.sp.drawIn!=null?b.sp.drawIn:-1e9),q=posAt(s,di);r=[q.x,q.z];ul=b.sp.dOut(s)/4;ur=di/4;v=s/4;}
    else{const w=Math.hypot(l[0]-r[0],l[1]-r[1]);ul=w/8;ur=-w/8;v=b.U[i+k]/4;}
    A.P.push(l[0],y,l[1],r[0],y,r[1]);A.U.push(ul,v,ur,v);for(let m=0;m<2;m++)A.C.push(c[0]*.985,c[1]*.985,c[2]*.985);}
  // 朝上：左前 → 左後 → 右後（前進方向左邊是 +d）
  A.I.push(n0,n0+1,n0+2,n0+1,n0+3,n0+2);}}
function fkAsphGeo(A){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(A.P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(A.U,2));g.setAttribute('color',new THREE.Float32BufferAttribute(A.C,3));
 const P=A.P,I=A.I;for(let k=0;k<I.length;k+=3){const a=I[k]*3,b=I[k+1]*3,c=I[k+2]*3;const ny=(P[b+2]-P[a+2])*(P[c]-P[a])-(P[b]-P[a])*(P[c+2]-P[a+2]);if(ny<0){const t=I[k+1];I[k+1]=I[k+2];I[k+2]=t;}}
 const N=new Float32Array(P.length);for(let i=1;i<N.length;i+=3)N[i]=1;g.setIndex(I);g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.computeBoundingSphere();return g;}
/* ---------- 綠底白字的高速公路標誌（canvas）：lines＝[{t,sz,x?,y?,align?,col?}]、arrow ---------- */
const FK_TEX={};
function fkBoardTex(key,w,h,draw){if(FK_TEX[key])return FK_TEX[key];const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');draw(g,w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;return FK_TEX[key]=t;}
function fkSignGreen(g,w,h,bg){const r=Math.min(w,h)*0.06;g.fillStyle='#ffffff';g.beginPath();g.moveTo(r,0);g.arcTo(w,0,w,h,r);g.arcTo(w,h,0,h,r);g.arcTo(0,h,0,0,r);g.arcTo(0,0,w,0,r);g.fill();
 g.fillStyle=bg||'#0a7a48';const m=Math.min(w,h)*0.03;g.beginPath();g.moveTo(r+m,m);g.arcTo(w-m,m,w-m,h-m,r);g.arcTo(w-m,h-m,m,h-m,r);g.arcTo(m,h-m,m,m,r);g.arcTo(m,m,w-m,m,r);g.fill();}
function fkTxt(g,t,x,y,sz,mw,col,al,wt){g.fillStyle=col||'#fff';g.textAlign=al||'center';g.textBaseline='middle';let f=sz;g.font=(wt||'700')+' '+f+'px '+GSIGN_FONT;while(g.measureText(t).width>mw&&f>10){f-=2;g.font=(wt||'700')+' '+f+'px '+GSIGN_FONT;}g.fillText(t,x,y);}
// 標誌板＋支柱（放在路邊 d 處，面向來車）；opt.B（頂點色緩衝）＝支柱與背板併進去（少 draw call）
function fkBoard(grp,tex,s,d,wid,hgt,y0,opt){opt=opt||{};const p=posAt(s,d),h=p.h,f=gFwd(h),l=gLeft(h),G=[0.66,0.68,0.7];const pl=new THREE.Mesh(new THREE.PlaneGeometry(wid,hgt),new THREE.MeshLambertMaterial({map:tex,side:THREE.FrontSide}));
 pl.position.set(p.x,p.y+y0+hgt/2,p.z);pl.rotation.y=h+Math.PI;pl.userData.fk17=1;grp.add(pl);
 if(opt.B){fkBox(opt.B,p.x+f[0]*0.035,p.z+f[1]*0.035,p.y+y0,p.y+y0+hgt,h,0.02,wid/2,G);if(!opt.noPost)for(const o of(opt.posts||[-wid*0.32,wid*0.32]))fkBox(opt.B,p.x+l[0]*o+f[0]*0.1,p.z+l[1]*o+f[1]*0.1,p.y,p.y+y0+hgt*0.9,h,0.065,0.065,G);return pl;}
 const back=new THREE.Mesh(new THREE.PlaneGeometry(wid,hgt),FK.M.post);back.position.copy(pl.position);back.rotation.y=h;back.position.x+=f[0]*0.03;back.position.z+=f[1]*0.03;grp.add(back);
 if(!opt.noPost){for(const o of(opt.posts||[-wid*0.32,wid*0.32])){const q=new THREE.Mesh(new THREE.CylinderGeometry(0.07,0.07,y0+hgt,8),FK.M.post);q.position.set(p.x+l[0]*o+f[0]*0.08,p.y+(y0+hgt)/2,p.z+l[1]*o+f[1]*0.08);grp.add(q);}}
 return pl;}
// 門架（跨車道的標誌）；B＝柱子、橫梁、背板併進頂點色緩衝
function fkGantry(grp,s,dL,dR,y,tex,wid,hgt,dC,B){const p0=posAt(s,dL),p1=posAt(s,dR),h=p0.h,f=gFwd(h),G=[0.66,0.68,0.7];const c=posAt(s,dC!=null?dC:(dL+dR)/2),m=posAt(s,(dL+dR)/2);
 const pl=new THREE.Mesh(new THREE.PlaneGeometry(wid,hgt),new THREE.MeshLambertMaterial({map:tex}));pl.position.set(c.x,c.y+y-hgt/2+0.4,c.z);pl.rotation.y=h+Math.PI;pl.userData.fk17=1;grp.add(pl);
 if(B){for(const p of[p0,p1])fkBox(B,p.x,p.z,p.y,p.y+y+0.6,h,0.17,0.17,G);fkBox(B,m.x,m.z,m.y+y+0.3,m.y+y+0.6,h,0.15,Math.abs(dL-dR)/2,G);fkBox(B,c.x+f[0]*0.05,c.z+f[1]*0.05,c.y+y-hgt+0.4,c.y+y+0.4,h,0.025,wid/2,G);return pl;}
 for(const p of[p0,p1]){const q=new THREE.Mesh(new THREE.CylinderGeometry(0.16,0.18,y+0.6,10),FK.M.post);q.position.set(p.x,p.y+(y+0.6)/2,p.z);grp.add(q);}
 const bm=new THREE.Mesh(new THREE.BoxGeometry(Math.abs(dL-dR),0.3,0.3),FK.M.post);bm.position.set(m.x,m.y+y+0.45,m.z);bm.rotation.y=h+Math.PI/2;bm.rotation.order='YXZ';grp.add(bm);
 const bk=new THREE.Mesh(new THREE.PlaneGeometry(wid,hgt),FK.M.post);bk.position.copy(pl.position);bk.rotation.y=h;bk.position.x+=f[0]*0.04;bk.position.z+=f[1]*0.04;grp.add(bk);return pl;}
/* ---------- 清場：原本場景裡落在分支上的東西 ---------- */
function fkClearTest(x,z,m){if(x<FK.bx0||x>FK.bx1||z<FK.bz0||z>FK.bz1)return false;const lv=FK.lv;if(lv&&lv.fk17Keep&&lv.fk17Keep(x,z))return false;
 const hit=fkClearTest0(x,z,m);if(!hit)return false;const l=fkLoc(x,z,hit.hint,hit.r);if(Math.abs(l.d)<=BANK+0.4&&l.s>0&&l.s<totalLen)return false;return true;}
function fkClearTest0(x,z,m){for(const b of FK.B){if(x<b.bx0-m||x>b.bx1+m||z<b.bz0-m||z>b.bz1+m)continue;const hint=b.kind==='sd'?(b.sp.s0+b.sp.s1)/2:b.X,r=Math.max(260,b.len+80);if(fkInB(b,x,z))return{hint,r};if(m>0){for(const e of b.E.concat([[b.L[0],b.R[0]]])){if(fkSegD(x,z,e[0][0],e[0][1],e[1][0],e[1][1]).d<m)return{hint,r};}}}
 for(const c of FK.clr)if(Math.hypot(x-c.x,z-c.z)<c.r+m)return{hint:c.s||0,r:400};return null;}
function fkClearWorld(){if(!world)return 0;const M=new THREE.Matrix4(),P=new THREE.Vector3(),own=FK.grp,wins=new Map(),cvF=FK.lv&&FK.lv.fk17CarveF;let n=0;for(const w of VIS2.win)wins.set(w.o,w);world.updateMatrixWorld(true);
 const walk=o=>{if(o===own||(o.userData&&(o.userData.fk17||o.userData.dims)))return;
  if(o.isInstancedMesh){if(o.material===MAT.terrain)return;let ch=false;const w=wins.get(o),A=[o.instanceMatrix.array];if(w)A.push(w.MS);   // VIS2.win：視窗化的 instance 每 10 m 會從副本 MS 整批搬回來，副本也要清
   for(const arr of A)for(let i=0;i<arr.length;i+=16){if(arr[i]===0&&arr[i+5]===0&&arr[i+10]===0)continue;P.set(arr[i+12],arr[i+13],arr[i+14]).applyMatrix4(o.matrixWorld);if(P.x<FK.bx0||P.x>FK.bx1||P.z<FK.bz0||P.z>FK.bz1)continue;
     const sc=Math.max(Math.hypot(arr[i],arr[i+1],arr[i+2]),Math.hypot(arr[i+8],arr[i+9],arr[i+10]));if(fkClearTest(P.x,P.z,Math.min(6,1.2+sc*0.5))||(cvF&&cvF(P.x,P.z,0))){for(let k=0;k<12;k++)arr[i+k]=0;ch=true;n++;}}
   if(ch)o.instanceMatrix.needsUpdate=true;}
  else if((o.isMesh||o.isSprite)&&o.geometry){const g=o.geometry;if(!g.boundingSphere)g.computeBoundingSphere();const bs=g.boundingSphere;if(bs&&bs.radius<9&&o.material!==MAT.terrain&&o.material!==MAT.road&&o.material!==MAT.mark){P.copy(bs.center).applyMatrix4(o.matrixWorld);if(fkClearTest(P.x,P.z,Math.min(4,bs.radius*0.6))){o.visible=false;n++;}}}
  for(const ch of o.children)walk(ch);};
 walk(world);FK.stat.clr=(FK.stat.clr||0)+n;try{fkCarve();}catch(e){fkLog(e,'carve');}return n;}
/* 合併成一大塊的網格（主線邊線、路肩、人行道、聚落…）不能整個藏：落在分支上的三角形收掉（索引或頂點收成一點）。每個幾何只做一次 */
const FK_CV=new WeakSet();
function fkCarve(){const V=new THREE.Vector3(),own=FK.grp,skipM=new Set([MAT.terrain,MAT.road,MAT.roadGloss,MAT.roadWet].filter(Boolean));let nT=0;const box=new THREE.Box3(),cvF=FK.lv&&FK.lv.fk17CarveF;   // cvF(x,z)＝分支旁邊也要收掉的範圍（只剩半棵的灌木會變成飄在空中的葉子）

 const inB=(x,z)=>{for(const b of FK.B){if(x<b.bx0||x>b.bx1||z<b.bz0||z>b.bz1)continue;if(fkInB(b,x,z))return b;}return null;};
 world.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||!o.visible||!o.geometry||FK_CV.has(o.geometry)||skipM.has(o.material))return;let p=o;while(p){if(p===own||(p.userData&&(p.userData.fk17||p.userData.dims)))return;p=p.parent;}
  const g=o.geometry,A=g.attributes.position;if(!A||(g.userData&&g.userData.shared))return;if(!g.boundingBox)g.computeBoundingBox();box.copy(g.boundingBox).applyMatrix4(o.matrixWorld);if(box.max.x<FK.bx0||box.min.x>FK.bx1||box.max.z<FK.bz0||box.min.z>FK.bz1)return;
  const I=g.index,n=I?I.count/3:A.count/3;if(n<12)return;FK_CV.add(g);const e=o.matrixWorld.elements,X=[0,0,0],Y=[0,0,0],Z=[0,0,0];let k=0,hint=0,lift=false;const m0=Array.isArray(o.material)?o.material[0]:o.material,mark=m0===MAT.mark||(m0&&m0.type==='MeshBasicMaterial'&&box.max.y-box.min.y<0.6);
  for(let t=0;t<n;t++){for(let q=0;q<3;q++){const v=I?I.getX(t*3+q):t*3+q;V.fromBufferAttribute(A,v);X[q]=e[0]*V.x+e[4]*V.y+e[8]*V.z+e[12];Y[q]=e[1]*V.x+e[5]*V.y+e[9]*V.z+e[13];Z[q]=e[2]*V.x+e[6]*V.y+e[10]*V.z+e[14];}
   const cx=(X[0]+X[1]+X[2])/3,cz=(Z[0]+Z[1]+Z[2])/3,b=inB(cx,cz);if(!b){if(cvF&&cvF(cx,cz,Math.max(Y[0],Y[1],Y[2])-FK.B[0].y)&&Math.max(Y[0],Y[1],Y[2])>FK.B[0].y+0.12&&Math.max(...X)-Math.min(...X)<14&&Math.max(...Z)-Math.min(...Z)<14){if(I){const a=I.getX(t*3);I.setX(t*3+1,a);I.setX(t*3+2,a);}else{for(const q of[1,2])A.setXYZ(t*3+q,A.getX(t*3),A.getY(t*3),A.getZ(t*3));}k++;}continue;}if(Math.max(Y[0],Y[1],Y[2])<b.y+0.02)continue;   // 在柏油下面的（底面）不用管
   if(Math.max(...X)-Math.min(...X)>40||Math.max(...Z)-Math.min(...Z)>40)continue;
   const l=locate(cx,cz,hint);hint=l.i;const far=fkLoc(cx,cz,b.kind==='sd'?(b.sp.s0+b.sp.s1)/2:b.X,Math.max(260,b.len+80));if(Math.abs(far.d)<(mark?2.85:BANK-0.15)){if(mark&&b.kind==='ray'){for(let q=0;q<3;q++)if(Y[q]<b.y+0.044){const v=I?I.getX(t*3+q):t*3+q;A.setY(v,A.getY(v)+b.y+0.046-Y[q]);lift=true;}}continue;}   // 主線的標線留著，抬到分支柏油上面（不然會被蓋掉一截一截的）
   if(I){const a=I.getX(t*3);I.setX(t*3+1,a);I.setX(t*3+2,a);}else{for(const q of[1,2])A.setXYZ(t*3+q,A.getX(t*3),A.getY(t*3),A.getZ(t*3));}k++;}
  if(lift)A.needsUpdate=true;if(k){if(I)I.needsUpdate=true;else A.needsUpdate=true;nT+=k;}});FK.stat.carve=(FK.stat.carve||0)+nT;}
// 主線路肩（|d|≥3，比車道高 4 cm、顏色淺）：在分支口的地方降到車道高度、改成柏油色，接起來才是一整片路
function fkShoulder(){const c=SURF.dry.c;let n=0;const seen=new Set();world.traverse(o=>{if(!o.isMesh||!(o.material===MAT.road||o.material===MAT.roadGloss||o.material===MAT.roadWet)||o.parent===FK.grp)return;const A=o.geometry.attributes.position,C=o.geometry.attributes.color;if(!A||!C||seen.has(A))return;seen.add(A);let ch=false;
  for(let i=0;i<A.count;i++){const x=A.getX(i),z=A.getZ(i);let b=null;for(const q of FK.B)if(x>=q.bx0&&x<=q.bx1&&z>=q.bz0&&z<=q.bz1&&fkInB(q,x,z)){b=q;break;}if(!b)continue;if(A.getY(i)<b.y+0.045&&C.getX(i)<0.5)continue;A.setY(i,b.y+0.02);C.setXYZ(i,c[0],c[1],c[2]);ch=true;n++;}
  if(ch){A.needsUpdate=true;C.needsUpdate=true;}});FK.stat.sho=n;}
// 地形壓平（分支底下）：MAT.terrain 的網格頂點落在分支（含 1.5 m 邊）裡 → 高度＝路面 −0.06
// 共用頂點緩衝的分塊網格（splitGrid）：法線要用全部分塊的三角形一起算（computeVertexNormals 只算自己那塊，會把別塊的法線清成 0 → 變黑）
function fkNormals(A,geos){const N=geos[0].attributes.normal;if(!N)return;const P=A.array,Na=N.array;Na.fill(0);const e1=[0,0,0],e2=[0,0,0];
 for(const g of geos){const I=g.index;if(!I)continue;const ix=I.array;for(let k=0;k<ix.length;k+=3){const a=ix[k]*3,b=ix[k+1]*3,c=ix[k+2]*3;
   e1[0]=P[b]-P[a];e1[1]=P[b+1]-P[a+1];e1[2]=P[b+2]-P[a+2];e2[0]=P[c]-P[a];e2[1]=P[c+1]-P[a+1];e2[2]=P[c+2]-P[a+2];
   const nx=e1[1]*e2[2]-e1[2]*e2[1],ny=e1[2]*e2[0]-e1[0]*e2[2],nz=e1[0]*e2[1]-e1[1]*e2[0];for(const v of[a,b,c]){Na[v]+=nx;Na[v+1]+=ny;Na[v+2]+=nz;}}}
 for(let i=0;i<Na.length;i+=3){const l=Math.hypot(Na[i],Na[i+1],Na[i+2]);if(l>1e-12){Na[i]/=l;Na[i+1]/=l;Na[i+2]/=l;}else Na[i+1]=1;}N.needsUpdate=true;}
function fkFlatten(){if(!world)return;let n=0;const seen=new Set(),lv=FK.lv,pf=lv&&lv.fk17Flat,share=new Map();world.traverse(o=>{if(o.isMesh&&o.material===MAT.terrain&&o.geometry&&o.geometry.attributes.position){const A=o.geometry.attributes.position;let a=share.get(A);if(!a)share.set(A,a=[]);a.push(o.geometry);}});
 world.traverse(o=>{if(!o.isMesh||o.material!==MAT.terrain||!o.geometry)return;const A=o.geometry.attributes.position;if(!A||seen.has(A))return;seen.add(A);
  let ch=false,hint=0;for(let i=0;i<A.count;i++){const x=A.getX(i),z=A.getZ(i);let hit=null;for(const b of FK.B){if(x<b.bx0-2||x>b.bx1+2||z<b.bz0-2||z>b.bz1+2)continue;if(fkInB(b,x,z)){hit=b;break;}for(const e of b.E){if(fkSegD(x,z,e[0][0],e[0][1],e[1][0],e[1][1]).d<1.6){hit=b;break;}}if(hit)break;}
   let y=hit?hit.y-0.08:null;if(!hit&&pf&&x>=FK.bx0&&x<=FK.bx1&&z>=FK.bz0&&z<=FK.bz1){const l=locate(x,z,hint);hint=l.i;const r=pf(l.s,l.d);if(r!=null)y=l.y+r;}
   if(y!=null&&A.getY(i)>y){A.setY(i,y);ch=true;n++;}}
  if(ch){A.needsUpdate=true;fkNormals(A,share.get(A)||[o.geometry]);}});FK.stat.flat=n;}
// 分支幾何（只要 pts）：建關一開始就要（種樹、市區房子要避開分支），所以和畫面分開；同一份 pts 只做一次
function fkPrepare(lv){if(!lv||!lv.fk17||lv.pad||lv.quiz||!pts||pts.length<4){return false;}if(FK.pts===pts&&FK.lvP===lv)return true;
 FK.lv=null;FK.w=null;FK.B=[];FK.G=[];FK.clr=[];FK.grp=null;FK.s0=1e9;FK.s1=-1e9;FK.where=null;FK.stat={};FK.pts=pts;FK.lvP=lv;
 fkMats();for(const sp of lv.fk17){const b=fkMake(sp,lv);let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const q of b.L.concat(b.R)){x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);z0=Math.min(z0,q[1]);z1=Math.max(z1,q[1]);}Object.assign(b,{bx0:x0,bx1:x1,bz0:z0,bz1:z1});FK.B.push(b);FK.s0=Math.min(FK.s0,b.smin);FK.s1=Math.max(FK.s1,b.smax);}
 FK.bx0=Math.min(...FK.B.map(b=>b.bx0))-40;FK.bx1=Math.max(...FK.B.map(b=>b.bx1))+40;FK.bz0=Math.min(...FK.B.map(b=>b.bz0))-40;FK.bz1=Math.max(...FK.B.map(b=>b.bz1))+40;
 for(const c of lv.fk17Clr||[]){const p=posAt(c.s,c.d);FK.clr.push({x:p.x,z:p.z,r:c.r,s:c.s});}   // 額外清場（看板前的樹）
 FK.lv=lv;FK.w=world;fkWrapWall(lv);return true;}
function fkBuild(lv){if(!lv||!lv.fk17||!world||lv.pad||lv.quiz){FK.lv=null;FK.w=null;FK.B=[];FK.pts=null;return;}const t0=performance.now();
 if(!fkPrepare(lv))return;FK.lv=lv;FK.w=world;fkWrapWall(lv);
 const grp=new THREE.Group();grp.userData.fk17=1;grp.userData.g8=true;world.add(grp);FK.grp=grp;
 fkNR(()=>{const M=FK.M,As={P:[],U:[],C:[],I:[]},Mk=fkBuf(),Ye=fkBuf(),Rl=fkBuf(),Cb=fkBuf();
  for(const b of FK.B){const y=b.y+0.035,sp=b.sp;
   // 柏油：遊戲的 MAT.road（同一張貼圖、同樣的 uv 比例），跟主線接得起來
   fkAsph(As,b,y);
   // 標線
   if(sp.marks)sp.marks(b,{As,Mk,Ye,Rl,Cb,y});
   if(b.gore)fkZebra(Mk,b,y+0.008);
   // 護欄（kind 'sd' 的牆）
   if(sp.rails)for(const r of sp.rails(b))fkRail(Rl,r,b.y,[0.91,0.92,0.93],[0.72,0.74,0.76]);
  }
  if(lv.fk17Extra)lv.fk17Extra({As,Mk,Ye,Rl,Cb,grp,y:0});
  const add=(B,m,vc,nm)=>{if(!B.I.length)return null;const me=new THREE.Mesh(fkGeo(B,vc),m);me.userData.fk17=1;me.name=nm;me.receiveShadow=true;grp.add(me);return me;};
  {const me=new THREE.Mesh(fkAsphGeo(As),MAT.road);me.userData.fk17=1;me.name='fkAsph';me.receiveShadow=true;grp.add(me);}const mk=add(Mk,M.mark,false,'fkMark');if(mk)mk.renderOrder=2;const ye=add(Ye,M.yel,false,'fkYel');if(ye)ye.renderOrder=2;add(Rl,M.vc2,true,'fkRail');add(Cb,M.vc,true,'fkCurb');});
 try{if(lv.fk17Build)fkNR(()=>lv.fk17Build(grp,lv));}catch(e){fkLog(e,'lv build');}
 try{fkFlatten();fkShoulder();}catch(e){fkLog(e,'flat');}
 FK.stat.ms=+(performance.now()-t0).toFixed(1);FK.stat.n=FK.B.length;}
// 種樹／路邊道具（instChunks）：落在分支上的不種（STREET2 等之後會照原本的樹換外觀，所以要在源頭拿掉）
{const _ic=instChunks;instChunks=function(geo,mat,list,place,CH){try{const lv=L;if(lv&&lv.fk17&&fkPrepare(lv)&&list&&list.length){const M=new THREE.Matrix4(),P=new THREE.Vector3();
   list=list.filter(t=>{place(t,M);P.setFromMatrixPosition(M);return !fkClearTest(P.x,P.z,1.5);});}}catch(e){fkLog(e,'inst');}return _ic.call(this,geo,mat,list,place,CH);};}
// 路燈：分支上、出口看板前（lv.fk17NoLamp：[[s0,s1],…]，看板會被燈桿擋住）不放；燈桿、光暈、地面光斑一起拿掉
{const _bl=visBuildLamps;visBuildLamps=function(lv){const r=_bl.apply(this,arguments);try{if(lv&&lv.fk17&&fkPrepare(lv)&&VISL.im){const im=VISL.im,M=new THREE.Matrix4(),P=new THREE.Vector3(),keep=[],Z=lv.fk17NoLamp||[];
   VISL.list.forEach((h,i)=>{im.getMatrixAt(i,M);P.setFromMatrixPosition(M);if(Z.some(z=>h.s>z[0]&&h.s<z[1])||fkClearTest(P.x,P.z,1.2)||fkClearTest(h.x,h.z,0)){if(VISL.glow){VISL.glow.geometry.attributes.position.setXYZ(i,0,-999,0);}return;}keep.push([M.clone(),h]);});
   if(keep.length<VISL.list.length){const n=new THREE.InstancedMesh(im.geometry,im.material,Math.max(1,keep.length));keep.forEach((k,i)=>n.setMatrixAt(i,k[0]));n.count=keep.length;n.frustumCulled=false;n.name=im.name;Object.assign(n.userData,im.userData);im.parent.add(n);im.parent.remove(im);VISL.im=n;VISL.list=keep.map(k=>k[1]);}}}catch(e){fkLog(e,'lamp');}return r;};}
// 市區房子（gameTownBuild 的方塊房子＋屋頂＋電線桿）：建完馬上把壓到分支的拿掉（f24TownDress 之後會照這些位置蓋細節房子）
{const _tb=gameTownBuild;gameTownBuild=function(lv){const lvv=lv||L;let add=[];try{if(lvv&&lvv.fk17&&lvv.fk17Town){add=lvv.fk17Town();GRU.spots.push(...add);}}catch(e){fkLog(e,'town spots');}
  let r;try{r=_tb.apply(this,arguments);}finally{if(add.length)GRU.spots=GRU.spots.filter(sp=>!add.includes(sp));}
  try{if(lvv&&lvv.fk17&&fkPrepare(lvv)){const M=new THREE.Matrix4(),P=new THREE.Vector3(),Q=new THREE.Quaternion(),S=new THREE.Vector3(),Z=new THREE.Matrix4().makeScale(0,0,0);let n=0;const fm=gameFacadeTex(),fac=world.children.find(o=>o.isInstancedMesh&&o.userData.g8&&o.material&&o.material.map===fm),roof=fac&&world.children.find(o=>o!==fac&&o.isInstancedMesh&&o.userData.g8&&o.geometry.type==='BoxGeometry'&&o.count===fac.count&&!o.material.map);
    if(fac){const keep=[],C=new THREE.Color();for(let i=0;i<fac.count;i++){fac.getMatrixAt(i,M);M.decompose(P,Q,S);if(fkClearTest(P.x,P.z,Math.max(S.x,S.z)*0.5+2.2))n++;else keep.push(i);}
     for(const o of[fac,roof].filter(Boolean)){keep.forEach((i,k)=>{o.getMatrixAt(i,M);o.setMatrixAt(k,M);if(o.instanceColor){o.getColorAt(i,C);o.setColorAt(k,C);}});o.count=keep.length;o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true;}}
    for(const o of world.children){if(!o.isInstancedMesh||!o.userData.g8||o===fac||o===roof)continue;let ch=false;for(let i=0;i<o.count;i++){o.getMatrixAt(i,M);M.decompose(P,Q,S);if(S.x===0&&S.y===0)continue;const big=Math.max(S.x,S.z);
      if(fkClearTest(P.x,P.z,Math.min(7,0.8+big*0.55))){o.setMatrixAt(i,Z);ch=true;n++;}}if(ch)o.instanceMatrix.needsUpdate=true;}FK.stat.town=n;}}catch(e){fkLog(e,'town');}return r;};}
// 路邊道具（樹籬、販賣機、電線、小屋…都先問 V21S.ok）：分支附近不放
{const _pr=v21sPrep;v21sPrep=function(lv){const r=_pr.apply(this,arguments);try{if(L&&L.fk17&&lv&&lv.key===L.key&&fkPrepare(L)){const ok0=V21S.ok;V21S.ok=(s,d,rr)=>{const p=posAt(clamp(s,0,totalLen),d);if(fkClearTest(p.x,p.z,(rr||0)+1.2))return false;return ok0(s,d,rr);};}}catch(e){fkLog(e,'prep');}return r;};}
// 建關最外層（排在其他模組之後：三層 microtask）＋前幾幀再清一次（有些街景第一幀才建）
queueMicrotask(()=>queueMicrotask(()=>queueMicrotask(()=>{const _bw=buildWorld;buildWorld=function(lv){const r=_bw.apply(this,arguments);try{fkBuild(lv);if(fkOn()){fkClearWorld();FK.clrN=3;}}catch(e){fkLog(e,'build');}return r;};})));
{const _vf=visFrame;visFrame=function(){const r=_vf.apply(this,arguments);try{if(fkOn()&&FK.clrN>0&&state==='run'){FK.clrN--;fkClearWorld();}}catch(e){fkLog(e,'frame');}return r;};}
/* ---------- 轉錯／錯過後：淡出、小地圖、放回某點 ---------- */
function fkOvEl(){if(FK.ov)return FK.ov;const e=gameEl('div','fk-ov',null,$('app')||document.body);e.id='fkOv';e.hidden=true;e.setAttribute('role','status');e.setAttribute('aria-live','assertive');
 e.innerHTML='<div class="fk-card"><div class="fk-t" data-noi18n lang="ja"></div><div class="fk-s" data-noi18n lang="ja"></div><canvas class="fk-map" width="520" height="300"></canvas><div class="fk-n"></div></div>';
 const st=document.createElement('style');st.textContent='.fk-ov{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;background:rgba(6,12,22,0);transition:background .6s;pointer-events:none}.fk-ov.on{background:rgba(6,12,22,.82)}.fk-ov[hidden]{display:none}'+
  '.fk-card{box-sizing:border-box;width:min(calc(100vw - 40px),440px);border-radius:18px;background:#10284f;border:1.5px solid rgba(140,180,255,.6);box-shadow:0 8px 30px rgba(0,0,0,.45);padding:16px 16px 12px;color:#fff;text-align:center;opacity:0;transform:translateY(8px);transition:opacity .45s,transform .45s}.fk-ov.on .fk-card{opacity:1;transform:none}'+
  '.fk-t{font-size:22px;font-weight:800;letter-spacing:.02em}.fk-s{font-size:15px;opacity:.9;margin-top:4px}.fk-map{width:100%;height:auto;margin-top:10px;border-radius:10px;background:#e8edf3}.fk-n{font-size:13px;opacity:.85;margin-top:8px;line-height:1.45}';
 document.head.appendChild(st);FK.ov=e;return e;}
// o＝{t（日文標題）, s（日文副標）, note（中文說明）, draw(g,w,h)（小地圖）, sec（淡出秒數）, back:{s,d,u}（放回的位置與速度 m/s）, done()}
function fkReroute(o){const e=fkOvEl();e.querySelector('.fk-t').textContent=o.t||'';e.querySelector('.fk-s').textContent=o.s||'';e.querySelector('.fk-n').textContent=o.note||'';
 const cv=e.querySelector('.fk-map');cv.hidden=!o.draw;if(o.draw){const g=cv.getContext('2d');g.clearRect(0,0,cv.width,cv.height);try{o.draw(g,cv.width,cv.height);}catch(err){fkLog(err,'map');}}
 e.hidden=false;requestAnimationFrame(()=>e.classList.add('on'));FK.frz={t:0,sec:o.sec||2.2,o};try{gameHaptic('warn');}catch(_){}}
function fkPlace(s,d,u,dpsi){const rec=state==='run'&&!guide.demo&&GR.world===world&&GR.buf.length;if(rec)GR.buf.push(Object.assign({},GR.buf[GR.buf.length-1],{t:stats.t-0.002}));placeSim(s,d,dpsi||0,u||0);const c=sim;c.gear='D';c.stuckT=0;c.dig=0;c.trapped=false;c.crashKind='';c.hitVn=0;c.brushEv=0;c.onWall=false;c.wcMask=0;
 Object.assign(susp,{p:0,pv:0,r:0,rv:0,h:0,hv:0});physAcc=0;clearTracks();cam.init=false;try{n5Clear();}catch(_){}try{if(typeof CRX!=='undefined'){CRX.stk=0;CRX.idle=0;}}catch(_){}fkWhere();if(rec)gameRecSample();}
// 淡出期間：物理停住、計時照走；時間到 → 放回、淡入
{const _rf=runFrame;runFrame=function(dt,inp){const F=FK.frz;if(F&&state==='run'&&!guide.quiet){F.t+=dt;stats.t+=dt;if(!F.placed)sim.u*=Math.max(0,1-dt*3);sim.v=0;sim.r=0;/* 放回之後保持放回的車速（高速公路上不能從 0 起步） */sim.speed=Math.abs(sim.u);if(F.hold){sim.u=0;sim.speed=0;return;}
  if(F.t>=F.sec*0.55&&!F.placed){F.placed=true;const b=F.o.back;if(b)fkPlace(b.s,b.d,b.u,b.dpsi);try{if(F.o.onPlace)F.o.onPlace();}catch(e){fkLog(e,'onPlace');}}
  if(F.t>=F.sec){FK.frz=null;const e=FK.ov;if(e){e.classList.remove('on');setTimeout(()=>{if(!FK.frz)e.hidden=true;},600);}try{if(F.o.done)F.o.done();}catch(e){fkLog(e,'done');}}return;}
 return _rf(dt,inp);};}
function fkOvHide(){FK.frz=null;FK.subWas=null;const e=FK.ov;if(e){e.classList.remove('on');e.hidden=true;}}
{const _sr=startRun;startRun=function(){fkOvHide();fkSubHide();return _sr.apply(this,arguments);};}
{const _fi=finish;finish=function(res){fkOvHide();return _fi.apply(this,arguments);};}
// 示範（教練開法）只走主線，岔路玩法不提供
{const _ga=guideAllowed;guideAllowed=function(){const lv=LEVELS[levelIdx];if(lv&&lv.fk17)return false;return _ga();};}
/* ---------- 導航字幕條（兩個玩法共用）：日文（data-noi18n，練習內容不翻）＋翻譯＋關鍵字小標 ---------- */
function fkSubEl(){let e=$('fkSub');if(e)return e;e=gameEl('div','fk-sub',null,$('hud')||document.body);e.id='fkSub';e.hidden=true;e.setAttribute('role','status');e.setAttribute('aria-live','polite');
 e.innerHTML='<div class="fk-sh"><span class="fk-ic" aria-hidden="true">🔊</span><span class="fk-tag"></span><button type="button" class="fk-rp" aria-label="再聽一次">再聽一次</button></div><div class="fk-sj" data-noi18n lang="ja"></div><div class="fk-sz"></div><div class="fk-kw"></div>';
 const st=document.createElement('style');st.textContent='.fk-sub{position:fixed;z-index:31;left:max(12px,env(safe-area-inset-left,0px));right:max(12px,env(safe-area-inset-right,0px));bottom:24px;margin:0 auto;max-width:560px;border-radius:16px;background:rgba(10,16,26,.86);border:1px solid rgba(255,255,255,.18);color:#fff;padding:9px 13px 10px;pointer-events:none;box-shadow:0 4px 16px rgba(0,0,0,.35);transition:opacity .3s}'+
  '.fk-sub[hidden]{display:none}.fk-sub.old{opacity:.55}.fk-sh{display:flex;align-items:center;gap:7px;font-size:12px;opacity:.85}.fk-ic{display:inline-grid;place-items:center;width:24px;height:24px;border-radius:50%;background:#ffd200;color:#111;font-size:13px}.fk-tag{flex:1}'+
  '.fk-rp{pointer-events:auto;font:inherit;font-size:12px;color:#fff;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.3);border-radius:999px;padding:3px 10px}'+
  '.fk-sj{font-size:19px;font-weight:700;line-height:1.35;margin-top:5px;letter-spacing:.01em}.fk-sj em{font-style:normal;color:#ffd84a}.fk-sz{font-size:13.5px;opacity:.88;margin-top:3px}.fk-sz:empty{display:none}.fk-kw{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}.fk-kw:empty{display:none}'+
  '.fk-sub.top,#app.touch-mode .fk-sub.top{bottom:auto;top:170px;background:linear-gradient(180deg,rgba(30,62,122,.94),rgba(20,46,98,.94));border:1.5px solid rgba(120,165,235,.75);border-radius:12px;padding:7px 12px 9px}.fk-sub.top .fk-kw,.fk-sub.top .fk-ic,.fk-sub.top .fk-tag{display:none}.fk-sub.top .fk-sh{float:right;margin:0 0 2px 8px}#app.touch-mode .fk-sub.top .fk-sj,.fk-sub.top .fk-sj{font-size:15.5px;margin-top:1px;line-height:1.3}#app.touch-mode .fk-sub.top .fk-sz,.fk-sub.top .fk-sz{font-size:12.5px;margin-top:2px}.fk-sub.top.old{opacity:.0}.fk-sub.top.old .fk-rp{pointer-events:none}'+
  '.fk-kw span{font-size:12.5px;font-weight:700;padding:3px 9px;border-radius:7px;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.22)}'+
  '#app.touch-mode .fk-sub{bottom:calc(env(safe-area-inset-bottom,0px) + 132px);padding:7px 11px 8px}#app.touch-mode .fk-sj{font-size:17px}#app.touch-mode .fk-sz{font-size:12.5px}@media (orientation:landscape){#app.touch-mode .fk-sub{bottom:calc(env(safe-area-inset-bottom,0px) + 12px);left:calc(env(safe-area-inset-left,0px) + 190px);right:calc(env(safe-area-inset-right,0px) + 190px)}}';
 document.head.appendChild(st);e.querySelector('.fk-rp').addEventListener('click',ev=>{ev.stopPropagation();const r=FK.subLast;if(r&&r.jp)fkSayJa(r.raw||r.jp.replace(/<[^>]+>/g,''));});return e;}
// o＝{jp（可含 <em>）, raw（唸的文字）, zh, kw:[…], tag, sec}
function fkSub(o){const e=fkSubEl();FK.subLast=o;e.querySelector('.fk-tag').textContent=o.tag||'導航語音（日文）';e.querySelector('.fk-sj').innerHTML=o.jp||'';e.querySelector('.fk-sz').textContent=o.zh||'';
 const kw=e.querySelector('.fk-kw');kw.textContent='';for(const k of o.kw||[])gameEl('span','',null,kw).textContent=k;e.querySelector('.fk-rp').hidden=!!o.noRp;
 e.classList.toggle('top',!!o.top);e.classList.toggle('fk-stk',!!o.top);if(o.top)e.dataset.ord=2;else e.style.top='';e.classList.remove('old');e.hidden=false;clearTimeout(FK.subT);if(o.top)try{fkTopLayout();}catch(_){}FK.subT=setTimeout(()=>{if(e)e.classList.add('old');},(o.sec||7)*1000);}
// 導航卡、提示卡排在左上資訊、檔位、教練提示的下面，不互相蓋（每 12 幀量一次）
function fkTopLayout(){const el=[...document.querySelectorAll('.fk-stk')].filter(e=>!e.hidden&&e.offsetParent!==null||(!e.hidden&&getComputedStyle(e).position==='fixed'));if(!el.length)return;let b=0;for(const q of['#m9left','#hud .m9-gear','#hud .m9-spd','#exEtc','#nvCnt']){const e=document.querySelector(q);if(!e||e.hidden)continue;const r=e.getBoundingClientRect();if(r.height&&r.top<innerHeight*.35)b=Math.max(b,r.bottom);}
 if(coachEl&&!coachEl.hidden&&!coachEl.classList.contains('v23-out')){const r=coachEl.getBoundingClientRect();if(r.height&&r.top<innerHeight*.45)b=Math.max(b,r.bottom);}
 b=Math.max(b,60)+7;const lm=$('gmLim'),lr=lm&&!lm.hidden?lm.getBoundingClientRect():null;   // 速限牌不能被卡片蓋住：會疊到就排到牌子下面
 el.sort((x,y)=>(+x.dataset.ord||0)-(+y.dataset.ord||0));for(const e of el){if(lr&&lr.height){const w=e.getBoundingClientRect();if(w.right>lr.left-4&&w.left<lr.right+4&&b<lr.bottom+4&&b+w.height>lr.top-4)b=lr.bottom+6;}const t=Math.round(b)+'px';if(e.style.top!==t)e.style.top=t;b+=e.getBoundingClientRect().height+6;}}
{const _vf=visFrame;visFrame=function(){const r=_vf.apply(this,arguments);try{if(L&&L.fk17&&state==='run'&&(VIS.frameN%12)===0&&innerHeight>innerWidth)fkTopLayout();}catch(e){fkLog(e,'lay');}return r;};}
function fkSubHide(){const e=$('fkSub');if(e)e.hidden=true;clearTimeout(FK.subT);}
// 切到暫停／選單／結果：語音停、字幕和リルート卡收起來；暫停後回到駕駛畫面再放回來（淡出接著走完）
{const _sh=show;show=function(id){const r=_sh.apply(this,arguments);try{if(id!=='result')fkHush();const e=$('fkSub'),F=FK.frz,ov=FK.ov;
  if(id!=='hud'){if(e&&!e.hidden&&L&&L.fk17)FK.subWas={old:e.classList.contains('old')};fkSubHide();if(ov)ov.hidden=true;if(id!=='pause'){FK.subWas=null;FK.frz=null;}}
  else{if(FK.subWas&&e&&FK.subLast&&L&&L.fk17){e.hidden=false;const old=FK.subWas.old;e.classList.toggle('old',old);if(!old)FK.subT=setTimeout(()=>e.classList.add('old'),5000);}FK.subWas=null;if(F&&!F.hold&&ov){ov.hidden=false;ov.classList.add('on');}}}catch(e){fkLog(e,'show');}return r;};}
document.addEventListener('visibilitychange',()=>{if(document.hidden)fkHush();});
{const _cs=crShow;crShow=function(){const r=_cs.apply(this,arguments);try{fkHush();const b=$('crSelf');if(b)b.hidden=!!(L&&L.fk17NoRev);if(L&&L.fk17NoRev)$('crTip').textContent=L.fk17NoRev;}catch(e){fkLog(e,'crShow');}return r;};}
// 「回到路上」：在匝道上就放回匝道的車道（原本一律放回主線，出口的進度就接不起來）；lv.fk17Road(b,s) → {s,d,dpsi}
{const _cr=crToRoad;crToRoad=function(){let q=null;try{const W=fkOn()?fkWhere():null;if(W&&W.b&&W.out&&L.fk17Road)q=L.fk17Road(W.b,sim.s-6,sim.d);}catch(e){fkLog(e,'road');}const r=_cr.apply(this,arguments);if(q)try{fkPlace(q.s,q.d,0,q.dpsi);}catch(e){fkLog(e,'road2');}return r;};}
/* 重播：這兩關自己的車（貨車、超車的車、對向車）也要錄；放回路上的那一刻切開，不要補間（不然車子會直線滑過房子） */
{const _ro=gameRepObjs;gameRepObjs=function(){const a=_ro.apply(this,arguments);try{if(L&&L.fk17Objs)for(const o of L.fk17Objs())a.push(o);}catch(e){fkLog(e,'rep');}return a;};}
{const _ra=gameRepApply;gameRepApply=function(){const x=sim.x,z=sim.z,r=_ra.apply(this,arguments);if(L&&L.fk17&&Math.hypot(sim.x-x,sim.z-z)>15)cam.init=false;return r;};}
// 停住（對話、收費亭）：物理停、計時照走；fkHold(false) 放開
function fkHold(on){if(on){FK.frz={t:0,sec:1e9,o:{},hold:true};}else if(FK.frz&&FK.frz.hold)FK.frz=null;}
/* ---------- 日文導航語音（兩個玩法共用）：裝置內建 speechSynthesis（lang ja-JP，寫法同教練語音）＋提示音「ポーン」（WebAudio 合成）
   沒有日文聲音（getVoices 列不出、或根本沒有語音）時照樣能玩：字幕＋提示音＋震動。iOS 16 起 getVoices 可能列不出 Kyoko，但指定 ja-JP 仍會唸（WebKit 250665），
   所以只要有 speechSynthesis 就照唸；字幕、判定都不等 onend（有些環境永遠不會觸發）。聲音關掉（audio.on＝false）＝只有字幕與震動。
   唸的時候教練語音只留「危險」（gameSpeak 包一層），導航優先、不重疊（新的一句先 cancel 舊的）。 */
const FKV={ok:!!(window.speechSynthesis&&typeof window.SpeechSynthesisUtterance==='function'),ja:null,picked:false,busyUntil:0,said:0,pon:0,err:0,last:'',rate:1.0};
function fkJaPick(){if(!FKV.ok)return null;try{const vs=speechSynthesis.getVoices()||[];FKV.ja=vs.find(v=>/^ja[-_]JP/i.test(v.lang))||vs.find(v=>/^ja/i.test(v.lang))||null;FKV.nVoices=vs.length;FKV.picked=true;}catch(e){FKV.err++;}return FKV.ja;}
try{if(FKV.ok&&speechSynthesis.addEventListener)speechSynthesis.addEventListener('voiceschanged',fkJaPick);}catch(e){}
// 有沒有日文聲音（給畫面顯示用）：'ja'＝列得出日文聲音；'maybe'＝有語音合成但列不出（iOS 常見，照唸）；'none'＝沒有語音合成
function fkJaState(){if(!FKV.ok)return'none';if(!FKV.picked)fkJaPick();return FKV.ja?'ja':(FKV.nVoices===0&&!IS_TOUCH?'none':'maybe');}
function fkPon(){FKV.pon++;if(!audio||!audio.ctx||!audio.on)return false;try{const ctx=audio.ctx,t=ctx.currentTime,g=ctx.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.16,t+0.012);g.gain.exponentialRampToValueAtTime(0.0001,t+1.1);g.connect(audio.master);
  for(const[f,k]of[[1318.5,1],[2637,0.25],[659.3,0.35]]){const o=ctx.createOscillator(),gg=ctx.createGain();o.type='sine';o.frequency.value=f;gg.gain.value=k;o.connect(gg).connect(g);o.start(t);o.stop(t+1.15);}return true;}catch(e){FKV.err++;return false;}}
// 唸一句日文（先「ポーン」）；回傳預估秒數（字幕停留時間）
function fkHush(){clearTimeout(FKV.tm);FKV.tm=0;FKV.busyUntil=0;try{if(FKV.ok)speechSynthesis.cancel();}catch(e){FKV.err++;}}   // 停止唸（含還在等 420 ms 沒開口的那句）
function fkSayJa(text,o){o=o||{};clearTimeout(FKV.tm);FKV.tm=0;const est=Math.min(6.5,1.2+text.length*0.16/(FKV.rate||1));FKV.last=text;FKV.busyUntil=performance.now()+est*1000+600;
 if(!o.noPon)fkPon();try{gameHaptic('warn');}catch(_){}
 if(FKV.ok&&audio&&audio.on&&!o.mute){try{if(!FKV.picked)fkJaPick();speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='ja-JP';if(FKV.ja)u.voice=FKV.ja;u.rate=FKV.rate||1.0;
   const go=()=>{try{speechSynthesis.speak(u);FKV.said++;}catch(e){FKV.err++;}};if(o.noPon)go();else FKV.tm=setTimeout(go,420);}catch(e){FKV.err++;}}
 return est;}
{const _gs=gameSpeak;gameSpeak=function(text,kind){if(kind!=='danger'&&performance.now()<FKV.busyUntil)return;return _gs(text,kind);};}
// 簡報頁開始鈕的字（lv.fk17Go）：原本「準備中…」結束後會改回「開始駕駛」→ 看到就換成這關的字
function fkGoFix(){const lv=LEVELS[levelIdx],b=$('brGo');if(!b||!lv||!lv.fk17Go||state!=='brief')return;if(/^(開始駕駛|Start driving|開始（3 秒倒數）)$/.test((b.textContent||'').trim()))b.textContent=lv.fk17Go;}
{const _ob=openBrief;openBrief=function(){const r=_ob.apply(this,arguments);try{const b=$('brGo');if(b&&!FK.goOb&&typeof MutationObserver==='function'){FK.goOb=new MutationObserver(fkGoFix);FK.goOb.observe(b,{childList:true,characterData:true,subtree:true});}fkGoFix();}catch(e){fkLog(e,'go');}return r;};}
/* ---------- 講評頁：這兩個玩法自己的重點（每一句／檢查清單）直接看得到，不收進「其他資訊」；沒有撞擊、違規時取代通用的重點卡 ---------- */
{const _tt=g23TraceTick;g23TraceTick=function(dt){const r=_tt(dt);try{if(L&&L.fk17&&G23T.spots.length){G23T.spots.length=0;G23T.cur=null;}}catch(e){}return r;};}   // 「比教練建議的速度快」不適用：這兩關沒有教練示範，跟著車流 80 km/h 是對的
function fkResKeep(el,res){const sh=$('result').querySelector('.sheet');if(!sh||!el)return;if(!$('fkResCss')){const st=document.createElement('style');st.id='fkResCss';st.textContent='#result.u13-fold .sheet>.fk-keep'+'.fk-keep'.repeat(7)+':not([hidden]){display:block!important}#result .u13-key.fk-off{display:none!important}#result .fk-keep .u13-nums{margin:0 0 10px}';document.head.appendChild(st);}
 el.classList.add('fk-keep');const key=sh.querySelector('.u13-key'),bad=!!U13.m;if(key){key.classList.toggle('fk-off',!bad);key.after(el);}else{const h=sh.querySelector('.reshead');if(h)h.after(el);}
 if(!bad&&res&&Array.isArray(res.stats)){const n=document.createElement('div');n.className='u13-nums';for(const s of res.stats.slice(0,4)){const sp=gameEl('span','',null,n);gameEl('b','',null,sp).textContent=String(s[1]);sp.appendChild(document.createTextNode(String(s[0])));}el.insertBefore(n,el.firstChild);}}
/* ---------- 新玩法分組（1.7）：選單「情境玩法」；完整版對照表多一列 ---------- */
const FK_GRP='play17';
function fkGroupInit(){try{if(G19_GROUPS.includes(FK_GRP))return;G19_GROUPS.push(FK_GRP);GGROUP_T.push([FK_GRP,'情境玩法','1.7 新玩法：到日本才會遇到的狀況，照著做一遍']);GGROUP_ORDER[FK_GRP]=GGROUP_ORDER[FK_GRP]||[];
  GLABEL[FK_GRP]='玩法';GGNAME[FK_GRP]='情境玩法';}catch(e){fkLog(e,'group');}}
fkGroupInit();
function fkRegLevel(lv,order){try{G19_GROUP[lv.key]=FK_GRP;FK_ORD[lv.key]=order;const o=GGROUP_ORDER[FK_GRP]||(GGROUP_ORDER[FK_GRP]=[]);if(!o.includes(lv.key)){o.push(lv.key);o.sort((a,b)=>(FK_ORD[a]??50)-(FK_ORD[b]??50));}
  if(!LEVELS.some(l=>l.key===lv.key))LEVELS.push(lv);lv.group=FK_GRP;}catch(e){fkLog(e,'reg');}}
const FK_ORD={};
// 標題不編號（「情境玩法 · 日文導航」，不寫「玩法 1」）
{const _gr=gameRenumber;gameRenumber=function(){const r=_gr.apply(this,arguments);try{for(const l of LEVELS)if(l.fk17&&G19_GROUP[l.key]===FK_GRP)l.tag='情境玩法 · '+(GTOPIC[l.key]||l.name);}catch(e){fkLog(e,'num');}return r;};}
if(typeof iapRows==='function'){const _ir=iapRows;iapRows=function(){const R=_ir.apply(this,arguments);try{const a=LEVELS.filter(l=>gameGroupOf(l)===FK_GRP);if(a.length){const fr=a.filter(l=>!iapPaid(l.key));const i=R.findIndex(r=>r[0]==='題庫');
   R.splice(i<0?R.length:i,0,['情境玩法（1.7 新玩法）',fr.length,a.length,'項',fr.length<a.length?fr.map(l=>l.name):[]]);}}catch(e){fkLog(e,'iap row');}return R;};}
try{Object.assign(I18N_EN,{'情境玩法':'Situations','情境玩法 · 日文導航':'Situations · Japanese satnav','情境玩法 · 錯過交流道':'Situations · Missed exit','1.7 新玩法：到日本才會遇到的狀況，照著做一遍':'New in 1.7: situations you only meet in Japan, practised step by step','玩法':'Play','情境玩法（1.7 新玩法）':'Situations (new in 1.7)'});}catch(e){}
try{Object.assign(window.__dojo,{fk17:{FKV,fkSayJa,fkPon,fkJaState,fkRegLevel,FK_GRP,FK,fkWhere,fkWall,fkInB,fkProj,fkReroute,fkPlace,fkSub,fkSubHide,fkHold,fkBuild,fkClearWorld,fkBoardTex,fkSignGreen,fkTxt,fkBoard,fkGantry,fkStrip,fkOff,fkRail,fkBox,fkQuadF,fkBuf,fkGeo,fkInGore}});}catch(e){}
/* ===== [1.7-FORK] end ===== */
