/* ===== [1.9-REF] 車身映出街景、濕路映出燈光（只有高畫質、極高；標準畫質完全不經過這段） =====
   使用者 2026-12-29 核准「車身和雨天路面反光：只放高畫質和極高」；底線：不能比 1.8.1 慢、不能閃，做不到就拿掉。
   原本：車漆和玻璃映的是一張固定的假天空（每一關、傍晚都一樣，不會動）；極高另外每 2 格重拍一面立方體貼圖（多畫一次場景，12 格才更新一輪）。
         雨夜路面疊了三層：地面光層裡的倒影、兩組加亮長條（V23.str、HQ.refl）；極高再加一次鏡像鏡頭。
   現在：
   ① 街景帶：進關卡時把馬路兩旁的房子、樹、圍牆壓成一張「沿路 × 高度」的小圖（1024×64，1 m 一格，左右各 16 m 高；沒有多畫任何東西，用現成的三角形算）。
      圖跟著里程走，不是跟著時間走 → 車子往前開，房子的明暗自然從車身流過去；同一個地方永遠是同一個顏色，不會跳、不會閃。
   ② 車漆、玻璃：每個像素算反射方向碰到哪裡——天空（用天空圓頂同一組顏色）、街景帶、地面（路面、路邊），取 1 次貼圖。取代原本的立方體貼圖，次數一樣。
      依反射方向在畫面上變化多快挑 mipmap → 曲面、遠處自動變糊，不會有顆粒。極高不再重拍立方體貼圖（少畫一次場景）。
   ③ 濕路：同一張街景帶（上下抹開的那一半）＋車燈、尾燈、號誌、路燈的長條倒影，全部算在原本的地面光層裡（同一個網格、同一次繪製、深度順序不變）；
      原本那兩組加亮長條、極高的鏡像鏡頭不再畫。倒影只加亮、不蓋住；濕柏油變深只動路面材質 → 白線、停止線不會變暗。
   開關：REF19.set({car:0})、REF19.set({road:0}) 分開拿掉（換回原本的著色器）。window.__dojo.ref19。
   原始檔 tools/ref19/ref.js，python3 tools/ref19/inject.py 放進 index.html。 */
const REF19={car:1,road:1,npc:0,dark:.55,sky:1.35,pool:.3,W:1024,H:16,V:4,world:null,kids:0,tex:null,buf:null,alb:null,emi:null,n:0,x0:0,key:'',ms:0,ups:0,err:0,D:[9,9],stat:{}};
const R19_U={r19T:{value:null},r19A:{value:new THREE.Vector4(0,0,0,1)},r19B:{value:new THREE.Vector4(0,0,9,9)},r19C:{value:new THREE.Vector4(0,1/1024,0,1)},

 // 天空的顏色直接讀天空圓頂的（[HQ] 每格畫之前才調好、畫完還原，所以不能自己先複製一份）
 r19Top:{get value(){return(HQ.dome||visDome.material).uniforms.top.value;}},r19Mid:{get value(){return HQ.dome?HQ.dome.uniforms.mid.value:scene.fog.color;}},r19Hor:{get value(){return scene.fog.color;}},
 r19Gr:{value:new THREE.Color()},r19Gv:{value:new THREE.Color()},
 r19L:{value:Array.from({length:4},()=>new THREE.Vector4())},r19Lc:{value:Array.from({length:4},()=>new THREE.Vector3())},
 r19N:{value:0},r19S:{value:0},r19R:{value:new THREE.Vector4(.05,.011,.2,2.2)},r19V:{value:new THREE.Vector4(0,1,.5,0)},r19X:{value:new THREE.Vector4(-1e4,-1e4,-1e4,-1e4)},r19W:{value:null},r19Q4:{value:new THREE.Vector4(.22,1,1.5,.34)},r19Q:{value:new THREE.Vector4(.8,1.25,.32,.95)},r19Q5:{value:new THREE.Vector4(.28,.05,.15,0)},r19Q3:{value:new THREE.Vector4(60,.6,0,.36)},r19Q2:{value:new THREE.Vector4(.62,.8,.45,.2)},r19Tc:{value:hqCloudTex}};
