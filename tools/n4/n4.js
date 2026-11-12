/* ===== [1.2-N4] 高畫質動態模型：鹿（エゾシカ）、行人、公車／卡車／輕卡／計程車頂燈／救護車燈條／自行車騎士／除雪車細節
   只在 hqLevel()>=1 換模型；標準畫質（hqLevel()==0）走原本的函式，畫面與效能不變。
   - 鹿：關節式四腿步態（前腿腕關節往後彎、後腿飛節往前彎）、頸部擺動、轉頭看車、公鹿四叉鹿角、白色臀斑（黑邊）、冬毛；
         夜間眼睛被頭燈照到反光（照明朝向越正越亮）。ABS 關／無限雪路／路線的鹿是 1 個 Mesh（位置、碰撞框、反應時間不動，
         ABS 關出現時只有「子網格」從路邊跑進原位 0.45 秒）；路況事件的鹿走 v23 InstancedMesh（新增幾何、同一個材質）。
   - 行人：男女（裙／長髮依每個人的編碼）、老少（高齡者駝背＋拐杖、學童黃帽＋書包）、冬季（羽絨外套＋毛帽＋圍巾、長大衣＋圍巾）、
         春秋（薄外套）、夏季（短袖）；肩、肘、膝關節步行動畫；靠近時轉頭看玩家的車。仍是 v23 的 InstancedMesh（每型 1 個 draw call）、遠處用原本簡化版。
   - 車：公車、箱型卡車、撒鹽車、2 噸車、輕卡改成圓角車身＋窗框＋後照鏡＋雨刷＋燈具＋鋼圈螺帽＋虛構車牌（只畫框與點，不寫字）；
         除雪車補後照鏡、雨刷、車牌、鋼圈；計程車頂燈改成立體燈箱（只寫 TAXI）；救護車／消防車燈條改成透鏡分格；自行車騎士重做（踩踏動畫）。
         全部用頂點色合併成原本的同一個網格；材質共用 1 個（Phong＋1.1 的反射貼圖，雨天變亮）。沒有任何品牌、logo、公司名。 ===== */
const N4={eye:{value:0},wet:{value:0},geo:{},types:{},look:new Map(),vmat:null,err:0,lastT:0};
function n4HQ(){try{return hqLevel()>=1;}catch(e){return false;}}
function n4NR(fn,seed){const mr=Math.random;Math.random=rng(seed||12005);try{return fn();}finally{Math.random=mr;}}
function n4Season(){try{if(!L)return'W';if(L.season==='summer'||L._sum23||L.key==='okinawa'||(typeof v19Sea==='function'&&v19Sea(L)))return'S';
 if(L.g19||L.season==='autumn')return'M';return'W';}catch(e){return'W';}}

/* ---------- 1. 著色器：新增關節種類（v23 角色材質與鹿的單獨材質共用） ----------
   aKind 5 前臂（手肘彎＋肩擺）、6 鹿前腿下段（腕關節往後彎＋髖擺）、7 鹿後腿下段（飛節往前彎＋髖擺）、8 頸＋頭（隨步伐點頭＋轉頭）；aSlot 5＝眼睛（夜間頭燈反光） */
function n4LimbGLSL(PH,AM,LK){return `
	if(aKind>4.5){float ph=${PH}+aLimb.w*1.5708;vec3 pv=vec3(0.,aLimb.x,aLimb.y);vec3 p;float c,s;
	 if(aKind<5.5){float e=-(.3+.5*${AM}*max(0.,-sign(aLimb.z)*sin(ph)));vec3 pe=vec3(0.,aLimb.x*.79,aLimb.y+.01);p=transformed-pe;c=cos(e);s=sin(e);transformed=vec3(p.x,p.y*c-p.z*s,p.y*s+p.z*c)+pe;
	  float a=${AM}*aLimb.z*sin(ph);p=transformed-pv;c=cos(a);s=sin(a);transformed=vec3(p.x,p.y*c-p.z*s,p.y*s+p.z*c)+pv;}
	 else if(aKind<7.5){float b=${AM}*1.3*max(0.,-aLimb.z*cos(ph))*(aKind<6.5?1.:-1.);vec3 pk=vec3(0.,aLimb.x*.5,aLimb.y);p=transformed-pk;c=cos(b);s=sin(b);transformed=vec3(p.x,p.y*c-p.z*s,p.y*s+p.z*c)+pk;
	  float a=${AM}*aLimb.z*sin(ph);p=transformed-pv;c=cos(a);s=sin(a);transformed=vec3(p.x,p.y*c-p.z*s,p.y*s+p.z*c)+pv;}
	 else{float n=${AM}*.09*sin(2.*${PH})+aLimb.z;p=transformed-pv;c=cos(n);s=sin(n);transformed=vec3(p.x,p.y*c-p.z*s,p.y*s+p.z*c)+pv;
	  float a=${LK};c=cos(a);s=sin(a);p=transformed-pv;transformed=vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c)+pv;}}`;}
const N4_EYE_V=`
	vN4E=aSlot>4.5?uN4Eye*pow(max(dot(normalize(transformedNormal),normalize(-mvPosition.xyz)),0.),4.):0.;`;
function n4EyeFrag(sh){sh.fragmentShader='varying float vN4E;\n'+sh.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n\ttotalEmissiveRadiance+=vec3(.8,1.,.6)*vN4E*2.2;');}
// v23 角色材質：只多幾個分支（標準畫質的幾何沒有這些 aKind／aSlot，畫面不變）
{const _cm=v23CharMat;v23CharMat=function(){const had=!!V23.cmat,m=_cm.apply(this,arguments);if(had||m.userData.n4)return m;m.userData.n4=1;const prev=m.onBeforeCompile;
 m.onBeforeCompile=function(sh,r){prev.call(this,sh,r);sh.uniforms.uN4Eye=N4.eye;
  sh.vertexShader='uniform float uN4Eye;varying float vN4E;\n'+sh.vertexShader.replace('(aSlot>3.5&&vLh<.5)','(aSlot>3.5&&aSlot<4.5&&vLh<.5)')
   .replace('if(aKind>3.5){float ph=iA.x',n4LimbGLSL('iA.x','iA.y','iA.z')+'\n\telse if(aKind>3.5){float ph=iA.x')
   .replace('(aKind>.5&&aKind<1.5&&aLimb.x>1.2)','(((aKind>.5&&aKind<1.5)||(aKind>4.5&&aKind<5.5))&&aLimb.x>1.2)')
   .replace('#include <project_vertex>','#include <project_vertex>'+N4_EYE_V);n4EyeFrag(sh);};return m;};}
// 鹿（單隻）用的材質：同一套關節，參數用 uniform（每隻鹿一份 uniform、程式共用）
function n4DeerMat(){const m=new THREE.MeshLambertMaterial({vertexColors:true}),U={uPh:{value:0},uAm:{value:0},uLk:{value:0}};m.userData.n4U=U;
 m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);sh.uniforms.uN4Eye=N4.eye;
  sh.vertexShader='attribute float aSlot,aKind;attribute vec4 aLimb;uniform float uPh,uAm,uLk,uN4Eye;varying float vN4E;\n'+sh.vertexShader
   .replace('#include <begin_vertex>',`#include <begin_vertex>
	if(aKind>.5&&aKind<1.5){float a=uAm*aLimb.z*sin(uPh+aLimb.w*1.5708);vec3 p=transformed-vec3(0.,aLimb.x,aLimb.y);float c=cos(a),s=sin(a);transformed=vec3(p.x,p.y*c-p.z*s,p.y*s+p.z*c)+vec3(0.,aLimb.x,aLimb.y);}`+n4LimbGLSL('uPh','uAm','uLk')+`
	transformed.y+=abs(sin(uPh))*.04*uAm;`)
   .replace('#include <project_vertex>','#include <project_vertex>'+N4_EYE_V);n4EyeFrag(sh);};
 m.customProgramCacheKey=()=>'n4deer';return m;}

