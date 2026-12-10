/* ===== [1.5-CARS] 1.5 新車：小型電動車（ev15）、敞篷小跑車（rs15，停車時可以開關車頂）、露營車（camper，完整版） =====
   使用者核准設計預覽（tools/cars15/models.js 是設計稿；這一段是放進遊戲的版本，原始碼 tools/cars15/game15.js，用 tools/cars15/inject.py 放進來）。
   星光工作室原創造型，不仿任何真實品牌車款，車上沒有標誌。電動車、小跑車是一般租車車款；露營車要完整版（沿用 [1.3-CARS] 的上鎖方式：卡片鎖頭、點了開解鎖頁、對照表多一列）。
   露營車（6 人座，キャブコン）：小貨車駕駛艙＋比車頭寬、延伸到駕駛艙上方的居住車廂；4.99 × 2.05 × 約 3.1 m、總重約 3.35 t（台灣小型車駕照：乘車 9 人以下、總重 3.5 t 以下，可以開）。
      玩法只做「高さ制限 標誌（只放在淨高真的不夠的結構物前面，所有車都看得到；放在「日本交通規則練習」新加的低矮鐵道橋前面）＋開露營車時的教練提醒」（立體停車場、側風、後懸外掃、車廂比車頭寬、道の駅不能露營）；選車時提醒一次駕照限制。
   ① 車身：buildCarGen 參數＋details；小跑車借 [1.3-CARS] 的 S.c13／S.sculpt 平滑位移（翼子板比引擎蓋高、後輪肌肉）。
      carBake 包一層：低車身朝上的面不套輪拱暗化（不然小跑車引擎蓋中間會出現一塊黑三角）。
   ② 車頂開關（rs15）：carParts 包一層，車頂開時改用 rs15o 的幾何（沒有車頂與側窗、看得到座椅與防滾架）；車種一直是 rs15（物理、聲音、選車都同一台）。
      只能停車時開關（「⋯」裡的按鈕、鍵盤 T），狀態存在 localStorage snowdojo.roof15。開關後重建玩家車＋車內（高畫質 CK14、標準 F24）：
      車頂開時車內不畫車頂內襯與遮陽板（CM.Buf.geo 包一層，建車內時跳過車頂內襯顏色的零件）。
   ③ 物理：電動車 1,620 kg、110 kW、起步扭力大（Fmax 6,200 N）；放開油門＝原本 B 檔的回收減速（約 1 m/s²），B 檔再多約 0.6 m/s²（看前輪抓地力）；
      雪地回收太強前輪會滑（physStep 原本的回收打滑），第一次發生時教練提醒。小跑車 1,060 kg、後驅、沒有四驅（選這兩台時驅動自動改兩驅，換回別台再還原四驅）。
   ④ 電量表（電動車）：HUD 一行儀表／桌機儀表多一格「電量 %・續航 km」，高畫質車內的長螢幕也畫電量與回收條；
      冬天（暖氣約 2 kW、低溫耗電 ×1.2）續航比夏天少約 3 成；放開油門回充時顯示「回充」。不做快充小任務。
   ⑤ 聲音：電動車沒有引擎聲（[1.3-SND] 的馬達聲路徑）、低速細的馬達聲、回收時一點點高音；車外 20 km/h 以下有「接近通報音」（車內很小聲）。
      小跑車：四缸自然進氣、重踩油門轉速拉到 7,000 轉以上的有段變速；車頂開時隔音 0、排氣更大、風切 ×2.4。
   ⑥ 教練：出發時依車款、季節、天氣輪流提醒（動能回收、冬天電量、很安靜；後驅甩尾、座位低、車頂開關、下雨關頂）。大補帖「停車與加油」「冬季規制」各加一條。
   效能：高畫質玩家車 電動車約 16,300、小跑車約 14,900（車頂開約 15,800）個三角形，現有車 14,300～17,900；網格數和一般車一樣。 */
