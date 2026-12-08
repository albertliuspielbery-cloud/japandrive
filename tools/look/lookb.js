/* ===== [1.4-LOOKB] 街景與影子（使用者核准盤點的第 2、3、6、7、9 項）=====
   ① 地面影子（所有畫質）：房子、電線桿、路燈、號誌、樹、販賣機、收費亭…原本都不投影（只有車、鹿有真影子）。
      建關時依「這一關的太陽方向」把每個靜態物件的影子算成貼在地上、邊緣柔和的長條（樹＝楔形／樹冠圓影、桿子＝細長條、房子＝柔邊長方形），
      跟原本 v22 的接觸陰影（樹下、物件底下的圓影）併成同一個 InstancedMesh：原本 1～2 個 draw call → 1 個；只畫鏡頭附近（前 230 m、後 45 m）。
      濃淡照 [1.3-SHADOW] 的算法（太陽光／天空光比例）：陰天、大雪、雨天自動變淡，夜間關掉；霧裡跟著變淡。雪牆的關卡，路外的影子不越過雪牆。
   ② 規則關（雪地小鎮）的方塊房子：所有畫質換新的外牆貼圖（窗框、窗台、雨淋板、冷氣、雨遮）＋北海道風的彩色鐵皮斜屋頂（出簷、封簷板、積雪、雪庇）；
      高畫質以上換成房子套件（[VIS] v24 的住宅／公寓／商店）做雪國版：屋頂和朝上的面積雪、灯油タンク、門口的雪堆、冰柱。
      原本的方塊網格留著當碰撞（材質不畫），看到的房子都在原本的佔地裡（凸出的只有 2.4 m 以上的雨遮、陽台）。
   ③ 雪地樹（針葉）：所有畫質樹冠邊緣更不規則、層層下垂（三角形數不變）；高畫質以上 45 m 內的樹換成有枝層、上積雪下暗綠的高細節版（+1 draw call）。
   ④ 高速公路關的 ETC：白色方塊 → 鋼構門架（H 型鋼柱、桁架、封簷）、收費亭（窗、屋簷、號碼）、安全島黃黑斜紋與緩衝筒、車道燈號、天線。
      收費亭的佔地＝原本的亭子（碰撞照舊）；安全島照舊低於 0.8 m（照舊不擋車）；門架、雨棚都在 2.5 m 以上。原本 9 個 draw call → 5 個。
   ⑤ 隧道（雨天夜間、白川鄉、富士）：內壁加面板貼圖（白色內裝板、接縫、髒污），同一個網格加噴射風扇、消防栓箱、緊急電話、避難指示燈（不加 draw call）；
      高速公路關的 PA（休憩所）加一棟建築（玻璃門面、屋簷、販賣機、廁所），放在車開不到的地方（|d| ≥ 16 m）；停車格白線 8 個網格併成 1 個。
   全部原創造型、不用真實品牌。建 THREE 物件時用自己的亂數（不吃 Math.random）。 */
const LB={err:0,on:true,sh:null,w:null,hq:-1,sunKey:'',src:[],inst:[],lastS:-1e9,lastF:0,frame:0,stats:{},town:null,tree:null,uSh:{value:0},uE:{value:2},grid:null,bar:null};
function lbLog(e,w){if(LB.err++<5){console.warn('[1.4-LOOKB]',w,e);try{__elog(e,'lookb '+w);}catch(_){}}}
function lbNR(fn,seed){const mr=Math.random;Math.random=rng(seed||14014);try{return fn();}finally{Math.random=mr;}}
const lbLin=h=>new THREE.Color(h).convertSRGBToLinear();
/* ---------- 共用：位置 → 道路座標（用格子找最近的路點當起點，避免 locate 從頭爬） ---------- */
function lbGrid(){if(LB.grid&&LB.grid.p===pts)return LB.grid;const G=new Map();for(let i=0;i<pts.length;i+=2){const p=pts[i],k=Math.floor(p.x/16)+','+Math.floor(p.z/16);let a=G.get(k);if(!a)G.set(k,a=[]);a.push(i);}return LB.grid={p:pts,G};}
// 起點快取：同一個 4 m 格子裡的點用同一個起點（locate 再從那裡爬到真正最近的點）
function lbLoc(x,z){const gr=lbGrid(),{G}=gr,NC=gr.nc||(gr.nc=new Map()),nk=Math.floor(x/4)*100003+Math.floor(z/4);let b=NC.get(nk);
 if(b===undefined){const cx=Math.floor(x/16),cz=Math.floor(z/16);let bd=1e18;b=-1;
  for(let r=0;r<=3&&(b<0||r<=1);r++)for(let a=-r;a<=r;a++)for(let q=-r;q<=r;q++){if(Math.max(Math.abs(a),Math.abs(q))!==r)continue;const L2=G.get((cx+a)+','+(cz+q));if(!L2)continue;for(const i of L2){const p=pts[i],dd=(p.x-x)**2+(p.z-z)**2;if(dd<bd){bd=dd;b=i;}}}
  NC.set(nk,b);}
 if(b<0)return null;return locate(x,z,b);}
function lbGy(s,d){try{if(Math.abs(d)<3.9)return posAt(s,d).y;return visTerrYsafe(s,d);}catch(e){return posAt(clamp(s,0,totalLen),0).y;}}
/* ---------- 共用：實際看得到的地面高度（路、人行道、空地、地形……世界裡的靜態網格，只看朝上的三角形） ----------
   市區、小鎮的人行道、空地是另外疊上去的網格，地形函數在那裡不準（差 1～2 m），所以影子要貼「看得到的」那一層。
   網格第一次被問到才整理（只留路兩側的朝上三角形、分 32 m 塊，塊第一次被問到才建 2 m 細格）；問的時候取 (x,z) 底下、高度 ≤ lim 的最高一面。 */
const LBR={w:null,hq:-1,list:[],G:null,big:[],tris:0,ms:0,gms:0,gn:0,cor:null};
function lbRecvInit(){if(LBR.w===world&&LBR.hq===hqLevel())return;const t0=performance.now();LBR.w=world;LBR.hq=hqLevel();LBR.list=[];LBR.G=new Map();LBR.big=[];LBR.tris=0;LBR.gms=0;LBR.gn=0;if(!world)return;
 const skipR=new Set([car,obstacleObj,typeof DEER!=='undefined'?DEER:null].filter(Boolean));if(typeof VIS3!=='undefined')for(const id in VIS3.objs)if(VIS3.objs[id])skipR.add(VIS3.objs[id]);
 if(typeof GN!=='undefined')for(const o of[GN.train,GN.bike,...(GN.all||[])])if(o)skipR.add(o);
 world.updateMatrixWorld(true);const bb=new THREE.Box3();
 const walk=(o)=>{if(skipR.has(o))return;if(o.userData&&(o.userData.lbSh||o.userData.lbNoRecv))return;
  if(o.isMesh&&!o.isInstancedMesh&&!o.isSkinnedMesh&&o.geometry&&o.geometry.attributes&&o.geometry.attributes.position){const m=Array.isArray(o.material)?o.material[0]:o.material;
   if(m&&m.visible!==false&&!(m.transparent&&m.depthWrite===false)&&!m.wireframe&&!o.isPoints&&!o.isLine){const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();bb.copy(g.boundingBox).applyMatrix4(o.matrixWorld);
    const e={o,x0:bb.min.x,x1:bb.max.x,z0:bb.min.z,z1:bb.max.z,y0:bb.min.y,gr:null};LBR.list.push(e);
    const cx0=Math.floor(e.x0/16),cx1=Math.floor(e.x1/16),cz0=Math.floor(e.z0/16),cz1=Math.floor(e.z1/16);
    if((cx1-cx0+1)*(cz1-cz0+1)>900)LBR.big.push(e);else for(let a=cx0;a<=cx1;a++)for(let b=cz0;b<=cz1;b++){const k=a*100003+b;let L2=LBR.G.get(k);if(!L2)LBR.G.set(k,L2=[]);L2.push(e);}}}
  for(const c of o.children)walk(c);};
 walk(world);
 // 路兩側的 32 m 塊（離路中心 ~64 m 內）：只有這些地方的地面會被問到
 LBR.cor=new Set();for(let i=0;i<pts.length;i+=3){const p=pts[i],tx=Math.floor(p.x/32),tz=Math.floor(p.z/32);for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)LBR.cor.add((tx+a)*100003+tz+b);}
 LBR.ms=+(performance.now()-t0).toFixed(1);}
function lbRecvGrid(e){const tg=performance.now();try{return lbRecvGrid0(e);}finally{LBR.gms+=performance.now()-tg;LBR.gn++;}}
// 第一次被問到：挑出路兩側 ~60 m 內（32 m 塊）朝上的三角形，頂點換成世界座標（用到才換），分到 32 m 的塊；每塊第一次被問到才建 2 m 細格
function lbRecvGrid0(e){const o=e.o,g=o.geometry,P=g.attributes.position,I=g.index,n=I?I.count/3:P.count/3,me=o.matrixWorld.elements,W=new Float32Array(P.count*3),DN=new Uint8Array(P.count),PA=P.array,flat=!P.isInterleavedBufferAttribute&&P.itemSize===3,COR=LBR.cor;
 const wv=i=>{if(DN[i])return;DN[i]=1;let x,y,z;if(flat){x=PA[i*3];y=PA[i*3+1];z=PA[i*3+2];}else{x=P.getX(i);y=P.getY(i);z=P.getZ(i);}W[i*3]=me[0]*x+me[4]*y+me[8]*z+me[12];W[i*3+1]=me[1]*x+me[5]*y+me[9]*z+me[13];W[i*3+2]=me[2]*x+me[6]*y+me[10]*z+me[14];};
 const IA=I?I.array:null,T=[],tiles=new Map();for(let t=0;t<n;t++){const a=IA?IA[t*3]:t*3,b=IA?IA[t*3+1]:t*3+1,c=IA?IA[t*3+2]:t*3+2;wv(a);
  if(COR&&!COR.has(Math.floor(W[a*3]/32)*100003+Math.floor(W[a*3+2]/32)))continue;wv(b);wv(c);   // 離路太遠的塊不要
  const ax=W[a*3],ay=W[a*3+1],az=W[a*3+2],bx=W[b*3],by=W[b*3+1],bz=W[b*3+2],cx=W[c*3],cy=W[c*3+1],cz=W[c*3+2];
  const ux=bx-ax,uy=by-ay,uz=bz-az,vx=cx-ax,vy=cy-ay,vz=cz-az,nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,nl=Math.hypot(nx,ny,nz);if(nl<1e-9||Math.abs(ny)/nl<.35)continue;   // 只要朝上（雙面的也算）的面
  const ti=T.length/3;T.push(a,b,c);const x0=Math.floor(Math.min(ax,bx,cx)/32),x1=Math.floor(Math.max(ax,bx,cx)/32),z0=Math.floor(Math.min(az,bz,cz)/32),z1=Math.floor(Math.max(az,bz,cz)/32);
  if((x1-x0+1)*(z1-z0+1)>16)continue;for(let p=x0;p<=x1;p++)for(let q=z0;q<=z1;q++){const k=p*100003+q;let L2=tiles.get(k);if(!L2)tiles.set(k,L2=[]);L2.push(ti);}}
 LBR.tris+=T.length/3;return e.gr={W,T:Int32Array.from(T),tiles,fine:new Map()};}
function lbRecvFine(gr,tk){let C=gr.fine.get(tk);if(C)return C;C=new Map();gr.fine.set(tk,C);const L1=gr.tiles.get(tk);if(!L1)return C;const W=gr.W,T=gr.T;
 for(const ti of L1){const a=T[ti*3]*3,b=T[ti*3+1]*3,c=T[ti*3+2]*3;const x0=Math.floor(Math.min(W[a],W[b],W[c])/2),x1=Math.floor(Math.max(W[a],W[b],W[c])/2),z0=Math.floor(Math.min(W[a+2],W[b+2],W[c+2])/2),z1=Math.floor(Math.max(W[a+2],W[b+2],W[c+2])/2);
  if((x1-x0+1)*(z1-z0+1)>400)continue;for(let p=x0;p<=x1;p++)for(let q=z0;q<=z1;q++){const k=p*100003+q;let L2=C.get(k);if(!L2)C.set(k,L2=[]);L2.push(ti);}}
 return C;}
