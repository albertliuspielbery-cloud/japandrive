/* ===== [1.9-ASO] 新路線「熊本機場 → 牛奶之路 → 阿蘇大觀峰」（初夏早上；熱門路線 group:'trip'，完整版才能玩） =====
   設計、分段、事實來源：tools/aso19/設計.md。原始碼 tools/aso19/p1～p3，python3 tools/aso19/inject.py 放到檔尾。
   路線（遊戲內壓縮 2.9 km）：市區 → 國道57號路口 → 山腳的牧場（乳牛）→ 牛奶之路上坡彎道（杉樹林，對向的車會切進來）→ 起霧的彎 → 出霧，外輪山稜線草原（赤牛、自行車）→ 大觀峰停車場（從巴士後面走出來的人）。
   重用：日光的地形／樹／教練方向盤（NK_KEYS 加 'aso'）、停車格、黃色中央線（yellowC）、下雨關的「燈」按鈕（g19hl）、人形、觀光巴士（BG_COACH）。
   地形自己算：asH(列, 離路中心) 一個高度函數，每側 AS_NC 欄；草原的起伏用世界座標的雜訊，彎道前後接得起來。
   草地顏色只用頂點顏色（asCol），材質仍是 MAT.terrain → 草地那一段（[1.9-GND]）的紋理直接套得上，這裡沒有自己的草地著色器。
   遠景（破火山口盆地、五岳）是 tools/aso19/pano.py 自己算的高度場畫成的一張圖，天空層一片弧面、1 個 draw call。
   開關：window.__ASO_OFF=1（載入前）＝不加這條路線。 */
const AS19={err:0,lv:null,prof:null,ptsRef:null,mt:null,mtOk:false,sun:null,hf:0,fogK:.5,terr:[],dress:[],ground:null,low:null};
const AS_KEY='aso',AS_ON=!window.__ASO_OFF;
function asIs(lv){return !!(lv&&lv.key===AS_KEY);}
function asLog(e,w){if(AS19.err++<6){console.warn('[1.9-ASO]',w,e);try{__elog(e,'aso '+w);}catch(_){}}}
const as19T=(zh,en)=>i18n17('ASO',zh,en);
if(AS_ON)NK_KEYS.add(AS_KEY);
/* ---------- 路線：分段（單位 m；r>0 左彎） ---------- */
const AS_SEG=[
 {len:130},{len:110,r:-340},{len:180},                                                                                    // A 市區 0–420
 {len:120},{len:90,r:260},{len:170},                                                                                      // B 國道57號附近 420–800
 {len:60},{len:90,r:-95},{len:55},{len:100,r:90},{len:50},{len:85,r:-85},{len:50},{len:95,r:100},{len:55},                // C 上坡彎道 800–1440
 {len:70},{len:90,r:-110},{len:60},{len:95,r:120},{len:65},{len:80,r:-140},{len:60},                                      // D 起霧 1440–1960
 {len:100},{len:130,r:-230},{len:70},{len:100,r:260},{len:50},{len:140,r:-200},{len:110},                                 // E 稜線草原 1960–2660
 {len:240}];                                                                                                              // F 大觀峰停車場 2660–2900
const AS_P={A:0,B:420,C:800,D:1440,E:1960,F:2660,END:2900};
const AS_FOG=[1500,1950];
const AS_PAST=[606,756];         // 還沒上坡的牧場（兩側，乳牛）
const AS_LOT=[2702,2812];        // 停車場（左側）
const AS_ENT=[2694,2816];        // 停車場左側打開的範圍（兩頭有橫的圍籬）
const AS_X=560;                  // 國道57號的號誌路口
const asSS=(a,b,x)=>CM.ss(a,b,x);
function asGr(s){const P=AS_P;if(s<P.B)return .004;if(s<P.C)return lerp(.01,.03,asSS(600,P.C,s));if(s<P.D)return .066;if(s<P.E)return lerp(.055,.03,asSS(1800,P.E,s));
 return asKn(AS_GR,s);}
