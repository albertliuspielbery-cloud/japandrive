/* ---------- 遠景：破火山口盆地＋五岳（pano.py 算好的一張圖），天空層一片弧面，1 個 draw call ---------- */
const AS_PANO='__AS_PANO__';
const asAz=u=>{const c=2*u-1,a=Math.abs(c);return-Math.sign(c)*(a<.6?a/.6*24:24+(a-.6)/.4*30)*Math.PI/180;},asEl=v=>(v<.38?-21+v/.38*17:-4+(v-.38)/.62*14)*Math.PI/180;
function asPano(){if(AS19.mt)return AS19.mt;const R=520,P=[],U=[],I=[],VS=[0,.19,.38,.60,.80,1],n=30,W=2040;
 for(const h of[0,1]){const o0=P.length/3;for(let i=0;i<=n;i++){const u=h*.5+i/n*.5,a=asAz(u),px=u*W-h*1016;for(const v of VS){const e=asEl(v);P.push(Math.sin(a)*R,Math.tan(e)*R,Math.cos(a)*R);U.push(clamp(px,.5,1023.5)/1024,(h?0:.5)+clamp(v*512,1,511)/1024);}if(i)for(let j=0;j<VS.length-1;j++){const q=o0+i*VS.length+j,p=q-VS.length;I.push(p,p+1,q,p+1,q+1,q);}}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);
 const tx=new THREE.Texture();tx.encoding=THREE.sRGBEncoding;tx.generateMipmaps=false;tx.minFilter=tx.magFilter=THREE.LinearFilter;const im=new Image();im.onload=()=>{tx.image=im;tx.needsUpdate=true;AS19.mtOk=true;};im.src=AS_PANO;
 const m=new THREE.Mesh(g,new THREE.ShaderMaterial({depthWrite:false,depthTest:false,fog:false,transparent:true,side:THREE.DoubleSide,uniforms:{map:{value:tx},hor:{value:scene.fog.color},k:{value:0}},
  vertexShader:'varying vec2 vU;varying float vE;void main(){vU=uv;vE=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform sampler2D map;uniform vec3 hor;uniform float k;varying vec2 vU;varying float vE;void main(){vec4 t=texture2D(map,vU);if(t.a<.004)discard;vec3 c=mix(t.rgb,hor,clamp(.10*smoothstep(.05,-.02,vE)+k,0.,1.));gl_FragColor=linearToOutputTexel(vec4(c,t.a));}'}));
 m.renderOrder=-1.93;m.frustumCulled=false;m.visible=false;m.material.userData.shared=true;sky.add(m);return AS19.mt=m;}
// 只在稜線上看得到（山下、樹林裡、霧裡先藏著；出霧時跟著霧散開淡入）
function asPanoFrame(){const m=AS19.mt;if(!m)return;const on=asIs(L)&&world&&state!=='menu'&&AS19.mtOk&&sim.s>AS_FOG[0]+150;m.visible=!!on;if(AS19.ring!==!!on){AS19.ring=!!on;(FJ.rings||[]).forEach((r,i)=>{if(i<2)r.visible=!on&&!(r.renderOrder===-2.1&&typeof NIS!=='undefined'&&NIS.ringOff);});}
 if(AS19.ground)AS19.ground.visible=!on;if(on)m.material.uniforms.k.value=clamp(gameFogAt(L,sim.s)/.012,0,1);}