function lbRecvVis(o){for(let p=o;p&&p!==world;p=p.parent){if(!p.visible&&!(p.userData&&p.userData.s2))return false;}return true;}   // 依 s 開關的區塊（s2）照算
function lbRecvY(x,z,lim){if(!LBR.G)return null;const k=Math.floor(x/16)*100003+Math.floor(z/16),L1=LBR.G.get(k);let best=null;
 const test=(e)=>{if(x<e.x0||x>e.x1||z<e.z0||z>e.z1||e.y0>lim)return;if(!lbRecvVis(e.o))return;const gr=e.gr||lbRecvGrid(e),L2=lbRecvFine(gr,Math.floor(x/32)*100003+Math.floor(z/32)).get(Math.floor(x/2)*100003+Math.floor(z/2));if(!L2)return;const W=gr.W,T=gr.T;
  for(const ti of L2){const a=T[ti*3]*3,b=T[ti*3+1]*3,c=T[ti*3+2]*3,ax=W[a],az=W[a+2],bx=W[b],bz=W[b+2],cx=W[c],cz=W[c+2];
   const d=(bz-cz)*(ax-cx)+(cx-bx)*(az-cz);if(Math.abs(d)<1e-12)continue;const l1=((bz-cz)*(x-cx)+(cx-bx)*(z-cz))/d,l2=((cz-az)*(x-cx)+(ax-cx)*(z-cz))/d,l3=1-l1-l2;
   if(l1<-1e-4||l2<-1e-4||l3<-1e-4)continue;const y=l1*W[a+1]+l2*W[b+1]+l3*W[c+1];if(y<=lim&&(best===null||y>best))best=y;}};
 if(L1)for(const e of L1)test(e);for(const e of LBR.big)test(e);return best;}

/* =====================================================================
   ① 地面影子
   ===================================================================== */
// 圖集 256²：[0] 圓影 [1] 針葉樹楔形 [2] 細長條（桿子、樹幹） [3] 柔邊長方形（房子、亭子）；alpha 放在 g（alphaMap 讀 g）
let LB_SHTEX=null,LB_CELLF=null;
// 各格的濃度函數（u：橫向 -1..1，v：0＝根部、1＝尖端）；圖集和「浮起檢查」共用
function lbCellF(){if(LB_CELLF)return LB_CELLF;const ss=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);};
 const fade=v=>Math.pow(1-v,1.15)*.82+.18;   // 根部濃、遠端淡
 return LB_CELLF=[(u,v)=>{const r=Math.hypot(u,(v-.5)*2);return Math.pow(1-ss(0,1,r),1.25);},
  (u,v)=>{const w=.9*Math.pow(1-v,.85)+.05,e=Math.abs(u)/w;return(1-ss(.35,1,e))*ss(-.02,.14,v)*fade(v)*(1-ss(.8,1,v));},
  (u,v)=>{const e=Math.abs(u)/.6;return(1-ss(.15,1,e))*ss(0,.08,v)*fade(v)*(1-ss(.75,1,v));},
  (u,v)=>{const ex=Math.abs(u),ey=Math.abs(v-.5)*2;return(1-ss(.45,.98,ex))*(1-ss(.5,.99,ey))*fade(v*.9);},
  (u,v)=>{const r=Math.hypot(u,(v-.5)*2);return Math.pow(1-ss(.1,1,r),1.4)*(1.05-.6*v);}];}
function lbShTex(){if(LB_SHTEX)return LB_SHTEX;const C=128,SW=C*4,SH=C*2,c=document.createElement('canvas');c.width=SW;c.height=SH;const g=c.getContext('2d'),im=g.createImageData(SW,SH),D=im.data;
 const cell=(k,f)=>{const ox=(k%4)*C,oy=(1-Math.floor(k/4))*C;for(let y=0;y<C;y++)for(let x=0;x<C;x++){const u=(x+.5)/C*2-1,v=1-(y+.5)/C;   // u：橫向 -1..1，v：0＝影子起點（物件根部）、1＝尖端
   let a=(x<3||y<3||x>C-4||y>C-4)?0:f(u,v);a=Math.max(0,Math.min(1,a));const i=((oy+y)*SW+ox+x)*4;D[i]=D[i+1]=D[i+2]=Math.round(a*255);D[i+3]=255;}};
 lbCellF().forEach((f,k)=>cell(k,f));
 g.putImageData(im,0,0);const t=new THREE.CanvasTexture(c);t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;t.magFilter=THREE.LinearFilter;return LB_SHTEX=t;}
// 深度偏移的斜率倍數用小的（-0.5，原本 v22 是 -2）：遠處斜看時斜率偏移會把影子拉到前面、蓋到遠方車子、行人的下半身；影子本來就離地 4 cm
function lbShMat(){const m=new THREE.MeshBasicMaterial({color:0x000000,alphaMap:lbShTex(),transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-.5,polygonOffsetUnits:-2});
 m.userData.shared=true;m.customProgramCacheKey=()=>'lbsh';
 m.onBeforeCompile=sh=>{sh.uniforms.uSh=LB.uSh;sh.uniforms.uE=LB.uE;
  sh.vertexShader='attribute float aK;attribute float aA;attribute vec4 aV;uniform float uSh;uniform float uE;varying float vA;\n'+sh.vertexShader.replace('#include <uv_vertex>',
   '#include <uv_vertex>\n float kc=mod(aK,8.),kd=floor(aK/8.+.01);vUv=aV.zx+vUv*aV.wy;vUv=vUv*vec2(.25,.5)+vec2(mod(kc,4.)*.25,floor(kc/4.+.01)*.5);vA=aA*(kd>1.5?uSh:1.)*((kd>.5&&kd<1.5&&uE<1.5)?0.:1.);');
  sh.fragmentShader='varying float vA;\n'+sh.fragmentShader.replace('#include <alphamap_fragment>','#include <alphamap_fragment>\n diffuseColor.a*=vA;if(diffuseColor.a<.004)discard;')
   .replace('#include <fog_fragment>',THREE.ShaderChunk.fog_fragment.replace('gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );','gl_FragColor.a *= 1.0 - fogFactor;'));};
 return m;}
function lbShGeo(n){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-.5,0,-.5,.5,0,-.5,.5,0,.5,-.5,0,.5],3));g.setAttribute('normal',new THREE.Float32BufferAttribute([0,1,0,0,1,0,0,1,0,0,1,0],3));
 g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));g.setIndex([0,2,1,0,3,2]);
 g.setAttribute('aK',new THREE.InstancedBufferAttribute(new Float32Array(n),1));g.setAttribute('aA',new THREE.InstancedBufferAttribute(new Float32Array(n),1));g.setAttribute('aV',new THREE.InstancedBufferAttribute(new Float32Array(n*4),4));
 g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e6);return g;}
// 太陽：影子每公尺高度往哪裡、多長（水平）
function lbSun(){const d=VIS.sunDir||VIS_DAY.sunPos.clone().normalize(),y=Math.max(d.y,.24);let ux=-d.x/y,uz=-d.z/y;const L=Math.hypot(ux,uz);if(L>2.6){ux*=2.6/L;uz*=2.6/L;}if(L<1e-3){ux=.15;uz=.1;}return{ux,uz,key:ux.toFixed(2)+','+uz.toFixed(2)};}
// 影子濃淡（跟 [1.3-SHADOW] shd13Light 同一個公式）；夜間 0
function lbShStrength(){if(!TOD.P||TOD.key==='night')return 0;const d=VIS.sunDir||VIS_DAY.sunPos.clone().normalize();if(d.y<.03)return 0;
 const lum=c=>.2126*c.r+.7152*c.g+.0722*c.b,S=lum(sun.color)*sun.intensity*Math.max(d.y,0),Hm=lum(hemi.color)*hemi.intensity,A=visAmb?lum(visAmb.color)*visAmb.intensity:0,k=VIS_SPK.visShK.value;
 const r=(Hm*(1-k)+A)/Math.max(1e-3,S+Hm+A);let a=clamp(1-Math.pow(clamp(r,0,1),1/2.2),0,.7);
 try{const w=settings.weather,hv=VISW&&VISW.heavy||0;if(hv>.3)a*=1-.7*Math.min(1,hv);if(typeof V19!=='undefined'&&V19.rain>.2)a*=.4;if(L&&L.g19rain)a*=.35;if(L&&L.whiteout)a*=.3;}catch(e){}
 return a;}