/* ---------- 2. 鹿的幾何（V23B：頂點帶 aSlot／aKind／aLimb） ---------- */
function n4Tube(pts,rad,seg,colF){const b=new CM.Buf();CM.tube(pts,rad,seg,colF,b);return b.build();}
function n4DeerGeo(){if(N4.geo.deer)return N4.geo.deer;return N4.geo.deer=n4NR(()=>{const B=new V23B(),{lin,ss}=CM,mix=(a,b,t)=>a.clone().lerp(b,Math.max(0,Math.min(1,t)));
 const BACK=lin(0x4b3f33),FLANK=lin(0x6a5946),BELLY=lin(0xa3957f),WHITE=lin(0xf3efe7),BLACK=lin(0x17130f),LEGC=lin(0x6b5c4b),HOOF=lin(0x15120e),HEAD=lin(0x5e4f40),
  MUZ=lin(0x2b2420),ANT=lin(0xdccdab),ANTD=lin(0x5e4c36),MANE=lin(0x35291f),EAR=lin(0x8a7a66);
 const hsh=(x,y,z)=>{const v=Math.sin(x*91.7+y*47.3+z*73.1)*43758.5;return v-Math.floor(v);};
 const fur=(c,x,y,z)=>c.clone().multiplyScalar(.93+.12*hsh(x,y,z));
 const NK=[8,1.0,.40,0,0],HD=NK;   // 頸＋頭：pivot 在頸根（y 1.0, z .40）
 // 身體：22 段 × 24 邊（臀部白斑＋黑邊、背線深、腹部淺）
 const S0=[[-.65,1.0,0,0],[-.645,1.0,.07,.1],[-.625,1.0,.13,.18],[-.59,.995,.17,.225],[-.54,.99,.195,.252],[-.47,.982,.205,.264],[-.38,.975,.206,.262],[-.27,.968,.202,.252],[-.15,.965,.197,.242],[-.03,.966,.196,.238],
  [.09,.972,.203,.247],[.2,.982,.212,.262],[.3,.992,.216,.278],[.38,1.0,.21,.284],[.45,1.005,.197,.276],[.51,1.005,.176,.258],[.56,1.003,.147,.226],[.6,1.0,.11,.178],[.625,1.0,.065,.11],[.638,1.0,0,0]];
 const bodyCol=(x,y,z,s)=>{let c=mix(BELLY,FLANK,(s+.75)/.5);c=mix(c,BACK,(s-.35)/.5);if(s>.85)c=mix(c,MANE,.35);
  const rump=ss(-.55,-.615,z)*ss(-.42,-.05,s)*(1-ss(.82,.97,s));const rim=(1-rump)*ss(-.47,-.545,z)*ss(-.2,.25,s);c=mix(c,BLACK,rim*.85);c=mix(c,WHITE,rump*1.25);return rump>.5?c:fur(c,x,y,z);};
 {const bb=new CM.Buf(),rings=S0.map(([z,cy,rx,ry])=>{const r=[];for(let k=0;k<24;k++){const a=Math.PI/2+k/24*Math.PI*2,c=Math.cos(a),s=Math.sin(a);const x=rx*c*(1-.12*s),y=cy+ry*s*(s<0?1.0:.95);r.push([x,y,z,bodyCol(x,y,z,s),0]);}return r;});
  CM.loft(rings,true,[bb]);B.add(bb.build(),null,0,[0,0,0,0,0]);}
 // 頸（冬毛鬃）＋頭
 B.add(n4Tube([[0,.95,.27],[0,1.05,.4],[0,1.2,.53],[0,1.36,.64],[0,1.5,.72],[0,1.6,.76]],[[.19,.25],[.155,.215],[.115,.165],[.093,.13],[.078,.1],[.066,.084]],14,
  (x,y,z,s)=>fur(mix(mix(BELLY,FLANK,(s+.9)/.6),MANE,(s-.1)/.6),x,y,z)),null,0,NK);
 B.add(n4Tube([[0,1.6,.68],[0,1.63,.72],[0,1.645,.79],[0,1.625,.87],[0,1.58,.95],[0,1.535,1.01],[0,1.51,1.05],[0,1.5,1.075]],[[0,0],[.058,.07],[.073,.085],[.067,.076],[.052,.06],[.042,.047],[.035,.037],[0,0]],14,
  (x,y,z,s,i)=>i>=6?MUZ:i===5&&s<.1?mix(WHITE,HEAD,.4):mix(mix(BELLY,HEAD,(s+.8)/.5),BACK,(s-.4)/.5)),null,0,HD);
 B.add(CM.T(new THREE.SphereGeometry(1,8,6),0,1.52,1.07,0,0,0,.028,.02,.012),'#120f0d',0,HD);                                                  // 鼻頭
 for(const s of[1,-1]){
  B.add(CM.T(new THREE.SphereGeometry(1,10,8),s*.063,1.645,.855,0,0,0,.019,.02,.022),'#0d0b0a',5,HD);                                          // 眼（slot 5：夜間反光）
  B.add(CM.T(new THREE.SphereGeometry(1,6,4),s*.058,1.63,.9,0,0,0,.012,.008,.03),'#2a2018',0,HD);                                               // 眼前的淚腺
  const eg=CM.T(new THREE.SphereGeometry(1,10,6,0,Math.PI*2,0,Math.PI*.62),0,0,0,0,0,0,.05,.11,.025);CM.T(eg,s*.12,1.715,.745,-.15,s*.45,s*-1.05);
  B.add(eg,'#6a5847',0,HD);B.add(CM.T(new THREE.SphereGeometry(1,8,5),s*.118,1.712,.752,-.15,s*.45,s*-1.05,.036,.085,.012),'#a89880',0,HD);   // 耳＋耳內
  // 鹿角：主幹＋眉叉＋中叉＋頂端分叉（4 叉）
  const beam=[[s*.045,1.69,.77],[s*.105,1.81,.715],[s*.19,1.955,.64],[s*.25,2.08,.6],[s*.275,2.2,.625]],br=[[.032,.032],[.027,.027],[.023,.023],[.019,.019],[.015,.015]],ac=(x,y)=>mix(ANTD,ANT,(y-1.7)/.38);
  B.add(n4Tube(beam,br,7,ac),null,0,HD);
  B.add(n4Tube([[s*.075,1.745,.75],[s*.105,1.8,.84],[s*.115,1.835,.93]],[[.017,.017],[.012,.012],[.003,.003]],6,ac),null,0,HD);
  B.add(n4Tube([[s*.19,1.95,.64],[s*.235,2.03,.735],[s*.25,2.075,.81]],[[.016,.016],[.011,.011],[.003,.003]],6,ac),null,0,HD);
  B.add(n4Tube([[s*.275,2.2,.625],[s*.283,2.27,.7],[s*.28,2.315,.765]],[[.014,.014],[.01,.01],[.003,.003]],6,ac),null,0,HD);
  B.add(n4Tube([[s*.275,2.2,.625],[s*.298,2.27,.56],[s*.31,2.305,.5]],[[.014,.014],[.01,.01],[.003,.003]],6,ac),null,0,HD);
  B.add(CM.T(new THREE.SphereGeometry(1,7,5),s*.045,1.695,.772,0,0,0,.034,.024,.034),ANTD,0,HD);                                              // 角座
  // 腿：上段（擺）＋下段（關節彎）；4 拍步態相位 LH 0、LF 1、RH 2、RF 3
  const x=s*.115,lc=(i,n,y)=>i>=n-2?HOOF:mix(LEGC,FLANK,(y-.45)/.4),phF=s>0?1:3,phH=s>0?0:2;
  B.add(n4Tube([[x,1.0,.42],[x,.84,.405],[x,.68,.392],[x,.52,.396],[x,.47,.4]],[[.092,.105],[.078,.088],[.056,.06],[.04,.042],[.037,.039]],10,(a,y,c,d,i)=>lc(i,9,y)),null,0,[1,.96,.41,1,phF]);
  B.add(n4Tube([[x,.49,.4],[x,.44,.402],[x,.36,.406],[x,.13,.42],[x,.06,.43],[x,.025,.445],[x,0,.455]],[[.038,.04],[.034,.036],[.028,.03],[.022,.024],[.026,.027],[.03,.03],[0,0]],10,(a,y,c,d,i)=>i>=5?HOOF:mix(LEGC,FLANK,(y-.45)/.4)),null,0,[6,.96,.41,1,phF]);
  B.add(n4Tube([[x,1.03,-.42],[x,.86,-.36],[x,.7,-.33],[x,.56,-.42],[x,.5,-.47]],[[.1,.16],[.092,.135],[.066,.088],[.046,.06],[.036,.045]],10,(a,y,c,d,i)=>mix(LEGC,FLANK,(y-.45)/.35)),null,0,[1,1.0,-.42,1,phH]);
  B.add(n4Tube([[x,.52,-.465],[x,.46,-.5],[x,.38,-.505],[x,.13,-.49],[x,.06,-.477],[x,.025,-.465],[x,0,-.455]],[[.036,.044],[.03,.036],[.027,.03],[.022,.024],[.026,.027],[.03,.03],[0,0]],10,(a,y,c,d,i)=>i>=5?HOOF:LEGC),null,0,[7,1.0,-.42,1,phH]);}
 // 尾：白色、上面一條黑線
 B.add(n4Tube([[0,1.07,-.6],[0,1.035,-.655],[0,.96,-.675],[0,.9,-.665]],[[.036,.03],[.042,.036],[.032,.026],[0,0]],10,(x,y,z,s)=>s>.6?BLACK:WHITE),null,0,[1,1.06,-.6,.2,0]);
 return B.build();},12011);}
// 單隻鹿（ABS 關、路線／無限雪路的 DEER）：Group →（子）Mesh＋圓形陰影；位置／旋轉／可見都照原本程式
function n4DeerObj(){const g=new THREE.Group(),m=new THREE.Mesh(n4DeerGeo(),n4DeerMat());g.add(m);addShadow(g,0.5,0.45);
 g.userData.n4={mesh:m,ph:0,lastX:null,lastZ:null,v:0,look:0,runT:-1,wasVis:false};
 m.onBeforeRender=function(){try{n4DeerTick(g);}catch(e){if(N4.err++<3)console.warn('[1.2-N4] deer',e);}};return g;}
{const _md=makeDeer;makeDeer=function(){if(!n4HQ())return _md.apply(this,arguments);const g=n4DeerObj();g.userData.n4hq=1;return g;};}
const _n4V=new THREE.Vector3(),_n4W=new THREE.Vector3();
function n4DeerTick(g){const u=g.userData.n4,now=performance.now()/1000,dt=Math.min(.1,Math.max(0,now-(u.t||now)));if(dt===0&&u.t)return;u.t=now;const U=u.mesh.material.userData.n4U;
 g.getWorldPosition(_n4V);const fly=Math.abs(g.rotation.x)>.05||Math.abs(g.rotation.z)>.05;
 // ABS 關：鹿出現（不可見 → 可見）時，子網格從路邊跑進原位（0.45 秒，碰撞框不動）
 const isObs=typeof obstacleObj!=='undefined'&&obstacleObj===g;if(g.visible&&!u.wasVis&&isObs)u.runT=0;u.wasVis=g.visible;
 let sp=0;if(u.lastX!=null&&dt>0)sp=Math.hypot(_n4V.x-u.lastX,_n4V.z-u.lastZ)/dt;u.lastX=_n4V.x;u.lastZ=_n4V.z;if(sp>15)sp=0;
 let off=0;if(u.runT>=0){u.runT+=dt;const k=Math.min(1,u.runT/.45);off=-2.4*(1-k)*(1-k);sp=Math.max(sp,k<1?5.5*(1-k)+1:0);if(u.runT>1.2)u.runT=-1;}
 u.mesh.position.z=off;u.v=u.v*.85+sp*.15;if(fly)u.v=0;
 const v=u.v,stride=v>3?2.6:1.9;u.ph+=dt*v/stride*Math.PI*2;U.uPh.value=u.ph;U.uAm.value=fly?0:Math.min(.75,v>.05?.35+v*.1:0);
 // 轉頭看車（玩家車在 45 m 內、在前方左右 100° 內）
 let want=0;if(typeof car!=='undefined'&&car&&!fly){const dx=car.position.x-_n4V.x,dz=car.position.z-_n4V.z,d=Math.hypot(dx,dz);if(d<45){let a=Math.atan2(dx,dz)-g.rotation.y;while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;if(Math.abs(a)<1.75)want=Math.max(-1.0,Math.min(1.0,a))*(v>2.5?.45:1);}}
 u.look+=(want-u.look)*Math.min(1,dt*5);U.uLk.value=u.look;}
// 換畫質後：還沒出現的 DEER 換成對應等級的模型
function n4DeerSwap(){if(typeof DEER==='undefined'||!DEER||DEER.visible)return;const hq=n4HQ();if(!!DEER.userData.n4hq===hq)return;scene.remove(DEER);DEER=makeDeer();DEER.visible=false;scene.add(DEER);}

