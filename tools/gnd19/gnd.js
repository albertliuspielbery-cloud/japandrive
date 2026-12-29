/* ===== [1.9-GND] 草地和山坡：深淺、割過沒割過、草叢、裸土、岩石（使用者 2026-12-29：「可以 依建議」） =====
   原本：地形（MAT.terrain）是 Lambert＋頂點顏色＋雪地細粒貼圖，橫向只有 11～12 個頂點、最寬一格 25 m → 整片同一個綠；細粒貼圖在寬的格子上被拉長成橫條；
         地形外面的大平面（3 km 見方）是單一顏色。[VIS] v24 的色斑每個像素算 3 次亂數雜訊（12 個 sin），只認「很綠」的地方，秋天的枯草認不到。
   改法：兩張地面貼圖（程式產生，各種圖樣都做成平均 0.5、有 mipmap）——
         細的 512：R 草葉、G 草叢、B/A 草叢的坡向，2.5 m 一輪；粗的 128：四種大小的雲狀雜訊（深淺、枯草、樹冠、草浪），用 80×170 m（順著風拉長＝草浪）、28 m 兩種大小取樣，方向錯開，看不出重複。
         遠處 mipmap 自動變成平均色，不會有顆粒。兩張都不用各向異性（省時間；細的那張 45 m 外就淡掉，往清楚的那層偏一點補回來）。
         顏色由「調色盤」決定（夏、秋…），不再靠頂點顏色；頂點多帶兩個值：gq＝沿坡面量的貼圖座標（陡坡不拉長；第三個值＝還是會拉長的地方，草紋淡掉；自己帶的可以只給兩個）、gw＝（草的比重、可以露岩石、離路緣距離（沿坡面）、保留原本顏色）。
         大平面用同一套，跟地形接起來看不出邊。
   畫質：標準＝兩次取樣，最大片的那次和遠山在頂點取（換掉原本 12 個 sin 的雜訊、雪地閃光、雪地細粒貼圖）；草叢的受光面、背光面也有（坡向已經做在貼圖裡，不用多取）；高畫質、極高＝再加 10 m 內更細的草葉。
   路邊矮草：原本就有的一批草叢（[VIS] v22，一次繪製）換成真的草葉三角形，放到路肩邊（高速公路原本埋在土堤裡看不到）。高 0.15～0.4 m，沒有碰撞（本來就輾得過）。
   哪些關：GND.use 裡有的關，或關卡自己寫 lv.gnd19={…}。雪地、沒列的關完全照舊（用原本那份著色器）。接法見 tools/gnd19/README.md。
   每個效果的開關：GND.on（全部）、relief（受光面）、near（近處草葉）、tuft（矮草）、plane（大平面）、mtn（遠山）；載入前 window.__GND_OFF=1＝全部關。 */
const GND={on:!window.__GND_OFF,comp:false,relief:true,near:true,tuft:true,plane:true,mtn:true,last:true,cfg:null,ms:0,texMs:0,nTuft:0,err:0,
 Q:{value:0},F:{value:new THREE.Vector4(22,36,2025,5625)},S:{value:new THREE.Vector3()},M:{value:0},T:{value:null},L:{value:null},A:{value:new THREE.Vector4()},B:{value:new THREE.Vector4()},C:{value:[0,1,2,3,4,5].map(()=>new THREE.Vector3())},
 // 調色盤（線性色）：深草、一般草、枯草、裸土、岩石、路邊砂土
 pal:{summer:[[.112,.192,.044],[.2,.272,.07],[.335,.32,.125],[.235,.175,.105],[.27,.25,.215],[.27,.245,.20]],
      // 沖繩：一年到頭鮮綠、裸土偏紅、岩石是淺色石灰岩
      okinawa:[[.088,.205,.042],[.165,.3,.066],[.29,.335,.11],[.29,.175,.105],[.33,.32,.27],[.31,.29,.24]],
      // 市區：院子、空地的短草，淡一點，夾一點土
      town:[[.128,.19,.056],[.205,.262,.084],[.315,.305,.14],[.27,.225,.16],[.27,.25,.215],[.29,.27,.225]],
      autumn:[[.185,.18,.06],[.325,.262,.098],[.48,.375,.17],[.23,.16,.095],[.25,.215,.165],[.27,.24,.195]],
      // 九州山間：秋天收割後的枯黃
      kyushu:[[.215,.2,.062],[.36,.285,.098],[.51,.395,.172],[.21,.15,.09],[.25,.235,.2],[.27,.24,.195]],
      // 京都：秋天，河岸、公園的草還有一半是綠的
      kyoto:[[.15,.185,.056],[.25,.255,.08],[.4,.34,.145],[.225,.17,.11],[.26,.245,.21],[.28,.255,.21]],
      // 日光：落葉林邊的草，暗一點、偏褐
      nikko:[[.15,.145,.05],[.25,.205,.075],[.385,.295,.13],[.17,.12,.075],[.235,.22,.195],[.24,.21,.165]]},
 // dry＝枯草多寡（−.3～.3）、mow＝路邊割過的草多寬（m，0＝沒割）、bare＝平地露土的多寡（0～1）、soil＝陡坡露土、rock＝陡坡露岩石（0～1）、edge＝路邊砂土到離路緣幾公尺、wind＝草浪
 def:{pal:'summer',dry:0,mow:6,bare:.5,soil:.35,rock:.5,edge:.25,wind:1,tuft:1},
 use:(()=>{const hw={mow:5,bare:.15,rock:0,soil:0,edge:-.16},town={pal:'town',mow:60,bare:.45,rock:0,soil:0,edge:-.1,wind:0,tuft:0};
  return{hwy:hw,icmiss17:hw,rain:Object.assign({},hw,{mow:3,bare:.25}),city:town,park:town,school17:town,rent17:town,jnav17:town,right18:town,
   okinawa:{pal:'okinawa',mow:3,bare:.3,soil:.08,rock:.3,edge:1.6},kyushu:{pal:'kyushu',dry:.04,mow:3,soil:.2,rock:.45,edge:1.6},fuji:{pal:'autumn',dry:.06,mow:3,rock:.5,edge:1.6},kyoto:{pal:'kyoto',mow:12,rock:.3,edge:1.6},
   nikko:{pal:'nikko',mow:2,rock:.6,edge:1.6},nikko2:{pal:'nikko',mow:2,rock:.6,edge:1.6},hakone:{pal:'autumn',dry:0,mow:2,rock:.5,edge:1.6},
   endless:lv=>({pal:lv._reg23==='okinawa'?'okinawa':'summer',dry:lv._reg23==='hokkaido'?-.06:0,mow:3,bare:.35,soil:.12,rock:.35,edge:1.6})};})()};
