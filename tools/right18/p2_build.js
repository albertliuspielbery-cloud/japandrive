/* ---------- 建關：標線、斑馬線、停止線、路面箭頭、號誌、路緣、方向牌、支路盡頭的橫路、街廓 ---------- */
// 路口本地座標：xi＝原本行進方向（0＝開始轉彎的地方）、la＝左；中心在 (RT_R, −wd/2)
function rtGeo(){if(RT.pts===pts&&RT.J.length)return RT.J;RT.J=RT_DEF.map(D=>{const h=fkH(D.X),B=posAt(D.X,0);return Object.assign({},D,{h,B,y:B.y,P:(xi,la)=>gAt(B,h,xi,la)});});for(const J of RT.J)J.path=rtPaths(J);RT.pts=pts;return RT.J;}
function rtQ(Bf,J,x0,x1,l0,l1,y){const a=J.P(x0,l0),b=J.P(x1,l0),c=J.P(x1,l1),d=J.P(x0,l1);fkQuadF(Bf,[a.x,a.z],[b.x,b.z],[c.x,c.z],[d.x,d.z],J.y+y);}
function rtLine(s0,s1,f){const o=[];for(let s=s0;;s=Math.min(s1,s+2)){const p=posAt(s,f(s));o.push([p.x,p.z]);if(s>=s1)break;}return o;}
function rtLoc(J,q){return q.map(a=>{const p=J.P(a[0],a[1]);return[p.x,p.z];});}
const RT_CB=[.72,.71,.68],RT_SW=[.66,.64,.6];
// 路緣石＋人行道：沿分支邊界（壓到路的那幾段 nvCurb 自己會跳過）。每個路口一個網格，看不到的路口就不畫
function rtMarkW(b,B){const D=RT_DEF[b.sp.jk],E=[];for(let s=D.X-106;s<=D.X+.1;s+=3){const p=posAt(Math.min(s,D.X),-(BANK+3*rtW(D,s)));E.push([p.x,p.z]);}nvCurb(B,b,E,-1);}
function rtMarkArm(b,B){for(const sg of[1,-1]){const E=(sg>0?b.L:b.R).slice(1);if(E.length>1)nvCurb(B,b,E,sg);}
 if(b.cap){const n=b.L.length-1;fkStrip(B.Cb,[b.L[n],b.R[n]],0,.2,b.y+.045,null,[.5,.5,.49]);}}
function rtArrowTex(k){return fkBoardTex('rt_ar_'+k,192,512,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#f2f4f5';const hd=(x,y,a)=>{g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.moveTo(0,-74);g.lineTo(44,4);g.lineTo(-44,4);g.closePath();g.fill();g.restore();};
 if(k==='R'){g.fillRect(50,190,28,316);g.fillRect(50,190,66,30);hd(112,205,GQ90);}else{g.fillRect(w/2+4,150,28,356);hd(w/2+18,154,0);g.fillRect(w/2-26,300,40,28);hd(w/2-22,314,-GQ90);}});}