const C15={open:false,bat:82,regen:0,win:false,err:0,msg:null,tipN:0,rsTipN:0,was4:false,said:{},hud:false,skipC:null};
function c15Log(e,w){if(C15.err++<4){C15.msg=(C15.msg||[]).concat(w+': '+String(e&&e.message||e).slice(0,120));try{__elog(e,'cars15 '+w);}catch(_){}}}
try{C15.open=localStorage.getItem('snowdojo.roof15')==='1';C15.was4=localStorage.getItem('snowdojo.c15was4')==='1';}catch(e){}
(function(){
const {ss,cl}=CM;
const SPECS={};

/* ---------- 造型輔助：照 buildCarGen 的側面輪廓算車身表面 x ---------- */
const rnd_=(d,L,D)=>{if(d>=L)return 0;const q=1-d/L;return D*(1-Math.sqrt(1-q*q));};
function sxAt(S,z,y){const hs=S.H0-rnd_(z-S.ZR,S.cR[0],S.cR[1])-rnd_(S.ZF-z,S.cF[0],S.cF[1]),yb=S.belt(z);
 const t=[[yb-.008,S.sh[0]],[yb-.035,S.sh[1]],...S.SIDE.filter(s=>s[0]<yb-.04)];let f=t[t.length-1][1];
 if(y>=t[0][0])f=t[0][1];else for(let i=0;i<t.length-1;i++)if(y>=t[i+1][0]){const k=(y-t[i+1][0])/(t[i][0]-t[i+1][0]);f=lerp(t[i+1][1],t[i][1],k);break;}return f*hs;}
// 單側的平貼面板（s＝1 左側／-1 右側），poly=[[z,y],…] 凸多邊形
function sidePanel1(buf,S,poly,col,off,s){const P=poly.map(([z,y])=>[s*(sxAt(S,z,y)+off),y,z]);for(let i=1;i<P.length-1;i++)buf.tri(P[0],P[i],P[i+1],col,[s,0,0]);}
const rect=(z0,z1,y0,y1)=>[[z0,y0],[z1,y0],[z1,y1],[z0,y1]];

/* ===================== 小型電動車 ev15：4.30 × 1.78 × 1.57 m、軸距 2.70 m、5 人座 ===================== */
SPECS.ev15={wid:1.78,ht:1.57,ZF:2.02,ZR:-2.28,axF:1.30,axR:-1.40,rW:.335,arR:.40,trk:.77,tw:.205,H0:.885,
 cF:[.62,.32],cR:[.3,.16],sh:[.93,.96],top:[.42,.75,.88],xbF:.88,
 sill:z=>.36+.04*ss(-2.0,-2.28,z)+.04*ss(1.72,2.02,z),yF:.17,
 belt:z=>z>1.0?.97-.19*Math.pow((z-1.0)/1.02,1.35):.97+.09*ss(.2,-1.9,z),
 warp:(y,z)=>{let d=0;if(z>1.4){const t=ss(1.4,2.02,z);d-=t*(.24*Math.pow(cl((y-.46)/.3,0,1),1.4)+.05*cl((.3-y)/.1,0,1));}
  if(z<-2.0){const t=ss(-2.0,-2.28,z);d+=t*(.05*cl((.5-y)/.25,0,1)+.05*cl((y-.8)/.25,0,1));}return d;},
 SIDE:[[.88,.99],[.76,1],[.62,.998],[.5,.985],[.42,.965]],cladY:CARX.arch(1.30,-1.40,.335,.40,.43,.045),cladCol:'DARK',cy:.42,darkF:.3,darkR:.46,
 doorZ:[1.02,-.02,-1.04],rail:null,zx:[1.7,1.85,-2.05],
 zRf:.14,zRr:-1.5,yRoof:CARX.roof(1.0,1.0,.14,1.555,-1.5,1.49,-2.2,1.08,1.3,1.35,.012),
 gz:[-2.2,-2.17,-2.1,-2.0,-1.86,-1.7,-1.5,-1.2,-.9,-.6,-.2,.14,.32,.5,.68,.85,1.0],
 xr:z=>.655-.06*ss(-1.3,-2.22,z)+.02*ss(.3,1.0,z),
 bands:[[-.1,-.02,'b'],[-1.04,.95,'g'],[-1.12,-1.04,'b'],[-1.6,-1.12,'g']],wsW:.885,blW:.885,aCol:'BLK',cCol:'PAINT',roofCol:'BLK',beltCol:'BLK',
 mir:.9,plF:.4,plR:.74,tailY:.98,tailX:.68,hoodZ:1.45,hoodTilt:.2,
 details(c){const {C,body,lampB,headB,ribbon,patch,K,sym,onEnd,S}=c;
  // 車頭：沒有水箱罩的平滑車鼻；兩端細長燈眉往側面包，中間黑色亮面飾帶
  ribbon(body,1,.70,.79,onEnd(.36,.3),.003,C.BLK);ribbon(headB,1,.725,.765,onEnd(.38,.28),.007,C.WHT);
  patch(body,1,K(-.38),K(.38),.728,.762,.004,C.BLK,1);
  // 下巴：小進氣口（只冷卻電池和空調）＋兩側直立的暗色導風槽
  patch(body,1,...sym(y=>lerp(.42,.36,(y-.27)/.14)),.27,.41,.004,C.DARK,2);
  for(const s of[1,-1])patch(body,1,K(s*.58),K(s*.66),.3,.5,.005,C.DARK,2);
  // 車尾：兩端橫向尾燈＋中間黑色亮面飾板；下保桿、車牌凹槽、反光片、尾翼
  ribbon(body,-1,.94,1.03,onEnd(.42,.2),.003,C.BLK);ribbon(lampB,-1,.955,1.015,onEnd(.44,.18),.007,C.WHT);
  patch(body,-1,K(-.44),K(.44),.952,1.018,.004,C.BLK,1);
  CARX.rear(c,.64,.34,.47,.5,.64,.84);CARX.spoiler(c,-1.52,-1.66,1.1);
  // 右後葉子板的充電口蓋（日本快充多在車身側面）
  sidePanel1(body,S,rect(-1.93,-1.71,.80,.93),C.BLK,.002,-1);sidePanel1(body,S,rect(-1.92,-1.72,.805,.925),C.PAINT,.004,-1);
 }};

/* ===================== 敞篷小跑車 rs15：3.87 × 1.735 × 1.23 m、軸距 2.31 m、2 人座、前置後驅 ===================== */
const RS={wid:1.735,ht:1.23,ZF:1.90,ZR:-1.97,axF:1.12,axR:-1.19,rW:.305,arR:.365,trk:.745,tw:.195,H0:.862,
 cF:[.58,.3],cR:[.34,.18],sh:[.92,.95],top:[.4,.72,.86],xbF:.86,
 sill:z=>.25+.04*ss(-1.67,-1.97,z)+.04*ss(1.6,1.9,z),yF:.12,
 belt:z=>z>.32?.8-.16*Math.pow((z-.32)/1.58,1.3):.8+.025*ss(-.4,-1.5,z)-.02*ss(-1.72,-1.97,z),
 warp:(y,z)=>{let d=0;if(z>1.3){const t=ss(1.3,1.9,z);d-=t*(.2*Math.pow(cl((y-.4)/.28,0,1),1.3)+.05*cl((.26-y)/.1,0,1));}
  if(z<-1.72){const t=ss(-1.72,-1.97,z);d+=t*(.06*cl((.5-y)/.25,0,1)+.03*cl((y-.72)/.12,0,1));}return d;},
 SIDE:[[.72,.99],[.6,1],[.48,.99],[.36,.97]],cladY:()=>0,cladCol:'PAINT',cy:.3,darkF:.2,darkR:.28,
 doorZ:[.42,-.68],rail:null,zx:[1.6,1.75,-1.77],
 zRf:-.28,zRr:-.85,yRoof:CARX.roof(.32,.83,-.28,1.215,-.85,1.2,-1.23,.86,1.25,1.5,.006),
 gz:[-1.23,-1.21,-1.17,-1.11,-1.03,-.93,-.85,-.65,-.45,-.28,-.13,.02,.17,.32],
 xr:z=>.6-.08*ss(-.73,-1.23,z)+.01*ss(-.23,.32,z),
 bands:[[-1.25,-.63,'b'],[-.63,.25,'g']],wsW:.89,blW:.55,aCol:'PAINT',cCol:'BLK',roofCol:'BLK',beltCol:'BLK',
 mir:.25,mirY:.0,plF:.3,plR:.5,tailY:.7,tailX:.7,hoodZ:.95,hoodTilt:.12,
 c13:1,   // 借用 [1.3-CARS] 的 buildCarGen 包層做 S.sculpt 平滑位移
 details(c){const {C,body,lampB,headB,ribbon,patch,K,onEnd,faceZ}=c;
  // 車頭：低矮圓潤的車鼻；兩盞橫向膠囊形頭燈分在兩端，中間一條寬而薄的下進氣口
  ribbon(body,1,.56,.65,onEnd(.44,.34),.003,C.BLK);ribbon(headB,1,.578,.632,onEnd(.46,.32),.007,C.WHT);
  patch(body,1,K(-.5),K(.5),.29,.39,.004,C.DARK,1);patch(body,1,K(-.46),K(.46),.305,.375,.006,CM.lin(0x08090a),1);
  // 車尾：兩端橫向尾燈、下保桿暗色、車牌凹槽、雙出排氣管
  ribbon(body,-1,.64,.73,onEnd(.44,.16),.003,C.BLK);ribbon(lampB,-1,.655,.715,onEnd(.46,.14),.007,C.WHT);
  CARX.rear(c,.62,.24,.33,.36,.41,.59);
  for(const s of[1,-1])body.geo(CM.T(new THREE.CylinderGeometry(.034,.034,.09,16),s*.42,.22,faceZ(.22,-1)+.01,Math.PI/2,0,0),C.CHR);
 }};
// 平滑位移：引擎蓋中間比兩側翼子板低、後輪上方往外鼓
RS.sculpt=(x,y,z,o)=>{o[0]=o[1]=o[2]=0;const ax=Math.abs(x)/RS.H0;
 if(z>.5){const yb=RS.belt(z),ty=ss(yb-.07,yb-.012,y),vx=1-ss(.32,.74,ax),tz=ss(.5,.85,z)*(1-ss(1.6,1.88,z)*.6);o[1]=-.034*vx*ty*tz;}
 const d=z-RS.axR,g=Math.abs(d)<.62?.03*Math.pow(Math.cos(Math.PI*d/1.24),2)*ss(.22,.4,y)*(1-ss(.78,.86,y)):0;if(g)o[0]=x*g;};
SPECS.rs15=RS;
// 車頂開（rs15o，只當 rs15 的幾何用，不是選得到的車款）：沒有車頂與側窗，擋風玻璃、A 柱、座艙另外畫
const OPEN_IN=CM.lin(0x141518),SEAT=CM.lin(0x6e4a32),SEAT2=CM.lin(0x2a2b2e),HOOP=CM.lin(0x2c2e32),TOPF=CM.lin(0x111214);
SPECS.rs15o=Object.assign({},RS,{gz:[.43,.45],zRf:.6,zRr:.59,bands:[],
 details(c){RS.details(c);const {C,body,glassB}=c,S=SPECS.rs15o,bt=S.belt;
  const crown=x=>.03*(1-(x/.79)**2);
  // 座艙開口：深色內裝（沿車身頂面的弧度貼一層）
  const Z0=-1.12,Z1=.31,X=.64,NZ=14,NX=8,yA=(x,z)=>bt(z)+Math.max(crown(x),0)+.006;
  for(let i=0;i<NZ;i++)for(let j=0;j<NX;j++){const za=lerp(Z0,Z1,i/NZ),zb=lerp(Z0,Z1,(i+1)/NZ),xa=lerp(-X,X,j/NX),xb=lerp(-X,X,(j+1)/NX);
   body.quad([xa,yA(xa,za),za],[xb,yA(xb,za),za],[xa,yA(xa,zb),zb],[xb,yA(xb,zb),zb],OPEN_IN,[0,1,0]);}
  for(const s of[1,-1])body.geo(CM.box([s*(X+.02),yA(X,Z1)+.006,Z1],[s*(X+.02),yA(X,Z0)+.006,Z0],.05,.018),SEAT2);   // 車門上緣軟墊
  // 擋風玻璃（往後傾）＋A 柱＋上緣橫樑
  const zb0=.31,yb0=bt(.31)+.03,zt=-.13,yt=1.19,wB=.66,wT=.6,N=8;
  for(let i=0;i<N;i++){const u0=i/N*2-1,u1=(i+1)/N*2-1,bow=u=>.035*(1-u*u);
   const p=(u,top)=>top?[u*wT,yt+.012*(1-u*u),zt+bow(u)]:[u*wB,yb0,zb0+bow(u)];
   glassB.quad(p(u0,0),p(u1,0),p(u0,1),p(u1,1),C.GLS,[0,.55,.83]);}
  for(const s of[1,-1])body.geo(CM.box([s*(wB+.01),yb0-.01,zb0],[s*(wT+.01),yt+.01,zt],.045,.045),C.PAINT);
  body.geo(CM.box([wT+.03,yt+.02,zt],[-wT-.03,yt+.02,zt],.06,.035),C.PAINT);
  // 方向盤（右駕：駕駛在 -x）、儀表遮罩
  const wx=-.36;body.geo(CM.T(new THREE.TorusGeometry(.17,.019,8,28),wx,.93,-.23,-.42,0,0),SEAT2);
  body.geo(CM.box([wx,.9,-.19],[wx,.86,.08],.05,.04),SEAT2);
  body.geo(CM.T(new THREE.SphereGeometry(1,16,8,0,Math.PI*2,0,Math.PI/2),wx,bt(.12)+.02,.1,0,0,0,.24,.09,.14),OPEN_IN);
  // 座椅（鞍棕色皮革，椅背微後傾、頭枕一體）＋防滾架
  for(const x of[-.36,.36]){body.geo(CM.T(new THREE.BoxGeometry(.48,.52,.11),x,.86,-.74,-.22,0,0),SEAT);
   body.geo(CM.T(new THREE.CylinderGeometry(.13,.13,.11,16,1,false,0,Math.PI),x,1.112,-.797,-.22,Math.PI/2,Math.PI/2),SEAT);
   body.geo(CM.T(new THREE.BoxGeometry(.4,.06,.07),x,.97,-.67,-.22,0,0),SEAT2);
   body.geo(CM.T(new THREE.TorusGeometry(.17,.022,8,20,Math.PI),x,bt(-.95)+.1,-.95),HOOP);}
  // 收起來的軟頂：座椅後方一塊黑色布料
  body.geo(CM.T(new THREE.SphereGeometry(1,20,8,0,Math.PI*2,0,Math.PI/2),0,bt(-1.08)+.015,-1.08,0,0,0,.62,.075,.13),TOPF);
 }});
/* ===================== 露營車 camper：4.99 × 2.05 × 3.08 m（含車頂冷氣）、軸距 2.55 m、6 人座 ===================== */
{const W=2.05,HB=W/2,BOT=.98,TOPY=2.86,ZR=-2.48,ZCAB=1.02,BV=.07;   // 車廂：寬、半寬、底、頂、尾端、駕駛艙後緣；外形加上圓角 BV（車廂實際到 z −2.55、頂 2.93）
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
  const box=new THREE.ExtrudeGeometry(sh,{depth:W-2*BV,bevelEnabled:true,bevelThickness:BV,bevelSize:BV,bevelSegments:3,curveSegments:8});
  box.rotateY(-Math.PI/2);box.translate((W-2*BV)/2,0,0);body.geo(box,C.PAINT);
  // 車廂下緣的深色裙板、側面兩條原創波浪色帶（湖水綠＋沙色，貼在門上面）、雙層壓克力窗
  const SK=CM.lin(0x2b2e33),T1=CM.lin(0x2f8f8a),T2=CM.lin(0xc9a66b);
  for(const s of[1,-1]){const x=s*(HB+.002),q=(z0,z1,y0,y1,col)=>body.quad([x,y0,z0],[x,y0,z1],[x,y1,z0],[x,y1,z1],col,[s,0,0]);
   q(ZR+.1,ZCAB-.02,BOT+.02,BOT+.1,SK);
   for(let i=0;i<14;i++){const z0=lerp(ZR+.15,2.1,i/14),z1=lerp(ZR+.15,2.1,(i+1)/14),w=k=>.16*Math.sin(k*Math.PI*1.6);
    const ya=1.38+w(i/14),yb=1.38+w((i+1)/14);if(z1>ZCAB&&z0<ZCAB)continue;const y0=z0>ZCAB?2.22:ya,y1=z0>ZCAB?2.22:yb;
    const xs=s*(HB+.005);body.quad([xs,y0,z0],[xs,y1,z1],[xs,y0+.07,z0],[xs,y1+.07,z1],T1,[s,0,0]);body.quad([xs,y0+.09,z0],[xs,y1+.09,z1],[xs,y0+.12,z0],[xs,y1+.12,z1],T2,[s,0,0]);}
   const win=(z0,z1,y0,y1)=>{body.quad([x,y0-.03,z0-.03],[x,y0-.03,z1+.03],[x,y1+.03,z0-.03],[x,y1+.03,z1+.03],CM.lin(0xe9ebec),[s,0,0]);
    glassB.quad([x+s*.004,y0,z0],[x+s*.004,y0,z1],[x+s*.004,y1,z0],[x+s*.004,y1,z1],C.GLS,[s,0,0]);};
   win(-2.2,-1.3,1.75,2.35);win(.1,.85,1.75,2.3);win(1.35,1.95,2.4,2.7);
   if(s>0){// 左側（靠人行道）：入口門＋門窗＋上下車踏板、遮陽棚收納盒
    const xd=s*(HB+.0035);body.quad([xd,1.0,-1.1],[xd,1.0,-.42],[xd,2.6,-1.1],[xd,2.6,-.42],CM.lin(0xdfe2e3),[s,0,0]);win(-.98,-.54,1.95,2.35);
    body.geo(CM.box([x+.01,1.55,-.5],[x+.01,1.75,-.5],.02,.03),CM.lin(0x9aa0a6));
    // 審查修正：上下車踏板收在車底（原本伸到車外 25 cm、碰撞框外）；遮陽棚收納盒、門把只比車身多 0.5～1 cm（碰撞半寬 1.025 m）
    body.geo(CM.T(new THREE.BoxGeometry(.3,.04,.68),x-.17,.72,-.76),SK);
    body.geo(CM.box([x-.012,2.76,ZR+.4],[x-.012,2.76,1.6],.03,.1),CM.lin(0x8e949a));}
   else win(-.95,-.25,1.75,2.3);}
  // 車頂：冷氣機、天窗
  body.geo(CM.T(new THREE.BoxGeometry(.7,.15,.85),0,TOPY+BV+.075,-1.4),CM.lin(0xe4e6e8));body.geo(CM.T(new THREE.BoxGeometry(.45,.06,.45),0,TOPY+BV+.03,.4),CM.lin(0x3a3e44));
  // 車尾：直立尾燈、後窗、爬梯、備胎罩（貼近車尾，最多凸出 10 cm）
  const zb=ZR-BV-.006,Rk=CM.lin(0x2b2e33);
  for(const s of[1,-1]){body.geo(CM.T(new THREE.BoxGeometry(.16,.5,.02),s*.86,1.35,zb),C.BLK);lampB.geo(CM.T(new THREE.BoxGeometry(.12,.44,.02),s*.86,1.35,zb-.008),C.WHT);}
  body.quad([.55,1.8,zb],[-.55,1.8,zb],[.55,2.35,zb],[-.55,2.35,zb],CM.lin(0xe9ebec),[0,0,-1]);glassB.quad([.5,1.84,zb-.004],[-.5,1.84,zb-.004],[.5,2.31,zb-.004],[-.5,2.31,zb-.004],C.GLS,[0,0,-1]);
  for(const s of[1,-1])body.geo(CM.box([s*.75,1.05,zb-.04],[s*.75,2.88,zb-.04],.03,.03),Rk);for(let y=1.2;y<2.88;y+=.25)body.geo(CM.box([.75,y,zb-.04],[-.75,y,zb-.04],.025,.025),Rk);
  body.geo(CM.T(new THREE.CylinderGeometry(.32,.32,.1,20),0,1.35,zb-.05,Math.PI/2,0,0),Rk);
  body.geo(CM.T(new THREE.BoxGeometry(1.8,.14,.12),0,.62,ZR-BV+.02),C.DARK);   // 底盤後保桿（車廂比底盤長＝後懸很長）
 }};
C15.cmpBox=[SPECS.camper.ZF+.025,-(ZR-BV-.006-.1)];}   // 碰撞框的前、後長度：車頭 2.44 m（保桿、車牌再凸出約 2 cm）、車尾最後面是備胎罩（zb−0.1）2.66 m
for(const k in SPECS)CAR_SPECS[k]=SPECS[k];
// 透過玻璃看到的座椅剪影：[前排 z, 第二排 z, 第三排 z, 頭枕 y, 頭枕 x, 後方深色玻璃 z]
Object.assign(CAR_INT,{camper:[1.25,.1,-1.0,1.85,.45,.9],ev15:[-.4,-1.25,-99,1.22,.36,-.1],rs15:[-.69,-99,-99,1.02,.36,-1.03],rs15o:[-.69,-99,-99,1.02,.36,-1.03]});
Object.assign(HQ_STYLE,{ev15:'aero',rs15:'multi',rs15o:'multi',camper:'steel'});
Object.assign(F24_CARFAM,{ev15:'compact',rs15:'hybrid',rs15o:'hybrid',camper:'van'});
// 標準畫質的車內（v24 家族）：電動車淺灰＋湖水藍、數位儀表；小跑車黑＋鞍棕、雙圓錶（車頂內襯色只給這台用，車頂開時用它挑出要跳過的零件）
Object.assign(F24_CARX,{ev15:{meter:'digital',theme:'teal',wheel:{sp:2,r:.178,t:.02},screen:'float',
  c:{top:'#5d6266',top2:'#53585c',face:'#d9dcd8',low:'#3a3d40',trim:'#6fb3c8',door:'#cfd2ce',door2:'#8fb8c4',head:'#e2e3df',arm:'#b9bdb9',sil:'#cfd6da'}},
 rs15:{meter:'sport',theme:'amber',wheel:{sp:3,r:.17,t:.026,silver:1},screen:'small',
  c:{top:'#1b1c1e',top2:'#161719',face:'#222326',low:'#1a1b1d',trim:'#8a5a3a',door:'#232427',door2:'#8a5a3a',head:'#191a1c',arm:'#6e4a32',sil:'#b8bcc2'}},
 camper:{theme:'amber',screen:'small',c:{top:'#5b5650',top2:'#524d47',face:'#cdbfa8',low:'#4a4640',trim:'#8a6a48',door:'#c9bea9',door2:'#8a6a48',head:'#d9d4ca',arm:'#b3a68f',sil:'#d8ccb4'}}});
