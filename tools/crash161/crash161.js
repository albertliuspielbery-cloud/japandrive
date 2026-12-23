/* ===== [1.6.1-CRASH] 碰撞效果增強＋車損分區（使用者 2026-12-20：「碰撞的效果也可以增強 撞到車 人 動物 護欄 雪等等 以及車子的損壞程度」）=====
   盤點（改前就有、這段不改它們的判定與結果，只在 impactFx 之後加效果）：
   ・事故判定：wallForce（護欄 WALL.rail.thr 20 km/h、雪牆 18 km/h、高速擦撞 [CRASH] 50 km/h 連 2 秒）→ crashKind → runTick 的 pendFail；
     關卡障礙物（鹿 hitDeer／前車 bodyImpulse）；路線／市區 NPC（g19Crash、gameNpcCrash、visNpcCollide、kyHit、g23PedHit…）；
     [1.2-N5] n5Frame（車流車推開、路邊柱子／樹／建築 ≥20 km/h 事故、5–20 輕擦 crBump）；[CRASH] v24.2 輕微碰撞（<8 km/h 只扣成 B）；
     熊 b14Hit、猴 mk15Hit、無限雪路 endlessAccident（拖回車道）、[1.6-EMG] 事故處理練習（只是情境卡，不判撞擊）。
   ・撞擊效果的單一出口：impactFx（runTick 開頭；讀 sim.hitVn／hitKind／hitX..Z）。已經有：N5 分三級（輕 <8、中 8–22、重 ≥22 km/h）的
     Capacitor Haptics 震動、撞擊聲、鏡頭晃、火花／碎片／白煙（高畫質）、閃白、氣囊；[VIS] v21 凹痕＋車內小裂痕；[1.3-DMG] 刮痕、對方車凹、
     車燈破；[1.3-SMOKE] 白煙限時；[1.3-HITCH] 撞擊不頓（音訊節點、粒子預建）；F24 護欄彎折／柱子倒；VISD 雪牆凹痕、VISC 雪塊。
   這段加的（全部只是畫面／聲音，不寫 sim 的判定欄位、不吃遊戲的 Math.random）：
   ① 分材質：車（金屬＋塑膠）、護欄（金屬）、電線桿／牆／土堤（水泥）、樹（木頭）、雪牆（雪）、人／動物（soft）。
     撞擊音效多一層材質聲；粒子池（1 個 Points、200 顆上限、重複使用）：玻璃屑、塑膠／漆片、木屑、塵土、雪粉、雪塊、重損冒煙；
     鏡頭「頓一下」（往撞擊方向衝一下再彈回＋點頭，只在畫面那一刻位移，畫完還原）。
   ② 人／動物：不血腥。對方倒地（慢慢倒下，不飛出去；鹿／熊原本會被拋飛 → 改成被推倒）、畫面變暗＋「嚴重事故」提示＋警示音＋該怎麼做。
   ③ 車損：前／後／左／右四區累積（0–1），車殼依區域整體位移（車頭縮進、引擎蓋拱起、保險桿歪掉下垂、側面凹進），
     重損：輪子歪（外傾）、冒煙、車內擋風玻璃裂痕；駕駛：中重度往受損那側偏一點、嚴重時最高時速 60（不會卡死）。
     駕駛畫面左上角小車形圖示（四區變色，沒損壞不顯示）；結果頁顯示車損程度。重新開始／換關／從失誤前重練／無限路拖回時恢復。
     位移只用頂點座標（以車殼自己的外框分區），不依賴特定車殼的頂點結構；沒有 userData.body 的新車改掃整台車的網格。
   效能：粒子材質在預先編譯時一起編好（WARM_LIST）、標準畫質開始關卡時另外編一次；平常沒有損壞、沒有粒子時每幀只有幾個判斷。 */
const C161={off:false,R:rng(161161),z:[0,0,0,0],za:[0,0,0,0],zc:[0,0,0,0],fs:1,bs:1,hs:[[0,0],[0,0]],zs:[0,0],sub0:null,skew:0,lvl:0,peak:0,geo:null,cache:new WeakMap(),gen:null,
 jolt:{t:-99,a:0,fx:0,fz:1,ok:false,sv:null},fall:[],pts:null,mat:null,warmKey:'',smk:0,ui:{},log:[],cnt:{hit:0,soft:0,pts:0,shape:0,ms:0,maxMs:0,warm:0},
 why:'',whyT:-9,fq:0,lastT:-1,lastN:0,act:false,ban:0,eye:null,crack:null,inp:{thr:0,brk:0,steer:0},drive:{pull:0,cap:0}};
const C161_ZN=['前方','後方','左側','右側'],C161_LV=['','輕微','中度','嚴重'];
const C161_COL=['rgba(255,255,255,.16)','#f2c94c','#f2994a','#eb5757'];
function cr161NR(fn){const mr=Math.random;Math.random=C161.R;try{return fn();}finally{Math.random=mr;}}
function cr161Log(e,w){if((C161.err=(C161.err||0)+1)<6){try{__elog(e,'c161 '+w);}catch(_){}}}
function c161Live(){return state==='run'&&!guide.quiet&&!tut&&!!L&&!L.quiz;}
function c161ZL(a){return a<0.03?0:a<0.3?1:a<0.62?2:3;}
/* ---------- 材質 ---------- */
function c161StatAt(x,z){let best=null,bd=9;const f0=N5.fid;N5.fid=-(++C161.fq);   // n5StatNear 用 N5.fid 去重：這一幀 n5Frame 已經看過的盒子會被跳過 → 暫時換一個自己的編號
 try{n5StatNear(B=>{const d=(B.x-x)**2+(B.z-z)**2;if(d<bd){bd=d;best=B;}});}catch(e){}finally{N5.fid=f0;}return best;}
function c161Mat(kind,x,z){const H=N5.lastHit,rec=H&&stats.t-H.t<0.12,st=L&&L._st,why=(st&&st.pend&&st.pend.reason)||(stats.t-C161.whyT<0.3?C161.why:'');
 if(kind==='deer'||(rec&&H.kind==='soft')||(why&&N5_SOFT.test(why)))return 'soft';
 if(rec&&H.kind==='static'){const B=c161StatAt(x,z);return B&&B.kind==='tree'?'wood':B&&B.kind==='pole'?'pole':'concrete';}
 if(kind==='rail')return 'rail';
 if(kind==='snow'){try{if(f24Sum()||(settings.season&&settings.season!=='winter'&&(L.free||L.endless)))return 'bank';}catch(e){}return 'snow';}   // 沒有雪景的關卡（夏天路線、規則關）牆是土堤／水泥
 return 'car';}
const C161_MF={car:1,rail:.9,pole:1.1,concrete:1,wood:1,bank:.8,snow:.3,soft:.35};
/* ---------- 撞擊入口（impactFx 之後） ---------- */
function c161ZoneOf(x,z){const c=sim,D=(car&&car.userData.dims)||{front:2,rear:2.2,wid:1.7},dx=x-c.x,dz=z-c.z,cp=Math.cos(c.psi),sp=Math.sin(c.psi),lx=dx*cp-dz*sp,lz=dx*sp+dz*cp;
 const fz=lz>=0?lz/Math.max(.5,D.front):-lz/Math.max(.5,D.rear),fx=Math.abs(lx)/Math.max(.4,D.wid/2);return{lx,lz,fx,fz,zone:fz>=fx*0.85?(lz>=0?0:1):(lx>0?2:3)};}
function c161Hit(vn,kind,x,y,z){const c=sim,kmh=vn*KMH,mat=c161Mat(kind,x,z),tier=n5Tier(kmh,mat==='soft'?'soft':kind),t0=performance.now();
 const{lx,lz,fx,fz,zone}=c161ZoneOf(x,z);
 const head=clamp(vn/Math.max(c.speed,vn,0.1),0,1);C161.cnt.hit++;
 C161.log.push({t:+stats.t.toFixed(2),kmh:+kmh.toFixed(1),mat,tier,zone,head:+head.toFixed(2)});if(C161.log.length>30)C161.log.shift();
 // 鏡頭頓一下：往撞擊方向（車的座標）衝一下再彈回
 const n=Math.hypot(lx,lz)||1;Object.assign(C161.jolt,{t:stats.t,a:[0,.035,.075,.13][tier]*(mat==='snow'?.6:mat==='soft'?.7:1),fx:lx/n,fz:lz/n});
 const TM=C161.tm||(C161.tm={});let tq=performance.now();c161Snd(mat,tier,kmh);TM.snd=+(performance.now()-tq).toFixed(2);tq=performance.now();c161Spawn(mat,tier,x,y,z);TM.pts=+(performance.now()-tq).toFixed(2);tq=performance.now();
 // 車損：撞擊區域累積（人／動物、雪較少），角落分一點給旁邊那區
 const st1=st0(),acc=!!(st1&&(st1.pend||st1.wreck>0))||!!c.crashKind;if(acc)C161.acc=true;   // 這一下算不算事故（等結算／拖吊中、或剛撞上牆）
 if(mat!=='soft'||kmh>8){let inc=C161_MF[mat]*Math.pow(clamp((kmh-4)/40,0,1),1.15)*(0.8+0.2*head);
  // 同一區 0.4 秒內的連續接觸（貼著雪牆／車磨、彈一下又碰）只算最大的那一下，不一直累加
  const zt=C161.zt||(C161.zt=[-9,-9,-9,-9]),zi=C161.zi||(C161.zi=[0,0,0,0]);if(stats.t-zt[zone]<0.4){const add=Math.max(0,inc-zi[zone]);zi[zone]=Math.max(zi[zone],inc);inc=add;}else zi[zone]=inc;zt[zone]=stats.t;
  if(inc>0.002){const Z=C161.z,old=Z.slice();if(Z[zone]<0.005)C161.zc[zone]=zone<2?(lx>0?1:-1):lz;const sd=lx>=0?1:-1;
   const capZ=acc?1:Math.max(Z[zone],0.55);Z[zone]=Math.min(capZ,Z[zone]+inc);/* 輕擦一區最多 0.55（中度） */if(zone<2)c161SideAdd(zone,sd,inc,acc);
   {const j=zone<2&&fx>0.55?(lx>0?2:3):zone>=2&&fz>0.6?(lz>=0?0:1):-1;if(j>=0){const cj=acc?1:Math.max(Z[j],0.55);Z[j]=Math.min(cj,Z[j]+inc*0.3*(zone<2?fx:fz));if(j<2)c161SideAdd(j,sd,inc*0.3*fz,acc);}}   // 角落分一點給旁邊那區
   c161Level();c161Later();TM.shape=+(performance.now()-tq).toFixed(2);tq=performance.now();C161.uq=1;/* 小圖示下一幀才亮：在撞擊那一幀改版面，後面讀版面的程式會被迫重排（約 10 毫秒） */TM.ui=+(performance.now()-tq).toFixed(2);tq=performance.now();
   if(c161ZL(Math.max(...old))<3&&C161.lvl===3&&c161Live()&&!L.pad&&!(st0()&&st0().pend))coach(c161Side()>0?'車損嚴重：車子會往左偏、跑不快，慢慢開':'車損嚴重：車子會往右偏、跑不快，慢慢開','warn',3,5);}}
 if(mat==='soft'){tq=performance.now();c161Serious();TM.ser=+(performance.now()-tq).toFixed(2);}
 const ms=performance.now()-t0;C161.cnt.ms=+ms.toFixed(2);const all=+(ms+(C161.preMs||0)).toFixed(2);if(all>=C161.cnt.maxMs){C161.cnt.maxMs=all;C161.tmMax=Object.assign({pre:C161.preMs||0},TM);}C161.preMs=0;}
function st0(){return L&&L._st;}
/* 前後區各記左、右兩邊的損壞 hs[區][0 左／1 右]：先撞左再撞右，兩邊各自保留。z[區]＝整區（圖示、等級、煙用）；fs／bs＝前／後最近一次撞在左(+1)或右(-1) */
function c161Sd(zone){return(zone===0||zone===4?C161.fs:C161.bs)||1;}
function c161SideAdd(zone,sd,inc,acc){const h=C161.hs[zone],i=sd>0?0:1;if(zone)C161.bs=sd;else C161.fs=sd;h[i]=Math.max(h[i],Math.min(acc?1:Math.max(h[i],0.55),1-0.25*h[1-i],h[i]+inc));/* 另一側已經撞爛：這側最多 0.75（整個車頭／車尾再往內壓就會摺過頭、翻面） */C161.zs[zone]=C161.z[zone];}
function c161SideSync(){for(let k=0;k<2;k++){const z=C161.z[k],d=z-C161.zs[k],h=C161.hs[k];if(!d)continue;if(d>0){const i=c161Sd(k)>0?0:1;h[i]=Math.min(1,h[i]+d);}else{h[0]=Math.min(h[0],z);h[1]=Math.min(h[1],z);}C161.zs[k]=z;}}   // z 不是由 c161Hit 改的（測試、別段直接設）→ 差額算在 fs／bs 那一側
// 兩側的位移場各自會帶到另一側一點（比例 q）→ 換成各要套多少：左角、右角的深度＝各自的損壞，中間不會疊加超過；只撞一側時＝原值
function c161Mix(a,b,q){if(b<=q*a)return[a,0];if(a<=q*b)return[0,b];const d=1-q*q;return[(a-q*b)/d,(b-q*a)/d];}
const _c161hv=v=>clamp((v-0.45)/0.4,0,1);
// 要套的位移：zn 0–3 四區、4／5＝前／後的重撞部分；i＝這個幾何記已套量的格子
function c161Items(){c161SideSync();const H=C161.hs,Z=C161.z,o=[];for(let k=0;k<2;k++){const w=c161Mix(H[k][0],H[k][1],0.22);o.push({zn:k,sd:1,z:w[0],i:k*2},{zn:k,sd:-1,z:w[1],i:k*2+1});}
 o.push({zn:2,sd:1,z:Z[2],i:4},{zn:3,sd:-1,z:Z[3],i:5});for(let k=0;k<2;k++){const w=c161Mix(_c161hv(H[k][0]),_c161hv(H[k][1]),0.3);o.push({zn:4+k,sd:1,z:w[0],i:6+k*2},{zn:4+k,sd:-1,z:w[1],i:7+k*2});}return o;}