// 影子來源：IM（樹、桿子、方塊房子）、一般小網格（號誌、收費亭…）、v21／v25 房子佔地、1.3 街景的桿子、路邊店家
const LB_TREEMAT=()=>new Set([MAT.tree,MAT.birch,MAT.twig,typeof S2!=='undefined'?S2.tmat:null,typeof HQN!=='undefined'?HQN.tmat:null].filter(Boolean));
function lbShSources(){lbRecvInit();const out=[],seen=new Set(),M=new THREE.Matrix4(),bb=new THREE.Box3(),v=new THREE.Vector3(),ax=new THREE.Vector3(),az=new THREE.Vector3(),TM=LB_TREEMAT();
 const skip=new Set([LB.sh,V22.dec,V22.decT,typeof P14!=='undefined'?P14.blob:null,typeof VISC!=='undefined'?VISC.im:null,typeof GCONE!=='undefined'?GCONE.im:null,car,obstacleObj,typeof DEER!=='undefined'?DEER:null].filter(Boolean));
 if(typeof V23C!=='undefined')for(const k in V23C.types){skip.add(V23C.types[k].near);skip.add(V23C.types[k].far);}
 if(typeof P14!=='undefined')for(const m of P14.ims||[])skip.add(m);
 if(typeof VIS3!=='undefined')for(const id in VIS3.objs)if(VIS3.objs[id])skip.add(VIS3.objs[id]);if(LB.tree&&LB.tree.im)skip.add(LB.tree.im);
 const key=(x,z,k)=>k+':'+Math.round(x/.7)+','+Math.round(z/.7);
 const push=(o)=>{const kk=key(o.x,o.z,o.t);if(seen.has(kk))return;seen.add(kk);const l=lbLoc(o.x,o.z);if(!l||Math.abs(l.d)>48||l.s<-40||l.s>totalLen+60)return;if(o.y-posAt(clamp(l.s,0,totalLen),0).y>2.5)return;o.s=l.s;o.d=l.d;out.push(o);};
 const vis=o=>{for(let p=o;p;p=p.parent){if(!p.visible)return false;if(p===scene)return true;}return true;};
 world.updateMatrixWorld(true);
 const walk=o=>{if(skip.has(o)||(o.userData&&(o.userData.dims||o.userData.v22||o.userData.lbNo)))return;
  if(o.isInstancedMesh&&o.geometry&&o.material&&!Array.isArray(o.material)){const m=o.material,isTree=TM.has(m)||!!o.userData.s2t||!!o.userData.f24||treeIMs.includes(o);
   if(!isTree&&(!vis(o)||m.transparent&&m.opacity<.5||m.depthWrite===false))return;const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();const B0=g.boundingBox;if(!B0||!isFinite(B0.min.x))return;
   const vtp=g.attributes.vtp,win=VIS2.win&&VIS2.win.find(q=>q.o===o);const n=win?win.n:Math.min(o.instanceMatrix.count,o.userData.full||o.instanceMatrix.count);
   for(let i=0;i<n;i++){if(win)M.fromArray(win.MS,i*16);else o.getMatrixAt(i,M);if(Math.abs(M.elements[0])+Math.abs(M.elements[5])+Math.abs(M.elements[10])<1e-4)continue;M.premultiply(o.matrixWorld);
    ax.setFromMatrixColumn(M,0);az.setFromMatrixColumn(M,2);let sx=Math.hypot(ax.x,ax.z),sz=Math.hypot(az.x,az.z),sy=new THREE.Vector3().setFromMatrixColumn(M,1).length();if(sx<1e-3||sz<1e-3)continue;
    let wv=1,hv=1;if(vtp&&vtp.itemSize===4){const z=vtp.getZ(i),w=vtp.getW(i);wv=z<1?1:Math.floor(z)/100;hv=w||1;}
    v.setFromMatrixPosition(M);const y0=v.y+B0.min.y*sy*hv,top=v.y+B0.max.y*sy*hv,bot=y0,H=top-y0;const hx=Math.max(Math.abs(B0.min.x),Math.abs(B0.max.x))*sx*wv,hz=Math.max(Math.abs(B0.min.z),Math.abs(B0.max.z))*sz*wv,r=Math.max(hx,hz);
    if(H<1.25||r>16)continue;const yaw=Math.atan2(ax.x,ax.z);let t;
    const rb=lbBaseR(g)*Math.max(sx,sz)*wv;   // 離地 1.2 m 內的半徑（路燈的燈臂、號誌的燈箱不算進桿子的粗細）
    if(m===MAT.tree)t='con';else if(m===MAT.twig)t=(B0.min.y*sy*hv>1.2)?'crown':'skip';else if(m===MAT.birch||r<.35||(!isTree&&rb<.35&&H>2))t='pole';else if(isTree)t='broad';else t='box';
    if(t==='skip')continue;
    const cminY=v.y+B0.min.y*sy*hv;push({t,x:v.x,z:v.z,y:t==='crown'?v.y:y0,H,h0:t==='crown'?Math.max(0,cminY-v.y):0,hx:t==='pole'?rb:hx,hz:t==='pole'?rb:hz,r:t==='pole'?Math.max(.08,rb):r,yaw});}
   return;}
  if(o.isMesh&&!o.isInstancedMesh&&o.geometry&&o.material&&o.parent!==scene&&vis(o)){const m=Array.isArray(o.material)?o.material[0]:o.material;
   if(m&&!(m.transparent&&m.opacity<.5)&&m.depthWrite!==false&&m!==MAT.terrain&&!TM.has(m)){const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();const B0=g.boundingBox;
    if(B0&&isFinite(B0.min.x)){bb.copy(B0).applyMatrix4(o.matrixWorld);const w=bb.max.x-bb.min.x,dp=bb.max.z-bb.min.z,H=bb.max.y-bb.min.y;
     if(H>=1.5&&w<=14&&dp<=14&&(g.attributes.position.count<5000)){const cx=(bb.min.x+bb.max.x)/2,cz=(bb.min.z+bb.max.z)/2,r=Math.max(w,dp)/2;
      const sc=new THREE.Vector3().setFromMatrixScale(o.matrixWorld),rb=lbBaseR(g)*Math.max(Math.abs(sc.x),Math.abs(sc.z)),pole=r<.35||(rb<.35&&H>2);
      push({t:pole?'pole':'box',x:cx,z:cz,y:bb.min.y,H:bb.max.y-bb.min.y,top:bb.max.y,fl:1,h0:0,hx:pole?rb:w/2*.9,hz:pole?rb:dp/2*.9,r:pole?Math.max(.08,rb):r,yaw:0});}}}}   // 腳下地面（fl）等到要算影子時才查
  for(const ch of o.children)walk(ch);};
 walk(world);
 // v21／v25 房子佔地（[x,z,r,y]）
 // （佔地表裡也有「這裡不要放東西」的保留記號：路面、停車場上的、太大的不算）
 for(const f of (V22.foot||[])){const r=f[2];if(r>8)continue;const l=lbLoc(f[0],f[1]);if(!l||Math.abs(l.d)<4.4)continue;const H=r>2.6?6.4:r>1.3?2.8:1.7;push({t:'box',x:f[0],z:f[1],y:f[3],H,h0:0,hx:r*.82,hz:r*.82,r,yaw:0});}
 // 1.3 街景：電線桿、反射鏡、郵筒、公車站（高畫質）
 if(typeof ST!=='undefined'&&ST.grp)for(const B of ST.boxes||[]){if(!(B.h>1.2))continue;const p=B.kind==='pole'||B.r<.5;push({t:p?'pole':'box',x:B.x,z:B.z,y:lbGy(B.s0!=null?(B.s0+B.s1)/2:0,0),H:B.h,h0:0,hx:B.hw||B.r,hz:B.hl||B.r,r:B.r,yaw:Math.atan2(B.lx||0,B.lz||1)});}
 // 標準畫質的路邊店家（超商、加油站、販賣機）：一個網格畫全部，照 visBuildRoadside 的配置補影子
 if(VIS2.siteList&&!(VIS2.hqSites&&VIS2.hqSites.length))for(const[kd,s,sd]of VIS2.siteList){const add=(dd,ds,lat,along,H,h0)=>{const p=posAt(s+ds,dd);push({t:'box',x:p.x,z:p.z,y:lbGy(s+ds,dd),H,h0:h0||0,hx:lat/2,hz:along/2,r:Math.max(lat,along)/2,yaw:p.h});};
  if(kd==='konbini')add(sd*16.5,0,9,14,4.8);else if(kd==='gas'){add(sd*16,0,8,12,5.1,4.4);add(sd*23,-4,5,7,3.6);}else if(kd==='vending')add(sd*7.6,0,1.0,3.3,2.0);}
 // 平交道／自訂：其他段落可以 push 進 LB.extra（{t,x,z,y,H,hx,hz,r,yaw}）
 for(const o of LB.extra||[])push(Object.assign({},o));
 return out;}
const LB_BASER=new WeakMap();
function lbBaseR(g){let r=LB_BASER.get(g);if(r!=null)return r;const P=g.attributes.position;let y0=Infinity;for(let i=0;i<P.count;i++)y0=Math.min(y0,P.getY(i));r=0;for(let i=0;i<P.count;i++){if(P.getY(i)>y0+1.2)continue;r=Math.max(r,Math.abs(P.getX(i)),Math.abs(P.getZ(i)));}LB_BASER.set(g,r);return r;}
// 腳下地面高度：用道路座標算（物件本身的底面可能埋在地下）
function lbFloor(x,z,y){const r=lbRecvY(x,z,y+1.0);if(r!==null&&r>y-3)return r;const l=lbLoc(x,z);if(!l)return y;const g=lbGy(l.s,l.d);return Math.abs(g-y)<3?g:y;}
// 來源 → 影子實例（中心、方向、長、寬、種類、濃度）
function lbShInst(src,sun,gc){const out=[],U=Math.hypot(sun.ux,sun.uz),ex=sun.ux/U,ez=sun.uz/U,px=ez,pz=-ex,snowWall=typeof v22wLevelOk==='function'&&L&&v22wLevelOk(L)&&!(L.v19&&v19Sea(L))&&!L.g19;
 const M=new THREE.Matrix4(),em=M.elements;
 lbRecvInit();
 // 地面：(x,z) 底下高度 ≤ lim 的最高一面（看得到的網格）；沒有網格就用道路／地形函數
 const GC=gc||new Map(),gAt=(x,z,lim)=>{const kk=((Math.round(x*3)+50000)*100000+(Math.round(z*3)+50000))*4096+(Math.round(lim*4)&4095);let v=GC.get(kk);if(v!==undefined)return v;
  v=lbRecvY(x,z,lim);if(v===null){const l=lbLoc(x,z);v=!l?null:Math.abs(l.d)<4?posAt(clamp(l.s,0,totalLen),l.d).y:lbGy(l.s,l.d);}GC.set(kk,v);return v;};
 // 影子沿太陽方向切成幾段，每段貼自己那一段的地面（人行道→路面、坡）：平面永遠不會浮在路面上，不會蓋到路上的車、人、動物
 let FAR=false;   // 整片影子離路中心 > 12 m：車、人、動物走不到，取樣放寬（省建置時間）
 // 寬的影子（房子、大樹冠）橫向切成 ≤3.6 m 的條，每條各自貼地（一半在路面、一半在人行道時兩邊都看得到）
 const mk=(x0,z0,y0,len,wid,k,a,s)=>{const SWd=FAR?99:3.6,nS=Math.max(1,Math.ceil(wid/SWd-.15));if(nS===1)return mk1(x0,z0,y0,len,wid,k,a,s,0,1);
  for(let j=0;j<nS;j++){const c=(-.5+(j+.5)/nS)*wid;mk1(x0+px*c,z0+pz*c,y0,len,wid/nS,k,a,s,j/nS,1/nS);}};
 const mk1=(x0,z0,y0,len,wid,k,a,s,u0,ul)=>{if(len<.2||wid<.05)return;const N=Math.max(4,Math.min(32,Math.ceil(len/(FAR?2:.65)))),H=[y0];
  // 每個取樣點取「中線、左右兩邊」地面的最低點：寬的影子一半在路肩、一半在路面時，整片貼路面（高的那半藏進地面），不會浮在路上
  const hw2=wid*.48,nl=FAR?2:Math.max(1,Math.ceil(wid/1.1)),lat=[];for(let j=0;j<=nl;j++)lat.push(-1+2*j/nl);   // 橫向每 1.1 m 一點（路邊水溝、路緣都抓得到）
  for(let i=1;i<=N;i++){const t=i/N,cx0=x0+ex*len*t,cz0=z0+ez*len*t,lim=H[i-1]+1.0;let g=null;for(const o of lat){const q=gAt(cx0+px*hw2*o,cz0+pz*hw2*o,lim);if(q!=null&&(g==null||q<g))g=q;}H.push(g==null?H[i-1]:g);}
  {let g0=null;for(const o of[-1,1]){const q=gAt(x0+px*hw2*o,z0+pz*hw2*o,H[0]+.3);if(q!=null&&(g0==null||q<g0))g0=q;}if(g0!=null&&g0<H[0]-.1&&H[0]-g0<1.0)H[0]=g0;}
  let n=N;for(let i=1;i<=N;i++)if(Math.abs(H[i]-H[i-1])>1.0){n=i-1;break;}if(n<1)return;
  // 分段：相鄰取樣落差 > 0.1 m（路緣、人行道）就在中間斷開、下一段貼新的高度；同一段內允許緩坡（中間點偏離直線 ≤ 0.07 m）
  const emit=(ta,ha,tb,hb)=>{const sl=len*(tb-ta);if(sl<.05)return;const sx=x0+ex*len*ta,sz=z0+ez*len*ta,cx=sx+ex*sl/2,cz=sz+ez*sl/2,dy=hb-ha;
   em[0]=px*wid;em[1]=0;em[2]=pz*wid;em[3]=0;em[4]=0;em[5]=1;em[6]=0;em[7]=0;em[8]=ex*sl;em[9]=dy;em[10]=ez*sl;em[11]=0;em[12]=cx;em[13]=(ha+hb)/2+.04;em[14]=cz;em[15]=1;
   out.push({s,m:Float32Array.from(em),k,a,v0:ta,vl:tb-ta,u0,ul});};
  let sT=0,sH=H[0],P=[[0,H[0]]];
  for(let i=1;i<=n;i++){const ti=i/N,tp=(i-1)/N;
   // 往下的台階：高的那段停在台階前一點、低的那段從那裡開始（低的蓋過去的部分被地面擋住）；往上的台階相反 → 永遠不會浮起來
   if(Math.abs(H[i]-H[i-1])>.1){const tm=H[i]<H[i-1]?tp:ti;emit(sT,sH,tm,H[i]<H[i-1]?H[i-1]:H[i-1]);sT=tm;sH=H[i];P=[[tm,H[i]],[ti,H[i]]];continue;}
   P.push([ti,H[i]]);let dev=0;for(const[t,h]of P.slice(1,-1)){const yl=sH+(H[i]-sH)*(t-sT)/Math.max(1e-6,ti-sT);dev=Math.max(dev,Math.abs(h-yl));}
   if(dev>.07){emit(sT,sH,tp,H[i-1]);sT=tp;sH=H[i-1];P=[[tp,H[i-1]],[ti,H[i]]];}}
  emit(sT,sH,n/N,H[n]);};

 for(const o of src){if(o.fl){o.fl=0;const f=lbFloor(o.x,o.z,o.y);if(o.y>=f+1.0)o.skip=1;else o.H=o.top-Math.max(o.y,f);}if(o.skip)continue;   // 架高的（離地 1 m 以上）不畫
  let Lh=o.H*U;FAR=Math.abs(o.d||0)-Lh-(o.r||0)-Math.max(o.hx||0,o.hz||0)>12;
  // 雪牆：路外的影子不越過雪牆（往路的方向最多到 |d|=4.0）
  if(snowWall&&Math.abs(o.d)>4.2){const p=posAt(clamp(o.s,0,totalLen),0),dd=(ex*Math.cos(p.h)-ez*Math.sin(p.h));const toward=Math.sign(o.d)*dd<0;if(toward){const room=(Math.abs(o.d)-4.0)/Math.max(.05,Math.abs(dd));Lh=Math.min(Lh,Math.max(.4,room));}}
  const kd=16,DA=.75;   // kind 2（太陽方向的影子）＝aK 16..23；整體濃度 ×0.75
  if(o.t==='pole'){mk(o.x,o.z,o.y,Lh,Math.max(.2,o.r*2.4),kd+2,.9*DA,o.s);}
  else if(o.t==='con'){const back=o.r*.45;mk(o.x-ex*back,o.z-ez*back,o.y,Lh*.95+back,o.r*2.15,kd+1,DA,o.s);}
  else if(o.t==='broad'){const hc=o.H*.62,rc=o.r;mk(o.x,o.z,o.y,o.H*.45*U+.3,.34,kd+2,.85*DA,o.s);const c=hc*U,len=rc*2+o.H*.5*U;mk(o.x+ex*(c-len/2),o.z+ez*(c-len/2),o.y,len,rc*2,kd+4,.95*DA,o.s);}
  else if(o.t==='crown'){const hm=o.h0+o.H*.5,len=o.r*2+o.H*U;const c=hm*U;mk(o.x+ex*(c-len/2),o.z+ez*(c-len/2),o.y,len,o.r*2,kd+4,.85*DA,o.s);}
  else{// 房子：柔邊長方形（佔地沿太陽方向掃過去），往陽光那側的半邊被房子本身擋住
   const cy=Math.cos(o.yaw||0),sy=Math.sin(o.yaw||0),a1x=sy,a1z=cy,a2x=cy,a2z=-sy;   // 物件的兩個水平軸
   const hw=Math.abs(o.hx*(a2x*px+a2z*pz))+Math.abs(o.hz*(a1x*px+a1z*pz)),ha=Math.abs(o.hx*(a2x*ex+a2z*ez))+Math.abs(o.hz*(a1x*ex+a1z*ez));
   const sh=(o.h0||0)*U,len=ha*2+(o.H)*U-sh;mk(o.x-ex*ha+ex*sh,o.z-ez*ha+ez*sh,o.y,Math.max(.4,len),hw*2*1.02,kd+3,DA,o.s);}}
 return out;}