const AS_GR=[[1960,.030],[2090,.034],[2170,-.018],[2270,-.030],[2350,.030],[2430,.034],[2500,-.030],[2560,-.046],[2650,-.040],[2694,0],[2900,0]];   // 草原：上、下、再上，最後一段對著五岳下坡
function asKn(A,s){if(s<=A[0][0])return A[0][1];for(let i=1;i<A.length;i++)if(s<=A[i][0]){const a=A[i-1],b=A[i],t=(s-a[0])/(b[0]-a[0]);return a[1]+(b[1]-a[1])*t*t*(3-2*t);}return A[A.length-1][1];}
function asV(lv,s){const P=AS_P;if(s>=AS_LOT[0]-14)return 12;if(s<P.C-20)return 38;if(s<P.D)return 33;if(s<AS_FOG[1]-20)return 27;return s<P.F-40?42:28;}
/* ---------- 地形剖面：每側 18 欄 ---------- */
const AS_NC=18,AS_D=[3.85,4.05,4.5,5.5,7.5,10.5,14.5,20,27,36,47,60,76,96,120,148,180,220];
const asNz=(x,z,f,k)=>vnoise(x*f+k*7.1,z*f-k*3.7,941+k)*2-1;
// 草原的起伏：大的緩坡＋中的土丘＋小的凹凸（世界座標）
function asRoll(x,z,ad){return 4.6*asNz(x,z,.0085,1)*asSS(12,60,ad)+1.9*asNz(x,z,.024,2)*asSS(7,28,ad)+.62*asNz(x,z,.066,3)*asSS(5.5,14,ad)+.16*asNz(x,z,.19,4)*asSS(5.2,8,ad);}
const asEdgeR=s=>lerp(36+13*asNz(s,1,.011,5),22,asSS(AS_P.F-90,AS_P.F-10,s));       // 右側：離路多遠是外輪山的崖邊
// 高度（相對路面）：side＋1 左、−1 右
function asH(s,side,ad,x,z){const P=AS_P;let h=0;const wC=asSS(P.C-90,P.C+40,s)*(1-asSS(P.D+40,P.E-120,s)),wD=asSS(P.D-40,P.D+80,s)*(1-asSS(P.E-60,P.E+20,s)),wE=asSS(P.E-140,P.E+10,s),wF=asSS(P.F-140,P.F-20,s);
 if(side>0){h+=wC*(.52*Math.max(0,ad-6)*(1-.55*asSS(24,120,ad)));h+=wD*.10*Math.max(0,ad-8);
  h+=wE*(1-wF)*(13*asSS(14,130,ad)*(.55+.45*asNz(s,3,.007,6))-6*asSS(130,220,ad));h+=wF*(-70*asSS(72,150,ad));}
 else{h+=-wC*(.44*Math.max(0,ad-6)*(1-.4*asSS(30,140,ad)));h+=-wD*.12*Math.max(0,ad-9);
  const e=asEdgeR(s);h+=wE*(-.105*Math.max(0,Math.min(ad,e)-6.5)-7*asSS(e-11,e+10,ad)-74*asSS(e+3,e+98,ad)+5*asNz(x,z,.021,14)*asSS(e+4,e+40,ad));}
 const e9=asSS(P.END-70,P.END,s);if(e9>0)h-=e9*(9*asSS(7,16,ad)+80*asSS(14,46,ad));
 const k=lerp(.45,1,Math.max(wE,wC*.8))*(side<0?1-.62*wE:1);return h+asRoll(x,z,ad)*k*(1-.75*wF*asSS(90,60,ad));}