function c161Level(){const Z=C161.z,m=Math.max(...Z),s=Z[0]+Z[1]+Z[2]+Z[3];C161.tot=clamp(m+0.35*(s-m),0,C161.acc?1:0.6);/* 沒有事故：最多中度 */C161.lvl=c161ZL(C161.tot);C161.peak=Math.max(C161.peak,C161.lvl);C161.act=true;}
// 偏向：前方受損看撞在左右哪邊；側面看哪側比較重（+1＝往左）
function c161Side(){const Z=C161.z;if(Z[2]>Z[3]+0.1)return 1;if(Z[3]>Z[2]+0.1)return -1;const k=Z[0]>=Z[1]?0:1,h=C161.hs[k];return h[0]>h[1]+0.02?1:h[1]>h[0]+0.02?-1:c161Sd(k);}
/* ---------- 聲音（材質層；用 [1.3-HITCH] 備好的節點） ---------- */
function c161Snd(mat,tier,kmh){let bus=null;try{bus=n5Bus();}catch(e){}if(!bus)return;try{const t=audio.ctx.currentTime+0.004,R=C161.R;
 if(mat==='car'){for(let k=0;k<2+tier;k++)n5Noise(bus,t+k*0.011+R()*0.008,'bandpass',2400+R()*1500,3.2,0.045*tier,0.002,0.035);   // 塑膠保險桿裂
  if(tier>=2)for(let k=0;k<3+tier*2;k++)n5Tone(bus,t+0.02+R()*0.25,'sine',3800+R()*2600,3600+R()*2000,0.012+R()*0.012,0.05+R()*0.06);}   // 玻璃屑叮叮
 else if(mat==='rail'){n5Tone(bus,t,'sine',410,392,0.05*tier,0.9);n5Tone(bus,t,'sine',1120,1090,0.022*tier,0.55);n5Noise(bus,t,'bandpass',900,1.4,0.06*tier,0.003,0.2);}   // 護欄鋼板「嗡」
 else if(mat==='pole'){n5Noise(bus,t,'lowpass',115,0,0.28*tier,0.005,0.28);n5Tone(bus,t,'triangle',250,236,0.035*tier,0.5);n5Noise(bus,t+0.01,'bandpass',650,1,0.07*tier,0.004,0.22);}   // 水泥桿悶響＋號誌板共鳴
 else if(mat==='concrete'||mat==='bank'){n5Noise(bus,t,'lowpass',90,0,0.32*tier,0.005,0.32);n5Noise(bus,t+0.006,'bandpass',720,0.9,0.09*tier,0.004,0.28);}   // 牆／土堤：悶＋碎石
 else if(mat==='wood'){n5Tone(bus,t,'triangle',185,150,0.12*tier,0.2);n5Noise(bus,t,'bandpass',460,4,0.12*tier,0.003,0.13);
  if(tier>=2)for(let k=0;k<3;k++)n5Noise(bus,t+0.03+k*0.05+R()*0.03,'highpass',2400,0,0.05,0.002,0.05);}   // 樹幹「咚」＋樹枝斷裂
 else if(mat==='snow'){n5Noise(bus,t,'lowpass',125,0,0.2*tier,0.01,0.38);}   // 雪「噗」
 else if(mat==='soft'){for(let k=0;k<2;k++){n5Tone(bus,t+0.3+k*0.5,'square',880,880,0.035,0.2);n5Tone(bus,t+0.52+k*0.5,'square',660,660,0.035,0.24);}}   // 警示音（不是撞擊的寫實聲）
}catch(e){cr161Log(e,'snd');}}
/* ---------- 粒子池：1 個 Points（自己的 ShaderMaterial：每顆顏色、透明度、大小、軟／硬） ---------- */
const C161_N=200;
function c161Mat0(){if(C161.mat)return C161.mat;const u=THREE.UniformsUtils.merge([THREE.UniformsLib.fog]);u.px={value:500};u.map={value:flakeTex};
 C161.mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:true,uniforms:u,
  vertexShader:'attribute vec4 c;attribute vec2 s;varying vec4 vC;varying float vK;uniform float px;\n#include <fog_pars_vertex>\nvoid main(){vec4 mvPosition=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;vC=c;vK=s.y;gl_PointSize=c.a>0.?max(1.5,px*s.x/max(-mvPosition.z,.3)):0.;\n#include <fog_vertex>\n}',
  fragmentShader:'uniform sampler2D map;varying vec4 vC;varying float vK;\n#include <fog_pars_fragment>\nvoid main(){vec2 q=gl_PointCoord-.5;float a=vK>.5?step(abs(q.x)+abs(q.y)*1.6,.5):texture2D(map,gl_PointCoord).a;a*=vC.a;if(a<.01)discard;gl_FragColor=vec4(vC.rgb,a);\n#include <fog_fragment>\n}'});
 C161.mat.userData.shared=true;return C161.mat;}
function c161Pts(){if(C161.pts)return C161.pts;const N=C161_N,g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(N*3),3));g.setAttribute('c',new THREE.BufferAttribute(new Float32Array(N*4),4));g.setAttribute('s',new THREE.BufferAttribute(new Float32Array(N*2),2));
 const o=new THREE.Points(g,c161Mat0());o.frustumCulled=false;o.renderOrder=4;o.visible=false;o.userData.c161=1;scene.add(o);
 C161.pts={o,g,V:new Float32Array(N*3),L:new Float32Array(N),L0:new Float32Array(N),S0:new Float32Array(N),S1:new Float32Array(N),A0:new Float32Array(N),G:new Float32Array(N),DR:new Float32Array(N),GY:new Float32Array(N),K:new Uint8Array(N),RGB:new Float32Array(N*3),i:0,live:0,fol:new Uint8Array(N)};return C161.pts;}
// 種類：[軟/硬, 大小起, 大小終, 不透明, 重力, 阻力, 壽命, 顏色]
const C161_PT={glass:[1,.04,.04,.95,9.8,.4,1.7,[.82,.92,1]],chip:[1,.06,.06,1,9.8,.5,1.8,null],wood:[1,.07,.06,1,9.8,.6,1.9,[.5,.36,.22]],grit:[1,.05,.05,1,9.8,.5,1.5,[.55,.53,.5]],
 dust:[0,.5,1.7,.34,-.12,1.4,1.5,[.66,.62,.56]],powder:[0,.6,2.1,.6,.35,1.6,1.7,[.88,.91,.95]],chunk:[0,.2,.16,1,9.8,.4,2.4,[.8,.85,.91]],smoke:[0,.28,1.05,.2,-.55,.6,1.7,[.34,.34,.35]]};
function c161Emit(type,n,x,y,z,vx,vz,spd,up){if(n<=0)return;const P=c161Pts(),T=C161_PT[type],R=C161.R,pc=type==='chip'?c161Paint():null,gy=sim.y+0.03;
 for(let k=0;k<n;k++){const i=P.i;P.i=(P.i+1)%C161_N;const a=R()*Math.PI*2,sp=(spd||2.5)*(0.35+R()*0.8);
  P.g.attributes.position.array[i*3]=x+(R()-.5)*.35;P.g.attributes.position.array[i*3+1]=y+(R()-.5)*.25;P.g.attributes.position.array[i*3+2]=z+(R()-.5)*.35;
  P.V[i*3]=Math.cos(a)*sp+vx;P.V[i*3+1]=(up==null?1.6:up)*(0.4+R()*0.9);P.V[i*3+2]=Math.sin(a)*sp+vz;
  const life=T[6]*(0.7+R()*0.6);P.L[i]=life;P.L0[i]=life;P.S0[i]=T[1]*(0.7+R()*0.6);P.S1[i]=T[2]*(0.7+R()*0.6);P.A0[i]=T[3];P.G[i]=T[4];P.DR[i]=T[5];P.GY[i]=gy;P.K[i]=T[0];P.fol[i]=type==='smoke'?1:0;
  const col=pc?(R()<.72?pc:R()<.5?[.42,.43,.46]:[.75,.76,.78]):T[7];const j=R()*0.12-0.06;P.RGB[i*3]=clamp(col[0]+j,0,1);P.RGB[i*3+1]=clamp(col[1]+j,0,1);P.RGB[i*3+2]=clamp(col[2]+j,0,1);}
 P.live=C161_N;P.o.visible=true;C161.cnt.pts+=n;C161.act=true;}
function c161Paint(){try{const pc=carPaint(carColorHex()).userData.paintC;if(pc)return[pc.r,pc.g,pc.b];}catch(e){}return[.8,.8,.8];}
function c161Q(){const h=n5Hq();return h>=2?1.3:h>=1?1:0.55;}
function c161Spawn(mat,tier,x,y,z){if(mat==='soft')return;const q=c161Q(),[vx0,vz0]=playerVW(),vx=vx0*0.25,vz=vz0*0.25,N=k=>Math.round(k*q);
 if(mat==='car'){c161Emit('chip',N([0,4,10,18][tier]),x,y+.1,z,vx,vz,2.8,2.2);if(tier>=2)c161Emit('glass',N(tier===3?22:8),x,y+.2,z,vx,vz,2.4,2.4);if(tier===3)c161Emit('dust',N(2),x,y-.3,z,vx*.4,vz*.4,.6,.3);}
 else if(mat==='rail'){c161Emit('chip',N([0,3,6,12][tier]),x,y,z,vx,vz,2.4,1.4);if(tier>=2)c161Emit('grit',N(4*tier),x,y-.2,z,vx,vz,1.8,1.2);if(tier===3)c161Emit('glass',N(14),x,y+.15,z,vx,vz,2,1.6);}
 else if(mat==='pole'||mat==='concrete'){c161Emit('dust',N(2+2*tier),x,y-.15,z,vx*.3,vz*.3,.8,.5);c161Emit('grit',N(4*tier),x,y,z,vx,vz,2.2,1.5);c161Emit('chip',N(2*tier),x,y,z,vx,vz,2,1.4);if(tier===3)c161Emit('glass',N(14),x,y+.15,z,vx,vz,2,1.6);}
 else if(mat==='wood'){c161Emit('wood',N(6*tier),x,y+.1,z,vx,vz,2.4,1.9);c161Emit('dust',N(tier),x,y,z,vx*.3,vz*.3,.6,.4);c161Emit('chip',N(2*tier),x,y,z,vx,vz,2,1.4);}
 else if(mat==='bank'){c161Emit('dust',N(3+2*tier),x,y-.2,z,vx*.4,vz*.4,1,.5);c161Emit('grit',N(3*tier),x,y,z,vx,vz,2,1.4);}
 else if(mat==='snow'){c161Emit('powder',N(2+3*tier),x,y,z,vx*.5,vz*.5,1.2,.9);c161Emit('chunk',N(4*tier),x,y+.1,z,vx*.8,vz*.8,2.4,2.2);}}
function c161PtsTick(dt){const P=C161.pts;if(!P||!P.live)return;const pa=P.g.attributes.position.array,ca=P.g.attributes.c.array,sa=P.g.attributes.s.array;let any=0;
 const c=sim,mx=isFinite(C161.pcx)?c.x-C161.pcx:0,mz=isFinite(C161.pcz)?c.z-C161.pcz:0,fol=mx*mx+mz*mz<9;C161.pcx=c.x;C161.pcz=c.z;
 for(let i=0;i<C161_N;i++){if(P.L[i]<=0){ca[i*4+3]=0;continue;}P.L[i]-=dt;if(P.L[i]<=0){ca[i*4+3]=0;continue;}any++;const k=i*3;
  P.V[k+1]-=P.G[i]*dt;const d=Math.exp(-P.DR[i]*dt);P.V[k]*=d;P.V[k+2]*=d;if(P.K[i]===0)P.V[k+1]*=Math.exp(-0.8*dt);
  pa[k]+=P.V[k]*dt+(P.fol[i]&&fol?mx*0.9:0);pa[k+1]+=P.V[k+1]*dt;pa[k+2]+=P.V[k+2]*dt+(P.fol[i]&&fol?mz*0.9:0);
  if(pa[k+1]<P.GY[i]&&P.G[i]>0){pa[k+1]=P.GY[i];P.V[k+1]=Math.abs(P.V[k+1])>1.2?-P.V[k+1]*0.25:0;P.V[k]*=0.55;P.V[k+2]*=0.55;}   // 落地彈一下、滑一點就停
  const u=1-P.L[i]/P.L0[i],fade=Math.min(1,u/0.08)*Math.min(1,P.L[i]/Math.min(0.6,P.L0[i]*0.5));
  ca[i*4]=P.RGB[k];ca[i*4+1]=P.RGB[k+1];ca[i*4+2]=P.RGB[k+2];ca[i*4+3]=P.A0[i]*fade;sa[i*2]=P.S0[i]+(P.S1[i]-P.S0[i])*u;sa[i*2+1]=P.K[i];}
 P.g.attributes.position.needsUpdate=true;P.g.attributes.c.needsUpdate=true;P.g.attributes.s.needsUpdate=true;P.o.material.uniforms.px.value=renderer.domElement.height*0.5;
 P.live=any?C161_N:0;P.o.visible=any>0;C161.cnt.maxPts=Math.max(C161.cnt.maxPts||0,any);}
function c161PtsClear(){const P=C161.pts;if(!P)return;P.L.fill(0);P.g.attributes.c.array.fill(0);P.g.attributes.c.needsUpdate=true;P.live=0;P.o.visible=false;}
/* ---------- 車殼變形（依區域；只用頂點座標＋車殼外框，不看頂點結構） ---------- */
function c161Parts(){if(!car)return null;let P=V21D.parts;
 if(!P&&car.userData.body){try{if(typeof hitchPPartsInit==='function')hitchPPartsInit();}catch(e){}P=V21D.parts;
  if(!P){const raw=v21dParts();if(raw&&raw.length){for(const p of raw){const g=p.g0.clone();g.userData={};p.o.geometry=g;}V21D.parts=P=raw;}}}
 if((!P||!P.length)&&!car.userData.body){if(!C161.gen||C161.gen.car!==car){const out=[],wh=new Set(car.userData.wheels||[]);
   car.traverse(o=>{if(!o.isMesh||!o.geometry||!o.geometry.attributes.position||o.geometry===shadowGeo)return;for(let p=o;p&&p!==car;p=p.parent)if(wh.has(p))return;
    const g0=o.geometry,g=g0.clone();g.userData={};o.geometry=g;out.push({o,g0,kind:'body'});});out.car=car;C161.gen=out;}P=C161.gen;}
 return P&&P.length?P:null;}
