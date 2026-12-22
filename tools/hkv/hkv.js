/* ===== [1.6.1-HKV] 箱根湯本：出發到第一個路口的溫泉街街景改版（使用者 2026-12-20：「箱根一開始的街景感覺粗糙」） =====
   改前：湯本段（E.TOWN，s 0～340）是通用的「市區方塊樓」（visCityBuildings；高畫質再被 [1.3-STREET2] 換成公寓／商店），而且 blockK 只在每 70 m 裡蓋 38 m
     → 路邊白色護欄管後面是一大片空的沙色平地，遠一點才有方塊公寓；沒有人行道、電線桿、側溝、招牌。
   改後（只有箱根、只有湯本段；宮ノ下照舊）：
     ① 湯本段不放方塊樓（visCityBuildings 的 urban 分段裡落在湯本的拿掉）。
     ② 兩側一排連續的和風店屋，正面在路中心外 6.3 m（護欄管後面 3.95～6.3 是人行道，車開不到）：
        溫泉旅館（3 層灰泥牆＋木腰板、寄棟大屋簷、一樓瓦庇、暖簾、門口白燈籠、直式招牌）、土產店（一樓開放店面＋商品台、橫招牌、瓦庇）、
        京都那段的町家／小店（KYP.machiya／KYP.shop，千本格子貼圖共用 KY_LAT_TEX）、蕎麥麵店（暖簾、紅燈籠、小招牌）。
        招牌字全部原創的一般名詞（温泉まんじゅう、寄木細工、そば処…），沒有店名、品牌。
     ③ 人行道（交錯磚兩色、路緣石、黃色導盲磚）、路肩的側溝蓋（每 6 m 一個格柵），路口與店家入口（[1.6-REST] 開口）不鋪。
     ④ 右側一排電線桿＋三條電線（京都 kyPoleRow，灰色水泥桿）：號誌、標誌都在左側，電線桿放右側、路口前 26 m 內不放，不擋號誌與標誌。
     ⑤ 後面第二排住宅（v21sVillage，日式切妻）＋再後面的杉林（V21P.cedar），把空地補起來，遠看是山腳的小鎮。
     ⑥ 露出來的山牆（店家入口旁、路口、街的兩端）：木板腰壁、橫木角柱、小窗、通風口、雨水管、冷氣室外機、瓦斯表。
   幽靈物件：全部在護欄（wallAt，|d|>3.85）後面，車開不到；建好後逐一檢查每棟正面、電線桿的位置都在牆後（HKV.st.reach＝車開得到的點數，要 0）。
     人行道、側溝是貼地的平面（高 0.15 m 以下），不擋車。
   效能：全部併進 v21 的區塊網格（同一個材質、同一批 draw call），招牌字 1 個網格（1 張 1024×512 圖集）、格子 1 個網格（KY_LAT_TEX）；
     標準畫質（hqLevel 0）不放第二排住宅、杉林、店頭商品（建關時判斷；改畫質後下次進關生效），高畫質／極高才有；
     盆栽、導盲磚、格柵、杉林放在 v21 的重要度 1／2，低效能等級（QL）會先拿掉。
   載入時建立的 THREE 物件不吃遊戲的 Math.random（自己的 rng）。 */
const HKV={on:true,opt:{},st:null,R:null,foot:[],sg:null,tex:null,mat:null,cbCut:0};
const HKV_FRONT=6.3;
function hkvOn(lv){return !!(HKV.on&&lv&&hkIs(lv)&&lv.nk&&lv.nk.TOWN);}
// ① 湯本段不放方塊樓（visCityBuildings 收到的是 {urban,crossings,BUS}；宮ノ下的分段照舊交給原本的／[1.3-STREET2] 的版本）
{const _cb=visCityBuildings;visCityBuildings=function(o){if(o&&o.urban&&hkvOn(L)){const T=L.nk.TOWN,u=o.urban.filter(([a,b])=>b<=T[0]-1||a>=T[1]+20);HKV.cbCut=o.urban.length-u.length;
  if(u.length!==o.urban.length){const a=Array.prototype.slice.call(arguments);a[0]=Object.assign({},o,{urban:u});return _cb.apply(this,a);}}return _cb.apply(this,arguments);};}
/* ---------- 招牌字圖集（1024×512）：上半 16 格橫招牌（256×64），下半 16 格直招牌（64×256） ---------- */
const HKV_H=[['温泉まんじゅう','#e9dcc0','#2a1c12'],['手焼きせんべい','#2b2420','#e8c46a'],['寄木細工','#c8a26a','#24170e'],['箱根みやげ','#f3efe6','#b02a22'],
 ['そば処','#2b2b2b','#f1ead8'],['甘味処','#7a2a22','#f6e9cf'],['お食事処','#e9dcc0','#2a1c12'],['日帰り入浴','#24364f','#f3efe6'],
 ['わさび漬','#3f5a36','#f3efe6'],['干物','#c8a26a','#24170e'],['喫茶','#f3efe6','#3a2a1e'],['土産物','#2b2420','#e8c46a'],
 ['名物 湯の花','#e9dcc0','#7a2a22'],['かまぼこ','#f3efe6','#24364f'],['温泉','#24364f','#f3efe6'],['御休処','#7a2a22','#f6e9cf']];