function gndLog(e,w){if(GND.err++<4){console.warn('[1.9-GND]',w,e);try{__elog(e,'gnd '+w);}catch(_){}}}
function gndCfg(lv){if(!GND.on||!lv||lv.quiz||lv.pad||!f24Sum(lv))return null;let u=lv.gnd19||GND.use[lv.key];if(typeof u==='function')u=u(lv);return u?Object.assign({},GND.def,u):null;}
/* ---------- 地面貼圖（第一次用到才做；四個通道都能左右上下接起來） ---------- */
// 小工具：fbm＝可以左右上下接起來的雜訊、flat＝照名次攤平、mean＝平均調成 0.5
function gndTexKit(S,seed){const R=rng(seed),n=S*S,A=()=>new Float32Array(n);
 // 可接的雜訊：f0 格起，每層格數加倍、強度減半（格子之間平滑內插）
 const fbm=(f0,oct,g)=>{const a=A();let am=1;for(let k=0,f=f0;k<oct;k++,f*=2,am*=g){const L=new Float32Array(f*f);for(let i=0;i<L.length;i++)L[i]=R()-.5;const xi=new Int32Array(S),xj=new Int32Array(S),xt=new Float32Array(S);
   for(let i=0;i<S;i++){const p=i/S*f,q=Math.floor(p),t=p-q;xi[i]=q;xj[i]=(q+1)%f;xt[i]=t*t*(3-2*t);}
   for(let y=0,j=0;y<S;y++){const a0=xi[y]*f,b0=xj[y]*f,v=xt[y];for(let x=0;x<S;x++,j++){const u=xt[x],p=L[a0+xi[x]],q=L[b0+xi[x]];a[j]+=am*((p+(L[a0+xj[x]]-p)*u)*(1-v)+(q+(L[b0+xj[x]]-q)*u)*v);}}}return a;};
 // 照名次攤平：0～1 各佔一樣多的面積（門檻＝面積比例），平均剛好 0.5
 const flat=a=>{let lo=1e9,hi=-1e9;for(let i=0;i<n;i++){if(a[i]<lo)lo=a[i];if(a[i]>hi)hi=a[i];}const H=new Uint32Array(2048),k=2047/(hi-lo||1);for(let i=0;i<n;i++)H[(a[i]-lo)*k|0]++;const C=new Float32Array(2048);let s=0;for(let i=0;i<2048;i++){C[i]=(s+H[i]/2)/n;s+=H[i];}for(let i=0;i<n;i++)a[i]=C[(a[i]-lo)*k|0];return a;};
 const mean=(a,k)=>{let s=0;for(let i=0;i<n;i++)s+=a[i];s/=n;for(let i=0;i<n;i++)a[i]=.5+(a[i]-s)*k;return a;};
 return{R,n,A,fbm,flat,mean,c:v=>v<0?0:v>1?255:v*255+.5|0};}
function gndTexData(S){const{R,n,A,fbm,mean,c}=gndTexKit(S,1909),W=S-1,o=new Uint8Array(n*4);
 // G 草叢：大小不一的草墩（高的蓋過低的），邊緣用雜訊打散，不會像石頭
 const cl=A(),nz=fbm(24,3,.6);for(let i=0,m=S*S/300|0;i<m;i++){const cx=R()*S,cy=R()*S,r=S*(.02+.055*R()*R()),h=.35+.65*R(),r2=Math.ceil(r*1.25);
  for(let y=-r2;y<=r2;y++)for(let x=-r2;x<=r2;x++){const j=((cy+y)&W)*S+((cx+x)&W),d=(x*x+y*y)/(r*r)+nz[j]*1.1;if(d>=1)continue;const z=h*(1-(d<0?0:d))+.12*nz[j];if(z>cl[j])cl[j]=z;}}
 for(let j=0;j<n;j++)cl[j]+=nz[j]*.22;
 // R 草葉：從根（暗）到尖（亮）的短線，順著草浪的方向偏一邊，蓋在草叢的明暗上
 const bl=A(),fl=fbm(4,2,.5);for(let j=0;j<n;j++)bl[j]=.16+.2*cl[j];
 for(let i=0,m=S*S/22|0;i<m;i++){let x=R()*S,y=R()*S;const j0=(y&W)*S+(x&W),a=.9+fl[j0]*3+(R()-.5)*1.5,l=S*(.012+.03*R()),dx=Math.cos(a),dy=Math.sin(a),b0=.1+.25*cl[j0]+.12*R(),b1=b0+.3+.4*R(),k=Math.ceil(l);
  for(let t=0;t<k;t++){const j=(y&W)*S+(x&W),v=b0+(b1-b0)*t/k;bl[j]=v;x+=dx+(t/k)*.25;y+=dy;if(x<0)x+=S;if(y<0)y+=S;}}
 mean(bl,1);mean(cl,.95);
 // B、A 坡向：草叢往 x、z 兩個方向的斜率（跟太陽方向一乘就是受光面、背光面，不用再多取一次）
 const h=(x,y)=>{const j=(y&W)*S+(x&W);return cl[j]+.22*bl[j];};for(let y=0,j=0;y<S;y++)for(let x=0;x<S;x++,j++){o[j*4]=c(bl[j]);o[j*4+1]=c(cl[j]);o[j*4+2]=c(.5+(h(x-3,y)-h(x+3,y))*.8);o[j*4+3]=c(.5+(h(x,y-3)-h(x,y+3))*.8);}return o;}