// 低車身：carBake 的輪拱暗化（距輪心 < 拱半徑＋6 cm、且在輪距內）會把小跑車很低的引擎蓋中間也壓暗；朝上的面（法線 y > .5）只套整體的上下明暗
{const _bk=carBake;carBake=function(P,type){if(!SPECS[type])return _bk.apply(this,arguments);const ca=P.body.attributes.color,o=ca.array.slice();const r=_bk.apply(this,arguments);
 const pa=P.body.attributes.position,na=P.body.attributes.normal;for(let i=0;i<pa.count;i++){if(na.getY(i)<.5)continue;const k=Math.max(lerp(.6,1,ss(.12,.85,pa.getY(i))),.16);ca.setXYZ(i,o[i*3]*k,o[i*3+1]*k,o[i*3+2]*k);}
 ca.needsUpdate=true;return r;};}
// 車頂開：rs15 的幾何改用 rs15o（標準／高畫質都走這裡；HQ 零件也跟著用 rs15o 建）
{const _cp=carParts;carParts=function(type){if(type==='rs15'&&C15.open)type='rs15o';return _cp(type);};}

/* ---------- 車色：兩台各 4 種專屬色＋4 種基本色（主色：電動車冰河藍、小跑車紅） ---------- */
const COL=[{k:'e15_ice',n:'冰河藍',hex:0x86a9b8,css:'#86a9b8',flop:.6,pearl:0x0a1a22,coat:.85},
 {k:'e15_sage',n:'霧綠',hex:0x8b9a85,css:'#8b9a85',flop:.62,pearl:0,coat:.8},
 {k:'e15_sand',n:'砂岩米',hex:0xc8bba4,css:'#c8bba4',flop:.7,pearl:0x1a140a,coat:.8},
 {k:'r15_sea',n:'海岸藍',hex:0x2a6a9a,css:'#2a6a9a',flop:.5,pearl:0x02101e,coat:.9},
 {k:'r15_forest',n:'深林綠',hex:0x1e3a2c,css:'#1e3a2c',flop:.55,pearl:0x020a04,coat:.9},
 {k:'r15_cream',n:'奶油白',hex:0xe6dcc6,css:'#e6dcc6',flop:.9,pearl:0x1a1408,coat:.85}];
for(const c of COL)if(!CAR_COLORS.some(x=>x.k===c.k))CAR_COLORS.push(c);
const C15_PAL={ev15:['e15_ice','e15_sage','e15_sand','pearl','silver','black','gray','blue'],rs15:['red','r15_sea','r15_forest','r15_cream','pearl','silver','black','gray'],camper:['pearl','e15_sand','silver','e15_sage']};
const C15_OWN=COL.map(c=>c.k);
function c15CswSync(){const box=document.querySelector('.csw');if(!box)return;const p=C15_PAL[settings.car];
 for(const k of C15_OWN)if(!box.querySelector('[data-v="'+k+'"]')){const c=CAR_COLORS.find(x=>x.k===k);const b=document.createElement('button');b.type='button';b.setAttribute('role','radio');b.dataset.v=k;b.title=c.n;
  b.innerHTML='<span class="dot"></span><span></span>';b.children[0].style.background=c.css;b.children[1].textContent=c.n;box.appendChild(b);}
 box.querySelectorAll('button').forEach(b=>{const v=b.dataset.v;if(p)b.hidden=!p.includes(v);else if(C15_OWN.includes(v))b.hidden=true;b.setAttribute('aria-checked',String(v===settings.carColor));});}
function c15SwSync(){const bar=$('uxPickBar');if(!bar)return;const p=C15_PAL[settings.car];bar.querySelectorAll('.ux-sw').forEach(b=>{const v=b.dataset.v;if(p)b.hidden=!p.includes(v);else if(C15_OWN.includes(v))b.hidden=true;});}

/* ---------- 選車資料（物理：原點在重心下方，a、b＝到前後軸的距離） ---------- */
const G15={
 ev15:{n:'小型電動車',seats:5,lay:'ff',d:'前驅（前馬達）',m:1620,Iz:2550,a:1.30,b:1.40,h:.50,Fmax:6200,P:110000,grp:[2],
  note:'純電動、5 人座：放開油門會明顯減速（動能回收）、起步扭力大、很安靜；冬天電量掉得快。'},
 rs15:{n:'敞篷小跑車',seats:2,lay:'fr',d:'後驅（沒有四驅）',m:1060,Iz:1350,a:1.12,b:1.19,h:.44,Fmax:3900,P:97000,grp:[2],
  note:'兩人座後驅敞篷車：很輕、座位低；雨天和雪地油門太大車尾會甩出去。停車時可以開關車頂。'},
 camper:{n:'露營車（6 人座）',seats:6,lay:'fr',d:'後驅／四驅',m:3100,Iz:6800,a:1.40,b:1.15,h:.95,Fmax:7000,P:110000,grp:[5,'h'],
  note:'北海道常見的露營車：車高約 3.1 m、很重、後懸長；限高、側風、煞車距離都要多留意。租車先確認乘車 9 人以下、總重 3.5 噸以下。'}};
for(const k in G15){const g=G15[k];GCARS[k]=g;CARS[k]={m:g.m,Iz:g.Iz,a:g.a,b:g.b,h:g.h,Fmax:g.Fmax,P:g.P};CAR_DESC[k]=g.n+'：'+g.note;TMASS[k]=g.m;}
{const i=GCAR_ORDER.indexOf('prius');for(const k of['rs15','ev15'])if(!GCAR_ORDER.includes(k))GCAR_ORDER.splice(i<0?GCAR_ORDER.length:i+1,0,k);
 const j=GCAR_ORDER.indexOf('hiace');if(!GCAR_ORDER.includes('camper'))GCAR_ORDER.splice(j<0?GCAR_ORDER.length:j+1,0,'camper');}   // …prius, ev15, rs15, forester…hiace, camper, ryusei, hokushin
// 已經建好的車款格（開機時建的）補上新車卡片，位置照 GCAR_ORDER
function c15Cards(){for(const grid of document.querySelectorAll('.gm-cgrid'))for(const k of['ev15','rs15','camper']){if(grid.querySelector('.gm-car[data-v="'+k+'"]'))continue;const G=GCARS[k],b=gameEl('button','gm-car',null,null);b.type='button';b.dataset.v=k;b.setAttribute('role','radio');
  b.innerHTML=gameCarImgTag('gm-cimg')+'<b></b><span class="gm-cmeta"></span><span class="gm-cnote"></span>';b.querySelector('b').textContent=G.n;b.querySelector('.gm-cmeta').textContent=G.seats+' 人座 · '+G.d;b.querySelector('.gm-cnote').textContent=G.note;
  const im=b.querySelector('img');if(im)im.src=gameCarImg(k);b.addEventListener('click',()=>gameSelectCar(k));
  const prev=GCAR_ORDER[GCAR_ORDER.indexOf(k)-1],pc=prev&&grid.querySelector('.gm-car[data-v="'+prev+'"]');if(pc)pc.after(b);else grid.appendChild(b);}
 c15Imgs();}
// 審查修正：開機時車款卡片比小圖資料（GCAR_IMG，接在這段後面；[1.3] 的流星／北辰也一樣）先建好，設定頁的小圖會空白 → 有資料了就補上
function c15Imgs(){for(const im of document.querySelectorAll('.gm-car img')){if(im.getAttribute('src'))continue;const b=im.closest('.gm-car'),u=b&&gameCarImg(b.dataset.v);if(u)im.src=u;}}
/* ---------- 驅動：這兩台沒有四驅（選了自動改兩驅；換回別台再還原原本的四驅） ---------- */
const C15_NO4={ev15:1,rs15:1};
function c15DriveFix(k){let ch=false;try{if(C15_NO4[k]){if(settings.drive==='4wd'){settings.drive='ff';C15.was4=true;ch=true;try{localStorage.setItem('snowdojo.c15was4','1');}catch(e){}persist();}}
 else if(C15.was4){C15.was4=false;try{localStorage.removeItem('snowdojo.c15was4');}catch(e){}if(settings.drive!=='4wd'){settings.drive='4wd';ch=true;persist();}}
 if(ch){try{gameCarsSync();}catch(e){c15Log(e,'drive sync');}try{gameDriveLabel();}catch(e){}if(state==='brief')try{gameBriefFrNote();}catch(e){c15Log(e,'drive brief');}}}catch(e){c15Log(e,'drive');}return ch;}   // 驅動改了：選車視窗的驅動列、行前說明的後驅提醒跟著更新
{const _ds=gameDriveSplit;gameDriveSplit=function(fourWD,kmh){return _ds(C15_NO4[VEH.type]?false:fourWD,kmh);};}
function c15DriveBtns(){const no4=!!C15_NO4[settings.car];document.querySelectorAll('[data-set="drive"] [data-v="4wd"],.u26-onoff[data-k="drive"] [data-v="4wd"]').forEach(b=>{if(b.hidden!==no4)b.hidden=no4;});}   // 原本的程式不會藏四驅鈕
{const _dl=gameDriveLabel;gameDriveLabel=function(){_dl();try{c15DriveBtns();const seg=document.querySelector('[data-set="drive"]'),p=seg&&seg.parentNode.querySelector('p');
  if(p&&settings.car==='ev15')p.textContent='這台是前輪馬達的電動車（只有前驅）：起步扭力大，雪地油門要輕；放開油門會明顯減速。';
  else if(p&&settings.car==='rs15')p.textContent='這台只有後驅（沒有四驅）：雪地、雨天起步和彎中油門要很輕，車尾容易甩出去。';}catch(e){c15Log(e,'drive label');}};}
{const _ps=u26PickSync;u26PickSync=function(){const r=_ps.apply(this,arguments);try{c15DriveBtns();}catch(e){}return r;};}
// 行前說明的後驅提醒：原本是 10 人座廂型車的句子，小跑車、露營車換成自己的（英文模式畫面上是英文，讀原文用 gameTxt）
const R15_NOTE='你選的是後驅的敞篷小跑車（沒有四驅）：雪地、雨天起步和彎中油門要很輕，車尾容易甩出去。';
const CMP_NOTE='你選的是後驅、兩驅的露營車：車很重、重心高，雪地起步油門要輕，下坡、彎中鬆油門時車尾容易滑出——北海道建議選四驅。';
const C15_FRN={rs15:R15_NOTE,camper:CMP_NOTE};
function c15BriefNote(){const n=$('brNote');if(!n)return;const t=gameTxt(n);let u=t;for(const k in C15_FRN)u=u.split(C15_FRN[k]).join(GFR_NOTE);const mine=C15_FRN[VEH.type];if(mine)u=u.split(GFR_NOTE).join(mine);if(u!==t)n.textContent=u;}
{const _ob=openBrief;openBrief=function(i){const r=_ob.apply(this,arguments);try{c15BriefNote();}catch(e){c15Log(e,'brief');}return r;};}
{const _bf=gameBriefFrNote;gameBriefFrNote=function(){try{const n=$('brNote');if(n){const t=gameTxt(n);let u=t;for(const k in C15_FRN)u=u.split(C15_FRN[k]).join(GFR_NOTE);if(u!==t)n.textContent=u;}}catch(e){c15Log(e,'brief fr');}_bf.apply(this,arguments);try{c15BriefNote();}catch(e){c15Log(e,'brief fr2');}};}