const HKV_V=[['温泉旅館','#2b2420','#e8c46a'],['湯の宿','#e9dcc0','#2a1c12'],['御宿','#24364f','#f3efe6'],['旅館','#f3efe6','#2a1c12'],
 ['そば','#2b2b2b','#f1ead8'],['甘味','#7a2a22','#f6e9cf'],['名物','#c8a26a','#24170e'],['みやげ','#f3efe6','#b02a22'],
 ['日帰り湯','#24364f','#f3efe6'],['温泉宿','#e9dcc0','#7a2a22'],['食事処','#2b2420','#e8c46a'],['寄木','#c8a26a','#24170e']];
function hkvTex(){if(HKV.tex)return HKV.tex;const F='"Hiragino Mincho ProN","Yu Mincho","Noto Serif CJK JP","Noto Serif CJK TC","Noto Serif JP",serif';
 HKV.tex=canvasTex(1024,512,g=>{g.textAlign='center';g.textBaseline='middle';
  HKV_H.forEach(([t,bg,fg],i)=>{const x=(i%4)*256,y=(i>>2)*64;g.fillStyle=bg;g.fillRect(x,y,256,64);g.strokeStyle=fg;g.globalAlpha=.55;g.lineWidth=3;g.strokeRect(x+5,y+5,246,54);g.globalAlpha=1;
   g.fillStyle=fg;let fs=40;g.font='700 '+fs+'px '+F;const w=g.measureText(t).width;if(w>226){fs=Math.floor(fs*226/w);g.font='700 '+fs+'px '+F;}g.fillText(t,x+128,y+34);});
  HKV_V.forEach(([t,bg,fg],i)=>{const x=i*64,y=256;g.fillStyle=bg;g.fillRect(x,y,64,256);g.strokeStyle=fg;g.globalAlpha=.55;g.lineWidth=3;g.strokeRect(x+4,y+4,56,248);g.globalAlpha=1;
   g.fillStyle=fg;const ch=[...t],n=ch.length,fs=Math.min(46,Math.floor(232/n*.92));g.font='700 '+fs+'px '+F;ch.forEach((c,k)=>g.fillText(c,x+32,y+12+(k+.5)*(232/n)));});});
 return HKV.tex;}
// 招牌一面：局部座標四角 a b c d（左下、右下、右上、左上，從看的人那邊看）＋圖集格子
function hkvSignQ(C,a,b,c,d,slot,vert){const S=HKV.sg;if(!S)return;let u0,u1,v0,v1;if(vert){u0=slot*64/1024;u1=(slot*64+64)/1024;v1=1-256/512;v0=0;}
 else{u0=(slot%4)*256/1024;u1=u0+256/1024;const y=(slot>>2)*64;v1=1-y/512;v0=1-(y+64)/512;}
 const P=[C.T(a),C.T(b),C.T(c),C.T(d)],U=[[u0,v0],[u1,v0],[u1,v1],[u0,v1]];for(const i of[0,1,2,0,2,3]){S.P.push(P[i][0],P[i][1],P[i][2]);S.U.push(U[i][0],U[i][1]);}}
// 面向路的橫招牌（z 面，x0→x1）
function hkvSignF(C,x0,x1,y0,y1,z,slot){hkvSignQ(C,[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z],slot,false);}
// 垂直於牆的直招牌（雙面，兩面字都是正的）：x 位置、z0→z1 伸出、y0→y1
function hkvSignV(C,x,z0,z1,y0,y1,slot){const e=.035;hkvSignQ(C,[x+e,y0,z1],[x+e,y0,z0],[x+e,y1,z0],[x+e,y1,z1],slot,true);hkvSignQ(C,[x-e,y0,z0],[x-e,y0,z1],[x-e,y1,z1],[x-e,y1,z0],slot,true);}
/* ---------- 小零件 ---------- */
// 斜的瓦庇：牆面 z0、高 y0 往外 dz、往下 dy
function hkvEave(C,x0,x1,z0,y0,dz,dy,col){const B=C.L,T=C.T,dk=col.map(v=>v*.62);
 v21sQuad(B,T([x0,y0,z0]),T([x0,y0-dy,z0+dz]),T([x1,y0-dy,z0+dz]),T([x1,y0,z0]),col,null);
 v21sQuad(B,T([x0,y0-dy,z0+dz]),T([x0,y0-dy-.09,z0+dz]),T([x1,y0-dy-.09,z0+dz]),T([x1,y0-dy,z0+dz]),dk,null);
 v21sQuad(B,T([x0,y0-.1,z0]),T([x1,y0-.1,z0]),T([x1,y0-dy-.09,z0+dz]),T([x0,y0-dy-.09,z0+dz]),dk,null);}
// 暖簾：x0～x1，上緣 y1，n 片
function hkvNoren(C,x0,x1,y1,z,col,n){const w=(x1-x0)/n;for(let i=0;i<n;i++){const a=x0+i*w+.03,b=x0+(i+1)*w-.03;v21sQuad(C.L,C.T([a,y1-.85,z]),C.T([b,y1-.85,z]),C.T([b,y1,z]),C.T([a,y1,z]),col,null);}
 v21sBox(C,C.L,x0-.1,y1,z-.03,x1+.1,y1+.05,z+.03,v21sCol('#5a4636'));}
