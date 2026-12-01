// [1.3-CARS] 未來自創車款造型（星光工作室 Starlight Studio 原創，不仿任何真實品牌）
// 這個檔案的內容會在遊戲的 IIFE 裡用 eval 執行（tools/cars13/render.js 透過 window.__ev），
// 所以可以直接用遊戲內部的 CAR_SPECS、CM、CARX、buildCarGen、HQ 零件等；之後放進遊戲時，
// 把這段原樣搬到 index.html 檔尾的 [1.3-CARS] 段落即可（同樣是「包一層」的寫法，不改原本函式內容）。
//
// 四個造型（兩款 × 各兩個變化）：
//   hotaru_a  螢 HOTARU 甲「方圓」：輕自動車規格（黃牌），短車頭、高車頂、大玻璃，前後全寬細燈條
//   hotaru_b  螢 HOTARU 乙「水滴」：小型車規格（白牌），一筆畫車身、斜長擋風玻璃，左右分開的雙線燈
//   shira_a   白峰 SHIRAMINE 甲「稜線」：方正跨界休旅，四驅、離地 21 cm、厚實護弧、平車頂＋貼平車頂架
//   shira_b   白峰 SHIRAMINE 乙「流線」：斜背跨界休旅，四驅、離地 19 cm、長斜後窗、鴨尾
// 共同設計語彙「雙線燈」：每個燈都是上長下短兩條細線（雪地胎痕的意象），沒有水箱罩、沒有標誌。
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

/* ===================== 螢 HOTARU 甲：輕規格方圓箱型 ===================== */
SPECS.hotaru_a={wid:1.475,ht:1.655,ZF:1.70,ZR:-1.695,axF:1.22,axR:-1.29,rW:.29,arR:.35,trk:.64,tw:.165,H0:.735,kei:true,flushH:1,
 cF:[.34,.16],cR:[.2,.11],sh:[.95,.975],top:[.45,.78,.9],xbF:.9,
 sill:z=>.30+.03*ss(-1.45,-1.695,z)+.03*ss(1.45,1.7,z),yF:.14,
 belt:z=>z>.92?.95-.15*Math.pow((z-.92)/.78,1.5):.95+.06*ss(.9,-1.6,z),
 warp:(y,z)=>{let d=0;if(z>1.2){const t=ss(1.2,1.7,z);d-=t*(.15*Math.pow(cl((y-.5)/.3,0,1),1.3)+.05*cl((.3-y)/.12,0,1));}
  if(z<-1.45){const t=ss(-1.45,-1.695,z);d+=t*(.03*cl((.45-y)/.15,0,1)-.015*cl((y-.8)/.2,0,1));}return d;},
 SIDE:[[.84,.998],[.62,1],[.42,.975]],cladY:CARX.arch(1.22,-1.29,.29,.35,.36,.03),cladCol:'DARK',cy:.68,darkF:.34,darkR:.37,
 doorZ:[.92,-.02,-1.0],rail:null,zx:[1.45,1.6,-1.5],
 zRf:.30,zRr:-1.50,yRoof:CARX.roof(.92,.975,.32,1.633,-1.50,1.625,-1.665,1.04,1.4,2.6,.006),
 gz:[-1.665,-1.66,-1.65,-1.63,-1.6,-1.55,-1.5,-1.2,-.6,0,.3,.45,.6,.75,.85,.92],
 xr:z=>.655-.03*ss(-1.35,-1.66,z)-.015*ss(.5,.92,z),
 bands:[[-.07,.03,'b'],[-1.06,-.98,'b'],[-1.67,-1.5,'b'],[-1.5,.88,'g']],wsW:.893,blW:.885,aCol:'BLK',cCol:'BLK',roofCol:'BLK',beltCol:'BLK',
 mir:.84,plF:.43,plR:.5,tailY:.86,tailX:.62,hoodZ:1.25,hoodTilt:.22,
 details(c){const {C,body,lampB,headB,ribbon,patch,K,sym,onEnd}=c;
  // 前：一條全寬細燈線（上）＋角落短燈線（下），都在黑色玻璃帶裡
  // 前：一條全寬細燈線直接嵌在車身色上（中間不加黑色面板），兩端各一塊小黑色燈罩，裡面再多一條短燈線
  ribbon(headB,1,.735,.753,onEnd(0,.11),.007,C.WHT);
  ribbon(body,1,.684,.762,onEnd(.36,.12),.003,C.BLK);ribbon(headB,1,.695,.706,onEnd(.39,.1),.007,C.WHT);
  patch(body,1,...sym(y=>lerp(.46,.42,(y-.3)/.2)),.3,.5,.004,C.DARK,2);                                        // 下方進氣（電池冷卻）
  patch(body,1,K(-.5),K(.5),.27,.31,.006,C.SIL,1);
  // 後：全寬黑帶＋上長下短兩條紅色細燈線
  ribbon(body,-1,.832,.9,onEnd(0,.08),.003,C.BLK);ribbon(lampB,-1,.872,.885,onEnd(.12,.07),.007,LED);ribbon(lampB,-1,.846,.856,onEnd(.42,.06),.007,LED);
  CARX.rear(c,.6,.3,.37,.39,.41,.59);CARX.spoiler(c,-1.50,-1.66,1.12);}};

