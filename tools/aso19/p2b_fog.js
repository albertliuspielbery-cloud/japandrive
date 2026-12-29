/* ---------- 霧：有遠近濃淡（一團一團的霧、越高越亮的天、太陽那一側比較白），車燈從霧裡慢慢透出來 ---------- */
const AS_F={dome:null,mist:null,gl:null,tx:null};
const asFogK=()=>asIs(L)&&world&&state!=='menu'?clamp(gameFogAt(L,sim.s)/.02,0,1):0;
// 天空：地平線＝霧的顏色（東西照樣淡進去），往上慢慢變亮；1 個 draw call，霧裡才畫（這時候原本的天空、雲、遠山都收起來）
function asDome(){if(AS_F.dome)return AS_F.dome;const m=new THREE.Mesh(new THREE.SphereGeometry(180,20,10,0,Math.PI*2,0,Math.PI*.56),new THREE.ShaderMaterial({depthWrite:false,depthTest:false,fog:false,side:THREE.BackSide,blending:THREE.CustomBlending,blendSrc:THREE.SrcAlphaFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
  uniforms:{hor:{value:new THREE.Color()},sunD:{value:new THREE.Vector3(0,1,0)},k:{value:0},top:{value:new THREE.Color(.845,.880,.905)},sk:{value:1}},vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform vec3 hor,sunD,top;uniform float k,sk;varying vec3 vD;void main(){vec3 d=normalize(vD);float u=smoothstep(.03,.62,d.y),s=max(dot(d,sunD),0.);vec3 c=mix(hor,top,u*.85)+sk*vec3(.17,.155,.12)*pow(s,3.)*smoothstep(.0,.35,d.y);gl_FragColor=linearToOutputTexel(vec4(sRGBToLinear(vec4(min(c,vec3(1.)),1.)).rgb,k));}'}));
 m.renderOrder=-1.9;m.frustumCulled=false;m.visible=false;m.userData.g8=true;m.material.userData.shared=true;scene.add(m);return AS_F.dome=m;}
// 霧團：路兩側和路面上，慢慢飄；太近的淡掉（不會糊在鏡頭上）、遠的跟著霧淡掉。1 個 draw call
function asMistTex(){if(AS_F.tx)return AS_F.tx;const R=rng(19301),t=canvasTex(128,128,(g,W,H)=>{g.clearRect(0,0,W,H);for(let i=0;i<46;i++){const a=R()*6.283,r=Math.sqrt(R())*38,x=64+Math.cos(a)*r*1.05,y=64+Math.sin(a)*r*.62,q=10+R()*17,o=g.createRadialGradient(x,y,0,x,y,q);o.addColorStop(0,'rgba(255,255,255,.17)');o.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=o;g.fillRect(x-q,y-q,q*2,q*2);}});return AS_F.tx=t;}
function asMistBuild(lv){const R=rng(19302),P=[],A=[],add=(s,d,y,w,h,a)=>{const p=posAt(s,d),y0=Math.max(p.y-1.5,v19TerrAt(lv,s,d));P.push(p.x,y0+y,p.z);A.push(w,h,a,R());};
 for(let s=AS_FOG[0]+24;s<AS_FOG[1]-6;s+=11)for(const sd of[1,-1]){const k=Math.min(1,(s-AS_FOG[0])/90,(AS_FOG[1]-s)/90),ad=9+R()*30,w=16+R()*18;add(s+R()*8,sd*ad,w*.13+R()*2,w,w*(.34+.16*R()),(.46+.40*R())*k);}
 for(let s=AS_FOG[0]+60;s<AS_FOG[1]-20;s+=24)add(s+R()*12,(R()-.5)*9,1.3+R()*.7,13+R()*9,2.6+R()*1.6,.34+.26*R());                      // 貼著路面的薄霧
 const g=new THREE.InstancedBufferGeometry(),q=new THREE.PlaneGeometry(1,1);g.setAttribute('position',q.attributes.position);g.setAttribute('uv',q.attributes.uv);g.setIndex(q.index);g.setAttribute('iP',new THREE.InstancedBufferAttribute(new Float32Array(P),3));g.setAttribute('iA',new THREE.InstancedBufferAttribute(new Float32Array(A),4));g.instanceCount=P.length/3;
 const mt=AS_F.mt||(AS_F.mt=new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:false,uniforms:{map:{value:asMistTex()},t:{value:0},col:{value:new THREE.Color()},fogD:{value:.03},k:{value:1}},
  vertexShader:'attribute vec3 iP;attribute vec4 iA;uniform float t,fogD;varying vec2 vU;varying float vA;void main(){vU=iA.w<.5?uv:vec2(1.-uv.x,uv.y);vec3 c=iP+vec3(sin(t*.11+iA.w*40.)*2.4,sin(t*.17+iA.w*19.)*.3,cos(t*.09+iA.w*31.)*2.4);vec4 mv=viewMatrix*vec4(c,1.);float d=-mv.z;mv.xy+=position.xy*iA.xy;mv.z+=1.5;vA=iA.z*smoothstep(9.,24.,d)*exp(-d*d*fogD*fogD*.30);gl_Position=projectionMatrix*mv;}',
  fragmentShader:'uniform sampler2D map;uniform vec3 col;uniform float k;varying vec2 vU;varying float vA;void main(){float a=texture2D(map,vU).a*vA*k*smoothstep(0.,.18,vU.y);if(a<.008)discard;gl_FragColor=linearToOutputTexel(vec4(sRGBToLinear(vec4(col,1.)).rgb,min(a,.85)));}'}));mt.userData.shared=true;
 const m=new THREE.Mesh(g,mt);m.frustumCulled=false;m.renderOrder=5;m.visible=false;m.userData.asP=5;m.userData.g8=true;m.userData.lbNo=1;world.add(m);AS_F.mist=m;}
// 霧裡的車燈：燈比車身穿得更遠——先看到兩點光，靠近才看到車（前車尾燈、對向頭燈；1 個 draw call，只在霧裡）
const _asG=new THREE.Vector3();
function asGlowMk(){if(AS_F.gl)return AS_F.gl;const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:false,uniforms:{px:{value:400}},   // 白天的霧很亮，用「加亮」紅燈會變粉紅 → 用一般混色：中間實、外圈很淡
   vertexShader:'attribute float sz;attribute vec3 col;varying vec4 vC;uniform float px;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;float d=max(-mv.z,.1),s=abs(sz);vC=vec4(col,sz);gl_PointSize=s>0.?clamp(s*px*1.7/d,2.,300.):0.;}',
   fragmentShader:'varying vec4 vC;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;float m=max(vC.r,max(vC.g,vC.b)),f=vC.a>0.?exp(-r*3.2)*smoothstep(1.,.55,r):pow(1.-sqrt(r),2.2);gl_FragColor=linearToOutputTexel(vec4(sRGBToLinear(vec4(vC.rgb/max(m,1e-3),1.)).rgb,clamp(m*f,0.,1.)));}'});m.userData.shared=true;const p=visPoints(32,m);p.renderOrder=6;p.userData.g8=true;p.visible=false;scene.add(p);return AS_F.gl=p;}
