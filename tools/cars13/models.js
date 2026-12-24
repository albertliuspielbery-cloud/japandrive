// [1.3-CARS] 未來自創概念車造型 v2（星光工作室 Starlight Studio 原創，不仿任何真實品牌）
// 這個檔案的內容會在遊戲的 IIFE 裡用 eval 執行（tools/cars13/render.js 透過 window.__ev），
// 所以可以直接用遊戲內部的 CAR_SPECS、CM、CARX、buildCarGen、HQ 零件等；之後放進遊戲時，
// 把這段原樣搬到 index.html 檔尾的 [1.3-CARS] 段落即可（同樣是「包一層」的寫法，不改原本函式內容）。
//
// 四個概念車造型（兩款 × 各兩個變化；v1 的實用車版本在 commit bd0b4fc）：
//   ryusei_a    流星 RYUSEI 甲「刃」：楔形電動超跑，玻璃罩座艙、側面大進氣、擴散器、固定大尾翼
//   ryusei_b    流星 RYUSEI 乙「彗」：水滴座艙長尾超跑，後輪半包覆、側面空力溝、可升降尾翼
//   hokushin_a  北辰 HOKUSHIN 甲「浮」：懸浮車身概念跨界車，可變離地、發光輪拱與懸浮線、全玻璃車頂
//   hokushin_b  北辰 HOKUSHIN 乙「殼」：大玻璃泡座艙＋外露大輪的雪原探查車，獨立弧形擋泥板
// 共同設計語彙「雙線燈」：車頭車尾都是兩條細燈線橫貫（雪地胎痕的意象），沒有水箱罩、沒有標誌。
(function(){
const {ss,cl}=CM;
const LED=CAR_LAMP_LED;   // 帶 led 標記：尾燈直接畫成亮的細燈條（不自動加燈殼）
const SPECS={};

/* ---------- 隱藏式門把：只畫一條貼平的暗縫＋前端小按壓區（S.flushH 的車款才用） ---------- */
{const _h=carHandle;carHandle=function(buf,z,belt,hs,spAt,col,S){
 if(!S||!S.flushH)return _h.apply(this,arguments);
 const yb=belt(z),y=yb-.085,x=spAt(y,yb)*hs(z),D=CM.lin(0x15171a);
 for(const s of[1,-1]){buf.geo(CM.T(new THREE.BoxGeometry(.004,.008,.17),s*(x+.0015),y+.012,z),D);
  buf.geo(CM.T(new THREE.BoxGeometry(.004,.008,.17),s*(x+.0015),y-.012,z),D);
  buf.geo(CM.T(new THREE.BoxGeometry(.004,.032,.006),s*(x+.0015),y,z+.085),D);buf.geo(CM.T(new THREE.BoxGeometry(.004,.032,.006),s*(x+.0015),y,z-.085),D);}};}

/* ---------- 造型輔助：車身側面上的平貼面板／弧形帶（照 buildCarGen 的側面輪廓算 x，兩側對稱） ---------- */
const rnd_=(d,L,D)=>{if(d>=L)return 0;const q=1-d/L;return D*(1-Math.sqrt(1-q*q));};
function sxAt(S,z,y){const hs=S.H0-rnd_(z-S.ZR,S.cR[0],S.cR[1])-rnd_(S.ZF-z,S.cF[0],S.cF[1]),yb=S.belt(z);
 const t=[[yb-.008,S.sh[0]],[yb-.035,S.sh[1]],...S.SIDE.filter(s=>s[0]<yb-.04)];let f=t[t.length-1][1];
 if(y>=t[0][0])f=t[0][1];else for(let i=0;i<t.length-1;i++)if(y>=t[i+1][0]){const k=(y-t[i+1][0])/(t[i][0]-t[i+1][0]);f=lerp(t[i+1][1],t[i][1],k);break;}return f*hs;}
// 凸多邊形 poly=[[z,y],…]，貼在側面外 off 公尺
// 端面（車頭 end=1／車尾 -1）在高度 y 的半寬 × k，給 patch 用：面板不會超出車身外框
const fw=(S,end,k)=>[y=>-k*sxAt(S,end>0?S.ZF:S.ZR,y),y=>k*sxAt(S,end>0?S.ZF:S.ZR,y)];
function sidePanel(buf,S,poly,col,off){for(const s of[1,-1]){const P=poly.map(([z,y])=>[s*(sxAt(S,z,y)+off),y,z]);for(let i=1;i<P.length-1;i++)buf.tri(P[0],P[i],P[i+1],col,[s,0,0]);}}
// 以 (zc,yc) 為圓心、半徑 r0→r1、角度 a0→a1（0＝車頭方向、π/2＝正上方）的弧形帶
function arcBand(buf,S,zc,yc,r0,r1,a0,a1,col,off,n=16){for(let i=0;i<n;i++){const A=lerp(a0,a1,i/n),B=lerp(a0,a1,(i+1)/n),q=(r,a)=>[zc+r*Math.cos(a),yc+r*Math.sin(a)];
 sidePanel(buf,S,[q(r0,A),q(r1,A),q(r1,B),q(r0,B)],col,off);}}
// 半包覆輪拱：蓋住輪子上半部的平面裙板（輪拱圓弧以上、yCut 以上）
function halfSkirt(buf,S,zc,r,yCut,col){const pts=[];for(let i=0;i<=20;i++){const a=Math.PI*i/20,y=S.rW+r*Math.sin(a);if(y>=yCut)pts.push([zc+r*Math.cos(a),y]);}
 pts.unshift([pts[0][0],yCut]);pts.push([pts[pts.length-1][0],yCut]);const xo=S.trk+S.tw/2+.015;   // 至少在輪胎外側 1.5 cm
 for(const s of[1,-1]){const P=pts.map(([z,y])=>[s*Math.max(sxAt(S,z,y)+.004,xo),y,z]);for(let i=1;i<P.length-1;i++)buf.tri(P[0],P[i],P[i+1],col,[s,0,0]);}}
// 獨立的弧形擋泥板（輪子外露的車用）：環形扇面擠出，厚 w（x 方向）
function fenderBlade(buf,x,zc,yc,r0,r1,a0,a1,w,col){const sh=new THREE.Shape();sh.absarc(0,0,r1,a0,a1,false);sh.absarc(0,0,r0,a1,a0,true);
 const g=new THREE.ExtrudeGeometry(sh,{depth:w,bevelEnabled:false,curveSegments:22});g.rotateY(Math.PI/2);g.translate(x-w/2,yc,zc);buf.geo(g,col);}

/* ===================== 流星 RYUSEI 甲「刃」：楔形電動超跑（固定大尾翼） ===================== */
SPECS.ryusei_a={wid:1.98,ht:1.14,ZF:2.32,ZR:-2.23,axF:1.42,axR:-1.36,rW:.355,arR:.395,trk:.845,tw:.27,H0:.99,flushH:1,
 cF:[.75,.32],cR:[.3,.12],sh:[.9,.95],top:[.4,.72,.86],xbF:.78,
 sill:z=>.2+.03*ss(-1.9,-2.23,z)+.05*ss(2.0,2.32,z),yF:.1,
 belt:z=>z>.6?.8-.26*Math.pow((z-.6)/1.72,1.15):.8+.03*ss(-.6,-2.0,z),
 warp:(y,z)=>{let d=0;if(z>1.7){const t=ss(1.7,2.32,z);d-=t*(.25*Math.pow(cl((y-.3)/.25,0,1),1.2)+.04*cl((.22-y)/.1,0,1));}
  if(z<-1.9){const t=ss(-1.9,-2.23,z);d+=t*(.12*cl((.55-y)/.35,0,1));}return d;},
 SIDE:[[.7,.99],[.55,1.0],[.42,.9],[.3,.93]],cladY:CARX.arch(1.42,-1.36,.355,.395,.27,.03),cladCol:'DARK',cy:.45,darkF:.26,darkR:.4,
 doorZ:[.85,-.55],rail:null,zx:[2.0,2.15,-2.0,-2.1,-1.0,.3],
 zRf:-.05,zRr:-.55,yRoof:CARX.roof(.85,.83,-.05,1.118,-.55,1.10,-2.05,.86,1.15,1.25,.006),
 gz:[-2.05,-2.0,-1.9,-1.7,-1.45,-1.2,-.9,-.6,-.55,-.3,-.05,.15,.35,.55,.7,.85],
 xr:z=>.6-.18*ss(-.6,-2.05,z)-.06*ss(.2,.85,z),
 bands:[[-2.06,-.6,'b'],[-.6,.8,'g']],wsW:.893,blW:0,aCol:'BLK',cCol:'GLS',roofCol:'GLS',beltCol:'BLK',
 mir:.62,mirY:-.02,plF:.3,plR:.52,tailY:.74,tailX:.85,hoodZ:1.4,hoodTilt:.3,noMirHQ:1,
 details(c){const {C,body,lampB,headB,ribbon,patch,K,sym,onEnd,S}=c;
  // 車頭：橫貫全寬的上燈線，兩端往側面拉長成刀鋒；下面兩段短燈線
  ribbon(headB,1,.47,.488,onEnd(0,.32),.007,C.WHT);ribbon(body,1,.44,.462,onEnd(.5,.22),.003,C.BLK);ribbon(headB,1,.446,.456,onEnd(.54,.2),.007,C.WHT);
  patch(body,1,...fw(S,1,.78),.14,.38,.004,C.DARK,4);                                  // 大進氣口
  patch(body,1,...fw(S,1,.92),.1,.125,.02,C.DARK,1);                                                      // 前下擾流
  // 側面：門後大進氣導流，上緣一條發光線
  sidePanel(body,S,[[-.38,.7],[-.9,.6],[-.9,.3],[-.52,.3]],C.BLK,.005);sidePanel(headB,S,[[-.36,.715],[-.92,.613],[-.92,.6],[-.36,.7]],C.WHT,.006);
  sidePanel(body,S,[[1.0,.24],[-.92,.24],[-.92,.2],[1.0,.2]],C.SIL,.012);                                   // 側裙
  // 車尾：全寬黑帶＋上長下短兩條紅燈線、擴散器鰭片、固定大尾翼
  ribbon(body,-1,.7,.775,onEnd(0,.12),.003,C.BLK);ribbon(lampB,-1,.744,.758,onEnd(0,.11),.007,LED);ribbon(lampB,-1,.716,.726,onEnd(.42,.09),.007,LED);
  patch(body,-1,...fw(S,-1,.9),.1,.38,.004,C.DARK,3);
  for(const x of[-.5,-.25,0,.25,.5])body.geo(CM.box([x,.2,-2.16],[x,.2,-1.85],.012,.16),C.BLK);
  patch(body,-1,K(-.2),K(.2),.43,.61,.004,C.BLK,1);
  for(const x of[.5,-.5]){body.geo(CM.box([x,.84,-1.98],[x,1.0,-2.06],.035,.1),C.BLK);}
  body.geo(CM.box([0,1.03,-1.88],[0,1.0,-2.2],1.78,.03),C.BLK);for(const s of[1,-1])body.geo(CM.box([s*.89,1.06,-1.88],[s*.89,.96,-2.22],.012,.12),C.BLK);
  {const hm=new THREE.BoxGeometry(1.2,.012,.01);hm.translate(0,1.012,-2.205);lampB.geo(hm,LED);}}};

/* ===================== 流星 RYUSEI 乙「彗」：水滴座艙長尾超跑（可升降尾翼、後輪半包覆） ===================== */
SPECS.ryusei_b={wid:1.96,ht:1.16,ZF:2.3,ZR:-2.4,axF:1.4,axR:-1.4,rW:.35,arR:.4,trk:.84,tw:.265,H0:.98,flushH:1,
 cF:[.7,.38],cR:[.6,.26],sh:[.92,.96],top:[.4,.73,.87],xbF:.76,
 sill:z=>.2+.04*ss(-2.0,-2.4,z)+.05*ss(2.0,2.3,z),yF:.1,
 belt:z=>z>.5?.78-.22*Math.pow((z-.5)/1.8,1.6):.78+.04*ss(-.5,-2.2,z),
 warp:(y,z)=>{let d=0;if(z>1.6){const t=ss(1.6,2.3,z);d-=t*(.2*Math.pow(cl((y-.32)/.25,0,1),1.6)+.05*cl((.22-y)/.1,0,1));}
  if(z<-2.0){const t=ss(-2.0,-2.4,z);d+=t*(.08*cl((.5-y)/.3,0,1));}return d;},
 SIDE:[[.68,.99],[.5,1],[.36,.95],[.28,.94]],cladY:CARX.arch(1.4,-1.4,.35,.4,.26,.025),cladCol:'DARK',cy:.45,darkF:.25,darkR:.4,
 doorZ:[.75,-.6],rail:null,zx:[2.0,2.15,-2.1,-2.25,-.9,.2],
 zRf:-.25,zRr:-.6,yRoof:CARX.roof(.7,.82,-.25,1.14,-.6,1.13,-2.2,.86,1.1,1.0,.006),
 gz:[-2.2,-2.15,-2.05,-1.9,-1.7,-1.45,-1.2,-.95,-.75,-.6,-.4,-.25,-.05,.15,.35,.55,.7],
 xr:z=>.62-.22*ss(-.7,-2.2,z)-.07*ss(0,.7,z),
 bands:[[-2.21,-.75,'b'],[-.75,.65,'g']],wsW:.893,blW:0,aCol:'BLK',cCol:'GLS',roofCol:'GLS',beltCol:'BLK',
 mir:.55,mirY:-.02,plF:.3,plR:.5,tailY:.76,tailX:.8,hoodZ:1.3,hoodTilt:.25,noMirHQ:1,
 details(c){const {C,body,lampB,headB,ribbon,patch,K,sym,onEnd,S}=c;
  ribbon(headB,1,.49,.505,onEnd(0,.26),.007,C.WHT);ribbon(headB,1,.465,.476,onEnd(0,.22),.007,C.WHT);              // 兩條全寬燈線
  patch(body,1,...fw(S,1,.75),.14,.36,.004,C.DARK,4);patch(body,1,...fw(S,1,.92),.1,.125,.02,C.DARK,1);
  sidePanel(body,S,[[.95,.44],[-.95,.5],[-.95,.38],[.95,.36]],C.BLK,.005);sidePanel(headB,S,[[.95,.452],[-.95,.512],[-.95,.5],[.95,.44]],C.WHT,.006);   // 側面空力溝＋發光線
  halfSkirt(body,S,-1.4,.405,.41,C.PAINT);                                                                    // 後輪上半部包覆
  ribbon(body,-1,.72,.8,onEnd(0,.14),.003,C.BLK);ribbon(lampB,-1,.765,.779,onEnd(0,.13),.007,LED);ribbon(lampB,-1,.738,.749,onEnd(0,.11),.007,LED);
  patch(body,-1,...fw(S,-1,.9),.1,.38,.004,C.DARK,3);for(const x of[-.4,-.2,0,.2,.4])body.geo(CM.box([x,.2,-2.28],[x,.2,-1.95],.012,.16),C.BLK);
  patch(body,-1,K(-.2),K(.2),.42,.6,.004,C.BLK,1);
  // 可升降尾翼（圖中是升起的狀態）：細支柱＋薄翼片
  for(const x of[.36,-.36])body.geo(CM.box([x,.82,-2.18],[x,1.02,-2.26],.022,.05),C.BLK);
  body.geo(CM.box([0,1.04,-2.1],[0,1.015,-2.38],1.5,.022),C.PAINT);{const hm=new THREE.BoxGeometry(1.0,.01,.01);hm.translate(0,1.02,-2.385);lampB.geo(hm,LED);}}};

/* ===================== 北辰 HOKUSHIN 甲「浮」：懸浮車身概念跨界車（可變離地、發光輪拱） ===================== */
SPECS.hokushin_a={wid:1.98,ht:1.6,ZF:2.3,ZR:-2.35,axF:1.5,axR:-1.5,rW:.4,arR:.45,trk:.85,tw:.27,H0:.99,flushH:1,
 cF:[.65,.3],cR:[.6,.26],sh:[.93,.96],top:[.42,.75,.88],xbF:.84,
 sill:z=>.5+.04*ss(-2.0,-2.35,z)+.04*ss(2.0,2.3,z),yF:.26,
 belt:z=>z>1.2?.98-.24*Math.pow((z-1.2)/1.1,1.1):.98+.04*ss(-.2,-2.0,z),
 warp:(y,z)=>{let d=0;if(z>1.8){const t=ss(1.8,2.3,z);d-=t*(.14*Math.pow(cl((y-.6)/.2,0,1),1.3)+.12*cl((.6-y)/.3,0,1));}
  if(z<-2.0){const t=ss(-2.0,-2.35,z);d+=t*(.14*cl((.62-y)/.3,0,1));}return d;},
 SIDE:[[.9,.99],[.8,1],[.7,.96],[.62,.84],[.55,.72]],cladY:()=>.6,cladCol:'DARK',cy:.75,darkF:.6,darkR:.6,
 doorZ:[1.2,-.35],rail:null,zx:[2.0,2.15,-2.05,-2.2],
 zRf:.25,zRr:-.6,yRoof:CARX.roof(1.25,1.0,.25,1.598,-.6,1.57,-2.2,1.08,1.2,1.25,.012),
 gz:[-2.2,-2.16,-2.08,-1.95,-1.78,-1.55,-1.3,-1.0,-.6,-.2,.25,.5,.75,1.0,1.25],
 xr:z=>.76-.14*ss(-.8,-2.2,z)-.04*ss(.6,1.25,z),
 bands:[[-1.95,1.2,'g']],wsW:.893,blW:0,aCol:'GLS',cCol:'GLS',roofCol:'GLS',beltCol:'BLK',
 mir:1.1,mirY:-.02,plF:.46,plR:.74,tailY:.9,tailX:.82,hoodZ:1.7,hoodTilt:.22,noMirHQ:1,
 details(c){const {C,body,lampB,headB,ribbon,patch,K,sym,onEnd,S}=c;
  // 車頭：全寬黑色面罩，裡面兩條燈線
  ribbon(body,1,.645,.735,onEnd(0,.32),.003,C.BLK);ribbon(headB,1,.705,.72,onEnd(0,.3),.007,C.WHT);ribbon(headB,1,.672,.683,onEnd(0,.26),.007,C.WHT);
  patch(body,1,...fw(S,1,.8),.32,.58,.004,C.BLK,3);
  // 懸浮線＋前輪發光輪拱、後輪半包覆
  for(const[z0,z1]of[[1.02,-1.02],[2.1,1.98],[-1.98,-2.15]])sidePanel(headB,S,[[z0,.616],[z1,.616],[z1,.604],[z0,.604]],C.WHT,.016);
  arcBand(headB,S,1.5,.4,.462,.474,.2,Math.PI-.2,C.WHT,.016);halfSkirt(body,S,-1.5,.46,.47,C.PAINT);
  sidePanel(headB,S,[[-1.04,.52],[-1.96,.52],[-1.96,.508],[-1.04,.508]],C.WHT,.02);
  ribbon(body,-1,.86,.95,onEnd(0,.14),.003,C.BLK);ribbon(lampB,-1,.915,.929,onEnd(0,.13),.007,LED);ribbon(lampB,-1,.886,.897,onEnd(0,.11),.007,LED);
  patch(body,-1,K(-.2),K(.2),.65,.83,.004,C.BLK,1);patch(body,-1,...fw(S,-1,.8),.3,.58,.004,C.BLK,3);}};

/* ===================== 北辰 HOKUSHIN 乙「殼」：大玻璃泡座艙＋外露車輪的雪原探查車 ===================== */
SPECS.hokushin_b={wid:2.0,ht:1.78,ZF:2.05,ZR:-2.05,axF:1.45,axR:-1.45,rW:.42,arR:.47,trk:.86,tw:.28,H0:.8,flushH:1,
 cF:[.55,.3],cR:[.5,.28],sh:[.93,.96],top:[.42,.75,.88],xbF:.9,
 sill:z=>.56+.03*ss(-1.8,-2.05,z)+.03*ss(1.8,2.05,z),yF:.3,
 belt:z=>z>1.2?.98-.12*Math.pow((z-1.2)/.85,1.3):.98,
 warp:(y,z)=>{let d=0;if(z>1.6){const t=ss(1.6,2.05,z);d-=t*(.12*Math.pow(cl((y-.75)/.2,0,1),1.3)+.14*cl((.66-y)/.3,0,1));}
  if(z<-1.6){const t=ss(-1.6,-2.05,z);d+=t*(.14*cl((.66-y)/.3,0,1)+.04*cl((y-.85)/.15,0,1));}return d;},
 SIDE:[[.92,.99],[.8,1],[.68,.95]],cladY:()=>.64,cladCol:'DARK',cy:.85,darkF:.64,darkR:.64,
 doorZ:[1.2,-.25],rail:null,zx:[1.8,1.9,-1.8,-1.9],
 zRf:.2,zRr:-1.3,yRoof:CARX.roof(1.25,1.0,.2,1.758,-1.3,1.74,-1.95,1.02,1.35,2.0,.012),
 gz:[-1.95,-1.93,-1.88,-1.8,-1.68,-1.5,-1.3,-.8,-.3,.2,.45,.7,.95,1.1,1.25],
 xr:z=>.76-.06*ss(-1.2,-1.95,z)-.06*ss(.6,1.25,z),
 bands:[[-1.8,1.15,'g']],wsW:.893,blW:.885,aCol:'GLS',cCol:'GLS',roofCol:'GLS',beltCol:'BLK',
 mir:1.12,mirY:-.02,plF:.55,plR:.76,tailY:.9,tailX:.68,hoodZ:1.5,hoodTilt:.2,noMirHQ:1,
 details(c){const {C,body,lampB,headB,ribbon,patch,K,sym,onEnd,S}=c;
  ribbon(headB,1,.83,.846,onEnd(0,.3),.007,C.WHT);ribbon(headB,1,.802,.813,onEnd(0,.26),.007,C.WHT);
  patch(body,1,...fw(S,1,.8),.36,.62,.004,C.BLK,3);
  // 外露的大輪子：上方一片獨立的弧形擋泥板，前緣一條發光線；用短臂接到車身
  for(const s of[1,-1])for(const zc of[1.45,-1.45]){fenderBlade(body,s*.86,zc,.42,.5,.535,.35,Math.PI-.35,.34,C.PAINT);
   fenderBlade(headB,s*(.86+.172),zc,.42,.515,.532,.35,Math.PI-.35,.004,C.WHT);   // 外側邊緣一道發光弧
   body.geo(CM.box([s*.7,.78,zc],[s*.74,.9,zc],.18,.05),C.DARK);}
  sidePanel(headB,S,[[1.0,.666],[-1.0,.666],[-1.0,.654],[1.0,.654]],C.WHT,.016);
  ribbon(body,-1,.86,.94,onEnd(0,.12),.003,C.BLK);ribbon(lampB,-1,.906,.92,onEnd(0,.11),.007,LED);ribbon(lampB,-1,.878,.889,onEnd(0,.09),.007,LED);
  patch(body,-1,K(-.2),K(.2),.67,.85,.004,C.BLK,1);patch(body,-1,...fw(S,-1,.8),.36,.62,.004,C.BLK,3);}};

for(const k in SPECS)CAR_SPECS[k]=SPECS[k];
// 概念車用小型攝影機後視鏡（buildCarGen 本來的小圓鏡殼）；高畫質的大後視鏡藏進車身裡
{const _m=hqSpecMirror;hqSpecMirror=function(type){if(SPECS[type]&&SPECS[type].noMirHQ)return{xm:.25,yb:.35,z:0};return _m(type);};}

/* ---------- 車內剪影（玻璃 shader）、車內（F24 家族＋各車設定，標準畫質用）、輪框樣式 ---------- */
Object.assign(CAR_INT,{ryusei_a:[-.45,-99,-99,.95,.38,-.6],ryusei_b:[-.5,-99,-99,.96,.38,-.7],hokushin_a:[-.2,-1.15,-99,1.35,.4,-1.5],hokushin_b:[.0,-1.0,-99,1.45,.38,-1.4]});
Object.assign(F24_CARFAM,{ryusei_a:'wagon4',ryusei_b:'wagon4',hokushin_a:'suv',hokushin_b:'suv'});
Object.assign(F24_CARX,{
 ryusei_a:{meter:'sport',screen:'small',theme:'red',wheel:{sp:2,r:.17,t:.024,sport:1}},ryusei_b:{meter:'sport',screen:'small',theme:'orange',wheel:{sp:2,r:.17,t:.024,sport:1}},
 hokushin_a:{meter:'digital',screen:'float',theme:'teal',wheel:{sp:2,r:.18,t:.02,white:1},c:{top:'#e4e1da',top2:'#d9d6ce',face:'#f2f0ea',low:'#c9c5bc',trim:'#6fb3a6',door:'#e6e3dc',door2:'#b9b5ac',head:'#ebe8e1',arm:'#d2cec5',sil:'#eef0f2'}},
 hokushin_b:{meter:'digital',screen:'float',theme:'teal',wheel:{sp:2,r:.18,t:.02,white:1},c:{top:'#e4e1da',top2:'#d9d6ce',face:'#f2f0ea',low:'#c9c5bc',trim:'#6fb3a6',door:'#e6e3dc',door2:'#b9b5ac',head:'#ebe8e1',arm:'#d2cec5',sil:'#eef0f2'}}});
Object.assign(HQ_STYLE,{ryusei_a:'turbine',ryusei_b:'disc',hokushin_a:'turbine',hokushin_b:'blade'});
// 新輪框樣式：disc＝平滑碟形＋6 道弧形細縫；blade＝6 組刀片輻條＋外圈黑色；turbine＝14 片彎曲渦輪葉片
{const _d=hqWheelDraw;hqWheelDraw=function(g,style,bump){if(style!=='disc'&&style!=='blade'&&style!=='turbine')return _d(g,style,bump);
 _d(g,'aero',bump);const C=(col,b)=>bump?b:col;g.save();g.translate(256,256);
 const ring=(r,col,b)=>{g.fillStyle=C(col,b);g.beginPath();g.arc(0,0,r,0,7);g.fill();};
 if(style==='disc'){const gr=g.createRadialGradient(-60,-70,20,0,0,228);gr.addColorStop(0,'#f4f6f8');gr.addColorStop(1,'#a9b0b8');g.fillStyle=bump?'#e0e0e0':gr;g.beginPath();g.arc(0,0,228,0,7);g.fill();
  g.strokeStyle=C('#1b1d21','#333');g.lineWidth=13;g.lineCap='round';for(let k=0;k<6;k++){const a=k/6*Math.PI*2;g.beginPath();g.arc(0,0,150,a,a+.62);g.stroke();}
  ring(206,'rgba(0,0,0,0)','rgba(0,0,0,0)');g.strokeStyle=C('#8e959c','#aaa');g.lineWidth=4;g.beginPath();g.arc(0,0,206,0,7);g.stroke();
  ring(58,'#2b2f34','#777');ring(44,'#d9dde1','#fff');}
 else if(style==='turbine'){ring(228,'#101114','#222');
  for(let k=0;k<14;k++){g.save();g.rotate(k/14*Math.PI*2);g.fillStyle=C('#d3d8dd','#fff');g.beginPath();g.moveTo(-6,-60);g.quadraticCurveTo(40,-130,30,-220);g.lineTo(52,-216);g.quadraticCurveTo(60,-128,10,-60);g.closePath();g.fill();g.restore();}
  g.strokeStyle=C('#c9ced3','#ddd');g.lineWidth=8;g.beginPath();g.arc(0,0,218,0,7);g.stroke();ring(66,'#1a1c20','#555');ring(50,'#e0e4e8','#fff');ring(18,'#ff6a2a','#999');}
 else{ring(228,'#15171a','#222');
  for(let k=0;k<6;k++){g.save();g.rotate(k/6*Math.PI*2);g.fillStyle=C('#c9ced3','#fff');g.beginPath();g.moveTo(-16,-58);g.lineTo(16,-58);g.lineTo(46,-212);g.lineTo(6,-222);g.closePath();g.fill();
   g.fillStyle=C('#4a5057','#888');g.beginPath();g.moveTo(16,-58);g.lineTo(30,-60);g.lineTo(62,-206);g.lineTo(46,-212);g.closePath();g.fill();g.restore();}
  g.strokeStyle=C('#2a2e33','#555');g.lineWidth=16;g.beginPath();g.arc(0,0,214,0,7);g.stroke();
  ring(62,'#30353a','#888');ring(48,'#c3c8cd','#eee');}
 g.restore();};}

/* ---------- 高畫質零件：這四台的頭燈／尾燈是細燈條，不套用原本 HQ 的「燈殼變灰＋投射鏡片」處理，保留原本的亮燈條 ---------- */
{const _b=hqBuildParts;hqBuildParts=function(type,P){if(!SPECS[type])return _b(type,P);
 const empty=()=>{const g=new THREE.BufferGeometry();for(const k of['position','normal','color'])g.setAttribute(k,new THREE.Float32BufferAttribute([],3));return g;};
 const Q=Object.assign({},P,{head:empty(),lamp:empty(),plate:empty()});const R=_b(type,Q);R.plate=P.plate;
 const cat=(a,b)=>{const out=new THREE.BufferGeometry(),na=a.attributes.position.count,nb=b.attributes.position.count;
  for(const k in a.attributes){const A=a.attributes[k],B=b.attributes[k],is=A.itemSize;if(!B&&nb)continue;const arr=new Float32Array((na+nb)*is);arr.set(A.array.subarray(0,na*is));if(nb)arr.set(B.array.subarray(0,nb*is),na*is);out.setAttribute(k,new THREE.BufferAttribute(arr,is));}
  out.computeBoundingSphere();out.userData.shared=true;return out;};
 R.head=cat(P.head,R.head);R.lamp=cat(P.lamp,R.lamp);return R;};}

/* ---------- 車頭／車尾端面重新分格：原本端面是少數幾圈往中心縮的扇形大三角形，淺色車漆上會看到 V 形折痕（法線、AO 顏色都是在大三角形上線性內插）。
   這四台把端面三角形拿掉，改成照端面外框切的細格子（每 2.4 cm 一列、14 欄），法線用解析式（端面是 z＝端點＋warp(y)，和 x 無關），
   靠近外框漸漸往外側傾，和圓角接得順。之後 carBake 照常算 AO／髒污。 ---------- */
function capRemesh(P,S){const g=P.body,A=g.attributes,p=A.position,n=A.normal,N=p.count/3|0;const keepT=new Uint8Array(N).fill(1);const add={P:[],N:[],C:[],M:[]};
 const DARK=CM.lin(0x222427);
 for(const end of[1,-1]){const zE=end>0?S.ZF:S.ZR,on=i=>Math.abs(p.getZ(i)-(zE+S.warp(p.getY(i),zE)))<3e-4;
  const capT=[];for(let t=0;t<N;t++)if(on(t*3)&&on(t*3+1)&&on(t*3+2))capT.push(t);if(!capT.length)continue;
  const key=i=>Math.round(p.getX(i)*1e4)+','+Math.round(p.getY(i)*1e4),inCap=new Set();for(const t of capT)for(let k=0;k<3;k++)inCap.add(key(t*3+k));
  // 外框：同時被端面三角形和其他三角形用到的頂點
  const bd=new Map();for(let t=0;t<N;t++){if(capT.length&&on(t*3)&&on(t*3+1)&&on(t*3+2))continue;for(let k=0;k<3;k++){const i=t*3+k,kk=key(i);if(inCap.has(kk)&&on(i))bd.set(kk,[p.getX(i),p.getY(i)]);}}
  const pts=[...bd.values()];if(pts.length<6)continue;let y0=1e9,y1=-1e9;for(const q of pts){y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1]);}
  const cy=(y0+y1)/2;pts.sort((a,b)=>Math.atan2(a[1]-cy,a[0])-Math.atan2(b[1]-cy,b[0]));
  const xe=y0_=>{const y=Math.min(Math.max(y0_,y0+.0008),y1-.0008);let m=0;for(let k=0;k<pts.length;k++){const a=pts[k],b=pts[(k+1)%pts.length];if((a[1]-y)*(b[1]-y)<=0&&a[1]!==b[1]){const x=a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]);m=Math.max(m,Math.abs(x));}}return m;};
  for(const t of capT)keepT[t]=0;
  const dk=end>0?S.darkF:S.darkR,ys=[];for(let y=y0;y<y1;y+=.024)ys.push(y);ys.push(y1,dk-.0015,dk+.0015);ys.sort((a,b)=>a-b);
  const Y=ys.filter((y,i)=>y>=y0&&y<=y1&&(i===0||y-ys[i-1]>2e-4)),NC=14;
  const vtx=(fx,y)=>{const w=xe(y),x=fx*w,z=zE+S.warp(y,zE),d=(S.warp(y+.003,zE)-S.warp(y-.003,zE))/.006,e=ss(.6,1,Math.abs(fx));
   const nn=new THREE.Vector3(Math.sign(fx)*e*.8,-d*end,end).normalize();return{p:[x,y,z],n:[nn.x,nn.y,nn.z]};};
  const put=(v,c)=>{add.P.push(...v.p);add.N.push(...v.n);add.C.push(c.r,c.g,c.b);add.M.push(c.pm?1:0);};
  for(let r=0;r<Y.length-1;r++){const ya=Y[r],yb=Y[r+1],c=(ya+yb)/2<dk?DARK:CM.paint(1);
   for(let k=0;k<NC;k++){const fa=-1+2*k/NC,fb=-1+2*(k+1)/NC;const a=vtx(fa,ya),b=vtx(fb,ya),cc=vtx(fa,yb),dd=vtx(fb,yb);
    const tri=end>0?[[a,b,cc],[b,dd,cc]]:[[a,cc,b],[b,cc,dd]];for(const T3 of tri)for(const v of T3)put(v,c);}}}
 const out=new THREE.BufferGeometry(),kept=[];for(let t=0;t<N;t++)if(keepT[t])kept.push(t);
 const cat=(name,size,extra)=>{const src=A[name];const arr=new Float32Array(kept.length*3*size+extra.length);let o=0;
  for(const t of kept)for(let k=0;k<3;k++)for(let j=0;j<size;j++)arr[o++]=src?src.array[(t*3+k)*size+j]:0;arr.set(extra,o);out.setAttribute(name,new THREE.BufferAttribute(arr,size));};
 cat('position',3,add.P);cat('normal',3,add.N);cat('color',3,add.C);cat('pm',1,add.M);
 for(const k in A)if(!out.attributes[k]){const src=A[k],sz=src.itemSize,arr=new Float32Array(kept.length*3*sz+add.M.length*sz);let o=0;for(const t of kept)for(let q=0;q<3;q++)for(let j=0;j<sz;j++)arr[o++]=src.array[(t*3+q)*sz+j];out.setAttribute(k,new THREE.BufferAttribute(arr,sz));}
 out.computeBoundingSphere();g.dispose();P.body=out;}
