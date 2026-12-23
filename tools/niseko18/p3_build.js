/* ---------- 房子：峠頂的休息站、二世谷的木屋（原創造型，不仿任何真實飯店） ---------- */
// 本地座標：x 沿牆、y 往上、z 朝馬路（+z＝面向路）；F＝世界矩陣
function nisFrameM(s,d,turn){const p=posAt(s,d),h=p.h+(d>0?-Math.PI/2:Math.PI/2)+(turn||0);return{M:new THREE.Matrix4().makeRotationY(h).setPosition(p.x,p.y,p.z),h,p};}
const nisBx=(W,F,x0,x1,y0,y1,z0,z1,c)=>{const g=new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0);g.translate((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);W.geo(g.applyMatrix4(F.M),c);};
const _nisV=new THREE.Vector3();const nisPt=(F,x,y,z)=>{_nisV.set(x,y,z).applyMatrix4(F.M);return[_nisV.x,_nisV.y,_nisV.z];};
const nisDir=(F,x,y,z)=>{_nisV.set(x,y,z).transformDirection(F.M);return[_nisV.x,_nisV.y,_nisV.z];};
// 窗：不吃光的亮面（k 亮度）；貼圖格 A 兩扇＋窗簾、B 四扇＋上氣窗、C 雙開門、D 販賣機、E 拉上窗簾（nisWinTex）
const NIS_WC={A:[0,0,256,256],B:[256,0,256,256],C:[0,256,256,256],D:[256,256,128,256],E:[384,256,128,256]};
function nisWinTex(){return canvasTex(512,512,g=>{const fr='#2b2622',R=rng(907);g.fillStyle=fr;g.fillRect(0,0,512,512);
 const pane=(x,y,w,h,shop)=>{const q=g.createLinearGradient(0,y,0,y+h);q.addColorStop(0,'#ffffff');q.addColorStop(.55,'#f4ead8');q.addColorStop(1,'#cbb796');g.fillStyle=q;g.fillRect(x,y,w,h);if(shop)for(let i=0;i<6;i++){g.fillStyle='rgba(70,48,34,'+(.35+R()*.35)+')';const ww=12+R()*20,hh=h*(.18+R()*.3);g.fillRect(x+R()*(w-ww),y+h-hh,ww,hh);}g.fillStyle='rgba(255,255,255,.28)';g.beginPath();g.moveTo(x+w*.12,y);g.lineTo(x+w*.42,y);g.lineTo(x+w*.1,y+h);g.lineTo(x,y+h);g.lineTo(x,y+h*.4);g.fill();},
  cur=(x,y,w,h)=>{for(let i=0;i<w;i+=7){const v=200+((i/7)%2)*28+R()*14|0;g.fillStyle='rgb('+v+','+(v-14)+','+(v-38)+')';g.fillRect(x+i,y,7,h);}};
 pane(12,14,111,226);pane(133,14,111,226);cur(12,14,38,226);cur(206,14,38,226);g.fillStyle='#e9eef4';g.fillRect(4,240,248,16);
 for(let i=0;i<4;i++){pane(266+i*61,70,54,170,1);pane(266+i*61,12,54,50);}g.fillStyle='#e9eef4';g.fillRect(260,242,248,14);
 pane(18,276,102,214,1);pane(136,276,102,214,1);g.fillStyle='#c9a15a';g.fillRect(108,380,8,44);g.fillRect(140,380,8,44);
 g.fillStyle='#f6f9fc';g.fillRect(256,256,128,256);for(let r=0;r<3;r++)for(let i=0;i<6;i++){g.fillStyle=['#c33a30','#2f6fb5','#3d8a52','#d9a22c','#7a4a2e','#e8e8e8'][(i*5+r*2)%6];g.fillRect(266+i*18.5,272+r*56,13,36);g.fillStyle='#9fb0be';g.fillRect(264,312+r*56,112,5);}g.fillStyle='#39424b';g.fillRect(264,446,112,56);
 cur(392,268,112,230);});}
function nisWin(G,F,x0,x1,y0,y1,z,k,cool,cell){const A=nisPt(F,x0,y0,z),B=nisPt(F,x1,y0,z),C=nisPt(F,x1,y1,z),D=nisPt(F,x0,y1,z),c=cool?[.72*k,.84*k,.92*k]:[1*k,.76*k,.46*k],t=cool?[.8*k,.9*k,.96*k]:[1*k,.86*k,.6*k],w=(x1-x0)/(y1-y0),
  L=NIS_WC[cell||(cool?'D':w>1.7?'B':w<.62||k<.32?'E':'A')],u0=(L[0]+2)/512,u1=(L[0]+L[2]-2)/512,v1=1-(L[1]+2)/512,v0=1-(L[1]+L[3]-2)/512;for(const[p,q,u,v]of[[A,c,u0,v0],[B,c,u1,v0],[C,t,u1,v1],[A,c,u0,v0],[C,t,u1,v1],[D,t,u0,v1]]){G.P.push(...p);G.C.push(...q);G.U.push(u,v);}}
