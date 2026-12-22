// [1.7 設計] 玩法 5／6 示意圖的「原型場景」：只注入到截圖用的副本（eng.js 產生的 __des.html），正式 index.html 完全不變。
// 用遊戲本身的車輛產生器（newCar、1.6.1 大車 bgMake）、1.6.1 人形（__v23vis.makePed('worker')）、遊戲材質（MAT.road、MAT.mark、MAT.pole）、
// 遊戲的燈光、天空、霧、陰影來搭場景。新做的只有：出口匝道（hwy 關主線旁）、渡輪車輛甲板、港口與船（參數化圓角盒＋窗列）。
// 座標：路線用 (s,d)（d>0＝左側，同 posAt）；甲板／港口用「玩家車本地座標」（+z 前、+x 左）。
window.S17=(()=>{
const D=window.__dojo,E=window.__ev,T=window.THREE;
const scene=E('scene'),camera=E('camera'),renderer=E('renderer'),MAT=E('MAT');
const st={pre:null,info:{},groups:[],keep:new Set(),wk:null,cfg:{}};
const sm=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
const JP='"Hiragino Sans","Noto Sans JP","Noto Sans CJK JP","Noto Sans TC",sans-serif';
const C3=h=>new T.Color(h);

/* ---------- 共用：畫質固定、隱藏介面、每幀強制設定 ---------- */
const _render=renderer.render.bind(renderer);
renderer.render=function(s,c){if(s===scene)try{preFrame();}catch(e){st.info.preErr=String(e&&e.stack||e).slice(0,300);}return _render(s,c);};
function preFrame(){const car=E('car');
 for(const o of scene.children){if(o!==car&&o.userData&&o.userData.dims&&!st.keep.has(o))o.visible=false;}
 try{const GT=E('GT');for(const k in GT.objs)if(GT.objs[k])GT.objs[k].visible=false;}catch(e){}
 try{for(const o of E('G19').npc||[])o.visible=false;for(const o of E('G19').ped||[])o.visible=false;}catch(e){}
 if(st.pre)st.pre();}
function hideUI(){let s=document.getElementById('__s17hide');if(!s){s=document.createElement('style');s.id='__s17hide';document.head.appendChild(s);}
 s.textContent='*{visibility:hidden!important}canvas{visibility:visible!important}';}
function quality(){const QL=E('QL');QL.sample=()=>{};try{QL.apply(0);}catch(e){}try{E('V22G').prCap=9;}catch(e){}
 if(!st.prLocked){renderer.setPixelRatio(2);renderer.setPixelRatio=function(){};st.prLocked=1;}QL.pr=2;}
function clearGroups(){for(const g of st.groups){if(g.parent)g.parent.remove(g);}st.groups.length=0;st.keep.clear();st.pre=null;D.camHook=null;}
function start(key,tod){clearGroups();D.manual=true;const i=D.LEVELS.findIndex(l=>l.key===key);const lv=D.LEVELS[i];if(tod)lv.tod=tod;
 const S=E('settings');S.weather='clear';try{E('visSetView')(false);}catch(e){}
 D.startLevel(i);try{E('trafficHide()');}catch(e){}quality();return lv;}
function place(s,d){D.teleport(s,0);const P=D.posAt(s,d);Object.assign(D.sim,{x:P.x,z:P.z,d});
 for(let k=0;k<8;k++)D.runFrame(1/60,{thr:0,brk:1,steer:0});try{E('trafficHide()');}catch(e){}return P;}
// 鏡頭：玩家車本地座標（+z 前、+x 左）
function camLocal(p,t,fov){const car=E('car'),A=new T.Vector3(),B=new T.Vector3();
 D.camHook=cam=>{car.updateMatrixWorld(true);A.set(p[0],p[1],p[2]);car.localToWorld(A);B.set(t[0],t[1],t[2]);car.localToWorld(B);cam.position.copy(A);cam.up.set(0,1,0);cam.lookAt(B);cam.fov=fov||62;cam.far=900;};}
function camWorld(P,Tg,fov){D.camHook=cam=>{cam.position.copy(P);cam.up.set(0,1,0);cam.lookAt(Tg);cam.fov=fov||62;cam.far=900;};}
function addG(parent){const g=new T.Group();g.userData.s17=1;(parent||scene).add(g);st.groups.push(g);return g;}
function canvasTex(w,h,f){return E('canvasTex')(w,h,f);}
// 方塊（頂點色）→ 合併成一個網格
function boxC(list,w,h,d,x,y,z,col,ry){const g=new T.BoxGeometry(w,h,d).toNonIndexed();if(ry)g.rotateY(ry);g.translate(x,y,z);const c=C3(col).convertSRGBToLinear(),n=g.attributes.position.count,a=new Float32Array(n*3);
 for(let i=0;i<n;i++){a[i*3]=c.r;a[i*3+1]=c.g;a[i*3+2]=c.b;}g.setAttribute('color',new T.BufferAttribute(a,3));list.push(g);return g;}
function cylC(list,r,h,x,y,z,col,seg,rx,rz){const g=new T.CylinderGeometry(r,r,h,seg||10).toNonIndexed();if(rx)g.rotateX(rx);if(rz)g.rotateZ(rz);g.translate(x,y,z);const c=C3(col).convertSRGBToLinear(),n=g.attributes.position.count,a=new Float32Array(n*3);
 for(let i=0;i<n;i++){a[i*3]=c.r;a[i*3+1]=c.g;a[i*3+2]=c.b;}g.setAttribute('color',new T.BufferAttribute(a,3));list.push(g);return g;}
function mergeC(list){const keep=list.map(g=>{if(g.attributes.uv)g.deleteAttribute('uv');return g;});return E('mergeGeo')(keep);}
function meshC(list,mat){const m=new T.Mesh(mergeC(list),mat||new T.MeshLambertMaterial({vertexColors:true}));return m;}
function stdC(list,o){return meshC(list,new T.MeshStandardMaterial(Object.assign({vertexColors:true,roughness:.7,metalness:.12},o||{})));}
function plane(w,h,mat,x,y,z,ry,rx){const m=new T.Mesh(new T.PlaneGeometry(w,h),mat);m.position.set(x,y,z);m.rotation.order='YXZ';m.rotation.y=ry||0;m.rotation.x=rx||0;return m;}
// 遊戲車（玩家車同一個產生器）
function car(type,col,parked){const o=E('newCar')(col,parked!==false,type);o.userData.s17=1;o.rotation.order='YXZ';return o;}
// 1.6.1 大車（貨車／巴士）
function big(type){const B=D.big16,S=B.bgSpecFor(type,false),tl=new T.MeshBasicMaterial({color:0x5a0c0c,vertexColors:true});const g=new T.Group();g.add(B.bgMake(S,B.BG_PAINT[type],tl));
 try{E('addShadow')(g,S.wid?S.wid/2.6:1,2.0);}catch(e){}g.userData.s17=1;g.userData.len=(S.ZF||S.zF||5)-(S.ZR||S.zRear||-5);return g;}
// 工作人員（1.6.1 人形 worker）：代理 Group 要直接掛在 scene（v23 讀 position／rotation.y）
function worker(){if(!st.wk){st.wk=window.__v23vis.makePed('worker');st.wk.userData.v23k='s17wk';st.wk.userData.s17=1;}if(st.wk.parent!==scene)scene.add(st.wk);st.wk.visible=true;
 try{window.__v23vis.animate(st.wk,'stand');}catch(e){}return st.wk;}
function putWorld(o,grp,x,y,z,ry){const v=new T.Vector3(x,y,z);grp.updateMatrixWorld(true);grp.localToWorld(v);o.position.copy(v);o.rotation.y=grp.rotation.y+(ry||0);}

/* ---------- 日本高速公路綠色看板（照 [FUJI] FJ_SIGN_TEX 的畫法：#13703d 底、白框、白字、日文字型） ---------- */
function gSign(w,h,draw){return canvasTex(w,h,(g,W,H)=>{g.fillStyle='#13703d';g.fillRect(0,0,W,H);g.strokeStyle='#fff';g.lineWidth=6;g.strokeRect(8,8,W-16,H-16);
 g.fillStyle='#fff';g.strokeStyle='#fff';g.textBaseline='middle';draw(g,W,H);});}
const TX=(g,s,x,y,px,al,w)=>{g.font=(w||'700')+' '+px+'px '+JP;g.textAlign=al||'center';g.fillText(s,x,y);};
const ARW=(g,x,y,ang,len)=>{g.save();g.translate(x,y);g.rotate(ang);g.lineWidth=13;g.beginPath();g.moveTo(0,len*.5);g.lineTo(0,-len*.5);g.stroke();g.beginPath();g.moveTo(-20,-len*.5+20);g.lineTo(0,-len*.5-8);g.lineTo(20,-len*.5+20);g.closePath();g.fill();g.restore();};
const EXITBOX=(g,x,y,w,h)=>{g.fillStyle='#fff';g.fillRect(x,y,w,h);g.fillStyle='#13703d';TX(g,'出口',x+w/2,y+h*.4,h*.52);TX(g,'EXIT',x+w/2,y+h*.84,h*.22);g.fillStyle='#fff';};
const SIGN_TEX={};
function signTexs(){if(SIGN_TEX.exit)return SIGN_TEX;
 SIGN_TEX.exit=gSign(512,256,g=>{EXITBOX(g,24,24,160,118);TX(g,'みなと IC',340,62,48);TX(g,'みなと',300,150,44);TX(g,'東港',300,208,40);ARW(g,452,178,-.62,96);});
 SIGN_TEX.adv=gSign(512,256,g=>{TX(g,'みなと',170,60,54);TX(g,'IC',282,66,34,'left');TX(g,'2 km',430,62,44);g.fillRect(24,100,464,3);TX(g,'みなと',170,152,42);TX(g,'東港',170,208,40);EXITBOX(g,348,124,130,104);});
 SIGN_TEX.dist=gSign(512,320,g=>{const R=[['さくら','6'],['東港','18'],['北浜','32']];R.forEach(([a,b],i)=>{const y=66+i*94;TX(g,a,60,y,56,'left');TX(g,b,380,y,60,'right');TX(g,'km',398,y+8,36,'left');});});
 SIGN_TEX.nose=gSign(256,200,g=>{TX(g,'出口',128,64,64);TX(g,'EXIT',128,118,30);ARW(g,128,160,-.75,56);});
 SIGN_TEX.ippan=canvasTex(256,128,g=>{g.fillStyle='#14733f';g.fillRect(0,0,256,128);g.strokeStyle='#fff';g.lineWidth=6;g.strokeRect(6,6,244,116);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';
  g.font='900 62px '+JP;g.fillText('一般',128,54);g.font='700 24px '+JP;g.fillText('係員',128,102);});
 return SIGN_TEX;}
function signMat(t){return new T.MeshBasicMaterial({map:t});}

/* ====================================================================================
   玩法 6：hwy 關主線旁做一條真的岔出去的出口匝道（減速車道→導流帶→分流）
   ==================================================================================== */
const R6={sT0:800,sT1:860,sSep:885,k:.0016,sNose:930,sEnd:1090};
function rLane(s){if(s<R6.sT0)return null;if(s<R6.sT1){const t=sm((s-R6.sT0)/(R6.sT1-R6.sT0));return{li:3.0,lo:3.0+3.0*t,t};}
 if(s<R6.sSep)return{li:3.0,lo:6.0,t:1};const dc=4.5+R6.k*(s-R6.sSep)*(s-R6.sSep);return{li:dc-1.5,lo:dc+1.5,t:1};}
function rPaved(s){const L=rLane(s);if(!L)return null;const outer=L.lo+1.5*L.t,inner=s<R6.sNose?3.0:L.li-.6;return{inner,outer,li:L.li,lo:L.lo};}
function sdOf(x,z,S){let best=null,bd=1e18;for(const q of S){const dx=x-q.x,dz=z-q.z,dd=dx*dx+dz*dz;if(dd<bd){bd=dd;best=q;}}
 const dx=x-best.x,dz=z-best.z;return{s:best.s+dx*Math.sin(best.h)+dz*Math.cos(best.h),d:dx*Math.cos(best.h)-dz*Math.sin(best.h)};}
function inCull(s,d,mark){if(s<R6.sT0-5||s>R6.sEnd+5)return false;const P=rPaved(Math.max(R6.sT0,Math.min(R6.sEnd,s)));
 const a=s<R6.sNose+3?(mark?2.85:3.15):Math.max(4.8,P.inner-1.5);return d>=a&&d<=P.outer+4;}
function inPush(s,d){if(s<R6.sT0-3||s>R6.sEnd+3)return false;const P=rPaved(Math.max(R6.sT0,Math.min(R6.sEnd,s)));const a=s<R6.sNose?3.85:P.inner-1.0;return d>=a&&d<=P.outer+1.5;}
function inInst(s,d){if(s<R6.sT0-6||s>R6.sEnd+6)return false;const P=rPaved(Math.max(R6.sT0,Math.min(R6.sEnd,s)));const a=s<R6.sNose?3.6:Math.max(4.6,P.inner-2.0);return d>=a&&d<=P.outer+5;}
function hwyCarve(){const world=E('world'),S=[];for(let s=R6.sT0-20;s<=R6.sEnd+20;s+=8){const p=D.posAt(s,0);S.push({s,x:p.x,z:p.z,h:p.h,y:p.y});}
 const roadM=new Set([MAT.road,MAT.roadGloss,MAT.roadWet]);const cen={road:0,mark:0,obj:0,ground:0,inst:0,pushV:0,cullT:0,meshes:0,list:[]};
 // 走廊的世界座標範圍（先用 AABB 擋掉大部分三角形）
 let bx0=1e9,bx1=-1e9,bz0=1e9,bz1=-1e9;for(let s=R6.sT0-8;s<=R6.sEnd+8;s+=4){const P=rPaved(Math.max(R6.sT0,Math.min(R6.sEnd,s)));for(const d of[2.5,P.outer+6]){const p=D.posAt(s,d);bx0=Math.min(bx0,p.x);bx1=Math.max(bx1,p.x);bz0=Math.min(bz0,p.z);bz1=Math.max(bz1,p.z);}}
 const inB=(x,z)=>x>bx0-2&&x<bx1+2&&z>bz0-2&&z<bz1+2;const yAt=s=>D.posAt(Math.max(R6.sT0,Math.min(R6.sEnd,s)),0).y;
 const v=new T.Vector3(),M=new T.Matrix4(),Pv=new T.Vector3(),Qv=new T.Quaternion(),Sv=new T.Vector3();
 world.updateMatrixWorld(true);const use=new Map();world.traverse(o=>{if(o.isMesh&&o.geometry)use.set(o.geometry,(use.get(o.geometry)||0)+1);});
 world.traverse(o=>{if(!o.isMesh||o.userData.s17)return;const g=o.geometry;if(!g||!g.attributes||!g.attributes.position)return;
  const mat=Array.isArray(o.material)?o.material[0]:o.material;
  if(o.isInstancedMesh){let n=0;for(let i=0;i<o.count;i++){o.getMatrixAt(i,M);M.decompose(Pv,Qv,Sv);v.copy(Pv).applyMatrix4(o.matrixWorld);if(!inB(v.x,v.z))continue;const q=sdOf(v.x,v.z,S);
    if(inInst(q.s,q.d)){Sv.set(0,0,0);M.compose(Pv,Qv,Sv);o.setMatrixAt(i,M);n++;}}if(n){o.instanceMatrix.needsUpdate=true;cen.inst+=n;cen.list.push(['inst',o.name||mat.type,n]);}return;}
  if(!g.boundingBox)g.computeBoundingBox();const bb=g.boundingBox.clone().applyMatrix4(o.matrixWorld);if(bb.max.x<bx0-2||bb.min.x>bx1+2||bb.max.z<bz0-2||bb.min.z>bz1+2)return;
  if(!o.isInstancedMesh&&use.get(g)>1){const c=bb.getCenter(new T.Vector3()),q=sdOf(c.x,c.z,S);if(inCull(q.s,q.d,false)){o.visible=false;cen.hid=(cen.hid||0)+1;}return;}
  cen.meshes++;const pos=g.attributes.position,idx=g.index,nT=idx?idx.count/3:pos.count/3,isRoad=roadM.has(mat)||(mat&&mat.map&&MAT.road.map===mat.map);
  const flatY=bb.max.y-bb.min.y<.6,isMark=!isRoad&&mat&&mat.type==='MeshBasicMaterial'&&flatY;
  // 地面網格：大範圍、大部分三角形朝上（地形）→ 往下壓，不挖洞
  let up=0,smp=0;const W=(i)=>{v.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld);return v;};
  const A=new T.Vector3(),B=new T.Vector3(),Cc=new T.Vector3(),N=new T.Vector3();
  const tri=(t)=>{const i0=idx?idx.getX(t*3):t*3,i1=idx?idx.getX(t*3+1):t*3+1,i2=idx?idx.getX(t*3+2):t*3+2;A.copy(W(i0));B.copy(W(i1));Cc.copy(W(i2));return[i0,i1,i2];};
  const big=(bb.max.x-bb.min.x)+(bb.max.z-bb.min.z)>60&&nT>200&&!isRoad&&!isMark;
  if(big){for(let t=0;t<nT;t+=Math.max(1,(nT/400)|0)){tri(t);N.subVectors(B,A).cross(Cc.clone().sub(A)).normalize();if(Math.abs(N.y)>.7)up++;smp++;}}
  const ground=big&&up/smp>.7;
  if(ground){const inv=new T.Matrix4().copy(o.matrixWorld).invert();let n=0;
   for(let i=0;i<pos.count;i++){W(i);if(!inB(v.x,v.z))continue;const q=sdOf(v.x,v.z,S);if(!inPush(q.s,q.d))continue;const yl=yAt(q.s)-.32;if(v.y>yl){v.y=yl;v.applyMatrix4(inv);pos.setXYZ(i,v.x,v.y,v.z);n++;}}
   if(n){pos.needsUpdate=true;g.computeBoundingSphere();cen.ground++;cen.pushV+=n;cen.list.push(['ground',mat.type,n,nT]);}return;}
  let n=0;const ia=idx?idx.array:null;
  for(let t=0;t<nT;t++){const ii=tri(t);const cx=(A.x+B.x+Cc.x)/3,cz=(A.z+B.z+Cc.z)/3;if(!inB(cx,cz))continue;const q=sdOf(cx,cz,S);
   if(!inCull(q.s,q.d,isMark))continue;
   if(idx){ia[t*3+1]=ia[t*3];ia[t*3+2]=ia[t*3];}else{for(const k of[1,2]){pos.setXYZ(t*3+k,pos.getX(t*3),pos.getY(t*3),pos.getZ(t*3));}}n++;}
  if(n){if(idx)idx.needsUpdate=true;else pos.needsUpdate=true;cen.cullT+=n;cen[isRoad?'road':isMark?'mark':'obj']++;cen.list.push([isRoad?'road':isMark?'mark':'obj',mat.type,n,nT]);}});
 cen.list=cen.list.slice(0,40);return cen;}
// 沿著 s 的帶狀網格（d0(s)～d1(s)），y＝路面＋lift
function stripGeo(s0,s1,ds,d0,d1,lift,uvK){const P=[],U=[],Cl=[],I=[];let r=0;const c=MAT.road?E('SURF').dry.c:[.4,.4,.4];
 for(let s=s0;s<=s1+1e-6;s+=ds){const a=d0(s),b=d1(s);for(const d of[a,b]){const p=D.posAt(s,d);P.push(p.x,p.y+lift,p.z);U.push(d/4,s/4);Cl.push(c[0],c[1],c[2]);}r++;}
 for(let i=0;i<r-1;i++){const a=i*2,b=a+1,cc=a+2,dd=a+3;I.push(a,cc,b,b,cc,dd);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('color',new T.Float32BufferAttribute(Cl,3));g.setIndex(I);g.computeVertexNormals();return g;}
function markStrip(grp,mat,s0,s1,dFn,w,ds){const g=stripGeo(s0,s1,ds||1,s=>dFn(s)-w/2,s=>dFn(s)+w/2,.085);g.deleteAttribute('color');const m=new T.Mesh(g,mat);m.renderOrder=2;grp.add(m);return m;}
function dashStrip(grp,mat,s0,s1,dFn,w,on,off){for(let s=s0;s<s1;s+=on+off)markStrip(grp,mat,s,Math.min(s1,s+on),dFn,w,.5);}
// 護欄（白色 W 形鋼板＋支柱），沿 d(s)
function guardRail(list,s0,s1,dFn){const step=2;let prev=null;for(let s=s0;s<=s1+1e-6;s+=step){const p=D.posAt(s,dFn(s)),y=p.y+.06;
  if(prev){const dx=p.x-prev.x,dz=p.z-prev.z,L=Math.hypot(dx,dz),ang=Math.atan2(dx,dz);boxC(list,.05,.32,L+.05,(p.x+prev.x)/2,y+.62,(p.z+prev.z)/2,'#eceeef',ang);boxC(list,.06,.06,L+.05,(p.x+prev.x)/2,y+.8,(p.z+prev.z)/2,'#d9dcde',ang);}
  if(Math.round(s/step)%2===0)boxC(list,.12,.78,.12,p.x,y+.39,p.z,'#cfd3d6');prev={x:p.x,z:p.z};}}
// 門架／懸臂看板（柱：MAT.pole，牌面：MeshBasic＋程式畫的貼圖），在路線座標 s、柱位 dPosts、牌面中心 dC
function gantry(grp,s,dPosts,beam,panels){const p=D.posAt(s,0),F=new T.Matrix4().makeRotationY(p.h).setPosition(p.x,p.y,p.z),parts=[];
 for(const d of dPosts){const g=new T.CylinderGeometry(.16,.2,7.4,10);g.translate(d,3.7,0);g.applyMatrix4(F);parts.push(g);}
 if(beam){const bm=new T.BoxGeometry(Math.abs(beam[1]-beam[0]),.42,.42);bm.translate((beam[0]+beam[1])/2,7.0,0);bm.applyMatrix4(F);parts.push(bm);}
 for(const pn of panels){const bk=new T.BoxGeometry(pn.w+.2,pn.h+.2,.18);bk.translate(pn.d,pn.y,.12);bk.applyMatrix4(F);parts.push(bk);
  const pl=new T.PlaneGeometry(pn.w,pn.h);pl.rotateY(Math.PI);pl.translate(pn.d,pn.y,.02);pl.applyMatrix4(F);grp.add(new T.Mesh(pl,signMat(pn.tex)));}
 grp.add(new T.Mesh(E('mergeGeo')(parts.map(g=>{g=g.toNonIndexed();if(g.attributes.uv)g.deleteAttribute('uv');return g;})),MAT.pole));}
function postSign(grp,s,d,w,h,y,tex,posts){const p=D.posAt(s,0),F=new T.Matrix4().makeRotationY(p.h).setPosition(p.x,p.y,p.z),parts=[];
 for(const dx of posts||[0]){const g=new T.CylinderGeometry(.07,.08,y,8);g.translate(d+dx,y/2,.08);g.applyMatrix4(F);parts.push(g);}
 const bk=new T.BoxGeometry(w+.1,h+.1,.08);bk.translate(d,y+h/2-.2,.06);bk.applyMatrix4(F);parts.push(bk);
 grp.add(new T.Mesh(E('mergeGeo')(parts.map(g=>{g=g.toNonIndexed();if(g.attributes.uv)g.deleteAttribute('uv');return g;})),MAT.pole));
 const pl=new T.PlaneGeometry(w,h);pl.rotateY(Math.PI);pl.translate(d,y+h/2-.2,.005);pl.applyMatrix4(F);grp.add(new T.Mesh(pl,signMat(tex)));}
function hwySetup(){start('hwy','day');const P0=place(918,-1.5);const info={P0};const grp=addG(scene);
 info.carve=hwyCarve();
 // 鋪面：減速車道＋導流帶（到鼻端）＋匝道，路面材質用遊戲的 MAT.road（同一張柏油貼圖、同樣的 uv 比例）
 const road=new T.Mesh(stripGeo(R6.sT0,R6.sEnd,1,s=>rPaved(s).inner,s=>rPaved(s).outer,.07),MAT.road);road.receiveShadow=true;grp.add(road);
 // 邊坡（草地色）：外側、鼻端後的內側
 const grass=new T.MeshLambertMaterial({color:0x7a8a58});
 {const g=stripGeo(R6.sT0+2,R6.sEnd,2,s=>rPaved(s).outer,s=>rPaved(s).outer+1.6,.07);const p=g.attributes.position;for(let i=1;i<p.count;i+=2)p.setY(i,p.getY(i)-.55);g.computeVertexNormals();grp.add(new T.Mesh(g,grass));}
 {const g=stripGeo(R6.sNose,R6.sEnd,2,s=>rPaved(s).inner-1.4,s=>rPaved(s).inner,.07);const p=g.attributes.position;for(let i=0;i<p.count;i+=2)p.setY(i,p.getY(i)-.5);g.computeVertexNormals();grp.add(new T.Mesh(g,grass));}
 // 標線（遊戲標線材質 MAT.mark）
 const mk=MAT.mark.clone();mk.polygonOffset=true;mk.polygonOffsetFactor=-3;mk.polygonOffsetUnits=-3;
 dashStrip(grp,mk,R6.sT0,R6.sSep,()=>3.0,.45,4,4);                                   // 減速車道與本線之間：粗虛線
 markStrip(grp,mk,R6.sSep,R6.sNose+6,()=>3.0,.18);                                    // 本線左側外側線（導流帶旁）
 markStrip(grp,mk,R6.sT0+4,R6.sEnd,s=>rLane(s).lo,.15);                               // 匝道外側線
 markStrip(grp,mk,R6.sSep,R6.sEnd,s=>rLane(s).li,.15);                                // 匝道內側線
 // 導流帶（斜紋，夾在本線外側線與匝道內側線之間）
 for(let s=R6.sSep+3;s<R6.sNose-1;s+=2.2){const a=3.15,b=rLane(s+1.6).li-.12;if(b-a<.3)continue;const q=[[s,a],[s+.45,a],[s+.45+Math.min(1.6,(b-a)),b],[s+Math.min(1.6,(b-a)),b]];
  const P=q.map(([ss,d])=>{const p=D.posAt(ss,d);return[p.x,p.y+.088,p.z];});const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([...P[0],...P[1],...P[2],...P[0],...P[2],...P[3]],3));g.computeVertexNormals();
  const m=new T.Mesh(g,mk);m.material.side=T.DoubleSide;m.renderOrder=2;grp.add(m);}
 // 護欄、鼻端緩衝設施
 const L=[];guardRail(L,R6.sT0+1,R6.sEnd,s=>Math.max(4.35,rPaved(s).outer+.5));guardRail(L,R6.sNose+2.5,R6.sEnd,s=>rPaved(s).inner-.4);guardRail(L,R6.sNose+1,R6.sNose+90,()=>4.35);
 {const s=R6.sNose,d=(3.0+rLane(s).li)/2,p=D.posAt(s,d);const cu=new T.Mesh(new T.BoxGeometry(1.0,.85,2.2),new T.MeshLambertMaterial({map:E('gameStripeTex')()}));cu.position.set(p.x,p.y+.5,p.z);cu.rotation.y=p.h;grp.add(cu);info.nose=d;}
 grp.add(new T.Mesh(mergeC(L),new T.MeshLambertMaterial({vertexColors:true})));
 // 看板：分流點上方懸臂「出口」、鼻端「出口」、分流後左側距離看板、更前面的 2 km 預告門架（開始畫面用）
 const SX=signTexs();
 gantry(grp,942,[rPaved(942).outer+1.4],[rPaved(942).outer+1.4,rLane(942).li-1.2],[{d:(rLane(942).li+rLane(942).lo)/2,y:5.7,w:4.6,h:2.3,tex:SX.exit}]);
 postSign(grp,R6.sNose+1.5,(3.0+rLane(R6.sNose+1.5).li)/2,1.5,1.17,2.3,SX.nose);
 postSign(grp,988,6.4,3.4,2.12,2.9,SX.dist,[-1.2,1.2]);
 gantry(grp,640,[5.2,-4.6],[-4.6,5.2],[{d:1.5,y:5.7,w:4.8,h:2.4,tex:SX.adv}]);
 // 車：左車道 4t 貨車（1.6.1 新模型）擋住、前方右車道一台、遠方左車道一台
 const tk=big('t4');{const p=D.posAt(944,1.5);tk.position.set(p.x,p.y,p.z);tk.rotation.y=p.h;grp.add(tk);}
 for(const[s,d,ty,col]of[[985,-1.5,'prius',0xb9bec4],[1045,1.5,'sienta',0xf2f2f0],[700,1.5,'noah',0x16181b]]){const c=car(ty,col,false);const p=D.posAt(s,d);c.position.set(p.x,p.y,p.z);c.rotation.y=p.h;grp.add(c);}
 st.info.hwy=info;return info;}
function hwyCam(which){if(which==='adv'){place(598,1.5);camLocal([0,3.9,-10.8],[0,1.6,9],62);}
 else if(which==='top'){place(918,-1.5);const P=D.posAt(925,12),Q=D.posAt(935,12);camWorld(new T.Vector3(P.x,P.y+150,P.z),new T.Vector3(Q.x,Q.y,Q.z),55);}
 else{place(918,-1.5);camLocal([.4,4.6,-10.8],[5.2,-.4,20],62);}return {s:D.sim.s,d:D.sim.d};}

/* ---------- 收費站（遊戲現有 [v19] ETC 料金所）：玩家這一道的牌子換成「一般」 ---------- */
function tollSetup(key){const lv=start(key||'okinawa','day');const L=E('L'),G=(L.etc||[])[0];if(!G)return{err:'no etc'};
 place(G.s-15.5,1.5);const p=D.posAt(G.s,0),F=new T.Matrix4().makeRotationY(p.h).setPosition(p.x,p.y,p.z);const grp=addG(scene);
 const pl=new T.PlaneGeometry(1.8,.9);pl.rotateY(Math.PI);pl.translate(1.5,4.95,-5.085);pl.applyMatrix4(F);grp.add(new T.Mesh(pl,signMat(signTexs().ippan)));
 camLocal([0,3.9,-10.6],[0,1.4,8],62);return{s:G.s,lv:lv.key};}

/* ====================================================================================
   玩法 5：渡輪車輛甲板（封閉停車區）
   ==================================================================================== */
function baseFrame(){const car=E('car');car.updateMatrixWorld(true);const P=D.posAt(D.sim.s,D.sim.d);const g=addG(scene);g.position.set(car.position.x,P.y,car.position.z);g.rotation.y=car.rotation.y;g.updateMatrixWorld(true);return g;}
function floorTex(){return canvasTex(512,512,(g,W,H)=>{g.fillStyle='#6d7a74';g.fillRect(0,0,W,H);
 for(let i=0;i<5000;i++){const x=Math.random()*W,y=Math.random()*H,k=Math.random();g.fillStyle=k<.5?'rgba(40,48,45,.10)':'rgba(170,180,175,.08)';g.fillRect(x,y,2+Math.random()*3,2+Math.random()*3);}
 for(let i=0;i<14;i++){g.strokeStyle='rgba(30,34,32,.10)';g.lineWidth=6+Math.random()*10;g.beginPath();const x=Math.random()*W;g.moveTo(x,0);g.bezierCurveTo(x+40,H*.3,x-40,H*.6,x+Math.random()*30,H);g.stroke();}
 for(const[x,y]of[[128,128],[384,128],[128,384],[384,384]]){g.fillStyle='#3d4441';g.beginPath();g.ellipse(x,y,15,9,0,0,7);g.fill();g.strokeStyle='#8f9993';g.lineWidth=3;g.beginPath();g.ellipse(x,y,17,11,0,0,7);g.stroke();}});}
function deckSigns(){return{
 ban:canvasTex(512,256,(g,W,H)=>{g.fillStyle='#f6f6f2';g.fillRect(0,0,W,H);g.strokeStyle='#c8231e';g.lineWidth=10;g.strokeRect(6,6,W-12,H-12);g.textAlign='center';g.textBaseline='middle';
  g.fillStyle='#c8231e';g.font='900 56px '+JP;g.fillText('航行中',W/2,60);g.fillStyle='#1d1d1d';g.font='900 64px '+JP;g.fillText('車両甲板',W/2,134);g.fillStyle='#c8231e';g.font='900 52px '+JP;g.fillText('立入禁止',W/2,204);}),
 zone:(t)=>canvasTex(256,256,(g,W,H)=>{g.fillStyle='#f2c200';g.fillRect(0,0,W,H);g.fillStyle='#1a1a1a';g.textAlign='center';g.textBaseline='middle';g.font='900 150px Arial,sans-serif';g.fillText(t,W/2,H/2+8);}),
 brake:canvasTex(512,192,(g,W,H)=>{g.fillStyle='#1d4f9a';g.fillRect(0,0,W,H);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.font='900 58px '+JP;g.fillText('サイドブレーキ',W/2,64);g.font='700 46px '+JP;g.fillText('確実に！',W/2,138);}),
 up:canvasTex(512,160,(g,W,H)=>{g.fillStyle='#0f6e3a';g.fillRect(0,0,W,H);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.font='900 64px '+JP;g.fillText('↑ 上部車両甲板',W/2,H/2+4);})};}
function deckBuild(){const g=baseFrame();const W=9.6,Z0=-24,Z1=64,H=4.9,HB=4.35,len=Z1-Z0,zc=(Z0+Z1)/2;const L=[];
 // 地板（鋼板塗裝＋繫固孔），標準材質才看得到燈光
 const ft=floorTex();ft.wrapS=ft.wrapT=T.RepeatWrapping;ft.repeat.set(2*W/2.7,len/2.7);
 const fl=new T.Mesh(new T.PlaneGeometry(2*W,len),new T.MeshStandardMaterial({map:ft,roughness:.72,metalness:.18}));fl.rotation.x=-Math.PI/2;fl.position.set(0,.004,zc);fl.receiveShadow=true;g.add(fl);
 // 車道白線、靠牆的黃色走道線
 const wm=new T.MeshStandardMaterial({color:0xe9ece8,roughness:.6,metalness:0});const ym=new T.MeshStandardMaterial({color:0xe2b322,roughness:.6});
 for(const x of[-6.75,-4.05,-1.35,1.35,4.05,6.75]){const m=plane(.12,len,wm,x,.012,zc,0,-Math.PI/2);g.add(m);}
 for(const sx of[1,-1]){g.add(plane(.15,len,ym,sx*8.95,.012,zc,0,-Math.PI/2));for(let z=Z0;z<Z1;z+=1.4){const m=plane(.12,.9,ym,sx*9.2,.013,z,.8*sx,-Math.PI/2);g.add(m);}}
 // 牆：下半綠、上半米白；肋骨、縱材、管線、消防箱
 for(const sx of[1,-1]){const x=sx*W;boxC(L,.2,1.15,len,x,.575,zc,'#46685a');boxC(L,.2,H-1.15,len,x,1.15+(H-1.15)/2,zc,'#d8dad2');
  for(let z=Z0+1.3;z<Z1;z+=2.6){boxC(L,.32,H-.05,.2,x-sx*.16,H/2,z,'#c9ccc4');}
  boxC(L,.36,.14,len,x-sx*.18,1.15,zc,'#b9bdb5');boxC(L,.36,.14,len,x-sx*.18,3.05,zc,'#c4c7bf');
  cylC(L,.07,len,x-sx*.42,3.75,zc,'#7d8a90',10,Math.PI/2);cylC(L,.06,len,x-sx*.42,3.55,zc,'#b23b2e',10,Math.PI/2);
  for(const z of[6,32])boxC(L,.3,.8,.6,x-sx*.25,1.7,z,'#c0302a');}
 // 天花板：鋼板、橫樑（每 2.6 m）、兩道縱樑；右側最外道（坡道）z>28 開口
 boxC(L,2*W-2.55,.12,len,1.275,H,zc,'#8e9498');boxC(L,2.55,.12,28-Z0,-W+1.275,H,(Z0+28)/2,'#8e9498');
 for(let z=Z0+1.3;z<Z1;z+=2.6){if(z>28)boxC(L,2*W-2.55,.55,.26,1.275,H-.275,z,'#a3a8aa');else boxC(L,2*W,.55,.26,0,H-.275,z,'#a3a8aa');}
 for(const x of[-4.05,4.05])boxC(L,.3,.5,len,x,H-.25,zc,'#9ba0a2');
 // 上部甲板（從開口看得到）
 boxC(L,2.7,.12,Z1-28,-W+1.35,H+4.2,(28+Z1)/2,'#6f7579');
 // 盡頭隔艙壁＋門、後方牆
 boxC(L,2*W,H,.3,0,H/2,Z1,'#cfd1c9');boxC(L,1.4,2.2,.1,4.6,1.1,Z1-.2,'#5d7f9a');boxC(L,2*W,H,.3,0,H/2,Z0,'#cfd1c9');
 // 往上部甲板的坡道（右側最外道）：斜板、黃黑緣石、扶手
 {const z0=18,z1=50,ang=Math.atan2(H+.1,z1-z0),Lr=Math.hypot(H+.1,z1-z0);const rp=new T.Mesh(new T.BoxGeometry(2.5,.18,Lr),new T.MeshStandardMaterial({color:0x6c7772,roughness:.75,metalness:.15}));
  rp.position.set(-W+1.3,(H+.1)/2,(z0+z1)/2);rp.rotation.x=-ang;g.add(rp);
  const cb=new T.Mesh(new T.BoxGeometry(.2,.32,Lr),new T.MeshLambertMaterial({map:E('gameStripeTex')()}));cb.position.set(-W+2.62,(H+.1)/2+.2,(z0+z1)/2);cb.rotation.x=-ang;g.add(cb);
  for(let k=0;k<=8;k++){const z=z0+k*(z1-z0)/8,y=(z-z0)*Math.tan(ang);boxC(L,.06,1.0,.06,-W+2.62,y+.6,z,'#e2b322');}
  const hr=new T.Mesh(new T.BoxGeometry(.06,.06,Lr),new T.MeshLambertMaterial({color:0xe2b322}));hr.position.set(-W+2.62,(H+.1)/2+1.1,(z0+z1)/2);hr.rotation.x=-ang;g.add(hr);
  for(let k=0;k<4;k++){const z=z0+4+k*6,y=(z-z0)*Math.tan(ang)+.1;const a=plane(1.4,1.2,new T.MeshBasicMaterial({map:E('gameRoadText')('↑'),transparent:true,depthWrite:false}),-W+1.3,y+.02,z,Math.PI,-Math.PI/2+ang);g.add(a);}}
 const dm=stdC(L,{roughness:.8,metalness:.1});g.add(dm);
 // 燈：橫樑之間的日光燈（自發光）＋點光源（看得到光池）
 const lm=new T.MeshBasicMaterial({color:0xfffbec});const lamps=[];
 for(let z=Z0+2.6;z<Z1-1;z+=2.6)for(const x of[-6.75,-1.35,1.35,6.75]){const m=new T.Mesh(new T.BoxGeometry(.14,.06,1.25),lm);m.position.set(x,HB-.06,z);g.add(m);lamps.push(m);}
 const pls=[];for(let z=-6;z<=52;z+=8.3)for(const x of[-4.05,4.05]){const l=new T.PointLight(0xfff2dc,.62,15,2);l.position.set(x,HB-.25,z);g.add(l);pls.push(l);}
 // 告示
 const SG=deckSigns(),sm2=t=>new T.MeshLambertMaterial({map:t});
 g.add(plane(2.0,1.0,sm2(SG.ban),W-.33,2.35,9.5,-Math.PI/2));g.add(plane(1.8,.68,sm2(SG.brake),-W+.33,2.4,13.5,Math.PI/2));
 g.add(plane(1.0,1.0,sm2(SG.zone('B')),W-.33,2.4,22,-Math.PI/2));g.add(plane(1.0,1.0,sm2(SG.zone('B')),-W+.33,2.4,3,Math.PI/2));
 g.add(plane(2.4,.75,sm2(SG.up),-W+1.3,3.85,17.2,Math.PI));
 return g;}
function deckCars(g){const pc=E('car'),PD=pc.userData.dims,pf=PD.front;const cols=[0xf2f2f0,0xb9bec4,0x16181b,0x2a4f8f,0xeeece6,0x4b4f55,0x9c1c25,0x6c6c56,0xaeb3b8,0x1d3152];
 const types=['prius','sienta','aqua','noah','kei','freed','sed16','suv16','fit','keiht','serena','forester','keitr','alphard'];let k=0;
 const chM=new T.MeshLambertMaterial({color:0xf2c200});const chock=(c,z0,dims)=>{for(const sx of[1,-1])for(const wz of[z0+dims.front-.85+.44,z0-dims.rear+.8-.44]){const m=new T.Mesh(new T.BoxGeometry(.34,.2,.3),chM);m.position.set(c.position.x+sx*(dims.wid/2-.2),.1,wz);g.add(m);}};
 const put=(type,col,x,zRear,ch)=>{const c=car(type,col,true);const d=c.userData.dims;c.position.set(x,0,zRear+d.rear);g.add(c);if(ch)chock(c,c.position.z,d);return zRear+d.len;};
 // 玩家車道：前車停在玩家車頭前 0.9 m
 let z=pf+.9;z=put('prius',0x1d3152,0,z,true)+.45;z=put('sienta',0xf2f2f0,0,z,true)+.45;z=put('kei',0xb9bec4,0,z)+.45;put('noah',0x16181b,0,z);
 // 其他車道
 const lanes=[[2.7,-12.6],[-2.7,-9.8],[5.4,-14.2],[-5.4,-11.4],[8.1,-13.0]];
 for(const[x,z0]of lanes){let zz=z0;for(let i=0;i<9&&zz<56;i++){const ty=types[(k*5+3)%types.length],col=cols[(k*3+1)%cols.length];k++;zz=put(ty,col,x,zz,true)+.4+(k%3)*.12;}}
 // 往上部甲板的坡道上一台車（正在上去）
 {const c=car('aqua',0xaeb3b8,true);const ang=Math.atan2(5.0,32);c.position.set(-8.1,(40-18)*Math.tan(ang)+.08,40);c.rotation.x=-ang;g.add(c);}
 return pf;}
function deckSetup(){clearGroups();const g=deckBuild();const pf=deckCars(g);const wk=worker();putWorld(wk,g,-1.4,0,pf+.35,Math.PI);
 const world=E('world'),sky=E('sky'),hemi=E('hemi'),sun=E('sun');
 st.pre=()=>{world.visible=false;sky.visible=false;scene.background=C3(0x2a2e31);if(scene.fog){scene.fog.color.set(0x3a3f42);scene.fog.density=.0105;}
  hemi.color.set(0xf1ede2);hemi.groundColor.set(0x4f5658);hemi.intensity=.46;sun.intensity=.2;sun.color.set(0xfff6e6);};
 camLocal([0,3.0,-7.2],[-.35,1.15,8],62);return{pf};}

/* ====================================================================================
   玩法 5：港口排隊＋船艏開口（船身＝參數化圓角盒，船首收尖；窗列、船名原創）
   ==================================================================================== */
function rrShape(x0,x1,y0,y1,r){const s=new T.Shape();s.moveTo(x0+r,y0);s.lineTo(x1-r,y0);s.quadraticCurveTo(x1,y0,x1,y0+r);s.lineTo(x1,y1-r);s.quadraticCurveTo(x1,y1,x1-r,y1);
 s.lineTo(x0+r,y1);s.quadraticCurveTo(x0,y1,x0,y1-r);s.lineTo(x0,y0+r);s.quadraticCurveTo(x0,y0,x0+r,y0);return s;}
const SHIP={L:168,B:26,Lb:36,yK:-6,yD:13,yCar:3.3,cut:12};
function hullHW(z){const t=(SHIP.L-z)/SHIP.Lb;if(t>=1)return 1;const tt=Math.max(0,t);return .05+.95*Math.sqrt(1-(1-tt)*(1-tt));}
function shipTex(){return{
 win:(()=>{const t=canvasTex(128,256,(g,W,H)=>{g.fillStyle='#f3f4f1';g.fillRect(0,0,W,H);g.fillStyle='#c9ccc8';g.fillRect(0,H-6,W,6);
  const gr=g.createLinearGradient(0,96,0,176);gr.addColorStop(0,'#3a4c5e');gr.addColorStop(1,'#17212c');g.fillStyle=gr;g.fillRect(18,92,92,78);g.fillStyle='rgba(255,255,255,.18)';g.fillRect(22,96,40,10);});
  t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(.5,.25);return t;})(),
 name:canvasTex(1024,256,(g,W,H)=>{g.clearRect(0,0,W,H);g.fillStyle='#1f3a68';g.textAlign='left';g.textBaseline='middle';g.font='900 150px '+JP;g.fillText('ほしなぎ北斗',10,100);g.font='800 62px Arial,sans-serif';g.fillText('HOSHINAGI HOKUTO',18,212);}),
 co:canvasTex(1024,192,(g,W,H)=>{g.clearRect(0,0,W,H);g.fillStyle='#2c6db4';g.textAlign='left';g.textBaseline='middle';g.font='900 140px '+JP;g.fillText('ほしなぎフェリー',10,98);}),
 mark:canvasTex(256,256,(g,W,H)=>{g.fillStyle='#2c6db4';g.fillRect(0,0,W,H);g.fillStyle='#fff';g.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?34:80;g.lineTo(128+Math.cos(a)*r,104+Math.sin(a)*r);}g.closePath();g.fill();
  g.strokeStyle='#fff';g.lineWidth=12;for(const y of[190,222]){g.beginPath();g.moveTo(28,y);g.bezierCurveTo(80,y-26,120,y+26,170,y);g.bezierCurveTo(200,y-14,215,y-10,228,y);g.stroke();}}),
 rib:(()=>{const t=canvasTex(64,64,(g,W,H)=>{g.fillStyle='#6a6f72';g.fillRect(0,0,W,H);g.fillStyle='#4c5154';g.fillRect(0,0,W,12);g.fillStyle='#7d8386';g.fillRect(0,12,W,4);});t.wrapS=t.wrapT=T.RepeatWrapping;return t;})()};}
