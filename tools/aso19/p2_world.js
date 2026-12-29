/* ---------- 樹（右側往下掉的坡，樹離護欄遠一點：緊貼著的小樹比車子還低，看得到卻碰不到）：上坡是密密的杉林，快到稜線變少，草原上只有遠處幾叢 ---------- */
{const _t=nkTrees;nkTrees=function(lv){if(!asIs(lv))return _t(lv);const R=rng(19191),mp=[],P=AS_P,add=(s,d,sp,sc)=>{if(d<0&&d>-15&&v19TerrAt(lv,s,d)<posAt(s,0).y-1.2)d-=5;const p=posAt(s,d);mp.push({x:p.x,y:v19TerrAt(lv,s,d)-.2,z:p.z,s,sc,sp});};
 const near=(x,z,s)=>{for(let k=Math.max(0,Math.round(s)-150);k<Math.min(pts.length,s+150);k+=4)if((pts[k].x-x)**2+(pts[k].z-z)**2<64)return true;return false;};
 for(let s=12;s<P.C-60;s+=9+R()*13)for(const sd of[1,-1]){if(s<372&&s>20||Math.abs(s-AS_X)<26||s>AS_PAST[0]-14&&s<AS_PAST[1]+6||R()<.35)continue;const d=sd*(13+R()*R()*50);add(s,d,R()<.35?'cedar':R()<.6?'broad':'camphor',.75+R()*.5);}
 for(const[s,d,n,w]of[[640,74,7,30],[716,82,8,26],[668,-70,7,34],[738,-58,4,12]])for(let i=0;i<n;i++)add(s+(R()-.5)*w*2,d+(R()-.5)*12,R()<.5?'broad':'cedar',.7+R()*.35);   // 牧場後面一排樹
 for(let s=AS_PAST[1]+6;s<P.E-60;s+=2.5+R()*2.2)for(const sd of[1,-1]){const k=1-asSS(P.D+60,P.E-90,s)*.86,e=asSS(P.C-60,P.C+20,s);for(let n=0;n<3;n++){if(R()>k*e*.95)continue;const u=R(),d=sd*(9.5+u*u*56),p=posAt(s,d);if(near(p.x,p.z,s))continue;add(s,d,R()<.88?'cedar':'broad',(.82+R()*.62)*(1-.25*asSS(P.D,P.E,s)));}}
 // 草原：左邊丘頂的防風林、單獨幾棵圓圓的樹
 for(const[s,d,n,w]of[[2020,118,9,26],[2175,150,12,34],[2330,112,7,18],[2085,-33,1,1],[2255,36,2,7],[2420,64,3,10],[2560,88,6,16]])for(let i=0;i<n;i++){const s1=s+(R()-.5)*w*2,d1=d+(R()-.5)*w*.5;add(s1,d1,n>5?(R()<.8?'cedar':'broad'):'broad',.62+R()*.34);}
 NK.trees=mp.length;return mp;};}
/* ---------- 草叢：草原路邊、圍籬腳下（遊戲原本的草叢，1 次繪製一段） ---------- */
function asTufts(lv){const by=new Map(),R=rng(19203);for(let s=AS_P.E-40;s<AS_P.END-8;s+=.62+R()*.75)for(const sd of[1,-1]){if(sd>0&&s>AS_LOT[0]-16&&s<AS_LOT[1]+6)continue;const n=R()<.5?2:1;for(let i=0;i<n;i++){const near=R()<.62,ad=near?AS_FD-.22+R()*.75:5.6+R()*R()*13,p=posAt(s+R()*.6,sd*ad),k=Math.floor(s/110);let a=by.get(k);if(!a)by.set(k,a=[]);
   a.push({x:p.x,y:v19TerrAt(lv,s,sd*ad)-.05,z:p.z,sc:.30+R()*.34,sy:.70+R()*.55,tint:1.45+R()*.55,sp:24,h:R(),ry:R()*6.3});}}
 for(const a of by.values()){const im=v19Inst(BIRCH_CROWN,MAT.twig,a),bx=new THREE.Box3(),V=new THREE.Vector3();for(const q of a)bx.expandByPoint(V.set(q.x,q.y,q.z));im.geometry.boundingSphere=bx.getBoundingSphere(new THREE.Sphere());im.geometry.boundingSphere.radius+=2;im.frustumCulled=true;im.userData.asT=1;im.userData.lbNo=1;AS19.dress.push({m:im,x:im.geometry.boundingSphere.center.x,z:im.geometry.boundingSphere.center.z,r:im.geometry.boundingSphere.radius+110});}}