function asGlow(k){if(!AS_F.gl){if(k<=0)return;asGlowMk();}const G=AS_F.gl;G.visible=k>0;if(!G.visible)return;const A=G.geometry.attributes,cx=camera.position;let n=0;
 const put=(o,sd,y,z,r,g,b,s)=>{if(n>=32)return;_asG.set(sd,y,z);o.localToWorld(_asG);A.position.setXYZ(n,_asG.x,_asG.y,_asG.z);A.col.setXYZ(n,r,g,b);A.sz.setX(n++,s);},
  one=(o,dir,brk)=>{   // sz 正＝燈本身、負＝外圈的光暈；col 的最大值＝不透明度
   const D=o&&o.userData.dims;if(!D||!o.visible)return;o.updateMatrixWorld();_asG.setFromMatrixPosition(o.matrixWorld);const fx=o.matrixWorld.elements[8],fz=o.matrixWorld.elements[10],face=(cx.x-_asG.x)*fx+(cx.z-_asG.z)*fz>0,d=_asG.distanceTo(cx);if(d>150)return;const q=k*Math.exp(-Math.pow(d/88,2)),h=k*Math.exp(-Math.pow(d/70,2));   // 面向鏡頭＝頭燈，背向＝尾燈
   for(const e of[-1,1]){if(face){put(o,e*(D.wid/2-.27),D.height*.44,D.front+.06,.85*h,.835*h,.77*h,-3.9);put(o,e*(D.wid/2-.27),D.height*.44,D.front+.07,q,.985*q,.90*q,.86);}
    else{const b=brk?1.5:1;put(o,e*D.tailX,D.tailY,-(D.rear+.08),.52*h*b,.12*h,.09*h,-1.7*b);put(o,e*D.tailX,D.tailY,-(D.rear+.09),q,.13*q,.08*q,.40*b);}}};
 const st=L._st;if(st&&st.npc)for(const m of st.npc)if((m.id==='asl1'||m.id==='aso1')&&!m.hide)one(VIS3.objs[m.id],m.dir,m.brk);
 for(const t of TR.cars)if(t.active&&t.obj&&t.obj.visible)one(t.obj,t.dir,t.brake);
 if(car&&car.visible&&car.userData.dims&&G19.hl>0&&!VIEW.cockpit){const D=car.userData.dims,b=(sim.brk||0)>.05?1.4:1;car.updateMatrixWorld();for(const e of[-1,1]){put(car,e*D.tailX,D.tailY,-(D.rear+.09),.34*k*b,.05*k,.03*k,-.75*b);put(car,e*D.tailX,D.tailY,-(D.rear+.10),.80*k,.10*k,.06*k,.17);}}   // 自己的尾燈
 for(let i=n;i<32;i++)A.sz.setX(i,0);A.position.needsUpdate=A.col.needsUpdate=A.sz.needsUpdate=true;const u=G.material.uniforms;u.px.value=renderer.domElement.height*.5;}