// 概念車的攝影機後視鏡：拿掉 buildCarGen 原本的圓形鏡殼（車身色球），換成黑色細臂＋小攝影機頭
function camMirrors(P,S){const g=P.body,A=g.attributes,p=A.position,N=p.count/3|0,z=S.mir,yb=S.belt(z)+(S.mirY||0),xm=S.H0-rnd_(z-S.ZR,S.cR[0],S.cR[1])-rnd_(S.ZF-z,S.cF[0],S.cF[1]);
 const keep=[];for(let t=0;t<N;t++){let cx=0,cy=0,cz=0;for(let k=0;k<3;k++){cx+=p.getX(t*3+k)/3;cy+=p.getY(t*3+k)/3;cz+=p.getZ(t*3+k)/3;}
  const ax=Math.abs(cx),inBall=Math.hypot(ax-(xm+.06),(cy-(yb+.06))*1.3,(cz-z)*1.6)<.105,inBase=ax>xm-.13&&ax<xm+.01&&cy>yb+.005&&cy<yb+.075&&cz>z-.05&&cz<z+.09;if(!(inBall||inBase))keep.push(t);}
 const b=new CM.Buf(),BK=CM.lin(0x0b0c0e),LN=CM.lin(0x2a3a4a);
 for(const s of[1,-1]){b.geo(CM.box([s*(xm-.02),yb+.02,z+.02],[s*(xm+.09),yb+.07,z-.02],.012,.02),BK);b.geo(CM.T(new THREE.BoxGeometry(.05,.034,.075),s*(xm+.1),yb+.07,z-.02),BK);
  b.geo(CM.T(new THREE.BoxGeometry(.03,.016,.004),s*(xm+.1),yb+.07,z-.06),LN);}
 const ex=b.build(),out=new THREE.BufferGeometry(),n1=ex.attributes.position.count;
 for(const k in A){const src=A[k],sz=src.itemSize,arr=new Float32Array((keep.length*3+n1)*sz);let o=0;for(const t of keep)for(let q=0;q<3;q++)for(let j=0;j<sz;j++)arr[o++]=src.array[(t*3+q)*sz+j];
  const e=ex.attributes[k];if(e&&e.itemSize===sz)arr.set(e.array,o);out.setAttribute(k,new THREE.BufferAttribute(arr,sz));}
 out.computeBoundingSphere();g.dispose();ex.dispose();P.body=out;}
{const _bk=carBake;carBake=function(P,type){if(SPECS[type]&&!P.__cap){P.__cap=1;capRemesh(P,SPECS[type]);if(SPECS[type].noMirHQ)camMirrors(P,SPECS[type]);}return _bk(P,type);};}

