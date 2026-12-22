/* ===== [1.6.1-BIG] 大型車升級到 [1.6-EMG] 救護車／警車水準（使用者 2026-12-20：「所有的交通工具都得提高到救護車、警察車水準」） =====
   範圍：路線巴士（市區大雪、京都）、觀光巴士（富士、日光、箱根）、4t 箱型貨車（山路大雪卡在坡上的貨車、京都臨停貨車）、10t 大貨車（山路大雪對向）、
   2t 箱型貨車（一般駕駛關的慢車）、撒鹽車（GT salt）、除雪車（GT plow、山路大雪的除雪 NPC）。
   做法：駕駛艙／巴士車身用遊戲本身的參數化車殼（buildCarGen：側面斷面＋車頂斷面 loft、門縫、車窗、燈，高畫質再加 hqParts 零件），
   貨箱、底盤、輪子（多軸、後輪雙胎、鋼圈螺帽）、貨斗、除雪板另外建在同一個車身網格裡（不經過 carBake 的輪拱暗化）。
   LOD：近（< 38 m；高畫質以上＝完整車殼＋零件＋hqParts，標準＝簡化車殼、少零件）、中（38～110 m，1 個頂點色網格約 1k 三角形）、遠（> 110 m，約 200）。同一車型共用幾何；材質共用。
   只換外觀：碰撞框、AI、尺寸判定都不變（原本 v22 換殼的 dims／尾燈材質 userData.tl／黃燈與光暈 Sprite 都保留）。
   文字都是一般字（「駅前」「貸切」「乗車口」「除雪」…），車牌虛構，沒有真實公司名稱、標誌或車款造型。
   測試掛勾 window.__dojo.big16。 */
const BIG={err:0,geo:{},far:{},tex:null,mats:null,plateG:null,stat:{built:0,swap:0},D:[38,110],objs:new Set()};
function bigLog(e,w){if(BIG.err++<6){console.warn('[1.6.1-BIG]',w,e);try{__elog(e,'big161 '+w);}catch(_){}}}
const BG_C=h=>CM.lin(h);
// 方塊（頂點色）
function bgBox(b,x0,x1,y0,y1,z0,z1,col){b.geo(CM.T(new THREE.BoxGeometry(Math.abs(x1-x0),Math.abs(y1-y0),Math.abs(z1-z0)),(x0+x1)/2,(y0+y1)/2,(z0+z1)/2),col);}
function bgCyl(b,a,c,r,seg,col,r2){b.geo(CM.cyl(a,c,r,r2==null?r:r2,seg||8),col);}
// 只畫一面的四邊形（法線朝 n）
function bgQ(b,a,c,d,e,col,n){b.quad(a,c,d,e,col,n);}

/* ---------- 輪子：輪胎（圓肩、胎紋）＋鋼圈（碟形、輪轂、螺帽、通氣孔）；軸向 x，外側 +x ----------
   kind：'f' 前輪（輪轂凸出）、'd' 後輪雙胎外側（碟形較深）、'b' 巴士；q：2 近、1 中 */
function bgWheelParts(r,w,kind,q,o){o=o||{};const key=[r,w,kind,q,o.rim||'',o.chain?1:0].join('|');BIG.wh=BIG.wh||{};if(BIG.wh[key])return BIG.wh[key];
 const seg=q>=2?16:10,rr=r*(o.rr||.6),dish=kind==='d'?.32:kind==='b'?.12:.16,TIRE=BG_C(0x17181a),TSW=BG_C(0x222326),RIM=BG_C(o.rim||'#c9cdd1'),RIMD=BG_C('#8e959c'),HUB=BG_C('#6b7178'),NUT=BG_C('#d9dde0');
 // 斷面（半徑，軸向 y）：內側封口 → 內胎側 → 胎面 → 外胎側 → 鋼圈碟 → 輪轂
 const P=[[r*.86,-w*.5],[r*.975,-w*.47],[r,-w*.38],[r,w*.38],[r*.975,w*.47],[r*.9,w*.5],[rr*1.02,w*.47],[rr,w*.44],
  [rr*.72,w*(.44-dish)],[rr*.46,w*(.44-dish)],[rr*.4,w*(.5-dish*.6)],[rr*.3,w*(kind==='f'?.6:.5-dish*.4)],[0,w*(kind==='f'?.62:.52-dish*.4)]];
 const g=new THREE.LatheGeometry(P.map(p=>new THREE.Vector2(p[0],p[1])),seg);g.rotateZ(-Math.PI/2);   // 繞 y 轉 → 軸改成 x（外側 +x）
 const col=(x,y,z)=>{const rad=Math.hypot(y,z);return rad>rr*1.03?(Math.abs(x)>w*.45?TSW:TIRE):rad>rr*.86?RIM:rad>rr*.5?RIMD.clone().lerp(RIM,.55):HUB;};
 const parts=[[g,col]];
 if(q>=2){const nN=kind==='b'?8:6,ny=w*(kind==='f'?.6:.52-dish*.4)+.012;
  for(let k=0;k<nN;k++){const a=k/nN*Math.PI*2,c=new THREE.CylinderGeometry(.021,.021,.04,5);c.rotateZ(Math.PI/2);c.translate(ny,Math.sin(a)*rr*.36,Math.cos(a)*rr*.36);parts.push([c,NUT]);}
  for(let k=0;k<4;k++){const a=(k+.5)/4*Math.PI*2,c=new THREE.CircleGeometry(rr*.09,6);c.rotateY(Math.PI/2);c.translate(w*(.44-dish*.72)+.004,Math.sin(a)*rr*.62,Math.cos(a)*rr*.62);parts.push([c,BG_C('#1d1f22')]);}
  // 胎紋：胎面上斜向的溝（暗色細條）
  for(let k=0;k<seg;k++){const a=k/seg*Math.PI*2,c=new THREE.PlaneGeometry(w*.62,.022);c.rotateX(-a);c.translate(0,Math.sin(a)*(r+.003),Math.cos(a)*(r+.003));parts.push([c,BG_C(0x0b0c0d)]);}}
 if(o.chain)for(let k=0;k<(q>=2?10:6);k++){const a=(k+.25)/(q>=2?10:6)*Math.PI*2,c=new THREE.PlaneGeometry(w*1.04,.045);c.rotateX(-a);c.translate(0,Math.sin(a)*(r+.008),Math.cos(a)*(r+.008));parts.push([c,BG_C('#5b6168')]);}
 return BIG.wh[key]=parts;}
// 放一個輪子（s：+1 左側、-1 右側），dual＝後輪雙胎（內側多一顆胎）
function bgWheel(b,x,y,z,r,w,s,kind,q,o){const parts=bgWheelParts(r,w,kind,q,o),m=new THREE.Matrix4().makeRotationY(s>0?0:Math.PI).setPosition(x,y,z);
 for(const[g,c]of parts){const k=g.clone().applyMatrix4(m);b.geo(k,c);}
 if(o&&o.dual){const ip=bgWheelParts(r,w,'d',1,{rr:o.rr}),m2=new THREE.Matrix4().makeRotationY(s>0?0:Math.PI).setPosition(x-s*(w+.03),y,z);b.geo(ip[0][0].clone().applyMatrix4(m2),ip[0][1]);}}

/* ---------- 貼花／發光圖集（1024×512，每格 128×64）：文字、行先、記號；發光用的白色格 ---------- */
const BG_CELL={dest:[0,0,4,1],destC:[4,0,4,1],kasi:[0,1,2,1],nori:[2,1,2,1],ori:[4,1,2,1],anzen:[6,1,2,1],
 haisou:[0,2,4,1],yusou:[4,2,4,1],sanpu:[0,3,4,1],josetsu:[4,3,2,1],sokudo:[6,3,2,1],num:[0,4,2,1],white:[2,4,1,1],amber:[3,4,1,1],wave:[4,4,4,1],
 kanko:[0,5,4,1],seg:[4,5,4,1],red:[3,6,1,1],plateG:[0,6,2,1],plateW:[0,7,2,1]};
function bgAtlas(){if(BIG.tex)return BIG.tex;BIG.tex=canvasTex(1024,512,(g)=>{g.clearRect(0,0,1024,512);const F='"Hiragino Sans","Noto Sans CJK JP","Noto Sans JP",sans-serif';
  const cell=(k,fn)=>{const[x,y,w,h]=BG_CELL[k];g.save();g.translate(x*128,y*64);g.beginPath();g.rect(0,0,w*128,h*64);g.clip();fn(w*128,h*64);g.restore();};
  const txt=(t,col,sz,x,y,wt,al)=>{g.fillStyle=col;g.font=(wt||800)+' '+sz+'px '+F;g.textAlign=al||'center';g.textBaseline='middle';g.fillText(t,x,y);};
  // 巴士行先（LED 橘色字，黑底）：路線番號＋行先
  cell('dest',(w,h)=>{g.fillStyle='#08090a';g.fillRect(0,0,w,h);g.fillStyle='#ffb02a';g.fillRect(8,10,86,44);g.fillStyle='#08090a';txt('12',g.fillStyle,40,51,33);txt('駅前',  '#ffb02a',44,300,34,900);txt('経由 市役所','#ffb02a',16,300,58,600);});
  cell('destC',(w,h)=>{g.fillStyle='#08090a';g.fillRect(0,0,w,h);txt('貸切','#ffd27a',46,256,33,900);});
  cell('kasi',(w,h)=>{g.fillStyle='#f4f2ea';g.fillRect(4,6,w-8,h-12);g.strokeStyle='#b0141a';g.lineWidth=4;g.strokeRect(8,10,w-16,h-20);txt('貸 切','#b0141a',34,w/2,h/2+1,900);});
  cell('nori',(w,h)=>{g.fillStyle='#1f5fa8';g.fillRect(6,12,w-12,h-24);txt('乗車口','#ffffff',26,w/2,h/2+1,800);});
  cell('ori',(w,h)=>{g.fillStyle='#b0141a';g.fillRect(6,12,w-12,h-24);txt('降車口','#ffffff',26,w/2,h/2+1,800);});
  cell('anzen',(w,h)=>{g.fillStyle='#1d6b3a';g.fillRect(6,10,w-12,h-20);txt('安全運転','#ffffff',28,w/2,h/2+1,900);});
  cell('haisou',(w,h)=>{txt('地域配送','#2a5e9a',52,w/2,h/2+2,900);});
  cell('yusou',(w,h)=>{txt('長距離輸送','#24583f',46,w/2,h/2+2,900);});
  cell('sanpu',(w,h)=>{txt('凍結防止剤散布車','#1d2023',36,w/2,h/2+2,900);});
  cell('josetsu',(w,h)=>{g.fillStyle='#1d2023';g.fillRect(4,8,w-8,h-16);txt('除 雪','#f2c21a',34,w/2,h/2+1,900);});
  cell('sokudo',(w,h)=>{g.fillStyle='#f4f4f0';g.beginPath();g.arc(48,32,26,0,7);g.fill();g.strokeStyle='#c8161b';g.lineWidth=6;g.beginPath();g.arc(48,32,23,0,7);g.stroke();txt('90','#1d2023',22,48,33,900);
   txt('速度抑制','#f4f4f0',17,170,22,800);txt('装置付','#f4f4f0',17,170,44,800);});
  cell('num',(w,h)=>{txt('3','#1d2023',50,w/2,h/2+2,900);});
  cell('white',(w,h)=>{g.fillStyle='#ffffff';g.fillRect(0,0,w,h);});
  cell('amber',(w,h)=>{g.fillStyle='#ffa21a';g.fillRect(0,0,w,h);});
  cell('red',(w,h)=>{g.fillStyle='#ff2a1a';g.fillRect(0,0,w,h);});
  // 原創波浪記號（貨箱側面）
  cell('wave',(w,h)=>{for(let i=0;i<3;i++){g.strokeStyle=['#2a5e9a','#3f8fd0','#8cc6ea'][i];g.lineWidth=7;g.beginPath();for(let x=0;x<=w;x+=8){const y=18+i*14+Math.sin(x/38+i)*7;x?g.lineTo(x,y):g.moveTo(x,y);}g.stroke();}});
  // 觀光巴士側面：原創斜線（金＋酒紅）
  cell('kanko',(w,h)=>{txt('SIGHTSEEING','#8a1c2b',40,w/2,h/2+2,800);});
  cell('seg',(w,h)=>{g.fillStyle='#7a1a26';g.beginPath();g.moveTo(0,h);g.lineTo(w*.55,0);g.lineTo(w*.72,0);g.lineTo(w*.17,h);g.fill();g.fillStyle='#c9a04a';g.beginPath();g.moveTo(w*.2,h);g.lineTo(w*.75,0);g.lineTo(w*.82,0);g.lineTo(w*.27,h);g.fill();});
  // 綠色營業車牌、白色自家用車牌（虛構號碼）
  const plate=(k,bg,fg,top,bot)=>cell(k,(w,h)=>{g.fillStyle=bg;g.fillRect(2,2,w-4,h-4);g.strokeStyle=fg;g.lineWidth=3;g.strokeRect(5,5,w-10,h-10);txt(top,fg,15,w/2,19,700);txt(bot,fg,26,w/2+4,44,800);});
  plate('plateG','#1f6a3e','#f2f2ec','練馬 130','か 2-58');plate('plateW','#f4f4ee','#1d6b3a','練馬 400','せ 7-21');});
 return BIG.tex;}
function bgMats(){if(BIG.mats)return BIG.mats;const t=bgAtlas(),sh=m=>{m.userData.shared=true;return m;};
 BIG.mats={decal:sh(new THREE.MeshLambertMaterial({map:t,transparent:true,alphaTest:.35,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})),
  glow:sh(new THREE.MeshBasicMaterial({map:t,vertexColors:true})),plate:sh(new THREE.MeshBasicMaterial({map:t})),far:sh(new THREE.MeshLambertMaterial({vertexColors:true}))};return BIG.mats;}
// 圖集貼片（PlaneGeometry，uv 對到格子；face：'L' +x、'R' −x、'F' +z、'B' −z），放進 list（[材質, 幾何]）
function bgDecal(list,mat,cell,w,h,x,y,z,face,tilt){const g=new THREE.PlaneGeometry(w,h),[cx,cy,cw,ch]=BG_CELL[cell],uv=g.attributes.uv;
 for(let i=0;i<uv.count;i++){const u=uv.getX(i),v=uv.getY(i);uv.setXY(i,(cx+u*cw)*128/1024,1-(cy+(1-v)*ch)*64/512);}
 if(tilt)g.rotateX(tilt);const ry=face==='L'?Math.PI/2:face==='R'?-Math.PI/2:face==='B'?Math.PI:0;if(ry)g.rotateY(ry);g.translate(x,y,z);
 if(mat===bgMats().glow){const c=new Float32Array(uv.count*3).fill(1);g.setAttribute('color',new THREE.BufferAttribute(c,3));}list.push([mat,g]);return g;}