function shipBuild(){const S=SHIP,L=S.L,grp=new T.Group(),TX2=shipTex();
 // 船身：圓角矩形斷面（寬 26、龍骨 −6 到主甲板 13，圓角 4）沿 z 擠出 → 船首 36 m 收尖（平面呈橢圓弧）
 const hs=new T.Shape(),x0=-S.B/2,x1=S.B/2,y0=S.yK,y1=S.yD,r=4,YS=[.6,1.3,3.3,6.2,7.5,7.9,8.3];
 hs.moveTo(x0+r,y0);hs.lineTo(x1-r,y0);hs.quadraticCurveTo(x1,y0,x1,y0+r);for(const y of YS)hs.lineTo(x1,y);hs.lineTo(x1,y1-r);hs.quadraticCurveTo(x1,y1,x1-r,y1);
 hs.lineTo(x0+r,y1);hs.quadraticCurveTo(x0,y1,x0,y1-r);for(const y of YS.slice().reverse())hs.lineTo(x0,y);hs.lineTo(x0,y0+r);hs.quadraticCurveTo(x0,y0,x0+r,y0);
 const hg=new T.ExtrudeGeometry(hs,{depth:L,steps:56,curveSegments:6,bevelEnabled:false});
 const P=hg.attributes.position;for(let i=0;i<P.count;i++){P.setX(i,P.getX(i)*hullHW(P.getZ(i)));}hg.deleteAttribute('normal');hg.computeVertexNormals();
 // 顏色：水線下深藍、紅色水線帶、白色船身、往船首上揚的藍色飾帶
 const col=new Float32Array(P.count*3),cN=C3('#1d3354').convertSRGBToLinear(),cR=C3('#b8332e').convertSRGBToLinear(),cW=C3('#f2f3f0').convertSRGBToLinear(),cB=C3('#2c6db4').convertSRGBToLinear();
 for(let t=0;t<P.count/3;t++){const y=(P.getY(t*3)+P.getY(t*3+1)+P.getY(t*3+2))/3;const c=y<.6?cN:y<1.3?cR:(y>6.2&&y<7.5)?cB:(y>7.9&&y<8.3)?cB:cW;for(let k=0;k<3;k++){const i=t*3+k;col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b;}}
 hg.setAttribute('color',new T.BufferAttribute(col,3));
 // 船首開口：z>L−12 且在車輛甲板以上的部分 → 拆出來當成艏門（往上掀 70°）
 const keep=[],vis=[],ck=[],cv=[],nk=[],nv=[],N=hg.attributes.normal,zc=L-S.cut;
 for(let t=0;t<P.count/3;t++){let cz=0,cy=0;for(let k=0;k<3;k++){cz+=P.getZ(t*3+k)/3;cy+=P.getY(t*3+k)/3;}const to=(cz>zc+.01&&cy>S.yCar)?[vis,cv,nv]:[keep,ck,nk];
  for(let k=0;k<3;k++){const i=t*3+k;to[0].push(P.getX(i),P.getY(i),P.getZ(i));to[1].push(col[i*3],col[i*3+1],col[i*3+2]);to[2].push(N.getX(i),N.getY(i),N.getZ(i));}}
 const mk=(p,c,n)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));return g;};
 const hm=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});const hull=new T.Mesh(mk(keep,ck,nk),hm);hull.castShadow=true;grp.add(hull);
 const vg=mk(vis,cv,nv);vg.translate(0,-S.yD,-zc);vg.rotateX(-1.42);vg.translate(0,S.yD,zc);grp.add(new T.Mesh(vg,new T.MeshLambertMaterial({vertexColors:true,side:T.FrontSide})));grp.add(new T.Mesh(vg,new T.MeshLambertMaterial({color:0x4e5458,side:T.BackSide})));
 // 開口處的隔艙壁（留出 7.2×5.3 m 的車輛出入口）＋船首下半部的甲板蓋
 {const w=S.B/2*hullHW(zc),r=4*hullHW(zc),y1=S.yD,y0=S.yCar,dw=3.6,dh=y0+5.3;const s=new T.Shape();s.moveTo(-w,y0);s.lineTo(-w,y1-4);s.quadraticCurveTo(-w,y1,-w+r,y1);s.lineTo(w-r,y1);s.quadraticCurveTo(w,y1,w,y1-4);s.lineTo(w,y0);
  s.lineTo(dw,y0);s.lineTo(dw,dh);s.lineTo(-dw,dh);s.lineTo(-dw,y0);s.closePath();const g=new T.ShapeGeometry(s);g.translate(0,0,zc);grp.add(new T.Mesh(g,new T.MeshLambertMaterial({color:0xd9dcd9,side:T.DoubleSide})));
  {const sm=new T.MeshLambertMaterial({map:E('gameStripeTex')()});for(const[w,h,x,y]of[[2*dw+.8,.4,0,dh+.2],[.4,dh-y0,-dw-.2,(y0+dh)/2],[.4,dh-y0,dw+.2,(y0+dh)/2]]){const b=new T.Mesh(new T.BoxGeometry(w,h,.12),sm);b.position.set(x,y,zc+.08);grp.add(b);}
   for(const x of[-2.4,0,2.4]){const l=new T.Mesh(new T.BoxGeometry(1.2,.25,.15),new T.MeshBasicMaterial({color:0xfff3d6}));l.position.set(x,dh+.75,zc+.1);grp.add(l);}}
  const Pd=[];for(let z=zc;z<L-.01;z+=1.5){const a=S.B/2*hullHW(z),b=S.B/2*hullHW(Math.min(L,z+1.5));Pd.push(-a,y0,z, a,y0,z, b,y0,z+1.5, -a,y0,z, b,y0,z+1.5, -b,y0,z+1.5);}
  const gd=new T.BufferGeometry();gd.setAttribute('position',new T.Float32BufferAttribute(Pd,3));gd.computeVertexNormals();grp.add(new T.Mesh(gd,new T.MeshLambertMaterial({color:0x5b6064,side:T.DoubleSide})));
  // 船內車輛甲板（從開口看進去：暗色、幾條燈）
  const inner=new T.Mesh(new T.BoxGeometry(2*dw,5.3,34),new T.MeshLambertMaterial({color:0x3a3f43,side:T.BackSide}));inner.position.set(0,y0+2.65,zc-17);grp.add(inner);
  for(let z=zc-3;z>zc-33;z-=4.2)for(const x of[-1.8,1.8]){const m=new T.Mesh(new T.BoxGeometry(.16,.05,1.3),new T.MeshBasicMaterial({color:0xfff6dc}));m.position.set(x,y0+5.2,z);grp.add(m);}
  // 艏門液壓臂
  for(const x of[-5,5]){const a=new T.Vector3(x,S.yD,zc-1.5),b=new T.Vector3(x,S.yD+7.6,zc+4.2),m=new T.Mesh(new T.CylinderGeometry(.22,.22,a.distanceTo(b),8),new T.MeshLambertMaterial({color:0xc9cdd0}));m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.clone().sub(a).normalize());grp.add(m);}
  // 艏跳板：從出入口（y 3.3）往前放到岸壁（y 2.5），橫條防滑、黃色欄杆
  const z0=zc,z1=L+5.5,Lr=Math.hypot(z1-z0,.8),ang=Math.atan2(.8,z1-z0);TX2.rib.repeat.set(1,Lr/.5);
  const rp=new T.Mesh(new T.BoxGeometry(2*dw-.2,.3,Lr),[new T.MeshLambertMaterial({color:0x55595c}),new T.MeshLambertMaterial({color:0x55595c}),new T.MeshLambertMaterial({map:TX2.rib}),new T.MeshLambertMaterial({color:0x55595c}),new T.MeshLambertMaterial({color:0x55595c}),new T.MeshLambertMaterial({color:0x55595c})]);
  rp.position.set(0,(y0+2.5)/2-.12,(z0+z1)/2);rp.rotation.x=ang;grp.add(rp);
  for(const x of[-dw+.15,dw-.15]){const hr=new T.Mesh(new T.BoxGeometry(.09,.09,Lr),new T.MeshLambertMaterial({color:0xe2b322}));hr.position.set(x,(y0+2.5)/2+1.0,(z0+z1)/2);hr.rotation.x=ang;grp.add(hr);
   for(let k=0;k<=6;k++){const z=z0+k*(z1-z0)/6,y=y0-(z-z0)*Math.tan(ang);const p=new T.Mesh(new T.BoxGeometry(.07,1.05,.07),new T.MeshLambertMaterial({color:0xe2b322}));p.position.set(x,y+.5,z);grp.add(p);}}}
 // 上部構造：側面輪廓（船尾 → 前面斜面）沿船寬擠出；側面 uv＝公尺 → 窗列貼圖重複
 {const s=new T.Shape(),y0=S.yD,zf=L-30;s.moveTo(18,y0);s.lineTo(zf,y0);s.lineTo(zf-1.2,y0+4);s.lineTo(zf-2.6,y0+8);s.lineTo(zf-4.4,y0+12.4);s.lineTo(28,y0+12.4);s.lineTo(28,y0+8);s.lineTo(18,y0+8);s.closePath();
  const g=new T.ExtrudeGeometry(s,{depth:S.B-1.4,bevelEnabled:false,curveSegments:2});g.rotateY(-Math.PI/2);g.translate(S.B/2-.7,0,0);
  const sm=[new T.MeshLambertMaterial({map:TX2.win}),new T.MeshLambertMaterial({color:0xf1f2ef})];grp.add(new T.Mesh(g,sm));
  // 船橋窗（前面最上層）、甲板欄杆線
  const bw=new T.Mesh(new T.PlaneGeometry(S.B-2.4,1.5),new T.MeshLambertMaterial({color:0x1b2733}));bw.position.set(0,y0+10.9,zf-3.68);bw.rotation.x=-.42;grp.add(bw);
  const fw=new T.Mesh(new T.PlaneGeometry(S.B-3,1.1),new T.MeshLambertMaterial({color:0x26323e}));fw.position.set(0,y0+6.2,zf-1.9);fw.rotation.x=-.34;grp.add(fw);
  const fw2=new T.Mesh(new T.PlaneGeometry(S.B-3,1.1),new T.MeshLambertMaterial({color:0x26323e}));fw2.position.set(0,y0+2.3,zf-.58);fw2.rotation.x=-.3;grp.add(fw2);
  // 煙囪（藍色＋原創星形浪花標誌）、桅杆、救生艇
  const fn=new T.Mesh(new T.BoxGeometry(5,7,8),[new T.MeshLambertMaterial({map:TX2.mark}),new T.MeshLambertMaterial({map:TX2.mark}),new T.MeshLambertMaterial({color:0x1f3a68}),new T.MeshLambertMaterial({color:0x2c6db4}),new T.MeshLambertMaterial({color:0x2c6db4}),new T.MeshLambertMaterial({color:0x2c6db4})]);
  fn.position.set(0,y0+12.4+3.5,40);grp.add(fn);
  const ms=new T.Mesh(new T.CylinderGeometry(.18,.25,7,8),new T.MeshLambertMaterial({color:0xe9eae6}));ms.position.set(0,y0+12.4+3.5,zf-10);grp.add(ms);
  }
 // 船名、公司名（貼在看得到的那一側，平直段）
 const nmL=new T.MeshLambertMaterial({map:TX2.name,transparent:true,depthWrite:false}),coL=new T.MeshLambertMaterial({map:TX2.co,transparent:true,depthWrite:false});
 for(const sx of[1,-1]){const n=plane(19,4.75,nmL,sx*(S.B/2+.06),9.6,L-S.Lb-10.5,sx>0?Math.PI/2:-Math.PI/2);grp.add(n);
  const c=plane(30,5.6,coL,sx*(S.B/2+.06),10.6,L-S.Lb-58,sx>0?Math.PI/2:-Math.PI/2);grp.add(c);}
 return grp;}