/* ---------- 露營車要完整版（App 沒買時；網頁版、測試頁全部可開）：沿用 [1.3-CARS] 的鎖頭、徽章、解鎖頁 ---------- */
const C15_PAID=new Set(['camper']);
function c15Locked(k){return C15_PAID.has(k)&&typeof IAP!=='undefined'&&IAP.active&&!IAP.owned;}
function c15Marks(){const lk=typeof IAP!=='undefined'&&IAP.active&&!IAP.owned;
 for(const b of document.querySelectorAll('.gm-car')){const k=b.dataset.v;if(!C15_PAID.has(k))continue;b.classList.add('c13-car');b.classList.toggle('iap-locked',lk);
  let i=b.querySelector('.iap-lk');if(lk&&!i){i=gameEl('span','iap-lk','',b);i.setAttribute('aria-label','需要解鎖完整版');i.title='需要解鎖完整版';}else if(!lk&&i)i.remove();
  let f=b.querySelector('.c13-full');if(!f){f=gameEl('span','c13-full','',b);f.textContent='完整版';}f.hidden=!lk;}
 const n=document.querySelector('#gmCarPick .c13-note');if(n&&!n.dataset.c15){n.dataset.c15='1';n.textContent=C15_NOTE13;}}   // 審查修正：選車視窗的「屬於完整版」說明加上露營車
const C15_NOTE13='流星、北辰（未來概念車）和露營車屬於完整版。';
function c15Unpick(){settings.car='yaris';if(!['pearl','silver','black','gray','red','blue','mustard','khaki'].includes(settings.carColor))settings.carColor='red';persist();applyCar('yaris');try{ensurePlayerCar();setPlayerPaint();}catch(e){}try{gameCarsSync();}catch(e){}}
{const _r=iapRefresh;iapRefresh=function(){const r=_r.apply(this,arguments);try{c15Marks();if(c15Locked(settings.car))c15Unpick();}catch(e){c15Log(e,'iap marks');}return r;};}
{const _rw=iapRows;iapRows=function(){const R=_rw.apply(this,arguments);try{const i=R.findIndex(r=>r[0]==='大補帖');R.splice(i<0?R.length:i,0,['露營車（6 人座）',0,1,null,[]]);}catch(e){}return R;};}

/* ---------- 選車 ---------- */
// 車色記憶：從一般車換到這三台前記住原本的顏色（snowdojo.c15col），換回一般車時還原（那台能用的話）
function c15Pal0(k){try{const f=window.__dojo&&window.__dojo.c13Pal;if(f)return f(k);}catch(e){}return['pearl','silver','black','gray','red','blue','mustard','khaki'];}
// 選到小跑車：先在空檔把車頂開的模型建好，第一次開頂不會頓一下
function c15Prebuild(){if(C15.pre)return;C15.pre=1;setTimeout(()=>{try{carParts('rs15o');}catch(e){c15Log(e,'prebuild');}},0);}
{const _s=gameSelectCar;gameSelectCar=function(k){if(c15Locked(k)){try{gameSfx('tap');}catch(e){}try{const pk=$('gmCarPick');if(pk&&!pk.hidden)gameCarPickClose();}catch(e){c15Log(e,'pick close');}   // 審查修正：先關選車視窗，解鎖頁才不會被蓋住
  try{iapOpen();}catch(e){c15Log(e,'iap open');}return;}
  const col=settings.carColor,prev=settings.car;if(C15_PAL[k]&&!C15_PAL[prev]&&!C15.noMem){try{localStorage.setItem('snowdojo.c15col',col);}catch(e){}}
  const r=_s.apply(this,arguments);
  try{if(settings.car!==k)return r;c15DriveFix(k);const p=C15_PAL[k];
   if(p){const want=p.includes(col)?col:p[0];if(settings.carColor!==want){settings.carColor=want;persist();try{setPlayerPaint();}catch(e){}}}
   else if(C15_PAL[prev]){let c0=null;try{c0=localStorage.getItem('snowdojo.c15col');}catch(e){}if(c0&&c15Pal0(k).includes(c0)&&settings.carColor!==c0){settings.carColor=c0;persist();try{setPlayerPaint();}catch(e){}}}
   if(k==='rs15')c15Prebuild();
   if(k==='camper'&&!C15.lic){C15.lic=1;try{u26Toast([['租露營車先確認：',1],['乘車 9 人以下、總重 3.5 噸以下（台灣小型車駕照）',0]]);}catch(e){c15Log(e,'lic');}}
   c15CswSync();c15SwSync();try{uxPickSync();}catch(e){}try{gameDriveLabel();}catch(e){}}catch(e){c15Log(e,'select');}return r;};}
// 審查修正：選車視窗按「關閉」取消會用 gameSelectCar(原車) 還原；那不是玩家換車，不能把原車（例如露營車的珍珠白）寫進一般車的車色記憶
{const _pc=gameCarPickClose;gameCarPickClose=function(){C15.noMem=1;try{return _pc.apply(this,arguments);}finally{C15.noMem=0;}};}
{const _us=uxPickSync;uxPickSync=function(){const r=_us.apply(this,arguments);try{c15SwSync();}catch(e){}return r;};}
{const _cs=gameCarsSync;gameCarsSync=function(){try{c15Cards();}catch(e){c15Log(e,'cards');}const r=_cs.apply(this,arguments);try{c15CswSync();c15SwSync();c15DriveBtns();c15Marks();}catch(e){c15Log(e,'sync');}return r;};}

/* ---------- 物理：電動車的動能回收、電量 ---------- */
const BAT_KWH=55;
// 冬天：照 hqScene 的規則（關卡有季節就看關卡；基礎關 g19 看設定的季節；其他沒季節的雪地關都是冬天）
function c15Winter(){try{const s=L&&L.season;if(s&&s!=='all')return s==='winter';return !(L&&L.g19&&settings.season&&settings.season!=='winter');}catch(e){c15Log(e,'winter');return true;}}
function c15Range(){const w=C15.win,cons=w?.14*1.2+2.0/45:.14+.3/50;return Math.max(0,Math.round(C15.bat/100*BAT_KWH*.92/cons));}   // 夏天約 0.15、冬天約 0.21 kWh/km（暖氣 2 kW、平均 45 km/h）
{const _ph=physStep;physStep=function(dt,inp){if(VEH.type!=='ev15')return _ph.apply(this,arguments);
  const c=sim,swap=c.gear==='D';if(swap)c.gear='B';   // 放開油門的減速：電動車在 D 檔就用原本 B 檔的回收強度
  let r;try{r=_ph.apply(this,arguments);}finally{if(swap&&c.gear==='B')c.gear='D';}
  try{const run=state==='run',u=c.u||0,coast=run&&c.thr<.04&&c.brk<.02&&u>.5&&c.gear!=='R';let ex=0;
   if(coast&&c.gear==='B'){const cap=(c.muF||.8)*G*.52*.9-1.0;ex=Math.min(.6*clamp(u/12,0,1),Math.max(0,cap));if(ex>0){c.u=Math.max(0,u-ex*dt);c.speed=Math.hypot(c.u,c.v||0);}}   // B 檔：再多一點回收，看前輪還有多少抓地力
   C15.regen+=((coast&&u>1.5?1:0)-C15.regen)*clamp(dt*6,0,1);
   if(run&&!(typeof guide!=='undefined'&&guide.demo)){const w=C15.win,tr=Math.max(0,(c.engF||0)*u)/.88*(w?1.2:1),rg=coast?(1.0+ex)*clamp(u/12,0,1)*VEH.m*u*.6:0,aux=w?2000:300;
    C15.bat=clamp(C15.bat-(tr-rg+aux)*dt/3.6e6/BAT_KWH*100,0,100);}
   // 雪地：回收太強前輪打滑（第一次提醒）
   if(coast&&c.stF>=1&&u>3&&!C15.said.slide){C15.said.slide=1;coach('回收太強，前輪在滑：雪地慢慢鬆油門，不要用 B 檔','warn',3,3);}}catch(e){c15Log(e,'phys');}
  return r;};}

/* ---------- 車頂開關（小跑車，只能停車時） ---------- */
function c15CkReset(){try{const C=HQC.ck;if(C&&C.k14type==='rs15'){if(VCK.wipers&&CK14.wipG0)VCK.wipers.geometry=CK14.wipG0;ck14Dispose(C);HQC.ck=null;try{hqCockpitSync();}catch(e){c15Log(e,'ck sync');}}}catch(e){c15Log(e,'ck reset');}
 try{if(F24.ck&&F24.ck.type==='rs15')F24.ck.type='';if(F24.ckType==='rs15')F24.ckType='';}catch(e){}}
function c15RoofSet(v){v=!!v;if(C15.open===v)return;C15.open=v;try{localStorage.setItem('snowdojo.roof15',v?'1':'0');}catch(e){}
 try{if(car&&car.userData.type==='rs15'){rebuildPlayerCar('rs15');c15CkReset();}}catch(e){c15Log(e,'roof');}c15RoofBtn();}
function c15RoofToggle(){if(VEH.type!=='rs15')return;
 if(state==='run'&&Math.abs(sim.speed||0)*KMH>=1){coach('先停車才能開關車頂','warn',1.6,4);return;}
 c15RoofSet(!C15.open);try{gameSfx('tap');}catch(e){}
 if(state==='run')coach(C15.open?'車頂打開了：風聲、排氣聲變大，聽得到周圍；下雨要停車關上':'車頂關上了：後窗小、盲點大，換車道要轉頭確認','info',2.8,2);}