/* ===================== v3 電影感：流星 RYUSEI 「星環」／「流光」（以乙「彗」為底） =====================
   共同：更低更長、加密的斷面（更平滑）、無縫的黑色玻璃泡座艙（整片同一種深色玻璃，沒有柱子、沒有雨刷）、
   細長燈線從車頭繞到側面再到車尾（一圈光帶）、車底發光線＋投到地面的底盤光、輪拱包緊。 */
const steps=(a,b,d)=>{const o=[];for(let z=a;z<=b+1e-6;z+=d)o.push(+z.toFixed(3));return o;};
// 側面光帶：高度 y、厚 h，z0→z1；經過半包覆輪拱時貼在裙板外面
function ringLine(buf,S,z0,z1,y,h,col,skirts){const n=Math.max(2,Math.ceil(Math.abs(z1-z0)/.05)),xo=S.trk+S.tw/2+.015;
 const xAt=z=>{let x=sxAt(S,z,y)+.007;for(const zc of skirts){const r=S.arR+.01,dz=z-zc;if(Math.abs(dz)<r&&y<=S.rW+Math.sqrt(r*r-dz*dz))x=Math.max(x,xo+.005);}return x;};
 for(const s of[1,-1])for(let i=0;i<n;i++){const za=lerp(z0,z1,i/n),zb=lerp(z0,z1,(i+1)/n),xa=s*xAt(za),xb=s*xAt(zb);buf.quad([xa,y-h/2,za],[xb,y-h/2,zb],[xa,y+h/2,za],[xb,y+h/2,zb],col,[s,0,0]);}}