function rtArrow(grp,s,d,k){const p=posAt(s,d),m=new THREE.Mesh(new THREE.PlaneGeometry(1.7,4.8),new THREE.MeshBasicMaterial({map:rtArrowTex(k),transparent:true,depthWrite:false,opacity:.94,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));
 m.rotation.order='YXZ';m.rotation.y=p.h+Math.PI;m.rotation.x=-Math.PI/2;m.position.set(p.x,p.y+.052,p.z);m.renderOrder=3;m.userData.fk17=1;grp.add(m);}
const rtArTex=a=>fkBoardTex('rt_lamp_'+Math.round(a*10),96,96,g=>{g.fillStyle='#101112';g.beginPath();g.arc(48,48,47,0,7);g.fill();g.translate(48,48);g.rotate(a);g.fillStyle='#fff';g.beginPath();g.moveTo(0,-37);g.lineTo(27,-6);g.lineTo(9,-6);g.lineTo(9,34);g.lineTo(-9,34);g.lineTo(-9,-6);g.lineTo(-27,-6);g.closePath();g.fill();});
// 號誌（日本橫式三燈：左青、中黃、右紅；下面是箭頭燈）：路口遠端左角的柱子＋懸臂。燈用 [1.4.1-SIG] 的顏色和光點（登記到 G19.sig）
function rtSignal(grp,Cb,J){const f=gFwd(J.h),l=gLeft(J.h),G=[.62,.64,.66],K=[.2,.21,.23],bx=(xi,la,y0,y1,hl,hw,c)=>{const p=J.P(xi,la);fkBox(Cb,p.x,p.z,J.y+y0,J.y+y1,J.h,hl,hw,c);};
 const px=RT_R+BANK+2.5,pl=BANK+2.3,hc=J.rt?-.2:1.0,x0=px-.1;bx(px,pl,0,6.5,.11,.11,G);bx(px,(pl+hc-1.1)/2,5.72,5.84,.055,(pl-hc+1.1)/2,G);
 bx(x0,hc,5.02,5.66,.11,.98,K);if(J.ar===3)bx(x0,hc,4.42,4.98,.1,.98,K);else if(J.ar)bx(x0,hc-.6,4.42,4.98,.1,.36,K);
 for(let i=0;i<3;i++)bx(x0-.22,hc+.6-.6*i,5.6,5.64,.12,.25,K);
 const head=new THREE.Group(),hp=J.P(x0-.125,hc);head.position.set(hp.x,J.y+5.34,hp.z);head.rotation.y=J.h+Math.PI;head.userData.fk17=1;grp.add(head);
 const lamp=(x,y,m,r)=>{const o=new THREE.Mesh(new THREE.CircleGeometry(r,24),m);o.position.set(x,y,0);o.userData.fk17=1;head.add(o);return o;},bm=()=>new THREE.MeshBasicMaterial({color:0x14181a});
 const L3={g:lamp(-.6,0,bm(),.225),y:lamp(0,0,bm(),.225),r:lamp(.6,0,bm(),.225)},ar=[null,null,null];
 for(const i of J.ar===3?[0,1,2]:J.ar?[2]:[])ar[i]=lamp(-.6+.6*i,-.64,new THREE.MeshBasicMaterial({map:rtArTex((i-1)*GQ90),color:0x333333}),.225);
 J.sig={L3,ar,ph:''};G19.sig.push({sp:J,L3,arrows:ar.filter(Boolean)});
 // 對向的號誌（只看得到背面：對向是什麼燈，這裡看不到）、行人過馬路那邊的小柱子不放
 const bl=-(BANK+J.wd+1.35),oc=J.laOn;bx(-.8,bl,0,6.4,.11,.11,G);bx(-.8,(bl+oc)/2,5.72,5.84,.055,Math.abs(oc-bl)/2+.8,G);bx(-.68,oc,5.02,5.66,.11,.98,[.5,.52,.54]);if(J.ar)bx(-.68,oc+(J.ar===3?0:.6),4.42,4.98,.1,J.ar===3?.98:.36,[.5,.52,.54]);}
// ① 等的位置：地上一個淺藍框（遊戲提示，不是真的標線）。只有第一個路口有，開進去停好就收起來
function rtSpot(grp,J){const L=4.9,W=2.3,m=new THREE.Mesh(new THREE.PlaneGeometry(W,L),new THREE.MeshBasicMaterial({map:fkBoardTex('rt_spot',230,490,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='rgba(90,190,255,.2)';g.fillRect(0,0,w,h);g.fillStyle='#9fdcff';const t=15,k=78;for(const[x,y]of[[0,0],[w-k,0],[0,h-t],[w-k,h-t]])g.fillRect(x,y,k,t);for(const[x,y]of[[0,0],[w-t,0],[0,h-k],[w-t,h-k]])g.fillRect(x,y,t,k);}),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-5,polygonOffsetUnits:-5})),p=J.P(RT_WP+.2-L/2,J.laP);
 m.rotation.order='YXZ';m.rotation.y=J.h+Math.PI;m.rotation.x=-Math.PI/2;m.position.set(p.x,J.y+.056,p.z);m.renderOrder=3;m.userData.fk17=1;m.visible=false;grp.add(m);return m;}
