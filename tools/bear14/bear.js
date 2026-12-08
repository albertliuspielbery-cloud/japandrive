/* ===== [1.4-BEAR] 原型：熊的模型與警告牌（設計稿，在遊戲 IIFE 裡 eval，不改 index.html） =====
   兩種：ヒグマ（北海道，棕熊）'higuma'、ツキノワグマ（本州，亞洲黑熊，胸前月牙白紋）'tsuki'。
   高畫質：一個合併網格（V23B：頂點帶 aSlot／aKind／aLimb），MeshStandard＋shader 走路動作（沿用鹿的 n4LimbGLSL：腿擺、膝彎、頭點與轉頭），眼睛夜裡反光（N4.eye）。
   標準畫質：同樣外形、段數減半、Lambert、不做關節動作（整隻移動），一個網格。
   模型朝 +z、y 朝上、原點在身體正下方地面。 */
const B14={geo:{},err:0};
// 外形參數：身體各段 [z, 背頂 y, 腹底 y, 半寬]，頭頸各段 [z, 頂, 底, 半寬]（ヒグマ：肩峰隆起、凹臉；ツキノワグマ：背平、大圓耳、直口鼻）
const B14_SP={
 higuma:{n:'ヒグマ（棕熊）',len:1.9,
  body:[[-.82,.78,.78,0],[-.8,.86,.66,.12],[-.75,.92,.56,.21],[-.66,.95,.5,.27],[-.52,.96,.47,.3],[-.34,.96,.44,.315],[-.14,.985,.43,.315],[.04,1.05,.435,.31],[.18,1.12,.455,.305],[.28,1.15,.49,.295],[.38,1.13,.52,.275],[.47,1.07,.56,.24],[.54,1.0,.61,.2],[.58,.95,.66,.13],[.6,.9,.72,0]],
  head:[[.45,1.0,.6,.19],[.52,1.0,.62,.19],[.6,1.0,.66,.195],[.68,1.005,.68,.2],[.76,.99,.69,.19],[.82,.96,.7,.165],[.86,.915,.71,.13],[.89,.885,.72,.105],[.93,.875,.73,.09],[.98,.87,.735,.082],[1.03,.862,.74,.076],[1.06,.855,.75,.068],[1.075,.845,.765,.05],[1.08,.83,.78,0]],
  eye:[.075,.875,.855],ear:[.15,.955,.7,.062],nose:[1.072,.835,.04],
  legF:{x:.17,piv:[.88,.3],pts:[[.88,.3],[.62,.31],[.4,.32],[.18,.335],[.08,.34]],r:[.18,.165,.135,.11,.1],paw:[.29,.47,.11],claw:.05},
  legH:{x:.18,piv:[.86,-.5],pts:[[.86,-.5],[.62,-.45],[.42,-.47],[.2,-.58],[.08,-.62]],r:[.21,.19,.14,.105,.09],foot:[-.69,-.38,.1],claw:.035},
  col:{back:'#4e3624',side:'#432e1f',belly:'#33241a',leg:'#261a12',foot:'#1c140e',face:'#5e4532',muz:'#7a5c42',tip:'#9a7650',ear:'#33241a',claw:'#cfc4ae',nose:'#141110'},grizzle:.3},
 tsuki:{n:'ツキノワグマ（亞洲黑熊）',len:1.4,
  body:[[-.6,.6,.6,0],[-.58,.66,.5,.09],[-.54,.71,.42,.16],[-.47,.74,.37,.2],[-.36,.75,.345,.225],[-.22,.75,.335,.235],[-.06,.755,.335,.235],[.08,.77,.34,.23],[.18,.78,.355,.222],[.26,.775,.375,.205],[.33,.755,.4,.18],[.38,.725,.43,.145],[.41,.69,.47,.09],[.42,.66,.52,0]],
  head:[[.3,.77,.43,.15],[.38,.77,.46,.15],[.45,.775,.48,.155],[.51,.765,.49,.15],[.56,.745,.5,.13],[.6,.715,.505,.105],[.64,.7,.51,.08],[.68,.69,.515,.066],[.72,.68,.52,.058],[.755,.67,.528,.052],[.775,.66,.54,.04],[.785,.648,.55,.022],[.788,.64,.555,0]],
  eye:[.058,.7,.585],ear:[.12,.735,.44,.072],nose:[.783,.645,.028],
  legF:{x:.125,piv:[.6,.22],pts:[[.6,.22],[.45,.23],[.28,.24],[.12,.25],[.05,.255]],r:[.13,.12,.095,.075,.068],paw:[.2,.33,.075],claw:.022},
  legH:{x:.13,piv:[.6,-.38],pts:[[.6,-.38],[.44,-.34],[.28,-.36],[.13,-.44],[.05,-.46]],r:[.15,.135,.1,.075,.065],foot:[-.5,-.3,.07],claw:.018},
  col:{back:'#151312',side:'#121010',belly:'#0e0c0b',leg:'#0b0a09',foot:'#090807',face:'#1a1715',muz:'#8a7058',tip:'#2e2a28',ear:'#121010',claw:'#2a2420',nose:'#0a0908',moon:'#ece6d8'},grizzle:.0}};