function c161BB(P){const body=P.find(p=>p.kind==='body')||P[0],g0=body.g0;if(!g0.boundingBox)g0.computeBoundingBox();return g0.boundingBox;}
// 位移場（每單位損壞，車殼座標）。同位置的頂點位移一樣（只看位置＋法線方向：重複頂點在硬邊上才分開＝引擎蓋和葉子板的縫）→ 不裂縫；
// 壓縮率 < 1 → 不翻面。皺摺用三角波（尖的稜線，法線在稜線兩側不同 → 看得到亮暗面）。sd：撞在左(+1)／右(-1)。
function c161Prm(bb,zone,sd){const W2=Math.max(.4,(bb.max.x-bb.min.x)/2),zf=bb.max.z,zr=bb.min.z;return{W2,y0:bb.min.y,H:Math.max(.5,bb.max.y-bb.min.y),zf,zr,Lz:Math.min(.9,.2*(zf-zr)),Lx:Math.min(.38,.22*W2*2),sd:sd||c161Sd(zone),zc:C161.zc[zone]||0};}
const _c161ss=(a,b,v)=>{const t=v<=a?0:v>=b?1:(v-a)/(b-a);return t*t*(3-2*t);};
const _c161tri=u=>1-4*Math.abs(u-Math.floor(u+0.5));   // 三角波 −1..1（尖角＝稜線）
function c161G(x,y,z,zone,P,o,nx,ny,nz){o[0]=o[1]=o[2]=0;const yn=(y-P.y0)/P.H,xr=clamp(x/P.W2,-1,1);
 if(zone>=4){   // 4／5：重撞才有的（損壞值 0.45 以上才開始套）：引擎蓋 V 形拱起＋前緣翹起＋和葉子板之間的縫、保險桿脫鉤再垂、更深的皺摺
  const sg=zone===4?1:-1,ze=sg>0?P.zf:-P.zr,t=(sg*z-(ze-P.Lz))/P.Lz;if(t<=0)return 0;const e=_c161ss(0,1,t),side=0.5+0.5*P.sd*xr,k=e*(0.3+0.7*side);
  const hood=_c161ss(0.5,0.75,yn)*(1-_c161ss(1.05,1.5,y-P.y0)),low=1-_c161ss(0.3,0.46,yn),mid=_c161ss(0.28,0.5,yn)*(1-_c161ss(0.55,0.8,yn)),lam=1-Math.min(1,Math.abs(t-0.5)/0.5),fold=_c161tri(t*1.5+0.25)*_c161ss(0,0.35,t);
  o[1]+=hood*(0.2*lam*k+0.2*_c161ss(0.72,1,t)*(0.4+0.6*side));
  {const gw=hood*_c161ss(0.55,0.75,Math.abs(xr))*_c161ss(0.5,0.75,ny||0);if(gw>0){const g=gw*k*(0.6+0.4*Math.sin(z*23+x*7));o[1]+=0.06*g;o[0]+=-Math.sign(x)*0.035*g;}}   // 引擎蓋邊（法線朝上那面）抬起＝和葉子板之間的縫；位置、法線都平滑過渡
  o[1]+=-low*k*0.085*side+0.05*k*fold*mid;o[0]+=-0.03*k*Math.abs(fold)*mid*xr;o[0]+=0.03*k*low*(-P.sd);return k;}
 if(zone<2){const sg=zone===0?1:-1,ze=sg>0?P.zf:-P.zr,t=(sg*z-(ze-P.Lz))/P.Lz;if(t<=0)return 0;const e=_c161ss(0,1,t),side=0.5+0.5*P.sd*xr,k=e*(0.22+0.78*side);
  const hood=_c161ss(0.5,0.75,yn)*(1-_c161ss(1.05,1.5,y-P.y0)),low=1-_c161ss(0.3,0.46,yn),mid=_c161ss(0.28,0.5,yn)*(1-_c161ss(0.55,0.8,yn));   // 過渡帶寬（不壓扁三角形）
  // hood：離地約 1.35～1.8 m 以上不算引擎蓋（廂型車、露營車的車頂側板很長，抬一個角會整片扭掉）
  // 1 往車內縮（重撞撞擊角約 0.32 m、中度約 0.18 m；保險桿那層多一點）
  o[2]=-sg*(0.43+0.02*Math.sin(x*2.6+0.7))*k-sg*0.04*k*low;
  // 2 葉子板／車頭側面的皺摺：沿長度三道稜線（上下、內外交錯）
  const fold=_c161tri(t*1.5+0.25)*_c161ss(0,0.35,t);o[1]+=0.09*k*fold*mid;o[0]+=-0.08*k*Math.abs(fold)*mid*xr;
  // 3 引擎蓋：中段拱成淺 V（Λ 形稜線）、前緣翹起；靠葉子板那條邊再抬一點（硬邊上只有引擎蓋那面抬 → 出現不規則縫）
  const lam=1-Math.min(1,Math.abs(t-0.5)/0.5);o[1]+=hood*k*0.035*lam;   // 中度：引擎蓋只微微拱起（重撞的部分在 4／5）
  // 4 保險桿：撞擊側脫鉤下垂（8–12 cm）、整條往撞擊側歪
  o[1]+=-low*k*(0.035+0.045*side);o[0]+=0.03*k*low*(-P.sd);
  o[0]+=-0.085*k*e*xr;   // 角落往內擠（輪廓看得出歪）
  return k;}
 const sg=zone===2?1:-1,t=(sg*x-(P.W2-P.Lx))/P.Lx;if(t<=0)return 0;const pz=Math.exp(-((z-P.zc)**2)/(2*0.95*0.95));if(pz<0.01)return 0;
 const k=_c161ss(0,1,t)*pz*(1-0.5*_c161ss(0.7,0.95,yn));
 o[0]=-sg*0.13*k-sg*0.025*k*Math.abs(_c161tri((z-P.zc)*1.6));o[1]=-0.012*k;return k;}
// 一個零件在某區的位移（idx、g、J＝雅可比（重算法線）、w＝凹陷權重）。rest＝這個幾何的原始位置（細分過的幾何另外記）
const _c161o=[0,0,0],_c161a=[0,0,0];
function c161Rest(p,g){const u=g&&g.userData&&g.userData.c161rest;return u?u:{pos:p.g0.attributes.position.array,nor:p.g0.attributes.normal?p.g0.attributes.normal.array:null};}
function c161Field(p,zone,bb,g,sd){const P=c161Prm(bb,zone,sd),R=c161Rest(p,g||p.o.geometry),key=R.pos,ck=zone+'|'+(zone<2||zone>=4?P.sd:P.zc.toFixed(2))+'|'+bb.max.z.toFixed(3);
 const store=(zone<2||zone>=4)?C161.cache:(C161.sideC||(C161.sideC=new Map()));   // 前後區（含重撞 4／5）長期快取；側面區含撞擊點 → 只留到這一局（c161Reset 清掉）
 let m=store.get(key);if(!m){m={};store.set(key,m);}if(m[ck])return m[ck];
 const O=R.pos,NO=R.nor,n=O.length/3,idx=[],gg=[],J=[],w=[],E=0.008;
 for(let i=0;i<n;i++){const x=O[i*3],y=O[i*3+1],z=O[i*3+2],nx=NO?NO[i*3]:0,ny=NO?NO[i*3+1]:0,nz=NO?NO[i*3+2]:1;const k=c161G(x,y,z,zone,P,_c161o,nx,ny,nz);if(k<=0)continue;const g0=_c161o[0],g1=_c161o[1],g2=_c161o[2];
  idx.push(i);gg.push(g0,g1,g2);w.push(k);
  c161G(x+E,y,z,zone,P,_c161a,nx,ny,nz);J.push((_c161a[0]-g0)/E,(_c161a[1]-g1)/E,(_c161a[2]-g2)/E);
  c161G(x,y+E,z,zone,P,_c161a,nx,ny,nz);J.push((_c161a[0]-g0)/E,(_c161a[1]-g1)/E,(_c161a[2]-g2)/E);
  c161G(x,y,z+E,zone,P,_c161a,nx,ny,nz);J.push((_c161a[0]-g0)/E,(_c161a[1]-g1)/E,(_c161a[2]-g2)/E);}
 return m[ck]={idx:Int32Array.from(idx),g:Float32Array.from(gg),J:Float32Array.from(J),w:Float32Array.from(w)};}
/* ---- 撞擊區細分（只有車殼本體；非索引三角形）：載入時算好「哪個原三角形、哪組重心權重」，撞擊時只照表填值換幾何 ----
   一致細分：撞擊區（前或後、撞擊那一半）的三角形三邊都切，鄰邊被切到的三角形也跟著切那一邊（1→2、1→3），沒有 T 形接縫 → 不裂縫。 */
function c161Plan(g0,bb,zone,sd){const key=zone+'|'+sd,PL=C161.plans||(C161.plans=new WeakMap());let m=PL.get(g0);if(!m){m={};PL.set(g0,m);}if(m[key])return m[key];
 const A=g0.attributes.position;if(!A||g0.index||A.isInterleavedBufferAttribute||A.itemSize!==3||A.count%3)return m[key]=null;
 if(zone===1)return m[key]=c161PlanR(g0,bb,sd);
 const O=A.array,T=A.count/3,P=c161Prm(bb,zone,sd),sg=zone===0?1:-1,ze=sg>0?P.zf:-P.zr,q=v=>Math.round(v*2e4),vk=i=>q(O[i*3])+','+q(O[i*3+1])+','+q(O[i*3+2]),ek=(a,b)=>{const A1=vk(a),B1=vk(b);return A1<B1?A1+'|'+B1:B1+'|'+A1;};
 const cut=new Set();let nR=0,zm=Infinity,xm=Infinity;
 for(let t=0;t<T;t++){const i=t*3,cz=(O[i*3+2]+O[i*3+5]+O[i*3+8])/3,cx=(O[i*3]+O[i*3+3]+O[i*3+6])/3;if(sg*cz<ze-P.Lz-0.06||cx*sd<-0.18)continue;nR++;cut.add(ek(i,i+1));cut.add(ek(i+1,i+2));cut.add(ek(i+2,i));
  for(let k=0;k<3;k++){zm=Math.min(zm,sg*O[(i+k)*3+2]);xm=Math.min(xm,sd*O[(i+k)*3]);}}
 const nearV=v=>sg*O[v*3+2]>=zm-1e-3&&sd*O[v*3]>=xm-1e-3;   // 被切的邊兩端都在撞擊區外框裡 → 其他三角形不用查
 if(!nR)return m[key]=null;
 const src=[],w=[],V=[[1,0,0],[0,1,0],[0,0,1]],M=[[.5,.5,0],[0,.5,.5],[.5,0,.5]],put=(t,a)=>{src.push(t);w.push(a[0],a[1],a[2]);};
 for(let t=0;t<T;t++){const i=t*3,nn=(nearV(i)?1:0)+(nearV(i+1)?1:0)+(nearV(i+2)?1:0)>=2,e0=nn&&cut.has(ek(i,i+1)),e1=nn&&cut.has(ek(i+1,i+2)),e2=nn&&cut.has(ek(i+2,i)),v0=V[0],v1=V[1],v2=V[2],m01=M[0],m12=M[1],m20=M[2];let L;
  if(!e0&&!e1&&!e2)L=[v0,v1,v2];else if(e0&&e1&&e2)L=[v0,m01,m20,m01,v1,m12,m20,m12,v2,m01,m12,m20];
  else if(e0&&e1)L=[v0,m01,m12,m01,v1,m12,v0,m12,v2];else if(e1&&e2)L=[v0,v1,m12,v0,m12,m20,m20,m12,v2];else if(e2&&e0)L=[v0,m01,m20,m01,v1,v2,m01,v2,m20];
  else if(e0)L=[v0,m01,v2,m01,v1,v2];else if(e1)L=[v0,v1,m12,v0,m12,v2];else L=[v0,v1,m20,m20,v1,v2];
  for(const a of L)put(t,a);}
 const N=src.length,S=Int32Array.from(src),W=Float32Array.from(w),pos=new Float32Array(N*3),NA=g0.attributes.normal,nor=NA?new Float32Array(N*3):null;
 c161Interp(O,3,S,W,pos);if(NA){c161Interp(NA.array,3,S,W,nor);c161Norm(nor);}
 return m[key]={src:S,w:W,n:N,added:(N-A.count)/3,nR,rest:{pos,nor}};}
// 後方：貨斗側板、車頂邊這種從車中間一路拉到車尾的長三角形（1.8 m），只有車尾那個角被推動 → 整片掀開翻面。
// 先把伸進撞擊區的長邊切短（沿車長 0.5 m、橫向 0.8 m 以內；高不到 5 cm 的飾條、輪拱邊、溝槽再短一半。每輪對半切，共用那條邊的三角形一起切 → 不裂縫），再和前方一樣把撞擊那半切細。頂點用編號（切出來的中點也有編號），不靠座標比對。
function c161PlanR(g0,bb,sd){const O=g0.attributes.position.array,T=O.length/9,P=c161Prm(bb,1,sd),zb=-P.zr-P.Lz,q=v=>Math.round(v*2e4)+65536,ids=new Map(),X=[],Y=[],Zv=[];   // X＝左右、Y＝高；Zv＝往車尾的距離
 let V=new Array(T*3),S=new Array(T),W=new Array(T*9);const E=[1,0,0,0,1,0,0,0,1];
 for(let i=0;i<T*3;i++){const x=O[i*3],z=O[i*3+2],k=(q(x)*131072+q(O[i*3+1]))*131072+q(z);let id=ids.get(k);if(id===undefined){id=X.length;ids.set(k,id);X.push(x);Y.push(O[i*3+1]);Zv.push(-z);}V[i]=id;}
 for(let t=0;t<T;t++){S[t]=t;for(let j=0;j<9;j++)W[t*9+j]=E[j];}
 const cut=new Map(),ek=(a,b)=>a<b?a*4194304+b:b*4194304+a,add=(a,b)=>{const k=ek(a,b);if(!cut.has(k)){cut.set(k,X.length);X.push((X[a]+X[b])/2);Y.push((Y[a]+Y[b])/2);Zv.push((Zv[a]+Zv[b])/2);}},len=(a,b)=>Math.sqrt((X[a]-X[b])**2+(Y[a]-Y[b])**2+(Zv[a]-Zv[b])**2),
  thin=(a,b,c)=>{const l=len(a,b),m=len(b,c),n=len(c,a),h=(l+m+n)/2;return 2*Math.sqrt(Math.max(0,h*(h-l)*(h-m)*(h-n)))<0.05*Math.max(l,m,n);};   // 高不到 5 cm 的細長三角形
 const split=()=>{const V2=[],S2=[],W2=[],n=S.length;for(let t=0;t<n;t++){const a=V[t*3],b=V[t*3+1],c=V[t*3+2],ab=cut.get(ek(a,b)),bc=cut.get(ek(b,c)),ca=cut.get(ek(c,a)),I=[a,b,c,ab,bc,ca];let L;
   if(ab===undefined&&bc===undefined&&ca===undefined)L=[0,1,2];else if(ab!==undefined&&bc!==undefined&&ca!==undefined)L=[0,3,5,3,1,4,5,4,2,3,4,5];
   else if(ab!==undefined&&bc!==undefined)L=[0,3,4,3,1,4,0,4,2];else if(bc!==undefined&&ca!==undefined)L=[0,1,4,0,4,5,5,4,2];else if(ca!==undefined&&ab!==undefined)L=[0,3,5,3,1,2,3,2,5];
   else if(ab!==undefined)L=[0,3,2,3,1,2];else if(bc!==undefined)L=[0,1,4,0,4,2];else L=[0,1,5,5,1,2];
   for(const j of L){V2.push(I[j]);const o=t*9;for(let k=0;k<3;k++)W2.push(j<3?W[o+j*3+k]:(W[o+(j-3)*3+k]+W[o+((j-2)%3)*3+k])/2);}for(let k=0;k<L.length;k+=3)S2.push(S[t]);}
  V=V2;S=S2;W=W2;cut.clear();};
 for(let r=0;r<4;r++){for(let i=0;i<V.length;i+=3){if(Math.max(Zv[V[i]],Zv[V[i+1]],Zv[V[i+2]])<=zb+0.02)continue;const th=thin(V[i],V[i+1],V[i+2]),w=th?0.45:0.8,lz=th?0.25:0.5;for(let k=0;k<3;k++){const a=V[i+k],b=V[i+(k+1)%3];if(Math.max(Zv[a],Zv[b])>zb+0.02&&(Math.abs(Zv[a]-Zv[b])>lz||Math.abs(X[a]-X[b])>w))add(a,b);}}if(!cut.size)break;split();}
 let nR=0;for(let i=0;i<V.length;i+=3){const a=V[i],b=V[i+1],c=V[i+2];if((Zv[a]+Zv[b]+Zv[c])/3<zb-0.06||(X[a]+X[b]+X[c])/3*sd<-0.18)continue;nR++;add(a,b);add(b,c);add(c,a);}
 if(!nR)return null;split();
 const N=V.length,src=Int32Array.from({length:N},(_,j)=>S[(j/3)|0]),w=Float32Array.from(W),pos=new Float32Array(N*3),NA=g0.attributes.normal,nor=NA?new Float32Array(N*3):null;
 c161Interp(O,3,src,w,pos);if(NA){c161Interp(NA.array,3,src,w,nor);c161Norm(nor);}return{src,w,n:N,added:N/3-T,nR,rest:{pos,nor}};}