// 側牆的窗（開過來看到的是側面）：sx ±1＝哪一側，w 牆在 x=±w，z0～z1 牆的前後，fl 層數
function nisSideWin(G,F,w,z0,z1,y0,st,fl,lit,R){for(const sx of[1,-1]){const Q={M:F.M.clone().multiply(new THREE.Matrix4().makeRotationY(sx*Math.PI/2))};for(let k=0;k<fl;k++)for(let i=0;i<2;i++){if(R()<.18)continue;const c=lerp(z0,z1,(i+.5)/2)*-sx;nisWin(G,Q,c-.85,c+.85,y0+k*st,y0+k*st+1.55,w+.05,lit*(R()<.35?.3:1));}}}
// 小燈泡一串（掛在屋簷下，不吃光）
function nisBulbs(G,F,x0,x1,y,z,n,sag){const L=NIS_WC.E,u=(L[0]+60)/512,v=1-(L[1]+120)/512,K=[[1,.82,.5],[1,.7,.36],[.95,.9,.75]];for(let i=0;i<=n;i++){const t=i/n,x=x0+(x1-x0)*t,yy=y-sag*Math.sin(((t*3)%1)*Math.PI),r=.055,A=nisPt(F,x-r,yy-r,z),B=nisPt(F,x+r,yy-r,z),C=nisPt(F,x,yy+r,z);for(const p of[A,B,C]){G.P.push(...p);G.C.push(...K[i%3]);G.U.push(u,v);}}}
// 斜屋頂＋厚積雪：屋脊沿 x（ridge='x'）或沿 z
function nisRoof(W,F,x0,x1,z0,z1,y,rise,ov,ridge,t,col,top){const SN=top||CM.lin(0xe3eaf2),SS=CM.lin(0xb3c2d6);x0-=ov;x1+=ov;z0-=ov;z1+=ov;const mz=(z0+z1)/2,mx=(x0+x1)/2,V=(x,yy,z)=>nisPt(F,x,yy,z);
 const f=(yo,c,cs)=>{if(ridge==='x'){W.quad(V(x0,y+yo,z1),V(x1,y+yo,z1),V(x0,y+rise+yo,mz),V(x1,y+rise+yo,mz),c,nisDir(F,0,1,.5));W.quad(V(x0,y+yo,z0),V(x1,y+yo,z0),V(x0,y+rise+yo,mz),V(x1,y+rise+yo,mz),c,nisDir(F,0,1,-.5));}
  else{W.quad(V(x1,y+yo,z0),V(x1,y+yo,z1),V(mx,y+rise+yo,z0),V(mx,y+rise+yo,z1),c,nisDir(F,.5,1,0));W.quad(V(x0,y+yo,z0),V(x0,y+yo,z1),V(mx,y+rise+yo,z0),V(mx,y+rise+yo,z1),c,nisDir(F,-.5,1,0));}};
 f(t,SN);
 // 簷口：雪的厚度＋屋簷板
 const edge=(a,b,n)=>{const e=(p,yy)=>[p[0],p[1]+yy,p[2]];W.quad(e(a,0),e(b,0),e(a,t),e(b,t),SS,n);W.quad(e(a,-.28),e(b,-.28),e(a,0),e(b,0),col,n);};
 if(ridge==='x'){edge(V(x0,y,z1),V(x1,y,z1),nisDir(F,0,0,1));edge(V(x0,y,z0),V(x1,y,z0),nisDir(F,0,0,-1));for(const x of[x0,x1]){const n=nisDir(F,x===x0?-1:1,0,0);edge(V(x,y,z0),V(x,y+rise,mz),n);edge(V(x,y+rise,mz),V(x,y,z1),n);}}
 else{edge(V(x1,y,z0),V(x1,y,z1),nisDir(F,1,0,0));edge(V(x0,y,z0),V(x0,y,z1),nisDir(F,-1,0,0));for(const z of[z0,z1]){const n=nisDir(F,0,0,z===z0?-1:1);edge(V(x0,y,z),V(mx,y+rise,z),n);edge(V(mx,y+rise,z),V(x1,y,z),n);}}}
function nisGable(W,F,x0,x1,z,y,rise,c,axis){const n=axis==='x'?null:nisDir(F,0,0,z>0?1:-1);W.tri(nisPt(F,x0,y,z),nisPt(F,x1,y,z),nisPt(F,(x0+x1)/2,y+rise,z),c,n);}
/* 峠頂：道の駅風的木造兩層樓，正面大窗、門口的旗子和販賣機，停車場裡停著積雪的車 */
function nisPass(W,B,G){const F=nisFrameM(1640,30,0),L=CM.lin,WD=nisPm(0x7a553b),WD2=L(0x503627),CR=nisGw(0xd6cebf),BASE=nisGw(0x82858a),DK=L(0x2c2622);
 nisBx(W,F,-20,20,0,.7,-9,3,BASE);nisBx(W,F,-20,20,.7,3.9,-9,2.6,CR);nisBx(W,F,-20,20,3.9,7.2,-9,2.6,WD);nisBx(W,F,-20.2,20.2,3.75,4.05,-9,2.9,WD2);
 for(let x=-20;x<=20.01;x+=5)nisBx(W,F,x-.16,x+.16,.7,7.2,2.5,2.85,DK);
 for(let i=0;i<8;i++){const x=-20+i*5;if(i!==3&&i!==4)nisWin(G,F,x+.5,x+4.5,1.3,3.3,2.63,.62);nisWin(G,F,x+.45,x+4.55,4.5,6.6,2.63,.5+.12*((i*7)%3));}
 nisRoof(W,F,-20,20,-9,2.6,7.2,4.2,1.5,'x',.75,DK);for(const x of[-20,20])W.tri(nisPt(F,x,7.2,-9),nisPt(F,x,7.2,2.6),nisPt(F,x,11.4,-3.2),WD,nisDir(F,x>0?1:-1,0,0));
 // 門廊
 nisBx(W,F,-5.4,5.4,3.6,3.85,2.6,6.4,DK);nisBx(W,F,-5.6,5.6,3.85,4.4,2.5,6.7,L(0xe3eaf2));for(const x of[-5,5])nisBx(W,F,x-.18,x+.18,0,3.6,5.9,6.25,DK);nisWin(G,F,-4,-1.4,.75,3.2,2.66,.85,0,'B');nisWin(G,F,1.4,4,.75,3.2,2.66,.85,0,'B');nisWin(G,F,-1.3,1.3,.72,3.2,2.68,.95,0,'C');nisBulbs(G,F,-5.3,5.3,3.5,6.42,30,.16);
 {const q=nisPt(F,0,6.0,2.95);nisBoard(B,'alt',q[0],q[1],q[2],F.h,4.3,2.1);const t=nisPt(F,12.4,2.6,2.9);nisBoard(B,'toi',t[0],t[1],t[2],F.h,1.7,1.0);}
 // 販賣機（沒有品牌）、揚げいも的旗子
 for(const[x,c]of[[-9.2,0xb8342f],[-7.9,0x2f62a8],[-6.6,0xe6e8ea]]){nisBx(W,F,x-.52,x+.52,0,1.86,2.95,3.75,L(c));nisWin(G,F,x-.42,x+.42,.95,1.72,3.77,.95,1);}
 for(let i=0;i<5;i++){const x=8+i*1.9,a=nisPt(F,x,1.75,5.2),b=nisPt(F,x-.42,1.55,5.2);W.geo(CM.T(new THREE.CylinderGeometry(.03,.03,3.1,5),b[0],b[1],b[2]),L(0xdfe3e6));nisBoard(B,'agi',a[0],a[1]+.2,a[2],F.h,.74,1.98);}
 // 整夜停著的車：蓋滿雪（靠建築物那一側）
 nisSnowCar(W,F,-15.5,8.2,.06,0x35506e);nisSnowCar(W,F,-12.4,8.4,-.04,0x8a8f94);nisSnowCar(W,F,15.8,8.3,.03,0x7c2f2b);
 nisChim(W,F,13.5,-5.4,10.4,2.6);
 // 除雪堆在停車場兩頭
 for(const[x,z,r]of[[-31,6,3.6],[-33,1,4.4],[31,5,4],[33.5,0,4.6]]){const q=nisPt(F,x,0,z),g=new THREE.SphereGeometry(1,12,6,0,Math.PI*2,0,Math.PI/2);g.scale(r*1.35,r*.62,r);W.geo(CM.T(g,q[0],q[1]-.1,q[2],0,F.h),L(0xdde5ee));}
 nisSign(B,W,'park',1608,4.8,1.1,1.1,2.4);}