function rtJm(m,k){m.userData.rtJ=k;RT.jm.push(m);}   // 換世界時清掉（p3_run.js 的 buildWorld）
function rtBuild(grp,lv){const M=FK.M,JJ=rtGeo(),BF=RT_DEF.concat(0).map(()=>[fkBuf(),fkBuf(),fkBuf()]);G19.sig=[];   // BF[k]＝第 k 個路口（含前面那段路）的 [白線, 黃線, 路緣・柱子]
 // 原本的中央線、外側線（整條）和隨機的路面文字拿掉，照日本市區路口重畫
 const rm=[];for(const o of world.children)if(o.isMesh&&(o.material===MAT.mark||(F24.txtMat&&o.material===F24.txtMat)))rm.push(o);for(const o of rm){world.remove(o);o.geometry.dispose();}
 const y=.046,ln=(B,q,a,b,dash)=>fkStrip(B,q,a,b,JJ[0].y+y,dash);
 for(let i=0;i<=5;i++){const D=RT_DEF[i],[Mk,Ye]=BF[i],sA=i?RT_X[i-1]+RT_L+4.6:1,sB=D?D.X+RT_ST:totalLen-2;if(!D){ln(Mk,rtLine(sA,sB,()=>0),.075,-.075,[5,5]);ln(Mk,rtLine(sA,sB,()=>2.85),.06,-.06);ln(Mk,rtLine(sA,sB,()=>-2.85),.06,-.06);continue;}
  const sC=D.X-(D.rt?110:32),dc=s=>-3*rtW(D,s);ln(Mk,rtLine(sA,sC,dc),.075,-.075,[5,5]);ln(Mk,rtLine(sC,sB,dc),.075,-.075);
  ln(Mk,rtLine(sA,sB,()=>2.85),.06,-.06);ln(Mk,rtLine(sA,sB,s=>-(2.85+3*rtW(D,s))),.06,-.06);
  if(D.rt){ln(Mk,rtLine(D.X-76,D.X-32,()=>0),.075,-.075,[3,3]);ln(Ye,rtLine(D.X-32,sB,()=>0),.075,-.075);   // 最後 30 m 黃線：不能再換車道
   for(const s of[D.X-66,D.X-22]){rtArrow(grp,s,-1.5,'R');rtArrow(grp,s,1.5,'UL');}}}
 for(const J of JJ){const w=J.wd,R=RT_R,[Mk,,Cb]=BF[J.k];for(const b of FK.B)if(b.sp.jk===J.k){if(b.kind==='sd')rtMarkW(b,{Cb});else rtMarkArm(b,{Cb});}
  const zebX=(x0,x1,l0,l1)=>{for(let a=l0;a<l1-.4;a+=.9)rtQ(Mk,J,x0,x1,a,a+.45,y);},zebL=(l0,l1,x0,x1)=>{for(let a=x0;a<x1-.4;a+=.9)rtQ(Mk,J,a,a+.45,l0,l1,y);};
  zebX(RT_ZN[0],RT_ZN[1],-(3.6+w),3.7);zebX(RT_ZF[0],RT_ZF[1],-(3.6+w),3.7);zebL(BANK+2.3,BANK+5.5,R-3.6,R+3.7);zebL(-RT_ZX[1],-RT_ZX[0],R-3.6,R+3.7);
  rtQ(Mk,J,RT_ST,RT_ST+.45,J.rt?-2.9:.1,2.95,y);rtQ(Mk,J,RT_FS-.55,RT_FS-.1,-(2.95+w),-.1,y);rtQ(Mk,J,R+.1,R+2.95,BANK+6.5,BANK+6.95,y);rtQ(Mk,J,R-2.95,R-.1,-13.35,-12.9,y);
  // 右轉導引線：從等的位置前面到轉出去的車道（虛線兩條，照車子轉彎的路線）
  const la=J.laP,c0=RT_WP-2.1,rr=R+1.5-c0,gd=o=>{const q=[],r=rr+o,a0=Math.asin((RT_WP+.4-c0)/r);for(let k=0;k<=10;k++){const a=a0+k/10*(GQ90-a0);q.push([c0+Math.sin(a)*r,la-rr+Math.cos(a)*r]);}q.push([R+1.5+o,-8.1]);return rtLoc(J,q);};
  for(const o of[1.45,-1.45])ln(Mk,gd(o),.06,-.06,[1,1]);
  // 支路的中央線
  {const E=RT_E-2;ln(Mk,rtLoc(J,[[RT_FS,J.rt?-3:0],[2*R+34,J.rt?-3:0]]),.075,-.075);if(J.rt){ln(Mk,rtLoc(J,[[RT_FS,0],[2*R+34,0]]),.075,-.075);ln(Mk,rtLoc(J,[[2*R+34,0],[E,0]]),.075,-.075,[5,5]);ln(Mk,rtLoc(J,[[2*R+34,-3],[E,-3]]),.075,-.075);}else ln(Mk,rtLoc(J,[[2*R+34,0],[E,0]]),.075,-.075,[5,5]);
   for(const a of[2.85,-(2.85+w)])ln(Mk,rtLoc(J,[[RT_FS,a],[E,a]]),.06,-.06);ln(Mk,rtLoc(J,[[R,BANK+7],[R,RT_EL-3]]),.075,-.075,[5,5]);for(const a of[2.85,-2.85])ln(Mk,rtLoc(J,[[R+a,BANK+7],[R+a,RT_EL-3]]),.06,-.06);}
  // 路口四個角的路緣（本線轉彎的內側、外側、路口方框的右邊）
  {const b={id:'c',kind:'sd',sp:{s0:J.X,s1:J.X+RT_L},y:J.y};nvCurb({Cb},b,rtLoc(J,[[-.5,-(BANK+w)],[7,-(BANK+w)]]),-1);nvCurb({Cb},b,rtLine(J.X-2.5,J.X+RT_L+11.5,()=>-BANK),-1);nvCurb({Cb},b,rtLine(J.X-2.5,J.X+RT_L+11.5,()=>BANK),1);nvCurb({Cb},b,rtLoc(J,[[-2.5,BANK],[RT_R-4,BANK]]),1);}
  rtSignal(grp,Cb,J);
  try{const dt=100,s1=J.X-dt;fkBoard(grp,fkBoardTex('rt_gd_'+J.k,512,384,g=>tnDrawGuide(g,0,0,{S:J.d.S,L:J.d.L,Rt:J.d.R},dt)),s1,5.9,2.6,1.95,2.2,{B:Cb});}catch(e){rtLog(e,'guide');}}
 const add=(B,m,vc,ord,k)=>{if(!B.I.length)return;const me=new THREE.Mesh(fkGeo(B,vc),m);me.userData.fk17=1;if(ord)me.renderOrder=ord;rtJm(me,k);grp.add(me);};BF.forEach(([Mk,Ye,Cb],k)=>{add(Mk,M.mark,false,2,k);add(Ye,M.yel,false,2,k);add(Cb,M.vc,true,0,k);});
 for(const J of JJ)rtLamps(J,rtPh0(J.type));
 RT.wm=rtSpot(grp,JJ[0]);}