function c161Interp(a,sz,S,W,out){for(let j=0,N=S.length;j<N;j++){const b=S[j]*3,w0=W[j*3],w1=W[j*3+1],w2=W[j*3+2],o=j*sz,b0=b*sz,b1=(b+1)*sz,b2=(b+2)*sz;for(let c=0;c<sz;c++)out[o+c]=a[b0+c]*w0+a[b1+c]*w1+a[b2+c]*w2;}}
function c161Norm(a){for(let i=0;i<a.length;i+=3){const l=Math.hypot(a[i],a[i+1],a[i+2])||1;a[i]/=l;a[i+1]/=l;a[i+2]/=l;}}
// 照表建一份細分幾何（g＝來源：原始幾何或已經凹過的複本）
function c161SubGeo(g,PL,zone,sd){const G=new THREE.BufferGeometry();
 for(const name in g.attributes){const a=g.attributes[name];if(a.isInterleavedBufferAttribute)return null;const out=new Float32Array(PL.n*a.itemSize);c161Interp(a.array,a.itemSize,PL.src,PL.w,out);if(name==='normal')c161Norm(out);G.setAttribute(name,new THREE.BufferAttribute(out,a.itemSize,a.normalized));}
 G.userData={c161sub:zone+'|'+sd,c161rest:PL.rest};if(!g.boundingSphere)g.computeBoundingSphere();G.boundingSphere=g.boundingSphere.clone();G.boundingSphere.radius+=0.12;   // 變形最多往外 0.1 m（引擎蓋翹起）→ 撞擊時不用重算外接球
 if(g.boundingBox)G.boundingBox=g.boundingBox.clone();return G;}
// 備用：前方撞左／撞右各一份，開始關卡時建好（含 [1.3-HITCH] 凹痕用的分塊外框），撞擊時直接換上；用掉的下次開始關卡再補
function c161SpareFill(body,bb){const S=C161.spare||(C161.spare={});for(const sd of[1,-1]){const k='0|'+sd,o=S[k];if(o&&o.g0===body.g0)continue;if(o)o.g.dispose();delete S[k];const PL=c161Plan(body.g0,bb,0,sd);if(!PL)continue;
  const g=c161SubGeo(body.g0,PL,0,sd);if(!g)continue;try{const A=g.attributes.position;_hitchBox.set(A,{v:A.version,n:A.count,B:hitchBoxBuild(A.array,A.count)});}catch(e){}S[k]={g0:body.g0,g,added:PL.added};}}
// 第一次撞到前／後區時把車殼換成細分版；回傳新幾何或 null
function c161Subdiv(p,bb,zone,sd){const g=p.o.geometry;if(!g||g===p.g0||(g.userData&&g.userData.c161sub)||p.kind!=='body')return null;const A=g.attributes.position;if(!A||A.count!==p.g0.attributes.position.count)return null;
 const PL=c161Plan(p.g0,bb,zone,sd);if(!PL)return null;let clean=true;for(const k in g.attributes)if(g.attributes[k].version)clean=false;   // 還沒凹過、刮過
 const S=C161.spare,sp=S&&S[zone+'|'+sd];let G=null;if(clean&&sp&&sp.g0===p.g0){G=sp.g;delete S[zone+'|'+sd];C161.cnt.spare=(C161.cnt.spare||0)+1;}else G=c161SubGeo(g,PL,zone,sd);if(!G)return null;
 const ZA=C161.zaM||(C161.zaM=new WeakMap());const za=ZA.get(g);if(za)ZA.set(G,za.slice());
 p.o.geometry=G;g.dispose();if(!C161.sub0)C161.sub0=[zone,sd];C161.cnt.sub=(C161.cnt.sub||0)+1;C161.subAdded=PL.added;return G;}
// 撞擊那一刻、原本的凹痕還沒算之前先換上（這樣不用把凹痕、刮痕搬到新幾何）
function c161PreSwap(vn,kind,x,z){if(vn*KMH<6||kind==='deer'||!car||!car.userData.body)return;const h=c161ZoneOf(x,z);if(h.zone>1)return;const P=c161Parts();if(!P)return;const body=P.find(p=>p.kind==='body');if(!body)return;
 c161MemKey(body.g0);const s0=C161.sub0||[h.zone,h.lx>=0?1:-1];c161Subdiv(body,c161BB(P),s0[0],s0[1]);}
// 套位移：位置＋法線（n' ∝ (I+J)^-T n ≈ n − Jᵀn）＋凹處漆面稍暗。撞擊那一刻跑約 1.7 萬個頂點 → 只用陣列、不用 Math.hypot（慢），載入時先用小資料跑熱
function c161Apply(I,FG,FJ,FW,a,na,ca,cs,da,k0,k1){for(let j=0,n=I.length,L=a.length;j<n;j++){const vi=I[j],i=vi*3,k=j*3,q=j*9;if(i+2>=L)break;a[i]+=FG[k]*da;a[i+1]+=FG[k+1]*da;a[i+2]+=FG[k+2]*da;
  if(na){const nx=na[i],ny=na[i+1],nz=na[i+2],x=nx-(FJ[q]*nx+FJ[q+1]*ny+FJ[q+2]*nz)*da,y=ny-(FJ[q+3]*nx+FJ[q+4]*ny+FJ[q+5]*nz)*da,z=nz-(FJ[q+6]*nx+FJ[q+7]*ny+FJ[q+8]*nz)*da,l=1/(Math.sqrt(x*x+y*y+z*z)||1);na[i]=x*l;na[i+1]=y*l;na[i+2]=z*l;}
  if(ca){const w=0.22*FW[j],f=(1-w*k1)/(1-w*k0),c=vi*cs;ca[c]*=f;ca[c+1]*=f;ca[c+2]*=f;}}}
function c161Jit(){if(C161.jit)return;C161.jit=1;const N=600,I=new Int32Array(N),f=n=>new Float32Array(n).fill(0.01),a=f(N*3),na=f(N*3),ca=f(N*3),G=f(N*3),J=f(N*9),W=f(N);for(let i=0;i<N;i++)I[i]=i;for(let r=0;r<120;r++){c161Apply(I,G,J,W,a,na,ca,3,.01,0,.1);if(r%3===0)c161Apply(I,G,J,W,a,na,null,3,.01,0,.1);}}
// 車牌只有 4 個角，跟不上後面保險桿的凹凸 → 會半張埋進車殼。撞完把它整片擺在後面車殼最凸的地方前面 1 cm（傾斜照兩側）
function c161PlateCand(R,B,sg){const M=C161.platec||(C161.platec=new WeakMap());let m=M.get(R);if(!m)M.set(R,m={});if(m[sg])return m[sg];const L=[];for(let i=0;i<R.length;i+=3)if(R[i]>B.x0-0.3&&R[i]<B.x1+0.3&&R[i+1]>B.y0-0.06&&R[i+1]<B.y1+0.06&&sg*R[i+2]>B.z-0.25)L.push(i);return m[sg]=Int32Array.from(L);}
// 後車牌：照車殼的「面」找最凸的地方。保險桿那片很大、頂點不在車牌附近，只看頂點會漏掉 → 車牌被蓋掉一半（先撞過車頭時車尾沒細分，也會）
function c161PlateTri(R,D,B,sg,a,V){const M=C161.platec||(C161.platec=new WeakMap());let m=M.get(R);if(!m)M.set(R,m={});let L=m['t'+sg];
 if(!L){const o=[];for(let i=0;i<R.length;i+=9){const x0=Math.min(R[i],R[i+3],R[i+6]),x1=Math.max(R[i],R[i+3],R[i+6]),y0=Math.min(R[i+1],R[i+4],R[i+7]),y1=Math.max(R[i+1],R[i+4],R[i+7]);if(x1>B.x0-.2&&x0<B.x1+.2&&y1>B.y0-.2&&y0<B.y1+.2&&Math.max(sg*R[i+2],sg*R[i+5],sg*R[i+8])>B.z-.35)o.push(i);}L=m['t'+sg]=Int32Array.from(o);}
 let x0=9,x1=-9,y0=9,y1=-9;for(const i of V){x0=Math.min(x0,a[i]);x1=Math.max(x1,a[i]);y0=Math.min(y0,a[i+1]);y1=Math.max(y1,a[i+1]);}
 const S=[];for(let u=0;u<=6;u++)for(let v=0;v<=4;v++)S.push([x0+(x1-x0)*u/6,y0+(y1-y0)*v/4,-9]);
 for(const i of L){const ax=D[i],ay=D[i+1],bx=D[i+3]-ax,by=D[i+4]-ay,cx=D[i+6]-ax,cy=D[i+7]-ay,d=bx*cy-by*cx;if(Math.abs(d)<1e-9)continue;
  for(const q of S){const px=q[0]-ax,py=q[1]-ay,s=(px*cy-py*cx)/d,t=(bx*py-by*px)/d;if(s<-1e-4||t<-1e-4||s+t>1.0001)continue;const z=sg*(D[i+2]*(1-s-t)+D[i+5]*s+D[i+8]*t);if(z>q[2])q[2]=z;}}
 return S.filter(q=>q[2]>-8);}
function c161Plate(P,body){const p=P.find(q=>q.kind==='plate');if(!p||p.o.geometry===p.g0)return;const R0=p.g0.attributes.position.array,A=p.o.geometry.attributes.position,a=A.array;
 for(const sg of[1,-1]){if(!(C161.z[sg>0?0:1]>0.004))continue;const V=[],B={x0:9,x1:-9,y0:9,y1:-9,z:-9};
  for(let i=0;i<R0.length;i+=3){if(sg*R0[i+2]<=0)continue;V.push(i);B.x0=Math.min(B.x0,R0[i]);B.x1=Math.max(B.x1,R0[i]);B.y0=Math.min(B.y0,R0[i+1]);B.y1=Math.max(B.y1,R0[i+1]);B.z=Math.max(B.z,sg*R0[i+2]);}
  if(!V.length)continue;const L=c161PlateCand(c161Rest(body,body.o.geometry).pos,B,sg),D=body.o.geometry.attributes.position.array;if(!L.length&&sg>0)continue;const xm=(B.x0+B.x1)/2,w=Math.max(.05,B.x1-B.x0);let zl=-9,zr=-9;
  if(sg<0){const S=c161PlateTri(c161Rest(body,body.o.geometry).pos,D,B,sg,a,V);if(S.length>4){let x0=0,l=-9,r2=-9;for(const q of S)x0+=q[0]/S.length;for(const q of S)if(q[0]<x0)l=Math.max(l,q[2]);else r2=Math.max(r2,q[2]);
   const k=l<-8||r2<-8?0:clamp((r2-l)/w,-0.6,0.6);let up=-9;for(const q of S)up=Math.max(up,q[2]-k*(q[0]-x0));for(const i of V)a[i+2]=sg*(up+k*(a[i]-x0)+0.012);A.needsUpdate=true;continue;}if(!L.length)continue;}
  for(const i of L){const x=D[i],z=sg*D[i+2];if(x<xm){if(z>zl)zl=z;}else if(z>zr)zr=z;}if(zl<-8)zl=zr;if(zr<-8)zr=zl;
  const k=clamp((zr-zl)/(w*1.4),-0.5,0.5);let up=-9;for(const i of L)up=Math.max(up,sg*D[i+2]-k*(D[i]-xm));for(const i of V)a[i+2]=sg*(up+k*(R0[i]-xm)+0.01);A.needsUpdate=true;}}
// 前方外觀 2026-12-22 使用者已核准、定案不動。已知小差異：撞右前而且重撞時，燈罩、玻璃、車牌的「重撞部分」一直是用左側的位移（和車殼差 4～6 cm）；使用者 2026-12-23 決定改成右側＝1（車殼本體、撞左前都不受影響）；0＝原本的
const C161_FRFIX=1;
// 撞擊那一幀只算損壞值（原本這一幀還要算車殼、側面的位移場、車牌、燈罩、擦傷，比 1.6 多 20～50 毫秒，畫面會頓一下）：
//   外觀分到下一幀開始做，一幀一段：1 撞到的那一頭 → 2 側面 → 3 重撞的部分＋車牌 → 4 燈罩 → 5 擦傷（沒事做的段落直接跳過）。最慢 5 幀（約 0.08 秒）補完，那時碎片、鏡頭晃動還在。還沒補完又撞一下：這一輪做完再補一輪（連續擦撞時後面幾段才輪得到）。
//   要馬上看到完整結果的地方（換車重建、關掉重播）直接呼叫 c161Shape()＝一次做完；測試用 c161Flush()
function c161Later(){C161.retF=0.26*C161.z[0];C161.retR=0.26*C161.z[1];if(C161.q>0&&!C161.qw)C161.qr=1;else{C161.q=1;C161.qw=1;}}   // qw：撞擊那一幀的畫面更新不做
function c161Step(){const s=C161.q,t0=performance.now();let did=false;C161.q=s<5?s+1:C161.qr?1:0;if(s>=5)C161.qr=0;try{did=!!c161Shape(s);}catch(e){cr161Log(e,'step '+s);}if(did){const ms=performance.now()-t0,M=C161.stepMs||(C161.stepMs=[0,0,0,0,0,0]);M[s]=+Math.max(M[s],ms).toFixed(2);}return did;}
function c161StepTick(){if(C161.qw){C161.qw=0;return;}if(C161.uq){C161.uq=0;c161Ui();return;}if(!C161.q)return;cr161NR(()=>{for(let n=0;n<6&&C161.q;n++)if(c161Step())break;});}
function c161Flush(){C161.qw=0;if(C161.uq){C161.uq=0;c161Ui();}if(C161.q)cr161NR(()=>{for(let n=0;n<12&&C161.q;n++)c161Step();});}
function c161Shape(part){if(!part)C161.q=C161.qa=C161.qr=C161.qw=0;const P=c161Parts();if(!P)return false;const body=P.find(p=>p.kind==='body')||P[0];
 const ZA=C161.zaM||(C161.zaM=new WeakMap());   // 每個幾何自己記已經套了多少（幾何被換掉、換回來都不會重複套）
 const bb=c161BB(P);let any=false;
 c161MemKey(body.g0);
 if(!part||part<4)for(const it of c161Items()){const zn=it.zn,z1=it.z,zb=ZA.get(body.o.geometry);if(part&&part!==(zn<2?1:zn<4?2:3))continue;if(z1<0.004&&!(zb&&zb[it.i]>0))continue;
  if(zn!==2&&zn!==3)try{const s0=C161.sub0||[zn%4,it.sd];c161Subdiv(body,bb,s0[0],s0[1]);}catch(e){cr161Log(e,'subdiv');}   // 第一次凹的那一角先細分（一台車只細分一次；重建車、換畫質後照第一次那一角）
  for(const p of P){const g=p.o.geometry;if(g===p.g0)continue;let za=ZA.get(g);if(!za){za=[0,0,0,0,0,0,0,0,0,0];ZA.set(g,za);}const z0=za[it.i]||0,da=z1-z0;if(Math.abs(da)<0.004)continue;za[it.i]=z1;any=true;const A=g.attributes.position,Nn=g.attributes.normal,Cc=p.kind==='body'?g.attributes.color:null;if(!A||A.isInterleavedBufferAttribute||A.itemSize!==3)continue;
   const F=c161Field(p,zn,bb,g,zn===4&&p!==body&&!C161_FRFIX?1:it.sd);if(!F.idx.length)continue;const a=A.array,na=Nn&&!Nn.isInterleavedBufferAttribute?Nn.array:null,ca=Cc&&!Cc.isInterleavedBufferAttribute&&Cc.itemSize>=3?Cc.array:null,cs=Cc?Cc.itemSize:3;
   c161Apply(F.idx,F.g,F.J,F.w,a,na,ca,cs,da,Math.min(1,z0),Math.min(1,z1));
   A.needsUpdate=true;if(na)Nn.needsUpdate=true;if(ca)Cc.needsUpdate=true;if(p===body&&!(g.userData&&g.userData.c161sub))g.computeBoundingSphere();}}
 if(!part||part===1){C161.za=C161.z.slice();C161.retF=0.26*C161.z[0];C161.retR=0.26*C161.z[1];}if(any&&part)C161.qa=1;let did=any;
 if(part?C161.qa:any){if(!part||part===3){C161.cnt.shape++;try{c161Plate(P,body);}catch(e){cr161Log(e,'plate');}did=true;}if(!part||part===4){c161LampPlace();did=did||!!(C161.lamps&&C161.lamps.length);}if(!part||part===5){try{c161ScuffBuild(body,bb);}catch(e){cr161Log(e,'scuff');}did=true;}}
 if(part===5)C161.qa=0;return did;}