// 提燈（亮的）
function hkvLantern(C,x,y,z,col,big){const r=big?.24:.18,h=big?.62:.45;v21sCyl(C,C.E,x,z,y,y+h,r,r,6,col,col);v21sBox(C,C.L,x-.05,y+h,z-.05,x+.05,y+h+.12,z+.05,v21sCol('#2a2a2a'));}
// 一排窗（玻璃＋木框＋欄杆），y0～y1
function hkvWins(C,R,x0,x1,y0,y1,z,lit){const n=Math.max(1,Math.round((x1-x0)/1.9)),w=(x1-x0)/n,WD=v21sCol('#3b2a1f');
 for(let i=0;i<n;i++){const a=x0+i*w+.12,b=x0+(i+1)*w-.12,on=lit&&R()<.35;v21sQuad(on?C.E:C.L,C.T([a,y0,z]),C.T([b,y0,z]),C.T([b,y1,z]),C.T([a,y1,z]),on?v21sCol('#d8b980',.8):v21sCol(R()<.5?'#e9e1cc':'#c9c3b4'),null);
  v21sBox(C,C.L,a-.06,y1,z-.02,b+.06,y1+.07,z+.07,WD);}
 v21sBox(C,C.L,x0,y0+.55,z+.12,x1,y0+.62,z+.2,WD);}   // 手すり
const HKVP={
 // 溫泉旅館：3 層，一樓木作＋玻璃門＋暖簾＋白燈籠，二三樓灰泥牆＋木框窗＋手すり，寄棟大屋簷；直式招牌
 ryokan(C,R,w,dp){const hw=w/2,hd=dp/2,WD=v21sCol(['#3b2a1f','#4a3426','#33261d'][R()*3|0]),PL=v21sCol(['#ebe4d5','#e2d9c6','#d9cfbb'][R()*3|0]),RF=v21sCol(['#3b3f45','#44484e','#383b40'][R()*3|0]);
  const h1=3.1,h3=9.0;C.wall=PL;v21sBox(C,C.L,-hw,-1.2,-hd,hw,h3,hd,PL,PL);v21sBox(C,C.L,-hw+.02,-1.2,hd-.02,hw-.02,h1,hd+.08,WD,WD,WD);
  const dw=Math.min(3.2,w*.3);v21sQuad(C.L,C.T([-dw/2,0,hd+.1]),C.T([dw/2,0,hd+.1]),C.T([dw/2,2.35,hd+.1]),C.T([-dw/2,2.35,hd+.1]),v21sCol('#2c3134'),null);   // 玄關（暗）
  hkvNoren(C,-dw/2+.1,dw/2-.1,2.35,hd+.14,v21sCol(['#25365a','#3a2a4a','#5a2a24'][R()*3|0]),3);
  kyLatQuad(C,-hw+.35,-dw/2-.5,.3,2.4,hd+.11,0);kyLatQuad(C,dw/2+.5,hw-.35,.3,2.4,hd+.11,0);
  hkvEave(C,-hw-.25,hw+.25,hd+.08,h1+.4,1.15,.42,RF);
  hkvWins(C,R,-hw+.5,hw-.5,h1+.75,h1+2.3,hd+.02,true);v21sBox(C,C.L,-hw,6.0,hd-.02,hw,6.18,hd+.08,WD);hkvWins(C,R,-hw+.5,hw-.5,6.6,8.1,hd+.02,true);
  for(const x of[-hw,hw])v21sBox(C,C.L,x-.1,h1,hd-.02,x+.1,h3,hd+.1,WD);
  v21sHip(C,C.L,-hw,hw,-hd,hd,h3,2.4,1.0,RF);C.wall=null;
  hkvLantern(C,-dw/2-.45,2.05,hd+.35,v21sCol('#f1e6c8'),1);hkvLantern(C,dw/2+.45,2.05,hd+.35,v21sCol('#f1e6c8'),1);
  // 直式招牌（伸出牆面，兩面）
  const sx=(R()<.5?-1:1)*(hw-.7);v21sBox(C,C.L,sx-.06,3.7,hd+.05,sx+.06,7.6,hd+1.05,WD);hkvSignV(C,sx,hd+.12,hd+.98,3.8,7.5,[0,1,2,3,9][R()*5|0]);
  // 門口兩盆
  const L1=C.L;C.L=C.L1||C.L;for(const x of[-dw/2-1.1,dw/2+1.1])KYP.pot({...C,T:a=>C.T([a[0]+x,a[1],a[2]+hd+.45])},R);C.L=L1;},
 // 土產店：2 層，一樓開放店面（暗的店內＋三層商品台），瓦庇上面橫招牌；二樓格子窗；切妻
 miyage(C,R,w,dp){const hw=w/2,hd=dp/2,WD=v21sCol(['#3b2a1f','#4a3426'][R()*2|0]),PL=v21sCol(['#e6dfd0','#d8cdb8','#cfc4ae','#e9e3d6'][R()*4|0]),RF=v21sCol(['#3b3f45','#44484e','#4a4038'][R()*3|0]);
  const h1=3.0,h2=5.9;C.wall=PL;v21sBox(C,C.L,-hw,-1.2,-hd,hw,h2,hd,PL,PL);v21sBox(C,C.L,-hw,-1.2,hd-.02,hw,h1,hd+.06,WD,WD,WD);
  v21sQuad(C.L,C.T([-hw+.3,0,hd+.08]),C.T([hw-.3,0,hd+.08]),C.T([hw-.3,2.55,hd+.08]),C.T([-hw+.3,2.55,hd+.08]),v21sCol('#2a231e'),null);   // 店內
  v21sQuad(C.E,C.T([-hw+.5,2.25,hd+.09]),C.T([hw-.5,2.25,hd+.09]),C.T([hw-.5,2.5,hd+.09]),C.T([-hw+.5,2.5,hd+.09]),v21sCol('#e8d9b0',.75),null);    // 店內燈
  const GC=['#c0392b','#e0b13a','#f1ece0','#3f7a4a','#d77a2e','#8a5a3c','#e9c9a0'];const B1=C.L1||C.L;
  for(let t=0;t<(HKV.opt.noGoods||HKV.lo?0:2);t++){const y=.6+t*.38,z=hd+.3+(1-t)*.3;v21sBox(C,B1,-hw+.5,y-.08,z-.18,hw-.5,y,z+.18,v21sCol('#6b4a30'));
   for(let x=-hw+.6;x<hw-1;x+=.66+R()*.25){v21sBox(C,B1,x,y,z-.15,x+.54,y+.1+R()*.12,z+.15,v21sCol(GC[R()*GC.length|0]));}}
  hkvEave(C,-hw-.15,hw+.15,hd+.06,h1+.3,1.05,.38,RF);
  v21sBox(C,C.L,-hw+.4,h1+.42,hd+.02,hw-.4,h1+1.28,hd+.1,WD);hkvSignF(C,-hw+.5,hw-.5,h1+.47,h1+1.23,hd+.12,[0,1,2,3,8,9,11,12,13][R()*9|0]);
  if(R()<.5)kyLatQuad(C,-hw*.6,hw*.6,h1+1.55,h1+2.35,hd+.04,1);else hkvWins(C,R,-hw+.5,hw-.5,h1+1.45,h1+2.45,hd+.02,false);
  v21sGable(C,C.L,-hw,hw,-hd,hd,h2,1.6,.55,RF);C.wall=null;},
 // 蕎麥麵店／甘味處：町家＋暖簾＋紅燈籠＋小橫招牌
 soba(C,R,w,dp){const fl=R()<.6?2:1;C.eave=fl>1?5.6:3;KYP.machiya(C,R,w,dp,fl);const hd=dp/2,hw=w/2;
  v21sBox(C,C.L,-hw+.5,2.62,hd+.75,hw-.5,3.02,hd+.83,v21sCol('#3b2a1f'));   // 庇前緣的招牌底板
  hkvSignF(C,-hw+.6,hw-.6,2.65,2.99,hd+.85,[4,5,6,10,15][R()*5|0]);
  hkvNoren(C,-1.1,1.1,2.3,hd+.16,v21sCol(R()<.5?'#25365a':'#5a2a24'),3);hkvLantern(C,hw-.55,1.9,hd+.4,v21sCol('#c8402c'),0);},
 // 京都那段的町家／小店（小店的色帶上加招牌）
 machiya(C,R,w,dp){const fl=R()<.8?2:1;C.eave=fl>1?5.6:3;KYP.machiya(C,R,w,dp,fl);if(R()<.4)hkvLantern(C,w/2-.5,1.9,dp/2+.35,v21sCol('#f1e6c8'),0);},
 shop(C,R,w,dp){KYP.shop(C,R,w,dp);hkvSignF(C,-w/2+.4,w/2-.4,2.18,2.92,dp/2+.2,[0,3,6,8,11,13,14][R()*7|0]);}};
