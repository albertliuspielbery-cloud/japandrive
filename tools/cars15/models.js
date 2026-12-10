// [1.5-CARS] 1.5 新車造型原型（設計預覽用，還沒放進遊戲）
// 星光工作室 Starlight Studio 原創造型，不仿任何真實品牌車款，車上沒有標誌。
// 這個檔案在遊戲的 IIFE 裡用 eval 執行（tools/cars15/render.js 透過 window.__ev），可以直接用 CAR_SPECS、CM、CARX、buildCarGen 等；
// 使用者核准後，正式版搬到 index.html 檔尾的 [1.5-CARS] 段落（同樣是「包一層」的寫法，不改原本函式內容）。
//   ev15   小型電動車：小型純電跨界掀背（前馬達前驅），平滑車鼻沒有水箱罩、兩端細燈眉、黑色車頂、右後葉子板充電口
//   rs15   敞篷小跑車（車頂關）：兩人座前置後驅，長車頭短車尾、黑色軟頂、小後窗
//   rs15o  敞篷小跑車（車頂開）：同一台，軟頂收在座椅後面，看得到座椅、方向盤、防滾架
// 10 人座高頂廂型車：遊戲已經有（hiace「10 人座廂型車」，5.38 × 1.88 × 2.285 m），這裡不另做模型。
(function(){
const {ss,cl}=CM;
const SPECS={};

/* ---------- 造型輔助（同 tools/cars13/models.js）：照 buildCarGen 的側面輪廓算車身表面 x ---------- */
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
  // 車頭：電動車不需要大水箱罩 → 平滑的車身色車鼻；兩端細長燈眉往側面包，中間一條不發光的暗色細線把兩盞燈連起來
  ribbon(body,1,.70,.79,onEnd(.36,.3),.003,C.BLK);ribbon(headB,1,.725,.765,onEnd(.38,.28),.007,C.WHT);
  patch(body,1,K(-.38),K(.38),.728,.762,.004,C.BLK,1);   // 黑色亮面飾帶
  // 下巴：小進氣口（只冷卻電池和空調）＋兩側直立的暗色導風槽
  patch(body,1,...sym(y=>lerp(.42,.36,(y-.27)/.14)),.27,.41,.004,C.DARK,2);
  for(const s of[1,-1])patch(body,1,K(s*.58),K(s*.66),.3,.5,.005,C.DARK,2);
  // 車尾：兩端橫向尾燈（往側面包）＋中間黑色亮面飾板；下保桿、車牌凹槽、反光片、尾翼
  ribbon(body,-1,.94,1.03,onEnd(.42,.2),.003,C.BLK);ribbon(lampB,-1,.955,1.015,onEnd(.44,.18),.007,C.WHT);
  patch(body,-1,K(-.44),K(.44),.952,1.018,.004,C.BLK,1);
  CARX.rear(c,.64,.34,.47,.5,.64,.84);CARX.spoiler(c,-1.52,-1.66,1.1);
  // 右後葉子板的充電口蓋（CHAdeMO 快充＋一般充電；日本快充多在車身側面）：細縫＋蓋子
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
 c13:1,   // 借用 [1.3-CARS] 的 buildCarGen 包層：S.sculpt 平滑位移（翼子板比引擎蓋高、後輪肌肉）
 details(c){const {C,body,lampB,headB,ribbon,patch,K,sym,onEnd,faceZ}=c;
  // 車頭：低矮圓潤的車鼻；兩盞橫向膠囊形頭燈分在兩端，中間是一條寬而薄的下進氣口（沒有水箱罩、沒有標誌）
  ribbon(body,1,.56,.65,onEnd(.44,.34),.003,C.BLK);ribbon(headB,1,.578,.632,onEnd(.46,.32),.007,C.WHT);
  patch(body,1,K(-.5),K(.5),.29,.39,.004,C.DARK,1);patch(body,1,K(-.46),K(.46),.305,.375,.006,CM.lin(0x08090a),1);
  // 車尾：兩端橫向尾燈（往側面包）、下保桿暗色、車牌凹槽、雙出排氣管
  ribbon(body,-1,.64,.73,onEnd(.44,.16),.003,C.BLK);ribbon(lampB,-1,.655,.715,onEnd(.46,.14),.007,C.WHT);
  CARX.rear(c,.62,.24,.33,.36,.41,.59);
  for(const s of[1,-1])body.geo(CM.T(new THREE.CylinderGeometry(.034,.034,.09,16),s*.42,.22,faceZ(.22,-1)+.01,Math.PI/2,0,0),C.CHR);
  // 車身側面：從前輪後方往後延伸的一條淺凹線（光影）
 }};
// 平滑位移：引擎蓋中間比兩側翼子板低（前輪上方的翼子板稜線看得出來）、後輪上方往外鼓
RS.sculpt=(x,y,z,o)=>{o[0]=o[1]=o[2]=0;const ax=Math.abs(x)/RS.H0;
 if(z>.5){const yb=RS.belt(z),ty=ss(yb-.07,yb-.012,y),vx=1-ss(.32,.74,ax),tz=ss(.5,.85,z)*(1-ss(1.6,1.88,z)*.6);o[1]=-.034*vx*ty*tz;}
 const d=z-RS.axR,g=Math.abs(d)<.62?.03*Math.pow(Math.cos(Math.PI*d/1.24),2)*ss(.22,.4,y)*(1-ss(.78,.86,y)):0;if(g)o[0]=x*g;};
SPECS.rs15=RS;

// 車頂開：沒有車頂與側窗（gz 只留擋風玻璃前緣一小段），擋風玻璃、A 柱、座艙另外畫
const OPEN_IN=CM.lin(0x141518),SEAT=CM.lin(0x6e4a32),SEAT2=CM.lin(0x2a2b2e),HOOP=CM.lin(0x2c2e32),TOPF=CM.lin(0x111214);
SPECS.rs15o=Object.assign({},RS,{gz:[.43,.45],zRf:.6,zRr:.59,bands:[],
 details(c){RS.details(c);const {C,body,glassB}=c,S=SPECS.rs15o,bt=S.belt;
  const crown=x=>.03*(1-(x/.79)**2);
  // 座艙開口：深色內裝（沿車身頂面的弧度貼一層）
  const Z0=-1.12,Z1=.31,X=.64,NZ=14,NX=8,yA=(x,z)=>bt(z)+Math.max(crown(x),0)+.006;
  for(let i=0;i<NZ;i++)for(let j=0;j<NX;j++){const za=lerp(Z0,Z1,i/NZ),zb=lerp(Z0,Z1,(i+1)/NZ),xa=lerp(-X,X,j/NX),xb=lerp(-X,X,(j+1)/NX);
   body.quad([xa,yA(xa,za),za],[xb,yA(xb,za),za],[xa,yA(xa,zb),zb],[xb,yA(xb,zb),zb],OPEN_IN,[0,1,0]);}
  // 車門上緣的軟墊（深色細條）
  for(const s of[1,-1])body.geo(CM.box([s*(X+.02),yA(X,Z1)+.006,Z1],[s*(X+.02),yA(X,Z0)+.006,Z0],.05,.018),SEAT2);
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
  // 座椅（鞍棕色皮革）：椅背微後傾，頭枕一體
  for(const x of[-.36,.36]){body.geo(CM.T(new THREE.BoxGeometry(.48,.52,.11),x,.86,-.74,-.22,0,0),SEAT);
   body.geo(CM.T(new THREE.CylinderGeometry(.13,.13,.11,16,1,false,0,Math.PI),x,1.112,-.797,-.22,Math.PI/2,Math.PI/2),SEAT);
   body.geo(CM.T(new THREE.BoxGeometry(.4,.06,.07),x,.97,-.67,-.22,0,0),SEAT2);
   // 防滾架（座椅後方）
   body.geo(CM.T(new THREE.TorusGeometry(.17,.022,8,20,Math.PI),x,bt(-.95)+.1,-.95),HOOP);}
  // 收起來的軟頂：座椅後方一塊黑色布料
  body.geo(CM.T(new THREE.SphereGeometry(1,20,8,0,Math.PI*2,0,Math.PI/2),0,bt(-1.08)+.015,-1.08,0,0,0,.62,.075,.13),TOPF);
 }});
// 敞篷版的車內剪影（透過玻璃看到的座椅）：沿用 [前排 z, 第二排 z, 第三排 z, 頭枕 y, 頭枕 x, 後方深色玻璃 z]
Object.assign(CAR_INT,{ev15:[-.4,-1.25,-99,1.22,.36,-.1],rs15:[-.69,-99,-99,1.02,.36,-1.03],rs15o:[-.69,-99,-99,1.02,.36,-1.03]});
Object.assign(HQ_STYLE,{ev15:'aero',rs15:'multi',rs15o:'multi'});
Object.assign(F24_CARFAM,{ev15:'compact',rs15:'hybrid',rs15o:'hybrid'});
for(const k in SPECS)CAR_SPECS[k]=SPECS[k];
// 低車身修正：carBake 的輪拱暗化（距輪心 < 拱半徑＋6 cm、且在輪距內）會把小跑車很低的引擎蓋中間也壓暗（看起來像一塊黑三角）；
// 這幾台朝上的面（法線 y > .5）改成只套整體的上下明暗，輪拱邊緣與內側照舊
{const _bk=carBake;carBake=function(P,type){if(!SPECS[type])return _bk.apply(this,arguments);const ca=P.body.attributes.color,o=ca.array.slice();const r=_bk.apply(this,arguments);
 const pa=P.body.attributes.position,na=P.body.attributes.normal;for(let i=0;i<pa.count;i++){if(na.getY(i)<.5)continue;const k=Math.max(lerp(.6,1,ss(.12,.85,pa.getY(i))),.16);ca.setXYZ(i,o[i*3]*k,o[i*3+1]*k,o[i*3+2]*k);}
 ca.needsUpdate=true;return r;};}

/* ---------- 車色候選（只在原型；使用者選定後再定案） ---------- */
for(const c of[
 {k:'e15_ice',n:'冰河藍',hex:0x86a9b8,css:'#86a9b8',flop:.6,pearl:0x0a1a22,coat:.85},
 {k:'e15_sage',n:'霧綠',hex:0x8b9a85,css:'#8b9a85',flop:.62,pearl:0,coat:.8},
 {k:'e15_sand',n:'砂岩米',hex:0xc8bba4,css:'#c8bba4',flop:.7,pearl:0x1a140a,coat:.8},
 {k:'r15_sea',n:'海岸藍',hex:0x2a6a9a,css:'#2a6a9a',flop:.5,pearl:0x02101e,coat:.9},
 {k:'r15_forest',n:'深林綠',hex:0x1e3a2c,css:'#1e3a2c',flop:.55,pearl:0x020a04,coat:.9},
 {k:'r15_cream',n:'奶油白',hex:0xe6dcc6,css:'#e6dcc6',flop:.9,pearl:0x1a1408,coat:.85}])if(!CAR_COLORS.some(x=>x.k===c.k))CAR_COLORS.push(c);

/* ---------- 物理參數方向（只在原型頁註冊，讓選車／車內截圖跑得動；完整版再接 GCAR_ORDER、選車卡片、完整版上鎖等） ---------- */
const G15={
 ev15:{n:'小型電動車',seats:5,lay:'ff',d:'前驅（前馬達）',m:1620,Iz:2550,a:1.30,b:1.40,h:.50,Fmax:5200,P:110000,grp:[2],
  note:'純電動：放開油門會明顯減速（動能回收）、起步扭力大、很安靜；冬天電量掉得快。'},
 rs15:{n:'敞篷小跑車',seats:2,lay:'fr',d:'後驅',m:1060,Iz:1350,a:1.12,b:1.19,h:.44,Fmax:3900,P:97000,grp:[2],
  note:'兩人座後驅敞篷車：很輕、座位低；雨天和雪地油門太大車尾會甩出去。'}};
G15.rs15o=G15.rs15;
for(const k in G15){const g=G15[k];GCARS[k]=g;CARS[k]={m:g.m,Iz:g.Iz,a:g.a,b:g.b,h:g.h,Fmax:g.Fmax,P:g.P};CAR_DESC[k]=g.n+'：'+g.note;TMASS[k]=g.m;}

/* ---------- 車內（高畫質以上，[1.4-CABIN] 的 CK14_SPEC 格式） ---------- */
Object.assign(CK14_SPEC,{
 // 小型電動車：淺灰布面＋湖水藍飾條、一體長螢幕（儀表＝電量／續航／動能回收）、2 輻方向盤、旋鈕排檔、平地板
 ev15:{gB:-.27,gZ:-1.12,tY:.3,tZ:-.4,pR:.36,pL:-1.1,pw:.09,qw:.12,dY:-.28,dZ:-.68,face:-.6,fZ:-.6,lip:.03,flat:1,
  meter:'integr',wheel:{sp:2,r:.178,t:.02,pad:'oval'},wb:[-.39,-.5,-.38],scr:{k:'integr'},shift:'dial',eye:.02,
  c:{top:'#5d6266',top2:'#53585c',face:'#d9dcd8',trim:'#6fb3c8',low:'#3a3d40',pil:'#c9ccc8',head:'#e2e3df',door:'#cfd2ce',door2:'#8fb8c4',arm:'#b9bdb9',acc:'#5fd0e8'},
  mt:{top:5,face:5,low:0,pil:5},ex:['ambient','tray'],theme:'teal',ev:1},
 // 敞篷小跑車：黑色儀表板＋鞍棕色皮椅、雙圓錶（轉速錶在中間大）、3 輻小徑方向盤、圓形出風口、座位很低
 rs15:{gB:-.2,gZ:-.92,tY:.2,tZ:-.36,pR:.34,pL:-1.06,pw:.075,qw:0,dY:-.22,dZ:-.6,face:-.5,fZ:-.55,lip:.03,chunky:1,
  meter:'sport',wheel:{sp:3,r:.17,t:.026,pad:'round',sil:1,acc:'#b07a4a'},wb:[-.37,-.46,-.33],scr:{k:'inDash',w:.17,h:.095},shift:'console',eye:.08,
  c:{top:'#1b1c1e',top2:'#161719',face:'#222326',trim:'#8a5a3a',low:'#1a1b1d',pil:'#1d1e20',head:'#1a1b1c',door:'#232427',door2:'#8a5a3a',arm:'#6e4a32',acc:'#e0a060',st:'#c8925a'},
  mt:{top:1,face:1,low:0,pil:5},ex:['roundvent','stitch'],theme:'amber'}});
CK14_SPEC.rs15o=CK14_SPEC.rs15;

// 儀表畫面（原型）：電動車＝車速＋電量／續航＋功率／回收條；小跑車＝中間大轉速錶（數位車速）
{const _cl=ck14Cluster;ck14Cluster=function(g,st,o,th){const ty=HQC.ck&&HQC.ck.k14type;
 if(ty==='ev15'&&st==='integr'){const[w,h]=ck14Reg(st);g.clearRect(0,0,640,240);const bg=g.createLinearGradient(0,0,0,h);bg.addColorStop(0,'#05080b');bg.addColorStop(1,'#0c1418');g.fillStyle=bg;g.fillRect(0,0,w,h);
  g.textAlign='center';g.textBaseline='middle';const F=(wt,px)=>wt+' '+Math.round(px)+'px "Barlow Condensed",Arial,sans-serif';
  g.fillStyle='#f2f6fa';g.font=F('700',h*.42);g.fillText(String(o.kmh||0),w*.2,h*.5);g.fillStyle='#8aa0b4';g.font=F('500',h*.1);g.fillText('km/h',w*.2,h*.8);
  // 功率／回收條：中間 0，右邊 POWER、左邊 CHARGE（放開油門時往左＝動能回收）
  const bx=w*.33,bw=w*.26,by=h*.3;g.fillStyle='#16222b';g.fillRect(bx,by,bw,h*.1);g.fillStyle='#4fd6a0';g.fillRect(bx,by,bw*.3,h*.1);g.fillStyle='#5fc8ff';g.fillRect(bx+bw*.3,by,bw*.18,h*.1);
  g.fillStyle='#e8eef4';g.fillRect(bx+bw*.3-1,by-h*.03,3,h*.16);g.font=F('600',h*.075);g.fillStyle='#4fd6a0';g.fillText('CHARGE',bx+bw*.15,by+h*.2);g.fillStyle='#5fc8ff';g.fillText('POWER',bx+bw*.72,by+h*.2);
  // 電量＋續航（冬天開暖氣會變短）
  const ex=w*.33,ey=h*.58,ew=w*.13,eh=h*.15;g.strokeStyle='#cfe6f0';g.lineWidth=3;g.strokeRect(ex,ey,ew,eh);g.fillStyle='#cfe6f0';g.fillRect(ex+ew,ey+eh*.3,6,eh*.4);g.fillStyle='#5fd0e8';g.fillRect(ex+3,ey+3,(ew-6)*.62,eh-6);
  g.fillStyle='#f2f6fa';g.font=F('700',h*.13);g.textAlign='left';g.fillText('62%',ex+ew+14,ey+eh/2);g.fillStyle='#8fd4e8';g.font=F('600',h*.09);g.fillText('續航 218 km',ex,ey+eh+h*.1);g.textAlign='center';
  g.fillStyle='#16202b';g.fillRect(w*.72,h*.2,w*.22,h*.6);try{n1NavMidAt(g,w*.83,h*.5,w*.22,h);}catch(e){}
  ['P','R','N','D','B'].forEach((q,i)=>{g.fillStyle=q===o.gear?'#fff':'#4d5a68';g.font=F(q===o.gear?'800':'600',h*.08);g.fillText(q,w*.46+(i-2)*w*.035,h*.1);});
  g.fillStyle='#5fd18a';g.font=F('600',h*.08);g.fillText('READY',w*.2,h*.12);return[];}
 if((ty==='rs15'||ty==='rs15o')&&st==='sport'){const[w,h]=ck14Reg(st);g.clearRect(0,0,640,240);g.fillStyle='#050607';g.fillRect(0,0,w,h);g.textAlign='center';g.textBaseline='middle';
  const F=(wt,px)=>wt+' '+Math.round(px)+'px "Barlow Condensed",Arial,sans-serif',A0=Math.PI*.75,A1=Math.PI*2.25;
  const dial=(cx,cy,r,maxV,step,big,red,lab)=>{const rg=g.createRadialGradient(cx,cy,r*.1,cx,cy,r*1.05);rg.addColorStop(0,'#1d1e21');rg.addColorStop(1,'#09090b');g.fillStyle=rg;g.beginPath();g.arc(cx,cy,r*1.04,0,7);g.fill();
   g.strokeStyle='#b8bcc2';g.lineWidth=Math.max(3,r*.05);g.beginPath();g.arc(cx,cy,r*1.03,0,7);g.stroke();
   for(let v=0;v<=maxV+1e-6;v+=step){const a=A0+(A1-A0)*v/maxV,bg2=Math.abs(v/big-Math.round(v/big))<1e-6,r0=r*(bg2?.8:.88);g.strokeStyle=red&&v>=red?'#ff5b45':'#f0ece4';g.lineWidth=bg2?Math.max(3,r*.045):Math.max(1.5,r*.02);
    g.beginPath();g.moveTo(cx+Math.cos(a)*r0,cy+Math.sin(a)*r0);g.lineTo(cx+Math.cos(a)*r*.97,cy+Math.sin(a)*r*.97);g.stroke();
    if(bg2){g.fillStyle='#f0ece4';g.font=F('700',r*.19);g.fillText(String(v),cx+Math.cos(a)*r*.64,cy+Math.sin(a)*r*.64);}}
   g.fillStyle='#9a9a92';g.font=F('500',r*.11);g.fillText(lab,cx,cy-r*.2);};
  dial(w*.5,h*.52,h*.46,8,.5,1,7,'×1000 r/min');g.fillStyle='#f6f2ea';g.font=F('700',h*.16);g.fillText(String(o.kmh||0),w*.5,h*.74);g.fillStyle='#9a9a92';g.font=F('500',h*.06);g.fillText('km/h',w*.5,h*.86);
  // 兩側小錶：油量、水溫
  for(const[x,l1,l2]of[[w*.17,'E','F'],[w*.83,'C','H']]){g.strokeStyle='#b8bcc2';g.lineWidth=2;g.beginPath();g.arc(x,h*.56,h*.26,Math.PI*1.15,Math.PI*1.85);g.stroke();
   g.fillStyle='#f0ece4';g.font=F('600',h*.08);g.fillText(l1,x-h*.2,h*.5);g.fillText(l2,x+h*.2,h*.5);}
  g.fillStyle='#ffd23f';g.font=F('800',h*.1);g.fillText(o.gear||'P',w*.5+h*.2,h*.74);
  // 指針直接畫在畫布上（轉速用車速粗估：約 4 檔）
  {const rpm=Math.min(7.6,.85+(o.kmh||0)*.042),a=A0+(A1-A0)*rpm/8,cx=w*.5,cy=h*.52,r=h*.46;g.strokeStyle='#ff4a1f';g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(cx-Math.cos(a)*r*.12,cy-Math.sin(a)*r*.12);g.lineTo(cx+Math.cos(a)*r*.86,cy+Math.sin(a)*r*.86);g.stroke();g.fillStyle='#2a2b2e';g.beginPath();g.arc(cx,cy,r*.09,0,7);g.fill();}
  return[];}
 return _cl.apply(this,arguments);};}
})();
