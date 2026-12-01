// [1.3-CARS] 未來自創車款造型圖：用遊戲本身的車模型管線（buildCarGen → makeCar → 高畫質零件）在無頭瀏覽器渲染
// 用法（repo 根目錄，先 python3 app/mkapp.py）：
//   flock /home/claude/wk/chromium.lock timeout 880 node tools/cars13/render.js studio            # 棚拍：前 3/4、側面、後 3/4、車色、尺寸對照（正交側面）
//   flock /home/claude/wk/chromium.lock timeout 880 node tools/cars13/render.js all               # 兩個都跑
//   flock /home/claude/wk/chromium.lock timeout 880 node tools/cars13/render.js scenes [車,車…] [場景,場景…]   # 遊戲關卡裡的情境：雪地、夜晚城市、車內駕駛視角
// 車款定義在 tools/cars13/models.js（在遊戲 IIFE 裡 eval，不改 index.html）。輸出 tools/work/cars13/raw/
const {open,frames}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const VS=process.env.VSET||'v3',V3=VS==='v3',V4=VS==='v4';   // 預設 v3（電影感流星）；VSET=v2 拍 v2 四台概念車；VSET=v4 拍 v4 設計優化版
const SKETCH=V4&&process.env.SKETCH==='1';
const HIRES=V4&&process.env.SKETCH==='2';   // v4 草圖第二版：大圖（2 倍解析度，之後縮成手機一頁）   // v4 草圖：只拍前 3/4、側面、後 3/4、輪圈特寫、尺寸對照（和 v2 比）
const OUT=path.join(env.WORK,'cars13',process.env.RAWDIR||(HIRES?'raw4h':V4?'raw4':V3?'raw3':'raw2'));fs.mkdirSync(OUT,{recursive:true});   // v1 的圖在 raw/
const MODELS=fs.readFileSync(path.join(__dirname,'models.js'),'utf8');
const PART=process.argv[2]||'studio';
const TYPES=process.env.TYPES?process.env.TYPES.split(','):V4?['ryusei_a4','ryusei_b4']:V3?['ryusei_c','ryusei_d']:['ryusei_a','ryusei_b','hokushin_a','hokushin_b'];
// 每台車的主色與車色變化（色票定義在 models.js）
const MAIN={ryusei_a:'r_lava',ryusei_b:'r_lava',hokushin_a:'h_polar',hokushin_b:'h_polar',ryusei_c:'r_liquid',ryusei_d:'r_volt',ryusei_a4:'r_lava',ryusei_b4:'r_lava'};
const RP=['r_lava','r_volt','r_liquid','r_white'],HP=['h_polar','h_snow','h_violet','h_amber'];
const RP3=['r_liquid','r_volt','r_lava','r_space'];
const PALETTE={ryusei_a:RP,ryusei_b:RP,hokushin_a:HP,hokushin_b:HP,ryusei_c:RP3,ryusei_d:RP3,ryusei_a4:RP,ryusei_b4:RP};
const save=(name,url)=>fs.writeFileSync(path.join(OUT,name+'.png'),Buffer.from(url.split(',')[1],'base64'));
const SET=(car,col,land)=>JSON.stringify({agreed:'2026-10-21.1',holdPref:land?'landscape':'portrait',season:'winter',tires:'stud',quality:'high',hq:'ultra',car,carColor:col});

