// [1.6.1-NCB] 新車棚拍：遊戲本身的車模型管線（buildCarGen → makeCar → 高畫質玩家車零件），前 3/4、後 3/4、側面（正交，含尺寸）、車色；量三角形與碰撞框
// 用法（repo 根目錄，先 python3 app/mkapp.py）：flock /home/claude/wk/chromium.lock timeout 880 node tools/ncb161/render.js [車,…]  → tools/work/ncb161/raw/
const {open}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const OUT=path.join(env.WORK,'ncb161','raw');fs.mkdirSync(OUT,{recursive:true});
const CARS=(process.argv[2]||'sed16,suv16,cpe16').split(','),COLS=process.env.COLS==='1';
const save=(name,url)=>fs.writeFileSync(path.join(OUT,name+'.png'),Buffer.from(url.split(',')[1],'base64'));
(async()=>{const {br,pg,errs}=await open(600,400,1,{init:`localStorage.setItem('snowdojo.settings','{"agreed":"2026-10-21.1","holdPref":"landscape","season":"winter","tires":"stud","quality":"high","hq":"ultra","car":"yaris","carColor":"silver"}');localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');`});
 try{const info=await pg.evaluate(([CARS,COLS])=>{const E=window.__ev;const X=window.__dojo.ncb161;
   const {makeCar,HQC,CAR_COLORS}=E('({makeCar,HQC,CAR_COLORS})');const hexOf=k=>CAR_COLORS.find(c=>c.k===k).hex;
   const mk=(type,hex)=>{HQC.player=true;try{return makeCar(hex,false,type);}finally{HQC.player=false;}};
   const tri=g=>{let t=0,m=0;g.traverse(o=>{if(o.isMesh&&o.geometry&&o.renderOrder!==-1){const gg=o.geometry;t+=(gg.index?gg.index.count:gg.attributes.position.count)/3;m++;}});return{tri:Math.round(t),mesh:m};};
   const W=1400,H=860,cv=document.createElement('canvas');cv.width=W;cv.height=H;
   const r=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:true,preserveDrawingBuffer:true});r.setPixelRatio(1);r.setSize(W,H,false);r.setClearColor(0,0);
   const gr=E('renderer');r.outputEncoding=gr.outputEncoding;r.toneMapping=gr.toneMapping;r.toneMappingExposure=gr.toneMappingExposure;
   const sc=new THREE.Scene();sc.add(new THREE.HemisphereLight(0xf2f6ff,0x4a4640,.6));
   const key=new THREE.DirectionalLight(0xffffff,.75);key.position.set(5,9,7);sc.add(key);const fill=new THREE.DirectionalLight(0xdfe8ff,.35);fill.position.set(-7,4,-3);sc.add(fill);
   const rim=new THREE.DirectionalLight(0xffffff,.25);rim.position.set(0,5,-9);sc.add(rim);sc.add(new THREE.AmbientLight(0xffffff,.1));
   const shc=document.createElement('canvas');shc.width=shc.height=128;{const x=shc.getContext('2d'),g2=x.createRadialGradient(64,64,0,64,64,64);g2.addColorStop(0,'rgba(0,0,0,.6)');g2.addColorStop(.6,'rgba(0,0,0,.3)');g2.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g2;x.fillRect(0,0,128,128);}
   const shMat=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(shc),transparent:true,depthWrite:false});HQC.uSlush.value=0;
   const prep=(g)=>{g.updateMatrixWorld(true);const D=g.userData.dims,zr=D.rear<0?D.rear:-D.rear;
    for(const o of g.children)if(o.isMesh&&o.geometry.attributes.dt){o.geometry=o.geometry.clone();o.geometry.attributes.dt.array.fill(0);}
    g.traverse(o=>{if(o.isMesh&&o.material&&!Array.isArray(o.material)&&o.material.transparent&&o.material!==shMat){o.material=o.material.clone();o.material.transparent=false;o.material.opacity=1;}});
    for(const o of[...g.children])if(o.isMesh&&o.renderOrder===1&&o.geometry&&o.geometry.type==='PlaneGeometry')g.remove(o);
    const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),shMat);m.rotation.x=-Math.PI/2;m.scale.set(D.wid*1.4,D.len*1.15,1);m.position.set(0,.005,(D.front+zr)/2);m.renderOrder=-1;g.add(m);
    const bb=new THREE.Box3();g.traverse(o=>{if(o.isMesh&&o.renderOrder!==-1){o.geometry.computeBoundingBox();bb.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld));}});return bb;};
   const cam=new THREE.PerspectiveCamera(22,W/H,.3,200);
   const shoot=(g,bb,az,el,fit,w,h)=>{r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();const c=bb.getCenter(new THREE.Vector3());let dist=12,ty=c.y;
    const cs=[];for(const x of[bb.min.x,bb.max.x])for(const y of[bb.min.y,bb.max.y])for(const z of[bb.min.z,bb.max.z])cs.push(new THREE.Vector3(x,y,z));
    for(let it=0;it<50;it++){cam.position.set(c.x+dist*Math.sin(az)*Math.cos(el),ty+dist*Math.sin(el),c.z+dist*Math.cos(az)*Math.cos(el));cam.lookAt(c.x,ty,c.z);cam.updateMatrixWorld();
     let x0=1,x1=-1,y0=1,y1=-1;for(const v of cs){const p=v.clone().project(cam);x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);y0=Math.min(y0,p.y);y1=Math.max(y1,p.y);}
     const e=Math.max((x1-x0)/2,(y1-y0)/2);dist*=1+(e/fit-1)*.7;ty+=((y0+y1)/2)*.3*(bb.max.y-bb.min.y);}
    r.render(sc,cam);return cv.toDataURL('image/png');};
   const MAIN={sed16:'n16_navy',suv16:'n16_olive',cpe16:'n16_orange'};const out={shots:{},tri:{},box:{}};
   for(const t of CARS){const g=mk(t,hexOf(MAIN[t]));const bb=prep(g);sc.add(g);out.tri[t]=tri(g);
    // 模型外形（車身實體：去掉影子、半透明的光、後照鏡那一段）跟碰撞框比
    {let zF=-9,zR=9,xM=0,xMir=0,yM=0;const inv=new THREE.Matrix4().copy(g.matrixWorld).invert(),M=new THREE.Matrix4(),v=new THREE.Vector3(),S=X.SPECS[t];
     g.traverse(q=>{if(!q.isMesh||q.renderOrder===-1||!q.geometry)return;const mt=[].concat(q.material||[]);if(mt.some(m=>m&&(m.blending!=null&&m.blending!==1)))return;
      M.multiplyMatrices(inv,q.matrixWorld);const a=q.geometry.attributes.position;for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(M);if(v.y<.05)continue;zF=Math.max(zF,v.z);zR=Math.min(zR,v.z);yM=Math.max(yM,v.y);
       if(Math.abs(v.z-S.mir)<.2&&v.y>S.belt(S.mir)-.05)xMir=Math.max(xMir,Math.abs(v.x));else xM=Math.max(xM,Math.abs(v.x));}});
     const B=X.NCB_BOX[t],D=g.userData.dims;out.box[t]={zF:+zF.toFixed(3),zR:+(-zR).toFixed(3),xM:+xM.toFixed(3),xMir:+xMir.toFixed(3),yM:+yM.toFixed(3),boxF:B[0],boxR:B[1],hw:D.wid/2,len:D.len,h:D.height};}
    out.shots[t+'_f34']=shoot(g,bb,Math.PI*.27,.12,.9,2000,1150);out.shots[t+'_r34']=shoot(g,bb,Math.PI*.75,.15,.9,2000,1150);out.shots[t+'_side']=shoot(g,bb,Math.PI*.5,.02,.92,2000,900);
    if(COLS)for(const k of X.PAL[t]){const g2=mk(t,hexOf(k));const b2=prep(g2);sc.remove(g);sc.add(g2);out.shots[t+'_col_'+k]=shoot(g2,b2,Math.PI*.27,.13,.9,900,540);sc.remove(g2);sc.add(g);}
    sc.remove(g);}
   for(const t of['prius','forester','alphard','rs15','ev15','yaris']){const g=mk(t,0xaeb3b8);out.tri[t]=tri(g);}
   r.dispose();return out;},[CARS,COLS]);
  for(const k in info.shots)save(k,info.shots[k]);fs.writeFileSync(path.join(OUT,'info.json'),JSON.stringify({tri:info.tri,box:info.box},null,1));
  console.log('tri',JSON.stringify(info.tri));console.log('box',JSON.stringify(info.box));
 }finally{console.log('errs',JSON.stringify(errs.slice(0,10)));await br.close();}})();