function r19Log(e,w){if(REF19.err++<4){console.warn('[1.9-REF]',w,e);try{__elog(e,'ref19 '+w);}catch(_){}}}
const R19_GL2=!!renderer.capabilities.isWebGL2;
function r19Car(){return REF19.car&&R19_GL2&&hqLevel()>=1;}
function r19Road(){return REF19.road&&R19_GL2&&hqLevel()>=1;}
/* ---------- 共用的著色器：從 p 往 r 看出去是什麼顏色（天空／兩旁街景／地面）。sm＝1 用上下抹開的那一半（濕路）、lb＝至少多糊（mipmap 級數） ---------- */
const R19_GLSL=`
uniform sampler2D r19T;uniform vec4 r19A,r19B,r19C;uniform vec3 r19Top,r19Mid,r19Hor,r19Gr,r19Gv;uniform vec4 r19Q,r19Q2,r19Q3,r19Q5;uniform sampler2D r19Tc;
float r19Kn;vec3 r19Cv(vec3 c){c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,.55);return c*c/(c+r19Kn);}   // 對比：畫面上的亮度最高只到 1，天空其實比牆亮很多 → 暗的再壓暗，車身才不會灰灰一片
vec3 r19Env(vec3 p,vec3 r,float fw,float lb,float sm){
	float qx=p.x-r19A.x,qz=p.z-r19A.y,s=qx*r19A.z+qz*r19A.w,d=qx*r19A.w-qz*r19A.z,al=r.x*r19A.z+r.z*r19A.w,la=r.x*r19A.w-r.z*r19A.z,h=max(p.y-r19B.y,.05);
	float t=(la>0.?r19B.z-d:r19B.w+d)/max(abs(la),.02);t=clamp(t,.5,r19Q3.x);   // 沿反射方向走多遠碰到路旁的街景
	float e=max(r.y,0.);vec3 c=mix(r19Hor,r19Mid,smoothstep(0.,.16,e));c=mix(mix(c,r19Top,smoothstep(.1,.75,e))*r19Q.y,vec3(.06,.052,.042),r19Q3.z);
	c*=mix(r19Q5.x,1.,smoothstep(r19Q5.y-fw,r19Q5.z+fw,e+fw*.3));   // 路的盡頭、遠處的房子和山：地平線上一條暗帶，車尾、引擎蓋才有深淺
	if(sm<.5&&r19Q2.y>0.&&r.y>.04){float n=textureLod(r19Tc,r.xz/(r.y+.22)*.17+.37,.7).r;c=mix(c,vec3(dot(c,vec3(.4)))+.35*r19Hor,r19Q2.y*smoothstep(.42,.72,n)*smoothstep(.04,.2,r.y));}   // 雲（同一張雲的雜訊圖）
	float y=h+r.y*t;y*=y>0.?r19Q2.x:1.;float ft=max(fw,.035)*t,lo=clamp(log2(max(ft,1e-3)),lb,3.);
	float hv=exp2(lo)*.5,v=clamp(y,hv,16.-hv)+(la>0.?0.:16.)+sm*32.;
	vec4 k=textureLod(r19T,vec2((r19B.x+s+al*t-r19C.x)*r19C.y,v/64.),lo)*smoothstep(.0,.12,abs(la));   // 正前方＝路的盡頭：左右兩邊的街景都淡掉，才不會有一條左右接縫
	float hz=1.-exp(-t*t*r19C.z);float top=1.-smoothstep(15.-hv,16.+hv,y);
	c=c*(1.-k.a*top)+mix(r19Cv(k.rgb*k.rgb/max(k.a,.02))*k.a*r19Q3.w,r19Hor*k.a,hz)*top;
	float g=1.-smoothstep(-.35*ft-.05,.35*ft+.05,y);   // 還沒碰到街景就先碰到地面
	if(g>0.){float tg=h/max(-r.y,1e-3),dg=abs(d+la*tg);vec3 gc=mix(r19Gr,mix(vec3(dot(r19Gv,vec3(.33))),r19Gv,.45),smoothstep(3.2,4.6,dg));gc*=mix(.5,1.,smoothstep(.1,1.6,tg));c=mix(c,r19Cv(gc),g);}
	return c*r19C.w;}
`;
// 濕路用的精簡版：反射一定朝上（不用算地面、雲），固定用上下抹開的那一半
const R19_GLSL2=`
uniform vec4 r19Q4;
vec3 r19EnvR(vec3 p,vec3 r){float qx=p.x-r19A.x,qz=p.z-r19A.y,al=r.x*r19A.z+r.z*r19A.w,la=r.x*r19A.w-r.z*r19A.z,aa=abs(la),d=qx*r19A.w-qz*r19A.z;
	float t=min((la>0.?r19B.z-d:r19B.w+d)/max(aa,.02),r19Q3.x),y=(p.y-r19B.y+r.y*t)*r19Q2.x;
	vec3 c=mix(mix(r19Hor,r19Mid,min(r.y*6.,1.)),r19Top,clamp(r.y*1.5-.15,0.,1.))*r19Q4.z;c=mix(c,vec3(.06,.052,.042),r19Q3.z);
	vec4 k=textureLod(r19T,vec2((r19B.x+qx*r19A.z+qz*r19A.w+al*t-r19C.x)*r19C.y,(clamp(y,1.,15.)+(la>0.?32.:48.))/64.),1.)*min(aa*9.,1.);
	k*=clamp(16.-y,0.,1.);return c*(1.-k.a)+k.rgb*k.rgb;}
`;
const R19_LAMP=`
uniform vec4 r19L[4];uniform vec3 r19Lc[4];uniform float r19N;
vec3 r19Lamps(vec3 p,vec3 r,float fw){vec3 c=vec3(0.);float q=1./(1.+900.*fw*fw);   // 一個像素裡反射方向變很多（車身的摺角）→ 光點攤開、變淡，不會一閃一閃
	for(int i=0;i<4;i++){if(r19L[i].w<=0.)continue;float k=max(dot(r,normalize(r19L[i].xyz-p)),0.);if(k>.96)c+=r19Lc[i]*r19L[i].w*(pow(k,900.*q)*1.9*q+pow(k,140.)*.05);}return c;}
`;
/* ---------- ② 車漆、玻璃 ---------- */
const R19_ENV0='vec4 envColor = textureCube( envMap, vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );',R19_ENV1='envColor = envMapTexelToLinear( envColor );';
function r19Patch(sh,kind){let f=sh.fragmentShader;if(f.indexOf(R19_ENV0)<0||f.indexOf(R19_ENV1)<0){REF19.miss=(REF19.miss||0)+1;return;}
 f=f.replace(R19_ENV0,()=>(kind==='glass'?'r19Kn=r19Q3.y;':'r19Kn=r19Q.x;')+'float r19Fw=length(fwidth(reflectVec))*.5;vec4 envColor=vec4(r19Env(vWorldPosition,reflectVec,r19Fw,0.,0.),1.);if(r19N>0.)envColor.rgb+=r19Lamps(vWorldPosition,reflectVec,r19Fw);').replace(R19_ENV1,'');
 if(kind==='paint'){const a='float reflP=mix(mix(.05,.32,pow(grz,3.)),mix(.11,coat*.82,pow(grz,2.6)),vPm)';if(f.indexOf(a)>=0)f=f.replace(a,'float gz2=grz*grz,reflP=mix(mix(.05,.32,gz2*grz),mix(r19Q.z,coat*r19Q.w,gz2*gz2),vPm)');else REF19.miss=(REF19.miss||0)+1;}
 if(kind==='paint')f=f.replace('if(r19N>0.)envColor','envColor.rgb*=mix(mix(vec3(1.),paintC/max(max(paintC.r,paintC.g),max(paintC.b,.02)),r19Q2.z*vPm),vec3(1.),gz2);if(r19N>0.)envColor');   // 正面看的反射帶一點車漆的顏色（紅車映天空＝亮紅，不是粉紅）；斜看是純反射
 if(kind==='glass'){const a='mix(.12,.82,pow(1.-cosG,2.8))';if(f.indexOf(a)>=0)f=f.replace(a,'mix(r19Q2.w,.92,pow(1.-cosG,2.6))');else REF19.miss=(REF19.miss||0)+1;}
 sh.fragmentShader=R19_GLSL+R19_LAMP+f;}
function r19Hook(m,kind,on){if(!m||m.userData.r19)return m;m.userData.r19=kind;const o=m.onBeforeCompile,k=m.customProgramCacheKey;
 m.onBeforeCompile=function(sh){o.apply(this,arguments);for(const u in R19_U)sh.uniforms[u]=R19_U[u];/* 關著也要放：r128 換回編過的著色器時不會重跑這裡，沿用上一次的 uniform 清單 */if(on())try{r19Patch(sh,kind);}catch(e){r19Log(e,'patch');}};
 m.customProgramCacheKey=function(){return(on()?'r19'+kind+'|':'')+(k?k.call(this):'');};m.needsUpdate=true;return m;}
const r19Npc=()=>r19Car()&&REF19.npc;
{const _p=hq2PaintP;hq2PaintP=function(){return r19Hook(_p.apply(this,arguments),'paint',r19Car);};const _g=hq2GlassP;hq2GlassP=function(){return r19Hook(_g.apply(this,arguments),'glass',r19Car);};
 for(const k in HQ2.paintP)r19Hook(HQ2.paintP[k],'paint',r19Car);if(HQ2.glassP)r19Hook(HQ2.glassP,'glass',r19Car);}