function gndTexLow(S){const{n,fbm,flat,c}=gndTexKit(S,77),F=[fbm(3,5,.55),fbm(5,4,.62),fbm(14,3,.7),fbm(4,4,.55)].map(flat),o=new Uint8Array(n*4);for(let j=0;j<n*4;j++)o[j]=c(F[j&3][j>>2]);return o;}
function gndTex(){if(GND.T.value)return;const t0=performance.now(),mk=(d,S,f)=>{const t=new THREE.DataTexture(d,S,S,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=f;t.generateMipmaps=true;t.anisotropy=1;t.needsUpdate=true;return t;};
 GND.T.value=mk(gndTexData(512),512,THREE.LinearMipmapLinearFilter);const low=gndTexLow(128),B=GND.low=new Float32Array(1024);for(let j=0;j<128*128;j++)for(let e=0;e<4;e++)B[((j>>10)*16+((j&127)>>3))*4+e]+=low[j*4+e]/64;GND.L.value=mk(low,128,THREE.LinearMipmapNearestFilter);GND.texMs=+(performance.now()-t0).toFixed(1);}
/* ---------- 著色器 ---------- */
// w＝世界座標、nn＝世界法線、q＝沿坡面的座標、g＝gw、vc＝頂點顏色、cam＝鏡頭、sn＝太陽的水平方向（gndS，每格先算好）、A＝最大片的深淺（80×170 m 一輪；地形建關時算好存在頂點 ga，每格不用查；大平面在像素取）
const GND_UVA='vec2(w.x*.35+w.z*.94,w.z*.35-w.x*.94)*vec2(.0125,.0058)+.13';
const GND_GLSL=`
uniform sampler2D gndT,gndL;uniform float gndQ;uniform vec4 gndA,gndB,gndF;uniform vec3 gndC[6],gndS;
vec3 gndCol(vec3 w,vec3 nn,vec3 q3,vec4 g,vec3 vc,vec3 cam,vec3 sn,vec4 A){
 float st=1.-clamp(abs(nn.y),0.,1.),e=g.z*40.;vec2 q=q3.xy;
 vec4 B=texture2D(gndL,vec2(w.x*.8+w.z*.6,w.z*.8-w.x*.6)*.0357+.37);
 vec3 v=cam-w;float D=dot(v,v);vec4 T=vec4(.5);q+=(A.br-.5)*4.+(B.ra-.5)*.4;/* 藏住 2.5 m 一輪的格子：大片慢慢彎；細的不能大，不然草紋會被拉成線（node tools/gnd19/warp.js） */if(D<gndF.w){T=mix(texture2D(gndT,q*.4,-.35),T,clamp((D-gndF.z)/(gndF.w-gndF.z),0.,1.));}   // 45～75 m（標準 40～70 m）淡掉，那裡本來就只剩平均色
 float n1=A.r*.5+B.r*.5,n2=A.g*.4+B.g*.6;
 float mow=clamp(.5-(e-gndA.y-(B.a-.5)*4.)*.8,0.,1.);   // 1＝割過的草
 vec3 c=mix(mix(gndC[0],gndC[1],clamp((n1+mow*.12)*3.-.7,0.,1.)),gndC[2],clamp((n1*.55+n2*.45+gndA.x)*4.6-2.6,0.,.9));
 float f=(T.r-.5)*(1.15-.35*mow)+(T.g-.5)*(.75-.53*mow);
 f+=(A.a-.5)*.36*gndB.y*(1.-mow);   // 草浪：拉長的亮條（沒割的草才有）；A 的座標本來就順著風拉長，不用再多取一次
 c=mix(c,vc,g.w);   // 林床、遠坡：保留原本顏色，只加明暗
 // 裸土、岩石：雜訊高的地方，越陡越多；路邊：砂土和草犬牙交錯（用不到的地方不算）
 float so=clamp((n2+(T.g-.5)*.2+st*gndA.z*2.2+.24*gndB.z)*9.-9.,0.,1.)*(1.-g.w),x=so;c=mix(c,gndC[3]*(.8+.4*B.b),so*.85);
 if(g.y>.01&&st>.12){float rk=g.y*gndA.w*clamp((st*1.35+(B.g-.5)*.55+(T.g-.5)*.2)*5.-2.55,0.,1.);c=mix(c,gndC[4]*(.7+.35*B.b+.35*T.g),rk);x=max(x,rk);}
 if(e<gndB.x+1.){float ed=clamp(1.05-(e-gndB.x+(T.g-.5)*.55+(B.g-.5)*.5)*2.6,0.,1.);c=mix(c,gndC[5]*(.8+.4*B.b),ed);x=max(x,ed);}
 float gr=1.-.6*x;
 if(gndQ>.5){f+=dot(T.ba-.5,sn.xz)*.95;
#ifndef GND_FLAT
  if(gndQ>1.5){if(D<100.){float N=texture2D(gndT,q.yx*.87+.21).r;f+=(N-.5)*.6*clamp(1.33-D*.0133,0.,1.);}}
#endif
 }
 return c*max(1.+f*gr*(1.-.8*q3.z),.25);}
`;
function gndUni(sh){const u=sh.uniforms;u.gndT=GND.T;u.gndL=GND.L;u.gndQ=GND.Q;u.gndF=GND.F;u.gndA=GND.A;u.gndB=GND.B;u.gndC=GND.C;u.gndS=GND.S;}
/* 掛在地形材質上，分兩份著色器：沒套的關（雪地…）＝跟 1.8.1 一字不差；有套的關＝加上草地，雪地用的細粒貼圖、閃光、細噪聲、雪牆刮痕、[VIS] v24 的色斑整段拿掉不編。
   換到另一種關時才換一份（gndComp），在建世界時決定，簡報頁的預先編譯會編好 */
{const prev=MAT.terrain.onBeforeCompile;MAT.terrain.onBeforeCompile=function(sh,r){if(prev)prev.call(this,sh,r);gndUni(sh);/* 沒套草地的那份也要放：r128 換回編過的著色器時不會重跑這裡，沿用最後一次編的數值清單（省電開關、WebGL 掉了再回來、降級之後，雪地會比草地晚編） */if(!GND.comp)return;let f=sh.fragmentShader;const rep=(a,b)=>{if(f.includes(a))f=f.replace(a,()=>b);else gndLog(a.slice(0,40),'miss');};
  rep('if(f24g>.5){','if(false){');rep('if(vsNzK>0.){vec3 nd','if(false){vec3 nd');rep('if(dist<42.){vec3 cp','if(false){vec3 cp');rep('if(vV22f.x>.01){','if(false){');
  rep('#include <color_fragment>','diffuseColor.rgb*=vColor;\n\tif(vGw.x>.004)diffuseColor.rgb=mix(diffuseColor.rgb,gndCol(vSpW,vSpN,vGq,vGw,vColor,spCam,gndS,vGa),vGw.x);\n#undef USE_COLOR\n#include <color_fragment>');   // 自己先乘頂點顏色：後面才包的（暖身的冬天殘雪）接在草地後面
  rep('#include <map_fragment>','diffuseColor.rgb*=.95;');
  sh.fragmentShader='varying vec3 vGq;varying vec4 vGw,vGa;\n'+GND_GLSL+f;
  sh.vertexShader='attribute vec3 gq;attribute vec4 gw,ga;varying vec3 vGq;varying vec4 vGw,vGa;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n\tvGq=gq;vGw=gw;vGa=ga;');};
 const pk=MAT.terrain.customProgramCacheKey;MAT.terrain.customProgramCacheKey=function(){return(GND.comp?'gnd19|':'')+(pk?pk.call(this):'');};}