// 支路盡頭的橫路（玩家開不到，只有車從那裡轉出來）
function rtExtra(q){const c=SURF.dry.c,A=q.As;for(const J of rtGeo()){const rect=(x0,x1,l0,l1)=>{const n=A.P.length/3;for(const[x,l]of[[x0,l0],[x1,l0],[x1,l1],[x0,l1]]){const p=J.P(x,l);A.P.push(p.x,J.y+.034,p.z);A.U.push(x/8,l/4);A.C.push(c[0]*.985,c[1]*.985,c[2]*.985);}A.I.push(n,n+1,n+2,n,n+2,n+3);};
  rect(RT_E-3.4,RT_E+3.4,-36,36);rect(RT_R-34,RT_R+34,RT_EL-3.4,RT_EL+3.4);}}
/* 街廓：四個方向兩側的房子＋支路盡頭一排（高畫質用 [1.3-STREET2] 的房子、標準用 [1.3-TURN] 的簡單樓房）。都在路緣石外面，車開不到 */
function rtTown(lv){if(!world||!pts)return;const JJ=rtGeo(),TJ=JJ.map(J=>({s:J.X,R:RT_R,len:RT_L,h:J.h,B:J.B,y:J.y,P:J.P,W(a,b){const f=gFwd(J.h),l=gLeft(J.h);return[f[0]*a+l[0]*b,f[1]*a+l[1]*b];}}));
 tnNR(()=>{if(!TN.tex)TN.tex=tnAtlas(lv);tnMat();if(!TN.mat.map){TN.mat.map=TN.tex;TN.mat.needsUpdate=true;}tnOcc(TJ);const s2=!!(S2.on&&S2.ch);let n=0;
  JJ.forEach((D,i)=>{const J=TJ[i],R=rng(8100+i*37),wd=D.wd,G=tnBuf();
   const place=(cx,cl,w,dp,fr,fl,kd)=>{const far=Math.hypot(cx-RT_R,cl)>58;   // 遠的用簡單樓房（少三角形，看不出差別）
    const P0=J.P(cx,cl),zl=J.W(-fr[0],-fr[1]),xl=[zl[1],-zl[0]],hw=w/2,hd=dp/2;let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;
    for(const[a,b]of[[1,1],[1,-1],[-1,1],[-1,-1],[0,0]]){const x=P0.x+xl[0]*hw*a+zl[0]*hd*b,z=P0.z+xl[1]*hw*a+zl[1]*hd*b;x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z);if(!tnClear(J,x,z))return false;}
    if(!tnFree(x0-.3,z0-.3,x1+.3,z1+.3))return false;const T=a=>[P0.x+a[0]*xl[0]+a[2]*zl[0],J.y+a[1],P0.z+a[0]*xl[1]+a[2]*zl[1]],r=R(),kind=kd||(r<.36?'jp':r<.62?'apart':'shop');
    if(s2&&!far)s2House(s2Chunk(J.s),T,s2Rng({x:P0.x,z:P0.z}),kind,w,dp,fl,{yard:0});else tnBlock(G,T,R,w,dp,Math.max(2,fl),kind==='shop');tnMark(x0,z0,x1,z1);n++;return true;};
   // u：沿路方向；c：路中心的橫向位置；o：[左側離中心, 右側離中心]
   const arm=(u,x0,l0,t0,t1,o)=>{for(const sd of[1,-1]){const nl=[-u[1]*sd,u[0]*sd];let t=t0;while(t<t1-6){const w=7+R()*4,dp=8+R()*3,fr=(sd>0?o[0]:o[1])+R()*.7;if(t+w>t1)break;const c=t+w/2;if(place(x0+u[0]*c+nl[0]*(fr+dp/2),l0+u[1]*c+nl[1]*(fr+dp/2),w,dp,nl,2+(R()<.42?1:0)))t+=w+.7+R()*1.8;else t+=2.2;}}};
   arm([1,0],RT_R,0,8.6,RT_E-RT_R-5,[BANK+2.9,BANK+wd+2.9]);arm([0,1],RT_R,0,8.6,RT_EL-5,[BANK+2.9,BANK+2.9]);arm([0,-1],RT_R,-wd,11,48,[BANK+2.9,BANK+2.9]);arm([-1,0],RT_R,0,8.6,104,[BANK+wd+2.9,BANK+2.9]);
   for(let o=-18.8;o<=19;o+=9.4)place(RT_E+3.4+3+4.5,o-wd/2,8.9,9,[1,0],3);for(let o=-14.1;o<=15;o+=9.4)place(RT_R+o,RT_EL+3.4+3+4.5,8.9,9,[0,1],2);
   if(G.P.length){const m=new THREE.Mesh(tnGeo(G),TN.mat);m.userData.g8=true;m.userData.rt18=1;rtJm(m,i);world.add(m);}});
  RT.houses=n;TN.occ=null;});}
{const _t=tnBuild;tnBuild=function(lv){const r=_t.apply(this,arguments);if(rtIs(lv))try{rtTown(lv);}catch(e){rtLog(e,'town');}return r;};}
// [1.3-STREET] 的カーブミラー（急彎外側）會剛好放在路口正中間 → 這一關不放（郵筒、站牌、販賣機也不放，路口附近是自己的街廓）
{const _p=stPlan;stPlan=function(lv){const P=_p.apply(this,arguments);if(rtIs(lv))P.mirrors=P.mail=P.bus=P.vend=false;return P;};}
// 街景房子的網格原本 200 m 一塊；這一關路一直轉彎，改 100 m 一塊，背後和轉彎過去的那幾塊就不用畫（高畫質省 3～6 萬三角形）。建完還原
{const _w=v21sWorld;v21sWorld=function(lv){if(!rtIs(lv))return _w.apply(this,arguments);const a=V21S.CH,b=V25.CH;let v=b;V21S.CH=100;Object.defineProperty(V25,'CH',{configurable:true,enumerable:true,get:()=>100,set:x=>{v=x;}});
  try{const r=_w.apply(this,arguments);rtTag();return r;}finally{V21S.CH=a;Object.defineProperty(V25,'CH',{configurable:true,enumerable:true,writable:true,value:v});}};}