function portBuild(){const g=baseFrame(),Zq=58;const L=[];
 // 岸壁柏油（遊戲路面材質）＋岸壁邊緣（黃黑）、繫船柱、防舷材、岸壁立面
 {const W=140,z0=-60,z1=Zq;const P=[],U=[],Cc=[],I=[];const c=E('SURF').dry.c;const nx=28,nz=24;for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=-W/2+W*i/nx,z=z0+(z1-z0)*j/nz;P.push(x,.0,z);U.push(x/4,z/4);const k=.92+.08*Math.sin(i*1.7+j*2.3);Cc.push(c[0]*k,c[1]*k,c[2]*k);}
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+1,cc=a+nx+1,d=cc+1;I.push(a,cc,b,b,cc,d);}
  const ge=new T.BufferGeometry();ge.setAttribute('position',new T.Float32BufferAttribute(P,3));ge.setAttribute('uv',new T.Float32BufferAttribute(U,2));ge.setAttribute('color',new T.Float32BufferAttribute(Cc,3));ge.setIndex(I);ge.computeVertexNormals();
  const m=new T.Mesh(ge,MAT.road);m.receiveShadow=true;g.add(m);}
 boxC(L,140,2.8,.6,0,-1.4,Zq+.3,'#a9aca8');const ed=new T.Mesh(new T.BoxGeometry(140,.22,.5),new T.MeshLambertMaterial({map:E('gameStripeTex')()}));ed.position.set(0,.11,Zq-.1);g.add(ed);
 for(let x=-60;x<=60;x+=12){if(Math.abs(x)<9)continue;cylC(L,.28,.55,x,.3,Zq-.6,'#2b2e31',10);cylC(L,.42,.12,x,.62,Zq-.6,'#2b2e31',12);boxC(L,1.4,1.2,.5,x+5,-1.2,Zq+.62,'#1d1f21');}
 // 水面（反射環境貼圖）
 {const w=new T.Mesh(new T.PlaneGeometry(900,700),new T.MeshStandardMaterial({color:0x2d6075,roughness:.18,metalness:.25,envMap:E('ENV'),envMapIntensity:.9}));w.rotation.x=-Math.PI/2;w.position.set(0,-2.6,Zq+350);g.add(w);}
 // 待機車道：白線、地上大號碼、車道看板、停止線
 const mk=MAT.mark;const lanes=[[6,'2'],[3,'3'],[0,'4'],[-3,'5'],[-6,'6']];
 for(const x of[-7.5,-4.5,-1.5,1.5,4.5,7.5]){g.add(plane(.15,72,mk,x,.03,-6,0,-Math.PI/2));}
 g.add(plane(15,.45,mk,0,.031,30.3,0,-Math.PI/2));
 const ttex=t=>new T.MeshBasicMaterial({map:E('gameRoadText')(t),transparent:true,depthWrite:false});
 for(const[x,t]of lanes){const m=plane(2.4,2.6,ttex(t),x,.035,26.4,Math.PI,-Math.PI/2);m.renderOrder=3;g.add(m);
  const bt=canvasTex(256,256,(c,W,H)=>{c.fillStyle='#1d4f9a';c.fillRect(0,0,W,H);c.strokeStyle='#fff';c.lineWidth=10;c.strokeRect(8,8,W-16,H-16);c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.font='900 150px Arial,sans-serif';c.fillText(t,W/2,H/2+18);c.font='700 40px '+JP;c.fillText('待機',W/2,46);});
  cylC(L,.06,3.0,x-1.2,1.5,31.2,'#8d949b',8);g.add(plane(.9,.9,new T.MeshLambertMaterial({map:bt}),x-1.2,3.2,31.15,Math.PI));}
 // 照明柱、候船樓（原創名稱）
 for(const[x,z]of[[-12,4],[12,4],[-12,40],[12,40]]){cylC(L,.15,12,x,6,z,'#8d949b',8);boxC(L,1.6,.25,.5,x,12,z,'#5c6166');}
 boxC(L,34,9,16,34,4.5,22,'#e9ebe8');boxC(L,34.2,2.2,16.2,34,6.2,22,'#36505f');
 {const t=canvasTex(1024,160,(c,W,H)=>{c.fillStyle='#ffffff';c.fillRect(0,0,W,H);c.fillStyle='#2c6db4';c.textAlign='center';c.textBaseline='middle';c.font='900 96px '+JP;c.fillText('フェリーのりば',W/2,H/2+6);});g.add(plane(14,2.2,new T.MeshLambertMaterial({map:t}),16.85,8.0,22,-Math.PI/2));}
 g.add(stdC(L,{roughness:.8}));
 // 船：船首朝岸壁、往左後方斜 25°（看得到船首開口和一側的窗列、船名）
 const ship=shipBuild(),a=25*Math.PI/180,u=new T.Vector3(Math.sin(a),0,Math.cos(a)),B=new T.Vector3(-6.5,-2.5,Zq+.6);ship.rotation.y=Math.PI+a;ship.position.copy(B).addScaledVector(u,SHIP.L);
 g.add(ship);return{g,Zq};}