function asProf(lv){if(AS19.prof&&AS19.ptsRef===pts&&AS19.lv===lv)return AS19.prof;AS19.ptsRef=pts;AS19.lv=lv;const N=pts.length,seed=lv.key.length*131+7,Pq=[[],[]];
 const lim=[new Float32Array(N),new Float32Array(N)];
 for(let si=0;si<2;si++){const sd=si?-1:1,a=lim[si];for(let r=0;r<N;r++)a[r]=pts[r].curv*sd>1/900?Math.min(220,.90/Math.abs(pts[r].curv)):220;for(let r=1;r<N;r++)a[r]=Math.min(a[r],a[r-1]+3);for(let r=N-2;r>=0;r--)a[r]=Math.min(a[r],a[r+1]+3);}
 for(let r=0;r<N;r++){const p=pts[r],ch=Math.cos(p.h),sh=Math.sin(p.h),inX=inCrossing(p.s);
  for(let si=0;si<2;si++){const side=si?-1:1,D=[],H=[],urb=lv.land(p.s,side)==='urban',k=Math.max(4.6,lim[si][r])/220,lot=side>0&&p.s>AS_LOT[0]-9&&p.s<AS_LOT[1]+9;
   for(let c=0;c<AS_NC;c++){let d=AS_D[c];if(c>3&&k<1)d=5.5+(d-5.5)*Math.min(1,(220*k-5.5)/214.5);const x=p.x+side*d*ch,z=p.z-side*d*sh;let h;
    if(c<3){const rg=asOpen(p.s);h=urb?[.06,.18,.18][c]:rg?[-.04,.03,.05][c]:[.04,-.12,.02][c];if(rg&&c===0)d=3.66;}   // 草原沒有側溝：地形從路面底下穿出來，接縫不透光
    
    else{h=asH(p.s,side,d,x,z);if(c===3)h=.2+(vnoise(p.s*.035,c*.7+si*9,seed)-.5)*.4;else h+=.2;}
    if(urb&&c>=3)h=lerp(.2,h,asSS(60,120,d));if(lot&&d<58)h=-.12;else if(side>0&&p.s>AS_LOT[0]-20&&d<58)h=lerp(h,.05,.8);
  // 最外一欄往下收：從稜線往回看，上坡那段的山要有背面，不能看穿
    if(inX&&d<60)h=c===0?.03:0;if(c===AS_NC-1){const q=asSS(.72,1,k);h-=q*(26+Math.max(0,h+40)*(1-asSS(AS_P.E-60,AS_P.E+40,p.s)));}D.push(d);H.push(h);}
   Pq[si].push({D,H,up:H[6]>.9,kind:lv.land(p.s,side)});}}
 return AS19.prof=Pq;}
{const _p=nkProf;nkProf=function(lv){return asIs(lv)?asProf(lv):_p(lv);};}
{const _t=v19TerrAt,row=(P,r,d)=>{const F=P[d>=0?0:1][r],ad=Math.abs(d);let pd=0,ph=0;for(let c=0;c<AS_NC;c++){if(F.D[c]>=ad)return pts[r].y+(c===0?F.H[0]:lerp(ph,F.H[c],(ad-pd)/Math.max(F.D[c]-pd,1e-3)));pd=F.D[c];ph=F.H[c];}return pts[r].y+ph;};
 v19TerrAt=function(lv,s,d){if(!asIs(lv)||!pts.length)return _t(lv,s,d);const P=asProf(lv),N=pts.length,r0=clamp(Math.floor(s/2)*2,0,N-1),r1=Math.min(r0+2,N-1);return lerp(row(P,r0,d),row(P,r1,d),r1>r0?clamp((s-r0)/(r1-r0),0,1):0);};}