// 發光小方塊（燈、示廓燈）：顏色格 white／amber／red，乘頂點色
function bgGlowBox(list,cell,w,h,d,x,y,z,k){const g=new THREE.BoxGeometry(w,h,d).toNonIndexed(),[cx,cy]=BG_CELL[cell],uv=g.attributes.uv,n=uv.count;for(let i=0;i<n;i++)uv.setXY(i,(cx+.5)*128/1024,1-(cy+.5)*64/512);
 const c=new Float32Array(n*3).fill(k||1);g.setAttribute('color',new THREE.BufferAttribute(c,3));g.translate(x,y,z);list.push([bgMats().glow,g]);return g;}
// 車牌貼片（營業用綠牌 big／一般白牌）
function bgPlate(list,green,x,y,z,face,big){return bgDecal(list,bgMats().plate,green?'plateG':'plateW',big?.44:.33,big?.22:.165,x,y,z,face);}
// 依材質合併 [材質, 幾何] 清單（position／normal／uv／color），回傳 [[材質, 幾何], …]（幾何共用）
function bgMergeList(list){const by=new Map();for(const[m,g]of list){let a=by.get(m);if(!a)by.set(m,a=[]);a.push(g.index?g.toNonIndexed():g);}const out=[];
 for(const[m,gs]of by){const G=bgCat(gs);G.userData.shared=true;out.push([m,G]);}return out;}
// 串接幾何：屬性取聯集，缺的補 0（color 補 1）
function bgCat(gs){const names=new Set(),size={};for(const g of gs)for(const k in g.attributes){names.add(k);size[k]=g.attributes[k].itemSize;}
 let n=0;for(const g of gs)n+=g.attributes.position.count;const G=new THREE.BufferGeometry();
 for(const k of names){const s=size[k],A=new Float32Array(n*s);if(k==='color')A.fill(1);let o=0;for(const g of gs){const c=g.attributes.position.count,a=g.attributes[k];if(a){const src=a.array;if(src.length>=c*s)A.set(src.subarray(0,c*s),o*s);}o+=c;}
  G.setAttribute(k,new THREE.BufferAttribute(A,s));}
 G.computeBoundingSphere();return G;}
// 頂點色高度暗化（車底、輪子附近暗一點；取代 carBake 的輪拱暗化）
function bgAO(buf,y0,y1){const P=buf.P,C=buf.C;for(let i=0;i<P.length;i+=3){const k=lerp(.55,1,CM.ss(y0,y1,P[i+1]));C[i]*=k;C[i+1]*=k;C[i+2]*=k;}}
// 反解 yRoof：在 [za,zb] 找 yRoof(z)=y 的 z（單調段）
function bgInv(f,y,za,zb){let a=za,b=zb,fa=f(a)-y;for(let i=0;i<30;i++){const m=(a+b)/2,fm=f(m)-y;if((fm<0)===(fa<0)){a=m;fa=fm;}else b=m;}return(a+b)/2;}
// 沿車身側面的貼皮：y0／y1 可以是數字或 z 的函式；sides：[1,-1]
function bgStrip(c,buf,y0,y1,z0,z1,off,col,dz,sides){const {S,hs,belt}=c,F=v=>typeof v==='function'?v:()=>v,Y0=F(y0),Y1=F(y1);dz=dz||.1;
 for(const sx of sides||[1,-1])for(let z=z0;z<z1-1e-6;z+=dz){const za=z,zb=Math.min(z1,z+dz);const A0=Math.max(Y0(za),emgArchY(S,za)+.01),B0=Math.max(Y0(zb),emgArchY(S,zb)+.01),A1=Y1(za),B1=Y1(zb);
  if(A0>=A1-.002||B0>=B1-.002)continue;const P=(y,z)=>[sx*(emgSideX(S,hs,belt,Math.min(y,belt(z)-.04),z)+off),y,z];buf.quad(P(A0,za),P(B0,zb),P(A1,za),P(B1,zb),col,[sx,0,0]);}}

// 車窗那一段（greenhouse）的側面 x：照 buildCarGen 的 ghHalf 算（t：0 車頂邊 → 1 腰線）
function bgHs(S,z){const rnd=(d,L,D)=>{if(d>=L)return 0;const q=1-d/L;return D*(1-Math.sqrt(1-q*q));};return S.H0-rnd(z-S.ZR,S.cR[0],S.cR[1])-rnd(S.ZF-z,S.cF[0],S.cF[1]);}
function bgGhP(S,t,z){const yR=S.yRoof(z),yb=S.belt(z),h=yR-yb,sd=Math.min(.06,h*.6),xr=S.xr(z),xb=S.xbF*bgHs(S,z);return[lerp(xr+.012,xb,t)+.012*Math.sin(Math.PI*t),lerp(yR-sd,yb+.004,t)];}
// 窗柱：玻璃帶上的黑色細條（兩側），off 往外
function bgPillars(X,S,col,off){const g0=S.gTop||.075;for(const[z0,z1]of S.pillars||[])for(const s of[1,-1]){const n=3;for(let i=0;i<n;i++){const ta=lerp(g0,.9,i/n),tb=lerp(g0,.9,(i+1)/n),A=bgGhP(S,ta,z0),B=bgGhP(S,ta,z1),C2=bgGhP(S,tb,z0),D2=bgGhP(S,tb,z1);
  X.quad([s*(A[0]+off),A[1],z0],[s*(B[0]+off),B[1],z1],[s*(C2[0]+off),C2[1],z0],[s*(D2[0]+off),D2[1],z1],col,[s,0,0]);}}}
/* ---------- 巴士規格（路線巴士 route／觀光巴士 coach）：長 10.8、寬 2.45；原點在車身中點 ---------- */
function bgBusSpec(coach,snow){const ZF=5.4,ZR=-5.4,H0=1.225,yR=coach?3.2:3.0,bl=coach?1.45:1.28,blF=coach?1.08:.92,wsB=blF+.06,zw0=ZF-.04,zw1=ZF-.24,zRr=ZR+.16,ss=CM.ss,cl=CM.cl;
 const win=coach?[[-5.2,-3.6],[-3.55,-1.95],[-1.9,-.3],[-.25,1.35],[1.4,3.0],[3.05,4.3],[4.36,ZF-.2]]:[[-5.2,-4.0],[-3.95,-2.75],[-2.7,-1.5],[-1.45,-.15],[-.1,.95],[1.0,2.2],[2.25,3.45],[3.5,4.3],[4.36,ZF-.2]];
 const bands=[[win[0][0],win[win.length-1][1],'g']],pillars=[];for(let i=0;i<win.length-1;i++)pillars.push([win[i][1],win[i+1][0]]);   // 一整條玻璃帶，窗柱另外貼（少很多斷面）
 const yRoof=z=>{if(z>=zw1){const t=cl((zw0-z)/(zw0-zw1),0,1);return wsB+(yR-wsB)*(1-Math.pow(1-t,1.6));}if(z>=zRr)return yR+.012*Math.sin(Math.PI*(zw1-z)/(zw1-zRr));const t=cl((z-ZR)/(zRr-ZR),0,1);return bl+.08+(yR-bl-.08)*(1-Math.pow(1-t,2.2));};
 const gz=[ZR,ZR+.004,ZR+.012,ZR+.03,ZR+.06,ZR+.1,zRr];for(let z=-4.8;z<4.7;z+=.6)gz.push(z);gz.push(zw1-.25,zw1-.1,zw1,zw1+.03,zw1+.07,zw1+.11,zw1+.15,zw1+.18,zw0);
 const S={wid:2.45,ht:yR,ZF,ZR,axF:3.4,axR:-2.8,rW:.5,arR:.585,trk:H0-.25,tw:.3,H0,cF:[.36,.1],cR:[.24,.08],sh:[.985,.995],top:[.45,.78,.9],xbF:.975,
  sill:z=>.34+.04*ss(ZF-.2,ZF,z)+.06*ss(ZR+.3,ZR,z),yF:.22,
  belt:z=>z>ZF-1.06?bl-(bl-blF)*ss(ZF-1.06,ZF-1.0,z):bl,
  warp:(y,z)=>{let d=0;if(z>ZF-.25){const t=ss(ZF-.25,ZF,z);d-=t*(.025*cl((.42-y)/.12,0,1));}if(z<ZR+.2){const t=ss(ZR+.2,ZR,z);d+=t*.015*cl((.5-y)/.15,0,1);}return d;},
  SIDE:[[bl-.08,.996],[bl-.4,1],[.7,1],[.45,.992]],cladY:()=>0,cladCol:'PAINT',cy:1.0,darkF:.3,darkR:.32,
  doorZ:coach?[ZF-.25]:[ZF-.25],rail:null,zx:[ZF-1.06,ZF-1.0],
  zRf:zw1,zRr,yRoof,gz,xr:z=>H0*.955-.03*ss(zw1-.05,zw0,z)-.02*ss(zRr,ZR,z),
  bands,gTop:coach?.13:.3,wsW:.93,blW:.82,aCol:'PAINT',cCol:'PAINT',roofCol:'PAINT',beltCol:'PAINT',
  mir:ZR+.4,mirY:coach?1.1:1.05,plF:.45,plR:.66,tailY:.95,tailX:H0-.3,hoodZ:ZF-.1,hoodTilt:0,coach,snow,win,pillars,bus:1,
  details(c){const {C,body,glassB,lampB,headB,ribbon,patch,K,sym,onEnd}=c,L=c.S.lod&&!c.S.bus,BK=BG_C(0x15171a),DK=BG_C(0x2a2d31),GY=BG_C(0x8c9298),AMB=BG_C(0xff9a1a);
   // 前：大燈（下角）、方向燈、保險桿、通風口
   ribbon(body,1,.58,.84,onEnd(H0*.5,.07),.004,BK);ribbon(headB,1,.62,.8,onEnd(H0*.54,.05),.008,C.WHT);ribbon(body,1,.84,.9,onEnd(H0*.62,.05),.006,AMB);
   patch(body,1,K(-H0*.98),K(H0*.98),.3,.56,.01,DK,1);ribbon(body,1,.3,.56,onEnd(H0*.9,.3),.01,DK);
   if(!L)for(let i=0;i<4;i++)patch(body,1,K(-.42),K(.42),.62+i*.05,.64+i*.05,.006,BK,1);
   // 後：直立尾燈、引擎蓋百葉、保險桿
   ribbon(body,-1,.52,1.32,onEnd(H0*.7,.05),.004,BK);ribbon(lampB,-1,.56,1.28,onEnd(H0*.74,.035),.007,C.WHT);ribbon(body,-1,1.32,1.4,onEnd(H0*.74,.035),.006,AMB);
   patch(body,-1,K(-.62),K(.62),.5,1.12,.006,DK,2);if(!L)for(let i=0;i<9;i++)patch(body,-1,K(-.58),K(.58),.55+i*.064,.575+i*.064,.01,BK,1);
   patch(body,-1,K(-H0*.98),K(H0*.98),.32,.5,.012,DK,1);ribbon(body,-1,.32,.5,onEnd(H0*.9,.25),.012,DK);
   // 側面：裙邊、塗裝線
   bgStrip(c,body,.34,.42,ZR+.05,ZF-.05,.005,BK,.25);
   if(coach){const P1=BG_C(0x7a1a26),G1=BG_C(0xc9a04a);
    bgStrip(c,body,z=>.5+.06*Math.max(0,z),z=>.86+.11*Math.max(0,z),ZR+.3,ZF-.6,.004,P1,.2);bgStrip(c,body,z=>.9+.11*Math.max(0,z),z=>.95+.115*Math.max(0,z),ZR+.3,ZF-.85,.004,G1,.2);
    ribbon(body,-1,.5,.86,onEnd(0,.3),.004,P1);}
   else{const T1=BG_C(0x1f6f73),O1=BG_C(0xe07a2e);bgStrip(c,body,.44,.98,ZR+.05,ZF-.05,.004,T1,.25);bgStrip(c,body,1.0,1.05,ZR+.05,ZF-1.12,.004,O1,.25);
    ribbon(body,1,.44,.56,onEnd(0,.3),.004,T1);ribbon(body,-1,.56,.98,onEnd(H0*.75,.3),.004,T1);ribbon(body,-1,.44,.5,onEnd(0,.3),.004,T1);}
   // 車頂冷氣（路線巴士）、逃生口
   if(!coach){emgRBox(body,-.78,.78,yR-.01,yR+.21,-.6,2.4,.07,BG_C(0xd9dbd6));if(!L)for(let i=0;i<6;i++)body.geo(CM.box([-.6,yR+.215,-.35+i*.42],[.6,yR+.215,-.18+i*.42],1.2,.012),GY);}
   else emgRBox(body,-.7,.7,yR-.01,yR+.1,-2.6,2.0,.08,CM.paint(.94));
   if(!L)emgRBox(body,-.35,.35,yR-.01,yR+.06,-3.6,-2.9,.03,GY);
   // 兔耳後照鏡（前方兩支）
   for(const s of[1,-1]){const x0=s*(H0-.1),xm=s*(H0+.14);bgCyl(body,[x0,yR-.12,ZF-.22],[xm,yR-.26,ZF+.28],.025,6,BK);bgCyl(body,[xm,yR-.26,ZF+.28],[xm,2.55,ZF+.36],.022,6,BK);
    emgRBox(body,xm-.04,xm+.04,2.12,2.58,ZF+.3,ZF+.48,.03,BK);glassB.geo(CM.T(new THREE.PlaneGeometry(.17,.42),xm,2.35,ZF+.295,0,Math.PI,0),C.GLS);}}};
 return S;}