/* ---------- 一區一個網格（視線外、太遠不畫） ---------- */
let AS_LAM=null;const asLam=()=>{if(!AS_LAM){AS_LAM=new THREE.MeshLambertMaterial({vertexColors:true});AS_LAM.userData.shared=true;}return AS_LAM;};
function asAdd(b,dist,tag){if(!b.P.length)return null;const m=new THREE.Mesh(b.build(),asLam()),s=m.geometry.boundingSphere;m.userData.asP=tag||1;world.add(m);AS19.dress.push({m,x:s.center.x,z:s.center.z,r:s.radius+dist});return m;}
function asSite(s,d,ry){const p=posAt(s,d),H=p.h+(ry||0),y=v19TerrAt(L&&asIs(L)?L:AS19.lv,s,d),c=Math.cos(H),n=Math.sin(H);return{p,H,y,put:(g,x,h,z,a)=>CM.T(g,p.x+x*c+z*n,y+h,p.z-x*n+z*c,0,H+(a||0),0)};}
const asBox=(b,S,w,h,l,x,y,z,col,a)=>b.geo(S.put(new THREE.BoxGeometry(w,h,l),x,y,z,a),col);
/* ---------- 圍籬：木樁＋三條鐵線。鐵線遠了比一個像素還細 → 60 m 外不畫 ---------- */
function asFences(lv){const W0=CM.lin('#8d7a62'),W1=CM.lin('#6f5f4c'),WR=CM.lin('#767b7e'),R=rng(19211);
 for(const[f0,f1]of[AS_PAST,[AS_P.E-6,AS_P.END-6]])for(let a=f0;a<f1;a+=48){const b=new CM.Buf(),w=new CM.Buf();for(const sd of[1,-1]){let q=null;for(let s=a;s<=Math.min(a+48,f1)+.01;s+=3){if(!asFence(s,sd)){q=null;continue;}const p=posAt(s,sd*AS_FD),y=v19TerrAt(lv,s,sd*AS_FD),t=(R()-.5)*.07,h=1.08+R()*.10;
    if(s<a+48||s>f1-3)b.geo(CM.T(new THREE.CylinderGeometry(.052,.062,h+.3,5,1),p.x,y+h/2-.15,p.z,t,R()*3,t),R()<.5?W0:W1);
    if(q)for(const hh of[.36,.68,1.0]){const A=[q.x,q.y+hh,q.z],B=[p.x,y+hh,p.z];w.quad(A,B,[A[0],A[1]+.018,A[2]],[B[0],B[1]+.018,B[2]],WR,[0,1,0]);w.quad([A[0],A[1]+.018,A[2]],[B[0],B[1]+.018,B[2]],A,B,WR,[0,1,0]);}
    q={x:p.x,y,z:p.z};}}
  asAdd(b,190,2);const m=asAdd(w,42,2);if(m)m.castShadow=false;}
 // 橫的圍籬：牧場兩頭、草原開始的地方、停車場兩邊（牛真的被圍起來，停車場開到底也有東西擋著）
 for(const[s,sd,d1]of[[AS_PAST[0],1,62],[AS_PAST[0],-1,48],[AS_PAST[1],1,62],[AS_PAST[1],-1,48],[AS_P.E-6,1,60],[AS_P.E-6,-1,30],[AS_ENT[0],1,56],[AS_ENT[1],1,56]]){const b=new CM.Buf(),w=new CM.Buf();let q=null;for(let d=AS_FD;d<=d1;d+=3.2){const p=posAt(s,sd*d),y=v19TerrAt(lv,s,sd*d),h=1.1+R()*.08;b.geo(CM.T(new THREE.CylinderGeometry(.052,.062,h+.3,5,1),p.x,y+h/2-.15,p.z,0,R()*3,0),R()<.5?W0:W1);
   if(q)for(const hh of[.36,.68,1.0]){const A=[q.x,q.y+hh,q.z],B=[p.x,y+hh,p.z],A2=[A[0],A[1]+.018,A[2]],B2=[B[0],B[1]+.018,B[2]];w.quad(A,B,A2,B2,WR,[0,1,0]);w.quad(A2,B2,A,B,WR,[0,1,0]);}q={x:p.x,y,z:p.z};}asAdd(b,150,2);const m=asAdd(w,42,2);if(m)m.castShadow=false;}}