// 極高：車身改用上面的算法 → 不再重拍立方體貼圖
{const _f=hq2ReflFace;hq2ReflFace=function(){if(r19Car()){HQ2.R.ready=0;HQ2.R.face=0;return;}return _f.apply(this,arguments);};}
{const _f=hq2Frame;hq2Frame=function(){const r=_f.apply(this,arguments);if(r19Car()){HQ2.uEnvKP.value=1;HQ2.uCube.value=.75;}/* 車頂、引擎蓋朝上：從後面斜看不要整片發白 */return r;};}
/* ---------- ③ 濕路：地面光層（HQN.gmat）的倒影段、水窪段換成這個版本 ---------- */
const R19_ROAD=`float r19F=0.;vec3 r19E=vec3(0.);
 if(r19S>0.&&vGls>.3){vec3 a=vW-cameraPosition;float la=length(a),lah=max(length(a.xz),.05),ea=-a.y/la,wt=smoothstep(.3,.7,vGls)*r19S,sl=-a.y/lah;vec2 ah=a.xz/lah;
  float n1=pn9,n2=texture2D(pnz,vW.xz*vec2(.93,1.07)).r;   // 水膜厚薄（有 mipmap，遠處自己變平）
  float film=mix(.76,1.,smoothstep(.38,.6,n1));film=mix(film,1.15,pm)*(1.-r19Q4.w*(.55+.9*n1)*(1.-smoothstep(.02,.5,abs(abs(ad-1.5)-.75))))*(1.-.45*smoothstep(2.6,3.,ad));   // 輪痕：水被輪胎壓開，比較薄、比較暗；車道中間比較亮
  float fr=(1.-ea)*(1.-ea);fr=r19Q4.x+(1.-r19Q4.x)*fr*fr;r19F=wt*r19Q4.y*min(fr*film,.9);
  vec4 xd=abs(vec4(r19B.x+(vW.x-r19A.x)*r19A.z+(vW.z-r19A.y)*r19A.w)-r19X);float xk=.3+.7*smoothstep(3.,6.5,min(min(xd.x,xd.y),min(xd.z,xd.w)));r19F*=xk;   // 斑馬線、停止線附近倒影淡掉：線跟路面的對比不能變小
  r19E=r19EnvR(vW,vec3(a.x,-a.y,a.z)/la);
  float fz=dot(a.xz,r19V.xy);vec4 w4=fz>.05?texture2D(r19W,vec2((a.x*r19V.y-a.z*r19V.x)/fz*r19V.z+.5,lah/(lah+12.))):vec4(0.,0.,0.,1.);   // 燈光長條：每格先算好放在一張小圖裡（橫＝方向、直＝遠近），這裡只查一次
  r19E*=.25+.75*w4.a;vec3 W=w4.rgb*w4.rgb*2.;float br=mix(.62+.76*n2,1.2,pm*.5);
  W*=wt*xk*film*br*r19R.w*(.3+.7*fr);L+=W/(1.+W*1.5);}   // 亮度有上限：白線、號誌永遠比倒影亮
`,R19_ROAD2=`	if(r19F>0.)oc+=linearToOutputTexel(vec4(r19E,1.)).rgb*r19F*(1.-vFog);   // 只加亮、不蓋住：白線、停止線、斑馬線一定不會比沒有倒影時暗
`;
// 省：水窪只取樣一次（跟水膜共用）；車尾的紅色長條在濕的地方已經算在 16 個光源裡，逐台再算一次的那段只留給乾路、雪地（跟 1.8.1 一樣）
function r19Cut(f){const a=f.indexOf(' if(rainK>0.&&ad<3.9&&vGls>.3){'),b=f.indexOf(' if(litOn>0.){',a),t='   if(cf[i].w>0.){';if(a<0||b<0||f.indexOf(t)<0){REF19.miss=(REF19.miss||0)+1;return f.replace('float pm=0.;','float pm=0.,pn9=.6;');}
 return f.slice(0,a).replace('float pm=0.;','float pm=0.,pn9=.6;')+` if(rainK>0.&&ad<3.9&&vGls>.3){pn9=texture2D(pnz,vW.xz*.06+.13).r;float pr=max(smoothstep(2.1,2.9,ad),.45*(1.-smoothstep(.15,.6,min(abs(ad-2.25),abs(ad-.75)))));pm=smoothstep(.62-.15*pr,.7-.15*pr,pn9)*rainK*smoothstep(.3,.6,vGls);}
`+f.slice(b).replace(t,'   if(cf[i].w>0.&&(r19S<=0.||vGls<.3)){').replace('if(lq[i].w<=0.)continue;','if(lq[i].w<=0.)break;').replace('L+=hlc*cp[i].w*.5*','L+=hlc*cp[i].w*(r19S>0.&&vGls>.3?r19V.w:.5)*').replace('if(dot(F,F)<.5)continue;','if(dot(F,F)<.5)break;').replace('float lat=exp(-x*x/(w*w));','if(x*x>w*w*8.)continue;float lat=exp(-x*x/(w*w));');}   // 燈是照順序填的，遇到空的就可以停
function r19Ground(){const m=HQN.gmat;if(!m)return;const on=r19Road();if(m.userData.r19===on&&m.userData.r19f===m.fragmentShader)return;
 if(m.userData.r19f!==m.fragmentShader){   // 第一次（或別的段落又改過）：做出換過的版本
  const f=m.fragmentShader,i=f.indexOf(' if(reflOn>0.&&vGls>.1){'),j=f.indexOf(' L*=1.-vFog;',i),k=f.indexOf('	if(pm>0.){vec3 V='),l=f.indexOf('	gl_FragColor=vec4(oc+L*',k);if(i<0||j<0||k<0||l<0){REF19.miss=(REF19.miss||0)+1;m.userData.r19=on;m.userData.r19f=f;return;}
  m.userData.r19a=f;m.userData.r19b=f.slice(0,i).replace('void main(){',()=>R19_GLSL+R19_GLSL2+'uniform vec4 r19R,r19V,r19X;uniform float r19S;uniform sampler2D r19W;\nvoid main(){')+R19_ROAD+f.slice(j,k)+R19_ROAD2+f.slice(l);m.userData.r19b=r19Cut(m.userData.r19b);for(const u in R19_U)m.uniforms[u]=R19_U[u];}
 m.fragmentShader=on?m.userData.r19b:m.userData.r19a;m.userData.r19=on;m.userData.r19f=m.fragmentShader;m.needsUpdate=true;}