function portCars(g){const pc=E('car'),pf=pc.userData.dims.front;const put=(o,x,zRear,len)=>{const d=o.userData.dims;const L=d?d.len:len,r=d?d.rear:len/2;o.position.set(x,0,zRear+r);g.add(o);return zRear+L;};
 let z=pf+2.2;z=put(car0('sienta',0xf2f2f0),0,z)+2.0;z=put(car0('kei',0x9c1c25),0,z)+2.0;z=put(car0('suv16',0x4b4f55),0,z)+2.2;
 {const t=big('t10');put(t,3,6.0,t.userData.len||8.8);put(car0('freed',0x2a4f8f),3,17.6);put(car0('prius',0xb9bec4),3,-1.2);}
 {const b=big('coach');put(b,-3,4.5,b.userData.len||10.8);put(car0('noah',0x16181b),-3,17.4);put(car0('aqua',0xeeece6),-3,-2.0);}
 {let zz=-8;for(const[ty,c]of[['camper',0xeeece6],['fit',0x6c6c56],['sed16',0x1d3152],['keiht',0xf2f2f0]]){zz=put(car0(ty,c),6,zz)+1.8;}}
 {let zz=-6;for(const[ty,c]of[['forester',0x2a4f8f],['serena',0xf2f2f0],['hiace',0xb9bec4],['cpe16',0x9c1c25]]){zz=put(car0(ty,c),-6,zz)+1.8;}}
 return pf;}
