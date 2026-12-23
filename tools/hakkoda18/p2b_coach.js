/* ---------- 對向的遊覽車：高地板（車高 3.55 m）、側面大窗、前面沒有路線公車的行先顯示器、下面是行李艙，駕駛座有人（右駕、制服、白手套） ----------
   遊戲原本的觀光巴士（[1.6.1-BIG] coach）前臉還是路線公車的樣子，這一關另外做一台；車殼、輪子、LOD、煞車燈都走同一套（bgSpecFor → bgMake），其他關卡的巴士不變。
   碰撞框照舊（長 10.9、寬 2.5）。玻璃在這台用半透明的，看得到駕駛和座位。 */
const HD_CO={glass:null,W:0x7a1a26,G:0xc9a04a};
function hdCoachSpec(){if(BIG.spec&&BIG.spec.hd18)return BIG.spec.hd18;BIG.spec=BIG.spec||{};const ss=CM.ss,cl=CM.cl,ZF=5.4,ZR=-5.4,H0=1.225,yR=3.5,bl=1.86,blF=1.3,wsB=blF+.05,zw0=ZF-.03,zw1=ZF-.62,zRr=ZR+.2;
 const S=Object.assign({},bgBusSpec(true,false)),win=[[-5.16,-3.32],[-3.27,-1.43],[-1.38,.46],[.51,2.35],[2.4,4.2],[4.28,ZF-.3]];
 const yRoof=z=>{if(z>=zw1){const t=cl((zw0-z)/(zw0-zw1),0,1);return wsB+(yR-wsB)*(1-Math.pow(1-t,2.35));}if(z>=zRr)return yR+.02*Math.sin(Math.PI*(zw1-z)/(zw1-zRr));const t=cl((z-ZR)/(zRr-ZR),0,1);return bl+.08+(yR-bl-.08)*(1-Math.pow(1-t,2.2));};
 const gz=[ZR,ZR+.004,ZR+.012,ZR+.03,ZR+.06,ZR+.1,ZR+.15,zRr];for(let z=-4.8;z<4.4;z+=.6)gz.push(z);for(let i=0;i<=11;i++){const u=i/11;gz.push(zw1+(zw0-zw1)*(1-(1-u)*(1-u)));}
 const pillars=[];for(let i=0;i<win.length-1;i++)pillars.push([win[i][1],win[i+1][0]]);
 Object.assign(S,{ht:yR,belt:z=>z>ZF-1.22?bl-(bl-blF)*ss(ZF-1.22,ZF-1.08,z):bl,SIDE:[[bl-.08,.998],[bl-.45,1],[1.0,1],[.7,1],[.45,.992]],zx:[ZF-1.22,ZF-1.15,ZF-1.08],zRf:zw1,zRr,yRoof,gz,win,pillars,cF:[.42,.16],
  xr:z=>H0*.95-.09*ss(zw1-.05,zw0,z)-.02*ss(zRr,ZR,z),bands:[[win[0][0],win[win.length-1][1],'g']],gTop:.16,wsW:.95,blW:.8,cy:1.1,mirY:-3.2,plF:.4,plR:.62,hd18:1,extra:hdCoachExtra,far:hdCoachFar,details:hdCoachDet,lodD:[70,150]});
 S.key='bg_hd18';CAR_SPECS[S.key]=S;CAR_SPECS[S.key+'lo']=Object.assign({},S,{lod:1});return BIG.spec.hd18=S;}