async function studio(){
 const {br,pg,errs}=await open(600,400,1,{init:`localStorage.setItem('snowdojo.settings',${JSON.stringify(SET('yaris','silver',true))});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');`});
 try{await pg.evaluate(src=>window.__ev(src),MODELS);
  const info=await pg.evaluate(([TYPES,MAIN,PALETTE,V3,V4,SKETCH,HIRES])=>{const E=window.__ev;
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
   const prep=g=>{for(const o of[...g.children])if(o.userData.glow)g.remove(o);   // 白天棚拍不放底盤光
    g.updateMatrixWorld(true);const D=g.userData.dims,zr=D.rear<0?D.rear:-D.rear;
    // 棚拍用乾淨的車：車身的路面髒污權重（dt）歸零（只在這份圖）
    for(const o of g.children)if(o.isMesh&&o.geometry.attributes.dt){o.geometry=o.geometry.clone();o.geometry.attributes.dt.array.fill(0);}
    g.traverse(o=>{if(o.isMesh&&o.material&&!Array.isArray(o.material)&&o.material.transparent&&o.material!==shMat){o.material=o.material.clone();o.material.transparent=false;o.material.opacity=1;}});
    for(const o of[...g.children])if(o.isMesh&&o.renderOrder===1&&o.geometry&&o.geometry.type==='PlaneGeometry')g.remove(o);
    for(const o of[...g.children])if(o.isMesh&&(o.material===HQC.plateW||o.material===HQC.plateK))g.remove(o);   // 概念車棚拍不掛車牌（遊戲情境照常有）
    const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),shMat);m.rotation.x=-Math.PI/2;m.scale.set(D.wid*1.4,D.len*1.15,1);m.position.set(0,.005,(D.front+zr)/2);m.renderOrder=-1;g.add(m);
    const bb=new THREE.Box3();g.traverse(o=>{if(o.isMesh&&o.renderOrder!==-1){o.geometry.computeBoundingBox();bb.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld));}});return bb;};
   const cam=new THREE.PerspectiveCamera(22,W/H,.3,200);
   const shoot=(g,bb,az,el,fit,w,h)=>{r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();const c=bb.getCenter(new THREE.Vector3());let dist=12,ty=c.y;
    const cs=[];for(const x of[bb.min.x,bb.max.x])for(const y of[bb.min.y,bb.max.y])for(const z of[bb.min.z,bb.max.z])cs.push(new THREE.Vector3(x,y,z));
    for(let it=0;it<50;it++){cam.position.set(c.x+dist*Math.sin(az)*Math.cos(el),ty+dist*Math.sin(el),c.z+dist*Math.cos(az)*Math.cos(el));cam.lookAt(c.x,ty,c.z);cam.updateMatrixWorld();
     let x0=1,x1=-1,y0=1,y1=-1;for(const v of cs){const p=v.clone().project(cam);x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);y0=Math.min(y0,p.y);y1=Math.max(y1,p.y);}
     const e=Math.max((x1-x0)/2,(y1-y0)/2*1.0);dist*=1+(e/fit-1)*.7;ty+=((y0+y1)/2)*.3*(bb.max.y-bb.min.y);}
    r.render(sc,cam);return cv.toDataURL('image/png');};
   const out={shots:{},tri:{},hq:hqLevel(),dims:{}};
   if(HIRES){// 大圖：前 3/4（v2／v4／平引擎蓋）、v4 後 3/4、v4 正交側面（每公尺 480 px，給標註用）、輪圈特寫、兩種輪圈整車
    const lava=hexOf('r_lava'),setW=(g,st)=>{for(const p of g.userData.wheels){const m=p.children[0];if(m&&m.isMesh)m.material=E('hqWheelMat')(st);}};
    for(const t of['ryusei_a','ryusei_b','ryusei_a4','ryusei_b4','ryusei_a4f']){const g=mk(t,lava);const bb=prep(g);sc.add(g);out.tri[t]=tri(g);
     out.shots[t+'_f34']=shoot(g,bb,Math.PI*.28,.12,.95,2400,1300);
     if(t.endsWith('4')){out.shots[t+'_r34']=shoot(g,bb,Math.PI*.74,.14,.95,2400,1300);
      // 正交側面：相機在 +x，畫面右邊＝車尾；每公尺 480 px，地面在 y＝0.05 m
      const P=480,oc=new THREE.OrthographicCamera(-1,1,1,-1,.1,100),w=Math.ceil((bb.max.z-bb.min.z+.5)*P),h=Math.ceil(1.45*P),cz=(bb.max.z+bb.min.z)/2;
      for(const o of[...g.children])if(o.renderOrder===-1)o.visible=false;
      r.setSize(w,h,false);oc.left=-w/2/P;oc.right=w/2/P;oc.top=1.3;oc.bottom=-.15;oc.position.set(20,0,cz);oc.lookAt(0,0,cz);oc.updateProjectionMatrix();oc.updateMatrixWorld();
      r.render(sc,oc);out.shots[t+'_ortho']=cv.toDataURL('image/png');out.dims[t]={cz,w,h,P,top:1.3};
      for(const o of g.children)o.visible=true;
      for(const st of['ryoko','shingetsu']){setW(g,st);out.shots['wf34_'+t+'_'+st]=shoot(g,bb,Math.PI*.36,.06,.95,2400,1200);
       const S=E('CAR_SPECS')[t];r.setSize(1600,1600,false);cam.fov=20;cam.aspect=1;cam.updateProjectionMatrix();cam.position.set(S.trk+2.0,.42,S.axF+.25);cam.lookAt(S.trk,.36,S.axF+.02);cam.updateMatrixWorld();
       r.render(sc,cam);out.shots['wheel_'+t+'_'+st]=cv.toDataURL('image/png');
       // 夜間版：燈光壓到 12%、深色背景，看得到輪圈發光
       const Ls=[];sc.traverse(o=>{if(o.isLight){Ls.push([o,o.intensity]);o.intensity*=.12;}});r.setClearColor(0x06080c,1);r.render(sc,cam);out.shots['wheelN_'+t+'_'+st]=cv.toDataURL('image/png');
       for(const[o,i]of Ls)o.intensity=i;r.setClearColor(0,0);cam.fov=22;}}
     sc.remove(g);}
    r.dispose();return out;}
   for(const t of TYPES){const g=mk(t,hexOf(MAIN[t]));const bb=prep(g);sc.add(g);out.tri[t]=tri(g);
    out.shots[t+'_f34']=shoot(g,bb,Math.PI*.28,.13,.86,1400,860);
    out.shots[t+'_side']=shoot(g,bb,Math.PI*.5,.02,.9,1400,620);
    out.shots[t+'_r34']=shoot(g,bb,Math.PI*.74,.15,.86,1400,860);
    if(SKETCH){sc.remove(g);continue;}
    out.shots[t+'_front']=shoot(g,bb,0,.05,.82,900,760);
    out.shots[t+'_rear']=shoot(g,bb,Math.PI,.07,.82,900,760);
    sc.remove(g);
    for(const k of PALETTE[t]){const g2=mk(t,hexOf(k));const b2=prep(g2);sc.add(g2);out.shots[t+'_col_'+k]=shoot(g2,b2,Math.PI*.28,.13,.86,900,560);sc.remove(g2);}}
   if(V4){// v4 輪圈特寫（棚拍光）：兩台各換兩種輪圈，相機在前輪斜前方、輪心高度
    for(const t of TYPES)for(const st of['ryoko','shingetsu']){const g=mk(t,hexOf(MAIN[t]));const bb4=prep(g);for(const p of g.userData.wheels){const m=p.children[0];if(m&&m.isMesh)m.material=E('hqWheelMat')(st);}
     sc.add(g);const S=E('CAR_SPECS')[t];r.setSize(900,700,false);cam.fov=24;cam.aspect=900/700;cam.updateProjectionMatrix();
     cam.position.set(S.trk+1.55,.5,S.axF+.62);cam.lookAt(S.trk+.02,.37,S.axF+.02);cam.updateMatrixWorld();r.render(sc,cam);out.shots['wheel_'+t+'_'+st]=cv.toDataURL('image/png');
     out.shots['wf34_'+t+'_'+st]=shoot(g,bb4,Math.PI*.34,.07,.88,1400,700);sc.remove(g);}
    cam.fov=22;}
   if(V3){// 暗棚主視覺（底盤光、燈線、發光輪圈）＋輪圈特寫比較
    const s2=new THREE.Scene();s2.add(new THREE.HemisphereLight(0x9fb4d8,0x101218,.16));const k2=new THREE.DirectionalLight(0xbfd4ff,.35);k2.position.set(-4,6,-8);s2.add(k2);
    const k3=new THREE.DirectionalLight(0xffffff,.12);k3.position.set(6,3,6);s2.add(k3);
    const fl=new THREE.Mesh(new THREE.PlaneGeometry(60,60),new THREE.MeshLambertMaterial({color:0x0b0d12}));fl.rotation.x=-Math.PI/2;s2.add(fl);
    r.setClearColor(0x05070b,1);
    const dark=(t,hex,style)=>{const g=mk(t,hex);for(const o of[...g.children])if(o.isMesh&&(o.material===HQC.plateW||o.material===HQC.plateK))g.remove(o);
     for(const o of g.children)if(o.isMesh&&o.geometry.attributes.dt){o.geometry=o.geometry.clone();o.geometry.attributes.dt.array.fill(0);}
     g.userData.tl.color.setHex(0xff2a1a);if(style)for(const p of g.userData.wheels){const m=p.children[0];if(m&&m.isMesh)m.material=E('hqWheelMat')(style);}g.updateMatrixWorld(true);return g;};
    const shootAt=(g,pos,tgt,fov,w,h)=>{r.setSize(w,h,false);cam.fov=fov;cam.aspect=w/h;cam.updateProjectionMatrix();cam.position.copy(pos);cam.lookAt(tgt);cam.updateMatrixWorld();r.render(s2,cam);return cv.toDataURL('image/png');};
    for(const t of TYPES){const g=dark(t,hexOf(MAIN[t]));s2.add(g);const D=g.userData.dims,zr=D.rear<0?D.rear:-D.rear,cz=(D.front+zr)/2;
     out.shots[t+'_hero']=shootAt(g,new THREE.Vector3(4.2,.8,cz+4.9),new THREE.Vector3(0,.36,cz+.2),24,1600,900);
     out.shots[t+'_hero_r']=shootAt(g,new THREE.Vector3(3.9,1.0,cz-5.1),new THREE.Vector3(0,.38,cz-.3),24,1600,900);s2.remove(g);}
    const t0=TYPES[1],hm=new THREE.HemisphereLight(0xdfe8ff,0x303540,.55);s2.add(hm);   // 輪圈特寫：用前輪沒包覆的「流光」，補一點光看得到輪圈細節
    for(const st of['halo','aerodisc','prism']){const g=dark(t0,hexOf(MAIN[t0]),st);s2.add(g);const S=E('CAR_SPECS')[t0];
     out.shots['wheel_'+st]=shootAt(g,new THREE.Vector3(S.trk+1.75,.5,S.axF+.35),new THREE.Vector3(S.trk,.36,S.axF+.02),26,900,700);s2.remove(g);}s2.remove(hm);
    r.setClearColor(0,0);cam.fov=22;}
   // 同級現有車款的三角形數（同樣是高畫質玩家車）
   for(const t of['kei','aqua','yaris','forester','prius',...(V3?['ryusei_b']:[]),...(V4?['ryusei_a','ryusei_b']:[])]){const g=mk(t,0xaeb3b8);out.tri[t]=tri(g);}
   // 尺寸對照：正交側面，每公尺固定像素（新車四台＋遊戲現有的輕自動車、小休旅、常時四驅休旅）
   const PPM=150,oc=new THREE.OrthographicCamera(-1,1,1,-1,.1,100);out.dims={};
   for(const t of[...TYPES,...(V3?['ryusei_b']:[]),...(V4?['ryusei_a','ryusei_b']:[]),'prius','yaris','forester']){const g=mk(t,MAIN[t]?hexOf(MAIN[t]):0xaeb3b8);const bb=prep(g);for(const o of[...g.children])if(o.renderOrder===-1)g.remove(o);sc.add(g);const D=g.userData.dims;out.dims[t]={len:+D.len.toFixed(3),wid:D.wid,h:D.height};
    const w=Math.ceil((bb.max.z-bb.min.z+.3)*PPM),h=Math.ceil(2.0*PPM);r.setSize(w,h,false);const cz=(bb.max.z+bb.min.z)/2;
    oc.left=-w/2/PPM;oc.right=w/2/PPM;oc.top=2.0-.05;oc.bottom=-.05;oc.position.set(20,0,cz);oc.lookAt(0,0,cz);oc.updateProjectionMatrix();oc.updateMatrixWorld();
    // 正交相機的上下以 y=0（地面）為基準：相機在 y=0 看 +x→ 上方 1.95 m、下方 0.05 m
    r.render(sc,oc);out.shots['dim_'+t]=cv.toDataURL('image/png');out.dims[t].bbz=[+bb.min.z.toFixed(3),+bb.max.z.toFixed(3)];out.dims[t].w=w;sc.remove(g);}
   r.dispose();return out;},[TYPES,MAIN,PALETTE,V3,V4,SKETCH,HIRES]);
  for(const k in info.shots)save(k,info.shots[k]);
  fs.writeFileSync(path.join(OUT,'info.json'),JSON.stringify({tri:info.tri,dims:info.dims,hq:info.hq},null,1));
  console.log('hq',info.hq,'tri',JSON.stringify(info.tri),'dims',JSON.stringify(info.dims));
 }finally{console.log('errs',JSON.stringify(errs.slice(0,10)));await br.close();}}