// 開始關卡時先算好：前區（撞左／撞右）的細分表與位移場、原幾何的位移場
function c161FieldRest(rest,zone,bb,sd){return c161Field(null,zone,bb,{userData:{c161rest:rest}},sd);}
function c161Prep(){const tp=performance.now();try{c161UiInit();/* 小圖示、提示卡先建好：第一次撞才建會讓那一幀重排版面 */c161Jit();if(!car)return;const P=car.userData.body?(V21D.parts||v21dParts()):null;if(!P||!P.length)return;const bb=c161BB(P),body=P.find(p=>p.kind==='body');if(body)c161MemKey(body.g0);
 for(const sd of[1,-1]){for(const p of P){const A=p.g0.attributes.position;if(!A||A.isInterleavedBufferAttribute||A.itemSize!==3)continue;for(const zn of[0,1,4,5]){if(p===body&&c161Plan(p.g0,bb,zn%4,sd))continue;c161Field(p,zn,bb,p.g0,sd);}}   // 車殼本體撞到就換細分版，原幾何的不用備
  if(body)for(const zn of[0,1]){const PL=c161Plan(body.g0,bb,zn,sd);if(PL){c161FieldRest(PL.rest,zn,bb,sd);c161FieldRest(PL.rest,zn+4,bb,sd);c161ScuffCand(PL.rest.pos,bb,zn,sd);}}}
 if(body)c161SpareFill(body,bb);c161ScuffMesh();}catch(e){cr161Log(e,'prep');}C161.prepMs=+(performance.now()-tp).toFixed(1);}
/* ---- 撞擊角的擦傷：灰色底漆＋銀色金屬刮痕（貼花：從車殼撞擊角附近的三角形複製一份，依面的方向投影貼圖，邊緣淡出） ---- */
function c161ScuffTex(){if(C161.stex)return C161.stex;const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),R=rng(16203);g.lineCap='round';
 for(let i=0;i<26;i++){const x=R()*256,y=R()*256,r=18+R()*40,gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(150,154,158,.55)');gr.addColorStop(1,'rgba(150,154,158,0)');g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,7);g.fill();}   // 底漆
 for(let i=0;i<170;i++){const y=R()*256,x=R()*256,l=30+R()*150,dy=(R()-.5)*14,t=R(),col=t<.5?'214,217,222':t<.8?'176,180,186':'245,245,242';
  for(const o of[0,-256,256]){g.strokeStyle='rgba('+col+','+(.35+R()*.5).toFixed(2)+')';g.lineWidth=.6+R()*1.8;g.beginPath();g.moveTo(x+o,y);g.lineTo(x+o+l,y+dy);g.stroke();}}   // 金屬刮痕（細長、同方向）
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.encoding=THREE.sRGBEncoding;t.userData={c161:1};return C161.stex=t;}
function c161ScuffMat(){if(C161.smat)return C161.smat;const m=new THREE.MeshLambertMaterial({map:c161ScuffTex(),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4});m.userData.shared=true;
 m.onBeforeCompile=sh=>{sh.vertexShader='attribute float fa;\nvarying float vFa;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n\tvFa=fa;');
  sh.fragmentShader='varying float vFa;\n'+sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n\tdiffuseColor.a*=vFa;');};m.customProgramCacheKey=()=>'c161scuff';return C161.smat=m;}
const C161_SCAP=24000;   // 最多四個角各一片（每片約 1,700～2,400 個三角形）
function c161ScuffMesh(){let m=C161.scuff;if(m)return m;const G=new THREE.BufferGeometry(),N=C161_SCAP;for(const[k,n]of[['position',3],['normal',3],['uv',2],['fa',1]])G.setAttribute(k,new THREE.BufferAttribute(new Float32Array(N*n),n));
 G.setDrawRange(0,0);m=new THREE.Mesh(G,c161ScuffMat());m.frustumCulled=false;m.renderOrder=2;m.visible=false;m.userData.c161=1;return C161.scuff=m;}
function c161ScuffC(P,zone){const sg=zone===0?1:-1;return[P.sd*P.W2*0.8,P.y0+P.H*0.42,(sg>0?P.zf:P.zr)-sg*0.2];}
// 撞擊角 0.7 m 內的三角形（載入時算好，撞擊時不用掃整台車）
function c161ScuffCand(R,bb,zone,sd){const M=C161.scand||(C161.scand=new WeakMap()),P=c161Prm(bb,zone,sd),k=zone+'|'+P.sd;let m=M.get(R);if(!m){m={};M.set(R,m);}if(m[k])return m[k];const[cx,cy,cz]=c161ScuffC(P,zone),out=[];
 for(let t=0,T=R.length/9;t<T;t++){const o=t*9,x=(R[o]+R[o+3]+R[o+6])/3,y=(R[o+1]+R[o+4]+R[o+7])/3,z=(R[o+2]+R[o+5]+R[o+8])/3;if(y<P.y0+0.08||y>P.y0+P.H*0.8)continue;if(Math.hypot(x-cx,(y-cy)*1.4,z-cz)<=0.7)out.push(t);}
 return m[k]=Int32Array.from(out);}
function c161ScuffBuild(body,bb){c161SideSync();const Q=[];for(let k=0;k<2;k++)for(const sd of[1,-1]){const v=C161.hs[k][sd>0?0:1];if(v>=0.12)Q.push([k,sd,v]);}if(!Q.length)return;Q.sort((p,q)=>q[2]-p[2]);   // 前後左右四個角，撞過的各貼一片（重的先）
 const g=body.o.geometry,A=g.attributes.position.array,NN=g.attributes.normal?g.attributes.normal.array:null,R=c161Rest(body,g).pos,m=c161ScuffMesh();if(m.parent!==body.o.parent)body.o.parent.add(m);
 m.position.copy(body.o.position);m.quaternion.copy(body.o.quaternion);m.scale.copy(body.o.scale);
 const G=m.geometry,PA=G.attributes.position.array,NA=G.attributes.normal.array,UV=G.attributes.uv.array,FA=G.attributes.fa.array;let n=0;C161.scuffQ=Q.map(q=>q[0]+'|'+q[1]);
 for(const[zone,sd,v]of Q){const P=c161Prm(bb,zone,sd),[cx,cy,cz]=c161ScuffC(P,zone),rad=0.35+0.35*Math.min(1,v),L=c161ScuffCand(R,bb,zone,sd),amt=Math.min(1,v*1.3);
 for(let q0=0;q0<L.length&&n<C161_SCAP-3;q0++){const o=L[q0]*9,x=(R[o]+R[o+3]+R[o+6])/3,y=(R[o+1]+R[o+4]+R[o+7])/3,z=(R[o+2]+R[o+5]+R[o+8])/3,dy=(y-cy)*1.4;if((x-cx)*(x-cx)+dy*dy+(z-cz)*(z-cz)>rad*rad)continue;
  let nx=0,ny=0,nz=0;if(NN){nx=NN[o]+NN[o+3]+NN[o+6];ny=NN[o+1]+NN[o+4]+NN[o+7];nz=NN[o+2]+NN[o+5]+NN[o+8];}if(ny>Math.sqrt(nx*nx+nz*nz)*1.2)continue;   // 只貼側面和正面（不貼引擎蓋上面）
  const front=Math.abs(nz)>Math.abs(nx);
  for(let j=0;j<3;j++){const q=o+j*3,rx=R[q],ry=R[q+1],rz=R[q+2],ey=(ry-cy)*1.4,dd=Math.sqrt((rx-cx)*(rx-cx)+ey*ey+(rz-cz)*(rz-cz)),fa=amt*clamp(1-dd/rad,0,1);
   PA[n*3]=A[q];PA[n*3+1]=A[q+1];PA[n*3+2]=A[q+2];if(NN){NA[n*3]=NN[q];NA[n*3+1]=NN[q+1];NA[n*3+2]=NN[q+2];}UV[n*2]=(front?rx:rz)/0.55;UV[n*2+1]=ry/0.55;FA[n]=Math.min(1,fa*1.6);n++;}}}
 G.setDrawRange(0,n);for(const k of['position','normal','uv','fa']){const a=G.attributes[k];a.updateRange.count=n*a.itemSize;a.needsUpdate=true;}m.visible=n>0;C161.scuffN=n/3;}
function c161ScuffClear(){const m=C161.scuff;if(m){if(m.parent)m.parent.remove(m);m.geometry.setDrawRange(0,0);m.visible=false;}}
/* ---------- 車燈破：燈罩整片變暗一點＋貼一張碎裂紋（不再逐頂點亂數變黑，看起來像挖洞） ---------- */
// [1.3-DMG] dmgLampBreak 原本每個頂點亂數變暗到 14–38%（低面數燈罩會變成一塊塊黑三角）→ 改成該側整片 ×0.62；玩家車另外貼碎裂紋
{const _lb=dmgLampBreak;dmgLampBreak=function(p,k){if(C161.off)return _lb.apply(this,arguments);try{const g=p.o.geometry,A=g.attributes.position,C=g.attributes.color;if(!C)return;
  for(let i=0;i<A.count;i++){if((A.getX(i)<0?0:1)!==k)continue;C.setXYZ(i,C.getX(i)*0.62,C.getY(i)*0.62,C.getZ(i)*0.62);}C.needsUpdate=true;
  if(CAR_SH&&p.o.material===CAR_SH.hl){if(!DMG.hlVC){DMG.hlVC=new THREE.MeshBasicMaterial({color:CAR_SH.hl.color.getHex(),vertexColors:true});DMG.hlVC.userData.shared=true;}if(!p.m0)p.m0=p.o.material;p.o.material=DMG.hlVC;}
  if(V21D.parts&&V21D.parts.includes(p))cr161NR(()=>c161LampCrack(p,k));}catch(e){cr161Log(e,'lamp');}};}
/* [1.3-DMG] 刮痕／燈罩貼花的貼圖（dmgTex）：上半部擦痕裡有深色粗線、下半部燈罩區是半透明黑底＋黑色碎塊 → 在車身上看起來像黑洞、破面。
   換成：上半部＝沿刮擦方向的細長淺色擦痕（灰色底漆、銀色金屬、亮邊），沒有深色；下半部＝淺色霧面＋白色碎裂紋，沒有黑塊。UV 配置不變（貼花幾何照舊）。 */
function c161DmgTex(){if(C161.dtex)return C161.dtex;const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),R=rng(16191);g.lineCap='round';
 const ln=(x,y,l,w,col,a,dy)=>{for(const o of[0,-256,256]){g.strokeStyle='rgba('+col+','+a.toFixed(3)+')';g.lineWidth=w;g.beginPath();g.moveTo(x+o,y);g.lineTo(x+o+l,y+dy);g.stroke();}};
 for(let i=0;i<240;i++){const y=16+R()*96,e=Math.pow(Math.max(0,1-Math.abs(y-64)/50),.7),t=R();
  const col=t<.45?'158,162,168':t<.85?'204,207,212':'240,240,236';ln(R()*256,y,40+R()*190,.45+R()*1.1,col,(.3+R()*.5)*e,(R()-.5)*1.6);}
 for(let i=0;i<30;i++){const y=40+R()*48;ln(R()*256,y,30+R()*120,1.4+R()*1.6,'176,180,186',.16+R()*.16,(R()-.5)*1.2);}   // 寬一點的淡灰擦痕（底漆）
 g.save();g.beginPath();g.rect(5,137,246,110);g.clip();g.fillStyle='rgba(225,231,238,.14)';g.fillRect(0,128,256,128);
 for(const[cx,cy]of[[90+R()*30,180+R()*20],[170+R()*30,200+R()*20]]){g.strokeStyle='rgba(240,244,248,.85)';
  for(let k=0;k<13;k++){let a=k/13*Math.PI*2+R()*.4,x=cx,y=cy;g.lineWidth=.8+R()*1.1;g.beginPath();g.moveTo(x,y);for(let q=0;q<5;q++){a+=(R()-.5)*.7;const l=8+R()*16;x+=Math.cos(a)*l;y+=Math.sin(a)*l;g.lineTo(x,y);}g.stroke();}
  for(const rr of[10,22,36]){g.lineWidth=.8;for(let k=0;k<8;k++){const a=k/8*Math.PI*2+R()*.4;g.beginPath();g.arc(cx,cy,rr+R()*5,a,a+.35+R()*.4);g.stroke();}}}
 g.restore();const tx=new THREE.CanvasTexture(c);tx.wrapS=THREE.RepeatWrapping;tx.wrapT=THREE.ClampToEdgeWrapping;tx.encoding=THREE.sRGBEncoding;tx.anisotropy=4;tx.userData={c161:1};return C161.dtex=tx;}
{const _dt=dmgTex;dmgTex=function(){if(C161.off)return _dt.apply(this,arguments);const t=c161DmgTex();DMG.tex=t;if(DMG.mat&&DMG.mat.map!==t){DMG.mat.map=t;DMG.mat.needsUpdate=true;}return t;};}
try{if(DMG.mat&&!C161.off){DMG.mat.map=c161DmgTex();DMG.tex=DMG.mat.map;}}catch(e){}
// 玩家車破燈：不再疊 [1.3-DMG] 的燈罩貼花（c161LampCrack 已經貼了碎裂紋），燈破、光暈關掉照舊
{const _pl=dmgPLamps;dmgPLamps=function(){const r=_pl.apply(this,arguments);try{const P=DMG.p;if(!C161.off&&P&&P.car===car&&P.ls&&P.ls.length){P.ls.length=0;P.dirty=true;dmgPFlush(true);}}catch(e){cr161Log(e,'plamp');}return r;};}
function c161LampTex(chunk){const key=chunk?'ltex2':'ltex';if(C161[key])return C161[key];const c=document.createElement('canvas');c.width=512;c.height=256;const g=c.getContext('2d'),R=rng(16211);g.lineCap='round';g.lineJoin='round';
 g.fillStyle=chunk?'rgba(70,74,80,.5)':'rgba(120,126,132,.35)';g.fillRect(0,0,512,256);   // 燈罩碎了：灰色霧面（燈不亮）
 if(chunk)for(const[x0,y0,r]of[[60+R()*40,70+R()*110,64],[200+R()*40,80+R()*90,74],[340+R()*40,70+R()*110,60],[460+R()*30,90+R()*80,56]]){g.fillStyle='rgba(62,65,70,.94)';g.beginPath();for(let k=0;k<9;k++){const a=k/9*Math.PI*2+R()*.35,d=r*(.55+R()*.6);g.lineTo(x0+Math.cos(a)*d,y0+Math.sin(a)*d*.8);}g.closePath();g.fill();   // 缺角：露出深灰燈座
  g.strokeStyle='rgba(30,32,36,.6)';g.lineWidth=3;g.stroke();}
 for(let k=0;k<22;k++){let x=R()*512,y=R()*256,a=R()*7;g.beginPath();g.moveTo(x,y);for(let s=0;s<7;s++){a+=(R()-.5)*.9;const l=18+R()*40;x+=Math.cos(a)*l;y+=Math.sin(a)*l;g.lineTo(x,y);}
  g.strokeStyle='rgba(40,42,46,.55)';g.lineWidth=4.5;g.stroke();g.strokeStyle='rgba(250,252,255,.95)';g.lineWidth=2;g.stroke();}   // 粗裂紋（白色亮邊＋深色陰影）
 const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.userData={c161:1};return C161[key]=t;}   // sRGB：不然深灰燈座會被提亮成中灰，看不出缺角