// 分格（每 20 m 一格）、用到才算：開場只算鏡頭附近幾格，往前每幀最多補一格；太陽換方向時一格一格重算（不會一次卡住）
const LB_BK=20;
function lbBi(s){return Math.max(0,Math.floor((s+60)/LB_BK));}
function lbShBuild(){LB.sh&&LB.sh.parent&&LB.sh.parent.remove(LB.sh);LB.sh=null;LB.bk=[];LB.src=[];LB.w=world;LB.hq=hqLevel();LB.lastS=-1e9;
 if(!world||!L||L.pad||L.quiz||!pts||pts.length<4)return;const t0=performance.now();
 // 原本的接觸陰影（v22）：讀出來併進同一個網格，原本的藏起來
 const blobs=[],M=new THREE.Matrix4(),P=new THREE.Vector3();
 for(const[im,k,a]of[[V22.dec,0,.42],[V22.decT,8,.32]]){if(!im)continue;for(let i=0;i<im.count;i++){im.getMatrixAt(i,M);P.setFromMatrixPosition(M);const l=lbLoc(P.x,P.z);if(!l)continue;blobs.push({s:l.s,m:Float32Array.from(M.elements),k,a});}}
 const tB=performance.now(),sun=lbSun();LB.sun=sun;LB.sunKey=sun.key;
 try{LB.src=lbShSources();}catch(e){lbLog(e,'sources');LB.src=[];}const tS=performance.now();
 if(!LB.src.length&&!blobs.length)return;
 const nb=lbBi(totalLen+80)+1;for(let i=0;i<nb;i++)LB.bk.push({src:[],bl:[],blf:null,list:null,key:''});
 for(const o of LB.src)LB.bk[Math.min(nb-1,lbBi(o.s))].src.push(o);for(const o of blobs)LB.bk[Math.min(nb-1,lbBi(o.s))].bl.push(o);
 LB.fl={max:0,raw:0,n:0,drop:0,dir:0,t:0};
 const cap=4096;const m=new THREE.InstancedMesh(lbShGeo(cap),lbShMat(),cap);m.count=0;m.frustumCulled=false;m.renderOrder=1;m.userData.lbSh=1;m.userData.lbNo=1;m.userData.g8=true;
 m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);world.add(m);LB.sh=m;LB.cap=cap;
 if(V22.dec)V22.dec.visible=false;if(V22.decT)V22.decT.visible=false;LB.hidV22=true;
 LB.uSh.value=lbShStrength();LB.stats={float:LB.fl,src:LB.src.length,blobs:blobs.length,kinds:LB.src.reduce((a,o)=>(a[o.t]=(a[o.t]||0)+1,a),{})};
 const tW=performance.now();lbShWindow(true);const tE=performance.now();LB.stats.ms=+(tE-t0).toFixed(1);LB.stats.msParts={blobs:+(tB-t0).toFixed(1),src:+(tS-tB).toFixed(1),win:+(tE-tW).toFixed(1),recvInit:LBR.ms,grid:+LBR.gms.toFixed(1)};}
// 一格的工作可以分幀做：每次做一小批來源，時間到就停，下次接著做；做完才換上去（太陽換方向時舊的先留著）
function lbShStep(b,budget){const B=LB.bk[b];if(!B)return true;const t=performance.now();
 if(!B.job||B.job.key!==LB.sunKey)B.job={i:0,out:[],gc:new Map(),key:LB.sunKey};const J=B.job;
 while(J.i<B.src.length){const part=B.src.slice(J.i,J.i+6);J.i+=part.length;try{for(const o of lbShInst(part,LB.sun,J.gc))J.out.push(o);}catch(e){lbLog(e,'inst');}if(performance.now()-t>budget)break;}
 let done=J.i>=B.src.length;if(done){if(!B.blf)B.blf=lbShFilter(B.bl,LB.fl);B.list=B.blf.concat(lbShFilter(J.out,LB.fl)).sort((a,b)=>a.s-b.s);B.key=J.key;LB.fl.dir+=J.out.length;B.job=null;}
 LB.fl.t=+(LB.fl.t+performance.now()-t).toFixed(1);return done;}
function lbShBucket(b){lbShStep(b,1e9);}
function lbShAll(){if(!LB.bk)return null;for(let b=0;b<LB.bk.length;b++){const B=LB.bk[b];if(!B.list||B.key!==LB.sunKey)lbShBucket(b);}lbShWindow(true);return LB.fl;}
// 安全網：影子看得到的部分（濃度 ≥ 0.1）任何一點高出底下看得到的地面 > 0.12 m 就整片丟掉 → 不會蓋到車、人、熊、鹿（離路中心 12 m 內＝車、人、動物會走到的地方）
function lbShFilter(list,st){const v=new THREE.Vector3(),M=new THREE.Matrix4(),keep=[],CF=lbCellF(),G=[-.36,0,.36],B=[-.42,-.14,.14,.42];
 for(const o of list){M.fromArray(o.m);const cf=CF[o.k%8]||CF[0],v0=o.v0||0,vl=o.vl==null?1:o.vl,u0=o.u0||0,ul=o.ul==null?1:o.ul;let f=0,w=null;
  for(const a of G)for(const b of B){if(cf((u0+(a+.5)*ul)*2-1,v0+(b+.5)*vl)<.1)continue;   // 只看看得到的部分（濃度 ≥ 0.1）
   v.set(a,0,b).applyMatrix4(M);const l=lbLoc(v.x,v.z);if(!l||l.s<0||l.s>totalLen||Math.abs(l.d)>12)continue;
   const top=lbRecvY(v.x,v.z,v.y+.6);if(top!==null&&top>v.y+.02)continue;   // 埋在人行道、路緣、空地裡（看不到）
   let g=lbRecvY(v.x,v.z,v.y+.02),on=g!==null;if(g===null){on=Math.abs(l.d)<=3.9;g=on?posAt(l.s,l.d).y:lbGy(l.s,l.d);}st.n++;
   const e=v.y-g-(on?0:.06);if(e>f){f=e;w=[a,b,+l.d.toFixed(2)];}}   // 沒有網格、用地形函數時有幾公分誤差，多給 0.06 m
  st.raw=Math.max(st.raw,f);if(f>.12){st.drop++;const kk='k'+o.k;st.dk=st.dk||{};st.dk[kk]=(st.dk[kk]||0)+1;st.ds=st.ds||[];if(st.ds.filter(q=>q[0]===o.k).length<3)st.ds.push([o.k,+f.toFixed(2),Math.round(o.s)].concat(w));continue;}
  st.max=Math.max(st.max,f);keep.push(o);}st.raw=+st.raw.toFixed(2);st.max=+st.max.toFixed(2);return keep;}
function lbShWindow(force){const m=LB.sh;if(!m||!LB.bk||!LB.bk.length)return;const S=sim&&isFinite(sim.s)?sim.s:0,lo=S-45,hi=S+230,b0=Math.min(LB.bk.length-1,lbBi(lo)),b1=Math.min(LB.bk.length-1,lbBi(hi));
 const n0=Math.min(LB.bk.length-1,lbBi(S-10)),n1=Math.min(LB.bk.length-1,lbBi(S+50));
 for(let b=n0;b<=n1;b++)if(!LB.bk[b].list){lbShBucket(b);force=true;}   // 車子附近 60 m 還沒算的（開場、瞬移）：馬上算；更遠的交給 lbShPrefetch 分幀補
 if(!force&&Math.abs(S-LB.lastS)<6)return;LB.lastS=S;
 const mat=m.instanceMatrix.array,aK=m.geometry.attributes.aK.array,aA=m.geometry.attributes.aA.array,aV=m.geometry.attributes.aV.array;let n=0;
 for(let b=b0;b<=b1&&n<LB.cap;b++)for(const o of LB.bk[b].list||[]){if(o.s<lo||o.s>hi)continue;if(n>=LB.cap)break;
  mat.set(o.m,n*16);aK[n]=o.k;aA[n]=o.a;aV[n*4]=o.v0||0;aV[n*4+1]=o.vl==null?1:o.vl;aV[n*4+2]=o.u0||0;aV[n*4+3]=o.ul==null?1:o.ul;n++;}
 m.count=n;const g=m.geometry.attributes;for(const[at,k]of[[m.instanceMatrix,16],[g.aK,1],[g.aA,1],[g.aV,4]]){at.updateRange.offset=0;at.updateRange.count=Math.max(1,n*k);at.needsUpdate=true;}
 LB.stats.n=n;}
// 分幀補：視窗內還沒算的（近的先）→ 太陽換了要重算的 → 前方再 100 m；每幀最多用 2.5 ms
function lbShPrefetch(){if(!LB.bk||!LB.bk.length)return;const S=sim&&isFinite(sim.s)?sim.s:0,N=LB.bk.length-1,b0=Math.min(N,lbBi(S-45)),bw=Math.min(N,lbBi(S+230)),b1=Math.min(N,lbBi(S+330));
 let pick=-1;for(let b=b0;b<=bw&&pick<0;b++)if(!LB.bk[b].list)pick=b;for(let b=b0;b<=bw&&pick<0;b++)if(LB.bk[b].key!==LB.sunKey)pick=b;for(let b=bw+1;b<=b1&&pick<0;b++)if(!LB.bk[b].list||LB.bk[b].key!==LB.sunKey)pick=b;
 if(pick<0)return;if(lbShStep(pick,2.5)&&pick<=bw)lbShWindow(true);}
function lbShFrame(){if(LB.w!==world||LB.hq!==hqLevel()){lbShBuild();}const m=LB.sh;if(!m)return;
 const E=typeof V22!=='undefined'?V22.E:2;LB.uE.value=E;m.visible=E>=1&&LB.on;if(V22.dec&&V22.dec.visible)V22.dec.visible=false;if(V22.decT&&V22.decT.visible)V22.decT.visible=false;
 if((LB.frame%30)===0){LB.uSh.value=lbShStrength();const sun=lbSun();if(sun.key!==LB.sunKey){LB.sunKey=sun.key;LB.sun=sun;}}
 lbShWindow(false);lbShPrefetch();}

/* =====================================================================
   ② 規則關（雪地小鎮）的房子
   ===================================================================== */