/* ---------- 放牧：山腳的牧場是乳牛，稜線草原是赤牛，都在圍籬裡面。牛的模型和動作是 [1.9-ANI] 的 aniHerd；這裡只管放在哪裡、什麼姿勢 ----------
   一群：[路線位置, 離路中心（＋左、－右）, 頭數, 散開範圍 m, 品種, 小牛頭數]；吃草 58%、站 24%、趴 18%，同一群趴的會靠在一起；每群最多 1 頭慢慢走 */
const AS_HERD=[
 [628,12,5,10,'holstein',1],[664,16,7,15,'holstein',0],[706,11,4,8,'holstein',0],[736,22,5,12,'holstein',1],[648,-14,5,12,'holstein',0],[700,-19,6,14,'holstein',1],
 [2010,15,6,13,'akaushi',1],[2062,-14,5,11,'akaushi',0],[2150,19,7,16,'akaushi',1],[2236,-15,8,15,'akaushi',1],[2272,-19,6,13,'akaushi',0],[2310,14,5,12,'akaushi',1],[2392,24,6,16,'akaushi',0],[2446,-13,4,9,'akaushi',0],[2520,17,7,13,'akaushi',2],[2596,-12,4,8,'akaushi',0],[2618,30,5,14,'akaushi',1]];
const AS_CLR=2.3;   // 牛身中心離圍籬至少這麼多：頭低下去、甩尾巴都不會穿過鐵線
function asHerdList(lv){const R=rng(19221),out=[];AS_HERD.forEach(([s,d,n,w,breed,calf],hi)=>{const used=[],sd=Math.sign(d);let walk=0;for(let i=0,t=0;i<n&&t<90;t++){const k=R(),pose=k<.55?'graze':k<.78?'stand':k<.95?'lie':walk?'graze':'walk',tight=pose==='lie'?.45:1;
   let s1=s+(R()-.5)*w*1.7*tight,d1=d+(R()-.5)*w*1.1*tight;const ad=Math.abs(d1);if(ad<AS_FD+AS_CLR||Math.sign(d1)!==sd||!asFence(s1-3,sd)||!asFence(s1+3,sd))continue;const p=posAt(s1,d1);if(used.some(u=>(u.x-p.x)**2+(u.z-p.z)**2<9.5))continue;
   used.push(p);i++;const small=i<=calf;let h=p.h+(R()<.6?(R()<.5?1.35:-1.35):0)+(R()-.5)*1.5;if(pose==='walk'){walk=1;h=p.h+(R()<.5?0:Math.PI)+(R()-.5)*.2;}
   out.push({x:p.x,y:v19TerrAt(lv,s1,d1),z:p.z,h,pose:small&&pose==='walk'?'stand':pose,breed,seed:hi*31+i*7+3,sc:small?.6+R()*.08:.94+R()*.14,len:7,s:s1,d:d1});}});return out;}