// 巴士的車身外零件：輪子、車門（左側）、行先顯示器、擋風玻璃上緣黑帶、後窗框、車底、雪、貼花、車牌
function bgBusExtra(X,LP,HD,D,q,S){const {ZF,ZR,H0,yRoof,coach}=S,BK=BG_C(0x121416),DK=BG_C(0x25282c),FR=BG_C(0x3a3e43),M=bgMats(),hs=z=>emgSideXs(S,1.0,z);
 const zw0=ZF-.04,zw1=ZF-.24,yR=S.ht,zRr=S.zRr;
 // 輪子：前單胎、後雙胎（外側那顆看得到）
 for(const s of[1,-1]){bgWheel(X,s*S.trk,S.rW,S.axF,S.rW,S.tw,s,'b',q,{rr:.62,chain:S.snow});bgWheel(X,s*S.trk,S.rW,S.axR,S.rW,S.tw,s,'d',q,{rr:.62,chain:S.snow,dual:q>=2});}
 // 輪拱內側暗色（看進去不是空的）
 for(const z of[S.axF,S.axR])for(const s of[1,-1]){const g=new THREE.CylinderGeometry(S.arR-.01,S.arR-.01,.32,q>=2?16:8,1,true,Math.PI/2,Math.PI);g.rotateZ(Math.PI/2);g.scale(1,1,1);g.translate(s*(H0-.2),S.rW,z);X.geo(g,BK);}
 // 車底：前後保險桿之間的暗色底盤
 bgBox(X,-H0+.05,H0-.05,.24,.36,ZR+.2,ZF-.2,DK);
 // 車門（左側 +x）：前門（摺疊雙片）、中門（路線巴士）。玻璃到接近地板，黑框
 const side=(y,z)=>emgSideXs(S,y,z)+.006;
 const door=(z0,z1,y0,y1,leaves)=>{const w=(z1-z0)/leaves;for(let i=0;i<leaves;i++){const a=z0+i*w,b=a+w;const xa=side(y0,a),xb=side(y0,b);
   X.quad([xa,y0,a],[xb,y0,b],[side(y1,a),y1,a],[side(y1,b),y1,b],FR,[1,0,0]);
   const gx=(y,z)=>side(y,z)+.004,m=.045;glassQ(gx,a+m,b-m,y0+.06,y1-.04);
   X.quad([xa+.006,y0+.5,a+m],[xb+.006,y0+.5,b-m],[xa+.006,y0+.53,a+m],[xb+.006,y0+.53,b-m],BG_C(0xb9bec3),[1,0,0]);}};
 const GL=[];const glassQ=(gx,a,b,y0,y1)=>GL.push([gx,a,b,y0,y1]);
 door(4.36,ZF-.22,.4,S.belt(4.8)-.01,2);if(!coach)door(-.1,.95,.42,S.belt(0)-.01,2);
 // 行先顯示器：擋風玻璃上緣的黑帶＋LED 字
 const zt=y=>bgInv(yRoof,y,zw1,zw0);const band=(y0,y1,col,off)=>{const a=zt(y0)+off,b=zt(y1)+off,w0=hs(a)*.93,w1=hs(b)*.93;X.quad([-w0,y0,a],[w0,y0,a],[-w1,y1,b],[w1,y1,b],col,[0,.1,1]);};
 band(yR-.42,yR-.02,BK,.012);band(S.belt(ZF)+.06,S.belt(ZF)+.12,BK,.012);
 {const y=yR-.22,z=zt(y)+.018,g=bgDecal(D,M.glow,coach?'destC':'dest',1.5,.27,0,y,z,'F',Math.atan2(zt(y+.1)-zt(y-.1),.2));}
 if(coach)bgDecal(D,M.decal,'kasi',.42,.21,.55,S.belt(ZF)+.32,zt(S.belt(ZF)+.32)-.03,'F');
 // 側面行先（路線巴士，前門後方的窗內）、乘車口／降車口標示
 if(!coach){bgDecal(D,M.glow,'dest',.8,.15,side(2.1,3.9)+.004,2.33,3.9,'L');bgDecal(D,M.decal,'nori',.34,.12,side(1.6,4.8)+.008,1.98,4.95,'L');bgDecal(D,M.decal,'ori',.34,.12,side(1.6,.4)+.008,1.98,.43,'L');}
 else{bgDecal(D,M.decal,'kanko',1.6,.4,side(1.7,0)+.008,1.18+.11*0,-.6,'L');bgDecal(D,M.decal,'kanko',1.6,.4,-(side(1.7,0)+.008),1.18,-.6,'R');}
 // 後窗：上下塗裝面蓋住玻璃（窗 1.95～2.75）
 {const zb=y=>bgInv(yRoof,y,ZR,zRr)-.01,pan=(y0,y1,col)=>{const a=zb(y0),b=zb(y1),w0=hs(a)*.9,w1=hs(b)*.9;X.quad([w0,y0,a],[-w0,y0,a],[w1,y1,b],[-w1,y1,b],col,[0,0,-1]);};
  pan(S.belt(ZR)+.08,coach?2.15:1.95,CM.paint(.97));pan(yR-(coach?.3:.25),yR-.02,CM.paint(.97));pan(coach?2.12:1.92,coach?2.17:1.97,BK);}
 // 高位煞車燈、後方標示
 LP.geo(CM.T(new THREE.BoxGeometry(.5,.05,.02),0,yR-.12,ZR-.012),Object.assign(BG_C(0xffffff),{led:1}));
 bgPlate(D,true,0,.45,ZF+.012,'F',true);bgPlate(D,true,0,.66,ZR-.015,'B',true);
 // 前方示廓燈（車頂前緣 5 顆，路線巴士是白、觀光巴士琥珀）
 if(q>=2)for(let i=-2;i<=2;i++)bgGlowBox(D,coach?'amber':'white',.07,.035,.03,i*.3,yR-.04,zt(yR-.04)+.02);
 // 玻璃（黑框裡的門玻璃）：放進 X（深色、亮面靠玻璃材質不必要）
 for(const[gx,a,b,y0,y1]of GL)X.quad([gx(y0,a),y0,a],[gx(y0,b),y0,b],[gx(y1,a),y1,a],[gx(y1,b),y1,b],BG_C(0x1b232b),[1,0,0]);
 if(S.snow){const g=new THREE.SphereGeometry(1,18,5,0,Math.PI*2,0,Math.PI/2);g.scale(H0*.86,.12,4.6);g.translate(0,yR+(coach?.1:.2),-.4);X.geo(g,new THREE.Color(1,1,1));}}
// 遠景巴士：1 個頂點色網格（車身、玻璃帶、輪子）
function bgBusFar(b,S,col){const {ZF,ZR,H0}=S,yR=S.ht,P=BG_C(col),G=BG_C(0x1c242c),K=BG_C(0x15171a),T=S.coach?BG_C(0x7a1a26):BG_C(0x1f6f73);
 bgBox(b,-H0,H0,.34,yR,ZR,ZF,P);bgBox(b,-H0-.01,H0+.01,S.belt(0)+.1,S.coach?2.95:2.5,ZR+.2,ZF-.25,G);bgBox(b,-H0+.06,H0-.06,S.belt(ZF)+.06,yR-.3,ZF-.2,ZF+.01,G);
 bgBox(b,-H0-.005,H0+.005,.45,.95,ZR+.1,ZF-.1,T);for(const z of[S.axF,S.axR])for(const s of[1,-1])b.geo(CM.T(new THREE.CylinderGeometry(S.rW,S.rW,.3,8),s*S.trk,S.rW,z,0,0,Math.PI/2),K);}

/* ---------- 平頭貨車駕駛艙規格（キャブオーバー，單排）：o＝{zF,L,W,yR,rW,axF,belt,sill,col…}；原點＝車身中點 ---------- */
function bgCabSpec(o){const ZF=o.zF,ZR=o.zF-o.L,H0=o.W/2,yR=o.yR,bl=o.belt,sl=o.sill,ss=CM.ss,cl=CM.cl,zw0=ZF-.07,zw1=ZF-(o.wsD||.34),wsB=bl+.07;
 const yRoof=z=>{if(z>=zw1){const t=cl((zw0-z)/(zw0-zw1),0,1);return wsB+(yR-wsB)*(1-Math.pow(1-t,1.35));}if(z>=ZR+.08)return yR+.01*Math.sin(Math.PI*(zw1-z)/(zw1-ZR-.08));const t=cl((z-ZR)/.08,0,1);return bl+.08+(yR-bl-.08)*t;};
 const gz=[ZR,ZR+.005,ZR+.015,ZR+.03,ZR+.05,ZR+.08];for(let z=ZR+.4;z<zw1-.15;z+=.45)gz.push(z);for(let i=0;i<=6;i++)gz.push(zw1+(zw0-zw1)*i/6);
 const dF=ZF-.32,dR=ZR+.14;   // 門的前後縫
 const S={wid:o.W,ht:yR,ZF,ZR,axF:o.axF,axR:o.axF,rW:o.rW,arR:o.rW+.09,trk:H0-.2,tw:.3,H0,cF:[o.cF||.3,o.cFd||.11],cR:[.05,.02],sh:[.975,.99],top:[.45,.78,.9],xbF:.96,
  sill:z=>sl+.04*ss(ZF-.25,ZF,z),yF:sl-.22,
  belt:z=>z>ZF-.24?bl-.05*ss(ZF-.24,ZF,z):bl,
  warp:(y,z)=>{let d=0;if(z>ZF-.3){const t=ss(ZF-.3,ZF,z);d-=t*(.06*Math.pow(cl((y-(bl-.6))/.6,0,1),1.2)+.035*cl((sl+.3-y)/.3,0,1));}return d;},
  SIDE:[[bl-.1,.997],[bl-.4,1],[sl+.4,1],[sl+.16,.99]],cladY:()=>0,cladCol:'PAINT',cy:bl-.25,darkF:sl+.06,darkR:sl+.1,
  doorZ:[dF,dR],rail:null,zx:[],zRf:zw1,zRr:ZR+.07,yRoof,gz,xr:z=>H0*.955-.04*ss(zw1-.1,zw0,z),
  bands:[[dR+.32,zw1+.04,'g']],pillars:[[dF-.04,dF+.04]],gTop:.1,wsW:.9,blW:-1,aCol:'PAINT',cCol:'PAINT',roofCol:'PAINT',beltCol:'PAINT',
  mir:zw1-.02,mirY:yR-bl-.42,plF:sl+.22,plR:sl+.3,tailY:.9,tailX:H0-.3,hoodZ:ZF-.15,hoodTilt:0,cab:o,
  details(c){const {C,body,glassB,lampB,headB,ribbon,patch,K,sym,onEnd}=c,L=c.S.lod&&!c.S.bus,BK=BG_C(0x141619),DK=BG_C(0x2b2e33),SIL=BG_C(o.bump||'#9aa1a8'),AMB=BG_C(0xff9a1a),gr=BG_C(0x17191c);
   // 前面板：橫向格柵飾條（擋風玻璃下方）、大燈與方向燈在保險桿上方兩角、保險桿
   CARX.grille(c,()=>H0*.62,bl-.62,bl-.3,L?2:4,gr);
   ribbon(body,1,sl+.3,sl+.52,onEnd(H0*.52,.09),.004,BK);ribbon(headB,1,sl+.33,sl+.49,onEnd(H0*.56,.07),.008,C.WHT);
   ribbon(body,1,sl+.52,sl+.6,onEnd(H0*.6,.12),.006,AMB);
   patch(body,1,K(-H0*.99),K(H0*.99),sl-.16,sl+.26,.018,SIL,2);ribbon(body,1,sl-.16,sl+.26,onEnd(H0*.9,.3),.018,SIL);
   patch(body,1,K(-.35),K(.35),sl-.1,sl+.08,.024,BK,1);                                                       // 保險桿中央的牌照座
   // 側面：前輪拱黑色擋泥、門下踏階、扶手、左側門下方的安全窗（看路邊用）
   const zs1=S.axF-S.arR-.04;for(const s of[1,-1]){const x=s*(emgSideXs(S,sl+.3,ZR+.3)+.02);if(zs1-ZR>.25){bgBox(body,x-.04*s,x+.07*s,sl-.3,sl-.25,ZR+.04,zs1,BK);bgBox(body,x-.04*s,x+.07*s,sl-.6,sl-.55,ZR+.06,zs1-.02,BK);
     bgBox(body,x-.01*s,x+.01*s,sl-.62,sl-.2,ZR+.04,ZR+.07,BK);bgBox(body,x-.01*s,x+.01*s,sl-.62,sl-.2,zs1-.05,zs1-.02,BK);}
    bgCyl(body,[s*(emgSideXs(S,bl-.3,dR-.02)+.03),sl+.15,dR-.02],[s*(emgSideXs(S,bl-.3,dR-.02)+.03),bl-.1,dR-.02],.018,6,SIL);}
   const wy0=Math.max(sl+.12,S.rW+S.arR+.07),wy1=wy0+.3;if(!L&&wy1<bl-.12){const z0=dF-.62,z1=dF-.2,y0=wy0,y1=wy1,P=(y,z)=>[emgSideXs(S,y,z)+.008,y,z];glassB.quad(P(y0,z0),P(y0,z1),P(y1,z0),P(y1,z1),C.GLS,[1,0,0]);
    const Q=(y,z)=>[emgSideXs(S,y,z)+.005,y,z];body.quad(Q(y0-.03,z0-.03),Q(y0-.03,z1+.03),Q(y1+.03,z0-.03),Q(y1+.03,z1+.03),BK,[1,0,0]);}
   // 大型後照鏡（A 柱上的支架＋高鏡殼）、左前角的補助鏡
   for(const s of[1,-1]){const xa=s*(H0-.03),xm=s*(H0+.3),y0=yR-.3,zm=zw1+.06;bgCyl(body,[xa,y0,zw1+.02],[xm,y0+.04,zm],.02,6,BK);bgCyl(body,[xa,y0-.62,zw1+.06],[xm,y0-.5,zm],.02,6,BK);
    emgRBox(body,xm-.035,xm+.035,y0-.62,y0+.06,zm-.11,zm+.11,.025,BK);glassB.geo(CM.T(new THREE.PlaneGeometry(.19,.6),xm,y0-.28,zm-.112,0,Math.PI,0),C.GLS);}
   if(!L){bgCyl(body,[H0-.16,yR-.06,ZF-.12],[H0-.12,yR-.02,ZF+.1],.014,5,BK);body.geo(CM.T(new THREE.SphereGeometry(1,8,5),H0-.12,yR-.08,ZF+.13,0,0,0,.06,.08,.035),BK);}
   // 車頂：遮陽板、示廓燈底座（10t）、後面板
   if(o.visor)body.geo(CM.box([0,yR+.01,zw1+.02],[0,yR-.04,zw1+.2],H0*1.8,.025),CM.paint(.9));
   patch(body,-1,K(-H0*.98),K(H0*.98),sl,yR-.02,.003,CM.paint(.72),1);
   if(o.det)o.det(c,S);}};
 return S;}