/* ---------- 山牆（店屋側面）：露出來的那幾面（旁邊是店家入口、路口、街的兩端）補細節（主控 2026-12-22：入口旁的山牆一整片空白） ----------
   木板腰壁（橫板＋押縁）、腰壁上緣和樓板線的橫木、角柱、1～2 扇小窗（木窗框、中梃、窗台；有的加木格子）、山尖通風口、雨水管、
   冷氣室外機（牆上架台、風扇、配管蓋）、瓦斯表（＋管線）。全部寫進 v21 的區塊網格（同一個 draw call）；最多凸出牆面 0.46 m，都在牆後（hkvCheck 逐點驗，gabReach 要 0）。
   sx＝哪一側（本地 x 的正負）、hw／hd＝半寬／半深、ev＝簷高、hip＝寄棟（旅館，沒有山尖） */
const HKV_GOUT=.46;
function hkvGable(C,R,sx,hw,hd,ev,hip){const L0=C.L,L1=C.L1||C.L,WD=v21sCol(['#4a3426','#3f2d21','#54402f'][R()*3|0]),DK=v21sCol('#2e2119'),GR=v21sCol('#b9bcbc'),h1=ev>8?3.05:Math.min(2.55,ev-.55);
 const bx=(B,p0,p1,y0,y1,z0,z1,c,t)=>{const a=sx*(hw+p0),b=sx*(hw+p1);v21sBox(C,B,Math.min(a,b),y0,z0,Math.max(a,b),y1,z1,c,t||c);};   // 從牆面凸出 p0～p1
 const q=(B,p,y0,y1,z0,z1,c)=>{const x=sx*(hw+p);v21sQuad(B,C.T([x,y0,z0]),C.T([x,y0,z1]),C.T([x,y1,z1]),C.T([x,y1,z0]),c,C.T([0,(y0+y1)/2,(z0+z1)/2]));};
 const fl=(B,p,y0,y1,z0,z1,c)=>q(B,p,y0,y1,z0,z1,c);   // 薄的東西（壓條、格子、環）只畫正面，省三角形
 const tb=(B,p,z,y0,y1,r,c)=>v21sCyl({...C,T:a=>C.T([a[0]+sx*(hw+p),a[1],a[2]+z])},B,0,0,y0,y1,r,r,5,c);
 // 木板腰壁：橫板一條一條（深淺略不同）＋押縁（直的壓條）
 const n=HKV.lo?6:9,yb=-.9,sh=(h1-yb)/n;for(let i=0;i<n;i++){const k=.86+((i*7+3)%5)*.07;q(L0,.045,yb+i*sh,yb+(i+1)*sh-.018,-hd,hd,WD.map(v=>v*k));}q(L0,.03,yb,h1,-hd,hd,DK);
 const m=Math.max(3,Math.round(hd*2/1.1));for(let i=0;i<=m;i++){const z=-hd+.05+(hd*2-.1)*i/m;fl(L0,.075,yb,h1,z-.03,z+.03,DK);}
 bx(L0,0,.13,h1,h1+.15,-hd-.03,hd+.03,DK);if(ev>8)bx(L0,0,.1,6.0,6.16,-hd,hd,DK);
 for(const z of[-hd+.07,hd-.07])bx(L0,0,.07,h1+.15,ev,z-.07,z+.07,DK);if(ev>3.5)bx(L0,0,.07,h1+.15,ev,-.07-hd*.12,.07-hd*.12,DK);bx(L0,0,.08,ev-.16,ev,-hd,hd,DK);   // 角柱、中柱、簷下橫木
 // 小窗：窗框（四邊凸出）、玻璃、中梃、窗台；lat＝木格子
 const win=(zc,y0,w,h,lat)=>{const a=zc-w/2,b=zc+w/2,y1=y0+h,F=v21sCol(lat?'#3a291d':['#5a4636','#8d8f8e'][R()*2|0]);q(L0,.05,y0,y1,a,b,v21sCol('#56646f'));if(R()<.35)q(C.E,.054,y0+.05,y1-.05,a+.05,b-.05,v21sCol('#d8b980',.8));
  bx(L0,.02,.12,y1,y1+.08,a-.08,b+.08,F);bx(L0,.02,.16,y0-.08,y0,a-.1,b+.1,F);for(const z of[a-.04,b+.04])bx(L0,.02,.12,y0,y1,z-.04,z+.04,F);fl(L0,.075,y0,y1,zc-.025,zc+.025,F);
  if(lat){for(let z=a+.12;z<b-.05;z+=.14)fl(L1,.1,y0,y1,z-.02,z+.02,F);}else bx(L0,.03,.3,y1+.14,y1+.2,a-.16,b+.16,DK);};   // 沒有格子的窗加小雨庇
 const two=ev>3.5,yU=two?h1+.95:0;
 if(two){win(hd*.42,yU,1.3,.95,false);if(ev>8){win(-hd*.55,yU,1.1,.8,false);win(hd*.42,7.0,1.3,.95,false);win(-hd*.55,7.05,1.1,.8,false);}else win(-hd*.56,yU+.1,.85,.7,R()<.5);}
 else win(hd*.3,1.25,.9,.5,true);
 if(two)win(-hd*.2,1.45,.95,.55,true);   // 一樓高窗（腰壁上，木格子）
 if(!hip){const w=.62,y=ev+.32;bx(L0,.02,.09,y,y+.5,-w/2,w/2,DK);for(let i=0;i<4;i++)fl(L1,.1,y+.05+i*.11,y+.11+i*.11,-w/2+.05,w/2-.05,WD.map(v=>v*1.25));}   // 山尖通風口（ガラリ）
 // 雨水管（靠路那一側的牆角）＋固定環
 const zp=hd-.32;tb(L0,.17,zp,yb,ev-.1,.042,GR);bx(L0,.02,.21,ev-.16,ev-.06,zp-.05,zp+.05,GR);for(let y=.6;y<ev-.4;y+=1.5)fl(L1,.215,y,y+.05,zp-.055,zp+.055,v21sCol('#8f9292'));
 // 冷氣室外機：牆上架台（兩層樓以上在樓板線上方；平房在腰高）＋風扇＋配管蓋
 {const z=two?-hd*.2:-hd*.45,y=two?h1+.38:1.1,W=v21sCol('#dcdcd6'),K=v21sCol('#3a3d40');for(const e of[-.3,.3]){bx(L1,.03,.42,y-.07,y-.02,z+e-.02,z+e+.02,GR);fl(L1,.05,y-.35,y-.02,z+e-.02,z+e+.02,GR);}
  bx(L0,.1,.42,y,y+.56,z-.4,z+.4,W,v21sCol('#e8e8e3'));const x=sx*(hw+.428),o=C.T([0,y+.28,z]),cz=z-.09,cy=y+.28,ng=8;
  for(let i=0;i<ng;i++){const a=i/ng*Math.PI*2,b=(i+1)/ng*Math.PI*2;v21sTri(L0,C.T([x,cy,cz]),C.T([x,cy+Math.sin(a)*.22,cz+Math.cos(a)*.22]),C.T([x,cy+Math.sin(b)*.22,cz+Math.cos(b)*.22]),K,o);}
  for(let i=0;i<4;i++)fl(L1,.436,cy-.17+i*.11,cy-.15+i*.11,cz-.21,cz+.21,v21sCol('#a9aba8'));
  bx(L1,.02,.09,y+.1,Math.min(ev-.3,y+(two?1.25:.9)),z+.46,z+.53,v21sCol('#cfcfc8'));}
 // 瓦斯表（靠後側）＋管線
 {const z=-hd+1.1,y=1.05,G=v21sCol('#c9ccc8');bx(L1,.06,.26,y,y+.34,z-.15,z+.15,G);q(L1,.264,y+.18,y+.28,z-.09,z+.09,v21sCol('#2f3336'));tb(L1,.14,z-.09,yb,y,.018,GR);tb(L1,.14,z+.09,y+.34,y+.7,.018,GR);bx(L1,.02,.16,y+.68,y+.72,z+.07,z+.11,GR);}}