function car0(t,c){return car(t,c,true);}
function portSetup(){clearGroups();const {g,Zq}=portBuild();const pf=portCars(g);const wk=worker();putWorld(wk,g,-1.42,0,pf+4.6,Math.PI);
 const world=E('world'),sky=E('sky');st.pre=()=>{world.visible=false;sky.visible=true;};
 camLocal([.4,4.3,-11.6],[.6,4.4,30],62);return{Zq};}

/* ---------- 工作人員擺姿勢（1.6.1 人形的頂點：上臂 aKind 1、前臂＋手＋指揮棒 aKind 5；繞肩、肘轉；指揮棒順著前臂） ---------- */
const POSES={rest:{L:[0,0,0,0],R:[0,0,0,0],w:0},
 stop:{L:[165,8,0,52],R:[165,8,0,52],w:105},      // 止まれ：雙手舉高、指揮棒在頭上交叉
 come:{L:[22,72,98,0],R:[22,72,98,0],w:105},      // こちらへ：雙手在前面往自己招
 right:{L:[90,4,6,0],R:[8,10,10,0],w:105},        // 右へ（駕駛的右＝誘導員的左手）
 left:{L:[8,10,10,0],R:[90,4,6,0],w:105},         // 左へ（拿指揮棒的右手往外指）
 slow:{L:[42,48,12,0],R:[42,48,12,0],w:105}};     // ゆっくり：雙手斜前下方、手掌往下壓