/* 二世谷：三種造型的木屋（尖屋頂 A-frame、兩層木屋、方盒子），前面是雪堆、招牌、燈 */
// 蓋著雪的車（車頭朝 +z）：車身、車窗一圈、車頂和引擎蓋上的雪；雪的邊緣有厚度
function nisSnowCar(W,F,x,z,yaw,col){const M=F.M.clone().multiply(new THREE.Matrix4().makeRotationY(yaw).setPosition(x,0,z)),Q={M,h:F.h+yaw},L=CM.lin,SN=L(0xe3eaf2),SS=L(0xb9c7d8),BD=L(col),GL=L(0x1c242c),BK=L(0x1a1a1c);
 const fr=(x0,z0,z1,y0,X0,Z0,Z1,y1,c,t)=>{const V=(a,b,d)=>nisPt(Q,a,b,d),n=[[0,.2,1],[0,.2,-1],[1,.2,0],[-1,.2,0]].map(q=>nisDir(Q,...q));W.quad(V(-x0,y0,z1),V(x0,y0,z1),V(-X0,y1,Z1),V(X0,y1,Z1),c,n[0]);W.quad(V(-x0,y0,z0),V(x0,y0,z0),V(-X0,y1,Z0),V(X0,y1,Z0),c,n[1]);W.quad(V(x0,y0,z0),V(x0,y0,z1),V(X0,y1,Z0),V(X0,y1,Z1),c,n[2]);W.quad(V(-x0,y0,z0),V(-x0,y0,z1),V(-X0,y1,Z0),V(-X0,y1,Z1),c,n[3]);if(t)W.quad(V(-X0,y1,Z0),V(X0,y1,Z0),V(-X0,y1,Z1),V(X0,y1,Z1),t,[0,1,0]);};
 fr(.84,-1.95,1.95,.28,.85,-1.93,1.93,.86,BD);fr(.86,-1.96,1.96,.84,.74,-1.8,1.8,1.12,SS,SN);fr(.74,-1.62,.72,1.02,.62,-1.3,.3,1.48,GL);fr(.72,-1.42,.44,1.44,.5,-1.15,.12,1.74,SS,SN);for(const sx of[-.86,.86])for(const zz of[-1.2,1.22])W.geo(CM.T(new THREE.CylinderGeometry(.31,.31,.2,9),sx,0,0,0,0,Math.PI/2).translate(0,.31,zz).applyMatrix4(M),BK);}
// 煙囪＋煙（煙是一組點，nisFrame 推時間）
function nisChim(W,F,x,z,y,h){const BR=nisGw(0x6d5a50);nisBx(W,F,x-.38,x+.38,y-1.6,y+h,z-.38,z+.38,BR);nisBx(W,F,x-.48,x+.48,y+h,y+h+.22,z-.48,z+.48,CM.lin(0xe3eaf2));(NIS.smk=NIS.smk||[]).push(nisPt(F,x,y+h+.3,z));}
function nisSkiRack(W,F,x,z,n,seed){const R=rng(seed),DK=CM.lin(0x4a3a2e),C=[0x9c3a34,0x35597f,0xd8a02c,0x3c7d58,0xe6e8ea,0x7a4d92];nisBx(W,F,x-.1,x+n*.3+.1,1.02,1.12,z-.05,z+.05,DK);for(const e of[x-.1,x+n*.3])nisBx(W,F,e,e+.1,0,1.12,z-.06,z+.06,DK);for(let i=0;i<n;i++){const c=CM.lin(C[(R()*6)|0]),h=1.55+R()*.3,g=new THREE.BoxGeometry(.1,h,.035);g.rotateX(-.16);g.rotateZ((R()-.5)*.06);g.translate(x+.15+i*.3,h/2+.05,z+.18);W.geo(g.applyMatrix4(F.M),c);}}
function nisSnowman(W,s,d){const p=posAt(s,d),y=p.y+nisH(s,d>0?1:-1,Math.abs(d))-.05,f=p.h+Math.PI*(d>0?.72:-.72)+(d>0?0:0),L=CM.lin,SN=L(0xe9eff6),fx=Math.sin(f),fz=Math.cos(f),b=(r,yy,sg)=>W.geo(CM.T(new THREE.SphereGeometry(r,sg,sg-3),p.x,y+yy,p.z),SN);b(.62,.5,10);b(.44,1.32,9);
 for(const sx of[-1,1])W.geo(CM.T(new THREE.SphereGeometry(.05,5,4),p.x+fx*.4+fz*.14*sx,y+1.44,p.z+fz*.4-fx*.14*sx),L(0x15171a));{const g=new THREE.ConeGeometry(.055,.32,5);g.rotateX(Math.PI/2);W.geo(CM.T(g,p.x+fx*.55,y+1.32,p.z+fz*.55,0,f,0),L(0xe0762a));}W.geo(CM.T(new THREE.CylinderGeometry(.2,.3,.34,8),p.x,y+1.86,p.z),L(0xb8402f));W.geo(CM.T(new THREE.CylinderGeometry(.47,.47,.12,9),p.x,y+1.02,p.z),L(0x2f66a0));}