function gndComp(on){on=!!on;if(GND.comp===on)return;GND.comp=on;MAT.terrain.needsUpdate=true;const c=F18W.mats.get(MAT.terrain);if(c)c.needsUpdate=true;}
// 暖身街道的冬天：大平面換成草地材質以後，也要認得（原本照顏色認）
{const _k=f18wKind;f18wKind=function(m){return m&&(m===GND.pm||m===GND.pm0)?'flat':_k.apply(this,arguments);};}
// 大平面（3 km 見方、單色）：同一套顏色，整片當作沒割的草
function gndPlaneMat(){if(GND.pm)return GND.pm;const m=new THREE.MeshLambertMaterial({color:0x5b7f44});m.userData.shared=true;m.customProgramCacheKey=()=>'gnd19p';   // color 畫的時候不用（著色器整個換掉），留草綠色給別的程式認「這是草地，不是鋪面」

 m.onBeforeCompile=sh=>{gndUni(sh);sh.uniforms.spCam=VIS_SPK.spCam;sh.vertexShader='varying vec3 vGp;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n\tvGp=(modelMatrix*vec4(transformed,1.)).xyz;');
  sh.fragmentShader='#define GND_FLAT\nvarying vec3 vGp;uniform vec3 spCam;\nvec2 gndUA(vec3 w){return '+GND_UVA+';}\n'+GND_GLSL+sh.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb=gndCol(vGp,vec3(0.,1.,0.),vec3(vGp.xz,0.),vec4(1.,0.,1.,0.),vec3(0.),spCam,gndS,texture2D(gndL,gndUA(vGp)));\n#include <color_fragment>');};return GND.pm=m;}
// 粗的那張縮成 16 格（＝第 3 層），在 CPU 上內插著取：給頂點用的值建關時算一次就好
function gndLow(u,v,o,k){const B=GND.low;let x=(u-Math.floor(u))*16-.5,y=(v-Math.floor(v))*16-.5;const i=Math.floor(x),j=Math.floor(y);x-=i;y-=j;const a=((j&15)*16+(i&15))*4,b=((j&15)*16+(i+1&15))*4,c=((j+1&15)*16+(i&15))*4,d=((j+1&15)*16+(i+1&15))*4;for(let e=0;e<4;e++)o[k+e]=(B[a+e]*(1-x)+B[b+e]*x)*(1-y)+(B[c+e]*(1-x)+B[d+e]*x)*y;}
function gndGa(geos){const g=geos[0],P=g.attributes.position;if(!P||g.attributes.ga||!g.attributes.gw)return;const p=P.array,n=P.count,a=new Uint8Array(n*4);for(let i=0;i<n;i++){const x=p[i*3],z=p[i*3+2];gndLow((x*.35+z*.94)*.0125+.13,(z*.35-x*.94)*.0058+.13,a,i*4);}const A=new THREE.BufferAttribute(a,4,true);for(const G of geos)G.setAttribute('ga',A);}
/* ---------- 每個頂點：gq、gw ---------- */
// 顏色看得出是不是草：灰的（水泥、柏油、人行道、砂、水、雪）＝0；很暗的（林床、樹林色）＝保留原本顏色
function gndCls(r,g,b,o){const mx=Math.max(r,g,b),mn=Math.min(r,g,b),sat=mx>0?(mx-mn)/mx:0,l=.3*r+.5*g+.2*b;o[0]=b>=mx?0:clamp((sat-.32)/.1,0,1);o[1]=1-clamp((l-.2)/.07,0,1);return o;}
// 一片網格（一列＝沿路、一欄＝往路外；gridMesh／splitGrid 做的都是）。已經自己帶 gw 的（關卡自己指定）不動
function gndAttr(geos,lv,cf){const g=geos[0],P=g.attributes.position,C=g.attributes.color,I=g.index;if(!P||!C||!I||g.attributes.gw)return 0;const n=P.count,p=P.array,c=C.array,cs=C.itemSize,ia=I.array,cols=Math.max(ia[1],ia[2])-ia[0],rows=n/cols,grid=cols>=5&&cols<=24&&rows===Math.floor(rows)&&rows>2,q=new Float32Array(n*3),w=new Uint8Array(n*4),k=[0,0],wall=lv.g19&&!lv.v19,kd=lv.v19&&typeof lv.land==='function'&&(rows===pts.length||rows===Math.ceil((pts.length-1)/2)+1);
 if(!grid){for(let i=0;i<n;i++){q[i*3]=p[i*3];q[i*3+1]=p[i*3+2];gndCls(c[i*cs],c[i*cs+1],c[i*cs+2],k);w[i*4]=k[0]*255;w[i*4+2]=255;w[i*4+3]=k[1]*255;}}
 else for(let r=0;r<rows;r++){const a=r*cols,x0=p[a*3],y0=p[a*3+1],z0=p[a*3+2],e=(a+cols-1)*3;let dx=p[e]-x0,dz=p[e+2]-z0;const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;let s=0,wild=true;if(kd){const p0=pts[clamp(rows===pts.length?r:r*2,0,pts.length-1)],q=lv.land(p0.s,dx*Math.cos(p0.h)-dz*Math.sin(p0.h)>=0?1:-1);wild=q!=='urban'&&q!=='coast';}
  for(let j=0;j<cols;j++){const i=a+j,i3=i*3;if(j)s+=Math.hypot(p[i3]-p[i3-3],p[i3+1]-p[i3-2],p[i3+2]-p[i3-1]);q[i3]=x0+dx*s;q[i3+1]=z0+dz*s;gndCls(c[i*cs],c[i*cs+1],c[i*cs+2],k);
   const up=Math.abs(p[i3+1]-y0),nat=j>=3&&up>1.2&&c[i*cs]>=c[i*cs+2];let W=k[0],K=k[1];const mx=Math.max(c[i*cs],c[i*cs+1],c[i*cs+2]);if(nat&&W<1&&wild&&mx>.3&&mx<.56&&c[i*cs]-c[i*cs+2]<mx*.2){W=1;K=0;}   // 坡上的「岩石」頂點：改由著色器依陡度露岩石（海灘的沙、河岸石牆、市區不動）
   if(wall&&j>0&&c[i*cs]>=c[i*cs+2]*.98&&c[i*cs]<.7&&c[i*cs]>.3){W=1;K=0;}if(wall&&j===0)W=1;
   w[i*4]=W*255;w[i*4+1]=nat?255:0;w[i*4+2]=Math.min(255,s/40*255);w[i*4+3]=K*255;}}
 if(grid)for(let r=0;r<rows;r++)for(let j=3;j<cols;j++){const a=Math.max(0,r-1)*cols+j,b=Math.min(rows-1,r+1)*cols+j,A=a*3,B=b*3,d=Math.hypot(p[B]-p[A],p[B+1]-p[A+1],p[B+2]-p[A+2]),e=Math.hypot(q[B]-q[A],q[B+1]-q[A+1]);q[(r*cols+j)*3+2]=clamp((d/Math.max(e,.02)-1.5)/1.2,0,1);}
 const qa=new THREE.BufferAttribute(q,3),wa=new THREE.BufferAttribute(w,4,true);for(const G of geos){G.setAttribute('gq',qa);G.setAttribute('gw',wa);}return n;}
/* ---------- 建好世界之後 ---------- */
function gndApply(lv){const cf=GND.cfg=gndCfg(lv);gndComp(cf);GND.M.value=cf&&GND.mtn?1:0;if(!cf||!world)return;const t0=performance.now();gndTex();const pl=GND.pal[cf.pal]||(Array.isArray(cf.pal)?cf.pal:GND.pal.summer);for(let i=0;i<6;i++)GND.C.value[i].fromArray(pl[i]);
 GND.A.value.set(cf.dry,cf.mow,cf.soil,cf.rock);GND.B.value.set(cf.edge,cf.wind,cf.bare,0);const by=new Map();world.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.material!==MAT.terrain)return;const P=o.geometry.attributes.position;let a=by.get(P);if(!a)by.set(P,a=[]);a.push(o.geometry);});
 if(GND.mtn){gndMtn(sky.userData.mtnMat);gndMtn(HQ.mtn);gndMtnA();}GND.nv=0;for(const a of by.values())try{GND.nv+=gndAttr(a,lv,cf);gndGa(a);}catch(e){gndLog(e,'attr');}
 GND.planeN=0;const top=GND.plane&&world.children.some(o=>o.isMesh&&o.userData.g8&&o.geometry.type==='PlaneGeometry'&&o.geometry.parameters.width>200&&o.material.isMeshLambertMaterial&&!o.material.map);
 if(GND.plane)for(const o of world.children){const g=o.geometry;if(!o.isMesh||!g||g.type!=='PlaneGeometry'||!(g.parameters.width>=3000||o.userData.g8&&g.parameters.width>200)||!o.material.isMeshLambertMaterial||o.material.map||o.material===GND.pm)continue;
  const m=o.material;if(gndCls(m.color.r,m.color.g,m.color.b,[0,0])[0]<.5)continue;   // 灰藍的＝湖底、海底，不是草地
  if(top&&!o.userData.g8){let a=GND.pm0;if(!a){a=GND.pm0=new THREE.MeshLambertMaterial();a.userData.shared=true;}const c=GND.C.value;a.color.setRGB(c[0].x*.35+c[1].x*.45+c[2].x*.2,c[0].y*.35+c[1].y*.45+c[2].y*.2,c[0].z*.35+c[1].z*.45+c[2].z*.2);o.material=a;}   // 市區關：上面還有一大片平地，這片只在 350 m 外露出來 → 單一的平均色就好
  else o.material=gndPlaneMat();if(g.parameters.width>=3000)o.receiveShadow=false;if(!Object.values(MAT).includes(m)&&!(m.userData&&m.userData.shared))m.dispose();GND.planeN++;}
 if(GND.planeN){const g=G23_MAT.grass;if(g){let m=GND.pm2;if(!m){m=GND.pm2=gndPlaneMat().clone();m.userData={shared:true};m.onBeforeCompile=GND.pm.onBeforeCompile;m.customProgramCacheKey=GND.pm.customProgramCacheKey;m.polygonOffset=g.polygonOffset;m.polygonOffsetFactor=g.polygonOffsetFactor;m.polygonOffsetUnits=g.polygonOffsetUnits;m.side=g.side;}for(const o of world.children)if(o.isMesh&&o.material===g)o.material=m;}}   // 無限自駕路「窄路」兩邊的草地
 if(GND.last)gndLast(true);
 try{gndMedian(lv);}catch(e){gndLog(e,'median');}
 if(GND.tuft&&cf.tuft)try{gndTufts(lv,cf);}catch(e){gndLog(e,'tuft');}
 GND.ms=+(performance.now()-t0).toFixed(1);}
