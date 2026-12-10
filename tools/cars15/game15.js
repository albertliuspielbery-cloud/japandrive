/* ===== [1.5-CARS] 1.5 新車：小型電動車（ev15）、敞篷小跑車（rs15，停車時可以開關車頂） =====
   使用者核准設計預覽（tools/cars15/models.js 是設計稿；這一段是放進遊戲的版本，原始碼 tools/cars15/game15.js，用 tools/cars15/inject.py 放進來）。
   星光工作室原創造型，不仿任何真實品牌車款，車上沒有標誌。一般租車車款，不用完整版。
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
for(const k in SPECS)CAR_SPECS[k]=SPECS[k];
// 透過玻璃看到的座椅剪影：[前排 z, 第二排 z, 第三排 z, 頭枕 y, 頭枕 x, 後方深色玻璃 z]
Object.assign(CAR_INT,{ev15:[-.4,-1.25,-99,1.22,.36,-.1],rs15:[-.69,-99,-99,1.02,.36,-1.03],rs15o:[-.69,-99,-99,1.02,.36,-1.03]});
Object.assign(HQ_STYLE,{ev15:'aero',rs15:'multi',rs15o:'multi'});
Object.assign(F24_CARFAM,{ev15:'compact',rs15:'hybrid',rs15o:'hybrid'});
// 標準畫質的車內（v24 家族）：電動車淺灰＋湖水藍、數位儀表；小跑車黑＋鞍棕、雙圓錶（車頂內襯色只給這台用，車頂開時用它挑出要跳過的零件）
Object.assign(F24_CARX,{ev15:{meter:'digital',theme:'teal',wheel:{sp:2,r:.178,t:.02},screen:'float',
  c:{top:'#5d6266',top2:'#53585c',face:'#d9dcd8',low:'#3a3d40',trim:'#6fb3c8',door:'#cfd2ce',door2:'#8fb8c4',head:'#e2e3df',arm:'#b9bdb9',sil:'#cfd6da'}},
 rs15:{meter:'sport',theme:'amber',wheel:{sp:3,r:.17,t:.026,silver:1},screen:'small',
  c:{top:'#1b1c1e',top2:'#161719',face:'#222326',low:'#1a1b1d',trim:'#8a5a3a',door:'#232427',door2:'#8a5a3a',head:'#191a1c',arm:'#6e4a32',sil:'#b8bcc2'}}});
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
const C15_PAL={ev15:['e15_ice','e15_sage','e15_sand','pearl','silver','black','gray','blue'],rs15:['red','r15_sea','r15_forest','r15_cream','pearl','silver','black','gray']};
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
  note:'兩人座後驅敞篷車：很輕、座位低；雨天和雪地油門太大車尾會甩出去。停車時可以開關車頂。'}};
for(const k in G15){const g=G15[k];GCARS[k]=g;CARS[k]={m:g.m,Iz:g.Iz,a:g.a,b:g.b,h:g.h,Fmax:g.Fmax,P:g.P};CAR_DESC[k]=g.n+'：'+g.note;TMASS[k]=g.m;}
{const i=GCAR_ORDER.indexOf('prius');for(const k of['rs15','ev15'])if(!GCAR_ORDER.includes(k))GCAR_ORDER.splice(i<0?GCAR_ORDER.length:i+1,0,k);}   // 排在油電轎車後面：…prius, ev15, rs15, forester…
// 已經建好的車款格（開機時建的）補上新車卡片，位置照 GCAR_ORDER
function c15Cards(){for(const grid of document.querySelectorAll('.gm-cgrid'))for(const k of['ev15','rs15']){if(grid.querySelector('.gm-car[data-v="'+k+'"]'))continue;const G=GCARS[k],b=gameEl('button','gm-car',null,null);b.type='button';b.dataset.v=k;b.setAttribute('role','radio');
  b.innerHTML=gameCarImgTag('gm-cimg')+'<b></b><span class="gm-cmeta"></span><span class="gm-cnote"></span>';b.querySelector('b').textContent=G.n;b.querySelector('.gm-cmeta').textContent=G.seats+' 人座 · '+G.d;b.querySelector('.gm-cnote').textContent=G.note;
  const im=b.querySelector('img');if(im)im.src=gameCarImg(k);b.addEventListener('click',()=>gameSelectCar(k));
  const prev=GCAR_ORDER[GCAR_ORDER.indexOf(k)-1],pc=prev&&grid.querySelector('.gm-car[data-v="'+prev+'"]');if(pc)pc.after(b);else grid.appendChild(b);}}
/* ---------- 驅動：這兩台沒有四驅（選了自動改兩驅；換回別台再還原原本的四驅） ---------- */
const C15_NO4={ev15:1,rs15:1};
function c15DriveFix(k){try{if(C15_NO4[k]){if(settings.drive==='4wd'){settings.drive='ff';C15.was4=true;try{localStorage.setItem('snowdojo.c15was4','1');}catch(e){}persist();}}
 else if(C15.was4){C15.was4=false;try{localStorage.removeItem('snowdojo.c15was4');}catch(e){}if(settings.drive!=='4wd'){settings.drive='4wd';persist();}}}catch(e){c15Log(e,'drive');}}
{const _ds=gameDriveSplit;gameDriveSplit=function(fourWD,kmh){return _ds(C15_NO4[VEH.type]?false:fourWD,kmh);};}
function c15DriveBtns(){const no4=!!C15_NO4[settings.car];document.querySelectorAll('[data-set="drive"] [data-v="4wd"],.u26-onoff[data-k="drive"] [data-v="4wd"]').forEach(b=>{if(b.hidden!==no4)b.hidden=no4;});}   // 原本的程式不會藏四驅鈕
{const _dl=gameDriveLabel;gameDriveLabel=function(){_dl();try{c15DriveBtns();const seg=document.querySelector('[data-set="drive"]'),p=seg&&seg.parentNode.querySelector('p');
  if(p&&settings.car==='ev15')p.textContent='這台是前輪馬達的電動車（只有前驅）：起步扭力大，雪地油門要輕；放開油門會明顯減速。';
  else if(p&&settings.car==='rs15')p.textContent='這台只有後驅（沒有四驅）：雪地、雨天起步和彎中油門要很輕，車尾容易甩出去。';}catch(e){c15Log(e,'drive label');}};}
{const _ps=u26PickSync;u26PickSync=function(){const r=_ps.apply(this,arguments);try{c15DriveBtns();}catch(e){}return r;};}
// 行前說明的後驅提醒：原本是 10 人座廂型車的句子，小跑車換成自己的
const R15_NOTE='你選的是後驅的敞篷小跑車（沒有四驅）：雪地、雨天起步和彎中油門要很輕，車尾容易甩出去。';
function c15BriefNote(){const n=$('brNote');if(!n)return;const t=n.textContent;if(VEH.type==='rs15'){if(t.indexOf(GFR_NOTE)>=0)n.textContent=t.split(GFR_NOTE).join(R15_NOTE);}else if(t.indexOf(R15_NOTE)>=0)n.textContent=t.split(R15_NOTE).join(GFR_NOTE);}
{const _ob=openBrief;openBrief=function(i){const r=_ob.apply(this,arguments);try{c15BriefNote();}catch(e){}return r;};}
{const _bf=gameBriefFrNote;gameBriefFrNote=function(){try{const n=$('brNote');if(n&&n.textContent.indexOf(R15_NOTE)>=0)n.textContent=n.textContent.split(R15_NOTE).join(GFR_NOTE);}catch(e){}_bf.apply(this,arguments);try{c15BriefNote();}catch(e){}};}