let LB_FAC=null;
function lbFacadeTex(){if(LB_FAC)return LB_FAC;LB_FAC=canvasTex(512,512,(g,w,h)=>{const R=rng(5121);
 // 外牆：窯業系サイディング（橫向接縫＋細紋），上淺下深；底部基礎＋泥水噴濺
 g.fillStyle='#f3f1ec';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=14){g.fillStyle='rgba(120,110,95,.12)';g.fillRect(0,y,w,1.5);g.fillStyle='rgba(255,255,255,.25)';g.fillRect(0,y+2,w,1);}
 for(let i=0;i<900;i++){g.fillStyle=`rgba(90,80,70,${.02+R()*.04})`;g.fillRect(R()*w,R()*h,1+R()*3,1);}
 const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'rgba(0,0,0,.10)');gr.addColorStop(.12,'rgba(0,0,0,0)');gr.addColorStop(.85,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(40,30,20,.18)');g.fillStyle=gr;g.fillRect(0,0,w,h);
 g.fillStyle='#d8d3ca';g.fillRect(0,236,w,10);g.fillStyle='rgba(0,0,0,.18)';g.fillRect(0,246,w,3);   // 二樓樓板的帶
 g.fillStyle='#8f8b84';g.fillRect(0,488,w,24);g.fillStyle='rgba(60,50,40,.35)';for(let x=0;x<w;x+=3)g.fillRect(x,478+R()*8,2,10+R()*6);
 // 窗：鋁窗框（淺灰）、玻璃（天空反射漸層＋窗簾）、窗台、窗上小雨遮；二樓 3 扇、一樓 2 扇＋玄關
 const win=(x,y,ww,hh,awn)=>{g.fillStyle='rgba(0,0,0,.22)';g.fillRect(x-4,y-4,ww+10,hh+10);g.fillStyle='#c9ccd0';g.fillRect(x-5,y-5,ww+10,hh+10);
  const gl=g.createLinearGradient(x,y,x,y+hh);gl.addColorStop(0,'#9fb3c4');gl.addColorStop(.45,'#55687a');gl.addColorStop(1,'#2e3946');g.fillStyle=gl;g.fillRect(x,y,ww,hh);
  g.fillStyle=R()<.5?'rgba(235,228,210,.75)':'rgba(205,215,225,.6)';const cw=ww*(.18+R()*.2);g.fillRect(x,y,cw,hh);if(R()<.6)g.fillRect(x+ww-cw*.8,y,cw*.8,hh);
  g.fillStyle='#c9ccd0';g.fillRect(x+ww/2-2,y,4,hh);g.fillStyle='rgba(255,255,255,.35)';g.fillRect(x+3,y+3,ww/2-8,3);
  g.fillStyle='#e9e6df';g.fillRect(x-9,y+hh+5,ww+18,7);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x-9,y+hh+12,ww+18,3);
  if(awn){g.fillStyle='#6e747a';g.fillRect(x-10,y-16,ww+20,8);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x-8,y-8,ww+16,5);}};
 for(let i=0;i<3;i++)win(44+i*160,70,104,112,i!==1);
 win(44,300,120,120,true);win(330,300,120,120,true);
 // 玄關：雨遮、門（木紋）、門燈、信箱
 g.fillStyle='#4a3a2e';g.fillRect(210,318,84,170);g.fillStyle='#5d4a3a';for(let y=322;y<486;y+=16)g.fillRect(214,y,76,10);g.fillStyle='#c9b48e';g.fillRect(278,400,6,14);
 g.fillStyle='#d6d2ca';g.fillRect(196,296,112,14);g.fillStyle='rgba(0,0,0,.3)';g.fillRect(198,310,108,6);g.fillStyle='#f5e9c8';g.fillRect(300,330,10,14);
 // 冷氣室外機、排水管、電錶
 g.fillStyle='#e4e5e3';g.fillRect(18,420,64,50);g.fillStyle='#9ea2a5';g.beginPath();g.arc(50,445,18,0,7);g.fill();g.fillStyle='#d0d2d2';for(let k=-14;k<=14;k+=5)g.fillRect(36,445+k,28,2);
 g.fillStyle='#9a9da0';g.fillRect(498,0,8,488);g.fillStyle='#bfc3c6';g.fillRect(470,380,18,26);});
 LB_FAC.wrapS=LB_FAC.wrapT=THREE.ClampToEdgeWrapping;return LB_FAC;}
// 屋頂（單位佔地 1×1，高度用公尺）：封簷板、北海道彩色鐵皮斜屋頂（顏色＝每棟的 instanceColor）、積雪＋雪庇、兩側山牆
function lbRoofGeo(){const b=new CM.Buf(),FAS=lbLin('#3b3f44'),RF=new THREE.Color(1,1,1),SN=lbLin('#f1f5f9'),SN2=lbLin('#dde6ef'),GB=lbLin('#e9e5dc');SN.lbs=1;SN2.lbs=1;GB.lbs=1;FAS.lbs=1;
 const ov=.09,x0=-.5-ov,x1=.5+ov,z0=-.5-ov,z1=.5+ov,e=.18,rh=1.35,sn=.28;
 const S=[];const tri=(a,c,d,col,o)=>{b.tri(a,c,d,col,o);S.push(col.lbs?1:0,col.lbs?1:0,col.lbs?1:0);},quad=(a,c,d,f,col,o)=>{tri(a,c,d,col,o);tri(c,f,d,col,o);};
 // 封簷板（四周一圈）
 for(const[a,c]of[[[x0,0,z0],[x1,0,z0]],[[x1,0,z0],[x1,0,z1]],[[x1,0,z1],[x0,0,z1]],[[x0,0,z1],[x0,0,z0]]]){const n=[(a[2]-c[2]),0,(c[0]-a[0])];quad(a,c,[a[0],e,a[2]],[c[0],e,c[2]],FAS,n);}
 quad([x0,0,z0],[x1,0,z0],[x0,0,z1],[x1,0,z1],FAS,[0,-1,0]);
 // 屋面（鐵皮，屋脊沿 z）
 quad([x0,e,z0],[0,e+rh,z0],[x0,e,z1],[0,e+rh,z1],RF,[-1,1,0]);quad([0,e+rh,z0],[x1,e,z0],[0,e+rh,z1],[x1,e,z1],RF,[1,1,0]);
 // 山牆（屋簷下的三角形）
 for(const z of[-.5,.5]){tri([-.5,e,z],[.5,e,z],[0,e+rh*.88,z],GB,[0,0,z]);}
 // 積雪：屋面上方一層，邊緣往下垂一點（雪庇），兩端略短
 const ins=.03,zA=z0+.04,zB=z1-.04;for(const sd of[-1,1]){const xe=sd*(.5+ov+.02),xr=sd*.0;const pE=[xe,e+sn*.55-.06,0],pR=[xr,e+rh+sn,0];
  quad([pE[0],pE[1],zA],[pR[0],pR[1],zA],[pE[0],pE[1],zB],[pR[0],pR[1],zB],SN,[sd,1,0]);
  quad([pE[0],pE[1]-.2,zA],[pE[0],pE[1],zA],[pE[0],pE[1]-.2,zB],[pE[0],pE[1],zB],SN2,[sd,0,0]);   // 雪庇的厚度
  for(const z of[zA,zB]){const o=[0,0,z<0?-1:1];tri([pE[0],pE[1]-.2,z],[pE[0],pE[1],z],[pR[0],pR[1],z],SN2,o);}}
 const g=b.build();g.setAttribute('lbs',new THREE.Float32BufferAttribute(S,1));g.computeBoundingBox();return g;}
function lbRoofMat(){const m=new THREE.MeshLambertMaterial({vertexColors:true});m.customProgramCacheKey=()=>'lbroof';
 m.onBeforeCompile=sh=>{sh.vertexShader='attribute float lbs;\n'+sh.vertexShader.replace('#include <color_vertex>','#include <color_vertex>\n#ifdef USE_INSTANCING_COLOR\n vColor.xyz=mix(vColor.xyz,color.xyz,lbs);\n#endif');};return m;}
const LB_ROOFC=['#8a2f2b','#2f4f7a','#2f6a55','#5a4636','#4a5058','#7a6a3a','#9a4a2a','#3a3d42'];
function lbTownBuild(lv){if(typeof f24Sum==='function'&&f24Sum(lv))return;   // 夏天的市區關（市區、停車場）已經由 f24TownDress 換成細節房子
 const fm=typeof gameFacadeTex==='function'?gameFacadeTex():null;let fac=null,roof=null,signs=null;
 for(const o of world.children){if(!o.isInstancedMesh||!o.userData.g8)continue;if(o.material&&o.material.map&&o.material.map===fm)fac=o;}
 if(!fac)return;for(const o of world.children)if(o.isInstancedMesh&&o.userData.g8&&o!==fac&&o.geometry.type==='BoxGeometry'&&o.count===fac.count&&!o.material.map)roof=o;
 const M=new THREE.Matrix4(),P=new THREE.Vector3(),Q=new THREE.Quaternion(),S=new THREE.Vector3(),houses=[];
 for(let i=0;i<fac.count;i++){fac.getMatrixAt(i,M);M.decompose(P,Q,S);houses.push({x:P.x,y:P.y-S.y/2,z:P.z,q:Q.clone(),dp:S.x,ht:S.y,w:S.z});}
 // 外牆貼圖（所有畫質）
 fac.material.map=lbFacadeTex();fac.material.needsUpdate=true;
 // 屋頂（所有畫質）：換幾何、材質、每棟顏色
 if(roof){const R=rng(7311),g=lbRoofGeo(),m=lbRoofMat(),C=new THREE.Color();const old=roof.geometry;roof.geometry=g;roof.material=m;old.dispose();
  houses.forEach((q,k)=>{S.set(q.dp,1,q.w);P.set(q.x,q.y+q.ht-.02,q.z);M.compose(P,q.q,S);roof.setMatrixAt(k,M);roof.setColorAt(k,C.set(LB_ROOFC[(R()*LB_ROOFC.length)|0]).convertSRGBToLinear());});
  roof.instanceMatrix.needsUpdate=true;if(roof.instanceColor)roof.instanceColor.needsUpdate=true;roof.frustumCulled=false;lbWinResync(roof,houses.length);}
 for(const o of world.children)if(o.isInstancedMesh&&o.userData.g8&&o.geometry.attributes.uvOff)signs=o;   // 店招牌（高畫質的商店自己有招牌）
 LB.town={fac,roof,signs,houses,hqG:null,hqOn:null};lbTownQ();}