// 極高的鏡像鏡頭、兩組加亮長條：濕路改用上面的算法時不畫
{const _f=hqnReflPass;hqnReflPass=function(){if(r19Road()&&R19_U.r19S.value>0){HQN.gmat.uniforms.rtOn.value=0;return;}return _f.apply(this,arguments);};}
/* ---------- ① 街景帶：把路兩旁 30 m 內的三角形壓到「里程 × 高度」 ---------- */
function r19Atlas(t){if(!t||!t.image||!t.image.width)return null;const C=REF19.at||(REF19.at=new Map());let a=C.get(t.uuid);if(a!==undefined)return a;a=null;
 try{const S=128,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d');g.drawImage(t.image,0,0,S,S);const d=g.getImageData(0,0,S,S).data,o=new Float32Array(S*S*4),sr=t.encoding===THREE.sRGBEncoding;
  for(let i=0;i<S*S*4;i++){const v=d[i]/255;o[i]=(i&3)===3?v:sr?v*v*(.7*v+.3):v;}a={S,o,fy:t.flipY};}catch(e){r19Log(e,'atlas');}C.set(t.uuid,a);return a;}
function r19Near(){   // 位置 → 最近的里程（4 m 一格的查表）
 const N=pts.length;let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<N;i+=4){const p=pts[i];if(p.x<x0)x0=p.x;if(p.x>x1)x1=p.x;if(p.z<z0)z0=p.z;if(p.z>z1)z1=p.z;}
 x0-=36;z0-=36;x1+=36;z1+=36;let c=4;while((x1-x0)/c*(z1-z0)/c>1e6)c*=1.4;const nx=Math.ceil((x1-x0)/c),nz=Math.ceil((z1-z0)/c),G=new Int32Array(nx*nz).fill(-1),B=new Float32Array(nx*nz).fill(1e9),R=Math.ceil(32/c),st=Math.max(1,Math.round(c/2));
 for(let i=0;i<N;i+=st){const p=pts[i],a=(p.x-x0)/c,b=(p.z-z0)/c,ia=a|0,ib=b|0;for(let u=Math.max(0,ib-R);u<=ib+R&&u<nz;u++)for(let v=Math.max(0,ia-R);v<=ia+R&&v<nx;v++){const dx=v+.5-a,dz=u+.5-b,q=dx*dx+dz*dz,k=u*nx+v;if(q<B[k]){B[k]=q;G[k]=i;}}}
 return(x,z)=>{const a=(x-x0)/c|0,b=(z-z0)/c|0;return a<0||b<0||a>=nx||b>=nz?-1:G[b*nx+a];};}
// 斑馬線、停止線在哪些里程（白色、平放、橫過路面的那些）
function r19Cross(near){const S=[],V=new THREE.Vector3();world.traverse(o=>{const m=o.material;if(!o.isMesh||o.isInstancedMesh||!m||!m.isMeshBasicMaterial||m===MAT.mark||m.map||m.transparent||m.vertexColors||Math.min(m.color.r,m.color.g,m.color.b)<.2)return;const P=o.geometry.attributes.position,I=o.geometry.index,n=I?I.count:P.count;if(n>6000)return;
  for(let i=0;i+2<n;i+=3){let a=1e9,b=-1e9,y0=1e9,y1=-1e9,q=-1;for(let k=0;k<3;k++){V.fromBufferAttribute(P,I?I.getX(i+k):i+k).applyMatrix4(o.matrixWorld);const j=near(V.x,V.z);if(j<0){q=-2;break;}const p=pts[j],fx=Math.sin(p.h),fz=Math.cos(p.h),x=V.x-p.x,z=V.z-p.z,s=j+x*fx+z*fz;if(Math.abs(x*fz-z*fx)>4||Math.abs(V.y-p.y)>.3){q=-2;break;}a=Math.min(a,s);b=Math.max(b,s);y0=Math.min(y0,V.y);y1=Math.max(y1,V.y);q=j;}
   if(q>=0&&b-a<6&&y1-y0<.3)S.push(a,b);}});S.sort((a,b)=>a-b);const O=[];let u=null,v=0;for(const x of S){if(u==null){u=v=x;}else if(x-v<3.5&&x-u<11)v=x;else{O.push((u+v)/2);u=v=x;}}if(u!=null)O.push((u+v)/2);return O;}