// 地面最後畫：地形 → 市區平地 → 大平面。被車、樹、房子擋住的草就不用算（只排不透明的那一批；半透明的影子、輪痕本來就在後面）
function gndLast(on){for(const g of world.children){const L=g.isGroup&&g.children[0]&&g.children[0].material===MAT.terrain?g.children:[g];for(const o of L)if(o.isMesh&&!o.isInstancedMesh){if(o.material===MAT.terrain)o.renderOrder=on?.4:0;else if(o.material===GND.pm||o.material===GND.pm0)o.renderOrder=on?(o.geometry.parameters.width>=3000&&o.position.y<-.5?.6:.5):0;}}}
// 地形在 (s,d) 的高度：直接從畫的網格取（土堤、v19、日光那種都對得上）
function gndRowFn(){const N=pts.length,G=[null,null];for(const g of world.children){if(!g.isGroup||!g.children[0]||g.children[0].material!==MAT.terrain)continue;const ge=g.children[0].geometry,P=ge.attributes.position,ia=ge.index.array,cols=Math.max(ia[1],ia[2])-ia[0],rows=P.count/cols;let st=0;if(rows===N)st=1;else if(rows===Math.ceil((N-1)/2)+1)st=2;if(!st)continue;const p=pts[0],a=P.array,k=(cols-1)*3,si=(a[k]-p.x)*Math.cos(p.h)-(a[k+2]-p.z)*Math.sin(p.h)>=0?0:1;if(!G[si]||G[si].rows<rows)G[si]={a,cols,rows,st,w:ge.attributes.gw&&ge.attributes.gw.array};}
 return(s,si,d,o)=>{const g=G[si];if(!g)return false;const r=clamp(Math.round(s/g.st),0,g.rows-1),b=r*g.cols*3,a=g.a;let x0=a[b],z0=a[b+2],pd=0;for(let c=1;c<g.cols;c++){const i=b+c*3,q=Math.hypot(a[i]-x0,a[i+2]-z0);if(q>=d){const t=(d-pd)/Math.max(1e-3,q-pd),j=i-3;o.x=a[j]+(a[i]-a[j])*t;o.y=a[j+1]+(a[i+1]-a[j+1])*t;o.z=a[j+2]+(a[i+2]-a[j+2])*t;return!g.w||Math.min(g.w[(b+c*3)/3*4],g.w[(b+c*3)/3*4-4])>140;}pd=q;}return false;};}