/* ===================== 螢 HOTARU 乙：小型規格水滴一筆畫 ===================== */
SPECS.hotaru_b={wid:1.62,ht:1.58,ZF:1.80,ZR:-1.89,axF:1.30,axR:-1.40,rW:.31,arR:.37,trk:.70,tw:.185,H0:.81,flushH:1,
 cF:[.5,.24],cR:[.3,.15],sh:[.94,.97],top:[.42,.76,.89],xbF:.88,
 sill:z=>.31+.03*ss(-1.6,-1.89,z)+.035*ss(1.5,1.8,z),yF:.15,
 belt:z=>z>.85?.93-.19*Math.pow((z-.85)/.95,1.35):.93+.03*ss(-.4,-1.7,z),
 warp:(y,z)=>{let d=0;if(z>1.2){const t=ss(1.2,1.8,z);d-=t*(.2*Math.pow(cl((y-.45)/.3,0,1),1.3)+.06*cl((.3-y)/.12,0,1));}
  if(z<-1.6){const t=ss(-1.6,-1.89,z);d+=t*(.04*cl((.45-y)/.15,0,1)-.02*cl((y-.85)/.15,0,1));}return d;},
 SIDE:[[.82,.995],[.6,1],[.42,.97]],cladY:CARX.arch(1.3,-1.4,.31,.37,.34,.025),cladCol:'DARK',cy:.66,darkF:.33,darkR:.36,
 doorZ:[.82,-.2,-1.1],rail:null,zx:[1.5,1.65,-1.7],
 zRf:.1,zRr:-1.0,yRoof:CARX.roof(.85,.96,.1,1.555,-1.0,1.52,-1.86,1.0,1.2,1.5,.02),
 gz:[-1.86,-1.85,-1.83,-1.79,-1.73,-1.65,-1.55,-1.4,-1.2,-1.0,-.6,-.2,.1,.25,.4,.55,.7,.85],
 xr:z=>.64-.08*ss(-1.0,-1.86,z)-.04*ss(.3,.85,z),
 bands:[[-.25,-.15,'b'],[-1.1,-1.03,'b'],[-1.5,.8,'g']],wsW:.893,blW:.885,aCol:'PAINT',cCol:'PAINT',roofCol:'PAINT',beltCol:'BLK',
 mir:.74,mirY:-.01,plF:.42,plR:.52,tailY:.86,tailX:.68,hoodZ:1.2,hoodTilt:.25,
 details(c){const {C,body,lampB,headB,ribbon,patch,K,sym,onEnd}=c;
  ribbon(body,1,.652,.73,onEnd(.2,.17),.003,C.BLK);
  ribbon(headB,1,.7,.715,onEnd(.22,.16),.007,C.WHT);ribbon(headB,1,.664,.676,onEnd(.44,.13),.007,C.WHT);
  patch(body,1,...sym(y=>lerp(.5,.44,(y-.3)/.2)),.3,.5,.004,C.DARK,2);patch(body,1,K(-.56),K(.56),.27,.31,.006,C.SIL,1);
  ribbon(body,-1,.835,.898,onEnd(.22,.13),.003,C.BLK);ribbon(lampB,-1,.872,.886,onEnd(.25,.12),.007,LED);ribbon(lampB,-1,.846,.857,onEnd(.46,.1),.007,LED);
  CARX.rear(c,.66,.3,.38,.4,.43,.61);
  {const y=c.crY(0,-1.02);const hm=new THREE.BoxGeometry(.32,.016,.012);hm.translate(0,y-.014,-1.03);lampB.geo(hm,C.WHT);}}};

