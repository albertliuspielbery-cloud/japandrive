// [1.5-CARS] 1.5 新車設計預覽：用遊戲本身的車模型管線（buildCarGen → makeCar → 高畫質零件）在無頭瀏覽器渲染
// 用法（repo 根目錄，先 python3 app/mkapp.py）：
//   flock /home/claude/wk/chromium.lock timeout 880 node tools/cars15/render.js studio   # 棚拍：前／後 3/4、車色、正交側面（尺寸對照）、三角形數
//   flock /home/claude/wk/chromium.lock timeout 880 node tools/cars15/render.js cabin    # 車內（駕駛視角、整個儀表板）
// 車款原型在 tools/cars15/models.js（在遊戲 IIFE 裡 eval，不改 index.html）。輸出 tools/work/cars15/raw/
const {open,frames}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const CAMPER=!!process.env.CAMPER;   // 露營車設計預覽：載入 camper.js（兩台新車已在 index.html），輸出 raw_camper/
const OUT=path.join(env.WORK,'cars15',CAMPER?'raw_camper':'raw');fs.mkdirSync(OUT,{recursive:true});
const MODELS=fs.readFileSync(path.join(__dirname,CAMPER?'camper.js':'models.js'),'utf8');
const PART=process.argv[2]||'studio';
const save=(name,url)=>fs.writeFileSync(path.join(OUT,name+'.png'),Buffer.from(url.split(',')[1],'base64'));
const SET=(car,col,land)=>JSON.stringify({agreed:'2026-10-21.1',holdPref:land?'landscape':'portrait',season:'winter',tires:'stud',quality:'high',hq:'ultra',car,carColor:col});
// 主色與車色候選
const MAIN={ev15:'e15_ice',rs15:'red',rs15o:'red',hiace:'pearl',kei:'silver',yaris:'silver',fit:'silver',alphard:'black',camper:'pearl'};
const PAL=CAMPER?{camper:['pearl','e15_sand','silver','e15_sage']}:{ev15:['e15_ice','pearl','e15_sage','e15_sand'],rs15o:['red','r15_sea','r15_forest','r15_cream']};
const STUDIO=CAMPER?['camper']:['ev15','rs15','rs15o','hiace'],DIMS=CAMPER?['kei','yaris','alphard','hiace','camper']:['kei','ev15','rs15','yaris','alphard','hiace'],TOPM=CAMPER?3.2:2.5;

