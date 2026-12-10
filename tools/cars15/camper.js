// [1.5-CARS] 露營車（キャブコン，北海道租車常見）設計預覽原型：還沒放進遊戲，使用者核准後才做完整實作
// 星光工作室原創造型，不仿任何真實品牌車款，沒有標誌。在遊戲 IIFE 裡 eval（tools/cars15/render.js CAMPER=1），不改 index.html。
//   camper  露營車（6 人座）：4.99 × 2.05 × 3.08 m（含車頂冷氣；車廂頂 2.93 m）、軸距 2.55 m；小貨車底盤的駕駛艙＋比車頭寬的居住車廂（車廂延伸到駕駛艙上方＝床鋪）
//   駕照：台灣小型車駕照（日文譯本）只能開乘車定員 9 人以下、車輛總重 3.5 t 以下 → 這台 6 人座、總重約 3.35 t
(function(){
const {ss,cl}=CM;
const SPECS={};
const W=2.05,HB=W/2,BOT=.98,TOPY=2.86,ZR=-2.48,ZCAB=1.02,BV=.07;   // 外形加上圓角 BV：車廂實際到 z −2.55、頂 2.93   // 車廂：寬、半寬、底、頂、尾端、駕駛艙後緣
/* ---------- 駕駛艙＋底盤（buildCarGen）：寬 1.70、駕駛艙頂 2.02；車廂另外畫，蓋在上面 ---------- */
SPECS.camper={wid:2.05,ht:3.08,ZF:2.44,ZR:ZR-BV,axF:1.42,axR:-1.13,rW:.34,arR:.4,trk:.8,tw:.215,H0:.85,
 cF:[.28,.12],cR:[.12,.05],sh:[.96,.98],top:[.45,.78,.9],xbF:.93,
 sill:z=>.45+.03*ss(2.2,2.44,z),yF:.22,
 belt:z=>z>1.95?1.13-.1*Math.pow((z-1.95)/.49,1.2):1.13,
 warp:(y,z)=>{let d=0;if(z>2.0){const t=ss(2.0,2.44,z);d-=t*(.12*Math.pow(cl((y-.95)/.2,0,1),1.3)+.05*cl((.5-y)/.15,0,1));}return d;},
 SIDE:[[1.05,.998],[.85,1],[.65,1],[.52,.99]],cladY:()=>0,cladCol:'PAINT',cy:.9,darkF:.46,darkR:.7,
 doorZ:[2.0,1.15],rail:null,zx:[2.1,2.25,-2.3],
 zRf:1.5,zRr:1.06,yRoof:CARX.roof(2.0,1.18,1.5,2.0,1.06,2.0,1.02,2.0,1.3,4,.002),
 gz:[1.03,1.06,1.2,1.35,1.5,1.62,1.75,1.88,2.0],
 xr:z=>.8,
 bands:[[1.14,1.92,'g']],wsW:.885,blW:0,aCol:'PAINT',cCol:'PAINT',roofCol:'PAINT',beltCol:'BLK',gTop:.1,
 mir:1.9,mirY:.12,plF:.5,plR:.62,tailY:1.12,tailX:.9,hoodZ:2.2,hoodTilt:.3,
 details(c){const {C,body,glassB,lampB,headB,ribbon,patch,K,onEnd}=c;
  // 駕駛艙車頭：橫條深色進氣格柵（沒有標誌）、頭燈、下保桿
  patch(body,1,K(-.55),K(.55),.62,.86,.004,C.DARK,2);for(let i=0;i<4;i++)patch(body,1,K(-.53),K(.53),.645+i*.055,.66+i*.055,.008,CM.lin(0x2a2c30),1);
  ribbon(body,1,.88,1.0,onEnd(.5,.12),.003,C.BLK);ribbon(headB,1,.895,.985,onEnd(.53,.1),.007,C.WHT);
  patch(body,1,K(-.82),K(.82),.32,.5,.004,C.DARK,1);
  // 居住車廂（側面輪廓擠出，左右邊緣有圓角）：尾端到駕駛艙後面、再往前延伸到駕駛艙上方（床鋪）
  const sh=new THREE.Shape(),P=[[ZR+.08,BOT],[ZCAB,BOT],[ZCAB,2.0],[2.02,2.0],[2.2,2.1],[2.3,2.32],[2.28,2.6],[2.18,2.74],[1.95,TOPY-.02],[1.4,TOPY],[ZR+.12,TOPY],[ZR,TOPY-.12],[ZR,BOT+.08]];
  sh.moveTo(P[0][0],P[0][1]);for(let i=1;i<P.length;i++)sh.lineTo(P[i][0],P[i][1]);sh.lineTo(P[0][0],P[0][1]);
  const bv=BV,box=new THREE.ExtrudeGeometry(sh,{depth:W-2*bv,bevelEnabled:true,bevelThickness:bv,bevelSize:bv,bevelSegments:3,curveSegments:8});
  box.rotateY(-Math.PI/2);box.translate((W-2*bv)/2,0,0);body.geo(box,C.PAINT);
  // 車廂下緣的深色裙板（輪拱上方）、側面兩條原創波浪色帶（湖水綠＋沙色）
  const SK=CM.lin(0x2b2e33),T1=CM.lin(0x2f8f8a),T2=CM.lin(0xc9a66b);
  for(const s of[1,-1]){const x=s*(HB+.002),q=(z0,z1,y0,y1,col)=>body.quad([x,y0,z0],[x,y0,z1],[x,y1,z0],[x,y1,z1],col,[s,0,0]);
   q(ZR+.1,ZCAB-.02,BOT+.02,BOT+.1,SK);
   for(let i=0;i<14;i++){const z0=lerp(ZR+.15,2.1,i/14),z1=lerp(ZR+.15,2.1,(i+1)/14),w=k=>.16*Math.sin(k*Math.PI*1.6);
    const ya=1.38+w(i/14),yb=1.38+w((i+1)/14);if(z1>ZCAB&&z0<ZCAB)continue;const y0=z0>ZCAB?2.22:ya,y1=z0>ZCAB?2.22:yb;
    const xs=s*(HB+.005);body.quad([xs,y0,z0],[xs,y1,z1],[xs,y0+.07,z0],[xs,y1+.07,z1],T1,[s,0,0]);body.quad([xs,y0+.09,z0],[xs,y1+.09,z1],[xs,y0+.12,z0],[xs,y1+.12,z1],T2,[s,0,0]);}   // 色帶貼在門上面
   // 窗戶（雙層壓克力窗：深色玻璃＋白框）
   const win=(z0,z1,y0,y1)=>{body.quad([x,y0-.03,z0-.03],[x,y0-.03,z1+.03],[x,y1+.03,z0-.03],[x,y1+.03,z1+.03],CM.lin(0xe9ebec),[s,0,0]);
    glassB.quad([x+s*.004,y0,z0],[x+s*.004,y0,z1],[x+s*.004,y1,z0],[x+s*.004,y1,z1],C.GLS,[s,0,0]);};
   win(-2.2,-1.3,1.75,2.35);win(.1,.85,1.75,2.3);win(1.35,1.95,2.4,2.7);
   if(s>0){// 左側（靠人行道）：入口門＋門窗＋上下車踏板、遮陽棚收納盒
    const xd=s*(HB+.0035);body.quad([xd,1.0,-1.1],[xd,1.0,-.42],[xd,2.6,-1.1],[xd,2.6,-.42],CM.lin(0xdfe2e3),[s,0,0]);win(-.98,-.54,1.95,2.35);
    body.geo(CM.box([x+.03,1.55,-.5],[x+.03,1.75,-.5],.03,.03),CM.lin(0x9aa0a6));
    body.geo(CM.T(new THREE.BoxGeometry(.3,.04,.68),x+.1,.72,-.76),SK);
    body.geo(CM.box([x+.05,2.76,ZR+.4],[x+.05,2.76,1.6],.1,.1),CM.lin(0x8e949a));}
   else win(-.95,-.25,1.75,2.3);}
  // 車頂：冷氣機、天窗、扶手梯（車尾）
  body.geo(CM.T(new THREE.BoxGeometry(.7,.15,.85),0,TOPY+BV+.075,-1.4),CM.lin(0xe4e6e8));body.geo(CM.T(new THREE.BoxGeometry(.45,.06,.45),0,TOPY+BV+.03,.4),CM.lin(0x3a3e44));
  // 車尾：直立尾燈、後窗、梯子、備胎罩
  const zb=ZR-BV-.006,R=CM.lin(0x2b2e33);
  for(const s of[1,-1]){body.geo(CM.T(new THREE.BoxGeometry(.16,.5,.02),s*.86,1.35,zb),C.BLK);lampB.geo(CM.T(new THREE.BoxGeometry(.12,.44,.02),s*.86,1.35,zb-.008),C.WHT);}
  body.quad([.55,1.8,zb],[-.55,1.8,zb],[.55,2.35,zb],[-.55,2.35,zb],CM.lin(0xe9ebec),[0,0,-1]);glassB.quad([.5,1.84,zb-.004],[-.5,1.84,zb-.004],[.5,2.31,zb-.004],[-.5,2.31,zb-.004],C.GLS,[0,0,-1]);
  for(const s of[1,-1])body.geo(CM.box([s*.75,1.05,zb-.05],[s*.75,2.88,zb-.05],.03,.03),R);for(let y=1.2;y<2.88;y+=.25)body.geo(CM.box([.75,y,zb-.05],[-.75,y,zb-.05],.025,.025),R);
  body.geo(CM.T(new THREE.CylinderGeometry(.32,.32,.2,20),0,1.35,zb-.12,Math.PI/2,0,0),R);
  // 底盤後段：後保桿（車廂比底盤長＝後懸很長）
  body.geo(CM.T(new THREE.BoxGeometry(1.8,.14,.12),0,.62,ZR-BV+.02),C.DARK);
 }};
Object.assign(CAR_INT,{camper:[1.25,.1,-1.0,1.85,.45,.9]});
Object.assign(HQ_STYLE,{camper:'steel'});
Object.assign(F24_CARFAM,{camper:'van'});
for(const k in SPECS)CAR_SPECS[k]=SPECS[k];
// 選車資料（只為了原型頁開得動、拍車內；完整版再接選車畫面）
const G={n:'露營車（6 人座）',seats:6,lay:'fr',d:'後驅／四驅',m:3100,Iz:6800,a:1.40,b:1.15,h:.95,Fmax:7000,P:110000,grp:[5,'h'],note:'北海道租車常見的露營車：車高約 3 m、很重；限高、側風、煞車距離都要多留意。'};
GCARS.camper=G;CARS.camper={m:G.m,Iz:G.Iz,a:G.a,b:G.b,h:G.h,Fmax:G.Fmax,P:G.P};CAR_DESC.camper=G.n+'：'+G.note;TMASS.camper=G.m;
// 車內：小貨車駕駛艙（擋風玻璃直立、坐在前輪上方、眼睛很高），淺木紋＋暖灰
Object.assign(CK14_SPEC,{camper:Object.assign({},CK14_SPEC.hiace,{meter:'van',wheel:{sp:4,r:.19,t:.022,pad:'square'},scr:{k:'float',w:.2,h:.12},shift:'dash',eye:-.58,
 c:{top:'#5b5650',top2:'#524d47',face:'#cdbfa8',trim:'#8a6a48',low:'#4a4640',pil:'#6a655e',head:'#d9d4ca',door:'#c9bea9',door2:'#8a6a48',arm:'#b3a68f',acc:'#e8b060'},
 mt:{top:0,face:5,low:0,pil:5},ex:['wood','cup','tray'],theme:'amber'})});
})();