/* ---------- 顏色（線性；草原的嫩綠、枯黃、凹處深綠） ---------- */
const AS_G={a:[.235,.385,.085],b:[.33,.475,.12],c:[.125,.245,.055],dry:[.43,.43,.17],soil:[.27,.20,.12],fo:[.085,.125,.045],fo2:[.13,.16,.07],rock:[.34,.31,.27],edge:[.30,.30,.29]};
function asCol(s,side,c,d,h,slope,x,z){const G=AS_G,P=AS_P,n1=asNz(x,z,.021,8)*.5+.5,n2=asNz(x,z,.075,9)*.5+.5,n3=asNz(x,z,.006,10)*.5+.5;
 if(c===0)return G.edge;
 let g=mixC(G.a,G.b,clamp(n1*.75+n2*.35,0,1));g=mixC(g,G.c,clamp((.46-n2)*1.7+(.45-n1)*1.0,0,.85));g=mixC(g,G.dry,.62*asSS(.60,.86,n3*.55+n2*.45));
 g=mixC(g,G.c,.55*asSS(.30,.75,slope));g=mixC(g,mixC(G.fo,G.fo2,n2),.9*asSS(.42,.78,slope));
 const fw=asSS(P.C-80,P.C+10,s)*(1-asSS(P.E-190,P.E-30,s))*asSS(5.2,8,d);g=mixC(g,mixC(G.fo,G.fo2,n2),fw);
 {const cs=1-.30*asSS(.50,.74,asNz(x,z,.0088,12)*.5+.5)*asSS(9,30,d)*asSS(P.E-60,P.E+20,s),tk=1-.13*asSS(.62,.9,Math.abs(asNz(x,z,.13,13)))*asSS(6,14,d);g=g.map(v=>v*cs*tk);}
 if(c===1)g=asOpen(s)?mixC(g,G.soil,.45):[.24,.24,.24];else if(c===2)g=mixC(g,G.soil,.35*n2);return g;}
{const _t=nkTerrain;nkTerrain=function(lv){if(!asIs(lv))return _t(lv);try{return asTerrain(lv);}catch(e){asLog(e,'terrain');return _t(lv);}};}
function asTerrain(lv){v19RmTerrain();const N=pts.length,P=asProf(lv),NR=Math.ceil((N-1)/2)+1;AS19.terr=[];
 for(const side of[1,-1]){const si=side>0?0:1,grp=splitGrid(NR,AS_NC,(r2,c)=>{const r=Math.min(r2*2,N-1),p=pts[r],F=P[si][r],d=F.D[c],h=F.H[c],x=p.x+side*d*Math.cos(p.h),z=p.z-side*d*Math.sin(p.h);
   const sl=c>3?Math.abs(h-F.H[c-1])/Math.max(.3,d-F.D[c-1]):0;let col=F.kind==='urban'?v19Col('urban',Math.min(c,11),1,asNz(x,z,.05,11)*.5+.5,h):asCol(p.s,side,c,d,h,sl,x,z);
   return{x,y:p.y+h,z,c:col,u:d/9,v:p.s/9};},MAT.terrain,60);asGw(grp,side,P[si],NR);world.add(grp);AS19.terr.push(grp);}
 {const n=pts.length-1,p=pts[n],ch=Math.cos(p.h),sh=Math.sin(p.h),DD=[-150,-96,-60,-36,-20,-9,-4,0,4,9,20,36,60,96,150],row=(si,ad)=>{const F=P[si][n];let pd=0,ph=0;for(let c=0;c<AS_NC;c++){if(F.D[c]>=ad)return lerp(ph,F.H[c],(ad-pd)/Math.max(.01,F.D[c]-pd));pd=F.D[c];ph=F.H[c];}return ph;};
  const nose=splitGrid(9,DD.length,(r,c)=>{const d=DD[c],t=r/8,f=t*t*100-.3,x=p.x+d*ch+f*sh,z=p.z-d*sh+f*ch,h0=Math.abs(d)<3.8?-.12:row(d>0?0:1,Math.abs(d)),h=h0-(6*asSS(.1,.4,t)+84*asSS(.3,1,t))+asRoll(x,z,20+f)*.4*t;return{x,y:p.y+h,z,c:asCol(p.s,1,6,12+f,h,asSS(.25,.6,t)*.9,x,z),u:d/9,v:f/9};},MAT.terrain,60);world.add(nose);}try{asFill(lv);}catch(e){asLog(e,'fill');}}
// 從稜線往回看上坡那段：急彎內側的地形比較窄，中間會有破口 → 底下墊一片粗的山（同一個高度函數、低 5 m、12～14 m 一格），只有在稜線上才畫
function asFill(lv){const P=AS_P,Q=[];for(let i=0;i<pts.length;i+=6)Q.push(pts[i]);let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const p of Q)if(p.s>P.C-40&&p.s<P.E-40){x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);z0=Math.min(z0,p.z);z1=Math.max(z1,p.z);}
 x0-=190;x1+=190;z0-=190;z1+=190;const st=14,nc=Math.ceil((x1-x0)/st)+1,nr=Math.ceil((z1-z0)/st)+1;
 const g=splitGrid(nr,nc,(r,c)=>{const x=x0+c*st,z=z0+r*st;let b=null,bd=1e18;for(const p of Q){const e=(p.x-x)**2+(p.z-z)**2;if(e<bd){bd=e;b=p;}}const ad=Math.sqrt(bd),sd=(x-b.x)*Math.cos(b.h)-(z-b.z)*Math.sin(b.h)>0?1:-1,h=asH(b.s,sd,Math.min(ad,215),x,z)-5-90*asSS(P.E-150,P.E-50,b.s)-70*asSS(175,240,ad);
  return{x,y:b.y+h,z,c:asCol(P.C+300,sd,9,60,h,.7,x,z),u:x/9,v:z/9};},MAT.terrain,60);{const n=nr*nc,qa=new THREE.BufferAttribute(new Float32Array(n*2),2),wa=new THREE.BufferAttribute(new Uint8Array(n*4),4,true);for(const m of g.children){m.geometry.setAttribute('gq',qa);m.geometry.setAttribute('gw',wa);}}g.visible=false;g.userData.asP=6;world.add(g);AS19.fill=g;}