// 貨車的車身外零件：大樑、油箱、側護欄、貨箱（van）／撒鹽斗（salt）／傾卸斗（plow）、後保險桿、尾燈、擋泥板、輪子、雪、貼花、車牌
function bgTruckExtra(X,LP,HD,D,q,S){const o=S.cab,M=bgMats(),BK=BG_C(0x131517),DK=BG_C(0x24272b),FRM=BG_C(0x1d2023),SIL=BG_C('#b8bec4'),SILD=BG_C('#8b9298'),AMB=BG_C(0xff9a1a),RED=BG_C(0xa3201b),WH=new THREE.Color(1,1,1);
 const zF=S.ZF,zC=S.ZR,zB=o.boxZ0,zR=o.zRear,hw=o.boxW/2,y0=o.boxY0,y1=o.boxY1,fy=o.frameY,rW=o.rW,ax=o.axles,lastZ=ax[ax.length-1][0];
 // 大樑（兩根）＋橫樑、駕駛艙下的引擎與變速箱
 for(const s of[1,-1])bgBox(X,s*.38,s*.5,fy,fy+.22,zR+.12,zF-.6,FRM);if(q>=2)for(let z=zR+.4;z<zC;z+=1.1)bgBox(X,-.38,.38,fy+.04,fy+.18,z,z+.08,FRM);
 bgBox(X,-.42,.42,rW*.7,fy+.1,zC+.1,zF-.8,DK);if(q>=2)bgCyl(X,[0,rW*.95,zC+.1],[0,rW*.95,ax[1][0]+.3],.06,8,DK);
 // 油箱（右側 −x）、電瓶箱＋空氣桶（左側 +x）
 const tz0=zC-.15,tz1=Math.max(tz0-1.0,ax[1][0]+rW+.35);if(tz0-tz1>.35){emgRBox(X,-(hw-.04),-(hw-.5),fy-.42,fy+.12,tz1,tz0,.1,BG_C('#c4c9ce'));if(q>=2)for(const z of[tz1+.12,tz0-.12])bgBox(X,-(hw-.03),-(hw-.51),fy-.43,fy+.13,z-.02,z+.02,SILD);
  emgRBox(X,hw-.5,hw-.06,fy-.36,fy+.1,tz1+.05,tz0-.3,.03,DK);if(q>=2)bgCyl(X,[hw-.3,fy-.12,tz0-.28],[hw-.3,fy-.12,tz0-.05],.11,10,SILD);}
 // 側護欄（前輪～後輪之間，銀色雙橫桿）
 const g0=tz1-.08,g1=ax[1][0]+rW+.12;if(o.guard!==false&&g0-g1>.3)for(const s of[1,-1]){for(const y of[.48,.74])bgBox(X,s*(hw-.03),s*(hw-.08),y-.035,y+.035,g1,g0,SIL);if(q>=2)for(const z of[g1+.05,g0-.05])bgBox(X,s*(hw-.06),s*(hw-.35),.44,fy+.05,z-.03,z+.03,SILD);}
 // 後輪擋泥板（黑色弧形）＋擋泥簾
 const rz0=ax[1][0],rz1=lastZ;for(const s of[1,-1]){const fz=(rz0+rz1)/2,fl=Math.abs(rz0-rz1)+rW*2+.3,g=new THREE.CylinderGeometry(1,1,1,q>=2?14:8,1,true,-Math.PI*.42,Math.PI*.84);g.rotateZ(Math.PI/2);g.scale(.62,rW+.1,fl/2);g.translate(s*(hw-.33),rW,fz);
  X.geo(g,BK);bgBox(X,s*(hw-.12),s*(hw-.6),.18,rW+.3,rz1-rW-.2,rz1-rW-.17,BK);}
 // 貨台本體
 if(o.kind==='van'){const BC=BG_C(o.boxCol||'#d7dbde'),BCd=BC.clone().multiplyScalar(.86),RB=BG_C(o.ribCol||'#a9b0b6');
  bgBox(X,-hw+.04,hw-.04,fy+.2,y0,zR+.05,zB-.02,DK);                                                                 // 床下根太
  emgRBox(X,-hw,hw,y0,y1,zR,zB,.06,BC);
  for(const s of[1,-1]){const x=s*(hw+.004);for(let z=zB-.55;z>zR+.3;z-=.5)X.quad([x,y0+.08,z-.03],[x,y0+.08,z+.03],[x,y1-.08,z-.03],[x,y1-.08,z+.03],RB,[s,0,0]);
   bgBox(X,s*(hw-.02),s*(hw+.012),y0-.02,y0+.1,zR,zB,SIL);bgBox(X,s*(hw-.02),s*(hw+.012),y1-.1,y1+.005,zR+.03,zB-.03,SIL);
   for(const z of[zB-.05,zR+.05])bgBox(X,s*(hw-.05),s*(hw+.012),y0,y1,z-.05,z+.05,SIL);}
  // 後門：兩片、門縫、四支閂桿、鉸鏈、把手
  const zr=zR-.004;X.quad([hw-.06,y0+.05,zr],[-hw+.06,y0+.05,zr],[hw-.06,y1-.06,zr],[-hw+.06,y1-.06,zr],BCd,[0,0,-1]);bgBox(X,-.012,.012,y0+.05,y1-.06,zr-.01,zr,BK);
  for(const x of[-hw*.62,-hw*.2,hw*.2,hw*.62]){bgCyl(X,[x,y0+.12,zr-.03],[x,y1-.14,zr-.03],.016,6,SIL);if(q>=2)for(const y of[y0+.16,y1-.2])bgBox(X,x-.04,x+.04,y-.025,y+.025,zr-.04,zr,SILD);}
  if(q>=2)for(const s of[1,-1])for(const y of[y0+.35,(y0+y1)/2,y1-.4])bgBox(X,s*(hw-.03),s*(hw-.11),y-.05,y+.05,zr-.03,zr,SILD);
  if(o.snow){const g=new THREE.SphereGeometry(1,18,4,0,Math.PI*2,0,Math.PI/2);g.scale(hw*.95,.13,(zB-zR)/2*.97);g.translate(0,y1-.01,(zB+zR)/2);X.geo(g,WH);}
  if(o.text){bgDecal(D,M.decal,o.text,2.2,.55,hw+.012,(y0+y1)/2+.15,(zB+zR)/2,'L');bgDecal(D,M.decal,o.text,2.2,.55,-hw-.012,(y0+y1)/2+.15,(zB+zR)/2,'R');
   bgDecal(D,M.decal,'wave',2.6,.32,hw+.012,(y0+y1)/2-.42,(zB+zR)/2,'L');bgDecal(D,M.decal,'wave',2.6,.32,-hw-.012,(y0+y1)/2-.42,(zB+zR)/2,'R');}
  bgDecal(D,M.decal,'anzen',.5,.25,hw*.45,y0+.5,zr-.006,'B');if(o.markers)bgDecal(D,M.decal,'sokudo',.5,.25,-hw*.45,y0+.5,zr-.006,'B');
  for(const s of[1,-1])bgGlowBox(D,'red',.08,.06,.03,s*(hw-.1),y1-.1,zr-.02);}
 else if(o.kind==='salt'){const OR=BG_C(o.boxCol||'#e0712a'),ORd=OR.clone().multiplyScalar(.8),GRY=BG_C('#5b6066');
  bgBox(X,-.62,.62,fy+.2,y0+.1,zR+.1,zB-.05,DK);for(let z=zR+.4;z<zB-.2;z+=.9)bgBox(X,-hw+.15,hw-.15,y0-.02,y0+.1,z,z+.1,DK);
  // 散布斗：上寬下窄的 V 形斗（四面）、上緣補強、後方旋轉盤
  const zt0=zB-.05,zt1=zR+.2,yb=y0+.15,yt=y1-.05,wb=.45,wt=hw-.02,P=(x,y,z)=>[x,y,z];
  for(const s of[1,-1]){X.quad(P(s*wb,yb,zt1),P(s*wb,yb,zt0),P(s*wt,yt,zt1),P(s*wt,yt,zt0),OR,[s,.3,0]);if(q>=2)for(let z=zt1+.4;z<zt0-.2;z+=.55)bgCyl(X,[s*(wb+.02),yb+.02,z],[s*(wt+.02),yt-.02,z],.025,4,ORd);}
  X.quad(P(-wb,yb,zt0),P(wb,yb,zt0),P(-wt,yt,zt0),P(wt,yt,zt0),ORd,[0,0,1]);X.quad(P(wb,yb,zt1),P(-wb,yb,zt1),P(wt,yt,zt1),P(-wt,yt,zt1),ORd,[0,0,-1]);
  bgBox(X,-wt-.02,wt+.02,yt-.05,yt+.02,zt1,zt0,ORd);for(const s of[1,-1])bgBox(X,s*(wt-.02),s*(wt+.03),yt-.05,yt+.03,zt1,zt0,ORd);
  {const g=new THREE.PlaneGeometry(wt*2-.08,zt0-zt1-.08,1,1);g.rotateX(-Math.PI/2);g.translate(0,yt-.12,(zt0+zt1)/2);X.geo(g,new THREE.Color(.92,.94,.97));}   // 斗裡的鹽／雪
  bgBox(X,-.25,.25,yb-.35,yb,zt1+.05,zt1+.35,GRY);bgCyl(X,[0,.72,zR-.05],[0,.62,zR-.05],.42,q>=2?16:8,GRY,.3);bgCyl(X,[0,.62,zR-.05],[0,yb-.2,zt1+.2],.06,6,GRY);
  bgDecal(D,M.decal,'sanpu',1.8,.45,(wt+wb)/2+.03,(yb+yt)/2+.05,(zt0+zt1)/2,'L',0);bgDecal(D,M.decal,'sanpu',1.8,.45,-((wt+wb)/2+.03),(yb+yt)/2+.05,(zt0+zt1)/2,'R',0);
  if(o.snow){const g=new THREE.SphereGeometry(1,14,4,0,Math.PI*2,0,Math.PI/2);g.scale(wt*.9,.18,(zt0-zt1)/2*.9);g.translate(0,yt-.02,(zt0+zt1)/2);X.geo(g,WH);}}
 else if(o.kind==='plow'){const Y=BG_C(o.boxCol||'#e8a713'),Yd=Y.clone().multiplyScalar(.82),BL=BG_C('#7d848b'),BLD=BG_C('#5f666d');
  bgBox(X,-hw+.08,hw-.08,fy+.2,y0,zR+.1,zB-.05,DK);
  // 傾卸斗：側板加補強肋、前方護板（駕駛艙上方）、上面積雪；後面黃黑斜紋
  emgRBox(X,-hw,hw,y0,y1,zR,zB,.04,Y);for(const s of[1,-1]){const x=s*(hw+.006);for(let z=zB-.5;z>zR+.2;z-=.6)bgBox(X,x-.03*s,x+.02*s,y0+.04,y1-.04,z-.04,z+.04,Yd);bgBox(X,x-.03*s,x+.025*s,y1-.12,y1,zR,zB,Yd);}
  bgBox(X,-hw+.05,hw-.05,y1,y1+.45,zB-.12,zB-.02,Yd);
  {const g=new THREE.SphereGeometry(1,16,4,0,Math.PI*2,0,Math.PI/2);g.scale(hw*.95,.32,(zB-zR)/2*.96);g.translate(0,y1-.04,(zB+zR)/2);X.geo(g,WH);}
  for(let i=0;i<6;i++){const x=-hw+.2+i*(hw*2-.4)/5,c=i%2?Y:BK;X.quad([x+.2,y0+.15,zR-.006],[x-.2,y0+.15,zR-.006],[x+.2+.25,y1-.15,zR-.006],[x-.2+.25,y1-.15,zR-.006],c,[0,0,-1]);}
  // 前方除雪板：連接架、曲面犁板（斜置）、刃、側邊護板；左側翼板
  const yaw=-.36,cy=Math.cos(yaw),sy=Math.sin(yaw),pr=[[.1,.32],[.22,.2],[.36,.11],[.52,.05],[.7,.02],[.9,.04],[1.08,.1],[1.24,.2],[1.34,.3]],zc=zF+.95,Wd=[];for(let i=0;i<=12;i++)Wd.push(-1.85+3.7*i/12);
  const at=(x,j)=>{const z=zc+pr[j][1];return[x*cy+(z-zc)*sy,pr[j][0],zc-x*sy+(z-zc)*cy];};
  for(let i=0;i<Wd.length-1;i++)for(let j=0;j<pr.length-1;j++){const c=j<1?BLD:BL,a=at(Wd[i],j),b=at(Wd[i+1],j),cc=at(Wd[i],j+1),d=at(Wd[i+1],j+1);X.quad(a,b,cc,d,c,[0,0,1]);X.quad(a,cc,b,d,c.clone().multiplyScalar(.55),[0,0,-1]);}
  const atB=(x,y,zo)=>[x*cy+zo*sy,y,zc-x*sy+zo*cy];
  for(let i=1;i<6;i++){const x=-1.85+i*3.7/6;bgCyl(X,atB(x,.12,-.05),atB(x,1.3,-.05),.04,4,BLD);}X.geo(CM.box(atB(-1.8,.75,-.08),atB(1.8,.75,-.08),.09,.12),BLD);
  for(const x of[-1.88,1.88])for(let j=0;j<pr.length-1;j++){const A=at(x,j),B=at(x,j+1);bgCyl(X,[A[0],A[1],A[2]-.04],[B[0],B[1],B[2]-.04],.05,4,Yd);}
  {const A=at(-1.9,0),B=at(1.9,0);X.geo(CM.box([A[0],.06,A[2]+.05],[B[0],.06,B[2]+.05],.16,.1),BK);}
  for(const s of[1,-1]){bgBox(X,s*.45,s*.7,.6,.85,zF-.1,zc-.05,FRM);bgCyl(X,[s*.58,1.15,zF+.05],[s*.58,.78,zc-.1],.06,8,SILD);}
  bgBox(X,hw+.05,hw+.16,.2,1.0,-1.2,1.0,BL);bgBox(X,hw-.1,hw+.1,.85,.95,.6,1.0,FRM);bgCyl(X,[hw-.05,1.2,.9],[hw+.1,.8,.4],.05,6,SILD);
  bgDecal(D,M.decal,'josetsu',.5,.25,0,o.sill+.5,zF+.03,'F');}
 // 後保險桿（防鑽桿）＋組合尾燈（燈材質：紅、琥珀、白都在 lamp 網格裡）＋車牌
 bgBox(X,-hw+.04,hw-.04,.48,.62,zR-.14,zR-.04,DK);for(const s of[1,-1])bgBox(X,s*.62,s*.7,.6,fy+.05,zR-.1,zR+.1,DK);
 const lens=Object.assign(BG_C(0xffffff),{led:1}),amb=Object.assign(new THREE.Color(1.6,.9,.3),{led:1}),wht=Object.assign(new THREE.Color(2.2,2.2,2.2),{led:1});
 for(const s of[1,-1]){const x=s*(hw-.38);bgBox(X,x-.32,x+.32,.6,.8,zR-.19,zR-.12,BK);LP.geo(CM.T(new THREE.BoxGeometry(.2,.14,.02),x+s*.18,.7,zR-.2),lens);LP.geo(CM.T(new THREE.BoxGeometry(.14,.14,.02),x,.7,zR-.2),amb);LP.geo(CM.T(new THREE.BoxGeometry(.12,.14,.02),x-s*.16,.7,zR-.2),wht);}
 bgPlate(D,!!o.green,0,.88,zR-.06,'B',o.bigPlate!==false);bgPlate(D,!!o.green,0,o.sill+.0,zF+.035,'F',o.bigPlate!==false);
 // 側面示廓燈（10t：琥珀色，下緣每 1 m）、駕駛艙頂示廓燈
 if(o.markers){for(const s of[1,-1])for(let z=zB-.4;z>zR+.2;z-=1.0)bgGlowBox(D,'amber',.03,.06,.12,s*(hw+.02),y0-.08,z,1);
  for(let i=-2;i<=2;i++)bgGlowBox(D,'amber',.12,.07,.05,i*.32,o.yR+.06,zF-.32);for(let i=-2;i<=2;i++)X.geo(CM.T(new THREE.BoxGeometry(.14,.05,.06),i*.32,o.yR+.02,zF-.32),BK);}
 // 側方方向燈（駕駛艙後）
 for(const s of[1,-1])bgGlowBox(D,'amber',.02,.05,.12,s*(emgSideXs(S,o.sill+.3,zC+.3)+.02),o.sill+.15,zC+.3,.7);
 // 輪子：前單胎、後雙胎
 for(let k=0;k<ax.length;k++){const[z,du]=ax[k];for(const s of[1,-1])bgWheel(X,s*(du?hw-.3:k?hw-.26:S.trk+.02),rW,z,rW,o.tw||.28,s,k&&du?'d':'f',q,{rr:.6,chain:o.snow,dual:du&&q>=2});}
 if(o.beacon)bgBox(X,-.14,.14,o.yR-.01,o.beacon[1]-.1,o.beacon[2]-.14,o.beacon[2]+.14,BK);
 if(o.lightbar){emgRBox(X,-1.0,1.0,o.yR-.01,o.lightbar[0],o.lightbar[1]-.13,o.lightbar[1]+.13,.04,BK);for(const s of[1,-1])bgGlowBox(D,'white',.22,.1,.03,s*.6,o.lightbar[0]-.08,o.lightbar[1]+.14,1.2);}
 if(o.snow&&o.kind!=='plow'){const g=new THREE.SphereGeometry(1,14,4,0,Math.PI*2,0,Math.PI/2);g.scale(S.H0*.86,.1,(zF-zC)/2*.8);g.translate(0,o.yR+.005,(zF+zC)/2-.05);X.geo(g,WH);}
 if(o.snow&&o.kind==='plow'){const g=new THREE.SphereGeometry(1,14,4,0,Math.PI*2,0,Math.PI/2);g.scale(S.H0*.86,.1,(zF-zC)/2*.7);g.translate(0,o.yR+.005,(zF+zC)/2-.2);X.geo(g,WH);}}
