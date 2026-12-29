/* ---------- 遠景：破火山口盆地＋五岳（pano.py 算好的一張圖），天空層一片弧面，1 個 draw call ---------- */
const AS_PANO='__AS_PANO__';
const asAz=u=>{const c=2*u-1,a=Math.abs(c);return-Math.sign(c)*(a<.55?a/.55*22:22+(a-.55)/.45*58)*Math.PI/180;},asEl=v=>(v<.38?-21+v/.38*17:-4+(v-.38)/.62*14)*Math.PI/180;
function asPano(){if(AS19.mt)return AS19.mt;const R=520,P=[],U=[],I=[],VS=[0,.19,.38,.60,.80,1],n=40,W=2040;
 for(const h of[0,1]){const o0=P.length/3;for(let i=0;i<=n;i++){const u=h*.5+i/n*.5,a=asAz(u),px=u*W-h*1016;for(const v of VS){const e=asEl(v);P.push(Math.sin(a)*R,Math.tan(e)*R,Math.cos(a)*R);U.push(clamp(px,.5,1023.5)/1024,(h?0:.5)+clamp(v*512,1,511)/1024);}if(i)for(let j=0;j<VS.length-1;j++){const q=o0+i*VS.length+j,p=q-VS.length;I.push(p,p+1,q,p+1,q+1,q);}}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);
 const tx=new THREE.Texture();tx.encoding=THREE.sRGBEncoding;tx.generateMipmaps=false;tx.minFilter=tx.magFilter=THREE.LinearFilter;const im=new Image();im.onload=()=>{tx.image=im;tx.needsUpdate=true;AS19.mtOk=true;asPanoUp();};AS19.mtTx=tx;im.src=AS_PANO;
 const m=new THREE.Mesh(g,new THREE.ShaderMaterial({depthWrite:false,depthTest:false,fog:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.SrcAlphaFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{map:{value:tx},hor:{value:scene.fog.color},k:{value:0},lit:{value:new THREE.Vector3(1,1,1)},shd:{value:new THREE.Vector3(1,1,1)},hz:{value:0}},
  vertexShader:'varying vec2 vU;varying float vE;void main(){vU=uv;vE=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform sampler2D map;uniform vec3 hor,lit,shd;uniform float k,hz;varying vec2 vU;varying float vE;void main(){vec4 t=texture2D(map,vU);if(t.a<.004)discard;vec3 q=sRGBToLinear(vec4(t.rgb,1.)).rgb;q*=mix(shd,lit,smoothstep(.12,.55,dot(q,vec3(.3,.5,.2))));vec3 c=mix(LinearTosRGB(vec4(q,1.)).rgb,hor,clamp(.06*smoothstep(.05,-.02,vE)+hz*smoothstep(-.34,-.03,vE)+k,0.,1.));gl_FragColor=linearToOutputTexel(vec4(sRGBToLinear(vec4(c,1.)).rgb,t.a));}'}));
 m.renderOrder=-1.93;m.frustumCulled=false;m.visible=false;m.material.userData.shared=true;sky.add(m);return AS19.mt=m;}
// 遠景圖先傳到顯示卡（說明頁、選單的時候；開車中不做，免得頓一下）
function asPanoUp(){if(AS19.mtUp||!AS19.mtOk||state==='run')return;AS19.mtUp=true;try{renderer.initTexture(AS19.mtTx);}catch(e){asLog(e,'pano up');}}
// 遠景圖是白天畫的：清晨、黃昏、夜晚用跟遠山同一組明暗（TOD_P 的 mLit、mSh），遠的地方再淡進那時的天色；白天＝原圖
const AS_TODH={dawn:.34,dusk:.30,night:.30};
function asPanoTod(u){const P=TOD.P,d=!P||TOD.key==='day';if(d){u.lit.value.set(1,1,1);u.shd.value.set(1,1,1);u.hz.value=0;}else{u.lit.value.set(...P.mLit);u.shd.value.set(...P.mSh);u.hz.value=AS_TODH[TOD.key]||0;}}
// 只在稜線上看得到（山下、樹林裡、霧裡先藏著；出霧時跟著霧散開淡入）
function asPanoFrame(){const m=AS19.mt;if(!m)return;const on=asIs(L)&&world&&state!=='menu'&&AS19.mtOk&&sim.s>AS_FOG[0]+150;m.visible=!!on;if(AS19.ring!==!!on){AS19.ring=!!on;(FJ.rings||[]).forEach(r=>{r.visible=!on&&!(r.renderOrder===-2.1&&typeof NIS!=='undefined'&&NIS.ringOff);});}
 if(AS19.ground)AS19.ground.visible=!on;if(on){m.material.uniforms.k.value=clamp(gameFogAt(L,sim.s)/.012,0,1);asPanoTod(m.material.uniforms);}}
