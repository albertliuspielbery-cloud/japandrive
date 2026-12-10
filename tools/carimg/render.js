// 用遊戲本身的 3D 車模型（newCar → makeCar(color,parked,type)）產生 12 種車的選車小圖。
// 用法（repo 根目錄）：node tools/gen_pages.js && flock /home/claude/wk/chromium.lock node tools/carimg/render.js && python3 tools/carimg/pack.py
// 輸出：tools/work/carimg/raw/<車種>.png（960×600 原圖，透明背景）；pack.py 縮成 480×300（240×150 ×2）、量化後寫進 index.html 的 GCAR_IMG。
// 規則：所有車用同一台相機（同 FOV、同距離、同角度），以最大車（hiace）的大小決定距離，所以車子大小比例看得出差異。
const {chromium}=require('playwright-core');const fs=require('fs'),path=require('path');
const env=require('../lib/env');
const OUT=path.join(env.WORK,'carimg','raw');fs.mkdirSync(OUT,{recursive:true});
const W=+(process.env.W||960),H=+(process.env.H||600);
(async()=>{const br=await chromium.launch({executablePath:env.exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
 try{const pg=await br.newPage({viewport:{width:900,height:560}});pg.on('pageerror',e=>errs.push(e.message));
  await pg.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(env.three,'utf8'),contentType:'application/javascript'}));
  await pg.route('https://fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));
  // 測試頁副本：在遊戲的 IIFE 裡把 newCar／GCAR_ORDER／renderer 掛到 window.__ci（只在這份產圖用的頁面，不改 index.html）
  const src=fs.readFileSync(path.join(env.WORK,'test.html'),'utf8'),HOOK='window.__dojo={';
  if(src.split(HOOK).length!==2)throw new Error('找不到唯一的 '+HOOK);
  const PAGE=path.join(env.WORK,'carimg','page.html');fs.writeFileSync(PAGE,src.replace(HOOK,'window.__ci={newCar,GCAR_ORDER,renderer};'+HOOK));
  await pg.goto('file://'+PAGE,{timeout:600000,waitUntil:'domcontentloaded'});
  await pg.waitForFunction(()=>window.__bootOK&&window.__dojo,null,{timeout:600000});await pg.waitForTimeout(500);
  const shots=await pg.evaluate(([W,H,COLOR,FIT,BIG])=>{
   const {newCar,GCAR_ORDER,renderer}=window.__ci,ORDER=GCAR_ORDER.slice(),cv=document.createElement('canvas');cv.width=W;cv.height=H;
   const r=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:true,preserveDrawingBuffer:true});r.setPixelRatio(1);r.setSize(W,H,false);r.setClearColor(0x000000,0);
   r.outputEncoding=renderer.outputEncoding;r.toneMapping=renderer.toneMapping;r.toneMappingExposure=renderer.toneMappingExposure;
   const sc=new THREE.Scene();
   sc.add(new THREE.HemisphereLight(0xeef4ff,0x4a4640,0.55));
   const key=new THREE.DirectionalLight(0xffffff,0.7);key.position.set(6,9,8);sc.add(key);
   const fill=new THREE.DirectionalLight(0xdfe8ff,0.35);fill.position.set(-7,4,-3);sc.add(fill);
   sc.add(new THREE.AmbientLight(0xffffff,0.1));
   // 柔和的地面陰影（自己畫的圓形漸層；遊戲模型內建的陰影片拿掉，因為各車的位置／大小不一致）
   const sh=document.createElement('canvas');sh.width=sh.height=128;{const x=sh.getContext('2d'),gr=x.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(0,0,0,.55)');gr.addColorStop(.55,'rgba(0,0,0,.32)');gr.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=gr;x.fillRect(0,0,128,128);}
   const shMat=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(sh),transparent:true,depthWrite:false});
   // 玻璃改成不透明再畫：透明背景上半透明的玻璃會讓卡片底色透過車窗（只在這份產圖頁面改，不影響 App）
   const opq=new Set();const cars={};let maxR=0;
   for(const k of ORDER){const g=newCar(COLOR,false,k);g.updateMatrixWorld(true);const D=g.userData.dims;
    g.traverse(o=>{if(o.isMesh&&o.material&&!Array.isArray(o.material)&&o.material.transparent&&!opq.has(o.material)){opq.add(o.material);o.material.transparent=false;o.material.opacity=1;o.material.needsUpdate=true;}});
    for(const o of[...g.children])if(o.isMesh&&o.renderOrder===1&&o.geometry&&o.geometry.type==='PlaneGeometry')g.remove(o);
    {const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),shMat);m.rotation.x=-Math.PI/2;m.scale.set(D.wid*1.35,(D.front+D.rear)*1.18,1);m.position.set(0,0.01,(D.front-D.rear)/2);m.renderOrder=-1;g.add(m);}
    const len=D.front+D.rear,cx=0,cz=(D.front-D.rear)/2,cy=D.height/2;cars[k]={g,c:new THREE.Vector3(cx,cy,cz),D};
    maxR=Math.max(maxR,Math.hypot(len/2,D.wid/2,D.height/2));}
   // 3/4 前側：從右前方、略高往下看；同一個相機距離（以最大車決定）
   const fov=24,az=Math.PI*0.27,el=0.2;
   const camera=new THREE.PerspectiveCamera(fov,W/H,0.5,200);const out={};
   const place=(c,dist,ty)=>{const t=new THREE.Vector3(c.x,ty,c.z);camera.position.set(t.x+dist*Math.sin(az)*Math.cos(el),t.y+dist*Math.sin(el),t.z+dist*Math.cos(az)*Math.cos(el));camera.lookAt(t);camera.updateMatrixWorld();};
   // 相機距離只算一次：最大的車（車長最長）投影後寬或高佔畫面 FIT（只算車身，不含陰影），而且上下置中；其他車用同一個距離、同一個地面中心高度
   const big=BIG&&ORDER.includes(BIG)?BIG:ORDER.reduce((a,k)=>Math.max(cars[k].D.front+cars[k].D.rear,cars[a].D.front+cars[a].D.rear)===cars[k].D.front+cars[k].D.rear?k:a,ORDER[0]);
   const bb=new THREE.Box3();{const g=cars[big].g;g.updateMatrixWorld(true);g.traverse(o=>{if(o.isMesh&&o.renderOrder!==-1){o.geometry.computeBoundingBox();bb.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld));}});}
   const corners=[];for(const x of[bb.min.x,bb.max.x])for(const y of[bb.min.y,bb.max.y])for(const z of[bb.min.z,bb.max.z])corners.push(new THREE.Vector3(x,y,z));
   let dist=12,ty=(bb.min.y+bb.max.y)/2;
   for(let it=0;it<40;it++){place(cars[big].c,dist,ty);let x0=1,x1=-1,y0=1,y1=-1;for(const v of corners){const p=v.clone().project(camera);x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);y0=Math.min(y0,p.y);y1=Math.max(y1,p.y);}
    const e=Math.max((x1-x0)/2,(y1-y0)/2);dist*=1+(e/FIT-1)*0.7;ty+=((y0+y1)/2)*0.4*(bb.max.y-bb.min.y);}
   window.__ciCam={dist,ty,big};
   for(const k of ORDER){const {g,c,D}=cars[k];sc.add(g);
    // 地面中心固定（底部對齊同一條線），只有車的大小不同
    place(c,dist,ty);
    r.render(sc,camera);out[k]={url:cv.toDataURL('image/png'),dims:{len:+(D.front+D.rear).toFixed(2),wid:+D.wid.toFixed(2),h:+D.height.toFixed(2)}};sc.remove(g);}
   r.dispose();out._cam=window.__ciCam;return out;},[W,H,+(process.env.COLOR||0xaeb3b8),+(process.env.FIT||0.9),process.env.BIG||'']);   // [1.5] BIG＝用這台決定相機距離（露營車比廂型車高，用原本的距離會切到車頂）
  console.log('camera',JSON.stringify(shots._cam));delete shots._cam;
  for(const k in shots){fs.writeFileSync(path.join(OUT,k+'.png'),Buffer.from(shots[k].url.split(',')[1],'base64'));console.log(k,JSON.stringify(shots[k].dims));}
 }finally{console.log('errs',errs);await br.close();}})();
