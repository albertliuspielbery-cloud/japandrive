/* ---------- 3. 畫：解壓、幾何、毛流貼圖、材質、一種動物一組（instanced，近中遠三級） ---------- */
const ANI={eye:{value:0},geo:{},tex:null,herds:[],mats:new Set(),err:0,on:!window.__ANI_OFF,t:0,last:0,dt:0,n:0,D1:[15,62],D0:[9,40],ms:0};
function aniLog(e,w){if(ANI.err++<5){console.warn('[1.9-ANI]',w,e);try{__elog(e,'ani19 '+w);}catch(_){}}}
// deflate 解壓（同步；資料是自己產生的，不檢查格式）
function aniInflate(b64,n){const s=atob(b64),I=new Uint8Array(s.length+4);for(let i=0;i<s.length;i++)I[i]=s.charCodeAt(i);const O=new Uint8Array(n);let ip=0,bb=0,bn=0,op=0;
 const bits=k=>{while(bn<k){bb|=I[ip++]<<bn;bn+=8;}const v=bb&((1<<k)-1);bb>>>=k;bn-=k;return v;};
 const mk=L=>{const c=new Uint16Array(16),of=new Uint16Array(16),S=new Uint16Array(L.length);for(const l of L)c[l]++;c[0]=0;for(let i=1;i<16;i++)of[i]=of[i-1]+c[i-1];for(let i=0;i<L.length;i++)if(L[i])S[of[L[i]]++]=i;return{c,S};};
 const sym=T=>{let code=0,first=0,ix=0;for(let l=1;l<16;l++){code|=bits(1);const c=T.c[l];if(code-c<first)return T.S[ix+code-first];ix+=c;first=(first+c)<<1;code<<=1;}return-1;};
 const LB=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258],LE=[0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0],DB=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577],DE=[0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13],CO=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];let fin=0;
 while(!fin){fin=bits(1);const ty=bits(2);let LT,DT;if(ty===0){bb=0;bn=0;const l=I[ip]|I[ip+1]<<8;ip+=4;O.set(I.subarray(ip,ip+l),op);ip+=l;op+=l;continue;}
  if(ty===1){const L=new Uint8Array(288).fill(8);L.fill(9,144,256);L.fill(7,256,280);LT=mk(L);DT=mk(new Uint8Array(30).fill(5));}
  else{const hl=bits(5)+257,hd=bits(5)+1,hc=bits(4)+4,C=new Uint8Array(19);for(let i=0;i<hc;i++)C[CO[i]]=bits(3);const CT=mk(C),L=new Uint8Array(hl+hd);let i=0;while(i<hl+hd){const v=sym(CT);if(v<16)L[i++]=v;else{let p=0,r;if(v===16){p=L[i-1];r=3+bits(2);}else if(v===17)r=3+bits(3);else r=11+bits(7);while(r--)L[i++]=p;}}LT=mk(L.subarray(0,hl));DT=mk(L.subarray(hl));}
  for(;;){const v=sym(LT);if(v<256){O[op++]=v;continue;}if(v===256)break;const l=LB[v-257]+bits(LE[v-257]),d=sym(DT),q=DB[d]+bits(DE[d]);for(let i=0;i<l;i++){O[op]=O[op-q];op++;}}}
 return O;}