// 高畫質：房子套件（雪國版）。每 200 m 一塊網格；原本的方塊留著當碰撞（材質不畫）
function lbTownHQBuild(){const T=LB.town;if(!T||T.hqG)return;const t0=performance.now();v21sMats();
 const mat=V21S.mat.clone();mat.userData.shared=true;const chunks=new Map(),R=rng(9191),EYE=v21sCol('#f6f8fb');
 const chunk=s=>{const k=Math.floor(s/200);let c=chunks.get(k);if(!c)chunks.set(k,c={L:[],W:[]});return c;};
 for(const q of T.houses){const l=lbLoc(q.x,q.z);if(!l)continue;const p=posAt(l.s,0),side=l.d>=0?1:-1,lx=Math.cos(p.h),lz=-Math.sin(p.h);
  // 房子的「朝路」方向：原本的方塊沒有方向（四面一樣），照它的位置朝路
  let Zx=-side*lx,Zz=-side*lz;const Xx=Zz,Xz=-Zx,y0=q.y,c=chunk(l.s);
  const Tf=a=>[q.x+a[0]*Xx+a[2]*Zx,y0+a[1],q.z+a[0]*Xz+a[2]*Zz];const ctx={T:Tf,y0,L:c.L,E:c.L,W:c.W,x:q.x,z:q.z,Xx,Xz,Zx,Zz};
  // 方塊的 w（沿路）/ dp（離路）跟道路方向對齊（gameTownBuild 用路的方向轉）
  // 看得到的面＝碰撞面（原本的方塊）：車開得到的地方兩者差 ≤0.3 m（tools/look/align.js 量）
  //   住宅：寬度少 0.6 m（兩側各內縮 0.3，側面的冷氣剛好貼齊原本的面），前後牆＝原本的面；商店：整個佔地
  //   車高（1.6 m）以下、超出原本方塊 0.3 m 的東西（店前立牌…）不畫；上面的雨遮、陽台照畫（車從下面過）
  const fl=q.ht>6.4?3:2,t=R(),n0=c.L.length,hw=q.w/2,hd=q.dp/2,shop=t<.2;let ht=fl*2.75+.2;
  try{if(shop){f24Shop(ctx,R,q.w,q.dp,fl);ht=fl*2.9+.3;}
   else{f24House(ctx,R,q.w-.6,q.dp,fl,{noWall:true});
    // 雪國：薄型灯油タンク（掛在側牆內縮出來的 0.3 m 裡）
    v21sBox(ctx,c.L,-hw+.02,.35,-.7,-hw+.28,1.25,.2,v21sCol('#d8442e'),v21sCol('#e85a40'));v21sBox(ctx,c.L,-hw+.03,0,-.6,-hw+.27,.35,.1,v21sCol('#6e7277'));}}catch(e){lbLog(e,'town house');}
  {const A=c.L,keep=[];for(let i=n0;i<A.length;i+=27){let bad=false;for(let j=0;j<3;j++){const k=i+j*9,dx=A[k]-q.x,dz=A[k+2]-q.z,lx=dx*Xx+dz*Xz,lz=dx*Zx+dz*Zz,y=A[k+1]-y0;
     if(y<1.6&&(Math.abs(lx)>hw+.3||Math.abs(lz)>hd+.3)){bad=true;break;}}if(!bad)for(let j=0;j<27;j++)keep.push(A[i+j]);}A.length=n0;for(const v of keep)A.push(v);}
  // 屋簷的冰柱（高處）
  for(let x=-hw+1.4;x<hw-.6;x+=.55+R()*.5){const L0=.15+R()*.45;v21sTri(c.L,Tf([x-.05,ht,hd+.12]),Tf([x+.05,ht,hd+.12]),Tf([x,ht-L0,hd+.12]),v21sCol('#e9f2f8'),[Zx,0,Zz]);}
  // 朝上的面（屋頂、雨遮、陽台頂、冷氣頂）→ 積雪
  const A=c.L;for(let i=n0;i<A.length;i+=27){const ny=(A[i+4]+A[i+13]+A[i+22])/3,y=(A[i+1]+A[i+10]+A[i+19])/3;if(ny>.5&&y>y0+1.6){const k=.92+.06*((i/27)%3)/2;for(let j=0;j<3;j++){A[i+j*9+6]=EYE[0]*k;A[i+j*9+7]=EYE[1]*k;A[i+j*9+8]=EYE[2]*k*1.02;}}}}
 const grp=new THREE.Group();grp.userData.lbNo=1;grp.userData.g8=true;let tris=0;
 for(const c of chunks.values()){const m=v21sMesh([c.L,[],[]],mat,'L');if(m){m.userData.lbTown=1;grp.add(m);tris+=c.L.length/27;}
  if(c.W.length){const w=v21sMesh([c.W,[],[]],V21S.win,'W');if(w){w.userData.lbWin=1;grp.add(w);}}}
 world.add(grp);T.hqG=grp;T.mat=mat;T.tris=Math.round(tris);T.ms=+(performance.now()-t0).toFixed(1);}
// [VIS] 的遠景分級視窗（visWindowSetup）存了每個 IM 的原始矩陣，每 10 m 寫回去 → 換過的屋頂要同步更新它存的那份
function lbWinResync(o,n){const w=VIS2.win&&VIS2.win.find(q=>q.o===o);if(!w)return;const A=o.instanceMatrix.array,C=o.instanceColor?o.instanceColor.array:null,S=new Float32Array(n),idx=[...Array(n).keys()];
 for(let i=0;i<n;i++){const l=lbLoc(A[i*16+12],A[i*16+14]);S[i]=l?l.s:0;}idx.sort((a,b)=>S[a]-S[b]);const MS=new Float32Array(n*16),CS=C?new Float32Array(n*3):null,SS=new Float32Array(n);
 idx.forEach((j,k)=>{MS.set(A.subarray(j*16,j*16+16),k*16);if(C)CS.set(C.subarray(j*3,j*3+3),k*3);SS[k]=S[j];});Object.assign(w,{n,MS,CS,SS});VIS2.lastWinS=-1e9;}
function lbTownQ(){const T=LB.town;if(!T||!T.fac||!T.fac.parent)return;const hq=hqLevel()>=1;if(T.hqOn===hq)return;T.hqOn=hq;
 if(hq){lbNR(lbTownHQBuild,9192);}
 if(T.hqG)T.hqG.visible=hq;T.fac.material.visible=!hq;if(T.roof)T.roof.visible=!hq;if(T.signs)T.signs.visible=!hq;
 // 視窗每 10 m 會把 visible 設回去：高畫質時登記成「藏起來的」（visWinHidden 看 F24.townHidden）
 const hid=[T.roof,T.signs].filter(Boolean);F24.townHidden=(F24.townHidden||[]).filter(o=>!hid.includes(o)&&o.parent);if(hq)F24.townHidden.push(...hid);VIS2.lastWinS=-1e9;}
function lbTownFrame(){const T=LB.town;if(!T)return;if(!T.fac.parent){LB.town=null;return;}lbTownQ();
 if(T.hqG&&T.hqG.visible){const k=TOD.key;T.mat.color.setScalar(k==='night'?.5:k==='dusk'?.8:1);for(const m of T.hqG.children)if(m.userData.lbWin)m.visible=k==='night'||k==='dusk'||k==='dawn';}}

/* =====================================================================
   ③ 雪地樹（針葉）
   ===================================================================== */
// 所有畫質：樹冠每層外緣更不規則、往下垂（頂點數不變）
lbNR(()=>{const p=TREE_GEO.attributes.position,c=TREE_GEO.attributes.color,tk=TREE_GEO.attributes.vtk;const R=rng(77);
 for(let i=0;i<p.count;i++){if(tk&&tk.getX(i)>.5)continue;const x=p.getX(i),y=p.getY(i),z=p.getZ(i),r=Math.hypot(x,z);if(r<.25)continue;
  const a=Math.atan2(z,x),lum=c.getX(i)*.3+c.getY(i)*.5+c.getZ(i)*.2;const rim=lum<.3;   // 暗色＝每層下緣
  if(rim){const k=1+.16*Math.sin(a*7+y*2.1)+.1*Math.sin(a*13+y*5.3);p.setXYZ(i,x*k,y-.22*Math.max(0,Math.sin(a*6+y*3.3))-.08,z*k);}
  else{const k=1+.05*Math.sin(a*9+y*4);p.setXYZ(i,x*k,y,z*k);}}
 p.needsUpdate=true;TREE_GEO.computeVertexNormals();});
// 高畫質：有枝層的高細節針葉樹（樹幹同一根 → vtk、碰撞不變）
let LB_TREE_HQ=null;
function lbTreeHQGeo(){if(LB_TREE_HQ)return LB_TREE_HQ;return LB_TREE_HQ=lbNR(()=>{const R=rng(3131),dk=new THREE.Color(0x15291e),mid=new THREE.Color(0x26402f),sn=new THREE.Color(0xf4f7fa),c=new THREE.Color(),P=[],C=[];
  const tkG=new THREE.CylinderGeometry(.18,.25,1.2,6).toNonIndexed();tkG.translate(0,.6,0);const tp=tkG.attributes.position;for(let i=0;i<tp.count;i++){P.push(tp.getX(i),tp.getY(i),tp.getZ(i));C.push(.23,.18,.16);}
  const T=[[2.5,.35,1.35],[2.15,1.55,1.3],[1.85,2.65,1.25],[1.55,3.7,1.15],[1.22,4.7,1.05],[.9,5.6,.95],[.55,6.45,.85],[.25,7.15,.75]];
  const tri=(a,b,d,ca,cb,cd)=>{P.push(...a,...b,...d);C.push(ca.r,ca.g,ca.b,cb.r,cb.g,cb.b,cd.r,cd.g,cd.b);};
  T.forEach(([r,y0,h],ti)=>{const N=ti<5?14:10,ph=R()*6.28,top=[0,y0+h,0];const ring=[],mid1=[],under=[];
   for(let k=0;k<N;k++){const a=k/N*Math.PI*2+ph,lobe=k%2?1:.78+R()*.1,rr=r*lobe*(.93+R()*.14),droop=(k%2?.28:.12)*(1+ti*.04);
    ring.push([Math.cos(a)*rr,y0-droop,Math.sin(a)*rr]);mid1.push([Math.cos(a)*rr*.55,y0+h*.48,Math.sin(a)*rr*.55]);under.push([Math.cos(a)*rr*.35,y0+h*.18,Math.sin(a)*rr*.35]);}
   const snT=()=>c.copy(mid).lerp(sn,.55+R()*.45).clone(),snM=()=>c.copy(mid).lerp(sn,R()<.7?.6+R()*.4:.15).clone(),rimC=()=>c.copy(dk).lerp(mid,R()*.5).clone();
   for(let k=0;k<N;k++){const k2=(k+1)%N;tri(top,mid1[k2],mid1[k],snT(),snM(),snM());tri(mid1[k],mid1[k2],ring[k],snM(),snM(),rimC());tri(mid1[k2],ring[k2],ring[k],snM(),rimC(),rimC());
    tri(ring[k],ring[k2],under[k],dk,dk,dk);tri(ring[k2],under[k2],under[k],dk,dk,dk);}});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.computeVertexNormals();
  const n=g.attributes.position.count,a=new Float32Array(n);for(let i=0;i<n;i++)a[i]=Math.abs(C[i*3]-.23)<.01&&Math.abs(C[i*3+1]-.18)<.01?1:0;g.setAttribute('vtk',new THREE.BufferAttribute(a,1));
  g.computeBoundingSphere();return g;},3132);}
// 近景群組：45 m 內的針葉樹從原本的區塊「借」出來（原本那棵縮成 0），畫在 1 個 InstancedMesh（同一個材質、同一組 vtp）
function lbTreeSetup(){const T=LB.tree;if(T&&T.w===world)return T;if(T&&T.im&&T.im.parent)T.im.parent.remove(T.im);
 const src=treeIMs.filter(im=>im.material===MAT.tree&&im.parent&&(im.userData.visHi||im.geometry).attributes.vtp);
 const N=160,base=lbTreeHQGeo(),g=new THREE.BufferGeometry();for(const k in base.attributes)g.setAttribute(k,base.attributes[k]);
 g.setAttribute('vtp',new THREE.InstancedBufferAttribute(new Float32Array(N*4),4));g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e6);
 const im=new THREE.InstancedMesh(g,MAT.tree,N);im.count=0;im.frustumCulled=false;im.userData.lbNo=1;im.userData.lbTree=1;im.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(N*3).fill(1),3);
 if(src.length)world.add(im);
 const list=[],M=new THREE.Matrix4(),V=new THREE.Vector3();for(const s of src){const n=s.userData.full||s.instanceMatrix.count;for(let i=0;i<n;i++){s.getMatrixAt(i,M);if(Math.abs(M.elements[0])+Math.abs(M.elements[5])<1e-5)continue;V.setFromMatrixPosition(M);list.push({im:s,i,x:V.x,z:V.z,m:Float32Array.from(M.elements)});}}
 return LB.tree={w:world,im,src,list,lent:[],last:0,n:0};}
function lbTreeFrame(){if(!world||!L)return;const hq=hqLevel()>=1&&V22.E>=1;let T=LB.tree;if(!hq&&!(T&&T.lent.length))return;if(!T||T.w!==world){if(!hq)return;T=lbTreeSetup();}
 if(!T.list.length)return;LB.frame%8||lbTreeUpdate(T,hq);}
function lbTreeUpdate(T,hq){const cx=camera.position.x,cz=camera.position.z,R2=45*45;const Z=new THREE.Matrix4().makeScale(0,0,0).elements,touched=new Set();
 // 先還回去
 for(const o of T.lent){o.im.instanceMatrix.array.set(o.m,o.i*16);touched.add(o.im);}T.lent.length=0;
 const im=T.im,mat=im.instanceMatrix.array,vtp=im.geometry.attributes.vtp.array,col=im.instanceColor.array;let n=0;
 if(hq)for(const o of T.list){if(n>=160)break;const dx=o.x-cx,dz=o.z-cz;if(dx*dx+dz*dz>R2)continue;if(o.i>=o.im.count)continue;   // 這個畫質（QL）本來就沒畫的不借
  mat.set(o.m,n*16);const sv=(o.im.userData.visHi||o.im.geometry).attributes.vtp;vtp[n*4]=sv.getX(o.i);vtp[n*4+1]=sv.getY(o.i);vtp[n*4+2]=sv.getZ(o.i);vtp[n*4+3]=sv.getW(o.i);
  if(o.im.instanceColor){col[n*3]=o.im.instanceColor.getX(o.i);col[n*3+1]=o.im.instanceColor.getY(o.i);col[n*3+2]=o.im.instanceColor.getZ(o.i);}else{col[n*3]=col[n*3+1]=col[n*3+2]=1;}
  o.im.instanceMatrix.array.set(Z,o.i*16);touched.add(o.im);T.lent.push(o);n++;}
 for(const s of touched)s.instanceMatrix.needsUpdate=true;im.count=n;im.instanceMatrix.needsUpdate=true;im.geometry.attributes.vtp.needsUpdate=true;im.instanceColor.needsUpdate=true;im.visible=n>0;T.n=n;}