// 胸前月牙（ツキノワグマ）：胸口正面、開口朝上的弧形白紋
function b14Moon(x,y,z){const yc=.47+2.4*x*x;return z>.3&&z<.47&&Math.abs(x)<.175&&Math.abs(y-yc)<.03+.012*(1-Math.abs(x)/.175)?1:0;}
function b14Geo(sp,lo){const key=sp+(lo?'_lo':'');if(B14.geo[key])return B14.geo[key];const P=B14_SP[sp],C={},lin=CM.lin,mix=(a,b,t)=>a.clone().lerp(b,Math.max(0,Math.min(1,t)));for(const k in P.col)C[k]=lin(P.col[k]);
 const B=new V23B(),RS=lo?14:30,HS=lo?12:24,LS=lo?7:12;
 const hsh=(x,y,z)=>{const v=Math.sin(x*91.7+y*47.3+z*73.1)*43758.5;return v-Math.floor(v);};
 const low=(x,y,z)=>.5+.25*Math.sin(x*13.1+z*7.3+1.7)+.25*Math.sin(y*17.3-z*11.7+x*5.2);
 const fur=(c,x,y,z,k)=>{let o=c.clone().multiplyScalar(.88+.1*low(x,y,z)+.09*hsh(x,y,z));if(P.grizzle&&k>0)o=mix(o,C.tip,k*P.grizzle*(.4+.6*hsh(x*1.7,y,z)));return o;};
 // 外形 → 環：上半略方（背寬）、下半圓；毛的粗糙用法線方向的小雜訊（背、肩、頸較亂）
 const ringPts=(z,top,bot,w,n,colF,shag)=>{const cy=(top+bot)/2,ry=(top-bot)/2,r=[];for(let k=0;k<n;k++){const a=Math.PI/2+k/n*Math.PI*2,c=Math.cos(a),s=Math.sin(a);
   const sq=s>0?1+.08*(1-Math.abs(s)):1;let x=w*c*sq,y=cy+ry*s;const j=lo?0:shag*(hsh(x*3.1,y*2.7,z*4.3)-.5)*(.6+.4*Math.max(0,s));const nx=c,ny=s,ln=Math.hypot(nx,ny)||1;x+=nx/ln*j;y+=ny/ln*j;r.push([x,y,z,colF(x,y,z,s),0]);}return r;};
 const smooth=(arr)=>{const o=[];for(let i=0;i<arr.length;i++){o.push(arr[i]);if(i<arr.length-1&&!lo){const a=arr[i],b=arr[i+1];o.push(a.map((v,k)=>(v+b[k])/2));}}return o;};
 // 身體
 const bodyCol=(x,y,z,s)=>{let c=mix(C.belly,C.side,(s+.75)/.6);c=mix(c,C.back,(s-.2)/.6);if(C.moon&&b14Moon(x,y,z))return C.moon.clone().multiplyScalar(.92+.08*hsh(x,y,z));return fur(c,x,y,z,Math.max(0,s)*(z>-.1?1:.5));};
 {const bb=new CM.Buf(),rings=smooth(P.body).map(([z,t,b,w])=>ringPts(z,t,b,w,RS,bodyCol,z>.0?.028:.018));CM.loft(rings,true,[bb]);B.add(bb.build(),null,0,[0,0,0,0,0]);}
 // 頭頸（aKind 8：繞頸根點頭、轉頭）
 const NK=[8,P.head[0][1]-.1,P.head[0][0],0,0];
 const headCol=(x,y,z,s)=>{const H=P.head,zm=H[Math.floor(H.length*.62)][0];let c=mix(C.side,C.face,(z-H[2][0])/.15);if(z>zm)c=mix(c,C.muz,(z-zm)/.06);if(C.moon&&b14Moon(x,y,z))return C.moon.clone();return fur(c,x,y,z,z<zm?Math.max(0,s):0);};
 {const bb=new CM.Buf(),rings=smooth(P.head).map(([z,t,b,w])=>ringPts(z,t,b,w,HS,headCol,z<P.head[4][0]?.02:.006));CM.loft(rings,true,[bb]);B.add(bb.build(),null,0,NK);}
 // 鼻頭、眼睛（slot 5：夜間反光）、耳朵（圓、外深內淺）
 {const[nz,ny,nr]=P.nose;B.add(CM.T(new THREE.SphereGeometry(1,lo?6:10,lo?4:8),0,ny,nz,0,0,0,nr*1.3,nr,nr*.8),P.col.nose,0,NK);
  for(const s of[1,-1]){const[ex,ey,ez]=P.eye;B.add(CM.T(new THREE.SphereGeometry(1,lo?6:10,lo?4:8),s*ex,ey,ez,0,0,0,.014,.013,.012),'#0b0908',5,NK);
   const[ax,ay,az,ar]=P.ear;const eg=CM.T(new THREE.SphereGeometry(1,lo?8:12,lo?5:8),0,0,0,0,0,0,ar,ar,ar*.42);CM.T(eg,s*ax,ay,az,-.15,s*.3,s*-.35);B.add(eg,P.col.ear,0,NK);
   B.add(CM.T(new THREE.SphereGeometry(1,lo?6:10,lo?4:6),s*(ax-.006),ay+.004,az+.02,-.15,s*.3,s*-.35,ar*.6,ar*.6,ar*.18),sp==='tsuki'?'#262220':'#4a3628',0,NK);}}
 // 腿：前腳（直、粗、腕後的掌墊）、後腳（大腿粗、跗關節、整個腳掌著地）；aKind 1 上段擺動、6/7 下段（膝彎）
 const legY=B14_SP[sp].legF.piv[0],legCol=()=>(x,y,z,s)=>fur(mix(C.leg,C.side,(y-legY*.3)/(legY*.5)),x,y,z,0);
 for(const s of[1,-1]){
  const F=P.legF,xF=s*F.x,phF=s>0?1:3,pts=F.pts.map(([y,z])=>[xF,y,z]),rad=F.r.map(r=>[r*.92,r]);
  const kn=(a,b,t)=>a.map((v,k)=>v+(b[k]-v)*t);
  B.add(v23Tube(pts.slice(0,2).concat([kn(pts[2],pts[3],.25)]),rad.slice(0,2).concat([kn(rad[2],rad[3],.25)]),LS,legCol()),null,0,[1,F.piv[0],F.piv[1],1,phF]);
  B.add(v23Tube([kn(pts[1],pts[2],.75)].concat(pts.slice(2)),[kn(rad[1],rad[2],.75)].concat(rad.slice(2)),LS,legCol()),null,0,[6,F.piv[0],F.piv[1],1,phF]);
  const[pz0,pz1,pw]=F.paw;B.add(CM.T(new THREE.SphereGeometry(1,LS,lo?5:8),xF,.05,(pz0+pz1)/2,0,0,0,pw,.06,(pz1-pz0)/2),P.col.foot,0,[6,F.piv[0],F.piv[1],1,phF]);
  if(!lo)for(let k=0;k<5;k++){const cx=xF+(k-2)*pw*.38,cz=pz1-.01;B.add(CM.cyl([cx,.03,cz],[cx,.008,cz+F.claw],.009,.002,5),P.col.claw,0,[6,F.piv[0],F.piv[1],1,phF]);}
  const H=P.legH,xH=s*H.x,phH=s>0?0:2,hp=H.pts.map(([y,z])=>[xH,y,z]),hr=H.r.map(r=>[r*.9,r]);
  B.add(v23Tube(hp.slice(0,2).concat([kn(hp[2],hp[3],.25)]),hr.slice(0,2).concat([kn(hr[2],hr[3],.25)]),LS,legCol()),null,0,[1,H.piv[0],H.piv[1],1,phH]);
  B.add(v23Tube([kn(hp[1],hp[2],.75)].concat(hp.slice(2)),[kn(hr[1],hr[2],.75)].concat(hr.slice(2)),LS,legCol()),null,0,[7,H.piv[0],H.piv[1],1,phH]);
  const[fz0,fz1,fw]=H.foot;B.add(CM.T(new THREE.SphereGeometry(1,LS,lo?5:8),xH,.045,(fz0+fz1)/2,0,0,0,fw,.055,(fz1-fz0)/2),P.col.foot,0,[7,H.piv[0],H.piv[1],1,phH]);
  if(!lo)for(let k=0;k<5;k++){const cx=xH+(k-2)*fw*.38,cz=fz1-.01;B.add(CM.cyl([cx,.025,cz],[cx,.008,cz+H.claw],.007,.002,5),P.col.claw,0,[7,H.piv[0],H.piv[1],1,phH]);}}
 // 短尾
 {const z0=P.body[1][0];B.add(CM.T(new THREE.SphereGeometry(1,lo?6:8,lo?4:6),0,P.body[2][1]-.04,z0-.01,0,0,0,.04,.045,.05),P.col.back,0,[0,0,0,0,0]);}
 return B14.geo[key]=B.build();}
