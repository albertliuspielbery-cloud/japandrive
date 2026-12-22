// [1.7 設計] 玩法 2 取車檢查示意圖用：用遊戲本身的玩家車模型（newCar）在「租車營業所停車格」上從 4 個角度渲染，
// 並算出各檢查點（保險桿四角、後照鏡、車頂、尾門下緣、後保險桿上緣防刮板、擋風玻璃、輪框、車門邊緣、側裙）在畫面上的位置。
// 用法（repo 根目錄）：WORK=tools/des17/work node tools/gen_pages.js && WORK=tools/des17/work flock /home/claude/wk/chromium.lock node tools/des17/rent_render.js
// 輸出：tools/des17/work/rent/<視角>.png ＋ pts.json（只給設計圖用，不進 App）
const {chromium}=require('playwright-core');const fs=require('fs'),path=require('path');
const env=require('../lib/env');
const OUT=path.join(env.WORK,'rent');fs.mkdirSync(OUT,{recursive:true});
const CAR=process.env.CAR||'yaris',COLOR=+(process.env.COLOR||0xe9e9e6);
(async()=>{const br=await chromium.launch({executablePath:env.exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
 try{const pg=await br.newPage({viewport:{width:900,height:560}});pg.on('pageerror',e=>errs.push(e.message));
  await pg.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(env.three,'utf8'),contentType:'application/javascript'}));
  await pg.route('https://fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));
  const src=fs.readFileSync(path.join(env.WORK,'test.html'),'utf8'),HOOK='window.__dojo={';
  if(src.split(HOOK).length!==2)throw new Error('找不到唯一的 '+HOOK);
  const PAGE=path.join(OUT,'page.html');fs.writeFileSync(PAGE,src.replace(HOOK,'window.__ci={newCar,renderer};'+HOOK));
  await pg.goto('file://'+PAGE,{timeout:600000,waitUntil:'domcontentloaded'});
  await pg.waitForFunction(()=>window.__bootOK&&window.__dojo,null,{timeout:600000});await pg.waitForTimeout(500);
  await pg.evaluate(v=>{window.__RV=v;},process.env.VIEWS||'');
  const res=await pg.evaluate(([CAR,COLOR])=>{
   const {newCar,renderer}=window.__ci;
   const sc=new THREE.Scene();sc.background=new THREE.Color(0xc9d3dc);
   sc.add(new THREE.HemisphereLight(0xeef4ff,0x4a4640,0.55));
   const key=new THREE.DirectionalLight(0xffffff,0.72);key.position.set(6,9,8);sc.add(key);
   const fill=new THREE.DirectionalLight(0xdfe8ff,0.38);fill.position.set(-7,5,-6);sc.add(fill);sc.add(new THREE.AmbientLight(0xffffff,0.12));
   // 營業所停車場：柏油地面＋白色車格線＋後方矮牆（只為了看起來像停車場）
   const ground=new THREE.Mesh(new THREE.PlaneGeometry(60,60),new THREE.MeshLambertMaterial({color:0x7f8388}));ground.rotation.x=-Math.PI/2;sc.add(ground);
   const lineM=new THREE.MeshBasicMaterial({color:0xe8e8e2});
   for(const x of[-4.2,-1.4,1.4,4.2]){const m=new THREE.Mesh(new THREE.PlaneGeometry(.12,5.2),lineM);m.rotation.x=-Math.PI/2;m.position.set(x,.012,-.3);sc.add(m);}
   const wall=new THREE.Mesh(new THREE.BoxGeometry(30,1.1,.3),new THREE.MeshLambertMaterial({color:0xb9b4aa}));wall.position.set(0,.55,-14);sc.add(wall);
   const sh=document.createElement('canvas');sh.width=sh.height=128;{const x=sh.getContext('2d'),gr=x.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(0,0,0,.5)');gr.addColorStop(.6,'rgba(0,0,0,.28)');gr.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=gr;x.fillRect(0,0,128,128);}
   const g=newCar(COLOR,false,CAR);g.updateMatrixWorld(true);const D=g.userData.dims;
   for(const o of[...g.children])if(o.isMesh&&o.renderOrder===1&&o.geometry&&o.geometry.type==='PlaneGeometry')g.remove(o);
   {const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(sh),transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;m.scale.set(D.wid*1.4,(D.front+D.rear)*1.2,1);m.position.set(0,.015,(D.front-D.rear)/2);m.userData.noHit=true;g.add(m);}
   sc.add(g);g.updateMatrixWorld(true);
   const meshes=[];const bb=new THREE.Box3();
   g.traverse(o=>{if(o.isMesh&&!o.userData.noHit){meshes.push(o);o.geometry.computeBoundingBox();bb.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld));}});
   const rc=new THREE.Raycaster();
   const hit=(o,d)=>{rc.set(new THREE.Vector3(...o),new THREE.Vector3(...d).normalize());rc.far=50;const h=rc.intersectObjects(meshes,false)[0];return h?h.point.clone():null;};
   const X=bb.max.x,Y=bb.max.y,Zf=bb.max.z,Zr=bb.min.z,Zc=(Zf+Zr)/2,L=Zf-Zr;
   // 後照鏡：y 在車高 45～85% 之間、|x| 最大的頂點
   const mir=[null,null];const v=new THREE.Vector3();
   for(const m of meshes){const P=m.geometry.attributes.position;for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(m.matrixWorld);if(v.y<Y*.45||v.y>Y*.85)continue;const k=v.x>0?1:0;if(!mir[k]||Math.abs(v.x)>Math.abs(mir[k].x))mir[k]=v.clone();}}
   const wh=(g.userData.wheels||[]).map(w=>{const p=new THREE.Vector3();w.getWorldPosition(p);return p;});
   const whR=wh.filter(p=>p.x>0).sort((a,b)=>b.z-a.z),whL=wh.filter(p=>p.x<0).sort((a,b)=>b.z-a.z);
   const P={
    bfR:hit([X*.78,.45,Zf+5],[0,0,-1]),bfL:hit([-X*.78,.45,Zf+5],[0,0,-1]),brR:hit([X*.78,.45,Zr-5],[0,0,1]),brL:hit([-X*.78,.45,Zr-5],[0,0,1]),
    roof:hit([0,Y+5,Zc-L*.05],[0,-1,0]),wind:hit([X*.25,Y*.82,Zf+5],[0,0,-1]),
    tail:hit([0,Y*.5,Zr-5],[0,0,1]),scuff:hit([0,Y+3,Zr+.1],[0,-1,0]),
    mirR:mir[1],mirL:mir[0],
    rimFR:whR[0]?whR[0].clone().setX(whR[0].x+.12):null,rimRR:whR[1]?whR[1].clone().setX(whR[1].x+.12):null,
    rimFL:whL[0]?whL[0].clone().setX(whL[0].x-.12):null,rimRL:whL[1]?whL[1].clone().setX(whL[1].x-.12):null,
    doorR:hit([X+5,Y*.55,Zc+L*.04],[-1,0,0]),skirtR:hit([X+5,.32,Zc-L*.08],[-1,0,0]),
    doorL:hit([-X-5,Y*.55,Zc+L*.04],[1,0,0]),skirtL:hit([-X-5,.32,Zc-L*.08],[1,0,0])};
   const r=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setPixelRatio(1);
   r.outputEncoding=renderer.outputEncoding;r.toneMapping=renderer.toneMapping;r.toneMappingExposure=renderer.toneMappingExposure;
   const views={
    fq:{W:1000,H:760,fov:30,pos:[X+4.2,2.2,Zf+3.6],at:[0,Y*.45,Zc+.2]},      // 右前方（駕駛座側）
    rq:{W:960,H:600,fov:30,pos:[-X-3.8,1.9,Zr-3.9],at:[0,Y*.42,Zc-.3]},     // 左後方：尾門、後保險桿
    top:{W:960,H:600,fov:30,pos:[X+2.2,Y+4.6,Zc+2.4],at:[0,Y*.6,Zc]},      // 抬高：車頂
    low:{W:960,H:600,fov:34,pos:[X+3.4,.42,Zc+.6],at:[0,.38,Zc]}};         // 蹲低：側裙、門下緣、輪框
   const ONLY=(window.__RV||'').split(',').filter(Boolean);const out={dims:{len:+L.toFixed(2),wid:+(2*X).toFixed(2),h:+Y.toFixed(2)},views:{}};
   for(const k in views){if(ONLY.length&&!ONLY.includes(k))continue;const V=views[k];r.setSize(V.W,V.H,false);const cam=new THREE.PerspectiveCamera(V.fov,V.W/V.H,.1,200);cam.position.set(...V.pos);cam.lookAt(new THREE.Vector3(...V.at));cam.updateMatrixWorld();
    r.render(sc,cam);const pts={};
    for(const n in P){const p=P[n];if(!p)continue;const q=p.clone().project(cam);if(q.z>1||Math.abs(q.x)>1||Math.abs(q.y)>1)continue;
     // 被擋住就不標：從相機打一條線，第一個碰到的點要接近這個點
     const dir=p.clone().sub(cam.position);const dist=dir.length();rc.set(cam.position,dir.normalize());rc.far=dist+1;const h=rc.intersectObjects(meshes,false)[0];
     const vis=!h||h.distance>dist-.18;pts[n]={x:+((q.x+1)/2*V.W).toFixed(1),y:+((1-q.y)/2*V.H).toFixed(1),vis};}
    out.views[k]={url:r.domElement.toDataURL('image/png'),pts};}
   r.dispose();return out;},[CAR,COLOR]);
  const meta={car:CAR,dims:res.dims,views:{}};
  for(const k in res.views){fs.writeFileSync(path.join(OUT,k+'.png'),Buffer.from(res.views[k].url.split(',')[1],'base64'));meta.views[k]=res.views[k].pts;}
  const PJ=path.join(OUT,'pts.json');let old={views:{}};try{old=JSON.parse(fs.readFileSync(PJ,'utf8'));}catch(e){}meta.views=Object.assign(old.views||{},meta.views);fs.writeFileSync(PJ,JSON.stringify(meta,null,1));console.log(JSON.stringify(meta.dims),Object.keys(meta.views));
 }finally{console.log('errs',errs.slice(0,5));await br.close();}})();
