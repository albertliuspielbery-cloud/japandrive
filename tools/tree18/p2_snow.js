/* ---------- 雪地關的樹：每一層枝葉上面積雪、下面和內側露出暗綠（使用者看輕井澤：「雪地都是綠樹也蠻怪的」） ----------
   原因：分層樹（VIS4）本來就有一點雪，可是高畫質的街景樹（輕井澤、札幌…的杉和落葉松）、八甲田的椴松用的是夏天那一套模型，整棵綠的。
   做法：全部在著色器裡（不加三角形、不加繪製次數、不加貼圖）。樹的模型加一個頂點屬性 wds＝這一點在「這一層枝葉」的高低：
     1～2＝一層裡從下緣到尖端（6～7＝遠景模型的，層數少，雪多給一點才跟近看一樣白）、3～4＝遠景整棵一個圓錐（畫的時候再分成幾層）、5＝葉片卡、負的＝枝葉的背面；＋10＝落葉松（冬天落葉，褐色細枝）、＋20＝二世谷樹林（原本的白色先換成暗綠）。沒標的（樹幹、別的樹）＝0，什麼都不改。
   雪量：每棵樹用自己的位置算（wdG 小＝多半整棵白，大＝有多有少），遠近、近景借樹、重玩都一樣。下雪的關最厚、陰天中等、晴天少一點；大約三分之一的樹雪少一些、多露一點暗綠（wdB；使用者核准時要的小調整）；八甲田照高度：山腳沒有，往上越來越多，最多到一塊一塊的殘雪。
   雪只是比較亮的漆色（0.8，比地上的雪暗），照樣吃光、霧、夜晚，不會自己發亮。落葉樹、白樺的枝條上緣也有一點雪；路邊的笹、竹叢調暗、上緣積雪。
   只有雪地關開（wdSnowOf）；別的關 wdK＝0，顏色跟原本一模一樣。 */
const WDS={on:true,K:{value:0},G:{value:.5},A:{value:1},N:{value:.13},B:{value:0},Y:{value:new THREE.Vector2(-1e6,-1e5)},lv:null,sn:0,mats:new Map()};   // mats：原本的著色器（測試比對「沒有雪的關一點都沒變」用）
const WDS_V='attribute float wds;uniform float wdK,wdG,wdA,wdN,wdB;uniform vec2 wdY;varying vec4 vWd;varying vec3 vWq;\n',WDS_F='varying vec4 vWd;varying vec3 vWq;\n';
const WDS_AMT='vec2 wip=instanceMatrix[3].xz;float wh=fract(sin(dot(wip,vec2(.1271,.3117)))*4375.85),wr=fract(wh*173.31),wa=wdK*wdA*(.1+.9*pow(wh,wdG))*(1.-wdB*step(wr,.36)*(.55+1.1*wr))*smoothstep(wdY.x,wdY.y,instanceMatrix[3].y);';
const WDS_FRAG=`#include <color_fragment>
	if(vWd.y>.001&&vWd.x>.5){float v=mod(vWd.x,10.),t=v<2.5?v-1.:v<4.5?fract((v-3.)*5.5):v<5.5?.3:v-6.,wy=vWd.y+(v<2.5||v>4.5&&v<5.5?0.:v<4.5?.17:.10)*smoothstep(0.,.15,vWd.y);
	 float n=sin(vWq.x*5.3+vWq.y*3.7+vWd.z*40.)*sin(vWq.z*5.9-vWq.y*4.3+vWd.z*23.)+.7*sin(vWq.y*9.1+vWq.x*8.7+vWd.z*11.)*sin(vWq.z*9.3-vWq.y*5.1+vWq.x*2.);
	 float sh=1.05*smoothstep(.20,.95,t)+.72*(1.-smoothstep(.02,.15,t));
	 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.82,.88)*(.92+.05*n),smoothstep(.30,.42,wy+.24*smoothstep(0.,.12,vWd.y)+vWd.w*n-sh));}`;
// 枝葉的底色：暗、偏灰的綠（落葉松＝灰褐）；w＝wds
const WDS_BASE=`{float wf=mod(abs(wds),10.);float lm=min(dot(vColor.xyz,vec3(.3,.55,.15)),.07);vec3 dg=abs(wds)>19.5?vec3(.02,.034,.028)*(.8+.5*wh):abs(wds)>9.5?vec3(.13,.095,.07)*(.55+lm*7.):mix(vec3(lm),min(vColor.xyz,vec3(.09)),.5)*vec3(.92,1.,.96)*.8;
	 if(wds<0.)dg*=.6;vColor.xyz=mix(vColor.xyz,dg,wdK*smoothstep(wdY.x,wdY.y,instanceMatrix[3].y));}`;