// 高畫質材質：走路（腿擺＋膝彎）、身體上下、頭點與轉頭（uLk）；夜裡毛皮不亮成塑膠、眼睛反光
function b14Mat(){const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.96,metalness:0,envMapIntensity:.15}),U={uPh:{value:0},uAm:{value:0},uLk:{value:0}};m.userData.b14U=U;
 m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);sh.uniforms.uN4Eye=N4.eye;
  sh.vertexShader='attribute float aSlot,aKind;attribute vec4 aLimb;uniform float uPh,uAm,uLk,uN4Eye;varying float vN4E;\n'+sh.vertexShader
   .replace('#include <begin_vertex>',`#include <begin_vertex>
	if(aKind>.5&&aKind<1.5){float a=uAm*.8*aLimb.z*sin(uPh+aLimb.w*1.5708);vec3 p=transformed-vec3(0.,aLimb.x,aLimb.y);float c=cos(a),s=sin(a);transformed=vec3(p.x,p.y*c-p.z*s,p.y*s+p.z*c)+vec3(0.,aLimb.x,aLimb.y);}`+n4LimbGLSL('uPh','uAm*.8','uLk')+`
	transformed.y+=abs(sin(uPh))*.025*uAm;transformed.x+=sin(uPh*.5)*.012*uAm;`)
   .replace('#include <project_vertex>','#include <project_vertex>'+N4_EYE_V);n4EyeFrag(sh);
  sh.fragmentShader='uniform float uN4Eye;\n'+sh.fragmentShader.replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n\treflectedLight.directDiffuse/=1.+reflectedLight.directDiffuse*uN4Eye*3.;reflectedLight.directSpecular*=1.-.7*uN4Eye;');};
 m.customProgramCacheKey=()=>'b14bear';return m;}