/* ---------- 路邊矮草：草葉是真的三角形（不用鏤空貼圖），一叢 7 葉；只畫車子前後那一段，22～36 m（標準 14～24 m）慢慢縮到沒有（遠處細葉子會閃） ---------- */
function gndTuftGeo(){if(GND.tg)return GND.tg;const R=rng(88),P=[],C=[],N=[];for(let i=0;i<7;i++){const a=i/7*6.283+R()*.7,b=a+1.57+(R()-.5),r=.02+.1*R(),w=.012+.012*R(),h=.45+.55*R(),ln=.1+.32*R(),x=Math.cos(a)*r,z=Math.sin(a)*r,k=.74+.14*R(),t=1.1+.3*R();
  P.push(x-Math.cos(b)*w,-.12,z-Math.sin(b)*w,x+Math.cos(b)*w,-.12,z+Math.sin(b)*w,x+Math.cos(a)*ln*h,h,z+Math.sin(a)*ln*h);C.push(k,k,k*.9,k,k,k*.9,t,t,t*.92);for(let j=0;j<3;j++)N.push(0,1,0);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.userData.shared=true;return GND.tg=g;}
function gndTuftMat(){if(GND.tm)return GND.tm;const m=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});m.userData.shared=true;m.customProgramCacheKey=()=>'gnd19t';
 m.onBeforeCompile=sh=>{sh.uniforms.spCam=VIS_SPK.spCam;sh.uniforms.gndF=GND.F;sh.uniforms.hlK=VIS_SPK.hlK;/* 車燈開著時草葉朝向車子這邊，才不會比後面的路堤暗、變成黑點 */sh.vertexShader='uniform vec3 spCam;uniform vec4 gndF;uniform float hlK;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n\t{float d=distance(spCam,(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz);transformed*=1.-smoothstep(gndF.x,gndF.y,d);}').replace('#include <defaultnormal_vertex>','vec3 transformedNormal=normalize(normalMatrix*vec3(0.,1.,0.)*(.8-.55*min(hlK,1.))-normalize((modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz)*(.5+.5*min(hlK,1.)));').replace('#include <lights_lambert_vertex>','#include <lights_lambert_vertex>\n\tvLightFront*=1.-.55*min(hlK,1.);vLightBack=mix(vLightBack,vLightFront,.8);vIndirectBack=vIndirectFront;');/* 草葉背面也要亮（不然一半是黑的） */};return GND.tm=m;}