// 接 [1.9-GND] 草地：自己指定哪裡是草（gw）、沿坡面的座標（gq）；沒有那一段時只是多兩個用不到的值。w＝保留一半頂點顏色（嫩綠、雲影、林床都在頂點顏色裡）
function asGw(grp,side,P,NR){const N=pts.length,q=new Float32Array(NR*AS_NC*2),w=new Uint8Array(NR*AS_NC*4),b=v=>clamp(v,0,1)*255;
 for(let r2=0;r2<NR;r2++){const r=Math.min(r2*2,N-1),p=pts[r],F=P[r],ch=Math.cos(p.h),sh=Math.sin(p.h),urb=F.kind==='urban',rim=Math.max(asSS(AS_P.E-40,AS_P.E,p.s),asOpen(p.s)?1:0),fw=asSS(AS_P.C-80,AS_P.C+10,p.s)*(1-asSS(AS_P.E-190,AS_P.E-30,p.s));let g=0;
  for(let c=0;c<AS_NC;c++){const i=r2*AS_NC+c,d=F.D[c];if(c)g+=Math.hypot(d-F.D[c-1],F.H[c]-F.H[c-1]);const D=F.D[0]+g;q[i*2]=p.x+side*D*ch;q[i*2+1]=p.z-side*D*sh;
   w[i*4]=urb?b(asSS(40,70,d)):c<1?b(rim):c<3?b(rim):255;const st=c>4?Math.abs(F.H[c]-F.H[c-1])/Math.max(.3,d-F.D[c-1]):0,cl=asSS(.42,.78,st)*rim;w[i*4+1]=c>8?255*(1-cl):0;w[i*4+2]=b((g-1.25*(1-rim))/40);w[i*4+3]=b(Math.max(cl,lerp(lerp(.30,.52,rim),1,fw*asSS(5.2,8,d))));}}
 const qa=new THREE.BufferAttribute(q,2),wa=new THREE.BufferAttribute(w,4,true);for(const m of grp.children){m.geometry.setAttribute('gq',qa);m.geometry.setAttribute('gw',wa);}}
// 草原上「街景」當作沒有（land 回 coast），但路邊的草葉要長：只有做草葉的那一刻當成草地
queueMicrotask(()=>{if(typeof gndTufts!=='function')return;const _t=gndTufts;gndTufts=function(lv,cf){if(!asIs(lv))return _t(lv,cf);const l=lv.land;lv.land=(s,sd)=>asOpen(s)&&!(sd>0&&s>AS_LOT[0]-12&&s<AS_LOT[1]+10)?'grass':'coast';const g=gndRowFn;gndRowFn=function(){const at=g.apply(this,arguments);return(s,si,e,q)=>at(s,si,e+.36,q);};   // 這裡的地形從路面底下穿出來（第 0 欄在 3.66 公尺）→ 草叢往外 36 公分，不然會從柏油邊長出來
 try{return _t(lv,cf);}finally{lv.land=l;gndRowFn=g;}};});
// 車燈照地面、地形高度查詢用的替身（同 nkVisTerr，欄數不同）
{const _v=nkVisTerr;nkVisTerr=function(lv){if(!asIs(lv))return _v(lv);const N=pts.length,cols=AS_NC,P=asProf(lv);AS19.terr.forEach((g,gi)=>{const sd=gi?-1:1,SC=g.children[0].geometry.attributes.color.array,pos=new Float32Array(N*cols*3),col=new Float32Array(N*cols*3);
  for(let r=0;r<N;r++){const p=pts[r],F=P[gi][r],ch=Math.cos(p.h),sh=Math.sin(p.h),r2=Math.min(r>>1,SC.length/3/cols-1);for(let c=0;c<cols;c++){const k=(r*cols+c)*3,d=F.D[c],q=(r2*cols+c)*3;pos[k]=p.x+sd*d*ch;pos[k+1]=(r&1&&r+1<N)?(pts[r-1].y+P[gi][r-1].H[c]+pts[r+1].y+P[gi][r+1].H[c])/2:p.y+F.H[c];pos[k+2]=p.z-sd*d*sh;for(let j=0;j<3;j++)col[k+j]=SC[q+j];}}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('color',new THREE.BufferAttribute(col,3));geo.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(N*cols*3),3));
  const o={side:sd,geo,pos,cols,useCols:7,orig:pos.slice(),ocol:col.slice(),D:new Float32Array(N),dirty0:1e9,dirty1:-1,nk:1};VISD.sides[gi]=o;VISG.terr[gi]=o;});};}