function b14Obj(sp,lo){const g=new THREE.Group(),m=new THREE.Mesh(b14Geo(sp,lo),lo?new THREE.MeshLambertMaterial({vertexColors:true}):b14Mat());g.add(m);const P=B14_SP[sp];addShadow(g,sp==='higuma'?.7:.52,sp==='higuma'?1.15:.85);
 g.userData.b14={sp,mesh:m,lo:!!lo};return g;}
// 碰撞框（之後實作用）：半長、半寬
const B14_OBB={higuma:[.98,.36],tsuki:[.73,.27]};

/* ---------- 警告牌：熊的剪影（原創） ---------- */
function b14Sil(g,cx,cy,s,col){g.save();g.translate(cx,cy);g.scale(s,s);g.fillStyle=col;g.beginPath();
 // 朝右走的熊：背（肩峰）、臀、後腳、腹、前腳、頭低、口鼻、圓耳
 g.moveTo(-58,-6);g.bezierCurveTo(-60,-26,-44,-34,-26,-34);g.bezierCurveTo(-8,-36,6,-40,18,-38);g.bezierCurveTo(30,-36,38,-30,44,-22);
 g.bezierCurveTo(48,-24,52,-30,56,-30);g.bezierCurveTo(58,-36,64,-36,64,-30);g.bezierCurveTo(70,-28,74,-22,78,-16);g.lineTo(86,-12);g.bezierCurveTo(88,-8,84,-4,78,-4);
 g.bezierCurveTo(70,-2,62,0,56,0);g.lineTo(46,4);g.lineTo(46,30);g.lineTo(52,34);g.lineTo(36,34);g.lineTo(32,8);g.lineTo(24,8);g.lineTo(22,30);g.lineTo(28,34);g.lineTo(12,34);g.lineTo(8,6);
 g.bezierCurveTo(-4,8,-20,8,-30,6);g.lineTo(-32,30);g.lineTo(-24,34);g.lineTo(-42,34);g.lineTo(-44,12);g.lineTo(-48,30);g.lineTo(-42,34);g.lineTo(-60,34);g.lineTo(-58,10);g.closePath();g.fill();g.restore();}
{const _st=signTex;signTex=function(sym){if(sym!=='bear14')return _st(sym);if(signTexCache[sym])return signTexCache[sym];
 const t=canvasTex(256,256,(g)=>{g.translate(128,128);g.rotate(Math.PI/4);g.fillStyle='#111';g.fillRect(-86,-86,172,172);g.fillStyle='#ffd100';g.fillRect(-78,-78,156,156);g.fillStyle='#111';g.fillRect(-72,-72,144,144);g.fillStyle='#ffd100';g.fillRect(-68,-68,136,136);g.rotate(-Math.PI/4);
  b14Sil(g,-4,4,.86,'#111');});signTexCache[sym]=t;return t;};}