function r19Bake(){const t0=performance.now(),R=REF19,N=pts.length,H=R.H;R.world=world;R.kids=world.children.length;R.n=N;R.key='';
 const n=N*H*2,A=new Float32Array(n*4),E=new Float32Array(n*4),near=R.near=r19Near(),DW=9,YV=1.1;let tri=0,spl=0;
 // 一小塊面積 ar（投影到路旁那面牆）、位置、顏色（線性）、自己發光的顏色
 const put=(x,y,z,ar,r,g,b,er,eg,eb)=>{const i0=near(x,z);if(i0<0)return;const p=pts[i0],fx=Math.sin(p.h),fz=Math.cos(p.h),qx=x-p.x,qz=z-p.z,s=i0+qx*fx+qz*fz,d=qx*fz-qz*fx,ad=Math.abs(d);if(ad<4.2||ad>30)return;
  const k=DW/ad,yy=YV+(y-p.y-YV)*k-.5;if(yy<-.5||yy>H-.5)return;const a=ar*k*k,w=a*k*k,sd=d>0?0:H,sf=s-.5,i=Math.floor(sf),j=Math.floor(yy),u=sf-i,v=yy-j;spl++;
  for(let e=0;e<4;e++){const ii=i+(e&1),jj=j+(e>>1);if(ii<0||ii>=N||jj<0||jj>=H)continue;const f=(e&1?u:1-u)*(e>>1?v:1-v),q=((sd+jj)*N+ii)*4;A[q]+=r*w*f;A[q+1]+=g*w*f;A[q+2]+=b*w*f;A[q+3]+=w*f;E[q]+=er*w*f;E[q+1]+=eg*w*f;E[q+2]+=eb*w*f;E[q+3]+=a*f;}};
 const P=[0,0,0,0,0,0,0,0,0],T=[0,0,0,0,0,0],gr=[0,0,0,0],rd=[0,0,0,0];
 const split=(x0,y0,z0,u0,v0,x1,y1,z1,u1,v1,x2,y2,z2,u2,v2,cr,cg,cb,m1,m2,lv)=>{const e=Math.max(Math.abs(x0-x1)+Math.abs(y0-y1)+Math.abs(z0-z1),Math.abs(x1-x2)+Math.abs(y1-y2)+Math.abs(z1-z2),Math.abs(x2-x0)+Math.abs(y2-y0)+Math.abs(z2-z0));
  if(e>2.2&&lv<5){const xa=(x0+x1)/2,ya=(y0+y1)/2,za=(z0+z1)/2,ua=(u0+u1)/2,va=(v0+v1)/2,xb=(x1+x2)/2,yb=(y1+y2)/2,zb=(z1+z2)/2,ub=(u1+u2)/2,vb=(v1+v2)/2,xc=(x2+x0)/2,yc=(y2+y0)/2,zc=(z2+z0)/2,uc=(u2+u0)/2,vc=(v2+v0)/2;
   split(x0,y0,z0,u0,v0,xa,ya,za,ua,va,xc,yc,zc,uc,vc,cr,cg,cb,m1,m2,lv+1);split(xa,ya,za,ua,va,x1,y1,z1,u1,v1,xb,yb,zb,ub,vb,cr,cg,cb,m1,m2,lv+1);split(xc,yc,zc,uc,vc,xb,yb,zb,ub,vb,x2,y2,z2,u2,v2,cr,cg,cb,m1,m2,lv+1);split(xa,ya,za,ua,va,xb,yb,zb,ub,vb,xc,yc,zc,uc,vc,cr,cg,cb,m1,m2,lv+1);return;}
  const x=(x0+x1+x2)/3,y=(y0+y1+y2)/3,z=(z0+z1+z2)/3,ax=(y1-y0)*(z2-z0)-(z1-z0)*(y2-y0),az=(x1-x0)*(y2-y0)-(y1-y0)*(x2-x0),i0=near(x,z);if(i0<0)return;const p=pts[i0],nl=Math.abs(ax*Math.cos(p.h)-az*Math.sin(p.h))*.5;if(nl<.0004)return;
  let r=cr,g=cg,b=cb,er=0,eg=0,eb=0;if(m1||m2){const u=(u0+u1+u2)/3,v=(v0+v1+v2)/3,q=t=>{const S=t.S,uu=((u%1)+1)%1*S|0,vv=((v%1)+1)%1*S|0;return((t.fy?S-1-vv:vv)*S+uu)*4;};if(m1){const k=q(m1),o=m1.o;if(o[k+3]<.3)return;r*=o[k];g*=o[k+1];b*=o[k+2];}if(m2){const k=q(m2),o=m2.o;er=o[k];eg=o[k+1];eb=o[k+2];}}
  put(x,y,z,nl*.8,r,g,b,er,eg,eb);};
 const V=new THREE.Vector3(),MM=new THREE.Matrix4();
 world.updateMatrixWorld();world.traverse(o=>{if(!o.isMesh||!o.geometry||!o.visible||o===VISG.mesh)return;const m=Array.isArray(o.material)?o.material[0]:o.material,g=o.geometry,PA=g.attributes.position;if(!m||m.transparent||m.isShaderMaterial||!PA||m===MAT.mark)return;
  const C=m.vertexColors&&g.attributes.color,U=g.attributes.uv,mc=m.color||{r:1,g:1,b:1},m1=m.map&&U?r19Atlas(m.map):null;
  if(o.isInstancedMesh){   // 樹：外形當成橢圓，顏色取平均
   if(!(m===MAT.tree||m===MAT.birch||o.userData.s2t||o.userData.r2t))return;if(!g.boundingBox)g.computeBoundingBox();const bb=g.boundingBox,h=bb.max.y-bb.min.y,w=(bb.max.x-bb.min.x)*.8;if(h<1.5)return;let r=0,gg=0,b=0,c=0;const st=Math.max(1,PA.count/64|0);
   for(let i=0;i<PA.count;i+=st){let k=1,q=1,e=1;if(m1){const S=m1.S,uu=((U.getX(i)%1)+1)%1*S|0,vv=((U.getY(i)%1)+1)%1*S|0,a=((m1.fy?S-1-vv:vv)*S+uu)*4;if(m1.o[a+3]<.3)continue;k=m1.o[a];q=m1.o[a+1];e=m1.o[a+2];}r+=k*(C?C.getX(i):1);gg+=q*(C?C.getY(i):1);b+=e*(C?C.getZ(i):1);c++;}
   if(!c)return;r*=mc.r/c;gg*=mc.g/c;b*=mc.b/c;for(let i=0;i<o.count;i++){o.getMatrixAt(i,MM);const e=MM.elements,sy=Math.hypot(e[4],e[5],e[6]),sx=Math.hypot(e[0],e[1],e[2]);if(sy<.05)continue;const hh=h*sy,ww=Math.min(8,w*sx);if(near(e[12],e[14])<0)continue;const ny=Math.min(14,Math.ceil(hh)),nx=Math.max(1,Math.ceil(ww));
    const p=pts[near(e[12],e[14])],fx=Math.sin(p.h),fz=Math.cos(p.h);for(let j=0;j<ny;j++){const f=(j+.5)/ny,hw=f<.2?.25:Math.sqrt(Math.max(0,1-Math.pow((f-.55)/.5,2)));for(let q=0;q<nx;q++){const a=((q+.5)/nx-.5)*2;if(Math.abs(a)>hw)continue;const l=a*ww/2;put(e[12]+fx*l,e[13]+f*hh,e[14]+fz*l,hh/ny*ww/nx*.9,r,gg,b,0,0,0);}}}return;}
  const ter=m===MAT.terrain,road=m===MAT.road||m===MAT.roadGloss||m===MAT.roadWet,I=g.index,cnt=I?I.count:PA.count,e=o.matrixWorld.elements,m2=m.emissiveMap&&U?r19Atlas(m.emissiveMap):null,PP=PA.array,ps=PA.data?PA.data.stride:3,po=PA.data?PA.offset:0,ix=I&&I.array;if(PA.data)return;
  const st=(ter?2:1)*3;for(let i=0;i<cnt;i+=st){const a=ix?ix[i]:i,b=ix?ix[i+1]:i+1,c=ix?ix[i+2]:i+2;tri++;
   for(let k=0;k<3;k++){const j=(k===0?a:k===1?b:c)*3,x=PP[j],y=PP[j+1],z=PP[j+2];P[k*3]=e[0]*x+e[4]*y+e[8]*z+e[12];P[k*3+1]=e[1]*x+e[5]*y+e[9]*z+e[13];P[k*3+2]=e[2]*x+e[6]*y+e[10]*z+e[14];if(U){T[k*2]=U.array[(k===0?a:k===1?b:c)*2];T[k*2+1]=U.array[(k===0?a:k===1?b:c)*2+1];}}
   let r=mc.r,gg=mc.g,bb=mc.b;if(C){const z=C.itemSize,q=C.array;r*=(q[a*z]+q[b*z]+q[c*z])/3;gg*=(q[a*z+1]+q[b*z+1]+q[c*z+1])/3;bb*=(q[a*z+2]+q[b*z+2]+q[c*z+2])/3;}
   if(road||ter){const G=road?rd:gr;if(tri%7===0){G[0]+=r;G[1]+=gg;G[2]+=bb;G[3]++;}if(road)continue;}
   split(P[0],P[1],P[2],T[0],T[1],P[3],P[4],P[5],T[2],T[3],P[6],P[7],P[8],T[4],T[5],r,gg,bb,ter?null:m1,m2,0);}});
 R.xw=r19Cross(near);
 // 隧道：兩側、上方都是牆
 R.tun=null;const Tn=L.tunnel;if(Tn&&Tn.s0!=null)R.tun=[Tn.s0,Tn.s1];else{const r=(L.rules||[]).find(x=>x.k==='tunnel');if(r)R.tun=[r.s,r.s+r.len];}
 if(R.tun)for(let i=Math.max(0,Math.ceil(R.tun[0]));i<Math.min(N,R.tun[1]);i++)for(let j=0;j<H*2;j++){const q=(j*N+i)*4,k=(j%H)<3?1:.55,l=Math.abs((i%12)-6)<1.2&&(j%H)>=4&&(j%H)<6?1:0;A[q]=.34*k;A[q+1]=.31*k;A[q+2]=.27*k;A[q+3]=1;E[q]=.16*k+l;E[q+1]=.14*k+l*.85;E[q+2]=.11*k+l*.6;E[q+3]=9;}
 R.gr=gr[3]?gr.slice(0,3).map(v=>v/gr[3]):[.2,.22,.12];R.rd=rd[3]?rd.slice(0,3).map(v=>v/rd[3]):[.08,.08,.09];
 // 存成：顏色（線性、0–1）＋遮住的比例；發光另外一份
 const B=new Uint8Array(n*4),M=new Uint8Array(n*3);for(let q=0,o=0;q<n;q++,o+=4){const w=A[o+3];if(w<=1e-6)continue;for(let k=0;k<3;k++){B[o+k]=Math.min(255,Math.sqrt(A[o+k]/w)*255);M[q*3+k]=Math.min(255,Math.sqrt(Math.min(1,E[o+k]/w))*255);}B[o+3]=255*(1-Math.exp(-1.6*E[o+3]));}
 R.alb=B;R.emi=M;R.stat={ms:+(performance.now()-t0).toFixed(1),tri,spl,N};if(R.at)R.at.clear();}