// 遠景貨車：1 個頂點色網格
function bgTruckFar(b,S,col){const o=S.cab,P=BG_C(col),G=BG_C(0x1c242c),K=BG_C(0x15171a),hw=o.boxW/2,BC=BG_C(o.kind==='van'?(o.boxCol||'#d7dbde'):o.kind==='salt'?(o.boxCol||'#e0712a'):(o.boxCol||'#e8a713'));
 bgBox(b,-S.H0,S.H0,o.sill-.2,o.yR,S.ZR,S.ZF,P);bgBox(b,-S.H0*.9,S.H0*.9,o.belt+.1,o.yR-.12,S.ZF-.2,S.ZF+.01,G);bgBox(b,-S.H0-.01,S.H0+.01,o.belt+.1,o.yR-.15,S.ZR+.4,S.ZF-.4,G);
 bgBox(b,-hw,hw,o.boxY0,o.kind==='salt'?o.boxY1-.05:o.boxY1,o.zRear,o.boxZ0,BC);bgBox(b,-.5,.5,o.frameY,o.frameY+.2,o.zRear,S.ZR,K);
 if(o.kind==='plow')bgBox(b,-1.7,1.7,.1,1.3,S.ZF+.8,S.ZF+1.3,BG_C('#7d848b'));
 for(const[z]of o.axles)for(const s of[1,-1])b.geo(CM.T(new THREE.CylinderGeometry(o.rW,o.rW,.3,8),s*(hw-.3),o.rW,z,0,0,Math.PI/2),K);}

/* ---------- 中距離（38～110 m）：1 個頂點色網格，圓角車身＋車窗＋燈＋輪子（約 1～2k 三角形） ---------- */
function bgMidWheel(b,x,y,z,r,w,s){const t=new THREE.CylinderGeometry(r,r,w,12);t.rotateZ(Math.PI/2);t.translate(x,y,z);b.geo(t,BG_C(0x17181a));const h=new THREE.CircleGeometry(r*.6,10);h.rotateY(s>0?Math.PI/2:-Math.PI/2);h.translate(x+s*(w/2+.005),y,z);b.geo(h,BG_C('#b9bec3'));}
function bgBusMid(b,S,col){const {ZF,ZR,H0}=S,yR=S.ht,P=BG_C(col),G=BG_C(0x1a2129),K=BG_C(0x141619),T=S.coach?BG_C(0x7a1a26):BG_C(0x1f6f73),bl=S.belt(0);
 emgRBox(b,-H0,H0,.34,yR,ZR,ZF,.12,P);bgBox(b,-H0-.008,H0+.008,bl+.1,S.coach?2.98:2.66,ZR+.25,ZF-.25,G);bgBox(b,-H0*.93,H0*.93,S.belt(ZF)+.08,yR-.15,ZF-.1,ZF+.012,G);bgBox(b,-H0*.85,H0*.85,1.95,2.72,ZR-.012,ZR+.1,G);
 bgBox(b,-H0-.006,H0+.006,.46,.96,ZR+.12,ZF-.12,T);bgBox(b,-H0+.02,H0-.02,.3,.52,ZF-.05,ZF+.03,K);bgBox(b,-H0+.02,H0-.02,.32,.5,ZR-.03,ZR+.05,K);
 for(const s of[1,-1]){bgBox(b,s*(H0-.35),s*(H0-.08),.62,.8,ZF,ZF+.016,BG_C(0xffffff));bgBox(b,s*(H0-.3),s*(H0-.08),.56,1.28,ZR-.016,ZR,BG_C(0x8a1510));}
 if(!S.coach)bgBox(b,-.78,.78,yR,yR+.2,-.6,2.4,BG_C(0xd9dbd6));bgBox(b,-.75,.75,yR-.4,yR-.05,ZF-.02,ZF+.014,K);
 for(const z of[S.axF,S.axR])for(const s of[1,-1])bgMidWheel(b,s*S.trk,S.rW,z,S.rW,S.tw,s);
 if(S.snow)bgBox(b,-H0*.85,H0*.85,yR+(S.coach?.02:.2),yR+(S.coach?.12:.3),-4.6,3.8,new THREE.Color(1,1,1));}
function bgTruckMid(b,S,col){const o=S.cab,P=BG_C(col),G=BG_C(0x1a2129),K=BG_C(0x141619),SIL=BG_C('#a8afb5'),hw=o.boxW/2,H0=S.H0,zF=S.ZF,zC=S.ZR;
 emgRBox(b,-H0,H0,o.sill-.05,o.yR,zC,zF,.1,P);bgBox(b,-H0*.9,H0*.9,o.belt+.1,o.yR-.1,zF-.18,zF-.04,G);bgBox(b,-H0-.006,H0+.006,o.belt+.08,o.yR-.12,zC+.5,zF-.4,G);
 bgBox(b,-H0+.02,H0-.02,o.sill-.2,o.sill+.2,zF-.1,zF+.03,SIL);for(const s of[1,-1]){bgBox(b,s*(H0-.45),s*(H0-.1),o.sill+.32,o.sill+.48,zF,zF+.04,BG_C(0xffffff));bgBox(b,s*(H0+.25),s*(H0+.32),o.yR-.9,o.yR-.25,zF-.45,zF-.25,K);}
 bgBox(b,-H0*.6,H0*.6,o.belt-.6,o.belt-.3,zF-.02,zF+.02,K);
 bgBox(b,-.5,.5,o.frameY,o.frameY+.22,o.zRear,zC,K);
 if(o.kind==='van'){emgRBox(b,-hw,hw,o.boxY0,o.boxY1,o.zRear,o.boxZ0,.06,BG_C(o.boxCol||'#d7dbde'));if(o.snow)bgBox(b,-hw*.95,hw*.95,o.boxY1,o.boxY1+.12,o.zRear+.1,o.boxZ0-.1,new THREE.Color(1,1,1));}
 else if(o.kind==='salt'){const OR=BG_C(o.boxCol),zt0=o.boxZ0-.05,zt1=o.zRear+.2,yb=o.boxY0+.15,yt=o.boxY1-.05;for(const s of[1,-1])b.quad([s*.45,yb,zt1],[s*.45,yb,zt0],[s*(hw-.02),yt,zt1],[s*(hw-.02),yt,zt0],OR,[s,.3,0]);
  b.quad([-.45,yb,zt0],[.45,yb,zt0],[-(hw-.02),yt,zt0],[hw-.02,yt,zt0],OR,[0,0,1]);b.quad([.45,yb,zt1],[-.45,yb,zt1],[hw-.02,yt,zt1],[-(hw-.02),yt,zt1],OR,[0,0,-1]);
  {const g=new THREE.PlaneGeometry(hw*2-.08,zt0-zt1-.08);g.rotateX(-Math.PI/2);g.translate(0,yt-.08,(zt0+zt1)/2);b.geo(g,new THREE.Color(.95,.96,.98));}}
 else if(o.kind==='plow'){emgRBox(b,-hw,hw,o.boxY0,o.boxY1,o.zRear,o.boxZ0,.04,BG_C(o.boxCol));bgBox(b,-hw*.95,hw*.95,o.boxY1,o.boxY1+.25,o.zRear+.1,o.boxZ0-.1,new THREE.Color(1,1,1));
  const g=new THREE.BoxGeometry(3.7,1.25,.14);g.rotateY(-.36);g.translate(0,.7,zF+1.0);b.geo(g,BG_C('#7d848b'));bgBox(b,hw+.05,hw+.16,.2,1.0,-1.2,1.0,BG_C('#7d848b'));}
 if(o.snow)bgBox(b,-H0*.85,H0*.85,o.yR,o.yR+.1,zC+.2,zF-.3,new THREE.Color(1,1,1));
 if(o.beacon)bgBox(b,-.14,.14,o.yR,o.beacon[1]-.1,o.beacon[2]-.14,o.beacon[2]+.14,K);if(o.lightbar)bgBox(b,-1,1,o.yR,o.lightbar[0],o.lightbar[1]-.13,o.lightbar[1]+.13,K);
 bgBox(b,-hw+.04,hw-.04,.48,.62,o.zRear-.14,o.zRear-.04,K);for(const s of[1,-1])bgBox(b,s*(hw-.62),s*(hw-.1),.62,.78,o.zRear-.2,o.zRear-.14,BG_C(0x8a1510));
 for(let k=0;k<o.axles.length;k++){const[z,du]=o.axles[k];for(const s of[1,-1])bgMidWheel(b,s*(du?hw-.3:k?hw-.26:S.trk+.02),o.rW,z,o.rW,du?.5:(o.tw||.28),s);}}
function bgMidGeo(S,col){const K=S.key+'|m|'+col;if(BIG.far[K])return BIG.far[K];const b=new CM.Buf();(S.bus?bgBusMid:bgTruckMid)(b,S,col);bgAO(b,.12,1.2);const g=b.build();g.userData.shared=true;return BIG.far[K]=g;}

/* ---------- 車型表：key → {spec, paint, extra, far} ---------- */
const BG_PAINT={bus:0xf3f1ea,coach:0xf6f6f2,t4:0xeef0ee,t10:0x2f6a4e,salt:0xe8681c,plow:0xe8a713,t2:0xf1f2f0};
function bgSpecFor(type,snow,P){const K=type+(snow?'S':'N')+(P?'_'+P.join('_'):'');if(BIG.spec&&BIG.spec[K])return BIG.spec[K];BIG.spec=BIG.spec||{};let S;
 if(type==='bus'||type==='coach'){S=bgBusSpec(type==='coach',snow);S.extra=bgBusExtra;S.far=bgBusFar;}
 else{let c;
  if(type==='t4')c={zF:4.4,L:1.95,W:2.3,yR:2.72,rW:.48,axF:3.45,belt:1.72,sill:.86,boxZ0:2.33,zRear:-4.4,boxW:2.45,boxY0:1.12,boxY1:3.38,frameY:.82,axles:[[3.45,0],[-2.5,1]],kind:'van',boxCol:'#dfe2e4',text:'haisou',green:1};
  else if(type==='t10')c={zF:4.4,L:2.0,W:2.45,yR:3.02,rW:.52,axF:3.42,belt:1.96,sill:1.0,visor:1,boxZ0:2.28,zRear:-4.4,boxW:2.48,boxY0:1.25,boxY1:3.55,frameY:.95,axles:[[3.42,0],[-1.78,1],[-3.08,1]],kind:'van',boxCol:'#c9ced2',ribCol:'#9aa2a9',text:'yusou',green:1,markers:1,cF:.34};
  else if(type==='salt')c={zF:4.3,L:1.95,W:2.3,yR:2.75,rW:.48,axF:3.35,belt:1.74,sill:.86,boxZ0:2.22,zRear:-4.3,boxW:2.45,boxY0:1.1,boxY1:2.75,frameY:.82,axles:[[3.35,0],[-2.45,1]],kind:'salt',boxCol:'#e0712a',beacon:[0,3.3,2.8],bump:'#2b2e33'};
  else if(type==='plow')c={zF:3.85,L:2.1,W:2.42,yR:3.28,rW:.55,axF:2.65,belt:2.18,sill:1.12,boxZ0:1.62,zRear:-3.85,boxW:2.45,boxY0:1.2,boxY1:2.6,frameY:.98,axles:[[2.65,0],[-.65,0],[-2.45,0]],kind:'plow',boxCol:'#e8a713',lightbar:[3.47,3.3],tw:.42,bump:'#2b2e33',guard:false,visor:1};
  else if(type==='t2'){const[zf,zr,w]=P;c={zF:zf,L:1.55,W:w-.04,yR:2.2,rW:.36,axF:zf-.82,belt:1.45,sill:.68,boxZ0:zf-1.61,zRear:zr,boxW:w,boxY0:.82,boxY1:2.62,frameY:.6,axles:[[zf-.82,0],[zr+1.0,1]],kind:'van',boxCol:'#e3e6e8',text:null,cF:.26,bigPlate:false};}
  c.snow=snow;S=bgCabSpec(c);S.extra=bgTruckExtra;S.far=bgTruckFar;}
 if(type==='plow'||type==='salt')S.lodD=[60,150];   // 跟在作業車後面 50 m 是常見畫面：近景拉遠一點
 S.key='bg_'+K;CAR_SPECS[S.key]=S;CAR_SPECS[S.key+'lo']=Object.assign({},S,{lod:1});return BIG.spec[K]=S;}