// 房子、水田、停的車（街景的佔地表）和支路、匝道上不長草；切土坡近路那段是石積擋土牆，也不長
function gndFoot(){const m=GND.foot=new Map();for(const q of V22.foot||[]){if(!(q[2]>1)||q[2]>20)continue;const k=Math.floor(q[0]/16)+','+Math.floor(q[1]/16);let a=m.get(k);if(!a)m.set(k,a=[]);a.push(q);}}
function gndFree(x,z){try{if(FK.lv&&L===FK.lv&&FK.w===world&&fkClearTest0(x,z,.5))return false;}catch(e){}const a=Math.floor(x/16),b=Math.floor(z/16);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const f=GND.foot.get((a+i)+','+(b+j));if(f)for(const q of f)if((q[0]-x)**2+(q[1]-z)**2<q[2]*q[2]*.8)return false;}return true;}
function gndTufts(lv,cf){gndFoot();const old=V22S.tuft,R=rng(1977),at=gndRowFn(),q={x:0,y:0,z:0},M=[],C=[],S=[],L0=lv.v19,pl=GND.C.value,mt=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),V=new THREE.Vector3(),W=new THREE.Vector3(),lo=cf.tuftD||(L0?1.62:.38),wd=L0?1.7:1.5,e0=Math.max(.03,cf.edge+(L0?-.02:.2));   // e0＝砂土和草的交界（草叢沿著它長，邊不會像刀切）
 const tn=lv.g19&&G19.tun;for(let s=4;s<totalLen-4;s+=.55)for(const si of[0,1]){if(inCrossing(s)||inBridge(s)||tn&&s>tn[0]-6&&s<tn[1]+6)continue;const side=si?-1:1;if(L0){const k=lv.land(Math.round(s),side);if(k==='urban'||k==='coast'||k==='cut'&&!lv.nk)continue;if(lv.tunnel&&s>lv.tunnel.s0-6&&s<lv.tunnel.s1+6)continue;}
   const n=vnoise(s*.13,si*7,31);for(const eg of[true,false]){if(R()>(eg?n*1.5-.3:n*1.2-.25))continue;const c0=eg?e0:lo+Math.pow(R(),1.6)*wd,m=3+(R()*3|0);for(let k=0;k<m;k++){if(!at(s+(R()-.5)*.8,si,eg?e0+R()*R()*.3:Math.max(lo*.8,c0+(R()-.5)*.5),q)||!gndFree(q.x,q.z))continue;const h=(eg?.1+.12*R():.15+.18*R())*(.7+.6*n)*cf.tuft,w=(.5+.35*R())*Math.min(1,.4+h*1.6);
    E.set((R()-.5)*.25,R()*6.3,(R()-.5)*.25);mt.compose(V.set(q.x,q.y,q.z),Q.setFromEuler(E),W.set(w,h,w));M.push(...mt.elements);const t=R()*R()*.7,l=.95+.4*R(),a=pl[R()<.4?0:1],b=pl[2];C.push((a.x+(b.x-a.x)*t)*l,(a.y+(b.y-a.y)*t)*l,(a.z+(b.z-a.z)*t)*l);S.push(s);}}}
 if(!S.length)return;const T=GND.tf={M:new Float32Array(M),C:new Float32Array(C),S:new Float32Array(S),at:-1e9,im:null},cap=Math.min(S.length,900),im=T.im=new THREE.InstancedMesh(gndTuftGeo(),gndTuftMat(),cap);
 im.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(cap*3),3).setUsage(THREE.DynamicDrawUsage);im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);im.count=0;im.frustumCulled=false;im.receiveShadow=true;im.userData.v22=1;im.userData.lbNo=1;im.name='gndTuft';world.add(im);
 if(old&&old.parent){old.parent.remove(old);old.dispose();}V22S.tuft=im;GND.nTuft=S.length;GND.foot=null;gndTuftWin();}
// 車子每前進 6 m 換一次要畫的那一段（後 7 m～前 40 m，標準 28 m）；清單照里程排好，整段複製
function gndTuftWin(){const T=GND.tf;if(!T||!T.im.parent)return;const s=sim.s;if(Math.abs(s-T.at)<6)return;T.at=s;const S=T.S,n=S.length,f=v=>{let a=0,b=n;while(a<b){const m=a+b>>1;if(S[m]<v)a=m+1;else b=m;}return a;},i0=f(s-7),i1=Math.min(f(s+GND.F.value.y+4),i0+T.im.instanceMatrix.count),im=T.im;
 im.instanceMatrix.array.set(T.M.subarray(i0*16,i1*16));im.instanceColor.array.set(T.C.subarray(i0*3,i1*3));im.count=i1-i0;for(const a of[im.instanceMatrix,im.instanceColor]){a.updateRange.offset=0;a.updateRange.count=Math.max(a.itemSize,(i1-i0)*a.itemSize);a.needsUpdate=true;}}