// 一排蓋完之後：每棟左右兩側離隔壁多遠 → 露出 3.5 m 以上的側面才補（店家入口、路口、街的兩端；窄巷斜斜的看不到，不補，省三角形）（自己的亂數，不影響原本的排法）
function hkvGables(rows){const R=rng(16122);let n=0;HKV.gab=[];
 for(const sd of[1,-1]){const A=rows.filter(r=>r.sd===sd).sort((a,b)=>a.sc-b.sc);
  for(let i=0;i<A.length;i++){const r=A[i];for(const hi of[0,1]){const nb=A[i+(hi?1:-1)],gap=nb?Math.abs(nb.sc-r.sc)-(nb.w+r.w)/2:99;if(gap<3.5)continue;
   v21sProp(r.sc,sd*(HKV_FRONT+r.dp/2),0,C=>{C.L1=v21sChunk(r.sc).L[1];hkvGable(C,R,sd*(hi?1:-1),r.w/2,r.dp/2,r.ev,r.kind==='ryokan');});HKV.gab.push([r.sc+(hi?1:-1)*(r.w/2+HKV_GOUT),sd,r.dp,+gap.toFixed(1)]);n++;}}}
 return n;}
/* ---------- 位置：路口、店家入口、販賣機、路線兩端不蓋 ---------- */
// [修 2026-12-22 交叉審查] 原本只看 SNG.gaps：街景在 v21sBuild 建，這時 SNG.gaps 已被 buildWorld 外層清空，[1.6-REST] 開口要到 sgpRaise → r16gFinal 才放
//   → 永遠是空的，人行道／路緣石／側溝蓋、右側電線桿不會避開店家入口。改看 R16.pre（visBuildRoadside 之後就排好入口範圍）＋
//   R16.k21rec（v21s 便利商店，原本的 v21sBuild 剛記下、還沒排進 R16.pre：前後各 13 m）；SNG.gaps 有的話也算。
function hkvGaps(sd){const out=[];
 if(typeof R16!=='undefined'&&R16.preW===world){for(const g of R16.pre||[])if(g.sd===sd)out.push([g.R0!=null?g.R0:g.c[0]-6,g.R1!=null?g.R1:g.c[1]+6]);
  for(const q of R16.k21rec||[])if(!q.done&&(q.sd>0?1:-1)===sd)out.push([q.s-13,q.s+13]);}
 if(typeof SNG!=='undefined'&&SNG.gaps)for(const g of SNG.gaps)if(g.sd===sd)out.push([g.R0!=null?g.R0:g.c[0]-6,g.R1!=null?g.R1:g.c[1]+6]);return out;}