/* ---------- 天空、光：初夏早上，太陽在左後方（跟遠景圖同一個方向，仰角 37°） ---------- */
const _asSk=new THREE.Color();
{const _w=visWeatherFrame;visWeatherFrame=function(P){_w(P);if(!asIs(L)||!world||state==='menu'||P.key!=='day')return;try{const f=clamp(gameFogAt(L,sim.s)/.02,0,1);visDome.material.uniforms.top.value.lerp(_asSk.setHex(0x2b6cc0),.62*(1-f));scene.fog.color.lerp(_asSk.setHex(0xbdd6ee),.60*(1-f)).lerp(_asSk.setHex(0xd3d9dc),.75*f);scene.background.copy(scene.fog.color);sun.intensity*=lerp(1.12,.42,f);hemi.intensity*=lerp(.92,1.04,f);}catch(e){asLog(e,'sky');}};}
{const _h=hqSkyFrame;hqSkyFrame=function(){const r=_h.apply(this,arguments);if(asIs(L)&&TOD.key==='day'&&HQ.dome)try{const u=HQ.dome.uniforms;u.mid.value.lerp(_asSk.setHex(0x6fa6e0),.6);u.top.value.lerp(_asSk.setHex(0x2461b8),.5);}catch(e){asLog(e,'hq sky');}return r;};}
function asSunSet(){if(!asIs(L)||TOD.key!=='day'||!AS19.sun)return;VIS.sunDir=AS19.sun.clone();sun.position.copy(sun.target.position).addScaledVector(VIS.sunDir,110);visDome.material.uniforms.sunD.value.copy(VIS.sunDir);VIS_SPK.spSun.value.copy(VIS.sunDir);}
{const _s=setTimeOfDay;setTimeOfDay=function(k){const r=_s(k);try{asSunSet();}catch(e){asLog(e,'sun');}return r;};}
queueMicrotask(()=>{const _bw=buildWorld;buildWorld=function(lv){const q=asIs(lv);if(!q)AS19.ground=null;const r=_bw.apply(this,arguments);try{if(q)asPost(lv);}catch(e){asLog(e,'post');}return r;};});
function asPost(lv){if(!world)return;const h=pts[Math.min(pts.length-1,AS_P.F+20)].h;AS19.hf=h;const az=h+108*Math.PI/180,el=37*Math.PI/180;AS19.sun=new THREE.Vector3(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el));asSunSet();
 asPano().rotation.y=h-.06;AS19.ring=null;for(const m of FJ.rings||[])m.scale.y=.55;if(scene.fog&&fogBase>.004){fogBase*=AS19.fogK;scene.fog.density*=AS19.fogK;}
 for(const o of world.children)if(o.isMesh&&o.geometry&&o.geometry.type==='PlaneGeometry'&&o.geometry.parameters.width>=3000&&o.material.isMeshLambertMaterial){AS19.ground=o;break;}}