function asCows(lv){if(typeof aniHerd!=='function')return;const A=asHerdList(lv),gy=(x,z)=>{let b=0,bd=1e18;for(let i=0;i<pts.length;i+=6){const q=pts[i],e=(q.x-x)**2+(q.z-z)**2;if(e<bd){bd=e;b=i;}}const l=locate(x,z,b);return v19TerrAt(lv,l.s,l.d);};AS19.herdN=A.length;AS19.herd=aniHerd(A,{far:230,gy});asCowAO(lv,A);}
// 牛肚子底下的暗影：腳很細，影子貼圖畫不出來，近看會像浮在草上（量過，牛蹄離地都在 1.5 公分內）。牧場、稜線各 1 次繪製，遠了不畫。
// 畫的順序：地形（草地段設 .4）→ 暗影 .5 → 牛 1，牛蹄才不會被暗影蓋住變成像鞋底（跟動物段的腳下圓影同一種做法：不排進透明那一批）
let AS_AO=null;function asCowAO(lv,A){if(!AS_AO){const t=canvasTex(64,64,g=>{g.clearRect(0,0,64,64);const o=g.createRadialGradient(32,32,2,32,32,31);o.addColorStop(0,'rgba(0,0,0,.62)');o.addColorStop(.45,'rgba(0,0,0,.40)');o.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=o;g.fillRect(0,0,64,64);});AS_AO=new THREE.MeshBasicMaterial({map:t,color:0x0c1206,transparent:false,blending:THREE.CustomBlending,blendSrc:THREE.SrcAlphaFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendEquation:THREE.AddEquation,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});AS_AO.userData.shared=true;}
 const X=new THREE.Vector3(),Y=new THREE.Vector3(),Z=new THREE.Vector3(),M=new THREE.Matrix4();
 for(const k of['holstein','akaushi']){const L1=A.filter(c=>c.breed===k&&c.pose!=='walk');if(!L1.length)continue;const im=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),AS_AO,L1.length),bx=new THREE.Box3();im.geometry.rotateX(-Math.PI/2);
  L1.forEach((c,i)=>{const e=.7,hs=(v19TerrAt(lv,c.s+e,c.d)-v19TerrAt(lv,c.s-e,c.d))/(2*e),hd=(v19TerrAt(lv,c.s,c.d+e)-v19TerrAt(lv,c.s,c.d-e))/(2*e),p=posAt(c.s,0),ch=Math.cos(p.h),sh=Math.sin(p.h);Y.set(-(hs*sh+hd*ch),1,-(hs*ch-hd*sh)).normalize();Z.set(Math.sin(c.h),0,Math.cos(c.h));Z.addScaledVector(Y,-Z.dot(Y)).normalize();X.crossVectors(Y,Z);
   const w=1.35*c.sc,l=(c.pose==='lie'?2.3:2.55)*c.sc;M.makeBasis(X.multiplyScalar(w),Y,Z.clone().multiplyScalar(l));M.setPosition(c.x+Y.x*.03,c.y+.03,c.z+Y.z*.03);im.setMatrixAt(i,M);bx.expandByPoint(Z.set(c.x,c.y,c.z));});
  const b=im.geometry.boundingSphere=bx.getBoundingSphere(new THREE.Sphere());b.radius+=2;im.userData.asT=1;im.userData.lbNo=1;im.renderOrder=.5;world.add(im);AS19.dress.push({m:im,x:b.center.x,z:b.center.z,r:b.radius+110});}}