/* ===================== 白峰 SHIRAMINE 甲：方正稜線跨界休旅 ===================== */
SPECS.shira_a={wid:1.84,ht:1.70,ZF:2.18,ZR:-2.22,axF:1.36,axR:-1.34,rW:.365,arR:.44,trk:.79,tw:.23,H0:.92,flushH:1,
 cF:[.5,.2],cR:[.32,.14],sh:[.93,.96],top:[.42,.75,.88],xbF:.87,
 sill:z=>.46+.04*ss(-1.95,-2.22,z)+.05*ss(1.85,2.18,z),yF:.21,
 belt:z=>z>1.3?1.12-.12*Math.pow((z-1.3)/.88,1.25):1.12+.03*ss(.2,-1.6,z),
 warp:(y,z)=>{let d=0;if(z>1.8){const t=ss(1.8,2.18,z);d-=t*(.08*Math.pow(cl((y-.85)/.2,0,1),1.5)+.07*cl((.52-y)/.15,0,1));}
  if(z<-1.95){const t=ss(-1.95,-2.22,z);d+=t*(.05*cl((.62-y)/.2,0,1)+.02*cl((y-1.05)/.2,0,1));}return d;},
 SIDE:[[1.0,.985],[.9,1],[.76,.998],[.64,.98]],cladY:CARX.arch(1.36,-1.34,.365,.44,.56,.09),cladCol:'DARK',cy:.84,darkF:.58,darkR:.6,
 doorZ:[1.3,.1,-1.0],rail:null,zx:[-1.95,-2.1,1.85,2.0],
 zRf:.5,zRr:-1.95,yRoof:CARX.roof(1.3,1.19,.5,1.678,-1.95,1.665,-2.16,1.2,1.3,2.6,.006),
 gz:[-2.16,-2.13,-2.08,-2.02,-1.95,-1.6,-1.2,-.6,-.1,.5,.7,.9,1.1,1.3],
 xr:z=>.72-.05*ss(-1.7,-2.17,z)-.02*ss(.6,1.12,z),
 bands:[[.03,.13,'b'],[-1.08,-1.0,'b'],[-1.95,-1.7,'p'],[-1.7,1.25,'g']],wsW:.893,blW:.885,aCol:'PAINT',cCol:'PAINT',roofCol:'PAINT',beltCol:'BLK',
 mir:1.17,plF:.52,plR:.76,tailY:1.04,tailX:.76,hoodZ:1.7,hoodTilt:.12,
 details(c){const {C,body,lampB,headB,ribbon,patch,K,sym,onEnd}=c;
  ribbon(body,1,.924,.962,onEnd(0,.2),.003,C.BLK);ribbon(headB,1,.935,.949,onEnd(0,.19),.007,C.WHT);
  ribbon(body,1,.884,.924,onEnd(.46,.17),.003,C.BLK);ribbon(headB,1,.895,.907,onEnd(.5,.16),.007,C.WHT);
  patch(body,1,...sym(y=>lerp(.62,.52,(y-.32)/.34)),.32,.66,.004,C.DARK,3);                                  // 下方進氣
  patch(body,1,K(-.48),K(.48),.3,.38,.007,C.SIL,1);                                                          // 護板
  for(const s of[1,-1])patch(body,1,K(s*.6),K(s*.7),.42,.6,.007,C.BLK,1);                                     // 角落導風
  ribbon(body,-1,1.018,1.07,onEnd(0,.16),.003,C.BLK);ribbon(lampB,-1,1.037,1.051,onEnd(.1,.15),.007,LED);
  ribbon(body,-1,.99,1.018,onEnd(.5,.17),.003,C.BLK);ribbon(lampB,-1,.998,1.009,onEnd(.53,.16),.007,LED);
  CARX.rear(c,.84,.36,.52,.55,.68,.85);patch(body,-1,K(-.42),K(.42),.36,.42,.006,C.SIL,1);
  CARX.rails(c,.62,.35,-1.8,.035);CARX.spoiler(c,-1.95,-2.1,1.3);}};

