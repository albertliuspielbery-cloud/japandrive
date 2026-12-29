/* ===== [1.9-RAIL] 護欄：波形鋼板、鋼管、鋼索、橋欄杆、人行道欄杆（使用者 2026-12-29：「還有馬路的護欄也要提升」） =====
   原本：每一種護欄都是一片（或兩片）白色平板加方柱，沒有波形、接縫、螺栓、反光片，像紙做的。
   改法：只換「看起來的樣子」。原本的網格留在場景裡、不畫（layers＝0）——位置、起訖、開口、碰撞、撞斷、撞凹都還是照原本那一份算；
         這裡讀那份網格的位置，在同一條線上畫新的：
         w 波形護欄（高 35 公分的 W 斷面、每 4 m 一片、接縫 8 顆螺栓、圓鋼支柱＋柱帽、間隔塊、端部捲袖）／w2 兩面都有的中央分隔帶型／
         p 鋼管護欄／c 鋼索護欄（5 條）／b 橋欄杆／f 人行道的橫越防止柵／t 木樁＋鐵線（牧場圍籬，給阿蘇接）。
         護欄板最靠路的那一面＝原本的板面＝碰撞線，支柱都在後面（看得到的地方就是撞得到的地方）。
   省：整條路的護欄只有一個網格，頂點放在固定大小的緩衝區裡，車子每開 4 m 才重排一次：
         近（高畫質 34 m、標準 22 m）＝真的 W 斷面（14 面）、圓柱、螺栓；中（到 150 m）＝6 面的 W、四角柱；遠＝一片平面。
         三種用同一張貼圖、同樣的明暗，W 的頂點位置也一樣，換的時候看不出跳。原本的板、柱、匝道護欄、反光柱都不畫 → 繪製次數不增加。
   不閃：鋼索、遠處的鋼管比一個像素細 → 另一個網格畫成至少 1 像素寬、依真正粗細變淡的線（跟 1.8.1 的電線同一種做法），不會變成虛線；
         支柱 110～170 m 慢慢變細到沒有；螺栓、接縫畫在貼圖裡（有 mipmap、各向異性），遠了自己變成平均色；反光片最小 1 像素、變大多少就暗多少。
   反光片：裝在支柱上的圓形反光片，左邊白、右邊橘（日本的規定），只有車燈照到才亮（離車燈越遠越暗、不在光裡就不亮）。
   哪裡用哪一種：RL19_USE；關卡也可以自己寫 lv.rail19={…}。接法見 tools/rail19/README.md。
   開關：RL19.on（全部）、shadow（真的投影子，預設關：太陽低的時候板子會在車道上拖一條很寬的黑影）、foot（柱腳的暗部）、gloss（高畫質的反光）、refl（反光片）；載入前 window.__RAIL_OFF=1＝全部照舊。 */
const RL19={on:!window.__RAIL_OFF,shadow:false,foot:true,gloss:true,refl:true,ch:[],pend:[],hits:[],m:null,ln:null,mat:null,lmat:null,tex:null,w:null,cx:1e9,cz:1e9,fx:0,fz:1,pm:1,top:false,vi:0,vl:0,ver:0,bv:-1,key:'',err:0,ms:0,n:0,nv:0,ni:0,near:0,nl:0,
 U:{hl:{value:new THREE.Vector4()},hd:{value:new THREE.Vector3(0,0,1)},hq:{value:0},up:{value:new THREE.Vector3(0,1,0)},sd:{value:new THREE.Vector3(0,1,0)},sc:{value:new THREE.Color()},sky:{value:new THREE.Color()},gnd:{value:new THREE.Color()},res:{value:new THREE.Vector2(400,800)}}};
function rl19Log(e,w){if(RL19.err++<4){console.warn('[1.9-RAIL]',w,e);try{__elog(e,'rail '+w);}catch(_){}}}
const rl19R=rng(1907);function rl19NR(fn){const m=Math.random;Math.random=rl19R;try{return fn();}finally{Math.random=m;}}   // 建 three 物件會用到 Math.random（編號）：用自己的，遊戲和街景的亂數都不動
/* ---------- 顏色 ----------
   zinc 熱浸鍍鋅（不上漆的銀灰）、white 白色烤漆、brown／dgray／beige＝國土交通省「景観に配慮した道路附属物等ガイドライン」的三個基本色（深咖啡 10YR2/1、深灰 10YR3/0.2、灰米 10YR6/1；螢幕上調亮一點，夜裡才看得清楚） */
const RL19_SKIN=(()=>{const L=(h,g,w)=>{const c=new THREE.Color(h).convertSRGBToLinear();return{c:[c.r,c.g,c.b],g,w};};
 return{zinc:L(0xb9bfc3,.85,.2),white:L(0xe4e8ec,.45,.25),brown:L(0x4d423b,.65,0),dgray:L(0x5b5a58,.4,.15),beige:L(0xa79e90,.4,.2),wood:L(0x6d5a45,0,1),rope:L(0x9da3a8,.5,0),snow:L(0xf1f4f8,0,0),conc:L(0xb3b1aa,0,0),plate:L(0x2c2e31,.2,0)};})();
/* ---------- 哪一關用哪一種 ----------
   來源：v19＝路邊護欄、med＝高速公路中央分隔帶、br＝橋、pipe＝市區人行道欄杆、fk＝匝道和岔路、g23＝窄路。值＝[種類, 顏色]，或 (里程, 左右)=>[種類, 顏色]。
   中央分隔帶不用水泥護欄：遊戲裡時速 25 以上撞上去會撞斷、車會穿過去，水泥牆被穿過去就是假的 → 用鋼索和兩面波形護欄（日本的高速公路兩種都有）。 */
const RL19_DEF={v19:['w','white'],med:['w2','zinc'],br:['b','zinc'],pipe:['f','beige'],fk:['w','zinc'],g23:['w','white']};
const RL19_USE={
 hakone:{v19:['w','brown'],pipe:['f','brown']},                                  // 富士箱根伊豆國立公園
 fuji:{v19:s=>['w',s>2350?'brown':'zinc'],med:['w2','zinc'],pipe:['f','brown']},
 nikko:{v19:['p','brown'],pipe:['f','brown']},nikko2:{v19:['p','brown'],pipe:['f','brown']},   // 日光國立公園
 kyushu:{v19:s=>['w',s>1700?'brown':'zinc'],med:['c','zinc'],pipe:['f','brown']},              // 阿蘇九重國立公園那一段（原本就是咖啡色）
 okinawa:{v19:s=>['w',s>560&&s<2320?'zinc':'white'],med:['w2','zinc'],pipe:['f','beige']},
 kyoto:{v19:['p','brown'],pipe:['f','brown'],br:['b','brown']},
 hakkoda:{v19:['c','zinc']},sapporo:{med:['c','zinc']},niseko:{br:['b','zinc']},
 aso:{v19:['w','brown'],pipe:['f','brown']},                                     // 阿蘇九重國立公園
 icmiss17:{med:['c','zinc'],fk:['w','zinc']},jnav17:{fk:['w','white']},
 endless:lv=>({v19:lv._reg23==='hokkaido'?['c','zinc']:lv._reg23==='chubu'?s=>['w',Math.floor(s/600)%2===1?'brown':'white']:['w','white'],pipe:['f',lv._reg23==='okinawa'?'beige':'brown']})};
function rl19Style(lv){let u=lv.rail19||RL19_USE[lv.key]||null;if(typeof u==='function')u=u(lv);const q=Object.assign({},RL19_DEF,u||{});return(src,s,side)=>{const v=q[src]||RL19_DEF.v19;return typeof v==='function'?v(s,side):v;};}
function rl19Snow(lv){return !(lv.g19||(lv.v19&&v19Sea(lv)));}
/* ---------- 貼圖（1024×512 一張，第一次用到才畫） ----------
   上面三排＝護欄板一片 4 m（中間 v＝展開後的高度）：乾淨、舊、撞過；接縫（前後 16.5 公分）在左右兩端＝支柱的位置。
   最下面一排：支柱、反光片、鋼管、雪、水泥、素色。底色接近白，乘上每一種的顏色 */