/* ---------- 牧場的牛舍和飼料塔（左邊遠一點；沒有名字） ---------- */
function asBarn(lv){const c=new CM.Buf(),S=asSite(690,54,.12),W=CM.lin('#c9c2b2'),W2=CM.lin('#8d8574'),RF=CM.lin('#8c3f34'),DK=CM.lin('#2f2c28'),ST=CM.lin('#aeb6ba'),bx=(w,h,l,x,y,z,k,a)=>asBox(c,S,w,h,l,x,y,z,k,a);
 bx(11,4.6,26,0,1.7,0,W);bx(11.1,.9,26.1,0,-.2,0,W2);for(let i=0;i<6;i++){bx(.1,2.3,3.1,-5.52,1.75,-10.6+i*4.25,DK);bx(.16,.22,3.4,-5.58,3.0,-10.6+i*4.25,W2);}
 for(const e of[1,-1]){const g=new THREE.BoxGeometry(6.6,.18,27.4);g.rotateZ(-e*.36);c.geo(S.put(g,e*2.95,4.95,0),RF);}{const t=new THREE.Shape();t.moveTo(-5.5,0);t.lineTo(0,2.05);t.lineTo(5.5,0);t.closePath();for(const e of[1,-1]){const g=new THREE.ShapeGeometry(t);if(e<0)g.rotateY(Math.PI);c.geo(S.put(g,0,3.98,e*12.98),W);}}
 for(const z of[-17.2,-21.2]){c.geo(S.put(new THREE.CylinderGeometry(1.55,1.55,8.2,14),2.2,3.4,z),ST);c.geo(S.put(new THREE.SphereGeometry(1.55,14,5,0,Math.PI*2,0,Math.PI/2),2.2,7.5,z),W2);for(const h of[1.2,3.4,5.6])c.geo(S.put(new THREE.CylinderGeometry(1.59,1.59,.12,14),2.2,h,z),W2);}
 asAdd(c,320,1);}
/* ---------- 牌子（一張圖）：方向看板、大觀峰、停車場 ---------- */
const AS_JP='"Hiragino Sans","Noto Sans CJK JP","Noto Sans JP","Noto Sans TC",sans-serif';let AS_TX=null,AS_SGM=null;
function asSignMat(){if(AS_SGM)return AS_SGM;AS_TX=canvasTex(1024,512,g=>{g.textAlign='center';g.textBaseline='middle';const f=(w,p,t,x,y,c)=>{g.fillStyle=c||'#fff';g.font=w+' '+p+'px '+AS_JP;g.fillText(t,x,y);};
  // 左上：藍色方向看板
  g.fillStyle='#1d4f9c';g.fillRect(0,0,640,352);g.strokeStyle='#fff';g.lineWidth=9;g.strokeRect(12,12,616,328);f('900',88,'大観峰',392,92);f('700',34,'Daikanbo',392,150);f('900',66,'ミルクロード',392,234);f('700',32,'Milk Road',392,288);
  g.fillStyle='#fff';g.beginPath();g.moveTo(104,52);g.lineTo(162,128);g.lineTo(126,128);g.lineTo(126,206);g.lineTo(82,206);g.lineTo(82,128);g.lineTo(46,128);g.closePath();g.fill();
  g.beginPath();for(let i=0;i<6;i++){const a=i*Math.PI/3+Math.PI/6;g[i?'lineTo':'moveTo'](104+Math.cos(a)*58,272+Math.sin(a)*52);}g.closePath();g.fill();g.fillStyle='#1d4f9c';g.beginPath();for(let i=0;i<6;i++){const a=i*Math.PI/3+Math.PI/6;g[i?'lineTo':'moveTo'](104+Math.cos(a)*51,272+Math.sin(a)*45);}g.closePath();g.fill();f('700',20,'熊本',104,248);f('900',36,'339',104,280);
  // 右上：停車場
  g.fillStyle='#1d4f9c';g.fillRect(640,0,384,352);g.strokeRect(652,12,360,328);g.fillStyle='#fff';g.fillRect(676,46,150,150);f('900',132,'P',751,126,'#1d4f9c');f('900',60,'大観峰',914,122);f('700',46,'駐車場',832,262);g.beginPath();g.moveTo(690,262);g.lineTo(744,216);g.lineTo(744,308);g.closePath();g.fill();
  // 下：木頭的地名牌
  g.fillStyle='#6b4a30';g.fillRect(0,352,1024,160);g.fillStyle='rgba(0,0,0,.14)';for(let i=0;i<9;i++)g.fillRect(0,360+i*17,1024,2);f('900',98,'大観峰',300,432,'#fbf5e6');f('700',56,'標高 936 m',744,418,'#fbf5e6');f('700',30,'DAIKANBO  ELEV. 936 m',744,474,'#efe4c8');});AS_SGM=new THREE.MeshLambertMaterial({map:AS_TX});AS_SGM.userData.shared=true;return AS_SGM;}