/* ===================== 白峰 SHIRAMINE 乙：斜背流線跨界休旅 ===================== */
SPECS.shira_b={wid:1.865,ht:1.60,ZF:2.25,ZR:-2.30,axF:1.40,axR:-1.40,rW:.37,arR:.44,trk:.8,tw:.235,H0:.932,flushH:1,
 cF:[.55,.24],cR:[.4,.18],sh:[.93,.96],top:[.4,.73,.87],xbF:.86,
 sill:z=>.44+.04*ss(-2.0,-2.3,z)+.05*ss(1.9,2.25,z),yF:.19,
 belt:z=>z>1.15?1.06-.13*Math.pow((z-1.15)/1.1,1.3):1.06+.05*ss(.0,-1.9,z),
 warp:(y,z)=>{let d=0;if(z>1.7){const t=ss(1.7,2.25,z);d-=t*(.2*Math.pow(cl((y-.62)/.3,0,1),1.4)+.06*cl((.48-y)/.15,0,1));}
  if(z<-2.0){const t=ss(-2.0,-2.3,z);d+=t*(.06*cl((.6-y)/.2,0,1)-.03*cl((y-.95)/.15,0,1));}return d;},
 SIDE:[[.94,.985],[.84,1],[.7,.997],[.6,.98]],cladY:CARX.arch(1.4,-1.4,.37,.44,.55,.07),cladCol:'DARK',cy:.8,darkF:.52,darkR:.56,
 doorZ:[1.15,-.08,-1.12],rail:null,zx:[-2.0,-2.15,1.9,2.05],
 zRf:.35,zRr:-.7,yRoof:CARX.roof(1.15,1.12,.35,1.578,-.7,1.555,-2.16,1.12,1.3,1.35,.012),
 gz:[-2.16,-2.13,-2.06,-1.96,-1.8,-1.6,-1.35,-1.05,-.7,-.3,.1,.35,.55,.75,.95,1.15],
 xr:z=>.7-.1*ss(-.8,-2.16,z)-.03*ss(.5,1.15,z),
 bands:[[-.15,-.05,'b'],[-1.2,-1.12,'b'],[-1.62,1.08,'g']],wsW:.893,blW:.885,aCol:'PAINT',cCol:'PAINT',roofCol:'PAINT',beltCol:'BLK',
 mir:1.05,plF:.5,plR:.74,tailY:1.02,tailX:.78,hoodZ:1.55,hoodTilt:.16,
 details(c){const {C,body,lampB,headB,ribbon,patch,K,sym,onEnd,crY}=c;
  ribbon(body,1,.818,.9,onEnd(.24,.23),.003,C.BLK);
  ribbon(headB,1,.866,.881,onEnd(.26,.22),.007,C.WHT);ribbon(headB,1,.831,.843,onEnd(.48,.18),.007,C.WHT);
  patch(body,1,...sym(y=>lerp(.64,.54,(y-.3)/.26)),.3,.56,.004,C.DARK,3);patch(body,1,K(-.5),K(.5),.29,.36,.007,C.SIL,1);
  ribbon(body,-1,.99,1.056,onEnd(.2,.21),.003,C.BLK);ribbon(lampB,-1,1.03,1.044,onEnd(.22,.2),.007,LED);ribbon(lampB,-1,1.003,1.014,onEnd(.45,.17),.007,LED);
  CARX.rear(c,.84,.34,.5,.53,.66,.82);patch(body,-1,K(-.44),K(.44),.34,.4,.006,C.SIL,1);
  {const y=1.11;body.geo(CM.box([0,y+.012,-2.17],[0,y-.004,-2.29],1.25,.03),C.PAINT);const hm=new THREE.BoxGeometry(.36,.012,.012);hm.translate(0,y+.01,-2.295);lampB.geo(hm,C.WHT);}   // 鴨尾＋第三煞車燈
  }};

for(const k in SPECS)CAR_SPECS[k]=SPECS[k];

/* ---------- 車內剪影（玻璃 shader）、車內（F24 家族＋各車設定）、輪框樣式 ---------- */
Object.assign(CAR_INT,{hotaru_a:[-.15,-1.0,-99,1.3,.3,-1.12],hotaru_b:[-.3,-1.15,-99,1.25,.34,-1.3],shira_a:[-.25,-1.15,-99,1.33,.39,-1.2],shira_b:[-.35,-1.2,-99,1.28,.39,-1.3]});
Object.assign(F24_CARFAM,{hotaru_a:'kei',hotaru_b:'compact',shira_a:'suv',shira_b:'suv'});
const LIGHT={top:'#e4e1da',top2:'#d9d6ce',face:'#f2f0ea',low:'#c9c5bc',trim:'#6fb3a6',door:'#e6e3dc',door2:'#b9b5ac',head:'#ebe8e1',arm:'#d2cec5',sil:'#eef0f2'};
Object.assign(F24_CARX,{
 hotaru_a:{meter:'digital',screen:'float',theme:'teal',shift:'knob',wheel:{sp:2,r:.172,t:.019,white:1},c:LIGHT,eye:.03},
 hotaru_b:{meter:'digital',screen:'float',theme:'teal',shift:'knob',wheel:{sp:2,r:.175,t:.019,white:1},c:Object.assign({},LIGHT,{trim:'#d49a6a'}),eye:0},
 shira_a:{meter:'tft',screen:'wide10',theme:'blue',wheel:{sp:3,r:.182,t:.022,silver:1},c:{top:'#2a2d31',top2:'#24272b',face:'#3b4046',low:'#202327',trim:'#7fa6c4',door:'#2c2f34',door2:'#5b6168',head:'#b9b7b0',arm:'#4a4f56',sil:'#c8d2dc'},eye:.06},
 shira_b:{meter:'tft',screen:'wide10',theme:'blue',wheel:{sp:2,r:.18,t:.022,silver:1},c:{top:'#2a2d31',top2:'#24272b',face:'#c9c3b8',low:'#202327',trim:'#b07a52',door:'#2c2f34',door2:'#b8afa2',head:'#b9b7b0',arm:'#9c9488',sil:'#d8d2c8'},eye:.04}});