const RL19_V=[0,1,2].map(i=>[1-(i*128+7)/512,1-(i*128+121)/512]),RL19_C={post:[2,386,126,510],lens:[130,386,254,510],pipe:[258,386,382,510],snow:[386,386,510,510],conc:[514,386,766,510],flat:[772,390,890,506]};
for(const k in RL19_C){const c=RL19_C[k];RL19_C[k]=[c[0]/1024,1-c[1]/512,c[2]/1024,1-c[3]/512];}
function rl19Tex(){if(RL19.tex)return RL19.tex;const c=document.createElement('canvas');c.width=1024;c.height=512;const g=c.getContext('2d'),R=rng(1931);
 const px=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h);};
 // 橫的可以接起來：超出右邊的畫回左邊
 const wx=(x,w,f)=>{f(x);if(x+w>1024)f(x-1024);if(x<0)f(x+1024);};
 for(let k=0;k<3;k++){const y0=k*128;g.save();g.beginPath();g.rect(0,y0,1024,128);g.clip();px(0,y0,1024,128,'#f3f3ef');
  // 灰塵積在朝上的面（上波的上緣、谷底下半）、下緣有輪胎濺起來的泥水
  const gr=g.createLinearGradient(0,y0+7,0,y0+121);for(const[t,a]of[[0,.12],[.1,.16],[.22,.02],[.46,.03],[.56,.17],[.66,.04],[.84,.05],[.93,.2],[1,.34]])gr.addColorStop(t,'rgba(98,92,82,'+a*(k?1.35:1)+')');g.fillStyle=gr;g.fillRect(0,y0,1024,128);
  for(let i=0;i<(k?210:130);i++){const x=R()*1024,w=20+R()*150,y=y0+7+R()*114,a=.02+R()*.05;wx(x,w,q=>px(q,y,w,.8+R()*1.6,R()<.55?'rgba(60,54,46,'+a+')':'rgba(255,255,255,'+a*1.6+')'));}   // 細細的水痕、擦痕
  for(let i=0;i<(k?70:36);i++){const x=R()*1024,y=y0+90+R()*30,r=2+R()*9;wx(x,r,q=>{const h=g.createRadialGradient(q,y,0,q,y,r);h.addColorStop(0,'rgba(96,80,60,'+(.05+R()*(k?.12:.06))+')');h.addColorStop(1,'rgba(96,80,60,0)');g.fillStyle=h;g.fillRect(q-r,y-r,2*r,2*r);});}
  // 往下流的鏽水
  const rust=(x,y,l,a,w)=>wx(x,w,q=>{const h=g.createLinearGradient(0,y,0,y+l);h.addColorStop(0,'rgba(134,74,36,'+a+')');h.addColorStop(1,'rgba(134,74,36,0)');g.fillStyle=h;g.fillRect(q,y,w,l);});
  if(k)for(let i=0;i<9;i++)rust(R()*1024,y0+(R()<.5?20:66)+R()*20,16+R()*30,.06+R()*.09,5+R()*7);
  if(k)for(let i=0;i<14;i++){const x=R()*1024,y=y0+(R()<.7?108:14)+R()*8,r=1.5+R()*4;wx(x,r,q=>{g.fillStyle='rgba(126,66,30,'+(.12+R()*.2)+')';g.beginPath();g.ellipse(q,y,r*1.6,r*.7,0,0,7);g.fill();});}
  // 接縫：後面那一片壓在前面那一片上（右端＝接縫前半、左端＝後半）；蓋住的邊有一條陰影
  px(42,y0,2,128,'rgba(38,36,34,.62)');px(44,y0,2,128,'rgba(60,56,50,.22)');px(40,y0,2,128,'rgba(255,255,255,.55)');px(982,y0,1.2,128,'rgba(60,56,50,.3)');
  const bolt=(x,y,r)=>wx(x,0,()=>{g.fillStyle='rgba(120,70,38,'+(k?.34:.16)+')';g.beginPath();g.ellipse(x,y+1.4,r*1.5,r*1.7,0,0,7);g.fill();g.fillStyle='rgba(30,28,26,.55)';g.beginPath();g.arc(x+.6,y+1.3,r*1.12,0,7);g.fill();
    const h=g.createRadialGradient(x-r*.35,y-r*.4,.2,x,y,r);h.addColorStop(0,'#ffffff');h.addColorStop(.6,'#c9c9c6');h.addColorStop(1,'#8d8c88');g.fillStyle=h;g.beginPath();g.arc(x,y,r,0,7);g.fill();});
  for(const x of[27,997])for(const t of[.175,.36,.64,.825]){bolt(x,y0+7+114*t,4.6);rust(x-2.5,y0+7+114*t+4,12+R()*12,k?.26:.1,5);}
  px(0,y0+7+114*.5-3.2,9,6.4,'rgba(40,38,36,.55)');px(1015,y0+7+114*.5-3.2,9,6.4,'rgba(40,38,36,.55)');bolt(0,y0+7+57,5.6);bolt(1024,y0+7+57,5.6);rust(1016,y0+70,26,k?.3:.12,14);rust(0,y0+70,26,k?.3:.12,7);
  if(k===2){   // 撞過：烤漆刮掉露出鋼、黑色橡膠印、邊緣生鏽
   for(let i=0;i<90;i++){const t=R(),y=y0+7+114*(R()<.5?.16+R()*.2:.66+R()*.2),l=60+R()*330,x=R()*1024-80,h=1+R()*5;g.fillStyle=t<.45?'rgba(150,152,154,'+(.45+R()*.4)+')':t<.7?'rgba(40,38,38,'+(.3+R()*.4)+')':t<.88?'rgba(120,64,34,'+(.25+R()*.3)+')':'rgba(222,224,226,'+(.4+R()*.4)+')';g.fillRect(x,y+(R()-.5)*3,l,h);}
   for(let i=0;i<26;i++){const x=R()*1024,y=y0+20+R()*90;g.fillStyle='rgba(112,58,30,'+(.25+R()*.35)+')';g.beginPath();g.ellipse(x,y,4+R()*18,2+R()*6,(R()-.5)*.5,0,7);g.fill();}}
  g.restore();}
 px(0,384,1024,128,'#f1f1ed');
 // 支柱：下面是泥和鏽、柱身有幾條往下流的痕跡；上面靠護欄板那裡暗一點
 {const h=g.createLinearGradient(0,384,0,512);for(const[t,a]of[[0,.05],[.1,.02],[.66,.05],[.84,.16],[.94,.32],[1,.42]])h.addColorStop(t,'rgba(98,80,58,'+a+')');g.fillStyle=h;g.fillRect(0,384,128,128);
  for(let i=0;i<34;i++){const x=R()*126,y=388+R()*60;const q=g.createLinearGradient(0,y,0,y+50);q.addColorStop(0,'rgba(90,72,54,'+(.05+R()*.12)+')');q.addColorStop(1,'rgba(90,72,54,0)');g.fillStyle=q;g.fillRect(x,y,1+R()*2.5,50);}
  for(let i=0;i<60;i++){g.fillStyle='rgba(116,62,30,'+(.08+R()*.18)+')';g.beginPath();g.ellipse(R()*128,494+R()*15,1+R()*5,1+R()*3,0,0,7);g.fill();}}
 // 反光片：外圈白框、裡面一格一格的稜鏡
 {px(128,384,128,128,'#dcdcda');const cx=192,cy=448;g.fillStyle='#8f9294';g.beginPath();g.arc(cx,cy,62,0,7);g.fill();g.fillStyle='#ffffff';g.beginPath();g.arc(cx,cy,57,0,7);g.fill();g.save();g.beginPath();g.arc(cx,cy,56,0,7);g.clip();
  for(let j=-6;j<=6;j++)for(let i=-6;i<=6;i++){const x=cx+(i+(j&1)/2)*13,y=cy+j*11.4;g.strokeStyle='rgba(120,124,128,.55)';g.lineWidth=1.6;g.beginPath();for(let q=0;q<7;q++){const a=q*Math.PI/3+Math.PI/6;g[q?'lineTo':'moveTo'](x+7.4*Math.cos(a),y+7.4*Math.sin(a));}g.stroke();g.fillStyle='rgba(190,196,202,.35)';g.fillRect(x-4,y,8,4);}g.restore();}
 {const h=g.createLinearGradient(0,384,0,512);h.addColorStop(0,'rgba(104,90,70,.2)');h.addColorStop(.35,'rgba(104,90,70,.03)');h.addColorStop(1,'rgba(104,90,70,.16)');g.fillStyle=h;g.fillRect(256,384,128,128);for(let i=0;i<26;i++){g.fillStyle='rgba(120,66,34,'+(.08+R()*.18)+')';g.fillRect(256+R()*124,386+R()*120,1+R()*5,1+R()*3);}}
 px(384,384,128,128,'#fbfcfe');for(let i=0;i<120;i++){g.fillStyle='rgba(176,192,214,'+(.05+R()*.14)+')';g.beginPath();g.arc(384+R()*128,384+R()*128,2+R()*8,0,7);g.fill();}
 px(512,384,256,128,'#eceae5');for(let i=0;i<500;i++){const v=R()<.5?80:255;g.fillStyle='rgba('+v+','+v+','+(v-6)+','+R()*.09+')';g.fillRect(512+R()*254,384+R()*126,1+R()*4,1+R()*3);}
 for(let i=0;i<26;i++){const x=514+R()*250;const q=g.createLinearGradient(0,384,0,512);q.addColorStop(0,'rgba(70,64,56,'+R()*.24+')');q.addColorStop(1,'rgba(70,64,56,0)');g.fillStyle=q;g.fillRect(x,384,2+R()*7,60+R()*60);}
 px(768,384,256,128,'#ffffff');
 const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.wrapS=THREE.RepeatWrapping;t.wrapT=THREE.ClampToEdgeWrapping;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return RL19.tex=t;}
/* ---------- 材質 ---------- */
function rl19Mat(){if(RL19.mat)return RL19.mat;const m=new THREE.MeshLambertMaterial({map:rl19Tex(),side:THREE.DoubleSide}),U=RL19.U;m.userData.shared=true;m.customProgramCacheKey=()=>'rail19';
 m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,{rl9hl:U.hl,rl9hd:U.hd,rl9hq:U.hq,rl9up:U.up,rl9sd:U.sd,rl9sc:U.sc,rl9sky:U.sky,rl9gnd:U.gnd});
  // 車燈照到直立的東西會白成一片（跟電線桿同一個處理）：白色的只吃四成；深色的反而要亮一點，晚上才看得到
  let li=THREE.ShaderChunk.lights_lambert_vertex;const k=li.indexOf('#if NUM_SPOT_LIGHTS > 0'),e=k>=0?li.indexOf('#endif',k):-1;if(e>k&&k>=0)li=li.slice(0,k)+li.slice(k,e).split('PI * directLight.color;').join('PI * directLight.color * mix(1.5,.42,clamp(rc.g*rc.g*1.4,0.,1.));')+li.slice(e);
  sh.vertexShader='attribute vec4 rc;uniform vec4 rl9hl;uniform vec3 rl9hd;varying vec4 vRc;varying vec3 vRn,vRv;varying float vRr;\n'+sh.vertexShader.replace('#include <lights_lambert_vertex>',li).replace('#include <fog_vertex>',`#include <fog_vertex>
	vRc=rc;vRn=transformedNormal;vRv=mvPosition.xyz;vRr=0.;
	if(rc.a>.9){vec3 q=position-rl9hl.xyz;float l=length(q);q/=max(l,.01);vRr=rl9hl.w*smoothstep(.84,.97,dot(q,rl9hd))*sqrt(max(dot(normal,-q),0.))/(1.+l*l*.00006);}`);
  sh.fragmentShader='uniform float rl9hq;uniform vec3 rl9up,rl9sd,rl9sc,rl9sky,rl9gnd;varying vec4 vRc;varying vec3 vRn,vRv;varying float vRr;\n'+sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n\tvec3 rl9t=diffuseColor.rgb;diffuseColor.rgb*=vRc.rgb*vRc.rgb;').replace('#include <envmap_fragment>',`
	if(vRc.a>.9)outgoingLight=outgoingLight*.75+mix(vRc.rgb*vRc.rgb,vec3(1.),.12)*(.35+.65*rl9t)*vRr*4.;
	else if(rl9hq>.5&&vRv.z>-60.){vec3 V=normalize(vRv),N=normalize(vRn);if(dot(N,V)>0.)N=-N;float c=1.+dot(V,N),f=c*c*c*c,g=vRc.a*1.12*rl9t.g,k=clamp(1.5+vRv.z*.025,0.,1.);
	 vec3 R=reflect(V,N);outgoingLight+=mix(rl9gnd,rl9sky,smoothstep(-.2,.45,dot(R,rl9up)))*g*(.05+.42*f)*k;
	 outgoingLight+=rl9sc*pow(max(dot(N,normalize(rl9sd-V)),0.),26.)*g*.55*k;}
	#include <envmap_fragment>`);};
 return RL19.mat=m;}