/* ---------- 3. 行人（V23B；同一個 InstancedMesh 架構） ---------- */
// v：adult 一般、down 羽絨、coat 長大衣、kid 學童、umbrella 撐傘、elder 高齡者；sea：W 冬、M 春秋、S 夏
function n4HumanGeo(v,sea){const key='h_'+v+'_'+sea;if(N4.geo[key])return N4.geo[key];return N4.geo[key]=n4NR(()=>{const B=new V23B(),seg=11,sk='#d8ae8b',
 hair=['#1b1816','#33261d','#463a30','#242120','#6b6560','#2d2420'][(v.length+sea.length)%6],kid=v==='kid',umb=v==='umbrella',eld=v==='elder',win=sea==='W',sum=sea==='S';
 const puffy=v==='down'&&!sum,coat=(v==='coat'||eld)&&!sum,tw=puffy?1.15:coat?1.05:1;
 const SH=kid?'#c8362e':eld?'#3a3430':v==='down'?'#4a3c30':'#1b1c1e',SOLE=kid?'#e8e4dc':'#2a2826';
 const TB=(pts,rad,col,slot,limb,sg)=>B.add(n4Tube(pts,rad,sg||seg,()=>new THREE.Color(0)),col,slot,limb);
 const HIP=.86,LEG=sx=>[1,HIP,0,sx,0],SHIN=sx=>[4,HIP,0,sx,0],ARM=sx=>[1,1.38,0,-sx*.6,0],FORE=sx=>[5,1.38,0,-sx*.6,0],HEAD=[2,0,0,0,0];
 for(const sx of[-1,1]){const x=sx*.094;
  // 鞋：鞋底＋鞋面＋鞋頭（學童運動鞋白底）
  TB([[x,.012,-.08],[x,.015,-.02],[x,.015,.07],[x,.013,.14],[x,.01,.155]],[[0,0],[.052,.014],[.054,.014],[.042,.012],[0,0]],SOLE,0,SHIN(sx),8);
  TB([[x,.03,-.075],[x,.058,-.03],[x,.068,.04],[x,.05,.115],[x,.032,.15]],[[0,0],[.049,.046],[.05,.042],[.042,.03],[0,0]],SH,0,SHIN(sx),9);
  // 小腿（膝蓋微凸）＋大腿；夏天學童短褲：小腿是皮膚＋白襪
  const legC=kid&&sum?sk:'#000',legS=kid&&sum?0:2;
  if(kid&&sum)TB([[x,.06,0],[x,.13,0]],[[.045,.047],[.046,.048]],'#f2f0ea',0,SHIN(sx),8);
  TB([[x,.07,-.004],[x,.2,.002],[x,.33,-.01],[x,.44,.004],[x,.48,.006]],[[.043,.046],[.051,.054],[.058,.063],[.061,.064],[.063,.066]],legC,legS,SHIN(sx));
  TB([[x,.465,.004],[x,.6,.006],[x,.76,.0],[x*.93,.9,0]],[[.064,.066],[.075,.08],[.087,.092],[.092,.097]],kid&&sum?'#2a3a5a':'#000',kid&&sum?0:2,LEG(sx));
  // 手臂：上臂（肩擺）＋前臂與手（肘彎）；夏天短袖 → 前臂是皮膚
  const sl=sum?sk:'#000',ss2=sum?0:1;
  if(umb&&sx>0){TB([[.19,1.4,0],[.215,1.25,.06],[.225,1.13,.13]],[[.056*tw,.056*tw],[.051*tw,.05*tw],[.046,.046]],'#000',1,null);
   TB([[.225,1.13,.13],[.2,1.24,.22],[.172,1.31,.26]],[[.046,.046],[.041,.041],[.035,.035]],sl,ss2,null);
   B.add(CM.T(new THREE.SphereGeometry(.043,8,6),.165,1.345,.27,0,0,0,.85,1,1),sk,0);}
  else{TB([[sx*.193,1.41,0],[sx*.212,1.3,-.004],[sx*.221,1.18,-.004],[sx*.224,1.1,0]],[[.057*tw,.057*tw],[.054*tw,.053*tw],[.05*tw,.049*tw],[.047*tw,.046*tw]],'#000',1,ARM(sx));
   if(sum)TB([[sx*.205,1.36,0],[sx*.214,1.27,-.002]],[[.062,.062],[.06,.06]],'#000',1,ARM(sx));
   TB([[sx*.224,1.105,0],[sx*.223,1.02,.004],[sx*.218,.93,.006],[sx*.214,.89,.006]],[[.045*(sum?.9:tw),.044*(sum?.9:tw)],[.042,.041],[.036,.035],[.034,.033]],sl,ss2,FORE(sx));
   if(!sum)TB([[sx*.214,.905,.006],[sx*.213,.885,.006]],[[.038,.037],[.038,.037]],'#000',1,FORE(sx),8);                                             // 袖口
   const glove=puffy&&win?'#2a2a2c':sk;
   B.add(CM.T(new THREE.SphereGeometry(.043,8,6),sx*.212,.845,.012,0,0,0,.62,1.12,.95),glove,0,FORE(sx));                                          // 手掌
   B.add(CM.T(new THREE.SphereGeometry(.018,6,4),sx*.2,.86,.042,0,0,0,1,1.4,1),glove,0,FORE(sx));                                                   // 拇指
   if(eld&&sx<0){TB([[-.214,.86,.03],[-.24,.43,.08],[-.255,.0,.13]],[[.013,.013],[.012,.012],[.011,.011]],'#3a2a20',0,FORE(sx),6);
    TB([[-.214,.88,-.04],[-.214,.89,.0],[-.214,.86,.035]],[[.014,.014],[.016,.016],[.014,.014]],'#3a2a20',0,FORE(sx),6);}}                            // 拐杖
  B.add(CM.T(new THREE.SphereGeometry(.067*tw,9,6),sx*.184,1.388,0),'#000',1);}                                                                      // 肩
 // 骨盆／皮帶
 TB([[0,.8,0],[0,.88,0],[0,.97,0]],[[.1,.08],[.168,.112],[.168,.112]],'#000',2,null);
 if(!coat&&!puffy)B.add(CM.T(new THREE.TorusGeometry(.166,.012,4,18),0,.955,0,Math.PI/2,0,0,1,.67,1),'#1d1c1b',0);
 // 上衣：下擺 → 腰 → 胸 → 肩 → 衣領；長大衣到膝蓋
 const tp=coat?[[0,.5,0],[0,.62,0],[0,.76,0],[0,.88,0]]:[[0,.84,0]],tr=coat?[[0,0],[.212,.158],[.2,.145],[.19,.135]]:[[0,0]];
 const P0=[...tp,[0,.905,0],[0,1.02,0],[0,1.15,.008],[0,1.27,.012],[0,1.36,.002],[0,1.43,-.006],[0,1.465,0],[0,1.475,0]];
 const R0=[...tr,[.18*tw,.128*tw],[.164*tw,.114*tw],[.172*tw,.12*tw],[.185*tw,.125*tw],[.19*tw,.122*tw],[.163*tw,.1*tw],[.075,.065],[0,0]];
 if(sum){P0.splice(0,tp.length,[0,.86,0]);R0.splice(0,tr.length,[0,0]);}
 TB(P0,R0,'#000',1,null,seg+5);
 if(puffy)for(const y of[.96,1.07,1.18,1.29])B.add(CM.T(new THREE.TorusGeometry(.172*tw,.017,5,18),0,y,.002,Math.PI/2,0,0,1,.7,1),'#000',1);   // 羽絨分格
 if(!sum){B.add(CM.T(new THREE.BoxGeometry(.012,coat?.88:.5,.01),0,coat?1.0:1.2,(coat?.142:.122)*tw),'#18191b',0);                              // 拉鍊／門襟
  if(coat)for(const y of[.72,.9,1.08,1.26])B.add(CM.T(new THREE.CylinderGeometry(.012,.012,.01,8),.03,y,.15*tw,Math.PI/2,0,0),'#2a2420',0);         // 扣子
  B.add(CM.T(new THREE.TorusGeometry(.075,.026,6,14),0,1.47,.0,Math.PI/2,0,0,1,.92,1),'#000',1);}                                                 // 衣領

 // 冬季：圍巾（繞頸＋一端垂在胸前）
 if(win&&!kid&&v!=='adult'){const sc=v==='down'?'#a8322c':eld?'#5c6a4c':v==='coat'?'#c4ac80':'#3c4a6a';
  B.add(CM.T(new THREE.TorusGeometry(.078,.034,7,16),0,1.475,.004,Math.PI/2,0,0,1,1,1.15),sc,0);
  TB([[.045,1.47,.075],[.06,1.38,.115],[.064,1.27,.125*tw],[.062,1.2,.13*tw]],[[.035,.012],[.036,.012],[.034,.011],[.034,.011]],sc,0,null,6);}
 // 裙（slot 3，只在裙裝的人出現）
 B.add(n4Tube([[0,.6,0],[0,.74,0],[0,.9,0],[0,.99,0],[0,1.0,0]],[[0,0],[.25,.19],[.205,.148],[.172,.122],[0,0]],seg+5,()=>new THREE.Color(0)),'#000',3);
 // 頸＋頭（學童頭比例大一點）
 const hs=kid?1.2:1,hy=1.585+(kid?.035:0);
 TB([[0,1.43,.0],[0,1.5,.008],[0,1.535,.014]],[[.049,.049],[.047,.047],[.047,.047]],sk,0,HEAD,8);
 B.add(CM.T(new THREE.SphereGeometry(.1*hs,16,12),0,hy,.012,0,0,0,.84,1.1,.98),sk,0,HEAD);
 B.add(CM.T(new THREE.SphereGeometry(.06*hs,10,6),0,hy-.06*hs,.04*hs,0,0,0,1,.75,1),sk,0,HEAD);                                                  // 下巴
 B.add(CM.T(new THREE.ConeGeometry(.017*hs,.042*hs,5),0,hy-.008*hs,.106*hs,Math.PI/2.15,0,0),'#c9a07f',0,HEAD);                                   // 鼻
 B.add(CM.T(new THREE.BoxGeometry(.032*hs,.006,.006),0,hy-.052*hs,.088*hs),'#9a5a4c',0,HEAD);                                                       // 嘴
 for(const sx of[-1,1]){B.add(CM.T(new THREE.SphereGeometry(.0105*hs,6,4),sx*.034*hs,hy+.018*hs,.087*hs),'#161412',0,HEAD);                        // 眼
  B.add(CM.T(new THREE.BoxGeometry(.03*hs,.007,.008),sx*.035*hs,hy+.042*hs,.088*hs,0,0,sx*-.12),hair,0,HEAD);                                      // 眉
  B.add(CM.T(new THREE.SphereGeometry(.022*hs,6,5),sx*.087*hs,hy,0,0,0,0,.45,1,.8),sk,0,HEAD);}                                                     // 耳
 const gray=eld?'#9c9894':hair;
 B.add(CM.T(new THREE.SphereGeometry(.106*hs,16,8,0,Math.PI*2,0,Math.PI*.46),0,hy+.013,-.004,-.42,0,0,.9,1.12,1.05),gray,0,HEAD);                  // 頭髮
 B.add(n4Tube([[0,hy+.06,-.06],[0,hy-.06,-.1],[0,hy-.2,-.1],[0,hy-.27,-.085]],[[.09,.05],[.1,.06],[.085,.04],[0,0]],seg,()=>new THREE.Color(0)),hair,4,HEAD);   // 長髮（slot 4）
 // 帽子：冬季羽絨＝毛帽＋毛球；高齡者＝鴨舌帽；學童＝黃色帽
 if(puffy&&win){B.add(CM.T(new THREE.SphereGeometry(.104,14,8,0,Math.PI*2,0,Math.PI*.55),0,hy+.03,-.005,0,0,0,.92,1.05,1.02),['#c03a3a','#2f5d8a','#e8e4da'][v.length%3],0,HEAD);
  B.add(CM.T(new THREE.TorusGeometry(.094,.018,6,16),0,hy+.03,-.005,Math.PI/2,0,0,.98,1.06,1),'#ddd6c8',0,HEAD);B.add(CM.T(new THREE.SphereGeometry(.032,8,6),0,hy+.135,-.01),'#ddd6c8',0,HEAD);}
 if(eld){B.add(CM.T(new THREE.SphereGeometry(.105,14,8,0,Math.PI*2,0,Math.PI*.5),0,hy+.035,-.004,0,0,0,.95,.8,1.04),win?'#4a4038':'#b8ae98',0,HEAD);
  B.add(CM.T(new THREE.CylinderGeometry(.075,.08,.012,14,1,false,-Math.PI*.5,Math.PI),0,hy+.04,.075,0,0,0,1,1,.8),win?'#4a4038':'#b8ae98',0,HEAD);}
 if(kid){B.add(CM.T(new THREE.SphereGeometry(.128,14,8,0,Math.PI*2,0,Math.PI*.5),0,hy+.035,-.005,0,0,0,.95,.85,1.0),'#f0c419',0,HEAD);
  B.add(CM.T(new THREE.CylinderGeometry(.155,.155,.01,16),0,hy+.035,-.005),'#f0c419',0,HEAD);
  // 書包（圓角箱＋上蓋＋肩帶＋扣）
  B.add(CM.T(new THREE.BoxGeometry(.25,.3,.15,2,2,2),0,1.15,-.2),'#a8231b',0);B.add(CM.T(new THREE.CylinderGeometry(.075,.075,.25,10,1,false,0,Math.PI),0,1.3,-.2,0,0,Math.PI/2),'#a8231b',0);
  B.add(CM.T(new THREE.BoxGeometry(.252,.2,.012),0,1.22,-.278),'#8e1c15',0);B.add(CM.T(new THREE.BoxGeometry(.04,.03,.016),0,1.13,-.285),'#d9c070',0);
  for(const sx of[-1,1])TB([[sx*.1,1.32,-.13],[sx*.115,1.42,-.02],[sx*.11,1.33,.12],[sx*.1,1.05,.11]],[[.022,.006],[.022,.006],[.022,.006],[.022,.006]],'#5e1410',0,null,4);}
 else if(!eld){if(v==='coat')B.add(CM.T(new THREE.BoxGeometry(.075,.26,.34),-.235,.98,.02),'#3a2f28',0),TB([[-.15,1.43,-.04],[-.19,1.3,.0],[-.235,1.12,.02]],[[.012,.004],[.012,.004],[.012,.004]],'#2a221d',0,null,4);
  else if(!umb&&!sum)B.add(CM.T(new THREE.BoxGeometry(.27,.34,.12),0,1.15,-.185),'#2b2e33',0);}
 // 傘：骨架 8 根＋傘面（透明塑膠傘的淺灰藍）＋J 型握把
 if(umb){B.add(CM.T(new THREE.CylinderGeometry(.009,.009,.96,6),.168,1.72,.27),'#8a8e92',0);
  const can=CM.T(new THREE.ConeGeometry(.56,.24,16,1,true),.12,2.18,.18,-.12,0,-.1);const p=can.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i)-.18,p.getX(i)-.12),k=1-.035*Math.abs(Math.cos(a*4));if(p.getY(i)<2.1){p.setX(i,.12+(p.getX(i)-.12)*k);p.setZ(i,.18+(p.getZ(i)-.18)*k);}}
  can.computeVertexNormals();B.add(can,'#c8d4da',0);
  for(let k=0;k<8;k++){const a=k/8*Math.PI*2;TB([[.12+Math.cos(a)*.02,2.3,.18+Math.sin(a)*.02],[.12+Math.cos(a)*.54,2.06,.18+Math.sin(a)*.54]],[[.005,.005],[.004,.004]],'#9aa2a8',0,null,4);}
  TB([[.168,1.25,.27],[.168,1.19,.27],[.168,1.15,.3],[.168,1.17,.33]],[[.013,.013],[.013,.013],[.013,.013],[.012,.012]],'#4a3226',0,null,6);}
 const G=B.build();
 // 高齡者：上半身往前彎（腰以上繞 y .95 旋轉），關節 pivot 一起轉
 if(eld){const P=G.attributes.position,N=G.attributes.normal,Lm=G.attributes.aLimb,K=G.attributes.aKind,t=.2,cy=.95;
  const rot=(y,z,w)=>{const a=t*w,c=Math.cos(a),s=Math.sin(a),dy=y-cy;return[cy+dy*c-z*s,dy*s+z*c];};
  for(let i=0;i<P.count;i++){const y=P.getY(i),k=K.getX(i);if(k===1&&Lm.getX(i)<1)continue;if(k===4)continue;
   const w=k===1||k===5?1:Math.min(1,Math.max(0,(y-.9)/.12));if(w<=0)continue;const[ny,nz]=rot(y,P.getZ(i),w);P.setY(i,ny);P.setZ(i,nz);
   {const a=t*w,c=Math.cos(a),s=Math.sin(a),ny=N.getY(i),nz=N.getZ(i);N.setY(i,ny*c-nz*s);N.setZ(i,ny*s+nz*c);}
   if(k===1||k===5){const[py,pz]=rot(Lm.getX(i),Lm.getY(i),1);Lm.setX(i,py);Lm.setY(i,pz);}else if(k===2){Lm.setY(i,rot(1.5,0,1)[1]);}}
  P.needsUpdate=N.needsUpdate=Lm.needsUpdate=true;G.computeBoundingSphere();}
 return G;},12021+v.length*7+sea.charCodeAt(0));}