function hdCoachDet(c){const {C,body,headB,lampB,glassB,ribbon,patch,K,onEnd,S}=c,H0=S.H0,ZF=S.ZF,ZR=S.ZR,BK=BG_C(0x101214),DK=BG_C(0x26292d),AMB=BG_C(0xff9a1a),P1=BG_C(HD_CO.W),G1=BG_C(HD_CO.G),PT=CM.paint(.93);
 // 前臉：整片白色車頭，下面是橫的酒紅腰線；大燈是左右各一組橫長的（不是路線公車的小方燈）
 patch(body,1,K(-H0*.8),K(H0*.8),.86,.98,.006,P1,1);ribbon(body,1,.86,.98,onEnd(H0*.75,.42),.006,P1);patch(body,1,K(-H0*.8),K(H0*.8),.99,1.02,.007,G1,1);ribbon(body,1,.99,1.02,onEnd(H0*.75,.42),.007,G1);
 ribbon(body,1,.55,.8,onEnd(H0*.44,.2),.006,BK);ribbon(headB,1,.6,.75,onEnd(H0*.5,.12),.012,C.WHT);ribbon(body,1,.76,.8,onEnd(H0*.5,.2),.013,AMB);
 patch(body,1,K(-H0*.42),K(H0*.42),.56,.78,.008,DK,1);for(let i=0;i<3;i++)patch(body,1,K(-H0*.4),K(H0*.4),.6+i*.06,.62+i*.06,.014,BG_C(0x8f969c),1);
 patch(body,1,K(-H0*.97),K(H0*.97),.3,.5,.012,PT,1);ribbon(body,1,.3,.5,onEnd(H0*.9,.3),.012,PT);
 // 後面
 ribbon(body,-1,.6,1.4,onEnd(H0*.72,.05),.004,BK);ribbon(lampB,-1,.64,1.24,onEnd(H0*.76,.035),.007,C.WHT);ribbon(body,-1,1.26,1.36,onEnd(H0*.76,.035),.006,AMB);patch(body,-1,K(-.6),K(.6),.58,1.25,.006,DK,2);patch(body,-1,K(-H0*.98),K(H0*.98),.32,.52,.012,PT,1);ribbon(body,-1,.32,.52,onEnd(H0*.9,.25),.012,PT);
 // 側面：酒紅腰線往車尾揚起、金色細線、行李艙的門縫
 const up=z=>.42*CM.ss(-1.5,-5.2,z);bgStrip(c,body,.34,.42,ZR+.05,ZF-.05,.005,BK,.25);bgStrip(c,body,z=>.86+up(z)*.5,z=>.98+up(z),ZR+.12,ZF-.4,.004,P1,.2);bgStrip(c,body,z=>.99+up(z),z=>1.02+up(z),ZR+.12,ZF-.4,.004,G1,.2);
 // 車頂：扁平的冷氣罩
 emgRBox(body,-.82,.82,S.ht-.01,S.ht+.09,-3.4,.6,.07,PT);
 // 大型兔耳後照鏡（從車頂前緣往下垂）
 for(const s of[1,-1]){const x0=s*(H0-.16),xm=s*(H0+.17);bgCyl(body,[x0,S.ht-.2,ZF-.5],[xm,S.ht-.36,ZF+.22],.03,6,BK);bgCyl(body,[xm,S.ht-.36,ZF+.22],[xm,2.72,ZF+.3],.028,6,BK);
  emgRBox(body,xm-.06,xm+.06,2.05,2.74,ZF+.2,ZF+.42,.04,CM.paint(.98));glassB.geo(CM.T(new THREE.PlaneGeometry(.2,.58),xm,2.4,ZF+.192,0,Math.PI,0),BG_C(0x9fb2c4));}}
// 駕駛（右駕：車的右邊＝−x）：深藍制服、制帽、白手套，雙手扶方向盤；旁邊是儀表台
function hdDriver(X,q){const x=-.55,z=4.42,NV=BG_C(0x1f2a44),SK=BG_C(0xd9b28c),WH=BG_C(0xf0f1f2),HR=BG_C(0x23201e),BK=BG_C(0x16181a),n=q>=2?12:8,sp=(a,b,c,rx,ry,rz,col)=>X.geo(CM.T(new THREE.SphereGeometry(1,n,q>=2?8:6),a,b,c,0,0,0,rx,ry,rz),col);
 emgRBox(X,x-.26,x+.26,1.2,2.05,z-.36,z-.22,.06,BG_C(0x3a3e45));emgRBox(X,x-.13,x+.13,2.06,2.32,z-.36,z-.25,.05,BG_C(0x3a3e45));                                   // 椅背、頭枕
 X.geo(CM.T(new THREE.CylinderGeometry(.17,.2,.56,n),x,1.62,z-.06,0,0,0,1.12,1,.72),NV);sp(x,1.88,z-.06,.235,.085,.135,NV);                                            // 上身、肩
 X.quad([x-.05,1.92,z+.09],[x+.05,1.92,z+.09],[x-.02,1.66,z+.095],[x+.02,1.66,z+.095],WH,[0,0,1]);X.quad([x-.018,1.9,z+.1],[x+.018,1.9,z+.1],[x-.014,1.66,z+.105],[x+.014,1.66,z+.105],BG_C(0x7a1a26),[0,0,1]);   // 襯衫、領帶
 X.geo(CM.T(new THREE.CylinderGeometry(.05,.055,.1,8),x,1.97,z-.04),SK);sp(x,2.12,z-.02,.098,.125,.112,SK);sp(x,2.13,z-.045,.104,.12,.108,HR);sp(x,2.115,z+.012,.096,.108,.092,SK);
 X.geo(CM.T(new THREE.CylinderGeometry(.135,.112,.075,n),x,2.24,z-.02),NV);X.geo(CM.T(new THREE.CylinderGeometry(.114,.114,.03,n),x,2.2,z-.02),BK);emgRBox(X,x-.085,x+.085,2.175,2.19,z+.06,z+.17,.006,BK);   // 制帽、帽簷
 for(const s of[1,-1]){bgCyl(X,[x+s*.22,1.84,z-.05],[x+s*.26,1.6,z+.17],.05,7,NV);bgCyl(X,[x+s*.26,1.6,z+.17],[x+s*.19,1.62,z+.42],.043,7,NV);sp(x+s*.185,1.63,z+.46,.045,.045,.05,WH);}
 {const t=new THREE.TorusGeometry(.23,.017,6,q>=2?20:12);t.rotateX(-1.05);t.translate(x,1.6,z+.46);X.geo(t,BK);bgCyl(X,[x,1.58,z+.45],[x,1.36,z+.6],.03,6,BK);}
 emgRBox(X,-1.02,1.02,1.2,1.42,4.86,5.24,.06,BG_C(0x2b2e33));emgRBox(X,x-.26,x+.26,1.4,1.52,4.9,5.12,.05,BK);}