/* ---------- 天空、光：初夏早上，太陽在左後方（跟遠景圖同一個方向，仰角 37°） ---------- */
const _asSk=new THREE.Color();
{const _w=visWeatherFrame;visWeatherFrame=function(P){_w(P);if(!asIs(L)||!world||state==='menu'||P.key!=='day')return;try{const f=clamp(gameFogAt(L,sim.s)/.02,0,1);visDome.material.uniforms.top.value.lerp(_asSk.setHex(0x2b6cc0),.62*(1-f));scene.fog.color.lerp(_asSk.setHex(0xbdd6ee),.60*(1-f)).lerp(_asSk.setHex(0xb9c3c9),.88*f);scene.background.copy(scene.fog.color);sun.intensity*=lerp(1.12,.09,f);const q=asSS(AS_FOG[1]-70,AS_FOG[1]+20,sim.s)*(1-f);if(q>0){scene.fog.color.lerp(_asSk.setHex(0xa6c6e6),.55*q);scene.background.copy(scene.fog.color);}hemi.intensity*=lerp(.92,1.34,f);;}catch(e){asLog(e,'sky');}};}
// 稜線上空氣很乾淨：每幀最後一步才調淡（[VIS] v24 每格會把霧調回 0.0032 以上）；畫完由 visWeatherRestore 還原，不累積
function asAir(){if(!asIs(L)||!world||state==='menu'||!VIS3_SAVE.on)return;const q=asSS(AS_FOG[1]-70,AS_FOG[1]+20,sim.s)*(1-clamp(gameFogAt(L,sim.s)/.02,0,1));if(q<=0)return;scene.fog.density*=lerp(1,.34,q);const fr=lerp(camera.far,980,q);if(fr>camera.far){camera.far=fr;camera.updateProjectionMatrix();}}
{const _f=f24LightFrame;f24LightFrame=function(){const r=_f.apply(this,arguments);try{asAir();}catch(e){asLog(e,'air');}return r;};}   // 接在「霧不低於 0.0032」那一步後面
{const _h=hqSkyFrame;hqSkyFrame=function(){const r=_h.apply(this,arguments);if(asIs(L)&&TOD.key==='day'&&HQ.dome)try{const u=HQ.dome.uniforms;u.mid.value.lerp(_asSk.setHex(0x6fa6e0),.6);u.top.value.lerp(_asSk.setHex(0x2461b8),.5);}catch(e){asLog(e,'hq sky');}return r;};}
function asSunSet(){if(!asIs(L)||TOD.key!=='day'||!AS19.sun)return;VIS.sunDir=AS19.sun.clone();sun.position.copy(sun.target.position).addScaledVector(VIS.sunDir,110);visDome.material.uniforms.sunD.value.copy(VIS.sunDir);VIS_SPK.spSun.value.copy(VIS.sunDir);}
{const _s=setTimeOfDay;setTimeOfDay=function(k){const r=_s(k);try{asSunSet();}catch(e){asLog(e,'sun');}return r;};}
queueMicrotask(()=>{const _bw=buildWorld;buildWorld=function(lv){const q=asIs(lv);if(!q)AS19.ground=null;const r=_bw.apply(this,arguments);try{if(q)asPost(lv);}catch(e){asLog(e,'post');}return r;};});
// 遠山三圈在這裡壓低成 0.55 倍；山腳往下的裙邊要補回原本的長度，不然上坡（路面高 20 公尺以上）從樹縫看得到山和地面之間的天空。換一份幾何，離開就換回來
function asRing(on){for(const m of FJ.rings||[]){const u=m.userData;if(on){if(!u.asG){const P=(u.asG=m.geometry.clone()).attributes.position;for(let i=0;i<P.count;i++)if(P.getY(i)<0)P.setY(i,P.getY(i)/.55);}if(m.geometry!==u.asG){u.asG0=m.geometry;m.geometry=u.asG;}m.scale.y=.55;}else if(u.asG0){m.geometry=u.asG0;u.asG0=null;}}}
function asPost(lv){if(!world)return;asDome();asGlowMk();asBeam();asPanoUp();   // 霧裡的天空、車燈光點、光束先建好（不顯示）：說明頁預先編譯時一起編，進霧那一刻不會頓
 const h=pts[Math.min(pts.length-1,AS_P.F+20)].h;AS19.hf=h;const az=h+108*Math.PI/180,el=37*Math.PI/180;AS19.sun=new THREE.Vector3(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el));asSunSet();
 asPano().rotation.y=h-.06;AS19.ring=null;asRing(true);if(scene.fog&&fogBase>.004){fogBase*=AS19.fogK;scene.fog.density*=AS19.fogK;}
 for(const o of world.children)if(o.isMesh&&o.geometry&&o.geometry.type==='PlaneGeometry'&&o.geometry.parameters.width>=3000&&o.material.isMeshLambertMaterial){AS19.ground=o;break;}}