function c161LampMat(chunk){const key=chunk?'lmat2':'lmat';if(!C161[key]){C161[key]=new THREE.MeshBasicMaterial({map:c161LampTex(chunk),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6,opacity:0.95});C161[key].userData.shared=true;}return C161[key];}
// 燈罩碎裂紋：把那一側燈罩自己的三角形複製一份貼上（跟著燈罩的形狀、跟著車殼位移），UV 用燈罩外框；重撞換有缺角（深灰燈座）的貼圖
function c161LampCrack(p,k){const L=C161.lamps||(C161.lamps=[]);if(L.some(q=>q.p===p&&q.k===k))return;const c=dmgLampC(p.g0)[k];if(!c||!c.n)return;
 const n=p.g0.attributes.position.count,G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));G.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(n*2),2));G.setDrawRange(0,0);
 const m=new THREE.Mesh(G,c161LampMat(false));m.userData.c161=1;m.renderOrder=3;m.frustumCulled=false;p.o.parent.add(m);L.push({p,k,m,c});C161.qa=1;if(!C161.q){C161.q=4;C161.qw=1;}}   // 裂紋照燈罩變形後的面貼：排到後面幾幀（撞擊那一幀燈罩還沒變形，先貼也要重貼）
function c161LampPlace(){const L=C161.lamps;if(!L||!L.length)return;c161SideSync();
 for(const q of L){const g=q.p.o.geometry,A=g.attributes.position.array,T=A.length/9,c=q.c,w=Math.max(.05,c.x1-c.x0),h=Math.max(.04,c.y1-c.y0),G=q.m.geometry,PA=G.attributes.position.array,UV=G.attributes.uv.array;let n=0;
  for(let t=0;t<T&&(n+3)*3<=PA.length;t++){const o=t*9,cx=(A[o]+A[o+3]+A[o+6])/3;if((cx<0?0:1)!==q.k)continue;for(let j=0;j<3;j++){const v=o+j*3;PA[n*3]=A[v];PA[n*3+1]=A[v+1];PA[n*3+2]=A[v+2];UV[n*2]=clamp((A[v]-c.x0)/w,0,1);UV[n*2+1]=clamp((A[v+1]-c.y0)/h,0,1);n++;}}
  G.setDrawRange(0,n);G.attributes.position.needsUpdate=G.attributes.uv.needsUpdate=true;G.computeBoundingSphere();q.m.position.copy(q.p.o.position);q.m.quaternion.copy(q.p.o.quaternion);q.m.scale.copy(q.p.o.scale);
  const i=(c.x0+c.x1)/2>=0?0:1,mat=c161LampMat(c.z1>0&&C161.hs[0][i]>=0.6||c.z0<0&&C161.hs[1][i]>=0.6);   // 有些車的頭燈零件連著車尾的倒車燈 → 看它伸到哪一頭
 if(q.m.material!==mat)q.m.material=mat;}}
function c161LampClear(){for(const q of C161.lamps||[]){if(q.m.parent)q.m.parent.remove(q.m);q.m.geometry.dispose();}if(C161.lamps)C161.lamps.length=0;}
/* ---------- 輪子歪、冒煙、駕駛 ---------- */
function c161Wheels(on){const w=car&&car.userData.wheels;if(!w)return;const Z=C161.z;
 for(let i=0;i<w.length;i++){const o=w[i];if(!o)continue;const left=o.position.x>0,front=o.position.z>0;let a=0;
  if(on){const zf=front?Math.max(C161.hs[0][left?0:1],Z[0]*0.25):Z[1]*0.6,zs=left?Z[2]:Z[3];a=clamp((Math.max(zf,zs)-0.3)/0.4,0,1)*0.125;}   // 重損約 7 度
  o.rotation.z=left?a:-a;if(!front)o.rotation.y=on?(left?-a:a)*0.5:0;else if(on)o.rotation.y+=(left?-a:a)*0.4;}}
function c161Smoke(dt){if(!(C161.z[0]>=0.6||C161.lvl===3&&C161.z[0]>=0.4)||!car||VIEW.cockpit||state!=='run')return;const c=sim,D=car.userData.dims||{},f=(D.front||2)-0.5,fx=Math.sin(c.psi),fz=Math.cos(c.psi);
 C161.smk+=dt*(n5Hq()>=1?2.2:1.4);while(C161.smk>=1){C161.smk--;c161Emit('smoke',1,c.x+fx*f,c.y+0.95,c.z+fz*f,(C161.R()-.5)*.3,(C161.R()-.5)*.3,.25,.6);}}
// 重損：往受損那側偏一點（方向盤偏 0.012～0.03）、嚴重時最高時速 60；示範、教練、題庫不動
function c161Drive(inp){const D=C161.drive;D.pull=0;D.cap=0;if(!C161.act||C161.off||!inp||guide.demo||guide.quiet||tut||!L||L.quiz||L.pad||!c161Live())return inp;
 const st=st0();if(st&&(st.pend||st.wreck>0))return inp;   // 已經判定事故、等結算／拖吊：不動
 if(!C161.acc)return inp;   // 只有事故造成的損壞才會偏、限速（輕擦不會）
 const Z=C161.z,sev=Math.max(Z[0]*0.9,Z[2],Z[3]);if(sev<0.45&&C161.lvl<3)return inp;
 D.pull=c161Side()*(0.012+0.018*clamp((sev-0.45)/0.55,0,1));D.cap=C161.lvl===3?60:0;const o=C161.inp;for(const k in inp)o[k]=inp[k];
 o.steer=clamp((inp.steer||0)+D.pull,-1,1);if(D.cap&&inp.thr>0){const kmh=sim.speed*KMH;if(kmh>D.cap-4)o.thr=inp.thr*clamp((D.cap-kmh)/4,0,1);}return o;}
/* ---------- 人／動物：倒下（不飛出去）、畫面變暗、嚴重事故提示 ---------- */
const _c161Q=new THREE.Quaternion(),_c161Q2=new THREE.Quaternion(),_c161A=new THREE.Vector3(),_c161B=new THREE.Box3(),_c161S=new THREE.Vector3();
function c161FindSoft(x,z){let best=null,bd=1.3*1.3;const flying=new Set(FLY.map(f=>f.obj));try{flying.add(VCK.grp);flying.add(sky);if(typeof obstacleObj!=='undefined'&&obstacleObj&&L&&L.obstacle&&L.obstacle.kind!=='deer')flying.add(obstacleObj);}catch(e){}
 const test=(o,wx,wz)=>{if(!o||!o.visible||o===car||o.userData.dims||o.userData.c161||flying.has(o)||o.isPoints||o.isSprite||o.isInstancedMesh)return;const d=(wx-x)**2+(wz-z)**2;if(d>bd)return;
  if(Math.abs(o.rotation.x)>0.7||Math.abs(o.rotation.z)>0.7)return;   // 已經倒下的（路線關 n.down）
  _c161B.setFromObject(o);if(_c161B.isEmpty())return;_c161B.getSize(_c161S);const hor=Math.max(_c161S.x,_c161S.z),mn=Math.min(_c161S.x,_c161S.z);
  if(_c161S.y<0.4||_c161S.y>2.2||hor>2.5||mn>1.1)return;let nv=0;o.traverse(q=>{if(q.geometry&&q.geometry.attributes&&q.geometry.attributes.position)nv+=q.geometry.attributes.position.count;});if(nv>30000)return;bd=d;best=o;};
 for(const o of scene.children){if(o===world){for(const k of world.children)test(k,k.position.x,k.position.z);continue;}test(o,o.position.x,o.position.z);}
 return best;}
/* 重播：畫面上「現在」的時間＝重播條的時間（GR.t）；不是重播＝stats.t。撞倒的人／動物要到撞擊那一刻才倒。
   給別段用（[1.7-MERGE] 的 M17.dn、[1.7-SCH] 的 SCH.dn）：被撞時記 stats.t（用 Map，不要用 Set），每幀用 c161After(記下的時間) 決定要不要倒 */
function c161Now(){return typeof GR!=='undefined'&&GR.on?GR.t:(stats&&stats.t||0);}
function c161After(t0){return c161Now()>=(t0||0)-0.02;}
function c161RepHas(o){const B=typeof GR!=='undefined'&&GR.on?GR.buf[0]:null;if(!B)return false;if(C161.repB!==B){C161.repB=B;C161.repS=new Set();for(const q of[B,GR.buf[GR.buf.length-1]])for(let j=0;j<q.dyn.length;j+=8)C161.repS.add(q.dyn[j]);}return C161.repS.has(o);}   // 這個物件的位置、朝向有錄進重播
function c161Fall(o,ang){if(!o||!o.quaternion||C161.fall.some(f=>f.o===o))return;const c=sim;C161.fall.push({o,t:stats.t,ax:Math.cos(c.psi),az:-Math.sin(c.psi),q0:o.quaternion.clone(),q00:o.quaternion.clone(),qw:null,ang:ang||1.4});}
function c161FallTick(){const F=C161.fall;if(!F.length)return;const now=c161Now();for(const f of F){const o=f.o;if(f.rec)continue;if(c161RepHas(o)){f.rec=1;continue;}   /* 倒下的過程已經錄在重播裡：照錄的擺，不再疊一次 */const t=Math.max(0,now-f.t),k=Math.min(1,t/0.55),e=k<1?k*k*(3-2*k):1;
  if(f.qw&&!o.quaternion.equals(f.qw))f.q0.copy(o.quaternion);   // 擁有者這一幀自己擺過姿勢 → 以新的為底
  _c161A.set(f.ax,0,f.az);_c161Q.setFromAxisAngle(_c161A,e*f.ang);o.quaternion.copy(f.q0).premultiply(_c161Q);(f.qw||(f.qw=new THREE.Quaternion())).copy(o.quaternion);}}
function c161FallClear(hideTamed){for(const f of C161.fall){try{if(f.rec)f.o.quaternion.copy(f.q00);else if(f.qw&&f.o.quaternion.equals(f.qw))f.o.quaternion.copy(f.q0);if(hideTamed&&f.tamed)f.o.visible=false;}catch(e){}}C161.fall.length=0;}
const C161_MAN=/行人|小孩|小朋友|高齡者|老人|志工|路人|自行車|腳踏車|單車|人力車/,C161_RIDE=/自行車|腳踏車|單車|人力車/;
function c161Serious(){const st=st0(),why=(st&&st.pend&&st.pend.reason)||(stats.t-C161.whyT<0.5?C161.why:'')||'';if(C161.ban&&stats.t-C161.ban<3)return;C161.ban=stats.t;C161.cnt.soft++;
 const person=C161_MAN.test(why)||(!/鹿|動物|山豬|猴|狐|狸|雞|熊|羚|貓|野生/.test(why)&&C161.lastSoftPerson);
 try{let o=C161.lastObj&&stats.t-C161.lastObj.t<0.5&&C161.lastObj.o&&C161.lastObj.o.isObject3D?C161.lastObj.o:null;if(!o)o=c161FindSoft(sim.hitX!=null?sim.hitX:sim.x,sim.hitZ!=null?sim.hitZ:sim.z);if(o)c161Fall(o);}catch(e){cr161Log(e,'fall');}
 c161UiInit();const U=C161.ui;if(!U.ban)return;U.banT.textContent='嚴重事故';U.banS.textContent=person?(C161_RIDE.test(why)?'撞到人':'撞到行人'):'撞到動物';   // 騎腳踏車、拉人力車的不是行人

 U.banD.textContent=person?'立刻停車、打雙黃燈，先救人：打 119（救護車）和 110（警察）':'立刻停車、打雙黃燈，不要靠近受傷的動物：打 110 或道路緊急電話 #9910';
 U.ban.hidden=false;U.dim.hidden=false;U.ban.classList.remove('on');U.dim.classList.remove('on');C161.banOn=1;requestAnimationFrame(()=>{if(C161.banOn){U.ban.classList.add('on');U.dim.classList.add('on');}});   // 下一幀才加 class（淡入），不在撞擊這一幀強制排版
 try{if(settings.haptics==='on'&&typeof GAPP!=='undefined'&&GAPP){const H=gPlug('Haptics');if(H&&H.notification){const p=H.notification({type:'WARNING'});if(p&&p.catch)p.catch(()=>{});}}}catch(e){}}
function c161BanOff(fast){const U=C161.ui;if(!U.ban||!C161.banOn)return;C161.banOn=0;U.ban.classList.remove('on');U.dim.classList.remove('on');
 if(fast){U.ban.hidden=true;U.dim.hidden=true;}else setTimeout(()=>{if(!C161.banOn){U.ban.hidden=true;U.dim.hidden=true;}},450);}
/* ---------- 介面：駕駛中的小車形圖示、結果頁、提示 ---------- */
function c161Svg(cls){return '<svg class="'+cls+'" viewBox="0 0 40 64" aria-hidden="true"><rect x="9" y="5" width="22" height="54" rx="8" fill="rgba(0,0,0,.35)" stroke="rgba(255,255,255,.55)" stroke-width="1.4"/>'+
 '<path data-z="0" fill="'+C161_COL[0]+'" d="M10.5 17 Q10.5 6.5 20 6.5 Q29.5 6.5 29.5 17 Z"/><path data-z="1" fill="'+C161_COL[0]+'" d="M10.5 47 L29.5 47 Q29.5 57.5 20 57.5 Q10.5 57.5 10.5 47 Z"/>'+
 '<rect data-z="2" fill="'+C161_COL[0]+'" x="5" y="18" width="5" height="28" rx="2.2"/><rect data-z="3" fill="'+C161_COL[0]+'" x="30" y="18" width="5" height="28" rx="2.2"/>'+
 '<rect x="12.5" y="19" width="15" height="8" rx="2" fill="rgba(170,200,230,.55)"/><rect x="13" y="39" width="14" height="6" rx="2" fill="rgba(170,200,230,.45)"/></svg>';}