const N4_HUMQ=new Set(['adult','down','coat','kid','umbrella','elder']);
V23_ANIM_SPEC.elder={stride:1.05,amp:.38};V23_HUMS.add('elder');V23_TCOL.elder=[0x6e5a44,0x4a4440];
// v23Type：高畫質時近景換成新幾何（遠景沿用原本簡化版），每型、每季節 1 個 InstancedMesh
{const _t=v23Type;v23Type=function(k){const hq=n4HQ();if(!hq||!(N4_HUMQ.has(k)||k==='deer'))return _t(k==='elder'?'coat':k);
 const sea=k==='deer'?'':n4Season(),key=k+'@n4'+sea;let T=V23C.types[key];if(T)return T;const base=_t(k==='elder'?'coat':k);
 const near=v23NR(()=>v23IM(k==='deer'?n4DeerGeo():n4HumanGeo(k,sea),base.N));near.userData.n4=1;scene.add(near);
 return V23C.types[key]={near,far:base.far,N:base.N};};}
// 行人轉頭看車；高齡者在高畫質用自己的模型
{const _g=v23Gather;v23Gather=function(){V23_TMAP.elder=n4HQ()?'elder':'coat';const out=_g.apply(this,arguments);if(!n4HQ()||typeof car==='undefined'||!car)return out;
 const cx=car.position.x,cz=car.position.z,dt=Math.min(.1,V23.dt||.016);
 for(const a of out){const hum=a.type==='auto'||V23_HUMS.has(a.type);if(!hum||a.down||!a.key)continue;const dx=cx-a.x,dz=cz-a.z,d=Math.hypot(dx,dz);let want=0;
  if(d<32&&d>1.5){let ang=Math.atan2(dx,dz)-a.h;while(ang>Math.PI)ang-=2*Math.PI;while(ang<-Math.PI)ang+=2*Math.PI;if(Math.abs(ang)<2.0)want=Math.max(-1.1,Math.min(1.1,ang));}
  let s=N4.look.get(a.key)||0;s+=(want-s)*Math.min(1,dt*4);N4.look.set(a.key,s);if(a.anim!=='stare'||a.look==null)a.look=s;}
 if(N4.look.size>400)N4.look.clear();return out;};}

/* ---------- 4. 車輛：共用材質＋幾何小工具 ---------- */
function n4VehMat(){if(N4.vmat)return N4.vmat;const m=new THREE.MeshPhongMaterial({vertexColors:true,shininess:46,specular:0x262a2e});
 try{m.envMap=hqEnv();m.combine=THREE.MixOperation;m.reflectivity=.1;}catch(e){}m.userData.shared=true;return N4.vmat=m;}
const N4L=h=>CM.lin(h);
function n4BX(b,w,h,d,x,y,z,col,rx=0,ry=0,rz=0){b.geo(CM.T(new THREE.BoxGeometry(w,h,d),x,y,z,rx,ry,rz),col);}
// 圓角箱（剖面圓角矩形沿 z 放樣，兩端也收圓角）：x 半寬 hw、y0..y1、z0..z1；rt 上緣圓角、rb 下緣、re 兩端
function n4RBox(b,hw,y0,y1,z0,z1,rt,rb,re,col){const prof=[],n=4;const add=(cx,cy,r,a0)=>{for(let i=0;i<=n;i++){const a=a0+i/n*Math.PI/2;prof.push([cx+Math.cos(a)*r,cy+Math.sin(a)*r]);}};
 add(hw-rb,y0+rb,rb,-Math.PI/2);add(hw-rt,y1-rt,rt,0);add(-hw+rt,y1-rt,rt,Math.PI/2);add(-hw+rb,y0+rb,rb,Math.PI);
 const yc=(y0+y1)/2,zs=[];for(let i=3;i>=0;i--){const a=i/3*Math.PI/2;zs.push([z0+re*(1-Math.sin(a)),re*(1-Math.cos(a))]);}for(let i=0;i<=3;i++){const a=i/3*Math.PI/2;zs.push([z1-re*(1-Math.sin(a)),re*(1-Math.cos(a))]);}
 const ring=(z,ins)=>prof.map(([x,y])=>{const kx=Math.max(0,1-ins/hw),ky=Math.max(0,1-ins/((y1-y0)/2));const X=x*kx,Y=yc+(y-yc)*ky;return[X,Y,z,typeof col==='function'?col(X,Y,z):col,0];});
 const rings=[prof.map(()=>[0,yc,z0,typeof col==='function'?col(0,yc,z0):col,0]),...zs.map(([z,i])=>ring(z,i)),prof.map(()=>[0,yc,z1,typeof col==='function'?col(0,yc,z1):col,0])];
 CM.loft(rings,true,[b]);}