function hkvSkip(lv,s,sd){const E=lv.nk;if(s<1||s>E.TOWN[1]-8)return true;if(s>E.X-13&&s<E.X+22)return true;
 for(const t of VIS2.siteList||[])if(t[2]===sd&&Math.abs(t[1]-s)<(t[0]==='vending'?3.4:16))return true;
 for(const[a,b]of hkvGaps(sd))if(s>a-4&&s<b+4)return true;return false;}
function hkvRow(lv,sd){const R=HKV.R,E=lv.nk;let s=1+R()*2,n=0;
 while(s<E.TOWN[1]-8){const r=R(),kind=r<.2?'ryokan':r<.48?'miyage':r<.64?'shop':r<.8?'soba':'machiya';
  const w=kind==='ryokan'?11+R()*4:kind==='soba'||kind==='machiya'?6+R()*2:7.5+R()*2.5;
  let bad=false;for(let x=s;x<=s+w;x+=1.5)if(hkvSkip(lv,x,sd)){bad=true;break;}if(bad||hkvSkip(lv,s+w,sd)){s+=1.5;continue;}
  const dp=kind==='ryokan'?12:9+R()*2,sc=s+w/2,d=sd*(HKV_FRONT+dp/2);
  const gg=[[-w/2,0],[w/2,0],[-w/2,dp],[w/2,dp]].map(([x,z])=>V21S.gy(sc+x,sd*(HKV_FRONT+z)));if(Math.max(...gg)-Math.min(...gg)>1.6){s+=2;continue;}
  const q0=HKV.opt.prof?hkvTris():0;let ev=kind==='ryokan'?9:kind==='miyage'?5.9:5.6;v21sProp(sc,d,0,C=>{C.L1=v21sChunk(sc).L[1];HKVP[kind](C,R,w,dp);if(C.eave)ev=C.eave;});HKV.rowB.push({sc,sd,w,dp,kind,ev});if(HKV.opt.prof){const K=HKV.prof||(HKV.prof={});K[kind]=(K[kind]||0)+hkvTris()-q0;}V21S.mark(sc,d,Math.max(w,dp)*.5);HKV.foot.push([sc,sd,w,dp,kind]);n++;
  // 店與店之間偶爾留窄巷：販賣機或盆栽
  let gap=.2;if(R()<.18){gap=1.8+R()*1.2;const gs=s+w+gap/2;if(!hkvSkip(lv,gs,sd))v21sProp(gs,sd*(HKV_FRONT+.5),1,C=>{if(R()<.5)V21P.vend(C,R,.45,0,1);else KYP.pot(C,R);});}
  s+=w+gap;}
 return n;}