function nisLodge(W,B,G,s,d,kind,seed,sign){const R=rng(seed),F=nisFrameM(s,d,(R()-.5)*.1),L=CM.lin,wd=[0x7a553a,0x5b4032,0x8a6a4c,0x3f3a38][seed%4],WD=nisPm(wd),DK=L(0x2a2523),CON=nisGw(0x8d8f8f),lit=.55+R()*.35,R2=rng(seed+500);
 if(kind===0){const w=5.4,h=11,dp=6;const V=(x,y,z)=>nisPt(F,x,y,z);W.tri(V(-w,0,dp),V(w,0,dp),V(0,h,dp),WD,nisDir(F,0,0,1));W.tri(V(-w,0,-dp),V(w,0,-dp),V(0,h,-dp),WD,nisDir(F,0,0,-1));
  nisRoof(W,F,-w,w,-dp,dp,0,h,.7,'z',.12,DK,L(0x4a4340));{const q=.42,xx=(w+.7)*(1-q),yy=h*q;for(const sx of[1,-1])for(let k=0;k<6;k++){const z0=-dp-.7+k*(2*dp+1.4)/6,z1=z0+(2*dp+1.4)/6,j=.10*Math.sin(k*2.3+seed),j2=.10*Math.sin((k+1)*2.3+seed);W.quad(V(sx*xx*(1+j),yy-h*j*(1-q)+.55,z0),V(sx*xx*(1+j2),yy-h*j2*(1-q)+.55,z1),V(0,h+.6,z0),V(0,h+.6,z1),L(0xe3eaf2),nisDir(F,sx*.9,.5,0));W.quad(V(sx*xx*(1+j),yy-h*j*(1-q)+.1,z0),V(sx*xx*(1+j2),yy-h*j2*(1-q)+.1,z1),V(sx*xx*(1+j),yy-h*j*(1-q)+.55,z0),V(sx*xx*(1+j2),yy-h*j2*(1-q)+.55,z1),L(0xb3c2d6),nisDir(F,sx,-.3,0));}}for(let r=0;r<4;r++){const y0=.5+r*2.3,hw=(w-.9)*(1-(y0+2)/h);if(hw<.5)break;const n=Math.max(1,Math.round(hw/1.1));for(let k=-n;k<n;k++)nisWin(G,F,k*hw/n+.07,(k+1)*hw/n-.07,y0,y0+1.9,dp+.04,lit*(R()<.25?.35:1));nisBx(W,F,-hw-.35,hw+.35,y0+2.02,y0+2.2,dp-.05,dp+.12,DK);}
  nisBx(W,F,-3.4,3.4,2.35,2.55,dp,dp+1.6,DK);nisBx(W,F,-3.5,3.5,2.55,2.85,dp+.1,dp+1.65,L(0xe3eaf2));for(const x of[-3.2,3.2])nisBx(W,F,x-.07,x+.07,0,2.35,dp+1.4,dp+1.54,DK);nisBulbs(G,F,-3.3,3.3,2.3,dp+1.62,15,.12);nisChim(W,F,2.6,-1.5,6.8,3.0);}
 else if(kind===1){const w=7+R()*2,dp=5,fl=R()<.5?3:2,H=.6+fl*2.9;nisBx(W,F,-w,w,0,3.1,-dp,dp,CON);nisBx(W,F,-w-.1,w+.1,3.1,H,-dp-.1,dp+.1,WD);
  for(let k=1;k<fl;k++)nisBx(W,F,-w*.7,w*.7,3.0+(k-1)*2.9,3.2+(k-1)*2.9,dp,dp+1.35,DK);for(let k=0;k<fl;k++)for(let x=-w+.8;x<w-1.6;x+=2.35)if(R()<.86&&(k||x>1.2||x+1.6<-1.2))nisWin(G,F,x,x+1.6,.85+k*2.9,2.55+k*2.9,dp+(k?.14:.04),lit*(R()<.3?.3:1));
  for(let k=1;k<fl;k++){nisBx(W,F,-w*.7,w*.7,4.05+(k-1)*2.9,4.15+(k-1)*2.9,dp+1.25,dp+1.33,DK);nisBx(W,F,-w*.7,w*.7,3.2+(k-1)*2.9,3.42+(k-1)*2.9,dp+.3,dp+1.33,L(0xe3eaf2));}
  const rz=3.2+R();nisRoof(W,F,-w,w,-dp,dp,H,rz,1.1,'z',.62,DK);nisGable(W,F,-w,w,dp+.1,H,rz,WD);nisGable(W,F,-w,w,-dp-.1,H,rz,WD);nisBx(W,F,-w-.14,w+.14,3.0,3.22,dp+.08,dp+.2,DK);nisWin(G,F,-1.1,1.1,.1,2.5,dp+.06,.95,0,'C');nisBx(W,F,-2,2,2.72,2.9,dp,dp+1.5,DK);nisBx(W,F,-2.1,2.1,2.9,3.2,dp,dp+1.55,L(0xe3eaf2));nisSideWin(G,F,w+.1,-dp,dp,3.9,2.9,fl-1,lit,R2);if(R2()<.7)nisChim(W,F,w*.5,-1,H+rz*.5,1.9);if(R2()<.8)nisBulbs(G,F,-w,w,H-.15,dp+1.05,22,.14);nisWin(G,F,-1.4,1.4,H+.35,H+rz*.55,dp+.14,lit);}
 else{const w=8,dp=5.5,H=8.6+R()*2.6;nisBx(W,F,-w,w,0,H,-dp,dp,nisGw(0x4a4e53));nisBx(W,F,-w*.15,w+.12,3.2,H-.6,dp-.2,dp+.16,WD);nisBx(W,F,-w-.3,w+.3,H,H+.75,-dp-.3,dp+.4,L(0xe3eaf2));nisBx(W,F,-w-.35,w+.35,H-.25,H,-dp-.35,dp+.45,DK);
  for(let y=.7;y<H-2;y+=2.8)for(let x=-w+.6;x<w-2;x+=2.9)if(R()<.88)nisWin(G,F,x,x+2.3,y,y+2.05,dp+.19,lit*(R()<.3?.32:1));nisSideWin(G,F,w,-dp,dp-.6,.9,2.8,H>9.4?3:2,lit,R2);}
 const zf=kind===0?7.6:kind===1?6.6:6,dr=NIS_DOOR.some(q=>q[0]===s&&q[1]===(d>0?1:-1)),sx=dr?-5.4:-3.2;if(sign==='ski'||sign==='inn')nisSkiRack(W,F,dr?3.9:2.4,zf-.2,7,seed);if(sign){const q=nisPt(F,sx,1.9,zf);W.geo(CM.T(new THREE.BoxGeometry(2.5,1.35,.1),q[0],q[1],q[2],0,F.h),DK);const a=nisPt(F,sx,1.9,zf+.07);nisBoard(B,sign,a[0],a[1],a[2],F.h,2.3,1.15);for(const x of[sx-1,sx+1]){const p=nisPt(F,x,.7,zf);W.geo(CM.T(new THREE.BoxGeometry(.12,1.6,.12),p[0],p[1],p[2]),DK);}}
 for(let k=0;k<3;k++){if(dr&&k===1){R();R();R();continue;}const q=nisPt(F,(k-1)*(dr?8.6:6)+R()*2,-.1,zf+.6+R()),g=new THREE.SphereGeometry(1,9,5,0,Math.PI*2,0,Math.PI/2),r=1+R();g.scale(r*1.7,r*.8,r);W.geo(CM.T(g,q[0],q[1],q[2],0,F.h),L(0xd8e1ec));}}