// 車底發光線：沿著側裙下緣、朝下
function underLine(buf,S,z0,z1,col){const n=Math.ceil(Math.abs(z1-z0)/.1);for(const s of[1,-1])for(let i=0;i<n;i++){const za=lerp(z0,z1,i/n),zb=lerp(z0,z1,(i+1)/n),y=S.yF+.004;
 const xa=s*(sxAt(S,za,S.sill(za))*.93),xb=s*(sxAt(S,zb,S.sill(zb))*.93);buf.quad([xa,y,za],[xb,y,zb],[xa-s*.03,y,za],[xb-s*.03,y,zb],col,[0,-1,0]);}}
const BK=CM.lin(0x07080b);   // 座艙黑色玻璃（整片同一色）
SPECS.ryusei_c={wid:2.0,ht:1.1,ZF:2.42,ZR:-2.48,axF:1.5,axR:-1.48,rW:.36,arR:.395,trk:.855,tw:.275,H0:1.0,flushH:1,noMirHQ:1,glow:0xcfe2ff,
 cF:[.8,.4],cR:[.7,.3],sh:[.92,.96],top:[.38,.72,.86],xbF:.74,
 sill:z=>.19+.04*ss(-2.1,-2.48,z)+.05*ss(2.1,2.42,z),yF:.1,
 belt:z=>z>.4?.74-.22*Math.pow((z-.4)/2.02,1.7):.74+.02*ss(-.4,-2.3,z),
 warp:(y,z)=>{let d=0;if(z>1.7){const t=ss(1.7,2.42,z);d-=t*(.22*Math.pow(cl((y-.3)/.22,0,1),1.7)+.05*cl((.22-y)/.1,0,1));}
  if(z<-2.1){const t=ss(-2.1,-2.48,z);d+=t*(.1*cl((.48-y)/.3,0,1));}return d;},
 SIDE:[[.66,.99],[.56,1],[.46,.98],[.36,.95],[.28,.93]],cladY:CARX.arch(1.5,-1.48,.36,.395,.24,.015),cladCol:'DARK',cy:.44,darkF:.24,darkR:.34,
 doorZ:[.7,-.7],rail:null,zx:steps(-2.3,2.3,.15),
 zRf:-.35,zRr:-.75,yRoof:CARX.roof(.62,.78,-.35,1.098,-.75,1.09,-2.3,.8,1.05,.95,.004),
 gz:[-2.3,-2.26,-2.2,...steps(-2.1,.5,.13),.62],
 xr:z=>.6-.24*ss(-.8,-2.3,z)-.08*ss(-.1,.62,z),
 bands:[[-2.31,.63,'b']],wsW:-1,blW:-1,aCol:BK,cCol:BK,roofCol:BK,beltCol:BK,
 mir:.5,mirY:-.02,plF:.28,plR:.42,tailY:.72,tailX:.8,hoodZ:1.4,hoodTilt:.25,
 details(c){const {C,body,lampB,headB,ribbon,patch,onEnd,S}=c;const SK=[1.5,-1.48];
  // 一圈光帶：車頭細燈線往兩側繞，沿側面（經過前後輪的半包覆裙板）一路接到車尾紅燈線
  ribbon(headB,1,.466,.476,onEnd(0,.44),.007,C.WHT);ribbon(headB,1,.448,.454,onEnd(.36,.3),.007,C.WHT);
  ringLine(headB,S,1.98,-.6,.471,.01,C.WHT,SK);ringLine(lampB,S,-.6,-2.05,.471,.01,LED,SK);
  ribbon(lampB,-1,.466,.476,onEnd(0,.44),.007,LED);
  halfSkirt(body,S,1.5,.4,.41,C.PAINT);halfSkirt(body,S,-1.48,.4,.41,C.PAINT);                        // 前後輪都包住上半部
  patch(body,1,...fw(S,1,.78),.14,.34,.004,C.DARK,4);patch(body,1,...fw(S,1,.92),.1,.122,.02,C.DARK,1);
  // 車尾：浮在車身後面的發光翼片（兩根細支柱），下方擴散器
  patch(body,-1,...fw(S,-1,.88),.1,.34,.004,C.DARK,3);for(const x of[-.4,-.2,0,.2,.4])body.geo(CM.box([x,.19,-2.4],[x,.19,-2.08],.01,.15),C.BLK);
  patch(body,-1,...fw(S,-1,.25),.52,.66,.004,C.BLK,1);
  for(const x of[.5,-.5])body.geo(CM.box([x,.74,-2.2],[x,.86,-2.52],.016,.03),C.BLK);
  body.geo(CM.box([0,.875,-2.4],[0,.86,-2.6],1.7,.018),C.PAINT);{const g=new THREE.BoxGeometry(1.7,.008,.01);g.translate(0,.866,-2.605);lampB.geo(g,LED);}
  underLine(headB,S,1.0,-1.0,C.WHT);}};

SPECS.ryusei_d={wid:2.02,ht:1.04,ZF:2.5,ZR:-2.55,axF:1.52,axR:-1.55,rW:.36,arR:.395,trk:.865,tw:.28,H0:1.01,flushH:1,noMirHQ:1,glow:0xd6ccff,
 cF:[.9,.46],cR:[.8,.36],sh:[.92,.96],top:[.38,.72,.86],xbF:.72,
 sill:z=>.18+.04*ss(-2.2,-2.55,z)+.05*ss(2.2,2.5,z),yF:.09,
 belt:z=>z>.3?.7-.2*Math.pow((z-.3)/2.2,1.8):.7+.02*ss(-.3,-2.4,z),
 warp:(y,z)=>{let d=0;if(z>1.8){const t=ss(1.8,2.5,z);d-=t*(.2*Math.pow(cl((y-.28)/.2,0,1),1.8)+.05*cl((.2-y)/.1,0,1));}
  if(z<-2.2){const t=ss(-2.2,-2.55,z);d+=t*(.12*cl((.46-y)/.3,0,1));}return d;},
 SIDE:[[.62,.99],[.53,1],[.44,.98],[.34,.95],[.26,.93]],cladY:CARX.arch(1.52,-1.55,.36,.395,.22,.015),cladCol:'DARK',cy:.42,darkF:.22,darkR:.3,
 doorZ:[.6,-.8],rail:null,zx:steps(-2.4,2.4,.15),
 zRf:-.2,zRr:-.6,yRoof:CARX.roof(.52,.74,-.2,1.038,-.6,1.03,-2.42,.76,1.0,.9,.004),
 gz:[-2.42,-2.38,-2.32,...steps(-2.22,.42,.13),.52],
 xr:z=>.58-.26*ss(-.7,-2.42,z)-.1*ss(-.1,.52,z),
 bands:[[-2.43,.53,'b']],wsW:-1,blW:-1,aCol:BK,cCol:BK,roofCol:BK,beltCol:BK,
 mir:.42,mirY:-.02,plF:.26,plR:.4,tailY:.68,tailX:.82,hoodZ:1.4,hoodTilt:.22,
 details(c){const {C,body,lampB,headB,ribbon,patch,onEnd,S}=c;const SK=[-1.55];
  ribbon(headB,1,.43,.438,onEnd(0,.44),.007,C.WHT);                                                       // 一條極細的燈線
  ringLine(headB,S,2.06,-.4,.434,.008,C.WHT,SK);ringLine(lampB,S,-.4,-2.11,.434,.008,LED,SK);ribbon(lampB,-1,.43,.438,onEnd(0,.44),.007,LED);
  halfSkirt(body,S,-1.55,.4,.41,C.PAINT);
  patch(body,1,...fw(S,1,.78),.12,.32,.004,C.DARK,4);patch(body,1,...fw(S,1,.92),.09,.11,.02,C.DARK,1);
  // 車尾中間做成深色「鏤空」，兩側各一片往後伸出、分離的發光翼片
  patch(body,-1,...fw(S,-1,.55),.3,.64,.004,C.BLK,3);patch(body,-1,...fw(S,-1,.9),.09,.3,.004,C.DARK,3);
  for(const x of[-.3,-.1,.1,.3])body.geo(CM.box([x,.18,-2.47],[x,.18,-2.15],.01,.14),C.BLK);
  for(const s of[1,-1]){const x=s*.78;body.geo(CM.box([x,.6,-2.2],[x,.64,-2.85],.018,.12),C.PAINT);
   {const g=CM.box([x,.6,-2.84],[x,.65,-2.86],.022,.13);lampB.geo(g,LED);}{const g=CM.box([x,.665,-2.25],[x,.665,-2.85],.02,.006);lampB.geo(g,LED);}}
  underLine(headB,S,1.05,-1.1,C.WHT);}};
for(const k of['ryusei_c','ryusei_d'])CAR_SPECS[k]=SPECS[k];
Object.assign(CAR_INT,{ryusei_c:[-.55,-99,-99,.92,.38,-.9],ryusei_d:[-.5,-99,-99,.88,.38,-.9]});
Object.assign(F24_CARFAM,{ryusei_c:'wagon4',ryusei_d:'wagon4'});
Object.assign(F24_CARX,{ryusei_c:{meter:'sport',screen:'small',theme:'blue',wheel:{sp:2,r:.17,t:.024,sport:1}},ryusei_d:{meter:'sport',screen:'small',theme:'blue',wheel:{sp:2,r:.17,t:.024,sport:1}}});
Object.assign(HQ_STYLE,{ryusei_c:'halo',ryusei_d:'aerodisc'});

/* ---------- 未來輪圈（3 種，高畫質）：halo＝無輪轂環形輪（中間是深色空洞、邊緣發光環）；aerodisc＝全包覆空力碟片＋發光細縫；
   prism＝半透明多層葉片。發光的部分用 emissiveMap，夜裡會亮 ---------- */