function asLod(){const c=camera.position,D=AS19.dress;for(let i=0;i<D.length;i++){const q=D[i],x=q.x-c.x,z=q.z-c.z;q.m.visible=x*x+z*z<q.r*q.r;}}
{const _vf=visFrame;visFrame=function(){const r=_vf.apply(this,arguments);try{if(asIs(L)&&world)asLod();asPanoFrame();}catch(e){asLog(e,'frame');}return r;};}
{const _d=disposeWorld;disposeWorld=function(){AS19.dress.length=0;AS19.terr=[];AS19.prof=null;AS19.ground=null;return _d.apply(this,arguments);};}
/* ---------- NPC：停車場裡的觀光巴士、車、走動的人 ---------- */
const AS_NPC={asb1:['bus',2770,43.4,Math.PI/2],asb2:['bus',2779,43.4,Math.PI/2],asc1:['car',2724.0,19.8,Math.PI/2],asc2:['car',2732.2,19.8,-Math.PI/2],asc3:['car',2743.0,25.2,Math.PI/2],asc4:['car',2756.4,19.8,Math.PI/2],asc5:['car',2775.4,25.2,-Math.PI/2],asc6:['car',2774.9,6.35,0],
 asp1:['ped',2764.8,34.4,.6],asp2:['ped',2766.0,34.9,-2.2],asp3:['ped',2776.2,13.2,1.5],asp4:['ped',2787,52.3,1.57],asp5:['ped',2788.2,52.3,1.57]};
{const _p=visNpcPose;visNpcPose=function(n){const q=asIs(L)&&AS_NPC[n.id];if(q){const p=posAt(clamp(n.s,0,totalLen),n.d);return{x:p.x,y:p.y+(n.d>4?.035:0),z:p.z,h:p.h+q[3]};}return _p(n);};}
{const _ni=v19NpcInit;v19NpcInit=function(lv){const o=_ni(lv);if(!asIs(lv))return o;const i=o.findIndex(n=>n.id==='nkb1');if(i>=0)o.splice(i,1);for(const k in AS_NPC){const q=AS_NPC[k];o.push(q[0]==='ped'?{id:k,kind:'ped',s:q[1],d:q[2],v:0,ph:'pose',hide:1}:{id:k,kind:q[0],s:q[1],d:q[2],dir:1,v:0,park:1,hide:1});}return o;};}
{const _s=spawnOncoming;spawnOncoming=function(t,c){const r=_s(t,c);if(r&&asIs(L)&&t.s>AS_LOT[0]-30){t.active=false;if(t.obj)t.obj.visible=false;return false;}return r;};}
/* ---------- 每幀：事件 ---------- */
function asTick(lv,st,c,dt){const P=AS_P,[lf]=carCorners(),front=c.s+lf,kmh=c.speed*KMH,F=gameFogAt(lv,c.s);
 if(F>.012){st.fogMax=Math.max(st.fogMax||0,kmh);const hl=G19.hl;if(hl===2&&!st.hiSaid){st.hiSaid=1;coach(as19T('遠光照在霧上只會一片白：切回近光燈','High beams just light up the fog: switch back to low'),'warn',3,5);}
  else if(hl===0&&!st.offSaid){st.offSaid=1;coach(as19T('霧裡要開燈：按「燈」打開近光燈和霧燈','Lights on in fog: tap the light button for low beams and fog lights'),'warn',3,5);}}
 if(!st.fogSaid&&front>AS_FOG[0]-60){st.fogSaid=1;coach(as19T('前面起霧了：燈打開，放慢到 30 左右，看中線和護欄','Fog ahead: lights on, down to about 30, follow the center line and guardrail'),'warn',3.4,4);}
 if(!st.outSaid&&front>P.E+26){st.outSaid=1;coach(as19T('右邊就是破火山口和五岳：想看就等停車場','The caldera and the five peaks are on your right: save the view for the car park'),'info',3.4,2);}
 if(!st.cowSaid&&front>2104){st.cowSaid=1;coach(as19T('圍籬裡的是赤牛，阿蘇的代表','Those are akaushi, the red cattle Aso is known for'),'info',3.2,2);}
 const S=lv.slot;if(!st.slotSaid&&front>S.s-95){st.slotSaid=1;coach(as19T('左邊進停車場，停進黃色框','Turn into the car park on the left and stop in the yellow box'),'info',3.4,4);}
 const inS=Math.abs(c.s-S.s)<1.6&&Math.abs(c.d-S.d)<.8&&Math.abs(wrapA(c.psi-c.roadH))<.35;if(inS&&kmh<.5){st.inT=(st.inT||0)+dt;if(st.inT>1){st.parked=1;st.nkDone=1;return true;}}else st.inT=0;
 if(c.s>S.s+17){st.parkMiss=1;st.nkDone=1;return true;}return false;}
{const _n=nkTick;nkTick=function(lv,st,c,dt){if(asIs(lv)){try{return asTick(lv,st,c,dt);}catch(e){asLog(e,'tick');return false;}}return _n(lv,st,c,dt);};}
// 示範：進霧前自己開近光燈，出霧後關掉
{const _c=nkCoach;nkCoach=function(r,lv){const o=_c(r,lv);if(asIs(lv)&&(guide.demo||guide.quiet)){const w=sim.s>AS_FOG[0]-60&&sim.s<AS_FOG[1]+20?1:0;if(G19.hl!==w)try{g19HlSet(w);}catch(e){}}return o;};}
N1NAV_DB[AS_KEY]={dest:['大観峰 駐車場','Daikanbo parking'],roads:[[0,AS_X,'city',['熊本','Kumamoto'],''],[AS_X,1e5,'pref',['ミルクロード','Milk Road'],'339']],pts:[],fac:[{s:AS_LOT[0],n:['大観峰','Daikanbo']}]};
/* ===== [1.9-ASO] end ===== */