Object.assign(HQ_STYLE,{hotaru_a:'disc',hotaru_b:'disc',shira_a:'blade',shira_b:'blade'});
// 新輪框樣式：disc＝平滑碟形＋6 道弧形細縫（小車）；blade＝6 組刀片輻條＋外圈黑色（休旅）
{const _d=hqWheelDraw;hqWheelDraw=function(g,style,bump){if(style!=='disc'&&style!=='blade')return _d(g,style,bump);
 _d(g,'aero',bump);const C=(col,b)=>bump?b:col;g.save();g.translate(256,256);
 const ring=(r,col,b)=>{g.fillStyle=C(col,b);g.beginPath();g.arc(0,0,r,0,7);g.fill();};
 if(style==='disc'){const gr=g.createRadialGradient(-60,-70,20,0,0,228);gr.addColorStop(0,'#f4f6f8');gr.addColorStop(1,'#a9b0b8');g.fillStyle=bump?'#e0e0e0':gr;g.beginPath();g.arc(0,0,228,0,7);g.fill();
  g.strokeStyle=C('#1b1d21','#333');g.lineWidth=13;g.lineCap='round';for(let k=0;k<6;k++){const a=k/6*Math.PI*2;g.beginPath();g.arc(0,0,150,a,a+.62);g.stroke();}
  ring(206,'rgba(0,0,0,0)','rgba(0,0,0,0)');g.strokeStyle=C('#8e959c','#aaa');g.lineWidth=4;g.beginPath();g.arc(0,0,206,0,7);g.stroke();
  ring(58,'#2b2f34','#777');ring(44,'#d9dde1','#fff');}
 else{ring(228,'#15171a','#222');
  for(let k=0;k<6;k++){g.save();g.rotate(k/6*Math.PI*2);g.fillStyle=C('#c9ced3','#fff');g.beginPath();g.moveTo(-16,-58);g.lineTo(16,-58);g.lineTo(46,-212);g.lineTo(6,-222);g.closePath();g.fill();
   g.fillStyle=C('#4a5057','#888');g.beginPath();g.moveTo(16,-58);g.lineTo(30,-60);g.lineTo(62,-206);g.lineTo(46,-212);g.closePath();g.fill();g.restore();}
  g.strokeStyle=C('#2a2e33','#555');g.lineWidth=16;g.beginPath();g.arc(0,0,214,0,7);g.stroke();
  ring(62,'#30353a','#888');ring(48,'#c3c8cd','#eee');}
 g.restore();};}