// 鋼圈＋輪胎（輪胎圓肩、鋼圈碟＋輪轂＋螺帽）；s：外側方向（+1 左／-1 右）
function n4Wheel(b,x,y,z,r,w,s,o){o=o||{};const RU=N4L('#141516'),SW=N4L('#202224'),RIM=N4L(o.rim||'#b9bec3'),HUB=N4L('#7d8389'),NUT=N4L('#d8dcdf');
 b.geo(CM.T(new THREE.CylinderGeometry(r,r,w*.82,20),x,y,z,0,0,Math.PI/2),RU);for(const e of[-1,1])b.geo(CM.T(new THREE.TorusGeometry(r-w*.09,w*.09,5,20),x+e*w*.41,y,z,0,Math.PI/2,0),SW);
 const rr=r*(o.rr||.6),xo=x+s*(w/2+.004);b.geo(CM.T(new THREE.CylinderGeometry(rr,rr,.02,18),xo-s*.012,y,z,0,0,Math.PI/2),RIM);
 b.geo(CM.T(new THREE.CylinderGeometry(rr*.42,rr*.5,.05,12),xo+s*.012,y,z,0,0,Math.PI/2),HUB);
 const nn=o.nuts||8;for(let k=0;k<nn;k++){const a=k/nn*Math.PI*2;b.geo(CM.T(new THREE.CylinderGeometry(.018,.018,.04,6),xo+s*.03,y+Math.sin(a)*rr*.62,z+Math.cos(a)*rr*.62,0,0,Math.PI/2),NUT);}
 if(o.holes)for(let k=0;k<o.holes;k++){const a=(k+.5)/o.holes*Math.PI*2;b.geo(CM.T(new THREE.CylinderGeometry(rr*.12,rr*.12,.012,8),xo+s*.004,y+Math.sin(a)*rr*.78,z+Math.cos(a)*rr*.78,0,0,Math.PI/2),N4L('#2a2c2e'));}}
// 虛構車牌：框＋底色＋「數字」用小方塊表示（不寫任何真實號碼或地名）；face：+1 朝 +z、-1 朝 -z
function n4Plate(b,x,y,z,face,green,big){const w=big?.44:.33,h=big?.22:.165,BG=N4L(green?'#1f6a3e':'#f2f2ec'),FG=N4L(green?'#f2f2ec':'#1e5a37'),FR=N4L('#9aa0a6'),f=face;
 n4BX(b,w+.02,h+.02,.012,x,y,z,FR);n4BX(b,w,h,.012,x,y,z+f*.004,BG);
 for(let i=0;i<4;i++)n4BX(b,w*.13,h*.36,.006,x-w*.3+i*w*.2,y-h*.15,z+f*.011,FG);n4BX(b,w*.4,h*.16,.006,x+w*.05,y+h*.25,z+f*.011,FG);n4BX(b,w*.09,h*.22,.006,x-w*.4,y+h*.22,z+f*.011,FG);}
// 後照鏡（支架＋鏡殼＋鏡面）
function n4Mirror(b,x,y,z,s,big){const DK=N4L('#1c1e20'),GLs=N4L('#5d6b78');const h=big?.36:.2,w=big?.2:.16;
 b.geo(CM.box([s*(x-.05),y+h*.4,z-.05],[s*(x+.26),y+h*.55,z+.12],.028,.028),DK);b.geo(CM.box([s*(x+.26),y+h*.55,z+.12],[s*(x+.3),y-h*.2,z+.14],.028,.028),DK);
 n4BX(b,.06,h,w,s*(x+.32),y,z+.16,DK);n4BX(b,.012,h*.86,w*.84,s*(x+.32),y,z+.16-w*.5-.008,GLs,0,0,0);}
// 雨刷（臂＋刷片）
function n4Wiper(b,x,y,z,len,ang,tiltX){const DK=N4L('#141516');const a=[x,y,z],e=[x+Math.cos(ang)*len,y+Math.sin(ang)*len*Math.cos(tiltX||0),z-Math.sin(ang)*len*Math.sin(tiltX||0)];b.geo(CM.box(a,e,.025,.012),DK);}

/* ---------- 5. 公車（市區路線公車；虛構白綠黃塗裝） ---------- */
function n4Bus(o){const b=new CM.Buf(),{zF,zR,W,H,snow}=o,hw=W/2,L0=zF-zR,zc=(zF+zR)/2,BO=N4L('#eeeee9'),ST=N4L('#2f7d5a'),AC=N4L('#e2b53a'),GL=N4L('#22303b'),GLL=N4L('#31424f'),DK=N4L('#1d2023'),FR=N4L('#3a3f44'),
 CH=N4L('#c4c9ce'),SN=N4L('#f1f4f7'),RU=N4L('#16181a'),LT=N4L('#f4f6f2'),AM=N4L('#f0a020'),GR=N4L('#5a6066');
 n4RBox(b,hw,.32,H,zR,zF,.2,.05,.12,BO);                                                                                      // 車身殼（圓角）
 n4BX(b,W+.012,.3,L0-.3,0,.98,zc,ST);n4BX(b,W+.014,.05,L0-.32,0,1.165,zc,AC);n4BX(b,W+.012,.24,L0-.3,0,.45,zc,GR);            // 塗裝帶、裙邊
 // 側窗：玻璃帶＋窗柱＋上下窗框；門（左側 +x：前門、中門）
 const wy0=1.62,wy1=2.62,doors=[[zF-1.05,zF-.18],[zc-.12,zc+.98]];
 for(const s of[1,-1]){const sx=s*(hw+.006);
  const segs=[];let z0=zR+.5;while(z0<zF-1.3){const z1=Math.min(z0+1.32,zF-1.3);if(!(s>0&&doors.some(([a,c])=>z1>a&&z0<c)))segs.push([z0,z1]);z0=z1+.1;}
  for(const[a,c]of segs){n4BX(b,.012,wy1-wy0,c-a,sx,(wy0+wy1)/2,(a+c)/2,GL);n4BX(b,.014,.04,c-a+.04,s*(hw+.012),wy1+.02,(a+c)/2,FR);n4BX(b,.014,.04,c-a+.04,s*(hw+.012),wy0-.02,(a+c)/2,FR);
   n4BX(b,.016,.03,c-a-.06,s*(hw+.014),wy0+(wy1-wy0)*.55,(a+c)/2,FR);}                                                        // 上下窗框＋中間橫框（上半可開）
  if(s>0)for(const[a,c]of doors){n4BX(b,.014,2.3,c-a,s*(hw+.008),1.5,(a+c)/2,GLL);n4BX(b,.018,2.34,.05,s*(hw+.014),1.5,a,FR);n4BX(b,.018,2.34,.05,s*(hw+.014),1.5,c,FR);
   n4BX(b,.018,2.34,.04,s*(hw+.014),1.5,(a+c)/2,FR);n4BX(b,.018,.05,c-a,s*(hw+.014),2.66,(a+c)/2,FR);for(const y of[.9,1.6])n4BX(b,.02,.03,(c-a)*.36,s*(hw+.02),y,(a+c)/2+(c-a)*.22,CH);}
  else{n4BX(b,.012,1.15,1.0,sx,2.05,zF-.7,GL);n4BX(b,.014,.04,1.05,s*(hw+.012),2.64,zF-.7,FR);}                                 // 駕駛座側窗
  n4BX(b,.014,.22,1.4,s*(hw+.01),2.82,zF-2.2,DK);                                                                              // 側面目的地顯示器
  for(const z of[zF-2.05,zR+2.55]){n4BX(b,.016,.83,1.25,s*(hw+.004),.665,z,DK);}                                                     // 輪拱
  n4BX(b,.03,.07,.22,s*(hw+.01),.66,zF-.35,AM);n4BX(b,.03,.07,.18,s*(hw+.01),.66,zR+.5,AM);}                                   // 側方向燈
 // 前面：大擋風玻璃＋黑框、目的地顯示器框、雨刷、頭燈組、保險桿、車牌、方向燈
 n4BX(b,W-.14,1.72,.03,0,1.86,zF+.006,GL);n4BX(b,W-.06,.06,.035,0,1.0,zF+.008,FR);n4BX(b,W-.06,.32,.035,0,2.88,zF+.008,DK);
 for(const s of[1,-1])n4BX(b,.05,1.78,.04,s*(hw-.06),1.86,zF+.01,FR);
 for(const s of[1,-1])n4Wiper(b,s*.42,1.06,zF+.03,.95,s>0?1.95:1.19,0);
 for(const s of[1,-1]){n4BX(b,.44,.2,.04,s*(hw-.36),.8,zF+.012,FR);n4BX(b,.17,.13,.03,s*(hw-.24),.8,zF+.03,LT);n4BX(b,.17,.13,.03,s*(hw-.46),.8,zF+.03,LT);
  n4BX(b,.1,.13,.03,s*(hw-.08),.8,zF+.03,AM);b.geo(CM.T(new THREE.CylinderGeometry(.055,.055,.02,12),s*(hw-.24),.8,zF+.045,Math.PI/2,0,0),N4L('#fffdf0'));}
 n4BX(b,W+.03,.26,.18,0,.47,zF+.06,DK);n4BX(b,W-.4,.05,.02,0,.62,zF+.15,GR);n4Plate(b,0,.47,zF+.155,1,false,true);
 // 兔耳後照鏡（上方往前伸）
 for(const s of[1,-1]){const DKm=N4L('#1b1d1f');b.geo(CM.box([s*(hw-.12),H-.12,zF-.05],[s*(hw+.18),H-.22,zF+.45],.035,.035),DKm);b.geo(CM.box([s*(hw+.18),H-.22,zF+.45],[s*(hw+.22),H-.7,zF+.55],.035,.035),DKm);
  n4BX(b,.08,.42,.22,s*(hw+.24),H-.82,zF+.56,DKm);n4BX(b,.014,.38,.19,s*(hw+.24),H-.82,zF+.445,N4L('#5d6b78'));}
 // 後面：後窗、引擎蓋格柵、尾燈框、後保險桿、後車牌、高位煞車燈座
 n4BX(b,W-.3,.85,.03,0,2.25,zR-.006,GL);n4BX(b,W-.2,.6,.03,0,1.15,zR-.006,GR);for(let i=0;i<6;i++)n4BX(b,W-.3,.025,.035,0,.95+i*.08,zR-.012,DK);
 n4BX(b,W-.12,.22,.04,0,2.86,zR-.01,DK);n4BX(b,W+.03,.28,.18,0,.5,zR-.06,DK);n4Plate(b,0,.98,zR-.03,-1,false,true);
 for(const s of[1,-1])n4BX(b,.3,.5,.03,s*(hw-.24),1.28,zR-.01,FR);
 // 車頂冷氣機＋邊條、積雪
 n4RBox(b,.78,H,H+.26,zc+.2,zc+2.9,.08,.02,.1,N4L('#d9dbd6'));for(let i=0;i<5;i++)n4BX(b,1.4,.02,.06,0,H+.265,zc+.5+i*.5,N4L('#b8bab6'));
 if(snow){n4RBox(b,hw-.06,H-.02,H+.12,zR+.15,zc+.05,.06,.01,.1,SN);n4RBox(b,hw-.06,H+.24,H+.34,zc+.3,zc+2.8,.06,.01,.1,SN);}
 // 輪子（前單、後雙）
 for(const[z,dual]of[[zF-2.05,0],[zR+2.55,1]])for(const s of[1,-1]){n4Wheel(b,s*(hw-.14),.5,z,.5,.3,s,{rim:'#c8ccd0',rr:.58,nuts:10,holes:dual?0:8});
  if(snow)for(let c=0;c<8;c++){const a=c/8*Math.PI*2;n4BX(b,.32,.025,.05,s*(hw-.14),.5+Math.sin(a)*.505,z+Math.cos(a)*.505,GR,a,0,0);}}
 const lp=new CM.Buf();for(const s of[1,-1]){lp.geo(CM.T(new THREE.BoxGeometry(.22,.18,.04),s*(hw-.24),1.42,zR-.03),CM.raw(0xffffff));lp.geo(CM.T(new THREE.BoxGeometry(.22,.14,.04),s*(hw-.24),1.14,zR-.03),CM.raw(0xffffff));}
 lp.geo(CM.T(new THREE.BoxGeometry(.5,.06,.03),0,2.98,zR-.03),CM.raw(0xffffff));
 const r={body:b.build(),lamp:lp.build(),mark:null};r.body.userData.n4=1;return r;}