// 幾何（q：2 近、1 中），同一車型共用；近景高畫質時加 hqParts 零件
function bgGeo(S,q){const hq=q>=2&&hqOn(),K=S.key+'|'+q+(hq?'h':'');if(BIG.geo[K])return BIG.geo[K];
 const out=hqNR(()=>{const key=q>=2&&!S.bus?S.key:S.key+'lo',SS=CAR_SPECS[key];let P=buildCarGen(SS);carBake(P,key);
  {const d=P.body.attributes.dt;if(d){for(let i=0;i<d.count;i++)d.setX(i,d.getX(i)*.3);}}
  for(const k of['body','glass','lamp','head','plate','snow'])if(P[k])P[k].userData.shared=true;
  if(hq){try{P=hqParts(key,P);}catch(e){bigLog(e,'hq parts');}}
  const X=new CM.Buf(),LP=new CM.Buf(),HD=new CM.Buf(),D=[];S.extra(X,LP,HD,D,q,SS);bgPillars(X,SS,BG_C(0x101214),.007);bgAO(X,.12,1.2);
  const xb=X.build(),body=bgCat([P.body,xb]);xb.dispose();const lamp=LP.P.length?bgCat([P.lamp,LP.build()]):P.lamp,head=HD.P.length?bgCat([P.head,HD.build()]):P.head;
  for(const g of[body,lamp,head])g.userData.shared=true;
  return{body,glass:P.glass,lamp,head,deco:bgMergeList(D),tris:0,shell:Math.round(P.body.attributes.position.count/3)};});
 let t=0;for(const g of[out.body,out.glass,out.lamp,out.head,...out.deco.map(d=>d[1])])t+=g.attributes.position.count/3;out.tris=Math.round(t);return BIG.geo[K]=out;}
function bgFarGeo(S,col){const K=S.key+'|'+col;if(BIG.far[K])return BIG.far[K];const b=new CM.Buf();S.far(b,S,col);const g=b.build();g.userData.shared=true;return BIG.far[K]=g;}
// 做一台：THREE.LOD（近／中／遠），材質：車身 carPaint、玻璃與頭燈共用、尾燈用物件自己的 tl（v21c 煞車燈照常）
function bgLevel(G,paint,tl){const SH=carShared(),grp=new THREE.Group();
 grp.add(new THREE.Mesh(G.body,carPaint(paint)),new THREE.Mesh(G.glass,SH.glass),new THREE.Mesh(G.lamp,tl),new THREE.Mesh(G.head,SH.hl));for(const[m,g]of G.deco)grp.add(new THREE.Mesh(g,m));
 for(const m of grp.children){m.castShadow=false;m.userData.big16=1;}return grp;}
function bgMake(S,paint,tl){const lod=new THREE.LOD();lod.name='big16';
 const nearG=bgLevel(bgGeo(S,hqOn()?2:1),paint,tl),midG=new THREE.Mesh(bgMidGeo(S,paint),bgMats().far),far=new THREE.Mesh(bgFarGeo(S,paint),bgMats().far);far.userData.big16=1;midG.userData.big16=1;
 const dd=S.lodD||BIG.D;lod.addLevel(nearG,0);lod.addLevel(midG,dd[0]);lod.addLevel(far,dd[1]);lod.userData.big16={S,paint,hq:hqOn()};BIG.stat.built++;return lod;}

/* ---------- 二輪：會動的腳踏車（[1.4-MOVE] instanced，車架包一層加零件；騎士不動）、路邊停的速克達／機車（街景網格） ---------- */
// 腳踏車：成形坐墊、煞車把手＋線、車鈴、後輪鎖（サークル錠）、雙腳立架（收起）、後反光片、鏈條、後花鼓、輻條加倍（32 根）
{const _bf=mvBikeFrameGeo;mvBikeFrameGeo=function(b,q){_bf.apply(this,arguments);if(!q)return;try{const DK=MVL('#1b1c1e'),CH=MVL('#c4c9ce'),SV=MVL('#9aa0a6'),RD=MVL('#c8221a'),BKc=MVL('#2a2c30');
  const C=(a,c,r,col,seg)=>b.geo(CM.cyl(a,c,r,r,seg||5,true),col);b.set(0,0,0,0);
  b.geo(CM.T(new THREE.SphereGeometry(1,10,5),0,.958,-.215,0,0,0,.09,.04,.155),DK);b.geo(CM.T(new THREE.SphereGeometry(1,8,4),0,.95,-.31,0,0,0,.1,.035,.06),DK);   // 坐墊
  for(const s of[1,-1]){C([s*.25,1.04,.34],[s*.27,1.0,.42],.007,DK,4);C([s*.24,1.03,.34],[s*.04,.86,.4],.004,DK,3);}C([-.04,.86,.4],[0,.38,.5],.004,DK,3);C([.04,.86,.38],[.05,.8,-.15],.004,DK,3);C([.05,.8,-.15],[.06,.4,-.5],.004,DK,3);   // 煞車把手、線
  b.geo(CM.T(new THREE.CylinderGeometry(.026,.03,.02,10),-.17,1.055,.33),CH);                                                                                          // 車鈴
  b.geo(CM.T(new THREE.BoxGeometry(.11,.07,.035),0,.6,-.43,-.55,0,0),SV);b.geo(CM.T(new THREE.BoxGeometry(.06,.03,.04),.04,.63,-.42,-.55,0,0),DK);                 // 後輪鎖
  for(const s of[1,-1])C([s*.075,.33,-.53],[s*.07,.47,-.86],.008,BKc,4);C([-.07,.47,-.86],[.07,.47,-.86],.008,BKc,4);                                                // 立架（收起）
  b.geo(CM.T(new THREE.BoxGeometry(.07,.04,.01),0,.66,-.89,-.4,0,0),RD);b.geo(CM.T(new THREE.BoxGeometry(.05,.03,.01),0,.7,.66,.2,0,0),MVL('#f2f2ee'));              // 反光片
  C([.06,.39,0],[.062,.37,-.53],.006,DK,3);C([.06,.21,0],[.062,.29,-.53],.006,DK,3);b.geo(CM.T(new THREE.CylinderGeometry(.06,.06,.05,10),.03,.33,-.53,0,0,Math.PI/2),SV);   // 鏈條、後花鼓（煞車鼓）
  for(const[part,z]of[[1,.53],[2,-.53]]){b.set(part,0,0,0);for(let k=0;k<16;k++){const a=(k+.5)/16*Math.PI*2;b.geo(CM.cyl([(k%2?-.014:.014),.33,z],[0,.33+Math.cos(a)*.296,z+Math.sin(a)*.296],.0024,.0024,3,true),CH);}}
  b.set(0,0,0,0);}catch(e){bigLog(e,'bike');}};}
// 街景網格的頂點：x,y,z,nx,ny,nz,r,g,b；local（車身座標：+z 車頭）→ 道具座標（x,z,yaw）→ C.T 世界座標
function bgPropEmit(C,B,g,col,x,z,yaw){g=g.index?g.toNonIndexed():g;const P=g.attributes.position,N=g.attributes.normal,cy=Math.cos(yaw),sy=Math.sin(yaw),T=C.T;
 for(let i=0;i<P.count;i++){const lx=P.getX(i),ly=P.getY(i),lz=P.getZ(i),w=T([x+lx*cy-lz*sy,ly,z+lx*sy+lz*cy]),nx=N.getX(i),nz=N.getZ(i),ax=nx*cy-nz*sy,az=nx*sy+nz*cy;
  const c=col==null?[g.attributes.color.getX(i),g.attributes.color.getY(i),g.attributes.color.getZ(i)]:typeof col==='function'?col(lx,ly,lz):col;B.push(w[0],w[1],w[2],ax*C.Xx+az*C.Zx,N.getY(i),ax*C.Xz+az*C.Zz,c[0],c[1],c[2]);}g.dispose();}
// 一組零件 [幾何, 顏色] → 街景網格
function bgPropList(C,B,list,x,z,yaw){for(const[g,c]of list)bgPropEmit(C,B,g,c,x,z,yaw);}
// 輪子（輪胎＋輪圈兩面），軸向 x
function bgTwoWheel(L,y,z,r,w,tire,rim,seg){const t=new THREE.CylinderGeometry(r,r,w,seg);t.rotateZ(Math.PI/2);t.translate(0,y,z);L.push([t,tire]);
 for(const s of[1,-1]){const c=new THREE.CircleGeometry(r*.56,seg);c.rotateY(s*Math.PI/2);c.translate(s*(w/2+.003),y,z);L.push([c,rim]);}}
const BG_E=(g,x,y,z,rx,ry,rz,sx,sy,sz)=>CM.T(g,x,y,z,rx||0,ry||0,rz||0,sx||1,sy||1,sz||1);
// 圓角斷面 loft（沿 z）：secs＝[[z, cy, hw, hh], …]，圓角半徑＝min(hw,hh)×rk，每角 n 段；兩端封面。回傳有頂點色的幾何
function bgLoftZ(secs,col,rk,n){const b=new CM.Buf(),C=new THREE.Color(col[0],col[1],col[2]);n=n||2;rk=rk==null?.85:rk;
 const ring=(z,cy,hw,hh)=>{const r=Math.min(hw,hh)*rk,o=[],Q=[[hw-r,hh-r,0],[-hw+r,hh-r,Math.PI/2],[-hw+r,-hh+r,Math.PI],[hw-r,-hh+r,Math.PI*1.5]];
  for(const[qx,qy,a0]of Q)for(let i=0;i<=n;i++){const a=a0+i/n*Math.PI/2;o.push([qx+Math.cos(a)*r,cy+qy+Math.sin(a)*r,z,C,0]);}return o;};
 const R=secs.map(q=>ring(q[0],q[1],q[2],q[3])),cap=(q,k)=>ring(q[0],q[1],q[2]*k,q[3]*k);
 CM.loft([cap(secs[0],.001),...R,cap(secs[secs.length-1],.001)],true,[b]);return b.build();}
// 圓角方塊（沿 z 的 loft，四個斷面：前後各收一點）
function bgRB(x0,x1,y0,y1,z0,z1,col,rk,n){const hw=(x1-x0)/2,hh=(y1-y0)/2,cy=(y0+y1)/2,e=Math.min(.03,(z1-z0)*.2),g=bgLoftZ([[z0,cy,hw*.9,hh*.9],[z0+e,cy,hw,hh],[z1-e,cy,hw,hh],[z1,cy,hw*.9,hh*.9]],col,rk,n);g.translate((x0+x1)/2,0,0);return g;}
// 幾何頂點變形（傾斜、漸細）
function bgWarp(g,f){const P=g.attributes.position;for(let i=0;i<P.count;i++){const v=f(P.getX(i),P.getY(i),P.getZ(i));P.setXYZ(i,v[0],v[1],v[2]);}g.computeVertexNormals();return g;}
// 速克達（50～125cc）：圓弧車身外殼（loft）、腳踏板、前擋板（往後傾、上窄）、坐墊、把手罩＋圓頭燈、前土除、前後輪、排氣管、後貨架、尾燈
function bgScooterParts(c){const K=f24c('#1e1f22'),G=f24c('#3a3d42'),S=f24c('#7f868d'),W=f24c('#f2f2ee'),R=f24c('#b0141a'),L=[];
 bgTwoWheel(L,.24,.56,.24,.11,K,S,8);bgTwoWheel(L,.24,-.52,.24,.12,K,S,8);
 L.push([bgLoftZ([[-.86,.6,.05,.06],[-.8,.57,.12,.12],[-.62,.52,.165,.19],[-.36,.47,.17,.2],[-.16,.42,.15,.17],[-.08,.4,.12,.13]],c),null]);   // 後車身外殼
 L.push([bgLoftZ([[-.74,.74,.07,.025],[-.62,.765,.14,.04],[-.2,.765,.155,.045],[-.06,.745,.12,.035]],K),null]);                                 // 坐墊
 L.push([bgRB(-.15,.15,.26,.33,-.14,.28,G,.6),null]);                                                                                             // 腳踏板
 L.push([bgWarp(bgRB(-.19,.19,.3,.94,.3,.38,c,.7),(x,y,z)=>{const t=(y-.3)/.64;return[x*(1-.28*t),y,z+t*.16-Math.abs(x)*.12];}),null]);       // 前擋板
 L.push([BG_E(new THREE.SphereGeometry(1,8,3,0,Math.PI*2,0,Math.PI*.55),0,.31,.56,0,0,0,.1,.14,.27),c]);                                       // 前土除
 L.push([BG_E(new THREE.CylinderGeometry(.03,.035,.55,5,1,true),0,.78,.47,.3),S]);                                                                // 龍頭柱
 L.push([bgLoftZ([[.3,1.02,.12,.05],[.34,1.03,.22,.06],[.46,1.04,.2,.065],[.52,1.02,.12,.045]],c),null]);                                       // 把手罩
 L.push([BG_E(new THREE.CircleGeometry(.055,10),0,1.03,.525),W]);                                                                                 // 圓頭燈
 for(const s of[1,-1]){L.push([BG_E(new THREE.CylinderGeometry(.02,.02,.12,5,1,true),s*.28,1.04,.38,0,0,Math.PI/2),K]);L.push([CM.cyl([s*.16,1.07,.4],[s*.2,1.17,.38],.008,.008,3,true),K]);L.push([BG_E(new THREE.SphereGeometry(1,6,3),s*.21,1.2,.38,0,0,0,.045,.035,.012),K]);}
 L.push([CM.cyl([-.14,.24,-.2],[-.15,.3,-.72],.045,.04,6),S]);L.push([bgRB(-.12,.12,.8,.83,-.84,-.56,K,.5),null]);
 L.push([bgRB(-.07,.07,.6,.66,-.89,-.85,R,.6),null]);L.push([BG_E(new THREE.BoxGeometry(.12,.08,.01),0,.5,-.84,-.3),W]);return L;}