function hdCoachExtra(X,LP,HD,D,q,S){const {ZF,ZR,H0}=S,BK=BG_C(0x121416),DK=BG_C(0x25282c),FR=BG_C(0x33373c),M=bgMats(),side=(y,z)=>emgSideXs(S,y,z);
 for(const s of[1,-1]){bgWheel(X,s*S.trk,S.rW,S.axF,S.rW,S.tw,s,'b',q,{rr:.62});bgWheel(X,s*S.trk,S.rW,S.axR,S.rW,S.tw,s,'d',q,{rr:.62,dual:q>=2});}
 for(const z of[S.axF,S.axR])for(const s of[1,-1]){const g=new THREE.CylinderGeometry(S.arR-.01,S.arR-.01,.32,q>=2?16:8,1,true,Math.PI/2,Math.PI);g.rotateZ(Math.PI/2);g.translate(s*(H0-.2),S.rW,z);X.geo(g,BK);}
 bgBox(X,-H0+.05,H0-.05,.24,.36,ZR+.2,ZF-.2,DK);
 // 前門（左前方一片大門，上半是玻璃）
 {const a=4.36,b=ZF-.26,F=y=>side(y,(a+b)/2)+.008;for(const[y0,y1,col,o]of[[.42,1.28,FR,0],[.5,1.24,BG_C(0xeceae4),.004]]){const m=o?.05:0;X.quad([side(y0,a+m)+.006+o,y0,a+m],[side(y0,b-m)+.006+o,y0,b-m],[side(y1,a+m)+.006+o,y1,a+m],[side(y1,b-m)+.006+o,y1,b-m],col,[1,0,0]);}bgCyl(X,[F(.9)+.02,.8,b-.14],[F(1.1)+.02,1.15,b-.14],.013,5,BG_C(0xb9bec3));}
 // 行李艙：每側 3 片門的縫＋把手
 for(const s of[1,-1]){const sm=(z0,z1,y0,y1)=>{const v=(y,z)=>[s*(side(y,z)+.0045),y,z];X.quad(v(y0,z0),v(y0,z1),v(y1,z0),v(y1,z1),FR,[s,0,0]);};for(const z of[-1.95,-.35,1.25,2.7])sm(z-.008,z+.008,.5,1.62);sm(-1.95,2.7,1.612,1.628);sm(-1.95,2.7,.495,.51);for(const z of[-1.15,.45,1.97])sm(z-.09,z+.09,.66,.7);}
 // 擋風玻璃上緣的白色車頂前緣、車內天花板（不然從玻璃看進去會看到天空）
 {const zt=y=>bgInv(S.yRoof,y,S.zRf,ZF-.03),n=5;for(let i=0;i<n;i++){const y0=lerp(3.0,3.49,i/n),y1=lerp(3.0,3.49,(i+1)/n),a=zt(y0)+.014,b=zt(y1)+.014,w0=S.xr(a)+.006,w1=S.xr(b)-(i===n-1?.03:0);X.quad([-w0,y0,a],[w0,y0,a],[-w1,y1,b],[w1,y1,b],i?CM.paint(1):BK,[0,.4,1]);}
  bgBox(X,-H0*.93,H0*.93,3.36,3.4,ZR+.25,4.72,BG_C(0xc9c7c0));for(const s of[1,-1])bgBox(X,s*.62,s*1.1,3.14,3.36,ZR+.3,4.3,BG_C(0xb9b6ae));}
 // 車內：地板以上看得到的椅背、頭枕，坐了幾位乘客
 {const R=rng(18501),sn=q>=2?8:6,sm=q>=2?6:4,ST=BG_C(0x47506b),HW=BG_C(0xe6e6e0),CO=[0x2b3346,0x6a2e36,0x5a5e48,0xb9a98c,0x3b3d42].map(BG_C),SK=BG_C(0xd9b28c),HR=[0x1d1a18,0x3a2a20,0x6b6660].map(BG_C);for(let z=-4.5;z<3.6;z+=.92)for(const x of[-.86,-.44,.44,.86]){if(q>=2)emgRBox(X,x-.19,x+.19,1.8,2.36,z-.1,z,.05,ST);else bgBox(X,x-.19,x+.19,1.8,2.36,z-.1,z,ST);if(q>=2)bgBox(X,x-.12,x+.12,2.2,2.37,z-.004,z+.006,HW);
   if(R()<.42){X.geo(CM.T(new THREE.SphereGeometry(1,sn,sm),x,2.3,z+.14,0,0,0,.095,.12,.1),SK);X.geo(CM.T(new THREE.SphereGeometry(1,sn,sm),x,2.33,z+.115,0,0,0,.105,.115,.105),HR[R()*3|0]);X.geo(CM.T(new THREE.SphereGeometry(1,sn,sm),x,2.02,z+.14,0,0,0,.2,.2,.12),CO[R()*5|0]);}}}
 hdDriver(X,q);
 // 後窗的上下塗裝面、煞車燈、車牌、「貸切」小牌（擋風玻璃左下，不是行先顯示器）
 {const zb=y=>bgInv(S.yRoof,y,ZR,S.zRr)-.01,pan=(y0,y1,col)=>{const a=zb(y0),b=zb(y1),w=H0*.86;X.quad([w,y0,a],[-w,y0,a],[w,y1,b],[-w,y1,b],col,[0,0,-1]);};pan(S.belt(ZR)+.08,2.35,CM.paint(.97));pan(S.ht-.32,S.ht-.02,CM.paint(.97));}
 LP.geo(CM.T(new THREE.BoxGeometry(.5,.05,.02),0,S.ht-.12,ZR-.012),Object.assign(BG_C(0xffffff),{led:1}));bgPlate(D,true,0,.41,ZF+.02,'F',true);bgPlate(D,true,0,.66,ZR-.015,'B',true);
 {const y=1.5,zt=bgInv(S.yRoof,y,S.zRf,ZF-.03);bgDecal(D,M.decal,'kasi',.36,.18,.72,y,zt+.012,'F');}bgDecal(D,M.decal,'kanko',1.5,.375,side(1.38,-3.4)+.01,1.4,-3.6,'L');bgDecal(D,M.decal,'kanko',1.5,.375,-(side(1.38,-3.4)+.01),1.4,-3.6,'R');}