/* ---------- 6. 卡車（箱型、撒鹽、2 噸、平斗；輕卡） ---------- */
function n4Truck(o){const b=new CM.Buf(),{zF,zR,W,H,cabL,cabC,boxC,snow,dual,axles,flat,salt}=o,hw=W/2,kei=flat&&H<2,DK=N4L('#1d2023'),GR=N4L('#4a5056'),GL=N4L('#25323d'),CH=N4L('#c2c7cc'),
 cab=N4L(cabC),box=N4L(boxC),SN=N4L('#f1f4f7'),LT=N4L('#f4f6f2'),AM=N4L('#f0a020'),FR=N4L('#2a2e32');
 const cz0=zF-cabL,ch=Math.min(H-.15,flat?(kei?1.82:2.05):2.78),wr=o.wr||.5,fy=kei?.42:.62;
 n4BX(b,W*.78,.24,zF-zR-.5,0,fy,(zF+zR)/2-.1,DK);                                                                           // 車架
 // 駕駛室：圓角殼、前窗（微傾）、側窗、門縫與門把、踏階、格柵、頭燈、保險桿
 const cy0=kei?.38:.74;n4RBox(b,hw,cy0,ch,cz0,zF,kei?.16:.12,.04,kei?.14:.08,cab);
 const wsY0=kei?1.08:ch-(ch-.75)*.5,wsY1=ch-.1;n4BX(b,W-.2,wsY1-wsY0,.03,0,(wsY0+wsY1)/2,zF+.002,GL,kei?-.12:-.04);
 n4BX(b,W-.14,.05,.035,0,wsY0-.03,zF+.006,FR);n4BX(b,W-.14,.04,.035,0,wsY1+.02,zF+.004,FR);
 for(const s of[1,-1]){n4BX(b,.012,(wsY1-wsY0)*.92,cabL*.55,s*(hw+.004),(wsY0+wsY1)/2,zF-cabL*.42,GL);n4BX(b,.014,.04,cabL*.58,s*(hw+.008),wsY1+.01,zF-cabL*.42,FR);
  n4BX(b,.014,ch-cy0-.1,.02,s*(hw+.006),(cy0+ch)/2,zF-cabL*.78,FR);n4BX(b,.016,.03,.14,s*(hw+.012),wsY0-.12,zF-cabL*.7,CH);                    // 門縫、門把
  if(!kei){n4BX(b,.32,.05,.36,s*(hw-.18),.42,zF-cabL*.45,GR);n4BX(b,.32,.05,.36,s*(hw-.18),.72,zF-cabL*.45,GR);}                                   // 兩段踏階
  n4Mirror(b,hw,wsY0+(kei?.02:.2),zF-.25,s,!kei);n4Wiper(b,s*.36,wsY0+.02,zF+.03,kei?.55:.82,s>0?1.95:1.19,kei?-.12:-.04);}
 const gy=kei?.62:1.12;n4BX(b,W*.6,kei?.16:.3,.03,0,gy,zF+.012,GR);for(let i=0;i<(kei?2:4);i++)n4BX(b,W*.58,.022,.04,0,gy-(kei?.05:.11)+i*.075,zF+.018,DK);
 for(const s of[1,-1]){n4BX(b,.34,kei?.14:.16,.03,s*(hw-.3),kei?.78:.94,zF+.012,FR);n4BX(b,.24,kei?.1:.12,.03,s*(hw-.32),kei?.78:.94,zF+.024,LT);
  b.geo(CM.T(new THREE.CylinderGeometry(kei?.04:.05,kei?.04:.05,.02,12),s*(hw-.32),kei?.78:.94,zF+.037,Math.PI/2,0,0),N4L('#fffdf0'));n4BX(b,.1,.1,.03,s*(hw-.08),kei?.78:.94,zF+.024,AM);
  n4BX(b,.03,.06,.14,s*(hw+.008),kei?.78:.94,zF-.12,AM);}
 n4BX(b,W+.04,kei?.16:.24,.16,0,kei?.48:.62,zF+.05,DK);n4Plate(b,0,kei?.48:.62,zF+.135,1,!kei&&!salt,!kei);
 if(!kei&&o.markers)for(let i=-2;i<=2;i++)n4BX(b,.1,.06,.06,i*.3,ch+.04,zF-.06,AM);
 n4BX(b,W*.72,.05,.3,0,ch+.02,zF-.05,cab.clone().multiplyScalar(.85));                                                       // 遮陽板／導流
 if(snow)n4RBox(b,hw-.03,ch-.01,ch+.11,cz0+.04,zF-.06,.05,.01,.06,SN);
 // 載台
 const bz0=zR+.15,bz1=cz0-(kei?.06:.12),bh=flat?.42:H-1.05,by0=kei?.62:1.0;
 if(flat){n4BX(b,W-.04,.08,bz1-bz0,0,by0,(bz0+bz1)/2,GR);for(const s of[1,-1]){n4BX(b,.05,.32,bz1-bz0,s*(hw-.03),by0+.2,(bz0+bz1)/2,box);for(const z of[bz0+.02,(bz0+bz1)/2,bz1-.02])n4BX(b,.06,.36,.05,s*(hw-.02),by0+.2,z,CH);
   for(let z=bz0+.3;z<bz1-.2;z+=.6)n4BX(b,.058,.02,.06,s*(hw-.02),by0+.12,z,DK);}
  n4BX(b,W-.04,.32,.05,0,by0+.2,bz0,box);for(const s of[1,-1])n4BX(b,.08,.04,.06,s*(hw-.25),by0+.3,bz0-.03,CH);
  // 鳥居（駕駛室後的護架）
  const ty=Math.max(ch,by0+.9);for(const s of[1,-1])n4BX(b,.05,ty-by0+.04,.05,s*(hw-.06),(ty+by0)/2,bz1+.02,GR);n4BX(b,W-.06,.05,.05,0,ty,bz1+.02,GR);for(let y=by0+.35;y<ty-.05;y+=.18)n4BX(b,W-.1,.02,.03,0,y,bz1+.02,GR);}
 else if(salt){n4RBox(b,hw-.05,by0,by0+bh*.75,bz0,bz1,.06,.02,.05,box);n4BX(b,W,.12,bz1-bz0,0,by0+bh*.75+.05,(bz0+bz1)/2,SN.clone().multiplyScalar(.95));
  for(let z=bz0+.4;z<bz1-.2;z+=.7)for(const s of[1,-1])n4BX(b,.04,bh*.7,.06,s*(hw-.03),by0+bh*.37,z,box.clone().multiplyScalar(.82));
  b.geo(CM.T(new THREE.CylinderGeometry(.42,.3,.35,16),0,.75,bz0-.25),GR);for(let k=0;k<6;k++){const a=k/6*Math.PI*2;n4BX(b,.34,.04,.03,Math.cos(a)*.16,.62,bz0-.25+Math.sin(a)*.16,DK,0,a,0);}}
 else{n4RBox(b,hw,by0,by0+bh,bz0,bz1,.05,.02,.03,box);
  for(const s of[1,-1]){for(let z=bz0+.6;z<bz1-.3;z+=.9)n4BX(b,.016,bh-.12,.05,s*(hw+.004),by0+bh/2,z,box.clone().multiplyScalar(.86));
   n4BX(b,.02,.06,bz1-bz0-.08,s*(hw+.006),by0+bh-.05,(bz0+bz1)/2,box.clone().multiplyScalar(.8));n4BX(b,.02,.06,bz1-bz0-.08,s*(hw+.006),by0+.05,(bz0+bz1)/2,box.clone().multiplyScalar(.8));}
  // 後門：兩扇對開＋鉸鏈＋鎖桿
  n4BX(b,W-.08,bh-.08,.03,0,by0+bh/2,bz0-.01,box.clone().multiplyScalar(.95));n4BX(b,.015,bh-.1,.035,0,by0+bh/2,bz0-.025,FR);
  for(const x of[-hw*.55,-hw*.15,hw*.15,hw*.55])n4BX(b,.028,bh-.2,.04,x,by0+bh/2,bz0-.035,CH);for(const s of[1,-1])for(const y of[by0+.25,by0+bh/2,by0+bh-.25])n4BX(b,.08,.06,.04,s*(hw-.06),y,bz0-.035,GR);
  if(snow)n4RBox(b,hw-.02,by0+bh-.01,by0+bh+.13,bz0+.03,bz1-.03,.05,.01,.05,SN);}
 // 油箱、電瓶箱、側護欄、擋泥板、後防撞桿、後車牌
 if(!kei&&axles.length>=2){const g0=axles[0]-.75,g1=axles[1]+.75;if(g0-g1>.8){b.geo(CM.T(new THREE.CylinderGeometry(.24,.24,.8,14),-(hw-.32),.66,g0-.55,Math.PI/2,0,0),CH);n4BX(b,.5,.42,.5,hw-.32,.68,g0-.5,DK);}
  if(g0-g1>.4)for(const s of[1,-1])for(const y of[.46,.7])n4BX(b,.04,.06,g0-g1,s*(hw-.06),y,(g0+g1)/2,CH);}
 if(!kei)for(const s of[1,-1])n4BX(b,.5,.42,.02,s*(hw-.35),.42,axles[axles.length-1]-wr-.18,DK);
 n4BX(b,W-.14,.14,.12,0,kei?.42:.5,bz0-.15,DK);for(const s of[1,-1])n4BX(b,.06,.28,.06,s*.7,kei?.52:.64,bz0-.12,DK);n4Plate(b,0,kei?.6:.66,bz0-(flat?.06:.2),-1,!kei&&!salt,!kei);
 // 輪子：前單、後雙（鋼圈、螺帽）；雪地鏈條
 for(let k=0;k<axles.length;k++){const z=axles[k],d2=dual&&k>0;for(const s of[1,-1]){const xs=d2?[hw-.15,hw-.43]:[hw-.12];
  for(let j=0;j<xs.length;j++){const x=xs[j];n4Wheel(b,s*x,wr,z,wr,.26,s,{rim:j?'#8e9499':'#c4c9ce',rr:.6,nuts:kei?4:8});
   if(snow)for(let c=0;c<8;c++){const a=c/8*Math.PI*2;n4BX(b,.28,.025,.05,s*x,wr+Math.sin(a)*(wr+.01),z+Math.cos(a)*(wr+.01),GR,a,0,0);}}}}
 if(axles.length&&cy0<wr*2+.06)for(const s of[1,-1])n4BX(b,.012,wr*2+.08-cy0+.02,wr*2+.22,s*(hw+.004),(cy0+wr*2+.08)/2,axles[0],DK);                       // 前輪輪拱
 const lp=new CM.Buf(),ly=kei?.62:.66,lz=bz0-(kei?.08:.22);for(const s of[1,-1]){lp.geo(CM.T(new THREE.BoxGeometry(.28,.15,.04),s*(hw-.3),ly,lz),CM.raw(0xffffff));lp.geo(CM.T(new THREE.BoxGeometry(.12,.15,.04),s*(hw-.6),ly,lz),CM.raw(0xffffff));}
 let mk=null;if(o.markers){mk=new CM.Buf();for(const s of[1,-1])for(let z=bz0+.3;z<bz1-.2;z+=1.0)mk.geo(CM.T(new THREE.BoxGeometry(.03,.07,.12),s*(hw+.02),.45,z),CM.raw(0xffffff));for(let i=-2;i<=2;i++)mk.geo(CM.T(new THREE.BoxGeometry(.12,.07,.04),i*.32,ch+.06,zF-.02),CM.raw(0xffffff));}
 const r={body:b.build(),lamp:lp.build(),mark:mk?mk.build():null};r.body.userData.n4=1;return r;}