function asLod(){const c=camera.position,D=AS19.dress;if(AS19.fill)AS19.fill.visible=sim.s>AS_P.E-40;for(let i=0;i<D.length;i++){const q=D[i],x=q.x-c.x,z=q.z-c.z;q.m.visible=x*x+z*z<q.r*q.r;}}
{const _vf=visFrame;visFrame=function(){const r=_vf.apply(this,arguments);try{if(asIs(L)&&world)asLod();asPanoFrame();asBeamFrame();asFogFrame();}catch(e){asLog(e,'frame');}return r;};}
/* ---------- 霧裡的車燈：近光兩道光束、霧燈兩片又寬又低的光、燈口的光暈（1 個網格 1 個材質，只有霧裡、開燈時才畫；白霧裡用加亮） ---------- */
let AS_BM=null;
function asBeam(){if(AS_BM)return AS_BM;const P=[],A=[],I=[],n=14;   // lA：x 燈（−1／1）、y 種類（0 近光 1 霧燈 2 光暈）、z 離燈口 0～1、w 圓周角／光暈角
 for(const e of[-1,1])for(const k of[0,1]){const o=P.length/3,rows=[0,.18,.45,1];for(const t of rows)for(let j=0;j<=n;j++){P.push(0,0,0);A.push(e,k,t,j/n*Math.PI*2);}for(let r=0;r<rows.length-1;r++)for(let j=0;j<n;j++){const a=o+r*(n+1)+j,b=a+n+1;I.push(a,b,a+1,a+1,b,b+1);}}
 for(const e of[-1,1])for(const k of[2,3]){const o=P.length/3;for(const q of[0,1,2,3]){P.push(0,0,0);A.push(e,k,q,0);}I.push(o,o+1,o+2,o,o+2,o+3);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('lA',new THREE.Float32BufferAttribute(A,4));g.setIndex(I);
 const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{dim:{value:new THREE.Vector3(2,.6,.7)},k:{value:0}},
  vertexShader:`attribute vec4 lA;uniform vec3 dim;varying vec3 vA;varying vec3 vN,vV;varying vec2 vQ;
void main(){float e=lA.x,k=lA.y;vA=vec3(k,lA.z,0.);vQ=vec2(0.);bool fl=k>.5&&k<1.5||k>2.5;vec3 o=vec3(e*dim.y*(fl?.92:1.),fl?dim.z*.56:dim.z,dim.x+.02);
 if(k<1.5){float L=k<.5?21.:9.5,t=lA.z,c=cos(lA.w),s=sin(lA.w);vec2 r=k<.5?vec2(.10+2.5*t,.08+1.15*t):vec2(.08+3.6*t,.06+.50*t);vec3 p=o+vec3(c*r.x+e*t*(k<.5?.3:1.1),s*r.y-t*(k<.5?.62:.10),t*L);vec4 mv=modelViewMatrix*vec4(p,1.);vN=normalize(normalMatrix*vec3(c/r.x,s/r.y,-.02));vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}
 else{vec2 q=lA.z<.5?vec2(-1.,-1.):lA.z<1.5?vec2(1.,-1.):lA.z<2.5?vec2(1.,1.):vec2(-1.,1.);vQ=q;vec4 mv=modelViewMatrix*vec4(o,1.);vec3 f=normalize(normalMatrix*vec3(0.,0.,1.));float fc=clamp(dot(f,normalize(-mv.xyz))*1.6+.1,0.,1.);vA.z=fc;mv.xy+=q*(k<2.5?.85:.62)*(.35+.65*fc);mv.z+=.25;vN=vec3(0.);vV=vec3(0.);gl_Position=projectionMatrix*mv;}}`,
  fragmentShader:`uniform float k;varying vec3 vA;varying vec3 vN,vV;varying vec2 vQ;void main(){vec3 c;float a;
 if(vA.x<1.5){float e=pow(abs(dot(normalize(vN),normalize(vV))),1.35),t=vA.y;a=e*smoothstep(0.,.03,t)*pow(1.-t,1.55)*(vA.x<.5?.30:.26);c=vA.x<.5?vec3(1.,.985,.95):vec3(1.,.90,.62);}
 else{float d=length(vQ);a=(exp(-d*d*30.)*.95+exp(-d*d*5.)*.20)*smoothstep(1.,.8,d)*vA.z;c=vA.x<2.5?vec3(1.,.985,.94):vec3(1.,.88,.58);}
 gl_FragColor=vec4(c*a*k,1.);}`});m.userData.shared=true;
 const q=new THREE.Mesh(g,m);q.frustumCulled=false;q.matrixAutoUpdate=false;q.renderOrder=6;q.visible=false;q.userData.g8=true;scene.add(q);return AS_BM=q;}