function hdCoachMid(b,S,col){const {ZF,ZR,H0}=S,yR=S.ht,P=BG_C(col),G=BG_C(0x1f2831),K=BG_C(0x141619),T=BG_C(HD_CO.W),bl=S.belt(0),n=6;
 emgRBox(b,-H0,H0,.34,bl,ZR,ZF,.1,P);emgRBox(b,-H0*.97,H0*.97,bl-.05,yR,ZR+.03,ZF-.5,.12,P);bgBox(b,-H0*.985,H0*.985,bl+.06,3.2,ZR+.24,ZF-.95,G);   // 車身、側面大窗
 for(let i=0;i<n;i++){const y0=lerp(S.belt(ZF)+.06,yR-.02,i/n),y1=lerp(S.belt(ZF)+.06,yR-.02,(i+1)/n),z0=bgInv(S.yRoof,y0,S.zRf,ZF-.03)+.01,z1=bgInv(S.yRoof,Math.min(y1,yR-.03),S.zRf,ZF-.03)+.01,w=H0*.9;b.quad([-w,y0,z0],[w,y0,z0],[-w,y1,z1],[w,y1,z1],G,[0,.3,1]);for(const s of[1,-1])b.quad([s*w,y0,ZF-1],[s*w,y0,z0],[s*w,y1,ZF-1],[s*w,y1,z1],i>n-2?P:G,[s,0,0]);}
 bgBox(b,-H0-.006,H0+.006,.87,.99,ZR+.2,ZF-.1,T);bgBox(b,-H0*.85,H0*.85,.87,.99,ZF-.05,ZF+.012,T);bgBox(b,-H0*.85,H0*.85,2.36,3.15,ZR-.012,ZR+.2,G);
 for(const s of[1,-1]){bgBox(b,s*(H0-.62),s*(H0-.1),.6,.76,ZF,ZF+.016,BG_C(0xffffff));bgBox(b,s*(H0-.3),s*(H0-.08),.64,1.26,ZR-.016,ZR,BG_C(0x8a1510));bgBox(b,s*(H0+.1),s*(H0+.23),2.05,2.74,ZF+.2,ZF+.4,P);bgBox(b,s*(H0-.1),s*(H0+.18),3.1,3.16,ZF-.3,ZF+.28,K);}
 for(const z of[S.axF,S.axR])for(const s of[1,-1])bgMidWheel(b,s*S.trk,S.rW,z,S.rW,S.tw,s);}