/* 看不到的街景不畫：每 270 m 就轉彎，轉過去以後的街道、下一個路口的房子都被轉角的房子擋住 → 還沒轉過去就不畫；已經轉過去的前一段也不畫。
   遠的（45 m 以上）、已經開過的用原本就有的簡化版（每塊網格前面的那一段）。標準、高畫質各省 2～4 萬三角形 */
const RT_FAR=130;   // 直路最長 118 m，更遠的都在轉角或彎道後面
function rtTag(){for(const m of V21S.chunks){const b=m.geometry.boundingSphere.center;let k=0,q=1e18;for(let s=0;s<totalLen;s+=6){const p=posAt(s,0),d=(p.x-b.x)**2+(p.z-b.z)**2;if(d<q){q=d;k=s;}}m.userData.rtS=k;}}
{const _c=v23Cull;v23Cull=function(){const r=_c.apply(this,arguments);try{const N=L&&rtIs(L)&&L._st&&L._st.rt;if(N&&V23.cullT===VIS.frameN){const cam=camera.position,k=Math.max(0,N.k),s=sim.s,a=k&&s>RT_X[k-1]+117?RT_X[k-1]-30:-1e9,b=RT_X[k]+RT_L+(s<RT_X[k]+5?45:130);
  for(const m of RT.jm){const j=m.userData.rtJ,v=!(j<k&&s>RT_X[k-1]+117||m.userData.rt18&&j>k);if(m.visible!==v)m.visible=v;}   // 我自己的標線、房子：每個路口一組
  for(const m of V21S.chunks){const u=m.userData,g=m.geometry,d=g.boundingSphere.center.distanceTo(cam)-g.boundingSphere.radius;if(!u.v23far&&(d>RT_FAR||u.rtS<a||u.rtS>b)){u.v23far=true;m.visible=false;}
   if(u.r2)continue;const n=u.v21s.cut[Math.min(V21S.tier,u.rtS<s-45?0:d>45?1:2)];if(g.drawRange.count!==n)g.setDrawRange(0,n);}}}catch(e){rtLog(e,'cull');}return r;};}
{const _f=s2Frame;s2Frame=function(){const r=_f.apply(this,arguments);try{const N=L&&rtIs(L)&&L._st&&L._st.rt;if(N&&S2.meshes.length&&S2.world===world){const k=Math.max(0,N.k),s=sim.s;
  for(const m of S2.meshes){const u=m.userData.s2,j=Math.round((u.s0+S2.CH/2-150)/280),v=u.s1>s-S2.BACK&&u.s0<s+S2.AHEAD&&!(j>k||j<k&&s>RT_X[k-1]+117);if(m.visible!==v)m.visible=v;}}}catch(e){rtLog(e,'s2');}return r;};}