/* ---------- 選車 ---------- */
{const _s=gameSelectCar;gameSelectCar=function(k){const col=settings.carColor;const r=_s.apply(this,arguments);
  try{if(settings.car!==k)return r;c15DriveFix(k);const p=C15_PAL[k];
   if(p){const want=p.includes(col)?col:p[0];if(settings.carColor!==want){settings.carColor=want;persist();try{setPlayerPaint();}catch(e){}}}
   c15CswSync();c15SwSync();try{uxPickSync();}catch(e){}try{gameDriveLabel();}catch(e){}}catch(e){c15Log(e,'select');}return r;};}
{const _us=uxPickSync;uxPickSync=function(){const r=_us.apply(this,arguments);try{c15SwSync();}catch(e){}return r;};}
{const _cs=gameCarsSync;gameCarsSync=function(){try{c15Cards();}catch(e){c15Log(e,'cards');}const r=_cs.apply(this,arguments);try{c15CswSync();c15SwSync();c15DriveBtns();}catch(e){c15Log(e,'sync');}return r;};}

/* ---------- 物理：電動車的動能回收、電量 ---------- */
const BAT_KWH=55;
function c15Winter(){try{return L&&L.season?L.season==='winter':settings.season==='winter';}catch(e){return false;}}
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
function c15CkReset(){try{const C=HQC.ck;if(C&&C.k14type==='rs15'){if(VCK.wipers&&CK14.wipG0)VCK.wipers.geometry=CK14.wipG0;ck14Dispose(C);HQC.ck=null;try{hqCockpitSync();}catch(e){}}}catch(e){c15Log(e,'ck reset');}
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
Object.assign(G24_CARSND,{ev15:'hybrid',rs15:'hatch',rs15o:'hatch'});
Object.assign(G24_CARX,{ev15:{pa:[1,1,1,1],po:[0,0,0,0],pw:.3,pd:1.1,vK:20,tK:3000,max:5200,idle:980,jit:.01,ins:.5,nF:1200,nQ:1,nA:.001,nD:.5,evP:.8,pitch:1,saw:.3,sin:.5,sub:.2,bright:.8,q:.8,exh:.8},
 // 小跑車：四缸自然進氣；輕油門像 CVT 平順，重踩油門（>60%）有段變速、轉速拉到 7,000 轉以上
 rs15:{cvt:1,step:1,pa:[1,.95,.98,.94],po:[0,.01,-.01,.01],pw:.2,pd:.7,vK:60,tK:2600,gv:[0,8,14,20,26,33,99],gs:4300,sh:.16,max:7500,idle:850,jit:.012,ins:.12,nF:2600,nQ:1.6,nA:.004,nD:.45,pitch:1.06,saw:.55,sin:.28,sub:.22,bright:1.35,q:1.4,exh:1.4,drive:.3,lump:.03}});
G24_CARX.rs15o=Object.assign({},G24_CARX.rs15,{ins:0,exh:1.75,bright:1.45});   // 車頂開：沒有隔音、排氣更大
Object.assign(G24_VOX,{ev15:{f1:650,f2:1600,q1:2.4,q2:2.4,h1:2.4,h2:.6,loud:1.1},rs15:{f1:650,f2:1900,q1:2.4,q2:3,h1:3.2,h2:1.4,loud:1.15},rs15o:{f1:650,f2:1900,q1:2.4,q2:3,h1:3.2,h2:1.4,loud:1.5}});
{const _g=g24Snd;g24Snd=function(){if(VEH.type==='rs15'&&C15.open){VEH.type='rs15o';try{return _g.apply(this,arguments);}finally{VEH.type='rs15';}}return _g.apply(this,arguments);};}
// 接近通報音（電動車，車外 20 km/h 以下）：三角波＋大三度正弦 → 帶通 → 引擎匯流排後段（s13ed，引擎聲關掉時也聽得到）
function c15AvasBuild(ctx,P){if(P.c15a)return P.c15a;const o1=ctx.createOscillator(),o2=ctx.createOscillator(),g=ctx.createGain(),g2=ctx.createGain(),bp=ctx.createBiquadFilter();
 o1.type='triangle';o2.type='sine';bp.type='bandpass';bp.frequency.value=900;bp.Q.value=.9;g.gain.value=0;g2.gain.value=.6;
 o1.connect(g);o2.connect(g2);g2.connect(g);g.connect(bp);bp.connect(P.s13ed||P.eg);o1.start();o2.start();return P.c15a={o1,o2,g,bp};}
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
  // 小跑車車頂開：風切變大（車內不再壓低）
  if(VEH.type==='rs15'&&C15.open&&run&&P.wg){const R=S13_ROAD[s13Key(c)]||S13_ROAD.snow,sp=clamp(v/16.7,0,2.4),sx=clamp(sp,0,1),hv=(typeof VISW!=='undefined'&&VISW.heavy)?1:0,wk=whiteK();
   set(P.wg.gain,((.12*Math.pow(sp,2.6)*R.w*2.4+.025*sx)*S13_AMB.w+(hv*.12+wk*.12)*S13_AMB.wx*1.4)*pz,.3);}
 }catch(e){c15Log(e,'snd');}};}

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