const NIS_LODGE=[[3672,17,1,31,'inn'],[3700,-18,2,12,null],[3722,16,0,13,null],[3752,-17,1,22,'ski'],[3768,18,2,15,'cafe'],[3800,-17,0,17,null],[3812,17,1,41,null],[3846,-19,2,18,'inn'],[3862,16.5,0,19,'ski'],[3896,17,1,33,null],[3902,-17,1,23,'cafe'],[3956,-18,2,24,null],[3972,17.5,0,25,'inn'],[4006,-17,1,26,null],[4016,18,1,37,null],[4048,-18,0,27,null],[4080,33,1,36,null],[4092,-18,2,28,'cafe'],[4126,-17,1,29,null]];
// 雪牆上挖開的門口：[s, 側]（開口、碰撞交給雪牆開口系統）
const NIS_DOOR=[[3672,1],[3752,-1],[3768,1],[3862,1],[3902,-1],[3972,1]];
function nisVillage(Wat,B,Gat){const V=NIS_E.VIL,L=CM.lin;NIS_LODGE.forEach(([s,d,k,sd,sg])=>nisLodge(Wat(s),B,Gat(s),s,d,k,sd,sg));
 for(const[s,d,k,sd]of[[3690,44,1,51],[3740,-42,1,52],[3790,46,2,53],[3850,-46,1,54],[3930,44,1,55],[3990,-44,2,56]])nisLodge(Wat(s),B,Gat(s),s,d,k,sd,null);
 for(const[s,sd]of NIS_DOOR)SNG.pend.push({k:'garage',s,sd,a0:s-1.5,a1:s+1.5,front:9,hq:true});
 // 院子裡：蓋著雪的車、雪人；接駁巴士的站牌（對向那一側）
 for(const[s,d,y,c]of[[3684,12.5,.1,0x35506e],[3785,-12.2,-.12,0x6d7378],[3882,12,.05,0x7c2f2b],[3990,-12.3,.1,0x35604a]])nisSnowCar(Wat(s),nisFrameM(s,d,0),0,0,y,c);
 nisSnowman(Wat(3734),3733,9.4);nisSnowman(Wat(3916),3917,-9.2);
 {const s=NIS_E.STOP,W=Wat(s),p=posAt(s,-4.6),h=p.h;W.geo(CM.T(new THREE.CylinderGeometry(.05,.06,2.5,6),p.x,p.y+1.25,p.z),L(0x6c7279));for(const f of[0,1]){const r=h+f*Math.PI,q=.085*(f?-1:1);nisBoard(B,'shut',p.x+Math.sin(h)*q,p.y+2.2,p.z+Math.cos(h)*q,r,.95,.76);}W.geo(CM.T(new THREE.BoxGeometry(.98,.09,.2),p.x,p.y+2.63,p.z,0,h,0),L(0xe3eaf2));SNG.pend.push({k:'garage',s:s+2.1,sd:-1,a0:s+.6,a1:s+3.6,front:9,hq:true});}
 // 街燈（柱子站在雪牆後面，撞不到）：燈頭＋光暈
 const GAL=L(0x4a4f55),gl=[];for(let s=V[0]+16,k=0;s<V[1]-10;s+=27,k++){const sd=k%2?-1:1;if(Math.abs(s-NIS_E.CW)<8||sd>0&&nisIn(NIS_E.LOT2,s,3)||NIS_DOOR.some(q=>q[1]===sd&&Math.abs(q[0]-s)<4)||sd<0&&Math.abs(s-NIS_E.STOP)<5)continue;const W=Wat(s),p=posAt(s,sd*5.4),q=posAt(s,sd*4.2);W.geo(CM.T(new THREE.CylinderGeometry(.07,.1,5.2,7),p.x,p.y+2.6,p.z),GAL);W.geo(CM.T(new THREE.BoxGeometry(1.5,.09,.09),(p.x+q.x)/2,p.y+5.15,(p.z+q.z)/2,0,p.h),GAL);W.geo(CM.T(new THREE.BoxGeometry(.5,.14,.26),q.x,q.y+5.08,q.z,0,p.h),GAL);gl.push(q.x,q.y+4.95,q.z);}
 nisLotEnd(Wat,B,Gat,gl);
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(gl,3));const m=new THREE.Points(g,NIS.mat.glow);m.frustumCulled=false;m.renderOrder=5;m.userData.nis='glow';world.add(m);NIS.glow=m;}
/* 終點：度假村——路的盡頭正對著大木屋（後面是羊蹄山）；左邊雪牆整段挖開，黃框停車格就在路旁（往左帶一點、停住就算到） */
function nisLotEnd(Wat,B,Gat,gl){const E=NIS_E,S=E.SLOT,m=(E.LOT2[0]+E.LOT2[1])/2,W=Wat('lot'),G=Gat('lot'),L=CM.lin,SN=L(0xe3eaf2);SNG.pend.push({k:'nisLot',s:m,sd:1,hq:true,y0:posAt(m,0).y+SNG.PLZ});
 // 度假村：三層、中間挑高的大廳；正面朝著開過來的車
 const p0=pts[pts.length-1],h0=p0.h+Math.PI,FM=(u,v)=>({M:new THREE.Matrix4().makeRotationY(h0).setPosition(p0.x+Math.sin(p0.h)*u+Math.cos(p0.h)*v,p0.y,p0.z+Math.cos(p0.h)*u-Math.sin(p0.h)*v),h:h0}),F=FM(40,1),WD=nisPm(0x7a553a),WD2=nisPm(0x5b4032),CON=nisGw(0x8f9293),DK=L(0x2a2523);
 {const Q=FM(0,0),g=new THREE.PlaneGeometry(84,37,1,1);g.rotateX(-Math.PI/2);g.translate(0,.03,-18.6);W.geo(g.applyMatrix4(Q.M),L(0xc9d0d8));}   // 前庭：壓實的雪
 nisBx(W,F,-24,24,-.5,3.2,-7,5,CON);nisBx(W,F,-24.1,-8,3.2,9.2,-7.1,5.1,WD);nisBx(W,F,8,24.1,3.2,9.2,-7.1,5.1,WD);nisBx(W,F,-8,8,3.2,10.4,-7,5.6,WD2);
 for(let k=0;k<3;k++)for(const sx of[-1,1])for(let i=0;i<5;i++){const x=sx*(9.2+i*3),y=.75+k*2.95+(k?.35:0);nisWin(G,F,x-1.05,x+1.05,y,y+1.75,k?5.14:5.04,.42+.42*(((i*7+k*5+(sx>0?3:0))%5)/4));}
 for(const sx of[-1,1])for(let k=1;k<3;k++){const x0=sx>0?8.4:-23.6,x1=sx>0?23.6:-8.4,y=.78+k*2.95;nisBx(W,F,x0,x1,y,y+.16,5.1,6.2,DK);nisBx(W,F,x0,x1,y+.16,y+.36,5.2,6.15,SN);nisBx(W,F,x0,x1,y+.95,y+1.03,6.1,6.18,DK);}
 for(const x of[-4.9,-1.65,1.65,4.9])nisWin(G,F,x-1.5,x+1.5,4.3,9.6,5.64,.9,0,'B');nisWin(G,F,-2.1,2.1,.15,3.0,5.66,1,0,'C');nisWin(G,F,-6.6,-2.6,.6,2.9,5.04,.8,0,'B');nisWin(G,F,2.6,6.6,.6,2.9,5.04,.8,0,'B');
 nisRoof(W,F,-24,-8,-7,5,9.2,2.8,.9,'x',.7,DK);nisRoof(W,F,8,24,-7,5,9.2,2.8,.9,'x',.7,DK);nisRoof(W,F,-8,8,-7,5.6,10.4,4.6,1.2,'z',.7,DK);nisGable(W,F,-8,8,5.6,10.4,4.6,WD2);for(const x of[-24,24])W.tri(nisPt(F,x,9.2,-7),nisPt(F,x,9.2,5),nisPt(F,x,12,-1),WD,nisDir(F,x>0?1:-1,0,0));
 nisBx(W,F,-5.4,5.4,3.35,3.6,5,9.4,DK);nisBx(W,F,-5.6,5.6,3.6,4.15,4.9,9.6,SN);for(const x of[-5,5])nisBx(W,F,x-.2,x+.2,-.3,3.35,8.9,9.3,DK);nisBulbs(G,F,-5.4,5.4,3.3,9.46,26,.15);nisBulbs(G,F,-23,-9,9.0,5.95,34,.16);nisBulbs(G,F,9,23,9.0,5.95,34,.16);nisChim(W,F,6.4,-3,12.4,2.6);
 {const q=nisPt(F,0,4.75,9.72);nisBoard(B,'inn',q[0],q[1],q[2],F.h,3.0,1.25);}
 // 前庭和停車場裡停著、蓋著雪的車；角落的除雪堆
 [[-19,.03,0x35506e],[-16,-.05,0x8a8f94],[-12.9,.04,0x2f3338],[12.6,-.03,0x7c2f2b],[15.7,.05,0xc9cdd1]].forEach(([x,y,c])=>nisSnowCar(W,F,x,12.2,y,c));
 {const K=nisFrameM(m,21,0);[[-19,.04,0x35604a],[-16,-.03,0x7c2f2b],[-13,.05,0x6d7378],[14,0,0x35506e],[17,.05,0xc9cdd1]].forEach(([x,y,c])=>nisSnowCar(W,K,x,1.5,y,c));for(const[x,z,r]of[[-28,3,3.2],[27.5,2.5,3.4]]){const q=nisPt(K,x,0,z),g=new THREE.SphereGeometry(1,12,6,0,Math.PI*2,0,Math.PI/2);g.scale(r*1.25,r*.6,r);W.geo(CM.T(g,q[0],q[1]-.1,q[2],0,K.h),L(0xdde5ee));}}
 for(const[x,z,r]of[[-30,24,4],[-34,16,3.6],[27,25,4.4],[33,17,3.8],[-13,35.5,2.6],[12,35.5,2.8]]){const q=nisPt(F,x,0,z),g=new THREE.SphereGeometry(1,12,6,0,Math.PI*2,0,Math.PI/2);g.scale(r*1.35,r*.6,r);W.geo(CM.T(g,q[0],q[1]-.1,q[2],0,F.h),L(0xdde5ee));}
 for(const[x,z]of[[-9,20],[9,20],[-9,30],[9,30]]){const q=nisPt(F,x,0,z);W.geo(CM.T(new THREE.CylinderGeometry(.06,.09,3.2,6),q[0],q[1]+1.6,q[2]),L(0x3a3f45));W.geo(CM.T(new THREE.BoxGeometry(.34,.42,.34),q[0],q[1]+3.3,q[2]),L(0x3a3f45));W.geo(CM.T(new THREE.BoxGeometry(.5,.14,.5),q[0],q[1]+3.57,q[2]),SN);gl.push(q[0],q[1]+3.25,q[2]);}
 // 停車格：黃框＋P，前面一支 P 牌
 {const P=[],U=[],h0=S.s-4.1,h1=S.s+4.1,n=6;for(let i=0;i<n;i++){const a=h0+(h1-h0)*i/n,b=h0+(h1-h0)*(i+1)/n;for(const[s,d,u,v]of[[a,S.d+1.75,0,i/n],[a,S.d-1.75,1,i/n],[b,S.d+1.75,0,(i+1)/n],[b,S.d+1.75,0,(i+1)/n],[a,S.d-1.75,1,i/n],[b,S.d-1.75,1,(i+1)/n]]){const p=posAt(s,d);P.push(p.x,p.y+SNG.PLZ+.05,p.z);U.push(u,v);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));const q=new THREE.Mesh(g,NIS.mat.slot);q.renderOrder=3;q.userData.nis='slot';world.add(q);NIS.slot=q;}
 {const p=posAt(S.s+6.2,S.d);W.geo(CM.T(new THREE.CylinderGeometry(.05,.06,2.5,6),p.x,p.y+1.25,p.z),L(0x8d949b));nisBoard(B,'park',p.x-Math.sin(p.h)*.07,p.y+2.35,p.z-Math.cos(p.h)*.07,p.h+Math.PI,.95,.95);W.geo(CM.T(new THREE.BoxGeometry(1,.1,.2),p.x,p.y+2.88,p.z,0,p.h,0),SN);}
 for(const s of[E.LOT2[0]-3,E.LOT2[1]+3]){const p=posAt(s,5.6);W.geo(CM.T(new THREE.CylinderGeometry(.07,.1,5.2,7),p.x,p.y+2.6,p.z),L(0x4a4f55));W.geo(CM.T(new THREE.BoxGeometry(.3,.4,.3),p.x,p.y+5.3,p.z),L(0x4a4f55));gl.push(p.x,p.y+5.15,p.z);}}