/* ---------- 人行道、路緣石、導盲磚、側溝蓋（貼地平面，直接寫進 v21 區塊） ---------- */
function hkvNoWalk(lv,s,sd){const E=lv.nk;if(s>E.X-1.5&&s<E.X+11.5)return true;for(const[a,b]of hkvGaps(sd))if(s>a-.5&&s<b+.5)return true;return false;}
function hkvWalk(lv){const E=lv.nk,a1=E.TOWN[1]-2,st=4,P=(s,d,dy)=>{const p=posAt(s,d);return[p.x,Math.max(p.y+.15,v19TerrAt(lv,s,d)+.04)+(dy||0),p.z];},Rd=(s,d,dy)=>{const p=posAt(s,d);return[p.x,p.y+dy,p.z];};
 const T1=v21sCol('#8e8880'),T2=v21sCol('#979188'),CB=v21sCol('#b4b2ab'),YL=v21sCol('#c4a441'),GT=v21sCol('#a5a49d'),GR=v21sCol('#3a3c3d');let k=0;
 for(const sd of[1,-1])for(let s=0;s<a1;s+=st){const s1=Math.min(s+st,a1);if(hkvNoWalk(lv,s,sd)||hkvNoWalk(lv,s1,sd))continue;const ch=v21sChunk(s),B0=ch.L[0],B1=ch.L[1],B2=ch.L[2],q=d=>sd*d;k++;
  HKV.walkS.push([s,s1,sd]);
  v21sQuad(B0,P(s,q(3.95)),P(s1,q(3.95)),P(s1,q(HKV_FRONT+.15)),P(s,q(HKV_FRONT+.15)),k%2?T1:T2,null);                       // 人行道（交錯磚兩色）
  v21sQuad(B0,Rd(s,q(3.95),-.03),Rd(s1,q(3.95),-.03),P(s1,q(3.95)),P(s,q(3.95)),CB,null);                                    // 路緣石立面
  v21sQuad(B0,P(s,q(3.95),.004),P(s1,q(3.95),.004),P(s1,q(4.15),.004),P(s,q(4.15),.004),CB,null);                         // 路緣石頂
  v21sQuad(B1,P(s,q(5.05),.006),P(s1,q(5.05),.006),P(s1,q(5.35),.006),P(s,q(5.35),.006),YL,null);                         // 導盲磚
  if(s>E.X-14&&s<E.X+24)continue;
  v21sQuad(B0,Rd(s,q(3.38),.018),Rd(s1,q(3.38),.018),Rd(s1,q(3.84),.018),Rd(s,q(3.84),.018),GT,null);                         // 側溝蓋
  if(Math.round(s)%8===0)v21sQuad(B2,Rd(s+.6,q(3.45),.024),Rd(s+1.1,q(3.45),.024),Rd(s+1.1,q(3.77),.024),Rd(s+.6,q(3.77),.024),GR,null);}   // 格柵
 return k;}