function asBoards(lv){const P=[],U=[],I=[],b=new CM.Buf(),G=CM.lin('#8f979d'),WD=CM.lin('#5a3f2a');
 const put=(s,d,y,w,h,uv,ry,wood)=>{const p=posAt(s,d),y0=v19TerrAt(lv,s,d),a=p.h+Math.PI+(ry||0),c=Math.cos(a),n=Math.sin(a),o=P.length/3;for(const[lx,ly,u,v]of[[-w/2,-h/2,uv[0],uv[1]],[w/2,-h/2,uv[2],uv[1]],[w/2,h/2,uv[2],uv[3]],[-w/2,h/2,uv[0],uv[3]]]){P.push(p.x+lx*c+n*.05,y0+y+ly,p.z-lx*n+c*.05);U.push(u,v);}I.push(o,o+1,o+2,o,o+2,o+3);
  b.geo(CM.T(new THREE.BoxGeometry(w+.05,h+.05,.05),p.x,y0+y,p.z,0,a,0),wood?WD:G);for(const e of w>1.5?[-w*.32,w*.32]:[0])b.geo(CM.T(new THREE.CylinderGeometry(wood?.09:.05,wood?.09:.05,y+h/2,6),p.x+e*c-n*.07,y0+(y+h/2)/2,p.z-e*n-c*.07),wood?WD:G);};
 put(AS_X-74,6.9,3.6,3.2,1.76,[0,.3125,.625,1],-.10);put(AS_P.F-62,6.7,2.9,1.92,1.76,[.625,.3125,1,1],-.12);put(AS_LOT[1]+7,8.4,1.75,4.2,.656,[0,0,1,.3125],-.30,1);
 asAdd(b,230,1);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();g.computeBoundingSphere();const m=new THREE.Mesh(g,asSignMat());m.userData.asP=1;world.add(m);}