function asBeamFrame(){const on=asIs(L)&&world&&car&&car.userData.dims&&state!=='menu'&&G19.hl>0,f=on?clamp(gameFogAt(L,sim.s)/.02,0,1):0;if(!AS_BM&&f<=0)return;const m=asBeam();m.visible=f>0&&car.visible&&!VIEW.cockpit;if(!m.visible)return;const D=car.userData.dims;car.updateMatrixWorld();m.matrix.copy(car.matrixWorld);m.matrixWorldNeedsUpdate=true;m.material.uniforms.dim.value.set(D.front-.10,D.wid/2-.27,D.height*.43);m.material.uniforms.k.value=f*(G19.hl===2?1.5:1);}
// 按鈕上寫清楚：這一關的近光是「近光＋霧燈」
as19T('燈：近光＋霧燈','Lights: low + fog');{const _h=g19HlSet;g19HlSet=function(v){const r=_h(v);if(v===1&&asIs(L)){const b=$('g19hl');if(b)b.textContent='燈：近光＋霧燈';}return r;};}
{const _d=disposeWorld;disposeWorld=function(){asRing(false);AS19.dress.length=0;AS_F.mist=null;AS19.fill=null;AS19.terr=[];AS19.prof=null;AS19.ground=null;return _d.apply(this,arguments);};}
/* ---------- NPC：停車場裡的觀光巴士、車、走動的人 ---------- */
const AS_NPC={asb1:['bus',2797.0,20.6,-Math.PI/2],asb2:['bus',2802.0,20.6,-Math.PI/2],asc1:['car',2724.05,19.8,Math.PI/2],asc2:['car',2734.85,19.8,-Math.PI/2],asc3:['car',2742.95,25.2,Math.PI/2],asc4:['car',2756.45,19.8,Math.PI/2],asc5:['car',2772.65,25.2,-Math.PI/2],asc7:['car',2764.55,19.8,-Math.PI/2],
 pas1:['ped',2790.6,16.4,2.6],pas2:['ped',2791.9,15.9,-2.4],pas3:['ped',2782.4,14.2,2.9],pas4:['ped',2794.6,15.0,2.2],pas5:['ped',2768.6,16.0,.3]};
{const _p=visNpcPose;visNpcPose=function(n){if(asIs(L)&&n.id==='asl1'&&n.yw){const p=_p(n);return Object.assign({},p,{h:p.h+n.yw});}const q=asIs(L)&&AS_NPC[n.id];if(q){const p=posAt(clamp(n.s,0,totalLen),n.d);return{x:p.x,y:p.y+(n.d>4?.035:0),z:p.z,h:p.h+q[3]};}return _p(n);};}
{const _ni=v19NpcInit;v19NpcInit=function(lv){const o=_ni(lv);if(!asIs(lv))return o;const i=o.findIndex(n=>n.id==='nkb1');if(i>=0)o.splice(i,1);for(const k in AS_NPC){const q=AS_NPC[k];o.push(q[0]==='ped'?{id:k,kind:'ped',s:q[1],d:q[2],v:0,ph:'pose',hide:1}:{id:k,kind:q[0],s:q[1],d:q[2],dir:1,v:0,park:1,hide:1});}o.push({id:'asl1',kind:'car',s:1e5,d:LANE,dir:1,v:0,ph:'wait',hide:1},{id:'aso1',kind:'car',s:1e5,d:-LANE,dir:-1,v:0,ph:'wait',hide:1});return o;};}
{const _s=spawnOncoming;spawnOncoming=function(t,c){const r=_s(t,c);if(r&&asIs(L)&&t.s>AS_LOT[0]-30){t.active=false;if(t.obj)t.obj.visible=false;return false;}return r;};}
/* ---------- 每幀：事件 ---------- */
function asTick(lv,st,c,dt){const P=AS_P,[lf]=carCorners(),front=c.s+lf,kmh=c.speed*KMH,F=gameFogAt(lv,c.s);{const npc=nkNpcMap(st),rear=c.s-carCorners()[1];asFogCars(lv,st,c,dt,npc,front,rear);if(asEvents(lv,st,c,dt,npc,front,rear,kmh))return true;}
 if(F>.012){st.fogMax=Math.max(st.fogMax||0,kmh);const hl=G19.hl;st.fogT=(st.fogT||0)+dt;if(hl===0)st.fogDark=(st.fogDark||0)+dt;else if(hl===2)st.fogHi=(st.fogHi||0)+dt;if(hl===2&&!st.hiSaid){st.hiSaid=1;coach(as19T('遠光照在霧上只會一片白：切回近光燈','High beams just light up the fog: switch back to low'),'warn',3,5);}
  else if(hl===0&&!st.offSaid){st.offSaid=1;coach(as19T('霧裡要開燈：按「燈」打開近光燈和霧燈','Lights on in fog: tap the light button for low beams and fog lights'),'warn',3,5);}}
 if(!st.fogSaid&&front>AS_FOG[0]-60){st.fogSaid=1;coach(as19T('前面起霧了：燈打開，放慢到 30 左右，看中線和護欄','Fog ahead: lights on, down to about 30, follow the center line and guardrail'),'warn',3.4,4);}
 if(!st.outSaid&&front>P.E+26){st.outSaid=1;coach(as19T('右邊就是破火山口和五岳：想看就等停車場','The caldera and the five peaks are on your right: save the view for the car park'),'info',3.4,2);}
 if(!st.cowSaid&&front>2104){st.cowSaid=1;coach(as19T('圍籬裡的是赤牛，阿蘇的代表','Those are akaushi, the red cattle Aso is known for'),'info',3.2,2);}
 const S=lv.slot;if(!st.slotSaid&&front>S.s-95){st.slotSaid=1;coach(as19T('左邊進停車場：經過巴士 20 以下，停進黃色框','Car park on the left: 20 or less past the bus, then stop in the yellow box'),'info',3.4,4);}
 const inS=Math.abs(c.s-S.s)<1.6&&Math.abs(c.d-S.d)<.8&&Math.abs(wrapA(c.psi-c.roadH))<.35;if(inS&&kmh<.5){st.inT=(st.inT||0)+dt;if(st.inT>1){st.parked=1;st.nkDone=1;return true;}}else st.inT=0;
 if(c.s>S.s+17){st.parkMiss=1;st.nkDone=1;return true;}return false;}
{const _n=nkTick;nkTick=function(lv,st,c,dt){if(asIs(lv)){try{return asTick(lv,st,c,dt);}catch(e){asLog(e,'tick');return false;}}return _n(lv,st,c,dt);};}
// 示範：進霧前自己開近光燈，出霧後關掉
{const _c=nkCoach;nkCoach=function(r,lv){const o=_c(r,lv);if(asIs(lv)&&guide.demo){const w=sim.s>AS_FOG[0]-60&&sim.s<AS_FOG[1]+20?1:0;if(G19.hl!==w)try{g19HlSet(w);}catch(e){}}return o;};}