function wkGeos(){const V=E('V23C'),out=[];for(const k in V.types){if(k.startsWith('worker@pp')){const T2=V.types[k];for(const im of[T2.near])if(im&&out.indexOf(im.geometry)<0)out.push(im.geometry);}}return out;}
function pose(name){const P=POSES[name]||POSES.rest,gs=wkGeos(),R=d=>d*Math.PI/180;let n=0;
 const mR=(ab,fl,sx)=>new T.Matrix4().makeRotationFromEuler(new T.Euler(-R(fl),0,sx*R(ab),'ZXY'));
 for(const g of gs){const pos=g.attributes.position,nor=g.attributes.normal,K=g.attributes.aKind,Lm=g.attributes.aLimb,Sl=g.attributes.aSlot,Co=g.attributes.color;
  if(!g.userData.s17rest)g.userData.s17rest={p:Float32Array.from(pos.array),n:Float32Array.from(nor.array)};const RP=g.userData.s17rest.p,RN=g.userData.s17rest.n;
  const v=new T.Vector3(),nn=new T.Vector3();
  for(let i=0;i<pos.count;i++){const k=K.getX(i),lx=Lm.getX(i);const arm=(k>.5&&k<1.5&&lx>1.2),fore=(k>4.5&&k<5.5);
   v.set(RP[i*3],RP[i*3+1],RP[i*3+2]);nn.set(RN[i*3],RN[i*3+1],RN[i*3+2]);
   if(!arm&&!fore){pos.setXYZ(i,v.x,v.y,v.z);nor.setXYZ(i,nn.x,nn.y,nn.z);continue;}
   const sx=v.x>=0?1:-1,A=sx>0?P.L:P.R,S0=new T.Vector3(sx*.193,1.41,0),E0=new T.Vector3(sx*.224,1.105,0),H0=new T.Vector3(sx*.212,.845,.012);
   const Ms=mR(A[0],A[1],sx),Me=mR(A[3],A[2],sx);let Mt=new T.Matrix4();
   if(fore){const sl=Sl.getX(i),r=Co.getX(i),gg=Co.getY(i),b=Co.getZ(i);const baton=sl<.5&&((r>.5&&gg<.2)||(r<.06&&gg<.06&&b<.06&&v.z>-.02));
    if(baton&&P.w){const Mw=new T.Matrix4().makeRotationX(R(P.w));v.sub(H0).applyMatrix4(Mw).add(H0);nn.applyMatrix4(Mw);}
    v.sub(E0).applyMatrix4(Me).add(E0);nn.applyMatrix4(Me);}
   v.sub(S0).applyMatrix4(Ms).add(S0);nn.applyMatrix4(Ms).normalize();pos.setXYZ(i,v.x,v.y,v.z);nor.setXYZ(i,nn.x,nn.y,nn.z);n++;}
  pos.needsUpdate=true;nor.needsUpdate=true;}
 return{geos:gs.length,n};}
