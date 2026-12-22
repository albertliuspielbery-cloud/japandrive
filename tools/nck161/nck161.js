/* ===== [1.6.1-NCK] 新車兩台：高頂輕自動車（keiht，雙側電動滑門）、輕卡車（keitr，2 人座＋貨斗）——一般租車、免費可選 =====
   星光工作室原創造型，不仿任何真實品牌車款，車上沒有標誌；車牌是遊戲原本的黃牌（輕自動車）。
   造型：一個 builder（nckSpec）＋參數表（NCK_P），產生遊戲本身參數化車殼（buildCarGen）用的規格；跟 [1.6-EMG] 緊急車輛同一套做法。
     nckSpec(k,lod) 回傳 CAR_SPECS 格式（lod＝1 是斷面較少的版本，給之後的 LOD 系統：CAR_SPECS[k+'lo']）。
   ① 高頂輕自動車 keiht：3.395 × 1.475 × 1.79 m、軸距 2.52 m、4 人座、兩側電動滑門（滑軌溝槽在後側窗下）、前驅（可選四驅）；
      940 kg（前 61%）、自然進氣 38 kW（遊戲裡的有效功率照 [GAME] D6 的換算，見 NCK_G 註解）、重心高 0.70 m。
      車身又高又輕：側風（只有這兩台有，見 ③）、彎道側傾大（車身側傾跟重心高度成正比，原本的 updateCarVisual 就會算）、高重心抓地力少一點（physStep 原本的 gripK）。
   ② 輕卡車 keitr：3.395 × 1.475 × 1.78 m、軸距 1.905 m、2 人座、後方貨斗（あおり三面、駕駛艙後方護架）、後驅／四驅（鄉下常見 4WD）；
      空車 850 kg、前軸 62%（引擎在座椅下）、34 kW。空車後輪很輕：physStep 原本的軸荷算法（a、b）就會讓後輪抓地力小，雪地後輪易滑。
      車身：一整條下車身從車頭延伸到貨斗尾（貨斗地板＝belt 0.70 m），駕駛艙的玻璃屋只在前段；貨斗地板、あおり、護架、後燈寫在 details。
   ③ 側風（keiht／keitr）：時速 40 以上，低頻陣風（照模擬時間算，可重現）×側面積，推車身側向＋一點點偏航；高速公路（有 ETC 收費站的關卡）更強。第一次被吹偏時教練提醒。
   ④ 車內：標準畫質用 v24 輕自動車家族（輕卡車改成直立擋風玻璃、平地板）；高畫質 CK14 各自一套（輕卡車：駕駛艙在前輪上方、擋風玻璃很近）。
      車內後照鏡沿用 CK14 的支架（從擋風玻璃上緣接下來）。鏡頭位置：原本固定在車頭後 2.25 m，輕卡車（車頭就是駕駛座）往前移 1.3 m、高頂輕自動車往前 0.45 m。
   ⑤ 選車：GCAR_ORDER 排在輕自動車後面；卡片、小圖（tools/carimg/render.js 畫，nck161/thumbs.py 縮）、說明、行前說明（輕卡車兩驅的後驅提醒）、出發時教練提醒、英文。
   測試 tools/suites/tnewcar161k.js；測試掛勾 window.__dojo.nck161。 */