const WGLOW={halo:'#fff1dc',aerodisc:'#c9c0ff',prism:'#dff2ff'};   // 不用霓虹青／橘（避開科幻電影光速機車的招牌配色）
function fwDraw(g,style,bump,glow){const C=(col,b)=>glow?'#000':bump?b:col,G=c=>glow?c:null;g.save();g.translate(256,256);
 const ring=(r,col,b)=>{g.fillStyle=C(col,b);g.beginPath();g.arc(0,0,r,0,7);g.fill();};
 const stroke=(r,w,col,b,gc)=>{g.strokeStyle=gc&&glow?gc:C(col,b);g.lineWidth=w;g.beginPath();g.arc(0,0,r,0,7);g.stroke();};
 ring(252,'#a8afb6','#bbb');ring(242,'#dfe3e7','#fff');
 if(style==='halo'){const gr=g.createRadialGradient(0,0,10,0,0,232);gr.addColorStop(0,'#000000');gr.addColorStop(.7,'#06070a');gr.addColorStop(1,'#20242a');g.fillStyle=glow?'#000':bump?'#202020':gr;g.beginPath();g.arc(0,0,232,0,7);g.fill();
  for(const r of[180,130,80])stroke(r,2,'#15181c','#303030');stroke(222,10,'#bfc6cd','#ddd');stroke(212,5,'#f4ead8','#eee',WGLOW.halo);}
 else if(style==='aerodisc'){const gr=g.createRadialGradient(-70,-80,20,0,0,236);gr.addColorStop(0,'#5d636b');gr.addColorStop(1,'#1b1e23');g.fillStyle=glow?'#000':bump?'#cfcfcf':gr;g.beginPath();g.arc(0,0,236,0,7);g.fill();
  g.lineCap='round';for(let k=0;k<5;k++){g.save();g.rotate(k/5*Math.PI*2);g.strokeStyle=glow?WGLOW.aerodisc:C('#b9b0ff','#555');g.lineWidth=7;g.beginPath();g.moveTo(0,-80);g.quadraticCurveTo(70,-130,60,-205);g.stroke();g.restore();}
  stroke(226,4,'#8e959c','#aaa');ring(46,'#2b2f34','#888');stroke(30,4,'#a99cff','#999',WGLOW.aerodisc);}
 else{ring(236,'#0c0e12','#222');
  const layer=(n,rot,fill,b,w0,w1)=>{for(let k=0;k<n;k++){g.save();g.rotate(k/n*Math.PI*2+rot);g.fillStyle=glow?'#000':bump?b:fill;g.beginPath();g.moveTo(-w0,-50);g.quadraticCurveTo(w1,-140,w1*.6,-226);g.lineTo(w1*.6+26,-222);g.quadraticCurveTo(w1+34,-130,w0,-50);g.closePath();g.fill();g.restore();}};
  layer(7,0,'rgba(120,140,170,.55)','#777',10,40);layer(7,.22,'rgba(200,210,225,.45)','#aaa',8,30);layer(7,.45,'rgba(150,190,220,.35)','#999',6,24);
  stroke(222,6,'#c9ced3','#ddd');ring(58,'#1a1c20','#555');stroke(40,6,'#dff2ff','#aaa',WGLOW.prism);}
 g.restore();}
{const _d=hqWheelDraw;hqWheelDraw=function(g,style,bump){if(!WGLOW[style])return _d(g,style,bump);_d(g,'aero',bump);fwDraw(g,style,bump,false);};}
{const _m=hqWheelMat;hqWheelMat=function(style){if(!WGLOW[style]||HQC.wmat[style])return _m(style);const m=_m(style);
 m.emissive=new THREE.Color(1,1,1);m.emissiveMap=hqTex(hqCanvas(1024,512,g=>{g.fillStyle='#000';g.fillRect(0,0,1024,512);fwDraw(g,style,false,true);}));m.needsUpdate=true;return m;};}

/* ---------- 底盤光：車底一片往地面投的光（加色、半透明、不寫深度） ---------- */
function glowTex(){if(HQC.__glowT)return HQC.__glowT;const c=hqCanvas(256,512,(g,w,h)=>{const id=g.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){
 const u=Math.abs(x/w-.5)*2,v=Math.abs(y/h-.5)*2,d=Math.max(Math.pow(u,3),Math.pow(v,6)),a=Math.max(0,1-d)*Math.max(0,1-Math.pow(u,1.5)*.6);const i=(y*w+x)*4;id.data[i]=id.data[i+1]=id.data[i+2]=255;id.data[i+3]=a*a*255|0;}g.putImageData(id,0,0);});
 return HQC.__glowT=hqTex(c,false);}
{const _mk=makeCar;makeCar=function(color,parked,type){const g=_mk(color,parked,type);const S=SPECS[type];if(S&&S.glow){const D=g.userData.dims,zr=D.rear<0?D.rear:-D.rear;
 const m=new THREE.Mesh(new THREE.PlaneGeometry(D.wid*1.25,D.len*1.05),new THREE.MeshBasicMaterial({map:glowTex(),color:S.glow,transparent:true,opacity:.75,blending:THREE.AdditiveBlending,depthWrite:false}));
 m.rotation.x=-Math.PI/2;m.position.set(0,.012,(D.front+zr)/2);m.renderOrder=2;m.userData.glow=1;g.add(m);}return g;};}

/* ---------- 選車資料（物理參數照同級車；原點在重心下方，所以 a、b 就是到前後軸的距離） ---------- */
const G={
 ryusei_a:{n:'流星 RYUSEI 甲「刃」（未來電動超跑）',seats:2,lay:'awd',d:'電動四驅',m:1780,Iz:2600,a:1.42,b:1.36,h:.42,Fmax:7000,P:250000,grp:[2],note:'楔形電動超跑：重心很低、加速極快，雪地一樣要輕踩油門、早點煞車。'},
 ryusei_b:{n:'流星 RYUSEI 乙「彗」（未來電動超跑）',seats:2,lay:'awd',d:'電動四驅',m:1820,Iz:2750,a:1.40,b:1.40,h:.43,Fmax:7000,P:240000,grp:[2],note:'長尾水滴電動超跑：高速很穩，但車頭低、深雪容易卡。'},
 ryusei_c:{n:'流星 RYUSEI「星環」（電影感概念超跑）',seats:2,lay:'awd',d:'電動四驅',m:1800,Iz:2900,a:1.5,b:1.48,h:.41,Fmax:7000,P:250000,grp:[2],note:'一圈光帶的電影感電動超跑：極低重心，雪地一樣要輕踩油門。'},
 ryusei_d:{n:'流星 RYUSEI「流光」（電影感概念超跑）',seats:2,lay:'awd',d:'電動四驅',m:1820,Iz:3050,a:1.52,b:1.55,h:.4,Fmax:7000,P:250000,grp:[2],note:'更低更長的流線電動超跑：車頭很低，深雪容易卡。'},
 hokushin_a:{n:'北辰 HOKUSHIN 甲「浮」（概念跨界車）',seats:4,lay:'awd',d:'電動四驅',m:2100,Iz:3500,a:1.50,b:1.50,h:.6,Fmax:5800,P:150000,grp:[2,'h'],note:'可變離地的懸浮車身概念車：雪地升高、市區降低；車重，一樣煞不短。'},
 hokushin_b:{n:'北辰 HOKUSHIN 乙「殼」（雪原探查概念車）',seats:4,lay:'awd',d:'電動四驅',m:2150,Iz:3300,a:1.45,b:1.45,h:.66,Fmax:5600,P:140000,grp:[2,'h'],note:'大輪外露的雪原探查車：離地 30 cm、深雪也過得去；車高，側風和彎道要慢。'}};
for(const k in G){GCARS[k]=G[k];const g=G[k];CARS[k]={m:g.m,Iz:g.Iz,a:g.a,b:g.b,h:g.h,Fmax:g.Fmax,P:g.P};CAR_DESC[k]=g.n+'：'+g.note;}

/* ---------- 造型圖用的車色（未來感色票；遊戲裡要用時再併進 CAR_COLORS） ---------- */
const COL=[
 {k:'r_lava',n:'熔岩橙',hex:0xd0541c,css:'#d0541c',flop:.55,pearl:0x300800,coat:.95},
 {k:'r_volt',n:'電光藍',hex:0x1d55c8,css:'#1d55c8',flop:.45,pearl:0x020a30,coat:.95},
 {k:'r_liquid',n:'流星銀',hex:0xbfc5cc,css:'#bfc5cc',flop:.35,pearl:0x0a0e18,coat:.95},
 {k:'r_white',n:'星塵白',hex:0xf1f1f3,css:'#f1f1f3',flop:.95,pearl:0x281e3a,coat:.9},
 {k:'r_space',n:'深空黑',hex:0x0d111a,css:'#0d111a',flop:.9,pearl:0x0a1840,coat:1},
 {k:'h_polar',n:'極地青',hex:0x2c8d88,css:'#2c8d88',flop:.5,pearl:0x00201c,coat:.9},
 {k:'h_snow',n:'雪原白',hex:0xeef1f3,css:'#eef1f3',flop:.95,pearl:0x10203a,coat:.9},
 {k:'h_violet',n:'星夜紫',hex:0x45367a,css:'#45367a',flop:.45,pearl:0x100830,coat:.95},
 {k:'h_amber',n:'琥珀金',hex:0xc4922e,css:'#c4922e',flop:.5,pearl:0x281400,coat:.9}];
for(const c of COL)if(!CAR_COLORS.some(x=>x.k===c.k))CAR_COLORS.push(c);
/* ---------- 高畫質車內（未來車款專用）：原本 HQ 車內是所有車共用一套，這四台換成自己的
   細長儀表板、跨到中間的長條螢幕（左邊導航、右邊儀表）、一條氛圍燈、兩輻方向盤；導航畫面沿用遊戲的車內導航貼圖 ---------- */
const CKT={ryusei:{top:'#17181b',top2:'#121315',face:'#232529',low:'#0f1012',door:'#1a1b1e',door2:'#2c2e33',pil:'#202226',acc:'#ff5a2a',rim:'#141518',sp:'#3a3d42',flat:.66},
 hokushin:{top:'#d6d2c8',top2:'#cbc6bb',face:'#e9e7e1',low:'#b4afa5',door:'#dedbd4',door2:'#c4bfb5',pil:'#d9d5cc',acc:'#4fd1d8',rim:'#34363a',sp:'#e2e0da',flat:.86}};