// 接到 v22 的換殼流程：高畫質時快取鍵分開、幾何換成上面兩個、材質用共用 Phong
{const _gt=v22tGet;v22tGet=function(key,mk){if(!n4HQ())return _gt(key,mk);return _gt(key+'@n4',mk);};}
{const _tb=v22tBus;v22tBus=function(o){return n4HQ()?n4NR(()=>n4Bus(o),12031):_tb.apply(this,arguments);};}
{const _tt=v22tTruck;v22tTruck=function(o){return n4HQ()?n4NR(()=>n4Truck(o),12032):_tt.apply(this,arguments);};}
{const _ta=v22tApply;v22tApply=function(g,G,o){if(G&&G.body&&G.body.userData.n4){o=Object.assign({},o,{mat:n4VehMat()});if(g&&!g.userData.v22t)g.userData.n4veh=1;}return _ta.call(this,g,G,o);};}

/* ---------- 7. 除雪車：同一個網格加上後照鏡、雨刷、車牌、鋼圈、窗框（高畫質才加） ---------- */
{const _pg=v22PlowGeo;v22PlowGeo=function(){const base=_pg.apply(this,arguments);if(!n4HQ())return base;if(N4.plow)return N4.plow;
 N4.plow=n4NR(()=>{const b=new CM.Buf(),FR=N4L('#2a2e32');for(const s of[1,-1]){n4Mirror(b,1.21,2.55,3.45,s,true);n4Wiper(b,s*.4,2.24,3.86,.75,s>0?1.95:1.19,-.12);
   n4BX(b,.014,.64,1.14,s*1.226,2.62,2.9,FR);n4BX(b,.016,.04,1.16,s*1.228,2.95,2.9,FR);n4BX(b,.016,.04,1.16,s*1.228,2.3,2.9,FR);}
  n4BX(b,2.24,.04,.04,0,3.03,3.85,FR);n4BX(b,2.24,.04,.04,0,2.21,3.88,FR);n4Plate(b,0,1.18,3.97,1,false,true);n4Plate(b,0,1.2,-3.86,-1,false,true);
  for(const z of[2.65,-.65,-2.45])for(const s of[1,-1])n4Wheel(b,s*1.1,.55,z,.55,.44,s,{rim:'#c4c9ce',rr:.55,nuts:8});
  const ex=b.build(),g=new THREE.BufferGeometry();for(const k of['position','normal','color']){const A=base.attributes[k].array,B2=ex.attributes[k].array,C=new Float32Array(A.length+B2.length);C.set(A);C.set(B2,A.length);g.setAttribute(k,new THREE.BufferAttribute(C,3));}
  ex.dispose();g.computeBoundingSphere();g.userData.shared=true;return g;},12041);return N4.plow;};}

/* ---------- 8. 計程車頂燈（立體燈箱，只寫 TAXI）、救護車／消防車燈條（透鏡分格） ---------- */
function n4TaxiLamp(){if(N4.taxi)return N4.taxi;const t=canvasTex(256,128,(g,w,h)=>{g.fillStyle='#f4efe0';g.fillRect(0,0,w,h);g.fillStyle='#d8a21c';g.fillRect(0,h*.78,w,h*.22);g.fillStyle='#24324a';g.fillRect(0,0,w,h*.12);
  g.fillStyle='#24324a';g.font='800 50px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText('TAXI',w/2,h*.46);});
 // 燈箱：梯形斷面（上窄下寬）沿 x 擠出，正背面貼字、側面與頂面取色帶；底座黑
 const sh=new THREE.Shape();sh.moveTo(-.12,0);sh.lineTo(.12,0);sh.lineTo(.085,.17);sh.quadraticCurveTo(0,.2,-.085,.17);sh.lineTo(-.12,0);
 const geo=new THREE.ExtrudeGeometry(sh,{depth:.52,bevelEnabled:true,bevelThickness:.015,bevelSize:.012,bevelSegments:2,curveSegments:6});geo.translate(0,0,-.26);geo.rotateY(Math.PI/2);
 const P=geo.attributes.position,N=geo.attributes.normal,uv=geo.attributes.uv;for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),nz=N.getZ(i);
  if(Math.abs(nz)>.5)uv.setXY(i,.5+(nz>0?x:-x)/.56,y/.2*.82);else uv.setXY(i,.5,.94);}
 const base=new THREE.BoxGeometry(.5,.035,.2);base.translate(0,-.012,0);const bu=base.attributes.uv;for(let i=0;i<bu.count;i++)bu.setXY(i,.5,.95);
 const m=new THREE.MeshLambertMaterial({map:t,emissive:0xffe6b0,emissiveIntensity:0,emissiveMap:t});m.userData.shared=true;
 const g=new THREE.BufferGeometry(),parts=[geo.index?geo.toNonIndexed():geo,base.toNonIndexed()];for(const k of['position','normal','uv']){const n=parts[0].attributes[k].itemSize,arr=[];for(const p of parts)arr.push(...p.attributes[k].array);g.setAttribute(k,new THREE.Float32BufferAttribute(arr,n));}
 g.userData.shared=true;geo.dispose();base.dispose();return N4.taxi={geo:g,mat:m};}
{const _tx=v21cTaxi;v21cTaxi=function(o){const had=o&&o.userData.v21taxi,r=_tx.apply(this,arguments);try{if(!had&&o&&n4HQ()){const lamp=o.children.find(c=>c.userData&&c.userData.v21===1&&c.geometry===V21C.taxiGeo);
  if(lamp){const T=n4TaxiLamp();lamp.geometry=T.geo;lamp.material=T.mat;lamp.position.y+=-.06;lamp.userData.n4=1;}}}catch(e){if(N4.err++<3)console.warn('[1.2-N4] taxi',e);}return r;};}
function n4BarGeo(fire){const k='bar'+(fire?1:0);if(N4.geo[k])return N4.geo[k];const b=new CM.Buf(),RD=N4L(fire?'#ff2a10':'#e0201a'),RD2=N4L('#7a0c08'),WH=N4L('#f4f2ec'),DK=N4L('#1a1b1d'),CH=N4L('#b8bdc2');
 n4RBox(b,.66,-.08,-.03,-.16,.16,.02,.01,.04,DK);for(let i=0;i<6;i++){const x=-.55+i*.22,c=i===2||i===3?WH:RD;b.geo(CM.T(new THREE.BoxGeometry(.2,.1,.26,1,1,1),x,.02,0),c);
  b.geo(CM.T(new THREE.BoxGeometry(.012,.09,.24),x+.105,.02,0),RD2);}                                                                               // レンズ分格（6 マス、中央 2 マス白）
 for(const s of[1,-1])b.geo(CM.T(new THREE.BoxGeometry(.04,.11,.3),s*.64,.02,0),DK);n4BX(b,.24,.1,.14,0,-.1,.18,CH);                                     // 端蓋、スピーカー
 const g=b.build();g.translate(0,0,0);g.userData.shared=true;return N4.geo[k]=g;}
// 燈條：每個 x 位置放 1 個分格（6 個子 box 依序排）→ 統一幾何；原本的 bar Mesh 換幾何＋共用材質（顏色本來就由頂點色）
{const _gp=g23Pool;g23Pool=function(){const had=!!G23.pool,P=_gp.apply(this,arguments);if(had||!n4HQ())return P;try{for(const[o,bar,fire]of[[P.amb,P.ambBar,0],[P.fire,P.fireBar,1]]){if(!bar)continue;
   const geo=n4BarGeo(fire);bar.geometry=geo;bar.material=n4VehMat();bar.position.y-=.02;bar.scale.set(1,1,1);bar.userData.n4=1;}
  // 救護車側面的紅色腰線：細一點、貼在車身外側（原本 1.72×0.16 的盒子太厚）
  const strip=P.amb.children.find(c=>c.isMesh&&c!==P.ambBar&&c.geometry&&c.geometry.parameters&&c.geometry.parameters.depth===3.6);if(strip){strip.scale.set(1.0,.55,1.18);}}catch(e){if(N4.err++<3)console.warn('[1.2-N4] amb',e);}return P;};}