function c161UiInit(){const U=C161.ui;if(U.ok)return;U.ok=1;try{
 const css=document.createElement('style');css.id='c161Css';css.textContent=
  '#c161Dmg{position:absolute;right:calc(env(safe-area-inset-right,0px) + 12px);top:calc(env(safe-area-inset-top,0px) + 120px);z-index:6;display:flex;flex-direction:column;align-items:center;gap:1px;padding:5px 5px 3px;border-radius:10px;background:rgba(10,14,20,.55);border:1px solid rgba(255,255,255,.18);pointer-events:none}'+
  '#c161Dmg[hidden],#c161Rs[hidden],#c161Ban[hidden],#c161Dim[hidden]{display:none!important}#c161Dmg svg{width:30px;height:48px;display:block}#c161Dmg b{font-size:10px;line-height:1.1;color:#fff;font-weight:700;letter-spacing:.05em}'+
  '#c161Dmg.l3{border-color:rgba(235,87,87,.85)}#c161Dmg path,#c161Dmg rect[data-z],#c161Rs path,#c161Rs rect[data-z]{transition:fill .25s}'+
  '#result #c161Rs:not([hidden]){display:flex!important}#c161Rs{display:flex;gap:12px;align-items:center;margin:10px 0 2px;padding:10px 12px;border-radius:12px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14)}#c161Rs svg{width:34px;height:54px;flex:none}'+
  '#c161Rs .t{font-size:13px;opacity:.75}#c161Rs .v{font-size:19px;font-weight:800;margin:1px 0 2px}#c161Rs .v.l1{color:#f2c94c}#c161Rs .v.l2{color:#f2994a}#c161Rs .v.l3{color:#ff7b7b}#c161Rs .z{font-size:13px;opacity:.9}#c161Rs .n{font-size:12.5px;opacity:.8;margin-top:3px;line-height:1.45}'+
  '#c161Dim{position:fixed;inset:0;pointer-events:none;z-index:38;opacity:0;transition:opacity .45s ease-out;background:radial-gradient(ellipse at 50% 45%,rgba(0,0,0,.25) 0%,rgba(0,0,0,.62) 70%,rgba(0,0,0,.78) 100%)}#c161Dim.on{opacity:1;transition:opacity .35s ease-in}'+
  '#c161Ban{position:fixed;left:50%;top:30%;transform:translate(-50%,-50%) scale(.96);z-index:41;pointer-events:none;opacity:0;transition:opacity .3s,transform .3s;width:min(86vw,400px);text-align:center;'+
   'background:rgba(24,8,10,.88);border:2px solid #e5484d;border-radius:16px;padding:14px 16px 13px;color:#fff;box-shadow:0 8px 30px rgba(0,0,0,.5)}#c161Ban.on{opacity:1;transform:translate(-50%,-50%) scale(1)}'+
  '#c161Ban .t{font-size:26px;font-weight:900;letter-spacing:.12em;color:#ff6b6b}#c161Ban .t::before{content:"";display:inline-block;width:.8em;height:.8em;margin-right:.35em;vertical-align:-.05em;background:#e5484d;clip-path:polygon(50% 0,100% 100%,0 100%)}'+
  '#c161Ban .s{font-size:17px;font-weight:700;margin-top:4px}#c161Ban .d{font-size:13.5px;line-height:1.5;margin-top:6px;opacity:.92}'+
  '@media (prefers-reduced-motion:reduce){#c161Ban,#c161Dim{transition:none}}';
 document.head.appendChild(css);
 const hud=$('hud'),app=$('app')||document.body;
 const d=document.createElement('div');d.id='c161Dmg';d.hidden=true;d.setAttribute('role','img');d.setAttribute('aria-label','車損');d.innerHTML=c161Svg('c161-car')+'<b>車損</b>';if(hud)hud.appendChild(d);U.dmg=d;
 const r=document.createElement('div');r.id='c161Rs';r.hidden=true;r.innerHTML=c161Svg('c161-car')+'<div><div class="t">車損</div><div class="v"></div><div class="z"></div><div class="n"></div></div>';const rs=$('rsStats');if(rs&&rs.parentNode)rs.parentNode.insertBefore(r,rs.nextSibling);U.rs=r;
 const dim=document.createElement('div');dim.id='c161Dim';dim.hidden=true;dim.setAttribute('aria-hidden','true');app.appendChild(dim);U.dim=dim;
 const b=document.createElement('div');b.id='c161Ban';b.hidden=true;b.setAttribute('role','alert');b.innerHTML='<div class="t"></div><div class="s"></div><div class="d"></div>';app.appendChild(b);U.ban=b;U.banT=b.children[0];U.banS=b.children[1];U.banD=b.children[2];
 }catch(e){cr161Log(e,'ui');}}
function c161Paint4(root){if(!root)return;const Z=C161.z;for(const el of root.querySelectorAll('[data-z]'))el.setAttribute('fill',C161_COL[c161ZL(Z[+el.getAttribute('data-z')])]);}
function c161Ui(){c161UiInit();const U=C161.ui;if(!U.dmg)return;const on=C161.lvl>0;U.dmg.hidden=!on;if(on){c161Paint4(U.dmg);U.dmg.classList.toggle('l3',C161.lvl===3);U.dmg.setAttribute('aria-label','車損：'+C161_LV[C161.lvl]);}}
// 放在結果頁重點卡（[1.3-UI] .u13-key，摺疊時也看得到）下面；沒有重點卡就放在成績數字下面
function c161Place(){const U=C161.ui;if(!U.rs)return;const k=document.querySelector('#result .u13-key'),rs=$('rsStats'),ref=k&&k.parentNode?k:rs;if(ref&&ref.parentNode&&ref.nextSibling!==U.rs)ref.parentNode.insertBefore(U.rs,ref.nextSibling);}
function c161Result(){c161UiInit();const U=C161.ui;if(!U.rs)return;const lv=C161.lvl;U.rs.hidden=!lv;c161Place();if(!lv)return;c161Paint4(U.rs);
 const v=U.rs.querySelector('.v');v.textContent=C161_LV[lv];v.className='v l'+lv;
 const parts=[];for(const i of[0,1,2,3]){const l=c161ZL(C161.z[i]);if(l)parts.push([l,i]);}parts.sort((a,b)=>b[0]-a[0]);
 U.rs.querySelector('.z').textContent=parts.map(([l,i])=>C161_ZN[i]+' '+C161_LV[l]).join('・');
 U.rs.querySelector('.n').textContent=lv===3?'車子壞得很重：實際上要停在安全的地方、打雙黃燈、報警（110），叫拖吊車。':lv===2?'要報警（110）做事故紀錄；租車要通知租車公司，車子要送修。':'再小的擦撞在日本也要報警（110）。';}
/* ---------- 車內擋風玻璃裂痕（車的座標，車內視角才畫；重損） ---------- */
function c161CrackTex(){if(C161.ctex)return C161.ctex;const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d'),R=rng(16177);g.lineCap='round';g.lineJoin='round';
 const cx=256,cy=256;for(let k=0;k<15;k++){let a=k/15*Math.PI*2+R()*.35,x=cx,y=cy,w=2.6;g.beginPath();g.moveTo(x,y);for(let s=0;s<9;s++){a+=(R()-.5)*.5;const l=14+R()*26;x+=Math.cos(a)*l;y+=Math.sin(a)*l;g.lineTo(x,y);
   if(R()<.3){const b=a+(R()<.5?-1:1)*(.5+R()*.6);g.moveTo(x,y);g.lineTo(x+Math.cos(b)*(10+R()*20),y+Math.sin(b)*(10+R()*20));g.moveTo(x,y);}}
  g.strokeStyle='rgba(255,255,255,.18)';g.lineWidth=w+3;g.stroke();g.strokeStyle='rgba(236,242,248,.88)';g.lineWidth=w*.55;g.stroke();}
 for(const r of[18,40,70])for(let k=0;k<13;k++){const a=k/13*Math.PI*2+R()*.3;g.beginPath();g.arc(cx,cy,r+R()*10,a,a+.32+R()*.3);g.strokeStyle='rgba(236,242,248,.7)';g.lineWidth=1.4;g.stroke();}
 const gr=g.createRadialGradient(cx,cy,0,cx,cy,26);gr.addColorStop(0,'rgba(245,248,252,.85)');gr.addColorStop(1,'rgba(245,248,252,0)');g.fillStyle=gr;g.beginPath();g.arc(cx,cy,26,0,7);g.fill();
 const t=new THREE.CanvasTexture(c);t.userData={c161:1};C161.ctex=t;return t;}
function c161CrackMat(){if(!C161.cmat){C161.cmat=new THREE.MeshBasicMaterial({map:c161CrackTex(),transparent:true,depthTest:false,depthWrite:false,opacity:0.9});C161.cmat.userData.shared=true;}return C161.cmat;}
function c161CrackTick(){const on=!!(car&&VIEW.cockpit&&(state==='run'||state==='pause')&&(C161.z[0]>=0.42||C161.lvl===3&&C161.z[0]>=0.25));let m=C161.crack;
 if(!on){if(m)m.visible=false;return;}
 if(!m||m.parent!==car){if(!m){m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),c161CrackMat());m.renderOrder=220;m.frustumCulled=false;m.userData.c161=1;C161.crack=m;}car.add(m);C161.eye=null;}
 if(!C161.eye){camera.updateMatrixWorld();car.updateMatrixWorld(true);const e=car.worldToLocal(camera.position.clone());C161.eye=e;const sd=C161.fs>0?0.22:-0.22;
  m.position.set(e.x+sd,e.y+0.1,e.z+0.62);m.rotation.set(0,Math.PI,0);m.rotateX(-0.95);m.scale.setScalar(0.34+0.22*clamp((C161.z[0]-0.42)/0.5,0,1));}
 m.visible=true;}
/* ---------- 每幀（visFrame 末端；用遊戲時間，暫停時停住） ---------- */
function c161Frame(){if(C161.off)return;if(C161.q||C161.uq)c161StepTick();const t=stats&&stats.t||0,now=performance.now()/1000;let dt;
 if(state==='run'){dt=C161.lastT<0?0:clamp(t-C161.lastT,0,0.1);}else if(state==='pause'||state==='replay')dt=0;else dt=clamp(now-(C161.lastN||now),0,0.05);C161.lastT=t;C161.lastN=now;
 if(C161.banOn&&state!=='run'&&state!=='pause')c161BanOff(false);
 if(C161.pts&&C161.pts.live)c161PtsTick(dt);
 if(V21D.live.length&&!C161.off){let pc=null;for(const d of V21D.live){if(d.c161)continue;d.c161=1;if(Math.max(d.col[0],d.col[1],d.col[2])<0.12){if(!pc)pc=c161Paint();d.col=C161.R()<0.6?[.24,.25,.27]:pc;}}}   // 碎片：近黑色改深灰／車漆色
 if(C161.fall.length)c161FallTick();
 if(C161.act&&car){c161Wheels(!GR.on);/* 重播從撞之前開始：車殼已還原，輪子也要是正的 */c161Smoke(dt);c161CrackTick();if(C161.ui.dmg){const vis=C161.lvl>0&&state==='run'&&!guide.demo;if(C161.ui.dmg.hidden===vis&&!(vis&&C161.uq))C161.ui.dmg.hidden=!vis;}}
 c161JoltApply();}
// 鏡頭頓一下：畫這一幀前位移、畫完還原（不改鏡頭的跟隨狀態）
const _c161J=new THREE.Vector3(),_c161F=new THREE.Vector3();
function c161JoltApply(){const J=C161.jolt;if(J.ok)c161JoltRestore();if(state!=='run'&&state!=='pause')return;const t=(stats.t||0)-J.t;if(t<0||t>0.6||!J.a||(window.__dojo&&window.__dojo.camHook))return;
 const rm=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches?0.4:1,k=J.a*rm*(t<0.07?Math.sin(t/0.07*Math.PI/2):Math.exp(-(t-0.07)*7)*Math.cos((t-0.07)*2*Math.PI*4.2));
 const c=sim,fx=Math.sin(c.psi),fz=Math.cos(c.psi),lx=Math.cos(c.psi),lz=-Math.sin(c.psi);
 J.sv=J.sv||{p:new THREE.Vector3(),q:new THREE.Quaternion()};J.sv.p.copy(camera.position);J.sv.q.copy(camera.quaternion);
 _c161J.set(fx*J.fz*k+lx*J.fx*k,-Math.abs(k)*0.25,fz*J.fz*k+lz*J.fx*k);camera.position.add(_c161J);camera.rotateX(-J.fz*k*0.18);camera.rotateZ(J.fx*k*0.1);camera.updateMatrixWorld();J.ok=true;}
function c161JoltRestore(){const J=C161.jolt;if(!J.ok)return;J.ok=false;camera.position.copy(J.sv.p);camera.quaternion.copy(J.sv.q);camera.updateMatrixWorld();}
/* ---------- 重設 ---------- */
// 細分表、位移場、擦傷候選（一台約 11–14 MB）只留現在這台車的；換了車殼（換車）就整個丟掉，備用的細分幾何也釋放。同一台車重來、換畫質沿用，不用重算
function c161MemKey(g0){if(C161.memG===g0)return;if(C161.memG){C161.cache=new WeakMap();C161.plans=C161.scand=C161.platec=null;if(C161.sideC)C161.sideC.clear();const S=C161.spare;if(S)for(const k in S)S[k].g.dispose();C161.spare=null;C161.cnt.memClr=(C161.cnt.memClr||0)+1;}C161.memG=g0;}
// 換玩家車（暫停中自動降畫質、改畫質會重建車）：只清幾何狀態，損壞值、偏向、結果頁保留，重建後重套
function c161GeoReset(){c161ScuffClear();C161.retF=C161.retR=0;C161.za=[0,0,0,0];C161.zaM=new WeakMap();C161.eye=null;if(C161.crack){if(C161.crack.parent)C161.crack.parent.remove(C161.crack);C161.crack.visible=false;}
 try{c161Wheels(false);}catch(e){}c161LampClear();if(C161.gen){for(const p of C161.gen){if(p.o.geometry!==p.g0){p.o.geometry.dispose();p.o.geometry=p.g0;}}C161.gen=null;}}
function c161Reset(why){if(why==='tow')try{v21dReset();}catch(e){cr161Log(e,'tow');}   // 無限雪路拖回：車殼、燈、玻璃也還原（原本只有開始關卡才還原 → 下次撞會往上疊）
 C161.acc=false;C161.q=C161.qa=C161.qr=C161.qw=C161.uq=0;C161.retF=C161.retR=0;C161.zaM=new WeakMap();if(C161.sideC)C161.sideC.clear();C161.z=[0,0,0,0];C161.za=[0,0,0,0];C161.zc=[0,0,0,0];C161.fs=C161.bs=1;C161.hs=[[0,0],[0,0]];C161.zs=[0,0];C161.sub0=null;C161.ban=0;/* 上次提示的時間：時間從 0 重算，不清的話重來後先撞到的那次不會提示、不會倒 */C161.skew=0;C161.lvl=0;C161.peak=0;C161.tot=0;C161.act=false;C161.geo=null;C161.smk=0;C161.jolt.t=-99;C161.jolt.a=0;
 C161.drive.pull=0;C161.drive.cap=0;C161.lastObj=null;C161.zt=null;C161.zi=null;C161.why='';C161.eye=null;if(C161.crack)C161.crack.visible=false;
 try{c161Wheels(false);}catch(e){}c161ScuffClear();c161LampClear();c161FallClear(why==='tow');c161PtsClear();c161BanOff(true);
 if(C161.gen){for(const p of C161.gen){if(p.o.geometry!==p.g0){p.o.geometry.dispose();p.o.geometry=p.g0;}}C161.gen=null;}
 const U=C161.ui;if(U.dmg)U.dmg.hidden=true;C161.resets=(C161.resets||0)+1;C161.resetWhy=why||'';}