// 煙囪的煙：每支 9 顆點，照時間往上飄（不吃三角形）
function nisSmoke(){const A=NIS.smk||[];NIS.smk=null;NIS.smoke=null;if(!A.length)return;const P=[],K=[];A.forEach((q,i)=>{for(let k=0;k<9;k++){P.push(...q);K.push(k/9+i*.137,(i*7.3)%6.28);}});const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('ph',new THREE.Float32BufferAttribute(K,2));const m=new THREE.Points(g,NIS.mat.smoke);m.frustumCulled=false;m.renderOrder=5;m.userData.nis='smoke';world.add(m);NIS.smoke=m;}
/* ---------- 材質、整體建造 ---------- */
// 木板（pm）、混凝土（gw）的紋路：shader 照世界座標畫，不吃三角形也不用貼圖；遠的淡掉
function nisSite(m){m.onBeforeCompile=sh=>{sh.vertexShader='attribute float gw,pm;varying float vGw,vPm,vSD;varying vec3 vSW,vSN;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n vGw=gw;vPm=pm;vSW=position;vSN=normal;vSD=-mvPosition.z;');
  sh.fragmentShader='varying float vGw,vPm,vSD;varying vec3 vSW,vSN;\nfloat nh(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.y);}float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(nh(i),nh(i+vec2(1.,0.)),f.x),mix(nh(i+vec2(0.,1.)),nh(i+1.),f.x),f.y);}float nl(float x,float p,float w,float s){float d=p*(.5-abs(fract(x/p)-.5));return 1.-smoothstep(w,w+s,d);}\n'
   +sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 if(vGw+vPm>.5&&vSD<95.){vec3 an=abs(vSN);vec2 q=an.y>.6?vSW.xz:vec2(dot(vSW.xz,normalize(vec2(-vSN.z,vSN.x)+1e-5)),vSW.y);float fd=1.-smoothstep(28.,95.,vSD),s=.012+.0016*vSD;
  if(vGw>.5){float st=nn(vec2(q.x*1.7,q.y*.22))*.6+nn(vec2(q.x*6.,q.y*.7))*.4,bl=nn(q*.55);diffuseColor.rgb*=1.-fd*(.26*nl(q.x,1.8,.012,s)+.2*nl(q.y,.9,.01,s)+.42*smoothstep(.5,.9,st)*(an.y>.6?.3:1.)+.16*(bl-.4));}
  else{float r=floor(q.y/.19),j=nh(vec2(r,7.)),g=nn(vec2(q.x*1.1+j*40.,q.y*34.));diffuseColor.rgb*=1.+fd*(.34*(j-.5)+.22*(g-.5)-.5*nl(q.y,.19,.008,s)-.3*nl(q.x+j*3.6,3.6,.008,s));}}`);};return m;}
function nisSlotTex(){return canvasTex(256,512,g=>{g.strokeStyle='#ffd100';g.lineWidth=26;g.strokeRect(17,17,222,478);g.fillStyle='rgba(255,209,0,.16)';g.fillRect(28,28,200,456);g.fillStyle='#ffd100';g.font='900 150px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('P',128,262);});}
function nisMats(){if(NIS.mat)return;const L=o=>new THREE.MeshLambertMaterial(Object.assign({vertexColors:true},o));
 const T=NIS.mat={field:L({map:MAT.terrain.map}),tree:L({side:THREE.DoubleSide}),pole:L({side:THREE.DoubleSide}),site:nisSite(L({side:THREE.DoubleSide})),tube:new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}),win:new THREE.MeshBasicMaterial({vertexColors:true,map:nisWinTex()}),slot:new THREE.MeshBasicMaterial({map:nisSlotTex(),transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),
  smoke:new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:0},px:{value:500},map:{value:lightTex},col:{value:new THREE.Color(.9,.92,.95)},far:{value:300}},
   vertexShader:'attribute vec2 ph;uniform float t,px,far;varying float vA;void main(){float k=fract(t*.085+ph.x);vec3 p=position;p.y+=k*6.5;p.x+=k*k*3.2+sin(t*.6+ph.y+k*5.)*.25*k;p.z+=k*1.1*sin(ph.y);vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;vA=smoothstep(0.,.08,k)*pow(1.-k,1.4)*(1.-smoothstep(far*.45,far,-mv.z));gl_PointSize=vA>0.?clamp(px*(.7+3.2*k)/max(-mv.z,1.),1.,400.):0.;}',
   fragmentShader:'uniform vec3 col;varying float vA;void main(){float r=length(gl_PointCoord-.5)*2.;float a=(1.-smoothstep(.1,1.,r))*vA*.34;if(a<.01)discard;gl_FragColor=linearToOutputTexel(vec4(col,a));}'}),
  sign:new THREE.MeshBasicMaterial({map:nisTex()}),ski:L({}),
  glow:new THREE.PointsMaterial({map:lightTex,color:0xffd9a0,size:2.2,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending}),
  puff:new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:0},map:{value:lightTex},px:{value:500},col:{value:new THREE.Color(.93,.95,.98)}},
   vertexShader:'attribute vec4 pv;uniform float t,px;varying float vA;void main(){float a=t-pv.w,k=clamp(a/2.6,0.,1.);vec3 p=position+pv.xyz*a*(1.-.45*k);p.y+=.35*a;vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;vA=(a<0.||a>2.6)?0.:smoothstep(0.,.12,k)*(1.-smoothstep(.35,1.,k));gl_PointSize=vA>0.?clamp(px*(2.2+5.2*k)/max(-mv.z,.8),2.,900.):0.;vA*=smoothstep(.6,3.,-mv.z);}',
   fragmentShader:'uniform sampler2D map;uniform vec3 col;varying float vA;void main(){vec2 q=gl_PointCoord-.5;float r=length(q)*2.;float a=smoothstep(1.,.1,r+.16*sin(q.x*17.+q.y*9.)*sin(q.y*21.-q.x*5.))*vA*.42;if(a<.01)discard;gl_FragColor=linearToOutputTexel(vec4(col,a));}'})};
 for(const k in T)T[k].userData.shared=true;}
function nisBuild(lv){nisMats();const E=NIS_E,CH=new Map(),GH=new Map(),mk=()=>({P:[],U:[],C:[]}),B=mk(),
  Wat=k=>{k=typeof k==='number'?Math.floor(k/105):k;let b=CH.get(k);if(!b){b=new CM.Buf();b.hasPm=b.hasGw=true;CH.set(k,b);}return b;},Gat=k=>{k=typeof k==='number'?Math.floor(k/210):k;let b=GH.get(k);if(!b)GH.set(k,b=mk());return b;};   // 沿路約 100 m 一塊：看不到的整塊不畫
 NIS.smk=[];nisTerrain();const F=nisField();nisForest(F);nisReseat();
 nisGallery(Wat('gal'));nisBridge(Wat('brg'),F);nisFence(Wat);nisArrows();nisShelter(Wat('shl'),B);nisPass(Wat('pass'),B,Gat('pass'));nisVillage(Wat,B,Gat);
 nisSign(B,Wat(86),'guide',86,5.6,3.6,2.7,2.6,1);nisSign(B,Wat(1532),'alt',1532,5.6,3.6,1.8,2.7,1);nisSign(B,Wat(1532),'eki',1566,5.2,1.9,1.9,2.5,1);nisSign(B,Wat(1890),'eng',1890,5.1,1.7,1.7,2.4,1);nisSign(B,Wat(3560),'junc',3560,5.6,3.4,2.55,2.6,1);
 for(const b of CH.values()){const m=new THREE.Mesh(b.build(),NIS.mat.site);m.userData.nis='site';world.add(m);}
 {const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(B.P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(B.U,2));g.computeBoundingSphere();const m=new THREE.Mesh(g,NIS.mat.sign);m.userData.nis='sign';world.add(m);}
 for(const G of GH.values()){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(G.P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(G.C,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(G.U,2));g.computeBoundingSphere();const m=new THREE.Mesh(g,NIS.mat.win);m.userData.nis='win';world.add(m);}
 nisSmoke();
 // 對向大車的雪煙：90 顆，重複使用
 {const n=90,g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));const a=new Float32Array(n*4);for(let i=0;i<n;i++)a[i*4+3]=-99;g.setAttribute('pv',new THREE.BufferAttribute(a,4));const m=new THREE.Points(g,NIS.mat.puff);m.frustumCulled=false;m.renderOrder=6;m.visible=false;m.userData.nis='puff';world.add(m);NIS.puff={m,n,i:0,acc:0,t:0,R:rng(551)};}
 // 滑雪客扛的雪板（跟著人走）
 {const b=new CM.Buf();for(const x of[-.05,.05])b.geo(CM.T(new THREE.BoxGeometry(.075,.03,1.72),x,0,0),CM.lin(x<0?0x9c3a34:0x35597f));const im=new THREE.InstancedMesh(b.build(),NIS.mat.ski,NIS_WK.length);im.count=0;im.frustumCulled=false;im.userData.nis=im.userData.v19=1;world.add(im);NIS.skis=im;}
 // 峠頂停車場的入口：交給雪牆開口系統（開口、碰撞、出來要先停）
 for(const k of['nisIn','nisOut'])SNG.pend.push({k,s:E.LOT,sd:1,hq:true,y0:posAt(E.LOT,0).y+SNG.PLZ});   // 入口在前、出口在後，開進去不用倒車就能出來
 const y=nisYotei(),h=posAt(3250,0).h;y.position.set(Math.sin(h-.015)*560,0,Math.cos(h-.015)*560);
 lv.gameWall=nisWall;}
{const _s=sngSpec;sngSpec=function(e){if(e.k==='nisLot')return{c:[...NIS_E.LOT2],p:[NIS_E.LOT2[0]-7,NIS_E.LOT2[1]+7],fl:null,deep:true,min:40,shift:1};if(e.k==='nisIn'||e.k==='nisOut'){const m=e.s+(e.k==='nisIn'?-20:21);return{c:[m-7,m+7],p:[e.s-36,e.s+36],fl:null,deep:true,min:12,shift:3};}return _s.apply(this,arguments);};}
// 覆道、防雪棚裡兩側是硬的牆；其他地方照原本（雪牆、橋欄杆）
function nisWall(s,d){const E=NIS_E;if(!nisIn(E.GAL,s,.5)&&!nisIn(E.SHL,s,.5))return null;const ad=Math.abs(d);if(ad<=BANK)return false;WA.ax=0;WA.sgn=d>0?1:-1;WA.p=ad-BANK;WA.kind='rail';return true;}
{const _b=visBuildLamps;visBuildLamps=function(lv){if(nisIs(lv)){VISL.list.length=0;VISL.im=null;VISL.glow=null;return;}return _b.apply(this,arguments);};}   // 山路沒有路燈；聚落的燈自己放
{const _b=stBlockers;stBlockers=function(lv){const X=_b.apply(this,arguments);if(nisIs(lv))X.push([-50,1e5]);return X;};}
{const _p=stPlan;stPlan=function(lv){const r=_p.apply(this,arguments);if(nisIs(lv)&&r)r.noDec=[[-50,1e5]];return r;};}   // 山路不放人孔蓋、修補痕、路邊雜物
/* 世界都建好之後：覆道和防雪棚裡面的雪牆、反光桿、矢羽根收掉；羊蹄山那一段雪牆放低（看得到田野） */
const NIS_WK_H=[[2900,1],[3000,.5],[3480,.5],[3620,.85]];
function nisFinal(lv){const on=nisIs(lv)&&!!world;if(NIS.yo)NIS.yo.visible=false;for(const m of FJ.rings)if(on)m.scale.y=.5;else if(NIS.on&&!(lv&&lv.key==='fuji'))m.scale.y=1;NIS.on=on;for(const m of FJ.rings)if(m.renderOrder===-2.1&&(on||NIS.ringOff))m.visible=!on;NIS.ringOff=on;if(!on){NIS.puff=NIS.skis=NIS.glow=NIS.exit=NIS.smoke=NIS.slot=NIS.fox=null;return;}
 const E=NIS_E,inS=s=>nisIn(E.SHL,s,.6),inG=s=>nisIn(E.GAL,s,.6);
 for(const o of nisTerrs()){const vs=VISD.sides.find(q=>q&&q.geo.attributes.position===o.children[0].geometry.attributes.position),T=nisTerrGrid(o,(p,r,c,dd,y)=>{const ad=Math.abs(dd),s=p.s;let h=null;
   if(inS(s)&&ad<9)h=ad<4.75?-.5:dd<0?Math.min(4.6,1.6+(ad-4.8)*2.2):1.1+(ad-4.8)*.25;
   else if(inG(s)&&ad<9)h=ad<4.75?-.6:dd<0?5.7+(ad-4.8)*.25:-1.1-(ad-4.8)*.5;
   else if(ad<9&&nisIn(E.BRG,s,-1.5))h=-24;
   else if(ad<7&&s>2900&&y>.1&&!inBridge(s))h=.06+(y-.06)*nisKn(NIS_WK_H,s);
   if(h!=null&&vs)vs.orig[(r*vs.cols+c)*3+1]=p.y+h;return h;});if(T)nisTerrDone(o,T);}
 // 收掉站在裡面的小東西（反光桿、矢羽根…）
 const gone=(s,ad)=>(nisIn(E.SHL,s,3)||nisIn(E.GAL,s,3))&&ad<7.5;let hid=0;world.traverse(o=>{if(!o.isInstancedMesh||o.userData.nis||treeIMs.includes(o))return;const{n,arr}=sngInstArr(o);let ch=false,hint=0;for(let i=0;i<n;i++){const k=i*16;if(arr[k]===0&&arr[k+5]===0)continue;const x=arr[k+12],z=arr[k+14];let b=-1;for(const s of[348,398,448,2070,2120,2175,2230,2280]){const q=pts[s];if((q.x-x)**2+(q.z-z)**2<1300){b=s;break;}}if(b<0)continue;const l=locate(x,z,b);if(!gone(l.s,Math.abs(l.d)))continue;for(let j=0;j<11;j++)arr[k+j]=0;hid++;ch=true;}if(ch)o.instanceMatrix.needsUpdate=true;});
 nisThin();
 VIS2.lastWinS=-1e9;VISG.dirty=true;NIS.stat.hid=hid;N5.statW=null;}
queueMicrotask(()=>{const _bw=buildWorld;buildWorld=function(lv){const mr=Math.random;const r=_bw.apply(this,arguments);Math.random=visR;try{nisFinal(lv);}catch(e){nisLog(e,'final');}finally{Math.random=mr;}return r;};});