/* 目前這一段（1024 m）＋目前的光 → 上傳。只有換關、換時段、車子離開中間 340 m 時才做（約 1～2 ms） */
function r19Light(c,nx,nz,k){const S=VIS.sunDir,d=S?Math.max(0,nx*S.x+nz*S.z):0;const a=hemi.intensity,b=sun.intensity*d*.85;
 c[0]=(hemi.color.r*.6+hemi.groundColor.r*.4)*a+sun.color.r*b;c[1]=(hemi.color.g*.6+hemi.groundColor.g*.4)*a+sun.color.g*b;c[2]=(hemi.color.b*.6+hemi.groundColor.b*.4)*a+sun.color.b*b;}
function r19Upload(){const R=REF19,W=R.W,H=R.H,N=R.n,t0=performance.now();if(!R.tex){R.buf=new Uint8Array(W*64*4);const t=R.tex=visNoRand(()=>new THREE.DataTexture(R.buf,W,64,THREE.RGBAFormat));t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;R19_U.r19T.value=t;}
 const D=R.buf,x0=R.x0=Math.round(sim.s)-W/2,ei=TOD.key==='night'?1:TOD.key==='dusk'?.8:TOD.key==='dawn'?.5:.12,cL=[0,0,0],cR=[0,0,0],B=R.alb,M=R.emi,col=new Float32Array(H*4),wet=1+2.2*(ei>.7?1:0);
 for(let x=0;x<W;x++){const i=clamp(x0+x,0,N-1),p=pts[i];if(!(x&3)){const lx=Math.cos(p.h),lz=-Math.sin(p.h);r19Light(cL,-lx,-lz);r19Light(cR,lx,lz);}
  for(let sd=0;sd<2;sd++){const c=sd?cR:cL;for(let j=0;j<H;j++){const q=((sd*H+j)*N+i),o=q*4,m=q*3,a=B[o+3]/255,t=((sd*H+j)*W+x)*4;for(let k=0;k<3;k++){const al=B[o+k]/255,em=M[m+k]/255,v=(al*al*c[k]*(j<1?.7:1)+em*em*ei)*a;col[j*4+k]=(al*al*c[k]+em*em*ei*wet)*a;D[t+k]=Math.min(255,Math.sqrt(v)*255);}col[j*4+3]=a;D[t+3]=a*255;}
   // 上下抹開的一份（濕路用）：越高的東西抹得越開；亮的燈往下拖得長
   for(let j=0;j<H;j++){let w=0,r=0,g=0,b=0,a=0;const sg=1.2+j*.45;for(let k=0;k<H;k++){const f=Math.exp(-(k-j)*(k-j)/(2*sg*sg));w+=f;r+=col[k*4]*f;g+=col[k*4+1]*f;b+=col[k*4+2]*f;a+=col[k*4+3]*f;}const t=((32+sd*H+j)*W+x)*4;D[t]=Math.min(255,Math.sqrt(r/w)*255);D[t+1]=Math.min(255,Math.sqrt(g/w)*255);D[t+2]=Math.min(255,Math.sqrt(b/w)*255);D[t+3]=a/w*255;}}}
 R.tex.needsUpdate=true;R.ups++;R.upMs=+(performance.now()-t0).toFixed(1);}
/* 省：濕路面的材質（MeshStandard）本來每個像素查一張固定的假環境圖（糊化查表，很貴）。倒影改由上面算 → 整關下雨或夜裡，這張就不用查了。
   一關只決定一次（開車中不換，才不會重編著色器頓一下）；白天只有局部濕的路照舊。 */