async function studio(){
 const {br,pg,errs}=await open(600,400,1,{init:`localStorage.setItem('snowdojo.settings',${JSON.stringify(SET('yaris','silver',true))});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');`});
 try{await pg.evaluate(src=>window.__ev(src),MODELS);
  const info=await pg.evaluate(([MAIN,PAL,STUDIO,DIMS,TOPM])=>{const E=window.__ev;
   const {makeCar,HQC,CAR_COLORS,hqLevel}=E('({makeCar,HQC,CAR_COLORS,hqLevel})');const hexOf=k=>CAR_COLORS.find(c=>c.k===k).hex;
   const mk=(type,hex)=>{HQC.player=true;try{return makeCar(hex,false,type);}finally{HQC.player=false;}};
   const tri=g=>{let t=0,m=0;g.traverse(o=>{if(o.isMesh&&o.geometry&&o.renderOrder!==-1){const gg=o.geometry;t+=(gg.index?gg.index.count:gg.attributes.position.count)/3;m++;}});return{tri:Math.round(t),mesh:m};};
   const W=1400,H=860,cv=document.createElement('canvas');cv.width=W;cv.height=H;
   const r=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:true,preserveDrawingBuffer:true});r.setPixelRatio(1);r.setSize(W,H,false);r.setClearColor(0,0);
   const gr=E('renderer');r.outputEncoding=gr.outputEncoding;r.toneMapping=gr.toneMapping;r.toneMappingExposure=gr.toneMappingExposure;
   const sc=new THREE.Scene();sc.add(new THREE.HemisphereLight(0xf2f6ff,0x4a4640,.6));
   const key=new THREE.DirectionalLight(0xffffff,.75);key.position.set(5,9,7);sc.add(key);
   const fill=new THREE.DirectionalLight(0xdfe8ff,.35);fill.position.set(-7,4,-3);sc.add(fill);const rim=new THREE.DirectionalLight(0xffffff,.25);rim.position.set(0,5,-9);sc.add(rim);
   sc.add(new THREE.AmbientLight(0xffffff,.1));
   const shc=document.createElement('canvas');shc.width=shc.height=128;{const x=shc.getContext('2d'),g2=x.createRadialGradient(64,64,0,64,64,64);g2.addColorStop(0,'rgba(0,0,0,.6)');g2.addColorStop(.6,'rgba(0,0,0,.3)');g2.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g2;x.fillRect(0,0,128,128);}
   const shMat=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(shc),transparent:true,depthWrite:false});
   HQC.uSlush.value=0;
   const prep=(g,plate)=>{g.updateMatrixWorld(true);const D=g.userData.dims,zr=D.rear<0?D.rear:-D.rear;
    for(const o of g.children)if(o.isMesh&&o.geometry.attributes.dt){o.geometry=o.geometry.clone();o.geometry.attributes.dt.array.fill(0);}   // 棚拍用乾淨的車
    g.traverse(o=>{if(o.isMesh&&o.material&&!Array.isArray(o.material)&&o.material.transparent&&o.material!==shMat){o.material=o.material.clone();o.material.transparent=false;o.material.opacity=1;}});
    for(const o of[...g.children])if(o.isMesh&&o.renderOrder===1&&o.geometry&&o.geometry.type==='PlaneGeometry')g.remove(o);
    if(!plate)for(const o of[...g.children])if(o.isMesh&&(o.material===HQC.plateW||o.material===HQC.plateK))g.remove(o);
    const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),shMat);m.rotation.x=-Math.PI/2;m.scale.set(D.wid*1.4,D.len*1.15,1);m.position.set(0,.005,(D.front+zr)/2);m.renderOrder=-1;g.add(m);
    const bb=new THREE.Box3();g.traverse(o=>{if(o.isMesh&&o.renderOrder!==-1){o.geometry.computeBoundingBox();bb.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld));}});return bb;};
   const cam=new THREE.PerspectiveCamera(22,W/H,.3,200);
   const shoot=(g,bb,az,el,fit,w,h)=>{r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();const c=bb.getCenter(new THREE.Vector3());let dist=12,ty=c.y;
    const cs=[];for(const x of[bb.min.x,bb.max.x])for(const y of[bb.min.y,bb.max.y])for(const z of[bb.min.z,bb.max.z])cs.push(new THREE.Vector3(x,y,z));
    for(let it=0;it<50;it++){cam.position.set(c.x+dist*Math.sin(az)*Math.cos(el),ty+dist*Math.sin(el),c.z+dist*Math.cos(az)*Math.cos(el));cam.lookAt(c.x,ty,c.z);cam.updateMatrixWorld();
     let x0=1,x1=-1,y0=1,y1=-1;for(const v of cs){const p=v.clone().project(cam);x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);y0=Math.min(y0,p.y);y1=Math.max(y1,p.y);}
     const e=Math.max((x1-x0)/2,(y1-y0)/2);dist*=1+(e/fit-1)*.7;ty+=((y0+y1)/2)*.3*(bb.max.y-bb.min.y);}
    r.render(sc,cam);return cv.toDataURL('image/png');};
   const out={shots:{},tri:{},hq:hqLevel(),dims:{}};
   // 前／後 3/4（大圖，之後縮成手機一頁）
   for(const t of STUDIO){const g=mk(t,hexOf(MAIN[t]));const bb=prep(g,true);sc.add(g);out.tri[t]=tri(g);
    out.shots[t+'_f34']=shoot(g,bb,Math.PI*.27,.12,.9,2000,1150);out.shots[t+'_r34']=shoot(g,bb,Math.PI*.75,.15,.9,2000,1150);
    if(t==='rs15o')out.shots[t+'_top']=shoot(g,bb,Math.PI*.62,.5,.9,2000,1150);
    if(t==='camper')out.shots[t+'_side']=shoot(g,bb,-Math.PI*.5,.03,.9,2000,1000);   // 左側（入口門那一側）   // 從斜後上方看座艙
    sc.remove(g);}
   // 車色候選
   for(const t in PAL)for(const k of PAL[t]){const g=mk(t,hexOf(k));const bb=prep(g,false);sc.add(g);out.shots[t+'_col_'+k]=shoot(g,bb,Math.PI*.27,.13,.9,900,540);sc.remove(g);}
   // 同級現有車款的三角形數（同樣是高畫質玩家車）
   for(const t of['kei','aqua','fit','yaris','prius','alphard']){const g=mk(t,0xaeb3b8);out.tri[t]=tri(g);}
   // 尺寸對照：正交側面，每公尺 150 px，上方 2.5 m（廂型車 2.285 m）
   const PPM=150,TOP=TOPM,oc=new THREE.OrthographicCamera(-1,1,1,-1,.1,100);
   for(const t of DIMS){const g=mk(t,hexOf(MAIN[t]));const bb=prep(g,false);for(const o of[...g.children])if(o.renderOrder===-1)g.remove(o);sc.add(g);const D=g.userData.dims;
    const w=Math.ceil((bb.max.z-bb.min.z+.3)*PPM),h=Math.ceil((TOP+.05)*PPM);r.setSize(w,h,false);const cz=(bb.max.z+bb.min.z)/2;
    oc.left=-w/2/PPM;oc.right=w/2/PPM;oc.top=TOP;oc.bottom=-.05;oc.position.set(20,0,cz);oc.lookAt(0,0,cz);oc.updateProjectionMatrix();oc.updateMatrixWorld();
    r.render(sc,oc);out.shots['dim_'+t]=cv.toDataURL('image/png');out.dims[t]={len:+D.len.toFixed(3),wid:D.wid,h:D.height,w,hpx:h,PPM,TOP};sc.remove(g);}
   r.dispose();return out;},[MAIN,PAL,STUDIO,DIMS,TOPM]);
  for(const k in info.shots)save(k,info.shots[k]);
  fs.writeFileSync(path.join(OUT,'info.json'),JSON.stringify({tri:info.tri,dims:info.dims,hq:info.hq},null,1));
  console.log('hq',info.hq,'tri',JSON.stringify(info.tri),'dims',JSON.stringify(info.dims));
 }finally{console.log('errs',JSON.stringify(errs.slice(0,10)));await br.close();}}