// 原本 yaw＝π/2 時車身順著路排、間隔 0.8 m 會疊在一起 → 改成垂直路邊並排（車頭朝路、往後退讓車頭不超過原本的範圍）
const BG_BACK={sc:.45,mo:.65};   // 往後退多少（速克達／機車）
function bgParkAt(x,z,yaw,back){const y=yaw-Math.PI/2;return[x+Math.sin(y)*back,z-Math.cos(y)*back,y];}
{const _sc=f24Scooter;f24Scooter=function(C,R,x,z,yaw){if(!C||!C.L||!C.T||C.Xx==null)return _sc.apply(this,arguments);try{const c=f24c(['#f2f2f0','#c8322f','#2d5fa8','#3a3a3a','#e8d24a','#7a9a6a'][R()*6|0]);const[px,pz,py]=bgParkAt(x,z,yaw,BG_BACK.sc);const n0=C.L.length;bgPropList(C,C.L,bgScooterParts(c),px,pz,py);bgFootAdd(C,'sc',px,pz,py,C.L,n0);}catch(e){bigLog(e,'scooter');}};}
// 機車（250cc 街車）：前後輪、前叉、油箱、圓弧側蓋與尾段（loft）、坐墊、引擎（散熱片）、排氣管、圓頭燈、把手、後照鏡、後土除＋尾燈、側柱
function bgMotoParts(c){const K=f24c('#17181a'),G=f24c('#5a5e64'),S=f24c('#b9bec3'),D=f24c('#2a2c30'),W=f24c('#f2f2ee'),R=f24c('#b0141a'),L=[];
 bgTwoWheel(L,.31,.72,.31,.13,K,D,10);bgTwoWheel(L,.31,-.7,.31,.15,K,D,10);
 for(const s of[1,-1])L.push([CM.cyl([s*.08,.33,.7],[s*.09,.95,.52],.022,.022,5,true),S]);L.push([bgRB(-.11,.11,.91,.95,.48,.58,D,.5),null]);
 L.push([BG_E(new THREE.SphereGeometry(1,10,6),0,.92,.16,0,0,0,.17,.13,.3),c]);                                                                 // 油箱
 L.push([bgLoftZ([[-.08,.88,.1,.03],[-.2,.9,.13,.045],[-.5,.92,.12,.045],[-.6,.94,.09,.035]],K),null]);                                         // 坐墊
 L.push([bgLoftZ([[-.18,.78,.14,.09],[-.42,.8,.13,.08],[-.7,.86,.08,.06],[-.86,.88,.04,.04]],c),null]);                                         // 側蓋＋尾段
 L.push([bgRB(-.12,.12,.37,.67,-.14,.22,G,.4),null]);for(let i=0;i<3;i++)L.push([BG_E(new THREE.BoxGeometry(.28,.015,.22),0,.6+i*.05,.18,-.3),S]);   // 引擎、散熱片
 L.push([CM.cyl([-.1,.5,.2],[-.14,.3,-.1],.03,.03,5,true),S]);L.push([CM.cyl([-.14,.3,-.1],[-.16,.42,-.75],.035,.05,6),S]);L.push([CM.cyl([.06,.5,-.15],[.07,.33,-.7],.02,.02,4,true),D]);
 L.push([BG_E(new THREE.SphereGeometry(1,10,5,0,Math.PI*2,0,Math.PI*.6),0,.92,.64,Math.PI/2,0,0,.09,.07,.09),D]);L.push([BG_E(new THREE.CircleGeometry(.075,12),0,.92,.705),W]);   // 圓頭燈
 L.push([CM.cyl([-.36,1.08,.5],[.36,1.08,.5],.014,.014,4,true),S]);for(const s of[1,-1]){L.push([CM.cyl([s*.3,1.08,.5],[s*.38,1.08,.49],.02,.02,5,true),K]);L.push([CM.cyl([s*.2,1.08,.5],[s*.24,1.2,.47],.008,.008,3,true),K]);L.push([BG_E(new THREE.SphereGeometry(1,6,3),s*.25,1.23,.47,0,0,0,.05,.035,.012),K]);}
 L.push([BG_E(new THREE.SphereGeometry(1,6,3,0,Math.PI*2,0,Math.PI*.5),0,.45,-.72,-.2,0,0,.1,.12,.3),K]);L.push([bgRB(-.06,.06,.8,.85,-.9,-.86,R,.6),null]);L.push([BG_E(new THREE.BoxGeometry(.13,.09,.01),0,.66,-.86,-.4),W]);
 L.push([CM.cyl([.1,.38,-.05],[.22,.03,.0],.012,.012,4),D]);return L;}
{const _mo=v25Moto;v25Moto=function(C,R,x,z,yaw){const B=C&&C.L9;if(!B||!C.T||C.Xx==null)return _mo.apply(this,arguments);try{const c=v25c(['#8a3a34','#2a2c30','#3a5a80','#d0d0cc','#4a5a4a'][R()*5|0]);const[px,pz,py]=bgParkAt(x,z,yaw,BG_BACK.mo);const n0=B.length;bgPropList(C,B,bgMotoParts(c),px,pz,py);bgFootAdd(C,'mo',px,pz,py,B,n0);}catch(e){bigLog(e,'moto');}};}

// 佔地（交叉審查修正）：垂直停放後車尾往路外多伸 1.0～1.3 m，原本的佔地圓（V21S.foot：擺放、清樹、影子；F24P.marks：追車鏡頭碰撞，半徑×0.85）沒跟著移
//   → 照實際外形補：每台沿車身軸 3 個圓（×0.85 後仍包住車寬與那一段長度），畫的時候照實際位置、角度登記；
//     v25PutBikes 擺放前先用同樣的圓檢查（速克達、機車兩種都查，含 ±0.125 rad 擺角），原本每台 1 個 r 0.45 的圓不再登記
const BG_FT={};
function bgFoot(k){let F=BG_FT[k];if(F)return F;const L=k==='mo'?bgMotoParts([1,1,1]):bgScooterParts([1,1,1]);let z0=1e9,z1=-1e9,w=0;
 for(const[g]of L){const P=g.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),z=P.getZ(i);if(z<z0)z0=z;if(z>z1)z1=z;if(Math.abs(x)>w)w=Math.abs(x);}g.dispose();}
 const hs=(z1-z0)/6,rc=Math.hypot(hs,w)+.02,zc=[z0+hs,z0+hs*3,z0+hs*5];return BG_FT[k]={z0,z1,w,zc,r:rc/.85,back:BG_BACK[k]};}
// 畫完一台：登記 3 個圓（世界座標）；測試模式（BIG.footDbg 是陣列）另外記下這台所有頂點的 x,z
function bgFootAdd(C,k,px,pz,py,B,n0){const F=bgFoot(k),cy=Math.cos(py),sy=Math.sin(py),y=C.y0||0;
 for(const zc of F.zc){const w=C.T([px-zc*sy,0,pz+zc*cy]);
  if(typeof V21S!=='undefined'&&V21S.foot&&typeof v25MarkXZ==='function'){v25MarkXZ(w[0],w[2],F.r);F24P.marks.push([w[0],w[2],F.r,y]);}}
 if(Array.isArray(BIG.footDbg)){const n=(B.length-n0)/9,v=new Float32Array(n*2);for(let i=0;i<n;i++){v[i*2]=B[n0+i*9];v[i*2+1]=B[n0+i*9+2];}BIG.footDbg.push({k,v,reg:!!(typeof V21S!=='undefined'&&V21S.foot)});}}
{const _pb=v25PutBikes;v25PutBikes=function(s,side,d,R){const ok0=V21S.ok,mk0=V21S.mark;
  V21S.ok=function(ss,dd,r){const ad=Math.abs(dd);for(const k of['sc','mo']){const F=bgFoot(k);for(const zc of F.zc)if(!ok0.call(this,ss,side*(ad-(zc-F.back)),Math.min(.7,F.r+Math.abs(zc)*.125)))return false;}return true;};
  V21S.mark=function(){};
  try{return _pb.apply(this,arguments);}finally{V21S.ok=ok0;V21S.mark=mk0;}};}
// 檢查（測試用）：每台畫出來的頂點都要在追車鏡頭碰撞的圓裡（window.__v24props.near；k:'prop'）
function bgFootCheck(){const D=BIG.footDbg||[];let nb=0,nv=0,out=0,worst=0,unreg=0;const bad=[];
 for(const b of D){nb++;if(!b.reg)unreg++;let bo=0;for(let i=0;i<b.v.length;i+=2){const x=b.v[i],z=b.v[i+1];nv++;const a=window.__v24props.near(x,z,0);let inn=false;for(const q of a)if(q.k==='prop'){inn=true;break;}
   if(!inn){out++;bo++;let m=1e9;for(const q of window.__v24props.near(x,z,3))if(q.k==='prop')m=Math.min(m,Math.hypot(q.x-x,q.z-z)-q.r);worst=Math.max(worst,m);}}
  if(bo&&bad.length<5)bad.push([b.k,bo,+b.v[0].toFixed(1),+b.v[1].toFixed(1)]);}
 return{bikes:nb,verts:nv,out,worst:+worst.toFixed(2),unreg,bad};}
/* ---------- 電車（平交道電車 emu 2 節、京都 tram 1 節、箱根登山電車＝emu 換配色）：近景高細節版＋LOD ----------
   同一套 [1.4-MOVE] 畫法（MvB、aMv：車輪轉動、玻璃反射、頭燈／尾燈發光），只換成更細的幾何：車身斷面加密成圓角、車頭三段圓弧收邊、
   車窗與車門的立體窗框、雨刷、頭燈燈框、單臂集電弓的底框與集電頭羊角、轉向架的側樑／軸箱／煞車缸、車間蛇腹、車底機器的散熱肋、側裙。
   距離鏡頭 70 m（標準畫質 50 m）內用高細節版，遠處用原本的版本；碰撞照舊（車身長寬不變）。 */
// 箱根登山電車：原創配色（深梅紫車身、象牙白窗帶、金色細線；原本的深綠＋象牙白換掉，避免像真實鐵道公司）
try{Object.assign(HK_TR_COL,{body:'#5a2c46',bodyD:'#4a2339',front:'#5a2c46',teal:'#efe6cf',coral:'#c9a24a'});}catch(e){}
// 斷面加密：非硬邊的轉角切成圓弧（保留端點、硬邊）
function bgProfSmooth(P,it){let A=P.map(p=>p.slice());for(let k=0;k<(it||2);k++){const O=[A[0]];for(let i=1;i<A.length-1;i++){const p=A[i];if(p[2]){O.push(p);continue;}const a=A[i-1],c=A[i+1];
  O.push([p[0]+(a[0]-p[0])*.25,p[1]+(a[1]-p[1])*.25,0,p[3]],[p[0]+(c[0]-p[0])*.25,p[1]+(c[1]-p[1])*.25,0,p[3]]);}O.push(A[A.length-1]);A=O;}return A;}
// 車端：三段圓弧收邊（往前縮、往內收），最後封面；回傳正面的 zf(y)
function bgTrEnd(b,P,z,e,dz,ins,rake,col){const n=P.length,y0=P[0][1],y1=P[n-1][1],H=y1-y0,N=3;let prev=P.map(p=>[p[0],p[1],z]);
 const zf=y=>z+e*(dz-rake*(y-y0)/H);
 for(let k=1;k<=N;k++){const t=k/N,ii=ins*(1-Math.cos(t*Math.PI/2)),f=Math.sin(t*Math.PI/2);
  const ring=P.map(p=>{const x=Math.max(0,p[0]-(p[0]>0?ii:0)),y=p[1]>y1-.01?p[1]-ii*.6:p[1];return[x,y,z+e*(dz*f-rake*(y-y0)/H*f)];});
  for(const s of[1,-1])for(let i=0;i<n-1;i++){const a=prev[i],c=prev[i+1],ra=ring[i],rc=ring[i+1];b.quad([s*a[0],a[1],a[2]],[s*c[0],c[1],c[2]],[s*ra[0],ra[1],ra[2]],[s*rc[0],rc[1],rc[2]],P[i][3],[s*(a[0]+c[0])*.5,(a[1]+c[1])*.5-(y0+H*.5),e*1.5]);}
  prev=ring;}
 const cy=y0+H*.45,cz=zf(cy);for(const s of[1,-1])for(let i=0;i<n-1;i++){const a=prev[i],c=prev[i+1];b.tri([0,cy,cz],[s*a[0],a[1],a[2]],[s*c[0],c[1],c[2]],col,[0,0,e]);}
 b.tri([0,cy,cz],[prev[0][0],prev[0][1],prev[0][2]],[-prev[0][0],prev[0][1],prev[0][2]],col,[0,0,e]);return zf;}