const FCK={};
function fckBuild(fam){const T0=CKT[fam],L=h=>CM.lin(h),T=CM.T,BX=(w,h,d,x,y,z,rx=0,ry=0,rz=0)=>T(new THREE.BoxGeometry(w,h,d),x,y,z,rx,ry,rz);
 const C={grp:new THREE.Group(),wheel:new THREE.Group(),last:0,kmh:-1,fam},b=new CM.Buf(),c={};for(const k in T0)c[k]=L(T0[k]);const BLK=L('#08090b'),GLS=L('#0c1014');
 // 細 A 柱、車頂內襯、後照鏡（無框）
 for(const[x0,x1]of[[.37,.32],[-1.11,-1.06]])b.geo(CM.box([x0,-.27,-.99],[x1,.31,-.43],.085,.06),c.pil);
 b.geo(BX(1.66,.03,.16,-.37,.362,-.33),c.door);b.geo(CM.cyl([-.44,.33,-.62],[-.44,.27,-.57],.007,.009,6),BLK);b.geo(BX(.25,.06,.02,-.44,.25,-.55,.12,.1,0),BLK);
 // 薄薄一片儀表板（上面平、往前延伸到擋風玻璃）
 const X0=-1.36,X1=.62,prof=[[-.262,-.985],[-.27,-.86],[-.282,-.76],[-.3,-.7],[-.322,-.68]];
 for(let i=0;i<prof.length-1;i++){const[a0,z0]=prof[i],[a1,z1]=prof[i+1];b.quad([X0,a0,z0],[X1,a0,z0],[X0,a1,z1],[X1,a1,z1],i<2?c.top2:c.top,[0,1,0]);}
 b.geo(BX(1.98,.03,.05,-.37,-.262,-.985),BLK);
 b.quad([X0,-.322,-.68],[X1,-.322,-.68],[X0,-.372,-.672],[X1,-.372,-.672],c.face,[0,0,1]);
 b.quad([X0,-.385,-.666],[X1,-.385,-.666],[X0,-.62,-.6],[X1,-.62,-.6],c.low,[0,0,1]);
 for(const vx of[.5,-1.24])b.geo(BX(.2,.012,.02,vx,-.35,-.662),BLK);                                              // 細長出風口
 // 長條螢幕的底座（黑色玻璃），浮在儀表板上
 b.geo(BX(1.0,.13,.012,-.27,-.215,-.745,-.2,0,0),GLS);b.geo(BX(.5,.05,.06,-.27,-.29,-.72),c.top2);
 // 中央扶手台（懸空），簡單的換檔鈕列
 b.geo(BX(.22,.05,.5,-.37,-.56,-.3),c.low);b.geo(BX(.2,.012,.2,-.37,-.53,-.48),GLS);
 for(let i=0;i<4;i++)b.geo(BX(.03,.008,.025,-.43+i*.04,-.522,-.5),i===3?L('#f2f2f2'):L('#6b7076'));
 for(const[x,s]of[[.5,1],[-1.23,-1]]){b.geo(BX(.06,.04,1.2,x,-.25,-.35),c.door2);b.geo(BX(.03,.5,1.2,x+s*.02,-.52,-.35),c.door);b.geo(BX(.08,.04,.42,x-s*.02,-.48,-.15),c.door2);}
 const dm=new THREE.Mesh(b.build(),new THREE.MeshLambertMaterial({vertexColors:true}));C.grp.add(dm);
 // 氛圍燈：儀表板面上一條細線、門板一條
 const amb=new CM.Buf(),AC=new THREE.Color(T0.acc);amb.geo(BX(1.96,.006,.004,-.37,-.379,-.668),AC);for(const x of[.47,-1.2])amb.geo(BX(.004,.006,.9,x,-.3,-.3),AC);
 C.grp.add(new THREE.Mesh(amb.build(),new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false})));
 // 長條螢幕：左段＝導航（沿用遊戲的車內導航貼圖），右段＝儀表（車速、檔位、電量）
 const P=(w,h,x,y,z,rx)=>T(new THREE.PlaneGeometry(w,h),x,y,z,rx,0,0);
 C.ct=hqCanvas(512,128,()=>{});C.ctx=C.ct.getContext('2d');C.ctex=hqTex(C.ct);
 const cf=new THREE.Mesh(P(.4,.1,.02,-.212,-.737,-.2),new THREE.MeshBasicMaterial({map:C.ctex,toneMapped:false}));C.grp.add(cf);
 const nt=HQC.ck&&HQC.ck.ntex;C.sc=new THREE.Mesh(P(.5,.11,-.48,-.212,-.737,-.2),new THREE.MeshBasicMaterial(nt?{map:nt,color:0xdddddd,toneMapped:false}:{color:0x0b1118}));
 if(nt){const uv=C.sc.geometry.attributes.uv;for(let i=0;i<uv.count;i++)uv.setY(i,.18+uv.getY(i)*.64);uv.needsUpdate=true;}C.grp.add(C.sc);   // 導航畫面取中間一段（寬螢幕）
 // 方向盤：上下略平的圓、左右兩輻、中間一片平滑的墊（沒有標誌），兩側各一顆小觸控鍵
 const w=new CM.Buf();const rg=new THREE.TorusGeometry(.185,.02,12,48);rg.scale(1,T0.flat||.86,1);   w.geo(rg,c.rim);   // 跑車：上下壓扁的方向盤
 for(const s of[-1,1]){w.geo(CM.box([s*.07,-.01,.008],[s*.17,-.005,0],.05,.016),c.sp);w.geo(BX(.03,.016,.006,s*.115,.01,.02),L('#3a3d42'));}
 {const pad=new THREE.CylinderGeometry(.07,.07,.03,28);pad.rotateX(Math.PI/2);pad.scale(1.3,.9,1);pad.translate(0,-.01,.012);w.geo(pad,c.sp);w.geo(BX(.06,.004,.004,0,.035,.03),AC);}
 const wm=new THREE.Mesh(w.build(),new THREE.MeshLambertMaterial({vertexColors:true}));C.wheel.add(wm);
 const col=new CM.Buf();col.geo(T(new THREE.CylinderGeometry(.045,.06,.2,14),0,-.03,-.13,Math.PI/2+.1,0,0),L('#1c1d20'));const cm=new THREE.Mesh(col.build(),new THREE.MeshLambertMaterial({vertexColors:true}));
 const wb=new THREE.Group();wb.position.set(0,-.39,-.5);wb.rotation.x=-.38;wb.add(C.wheel,cm);C.grp.add(wb);
 // 跟 HQ 車內一樣：清掉深度後最後畫，車身不會蓋到儀表板
 C.grp.traverse(o=>{if(o.isMesh){o.material.transparent=true;o.material.depthTest=true;o.material.depthWrite=true;o.renderOrder=100;o.frustumCulled=false;}});
 const clr=new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute([0,0,-1,0,0,-1,0,0,-1],3)),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));
 clr.renderOrder=99;clr.frustumCulled=false;clr.onBeforeRender=r=>{r.state.buffers.depth.setMask(true);r.clearDepth();};C.grp.add(clr);
 C.grp.visible=false;VCK.grp.add(C.grp);return C;}
function fckCluster(C,kmh,gear){const g=C.ctx,w=C.ct.width,h=C.ct.height,acc=CKT[C.fam].acc;g.clearRect(0,0,w,h);g.fillStyle='#070a0e';g.fillRect(0,0,w,h);
 g.fillStyle='#f2f6fa';g.textAlign='center';g.textBaseline='middle';g.font='700 '+(h*.62|0)+'px "Barlow Condensed",Arial,sans-serif';g.fillText(String(kmh),w*.5,h*.46);
 g.font='500 '+(h*.13|0)+'px Arial,sans-serif';g.fillStyle='#8aa0b4';g.fillText('km/h',w*.5,h*.86);
 ['P','R','N','D','B'].forEach((q,i)=>{const on=q===gear;g.fillStyle=on?'#ffffff':'#46525e';g.font=(on?'800 ':'600 ')+(h*.16|0)+'px Arial,sans-serif';g.fillText(q,w*.08+i*w*.045,h*.5);});
 g.fillStyle='#26313d';g.fillRect(w*.72,h*.42,w*.2,h*.14);g.fillStyle=acc;g.fillRect(w*.72,h*.42,w*.2*.78,h*.14);g.fillStyle='#8aa0b4';g.font='500 '+(h*.13|0)+'px Arial,sans-serif';g.fillText('78%',w*.82,h*.75);
 g.fillStyle=acc;g.fillRect(w*.3,h*.06,w*.4,3);}
const isF=()=>car&&SPECS[car.userData.type];
{const _s=hqCockpitSync;hqCockpitSync=function(){_s();const on=hqOn(),t=car&&car.userData.type,fam=SPECS[t]?t.split('_')[0]:null;
 for(const f in FCK)FCK[f].grp.visible=false;if(!on||!fam)return;if(!FCK[fam])FCK[fam]=fckBuild(fam);
 if(HQC.ck)HQC.ck.grp.visible=false;FCK[fam].grp.visible=true;};}
{const _u=hqCockpitUpdate;hqCockpitUpdate=function(dt){_u(dt);if(!isF()||!hqOn()){for(const f in FCK)FCK[f].grp.visible=false;return;}
 const fam=car.userData.type.split('_')[0];if(!FCK[fam]||!FCK[fam].grp.visible||(HQC.ck&&HQC.ck.grp.visible))hqCockpitSync();   // 換車後第一次：切到這台的車內
 if(!VCK.grp.visible)return;const C=FCK[fam];if(!C)return;
 C.wheel.rotation.z=VCK.wheel.rotation.z;const k=Math.round(Math.abs(sim.speed||0)*KMH),gear=(Math.abs(sim.speed||0)<.05&&state!=='run')?'P':(sim.gear||'D'),now=performance.now();
 if(now-C.last>180&&(k!==C.kmh||gear!==C.gear)){C.last=now;C.kmh=k;C.gear=gear;fckCluster(C,k,gear);C.ctex.needsUpdate=true;}};}
/* ===================== v4：流星 甲「刃」／乙「彗」設計優化版（以 v2 為底，使用者選的造型不變） =====================
   1. 大輪圈薄胎：輪胎外徑 72 cm、輪圈約 22 吋、胎壁約 7.7 cm（≈ 輪圈直徑的 1/7.4）；前後不同胎寬、後輪距加寬
   2. 輪拱貼緊（輪胎頂到拱邊約 2 cm）、拱邊改車身色小外擴；下緣另加深色側裙刀片
   3. 前輪上方做出「翼子板稜線」（比引擎蓋高，引擎蓋中間凹下去），解決 v2 前輪拱上翹的破面
   4. 後輪上方肌肉（haunch）往外鼓 2.5 cm，腰線往後上揚
   5. 側面斷面改成單一凸弧（v2 在 y≈.42 有內凹折，反光會斷）
   做法：buildCarGen 包一層，建好之後對車身做平滑位移（sculpt），法線用位移的雅可比矩陣修正，不增加三角形 */
const sp_=(d,k)=>d<=-k?0:d>=k?d:(d+k)*(d+k)/(4*k);   // 平滑的 max(0,d)，k 以外完全為 0（端面重新分格時不受影響）
// 輪拱上方的稜線高度：橢圓，最高點＝輪拱頂＋crR（buildCarGen 的拱邊帶寬 7.5 cm＋腰線下 4 cm 需要的空間）；
// crA＝[[前輪往前, 前輪往後],[後輪往前, 後輪往後]] 的半長：前輪往車頭那側短，車頭的楔形能早點開始往下
function crest(S,z){let y=-9;[[S.axF,S.crA[0]],[S.axR,S.crA[1]]].forEach(([zc,A])=>{const d=z-zc,a=d>0?A[0]:A[1],b=S.arR+S.crR;if(Math.abs(d)<a)y=Math.max(y,S.rW+b*Math.sqrt(1-(d/a)*(d/a)));});return y;}
function sculpt(P,S){const F=S.sculpt,h=.003,f=[0,0,0],a=[0,0,0],b=[0,0,0];
 for(const k of['body','glass','lamp','head','plate','snow']){const g=P[k];if(!g||!g.attributes||!g.attributes.position)continue;
  const p=g.attributes.position,n=g.attributes.normal;
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);F(x,y,z,f);if(!f[0]&&!f[1]&&!f[2])continue;
   // 雅可比 J（每欄＝對 x、y、z 偏微分），新法線＝(I+J)^-T n
   const M=[[1,0,0],[0,1,0],[0,0,1]];for(let c=0;c<3;c++){const q=[x,y,z];q[c]+=h;F(q[0],q[1],q[2],a);q[c]-=2*h;F(q[0],q[1],q[2],b);for(let r=0;r<3;r++)M[r][c]+=(a[r]-b[r])/(2*h);}
   p.setXYZ(i,x+f[0],y+f[1],z+f[2]);
   if(n){const nx=n.getX(i),ny=n.getY(i),nz=n.getZ(i);   // 餘因子矩陣（＝det·M^-T）乘 n
    const C=[[M[1][1]*M[2][2]-M[1][2]*M[2][1],M[1][2]*M[2][0]-M[1][0]*M[2][2],M[1][0]*M[2][1]-M[1][1]*M[2][0]],
     [M[0][2]*M[2][1]-M[0][1]*M[2][2],M[0][0]*M[2][2]-M[0][2]*M[2][0],M[0][1]*M[2][0]-M[0][0]*M[2][1]],
     [M[0][1]*M[1][2]-M[0][2]*M[1][1],M[0][2]*M[1][0]-M[0][0]*M[1][2],M[0][0]*M[1][1]-M[0][1]*M[1][0]]];
    const ox=C[0][0]*nx+C[0][1]*ny+C[0][2]*nz,oy=C[1][0]*nx+C[1][1]*ny+C[1][2]*nz,oz=C[2][0]*nx+C[2][1]*ny+C[2][2]*nz,l=Math.hypot(ox,oy,oz)||1;n.setXYZ(i,ox/l,oy/l,oz/l);}}
  p.needsUpdate=true;if(n)n.needsUpdate=true;g.computeBoundingSphere();}}
{const _b=buildCarGen;buildCarGen=function(S){const P=_b(S);if(S.sculpt)sculpt(P,S);return P;};}
// 共用的位移場：引擎蓋凹谷（前輪稜線之間）＋後輪肌肉往外鼓
function mkSculpt(S){const bump=(d,w)=>Math.abs(d)<w?Math.pow(Math.cos(Math.PI*d/(2*w)),2):0;
 return (x,y,z,o)=>{o[0]=o[1]=o[2]=0;const H=S.H0,ax=Math.abs(x)/H;
  const V=S.belt(z)-S.wedge(z);
  if(V>1e-6&&z>0){const vx=1-ss(S.vx[0],S.vx[1],ax),ty=ss(S.belt(z)-.075,S.belt(z)-.015,y);o[1]=-V*S.vDepth*vx*ty;}
  const g=S.haunch*bump(z-S.axR,S.hW)*ss(.2,.36,y);if(g)o[0]=x*g;};}