/* ---------- 全部 ---------- */
function hkvTris(){let n=0;for(const c of V21S.map.values())for(const K of[c.L,c.E,c.W])for(const a of K)n+=a.length;return Math.round(n/27);}
function hkvScenery(lv){const E=lv.nk;HKV.R=rng(16120);HKV.foot=[];HKV.rowB=[];HKV.gab=[];HKV.walkS=[];HKV.poles=[];HKV.sg={P:[],U:[]};KY.lat={P:[],U:[]};const t0=performance.now(),tr={},t=k=>{const n=hkvTris();tr[k]=n-(tr._||0);tr._=n;};t('_0');
 const O=HKV.opt;HKV.lo=hqLevel()<1;const n1=hkvRow(lv,1),n2=hkvRow(lv,-1);t('rows');const ng=O.noGable?0:hkvGables(HKV.rowB);t('gable');const wk=O.noWalk?0:hkvWalk(lv);t('walk');
 // 右側電線桿（號誌、標誌在左側；路口前 26 m～後 16 m、店家入口不放）
 const gR=hkvGaps(-1);if(!O.noPole)kyPoleRow(lv,8,E.TOWN[1]-6,-4.55,false,s=>{const no=(s>E.X-26&&s<E.X+16)||gR.some(([a,b])=>s>a-3&&s<b+3);if(!no)HKV.poles.push(s);return no;});t('pole');
 // 第二排住宅、後面的杉林（v21sVillage／v21sForest 自己會避開路、事件區、已放的東西）
 for(const sd of[1,-1])if(!O.noVil&&!HKV.lo)v21sVillage(lv,4,E.TOWN[1]-4,sd,{kinds:['jp','jp','jp'],d0:19,d1:26,two:.6,gap0:3,gap1:7,car:0,tree:.2,bushCol:'#3f6a33'});t('vil');
 for(const sd of[1,-1])if(!O.noFor&&!HKV.lo)v21sForest(lv,4,E.TOWN[1]+30,sd,30,46,14,2);t('for');
 const nl=KY.lat?KY.lat.P.length/9:0,ns=HKV.sg?HKV.sg.P.length/9:0;kyLatBuild();hkvSignBuild();delete tr._;delete tr._0;tr.lat=nl;tr.sign=ns;
 HKV.st={rows:[n1,n2],gab:ng,walk:wk,lo:HKV.lo,cbCut:HKV.cbCut,tri:tr,ms:+(performance.now()-t0).toFixed(1)};}
function hkvSignBuild(){const S=HKV.sg;HKV.sg=null;if(!S||!S.P.length||!world)return;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(S.P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(S.U,2));
 g.computeVertexNormals();g.computeBoundingSphere();
 if(!HKV.mat){HKV.mat=new THREE.MeshLambertMaterial({map:hkvTex(),side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});HKV.mat.userData.shared=true;}
 const m=new THREE.Mesh(g,HKV.mat);m.userData.hkvSign=1;m.userData.g8=true;world.add(m);HKV.signM=m;}   // [修 2026-12-22] 原本 frustumCulled=false；頂點是世界座標、包圍球照實算 → 開回裁切（建完世界後再重算一次，見 hkvCheck）
{const _vb=v21sBuild;v21sBuild=function(lv){const r=_vb.apply(this,arguments);if(hkvOn(lv)){try{hkvScenery(lv);}catch(e){HKV.err=(HKV.err||0)+1;__elog(e,'hakone street');console.error(e);}}return r;};}
// 建好之後：每棟正面、電線桿都要在牆後（車開不到）；數字給測試看
// [修 2026-12-22] 再驗：電線桿、人行道（含路緣石、側溝蓋）不在最後真的開出來的店家入口裡（R16.gaps／SNG.gaps：開口 c＋店面前 p，電線桿多 1 m）
function hkvFinalGaps(){const G=[];for(const A of[typeof R16!=='undefined'?R16.gaps:null,typeof SNG!=='undefined'?SNG.gaps:null])for(const g of A||[])if(g&&g.c)G.push([g.sd>0?1:-1,Math.min(g.c[0],g.p?g.p[0]:g.c[0]),Math.max(g.c[1],g.p?g.p[1]:g.c[1])]);return G;}
function hkvCheck(lv){if(!hkvOn(lv)||!HKV.st)return;let bad=0,n=0;
 for(const[sc,sd,w]of HKV.foot)for(let x=-w/2;x<=w/2+.01;x+=1){n++;if(!wallAt(sc+x,sd*(HKV_FRONT-.05)))bad++;}
 HKV.st.reach=bad;HKV.st.pts=n;
 const G=hkvFinalGaps(),E=lv.nk;let pg=0,wg=0;for(const s of HKV.poles||[])if(G.some(([sd,a,b])=>sd<0&&s>a-1&&s<b+1))pg++;
 for(const[a,b,sd]of HKV.walkS||[])if(G.some(([gs,c0,c1])=>gs===sd&&a<c1&&b>c0))wg++;
 HKV.st.gaps=G.filter(([,a])=>a<E.TOWN[1]).map(([sd,a,b])=>[sd,Math.round(a),Math.round(b)]);HKV.st.poleInGap=pg;HKV.st.walkInGap=wg;HKV.st.poles=(HKV.poles||[]).length;
 // 山牆細節最外緣（凸出 0.46 m）整個深度都要在牆後
 let gb=0;for(const[s,sd,dp]of HKV.gab||[])for(let d=HKV_FRONT;d<=HKV_FRONT+dp+.01;d+=.5)if(!wallAt(s,sd*d))gb++;HKV.st.gabReach=gb;
 if(HKV.signM&&HKV.signM.geometry)HKV.signM.geometry.computeBoundingSphere();}
queueMicrotask(()=>{const _bw=buildWorld;buildWorld=function(lv){const r=_bw.apply(this,arguments);try{hkvCheck(lv);}catch(e){HKV.err=(HKV.err||0)+1;__elog(e,'hakone street check');}return r;};});
try{if(window.__dojo)window.__dojo.hkv=HKV;}catch(e){}
/* ===== [1.6.1-HKV] end ===== */