function hdCoachFar(b,S,col){const {ZF,ZR,H0}=S,P=BG_C(col),G=BG_C(0x1f2831);bgBox(b,-H0,H0,.34,S.ht,ZR,ZF-.3,P);bgBox(b,-H0,H0,.34,1.3,ZF-.3,ZF,P);bgBox(b,-H0-.01,H0+.01,1.95,3.2,ZR+.2,ZF-.9,G);bgBox(b,-H0*.9,H0*.9,1.36,3.35,ZF-.31,ZF-.2,G);bgBox(b,-H0-.008,H0+.008,.87,.99,ZR+.1,ZF-.2,BG_C(HD_CO.W));
 for(const z of[S.axF,S.axR])for(const s of[1,-1])b.geo(CM.T(new THREE.CylinderGeometry(S.rW,S.rW,.3,8),s*S.trk,S.rW,z,0,0,Math.PI/2),BG_C(0x15171a));}
function hdCoGlass(){if(HD_CO.glass)return HD_CO.glass;const m=new THREE.MeshPhongMaterial({color:0x2a3640,transparent:true,opacity:.42,shininess:120,specular:0x9fb0c0,envMap:ENV,combine:THREE.MixOperation,reflectivity:.24,depthWrite:false,side:THREE.DoubleSide});m.userData.shared=true;return HD_CO.glass=m;}
{const _s=bgSpecFor;bgSpecFor=function(type,snow,P){return type==='coach'&&hdIs(L)?hdCoachSpec():_s(type,snow,P);};}
{const _m=bgMidGeo;bgMidGeo=function(S,col){if(!S.hd18)return _m(S,col);const K=S.key+'|m|'+col;if(BIG.far[K])return BIG.far[K];const b=new CM.Buf();hdCoachMid(b,S,col);bgAO(b,.12,1.2);const g=b.build();g.userData.shared=true;return BIG.far[K]=g;};}
{const _g=bgGeo;bgGeo=function(S,q){const o=_g(S,q);if(S.hd18)o.hd18=1;return o;};}
{const _l=bgLevel;bgLevel=function(G,paint,tl){const g=_l(G,paint,tl);if(G.hd18){g.children[1].material=hdCoGlass();g.children[1].renderOrder=2;}return g;};}
// 影子：近景模型 2 萬多個三角形不用再畫第二次，改由遠景外形（一百多個）投影；這片不畫顏色也不寫深度
{const _u=bgUpgrade;bgUpgrade=function(g,type,snow,P,keep){const lod=_u.apply(this,arguments);if(!lod||!lod.userData.big16.S.hd18)return lod;const {S,paint}=lod.userData.big16;
  const m=HD_CO.sh||(HD_CO.sh=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false}));m.userData.shared=true;const px=new THREE.Mesh(bgFarGeo(S,paint),m);px.name='hdCoSh';px.userData.big16=1;g.add(px);
  let blob=null;g.traverse(o=>{if(o.isMesh&&o.geometry===shadowGeo)blob=o;});g.userData.visCast={cast:[px],blob,on:null};return lod;};}