// 模型資料 → 三級幾何（頂點共用）、骨架
function aniModel(k){if(ANI.geo[k])return ANI.geo[k];const D=ANI_DATA[k],n=D.nv,b=aniInflate(D.z,D.raw);let p=0;
 const pl=w=>{const o=new Int32Array(n);let v=0;for(let i=0;i<n;i++){let u=b[p+i];if(w>1)u|=b[p+n+i]<<8;v+=u&1?-((u+1)>>1):u>>1;o[i]=v;}p+=n*w;return o;},P=new Float32Array(n*3),N=new Int8Array(n*4),C=new Uint8Array(n*4),M=new Uint8Array(n*4),SK=new Uint8Array(n*4),SW=new Uint8Array(n*4);
 const put=(o,st,j,w)=>{const a=pl(w);for(let i=0;i<n;i++)o[i*st+j]=a[i];};
 for(let j=0;j<3;j++){const a=pl(2);for(let i=0;i<n;i++)P[i*3+j]=D.lo[j]+a[i]*D.sz/8191;}
 for(let j=0;j<3;j++)put(N,4,j,2);for(let j=0;j<4;j++)put(C,4,j,2);put(M,4,0,2);put(M,4,1,2);put(M,4,2,2);put(M,4,3,2);for(let j=0;j<4;j++)put(SK,4,j,1);for(let j=0;j<4;j++)put(SW,4,j,2);
 const at={position:new THREE.BufferAttribute(P,3),normal:new THREE.BufferAttribute(N,4,true),aC:new THREE.BufferAttribute(C,4,true),aM:new THREE.BufferAttribute(M,4,true),aSk:new THREE.BufferAttribute(SK,4),aSw:new THREE.BufferAttribute(SW,4,true)};
 const lod=D.nt.map((t,l)=>{const m=t*3,o=new Uint16Array(m);let hi=-1,v=0;for(let i=0;i<m;i++){const u=b[p+i]|b[p+m+i]<<8;if(!l){o[i]=hi+1-u;if(o[i]>hi)hi=o[i];}else{v+=u&1?-((u+1)>>1):u>>1;o[i]=v;}}p+=2*m;return new THREE.BufferAttribute(o,1);});
 const names=D.names.split(' '),K=aniRigInit({names,J:D.J,P:D.P,leg:names.map(s=>/^[fh][abcd][LR]$/.test(s)),c:ANI_SPEC[D.sp]});
 let x=0,y=0,z=0,r=0;for(let i=0;i<n;i++){y=Math.max(y,P[i*3+1]);}y/=2;for(let i=0;i<n;i++)r=Math.max(r,Math.hypot(P[i*3],P[i*3+1]-y,P[i*3+2]));
 return ANI.geo[k]={k,K,at,lod,tri:D.nt,sph:new THREE.Sphere(new THREE.Vector3(0,y,0),r*1.12)};}
function aniGeo(k,l,inst){const G=aniModel(k),g=inst?new THREE.InstancedBufferGeometry():new THREE.BufferGeometry();for(const a in G.at)g.setAttribute(a,G.at[a]);g.setIndex(G.lod[l]);g.boundingSphere=inst?new THREE.Sphere(new THREE.Vector3(),1e5):G.sph.clone();g.boundingBox=new THREE.Box3(new THREE.Vector3(-.4,0,-.9),new THREE.Vector3(.4,1.4,1));g.userData.shared=true;return g;}
/* 毛流貼圖 256×256（一張，全部動物共用，含縮小版約 0.34 MB）：R 一根一根的短毛、G 一撮一撮、B 大片的雲狀（乳牛的黑塊從這裡切） */
function aniTex(){if(ANI.tex)return ANI.tex;const S=256,R=rng(19901),d=new Uint8Array(S*S*4),F=new Float32Array(S*S);
 const grid=(nx,ny)=>{const g=new Float32Array(nx*ny);for(let i=0;i<g.length;i++)g[i]=R();return(x,y)=>{const X=x*nx/S,Y=y*ny/S,i=Math.floor(X),j=Math.floor(Y);let u=X-i,v=Y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);const a=i%nx,b=(i+1)%nx,c=(j%ny)*nx,e=((j+1)%ny)*nx;return(g[a+c]*(1-u)+g[b+c]*u)*(1-v)+(g[a+e]*(1-u)+g[b+e]*u)*v;};};
 const norm=(f,ch)=>{for(let y=0;y<S;y++)for(let x=0;x<S;x++)F[y*S+x]=f(x,y);const q=Float32Array.from(F).sort();for(let i=0;i<S*S;i++){let a=0,b=S*S-1;const v=F[i];while(a<b){const m=(a+b)>>1;if(q[m]<v)a=m+1;else b=m;}d[i*4+ch]=Math.round(a/(S*S-1)*255);}};   // 排名 → 0～255 平均分布
 const w1=grid(16,64),w2=grid(32,128),w3=grid(8,64);norm((x,y)=>w1(x,y)+w2(x,y)*.8+w3(x,y)*.5,0);
 const c1=grid(8,16),c2=grid(16,32),c3=grid(4,8);norm((x,y)=>c1(x,y)+c2(x,y)*.5+c3(x,y)*.6,1);
 const m1=grid(4,4),m2=grid(7,7),wx=grid(9,9),wy=grid(9,9),m3=grid(18,18);const W=v=>((v%S)+S)%S;norm((x,y)=>{const X=W(x+(wx(x,y)-.5)*46),Y=W(y+(wy(x,y)-.5)*46);return m1(X,Y)+m2(X,Y)*.42+m3(x,y)*.10;},2);
 for(let i=0;i<S*S;i++)d[i*4+3]=255;const t=new THREE.DataTexture(d,S,S,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return ANI.tex=t;}