/* =====================================================================
   ④ 高速公路關的 ETC
   ===================================================================== */
function lbEtcBuild(lv,grp){if(!grp)return;for(const sp of GRU.spots){if(sp.k!=='etc')continue;const X=sp.s,h=pts[Math.min(Math.round(X),pts.length-1)].h;
 // 找出原本的方塊（位置、尺寸都對得上的）
 const near=(o,s,d,r)=>{const p=posAt(s,d);return Math.hypot(o.position.x-p.x,o.position.z-p.z)<r;};const gp=o=>o.geometry&&o.geometry.parameters||{};
 const old=[];for(const o of grp.children){if(!o.isMesh)continue;const q=gp(o);
  if(o.geometry.type==='BoxGeometry'&&((q.width===12&&q.height===.7)||(q.width===1.2&&q.height===.25)||(q.width===1&&q.height===2.4)||(q.width===.3&&q.height===5.2))&&near(o,X,0,9))old.push(o);}
 if(old.length<5)continue;for(const o of old){grp.remove(o);}
 const B=posAt(X,0),F=(s,d,y)=>{const p=posAt(X+s,d);return[p.x,p.y+y,p.z];};
 const mkF=(s,d)=>{const p=posAt(X+s,d);return new THREE.Matrix4().makeRotationY(p.h).setPosition(p.x,p.y,p.z);};   // 局部：x＝橫向（+＝左）、z＝沿路
 const box=(b,Fm,x0,y0,z0,x1,y1,z1,col)=>{const g=new THREE.BoxGeometry(Math.abs(x1-x0),y1-y0,Math.abs(z1-z0));g.translate((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);g.applyMatrix4(Fm);b.geo(g,col);};
 const cyl=(b,Fm,x,z,y0,y1,r,col,seg=12)=>{const g=new THREE.CylinderGeometry(r,r,y1-y0,seg);g.translate(x,(y0+y1)/2,z);g.applyMatrix4(Fm);b.geo(g,col);};
 const c=lbLin,WH=c('#eef0ee'),GY=c('#8d949b'),DG=c('#3b4148'),ST=c('#6f777f'),GL=c('#2c3a46'),GL2=c('#5c7488'),YL=c('#f2c200'),BK=c('#1e2024'),PU=c('#5b2a96'),GN=c('#1f8a4c'),RD=c('#d23a2a'),LT=c('#fff3cf'),CON=c('#bfc2c0');
 const F0=mkF(0,0);
 // 收費亭（兩側；佔地＝原本 1.0×2.0 的亭子）
 const I4=new THREE.Matrix4(),place=(m,F)=>{m.matrixAutoUpdate=false;m.matrix.copy(F);m.matrixWorldNeedsUpdate=true;return m;};
 const booths=[];for(const d of[3.6,-3.2]){const b=new CM.Buf(),Fw=mkF(0,d),Fm=I4;
  box(b,Fm,-.5,0,-1,.5,.25,1,CON);box(b,Fm,-.46,.25,-.96,.46,1.05,.96,WH);box(b,Fm,-.5,1.05,-1,.5,2.25,1,GL);   // 腰牆＋玻璃
  for(const z of[-1,-.33,.33,1])box(b,Fm,-.52,1.05,z-.04,.52,2.25,z+.04,GY);for(const x of[-.5,.5])box(b,Fm,x-.04,1.05,-1,x+.04,2.25,1,GY);
  box(b,Fm,-.5,1.0,-1.02,.5,1.07,1.02,GY);box(b,Fm,-.55,2.25,-1.05,.55,2.4,1.05,WH);box(b,Fm,-.5,2.4,-1,.5,2.45,1,DG);   // 屋簷
  box(b,Fm,(d>0?-1:1)*.51,1.25,-.25,(d>0?-1:1)*.53,1.75,.25,c('#2a2f35'));   // 收費窗口
  const m=place(new THREE.Mesh(b.build(),new THREE.MeshLambertMaterial({vertexColors:true})),Fw);m.userData.lbEtc=1;grp.add(m);booths.push(m);
  // 緩衝筒（安全島前端，高 0.85 m）：自己一個網格 → N5 給它自己的碰撞盒（看得到＝撞得到）
  {const bd=new CM.Buf();cyl(bd,Fm,0,-4.95,0,.85,.32,YL,14);cyl(bd,Fm,0,-4.95,.3,.46,.325,BK,14);cyl(bd,Fm,0,-4.95,.62,.78,.325,BK,14);
   const dm=place(new THREE.Mesh(bd.build(),new THREE.MeshLambertMaterial({vertexColors:true})),Fw);dm.userData.lbEtc=1;grp.add(dm);}}
 // 低的：安全島（原本 1.2×0.25×9）＋黃黑斜紋鼻端＋緩衝筒＋車道標線燈（全部 < 0.8 m，照舊不擋車）
 {const b=new CM.Buf();for(const d of[3.6,-3.2]){const Fm=mkF(0,d);box(b,Fm,-.6,0,-4.5,.6,.25,4.5,CON);box(b,Fm,-.6,.25,-4.5,.6,.27,4.5,c('#d7d9d6'));
   for(let k=0;k<6;k++){const z0=-4.5+k*.3;box(b,Fm,-.62,0,z0,.62,.29,z0+.3,k%2?BK:YL);}}
  const m=new THREE.Mesh(b.build(),new THREE.MeshLambertMaterial({vertexColors:true}));m.userData.lbEtc=1;grp.add(m);}
 // 上面：門架（兩根 H 型鋼柱從亭子頂到雨棚）、雨棚（白色面板＋紫色帶＋底部燈）、車道燈號、天線
 {const b=new CM.Buf();for(const d of[3.6,-3.2]){const Fm=mkF(0,d);box(b,Fm,-.16,2.45,-.08,.16,5.05,.08,ST);box(b,Fm,-.04,2.45,-.16,.04,5.05,.16,ST);}
  const Fc=mkF(1,.6);box(b,Fc,-6,4.95,-3,6,5.15,3,c('#cfd3d6'));box(b,Fc,-6.05,5.15,-3.05,6.05,5.75,3.05,WH);box(b,Fc,-6.08,5.3,-3.08,6.08,5.48,3.08,PU);
  box(b,Fc,-6.1,5.75,-3.1,6.1,5.82,3.1,GY);for(let x=-5;x<=5;x+=2.5)box(b,Fc,x-.6,4.92,-.15,x+.6,4.95,.15,LT);   // 底部燈
  for(let k=-2;k<=2;k++)box(b,Fc,k*2.4-.05,5.15,-3.06,k*2.4+.05,5.75,-3.04,GY);   // 封簷板分格
  // 車道燈號（綠箭頭＝可通行），天線
  const Fs=mkF(-2.6,.4);box(b,Fs,-.45,4.35,-.12,.45,4.85,.08,BK);box(b,Fs,-.3,4.45,-.13,0,4.75,-.12,GN);box(b,Fs,.02,4.45,-.13,.32,4.75,-.12,c('#203024'));
  box(b,mkF(-1.2,.3),-.06,4.0,-.06,.06,4.95,.06,ST);box(b,mkF(-1.2,.3),-.5,3.7,-.35,.5,4.0,.05,c('#d9dcde'));
  const m=new THREE.Mesh(b.build(),new THREE.MeshLambertMaterial({vertexColors:true}));m.userData.lbEtc=1;m.userData.lbNo=1;grp.add(m);}
 // 影子：雨棚（一塊長方形）、亭子
 const cp=posAt(X+1,.6);(LB.extra=LB.extra||[]).push({t:'box',x:cp.x,z:cp.z,y:B.y,H:5.8,h0:4.95,hx:6,hz:3,r:6,yaw:cp.h});
 LB.etc={X,old:old.length,booths:booths.length};}}

/* =====================================================================
   ⑤ 隧道內壁、PA 休憩所
   ===================================================================== */
let LB_TUNTEX=null;
function lbTunTex(){if(LB_TUNTEX)return LB_TUNTEX;LB_TUNTEX=canvasTex(256,256,(g,w,h)=>{const R=rng(4242);
 // v：0＝牆腳、1＝頂；下 0～0.34 白色內裝板（接縫、髒污），上面混凝土（模板接縫）；u 方向每 4 m 一格
 g.fillStyle='#ffffff';g.fillRect(0,0,w,h);const y34=h*(1-.34);
 g.fillStyle='#f1f1ec';g.fillRect(0,0,w,y34);for(let i=0;i<600;i++){g.fillStyle=`rgba(80,80,75,${.03+R()*.05})`;g.fillRect(R()*w,R()*y34,2+R()*6,1+R()*3);}
 for(let x=0;x<w;x+=64){g.fillStyle='rgba(60,60,55,.25)';g.fillRect(x,0,2,y34);}for(const y of[y34*.35,y34*.7]){g.fillStyle='rgba(60,60,55,.18)';g.fillRect(0,y,w,2);}
 g.fillStyle='#fbfbf7';g.fillRect(0,y34,w,h-y34);for(let x=0;x<w;x+=32){g.fillStyle='rgba(120,125,130,.35)';g.fillRect(x,y34,1.5,h-y34);}for(let y=y34+28;y<h;y+=28){g.fillStyle='rgba(120,125,130,.3)';g.fillRect(0,y,w,1.5);}
 const gr=g.createLinearGradient(0,h-26,0,h);gr.addColorStop(0,'rgba(60,55,50,0)');gr.addColorStop(1,'rgba(60,55,50,.45)');g.fillStyle=gr;g.fillRect(0,h-26,w,26);
 g.fillStyle='#2f2f2f';g.fillRect(0,y34-5,w,5);g.fillStyle='#ffffff';g.fillRect(248,0,8,8);});LB_TUNTEX.wrapS=THREE.RepeatWrapping;LB_TUNTEX.wrapT=THREE.ClampToEdgeWrapping;return LB_TUNTEX;}
// 設備：噴射風扇（頂部、每 120 m 兩台）、消防栓箱（紅，每 50 m）、緊急電話（綠框，每 200 m）、避難指示燈（綠，每 50 m 對面）
function lbTunEquip(s0,s1,W,Hf,yAt,side){const b=new CM.Buf(),c=lbLin,RD=c('#c8302a'),WH=c('#f2f2ee'),GN=c('#1e9a5a'),GY=c('#7d858c'),DK=c('#2a2e33'),LT=c('#e9fff0');
 const at=(s,d,y)=>{const p=posAt(s,d);return new THREE.Matrix4().makeRotationY(p.h).setPosition(p.x,p.y+y,p.z);};
 const box=(Fm,x0,y0,z0,x1,y1,z1,col)=>{const g=new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0);g.translate((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);g.applyMatrix4(Fm);b.geo(g,col);};
 for(let s=s0+40;s<s1-30;s+=120)for(const d of[-1.3,1.3]){const Fm=at(s,d,Hf(d)-.95);const g=new THREE.CylinderGeometry(.5,.5,3.2,14);g.rotateX(Math.PI/2);g.applyMatrix4(Fm);b.geo(g,GY);
  const r=new THREE.CylinderGeometry(.46,.46,.02,14);r.rotateX(Math.PI/2);r.translate(0,0,1.61);r.applyMatrix4(Fm);b.geo(r,DK);const r2=r.clone();box(Fm,-.05,.45,-.3,.05,.95,.3,GY);}
 for(let s=s0+25;s<s1-10;s+=50){const d=side*(W-.06);const Fm=at(s,d,0),sg=side;box(Fm,sg>0?-.06:-.02,.9,-.4,sg>0?.02:.06,1.7,.4,RD);box(Fm,sg>0?-.07:-.03,1.75,-.25,sg>0?.03:.07,2.0,.25,WH);
  const d2=-side*(W-.06),F2=at(s+25,d2,0);box(F2,-.05,2.6,-.35,.05,2.9,.35,GN);box(F2,-.06,2.65,-.3,.06,2.85,.3,LT);}
 for(let s=s0+100;s<s1-60;s+=200){const d=side*(W-.08),Fm=at(s,d,0);box(Fm,-.08,1.0,-.45,.08,2.1,.45,GN);box(Fm,-.09,1.15,-.35,.09,1.95,.35,c('#e8f2ea'));}
 return b;}
function lbTunApply(mesh,s0,s1,isV19){if(!mesh||mesh.userData.lbTun)return;mesh.userData.lbTun=1;const g=mesh.geometry,P=g.attributes.position,n=P.count,uv=new Float32Array(n*2);
 const p=new THREE.Vector3();let i0=0;for(let i=0;i<n;i++){p.fromBufferAttribute(P,i);const l=lbLoc(p.x,p.z);if(!l){uv[i*2]=0;uv[i*2+1]=.5;continue;}i0=l.i;const y=p.y-l.y;uv[i*2]=l.s/4;uv[i*2+1]=clamp(y/(isV19?7.4:5.6),0,1);}
 g.setAttribute('uv',new THREE.BufferAttribute(uv,2));mesh.material.map=lbTunTex();mesh.material.needsUpdate=true;
 // visApplyMats 會把「有貼圖的 MeshBasic」乘上夜間係數（招牌用）→ 隧道內壁是自己的燈照亮，不要變暗：標成 shared（換關時自己丟掉）
 mesh.material.userData.shared=true;(LB.tunMats=LB.tunMats||[]).push(mesh.material);
 // 設備併進同一個網格（材質一樣：頂點色×貼圖；設備的 uv 指到貼圖頂端的白色區）
 try{const W=isV19?4.95:5.15,Hf=d=>isV19?7.2:Math.sin(Math.acos(clamp(d/5.2,-1,1)))*5.6;const b=lbTunEquip(s0,s1,W,Hf,null,1);
  const eg=b.build(),en=eg.attributes.position.count;if(!en)return;
  const ng=g.index?g.toNonIndexed():g,nn=ng.attributes.position.count,pos=new Float32Array((nn+en)*3),col=new Float32Array((nn+en)*3),u2=new Float32Array((nn+en)*2);
  pos.set(ng.attributes.position.array,0);pos.set(eg.attributes.position.array,nn*3);col.set(ng.attributes.color.array,0);
  const ec=eg.attributes.color.array;for(let i=0;i<en*3;i++)col[nn*3+i]=ec[i]*.55;   // 牆是「自己的燈照亮」的暗色線性值，設備跟著提一點
  u2.set(ng.attributes.uv.array,0);for(let i=0;i<en;i++){u2[(nn+i)*2]=.988;u2[(nn+i)*2+1]=.988;}
  const out=new THREE.BufferGeometry();out.setAttribute('position',new THREE.BufferAttribute(pos,3));out.setAttribute('color',new THREE.BufferAttribute(col,3));out.setAttribute('uv',new THREE.BufferAttribute(u2,2));
  out.computeVertexNormals();out.computeBoundingSphere();const old=mesh.geometry;mesh.geometry=out;if(old!==ng)ng.dispose();old.dispose();LB.tun=(LB.tun||0)+1;}catch(e){lbLog(e,'tunnel equip');}}
// PA 休憩所：一棟（洗手間＋小賣店），玻璃門面、屋簷、販賣機；|d| 16～30 m（車開不到：路外 OPEN_D 10 m 就失敗）
function lbPaBuild(lv,grp){if(!lv.g19lot||lv.key!=='hwy'||!grp)return;const[s0,s1]=lv.g19lot,mid=(s0+s1)/2,p=posAt(mid,23),F=new THREE.Matrix4().makeRotationY(p.h).setPosition(p.x,lbGy(mid,23),p.z);
 const b=new CM.Buf(),c=lbLin,box=(x0,y0,z0,x1,y1,z1,col)=>{const g=new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0);g.translate((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);b.geo(g,col);};
 const WL=c('#d9d4c8'),RF=c('#4a5058'),GL=c('#3a4c5c'),FR=c('#c9ccd0'),WH=c('#f1f2ef'),BL=c('#2f5d8a'),RD=c('#b8322a'),CON=c('#a9aca8'),LT=c('#ffe9b8');
 // 局部：x＝離路（+＝遠離道路的方向在左側）、z＝沿路
 box(-5,-.3,-11,5,.25,11,CON);box(-4.5,.25,-10,4.5,4.2,10,WL);box(-5.4,4.2,-10.9,5.4,4.55,10.9,RF);box(-5.5,4.55,-11,5.5,4.62,11,c('#2e3338'));
 box(-4.56,.4,-8,-4.5,3.6,4,GL);for(let z=-8;z<=4;z+=2)box(-4.62,.4,z-.06,-4.5,3.6,z+.06,FR);box(-4.62,3.6,-8.1,-4.5,3.75,4.1,FR);
 box(-6.6,3.3,-6,-4.5,3.45,2,WH);for(const z of[-5.6,1.6])box(-6.5,0,z-.08,-6.34,3.3,z+.08,FR);   // 入口雨棚
 box(-4.62,.4,6,-4.5,2.6,9,c('#7d858c'));box(-4.64,2.7,6.2,-4.52,3.1,8.8,BL);box(-4.66,2.75,6.6,-4.54,3.05,7.1,WH);box(-4.66,2.75,7.9,-4.54,3.05,8.4,RD);   // 洗手間入口＋男女標示
 for(let k=0;k<4;k++){const z=-9.6+k*1.05;box(-5.4,0,z,-4.6,1.85,z+.95,k%2?WH:c('#c8ccd0'));box(-5.42,.95,z+.08,-5.38,1.75,z+.87,k%2?c('#3a6ea8'):c('#c8402a'));box(-5.42,.2,z+.08,-5.38,.85,z+.87,LT);}
 box(-6.4,0,-10.6,-6.0,1.0,-9.8,c('#6a6f74'));box(-6.5,1.0,-10.7,-5.9,1.1,-9.7,c('#4a4f54'));   // 灰皿／垃圾桶台
 const m=new THREE.Mesh(b.build(),new THREE.MeshLambertMaterial({vertexColors:true}));m.matrixAutoUpdate=false;m.matrix.copy(F);m.matrixWorldNeedsUpdate=true;m.userData.lbPa=1;grp.add(m);
 (LB.extra=LB.extra||[]).push({t:'box',x:p.x,z:p.z,y:F.elements[13],H:4.6,h0:0,hx:4.5,hz:10,r:10,yaw:p.h});
 // 停車格的白線（原本每條一個網格）→ 一個網格
 const S=lv.slot;if(!S)return;const lines=grp.children.filter(o=>o.isMesh&&o.geometry&&o.geometry.type==='PlaneGeometry'&&(()=>{const l=lbLoc(o.position.x,o.position.z);return l&&Math.abs(l.s-S.s)<20&&Math.abs(l.d-S.d)<2.2&&o.material&&o.material.isMeshBasicMaterial&&!o.material.map;})());
 if(lines.length>2){const parts=[];for(const o of lines){o.updateMatrix();const g=o.geometry.clone();g.applyMatrix4(o.matrix);parts.push(g);grp.remove(o);}const mg=mergeGeo(parts);const mm=new THREE.Mesh(mg,lines[0].material);mm.renderOrder=lines[0].renderOrder;grp.add(mm);LB.paLines=lines.length;}}

/* ---------- 掛勾 ---------- */
{const _t=gameTownBuild;gameTownBuild=function(lv){const r=_t.apply(this,arguments);try{lbNR(()=>lbTownBuild(lv),7310);}catch(e){lbLog(e,'town');}return r;};}
{const _g=g19Build;g19Build=function(lv){const n0=world?world.children.length:0;const r=_g.apply(this,arguments);try{const grp=world&&world.children.slice(n0).find(o=>o.isGroup&&o.userData.g8);LB.extra=LB.extra||[];
  if(grp){lbNR(()=>{lbEtcBuild(lv,grp);lbPaBuild(lv,grp);},7320);for(const o of grp.children)if(o.isMesh&&o.material&&o.material.isMeshBasicMaterial&&o.material.vertexColors&&o.material.side===THREE.DoubleSide&&G19.tun)lbTunApply(o,G19.tun[0],G19.tun[1],false);}}catch(e){lbLog(e,'g19');}return r;};}
{const _t=v19TunnelBuild;v19TunnelBuild=function(lv){const n0=world?world.children.length:0;const r=_t.apply(this,arguments);try{const T=lv.tunnel;for(const o of world.children.slice(n0))if(o.isMesh&&o.material&&o.material.isMeshBasicMaterial&&o.material.vertexColors&&o.geometry.index){lbTunApply(o,T.s0,T.s1,true);break;}}catch(e){lbLog(e,'v19 tunnel');}return r;};}
// N5 碰撞掃描時：借出去的樹先還回原本的區塊、近景群組藏起來（碰撞盒跟原本完全一樣）
function lbTreeRestore(){const T=LB.tree;if(!T)return;const touched=new Set();for(const o of T.lent){o.im.instanceMatrix.array.set(o.m,o.i*16);touched.add(o.im);}T.lent.length=0;for(const s of touched)s.instanceMatrix.needsUpdate=true;if(T.im){T.im.count=0;T.im.visible=false;}}
{const _n=n5StatBuild;n5StatBuild=function(){try{lbTreeRestore();}catch(e){}const im=LB.tree&&LB.tree.im,v=im&&im.visible;if(im)im.visible=false;try{return _n.apply(this,arguments);}finally{if(im)im.visible=!!v;}};}
// 換關：清掉上一關的額外影子來源（ETC、PA 在 g19Build 時重新登記）
{const _bw=buildWorld;buildWorld=function(lv){for(const m of LB.tunMats||[])try{m.dispose();}catch(e){}LB.tunMats=[];LB.extra=[];LB.town=null;LB.etc=null;LB.paLines=0;LB.tun=0;return _bw.apply(this,arguments);};}
// 每幀（裝在最外層：其他段落的建造都做完之後才建影子）
queueMicrotask(()=>queueMicrotask(()=>queueMicrotask(()=>queueMicrotask(()=>{const _vf=visFrame;visFrame=function(){const r=_vf.apply(this,arguments);
  try{if(world&&L&&state!=='menu'){LB.frame++;lbShFrame();lbTownFrame();lbTreeFrame();}}catch(e){lbLog(e,'frame');}return r;};}))));
// 樹的著色器：所有畫質加「朝上的面積雪、朝下的面暗」（三角形不變）
{const _s=MAT.tree.onBeforeCompile;MAT.tree.onBeforeCompile=function(sh,r){_s.call(this,sh,r);sh.vertexShader=sh.vertexShader.replace('vColor.xyz=c;',
  'vColor.xyz=c;\n if(!tk){float up=normalize(objectNormal).y;float sT=smoothstep(.45,.85,up)*clamp(sn*1.1,0.,1.)*step(.3,hN);vColor.xyz=mix(vColor.xyz,vec3(.92,.94,.97),sT*.55);vColor.xyz*=mix(.62,1.,smoothstep(-.7,.25,up));}');};
 const pk=MAT.tree.customProgramCacheKey;MAT.tree.customProgramCacheKey=function(){return 'lbtree|'+(pk?pk.call(this):'');};MAT.tree.needsUpdate=true;}
if(window.__dojo)window.__dojo.lb={LB,recv:()=>({meshes:LBR.list.length,big:LBR.big.length,grids:LBR.gn,tris:LBR.tris,ms:LBR.ms,gms:+LBR.gms.toFixed(1)}),build:()=>lbShBuild(),all:()=>lbShAll(),inst:()=>(LB.bk||[]).flatMap(B=>B.list||[]),stats:()=>Object.assign({},LB.stats,{town:LB.town?{n:LB.town.houses.length,hq:LB.town.hqOn,tris:LB.town.tris,ms:LB.town.ms}:null,tree:LB.tree?{n:LB.tree.n,list:LB.tree.list.length}:null,etc:LB.etc,tun:LB.tun,pa:LB.paLines})};
/* ===== [1.4-LOOKB] end ===== */