// 遊戲關卡裡的情境（相機：車身座標 [位置 x,y,z, 看向 x,y,z, FOV]；+x＝車的左側、+z＝車頭方向）
const SC={
 snow:{lv:'biei',tod:'day',wx:'light',s:400,t:2,cam:[2.7,1.25,5.6,0,.62,.2,36]},
 snow2:{lv:'mtnsnow',tod:'day',wx:'light',s:300,t:2,cam:[2.7,1.25,5.6,0,.62,.2,36]},
 night:{lv:'sapporo',tod:'night',wx:'clear',s:2150,t:2,cam:[2.7,1.2,5.6,0,.62,.2,38]},
 night2:{lv:'city',tod:'night',wx:'clear',s:340,t:2,cam:[2.7,1.2,5.6,0,.62,.2,38]},
 snowr:{lv:'biei',tod:'day',wx:'light',s:400,t:2,cam:[-3.3,1.5,6.4,0,.72,-.3,38]},
 nightr:{lv:'sapporo',tod:'night',wx:'clear',s:2150,t:2,cam:[-3.4,1.45,6.6,0,.75,-.4,40]},
 nightlow:{lv:'sapporo',tod:'night',wx:'clear',s:2150,t:2,cam:[-3.2,.7,5.8,0,.5,-.6,34]},
 nightside:{lv:'sapporo',tod:'night',wx:'clear',s:2150,t:2,cam:[-5.4,.95,.4,0,.42,-.1,46]},
 ck:{lv:'biei',tod:'day',wx:'light',s:400,t:3,ck:1,yaw:0,pitch:-.06},
};
async function scenes(){
 const types=(PART==='scenes'&&process.argv[3]||TYPES.join(',')).split(','),only=(PART==='scenes'&&process.argv[4]||(V3?'snowr,nightr,nightlow,nightside,ck':'snow,snowr,night,nightr,ck')).split(',');
 const SZ=[960,600],DPR=1.5;
 const {br,pg,errs}=await open(SZ[0],SZ[1],DPR,{init:`window.__seed=s=>{Math.random=function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};window.__seed(777);if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET('yaris','silver',true))});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{await pg.evaluate(src=>window.__ev(src),MODELS);
  for(const t of types)for(const k of only){const S=SC[k];const t0=Date.now();
   const r=await pg.evaluate(async([S,t,col])=>{const D=window.__dojo,E=window.__ev;
    const st=E('settings');st.weather=S.wx;st.tod=S.tod;st.car=t;st.carColor=col;if(st.hq!=='ultra')E('hqSetLevel')('ultra');
    D.manual=true;D.camHook=null;E('visSetView')(!!S.ck);
    const i=D.LEVELS.findIndex(l=>l.key===S.lv);const tod0=D.LEVELS[i].tod;D.LEVELS[i].tod=S.tod;window.__seed(1000+i);D.startLevel(i);D.setCar(t);
    for(let n=0;n<20;n++)D.runFrame(1/60,D.coachPolicy());if(S.s)D.teleport(S.s,0);
    for(let n=0;n<S.t*60;n++)D.runFrame(1/60,D.coachPolicy());
    const car=E('car');car.visible=true;const V=new THREE.Vector3(),Tt=new THREE.Vector3(),c=S.cam;
    if(c)D.camHook=cam=>{car.updateMatrixWorld(true);V.set(c[0],c[1],c[2]);car.localToWorld(V);Tt.set(c[3],c[4],c[5]);car.localToWorld(Tt);cam.position.copy(V);cam.up.set(0,1,0);cam.lookAt(Tt);cam.fov=c[6];cam.updateProjectionMatrix();};
    const LK=E('LOOK');LK.drag=null;LK.yaw=LK.pitch=LK.ty=LK.tp=0;if(S.ck){LK.drag={};LK.ty=LK.yaw=S.yaw;LK.tp=LK.pitch=S.pitch;}
    try{E('coachEl').hidden=true;}catch(e){}
    await new Promise(r=>{let n=0;const f=()=>{if(++n>=12)r();else requestAnimationFrame(f);};requestAnimationFrame(f);});
    let s2=document.getElementById('__hqhide');if(!s2){s2=document.createElement('style');s2.id='__hqhide';document.head.appendChild(s2);}s2.textContent='*{visibility:hidden!important}canvas{visibility:visible!important}';
    D.LEVELS[i].tod=tod0;
    const ri=E('renderer').info.render;return{lvl:E('hqLevel()'),type:car.userData.type||E('settings.car'),s:Math.round(E('sim.s')),calls:ri.calls,tris:ri.triangles};},[S,t,MAIN[t]]);
   await frames(pg,3);await pg.screenshot({path:path.join(OUT,`${t}_${k}.png`),timeout:240000});
   await pg.evaluate(()=>{const h=document.getElementById('__hqhide');if(h)h.textContent='';const LK=window.__ev('LOOK');LK.drag=null;LK.ty=LK.tp=0;window.__dojo.camHook=null;});
   console.log(t,k,JSON.stringify(r),((Date.now()-t0)/1000|0)+'s');}
 }finally{console.log('errs',JSON.stringify(errs.slice(0,10)));await br.close();}}

(async()=>{if(PART==='studio'||PART==='all')await studio();if(PART==='scenes'||PART==='all')await scenes();})();