const ANI_VP=`attribute vec4 aSk,aSw,aC,aM;attribute float aV;
#ifdef USE_INSTANCING
attribute vec4 iB;
#else
uniform vec4 iB;
#endif
uniform highp sampler2D uBt;uniform vec2 uBs;vec4 aR0,aR1,aR2;
void aniSkin(){float y=(iB.x+.5)*uBs.y;aR0=vec4(0.);aR1=vec4(0.);aR2=vec4(0.);for(int i=0;i<4;i++){float w=aSw[i];if(w>.002){float x=aSk[i]*3.;aR0+=w*texture2D(uBt,vec2((x+.5)*uBs.x,y));aR1+=w*texture2D(uBt,vec2((x+1.5)*uBs.x,y));aR2+=w*texture2D(uBt,vec2((x+2.5)*uBs.x,y));}}}
`,ANI_VB='transformed=vec3(dot(aR0,vec4(position,1.)),dot(aR1,vec4(position,1.)),dot(aR2,vec4(position,1.)));if(iB.w<0.&&iB.w>-.0009)transformed.y-=.10*smoothstep(.03,.10,position.z)*(1.-smoothstep(.01,.24,position.y));';   // 後半句：坐在護欄上的猴子，小腿垂下來
/* 材質：q 1 高畫質以上（逐像素打光、毛的凹凸、輪廓一圈細毛的亮邊）、0 標準（頂點打光，毛流和花紋照樣有）
   fur：[毛的疏密, 一根一根的明暗, 一撮一撮的明暗, 輪廓毛邊]
   省著色：高畫質用 Phong（毛不需要物理高光，只有鼻子、眼睛、角、爪有），毛流每個像素取 2 次（側面 1 次、上面或前面 1 次），標準 1 次；只畫朝外的面 */