function c15RoofBtn(){const b=$('c15roof');if(!b)return;const t=i18nT(C15.open?'車頂：開（停車時可關）':'車頂：關（停車時可開）');if(b.textContent!==t)b.textContent=t;b.setAttribute('aria-pressed',String(C15.open));}
// 雙手放在方向盤上時的鍵盤：T＝開關車頂
addEventListener('keydown',e=>{if(e.repeat||state!=='run')return;if((e.key==='t'||e.key==='T')&&!e.ctrlKey&&!e.metaKey&&!e.altKey){const tg=e.target;if(tg&&(tg.tagName==='INPUT'||tg.tagName==='TEXTAREA'))return;c15RoofToggle();}});
// 車頂開時，車內（高畫質 CK14／標準 F24）不畫車頂內襯與遮陽板：建車內時跳過車頂內襯顏色的零件
function c15Skip(g,col){const S=C15.skipC;if(S&&col&&typeof col!=='function'&&S.some(s=>Math.abs(s.r-col.r)<1e-6&&Math.abs(s.g-col.g)<1e-6&&Math.abs(s.b-col.b)<1e-6)){try{if(g&&g.dispose)g.dispose();}catch(e){}return true;}return false;}
{const _g=CM.Buf.prototype.geo;CM.Buf.prototype.geo=function(g,col){if(C15.skipC&&c15Skip(g,col))return this;return _g.call(this,g,col);};}
{const _hb=hq2Buf;hq2Buf=function(){const b=_hb.apply(this,arguments),g0=b.geo;b.geo=function(g,col){if(C15.skipC&&c15Skip(g,col))return this;return g0.call(this,g,col);};return b;};}   // 高畫質車內的緩衝自己有 geo
{const _b=ck14Build;ck14Build=function(t){if(t==='rs15'&&C15.open){C15.skipC=[CM.lin(CK14_SPEC.rs15.c.head)];try{return _b.apply(this,arguments);}finally{C15.skipC=null;}}return _b.apply(this,arguments);};}
{const _b=f24CockpitBuild;f24CockpitBuild=function(fk,F){if(car&&car.userData.type==='rs15'&&C15.open&&F&&F.c&&F.c.head){const h=CM.lin(F.c.head);C15.skipC=[h,h.clone().multiplyScalar(.9)];try{return _b.apply(this,arguments);}finally{C15.skipC=null;}}return _b.apply(this,arguments);};}

/* ---------- 高畫質車內（[1.4-CABIN] CK14_SPEC 格式）＋儀表畫面 ---------- */
Object.assign(CK14_SPEC,{
 // 小型電動車：淺灰布面＋湖水藍飾條、一體長螢幕（儀表＝電量／續航／回收條）、2 輻方向盤、旋鈕排檔、平地板
 ev15:{gB:-.27,gZ:-1.12,tY:.3,tZ:-.4,pR:.36,pL:-1.1,pw:.09,qw:.12,dY:-.28,dZ:-.68,face:-.6,fZ:-.6,lip:.03,flat:1,
  meter:'integr',wheel:{sp:2,r:.178,t:.02,pad:'oval'},wb:[-.39,-.5,-.38],scr:{k:'integr'},shift:'dial',eye:.02,
  c:{top:'#5d6266',top2:'#53585c',face:'#d9dcd8',trim:'#6fb3c8',low:'#3a3d40',pil:'#c9ccc8',head:'#e2e3df',door:'#cfd2ce',door2:'#8fb8c4',arm:'#b9bdb9',acc:'#5fd0e8'},
  mt:{top:5,face:5,low:0,pil:5},ex:['ambient','tray'],theme:'teal'},
 // 敞篷小跑車：黑色儀表板＋鞍棕色皮革、中間大轉速錶、3 輻小徑方向盤、圓形出風口、座位很低（眼睛約 1.0 m）
 rs15:{gB:-.2,gZ:-.92,tY:.2,tZ:-.36,pR:.34,pL:-1.06,pw:.075,qw:0,dY:-.22,dZ:-.6,face:-.5,fZ:-.55,lip:.03,chunky:1,
  meter:'sport',wheel:{sp:3,r:.17,t:.026,pad:'round',sil:1,acc:'#b07a4a'},wb:[-.37,-.46,-.33],scr:{k:'inDash',w:.17,h:.095},shift:'console',eye:.08,
  c:{top:'#1b1c1e',top2:'#161719',face:'#222326',trim:'#8a5a3a',low:'#1a1b1d',pil:'#1d1e20',head:'#191a1c',door:'#232427',door2:'#8a5a3a',arm:'#6e4a32',acc:'#e0a060',st:'#c8925a'},
  mt:{top:1,face:1,low:0,pil:5},ex:['roundvent','stitch'],theme:'amber'}});
// 露營車：小貨車駕駛艙（擋風玻璃直立、坐在前輪上方、眼睛約 2.0 m），暖灰＋淺木紋、類比車速＋油錶、4 輻大方向盤
CK14_SPEC.camper=Object.assign({},CK14_SPEC.hiace,{meter:'van',wheel:{sp:4,r:.19,t:.022,pad:'square'},scr:{k:'float',w:.2,h:.12},shift:'dash',eye:-.58,
 c:{top:'#5b5650',top2:'#524d47',face:'#cdbfa8',trim:'#8a6a48',low:'#4a4640',pil:'#6a655e',head:'#d9d4ca',door:'#c9bea9',door2:'#8a6a48',arm:'#b3a68f',acc:'#e8b060'},
 mt:{top:0,face:5,low:0,pil:5},ex:['wood','cup','tray'],theme:'amber'});
{const _cl=ck14Cluster;ck14Cluster=function(g,st,o,th){const ty=HQC.ck&&HQC.ck.k14type;
 try{if(ty==='ev15'&&st==='integr'){const[w,h]=ck14Reg(st);g.clearRect(0,0,640,240);const bg=g.createLinearGradient(0,0,0,h);bg.addColorStop(0,'#05080b');bg.addColorStop(1,'#0c1418');g.fillStyle=bg;g.fillRect(0,0,w,h);
   g.textAlign='center';g.textBaseline='middle';const F=(wt,px)=>wt+' '+Math.round(px)+'px "Barlow Condensed",Arial,sans-serif';
   g.fillStyle='#f2f6fa';g.font=F('700',h*.42);g.fillText(String(o.kmh||0),w*.2,h*.5);g.fillStyle='#8aa0b4';g.font=F('500',h*.1);g.fillText('km/h',w*.2,h*.8);
   // 回收／出力條：中間 0，左邊 CHARGE（放開油門＝在充電）、右邊 POWER
   const bx=w*.33,bw=w*.26,by=h*.3,z=bx+bw*.3,pw=clamp(o.pw||0,0,1),rg=clamp(C15.regen,0,1);g.fillStyle='#16222b';g.fillRect(bx,by,bw,h*.1);
   g.fillStyle='#4fd6a0';g.fillRect(z-bw*.3*rg,by,bw*.3*rg,h*.1);g.fillStyle='#5fc8ff';g.fillRect(z,by,bw*.7*pw,h*.1);
   g.fillStyle='#e8eef4';g.fillRect(z-1,by-h*.03,3,h*.16);g.font=F('600',h*.075);g.fillStyle='#4fd6a0';g.fillText('CHARGE',bx+bw*.15,by+h*.2);g.fillStyle='#5fc8ff';g.fillText('POWER',bx+bw*.72,by+h*.2);
   // 電量＋續航
   const ex=w*.33,ey=h*.58,ew=w*.13,eh=h*.15,b=clamp(C15.bat/100,0,1);g.strokeStyle='#cfe6f0';g.lineWidth=3;g.strokeRect(ex,ey,ew,eh);g.fillStyle='#cfe6f0';g.fillRect(ex+ew,ey+eh*.3,6,eh*.4);
   g.fillStyle=b<.2?'#ff8a5a':'#5fd0e8';g.fillRect(ex+3,ey+3,(ew-6)*b,eh-6);
   g.fillStyle='#f2f6fa';g.font=F('700',h*.13);g.textAlign='left';g.fillText(Math.round(C15.bat)+'%',ex+ew+14,ey+eh/2);g.fillStyle='#8fd4e8';g.font=F('600',h*.09);g.fillText(i18nT('續航 {r} km',{r:c15Range()}),ex,ey+eh+h*.1);g.textAlign='center';
   g.fillStyle='#16202b';g.fillRect(w*.72,h*.2,w*.22,h*.6);try{n1NavMidAt(g,w*.83,h*.5,w*.22,h);}catch(e){}
   ['P','R','N','D','B'].forEach((q,i)=>{g.fillStyle=q===o.gear?'#fff':'#4d5a68';g.font=F(q===o.gear?'800':'600',h*.08);g.fillText(q,w*.46+(i-2)*w*.035,h*.1);});
   g.fillStyle='#5fd18a';g.font=F('600',h*.08);g.fillText('READY',w*.2,h*.12);return[];}
  if(ty==='rs15'&&st==='sport'){const[w,h]=ck14Reg(st);g.clearRect(0,0,640,240);g.fillStyle='#050607';g.fillRect(0,0,w,h);g.textAlign='center';g.textBaseline='middle';
   const F=(wt,px)=>wt+' '+Math.round(px)+'px "Barlow Condensed",Arial,sans-serif',A0=Math.PI*.75,A1=Math.PI*2.25,cx=w*.5,cy=h*.52,r=h*.46;
   const rg=g.createRadialGradient(cx,cy,r*.1,cx,cy,r*1.05);rg.addColorStop(0,'#1d1e21');rg.addColorStop(1,'#09090b');g.fillStyle=rg;g.beginPath();g.arc(cx,cy,r*1.04,0,7);g.fill();
   g.strokeStyle='#b8bcc2';g.lineWidth=Math.max(3,r*.05);g.beginPath();g.arc(cx,cy,r*1.03,0,7);g.stroke();
   for(let v=0;v<=8+1e-6;v+=.5){const a=A0+(A1-A0)*v/8,big=Math.abs(v-Math.round(v))<1e-6,r0=r*(big?.8:.88);g.strokeStyle=v>=7?'#ff5b45':'#f0ece4';g.lineWidth=big?Math.max(3,r*.045):Math.max(1.5,r*.02);
    g.beginPath();g.moveTo(cx+Math.cos(a)*r0,cy+Math.sin(a)*r0);g.lineTo(cx+Math.cos(a)*r*.97,cy+Math.sin(a)*r*.97);g.stroke();
    if(big){g.fillStyle='#f0ece4';g.font=F('700',r*.19);g.fillText(String(v),cx+Math.cos(a)*r*.64,cy+Math.sin(a)*r*.64);}}
   g.fillStyle='#9a9a92';g.font=F('500',r*.11);g.fillText('×1000 r/min',cx,cy-r*.2);
   g.fillStyle='#f6f2ea';g.font=F('700',h*.16);g.fillText(String(o.kmh||0),cx,h*.74);g.fillStyle='#9a9a92';g.font=F('500',h*.06);g.fillText('km/h',cx,h*.86);
   for(const[x,l1,l2]of[[w*.17,'E','F'],[w*.83,'C','H']]){g.strokeStyle='#b8bcc2';g.lineWidth=2;g.beginPath();g.arc(x,h*.56,h*.26,Math.PI*1.15,Math.PI*1.85);g.stroke();
    g.fillStyle='#f0ece4';g.font=F('600',h*.08);g.fillText(l1,x-h*.2,h*.5);g.fillText(l2,x+h*.2,h*.5);}
   g.fillStyle='#ffd23f';g.font=F('800',h*.1);g.fillText(o.gear||'P',cx+h*.2,h*.74);
   // 指針畫在畫布上：轉速用引擎聲的轉速（沒有就用車速粗估）
   let rpm=.85+(o.kmh||0)*.042;try{if(G24A&&G24A.rpm)rpm=G24A.rpm/1000;}catch(e){}rpm=clamp(rpm,0,7.9);
   const a=A0+(A1-A0)*rpm/8;g.strokeStyle='#ff4a1f';g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(cx-Math.cos(a)*r*.12,cy-Math.sin(a)*r*.12);g.lineTo(cx+Math.cos(a)*r*.86,cy+Math.sin(a)*r*.86);g.stroke();
   g.fillStyle='#2a2b2e';g.beginPath();g.arc(cx,cy,r*.09,0,7);g.fill();return[];}}catch(e){c15Log(e,'cluster');}
 return _cl.apply(this,arguments);};}