// 前後輪各自的輪距與胎寬（只影響畫面；物理照原本）、薄胎輪子幾何
const LP={};
function lowProGeo(side,seg){const k=side+'_'+seg;if(LP[k])return LP[k];
 const RR=.262,TR=.338,prof=[[-.08,0,'s'],[-.098,.24,'s'],[-.106,.3,'s'],[-.104,.326,'S'],
  [-.104,.326,'t'],[-.098,.334,'t'],[-.05,.338,'t'],[.05,.338,'t'],[.098,.334,'t'],[.104,.326,'t'],
  [.104,.326,'S'],[.106,.31,'s'],[.105,.288,'s'],[.1,.27,'s'],
  [.1,.268,'r'],[.096,.264,'r'],[.088,.262,'r'],[.088,.25,'r'],[.082,.16,'r'],[.08,.07,'r'],[.086,.045,'r'],[.088,0,'r']];
 const P=[],U=[],I=[];
 prof.forEach(([x,r,kk])=>{for(let j=0;j<=seg;j++){const a=j/seg*Math.PI*2,y=Math.cos(a)*r,z=Math.sin(a)*r;P.push(x,y,z);
  if(kk==='t')U.push(.5+.5*j/seg,1-.5*(x+.104)/.208);
  else if(kk==='r')U.push(.25+.245*y/RR,.5+.49*z/RR);
  else U.push(.5+.5*j/seg,.02+.46*CM.cl((r-RR)/(TR-RR),0,1));}});
 for(let i=0;i<prof.length-1;i++)for(let j=0;j<seg;j++){const a=i*(seg+1)+j,b=a+1,c=a+seg+1,d=c+1;I.push(a,b,c,b,d,c);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();
 if(side<0)g.rotateY(Math.PI);g.userData.shared=true;return LP[k]=g;}
{const _mk=makeCar;makeCar=function(color,parked,type){const g=_mk(color,parked,type);const S=SPECS[type];
 if(S&&S.lowPro&&g.userData.wheels)for(const piv of g.userData.wheels){const m=piv.children[0];if(!m||!m.isMesh)continue;
  const side=piv.position.x>0?1:-1,seg=Math.round(m.geometry.attributes.position.count/21)-1,rear=piv.position.z<0;
  m.geometry=lowProGeo(side,seg>=24?32:18);if(rear)piv.position.x=side*S.trkR;m.scale.x=(rear?S.twR:S.tw)/.208;}
 return g;};}
// 後輪半包覆（乙）：用後輪的輪距／胎寬算外側
function skirtR(buf,S,yCut,col){const zc=S.axR,r=S.arR+.008,pts=[];for(let i=0;i<=24;i++){const a=Math.PI*i/24,y=S.rW+r*Math.sin(a);if(y>=yCut)pts.push([zc+r*Math.cos(a),y]);}
 pts.unshift([pts[0][0],yCut]);pts.push([pts[pts.length-1][0],yCut]);const xo=(S.trkR+S.twR/2+.012)/(1+S.haunch);   // 位移前的位置（之後 sculpt 會往外推）
 for(const s of[1,-1]){const Q=pts.map(([z,y])=>[s*Math.max(sxAt(S,z,y)+.004,xo),y,z]);for(let i=1;i<Q.length-1;i++)buf.tri(Q[0],Q[i],Q[i+1],col,[s,0,0]);}
 // 包覆板下緣一道細的深色切線（看起來是另一片零件）
 for(const s of[1,-1]){const z0=pts[0][0],z1=pts[pts.length-1][0];buf.quad([s*(xo+.002),yCut-.006,z0],[s*(xo+.002),yCut-.006,z1],[s*(xo+.002),yCut+.004,z0],[s*(xo+.002),yCut+.004,z1],CM.lin(0x0d0e10),[s,0,0]);}}
// 側面面板（四邊形，z/y 雙線性），切成細格貼著側面斷面走（v4 的側面是凸弧，平的大三角形會陷進車身）
function sidePanelQ(buf,S,q,col,off,nu=12,nv=6){const at=(u,v)=>{const a=[lerp(q[0][0],q[1][0],u),lerp(q[0][1],q[1][1],u)],b=[lerp(q[3][0],q[2][0],u),lerp(q[3][1],q[2][1],u)];return[lerp(a[0],b[0],v),lerp(a[1],b[1],v)];};
 for(const s of[1,-1])for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const P=[[i,j],[i+1,j],[i,j+1],[i+1,j+1]].map(([a,b])=>{const[z,y]=at(a/nu,b/nv);return[s*(sxAt(S,z,y)+off),y,z];});buf.quad(P[0],P[1],P[2],P[3],col,[s,0,0]);}}
const hsAt=(S,z)=>S.H0-rnd_(z-S.ZR,S.cR[0],S.cR[1])-rnd_(S.ZF-z,S.cF[0],S.cF[1]);
// 共用細節：燈線後面的深色燈槽（燈看起來有厚度）、進氣口中間的車身色導流片、深色側裙刀片
function lampChannel(c,end,y0,y1,keep){c.ribbon(c.body,end,y0,y1,keep,.003,c.C.BLK);}
function sideBlade(c,S,z0,z1){const{body,C}=c,n=Math.max(2,Math.ceil(Math.abs(z1-z0)/.06));   // 側裙最外緣在 .99·H＋1.2 cm（buildCarGen 的下緣外擴），刀片再外 1 cm
 const X=z=>.99*hsAt(S,z)+.022,Y=z=>S.sill(z);
 for(const s of[1,-1])for(let i=0;i<n;i++){const za=lerp(z0,z1,i/n),zb=lerp(z0,z1,(i+1)/n),xa=s*X(za),xb=s*X(zb),ya=Y(za),yb=Y(zb);
  body.quad([xa,ya,za],[xb,yb,zb],[xa,ya+.068,za],[xb,yb+.068,zb],C.BLK,[s,0,0]);
  body.quad([xa+s*.002,ya+.066,za],[xb+s*.002,yb+.066,zb],[xa+s*.002,ya+.073,za],[xb+s*.002,yb+.073,zb],C.SIL,[s,0,0]);
  body.quad([xa-s*.03,ya,za],[xb-s*.03,yb,zb],[xa,ya,za],[xb,yb,zb],C.BLK,[0,-1,0]);}}
function sideBlades(c,S){const g=S.arR+.03;sideBlade(c,S,S.ZF-.12,S.axF+g);sideBlade(c,S,S.axF-g,S.axR+g);sideBlade(c,S,S.axR-g,S.ZR+.1);}

const V4C={rW:.36,arR:.38,crR:.125,crA:[[.56,.8],[.72,.72]],tw:.29,twR:.32,lowPro:1,flushH:1,noMirHQ:1,vx:[.3,.76]};
SPECS.ryusei_a4=Object.assign({},V4C,{wid:2.03,ht:1.12,ZF:2.28,ZR:-2.2,axF:1.45,axR:-1.38,trk:.84,trkR:.852,H0:.99,haunch:.025,hW:.8,vDepth:.55,
 cF:[.72,.32],cR:[.3,.12],sh:[.9,.95],top:[.4,.72,.86],xbF:.78,
 sill:z=>.2+.03*ss(-1.88,-2.2,z)+.05*ss(1.98,2.28,z),yF:.1,
 wedge:z=>z>.6?.8-.26*Math.pow((z-.6)/1.68,1.15):.8+.03*ss(-.6,-2.0,z),
 warp:(y,z)=>{let d=0;if(z>1.68){const t=ss(1.68,2.28,z);d-=t*(.25*Math.pow(cl((y-.3)/.25,0,1),1.2)+.04*cl((.22-y)/.1,0,1));}
  if(z<-1.88){const t=ss(-1.88,-2.2,z);d+=t*(.12*cl((.55-y)/.35,0,1));}return d;},
 SIDE:[[.72,.985],[.58,1.0],[.46,.985],[.36,.955],[.28,.93]],cladCol:'PAINT',cy:.45,darkF:.26,darkR:.4,
 doorZ:[.85,-.55],rail:null,zx:[2.0,2.15,-2.0,-2.1,-1.0,.3,1.95,1.75,-.95,-1.85],
 zRf:-.05,zRr:-.55,yRoof:CARX.roof(.85,.83,-.05,1.1,-.55,1.083,-2.03,.86,1.15,1.25,.006),
 gz:[-2.03,-1.98,-1.9,-1.7,-1.45,-1.2,-.9,-.6,-.55,-.3,-.05,.15,.35,.55,.7,.85],
 xr:z=>.6-.18*ss(-.6,-2.03,z)-.06*ss(.2,.85,z),
 bands:[[-2.04,-.6,'b'],[-.6,.8,'g']],wsW:.893,blW:0,aCol:'BLK',cCol:'GLS',roofCol:'GLS',beltCol:'BLK',
 mir:.62,mirY:-.02,plF:.3,plR:.52,tailY:.74,tailX:.85,hoodZ:1.2,hoodTilt:.3,
 details(c){const {C,body,lampB,headB,ribbon,patch,K,onEnd,S}=c;
  // 車頭：雙線燈放進深色燈槽（上 2.2 cm、下 1.2 cm），兩端往側面拉成刀鋒
  lampChannel(c,1,.438,.5,onEnd(.06,.3));ribbon(headB,1,.47,.492,onEnd(0,.3),.008,C.WHT);ribbon(headB,1,.446,.458,onEnd(.5,.2),.008,C.WHT);
  patch(body,1,...fw(S,1,.78),.14,.37,.004,C.DARK,4);patch(body,1,...fw(S,1,.74),.248,.262,.012,C.PAINT,1);   // 大進氣口＋中間一片車身色導流片
  patch(body,1,...fw(S,1,.94),.1,.122,.022,C.DARK,1);                                                       // 前下擾流（再往外伸一點）
  // 側面：門後進氣導流（上緣發光線接到腰線），深色側裙刀片
  sidePanelQ(body,S,[[-.36,.71],[-.92,.62],[-.92,.3],[-.5,.3]],C.BLK,.005);sidePanelQ(headB,S,[[-.34,.724],[-.94,.633],[-.94,.621],[-.34,.711]],C.WHT,.007,12,1);
  sideBlades(c,S);
  // 車尾：雙紅燈線放進深色燈槽、擴散器鰭片、固定尾翼（降低、翼片變薄、端板往後掠）
  ribbon(body,-1,.7,.78,onEnd(0,.12),.003,C.BLK);ribbon(lampB,-1,.744,.76,onEnd(0,.11),.008,LED);ribbon(lampB,-1,.716,.727,onEnd(.42,.09),.008,LED);
  patch(body,-1,...fw(S,-1,.9),.1,.38,.004,C.DARK,3);
  for(const x of[-.5,-.25,0,.25,.5])body.geo(CM.box([x,.2,-2.13],[x,.2,-1.83],.01,.16),C.BLK);
  patch(body,-1,K(-.2),K(.2),.43,.61,.004,C.BLK,1);
  for(const x of[.46,-.46])body.geo(CM.box([x,.84,-1.92],[x,.985,-2.05],.025,.08),C.BLK);
  body.geo(CM.box([0,1.0,-1.86],[0,.985,-2.17],1.84,.02),C.BLK);for(const s of[1,-1])body.geo(CM.box([s*.92,1.03,-1.88],[s*.92,.95,-2.2],.01,.1),C.BLK);
  {const hm=new THREE.BoxGeometry(1.3,.01,.01);hm.translate(0,.992,-2.175);lampB.geo(hm,LED);}}});
SPECS.ryusei_a4.belt=z=>{const S=SPECS.ryusei_a4,w=S.wedge(z);return w+sp_(crest(S,z)-w,.035);};
SPECS.ryusei_a4.cladY=CARX.arch(1.45,-1.38,.36,.38,.25,.012);