function aniMat(q,fur,U){const T=window.__ANI_T||{},m=q?new THREE.MeshPhongMaterial({shininess:55,specular:0x8a8a8a}):new THREE.MeshLambertMaterial();const V={uFt:{value:aniTex()},uFu:{value:new THREE.Vector4(...fur)},uN4Eye:ANI.eye,uNt:{value:ANI_NT[Object.keys(ANI_FUR).find(k=>ANI_FUR[k]===fur)||'cow']}};m.userData.shared=true;m.userData.ani=1;
 const NIGHT='if(uN4Eye>0.){vec3 ir=reflectedLight.directDiffuse/max(diffuseColor.rgb,vec3(.004));float E=max(max(ir.r,max(ir.g,ir.b)),1e-4);reflectedLight.directDiffuse*=mix(1.,vNc.x*(1.-exp(-uNt.y*E/vNc.x))/E,uN4Eye);vec3 dd=reflectedLight.directDiffuse;float m=max(dd.r,max(dd.g,dd.b));if(m>.45)reflectedLight.directDiffuse*=mix((.45+.27*(1.-exp((.45-m)/.27)))/m,1.,max(vNc.y,1.-uN4Eye));}';   // 夜裡車燈：照「光的強弱」壓，不是照顏色壓（深色的還是深色）；vNc.x＝最亮到多少、vNc.y＝遠近（6 m 內 0、13 m 外 1）：貼近時再加柔和的上限，照最亮的那個顏色一起壓，白毛不死白、橘毛不變黃，13 m 外完全不變、uNt.y＝弱光放大多少（20～30 m 外看得到）
 m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U,V);
  sh.vertexShader=ANI_VP+'varying vec3 vAp,vAn;varying vec4 vAc,vAm;varying vec3 vAi;varying float vN4E;varying vec2 vNc;uniform float uN4Eye;uniform vec3 uNt;uniform vec4 uFu;\n'+sh.vertexShader
   .replace('#include <beginnormal_vertex>','aniSkin();vec3 objectNormal=vec3(dot(aR0.xyz,normal),dot(aR1.xyz,normal),dot(aR2.xyz,normal));\n#ifdef USE_TANGENT\n\tvec3 objectTangent=vec3(0.);\n#endif')
   .replace('#include <begin_vertex>','vec3 '+ANI_VB+'if((iB.z<0.)!=(aV>.5))transformed=vec3(0.);vAp=position;vAn=normal;vAc=vec4(pow(aC.rgb,vec3(2.2)),aC.a);if(iB.w>1.5)vAc.rgb=vec3(.80,.765,.69)*(.80+.9*dot(vAc.rgb,vec3(.6,.3,.1)));vAm=aM;vAi=vec3(iB.y,abs(iB.z),iB.w>1.5?iB.w-2.:iB.w);')
   .replace('#include <project_vertex>','#include <project_vertex>\n\tvNc.y=smoothstep(6.,13.,-mvPosition.z);vNc.x=uNt.x*mix(uNt.z,1.,vNc.y);vN4E=aM.w>.5&&uFu.x<3.?uN4Eye*pow(max(dot(normalize(transformedNormal),normalize(-mvPosition.xyz)),0.),4.):0.;');
  sh.fragmentShader='#define ANIHQ '+(q?1:0)+`
varying vec3 vAp,vAn;varying vec4 vAc,vAm;varying vec3 vAi;varying float vN4E;varying vec2 vNc;uniform float uN4Eye;uniform vec3 uNt;uniform sampler2D uFt;uniform vec4 uFu;float aniH,aniAo;
`+sh.fragmentShader
   .replace('#include <color_fragment>',`{float k=uFu.x;vec4 f=vec4(.5);
#if ANIHQ
	vec3 w=vAn*vAn;w/=(w.x+w.y+w.z+1e-4);float ws=smoothstep(.25,.75,w.x);f=mix(texture2D(uFt,(w.y>w.z?vAp.zx+.61:vAp.yx+.23)*k),texture2D(uFt,(vAm.y>.5?vAp.yz+.37:vAp.zy)*k),ws);
#else
	f=mix(f,texture2D(uFt,(vAm.y>.5?vAp.yz+.37:vAp.zy)*k),smoothstep(.2,.7,abs(vAn.x)));
#endif
	vec3 c=vAc.rgb;float sk=1.-.75*vAm.x;c*=1.+((f.r-.5)*uFu.y+(f.g-.5)*uFu.z)*sk;aniH=(f.r*.35+f.g)*sk;
	if(vAi.z>.001){vec2 q=vec2(vAp.z*.40+vAp.x*.33,vAp.y*.44+vAp.x*.27)+vAi.x*vec2(7.31,3.17);float n=texture2D(uFt,q).b+(f.g-.5)*.05+(vAm.z*2.-1.)*.62-vAi.z,e=max(fwidth(n)*.8,.012);
	 c=mix(c,vec3(.0095,.0085,.008)*(.7+.9*f.r),smoothstep(-e,e,n)*(1.-vAm.x*.9));}
	else if(vAi.z<-.001){float sm=min(1.,-vAi.z);vec3 wt=vec3(dot(c,vec3(.36,.52,.12)))*vec3(.80,.72,.62);c=mix(mix(wt,c,.25),c,smoothstep(.0,.6,sm));
	 if(vAm.z>.01&&sm>.35){vec2 g=vAp.zy*vec2(11.5,15.),i=floor(g),r=fract(sin(vec2(dot(i,vec2(12.9,78.2)),dot(i,vec2(39.3,11.1))))*43758.5);vec2 o=g-i-.5-(r-.5)*.45;float d=length(o*vec2(1.,.82)),e=max(fwidth(g.x),fwidth(g.y));
	 float rd=.09+.07*r.y;c=mix(c,vec3(.70,.63,.52),(1.-smoothstep(rd,rd+max(.13,e),d+(f.r-.5)*.09))*clamp(1.5-e*1.6,.25,1.)*vAm.z*smoothstep(.35,.9,sm)*step(.16,r.x)*.80);}}
	aniAo=vAc.a;if(vAm.w>.5)c=vAc.rgb;diffuseColor.rgb*=c*vAi.y*mix(1.,aniAo,.62);}`)
   .replace('#include <specularmap_fragment>','#if ANIHQ\n\tfloat specularStrength=vAm.x*vAm.x;\n#else\n\t#include <specularmap_fragment>\n#endif')
   .replace('#include <normal_fragment_maps>',T.nobump?'':`{vec2 fw=fwidth(vAp.zy);float fd=(1.6-max(fw.x,fw.y)*uFu.x*140.)*(1.-.65*uN4Eye);if(fd>0.){vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition),r1=cross(py,normal),r2=cross(normal,px);float dt=dot(px,r1);normal=normalize(abs(dt)*normal-sign(dt)*(dFdx(aniH)*r1+dFdy(aniH)*r2)*(.05/uFu.x*uFu.z)*min(fd,1.));}}`)
   .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n\tif(vAm.w>.5)totalEmissiveRadiance+=vec3(.8,1.,.6)*vN4E*2.2;')
   .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n#if ANIHQ\n\t{float rm=1.-abs(dot(normal,normalize(vViewPosition)));rm*=rm*rm;reflectedLight.indirectDiffuse*=mix(1.,aniAo,.55)*(1.+rm*uFu.w*2.);reflectedLight.directDiffuse*=1.+rm*uFu.w;\n\tif(vAm.w>.5){vec3 rf=reflect(-normalize(vViewPosition),normal);reflectedLight.indirectSpecular+=vec3(.55,.62,.7)*smoothstep(.80,.95,rf.y+.12*rf.x)*(1.-.85*uN4Eye);}\n\t'+NIGHT+'reflectedLight.directSpecular*=1.-.7*uN4Eye;}\n#endif')
   .replace('vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;',NIGHT+'vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;');};
 m.extensions={derivatives:true};m.customProgramCacheKey=()=>'ani19'+(q?1:0)+(T.nobump?'n':'');ANI.mats.add(m);return m;}