// 車內：在關卡裡（白天晴天）開一小段，駕駛視角＋鏡頭往後拉看整個儀表板（同 tools/cabin14/shots.js 的做法）
const CAMHOOK='{const _vu=visCockpitUpdate;visCockpitUpdate=function(dt,P,wk){const r=_vu.apply(this,arguments);const o=window.__ck14cam;if(o&&VCK.grp.visible){const q=VCK.grp.quaternion,p=VCK.grp.position;\n const a=new THREE.Vector3(...o.p).applyQuaternion(q).add(p),t=new THREE.Vector3(...o.t).applyQuaternion(q).add(p),up=new THREE.Vector3(0,1,0).applyQuaternion(q);camera.position.copy(a);camera.up.copy(up);camera.lookAt(t);camera.fov=o.fov||70;camera.updateProjectionMatrix();camera.updateMatrixWorld();}return r;};}\n';
async function cabin(){
 const CARS=(process.argv[3]||(CAMPER?'camper':'ev15,hiace,rs15')).split(','),VIEW={main:{yaw:0,pitch:-.06},over:{yaw:0,pitch:0,cam:{p:[-.1,.14,.52],t:[-.3,-.33,-.75],fov:62}},left:{yaw:1.25,pitch:.2},right:{yaw:-1.25,pitch:.2}},VIEWS=(process.env.VIEWS||'main,over').split(',');
 const {br,pg,errs}=await open(932,430,1.2,{init:`window.__seed=s=>{Math.random=function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};window.__seed(777);if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET('yaris','silver',true))});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{await pg.evaluate(src=>window.__ev(src),MODELS);await pg.evaluate(src=>window.__ev(src),CAMHOOK);
  for(const car of CARS){const t0=Date.now();
   const r=await pg.evaluate(async car=>{const D=window.__dojo,E=window.__ev;
    const st=E('settings');st.weather='clear';st.tod='day';st.car=car;st.carColor=car==='ev15'?'e15_ice':car==='hiace'||car==='camper'?'pearl':'red';D.setCar(car);if(st.hq!=='ultra')E('hqSetLevel')('ultra');
    D.manual=true;D.camHook=null;E('visSetView')(true);
    const i=D.LEVELS.findIndex(l=>l.key==='kyushu');window.__seed(1000+i);D.startLevel(i);
    for(let n=0;n<20;n++)D.runFrame(1/60,D.coachPolicy());D.teleport(1200,0);
    for(let n=0;n<60;n++)D.runFrame(1/60,D.coachPolicy());
    E('coachEl').hidden=true;
    let s2=document.getElementById('__hqhide');if(!s2){s2=document.createElement('style');s2.id='__hqhide';document.head.appendChild(s2);}s2.textContent='*{visibility:hidden!important}canvas{visibility:visible!important}';
    await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
    return{lvl:E('hqLevel()'),type:E('car.userData.type'),ck:E('HQC.ck&&HQC.ck.k14type'),kmh:Math.round(E('sim.speed')*3.6),eye:+E('camera.position.y').toFixed(2)};},car);
   for(const v of VIEWS){const V=VIEW[v];
    await pg.evaluate(async V=>{const E=window.__ev;const LK=E('LOOK');LK.drag={};LK.ty=LK.yaw=V.yaw;LK.tp=LK.pitch=V.pitch;window.__ck14cam=V.cam||null;if(V.cam){LK.drag=null;LK.ty=LK.tp=LK.yaw=LK.pitch=0;}
     await new Promise(r=>{let n=0;const f=()=>{if(++n>=8)r();else requestAnimationFrame(f);};requestAnimationFrame(f);});},V);
    await frames(pg,2);await pg.screenshot({path:path.join(OUT,`ck_${car}_${v}.png`),timeout:240000});}
   {const u=await pg.evaluate(()=>{try{return window.__ev('CK14.ct.c').toDataURL('image/png');}catch(e){return null;}});if(u)save('cl_'+car,u);}   // 儀表畫面原圖
   await pg.evaluate(()=>{window.__ck14cam=null;const LK=window.__ev('LOOK');LK.drag=null;LK.ty=LK.tp=0;const h=document.getElementById('__hqhide');if(h)h.textContent='';});
   console.log(car,JSON.stringify(r),((Date.now()-t0)/1000|0)+'s');}
 }finally{console.log('errs',JSON.stringify(errs.slice(0,10)));await br.close();}}

(async()=>{if(PART==='studio')await studio();if(PART==='cabin')await cabin();})();