// 細線：至少 1.1 像素寬，不夠粗就變淡（wo＝線的另一端、wr＝半徑和哪一邊、rc＝顏色）
function rl19LMat(){if(RL19.lmat)return RL19.lmat;const m=new THREE.MeshLambertMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide}),U=RL19.U;m.userData.shared=true;m.customProgramCacheKey=()=>'rail19l';
 m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,{fres:U.res,rl9hl:U.hl,rl9hd:U.hd});sh.vertexShader='attribute vec3 wo;attribute vec2 wr;attribute vec4 rc;uniform vec2 fres;uniform vec4 rl9hl;uniform vec3 rl9hd;varying float vWA,vWy;varying vec3 vRc,vH;\n'+sh.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
	vH=vec3(0.);vRc=rc.rgb*rc.rgb;if(abs(wr.y)>8.){   // 反光片外面的光暈（wo＝朝哪邊、wr＝大小和哪一角）
	 vec3 q=position-rl9hl.xyz;float l=length(q);q/=max(l,.01);float k=rl9hl.w*smoothstep(.84,.97,dot(q,rl9hd))*sqrt(max(dot(wo,-q),0.))/(1.+l*l*.00012);vec2 c=vec2(wr.y>0.?1.:-1.,abs(wr.y)>11.?1.:-1.);
	 float px=max(wr.x*projectionMatrix[1][1]*fres.y*.5/max(gl_Position.w,.05),9.);vH=vec3(c,k);vWA=1.;vWy=0.;gl_Position.xy+=c*px*2./fres*gl_Position.w;gl_Position.z-=.002*gl_Position.w;}
	else if(abs(wr.y)>2.5){vH=vec3(wr.y>0.?1.:-1.,abs(wr.y)>3.5?1.:-1.,-wr.x);vWA=1.;vWy=0.;gl_Position.z-=.0012*gl_Position.w;}   // 柱腳的暗部（平放在地上）
	else{vec4 A=gl_Position,B=projectionMatrix*(modelViewMatrix*vec4(wo,1.));if(A.w<.05&&B.w>.05){float t=(.05-A.w)/(B.w-A.w);A=mix(A,B,t);}else if(B.w<.05&&A.w>.05)B=mix(B,A,(.05-B.w)/(A.w-B.w));
	 vec2 a=A.xy/A.w*fres*.5,d=B.xy/B.w*fres*.5-a;float l=length(d);d=l>1e-4?d/l:vec2(1.,0.);vec2 n=vec2(-d.y,d.x);
	 float px=wr.x*projectionMatrix[1][1]*fres.y*.5/max(A.w,.05),w=max(px,.55);vWA=min(1.,px/w);vWy=sign(wr.y)*sign(n.y+1e-5);gl_Position=A;gl_Position.xy+=n*sign(wr.y)*w*2./fres*A.w;}`);
  sh.fragmentShader='varying float vWA,vWy;varying vec3 vRc,vH;\n'+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n\tdiffuseColor.rgb*=vRc*(1.02+.42*vWy);diffuseColor.a*=vWA;').replace('#include <envmap_fragment>','if(vH.z<0.){float d=max(0.,1.-length(vH.xy));outgoingLight=vec3(0.);diffuseColor.a=d*d*(3.-2.*d)*-vH.z;}\n\telse if(vH.x*vH.x+vH.y*vH.y>0.||vH.z>0.){float d=max(0.,1.-length(vH.xy));outgoingLight=vRc;diffuseColor.a=min(1.,d*d*d*1.1+d*d*.12)*vH.z;}\n\t#include <envmap_fragment>');};return RL19.lmat=m;}
/* ---------- 頂點緩衝區 ---------- */
const RL19_VN=26000,RL19_LN=9000,RL19_B={P:null};
function rl19Alloc(){if(RL19_B.P)return;const V=RL19_VN,Ln=RL19_LN,B=RL19_B;B.P=new Float32Array(V*3);B.N=new Int8Array(V*4);B.C=new Uint8Array(V*4);B.T=new Float32Array(V*2);B.I=new Uint16Array(V*3);B.LP=new Float32Array(Ln*3);B.LO=new Float32Array(Ln*3);B.LR=new Float32Array(Ln*2);B.LC=new Uint8Array(Ln*4);B.LN=new Int8Array(Ln*4);
 const LI=new Uint16Array(Ln/4*6);for(let i=0,j=0;i<Ln/4;i++){const b=i*4;LI[j++]=b;LI[j++]=b+1;LI[j++]=b+2;LI[j++]=b+2;LI[j++]=b+1;LI[j++]=b+3;}B.LI=LI;}
function rl19Mesh(){rl19Alloc();const B=RL19_B,at=(a,n,z)=>{const q=new THREE.BufferAttribute(a,n,!!z);q.setUsage(THREE.DynamicDrawUsage);return q;};
 {const g=new THREE.BufferGeometry();g.setAttribute('position',at(B.P,3));g.setAttribute('normal',at(B.N,4,1));g.setAttribute('rc',at(B.C,4,1));g.setAttribute('uv',at(B.T,2));g.setIndex(at(B.I,1));g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e5);g.userData.schCull=1;g.setDrawRange(0,0);
  const m=new THREE.Mesh(g,rl19Mat());m.name='rail19';m.frustumCulled=false;m.matrixAutoUpdate=false;m.userData={g8:true,rail19:1,lbNo:1};scene.add(m);RL19.m=m;}
 {const g=new THREE.BufferGeometry();g.setAttribute('position',at(B.LP,3));g.setAttribute('wo',at(B.LO,3));g.setAttribute('wr',at(B.LR,2));g.setAttribute('rc',at(B.LC,4,1));g.setAttribute('normal',at(B.LN,4,1));g.setIndex(new THREE.BufferAttribute(B.LI,1));g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e5);g.userData.schCull=1;g.setDrawRange(0,0);
  const m=new THREE.Mesh(g,rl19LMat());m.name='rail19l';m.frustumCulled=false;m.matrixAutoUpdate=false;m.userData={g8:true,rail19:1,lbNo:1,lbNoRecv:1};m.visible=false;scene.add(m);RL19.ln=m;}}
function rl19Free(){for(const k of['m','ln']){const m=RL19[k];if(!m)continue;scene.remove(m);m.geometry.dispose();RL19[k]=null;}RL19.ch.length=0;RL19.hits.length=0;RL19.old=null;RL19.w=null;}
/* ---------- 讀原本的護欄 → 一條一條的折線 ----------
   節點每 2 m：X Y Z＝板面的地面點、NX NZ＝往路外的方向、U＝累積長度、S＝里程、post＝這裡有柱子、rf＝反光片（0 沒有、1 白、2 橘） */
const RL19_FAM={v19:.6,med:.55,br:.55,g23:.7};
function rl19Read(o,M){const P=o.geometry.attributes.position.array,n=P.length;for(let i=0;i+18<=n;i+=18){const ax=P[i],az=P[i+2],bx=P[i+3],bz=P[i+5],y0=P[i+1],h=P[i+7]-y0;if((ax-bx)*(ax-bx)+(az-bz)*(az-bz)<.04)continue;
  const f=h<.15?'br':h<.26&&o.material===G23_MAT.railD?'g23':h>.27&&h<.31?'med':'v19',k=Math.round(ax*40)+','+Math.round(az*40)+','+Math.round(bx*40);const q=M.get(k),ya=y0-RL19_FAM[f],yb=P[i+4]-RL19_FAM[f];if(q){if(ya<q.ya){q.ya=ya;q.yb=yb;}}else M.set(k,{f,ax,az,bx,bz,ya,yb});}}
function rl19Near(x,z){let b=0,bd=1e18;for(let i=0;i<pts.length;i+=3){const q=pts[i],d=(q.x-x)*(q.x-x)+(q.z-z)*(q.z-z);if(d<bd){bd=d;b=i;}}return b;}
function rl19Chain(src,t,skin,snow){return{src,t,k:skin,sn:snow,n:0,X:[],Y:[],Z:[],S:[],e0:1,e1:1,side:1};}
function rl19Push(c,x,y,z,s){c.X.push(x);c.Y.push(y);c.Z.push(z);c.S.push(s);c.n++;}
// 折線做完：方向、長度、柱子、可以幾節合成一節（合起來跟原本差不到幾公分）
function rl19Done(c,out){const n=c.n;if(n<2)return;const X=c.X,Z=c.Z,NX=c.NX=new Float32Array(n),NZ=c.NZ=new Float32Array(n),U=c.U=new Float32Array(n);c.post=new Uint8Array(n);c.rf=new Uint8Array(n);
 for(let i=0;i<n;i++){const a=Math.max(0,i-1),b=Math.min(n-1,i+1);let dx=X[b]-X[a],dz=Z[b]-Z[a];const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;NX[i]=dz*c.side;NZ[i]=-dx*c.side;if(i)U[i]=U[i-1]+Math.hypot(X[i]-X[i-1],Z[i]-Z[i-1]);}
 const E=(a,b)=>{let m=0;const dx=X[b]-X[a],dz=Z[b]-Z[a],l=Math.hypot(dx,dz)||1;for(let i=a+1;i<b;i++)m=Math.max(m,Math.abs((X[i]-X[a])*dz-(Z[i]-Z[a])*dx)/l,Math.abs(c.Y[i]-c.Y[a]-(c.Y[b]-c.Y[a])*(i-a)/(b-a)));return m;};
 c.o=0;if(c.src==='v19'||c.src==='med')while(c.o<2&&c.o<n-1&&Math.round(c.S[c.o])%4!==0)c.o++;
 c.G=[];for(let a=0,b=0;a<n-1;a=b){b=Math.min(n-1,a===0&&c.o?c.o:a+4);const m=(a+b)>>1;c.G.push({a,b,x:(X[a]+X[b])/2,y:c.Y[m],z:(Z[a]+Z[b])/2,e4:E(a,b),e2:Math.max(E(a,Math.min(b,a+2)),b>a+2?E(a+2,b):0)});}
 out.push(c);}
// 高速公路、橋是每 1 m 一節 → 直的地方併成 2 m（里程是偶數的留著）
function rl19Thin(c){if(c.src!=='med'&&c.src!=='br'&&c.src!=='g23')return;const K=[];for(let i=0;i<c.n;i++)if(!i||i===c.n-1||Math.round(c.S[i])%2===0)K.push(i);for(const k of['X','Y','Z','S'])c[k]=K.map(i=>c[k][i]);c.n=K.length;}
function rl19Build(lv){const t0=performance.now();rl19Free();RL19.w=world;const st=rl19Style(lv),snow=rl19Snow(lv),M=new Map(),hide=[];
 world.traverse(o=>{if(!o.isMesh||!o.geometry||!o.material||Array.isArray(o.material))return;const m=o.material,gp=o.geometry.parameters;
  if(!o.isInstancedMesh){if(o.visible&&(m===MAT.railD||(m.userData&&m.userData.f24rail)||m===G23_MAT.railD)&&!o.geometry.index)rl19Read(o,M),hide.push(o);return;}
  if(o.geometry.type!=='BoxGeometry'||!gp)return;const k=gp.width+'|'+gp.height+'|'+gp.depth;if(m===MAT.pole&&k==='0.1|0.95|0.12'||m===MAT.rail&&(k==='0.1|1.3|0.1'||k==='0.08|1.12|0.08')||m===G23_MAT.rail&&k==='0.1|0.8|0.1')hide.push(o);});
 const out=[];let c=null,hint=0,lx=1e9,lz=1e9;
 const gap=!lv.v19||r16gRoute(lv)?null:R16.w===world?R16.gaps:R16.preW===world?R16.pre:null;
 for(const q of M.values()){const join=c&&(q.ax-lx)*(q.ax-lx)+(q.az-lz)*(q.az-lz)<.0025&&c.src===q.f;if(!join)hint=rl19Near(q.ax,q.az);const l=locate(q.ax,q.az,hint),e=locate(q.bx,q.bz,l.i);hint=e.i;const sd=l.d<0?-1:1,sm=(l.s+e.s)/2;
  // 郊外店家的入口（碰撞是開的）：路線關的舊網格已經收掉那幾節；夏天無限路的護欄比入口早畫，舊網格還橫在那裡（1.8.1 就有）→ 新的不畫
  if(gap&&q.f==='v19'&&gap.some(g=>g.sd===sd&&!g.urb&&Math.round(l.s)<g.c[1]-1e-6&&Math.round(l.s)+2>g.c[0]+1e-6)){if(c){rl19Thin(c);rl19Done(c,out);c=null;}continue;}
  const Y=st(q.f,sm,sd),t=Y[0],k=Y[1];
  if(!join||c.t!==t||c.k!==k){const mid=join;if(c){if(mid)c.e1=0;rl19Thin(c);rl19Done(c,out);}c=rl19Chain(q.f,t,k,snow);c.side=sd;if(mid)c.e0=0;rl19Push(c,q.ax,q.ya,q.az,l.s);}rl19Push(c,q.bx,q.yb,q.bz,e.s);lx=q.bx;lz=q.bz;}
 if(c){rl19Thin(c);rl19Done(c,out);}
 // 市區欄杆（f24Pipes 記下來的）、匝道護欄（fkRail 記下來的）
 c=null;const px=[];for(let i=0;i<RL19.pend.length;i++){const q=RL19.pend[i];if(q.w!==world)continue;if(q.k==='pipe'){if(q.sd<0&&lv.hw&&gameHwK(lv,q.s)>.05){if(c)rl19Done(c,out);c=null;continue;}   // 高速公路的中央沒有人行道欄杆（富士、沖繩：那裡已經有中央護欄，欄杆本身也沒有碰撞）
   if(r16gPreOk(lv)&&r16gCut(q.s,2.4,q.sd,true)||(R16.preW===world&&R16.pre.length&&r16gCut(q.s,2.4,q.sd,true))){if(c)rl19Done(c,out);c=null;continue;}
   const nx=RL19.pend[i+1],ie=nx&&nx.A===q.A?nx.i:q.A.length;for(let j=q.i;j<ie;j+=9)px.push(q.A[j],q.A[j+1],q.A[j+2]);
   const p=posAt(q.s,q.sd*4.2),e=posAt(q.s+2.4,q.sd*4.2),yb=pts[clamp(Math.round(q.s+2.4),0,pts.length-1)].y+.18;if(!c||c.sd!==q.sd||Math.abs(c.s1-q.s)>.01){if(c)rl19Done(c,out);const Y=st('pipe',q.s,q.sd);c=rl19Chain('pipe',Y[0],Y[1],snow);c.sd=c.side=q.sd;rl19Push(c,p.x,q.y,p.z,q.s);}c.s1=q.s+2.4;rl19Push(c,e.x,yb,e.z,q.s+2.4);}}
 if(c){rl19Done(c,out);c=null;}
 if(px.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(px,3));g.computeBoundingSphere();const m=new THREE.Mesh(g,MAT.concrete);m.name='rail19px';m.layers.mask=0;m.userData={g8:true,rail19:2};world.add(m);}   // 只給碰撞掃描看，不畫
 for(const q of RL19.pend){if(q.w!==world||q.k!=='fk')continue;const Y=st('fk',0,1),c=rl19Chain('fk',Y[0],Y[1],snow);let u=0;const P=q.P;for(let i=0;i<P.length;i++){if(i){const dx=P[i][0]-P[i-1][0],dz=P[i][1]-P[i-1][1],l=Math.hypot(dx,dz);if(l<1e-3)continue;const m=Math.max(1,Math.round(l/2));for(let j=1;j<m;j++)rl19Push(c,P[i-1][0]+dx*j/m,q.y,P[i-1][1]+dz*j/m,u+l*j/m);u+=l;}rl19Push(c,P[i][0],q.y,P[i][1],u);}
  // 哪一邊是車道：中間那一段往兩邊各探 0.8 m，看哪邊在岔路或主線上
  if(c.n>1){const i=c.n>>1,dx=c.X[i]-c.X[i-1],dz=c.Z[i]-c.Z[i-1],l=Math.hypot(dx,dz)||1,x=(c.X[i]+c.X[i-1])/2,z=(c.Z[i]+c.Z[i-1])/2,on=(a,b)=>{try{for(const f of FK.B)if(fkInB(f,a,b))return true;}catch(e){}const w=locate(a,b,rl19Near(a,b));return Math.abs(w.d)<BANK&&w.s>0&&w.s<totalLen;};c.side=on(x+dz/l*.8,z-dx/l*.8)?-1:1;}
  rl19Done(c,out);}
 for(const q of(lv.rail19&&lv.rail19.extra)||[]){const c=rl19Chain('extra',q.t||'w',q.k||'white',q.snow!=null?q.snow:snow);c.side=q.side||1;const dn=v=>typeof q.d==='function'?q.d(v):q.d;for(let s=q.s0;;s=Math.min(s+2,q.s1)){const p=posAt(s,dn(s));let y=p.y;try{y=q.y!=null?p.y+q.y:visTerrYsafe(s,dn(s));}catch(e){}rl19Push(c,p.x,y,p.z,s);if(s>=q.s1)break;}rl19Done(c,out);}
 for(const a of out)for(const b of out)if(a!==b&&a.src===b.src&&a.src!=='fk'&&Math.hypot(a.X[a.n-1]-b.X[0],a.Z[a.n-1]-b.Z[0])<.06){a.e1=0;b.e0=0;}   // 兩段接在一起（高速公路頭尾的漸變段）：中間不是端部，不捲起來
 for(const c of out)rl19Posts(c,lv);rl19Delin(out);RL19.ch=out;for(const o of hide)o.layers.mask=0;RL19.old=hide;world.traverse(o=>{if(o.isMesh&&o.name==='fkRail')o.layers.mask=0;});RL19.pend=RL19.pend.filter(q=>q.w===world);
 if(out.length){rl19Mesh();RL19.bv=-1;}RL19.ms=+(performance.now()-t0).toFixed(1);}
// 柱子的位置：跟原本一樣每 4 m（橋 2 m、人行道欄杆每節、木樁 2 m），頭尾也有
function rl19Posts(c,lv){const n=c.n,ev=c.t==='f'||c.t==='b'||c.t==='t';let k=0;for(let i=0;i<n;i++){const e=i===0&&c.e0||i===n-1&&c.e1;let p=ev;if(!ev){if(c.src==='fk'||c.src==='extra')p=i%2===0;else if(c.src==='g23')p=true;else p=Math.round(c.S[i])%4===0;}if(e)p=true;
   if(p&&!ev&&!e&&(i===1&&c.e0||i===n-2&&c.e1))p=false;   // 離端部不到 4 m：端部那一根就好
   c.post[i]=p?1:0;}
 // 反光片：彎道密、直線疏（跟原本的反光柱同樣的間隔）
 if(c.t==='f'||c.t==='t'||c.src==='g23')return;let u=-1e9;const curv=i=>{const a=Math.max(0,i-3),b=Math.min(n-1,i+3);let h=Math.abs(Math.atan2(c.NX[a]*c.NZ[b]-c.NZ[a]*c.NX[b],c.NX[a]*c.NX[b]+c.NZ[a]*c.NZ[b]));return h/Math.max(1,c.U[b]-c.U[a]);};
 for(let i=0;i<n;i++){if(!c.post[i]||i===n-1)continue;const cv=curv(i),step=c.src==='med'?24:cv>1/110?3.4:cv>1/300?7.4:cv>1/900?15:23;if(c.U[i]-u>=step){c.rf[i]=c.side>0?1:2;u=c.U[i];}}}
// 原本另外插在路邊的反光柱（[VIS] v22）：旁邊有護欄的地方，日本是裝在護欄支柱上 → 有新護欄的那幾根收掉，其他地方照舊
function rl19Delin(out){RL19.dl=[];if(!RL19.refl||!out.length)return;const A=V22.post,B=V22.refl;if(!A||!B||A.parent!==world)return;const G=new Map(),k=(x,z)=>Math.floor(x/6)*65536+Math.floor(z/6);for(const c of out)if(c.src==='v19')for(let i=0;i<c.n;i++){const q=k(c.X[i],c.Z[i]);if(!G.has(q))G.set(q,[]);G.get(q).push(c.X[i],c.Z[i]);}
 const hit=(x,z)=>{const a=Math.floor(x/6),b=Math.floor(z/6);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const q=G.get((a+i)*65536+b+j);if(q)for(let e=0;e<q.length;e+=2)if((q[e]-x)*(q[e]-x)+(q[e+1]-z)*(q[e+1]-z)<2.2)return true;}return false;};const a=A.instanceMatrix.array,w=VIS2.win.find(v=>v.o===A),M=w?w.MS:a,n=w?w.n:A.instanceMatrix.count;let h=0;
 for(let i=0;i<n;i++){const j=i*16,x=M[j+12],z=M[j+14];if(x===0&&z===0||M[j]===0&&M[j+5]===0||hit(x,z))continue;let l=locate(x,z,h);if(Math.abs(l.d)>9)l=locate(x,z,rl19Near(x,z));h=l.i;RL19.dl.push({x,y:M[j+13],z,h:l.h,sd:l.d<0?-1:1});}
 A.layers.mask=0;B.layers.mask=0;}
/* ---------- 斷面 ---------- */
// W：[離板面多深, 從上緣往下多少]（公尺）；高 35 公分、深 8.3 公分。N＝14 面、L＝6 面（同樣的頂點挑幾個）
const RL19_W=(()=>{const h=[[.072,0],[.066,.018],[.013,.055],[.001,.075],[.002,.1],[.018,.122],[.074,.156],[.083,.175]],P=h.concat(h.slice(0,7).reverse().map(([d,y])=>[d,.35-y])),n=P.length,L=[0];for(let i=1;i<n;i++)L.push(L[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
 const N=P.map((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(n-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);return[-dy/l,-dx/l];});   // 法線（往路的方向為負、往上為正）
 // 凹進去的地方、下緣背光：頂點顏色先壓暗一點
 const ao=P.map(([d,y],i)=>(.98-.3*Math.pow(d/.083,1.4))*(i>11?.86:1)*(i===0||i===1?1.12:1));const mk=I=>({n:I.length,d:I.map(i=>P[i][0]),y:I.map(i=>P[i][1]),v:I.map(i=>L[i]/L[n-1]),nx:I.map(i=>N[i][0]),ny:I.map(i=>N[i][1]),a:I.map(i=>ao[i])});
 const F={n:2,d:[.03,.03],y:[0,.35],v:[0,1],nx:[-1,-1],ny:[.12,.12],a:[.8,.8]};return[mk(P.map((_,i)=>i)),mk([0,3,4,7,10,11,14]),F];})();
const RL19_TOP=.92,RL19_PD=.21;   // 護欄板上緣高（跟原本一樣）、支柱中心在板面後面 21 公分（板 8.3＋間隔塊 7＋柱半徑 5.7）
const RL19_YP=[.89,.7,.51],RL19_YF=[.82,.58,.34],RL19_YC=[.9,.79,.68,.57,.46],RL19_YT=[1.02,.7,.38],RL19_YB=[[1.06,.06,.06],[.76,.045,.045],[.48,.045,.045]],RL19_BO=[[-.107,.175],[-.107,.36],[-.107,.64],[-.107,.825],[.107,.175],[.107,.36],[.107,.64],[.107,.825],[0,.5]];   // 鋼管、欄杆、鋼索、鐵線、橋欄杆的高度；螺栓位置
const RL19_MG={p:200,f:180,c:120,b:200},RL19_M1={p:[.7,.09,.03],f:[.6,.068,0],c:[.68,.0475,.009],b:[.8,.15,.05]};   // 多遠併成一條；併起來的高度、半徑、離線多遠
let rl9v=0,rl9i=0,rl9l=0,rl9h=null;   // rl9h＝這一段附近的撞擊
const rl9e=new Float32Array(3);
/* ---------- 撞擊：位置照 [VIS] v24 的 f24RailHit 同一條公式（撞斷＝兩片甩開、撞凹＝三角形的凹），套在新的外形上 ---------- */
function rl19Bend(x,y,z,left){for(const h of rl9h){const dx=x-h.x,dz=z-h.z,a=dx*h.tx+dz*h.tz,l=dx*h.nx+dz*h.nz;if(Math.abs(l)>1.8||a<h.a0-.05||a>h.a1+.05)continue;let o=0,dn=0,sh=0;
  if(h.brk){if(left(h)){const u=clamp(a-h.a0,0,h.jt-h.a0);o=Math.sin(h.L)*u;sh=u*(1-Math.cos(h.L));dn=.12*u/Math.max(.5,h.jt-h.a0)*h.imp;}else{const u=clamp(h.a1-a,0,h.a1-h.jt);o=Math.sin(h.R)*u;sh=-u*(1-Math.cos(h.R));dn=(.35+.25*Math.sin(a*7.1))*u/Math.max(.5,h.a1-h.jt)*h.imp;}}
  else{const k=Math.max(0,1-Math.abs(a)/Math.max(h.a1,.5));o=h.dep*k*(k>.6?1:.88);dn=(.05+.1*h.imp)*k;}
  x+=h.nx*o+h.tx*sh;z+=h.nz*o+h.tz*sh;y-=dn;}rl9e[0]=x;rl9e[1]=y;rl9e[2]=z;}
// 這一點離撞擊中心多近（0～1）：決定用哪一排貼圖、斷面壓扁多少
function rl9C(c,a,b){if(!rl9h)return false;rl19At(c,(a+b)/2);for(const h of rl9h){const q=(rl9P[0]-h.x)*h.tx+(rl9P[2]-h.z)*h.tz;if(q>h.a0-1.2&&q<h.a1+1.2)return true;}return false;}
function rl19Hurt(x,z){let m=0;if(rl9h)for(const h of rl9h){const dx=x-h.x,dz=z-h.z,a=Math.abs(dx*h.tx+dz*h.tz),l=dx*h.nx+dz*h.nz;if(Math.abs(l)<1.8)m=Math.max(m,h.brk?1-a/4.2:(1-a/Math.max(h.a1,.6))*(.5+.6*h.imp));}return m;}
/* ---------- 小零件（x,y,z 世界；法線 −1～1；k＝光澤 0～.8、1＝反光片） ---------- */
function rl9V(x,y,z,nx,ny,nz,c,q,k,u,v){const B=RL19_B,i=rl9v++;if(i>=RL19_VN){rl9v=RL19_VN-1;return RL19_VN-1;}const p=i*3,n=i*4,t=i*2;B.P[p]=x;B.P[p+1]=y;B.P[p+2]=z;B.N[n]=nx*127;B.N[n+1]=ny*127;B.N[n+2]=nz*127;B.C[n]=Math.min(255,Math.sqrt(c[0]*q)*255);B.C[n+1]=Math.min(255,Math.sqrt(c[1]*q)*255);B.C[n+2]=Math.min(255,Math.sqrt(c[2]*q)*255);B.C[n+3]=k*255;B.T[t]=u;B.T[t+1]=v;return i;}
// 三角形：照頂點法線決定哪一面是正面
function rl9T(a,b,c){const B=RL19_B,P=B.P,N=B.N;if(rl9i+3>B.I.length||c>=RL19_VN-1)return;const A=a*3,D=b*3,E=c*3,ux=P[D]-P[A],uy=P[D+1]-P[A+1],uz=P[D+2]-P[A+2],vx=P[E]-P[A],vy=P[E+1]-P[A+1],vz=P[E+2]-P[A+2],n=a*4,m=c*4,f=(uy*vz-uz*vy)*(N[n]+N[m])+(uz*vx-ux*vz)*(N[n+1]+N[m+1])+(ux*vy-uy*vx)*(N[n+2]+N[m+2]);B.I[rl9i++]=a;if(f>=0){B.I[rl9i++]=b;B.I[rl9i++]=c;}else{B.I[rl9i++]=c;B.I[rl9i++]=b;}}
function rl9Q(a,b,c,d){rl9T(a,b,c);rl9T(b,d,c);}   // a b 一排、c d 另一排
function rl9Cell(k,u,v){const c=RL19_C[k];return[c[0]+(c[2]-c[0])*u,c[1]+(c[3]-c[1])*v];}
// n 邊形的角度表；多邊形比圓瘦一點 → 半徑補回來，換邊數的時候粗細不會變
const rl9Ct={};function rl9Cs(n){let t=rl9Ct[n];if(!t){t=rl9Ct[n]={c:new Float32Array(n+1),s:new Float32Array(n+1),k:Math.PI/(n*Math.sin(Math.PI/n))};for(let i=0;i<=n;i++){t.c[i]=Math.cos(i/n*Math.PI*2);t.s[i]=Math.sin(i/n*Math.PI*2);}}return t;}
// 圓柱（直立，底 y0、頂 y1）：n 邊；lean＝往外倒的角度（撞到）
function rl19Post(x,y0,y1,z,r,n,S,q,cap,nx,nz,lean,rot,cell){r*=rl9Cs(n).k;const sn=Math.sin(lean||0),cs=Math.cos(lean||0),b=rl9v,H=y1-y0,C=RL19_C[cell||'post'],g=S.g*.75;for(let e=0;e<2;e++)for(let i=0;i<=n;i++){const a=(i+(rot||0))/n*Math.PI*2,ca=Math.cos(a),sa=Math.sin(a),h=e?H:0,o=h*sn;rl9V(x+ca*r+nx*o,y0+h*cs,z+sa*r+nz*o,ca,.05,sa,S.c,q*(e?1:.8),g,C[0]+(C[2]-C[0])*i/n,e?C[1]:C[3]);}
 for(let i=0;i<n;i++)rl9Q(b+i,b+i+1,b+n+1+i,b+n+2+i);
 if(cap){const o=H*sn,t=rl9V(x+nx*(H+.02)*sn,y0+(H+.018)*cs,z+nz*(H+.02)*sn,0,1,0,S.c,q,g,RL19_C.flat[0]+.01,RL19_C.flat[1]-.01),f=rl9v;for(let i=0;i<=n;i++){const a=(i+(rot||0))/n*Math.PI*2,ca=Math.cos(a),sa=Math.sin(a);rl9V(x+ca*r+nx*o,y0+H*cs,z+sa*r+nz*o,ca*.5,.85,sa*.5,S.c,q*.96,g,RL19_C.flat[0]+.02,RL19_C.flat[1]-.02);}for(let i=0;i<n;i++)rl9T(t,f+i,f+i+1);}}
// 盒子：中心、沿路半長、離路半厚、高；nx,nz＝往路外
function rl19Box(x,y0,y1,z,hl,hw,nx,nz,S,q,top,cell){const tx=-nz,tz=nx,C=RL19_C[cell||'flat'],um=(C[0]+C[2])/2,g=S.g*.7;for(let k=0;k<4;k++){const m=k&1?-1:1,L=k<2,a=(L?tx:nx)*m,b=(L?tz:nz)*m,o=L?hl:hw,c=L?nx:tx,d=L?nz:tz,w=L?hw:hl,f=rl9v;for(let e=0;e<2;e++)for(let s=-1;s<2;s+=2)rl9V(x+a*o+c*w*s,e?y1:y0,z+b*o+d*w*s,a,0,b,S.c,q*(e?1:.78),g,um+s*(C[2]-C[0])*.4,e?C[1]-.004:C[3]+.004);rl9Q(f,f+1,f+2,f+3);}
 if(top){const f=rl9v;for(let e=-1;e<2;e+=2)for(let s=-1;s<2;s+=2)rl9V(x+tx*hl*e+nx*hw*s,y1,z+tz*hl*e+nz*hw*s,0,1,0,S.c,q,g,um+s*.01,C[1]-.01);rl9Q(f,f+1,f+2,f+3);}}
// 反光片：圓的（遠了最少一個像素，變大多少就暗多少）；dir＝面向哪邊
function rl19Disc(x,y,z,tx,tz,r,col,d,f){const rn=Math.max(r,(RL19.nt?2.2:1)*d/f),q=RL19.nt?1:Math.min(1,Math.max(r*r/(rn*rn),.3)),n=d<30?10:6,L=RL19_C.lens,um=(L[0]+L[2])/2,vm=(L[1]+L[3])/2,ur=(L[2]-L[0])*.45,vr=(L[1]-L[3])*.45,lx=tz,lz=-tx,o=rl9V(x,y,z,tx,0,tz,col,q,1,um,vm),b=rl9v;for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,c=Math.cos(a),s=Math.sin(a);rl9V(x+lx*c*rn,y+s*rn,z+lz*c*rn,tx,0,tz,col,q,1,um+c*ur,vm+s*vr);}for(let i=0;i<n;i++)rl9T(o,b+i,b+i+1);}
const RL19_WHT=[.95,.95,.92],RL19_ORG=[1,.36,.03];
// 線（鋼索、遠處的鋼管、鐵線）
function rl19Line(ax,ay,az,bx,by,bz,r,c,q,nx,nz){const B=RL19_B;if(rl9l+4>RL19_LN)return;for(let v=0;v<4;v++){const e=v>>1,i=rl9l++,p=i*3;B.LP[p]=e?bx:ax;B.LP[p+1]=e?by:ay;B.LP[p+2]=e?bz:az;B.LO[p]=e?ax:bx;B.LO[p+1]=e?ay:by;B.LO[p+2]=e?az:bz;B.LR[i*2]=r;B.LR[i*2+1]=(v&1?1:-1)*(e?-1:1);B.LN[i*4]=-nx*92;B.LN[i*4+1]=84;B.LN[i*4+2]=-nz*92;for(let k=0;k<3;k++)B.LC[i*4+k]=Math.min(255,Math.sqrt(c[k]*q)*255);B.LC[i*4+3]=255;}}
function rl19Halo(x,y,z,tx,tz,r,c){const B=RL19_B;if(rl9l+4>RL19_LN)return;for(let v=0;v<4;v++){const i=rl9l++,p=i*3;B.LP[p]=x;B.LP[p+1]=y;B.LP[p+2]=z;B.LO[p]=tx;B.LO[p+1]=0;B.LO[p+2]=tz;B.LR[i*2]=r;B.LR[i*2+1]=(v&1?1:-1)*(v>>1?12:10);for(let k=0;k<3;k++)B.LC[i*4+k]=Math.sqrt(c[k])*255;B.LC[i*4+3]=255;}}
function rl19Foot(x,y,z,tx,tz,a,b,k){const B=RL19_B;if(rl9l+4>RL19_LN)return;for(let v=0;v<4;v++){const i=rl9l++,p=i*3,u=(v&1?1:-1),w=(v>>1?1:-1);B.LP[p]=x+tx*a*u+tz*b*w;B.LP[p+1]=y;B.LP[p+2]=z+tz*a*u-tx*b*w;B.LO[p]=0;B.LO[p+1]=1;B.LO[p+2]=0;B.LR[i*2]=k;B.LR[i*2+1]=u*(v>>1?4:3);B.LC[i*4+3]=255;}}
/* ---------- 一節護欄板：節點 a→b（可以是小數），d0＝板面離原本的線多遠、sg＝1 朝路、−1 朝外 ---------- */
const rl9P=[0,0,0,0,0];
function rl19At(c,t){const i=Math.min(c.n-2,Math.max(0,Math.floor(t))),f=t-i,X=c.X,Z=c.Z;rl9P[0]=X[i]+(X[i+1]-X[i])*f;rl9P[1]=c.Y[i]+(c.Y[i+1]-c.Y[i])*f;rl9P[2]=Z[i]+(Z[i+1]-Z[i])*f;let nx=c.NX[i]+(c.NX[i+1]-c.NX[i])*f,nz=c.NZ[i]+(c.NZ[i+1]-c.NZ[i])*f;const l=Math.hypot(nx,nz)||1;rl9P[3]=nx/l;rl9P[4]=nz/l;}
const rl9K=[0,0,0];
function rl19Ring(c,t,F,d0,sg,S,q,u,V,flat,left){const K=left?rl9K:S.c;if(left){const Zn=RL19_SKIN.zinc.c,m=V===RL19_V[2]?.5*Math.min(1,flat*1.6+.2):0;for(let i=0;i<3;i++)rl9K[i]=S.c[i]+(Zn[i]*.8-S.c[i])*m;}rl19At(c,t);let x=rl9P[0],y=rl9P[1],z=rl9P[2];const nx=rl9P[3],nz=rl9P[4],b=rl9v;for(let i=0;i<F.n;i++){const d=d0+sg*(F.d[i]*(1-flat)+.05*flat),px=x+nx*d,pz=z+nz*d,py=y+RL19_TOP-F.y[i];let X=px,Y=py,Z=pz;if(left){rl19Bend(px,py,pz,left);X=rl9e[0];Y=rl9e[1];Z=rl9e[2];}
  rl9V(X,Y,Z,nx*F.nx[i]*sg,F.ny[i],nz*F.nx[i]*sg,K,q*F.a[i],S.g*.8,u,V[0]+(V[1]-V[0])*F.v[i]);}return b;}
function rl19Strip(a,b,n){for(let i=0;i<n-1;i++)rl9Q(a+i,a+i+1,b+i,b+i+1);}
const rl9rn=(c,i)=>{const h=Math.sin((c.S[0]*7.13+i*12.9898+c.side*3.7))*43758.5453;return h-Math.floor(h);};   // 每一片固定的亂數
// 一片 4 m＝兩節：u 從柱子到柱子 0～1；每一片深淺不太一樣，偶爾一片比較舊
function rl19Pan(c,i){const k=Math.floor((i-c.o)/2),r=rl9rn(c,k);return{q:.93+.12*r,V:RL19_V[rl9rn(c,k+77)<RL19_SKIN[c.k].w?1:0]};}
function rl19Beam(c,g,lod,step,d0,sg,S){const F=RL19_W[lod],sq=lod===2?.93:1;let a=g.a,b0=-1;while(a<g.b){const b=Math.min(g.b,a+step),pn=rl19Pan(c,a);const u0=((a-c.o)&1)/2,u1=u0+(b-a)/2;   // 一片＝支柱到支柱（兩節），接縫剛好在支柱上
  let t0=a,t1=b;const cl=lod===0;if(cl&&a===0&&c.e0)t0=Math.min(.5,.12/Math.max(.5,c.U[1]-c.U[0]));if(cl&&b===c.n-1&&c.e1)t1=b-Math.min(.5,.12/Math.max(.5,c.U[b]-c.U[b-1]));
  if(rl9C(c,a,b)){const K=8*(b-a);let p=-1;for(let j=0;j<=K;j++){const t=t0+(t1-t0)*j/K;for(let side=0;side<2;side++){if(!side&&j===0||side&&j===K)continue;const tm=t0+(t1-t0)*(j+(side?.5:-.5))/K;rl19At(c,tm);const mx=rl9P[0],mz=rl9P[2],hu=rl19Hurt(mx,mz),V=hu>.18?RL19_V[2]:pn.V,lf=h=>((mx-h.x)*h.tx+(mz-h.z)*h.tz)<h.jt;
      rl19At(c,t);const fl=clamp(rl19Hurt(rl9P[0],rl9P[2])*1.15,0,.85),r=rl19Ring(c,t,F,d0,sg,S,pn.q*(1-.12*hu),u0+(u1-u0)*(t-a)/(b-a),V,fl,lf);if(!side)rl19Strip(p,r,F.n);p=r;}}}
  else{const r0=rl19Ring(c,t0,F,d0,sg,S,pn.q*sq,u0+(u1-u0)*(t0-a)/(b-a),pn.V,0),r1=rl19Ring(c,t1,F,d0,sg,S,pn.q*sq,u0+(u1-u0)*(t1-a)/(b-a),pn.V,0);rl19Strip(r0,r1,F.n);
   // 端部：往後捲半圈（捲袖）
   if(cl)for(const[on,t,dr]of[[a===0&&c.e0,t0,-1],[b===c.n-1&&c.e1,t1,1]]){if(!on)continue;rl19At(c,t);const nx=rl9P[3],nz=rl9P[4],tx=-nz*c.side*dr,tz=nx*c.side*dr;let p=dr<0?r0:r1;for(let j=1;j<=5;j++){const an=j/5*2.7,so=.11*Math.sin(an),sn=.11*(1-Math.cos(an))*sg;const k=rl9v;for(let i=0;i<F.n;i++){const dd=F.d[i]*(1-j/5*.75),ca=Math.cos(an),sa=Math.sin(an);rl9V(rl9P[0]+nx*(d0+sn)+tx*so+(nx*sg*ca-tx*sa)*dd,rl9P[1]+RL19_TOP-F.y[i],rl9P[2]+nz*(d0+sn)+tz*so+(nz*sg*ca-tz*sa)*dd,(nx*sg*ca-tx*sa)*F.nx[i],F.ny[i],(nz*sg*ca-tz*sa)*F.nx[i],S.c,F.a[i]*.95,S.g*.8,.3+j*.02,pn.V[0]+(pn.V[1]-pn.V[0])*F.v[i]);}rl19Strip(p,k,F.n);p=k;}}}
  a=b;}}
// 水平的圓管：節點 a→b，離線 dd、高 yy、半徑 r、n 邊
function rl19Tube(c,g,step,dd,yy,r,n,S,q,half){const C=RL19_C.pipe,T=rl9Cs(n);r*=T.k;let i0=0,i1=n;if(half&&!rl9h){rl19At(c,g.a);const e=camera.matrixWorld.elements;i0=(e[12]-rl9P[0])*rl9P[3]+(e[14]-rl9P[2])*rl9P[4]>0?-1:1;i1=i0+n/2;}const w=i1-i0;let a=g.a;while(a<g.b){const b=Math.min(g.b,a+step),cr=rl9C(c,a,b),K=cr?6*(b-a):1;let p=-1;for(let ju=0;ju<=K;ju++){for(let side=0;side<2;side++){if(!side&&ju===0||side&&ju===K)continue;const t=a+(b-a)*ju/K;let lf=null;if(cr){rl19At(c,a+(b-a)*(ju+(side?.5:-.5))/K);const mx=rl9P[0],mz=rl9P[2];lf=h=>((mx-h.x)*h.tx+(mz-h.z)*h.tz)<h.jt;}rl19At(c,t);const nx=rl9P[3],nz=rl9P[4],f=rl9v;
     for(let j=i0;j<=i1;j++){const i=(j+n)%n,ca=T.c[i],sa=T.s[i];let X=rl9P[0]+nx*(dd+ca*r),Y=rl9P[1]+yy+sa*r,Z=rl9P[2]+nz*(dd+ca*r);if(cr){rl19Bend(X,Y,Z,lf);X=rl9e[0];Y=rl9e[1];Z=rl9e[2];}rl9V(X,Y,Z,nx*ca,sa,nz*ca,S.c,q*(.86+.14*sa),S.g*.8,C[0]+(C[2]-C[0])*(ju&1),C[1]+(C[3]-C[1])*(.5-.5*sa));}
     if(!side)for(let i=0;i<w;i++)rl9Q(p+i,p+i+1,f+i,f+i+1);p=f;}}a=b;}}
function rl19LineG(c,g,step,dd,yy,r,S,q){let a=g.a;while(a<g.b){const b=Math.min(g.b,a+step),cr=rl9C(c,a,b),K=cr?6*(b-a):1;let x=0,y=0,z=0;for(let j=0;j<=K;j++){const t=a+(b-a)*j/K;for(let side=0;side<2;side++){if(!side&&j===0||side&&j===K)continue;let lf=null;if(cr){rl19At(c,a+(b-a)*(j+(side?.5:-.5))/K);const mx=rl9P[0],mz=rl9P[2];lf=h=>((mx-h.x)*h.tx+(mz-h.z)*h.tz)<h.jt;}rl19At(c,t);let X=rl9P[0]+rl9P[3]*dd,Y=rl9P[1]+yy,Z=rl9P[2]+rl9P[4]*dd;if(lf){rl19Bend(X,Y,Z,lf);X=rl9e[0];Y=rl9e[1];Z=rl9e[2];}
     if(!side)rl19Line(x,y,z,X,Y,Z,r,S.c,q,rl9P[3],rl9P[4]);x=X;y=Y;z=Z;}}a=b;}}
// 積雪：蓋在上緣的一條，高高低低
function rl19SnowG(c,g,step,dd,yy,w,lod){const S=RL19_SKIN.snow,C=RL19_C.snow;let a=g.a;const ring=t=>{rl19At(c,t);const h=.05+.05*rl9rn(c,Math.round(t*2)+500),nx=rl9P[3],nz=rl9P[4],b=rl9v,P=lod?[[-w,-.01],[0,h],[w,-.01]]:[[-w,-.015],[-w*.8,h*.6],[-w*.2,h],[w*.5,h*.85],[w,-.01]];for(const[d,y]of P){const l=Math.hypot(d/w,.8)||1;rl9V(rl9P[0]+nx*(dd+d),rl9P[1]+yy+y,rl9P[2]+nz*(dd+d),nx*d/w/l,.8/l,nz*d/w/l,S.c,1,0,C[0]+(C[2]-C[0])*(t%2)/2,C[1]+(C[3]-C[1])*(d/w*.5+.5));}return[b,P.length];};
 const st=lod?step:Math.min(step,1);while(a<g.b-1e-6){const b=Math.min(g.b,a+st),p=ring(a),q=ring(b);rl19Strip(p[0],q[0],p[1]);a=b;}}
/* ---------- 重排：照離鏡頭多遠決定每 8 m 用哪一種 ---------- */
// 畫面水平朝哪裡、左右張開多少（tm＝tan）。鏡頭太朝下時四個角會繞到背後，水平朝向也只剩捨入誤差（每格亂跳）→ top＝不看朝向
const RL19_VW={top:false,fx:0,fz:1,tm:1};
function rl19Look(cm){const e=cm.matrixWorld.elements,p=cm.projectionMatrix.elements,tx=1/p[0],ty=1/p[5],V=RL19_VW,l=Math.hypot(e[8],e[10]);let fx=0,fz=0,mn=-1,q=0;if(l>1e-3){fx=-e[8]/l;fz=-e[10]/l;mn=9;for(let k=0;k<4;k++){const a=k&1?tx:-tx,b=k&2?ty:-ty,x=e[0]*a+e[4]*b-e[8],z=e[2]*a+e[6]*b-e[10],f=x*fx+z*fz;mn=Math.min(mn,f);if(f>.05)q=Math.max(q,Math.abs(x*fz-z*fx)/f);}}
 V.top=mn<(V.top?.32:.25);if(!V.top){V.fx=fx;V.fz=fz;V.tm=Math.tan(Math.min(1.35,Math.atan(q)+.28));}return V;}
function rl19Fill(){const t0=performance.now(),e=camera.matrixWorld.elements,cx=e[12],cz=e[14],hq=hqLevel(),R0=hq>0?34:22,R1=150,FAR=hq>0?760:620,px=renderer.domElement.height*.5*camera.projectionMatrix.elements[5];
 const V=rl19Look(camera),fx=V.fx,fz=V.fz,tm=V.tm,top=V.top;RL19.fx=fx;RL19.fz=fz;RL19.pm=camera.projectionMatrix.elements[0];RL19.top=top;rl9v=rl9i=rl9l=0;RL19.nt=TOD.key==='night'||visHL.intensity>2;const D=(x,z)=>Math.hypot(x-cx,z-cz),hits=RL19.hits;
 const HL=!(hq>0)&&visHL.visible&&visHL.intensity>0,RS=Math.min(26,R0);for(let pass=0;pass<4;pass++){if(pass===3){RL19.vi=rl9i;RL19.vl=rl9l;}for(const c of RL19.ch){const S=RL19_SKIN[c.k]||RL19_SKIN.white,t=c.t,W=t==='w'||t==='w2',d0=c.src==='med'?-.05:0;
   for(const g of c.G){const d1=D(g.x,g.z),f=(g.x-cx)*fx+(g.z-cz)*fz,bh=!top&&d1>14&&!(f>-7&&Math.abs((g.x-cx)*fz-(g.z-cz)*fx)<(f+7)*tm+7),d=bh?Math.max(d1-4,R0+.5):d1-4;if(d>FAR||(bh?3:d<RS?0:d<R0?1:2)!==pass)continue;const lod=d<R0?0:d<R1?1:2,er=d*(hq>0?.0006:.001);
    rl9h=null;if(hits.length)for(const h of hits)if((g.x-h.x)*(g.x-h.x)+(g.z-h.z)*(g.z-h.z)<144)(rl9h||(rl9h=[])).push(h);   // 撞到的地方：多遠都切細，不然遠看少彎一截、靠近才變形
    // 車燈是照每一節的端點算亮度的：開著車燈時 90 m 內（車燈照得到的範圍）一律每 2 m 一節，不然重排時節的長短一變，整片護欄的亮度跟著跳（標準畫質 22 m 就換外形，剛好在車燈邊緣；高畫質 34 m 才換，本來就不跳，照舊）
    const step=rl9h||HL&&!bh&&d<90?1:lod===0?(g.e2<.006?2:1):g.e4<er?4:g.e2<er?2:1,lb=rl9h&&lod===2?1:lod;
    if(W){rl19Beam(c,g,lb,step,d0,1,S);if(t==='w2')rl19Beam(c,g,lb,step,d0+2*RL19_PD-.04,-1,S);if(c.sn&&lod<2&&!rl9h){rl19SnowG(c,g,step,d0+.05,RL19_TOP,.05,lod);if(t==='w2')rl19SnowG(c,g,step,d0+2*RL19_PD-.09,RL19_TOP,.05,lod);}}
    else if(d>RL19_MG[t]&&!rl9h){const m=RL19_M1[t];rl19LineG(c,g,step,m[2]+(t==='c'?d0:0),m[0],m[1],t==='c'?RL19_SKIN.rope:S,1);}
    else if(t==='p'){for(const y of RL19_YP){if(d<(hq>0?40:16))rl19Tube(c,g,step,.03+d0,y,.03,hq>0&&d<20?8:6,S,1,d>(hq>0?20:9)?1:0);else rl19LineG(c,g,step,.03,y,.03,S,1);}}
    else if(t==='f'){for(const y of RL19_YF){if(d<(hq>0?46:18))rl19Tube(c,g,step,0,y,y>.8?.026:.021,hq>0&&d<18?8:6,S,1,d>(hq>0?18:8)?1:0);else rl19LineG(c,g,step,0,y,y>.8?.026:.021,S,1);}}
    else if(t==='c'){for(const y of RL19_YC)rl19LineG(c,g,step,d0+.009,y,.0095,RL19_SKIN.rope,1);}
    else if(t==='t'){for(const y of RL19_YT)if(d<90)rl19LineG(c,g,step,0,y,.0035,RL19_SKIN.rope,.7);}
    else if(t==='b'){for(const[y,r,dd]of RL19_YB){if(d<110)rl19Tube(c,g,step,dd,y,r,d<20?8:d<R0?6:4,S,1,d>20?1:0);else rl19LineG(c,g,step,dd,y,r,S,1);}if(c.sn&&lod<2&&!rl9h)rl19SnowG(c,g,step,.06,1.115,.05,lod);}
    rl19Items(c,g,d,lod,S,d0,hq,px,cx,cz,bh);}}if(!pass){rl19Dl(cx,cz,hq,px);RL19.near=rl9i;}}
 const B=RL19_B,G=RL19.m.geometry,A=G.attributes,up=(a,n)=>{a.updateRange.offset=0;a.updateRange.count=Math.max(a.itemSize,n*a.itemSize);a.needsUpdate=true;};up(A.position,rl9v);up(A.normal,rl9v);up(A.rc,rl9v);up(A.uv,rl9v);up(G.index,rl9i);G.setDrawRange(0,rl9i);RL19.m.visible=rl9i>0;RL19.nv=rl9v;RL19.ni=rl9i;
 const g=RL19.ln.geometry,q=g.attributes;RL19.ln.visible=rl9l>0;if(rl9l){up(q.position,rl9l);up(q.wo,rl9l);up(q.wr,rl9l);up(q.rc,rl9l);up(q.normal,rl9l);g.setDrawRange(0,rl9l/4*6);}RL19.nl=rl9l;RL19.n++;RL19.fms=performance.now()-t0;}
// 柱子、間隔塊、螺栓、反光片
function rl19Items(c,g,d,lod,S,d0,hq,px,cx,cz,bh){const t=c.t,last=g.b===c.n-1,fade=t==='f'?100:t==='p'?hq>0?130:100:170;for(let i=g.a;i<=g.b;i++){if(i===g.b&&!last)break;if(!c.post[i]&&!c.rf[i])continue;const x=c.X[i],y=c.Y[i],z=c.Z[i],nx=c.NX[i],nz=c.NZ[i],dp=Math.hypot(x-cx,z-cz),dv=bh?Math.max(dp,45):dp;let lean=0,ox=0,oy=0;
  if(rl9h)for(const h of rl9h){const dx=x-h.x,dz=z-h.z,a=dx*h.tx+dz*h.tz;if(a<h.a0-.6||a>h.a1+.6)continue;if(h.brk){const mid=Math.abs(a-h.jt)<2.1;lean=mid?1.45:.45+.4*h.imp;ox=mid?.9:.2;oy=mid?-.4:0;}else if(Math.abs(a)<=2.2){lean=Math.max(lean,(.2+.4*h.imp)*(1-Math.abs(a)/2.4));}}
  const w=dp<fade-60?1:clamp((fade-dp)/60,0,1),nr=lod===0,D0=t==='f'?0:t==='b'?.13:t==='c'?d0+.17:t==='t'?.05:t==='p'?d0+.2:d0+RL19_PD,X=x+nx*(D0+ox),Z=z+nz*(D0+ox);
  if(c.post[i]&&RL19.foot&&dv<34&&t!=='b'&&!ox&&!c.sn)rl19Foot(X,y+(t==='f'?.015:c.src==='med'?.1:t==='t'?.02:.07),Z,nz,-nx,t==='f'?.13:.24,t==='f'?.13:.21,.5*clamp((34-dp)/12,0,1));
  if(c.post[i]&&w>0&&dp<fade){const q=.94+.1*rl9rn(c,i+31);
   if(t==='f')rl19Post(X,y-.12,y+.86,Z,.032*w,nr&&dv<26?8:!bh&&dv<(hq>0?60:36)?6:4,S,q,dv<34,nx,nz,lean,.5);   // 欄杆的管子、柱子分開換粗細，不要同一次換
   else if(t==='t')rl19Post(X,y-.15,y+1.12,Z,.05*w,nr?7:4,S,q*(.85+.3*rl9rn(c,i)),dv<40,nx,nz,0,.5);
   else if(t==='b'){if(lean)rl19Post(X,y+oy,y+1.0+oy,Z,.075,4,S,q*.95,true,nx,nz,lean,.5,'flat');else rl19Box(X,y+.05,y+1.0,Z,.05*w,.06,nx,nz,S,q*.95,false);if(nr){rl19Box(X,y+.03,y+.06,Z,.12,.1,nx,nz,S,q*.9,true);for(const yy of[.76,.48])rl19Box(x+nx*.08,y+yy-.03,y+yy+.03,z+nz*.08,.04,.03,nx,nz,S,q*.8,false);}}
   else{const top=t==='w'||t==='w2'?RL19_TOP-.015:t==='c'?.96:.93;rl19Post(X,y-(c.src==='med'||c.src==='fk'?0:.12)+oy,y+top+oy,Z,.057*w,nr?(hq>0&&dv<14?12:dv<26?8:6):4,S,q,dv<(hq>0?60:28),nx,nz,lean,.5);
    if(dv<24&&!rl9h){if(t==='w'||t==='w2'){for(const s of t==='w2'?[-1,1]:[-1]){rl19Box(X+nx*s*.092,y+RL19_TOP-.27,y+RL19_TOP-.08,Z+nz*s*.092,.045,.035,nx,nz,S,.72,true);}}
      else if(t==='p')for(const yy of RL19_YP)rl19Box(X-nx*.105,y+yy-.03,y+yy+.03,Z-nz*.105,.032,.055,nx,nz,S,.75,true);
      else if(t==='c'){rl19Box(X-nx*.1,y+.42,y+.94,Z-nz*.1,.032,.05,nx,nz,S,.8,true);if(dv<20)for(const yy of RL19_YC)rl19Box(X-nx*.157,y+yy-.016,y+yy+.016,Z-nz*.157,.022,.012,nx,nz,S,.7,true);}}
    // 螺栓頭（很近才有立體的；遠一點看貼圖）
    if(hq>0&&dv<13&&!rl9h&&(t==='w'||t==='w2')){const F=RL19_W[0],tx=-nz,tz=nx;for(const[s,v]of RL19_BO){const u=c.U[i]+s*c.side*-1;if((c.e0&&u<.2)||(c.e1&&u>c.U[c.n-1]-.2))continue;let k=0;while(k<F.n-2&&F.v[k+1]<v)k++;const f=(v-F.v[k])/(F.v[k+1]-F.v[k]),dd=d0+F.d[k]+(F.d[k+1]-F.d[k])*f,yy=F.y[k]+(F.y[k+1]-F.y[k])*f,bx=F.nx[k]+(F.nx[k+1]-F.nx[k])*f,by=F.ny[k]+(F.ny[k+1]-F.ny[k])*f,l=Math.hypot(bx,by)||1,Nx=nx*bx/l,Ny=by/l,Nz=nz*bx/l,r=s?.0165:.02,ex=-nx*by/l*-1,PX=x+nx*dd+tx*s,PY=y+RL19_TOP-yy,PZ=z+nz*dd+tz*s,Bx=nx*by/l,By=-bx/l,Bz=nz*by/l;
       const o=rl9V(PX+Nx*.013,PY+Ny*.013,PZ+Nz*.013,Nx,Ny,Nz,S.c,.95,S.g*.8,.8,.12),b=rl9v;for(let m=0;m<=6;m++){const an=m/6*6.2832,ca=Math.cos(an)*r,sa=Math.sin(an)*r;rl9V(PX+tx*ca+Bx*sa,PY+By*sa,PZ+tz*ca+Bz*sa,(Nx*.4+(tx*ca+Bx*sa)/r*.9),(Ny*.4+By*sa/r*.9),(Nz*.4+(tz*ca+Bz*sa)/r*.9),S.c,.62,S.g*.5,.8,.12);}for(let m=0;m<6;m++)rl9T(o,b+m,b+m+1);}}}
   // 柱頂的雪
   if(c.sn&&nr&&!lean&&t!=='t'){const yy=t==='b'?1.0:t==='f'?.86:t==='c'?.96:t==='p'?.93:.905,r=t==='f'?.04:.066,W=RL19_SKIN.snow,C=RL19_C.snow,o=rl9V(X,y+yy+.045,Z,0,1,0,W.c,1,0,C[0]+.02,C[1]-.05),b=rl9v;for(let e=0;e<2;e++)for(let m=0;m<=7;m++){const an=m/7*6.2832,ca=Math.cos(an),sa=Math.sin(an),q=e?r:r*.68;rl9V(X+ca*q,y+yy+(e?-.004:.034),Z+sa*q,ca*(e?.9:.5),e?.4:.85,sa*(e?.9:.5),W.c,1,0,C[0]+.02+ca*.01,C[1]-.05+sa*.02);}for(let m=0;m<7;m++){rl9T(o,b+m,b+m+1);rl9Q(b+m,b+m+1,b+8+m,b+9+m);}}}
  // 反光片：支柱頂上一根短桿＋圓片；兩面都有（對向看到的是另一個顏色）
  if(c.rf[i]&&RL19.refl&&dp<420&&!(lean>1)){let tx=-nz*c.side,tz=nx*c.side;const Xr=X,Zr=Z,yr=y+(t==='b'?1.22:t==='c'?1.07:1.03)+oy,rr=.05;if(nr){rl19Post(Xr,y+(t==='b'?.98:.88),yr-.03,Zr,.014,5,RL19_SKIN.dgray,.9,false,nx,nz,lean,0,'flat');}
   const fw=(cx-Xr)*tx+(cz-Zr)*tz,s=fw>0?1:-1,wh=(c.rf[i]===1)===(s<0);   // s<0＝從後面開過來的（順向）看到的那一面：左邊白、右邊橘
   const lx=nx*Math.sin(lean)*1,xx=Xr+lx,zz=Zr+nz*Math.sin(lean);rl19Disc(xx+tx*s*.016,yr,zz+tz*s*.016,tx*s,tz*s,rr,wh?RL19_WHT:RL19_ORG,dp,px);if(RL19.nt&&dp<260)rl19Halo(xx+tx*s*.03,yr,zz+tz*s*.03,tx*s,tz*s,.42,wh?RL19_WHT:RL19_ORG);
   if(dv<28){const q=rl9v,n=10,K=RL19_SKIN.plate;for(let e=0;e<2;e++)for(let m=0;m<=n;m++){const an=m/n*6.2832,ca=Math.cos(an),sa=Math.sin(an);rl9V(xx+tx*s*(e?.015:-.012)+tz*ca*.06,yr+sa*.06,zz+tz*s*(e?.015:-.012)-tx*ca*.06,tz*ca,sa,-tx*ca,K.c,1,.2,.8,.12);}for(let m=0;m<n;m++)rl9Q(q+m,q+m+1,q+n+1+m,q+n+2+m);const o=rl9V(xx+tx*s*.0145,yr,zz+tz*s*.0145,tx*s,0,tz*s,K.c,1.4,.2,.8,.12),b=rl9v;for(let m=0;m<=n;m++){const an=m/n*6.2832;rl9V(xx+tx*s*.0145+tz*Math.cos(an)*.06,yr+Math.sin(an)*.06,zz+tz*s*.0145-tx*Math.cos(an)*.06,tx*s,0,tz*s,K.c,1.4,.2,.8,.12);}for(let m=0;m<n;m++)rl9T(o,b+m,b+m+1);}}}}
// 沒有護欄的路邊：自己站著的反光柱（白色圓管＋圓的反光片）
function rl19Dl(cx,cz,hq,px){const W=RL19_SKIN.white;for(const q of RL19.dl){const dp=Math.hypot(q.x-cx,q.z-cz);if(dp>300)continue;const tx=Math.sin(q.h),tz=Math.cos(q.h),s=(cx-q.x)*tx+(cz-q.z)*tz>0?1:-1,wh=(q.sd>0)===(s<0),w=dp<100?1:clamp((160-dp)/60,0,1);if(w>0){rl19Post(q.x,q.y-.1,q.y+.98,q.z,.03*w,dp<26?8:4,W,1,dp<26,0,0,0,.5,'flat');}
  rl19Disc(q.x+tx*s*.034,q.y+.9,q.z+tz*s*.034,tx*s,tz*s,.05,wh?RL19_WHT:RL19_ORG,dp,px);if(RL19.nt&&dp<260)rl19Halo(q.x+tx*s*.05,q.y+.9,q.z+tz*s*.05,tx*s,tz*s,.42,wh?RL19_WHT:RL19_ORG);}}
/* ---------- 每一格：車燈、太陽；鏡頭走了 4 m 才重排 ---------- */
const rl9v3=new THREE.Vector3();
function rl19Frame(cm){const m=RL19.m;if(!m)return;const U=RL19.U,hq=hqLevel();renderer.getDrawingBufferSize(U.res.value);
 const e=cm.matrixWorld.elements,k=hq+'|'+renderer.domElement.height+'|'+(TOD.key==='night'),dx=e[12]-RL19.cx,dz=e[14]-RL19.cz,V=rl19Look(cm);if(V.top!==RL19.top||!V.top&&(V.fx*RL19.fx+V.fz*RL19.fz<.978||Math.abs(cm.projectionMatrix.elements[0]/RL19.pm-1)>.12)||RL19.bv!==RL19.ver||RL19.key!==k||dx*dx+dz*dz>16){RL19.bv=RL19.ver;RL19.key=k;RL19.cx=e[12];RL19.cz=e[14];rl19Fill();}
 const sh=RL19.shadow&&sun.castShadow;if(m.castShadow!==sh)m.castShadow=sh;
 const I=visHL.visible?visHL.intensity:0;U.hl.value.set(visHL.position.x,visHL.position.y,visHL.position.z,I>0?Math.min(1,.35+I/12):0);U.hd.value.copy(visHL.target.position).sub(visHL.position).normalize();
 U.hq.value=RL19.gloss&&hq>0?1:0;if(U.hq.value){U.up.value.set(0,1,0).transformDirection(cm.matrixWorldInverse);U.sd.value.copy(sun.position).sub(sun.target.position).normalize().transformDirection(cm.matrixWorldInverse);U.sc.value.copy(sun.color).multiplyScalar(sun.intensity);U.sky.value.copy(hemi.color).multiplyScalar(hemi.intensity);U.gnd.value.copy(hemi.groundColor).multiplyScalar(hemi.intensity*.6);}}
{const _p=scene.onBeforeRender;scene.onBeforeRender=function(r,sc,cm){if(_p)_p.apply(this,arguments);if(cm===camera&&RL19.m)try{rl19Frame(cm);}catch(e){rl19Log(e,'frame');RL19.m.visible=RL19.ln.visible=false;}};
 // 主鏡頭只送畫面裡（左右各多留 16 度）的那一段，畫面外的（省面的）排在後面，只有鏡子、車身倒影的鏡頭會畫；影子只送近的
 const _b=renderer.renderBufferDirect;renderer.renderBufferDirect=function(cm,sc,g,m,o,grp){if(o!==RL19.m&&o!==RL19.ln||!m)return _b.apply(this,arguments);const D=g.drawRange,n=D.count;if(m.isMeshDepthMaterial)D.count=RL19.near;else if(cm===camera)D.count=Math.min(n,o===RL19.m?RL19.vi:RL19.vl/4*6);if(!D.count){D.count=n;return;}try{return _b.apply(this,arguments);}finally{D.count=n;}};}
/* ---------- 撞擊：原本那份照算（碎片、車身刮痕、測試用的數字），同樣的參數記一份給新的 ---------- */
// 車身刮痕的大小不變（護欄只凹不斷時，1.8.1 一律用力道 .15：長約 1.6 m、濃度 .62）；變大的只有護欄自己的變形
let rl19Dent=false;{const _s=f24Scrape;f24Scrape=function(side,imp){return _s.call(this,side,rl19Dent?.15:imp);};}
{const _h=f24RailHit;f24RailHit=function(e){let dn=false;if(RL19.on&&e&&e.dent&&e.type!=='dent'){dn=true;e=Object.assign({},e,{type:'dent',impact:e.impactKmh!=null?e.impactKmh:e.impact*3.6});}const n0=F24.rail.n||0;let r;rl19Dent=dn;try{r=_h.call(this,e);}finally{rl19Dent=false;}try{if(RL19.m&&world&&L&&(F24.rail.n||0)>n0){const side=e.side>0?1:-1,kmh=e.impact!=null?+e.impact:20,s=+e.s||sim.s,brk=e.type==='break'||(e.type==null&&kmh>=25),imp=clamp(brk?(kmh-15)/30:(kmh-8)/20,.15,1),P=posAt(s,side*(e.d!=null?Math.abs(+e.d):4.4)),h=posAt(s,0).h;
    const q={x:P.x,z:P.z,tx:Math.sin(h),tz:Math.cos(h),nx:Math.cos(h)*side,nz:-Math.sin(h)*side,brk,imp,jt:Math.round(s/4)*4-s,a0:brk?(e.s0!=null?+e.s0-s:-5):-(1.6+2.4*imp),a1:brk?(e.s1!=null?+e.s1-s:5):(1.6+2.4*imp),L:brk?.35+.35*imp:0,R:brk?.7+.55*imp:0,dep:.16+.44*imp};RL19.hits.push(q);if(RL19.hits.length>24){const i=RL19.hits.findIndex(h=>!h.brk);if(i>=0)RL19.hits.splice(i,1);}RL19.ver++;   // 滿了先移掉最早「凹」的；撞斷的一直留著，因為那裡的碰撞也一直是開的
    let b=null,bd=16;for(const c of RL19.ch)for(const g of c.G){const d=(g.x-q.x)*(g.x-q.x)+(g.z-q.z)*(g.z-q.z);if(d<bd*4&&(!b||d<b.d))b={d,c};}if(b&&F24.rail.mR){const k=RL19_SKIN[b.c.k].c;F24.rail.mR.color.setRGB(k[0]*.9,k[1]*.9,k[2]*.9);}}}catch(x){rl19Log(x,'hit');}return r;};
 const _r=f24RailReset;f24RailReset=function(){const r=_r.apply(this,arguments);if(RL19.hits.length){RL19.hits.length=0;RL19.ver++;}return r;};}
/* ---------- 掛勾 ---------- */
// 市區欄杆原本畫在街景合併網格裡：改成只記位置（畫的時候一個一個柱子、三條管 → 記柱子那一次）
{const _p=f24Pipes;f24Pipes=function(lv){if(!RL19.on)return _p.apply(this,arguments);const cy=v21sCyl,qd=v21sQuad,A=[];let hint=0;v21sCyl=function(C,B,x,z,...r){const p=C.T([0,0,0]);let l=locate(p[0],p[2],hint);if(Math.abs(Math.abs(l.d)-4.2)>.3)l=locate(p[0],p[2],rl19Near(p[0],p[2]));hint=l.i;const s=6+Math.round((l.s-6)/2.4)*2.4;RL19.pend.push({k:'pipe',w:world,s,sd:l.d<0?-1:1,y:p[1],A,i:A.length});cy(C,A,x,z,...r);};v21sQuad=function(B,...r){qd(A,...r);};try{return _p.apply(this,arguments);}finally{v21sCyl=cy;v21sQuad=qd;}};}
{const _f=fkRail;fkRail=function(B,P,y){if(RL19.on&&world)RL19.pend.push({k:'fk',w:world,P:P.map(p=>[p[0],p[1]]),y});return _f.apply(this,arguments);};}
// 高速公路中央、橋上那些「浮在板子前面的方形反光貼」：新的護欄自己有反光片
// （縮成一點，不是不放：少一塊網格，全 App 共用的亂數就往前少走幾格，後面關卡的房子會換位置）
{const _q=stQuad;stQuad=function(B,a,b,c,d,col,Rg){if(RL19.on&&RL19.refl&&RL19.stR&&(Rg===ST_RG.refW||Rg===ST_RG.refO)&&Math.abs(c[1]-b[1]-.1)<1e-3&&Math.hypot(b[0]-a[0],b[2]-a[2])<.12)return _q.call(this,B,a,a,a,a,col,Rg);return _q.apply(this,arguments);};
 const _p=stPlan;stPlan=function(){const r=_p.apply(this,arguments);RL19.stR=!!(r&&r.rail);return r;};}
// 反光組（[1.9-REF]）烤街景時是掃 world 裡看得到的網格 → 烤的那一刻把舊護欄藏起來，換成照新護欄顏色、高度排的薄片，烤完拿掉（車身、濕路才不會映出舊的白板）
const RL19_BAKE={w:[[.57,.92]],w2:[[.57,.92]],p:[[.86,.92],[.67,.73],[.48,.54]],f:[[.79,.85],[.56,.6],[.32,.36]],c:[[.45,.47],[.67,.69],[.89,.91]],b:[[1,1.12],[.71,.81],[.43,.53]],t:[]};
function rl19BakeMesh(){const P=[],C=[];for(const c of RL19.ch){const k=RL19_SKIN[c.k]||RL19_SKIN.white,q=k.c,H=RL19_BAKE[c.t]||[];for(let i=0;i<c.n-1;i+=2){const j=Math.min(c.n-1,i+2);for(const[a,b]of H){const x=c.X[i],y=c.Y[i],z=c.Z[i],X=c.X[j],Y=c.Y[j],Z=c.Z[j];P.push(x,y+a,z,X,Y+a,Z,x,y+b,z,x,y+b,z,X,Y+a,Z,X,Y+b,Z);for(let v=0;v<6;v++)C.push(q[0]*.82,q[1]*.82,q[2]*.82);}}}
 if(!P.length)return null;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));const m=new THREE.Mesh(g,RL19.bmat||(RL19.bmat=new THREE.MeshLambertMaterial({vertexColors:true})));m.name='rail19bake';m.userData={g8:true};return m;}
if(typeof r19Bake==='function'){const _b=r19Bake;r19Bake=function(){if(!RL19.m||!RL19.old||RL19.w!==world)return _b.apply(this,arguments);const H=[];let m=null;for(const o of[...RL19.old,...world.children.filter(o=>o.name==='rail19px')])if(o.visible){o.visible=false;H.push(o);}world.traverse(o=>{if(o.name==='fkRail'&&o.visible){o.visible=false;H.push(o);}});
  try{m=rl19NR(rl19BakeMesh);if(m)world.add(m);RL19.baked=(RL19.baked||0)+1;return _b.apply(this,arguments);}finally{if(m){world.remove(m);m.geometry.dispose();}for(const o of H)o.visible=true;}};}
// 只給 m18WallSegs（一段一段的牆）掃的那份欄杆：原本是併在整塊街景裡、太大不會被當成一個盒子；分出來之後短的一段（12 m）會被登記成一整個看不見的盒子 → 掃大盒子的時候先藏起來
{const _n=n5StatBuild;n5StatBuild=function(){const q=world?world.children.filter(o=>o.name==='rail19px'):[];for(const o of q)o.visible=false;try{return _n.apply(this,arguments);}finally{for(const o of q)o.visible=true;}};}
{const _d=disposeWorld;disposeWorld=function(){try{if(G24R.list.length)g24RailReset();/* 新的世界護欄是好的（無限路換段）→ 撞斷的缺口也關回來，看得到＝撞得到 */rl19Free();}catch(e){rl19Log(e,'free');}return _d.apply(this,arguments);};}
queueMicrotask(()=>queueMicrotask(()=>queueMicrotask(()=>{const _b=buildWorld;buildWorld=function(lv){const r=_b.apply(this,arguments);if(RL19.on&&lv&&world)try{rl19NR(()=>rl19Build(lv));}catch(e){rl19Log(e,'build');}return r;};})));
window.__rail19={RL19,stat:()=>({on:RL19.on,ch:RL19.ch.length,nv:RL19.nv,tri:RL19.ni/3,vis:RL19.vi/3,near:RL19.near/3,line:RL19.nl/2,hits:RL19.hits.length,ms:RL19.ms,fill:+(RL19.fms||0).toFixed(2),fills:RL19.n,err:RL19.err,types:[...new Set(RL19.ch.map(c=>c.src+':'+c.t+':'+c.k))]})};if(window.__dojo)window.__dojo.rail19=window.__rail19;
/* ===== [1.9-RAIL] end ===== */