function aniDepth(U){const m=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});m.userData.shared=true;m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);sh.vertexShader=ANI_VP+sh.vertexShader.replace('#include <begin_vertex>','aniSkin();vec3 '+ANI_VB);};m.customProgramCacheKey=()=>'ani19d';return m;}
// 夜裡被車燈照到的亮度：[上限, 弱光放大, 6 公尺內上限剩幾成]。數字是用 tools/ani19/night.js 試出來的（15、20、30 m 跟背景的明暗比）：
//   鹿、猴子、狐狸要亮才看得到；熊本來就深，站在被照亮的路面、雪地前面是「越深越明顯」
const ANI_NT={cow:new THREE.Vector3(1.6,1.2,1),deer:new THREE.Vector3(6.2,2.1,.54),bear:new THREE.Vector3(.8,.6,1),monkey:new THREE.Vector3(3.2,1.6,1),fox:new THREE.Vector3(13,3,.42),cat:new THREE.Vector3(4,1.6,.7)};
const ANI_FUR={cow:[1.9,.16,.14,.16],deer:[2.1,.26,.22,.28],bear:[1.5,.42,.42,.42],monkey:[3.6,.40,.36,.45],fox:[2.9,.34,.30,.42],cat:[2.95,.20,.16,.25]};
function aniUni(rows,bones){const w=bones*3,a=new Float32Array(w*rows*4),t=new THREE.DataTexture(a,w,rows,THREE.RGBAFormat,THREE.FloatType);t.minFilter=t.magFilter=THREE.NearestFilter;t.generateMipmaps=false;return{a,t,st:bones*12,U:{uBt:{value:t},uBs:{value:new THREE.Vector2(1/w,1/rows)}}};}
/* 一個 InstancedMesh：骨頭矩陣貼圖 B 可以好幾個網格共用（牛群整群一張） */
function aniInst(g,N,B,mat,cast){const iB=new THREE.InstancedBufferAttribute(new Float32Array(N*4),4);g.setAttribute('iB',iB);const im=new THREE.InstancedMesh(g,mat,N);im.count=0;im.visible=false;im.frustumCulled=false;im.receiveShadow=false;im.castShadow=!!cast;im.renderOrder=1;im.userData.ani=1;im.userData.lbNoRecv=1;return{im,iB,N,n:0};}
// 遠的牛：站著、趴著兩種外形併成一份網格，每頭只露出自己那一種 → 遠處整群 1 次繪製
function aniFar(ks,l){const at={},ix=[];let nv=0;const src=ks.map(k=>{const G=aniModel(k),I=G.lod[l].array,mp=new Map(),u=[];for(const i of I)if(!mp.has(i)){mp.set(i,nv+u.length);u.push(i);}for(const i of I)ix.push(mp.get(i));nv+=u.length;return{G,u};});
 for(const n of['position','normal','aC','aM','aSk','aSw']){const A=src[0].G.at[n],z=A.itemSize,a=new A.array.constructor(nv*z);let o=0;for(const q of src){const b=q.G.at[n].array;for(const i of q.u)for(let c=0;c<z;c++)a[o++]=b[i*z+c];}at[n]=new THREE.BufferAttribute(a,z,A.normalized);}
 const V=new Float32Array(nv);let o=0;src.forEach((q,j)=>{for(let i=0;i<q.u.length;i++)V[o++]=j;});const g=new THREE.InstancedBufferGeometry();for(const n in at)g.setAttribute(n,at[n]);g.setAttribute('aV',new THREE.BufferAttribute(V,1));g.setIndex(new THREE.BufferAttribute(new Uint16Array(ix),1));g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e5);g.userData.shared=true;return g;}
// 距離 → 第幾級；有緩衝，不會在交界來回換
function aniLod(d,was){const D=n4HQ()?ANI.D1:ANI.D0;const h=.06;const a=D[0]*(was===0?1+h:1-h*(was>0?1:0)),b=D[1]*(was!=null&&was<2?1+h:1-h);const l=d<a?0:d<b?1:2;return n4HQ()?l:Math.min(2,l+(l===0?0:0));}