const R19_EM=new Map();
function r19RoadEnv(){const cut=r19Road()&&(L.g19rain||TOD.key==='night');for(const k of['roadWet','roadGloss']){const m=MAT[k];if(!m)continue;if(cut){if(m.envMap){R19_EM.set(m,m.envMap);m.envMap=null;m.needsUpdate=true;}}else if(!m.envMap&&R19_EM.has(m)){m.envMap=TOD.P&&TOD.P.envN?VIS_ENV_N:V22.env||R19_EM.get(m);m.needsUpdate=true;R19_EM.delete(m);}}}
/* ---------- 每幀 ---------- */
const R19_V=new THREE.Vector3(),R19_LQ=[];
function r19Frame(){if(L&&world&&state!=='menu'&&(r19Road()||R19_EM.size))r19RoadEnv();if(!(r19Car()||r19Road())||!L||!world||!pts||pts.length<8||state==='menu'){return;}
 const R=REF19,U=R19_U;if(R.world!==world||(R.kids!==world.children.length&&state!=='run'&&(VIS.frameN%30)===0))r19Bake();
 const lk=TOD.key+'|'+sun.color.getHexString()+'|'+sun.intensity.toFixed(1)+'|'+hemi.color.getHexString()+'|'+hemi.intensity.toFixed(1),key=lk;
 if(!R.tex||R.key!==key||Math.abs(sim.s-(R.x0+R.W/2))>340){R.key=key;r19Upload();}
 const s=clamp(sim.s,1,totalLen-2),p=posAt(s,0),a=posAt(Math.min(totalLen-1,s+10),0),b=posAt(Math.max(0,s-6),0),fx=a.x-b.x,fz=a.z-b.z,l=Math.hypot(fx,fz)||1;
 U.r19A.value.set(p.x,p.z,fx/l,fz/l);U.r19B.value.set(s,p.y,R.D[0],R.D[1]);const fd=scene.fog.density;U.r19C.value.set(R.x0,1/R.W,fd*fd,1);
 const tk=Math.max(L.fy17?FY.k||0:0,R.tun?clamp((s-R.tun[0]+4)/12,0,1)*clamp((R.tun[1]+4-s)/12,0,1):0);   // 隧道、渡輪車艙裡：看不到天空
 U.r19Q3.value.z=tk;U.r19Q2.value.w=TOD.key==='night'?.11:.22;U.r19Q.value.y=TOD.key==='night'?.6:TOD.key==='day'?1.25:1.1;
 const c=[0,0,0],S=VIS.sunDir,dn=S?Math.max(0,S.y):0;for(let k=0;k<3;k++){const q='rgb'[k];c[k]=(hemi.color[q]*hemi.intensity+sun.color[q]*sun.intensity*dn)*(1-.8*tk);}
 U.r19Gr.value.setRGB(R.rd[0]*c[0],R.rd[1]*c[1],R.rd[2]*c[2]);U.r19Gv.value.setRGB(R.gr[0]*c[0],R.gr[1]*c[1],R.gr[2]*c[2]);
 r19Lights(p,tk);if(r19Road()){r19Lq();const X=R.xw,v=U.r19X.value;let i=0,k=0;while(i<X.length&&X[i]<s-14)i++;for(;k<4;k++)v.setComponent(k,i<X.length?X[i++]:-1e4);}}
// 夜裡：車身上滑過的路燈（最近 4 盞）；濕路上的長條倒影（最近 16 個光源）。都依距離淡入淡出，換人的時候剛好是 0
// 省：鏡頭後面 28 m 以外的路燈照不到看得見的路面（差不到 0.1 階）→ 不送進地面光層
function r19Lq(){const u=HQN.gmat&&HQN.gmat.uniforms;if(!u)return;const Q=u.lq.value,C=u.lqc.value,D=u.lqd.value,e=camera.matrixWorld.elements,l=Math.hypot(e[8],e[10])||1;let n=0,i=0;for(;i<Q.length&&Q[i].w>0;i++){const q=Q[i];if((q.x-e[12])*e[8]/l+(q.z-e[14])*e[10]/l>28)continue;if(n!==i){Q[n].copy(q);C[n].copy(C[i]);D[n].copy(D[i]);}n++;}for(let j=n;j<i;j++)Q[j].w=0;}
const R19_CA=(a,b)=>a.d-b.d,R19_HD=[1,.94,.82],R19_TL=[1,.07,.03],R19_W=new THREE.Vector3(),R19_F=new THREE.Vector3();
function r19Lights(p0,tk){const P=TOD.P||{},U=R19_U,Q=R19_LQ,PO=R19_PO;let n=0;const lamp=P.lamp||0,cx=camera.position.x,cz=camera.position.z,night=P.key==='night'?1:P.key==='dusk'?.75:P.key==='dawn'?.5:.22;
 const add=(x,y,z,k,sz,c,d)=>{if(k<=0)return;const e=PO[n]||(PO[n]={});e.x=x;e.y=y;e.z=z;e.k=k;e.sz=sz;e.r=c[0];e.g=c[1];e.b=c[2];e.d=d;Q[n++]=e;};
 U.r19N.value=0;if(r19Car()){const X=car.position.x,Z=car.position.z;for(let s=0;s<2;s++){const A=s?VIS2.lights:VISL.list;for(let i=0;i<A.length;i++){const h=A[i],d=Math.hypot(h.x-X,h.z-Z);if(d<75)add(h.x,h.y,h.z,h.shop?Math.max(lamp,P.key==='day'?0:.35)*(h.w||.5):lamp,.3,h.col||R19_LP,d);}}
  Q.length=n;Q.sort(R19_CA);const lim=Math.min(75,n>4?Q[4].d:75);for(let i=0;i<4;i++){const v=U.r19L.value[i];if(i>=n){v.w=0;continue;}const e=Q[i];v.set(e.x,e.y,e.z,e.k*clamp((lim-e.d)/(lim*.3),0,1)*(1-tk));U.r19Lc.value[i].set(e.r,e.g,e.b);}U.r19N.value=n>0?1:0;}
 // 濕路
 const S=HQ.on&&HQ.par||{},wet=r19Road()&&!L.pad&&(S.rain>0||visWetNear())&&VISG.mesh&&VISG.mesh.visible;U.r19S.value=wet?1:0;if(!wet)return;n=0;U.r19Q4.value.y=P.key==='night'?1:P.key==='day'?.3:.36;U.r19Q4.value.z=P.key==='night'?REF19.sky:1.1;
 R19_RC.copy(MAT.roadWet.color).multiplyScalar(REF19.dark);hqRec(MAT.roadWet,'color',R19_RC);   // 濕的柏油比較深：只調路面材質（畫完還原），白線不跟著變暗
 const D0=130,ce=camera.matrixWorld.elements,cl=Math.hypot(ce[8],ce[10])||1,vx=-ce[8]/cl,vz=-ce[10]/cl,tn=Math.tan(camera.fov*.0087266)*Math.max(1,camera.aspect)*1.25;
 const far=(x,z)=>{const dx=x-cx,dz=z-cz,f=dx*vx+dz*vz,d=Math.hypot(dx,dz);return f>-1&&d<D0&&Math.abs(dx*vz-dz*vx)<f*tn+4?d:-1;};   // 鏡頭後面、畫面左右外面的燈，倒影也看不到 → 不送進著色器
 if(!tk)for(let s=0;s<2;s++){const A=s?VIS2.lights:VISL.list;for(let i=0;i<A.length;i++){const h=A[i],d=far(h.x,h.z);if(d>=0)add(h.x,h.y,h.z,(h.shop?Math.max(lamp,P.key==='day'?0:.35)*(h.w||.5):lamp)*1.1,s?.5:.22,h.col||R19_LP,d);}}
 const head=P.head>0||S.rain>0,CR_=(o,br)=>{const D=o&&o.visible&&o.parent&&o.userData.dims;if(!D||!head)return;const d=far(o.position.x,o.position.z);if(d<0)return;o.updateMatrixWorld();const e=o.matrixWorld.elements,f=e[8]*(cx-e[12])+e[10]*(cz-e[14])>0,two=d<55;   // 車頭朝這邊＝頭燈，朝那邊＝尾燈；遠的兩顆併成一顆
  for(let sd=two?-1:0;sd<2;sd+=2){const lx=sd*(f?D.wid/2-.28:D.tailX),ly=f?D.height*.45:D.tailY,lz=f?D.front+.05:-(D.rear+.05);R19_W.set(lx,ly,lz).applyMatrix4(o.matrixWorld);add(R19_W.x,R19_W.y,R19_W.z,(f?1.5:br?1.25:.62)*night*(two?1:1.5),two?.15:.45,f?R19_HD:R19_TL,d);}};
 if(TR.built)for(let i=0;i<TR.cars.length;i++){const t=TR.cars[i];if(t.active)CR_(t.obj,t.brake);}
 const br=o=>{const t=o.userData.tl;return!!(t&&t.color&&t.color.r>.9);};
 if(typeof GN!=='undefined')for(let i=0;i<GN.cars.length;i++)CR_(GN.cars[i],br(GN.cars[i]));for(let i=0;i<G19.npc.length;i++)CR_(G19.npc[i],br(G19.npc[i]));
 if(car&&!VIEW.cockpit){const D=car.userData.dims;car.updateMatrixWorld();for(let sd=-1;sd<2;sd+=2){R19_W.set(sd*D.tailX,D.tailY,-(D.rear+.02)).applyMatrix4(car.matrixWorld);add(R19_W.x,R19_W.y,R19_W.z,Math.max(1e-3,((sim.brk||0)>.05?1.4:head?.85:0)*night),.14,R19_TL,0);}
  }
 const G=SIG.pts&&SIG.pts.geometry;if(G)for(let i=0,m=G.drawRange.count,A=G.attributes,q=A.position.array,c=A.col.array;i<m;i++){const x=q[i*3],z=q[i*3+2],d=far(x,z);if(d<0||A.sz.array[i]<=0)continue;R19_SC[0]=Math.min(1,c[i*3]);R19_SC[1]=Math.min(1,c[i*3+1]);R19_SC[2]=Math.min(1,c[i*3+2]);add(x,q[i*3+1],z,1.3*Math.max(night,.35),.22,R19_SC,d*.6);}
 Q.length=n;Q.sort(R19_CA);r19Paint(Q,n,cx,cz,vx,vz,tn);}