/* ---------- 預先編譯（粒子 shader、裂痕貼圖） ---------- */
function c161Warm(){try{const f=scene.fog,key=(f?(f.isFogExp2?'e':'l'):'n')+'|'+(renderer.capabilities&&renderer.capabilities.isWebGL2?2:1);if(C161.warmKey===key)return;
  const t0=performance.now(),sc=C161.wsc||(C161.wsc=new THREE.Scene());sc.fog=f;const o=C161.wo||(C161.wo=new THREE.Points(warmGeo(),c161Mat0()));o.frustumCulled=false;
  const m=C161.wm||(C161.wm=new THREE.Mesh(warmGeo(),c161CrackMat()));m.frustumCulled=false;if(o.parent!==sc)sc.add(o);if(m.parent!==sc)sc.add(m);
  if(!C161.wl){C161.wl=new THREE.Mesh(warmGeo(),c161LampMat(true));C161.wl.frustumCulled=false;sc.add(C161.wl);}   // 燈罩碎裂紋（sRGB 貼圖＝另一個程式）
  renderer.compile(sc,camera);try{renderer.initTexture(c161CrackTex());renderer.initTexture(c161LampTex(false));renderer.initTexture(c161LampTex(true));renderer.initTexture(c161ScuffTex());}catch(e){}
  // 再真的畫一次到 8×8 的小畫布（有一顆看得到的粒子）：有些驅動（swiftshader 等）第一次真的畫才最佳化程式
  try{if(!C161.wrt){C161.wrt=new THREE.WebGLRenderTarget(8,8);C161.wcam=new THREE.PerspectiveCamera(50,1,0.1,10);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([0,0,-2]),3));
    g.setAttribute('c',new THREE.BufferAttribute(new Float32Array([1,1,1,1]),4));g.setAttribute('s',new THREE.BufferAttribute(new Float32Array([0.5,1]),2));C161.wp=new THREE.Points(g,c161Mat0());C161.wp.frustumCulled=false;}
   if(C161.wp.parent!==sc)sc.add(C161.wp);sc.remove(o);m.position.set(0,0,-2.5);const rt0=renderer.getRenderTarget();renderer.setRenderTarget(C161.wrt);renderer.render(sc,C161.wcam);renderer.setRenderTarget(rt0);sc.add(o);}catch(e){cr161Log(e,'warm draw');}
  sc.fog=null;C161.warmKey=key;C161.cnt.warm++;C161.warmMs=+(performance.now()-t0).toFixed(1);}catch(e){cr161Log(e,'warm');}}
try{if(typeof HSND_N==='object'){HSND_N.src=Math.max(HSND_N.src,22);HSND_N.fl=Math.max(HSND_N.fl,22);HSND_N.g=Math.max(HSND_N.g,30);HSND_N.osc=Math.max(HSND_N.osc,14);}}catch(e){}   // 材質聲多用幾個備好的節點
try{WARM_LIST.push({k:'c161',need:()=>true,mk:()=>new THREE.Points(warmGeo(),c161Mat0())});WARM_LIST.push({k:'c161s',need:()=>true,mk:()=>new THREE.Mesh(warmGeo(),c161ScuffMat())});}catch(e){}
/* ---------- 掛勾 ---------- */
{const _f=impactFx;impactFx=function(){const c=sim,vn=c.hitVn,k=c.hitKind,x=c.hitX,y=c.hitY==null?c.y+.6:c.hitY,z=c.hitZ;
  try{if(!C161.off&&vn>=1.0&&state==='run'&&!guide.quiet&&x!=null&&isFinite(x)&&isFinite(z)){const t0=performance.now();cr161NR(()=>c161PreSwap(vn,k,x,z));C161.preMs=+(performance.now()-t0).toFixed(2);}}catch(e){cr161Log(e,'preswap');}
  const r=_f.apply(this,arguments);
  try{if(!C161.off&&vn>=1.0&&state==='run'&&!guide.quiet&&x!=null&&isFinite(x)&&isFinite(z))cr161NR(()=>c161Hit(vn,k,x,y,z));}catch(e){cr161Log(e,'hit');}return r;};}
// 修 bug（1.2 起就有）：碎片 InstancedMesh 建好時 count＝0，r128 的 setColorAt 照 count 配置顏色陣列 → 長度 0、寫不進去 → 碎片全部是黑的。這裡先配足
{const _v=v21dDebris;v21dDebris=function(){const r=_v.apply(this,arguments);try{const im=V21D.deb,n=V21D.debN*3;if(im&&!C161.off&&(!im.instanceColor||im.instanceColor.array.length<n)){im.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(n).fill(1),3);C161.cnt.debFix=(C161.cnt.debFix||0)+1;}}catch(e){cr161Log(e,'deb');}return r;};}
// 記下事故原因與撞到的物件（判斷人／動物、要倒下的是誰）；不改原本的行為
{const _p=pendFail;pendFail=function(reason){try{C161.why=String(reason||'');C161.whyT=stats.t;}catch(e){}return _p.apply(this,arguments);};}
{const _e=endlessAccident;endlessAccident=function(why){try{C161.why=String(why||'');C161.whyT=stats.t;}catch(e){}return _e.apply(this,arguments);};}
{const _g=g19Crash;g19Crash=function(why,obj){try{C161.why=String(why||'');C161.whyT=stats.t;if(N5_SOFT.test(C161.why)){C161.lastObj={o:obj,t:stats.t};C161.lastSoftPerson=C161_MAN.test(C161.why);}}catch(e){}return _g.apply(this,arguments);};}
{const _g=gameNpcCrash;gameNpcCrash=function(why,obj){try{C161.why=String(why||'');C161.whyT=stats.t;if(N5_SOFT.test(C161.why)){C161.lastObj={o:obj,t:stats.t};C161.lastSoftPerson=C161_MAN.test(C161.why);}}catch(e){}return _g.apply(this,arguments);};}
// 鹿、熊被撞：原本拋飛翻滾（FLY）→ 改成在原地慢慢側倒（c161Fall），判定位置不變（FLY 只是畫面）
{const _l=launch;launch=function(obj){if(C161.tame&&!C161.off&&obj&&obj.quaternion){C161.tame=0;C161.tamed=(C161.tamed||0)+1;try{c161Fall(obj,1.45);const f=C161.fall[C161.fall.length-1];if(f&&f.o===obj)f.tamed=1;}catch(e){cr161Log(e,'tame');}return;}return _l.apply(this,arguments);};}
{const _h=hitDeer;hitDeer=function(){C161.tame=1;try{return _h.apply(this,arguments);}finally{C161.tame=0;}};}
try{if(typeof b14Hit==='function'){const _b=b14Hit;b14Hit=function(){C161.tame=1;try{return _b.apply(this,arguments);}finally{C161.tame=0;}};}}catch(e){}
{const _cc=carCorners;carCorners=function(){const r=_cc.apply(this,arguments);if((C161.retF>0.02||C161.retR>0.02)&&!C161.off&&state==='run'&&!guide.quiet){const st=L&&L._st;if(!(st&&(st.pend||st.wreck>0))){r[0]=Math.max(r[0]*0.6,r[0]-C161.retF);r[1]=Math.max(r[1]*0.6,r[1]-C161.retR);}}return r;};}
{const _r=runFrame;runFrame=function(dt,inp){if(C161.act&&!C161.off){try{inp=c161Drive(inp);}catch(e){cr161Log(e,'drive');}}return _r.call(this,dt,inp);};}
{const _vf=visFrame;visFrame=function(){const r=_vf.apply(this,arguments);try{c161Frame();}catch(e){cr161Log(e,'frame');}return r;};}
{const _rr=renderer.render;renderer.render=function(sc,cm){try{return _rr.apply(this,arguments);}finally{if(sc===scene&&C161.jolt.ok)c161JoltRestore();}};}
// 擦傷貼花是 Lambert（吃場景的光）：放進真的場景編一次（已經編過的程式直接跳過）；每個世界／畫質／陰影組合一次
function c161WarmScuff(){try{const key=(world?world.uuid:'')+'|'+n5Hq()+'|'+(renderer.shadowMap.enabled?1:0);if(C161.wsKey===key)return;if(!C161.wsm){C161.wsm=new THREE.Mesh(warmGeo(),c161ScuffMat());C161.wsm.frustumCulled=false;}
 const t0=performance.now();scene.add(C161.wsm);try{renderer.compile(scene,camera);}finally{scene.remove(C161.wsm);}C161.wsKey=key;C161.wsMs=+(performance.now()-t0).toFixed(1);}catch(e){cr161Log(e,'warm scuff');}}
{const _s=startRun;startRun=function(){c161Reset('start');const r=_s.apply(this,arguments);try{c161Prep();c161Warm();c161WarmScuff();}catch(e){}return r;};}
{const _s=startPractice;startPractice=function(){c161Reset('practice');return _s.apply(this,arguments);};}
{const _r=restoreSnap;restoreSnap=function(sn,visual){if(visual)c161Reset('restore');return _r.apply(this,arguments);};}
{const _go=gameRepOpen;gameRepOpen=function(){C161.q=C161.qa=C161.qr=C161.qw=0;try{c161LampClear();c161ScuffClear();}catch(e){}return _go.apply(this,arguments);};}
// 關掉重播：車殼在 gameRepOpen 已經還原（v21dReset）→ 照損壞值重套（輪子、車殼、圖示一致）
{const _gc=gameRepClose;gameRepClose=function(){const on=GR.on,r=_gc.apply(this,arguments);try{if(on&&!GR.on&&!C161.off&&C161.act&&C161.z.some(v=>v>0.004))cr161NR(c161Shape);}catch(e){cr161Log(e,'rep close');}return r;};}
// 路線／市區關的行人（n.down＝被撞倒）沒有錄時間 → 記下倒的那一刻，重播到那時候才倒
{const _vp=visLvPose;visLvPose=function(npcs){let U=null;if(npcs&&!C161.off)for(const n of npcs){if(!n||!n.down)continue;const M=C161.vd||(C161.vd=new WeakMap());let t=M.get(n);if(t===undefined)M.set(n,t=stats.t||0);if(GR.on&&!c161After(t)){(U||(U=[])).push(n,n.down);n.down=0;}}
  try{return _vp.apply(this,arguments);}finally{if(U)for(let i=0;i<U.length;i+=2)U[i].down=U[i+1];}};}
{const _o=openMenu;openMenu=function(){c161Reset('menu');return _o.apply(this,arguments);};}
{const _e=endlessRespawn;endlessRespawn=function(){c161Reset('tow');const r=_e.apply(this,arguments);try{if(!C161.off){hitchPPartsInit();c161Prep();}}catch(e){cr161Log(e,'tow prep');}return r;};}   // 車殼還原了 → 下次撞擊要用的複本、備用細分幾何趁拖回時先備好（撞的那一刻不卡）
{const _b=rebuildPlayerCar;rebuildPlayerCar=function(){c161GeoReset();const r=_b.apply(this,arguments);try{if(C161.act&&C161.z.some(v=>v>0.004))cr161NR(()=>{c161Shape();c161Ui();});}catch(e){cr161Log(e,'rebuild');}return r;};}
{const _f=finish;finish=function(res){const r=_f.apply(this,arguments);try{if(!guide.demo||state==='result')c161Result();}catch(e){cr161Log(e,'result');}return r;};}
{const _sh=show;show=function(id){const r=_sh.apply(this,arguments);try{if(id==='result'&&C161.ui.rs){c161Place();if(!C161.lvl)C161.ui.rs.hidden=true;}}catch(e){}return r;};}
{const _gb=gameBoot;gameBoot=function(){const r=_gb.apply(this,arguments);try{c161UiInit();}catch(e){}return r;};}
try{c161UiInit();}catch(e){}
try{if(typeof I18N_EN==='object'&&I18N_EN)i18n17o('CRASH',{
 '車損':'Damage','輕微':'Minor','中度':'Moderate','嚴重':'Severe','前方':'Front','後方':'Rear','左側':'Left side','右側':'Right side',
 '車損：輕微':'Damage: minor','車損：中度':'Damage: moderate','車損：嚴重':'Damage: severe',
 '前方 輕微':'Front minor','前方 中度':'Front moderate','前方 嚴重':'Front severe','後方 輕微':'Rear minor','後方 中度':'Rear moderate','後方 嚴重':'Rear severe',
 '左側 輕微':'Left minor','左側 中度':'Left moderate','左側 嚴重':'Left severe','右側 輕微':'Right minor','右側 中度':'Right moderate','右側 嚴重':'Right severe',
 '嚴重事故':'Serious accident','撞到行人':'Hit a pedestrian','撞到人':'Hit a person','撞到動物':'Hit an animal',
 '立刻停車、打雙黃燈，先救人：打 119（救護車）和 110（警察）':'Stop at once and turn on your hazards. Help the person first: call 119 (ambulance) and 110 (police).',
 '立刻停車、打雙黃燈，不要靠近受傷的動物：打 110 或道路緊急電話 #9910':'Stop at once and turn on your hazards. Keep away from the injured animal: call 110 or the road emergency line #9910.',
 '車子壞得很重：實際上要停在安全的地方、打雙黃燈、報警（110），叫拖吊車。':'The car is badly damaged. In real life, stop somewhere safe, turn on your hazards, call the police (110) and get a tow truck.',
 '要報警（110）做事故紀錄；租車要通知租車公司，車子要送修。':'Call the police (110) to report the accident. With a rental car, tell the rental company; the car needs repairs.',
 '再小的擦撞在日本也要報警（110）。':'In Japan, even a small scrape must be reported to the police (110).',
 '車損嚴重：車子會往左偏、跑不快，慢慢開':'Heavy damage: the car pulls to the left and can\'t go fast. Drive slowly.',
 '車損嚴重：車子會往右偏、跑不快，慢慢開':'Heavy damage: the car pulls to the right and can\'t go fast. Drive slowly.'});
 if(typeof I18N_EN_COACH==='object'&&I18N_EN_COACH)Object.assign(I18N_EN_COACH,{
 '車損嚴重：車子會往左偏、跑不快，慢慢開':'Heavy damage: the car pulls to the left and can\'t go fast. Drive slowly.',
 '車損嚴重：車子會往右偏、跑不快，慢慢開':'Heavy damage: the car pulls to the right and can\'t go fast. Drive slowly.'});}catch(e){}
try{if(window.__dojo)Object.assign(window.__dojo,{C161,c161Reset,c161Hit,c161Level,c161Shape,c161Flush,c161Parts,c161Field,c161FindSoft,c161Now,c161After});}catch(e){}
/* ===== [1.6.1-CRASH] end ===== */