SPECS.ryusei_b4=Object.assign({},V4C,{wid:2.03,ht:1.14,ZF:2.26,ZR:-2.36,axF:1.42,axR:-1.42,trk:.84,trkR:.852,H0:.99,haunch:.025,hW:.85,vDepth:.45,
 cF:[.7,.38],cR:[.6,.26],sh:[.92,.96],top:[.4,.73,.87],xbF:.76,
 sill:z=>.2+.04*ss(-1.98,-2.36,z)+.05*ss(1.96,2.26,z),yF:.1,
 wedge:z=>z>.5?.78-.22*Math.pow((z-.5)/1.76,1.6):.78+.04*ss(-.5,-2.2,z),
 warp:(y,z)=>{let d=0;if(z>1.58){const t=ss(1.58,2.26,z);d-=t*(.2*Math.pow(cl((y-.32)/.25,0,1),1.6)+.05*cl((.22-y)/.1,0,1));}
  if(z<-1.98){const t=ss(-1.98,-2.36,z);d+=t*(.08*cl((.5-y)/.3,0,1));}return d;},
 SIDE:[[.7,.985],[.56,1.0],[.45,.99],[.36,.965],[.28,.94]],cladCol:'PAINT',cy:.45,darkF:.25,darkR:.4,
 doorZ:[.75,-.6],rail:null,zx:[2.0,2.12,-2.08,-2.22,-.9,.2,1.9,1.72,-.98,-1.9],
 zRf:-.25,zRr:-.6,yRoof:CARX.roof(.7,.82,-.25,1.12,-.6,1.11,-2.18,.86,1.1,1.0,.006),
 gz:[-2.18,-2.13,-2.03,-1.9,-1.7,-1.45,-1.2,-.95,-.75,-.6,-.4,-.25,-.05,.15,.35,.55,.7],
 xr:z=>.62-.22*ss(-.7,-2.18,z)-.07*ss(0,.7,z),
 bands:[[-2.19,-.75,'b'],[-.75,.65,'g']],wsW:.893,blW:0,aCol:'BLK',cCol:'GLS',roofCol:'GLS',beltCol:'BLK',
 mir:.55,mirY:-.02,plF:.3,plR:.5,tailY:.76,tailX:.8,hoodZ:1.15,hoodTilt:.25,
 details(c){const {C,body,lampB,headB,ribbon,patch,K,onEnd,S}=c;
  lampChannel(c,1,.458,.514,onEnd(.04,.27));ribbon(headB,1,.49,.508,onEnd(0,.26),.008,C.WHT);ribbon(headB,1,.464,.476,onEnd(0,.22),.008,C.WHT);
  patch(body,1,...fw(S,1,.75),.14,.35,.004,C.DARK,4);patch(body,1,...fw(S,1,.7),.24,.252,.012,C.PAINT,1);patch(body,1,...fw(S,1,.94),.1,.122,.022,C.DARK,1);
  // 側面空力溝：前窄後寬（前 4 cm → 後 17 cm），一路通到後輪前緣，像把風送進後輪；上緣發光線
  sidePanelQ(body,S,[[.95,.47],[-.98,.535],[-.98,.36],[.95,.43]],C.BLK,.005,16,4);sidePanelQ(headB,S,[[.97,.478],[-.98,.545],[-.98,.535],[.97,.468]],C.WHT,.007,16,1);
  sideBlades(c,S);
  skirtR(body,S,.53,C.PAINT);                                                                                  // 後輪半包覆只蓋上緣（v2 蓋到輪心上方）
  ribbon(body,-1,.72,.8,onEnd(0,.14),.003,C.BLK);ribbon(lampB,-1,.765,.781,onEnd(0,.13),.008,LED);ribbon(lampB,-1,.738,.75,onEnd(0,.11),.008,LED);
  patch(body,-1,...fw(S,-1,.9),.1,.38,.004,C.DARK,3);for(const x of[-.4,-.2,0,.2,.4])body.geo(CM.box([x,.2,-2.25],[x,.2,-1.93],.01,.16),C.BLK);
  patch(body,-1,K(-.2),K(.2),.42,.6,.004,C.BLK,1);
  for(const x of[.36,-.36])body.geo(CM.box([x,.82,-2.15],[x,1.01,-2.23],.018,.045),C.BLK);
  body.geo(CM.box([0,1.025,-2.07],[0,1.005,-2.35],1.56,.02),C.PAINT);{const hm=new THREE.BoxGeometry(1.1,.009,.01);hm.translate(0,1.012,-2.355);lampB.geo(hm,LED);}}});
SPECS.ryusei_b4.belt=z=>{const S=SPECS.ryusei_b4,w=S.wedge(z);return w+sp_(crest(S,z)-w,.035);};
SPECS.ryusei_b4.cladY=CARX.arch(1.42,-1.42,.36,.38,.25,.012);
// 比較用：甲的「平引擎蓋」版（翼子板稜線照樣有，引擎蓋不凹，整片和稜線一樣高）— 給使用者選，不是正式車款
SPECS.ryusei_a4f=Object.assign({},SPECS.ryusei_a4,{vDepth:0});
for(const k of['ryusei_a4','ryusei_b4','ryusei_a4f']){SPECS[k].sculpt=mkSculpt(SPECS[k]);CAR_SPECS[k]=SPECS[k];}
Object.assign(CAR_INT,{ryusei_a4f:[-.45,-99,-99,.93,.38,-.6],ryusei_a4:[-.45,-99,-99,.93,.38,-.6],ryusei_b4:[-.5,-99,-99,.95,.38,-.7]});
Object.assign(F24_CARFAM,{ryusei_a4:'wagon4',ryusei_b4:'wagon4'});
Object.assign(F24_CARX,{ryusei_a4:F24_CARX.ryusei_a,ryusei_b4:F24_CARX.ryusei_b});
Object.assign(HQ_STYLE,{ryusei_a4:'ryoko',ryusei_b4:'shingetsu',ryusei_a4f:'ryoko'});
{const G4={ryusei_a4:{n:'流星 RYUSEI 甲「刃」（未來電動超跑）',seats:2,lay:'awd',d:'電動四驅',m:1790,Iz:2650,a:1.45,b:1.38,h:.41,Fmax:7200,P:250000,grp:[2],note:G.ryusei_a.note},
 ryusei_b4:{n:'流星 RYUSEI 乙「彗」（未來電動超跑）',seats:2,lay:'awd',d:'電動四驅',m:1820,Iz:2800,a:1.42,b:1.42,h:.42,Fmax:7200,P:240000,grp:[2],note:G.ryusei_b.note}};
 for(const k in G4){GCARS[k]=G4[k];const g=G4[k];CARS[k]={m:g.m,Iz:g.Iz,a:g.a,b:g.b,h:g.h,Fmax:g.Fmax,P:g.P};CAR_DESC[k]=g.n+'：'+g.note;}}

/* ---------- v4 輪圈（2 種，高畫質；發光部分用 emissiveMap，暖白色，不用霓虹青）
   shingetsu「新月」：從 v3「月蝕」改。平滑空力碟，外圈亮銀、內圈石墨，外圈五道新月形細開孔（看得到後面的煞車碟），開孔內緣一道暖白發光弧
   ryoko「稜光」：從 v3「稜鏡」改。十片切面刀刃輻條（亮面＋暗面像稜鏡切角）不碰輪圈，外圈深色空隙裡一道發光環，輻條像浮在光環裡；後面看得到打孔煞車碟 ---------- */
const W4GLOW={shingetsu:'#ffe8cc',ryoko:'#f3eee6'};
function fw4Draw(g,style,bump,glow){const C=(col,b)=>glow?'#000':bump?b:col;g.save();g.translate(256,256);
 const ring=(r,col,b)=>{g.fillStyle=C(col,b);g.beginPath();g.arc(0,0,r,0,7);g.fill();};
 const stroke=(r,w,col,b,gc,a0=0,a1=7)=>{if(glow&&!gc){return;}g.strokeStyle=glow?gc:C(col,b);g.lineWidth=w;g.beginPath();g.arc(0,0,r,a0,a1);g.stroke();};
 const rotor=()=>{ring(236,'#121417','#202020');ring(214,'#4a4e53','#707070');ring(150,'#2a2d31','#404040');   // 煞車碟（看得到的時候）
  if(!glow){g.fillStyle=C('#2c2f33','#505050');for(let k=0;k<48;k++){const a=k/48*Math.PI*2;for(const r of[166,186,204]){g.beginPath();g.arc(Math.cos(a+r*.002)*r,Math.sin(a+r*.002)*r,2.6,0,7);g.fill();}}}};
 ring(254,'#8f969d','#bbb');ring(246,'#e3e7eb','#fff');stroke(240,2,'#5c6268','#777');   // 外緣亮邊（輪圈唇）
 if(style==='shingetsu'){
  // 平滑空力碟：外圈亮銀、內圈石墨；外圈上五道新月形細開孔（中間寬、兩端尖），開孔裡看得到煞車碟，內緣一道暖白發光弧
  const gr=g.createRadialGradient(-60,-80,10,0,0,236);gr.addColorStop(0,'#4a5058');gr.addColorStop(.66,'#262a2f');gr.addColorStop(.672,'#c3c9cf');gr.addColorStop(1,'#eef1f3');
  g.fillStyle=glow?'#000':bump?'#c8c8c8':gr;g.beginPath();g.arc(0,0,236,0,7);g.fill();
  const slot=k=>{const a0=k/5*Math.PI*2+.1,a1=a0+.92,am=(a0+a1)/2;g.beginPath();g.arc(0,0,214,a0,a1);g.quadraticCurveTo(Math.cos(am)*150,Math.sin(am)*150,Math.cos(a0)*214,Math.sin(a0)*214);g.closePath();return am;};
  for(let k=0;k<5;k++){g.save();slot(k);g.clip();rotor();g.restore();}
  for(let k=0;k<5;k++){const a0=k/5*Math.PI*2+.1,a1=a0+.92,am=(a0+a1)/2;g.strokeStyle=glow?W4GLOW.shingetsu:C('#f3e4cf','#eee');g.lineWidth=glow?6:3;g.lineCap='round';
   g.beginPath();g.moveTo(Math.cos(a1)*213,Math.sin(a1)*213);g.quadraticCurveTo(Math.cos(am)*150,Math.sin(am)*150,Math.cos(a0)*213,Math.sin(a0)*213);g.stroke();}
  stroke(156,2,'#8a9198','#999');ring(52,'#1b1e22','#666');stroke(38,5,'#e9edf0','#ccc',W4GLOW.shingetsu);ring(22,'#c9ced3','#eee');}
 else{rotor();
  // 十片切面刀刃輻條（亮面＋暗面），只到 r=196，不碰輪圈；外面一圈深色空隙裡一道發光環 → 輻條像浮在光環裡
  for(let k=0;k<10;k++){g.save();g.rotate(k/10*Math.PI*2);
   g.fillStyle=C('#e6eaee','#fff');g.beginPath();g.moveTo(-6,-56);g.lineTo(8,-58);g.quadraticCurveTo(26,-130,40,-196);g.lineTo(20,-197);g.quadraticCurveTo(8,-130,-6,-56);g.closePath();g.fill();
   g.fillStyle=C('#5a6168','#888');g.beginPath();g.moveTo(8,-58);g.lineTo(20,-57);g.quadraticCurveTo(42,-130,58,-192);g.lineTo(40,-196);g.quadraticCurveTo(26,-130,8,-58);g.closePath();g.fill();g.restore();}
  stroke(198,3,'#9aa1a8','#bbb');stroke(212,10,'#0e1013','#111');stroke(212,3,'#f1e9dc','#ccc',W4GLOW.ryoko);stroke(226,6,'#b7bdc3','#ddd');
  ring(60,'#262a2f','#777');stroke(46,3,'#aeb4ba','#bbb');ring(28,'#d5d9dd','#eee');stroke(36,3,'#15181c','#222',W4GLOW.ryoko);}
 g.restore();
 // 薄胎胎壁：深色、一道護圈線、細字（沒有品牌）
 if(!glow){g.fillStyle=C('#1e2023','#707070');g.fillRect(512,262,512,244);g.fillStyle=C('#2b2e32','#9a9a9a');g.fillRect(512,300,512,6);
  g.fillStyle=C('#3a3d41','#c8c8c8');g.font='700 22px "Barlow Condensed",Arial,sans-serif';g.textBaseline='middle';for(let x=540;x<1024;x+=256)g.fillText('305/30 R22   STUDLESS',x,400);}}
{const _d=hqWheelDraw;hqWheelDraw=function(g,style,bump){if(!W4GLOW[style])return _d(g,style,bump);_d(g,'aero',bump);fw4Draw(g,style,bump,false);};}
{const _m=hqWheelMat;hqWheelMat=function(style){if(!W4GLOW[style]||HQC.wmat[style])return _m(style);const m=_m(style);
 m.emissive=new THREE.Color(1,1,1);m.emissiveMap=hqTex(hqCanvas(1024,512,g=>{g.fillStyle='#000';g.fillRect(0,0,1024,512);fw4Draw(g,style,false,true);}));m.needsUpdate=true;return m;};}

window.__cars13={SPECS:Object.keys(SPECS),COL};
})();