/* ---------- 聲音 ---------- */
Object.assign(G24_CARSND,{ev15:'hybrid',rs15:'hatch',rs15o:'hatch',camper:'diesel'});
Object.assign(G24_CARX,{ev15:{pa:[1,1,1,1],po:[0,0,0,0],pw:.3,pd:1.1,vK:20,tK:3000,max:5200,idle:980,jit:.01,ins:.5,nF:1200,nQ:1,nA:.001,nD:.5,evP:.8,pitch:1,saw:.3,sin:.5,sub:.2,bright:.8,q:.8,exh:.8},
 // 小跑車：四缸自然進氣；輕油門像 CVT 平順，重踩油門（>60%）有段變速、轉速拉到 7,000 轉以上
 rs15:{cvt:1,step:1,pa:[1,.95,.98,.94],po:[0,.01,-.01,.01],pw:.2,pd:.7,vK:60,tK:2600,gv:[0,8,14,20,26,33,99],gs:4300,sh:.16,max:7500,idle:850,jit:.012,ins:.12,nF:2600,nQ:1.6,nA:.004,nD:.45,pitch:1.06,saw:.55,sin:.28,sub:.22,bright:1.35,q:1.4,exh:1.4,drive:.3,lump:.03}});
G24_CARX.rs15o=Object.assign({},G24_CARX.rs15,{ins:0,exh:1.75,bright:1.45});   // 車頂開：沒有隔音、排氣更大
G24_CARX.camper=Object.assign({},G24_CARX.hiace,{pitch:.9,sub:.55,exh:1.35,drive:.42,lump:.1,ins:.12});   // 露營車：比廂型車低沉、粗一點的柴油
Object.assign(G24_VOX,{ev15:{f1:650,f2:1600,q1:2.4,q2:2.4,h1:2.4,h2:.6,loud:1.1},rs15:{f1:650,f2:1900,q1:2.4,q2:3,h1:3.2,h2:1.4,loud:1.15},rs15o:{f1:650,f2:1900,q1:2.4,q2:3,h1:3.2,h2:1.4,loud:1.5},camper:{f1:760,f2:1500,q1:2.2,q2:3,h1:3.9,h2:1.4,loud:1.1}});
{const _g=g24Snd;g24Snd=function(){if(VEH.type==='rs15'&&C15.open){VEH.type='rs15o';try{return _g.apply(this,arguments);}finally{VEH.type='rs15';}}return _g.apply(this,arguments);};}
// 接近通報音（電動車，車外 20 km/h 以下）：三角波＋大三度正弦 → 帶通 → 引擎匯流排後段（s13ed，引擎聲關掉時也聽得到）
function c15AvasBuild(ctx,P){if(P.c15a)return P.c15a;const o1=ctx.createOscillator(),o2=ctx.createOscillator(),g=ctx.createGain(),g2=ctx.createGain(),bp=ctx.createBiquadFilter();
 o1.type='triangle';o2.type='sine';bp.type='bandpass';bp.frequency.value=900;bp.Q.value=.9;g.gain.value=0;g2.gain.value=.6;
 o1.connect(g);o2.connect(g2);g2.connect(g);g.connect(bp);bp.connect(P.s13ed||P.eg);o1.start();o2.start();
 Object.assign(P,{c15o1:o1,c15o2:o2,c15ag:g,c15ag2:g2,c15abp:bp});return P.c15a={o1,o2,g,bp};}   // 節點掛在 P 上：gLoopRebuild 才停得到
// 露營車車廂家具的「喀啦」聲：路面粗、車速快、急煞急加速時偶爾響一下（短的噪音脈衝 → 帶通 → 路噪匯流排）
function c15Rattle(ctx,P,a){if(!audio.buf||!P.s13bus)return;const t=ctx.currentTime,src=ctx.createBufferSource(),bp=ctx.createBiquadFilter(),g=ctx.createGain();src.buffer=audio.buf;
 bp.type='bandpass';bp.frequency.value=1500+Math.random()*1500;bp.Q.value=3;g.gain.setValueAtTime(a,t);g.gain.exponentialRampToValueAtTime(.0001,t+.07);src.connect(bp);bp.connect(g);g.connect(P.s13bus);
 src.start(t,Math.random()*.5,.08);src.onended=()=>{try{src.disconnect();bp.disconnect();g.disconnect();}catch(e){}};}
{const _fd=fxDrive;fxDrive=function(dt){const ev=VEH.type==='ev15';if(ev){G24A.engOn=true;G24A.offT=0;G24A.stT=0;}   // 沒有引擎：不會「啟動引擎」
 _fd(dt);const ctx=audio.ctx,P=FXA.parts;if(!ctx||!P||!P.s13ok)return;
 try{const t=ctx.currentTime,set=(prm,val,tc)=>{prm.cancelScheduledValues(t);prm.setTargetAtTime(val,t,tc);};
  const c=sim,run=state==='run',pz=state==='pause'?0:1,v=Math.abs(c.u||0),thr=run?(c.thr||0):0;
  if(ev){const cv=g24Snd(),ck=VIEW.cockpit?cv.ins:0;set(P.eg.gain,0,.05);
   const acc=run&&pz?Math.pow(thr,1.2)*clamp((v+1)/8,.15,1):0,rg=run&&pz&&thr<.04&&v>2&&c.gear!=='R'?clamp(v/15,0,1):0;
   set(P.g24ev.frequency,170+v*40+rg*60,.06);set(P.g24evg.gain,(acc*.0055+rg*.0016)*(1-.5*ck)+(run&&pz?.0004*clamp(v/12,0,1):0),.15);set(P.s13evf.frequency,(560+v*28)*(1-.3*ck),.2);
   const A=c15AvasBuild(ctx,P),av=run&&pz?clamp(v/.5,0,1)*(1-clamp((v-4.4)/1.2,0,1)):0,f=420+v*45;   // 0–20 km/h（倒車也有），停住不響
   set(A.o1.frequency,f,.1);set(A.o2.frequency,f*1.26,.1);set(A.g.gain,av*.009*(VIEW.cockpit?.3:1),.12);}
  else if(P.c15a)set(P.c15a.g.gain,0,.1);
  if(VEH.type==='camper'&&run&&pz){const rough=(c.keyF==='snow'||c.keyF==='fresh'||c.keyF==='gravel')?1:.35,jolt=Math.abs(c.ax||0)>3?1:0,ck=VIEW.cockpit?1:.4;
   C15.rt=(C15.rt||0)-dt;if(C15.rt<=0&&v>2&&Math.random()<dt*(rough*clamp(v/15,0,1)*1.2+jolt*6)){C15.rt=.12;c15Rattle(ctx,P,(.004+.004*Math.random())*ck);}}
  // 小跑車車頂開：風切變大（車內不再壓低）
  if(VEH.type==='rs15'&&C15.open&&run&&P.wg){const R=S13_ROAD[s13Key(c)]||S13_ROAD.snow,sp=clamp(v/16.7,0,2.4),sx=clamp(sp,0,1),hv=(typeof VISW!=='undefined'&&VISW.heavy)?1:0,wk=whiteK();
   set(P.wg.gain,((.12*Math.pow(sp,2.6)*R.w*2.4+.025*sx)*S13_AMB.w+(hv*.12+wk*.12)*S13_AMB.wx*1.4)*pz,.3);}
 }catch(e){c15Log(e,'snd');}};}