/* 燈光長條圖：256 個方向 × 64 段遠近，最多 16 個光源；每個光源只碰它自己那幾欄（約 0.1～0.2 ms）。長條本身比一格寬好幾倍，線性內插就是平滑的 */
const R19_SW=256,R19_SH=64,R19_SF=new Float32Array(R19_SW*R19_SH*3),R19_SB=new Uint8Array(R19_SW*R19_SH*4);
function r19GroundY(x,z,y){const i=REF19.near?REF19.near(x,z):-1;return i<0?y:pts[i].y;}
function r19Paint(Q,n,cx,cz,vx,vz,tn){const W=R19_SW,H=R19_SH,F=R19_SF,B=R19_SB,U=R19_U,cy=camera.position.y,mx=Math.min(n,16),lim=n>16?Q[16].d:130,K=U.r19R.value;F.fill(0);
 if(!U.r19W.value){const t=U.r19W.value=visNoRand(()=>new THREE.DataTexture(B,W,H,THREE.RGBAFormat));t.magFilter=t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;}
 U.r19V.value.set(vx,vz,.5/tn,REF19.pool);const C=car&&!VIEW.cockpit?car.matrixWorld.elements:null,D=C&&car.userData.dims,px=C?C[12]-cx:0,pz=C?C[14]-cz:0,pf=px*vx+pz*vz,pl=px*vz-pz*vx;
 for(let j=0;j<H;j++){const v=(j+.5)/H,la=12*v/(1-v),yp=r19GroundY(cx+vx*la,cz+vz*la,sim.y||0),sl=(cy-yp)/la;
  // 自己的車擋住的方向（只有車尾後面這一段）
  const cg=pf-la,ck=D&&cg>0&&cg<14?clamp(cg/.4,0,1)*(1-clamp((sl*cg+yp-C[13]-(D.height*.94-1))/1.3,0,1)):0,cf=.08+cg*.05,hw=D?D.wid/2:0;
  for(let i=0;i<W;i++){let cv=1;if(ck>0){const u=((i+.5)/W-.5)*2*tn,m=Math.abs(pl-u*pf)/Math.sqrt(1+u*u);cv=1-ck*(1-clamp((m-hw+cf)/(2*cf),0,1));}B[(j*W+i)*4+3]=cv*255;}
  for(let q=0;q<mx;q++){const e=Q[q],bx=e.x-cx,bz=e.z-cz,f=bx*vx+bz*vz,d=Math.hypot(bx,bz),g=d-la;if(g<.05||f<.3)continue;const hl=e.y-yp;let dv=sl*g-hl;dv/=g*K.z+.12+hl*(dv<0?.55:.16);if(dv*dv>7)continue;
   const sg=e.sz+g*K.y,ul=(bx*vz-bz*vx)/f,s1=sg/d*(1+ul*ul),w=e.k*clamp((lim-e.d)/(lim*.2),0,1)*Math.exp(-dv*dv)*Math.sqrt(e.sz/sg)*(e.d>0?1:-1),c0=(ul/tn*.5+.5)*W-.5,cw=s1/tn*.5*W,a0=Math.max(0,Math.ceil(c0-cw*2.6)),a1=Math.min(W-1,Math.floor(c0+cw*2.6));
   for(let i=a0;i<=a1;i++){const t=(i-c0)/cw,o=(j*W+i)*3,z=Math.exp(-t*t)*(w<0?-w:w*B[(j*W+i)*4+3]/255);F[o]+=e.r*z;F[o+1]+=e.g*z;F[o+2]+=e.b*z;}}}
 for(let i=0,o=0,q=0;i<W*H;i++,o+=3,q+=4)for(let k=0;k<3;k++){const v=F[o+k];B[q+k]=v>0?Math.min(255,Math.sqrt(v*.5)*255+.5):0;}
 U.r19W.value.needsUpdate=true;}
const R19_RC=new THREE.Color(),R19_PO=[],R19_SC=[0,0,0],R19_LP=[1,.68,.34];
{const _v=visFrame;visFrame=function(){const r=_v.apply(this,arguments);if(hqLevel()>=1)try{r19Ground();r19Frame();}catch(e){r19Log(e,'frame');}return r;};}
{const _p=scene.onBeforeRender;scene.onBeforeRender=function(r,sc,cm){if(_p)_p.apply(this,arguments);if(cm===camera&&R19_U.r19S.value>0&&r19Road()){if(HQ.refl)HQ.refl.visible=false;if(V23.str)V23.str.visible=false;}};}
REF19.set=function(o){const c0=r19Car();Object.assign(REF19,o);for(const k in HQ2.paintP)HQ2.paintP[k].needsUpdate=true;if(HQ2.glassP)HQ2.glassP.needsUpdate=true;return c0;};
Object.assign(window.__dojo,{ref19:REF19});
/* ===== [1.9-REF] end ===== */