function asFogFrame(){const k=asFogK();if(LB.sh){if(k>.5){LB.sh.visible=false;AS_F.sh=1;}else if(AS_F.sh){LB.sh.visible=true;AS_F.sh=0;}}   // 濃霧裡光是散的，地上不該有清楚的影子
 if(k>0){const K=VIS_SPK.visShK;if(AS_F.k0==null)AS_F.k0=K.value;K.value=AS_F.k0*(1-.72*k);}else if(AS_F.k0!=null){VIS_SPK.visShK.value=AS_F.k0;AS_F.k0=null;}
 if(!AS_F.dome&&k<=0)return;const d=asDome();d.visible=k>.01;if(d.visible){d.position.copy(camera.position);const u=d.material.uniforms;u.hor.value.copy(scene.fog.color);u.k.value=k;if(VIS.sunDir)u.sunD.value.copy(VIS.sunDir);const T=asFogTod();u.top.value.setRGB(.845,.880,.905);if(T.m<1)u.top.value.lerp(_asG3.copy(scene.fog.color).multiplyScalar(T.up),1-T.m);u.sk.value=T.m;}
 const M=AS_F.mist;if(M&&M.parent){M.visible=k>.02&&QL.lvl<4;if(M.visible){const u=M.material.uniforms;u.t.value=VIS.t||0;u.k.value=k;u.fogD.value=scene.fog.density;const T=asFogTod();u.col.value.copy(scene.fog.color);if(T.m<1)u.col.value.multiplyScalar(T.up);u.col.value.lerp(_asG2,.55*T.m);}}asGlow(k);}
const _asG2=new THREE.Color(.90,.925,.94),_asG3=new THREE.Color();
// 霧上面的亮天、霧團的白是白天的；清晨、黃昏收一半多，夜裡只比霧亮一點點（m＝白天的量、up＝比霧亮幾倍）
const AS_FTOD={day:{m:1,up:1},dawn:{m:.45,up:1.08},dusk:{m:.25,up:1.08},night:{m:0,up:1.25}},asFogTod=()=>AS_FTOD[TOD.key]||AS_FTOD.day;
/* ---------- 霧裡的前車、對向車：前車帶你走（看尾燈抓距離），出霧後開到停車場停好；對向車在彎裡亮著燈過來 ---------- */
function asFogCars(lv,st,c,dt,npc,front,rear){const n=npc.asl1,o=npc.aso1,P=AS_P;
 if(n){if(n.ph==='wait'&&front>1300){if(front>1420)n.ph='gone';else{n.ph='go';n.hide=0;n.s=front+120;n.d=LANE;n.v=30/KMH;}}
  if(n.ph==='go'){const gap=n.s-2.3-front;let vt=n.s<AS_FOG[0]-20?32:n.s<AS_FOG[1]?24:n.s<P.F-40?46:20;if(n.s<P.E&&n.s>P.D-60){if(gap>30)vt=Math.min(vt,16);else if(gap<19)vt=30;}
   {const bk=npc.asbk,to=bk&&bk.ph==='ride'&&bk.s-n.s<22&&bk.s-n.s>-7?.35:LANE;if(n.s<2774)n.d+=clamp(to-n.d,-.8*dt,.8*dt);}   // 經過自行車：往右讓出 1 公尺多
   if(n.s>2774){const q=clamp((n.s-2780)/10.5,0,1),d1=lerp(LANE,6.2,q*q*(3-2*q));n.yw=(d1-n.d)>1e-4?Math.atan2(6*q*(1-q)*4.7/10.5,1):0;n.d=d1;vt=Math.min(vt,Math.sqrt(Math.max(0,2*1.2*(2792-n.s)))*KMH);if(n.s>2791.6){n.v=0;n.ph='park';n.park=1;n.yw=0;}}
   vt/=KMH;const a=clamp(vt-n.v,-2.2*dt,1.1*dt);n.brk=a<-.6*dt;n.v=Math.max(0,n.v+a);n.s+=n.v*dt;
   if(!st.leadSaid&&front>AS_FOG[0]+70&&gap<60){st.leadSaid=1;coach(as19T('看得到前車的尾燈就好，不要跟太近','Keep its tail lights in sight, but don\'t get too close'),'info',3.2,3);}}}
 if(o){if(o.ph==='wait'&&front>1592){if(front>1700)o.ph='gone';else if(!TR.cars.some(t=>t.active&&t.dir<0&&t.s>front-20)){o.ph='go';o.hide=0;o.s=front+185;o.d=-LANE;o.v=26/KMH;}}
  if(o.ph==='go'){let vt=26/KMH;const ah=o.s-2.3-front;if(ah>-1&&ah<14&&c.d-.95<o.d+.95)vt=0;o.v+=clamp(vt-o.v,-3*dt,1*dt);if(o.v<0)o.v=0;o.s-=o.v*dt;if(o.s<rear-70||o.s<60){o.ph='gone';o.hide=1;o.v=0;}}}}
{const _s=spawnOncoming;spawnOncoming=function(t,c){return asIs(L)&&c.s>690&&c.s<1960?false:_s(t,c);};}   // 上坡彎道和霧裡只有排好的對向車（切彎的那台、霧裡那台）