/* ---------- 9. 自行車騎士（規則關左轉的自行車）：車架、輻條輪、籃子、騎士（踩踏：大腿／小腿依踏板位置解兩節 IK） ---------- */
function n4BikeBuild(bk){const D=N4.bikeG||(N4.bikeG=n4NR(()=>{const L=N4L,FRm=L('#2f6fd6'),DK=L('#1b1c1e'),CH=L('#c4c9ce'),TIRE=L('#151617'),COAT=L('#d8432f'),PANT=L('#2a2d33'),SK=L('#e2b996'),HEL=L('#f2f2f2'),HAIR=L('#231d19');
  const st=new CM.Buf(),C=(a,c,r,col)=>st.geo(CM.cyl(a,c,r,r,8),col);
  // 車架（菱形）、前叉、龍頭、座管、坐墊、籃子、擋泥板、鏈條蓋
  const BB=[0,.33,0],SEAT=[0,.92,-.2],HEAD=[0,.88,.42],RA=[0,.35,-.52],FA=[0,.35,.52];
  C(BB,SEAT,.022,FRm);C(BB,HEAD,.025,FRm);C(SEAT,[0,.86,.38],.018,FRm);C(BB,RA.map((v,i)=>i===0?.06:v),.014,FRm);C([.06,.35,-.52],[.04,.9,-.2],.012,FRm);C([-.06,.35,-.52],[-.04,.9,-.2],.012,FRm);C([-.06,.33,0],[-.06,.35,-.52],.014,FRm);
  C(HEAD,[0,.98,.4],.02,CH);C([0,.98,.4],[0,1.0,.36],.02,CH);C([-.27,1.02,.33],[.27,1.02,.33],.014,CH);for(const s of[1,-1]){C([s*.27,1.02,.33],[s*.3,1.02,.27],.016,DK);C([s*.04,.88,.42],[s*.04,.35,.52],.014,CH);}
  st.geo(CM.T(new THREE.BoxGeometry(.14,.05,.26,1,1,2),0,.97,-.22),DK);st.geo(CM.T(new THREE.BoxGeometry(.33,.22,.26),0,.92,.62),CH);st.geo(CM.T(new THREE.BoxGeometry(.31,.2,.24),0,.93,.62),L('#3a3d40'));
  for(const z of[-.52,.52])st.geo(CM.T(new THREE.TorusGeometry(.35,.025,4,20,Math.PI*.7),0,.35,z,0,Math.PI/2,Math.PI*.35+(z<0?.0:-.0)),CH);
  st.geo(CM.T(new THREE.BoxGeometry(.03,.12,.38),.07,.38,-.25),DK);
  // 騎士上半身（騎乘姿勢前傾）：骨盆、軀幹、手臂到把手、頸、頭、安全帽
  const T=(pts,rad,col,seg)=>{CM.tube(pts,rad,seg||9,()=>col,st);};
  T([[0,.96,-.23],[0,1.1,-.17],[0,1.3,-.07],[0,1.44,.02],[0,1.48,.04]],[[.15,.11],[.155,.11],[.17,.115],[.15,.1],[0,0]],COAT,12);
  for(const s of[1,-1]){T([[s*.17,1.41,0],[s*.2,1.27,.13],[s*.24,1.13,.24],[s*.27,1.05,.31]],[[.05,.05],[.047,.047],[.04,.04],[.036,.036]],COAT);st.geo(CM.T(new THREE.SphereGeometry(.036,8,6),s*.275,1.03,.33),SK);}
  T([[0,1.46,.03],[0,1.52,.07]],[[.045,.045],[.045,.045]],SK);st.geo(CM.T(new THREE.SphereGeometry(.1,14,10),0,1.6,.11,0,0,0,.86,1.08,1),SK);
  st.geo(CM.T(new THREE.SphereGeometry(.112,14,8,0,Math.PI*2,0,Math.PI*.55),0,1.625,.1,-.25,0,0,1,1.05,1.12),HEL);st.geo(CM.T(new THREE.SphereGeometry(.104,12,6,0,Math.PI*2,0,Math.PI*.5),0,1.61,.09,-.6,0,0,.98,1,1),HAIR);
  for(const s of[1,-1])st.geo(CM.T(new THREE.SphereGeometry(.01,5,4),s*.032,1.62,.195),L('#141210'));
  // 輪子：外胎＋輪圈＋36 根輻條＋花鼓（2 個，會轉）
  const wh=new CM.Buf();wh.geo(new THREE.TorusGeometry(.33,.028,8,28),TIRE);wh.geo(new THREE.TorusGeometry(.3,.01,4,28),CH);for(let k=0;k<18;k++){const a=k/18*Math.PI*2;wh.geo(CM.cyl([0,0,(k%2?.012:-.012)],[Math.cos(a)*.3,Math.sin(a)*.3,0],.0035,.0035,3),CH);}
  wh.geo(CM.T(new THREE.CylinderGeometry(.025,.025,.08,8),0,0,0,Math.PI/2,0,0),CH);const whg=wh.build();whg.rotateY(Math.PI/2);
  // 曲柄＋踏板（會轉）；大腿、小腿＋鞋
  const cr=new CM.Buf();cr.geo(CM.T(new THREE.CylinderGeometry(.09,.09,.012,16),.05,0,0,0,0,Math.PI/2),CH);for(const s of[1,-1]){cr.geo(CM.box([s*.07,0,0],[s*.07,s*-.17,0],.025,.02),CH);cr.geo(CM.T(new THREE.BoxGeometry(.1,.025,.06),s*.12,s*-.17,0),DK);}
  const th=new CM.Buf();CM.tube([[0,0,0],[0,-.2,0],[0,-.41,0]],[[.075,.08],[.07,.072],[.058,.06]],9,()=>PANT,th);
  const sh2=new CM.Buf();CM.tube([[0,0,0],[0,-.2,0],[0,-.4,0]],[[.056,.058],[.052,.054],[.04,.042]],9,()=>PANT,sh2);sh2.geo(CM.T(new THREE.BoxGeometry(.08,.07,.22),0,-.43,.05),DK);
  const out={st:st.build(),wh:whg,cr:cr.build(),th:th.build(),sh:sh2.build()};for(const k in out)out[k].userData.shared=true;return out;},12051));
 const m=n4VehMat(),ud=bk.userData;for(const c of bk.children)c.visible=false;const add=(geo,x,y,z)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);bk.add(o);return o;};
 const n={st:add(D.st,0,0,0),w0:add(D.wh,0,.35,-.52),w1:add(D.wh,0,.35,.52),cr:add(D.cr,0,.33,0),legs:[]};
 for(const s of[1,-1]){const t=add(D.th,s*.1,.96,-.2),sh=add(D.sh,s*.1,.55,0);n.legs.push({s,t,sh});}
 ud.n4b=n;ud.n4ph=0;ud.n4last=null;}
function n4BikeTick(bk,dt){const n=bk.userData.n4b;if(!n)return;bk.getWorldPosition(_n4V);let v=0;if(bk.userData.n4last&&dt>0)v=Math.min(9,_n4V.distanceTo(bk.userData.n4last)/dt);(bk.userData.n4last||(bk.userData.n4last=new THREE.Vector3())).copy(_n4V);
 bk.userData.n4v=(bk.userData.n4v||0)*.8+v*.2;const sp=bk.userData.n4v;n.w0.rotation.x+=sp/.35*dt;n.w1.rotation.x+=sp/.35*dt;bk.userData.n4ph+=sp/(.35*2.6)*dt;const a=bk.userData.n4ph;n.cr.rotation.x=a;
 // 兩節 IK：髖（0, .96, -.2）→ 踏板，大腿 .41、小腿 .43
 for(const L of n.legs){const pa=a+(L.s>0?0:Math.PI),py=.33+L.s*-.17*Math.cos(pa)*(L.s>0?1:-1),pz=L.s*-.17*Math.sin(pa)*(L.s>0?1:-1);
  const hx=-.2,hy=.96,dy=py-hy,dz=pz-hx,d=Math.min(.83,Math.hypot(dy,dz)),l1=.41,l2=.43,ca=(l1*l1+d*d-l2*l2)/(2*l1*d),base=Math.atan2(dz,-dy),k=Math.acos(Math.max(-1,Math.min(1,ca)));
  const th=base+k;L.t.rotation.x=-th;const kx=hx+Math.sin(th)*l1,ky=hy-Math.cos(th)*l1;L.sh.position.set(L.s*.1,ky,kx);const s2=Math.atan2(pz-kx,-(py-ky));L.sh.rotation.x=-s2;}}

/* ---------- 10. 每幀：夜間眼睛反光強度、雨天車身反射、換畫質後的鹿、自行車 ---------- */
function n4Frame(){const now=performance.now(),dt=Math.min(.1,(now-(N4.lastT||now))/1000);N4.lastT=now;const hq=n4HQ();
 const k=TOD.key,night=k==='night'?1:k==='dusk'?.6:k==='dawn'?.4:0;N4.eye.value=hq?night:0;
 if(N4.vmat){let wet=0;try{wet=Math.max(V23.rainK||0,(L&&L.g19rain)?1:0,(typeof V19!=='undefined'&&V19.rain)||0);}catch(e){}N4.vmat.reflectivity=.1+.18*Math.min(1,wet);N4.vmat.shininess=46+60*Math.min(1,wet);}
 n4DeerSwap();
 if(typeof GN!=='undefined'&&GN.bike){const bk=GN.bike;if(hq&&!bk.userData.n4b)n4NR(()=>n4BikeBuild(bk),12061);if(bk.userData.n4b){const on=hq;for(const c of bk.children){const mine=c===bk.userData.n4b.st||c===bk.userData.n4b.w0||c===bk.userData.n4b.w1||c===bk.userData.n4b.cr||bk.userData.n4b.legs.some(l=>l.t===c||l.sh===c);c.visible=mine?on:!on;}
  if(on&&bk.visible)n4BikeTick(bk,dt);}}
 if(N4.taxi)N4.taxi.mat.emissiveIntensity=night*.9;}
{const _vf=visFrame;visFrame=function(){const r=_vf.apply(this,arguments);try{n4Frame();}catch(e){if(N4.err++<3){console.error('[1.2-N4]',e);if(typeof __elog==='function')__elog(e,'n4 frame');}}return r;};}
Object.assign(window.__dojo,{N4,n4DeerGeo,n4HumanGeo,n4Bus,n4Truck});
/* ===== [1.2-N4] end ===== */