/* ---------- 大觀峰停車場：柏油、白線、車擋、矮石牆、賣店（沒有店名）、看景的木欄杆 ---------- */
function asLotB(lv){const b=new CM.Buf(),AS=CM.lin('#4d5052'),LN=CM.lin('#e9e9e2'),CB=CM.lin('#b9b6ad'),y0=.035,at=(s,d,h)=>{const p=posAt(s,d);return[p.x,p.y+h,p.z];};
 const a0=AS_ENT[0],a1=AS_ENT[1];for(let s=a0;s<a1;s+=8){const e=Math.min(a1,s+8);for(const[d0,d1]of[[3.8,16],[16,34],[34,52]])b.quad(at(s,d0,y0),at(e,d0,y0),at(s,d1,y0),at(e,d1,y0),AS.clone().multiplyScalar(.93+.12*vnoise(s*.09,d0,951)),[0,1,0]);}
 const strip=(s0,d0,s1,d1,w)=>{const A=posAt(s0,d0),B=posAt(s1,d1),dx=B.x-A.x,dz=B.z-A.z,l=Math.hypot(dx,dz)||1,nx=dz/l*w/2,nz=-dx/l*w/2,h=y0+.012;b.quad([A.x-nx,A.y+h,A.z-nz],[B.x-nx,B.y+h,B.z-nz],[A.x+nx,A.y+h,A.z+nz],[B.x+nx,B.y+h,B.z+nz],LN,[0,1,0]);};
 for(let s=AS_LOT[0]+8;s<=AS_LOT[1]-24;s+=2.7){strip(s,17.2,s,22.4,.13);strip(s,22.6,s,27.8,.13);}strip(AS_LOT[0]+8,22.5,AS_LOT[1]-24.8,22.5,.13);
 for(const s of[2794.5,2799.5,2804.5])strip(s,14.4,s,26.8,.15);strip(2794.5,26.8,2804.5,26.8,.15);
 for(let s=AS_LOT[0]+9.35;s<AS_LOT[1]-25;s+=2.7)for(const d of[21.7,23.3]){const p=posAt(s,d);b.geo(CM.T(new THREE.BoxGeometry(.14,.12,1.7),p.x,p.y+y0+.06,p.z,0,p.h,0),CB);}
 asAdd(b,330,4);
 // 近排停車格後面的車擋石（碰撞線 8.7 m 就在這裡）
 {const c=new CM.Buf(),ST=CM.lin('#8f8c84'),S2=CM.lin('#7b7870');for(let s=AS_ENT[0]+.8;s<AS_ENT[1]-.4;s+=1.15){const p=posAt(s,8.95),v=vnoise(s,3,952);c.geo(CM.T(new THREE.BoxGeometry(.40,.42+.05*v,1.06),p.x,p.y+.21,p.z,0,p.h+(v-.5)*.08,0),v>.5?ST:S2);}asAdd(c,200,1);}
 // 賣店：木板牆、深色斜屋頂、整排玻璃窗、門口的長椅
 {const c=new CM.Buf(),S=asSite(AS_LOT[1]-14,43,Math.PI/2),W=CM.lin('#7a5a3e'),W2=CM.lin('#5b4230'),RF=CM.lin('#3b4148'),GL=CM.lin('#31424e'),CR=CM.lin('#d8cbb2'),D=S.p.y-S.y+.04;const bx=(w,h,l,x,y,z,k,a)=>asBox(c,S,w,h,l,x,D+y,z,k,a);
  bx(22,3.4,8,0,1.7,0,W);bx(22.1,.5,8.1,0,.25,0,CM.lin('#8a867d'));for(let i=0;i<8;i++){bx(2.2,1.7,.1,-9.3+i*2.66,1.75,-4.02,GL);bx(.14,2.9,.14,-10.6+i*2.66,1.7,-4.04,W2);}bx(22.2,.7,.12,0,3.0,-4.1,CR);for(const e of[1,-1]){const g=new THREE.BoxGeometry(24,.22,5.6);g.rotateX(e*.40);c.geo(S.put(g,0,D+4.42,e*2.45),RF);}
  {const t=new THREE.Shape();t.moveTo(-4,0);t.lineTo(0,1.75);t.lineTo(4,0);t.closePath();for(const e of[1,-1]){const g=new THREE.ShapeGeometry(t);g.rotateY(e*Math.PI/2);c.geo(S.put(g,e*11.02,D+3.4,0),W);}}
  for(const x of[-6,0,6]){bx(2.2,.08,.45,x,.48,-5.6,CM.lin('#9a7650'));for(const q of[-.9,.9])bx(.1,.45,.4,x+q,.22,-5.6,W2);}asAdd(c,330,1);}
 // 展望側的木欄杆（右側、路的盡頭）
 {const c=new CM.Buf(),W=CM.lin('#7d6248');for(let s=AS_LOT[0]-4;s<AS_LOT[1]+10;s+=2.4){const S=asSite(s,53.4);asBox(c,S,.13,1.15,.13,0,.5,0,W);const S2=asSite(s+1.2,53.4);for(const h of[.52,.98])asBox(c,S2,.08,.11,2.45,0,h,0,W);}asAdd(c,240,1);}}
{const _b=nkBuild;nkBuild=function(lv){if(!asIs(lv))return _b(lv);AS19.dress.length=0;const r=_b(lv);for(const[f,w]of[[asFences,'fence'],[asCows,'cow'],[asBarn,'barn'],[asBoards,'boards'],[asLotB,'lot'],[asMistBuild,'mist']])try{f(lv);}catch(e){asLog(e,w);}return r;};}
{const _b=n5StatBuild;n5StatBuild=function(){if(!asIs(L)||!world)return _b.apply(this,arguments);const H=[];for(const o of world.children)if(o.visible&&(o.userData.asP||o.userData.asT)){o.visible=false;H.push(o);}try{return _b.apply(this,arguments);}finally{for(const o of H)o.visible=true;}};}   // 合併網格不當成一個大盒子算碰撞；圍籬、車擋石的碰撞在 v19Wall