// 側面窗框（立體橡膠框：上下左右 4 條）
function bgTrFrame(b,s,x,y0,y1,z0,z1,col,t){t=t||.035;const w=.03;mvBX(b,w,t,z1-z0+t*2,s*x,y1+t/2,(z0+z1)/2,col);mvBX(b,w,t,z1-z0+t*2,s*x,y0-t/2,(z0+z1)/2,col);mvBX(b,w,y1-y0,t,s*x,(y0+y1)/2,z0-t/2,col);mvBX(b,w,y1-y0,t,s*x,(y0+y1)/2,z1+t/2,col);}
function bgTrCar(b,zc,L,cabL,cabR,o){const C=o.C,P=bgProfSmooth(o.prof,2),hz=L/2,dzc=.2,ox=o.hw+.012,ox2=o.hw+.02,q=1;
 const z0=zc-hz+(cabL?dzc:0),z1=zc+hz-(cabR?dzc:0);b.set(0,0,0,0);
 mvShell(b,P,z0,z1);b.quad([-P[0][0],P[0][1],z0],[P[0][0],P[0][1],z0],[-P[0][0],P[0][1],z1],[P[0][0],P[0][1],z1],C.under,[0,-1,0]);
 for(const e of[-1,1]){const cab=e<0?cabL:cabR,zE=e>0?z1:z0;
  if(cab){const zf=bgTrEnd(b,P,zE,e,dzc,.22,o.rake,o.cap||C.front),isF=e>0,zo=y=>zf(y)+e*.012,zo2=y=>zf(y)+e*.022;o.face(b,e,zo,zo2,isF,q);b.set(0,0,0,0);
   // 排障器（弧形、三片）、連結器、扶手、喇叭、雨刷、頭燈燈框
   for(let i=-1;i<=1;i++)mvBX(b,o.hw*.5,.32,.06,i*o.hw*.44,.5,zE+e*(dzc-.08-Math.abs(i)*.06),C.skirt,e*.3,i*e*.35,0);
   mvBX(b,.22,.16,.34,0,.82,zE+e*.05,C.dark);mvBX(b,.3,.2,.08,0,.82,zE+e*.2,C.metal);mvCY(b,[-.06,.6,zE+e*.15],[.06,.6,zE+e*.15],.05,.05,8,C.dark);
   for(const sd of[1,-1]){mvCY(b,[sd*.55,.7,zE+e*(dzc-.06)],[sd*.55,1.0,zE+e*(dzc-.06)],.03,.03,6,C.metal);mvCY(b,[sd*(o.hw-.12),o.floor+.2,zo(o.floor+.2)],[sd*(o.hw-.12),o.doorTop-.3,zo(o.doorTop-.3)],.016,.016,5,C.metal);}
   const yw=o.win[0]+.02;for(const sd of[1,-1]){const x0=sd*.62;b.geo(CM.cyl([x0,yw+.04,zo2(yw)+e*.012],[x0-sd*.42,yw+.5,zo2(yw+.5)+e*.012],.012,.012,4,true),C.dark);}
   mvCY(b,[-.25,o.roof-.05,zf(o.roof-.05)],[.25,o.roof-.05,zf(o.roof-.05)],.04,.04,8,C.metal);}
  else{mvEnd(b,P,zE,e,0,0,0,C.gang);
   // 車間蛇腹（相鄰車廂之間）
   if(o.gangway)for(let k=0;k<6;k++)mvBX(b,1.32-(k%2)*.06,2.3,.06,0,2.2,zE+e*(.06+k*.09),k%2?C.dark:C.gang);}}
 for(const s of[1,-1]){
  for(const[y0,y1,c]of o.bands)mvSideQ(b,s,ox,y0,y1,z0+.05,z1-.05,c);
  for(const dzd of o.doors){const c=zc+dzd,w=o.doorW/2,ya=o.floor,yb=o.doorTop;
   bgTrFrame(b,s,ox2+.01,ya,yb,c-w,c+w,C.gasket,.05);mvSideQ(b,s,ox2,ya,yb,c-.012,c+.012,C.gasket);
   b.set(0,0,0,1);for(const d of[-1,1]){const za=c+d*w*.5-w*.32,zb=c+d*w*.5+w*.32;mvSideQ(b,s,ox2+.002,o.dwin[0],o.dwin[1],za,zb,C.glass);}b.set(0,0,0,0);
   for(const d of[-1,1])bgTrFrame(b,s,ox2+.008,o.dwin[0],o.dwin[1],c+d*w*.5-w*.32,c+d*w*.5+w*.32,C.gasket,.025);
   mvSideQ(b,s,ox2,ya-.04,ya,c-w,c+w,C.metal);}
  for(const[wz,ww]of o.wins){const c=zc+wz,y0=o.win[0],y1=o.win[1];b.set(0,0,0,1);mvSideQ(b,s,ox2,y0,y1,c-ww/2,c+ww/2,C.glass);b.set(0,0,0,0);
   bgTrFrame(b,s,ox2+.008,y0,y1,c-ww/2,c+ww/2,C.gasket,.045);if(ww>1.8){mvBX(b,.03,y1-y0,.05,s*(ox2+.008),(y0+y1)/2,c,C.gasket);mvBX(b,.03,.03,ww,s*(ox2+.008),y0+(y1-y0)*.62,c,C.gasket);}}
  for(const e of[-1,1]){const cab=e<0?cabL:cabR;
   if(cab){const c=zc+e*(hz-o.crew),w=.3;bgTrFrame(b,s,ox2+.008,o.floor+.08,o.doorTop,c-w,c+w,C.gasket,.04);b.set(0,0,0,1);mvSideQ(b,s,ox2,o.win[0]+.12,o.win[1],c-w+.06,c+w-.06,C.glass);b.set(0,0,0,0);}
   else if(o.endWin){const c=zc+e*(hz-.95),y0=o.win[0],y1=o.win[1];b.set(0,0,0,1);mvSideQ(b,s,ox2,y0,y1,c-.4,c+.4,C.glass);b.set(0,0,0,0);bgTrFrame(b,s,ox2+.008,y0,y1,c-.4,c+.4,C.gasket,.04);}}
  }
 // 屋頂：圓角冷氣、走道板、配線管、天線
 emgRBox(b,-o.hw*.55,o.hw*.55,o.roof-.02,o.roof+.28,zc+(o.acZ||0)-o.acL/2,zc+(o.acZ||0)+o.acL/2,.08,C.ac);
 for(let k=0;k<5;k++)mvBX(b,o.hw*.9,.02,.06,0,o.roof+.29,zc+(o.acZ||0)-o.acL/2+.25+k*(o.acL-.5)/4,C.acTop);
 for(const d of[-1,1])emgRBox(b,-.25,.25,o.roof-.03,o.roof+.12,zc+d*hz*.62-.45,zc+d*hz*.62+.45,.05,C.ac);
 mvCY(b,[.38,o.roof+.01,z0+.6],[.38,o.roof+.01,z1-.6],.025,.025,6,C.dark);mvCY(b,[-.38,o.roof+.01,z0+.6],[-.38,o.roof+.01,z1-.6],.02,.02,5,C.dark);
 // 車底機器（加散熱肋）、轉向架
 for(const[a,c2,w]of o.under){mvBX(b,w,o.floorB-.48,c2-a,0,(o.floorB+.48)/2,zc+(a+c2)/2,C.dark);for(let z=a+.15;z<c2-.1;z+=.22)mvBX(b,w+.04,o.floorB-.6,.03,0,(o.floorB+.48)/2,zc+z,C.bogie);}
 for(const d of[-1,1]){const bz=zc+d*o.bc;mvBogie(b,bz,1,C,o);const y=o.wr+.14;
  for(const sd of[1,-1]){for(const k of[-1,1])mvBX(b,.2,.2,.3,sd*1.02,y,bz+k*o.wb/2,C.metal);mvBX(b,.18,.1,o.wb*.55,sd*1.0,y+.25,bz,C.bogie);mvCY(b,[sd*.8,y+.12,bz-.25],[sd*.8,y+.12,bz+.25],.08,.08,8,C.dark);}
  b.set(0,0,0,0);}}
function bgTrainHi(kind){const key=kind+(typeof hkIs==='function'&&hkIs(L)?'hk':'');BIG.tr=BIG.tr||{};if(BIG.tr[key])return BIG.tr[key];
 const g=mvNR(()=>{const b=new MvB();
  if(kind==='tram'){const o=mvTramSpec();bgTrCar(b,0,14,true,true,o);mvPanto(b,2.2,o.roof+.02,1,o.C);bgPantoX(b,2.2,o.roof+.02,o.C);}
  else{const o=mvEmuSpec();o.gangway=1;bgTrCar(b,-10,19.5,true,false,o);bgTrCar(b,10,19.5,false,true,o);mvPanto(b,10-4.6,o.roof+.02,1,o.C);bgPantoX(b,10-4.6,o.roof+.02,o.C);}
  return b.build();},kind==='tram'?14243:14242);
 g.userData.big16=1;return BIG.tr[key]=g;}
// 集電弓加細節：底框、礙子座、集電頭羊角（彎角）、阻尼器
function bgPantoX(b,zc,yr,C){b.set(0,0,0,0);for(const x of[-.5,.5])mvBX(b,.06,.06,1.0,x,yr+.02,zc,C.dark);for(const z of[-.4,.4])mvBX(b,1.06,.06,.06,0,yr+.02,zc+z,C.dark);
 const T=[0,yr+.98,zc-.25];for(const s of[1,-1]){b.geo(CM.cyl([s*.75,T[1]+.03,T[2]],[s*.86,T[1]-.02,T[2]],.016,.016,5,true),C.panto);b.geo(CM.cyl([s*.86,T[1]-.02,T[2]],[s*.92,T[1]-.12,T[2]],.016,.016,5,true),C.panto);}
 mvCY(b,[.12,yr+.1,zc+.1],[.06,yr+.4,zc+.35],.025,.02,6,C.metal);}
// 載入關卡時先建好高細節版（原本第一次靠近 70 m 才在 mvTrainFrame 裡同步建 → 那一幀會頓）：換關後第一次 mvTrainSetup、這關有平交道才建（同一種只建一次）
{const _ts=mvTrainSetup;mvTrainSetup=function(){const T=_ts.apply(this,arguments);try{if(T&&T.kind&&BIG.trL!==L){BIG.trL=L;if(GRU.spots&&GRU.spots.some(sp=>sp.k==='rail')){const t0=performance.now();bgTrainHi(T.kind);BIG.stat.trPre=(BIG.stat.trPre||0)+1;BIG.stat.trPreMs=+(performance.now()-t0).toFixed(1);}}}catch(e){bigLog(e,'train pre');}return T;};}
// LOD：鏡頭到車身最近點 < 70 m（標準 50 m）用高細節
const _bgTrV=new THREE.Vector3();
{const _tf=mvTrainFrame;mvTrainFrame=function(dt){const r=_tf.apply(this,arguments);try{const T=MV.tr;if(T&&T.obj&&T.obj.visible&&T.kind){const tr=T.obj,f=Math.sin(tr.rotation.y),g=Math.cos(tr.rotation.y),cs=T.cars,cam=camera.position;
  const a=cs[0].zc-cs[0].hl,c=cs[cs.length-1].zc+cs[cs.length-1].hl;let k=(cam.x-tr.position.x)*f+(cam.z-tr.position.z)*g;k=Math.max(a,Math.min(c,k));_bgTrV.set(tr.position.x+f*k,tr.position.y,tr.position.z+g*k);
  const d=_bgTrV.distanceTo(cam),near=d<(mvQ()>=1?70:50),want=near?bgTrainHi(T.kind):mvTrainGeo(T.kind,T.q);if(T.mesh.geometry!==want){T.mesh.geometry=want;BIG.stat.trSwap=(BIG.stat.trSwap||0)+1;}T.hi=near;}}catch(e){bigLog(e,'train');}return r;};}

/* ---------- 接到原本的換殼流程：v22tApply（巴士、4t、10t、撒鹽車、2t）、v22PlowUpgrade（除雪車） ---------- */
const BG_COACH={fuji:1,nikko:1,nikko2:1,hakone:1};
// 換成新模型：舊網格藏起來（Sprite、黃燈、影子片、v22 除雪車零件留著），加 LOD
function bgUpgrade(g,type,snow,P,keep){if(!g||g.userData.big16)return null;const S=bgSpecFor(type,snow,P);
 let tl=g.userData.tl;if(!tl){tl=new THREE.MeshBasicMaterial({color:0x5a0c0c,vertexColors:true});g.userData.tl=tl;}else if(!tl.vertexColors){tl.vertexColors=true;tl.needsUpdate=true;}
 for(const c of g.children){if(keep&&keep(c))continue;if(c.isMesh&&c.geometry!==shadowGeo){c.visible=false;c.castShadow=false;}else if(c.isGroup&&!c.isLOD){c.visible=false;}}
 const lod=bgMake(S,BG_PAINT[type],tl);g.add(lod);g.userData.big16=lod;g.userData.visCast=null;BIG.objs.add(lod);
 const D=g.userData.dims;if(D&&g.userData.visBig&&(type==='bus'||type==='coach'))D.tailY=.95;
 return lod;}
function bgKeyOf(G){for(const k in V22T.geo)if(V22T.geo[k]===G)return k.replace('@n4','');return null;}
{const _ap=v22tApply;v22tApply=function(g,G,o){const had=!!(g&&g.userData.v22t),r=_ap.apply(this,arguments);if(had||!g||!g.userData.v22t)return r;
  try{const k=bgKeyOf(G);if(!k||k==='kei')return r;const snow=k.endsWith('s')&&k!=='salt',bk=g.userData.bea;
   let type=null,P=null;if(k.startsWith('bus'))type=L&&BG_COACH[L.key]?'coach':'bus';else if(k.startsWith('t10'))type='t10';else if(k.startsWith('t4'))type='t4';else if(k==='salt')type='salt';
   else if(k==='t2'){type='t2';P=[+o.zF.toFixed(2),+o.zR.toFixed(2),+o.W.toFixed(2)];}
   if(type)gameNoRand(()=>bgUpgrade(g,type,type==='salt'?true:snow,P,c=>c.isSprite||c.isPoints||c===bk));}catch(e){bigLog(e,'apply');}return r;};}
{const _pu=v22PlowUpgrade;v22PlowUpgrade=function(g,kind){const had=!!(g&&g.userData.v22p),r=_pu.apply(this,arguments);if(had||!g)return r;
  try{const V=g.userData.v22,keep=new Set();if(V){for(const b of V.bea||[])keep.add(b);for(const s of V.sp||[])keep.add(s);if(V.pts)keep.add(V.pts);}
   gameNoRand(()=>bgUpgrade(g,'plow',true,null,c=>keep.has(c)||c.isSprite||c.isPoints));}catch(e){bigLog(e,'plow');}return r;};}
// 畫質換了（簡報頁／選單／自動調整）：近景那一層照新畫質重建（高畫質零件有無）
function bgHqSync(){const hq=hqOn();for(const lod of BIG.objs){let p=lod;while(p.parent)p=p.parent;if(p!==scene){BIG.objs.delete(lod);continue;}
  const u=lod.userData.big16;if(u.hq===hq)continue;u.hq=hq;const old=lod.levels[0].object,tl=lod.parent&&lod.parent.userData.tl;const n=bgLevel(bgGeo(u.S,hq?2:1),u.paint,tl||old.children[2].material);
  n.visible=old.visible;lod.remove(old);lod.add(n);lod.levels[0].object=n;if(lod.parent)lod.parent.userData.visCast=null;BIG.stat.swap++;}}
{const _vf=visFrame;visFrame=function(){const r=_vf.apply(this,arguments);try{if((VIS.frameN%30)===7&&BIG.objs.size)bgHqSync();}catch(e){bigLog(e,'frame');}return r;};}
// 預熱：貼花（Lambert＋圖集）、發光（Basic＋頂點色）、車牌、遠景（Lambert 頂點色）
try{WARM_LIST.push({k:'big16',need:()=>true,mk:()=>{const M=bgMats(),g=new THREE.Group();for(const k of['decal','glow','plate','far'])g.add(new THREE.Mesh(warmGeo(),M[k]));return g;}});}catch(e){bigLog(e,'warm');}
try{Object.assign(window.__dojo,{big16:{BIG,bgSpecFor,bgGeo,bgMake,bgUpgrade,bgFarGeo,bgMidGeo,BG_PAINT,bgTrainHi,bgFoot,bgFootCheck}});}catch(e){}
/* ===== [1.6.1-BIG] end ===== */