// 標準畫質車內的運動型儀表中間寫 AWD：小跑車改成 RWD
{const _m=f24Meter;f24Meter=function(g,w,h,gear,kmh,st){const r=_m.apply(this,arguments);try{if(st==='sport'&&car&&car.userData.type==='rs15'){g.fillStyle='#0e1013';g.fillRect(w*.44,h*.58,w*.12,h*.16);
  g.fillStyle='#ffb070';g.font='600 '+Math.round(h*.08)+'px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('RWD',w*.5,h*.66);}}catch(e){c15Log(e,'meter');}return r;};}

/* ---------- HUD：電量（電動車）、車頂按鈕（小跑車，「⋯」裡） ---------- */
function c15HudInit(){try{const sp=$('m9spd');if(sp&&!$('c15bat')){const e=document.createElement('em');e.id='c15bat';e.className='c15-bat';e.hidden=true;sp.appendChild(e);}
 const ch=document.querySelector('#cluster .chips');if(ch&&!$('c15batD')){const e=document.createElement('span');e.id='c15batD';e.className='chip c15-batd';e.hidden=true;ch.appendChild(e);}
 const mo=$('m9more');if(mo&&!$('c15roof')){const b=gameEl('button','hbtn','',mo);b.id='c15roof';b.type='button';b.hidden=true;b.addEventListener('click',()=>{c15RoofToggle();try{gameM9More(false);}catch(e){}});}
 C15.hud=true;c15RoofBtn();}catch(e){c15Log(e,'hud');}}
function c15Rain(){return (typeof V19!=='undefined'&&V19.rain>.2)||!!(L&&L.g19rain);}
function c15HudTick(){if(!C15.hud)c15HudInit();const ev=VEH.type==='ev15'&&(state==='run'||state==='pause');
 const t=ev?i18nT('電量 {p}%・{r} km',{p:Math.round(C15.bat),r:c15Range()})+(C15.regen>.5?i18nT('・回充'):''):'';
 for(const id of['c15bat','c15batD']){const e=$(id);if(!e)continue;gHid(e,!ev);if(ev&&e._t!==t){e._t=t;e.textContent=t;e.classList.toggle('on',C15.regen>.5);}}
 const rb=$('c15roof');if(rb){gHid(rb,VEH.type!=='rs15');c15RoofBtn();}
 // 車頂開著遇到下雨：提醒停車關頂（每關一次）
 if(state==='run'&&VEH.type==='rs15'&&C15.open&&!C15.said.rain&&c15Rain()){C15.said.rain=1;coach('下雨了：找安全的地方停車，把車頂關上','warn',3.2,2);}}
{const _u=gameM9Update;gameM9Update=function(now){const r=_u.apply(this,arguments);try{c15HudTick();}catch(e){c15Log(e,'hud tick');}return r;};}
{const st=document.createElement('style');st.id='c15css';st.textContent='#app .m9-spd em.c15-bat{background:#163b2a;color:#c8f5dc;white-space:nowrap}#app .m9-spd em.c15-bat.on{background:#2f9a62;color:#fff}'+
 '#cluster .chip.c15-batd{background:#163b2a;color:#c8f5dc;border-color:#2b6b4a}#cluster .chip.c15-batd.on{background:#2f9a62;color:#fff}';document.head.appendChild(st);}

/* ---------- 「高さ制限」標誌（規制標識 321）：只放在關卡裡淨高真的不夠的結構物前面；對所有車都顯示，教練提醒只在開露營車時說 ----------
   標誌照「道路標識、区画線及び道路標示に関する命令」別表第一 規制標識（321）高さ制限：白底紅圈、藍色數字、上下藍色小三角形（程式原創繪製）；路邊的圓形背板沿用 [1.4.1] KYS。
   日本一般道路的車高上限 3.8 m（指定道路 4.1 m），結構物比這低才會掛這個標誌。現有關卡的上方結構物（照模型量，路面以上最低的地方）：
     隧道（岐阜、富士，都在高速公路上）：兩側牆頂 4.2 m、車道上方 6.1 m 以上；ETC 柵欄：車道上的 ETC 牌底 4.5 m（g19 版 4.57 m），棚頂 5.05 m 以上；
     電光看板門架：看板底 5.2 m；富士的門型方向看板：看板底 4.3 m。都高於 4.1 m，實際上不會掛高さ制限，換算的標示值也不在 3.3～3.8 m，所以不放；使用者決定在「日本交通規則練習」加一座低矮的鐵道橋（見下面 R15）。
   以後加了真的低矮結構物（鐵道橋下、跨線橋…）：關卡寫 lowClear:[{s:結構物入口,clr:模型淨高 m}]，標示值＝淨高 −0.2 m（取到 0.1 m），
   大於 3.1 m（露營車過得去）且不超過 3.8 m 才放，放在結構物前 40 m。lowClear 只能寫真的有蓋出來的結構物（不能有只有標誌、沒有東西的地方）。 */
const C15_HCAMP=3.1;
function c15HDraw(g,v){const C=MK.C;g.fillStyle=C.W;g.beginPath();g.arc(128,128,118,0,7);g.fill();g.fillStyle=C.R;g.beginPath();g.arc(128,128,112,0,7);g.fill();g.fillStyle=C.W;g.beginPath();g.arc(128,128,90,0,7);g.fill();
 g.fillStyle=C.B;g.beginPath();g.moveTo(106,62);g.lineTo(150,62);g.lineTo(128,84);g.closePath();g.fill();g.beginPath();g.moveTo(106,194);g.lineTo(150,194);g.lineTo(128,172);g.closePath();g.fill();
 g.textAlign='center';g.textBaseline='middle';g.font='700 66px "Barlow Condensed","Arial Narrow",Arial,sans-serif';g.save();g.translate(120,130);g.scale(.9,1.08);g.fillText(v,0,0);g.restore();g.font='700 30px Arial,sans-serif';g.fillText('m',170,140);}
try{MK.ART.j_height=g=>c15HDraw(g,'3.3');KYS.shape.j_height='circ';}catch(e){c15Log(e,'sign art');}   // 圖鑑用的樣張是 3.3 m
function c15HVal(clr){return Math.floor((clr-.2)*10+1e-6)/10;}
function c15HSym(v){if(Math.abs(v-3.3)<.01)return 'j_height';const k='j_height_'+Math.round(v*10);
 try{if(!MK.ART[k]){MK.ART[k]=g=>c15HDraw(g,v.toFixed(1));KYS.shape[k]='circ';}}catch(e){c15Log(e,'sign art v');}return k;}
function c15HSpots(lv){const out=[];for(const q of (lv&&lv.lowClear)||[]){const v=c15HVal(q.clr);if(v>C15_HCAMP&&v<=3.8)out.push({s:q.s,clr:q.clr,v});}return out;}
function c15HSay(v){return '「高さ制限 '+v.toFixed(1)+' m」：前面的橋下或隧道比較低。露營車約 3.1 m 過得去，慢慢通過';}
function c15Signs(lv){if(!lv)return;if((lv.signs||[]).some(q=>q.c15))lv.signs=lv.signs.filter(q=>!q.c15);const add=[];
 for(const p of c15HSpots(lv)){let s=p.s-40;if((lv.signs||[]).some(q=>Math.abs(q.s-s)<20))s=p.s-70;
  for(const b of bridgesOf(lv))if(s>b[0]-8&&s<b[1]+8)s=b[0]-8;   // 不要插在橋上（路邊是橋欄杆）
  const o={s,sym:c15HSym(p.v),plate:'この先',c15:1,c15v:p.v};
  Object.defineProperty(o,'say',{enumerable:true,get(){return VEH.type==='camper'?c15HSay(p.v):'';}});add.push(o);}   // 原本的路標迴圈照樣唸 sg.say：不是露營車就是空字串
 if(add.length)lv.signs=(lv.signs||[]).concat(add);}
/* ---------- 審查修正：露營車的碰撞框 ----------
   原本 carCorners 把前後外懸平均分（前 2.62、後 2.37 m），露營車後懸長，整個框偏前 18 cm、車尾的備胎罩撞不到 → 用模型實際的前後長度（前 2.465、後 2.66 m）。 */
{const _cc=carCorners;carCorners=function(){const r=_cc.apply(this,arguments);if(VEH.type==='camper'&&C15.cmpBox){r[0]=C15.cmpBox[0];r[1]=C15.cmpBox[1];}return r;};}
{const _bw=buildWorld;buildWorld=function(lv){try{c15Signs(lv);}catch(e){c15Log(e,'signs');}return _bw.apply(this,arguments);};}
{const _c=coach;coach=function(text){if(text==='')return;return _c.apply(this,arguments);};}   // 空字串＝這個路標對這台車沒有話要說，不要跳出空白的教練提示
/* 號誌圖鑑加「高さ制限」，排在「最低速度」後面（禁制類）。第 5 欄的台灣部分：道路交通標誌標線號誌設置規則 第 83 條（車輛高度限制標誌「限3」）、第 57 條（限制標誌白底紅邊黑色圖案）。 */
try{if(!SIGNS.some(q=>q[0]==='j_height')){const i=SIGNS.findIndex(q=>q[0]==='j_minspd');
 SIGNS.splice(i<0?SIGNS.length:i+1,0,['j_height','高さ制限','高度限制','車高（包括車頂上的行李）<b>超過</b>牌子上的數字就不能往前開：前面的橋下、隧道比較低。開露營車、廂型車，或車頂裝了行李箱時，出發前先記住自己的車高。',
  '數字和上下的小三角形是<b>藍色</b>；台灣的「車輛高度限制」（限3）是白底紅邊、<b>黑色</b>數字。兩邊都放在淨高不夠的橋下、隧道等結構物前面。']);}}catch(e){c15Log(e,'sign book');}
/* ---------- 低矮的鐵道橋（ガード下）：讓「高さ制限」標誌有地方放（使用者核准預覽；原型 tools/cars15/rail15.js） ----------
   位置：「日本交通規則練習」（規則 · 市區）最後的直路 s 1205（平交道 1100 之後 105 m、終點 1300 之前 95 m；附近沒有路口、停止線、斑馬線、其他標誌、停車場）。
     剛好在兩排房子的空檔（兩側的房子在 1201.4 以前、1208.9 以後），路堤不會穿過房子；建好時再檢查一次（R15.hit，有的話記到 C15.err）。
   造型（原創，沒有鐵路公司標誌）：單線鋼板梁（深灰綠）跨過馬路，梁的兩面下緣有黃黑斜紋防護板；兩端混凝土橋台從路中央左右 4.0 m 開始
     （車子的牆在 3.85 m，橋下這段改成硬牆，車身碰到牆時離橋台約 15 cm）；兩側是混凝土擋土牆的路堤（寬 5 m）往外延伸 150 m，上面有道碴、枕木、鋼軌、電車線桿。
     混凝土的質感用頂點顏色畫（底部的水漬漸層、模板接縫、橋座下的流痕），不加材質、不加 draw call。
   淨高：路面（路中央、路邊、梁前後取最高的）到梁底 3.5 m → 標誌 3.5−0.2＝3.3 m，放在梁前 40 m（lowClear）。這一關沒有一般車流，不會有比 3.5 m 高的車經過。
   畫面：整座橋＋路堤＝1 個 mesh（visSiteMat，跟 ETC、隧道口同一個材質，不會多編譯 shader）。路堤經過的地方的小東西（樹、電線桿、招牌…）藏起來。 */
const R15={lv:'rules',s:1205.15,clr:3.5,ab:4.0,half:2.5,len:150,mesh:null,gb:0,hid:0,hit:0,houseN:0};
try{const lv=LEVELS.find(l=>l.key===R15.lv);if(lv)lv.lowClear=[{s:R15.s-1.95,clr:R15.clr}];}catch(e){c15Log(e,'rail lowClear');}
function r15Build(lv){if(!lv||lv.key!==R15.lv||!world)return;R15.hid=0;const s0=R15.s,p=posAt(s0,0),R0=CM.raw,b=new CM.Buf();
 const CON=R0(0x9a978f),COND=R0(0x86837c),CONL=R0(0xa9a69e),STAIN=R0(0x6c6a64),JNT=R0(0x76746e),STL=R0(0x4b5752),STD=R0(0x343b38),BAL=R0(0x6d675e),SLP=R0(0x5a4a3c),RAIL=R0(0x6f6a66),YL=R0(0xe8c200),BK=R0(0x1f1f1f),POLE=R0(0x8d9196),WIRE=R0(0x2b2b2b);
 const yr=Math.max(0,posAt(s0,3.85).y-p.y,posAt(s0,-3.85).y-p.y,posAt(s0-R15.half,0).y-p.y,posAt(s0+R15.half,0).y-p.y);   // 路面最高點往上 3.5 m＝梁底
 const GB=yr+R15.clr,GT=GB+1.05,DT=GT+.06,BT=DT+.32,RT=BT+.17,AB=R15.ab,H=R15.half,LEN=R15.len;R15.gb=GB;
 const box=(x0,x1,y0,y1,z0,z1,col)=>{const g=new THREE.BoxGeometry(Math.abs(x1-x0),Math.abs(y1-y0),Math.abs(z1-z0));g.translate((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);b.geo(g,col);};
 const tv=(A,cA,B,cB,C,cC,n)=>{const ux=B[0]-A[0],uy=B[1]-A[1],uz=B[2]-A[2],vx=C[0]-A[0],vy=C[1]-A[1],vz=C[2]-A[2];   // 三角形（每個頂點自己的顏色），照 n 決定繞向
  if((uy*vz-uz*vy)*n[0]+(uz*vx-ux*vz)*n[1]+(ux*vy-uy*vx)*n[2]<0){b.v(A,n,cA);b.v(C,n,cC);b.v(B,n,cB);}else{b.v(A,n,cA);b.v(B,n,cB);b.v(C,n,cC);}};
 const gq=(a,c,d,e,cA,cB,n)=>{tv(a,cA,c,cA,d,cB,n);tv(c,cA,e,cB,d,cB,n);};   // 上緣 a,c 用 cA、下緣 d,e 用 cB 的漸層四邊形
 const ter=x=>{try{return visTerrYsafe(s0,x)-p.y;}catch(e){return 0;}};
 // 混凝土質感：貼在牆面外 1 cm 的薄片（x 固定的面＝橋台朝路的面；z 固定的面＝路堤兩側）
 const stainX=(x,z0,z1,y0,y1,n)=>{gq([x,y0+.9,z0],[x,y0+.9,z1],[x,y0,z0],[x,y0,z1],CON,STAIN,n);};
 const stainZ=(z,x0,x1,y0,n)=>{gq([x0,y0+.8,z],[x1,y0+.8,z],[x0,y0,z],[x1,y0,z],CON,STAIN,n);};
 for(const sg of[1,-1]){const xf=sg*AB;box(xf,sg*(AB+1.3),Math.min(-.4,ter(sg*(AB+.6))-.4),GT-.04,-H-.2,H+.2,CON);
  const xs=xf-sg*.012,n=[-sg,0,0];stainX(xs,-H-.2,H+.2,-.05,GT,n);
  for(const z of[-1.45,1.45])gq([xs,GT-.05,z-.12],[xs,GT-.05,z+.12],[xs,GT-1.3,z-.05],[xs,GT-1.3,z+.05],STAIN,CON,n);   // 橋座下的流痕
  for(const z of[-.9,.9])box(xs-sg*.004,xs+sg*.004,-.05,GT-.1,z-.012,z+.012,JNT);   // 模板接縫
  box(xf-sg*.01,sg*(AB+.02),-.05,1.1,-H-.21,-H+.5,YL);   // 橋台角的黃色（看得出路邊有東西）
  for(let x=AB+1.3;x<LEN;x+=6){const x1=Math.min(LEN,x+6),yb=Math.min(ter(sg*x),ter(sg*x1))-.5;if(yb>DT-1)break;const k=((x/6)|0)%3,col=k===0?COND:k===1?CON:CONL;
   box(sg*x,sg*x1,yb,DT,-H,H,col);box(sg*x,sg*x1,DT,DT+.12,-H-.05,-H+.25,CONL);box(sg*x,sg*x1,DT,DT+.12,H-.25,H+.05,CONL);
   for(const z of[-H-.01,H+.01]){const nz=[0,0,Math.sign(z)];stainZ(z,sg*x,sg*x1,Math.max(yb,ter(sg*x)-.05),nz);box(sg*x-.012,sg*x+.012,yb,DT,z-.004,z+.004,JNT);}}}
 // 鋼板梁：兩根主梁（下翼板＝梁底）、補剛材、橋面板、橫向支撐
 const GX=AB+.9;for(const z of[-1.45,1.45]){box(-GX,GX,GB,GB+.05,z-.26,z+.26,STL);box(-GX,GX,GB+.05,GT-.05,z-.03,z+.03,STL);box(-GX,GX,GT-.05,GT,z-.24,z+.24,STL);
  for(let x=-GX+.6;x<GX;x+=1.2)box(x-.03,x+.03,GB+.1,GT-.08,z-.12,z+.12,STD);}
 box(-GX,GX,GT,DT,-2.05,2.05,STD);for(let x=-GX+1;x<GX;x+=2.2)box(x-.04,x+.04,GB+.35,GT-.05,-1.4,1.4,STD);
 // 防護板（黃黑斜紋）：梁兩面的下緣
 for(const z of[-1.73,1.73]){const zz=z+Math.sign(z)*.02,y0=GB,y1=GB+.42,n=[0,0,Math.sign(z)];box(-GX,GX,y0,y1,z-.02,z+.02,BK);
  for(let x=-GX;x<GX-.01;x+=.5){const a=Math.max(-GX,x),c=Math.min(GX,x+.25);b.quad([a,y0,zz],[c,y0,zz],[Math.min(GX,a+.12),y1,zz],[Math.min(GX,c+.12),y1,zz],YL,n);}}
 // 橋上的欄杆
 for(const z of[-2.0,2.0]){for(let x=-GX;x<=GX+.01;x+=1.4)box(x-.03,x+.03,DT,DT+1.1,z-.03,z+.03,STL);box(-GX,GX,DT+1.05,DT+1.12,z-.04,z+.04,STL);box(-GX,GX,DT+.55,DT+.6,z-.02,z+.02,STL);}
 // 道碴、枕木（橋附近 40 m）、鋼軌（整條）
 for(const sg of[1,-1]){b.quad([0,BT,-1.5],[sg*LEN,BT,-1.5],[0,DT,-2.0],[sg*LEN,DT,-2.0],BAL,[0,1,-1]);b.quad([0,BT,1.5],[sg*LEN,BT,1.5],[0,DT,2.0],[sg*LEN,DT,2.0],BAL,[0,1,1]);}
 box(-LEN,LEN,DT,BT,-1.5,1.5,BAL);for(let x=-40;x<=40;x+=.62)box(x-.1,x+.1,BT,BT+.08,-1.05,1.05,SLP);
 for(const z of[-.535,.535])box(-LEN,LEN,BT+.08,RT,z-.035,z+.035,RAIL);
 // 電車線桿（一側，30 m 一支）＋電車線
 for(let x=-LEN+10;x<LEN;x+=30){const xx=Math.abs(x)<GX+1?Math.sign(x||1)*(GX+2):x;box(xx-.13,xx+.13,DT,DT+6.2,2.06,2.32,POLE);box(xx-.05,xx+.05,DT+5.5,DT+5.62,0,2.2,POLE);}
 box(-LEN,LEN,RT+5.0,RT+5.03,-.015,.015,WIRE);box(-LEN,LEN,RT+5.6,RT+5.63,-.015,.015,WIRE);
 const m=new THREE.Mesh(b.build(),visSiteMat);m.position.set(p.x,p.y,p.z);m.rotation.y=p.h;m.userData.r15=1;world.add(m);R15.mesh=m;m.updateMatrixWorld(true);
 r15Hide();queueMicrotask(()=>{try{r15Hide();}catch(e){c15Log(e,'rail hide');}});}
// 路堤經過的地方：小東西（InstancedMesh 的單一個、小的 Mesh）藏起來；建好後再跑一次，接得到後來才加的東西
function r15Hide(){const m=R15.mesh,H=R15.half,LEN=R15.len;if(!m||!m.parent)return;
 const inv=new THREE.Matrix4().copy(m.matrixWorld).invert(),M=new THREE.Matrix4(),V=new THREE.Vector3(),Z=new THREE.Matrix4().makeScale(0,0,0);let hid=0;
 const inBand=(v,pad)=>Math.abs(v.z)<H+.5+pad&&Math.abs(v.x)>3.9&&Math.abs(v.x)<LEN+5;
 world.traverse(o=>{if(o===m||!o.isMesh||o.isSprite)return;
  if(o.isInstancedMesh){let ch=false;o.updateMatrixWorld(true);const g=o.geometry;if(g&&!g.boundingSphere)g.computeBoundingSphere();const r0=g&&g.boundingSphere?g.boundingSphere.radius:1;
   for(let i=0;i<o.count;i++){o.getMatrixAt(i,M);const e=M.elements,sc=Math.max(Math.hypot(e[0],e[1],e[2]),Math.hypot(e[8],e[9],e[10]));if(sc<1e-6)continue;
    V.setFromMatrixPosition(M).applyMatrix4(o.matrixWorld).applyMatrix4(inv);if(inBand(V,r0*sc*.75+.5)){o.setMatrixAt(i,Z);ch=true;hid++;}}if(ch)o.instanceMatrix.needsUpdate=true;return;}
  const g=o.geometry;if(!g)return;if(!g.boundingSphere)g.computeBoundingSphere();const bs=g.boundingSphere;if(!bs)return;V.copy(bs.center).applyMatrix4(o.matrixWorld).applyMatrix4(inv);
  const r=bs.radius*Math.max(o.matrixWorld.getMaxScaleOnAxis(),1e-6);if(r<12&&inBand(V,r*.5)){o.visible=false;hid++;}});
 R15.hid+=hid;}
// 房子檢查：市區的房子（gameTownBuild 的方塊，之後 f24／LB 照它蓋細節房子，合併後藏不掉）不能跟路堤重疊（含屋簷 0.3 m）
function r15Houses(){const p=posAt(R15.s,0),ch=Math.cos(p.h),sh=Math.sin(p.h),M=new THREE.Matrix4(),P=new THREE.Vector3(),Q=new THREE.Quaternion(),S=new THREE.Vector3();let hit=0,n=0;
 for(const o of world.children){if(!o.isInstancedMesh||!o.userData.g8||!o.material||!o.material.map||o.geometry.type!=='BoxGeometry'||o.geometry.attributes.uvOff)continue;
  for(let i=0;i<o.count;i++){o.getMatrixAt(i,M);M.decompose(P,Q,S);const dx=P.x-p.x,dz=P.z-p.z,lx=dx*ch-dz*sh,lz=dx*sh+dz*ch;n++;
   if(Math.abs(lz)-S.z/2-.3<R15.half+.2&&Math.abs(lx)-S.x/2<R15.len)hit++;}}
 R15.hit=hit;R15.houseN=n;if(hit){C15.err++;C15.msg='rail: '+hit+' house(s) on the embankment';}}
{const _tb=gameTownBuild;gameTownBuild=function(lv){const r=_tb.apply(this,arguments);try{if(lv&&lv.key===R15.lv)r15Houses();}catch(e){c15Log(e,'rail houses');}return r;};}
{const _bw=buildWorld;buildWorld=function(lv){R15.mesh=null;const r=_bw.apply(this,arguments);try{r15Build(lv);}catch(e){c15Log(e,'rail build');}return r;};}
// 橋台是混凝土：橋下那一段路邊的牆（3.85 m，原本是軟的雪堆）改成硬的（跟橋欄杆一樣），車角不會陷進牆裡、穿進橋台面（4.0 m）
{const _wa=wallAt;wallAt=function(s,d){const r=_wa(s,d);if(r&&WA.kind==='snow'&&R15.mesh&&L&&L.key===R15.lv&&Math.abs(s-R15.s)<R15.half+.25)WA.kind='rail';return r;};}

/* ---------- 出發：電量、驅動、教練提醒 ---------- */
{const _sr=startRun;startRun=function(){try{if(c15Locked(settings.car))c15Unpick();c15DriveFix(settings.car);}catch(e){c15Log(e,'start pre');}
  const r=_sr.apply(this,arguments);
  try{C15.said={};C15.win=c15Winter();C15.bat=82;C15.regen=0;const lv=LEVELS[levelIdx];
   if(state==='run'&&!tut&&lv&&!lv.quiz){let tip=null,kind='info';
    if(VEH.type==='ev15'){const T=['電動車：放開油門就會明顯減速（動能回收），跟車、下坡提早鬆油門；B 檔回收更強'];
     if(C15.win)T.push('冬天開暖氣、低溫，電量掉得快：續航比夏天少約 3～4 成，出發前先看電量');
     T.push('電動車很安靜：低速有接近通報音，但行人、腳踏車還是可能沒注意到你');tip=T[C15.tipN++%T.length];}
    else if(VEH.type==='rs15'){if(C15.open&&c15Rain()){tip='下雨了：找安全的地方停車，把車頂關上';kind='warn';C15.said.rain=1;}
     else if(C15.win){tip='後驅小跑車：雪地起步、彎中油門要非常輕，車尾容易甩出去';kind='warn';}
     else{const T=['座位很低：跟大車要拉開車距，才看得到前方和紅綠燈',document.getElementById('app').classList.contains('touch-mode')?'停車時可以在「⋯」開關車頂':'停車時按 T 可以開關車頂'];tip=T[C15.rsTipN++%T.length];}}
    else if(VEH.type==='camper'){const T=['露營車高約 3.1 m：「高さ制限」的數字比 3.1 小就不能過；立體停車場入口（多半 2.1 m）也不要進去','車身側面大，橋上、海邊、隧道出口會被側風吹偏：高速公路開 80 以下',
      '後懸很長：轉彎、出停車格時車尾會往外掃，倒車要看車尾','車廂比車頭寬：窄路會車、路邊樹枝和招牌要留空間','道の駅可以休息、小睡，但不能擺桌椅、炊事；過夜找 RV パーク或露營場'];
     tip=T[(C15.cmN=(C15.cmN||0)+1)%T.length];}
    if(tip)coach(tip,kind,3.4,2);}}catch(e){c15Log(e,'start');}
  return r;};}

/* ---------- 大補帖：加油（電動車充電）、冬季規制（後驅車） ---------- */
try{const ch=t=>BOOK.find(c=>c[0]===t);const f=ch('停車與加油')||ch('加油'),w=ch('冬季規制');
 const evT='租<b>電動車</b>：日本的<b>快充（急速充電）</b>在高速公路休息站、道の駅、便利商店、加油站都有，租車會附<b>充電卡</b>；快充一次多半限 <b>30 分鐘</b>、充到約 80%。冬天開暖氣續航會少 3～4 成，電量剩一半就開始找充電站。';
 const rwT='<b>後驅</b>的車（敞篷小跑車、部分廂型車）在雪地最容易打滑：起步、彎中油門要很輕，鬆油門、下坡時車尾也會滑。冬天要租敞篷車，先確認有沒有雪胎。';
 if(f&&!f[1].includes(evT))f[1].push(evT);if(w&&!w[1].includes(rwT))w[1].push(rwT);}catch(e){c15Log(e,'book');}

/* ---------- 開機時：存檔裡的新車／新車色（原本的檢查在這段之前，那時還不認得） ---------- */
try{const s0=JSON.parse(localStorage.getItem('snowdojo.settings')||'null');if(s0){let ch=false;
  if(G15[s0.car]&&settings.car!==s0.car&&!c15Locked(s0.car)){settings.car=s0.car;ch=true;}
  const p=C15_PAL[settings.car];if(p){const want=p.includes(s0.carColor)?s0.carColor:p.includes(settings.carColor)?settings.carColor:p[0];if(settings.carColor!==want){settings.carColor=want;ch=true;}}
  if(ch){applyCar(settings.car);try{ensurePlayerCar();}catch(e){}try{setPlayerPaint();}catch(e){}}}}catch(e){c15Log(e,'restore');}
try{c15HudInit();c15Cards();gameCarsSync();if(settings.car==='rs15')c15Prebuild();}catch(e){c15Log(e,'init');}
queueMicrotask(()=>{try{c15Imgs();}catch(e){c15Log(e,'imgs');}});   // 這個 script 跑完（小圖資料補上）之後
try{if(window.__dojo)window.__dojo.c15={C15,G15,C15_PAL,c15Range,c15RoofSet,c15RoofToggle,c15Winter,c15Locked,c15Signs,c15HSpots,c15HVal,c15HSay,R15,r15Build,R15_NOTE,CMP_NOTE};}catch(e){}
})();