// 自治體式的長方形看板「クマ出没注意」（原創版面：白底紅框、紅字、黑色熊剪影、下面一行「車から降りないで」）
function b14BoardTex(){return canvasTex(512,640,(g,w,h)=>{g.fillStyle='#f7f5ef';g.fillRect(0,0,w,h);g.strokeStyle='#c8201e';g.lineWidth=22;g.strokeRect(14,14,w-28,h-28);
 g.fillStyle='#c8201e';g.font='900 88px "Hiragino Sans","Noto Sans CJK JP","Noto Sans JP",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('クマ出没',w/2,110);g.fillText('注意！',w/2,205);
 b14Sil(g,w/2,360,2.6,'#141414');g.fillStyle='#141414';g.font='800 50px "Hiragino Sans","Noto Sans CJK JP","Noto Sans JP",sans-serif';g.fillText('車から降りないで',w/2,520);
 g.font='600 30px "Hiragino Sans","Noto Sans CJK JP","Noto Sans JP",sans-serif';g.fillStyle='#555';g.fillText('この先 森林区間',w/2,575);});}
function b14Board(){const grp=new THREE.Group(),PM=new THREE.MeshLambertMaterial({color:0x8a8f96});for(const x of[-.42,.42]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,2.3,8),PM);p.position.set(x,1.15,0);grp.add(p);}
 const bk=new THREE.Mesh(new THREE.BoxGeometry(1.06,1.32,.03),new THREE.MeshLambertMaterial({color:0xb9bcc0}));bk.position.set(0,1.62,-.02);grp.add(bk);
 const f=new THREE.Mesh(new THREE.PlaneGeometry(1.0,1.25),new THREE.MeshLambertMaterial({map:b14BoardTex()}));f.position.set(0,1.62,.0);grp.add(f);return grp;}
window.__b14={b14Obj,b14Board,b14BoardTex,B14_SP,b14Geo,B14_OBB,signTex:k=>signTex(k)};   // 原型：eval 的宣告不會留在遊戲作用域，給截圖腳本用
/* ===== [1.4-BEAR] 原型 end ===== */