/* ---------- 高畫質零件：這四台的頭燈／尾燈是細燈條，不套用原本 HQ 的「燈殼變灰＋投射鏡片」處理，保留原本的亮燈條 ---------- */
{const _b=hqBuildParts;hqBuildParts=function(type,P){if(!SPECS[type])return _b(type,P);
 const empty=()=>{const g=new THREE.BufferGeometry();for(const k of['position','normal','color'])g.setAttribute(k,new THREE.Float32BufferAttribute([],3));return g;};
 const Q=Object.assign({},P,{head:empty(),lamp:empty()});const R=_b(type,Q);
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
{const _bk=carBake;carBake=function(P,type){if(SPECS[type]&&!P.__cap){P.__cap=1;capRemesh(P,SPECS[type]);}return _bk(P,type);};}

/* ---------- 選車資料（物理參數照同級車；原點在重心下方，所以 a、b 就是到前後軸的距離） ---------- */
const G={
 hotaru_a:{n:'螢 HOTARU 甲（未來輕型電動車）',seats:4,lay:'ff',d:'前驅／電動四驅',m:1050,Iz:1450,a:1.22,b:1.29,h:.58,Fmax:3200,P:47000,grp:[2],note:'窄巷好鑽的輕型電動車：車很輕，雪地側風和煞車距離要多留。'},
 hotaru_b:{n:'螢 HOTARU 乙（未來小型電動車）',seats:5,lay:'ff',d:'前驅／電動四驅',m:1280,Iz:1800,a:1.30,b:1.40,h:.54,Fmax:4000,P:80000,grp:[2],note:'小家庭用的小型電動車：重心低、好停，起步扭力大，雪地要輕踩。'},
 shira_a:{n:'白峰 SHIRAMINE 甲（未來電動休旅）',seats:5,lay:'awd',d:'電動四驅',m:1950,Iz:3100,a:1.36,b:1.34,h:.58,Fmax:5400,P:120000,grp:[2,'h'],note:'雪國用的電動四驅休旅：離地高、起步穩，但車重，一樣煞不短。'},
 shira_b:{n:'白峰 SHIRAMINE 乙（未來電動休旅）',seats:5,lay:'awd',d:'電動四驅',m:1990,Iz:3250,a:1.40,b:1.40,h:.55,Fmax:5500,P:125000,grp:[2,'h'],note:'斜背電動四驅休旅：重心低、高速穩定，車尾視野比較小。'}};
for(const k in G){GCARS[k]=G[k];const g=G[k];CARS[k]={m:g.m,Iz:g.Iz,a:g.a,b:g.b,h:g.h,Fmax:g.Fmax,P:g.P};CAR_DESC[k]=g.n+'：'+g.note;}

/* ---------- 造型圖用的車色（未來感色票；遊戲裡要用時再併進 CAR_COLORS） ---------- */
const COL=[
 {k:'m_snow',n:'雪見白',hex:0xeeede7,css:'#eeede7',flop:.95,pearl:0x2a2a3a,coat:.8},
 {k:'m_leaf',n:'若草綠',hex:0x8db39a,css:'#8db39a',flop:.6,pearl:0x0a1a10,coat:.85},
 {k:'m_sakura',n:'薄櫻',hex:0xd8b4ae,css:'#d8b4ae',flop:.7,pearl:0x2a1010,coat:.85},
 {k:'m_mist',n:'霧藍灰',hex:0x7b8e9f,css:'#7b8e9f',flop:.5,pearl:0x08101c,coat:.85},
 {k:'m_peak',n:'白峰白',hex:0xe6e9ea,css:'#e6e9ea',flop:.9,pearl:0x10202a,coat:.85},
 {k:'m_glacier',n:'冰河藍',hex:0x5d7e95,css:'#5d7e95',flop:.45,pearl:0x041020,coat:.9},
 {k:'m_forest',n:'深林綠',hex:0x2e483d,css:'#2e483d',flop:.5,pearl:0x02100a,coat:.9},
 {k:'m_copper',n:'夕燒銅',hex:0x8b4c33,css:'#8b4c33',flop:.45,pearl:0x200800,coat:.9}];
for(const c of COL)if(!CAR_COLORS.some(x=>x.k===c.k))CAR_COLORS.push(c);
/* ---------- 高畫質車內（未來車款專用）：原本 HQ 車內是所有車共用一套，這四台換成自己的
   細長儀表板、跨到中間的長條螢幕（左邊導航、右邊儀表）、一條氛圍燈、兩輻方向盤；導航畫面沿用遊戲的車內導航貼圖 ---------- */
const CKT={hotaru:{top:'#d6d2c8',top2:'#cbc6bb',face:'#e9e7e1',low:'#b4afa5',door:'#dedbd4',door2:'#c4bfb5',pil:'#d9d5cc',acc:'#4fd1b4',rim:'#34363a',sp:'#e2e0da'},
 shira:{top:'#2a2d32',top2:'#24272b',face:'#3a3f46',low:'#1d1f23',door:'#2c2f34',door2:'#4b5057',pil:'#5d5a55',acc:'#f0a060',rim:'#1c1d20',sp:'#8d939a'}};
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
 const w=new CM.Buf();const rg=new THREE.TorusGeometry(.185,.02,12,48);rg.scale(1,.86,1);w.geo(rg,c.rim);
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
window.__cars13={SPECS:Object.keys(SPECS),COL};
})();