// 追車視角：整塊都在車子後面 20 公尺以外的街景只留底（高畫質那種照路程排好的網格，開過以後細節還留著，但鏡頭看不到）
{const _l=r2LodFrame;r2LodFrame=function(){const r=_l.apply(this,arguments);try{if(L&&rtIs(L)&&state==='run'&&!VIEW.cockpit){const s=sim.s-70;for(const m of V25.meshes){const u=m.userData.r2;if(!u||!(m.userData.rtS<s))continue;if(u.rtB==null){let b=0;while(b<u.n&&u.keys[b]<-1e8)b++;u.rtB=b?u.cum[b-1]:0;}if(m.geometry.drawRange.count>u.rtB)m.geometry.setDrawRange(0,u.rtB);}}}catch(e){rtLog(e,'r2');}return r;};}
/* 極高：車漆的即時反射（128×128，每次畫一面）會把整條街再畫一次，是這一關極高最重的地方。
   反射裡的街景改用同一份網格裡最大的那些面（牆、屋頂；每塊最多 1500 個三角形，共用頂點、只多一份索引），行人、30 公尺外的車、路邊小東西、遠山不入鏡。主畫面、鏡子不變 */
const RT_PXN=1500;
function rtProxy(m){const g=m.geometry;if(m.userData.rtP&&m.userData.rtP.g===g)return m.userData.rtP.p;const A=g.attributes.position,D=A.isInterleavedBufferAttribute?A.data.array:A.array,st=A.isInterleavedBufferAttribute?A.data.stride:A.itemSize,of=A.isInterleavedBufferAttribute?A.offset:0,ix=g.index?g.index.array:null,n=((ix?ix.length:A.count)/3)|0,S=new Float32Array(n),T=[4,3,2.2,1.6,1.1,.7,.4],C=T.map(()=>0);
 for(let i=0;i<n;i++){const a=(ix?ix[i*3]:i*3)*st+of,b=(ix?ix[i*3+1]:i*3+1)*st+of,c=(ix?ix[i*3+2]:i*3+2)*st+of,x1=D[b]-D[a],y1=D[b+1]-D[a+1],z1=D[b+2]-D[a+2],x2=D[c]-D[a],y2=D[c+1]-D[a+1],z2=D[c+2]-D[a+2],q=Math.hypot(y1*z2-z1*y2,z1*x2-x1*z2,x1*y2-y1*x2)/2;S[i]=q;for(let j=0;j<T.length;j++)if(q>=T[j])C[j]++;}
 let k=0;while(k<T.length-1&&C[k+1]<=RT_PXN)k++;const I=[];for(let i=0;i<n&&I.length<RT_PXN*3;i++)if(S[i]>=T[k])for(let j=0;j<3;j++)I.push(ix?ix[i*3+j]:i*3+j);
 const p=new THREE.BufferGeometry();for(const a in g.attributes)p.setAttribute(a,g.attributes[a]);p.setIndex(new THREE.BufferAttribute(new Uint32Array(I),1));p.boundingSphere=g.boundingSphere;p.boundingBox=g.boundingBox;p.userData.shared=true;m.userData.rtP={g,p};RT.px.push(p);return p;}