/* ---------- 圍籬（牧場、草原兩側）：看得到的圍籬在哪裡，碰撞就在哪裡 ---------- */
const AS_FD=4.8;
const asOpen=s=>s>AS_P.E-30||s>AS_PAST[0]-8&&s<AS_PAST[1]+6;   // 牧場、草原：街景系統的灌木、雜物都不放
function asFence(s,side){const P=AS_P;if(s>=AS_PAST[0]&&s<=AS_PAST[1])return true;if(s<P.E-6||s>AS_P.END-6)return false;if(side>0&&s>AS_ENT[0]&&s<AS_ENT[1])return false;return true;}
// 停車場兩頭的邊：路邊的線在 4.7 公尺、停車場裡退到 8.7 公尺。原本退出停車場那一步，車子突然「在圍籬後面 3 公尺」，一格就被橫推回馬路上
//   → 改成牆角：從裡面退出去就被橫的圍籬前後擋住（沿路方向），從路上靠過去照樣是路邊那條線；看哪一邊比較淺就用哪一邊，兩邊接得起來、不會跳
function asLotEnd(s,d,A,B,lim){const p=d-lim;if(p<=0)return false;const q=s<A?A-s:s-B;if(q<p){WA.ax=1;WA.sgn=s<A?-1:1;WA.p=Math.max(q,1e-4);}else{WA.ax=0;WA.sgn=1;WA.p=p;}WA.kind='rail';return true;}
{const _w=v19Wall;v19Wall=function(s,d){if(!asIs(L)||s<0||s>totalLen)return _w(s,d);const sd=d>0?1:-1;if(sd>0&&s>=AS_ENT[0]&&s<=AS_ENT[1]){if(d<=8.7)return false;WA.ax=0;WA.sgn=1;WA.p=d-8.7;WA.kind='rail';return true;}if(!asFence(s,sd))return _w(s,d);const ad=Math.abs(d),lim=AS_FD-.12;if(ad<=lim)return false;if(sd>0)return asLotEnd(s,d,AS_ENT[0],AS_ENT[1],lim);WA.ax=0;WA.sgn=sd;WA.p=ad-lim;WA.kind='rail';return true;};}
// 富士、日光、箱根、京都的停車場是同一種邊（1.8.1 就有：倒車退出去會被彈開、判打轉）→ 同一個牆角
{const _w=v19Wall;v19Wall=function(s,d){const r=_w(s,d);if(r!==true||WA.ax||WA.kind!=='rail'||!(d>0)||asIs(L))return r;const lv=L,E=lv&&(lv.key==='fuji'?lv.fj:lv.key==='kyoto'?lv.ky:nkIs(lv)?lv.nk:null),O=E&&E.LOT;if(!O||s>=O[0]&&s<=O[1])return r;return asLotEnd(s,d,O[0],O[1],d-WA.p);};}
// 停車場兩頭多出來的 8 公尺（2694～2702、2812～2816）離路遠，原本會當成路邊的新雪：會打滑、儀表寫「新雪」→ 初夏沒有雪，一律照路面
{const _s=surfAt;surfAt=function(s,d){const k=_s(s,d);return asIs(L)&&!GSURF_OV&&(k==='snow'||k==='fresh'||k==='ice'||k==='slush'||k==='pack')?L.surf(s):k;};}
/* ---------- 樹、季節、地區 ---------- */
VIS4_MIX[AS_KEY]={con:[[0,.7],[5,.3]],toDec:.3,dec:[[15,.9],[16,.1]],und:[[24,.6],[22,.4]],snow:0};
F24_REG[AS_KEY]={con:[['cedar',1]],brd:[['broad',.6],['camphor',.4]]};
{const _r=f24Region;f24Region=function(lv){return asIs(lv)?AS_KEY:_r(lv);};}
G20_REGION[AS_KEY]='熊本';GTOPIC[AS_KEY]='熊本';USE[AS_KEY]=['油門','煞車','方向盤'];as19T('熊本','Kumamoto');BG_COACH[AS_KEY]=1;
{const _s=nkSigns;nkSigns=function(lv){if(asIs(lv)){NK.signs=[];NK.signN=0;return;}return _s(lv);};}
{const _l=nkLeaves;nkLeaves=function(lv){if(asIs(lv)){NK.leafIM=null;return;}return _l(lv);};}
{const _p=v22Posts;v22Posts=function(lv){if(!asIs(lv))return _p(lv);const T=totalLen;totalLen=AS_P.E-10;try{return _p(lv);}finally{totalLen=T;}};}   // 反光柱只到草原之前（草原有圍籬）
{const _p=stPlan;stPlan=function(lv){const P=_p(lv);if(asIs(lv)){P.mirrors=false;P.poles=false;P.mail=P.bus=P.vend=false;P.man=P.patch=false;}return P;};}
{const _f=f24Settle;f24Settle=function(lv){if(asIs(lv)){const T=totalLen;totalLen=AS_PAST[0]-16;try{return _f(lv);}finally{totalLen=T;}}return _f(lv);};}   // 民宅只在山下
{const _t=v22sTufts;v22sTufts=function(lv){const r=_t(lv);if(asIs(lv)&&V22S.tuft)V22S.tuft.userData.lbNo=1;if(asIs(lv)&&(typeof GND==='undefined'||!GND.on))try{asTufts(lv);}catch(e){asLog(e,'tufts');}return r;};}
/* ---------- 路線物件 ---------- */
function asRoute(){const P=AS_P,TT=P.END;
 const E={arcs:[],HP0:0,HPEND:TT,kana0:0,up:true,as:1,LOT:AS_LOT.slice(),SLOT:{s:2762,d:6.35},TWO:TT,BUS:0,frost:[],leafOn:[],leafSkip:[],oneWay:[],urban:[[30,360]],urbanL:[],fog:AS_FOG.slice(),TUN:null,LAKE:null,AKE:null};
 const lv=v19Lv({key:AS_KEY,name:as19T('熊本機場 → 牛奶之路・大觀峰','Kumamoto Airport → Milk Road & Daikanbo'),tag:as19T('路線 · 熊本','Route · Kumamoto'),cardN:'AS',region:AS_KEY,lat:32.99,lng:131.06,season:'summer',tod:'day',todDay:false,weather:'clear',g19hl:true,
  short:as19T('初夏的阿蘇：杉樹林裡的上坡彎，山上突然起霧，一出霧就是整片草原，右邊是破火山口和五岳，路邊有赤牛。最後停進大觀峰的停車場。','Early summer in Aso: uphill bends through cedars, sudden fog near the top, then open grassland with the caldera and the five peaks on your right and red cattle by the road. Finish in the Daikanbo car park.'),
  segs:AS_SEG.map(x=>Object.assign({},x)),surf:()=>'dry',grade:asGr,shade:[],crossings:[AS_X],nk:E,urban:E.urban,cityBlocks:true,roofCol:0x55595e,
  startS:20,finishS:E.SLOT.s+30,parkS:E.LOT[0]-6,slot:E.SLOT,fogZones:[{s0:AS_FOG[0],s1:AS_FOG[1],d:.046}],noShops:true,vents:[],
  v19v:s=>asV(lv,s),
  signs:[{s:P.C-50,sym:'curveR',plate:'急カーブ 連続',say:as19T('連續彎道：彎前的直線先放慢','Bends ahead: slow down on the straight before each one')},{s:AS_FOG[0]-70,sym:'curveR',plate:'霧 走行注意',say:as19T('前面山上有霧：先開近光燈','Fog higher up: put your low beams on now')}],
  boards:[],
  zones:[{s:0,name:as19T('熊本機場出發','Leaving Kumamoto Airport'),say:as19T('從熊本機場出發，往阿蘇走','From Kumamoto Airport toward Aso')},
         {s:P.B,name:as19T('國道57號附近','Near Route 57'),say:as19T('過了國道 57 號的路口，前面就是牛奶之路','Past the Route 57 junction, the Milk Road starts')},
         {s:AS_PAST[0]-14,name:as19T('山腳的牧場','Dairy pasture'),say:as19T('兩邊是牧場：圍籬裡黑白花的是乳牛','Pasture on both sides: the black-and-white ones are dairy cows')},
         {s:P.C-30,name:as19T('牛奶之路・上坡彎道','Milk Road: uphill bends'),say:as19T('上坡彎道：入彎 40 以下、靠左；對向的車有時會切進來','Uphill bends: enter at 40 or less and keep left; oncoming cars sometimes cut in')},
         {s:P.D+20,name:as19T('起霧','Fog'),say:as19T('起霧了：近光燈和霧燈打開，放慢，看中線和護欄','Fog: low beams and fog lights on, slow down, follow the center line and guardrail')},
         {s:P.E-14,name:as19T('外輪山草原','Grassland on the caldera rim'),say:as19T('出霧了！右邊就是阿蘇的破火山口','Out of the fog! The Aso caldera is on your right')},
         {s:P.F-60,name:as19T('大觀峰','Daikanbo'),say:as19T('大觀峰停車場在左邊：慢慢進去，看觀光巴士旁邊有沒有人走出來','Daikanbo car park on the left: go in slowly and watch for people stepping out by the tour buses')}],
  rulesKeepLeft:true,rulesFirstS:60,rulesFirstSay:as19T('靠左行駛，往阿蘇出發','Keep left: off to Aso'),
  rules:[{k:'limit',s:70,v:40},{k:'limit',s:P.E+20,v:50},{k:'limit',s:P.F-40,v:30}],
  scene:as19T('初夏的早上，從熊本機場往阿蘇。過了國道 57 號，牛奶之路（縣道 339 號）一路上坡進杉樹林，彎一個接一個；快到外輪山的時候起霧，要開近光燈和霧燈慢慢走。一出霧就是整片草原：右邊是破火山口的盆地和阿蘇五岳，路邊有赤牛在吃草。終點是大觀峰的停車場。路線有縮短，速限是遊戲設定，到現場照標誌。春天野燒的日子會封路；出發前先查氣象廳的火山警戒等級。','An early-summer morning, from Kumamoto Airport toward Aso. Past Route 57 the Milk Road (Prefectural Route 339) climbs through cedars, bend after bend; near the rim you run into fog and need low beams and fog lights. Then it opens up: the caldera and the five peaks of Aso on the right, red cattle grazing by the road. You finish in the Daikanbo car park. The route is shortened and the limits are set by the game, so follow the signs when you are there. The road closes on spring grass-burning days, and check the JMA volcanic alert level before you go.'),
  tips:[as19T('上坡彎道：彎前的直線先放慢，靠左走，不要壓中線。','Uphill bends: slow down on the straight, keep left and stay off the center line.'),
        as19T('起霧：近光燈加霧燈，不要開遠光，會一片白。','In fog use low beams and fog lights, not high beams: they just light up the fog.'),
        as19T('想看風景就等停車場，不要邊開邊看，也不要停在路上。','Save the view for the car park: don\'t gaze while driving or stop on the road.'),
        as19T('停車場裡慢慢開：巴士旁邊隨時會有人走出來。','Go slowly in the car park: people may step out from beside a bus.')],
  goal:as19T('穿過霧裡的彎，開過草原，在大觀峰停好車。上坡入彎 40 以下、對向的車切進來時 32 以下、霧裡開近光燈而且 35 以下、超越自行車留 1 公尺、經過巴士 20 以下是 A。','Get through the foggy bends, cross the grassland and park at Daikanbo. For an A: 40 or less into the uphill bends, 32 or less when the oncoming car cuts in, low beams and 35 or less in the fog, 1 m when passing the cyclist and 20 or less past the bus.'),
  evalParts:[ASE_curve,ASE_cut,ASE_fog,ASE_light,ASE_cyc,ASE_ped,FJE_slot,V19E.close],
  v19extra(l){nkBuild(l);}});
 lv.land=(s,side)=>s>30&&s<360&&!(Math.abs(s-AS_X)<14)?'urban':asOpen(s)?'coast':'grass';
 lv.noRail=(s,side)=>s<AS_P.C-10||s>AS_P.E-14||(side>0&&s>AS_P.C+20&&s<AS_P.D+60);
 lv.gnd19={pal:'summer',dry:.04,mow:1.4,bare:.2,soil:.35,rock:.35,edge:.16,wind:1.5,tuft:1.25,tuftD:.62};lv.yellowC=[[AS_P.C-20,AS_P.E-40]];lv.gpY=nkMinY(lv)-46;lv.gpCol=0x49632f;return lv;}
if(AS_ON)queueMicrotask(()=>{try{if(!LEVELS.some(l=>l.key===AS_KEY)){const lv=asRoute();LEVELS.push(lv);if(state==='menu'&&typeof renderLevels==='function')renderLevels();}}catch(e){asLog(e,'register');}});