/* ---------- 手勢小圖：同一個工作人員在淺色背景前（攝影棚） ---------- */
function studioSetup(){clearGroups();const car=E('car');car.updateMatrixWorld(true);const g=addG(scene);g.position.copy(car.position);g.position.y=D.posAt(D.sim.s,D.sim.d).y;g.rotation.y=car.rotation.y;g.updateMatrixWorld(true);
 const fl=new T.Mesh(new T.CircleGeometry(14,48),new T.MeshLambertMaterial({color:0xbfc5ca}));fl.rotation.x=-Math.PI/2;fl.position.set(0,.01,0);fl.receiveShadow=true;g.add(fl);
 const wk=worker();putWorld(wk,g,0,0,0,Math.PI);
 const world=E('world'),sky=E('sky'),hemi=E('hemi'),sun=E('sun');const keepVis=[];
 st.pre=()=>{world.visible=false;sky.visible=false;car.visible=false;for(const o of st.groups)if(o!==g)o.visible=false;scene.background=C3(0xeef1f4);if(scene.fog){scene.fog.density=.00001;}
  hemi.color.set(0xffffff);hemi.groundColor.set(0x8a8f94);hemi.intensity=.95;sun.intensity=.5;};
 const P=new T.Vector3(0,1.32,-5.4),Tg=new T.Vector3(0,1.32,0);g.localToWorld(P);g.localToWorld(Tg);camWorld(P,Tg,30);return{};}
function info(){const car=E('car');return{car:car.userData.type,dims:car.userData.dims,lights:scene.children.filter(o=>o.isLight).length,info:st.info,wk:wkGeos().length,
 types:Object.keys(E('V23C').types).filter(k=>k.includes('worker')),pr:renderer.getPixelRatio(),size:[renderer.domElement.width,renderer.domElement.height]};}
return{hideUI,hwySetup,hwyCam,tollSetup,deckSetup,portSetup,studioSetup,pose,info,st};})();