const NCK={err:0,msg:null,said:{},tipN:{},gust:0,gustMax:0};
function nckLog(e,w){if(NCK.err++<6){NCK.msg=(NCK.msg||[]).concat(w+': '+String(e&&e.message||e).slice(0,120));try{__elog(e,'nck161 '+w);}catch(_){}}}
(function(){
const {ss,cl}=CM;

/* ---------- 造型參數表（公尺；原點＝重心正下方地面，+z 往前、+x 往左，跟 CAR_SPECS 一樣） ---------- */
const NCK_P={
 // 高頂輕自動車：短而平的車鼻＋直立大玻璃的方盒子；黑色 A 柱＋黑色車頂（雙色，跟原本的輕自動車一眼分得出來）；方形頭燈＋一字橫帶；後燈沿 D 柱直立
 keiht:{wid:1.475,ht:1.79,ZF:1.56,ZR:-1.835,axF:.98,axR:-1.54,rW:.279,arR:.335,trk:.645,tw:.155,H0:.735,
  belt0:1.0,beltR:.035,noseY:.93,wsB:[1.03,1.045],wsT:[.56,1.775],roofR:[-1.70,1.77],tail:[-1.82,1.04],
  doorZ:[.98,0,-.78],rail:{y:.985,z0:-1.46,z1:-.78},mir:.95,plF:.42,plR:.62},
 // 輕卡車：平頭（駕駛艙在前輪上方）、幾乎直立的擋風玻璃、單門；貨斗地板 0.70 m（上面鋪平板）、あおり高 0.29 m
 keitr:{wid:1.475,ht:1.78,ZF:1.39,ZR:-2.005,axF:.72,axR:-1.185,rW:.276,arR:.33,trk:.645,tw:.15,H0:.735,
  cabZ:-.02,bedY:.70,floor:.735,gateH:.295,wsB:[1.27,1.0],wsT:[1.04,1.765],roofR:.08,
  doorZ:[1.2,.06],mir:1.12,plF:.40,plR:.52}};

/* ---------- builder：參數表 → buildCarGen 規格 ---------- */
function nckSpec(k,lod){const P=NCK_P[k];if(!P)return null;const o=Object.assign({},k==='keiht'?nckKeiht(P):nckKeitr(P));if(lod)o.lod=1;return o;}
function nckKeiht(P){const [zb,yb]=P.wsB,[zt,yt]=P.wsT,[zr,yr]=P.roofR,[z0,y0]=P.tail;
 return{wid:P.wid,ht:P.ht,ZF:P.ZF,ZR:P.ZR,axF:P.axF,axR:P.axR,rW:P.rW,arR:P.arR,trk:P.trk,tw:P.tw,H0:P.H0,kei:true,
  cF:[.22,.1],cR:[.14,.07],sh:[.95,.975],top:[.45,.78,.9],xbF:.92,
  sill:z=>.31+.04*ss(-1.6,P.ZR,z)+.03*ss(1.3,P.ZF,z),yF:.15,
  belt:z=>z>zb?P.belt0-(P.belt0-P.noseY)*Math.pow((z-zb)/(P.ZF-zb),1.25):P.belt0+P.beltR*ss(-.2,-1.6,z),
  warp:(y,z)=>{let d=0;if(z>1.22){const t=ss(1.22,P.ZF,z);d-=t*(.07*Math.pow(cl((y-.74)/.2,0,1),1.4)+.085*Math.pow(cl((.42-y)/.24,0,1),1.2));}   // 下緣往後收（下巴斜斜貼著車頭，不再像一塊凸出的方塊）
   if(z<-1.6){const t=ss(-1.6,P.ZR,z);d+=t*(.035*cl((.44-y)/.16,0,1));}return d;},
  SIDE:[[.84,.998],[.6,1],[.44,.98]],cladY:()=>.37,cladCol:'DARK',cy:.72,darkF:.26,darkR:.4,
  doorZ:P.doorZ,rail:P.rail,zx:[1.35],
  zRf:zt,zRr:zr,yRoof:CARX.roof(zb,yb,zt,yt,zr,yr,z0,y0,1.45,3.2,.004),
  gz:[z0,z0+.005,z0+.015,z0+.03,z0+.06,zr,-1.45,-1.1,-.78,-.4,0,.3,zt,.62,.74,.86,zb],
  xr:z=>.655-.02*ss(-1.5,-1.8,z)-.025*ss(.5,zb,z),
  bands:[[-.05,.04,'b'],[-.86,-.78,'b'],[-1.66,1.0,'g']],wsW:.885,blW:.86,aCol:'BLK',cCol:'PAINT',roofCol:'BLK',beltCol:'BLK',
  mir:P.mir,mirY:0,plF:P.plF,plR:P.plR,tailY:.95,tailX:.64,hoodZ:1.25,hoodTilt:.2,
  details(c){const {C,body,glassB,lampB,headB,ribbon,patch,K,sym,onEnd,faceZ}=c;
   // 車頭：兩端方形頭燈＋中間一條黑色橫帶（一字），下方梯形進氣口、圓形霧燈
   ribbon(body,1,.72,.89,onEnd(.44,.15),.003,C.BLK);ribbon(headB,1,.738,.872,onEnd(.46,.13),.007,C.WHT);
   patch(body,1,K(-.44),K(.44),.78,.83,.004,C.BLK,1);patch(glassB,1,K(-.4),K(.4),.8,.81,.008,C.CHR,1);
   patch(body,1,...sym(y=>lerp(.44,.36,(y-.3)/.2)),.3,.5,.004,C.DARK,2);for(let i=0;i<3;i++)patch(body,1,...sym(y=>lerp(.42,.35,(y-.3)/.2)),.335+i*.05,.345+i*.05,.007,CM.lin(0x2a2c30),1);
   for(const s of[1,-1])headB.geo(CM.T(new THREE.CircleGeometry(.04,12),s*.56,.4,faceZ(.4,1)+.01,0,0,0),C.WHT);
   // 車尾：D 柱直立尾燈、尾門飾條、下保桿、反光片、車牌凹槽、尾翼＋第三煞車燈
   ribbon(body,-1,.72,1.22,onEnd(.6,.06),.003,C.BLK);ribbon(lampB,-1,.74,1.2,onEnd(.615,.05),.007,C.WHT);
   patch(body,-1,K(-.44),K(.44),.9,.95,.004,C.BLK,1);
   CARX.rear(c,.6,.3,.42,.44,.53,.71);CARX.spoiler(c,-1.6,-1.72,1.12);
   // 滑門的外把手（滑門前緣，直立）
   for(const s of[1,-1])body.geo(CM.T(new THREE.BoxGeometry(.014,.13,.03),s*(nckSideX(this,.86,-.1)+.006),.86,-.1),C.BLK);}};}
function nckKeitr(P){const zc=P.cabZ,[zb,yb]=P.wsB,[zt,yt]=P.wsT,zr=P.roofR,zB=zc-.015;
 // 駕駛艙後面往下到貨斗地板：belt 在 zB～zc 之間從 0.70 升到 1.0（直立的後牆）
 const belt=z=>z>1.25?1.0-.1*Math.pow((z-1.25)/(P.ZF-1.25),1.3):P.bedY+(1.0-P.bedY)*ss(zB,zc,z);
 const yRoof=z=>{if(z>=zt){const t=cl((zb-z)/(zb-zt),0,1);return yb+(yt-yb)*(1-Math.pow(1-t,1.1));}
  if(z>=zr)return yt+.004*Math.sin(Math.PI*(zt-z)/(zt-zr));const t=cl((z-zc)/(zr-zc),0,1);return 1.0+(yt-1.0)*(1-Math.pow(1-t,8));};
 return{wid:P.wid,ht:P.ht,ZF:P.ZF,ZR:P.ZR,axF:P.axF,axR:P.axR,rW:P.rW,arR:P.arR,trk:P.trk,tw:P.tw,H0:P.H0,kei:true,
  cF:[.2,.08],cR:[.04,.02],sh:[.96,.98],top:[.45,.78,.9],xbF:.94,
  sill:z=>.34+.03*ss(1.2,P.ZF,z)+.26*ss(zc-.01,zc-.07,z),yF:.42,belt,   // yF：駕駛艙地板 0.28 m、貨斗下只有車架高度（看得到後輪和車底空間）
  warp:(y,z)=>{let d=0;if(z>1.15){const t=ss(1.15,P.ZF,z);d-=t*(.05*Math.pow(cl((y-.95)/.15,0,1),1.3)+.035*cl((.46-y)/.15,0,1));}return d;},
  SIDE:[[.84,.998],[.62,1],[.46,.99]],cladY:()=>0,cladCol:'PAINT',cy:.7,darkF:.47,darkR:.665,
  doorZ:P.doorZ,rail:null,zx:[1.3,zc,zc-.005,zB,zB-.005,zc-.07,-1.9],
  zRf:zt,zRr:zr,yRoof,
  gz:[zc,zc+.004,zc+.012,zc+.025,zc+.045,zr,.3,.6,.85,zt,1.1,1.16,1.22,zb],
  xr:z=>.64-.02*ss(1.0,zb,z),
  bands:[[.14,1.22,'g']],wsW:.9,blW:-1,aCol:'PAINT',cCol:'PAINT',roofCol:'PAINT',beltCol:'BLK',
  mir:P.mir,mirY:.02,plF:P.plF,plR:P.plR,tailY:.56,tailX:.58,hoodZ:1.3,hoodTilt:.4,
  details(c){const {C,body,glassB,lampB,headB,ribbon,patch,K,onEnd}=c,S=this,PT=C.PAINT,PT2=CM.paint(.8),PT3=CM.paint(.9),BK=C.BLK,DK=C.DARK;
   // 車頭：兩端方形頭燈、中間黑色格柵（橫條）、深色前保桿
   ribbon(body,1,.69,.835,onEnd(.42,.12),.003,BK);ribbon(headB,1,.705,.82,onEnd(.44,.1),.007,C.WHT);
   patch(body,1,K(-.42),K(.42),.715,.81,.004,DK,1);for(let i=0;i<3;i++)patch(body,1,K(-.4),K(.4),.73+i*.03,.742+i*.03,.007,CM.lin(0x34373b),1);
   ribbon(body,1,.3,.47,onEnd(0,.2),.004,DK);   // 前保桿沿車頭圓角包到側面（平貼的板子在圓角外會凸出來）
   // 駕駛艙後牆（下半，對著貨斗）＋後窗（玻璃屋後牆上，照 yRoof 的曲線貼）
   const hw=nckSideX(S,.9,zc)+.004;body.quad([hw,P.bedY,zB-.002],[-hw,P.bedY,zB-.002],[hw,1.035,zB-.002],[-hw,1.035,zB-.002],PT,[0,0,-1]);
   const zAt=y=>{let a=zc,b=zr;for(let i=0;i<24;i++){const m=(a+b)/2;if(yRoof(m)<y)a=m;else b=m;}return (a+b)/2;};
   for(let i=0;i<4;i++){const ya=lerp(1.13,1.6,i/4),yb2=lerp(1.13,1.6,(i+1)/4),za=zAt(ya)-.004,zb2=zAt(yb2)-.004;glassB.quad([.5,ya,za],[-.5,ya,za],[.5,yb2,zb2],[-.5,yb2,zb2],C.GLS,[0,0,-1]);}
   // 貨斗：地板（平板＋縱向補強條）
   const F=P.floor,zF0=zB-.06,zF1=P.ZR+.035,XI=.698,XO=.728,GT=F+P.gateH;
   body.quad([XO,F,zF0],[-XO,F,zF0],[XO,F,zF1],[-XO,F,zF1],PT3,[0,1,0]);
   for(let i=0;i<5;i++){const x=lerp(-.5,.5,i/4);body.geo(CM.box([x,F+.008,zF0-.02],[x,F+.008,zF1+.02],.05,.016),PT2);}
   // あおり（左右、後）：外板、內板、上緣；外板兩條橫向壓紋、下緣鉸鏈、兩端扣環
   for(const s of[1,-1]){const xo=s*XO,xi=s*XI;
    body.quad([xo,F,zF0],[xo,F,zF1],[xo,GT,zF0],[xo,GT,zF1],PT,[s,0,0]);body.quad([xi,F,zF0],[xi,F,zF1],[xi,GT,zF0],[xi,GT,zF1],PT2,[-s,0,0]);
    body.quad([xi,GT,zF0],[xi,GT,zF1],[xo,GT,zF0],[xo,GT,zF1],PT,[0,1,0]);body.quad([xi,F,zF0],[xo,F,zF0],[xi,GT,zF0],[xo,GT,zF0],PT,[0,0,1]);
    for(const y of[F+.09,F+.2])body.geo(CM.box([xo+s*.004,y,zF0-.03],[xo+s*.004,y,zF1+.03],.008,.022),PT3);
    for(const z of[-.45,-1.05,-1.65])body.geo(CM.box([xo+s*.006,F+.012,z-.05],[xo+s*.006,F+.012,z+.05],.012,.024),DK);
    for(const z of[zF0-.03,zF1+.03])body.geo(CM.box([xo+s*.007,GT-.05,z],[xo+s*.007,GT-.11,z],.014,.026),C.SIL);}
   const zg=P.ZR+.005,zg2=zg+.03;
   body.quad([XO,F,zg],[-XO,F,zg],[XO,GT,zg],[-XO,GT,zg],PT,[0,0,-1]);body.quad([XO,F,zg2],[-XO,F,zg2],[XO,GT,zg2],[-XO,GT,zg2],PT2,[0,0,1]);
   body.quad([XO,GT,zg],[-XO,GT,zg],[XO,GT,zg2],[-XO,GT,zg2],PT,[0,1,0]);
   for(const y of[F+.09,F+.2])body.geo(CM.box([.68,y,zg-.004],[-.68,y,zg-.004],.022,.008),PT3);
   // 駕駛艙後方護架（鳥居）：兩根立柱＋上橫桿＋直條，下段實心板
   const zh=zB-.045,yt2=yt-.06;body.quad([XI,F,zh],[-XI,F,zh],[XI,GT+.03,zh],[-XI,GT+.03,zh],PT2,[0,0,-1]);body.quad([XI,F,zh+.02],[-XI,F,zh+.02],[XI,GT+.03,zh+.02],[-XI,GT+.03,zh+.02],PT2,[0,0,1]);
   for(const s of[1,-1])body.geo(CM.box([s*.69,F,zh+.01],[s*.69,yt2,zh+.01],.035,.035),DK);
   body.geo(CM.box([.71,yt2,zh+.01],[-.71,yt2,zh+.01],.035,.04),DK);body.geo(CM.box([.69,GT+.03,zh+.01],[-.69,GT+.03,zh+.01],.03,.03),DK);
   for(let i=0;i<7;i++){const x=lerp(-.54,.54,i/6);body.geo(CM.box([x,GT+.03,zh+.01],[x,yt2,zh+.01],.014,.014),DK);}
   // 車尾：貨斗下的後燈（支架上）、後保桿、車架尾端、擋泥板
   for(const s of[1,-1]){body.geo(CM.box([s*.58,.555,P.ZR-.002],[s*.58,.555,P.ZR-.032],.2,.1),BK);lampB.geo(CM.T(new THREE.BoxGeometry(.17,.075,.012),s*.58,.555,P.ZR-.035),C.WHT);
    body.geo(CM.box([s*.69,.18,P.axR-.36],[s*.69,.44,P.axR-.36],.02,.22),BK);}
   body.geo(CM.box([.5,.4,P.ZR+.02],[-.5,.4,P.ZR+.02],.08,.07),DK);
   // 貨斗下：兩根車架、後軸＋差速器、鋼板彈簧、備胎（車底空間看得到後輪）
   for(const s of[1,-1]){body.geo(CM.box([s*.36,.4,zc-.05],[s*.36,.4,P.ZR+.03],.06,.08),DK);body.geo(CM.box([s*.5,.36,P.axR+.42],[s*.5,.36,P.axR-.42],.05,.035),DK);}
   body.geo(CM.cyl([P.trk-.06,P.rW,P.axR],[-(P.trk-.06),P.rW,P.axR],.04,.04,8),DK);body.geo(CM.T(new THREE.SphereGeometry(.11,10,6),0,P.rW,P.axR,0,0,0,1,.85,1),DK);
   body.geo(CM.T(new THREE.CylinderGeometry(.25,.25,.15,16),0,.42,P.ZR+.42,0,0,0),CM.lin(0x141518));body.geo(CM.box([.28,.36,-.55],[-.28,.36,-.55],.5,.12),DK);
   // 駕駛艙側面：門下方的踏階（後輪拱前面）
   for(const s of[1,-1])body.geo(CM.box([s*(nckSideX(S,.36,.25)-.02),.33,.08],[s*(nckSideX(S,.36,.25)-.02),.33,.36],.05,.03),DK);}};}
// 車身側面 x（跟 buildCarGen 同一套斷面公式），貼零件用
function nckSideX(S,y,z){const rnd=(d,L,D)=>{if(d>=L)return 0;const q=1-d/L;return D*(1-Math.sqrt(1-q*q));};const hs=S.H0-rnd(z-S.ZR,S.cR[0],S.cR[1])-rnd(S.ZF-z,S.cF[0],S.cF[1]),yb=S.belt(z);
 const t=[[yb-.008,S.sh[0]],[yb-.035,S.sh[1]],...S.SIDE.filter(s=>s[0]<yb-.04)];let f=t[t.length-1][1];
 if(y>=t[0][0])f=t[0][1];else for(let i=0;i<t.length-1;i++)if(y>=t[i+1][0]){const k=(y-t[i+1][0])/(t[i][0]-t[i+1][0]);f=lerp(t[i+1][1],t[i][1],k);break;}return f*hs;}
function nckSpecs(){for(const k in NCK_P){if(!CAR_SPECS[k])CAR_SPECS[k]=nckSpec(k,0);if(!CAR_SPECS[k+'lo'])CAR_SPECS[k+'lo']=nckSpec(k,1);}}
nckSpecs();
// 透過玻璃看到的座椅剪影：[前排 z, 第二排 z, 第三排 z, 頭枕 y, 頭枕 x, 後方深色玻璃 z]
Object.assign(CAR_INT,{keiht:[-.22,-1.08,-99,1.42,.3,-1.4],keitr:[.5,-99,-99,1.33,.3,-99]});
Object.assign(HQ_STYLE,{keiht:'kcap',keitr:'steel'});
// 碰撞框：原本 carCorners 假設前後懸一樣長（a、b 各加一半的懸長）；這兩台的重心不在車身中間（輕卡車引擎在座椅下、前軸 62%），
// 改用模型實際的最前、最後（車身＋燈＋車牌的包圍盒，輕卡車貨斗下的後燈也算），跟 [1.5-CARS] 露營車同一個做法
const NCK_BOX={};
function nckBox(t){if(!NCK_P[t])return null;if(NCK_BOX[t])return NCK_BOX[t];const P=carParts(t);let f=-9,r=9;
 for(const k of['body','lamp','head','plate','glass']){const g=P[k];if(!g)continue;g.computeBoundingBox();f=Math.max(f,g.boundingBox.max.z);r=Math.min(r,g.boundingBox.min.z);}
 return NCK_BOX[t]=[+(f+.005).toFixed(3),+(-r+.005).toFixed(3)];}
{const _cc=carCorners;carCorners=function(){const r=_cc.apply(this,arguments);try{const b=nckBox(VEH.type);if(b){r[0]=b[0];r[1]=b[1];}}catch(e){nckLog(e,'box');}return r;};}
Object.assign(F24_CARFAM,{keiht:'kei',keitr:'kei'});

// 高畫質輪胎：原本所有車共用無釘雪胎的塊狀胎紋；高頂輕自動車改成一般公路胎（4 條縱溝＋細刀槽、胎壁 155/65R14），輪框沿用 'cap'。輕卡車維持原本胎紋
{const _wd=hqWheelDraw;hqWheelDraw=function(g,style,bump){if(style!=='kcap')return _wd.apply(this,arguments);_wd.call(this,g,'cap',bump);
 try{const C=(col,b)=>bump?b:col;g.save();g.setTransform(1,0,0,1,0,0);
  g.fillStyle=C('#2b2d30','#cfcfcf');g.fillRect(512,0,512,256);
  g.fillStyle=C('#0f1012','#101010');for(const y of[62,104,152,194])g.fillRect(512,y-6,512,12);   // 縱溝（沿輪胎一圈）
  for(let x=512;x<1030;x+=18){g.fillRect(x,0,5,40);g.fillRect(x+9,216,5,40);}                        // 胎肩橫溝
  g.strokeStyle=C('#1a1b1e','#5a5a5a');g.lineWidth=1.5;for(let x=512;x<1030;x+=12){g.beginPath();g.moveTo(x,70);g.lineTo(x+5,96);g.stroke();g.beginPath();g.moveTo(x+6,160);g.lineTo(x+1,186);g.stroke();}
  g.fillStyle=C('#26282b','#808080');g.fillRect(512,350,512,56);g.fillStyle=C('#3b3e42','#d0d0d0');g.font='700 30px "Barlow Condensed",Arial,sans-serif';g.textBaseline='middle';
  for(let x=530;x<1024;x+=256){g.fillText('ALL ROAD',x,378);g.fillText('155/65R14',x+150,378);}g.restore();}catch(e){nckLog(e,'tyre');}};}

/* ---------- 選車資料、物理 ---------- */
// 有效功率 P：照 [GAME] D6 的做法（輕自動車標示 43 kW 在遊戲裡用 33 kW），標示功率 ×0.77：38 kW → 29.2 kW、34 kW → 26.1 kW；
// 0–100 的實測數字見 tnewcar161k（phys-0to100）。a、b＝重心到前、後軸；h＝重心高；Iz＝偏航慣量。
const NCK_G={
 keiht:{n:'高頂輕自動車（滑門）',seats:4,lay:'ff',d:'前驅／四驅',m:940,Iz:1350,a:.98,b:1.54,h:.70,Fmax:2900,P:29200,grp:[2],
  note:'黃牌、車高約 1.8 m：兩側電動滑門，上下車、放行李都方便；車又高又輕，側風一吹會偏，彎道車身晃得比較大，要早一點減速。'},
 keitr:{n:'輕卡車（2 人座）',seats:2,lay:'fr',d:'後驅／四驅',m:850,Iz:1150,a:.72,b:1.185,h:.62,Fmax:2900,P:26100,grp:[2],
  note:'不是一般租車：鄉下農家常見的小貨車，這裡讓你體驗看看。2 人座、後面是貨斗；空車後輪很輕，雪地起步和彎道後輪容易滑，四驅比較穩。'}};
for(const k in NCK_G){const g=NCK_G[k];GCARS[k]=g;CARS[k]={m:g.m,Iz:g.Iz,a:g.a,b:g.b,h:g.h,Fmax:g.Fmax,P:g.P};CAR_DESC[k]=g.n+'：'+g.note;TMASS[k]=g.m;}
Object.assign(GAERO,{keiht:.5,keitr:.52});Object.assign(GBRAKE40,{keiht:16.8,keitr:16.9});
{const i=GCAR_ORDER.indexOf('kei');for(const k of['keitr','keiht'])if(!GCAR_ORDER.includes(k))GCAR_ORDER.splice(i<0?GCAR_ORDER.length:i+1,0,k);}   // kei, keiht, keitr, aqua…
// 已經建好的車款格（開機時建的）補上新車卡片，位置照 GCAR_ORDER（跟 [1.5-CARS] c15Cards 同一個做法）
function nckCards(){for(const grid of document.querySelectorAll('.gm-cgrid'))for(const k of['keiht','keitr']){if(grid.querySelector('.gm-car[data-v="'+k+'"]'))continue;const G=GCARS[k],b=gameEl('button','gm-car',null,null);b.type='button';b.dataset.v=k;b.setAttribute('role','radio');
  b.innerHTML=gameCarImgTag('gm-cimg')+'<b></b><span class="gm-cmeta"></span><span class="gm-cnote"></span>';b.querySelector('b').textContent=G.n;b.querySelector('.gm-cmeta').textContent=G.seats+' 人座 · '+G.d;b.querySelector('.gm-cnote').textContent=G.note;
  const im=b.querySelector('img');if(im&&gameCarImg(k))im.src=gameCarImg(k);b.addEventListener('click',()=>gameSelectCar(k));
  const prev=GCAR_ORDER[GCAR_ORDER.indexOf(k)-1],pc=prev&&grid.querySelector('.gm-car[data-v="'+prev+'"]');if(pc)pc.after(b);else grid.appendChild(b);}
 for(const im of document.querySelectorAll('.gm-car img')){if(im.getAttribute('src'))continue;const b=im.closest('.gm-car'),u=b&&gameCarImg(b.dataset.v);if(u)im.src=u;}}
{const _cs=gameCarsSync;gameCarsSync=function(){try{nckCards();}catch(e){nckLog(e,'cards');}return _cs.apply(this,arguments);};}

/* ---------- 驅動說明、行前說明（輕卡車兩驅：換成自己的後驅提醒） ---------- */
const NCK_FR='你選的是後驅、兩驅的輕卡車：空車時後輪很輕，雪地起步、上坡、彎中鬆油門時後輪容易打滑甩尾——雪地建議切四驅。';
{const _dl=gameDriveLabel;gameDriveLabel=function(){_dl.apply(this,arguments);try{const seg=document.querySelector('[data-set="drive"]'),p=seg&&seg.parentNode.querySelector('p');
  if(p&&settings.car==='keitr')p.textContent='輕卡車空車時後輪很輕：雪地起步、上坡後輪容易空轉，彎中鬆油門車尾容易滑出——鄉下常見四驅，雪地建議選四驅。';}catch(e){nckLog(e,'drive label');}};}
function nckBriefNote(){const n=$('brNote');if(!n)return;const t=gameTxt(n);let u=t.split(NCK_FR).join(GFR_NOTE);if(VEH.type==='keitr')u=u.split(GFR_NOTE).join(NCK_FR);if(u!==t)n.textContent=u;}
{const _ob=openBrief;openBrief=function(i){const r=_ob.apply(this,arguments);try{nckBriefNote();}catch(e){nckLog(e,'brief');}return r;};}
{const _bf=gameBriefFrNote;gameBriefFrNote=function(){try{const n=$('brNote');if(n){const t=gameTxt(n),u=t.split(NCK_FR).join(GFR_NOTE);if(u!==t)n.textContent=u;}}catch(e){nckLog(e,'brief fr');}_bf.apply(this,arguments);try{nckBriefNote();}catch(e){nckLog(e,'brief fr2');}};}

/* ---------- 側風（keiht／keitr）：低頻陣風 × 側面積 ---------- */
const NCK_SIDE={keiht:{A:4.6,e:.18},keitr:{A:3.0,e:.12}};   // 側面積（m²，離地 0.2 m 以上的投影）、風壓中心在重心前方幾 m
function nckWind(t,lv){// 0～1 的陣風強度（幾個不同週期的正弦疊起來，只在正值時吹）；有收費站的關卡（高速公路）較強
 const g=.55*Math.sin(t*.21+1.3)+.3*Math.sin(t*.53+.4)+.15*Math.sin(t*1.37+2.1);const sgn=Math.sin(t*.047+.7)>=0?1:-1;
 const base=lv&&lv.etc&&lv.etc.length?1:.7;return sgn*Math.max(0,g-.15)/.85*base;}
{const _ph=physStep;physStep=function(dt,inp){const r=_ph.apply(this,arguments);const S=NCK_SIDE[VEH.type];if(!S)return r;
  try{const c=sim,u=c.u||0;if(state!=='run'||u<11){NCK.gust=0;return r;}
   const w=7*nckWind(c.t||stats.t||0,L),vr=Math.hypot(u,w),F=.5*1.2*.9*S.A*w*vr*ss(11,16,u);   // 風速最大約 7 m/s；時速 40～58 逐漸加入
   c.v+=F/VEH.m*dt;c.r+=F*S.e/VEH.Iz*dt;NCK.gust=F;NCK.gustMax=Math.max(NCK.gustMax,Math.abs(F));
   if(!NCK.said.gust&&Math.abs(F)>VEH.m*.25&&!(typeof guide!=='undefined'&&(guide.demo||guide.quiet))){NCK.said.gust=1;coach('一陣側風：車子被吹偏了。握穩方向盤、稍微減速，不要急打方向','warn',3,2);}}catch(e){nckLog(e,'wind');}
  return r;};}

/* ---------- 車內：鏡頭位置、高畫質 CK14、標準 F24 ---------- */
const NCK_EYE={keiht:{dz:.45},keitr:{dz:1.3}};   // 原本鏡頭在車頭後 2.25 m；輕卡車駕駛座在前輪上方（車頭後約 0.95 m）
{const _cc=visCockpitCam;visCockpitCam=function(){_cc.apply(this,arguments);try{if(!car)return;const E=NCK_EYE[car.userData.type];if(!E)return;
  const q=new THREE.Quaternion(),v=new THREE.Vector3(0,0,E.dz);car.userData.body.getWorldQuaternion(q);v.applyQuaternion(q);camera.position.add(v);camera.updateMatrixWorld();sky.position.copy(camera.position);}catch(e){nckLog(e,'eye');}};}
// 標準畫質：v24 輕自動車家族；輕卡車改成直立擋風玻璃、平地板、儀表放中間、收音機
Object.assign(F24_CARX,{keiht:{meter:'center',theme:'teal',wheel:{sp:3,r:.18,t:.019},screen:'small',eye:.05,
  c:{top:'#5d6064',top2:'#53565a',face:'#dcd8ce',low:'#c2bdb2',trim:'#6fb3c8',door:'#d2cec4',door2:'#9fb9c2',head:'#dedad2',arm:'#bdb8ad',sil:'#e8e6e0'}},
 keitr:{gV:[.82,.28],gB:-.3,pil:[.33,-1.0],dY:-.3,dZ1:-.6,face:-.58,flat:1,meter:'binnacle',theme:'white',wheel:{sp:2,r:.19,t:.021},shift:'dash',screen:'radio',eye:.04,
  c:{top:'#55575a',top2:'#4b4d50',face:'#5e6064',low:'#45474a',trim:'#7c7f83',door:'#6c6e72',door2:'#55575b',head:'#a9a7a1',arm:'#626468',sil:'#9a9da1'}}});
// 高畫質：高頂輕自動車＝原本輕自動車的儀表板（中央儀表、儀表板排檔），擋風玻璃更高更直、淺灰＋湖水藍；輕卡車＝廂型車式直立玻璃、窄車身、2 輻大方向盤
CK14_SPEC.keiht=Object.assign({},CK14_SPEC.kei,{gB:-.31,gZ:-1.0,tY:.42,tZ:-.56,eye:-.04,wheel:{sp:3,r:.178,t:.019,pad:'round'},
 c:{top:'#5d6064',top2:'#53565a',face:'#dcd8ce',trim:'#6fb3c8',low:'#c2bdb2',pil:'#5e6266',head:'#dedad2',door:'#d2cec4',door2:'#5a6064',arm:'#bdb8ad',acc:'#5fd0e8'},
 mt:{top:0,face:0,low:0,pil:5},ex:['tray','cup'],theme:'teal'});
CK14_SPEC.keitr=Object.assign({},CK14_SPEC.hiace,{gB:-.36,gZ:-.78,tY:.37,tZ:-.6,pR:.32,pL:-1.06,pw:.075,qw:0,dY:-.36,dZ:-.57,face:-.62,fZ:-.53,lip:.015,van:1,flat:1,
 meter:'van',wheel:{sp:2,r:.19,t:.022,pad:'square',van:1},wb:[-.42,-.47,-.62],scr:{k:'portable',w:.14,h:.085},shift:'dash',eye:.04,
 c:{top:'#55575a',top2:'#4b4d50',face:'#5e6064',trim:'#7c7f83',low:'#45474a',pil:'#4a4c4f',head:'#a9a7a1',door:'#6c6e72',door2:'#55575b',arm:'#626468',acc:'#8fe0a0'},
 mt:{top:0,face:0,low:0,pil:5},ex:['radio'],theme:'white'});

/* ---------- 聲音：三缸自然進氣（輕卡車：隔音少、比較粗） ---------- */
Object.assign(G24_CARSND,{keiht:'kei3',keitr:'kei3'});
if(G24_CARX.kei){G24_CARX.keiht=Object.assign({},G24_CARX.kei,{ins:.08});G24_CARX.keitr=Object.assign({},G24_CARX.kei,{pitch:.96,sub:.2,exh:.85,drive:.62,ins:0,bright:1.4});}
if(G24_VOX.kei){G24_VOX.keiht=Object.assign({},G24_VOX.kei,{loud:1.75});G24_VOX.keitr=Object.assign({},G24_VOX.kei,{loud:2.0});}
if(typeof FX_CAR!=='undefined'&&FX_CAR.kei){FX_CAR.keiht=FX_CAR.kei;FX_CAR.keitr=Object.assign({},FX_CAR.kei,{p:1.2});}

/* ---------- 出發：教練提醒（依車款、季節輪流） ---------- */
function nckWinter(){try{const s=L&&L.season;if(s&&s!=='all')return s==='winter';return !(L&&L.g19&&settings.season&&settings.season!=='winter');}catch(e){return true;}}
{const _sr=startRun;startRun=function(){const r=_sr.apply(this,arguments);
  try{NCK.said={};NCK.gust=0;const lv=LEVELS[levelIdx],k=VEH.type;
   if(NCK_G[k]&&state==='run'&&!tut&&lv&&!lv.quiz){let T;const w=nckWinter();
    if(k==='keiht')T=['車高、車身輕：橋上、隧道出口、海邊會被側風吹偏，握穩方向盤、稍微減速','重心高：彎道前先減速，車身側傾比一般車大','電動滑門：開門前看後方有沒有機車、腳踏車，停車位置留出開門空間'];
    else T=w?['輕卡車空車後輪很輕：雪地起步、彎中油門要很輕，後輪容易滑——切四驅比較穩','車頭就是駕駛座、沒有引擎蓋：跟前車多留車距，撞到時沒有緩衝']:
     ['車頭就是駕駛座、沒有引擎蓋：跟前車多留車距，撞到時沒有緩衝','鄉下農道很窄：會車時靠左停下讓對方先過，小心路邊的水溝','空車後輪輕：急煞、下雨時後輪容易先打滑，煞車提早、輕踩'];
    const n=NCK.tipN[k]=(NCK.tipN[k]||0);NCK.tipN[k]++;coach(T[n%T.length],k==='keitr'&&w&&n%T.length===0?'warn':'info',3.4,2);}}catch(e){nckLog(e,'start');}
  return r;};}

/* ---------- 開機時：存檔裡選的是新車（原本的檢查在這段之前，那時還不認得） ---------- */
try{const s0=JSON.parse(localStorage.getItem('snowdojo.settings')||'null');if(s0&&NCK_G[s0.car]&&settings.car!==s0.car){settings.car=s0.car;applyCar(settings.car);try{ensurePlayerCar();}catch(e){}try{setPlayerPaint();}catch(e){}}}catch(e){nckLog(e,'restore');}
try{nckCards();gameCarsSync();}catch(e){nckLog(e,'init');}
queueMicrotask(()=>{try{nckCards();}catch(e){nckLog(e,'imgs');}});
try{if(window.__dojo)window.__dojo.nck161={nckBox,NCK,NCK_P,NCK_G,NCK_FR,NCK_SIDE,NCK_EYE,nckSpec,nckSideX,nckWind};}catch(e){}
})();