/* 高速公路：主線和中央分隔帶之間差 9 公分、沒有側面，從縫裡看到底下的大平面（原本就有一條淡綠線）→ 分隔帶靠路那一排放低接到路面 */
function gndMedian(lv){if(!lv.hw)return;for(const o of world.children){if(!o.isMesh||!(o.material===MAT.road||o.material===MAT.roadGloss||o.material===MAT.roadWet))continue;const P=o.geometry.attributes.position,I=o.geometry.index;if(!I||Math.max(I.array[1],I.array[2])-I.array[0]!==6)continue;for(let i=0;i<P.count;i+=6)P.array[i*3+1]-=.095;P.needsUpdate=true;GND.med=(GND.med||0)+1;}}
/* ---------- 遠山：原本是頂點顏色的漸層，像噴漆 → 加樹冠的粒狀和林相深淺（粗的那張） ---------- */
function gndMtn(m){if(!m||m.userData.gnd)return;m.userData.gnd=1;const a='vec3 c=cc0*mix(mSh,mLit',b='if(v19Sea>.5){float w',f=m.fragmentShader,v=m.vertexShader;if(!f.includes(a)||!f.includes(b)||!v.includes('vC=color;')){gndLog(a,'miss');return;}m.userData.gnd0=[v,f];   // 原本的兩段：高畫質的遠山是拿標準那份的字串做的，要用沒改過的做
 // 顏色＝林相（pt）＋樹冠（cn），gm 是建關時算好存在頂點的（取糊一點的那層，不然頂點之間跳來跳去會變成一條一條；遠山三圈疊在一起畫，像素裡取一次就等於三次）
 m.uniforms.gndM=GND.M;m.vertexShader='attribute vec4 gm;uniform float gndM,v19Sea;varying vec3 vGm;\n'+v.replace('vC=color;',`vC=color;vGm=color;if(gndM>.5){float cn=gm.b,pt=gm.r*.55+gm.g*.45,l=dot(color,vec3(.3,.5,.2)),w=smoothstep(.05,.4,l);
  vec3 g=v19Sea<1.5?mix(vec3(.052,.135,.05),vec3(.10,.205,.068),pt):mix(vec3(.12,.12,.052),mix(vec3(.2,.14,.058),vec3(.21,.18,.075),cn),smoothstep(.2,.85,pt));vGm=mix(color*vec3(.85,1.,.78),g*(.45+1.1*l),mix(.6,1.,w))*(.72+.56*cn);}`);
 m.fragmentShader='uniform float gndM;varying vec3 vGm;\n'+f.replace(b,'if(gndM>.5)cc0=vGm;else '+b).replace('c=max(mix(hz0','if(gndM<.5)c=max(mix(hz0').replace('mix(.1,1.,h)','mix(gndM>.5?.2:.1,1.,h)');m.needsUpdate=true;}   // 高畫質的「去霧」會把深綠壓成 0（變灰）：開著的時候跳過，距離的霧照舊；標準畫質沒有距離的霧 → 多一點天邊的顏色
// 遠山的頂點：沿著山坡往外推的座標（圈在外面的山往外、九州那座獨立的山往裡），不會在某些方向拉成直條；只做一次
function gndMtnA(){sky.traverse(o=>{if(!o.isMesh||!o.geometry||o.geometry.attributes.gm||!(o.material===sky.userData.mtnMat||o.material===HQ.mtn))return;const P=o.geometry.attributes.position,n=P.count,a=new Uint8Array(n*4);for(let i=0;i<n;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),l=Math.hypot(x,z)||1,k=1+y/l*(l>200?1.3:-1.3);gndLow(x*k*.0073,z*k*.0073,a,i*4);}o.geometry.setAttribute('gm',new THREE.BufferAttribute(a,4,true));});}
// 標準畫質先建過草地關、之後才開高畫質（新玩家第一次開 App 就是：看條款時先建好市區，效能測試完才決定畫質）→ 標準那份已經改過，直接拿去做會編不過、遠山整片不見。
// 做的時候先換回原本的字串，做完再換回來；正在草地關的話，做好的這份也馬上改
{const _h=hqMakeMtn;hqMakeMtn=function(){const m=sky.userData.mtnMat,o=m.userData.gnd0,v=m.vertexShader,f=m.fragmentShader;let r;if(o){m.vertexShader=o[0];m.fragmentShader=o[1];}try{r=_h.apply(this,arguments);}finally{m.vertexShader=v;m.fragmentShader=f;}if(r&&GND.cfg&&GND.mtn)gndMtn(r);return r;};}
{const _d=disposeWorld;disposeWorld=function(){GND.M.value=0;GND.cfg=null;GND.tf=null;return _d.apply(this,arguments);};}
{const _f=visFrame;visFrame=function(){const r=_f.apply(this,arguments);const hq=hqLevel()>=1;GND.Q.value=(GND.relief?1:0)+(GND.relief&&GND.near&&hq?1:0);if(hq!==(GND.F.value.x>20)){GND.F.value.set(hq?22:14,hq?36:24,hq?2025:1600,hq?5625:4900);if(GND.tf)GND.tf.at=-1e9;}const p=VIS_SPK.spSun.value,l=Math.hypot(p.x+1e-4,p.z+1e-4);GND.S.value.set((p.x+1e-4)/l,0,(p.z+1e-4)/l);GND.M.value=GND.cfg&&GND.mtn&&!F18W.on?1:0;/* 暖身的冬天街道：遠山照舊 */if(GND.tf)gndTuftWin();return r;};}
// 包在 [1.8.1-FLICK]（四層）裡面：它要拿到最後的地形和草叢去切段
queueMicrotask(()=>queueMicrotask(()=>queueMicrotask(()=>{const _b=buildWorld;buildWorld=function(lv){const r=_b.apply(this,arguments);if(GND.on)try{visNoRand(()=>gndApply(lv));}catch(e){gndLog(e,'world');}return r;};})));
if(window.__dojo)window.__dojo.GND=GND;
/* ===== [1.9-GND] end ===== */