const RT_RSW=[],RT_RHD=[];
{const _h=hq2ReflFace;hq2ReflFace=function(){if(!(L&&rtIs(L)&&hqLevel()>=2&&state!=='menu'))return _h.apply(this,arguments);RT_RSW.length=RT_RHD.length=0;
 try{const hide=o=>{if(o&&o.visible){o.visible=false;RT_RHD.push(o);}};
  for(const a of[V25.meshes,S2.meshes])for(const m of a)if(m.visible){const p=rtProxy(m);RT_RSW.push(m,m.geometry);m.geometry=p;}
  for(const o of sky.children)if(o.isMesh&&o.material.vertexColors&&o.material.depthWrite===false&&o.geometry.attributes.position.count>600)hide(o);   // 遠山：市區裡都被房子擋住
  for(const k in V23C.types){hide(V23C.types[k].near);hide(V23C.types[k].far);}for(const o of world.children)if(o.isInstancedMesh&&(o.userData.r2t||o.userData.lbSh||o.userData.lbNo))hide(o);
  if(RT.O)for(const o of RT.O.all)if(o.visible&&(o.position.x-sim.x)**2+(o.position.z-sim.z)**2>900)hide(o);
  return _h.apply(this,arguments);}finally{for(let i=0;i<RT_RSW.length;i+=2)RT_RSW[i].geometry=RT_RSW[i+1];for(const o of RT_RHD)o.visible=true;RT_RSW.length=RT_RHD.length=0;}};}
/* ---------- 其他車、行人走的線：每 0.5 m 一點（建關時算好，開車中只查表） ---------- */
function rtPath(f){const q=[],mk={},o={p:q,mk,L(x,z){const n=q.length;if(!n||Math.hypot(q[n-1][0]-x,q[n-1][1]-z)>.02)q.push([x,z]);},M(k){mk[k]=q.length-1;}};f(o);
 const U=[0];for(let i=1;i<q.length;i++)U.push(U[i-1]+Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]));const len=U[U.length-1],n=Math.floor(len/.5)+1,X=new Float32Array(n),Z=new Float32Array(n),H=new Float32Array(n);let k=0;
 for(let i=0;i<n;i++){const u=i*.5;while(k<U.length-2&&U[k+1]<u)k++;const t=clamp((u-U[k])/Math.max(1e-6,U[k+1]-U[k]),0,1);X[i]=q[k][0]+(q[k+1][0]-q[k][0])*t;Z[i]=q[k][1]+(q[k+1][1]-q[k][1])*t;}
 for(let i=0;i<n;i++){const a=Math.max(0,i-1),b=Math.min(n-1,i+1);H[i]=Math.atan2(X[b]-X[a],Z[b]-Z[a]);}const u={};for(const m in mk)u[m]=U[mk[m]];return{n,len:(n-1)*.5,X,Z,H,u};}
