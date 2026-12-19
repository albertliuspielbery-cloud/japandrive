// [1.6.1-NCK] 新車外觀預覽：遊戲裡的玩家車（極高／標準）三個角度＋三角形、draw call；跟輕自動車、小型休旅比較
// 用法：python3 app/mkapp.py && flock /home/claude/wk/chromium.lock timeout 880 node tools/nck161/preview.js [車,…] → tools/work/nck161/p_<hq>_<車>_<角度>.png、p_info.json
const {open}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const OUT=path.join(env.WORK,'nck161');fs.mkdirSync(OUT,{recursive:true});const save=(n,u)=>fs.writeFileSync(path.join(OUT,n+'.png'),Buffer.from(u.split(',')[1],'base64'));
const CARS=(process.argv[2]||'keiht,keitr,kei,yaris').split(','),HQS=(process.env.HQS||'ultra,off').split(','),COL=process.env.COL||'';
const SET=hq=>JSON.stringify({agreed:'2026-10-21.1',holdPref:'landscape',season:'other',tires:'summer',quality:'high',hq,car:'yaris',carColor:COL||'red'});
(async()=>{const info={};for(const hq of HQS){const {br,pg,errs}=await open(844,390,1,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET(hq))});localStorage.setItem('snowdojo.tut','1');}`});
 try{await pg.waitForTimeout(1500);
  for(const k of CARS){const r=await pg.evaluate(async([k,hq,W,H])=>{const D=window.__dojo,E=window.__ev;if(E('hqLevel()')!==({off:0,on:1,ultra:2})[hq])E('hqSetLevel')(hq);
    D.setCar(k);const i=D.LEVELS.findIndex(l=>l.key==='okinawa');D.manual=true;D.startLevel(i);for(let n=0;n<5;n++)D.runFrame(1/60,{thr:0,brk:1,steer:0});
    await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
    const car=E('car');const cv=document.createElement('canvas');cv.width=W;cv.height=H;
    const R=new THREE.WebGLRenderer({canvas:cv,antialias:true,preserveDrawingBuffer:true});R.setPixelRatio(1);R.setSize(W,H,false);const gr=E('renderer');R.outputEncoding=gr.outputEncoding;R.toneMapping=gr.toneMapping;R.toneMappingExposure=gr.toneMappingExposure;R.setClearColor(0xd6dde4,1);
    const sc=new THREE.Scene();sc.add(new THREE.HemisphereLight(0xeef3fa,0x6a6258,.85));const L1=new THREE.DirectionalLight(0xfff4e6,.95);L1.position.set(5,8,6);sc.add(L1);const L2=new THREE.DirectionalLight(0xdfe8ff,.4);L2.position.set(-6,3,-4);sc.add(L2);
    try{const env0=E('scene').environment;if(env0)sc.environment=env0;}catch(e){}
    const g=new THREE.Mesh(new THREE.PlaneGeometry(80,80),new THREE.MeshLambertMaterial({color:0x7a8188}));g.rotation.x=-Math.PI/2;sc.add(g);
    const par=car.parent,p0=car.position.clone(),q0=car.quaternion.clone();sc.add(car);car.position.set(0,0,0);car.rotation.set(0,0,0);car.updateMatrixWorld(true);
    let dc=0,tri=0;car.traverse(q=>{if(q.isMesh&&q.visible!==false){let v=true;for(let p=q;p;p=p.parent)if(p.visible===false)v=false;if(!v)return;dc++;tri+=(q.geometry.index?q.geometry.index.count:q.geometry.attributes.position.count)/3*(q.isInstancedMesh?q.count:1);}});
    const Dm=car.userData.dims,L=Dm.len,cz=(Dm.front-(Dm.rear>0?Dm.rear:-Dm.rear))/2;const cam=new THREE.PerspectiveCamera(24,W/H,.1,300);const shots={};
    const shot=(n,p,l,fov)=>{cam.fov=fov||24;cam.position.set(...p);cam.lookAt(...l);cam.updateProjectionMatrix();R.render(sc,cam);shots[n]=cv.toDataURL('image/png');};
    const h=Dm.height||1.7;shot('f',[L*1.25,h*.95,cz+L*1.55],[0,h*.45,cz]);shot('r',[-L*1.25,h*1.05,cz-L*1.55],[0,h*.45,cz]);shot('s',[L*2.3,h*.55,cz],[0,h*.5,cz],24);
    shot('t',[L*.9,h*2.6,cz-L*.9],[0,h*.35,cz],30);
    if(par)par.add(car);car.position.copy(p0);car.quaternion.copy(q0);R.dispose();
    return{shots,dc,tri:Math.round(tri),dims:Dm,type:car.userData.type,err:E('NCK.err'),msg:E('NCK.msg')};},[k,hq,1500,900]);
   for(const n in r.shots)save('p_'+hq+'_'+k+'_'+n,r.shots[n]);delete r.shots;info[hq+'/'+k]=r;console.log(hq,k,JSON.stringify(r));}
 }finally{console.log('errs',JSON.stringify(errs.slice(0,5)));await br.close();}}
 fs.writeFileSync(path.join(OUT,'p_info.json'),JSON.stringify(info,null,1));})();