/* ---------- 出發：電量、驅動、教練提醒 ---------- */
{const _sr=startRun;startRun=function(){try{c15DriveFix(settings.car);}catch(e){}
  const r=_sr.apply(this,arguments);
  try{C15.said={};C15.win=c15Winter();C15.bat=82;C15.regen=0;const lv=LEVELS[levelIdx];
   if(state==='run'&&!tut&&lv&&!lv.quiz){let tip=null,kind='info';
    if(VEH.type==='ev15'){const T=['電動車：放開油門就會明顯減速（動能回收），跟車、下坡提早鬆油門；B 檔回收更強'];
     if(C15.win)T.push('冬天開暖氣、低溫，電量掉得快：續航比夏天少約 3～4 成，出發前先看電量');
     T.push('電動車很安靜：低速有接近通報音，但行人、腳踏車還是可能沒注意到你');tip=T[C15.tipN++%T.length];}
    else if(VEH.type==='rs15'){if(C15.open&&c15Rain()){tip='下雨了：找安全的地方停車，把車頂關上';kind='warn';C15.said.rain=1;}
     else if(C15.win){tip='後驅小跑車：雪地起步、彎中油門要非常輕，車尾容易甩出去';kind='warn';}
     else{const T=['座位很低：跟大車要拉開車距，才看得到前方和紅綠燈',document.getElementById('app').classList.contains('touch-mode')?'停車時可以在「⋯」開關車頂':'停車時按 T 可以開關車頂'];tip=T[C15.rsTipN++%T.length];}}
    if(tip)coach(tip,kind,3.4,2);}}catch(e){c15Log(e,'start');}
  return r;};}