function wdsUni(sh){sh.uniforms.wdK=WDS.K;sh.uniforms.wdG=WDS.G;sh.uniforms.wdA=WDS.A;sh.uniforms.wdN=WDS.N;sh.uniforms.wdB=WDS.B;sh.uniforms.wdY=WDS.Y;}
function wdsShade(sh,base){wdsUni(sh);sh.vertexShader=WDS_V+sh.vertexShader.replace('#include <project_vertex>',`vWd=vec4(0.);vWq=position;
#ifdef USE_INSTANCING
	if(wdK>0.&&abs(wds)>.5){${WDS_AMT}
	 vWd=vec4(wds,wa,fract(wh*57.3),wdN);${base?WDS_BASE:''}}
#endif
#include <project_vertex>`);sh.fragmentShader=WDS_F+sh.fragmentShader.replace('#include <color_fragment>',WDS_FRAG);}
function wdsMat(m,fn,tag){if(!m||m.userData.wds)return m;m.userData.wds=1;const p=m.onBeforeCompile,k=m.customProgramCacheKey.call(m);WDS.mats.set(m,[p,k]);m.onBeforeCompile=function(sh,r){if(p)p.call(this,sh,r);fn(sh);};m.customProgramCacheKey=()=>k+'|wds'+tag;m.needsUpdate=true;return m;}
/* 分層樹：雪地關整個換成新的雪（原本的頂點雪色不用），樹種的綠保留、調暗 */
wdsMat(MAT.tree,sh=>{wdsShade(sh,false);const a='\t#ifdef USE_INSTANCING_COLOR\n\t vColor.xyz*=instanceColor;',b=sh.vertexShader;sh.vertexShader=b.replace(a,`	 if(wdK>0.&&!tk&&sp<4.5){float lm=dot(gr,vec3(.3,.55,.15)),up=normalize(objectNormal).y;vColor.xyz=mix(vColor.xyz,mix(vec3(lm),gr,.5)*.42*mix(.55,1.,smoothstep(-.6,.2,up)),wdK);}
`+a);if(sh.vertexShader===b)wdLog(new Error('tree shader'),'snow');},'t');
// 樹的 shader 是 v19（椰子、楓…）共用：sp 不是針葉的不要雪 → 畫之前把 vWd 清掉
{const p=MAT.tree.onBeforeCompile;MAT.tree.onBeforeCompile=function(sh,r){p.call(this,sh,r);sh.vertexShader=sh.vertexShader.replace('if(wdK>0.&&abs(wds)>.5){vec2 wip','if(wdK>0.&&abs(wds)>.5&&vtp.x<4.5){vec2 wip');};}
/* 落葉樹的枝條、笹竹：貼圖裡「上面沒有枝條」的那一邊＝上緣 → 積雪 */
wdsMat(MAT.twig,sh=>{wdsUni(sh);sh.vertexShader=WDS_V.replace('attribute float wds;','').replace('varying vec4 vWd;varying vec3 vWq;','varying float vWt;')+sh.vertexShader.replace('#include <project_vertex>',`vWt=0.;
#ifdef USE_INSTANCING
	if(wdK>0.){${WDS_AMT}vWt=vtp.x>20.5&&vtp.x<21.5?wa*.4:wa;
	#ifdef USE_INSTANCING_COLOR
	 if(vtp.x>19.5&&vtp.x<20.5){float lm=dot(vColor.xyz,vec3(.3,.55,.15));vColor.xyz=mix(vColor.xyz,mix(vec3(lm),vColor.xyz,.4)*.5,wdK);}
	#endif
	}
#endif
#include <project_vertex>`);sh.fragmentShader='varying float vWt;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
	if(vWt>.001){float ue=texture2D(map,vUv+vec2(0.,.0042)).a;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.76,.80,.86),(1.-smoothstep(.25,.65,ue))*smoothstep(.12,.55,vWt));}`);},'w');
{const f=f24TreeMat;f24TreeMat=function(){return wdsMat(f.apply(this,arguments),sh=>wdsShade(sh,true),'f');};const h=hqTreeMat;hqTreeMat=function(){const m=h.apply(this,arguments);return m===S2.tmat?m:wdsMat(m,sh=>wdsShade(sh,true),'h');};const s=s2TreeMat0;s2TreeMat0=function(){return wdsMat(s.apply(this,arguments),sh=>wdsShade(sh,true),'s');};}
for(const m of[F24.trees.mat,HQ_.mat,S2.tmat])if(m)wdsMat(m,sh=>wdsShade(sh,true),'x');
/* ---------- 幫模型標「哪一層的哪個高度」 ---------- */
// 同一個錐（頂點位置連在一起的三角形）＝一層；t＝層裡的高度；朝下的面＝背面；褐色細長的＝樹幹（不標）
function wdsTag(g,add,lo){if(!g||!g.attributes||g.attributes.wds)return g;const P=g.attributes.position,C=g.attributes.color,tk=g.attributes.vtk,n=P.count,ix=g.index,out=new Float32Array(n);if(ix){g.setAttribute('wds',new THREE.BufferAttribute(out,1));return g;}
 const id=new Map(),par=[],f=i=>{while(par[i]!==i)i=par[i]=par[par[i]];return i;},key=i=>P.getX(i).toFixed(3)+','+P.getY(i).toFixed(3)+','+P.getZ(i).toFixed(3),V=[];
 for(let i=0;i<n;i++){const k=key(i);let q=id.get(k);if(q==null){q=par.length;par.push(q);id.set(k,q);}V.push(q);}for(let i=0;i<n;i+=3){const a=f(V[i]);par[f(V[i+1])]=a;par[f(V[i+2])]=f(a);}
 const G=new Map();let top=0,bot=1e9;for(let i=0;i<n;i++){const k=f(V[i]);let q=G.get(k);if(!q)G.set(k,q={y0:1e9,y1:-1e9,r:0,br:0,c:0});const y=P.getY(i),r=Math.hypot(P.getX(i),P.getZ(i));q.y0=Math.min(q.y0,y);q.y1=Math.max(q.y1,y);q.r=Math.max(q.r,r);q.c++;if(C&&C.getX(i)>C.getY(i)*1.05)q.br++;top=Math.max(top,y);bot=Math.min(bot,y);}
 const A=new THREE.Vector3(),B=new THREE.Vector3(),D=new THREE.Vector3();for(let i=0;i<n;i+=3){const q=G.get(f(V[i]));if(tk&&tk.getX(i)>.5||q.r<.45||q.br>q.c*.6&&q.r<.6)continue;A.fromBufferAttribute(P,i);B.fromBufferAttribute(P,i+1).sub(A);D.fromBufferAttribute(P,i+2).sub(A);const ny=B.cross(D).normalize().y,one=q.y1-q.y0>(top-bot)*.62;
  for(let k=0;k<3;k++){const t=(P.getY(i+k)-q.y0)/Math.max(.01,q.y1-q.y0);out[i+k]=ny<-.12?-(1+add):(one?3:lo?6:1)+t+add;}}
 g.setAttribute('wds',new THREE.BufferAttribute(out,1));return g;}
for(const g of[TREE_GEO,VIS_TREE_LO,VIS_TREE_ULO])try{wdsTag(g,0,g===VIS_TREE_LO);}catch(e){wdLog(e,'tag');}
{const l=lbTreeHQGeo;lbTreeHQGeo=function(){return wdsTag(l.apply(this,arguments),0);};
 const two=(G,sp)=>{if(G&&/^(cedar|larch|hinoki|hdfir)$/.test(sp)){const a=sp==='larch'?10:0;wdsTag(G.hi,a);wdsTag(G.lo,a,1);}return G;};
 const f=f24TreeGeo;f24TreeGeo=function(sp){return two(f.apply(this,arguments),sp);};const h=hqTreeGeo;hqTreeGeo=function(sp){const G=h.apply(this,arguments);return S2.on?G:two(G,sp);};
 const s=s2TreeGeo;s2TreeGeo=function(sp){const G=s.apply(this,arguments);if(G&&/^(cedar|hinoki|larch)$/.test(sp)&&!G.hi.attributes.wds)for(const g of[G.hi,G.lo]){const P=g.attributes.position,N=g.attributes.normal,o=new Float32Array(P.count),b=sp==='larch'?10:0;for(let i=0;i<P.count;i++)if(Math.hypot(P.getX(i),P.getZ(i))>.3||P.getY(i)>2.4)o[i]=N.getY(i)>.2?5+b:-(1+b);g.setAttribute('wds',new THREE.BufferAttribute(o,1));}return G;};
 const n=nisTreeGeo;nisTreeGeo=function(k){const g=n.apply(this,arguments);if(k<2)wdsTag(g,20);return g;};
 const nm=nisForest;nisForest=function(){wdsMat(NIS.mat.tree,sh=>wdsShade(sh,true),'n');return nm.apply(this,arguments);};}
/* ---------- 哪些關有雪、多少 ---------- */
function wdSnowOf(lv){if(!lv||!world||lv.quiz)return 0;if(hdIs(lv))return 2;if(typeof F18W!=='undefined'&&F18W.on&&F18W.world===world)return 3;return v21sOn(lv)||nkIs(lv)?0:1;}
function wdSnowFrame(){const lv=L,k=WDS.on?wdSnowOf(lv):0;WDS.K.value=k?1:0;if(!k)return;if(WDS.lv!==world){WDS.lv=world;WDS.Y.value.set(-1e6,-1e5);if(k===2)WDS.Y.value.set(posAt(540,0).y,posAt(1150,0).y);}
 const hv=VISW.heavy||lv.key==='niseko',cl=VISW.key==='clear';WDS.G.value=k===2?.8:k===3?1.1:hv?.5:cl?1.05:.75;WDS.B.value=k===1?.8:0;WDS.N.value=k===2?.30:k===3?.2:.09;WDS.A.value=k===2?.42:k===3?.45:hv?1:cl?.9:.97;}
{const _vf=visFrame;visFrame=function(){try{wdSnowFrame();}catch(e){wdLog(e,'snow frame');}return _vf.apply(this,arguments);};}
try{if(window.__dojo)window.__dojo.tree18={WD18,WD_LV,WDS};}catch(e){wdLog(e,'dojo');}
/* ===== [1.8-TREE] end ===== */