function rtAt(P,u,off,o){const f=clamp(u*2,0,P.n-1.001),i=Math.floor(f),t=f-i;let h=P.H[i],d=P.H[i+1]-h;if(d>Math.PI)d-=2*Math.PI;else if(d<-Math.PI)d+=2*Math.PI;h+=d*t;o.x=P.X[i]+(P.X[i+1]-P.X[i])*t+Math.cos(h)*off;o.z=P.Z[i]+(P.Z[i+1]-P.Z[i])*t-Math.sin(h)*off;o.h=h;return o;}   // off＝往車子的左邊
function rtPaths(J){const R=RT_R,E=RT_E,EL=RT_EL,on=J.laOn,Lp=(o,x,l)=>{const p=J.P(x,l);o.L(p.x,p.z);},arc=(o,cx,cl,r,a0,a1)=>{for(let k=1;k<=16;k++){const a=a0+(a1-a0)*k/16;Lp(o,cx+Math.cos(a)*r,cl+Math.sin(a)*r);}},S=(o,s,d)=>{const p=posAt(clamp(s,0,totalLen),d);o.L(p.x,p.z);};
 const D=RT_DEF[J.k],leave=(o,Q,x)=>{const q=(a,b)=>{const p=Q.P(a,b);o.L(p.x,p.z);};q(x,EL-6.5);for(let k=1;k<=12;k++){const a=k/12*GQ90;q(x-5+Math.cos(a)*5,EL-6.5+Math.sin(a)*5);}q(x-5-24,EL-1.5);};   // 左邊支路：開到底左轉離開
 const prev=J.k?{P:(a,b)=>gAt(posAt(RT_X[J.k-1],0),fkH(RT_X[J.k-1]),a,b)}:null;
 const back=(o)=>{for(let s=J.X-1;s>=(J.k?RT_X[J.k-1]+RT_L:3);s-=1)S(o,s,-1.5-3*rtW(D,s)+(on+1.5+D.wd)*clamp((s-J.X+20)/19,0,1));if(prev)leave(o,prev,R-1.5);};
 return{
  on:rtPath(o=>{Lp(o,E-1.5,on-5-24);Lp(o,E-1.5,on-5);arc(o,E-6.5,on-5,5,0,GQ90);Lp(o,RT_FS,on);o.M('stop');Lp(o,R+3,on);o.M('conf');Lp(o,0,on);o.M('out');back(o);}),
  same:rtPath(o=>{for(let s=J.X-150;s<J.X+RT_ST-1;s+=1)S(o,s,1.5);Lp(o,RT_ST-.1,1.5);o.M('stop');Lp(o,0,1.5);Lp(o,E-6.5,1.5);arc(o,E-6.5,6.5,5,-GQ90,0);Lp(o,E-1.5,34);}),
  opp:rtPath(o=>{Lp(o,E-10,J.rt?-1.5:on);Lp(o,RT_FS,J.rt?-1.5:on);o.M('stop');Lp(o,R+10,J.rt?-1.4:on);Lp(o,RT_OW,-1.0);o.M('mid');arc(o,RT_OW,4.7,5.7,-GQ90,-Math.PI);leave(o,J,R-1.5);}),
  xL:rtPath(o=>{Lp(o,R+6.5+24,EL-1.5);Lp(o,R+6.5,EL-1.5);arc(o,R+6.5,EL-6.5,5,GQ90,Math.PI);Lp(o,R+1.5,BANK+7);o.M('stop');Lp(o,R+1.5,-R);for(let s=J.X+RT_L;s<J.X+RT_L+150&&s<totalLen;s+=1)S(o,s,1.5);}),
  xR:rtPath(o=>{for(let s=Math.min(totalLen,J.X+RT_L+(J.k<4?130:100));s>J.X+RT_L+12.95-R;s-=1)S(o,s,-1.5);Lp(o,R-1.5,-12.9);o.M('stop');leave(o,J,R-1.5);})};}