/* ---------- 大補帖：加油（電動車充電）、冬季規制（後驅車） ---------- */
try{const ch=t=>BOOK.find(c=>c[0]===t);const f=ch('停車與加油')||ch('加油'),w=ch('冬季規制');
 const evT='租<b>電動車</b>：日本的快充多是 <b>CHAdeMO</b>（高速公路休息站、道の駅、便利商店、加油站都有），租車會附<b>充電卡</b>；快充一次多半限 <b>30 分鐘</b>、充到約 80%。冬天開暖氣續航會少 3～4 成，電量剩一半就開始找充電站。';
 const rwT='<b>後驅</b>的車（敞篷小跑車、部分廂型車）在雪地最容易打滑：起步、彎中油門要很輕，鬆油門、下坡時車尾也會滑。冬天要租敞篷車，先確認有沒有雪胎。';
 if(f&&!f[1].includes(evT))f[1].push(evT);if(w&&!w[1].includes(rwT))w[1].push(rwT);}catch(e){c15Log(e,'book');}

/* ---------- 開機時：存檔裡的新車／新車色（原本的檢查在這段之前，那時還不認得） ---------- */
try{const s0=JSON.parse(localStorage.getItem('snowdojo.settings')||'null');if(s0){let ch=false;
  if(G15[s0.car]&&settings.car!==s0.car){settings.car=s0.car;ch=true;}
  const p=C15_PAL[settings.car];if(p){const want=p.includes(s0.carColor)?s0.carColor:p.includes(settings.carColor)?settings.carColor:p[0];if(settings.carColor!==want){settings.carColor=want;ch=true;}}
  if(ch){applyCar(settings.car);try{ensurePlayerCar();}catch(e){}try{setPlayerPaint();}catch(e){}}}}catch(e){c15Log(e,'restore');}
try{c15HudInit();c15Cards();gameCarsSync();}catch(e){}
try{if(window.__dojo)window.__dojo.c15={C15,G15,C15_PAL,c15Range,c15RoofSet,c15RoofToggle,c15Winter,R15_NOTE};}catch(e){}
})();
