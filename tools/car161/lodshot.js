// [1.6.1-CAR] 單車預覽：前／後近照（方向燈亮）、LOD 0/1/2 並排、三角形數
const {open}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const OUT=path.join(env.WORK,'car161');fs.mkdirSync(OUT,{recursive:true});const save=(n,u)=>fs.writeFileSync(path.join(OUT,n+'.png'),Buffer.from(u.split(',')[1],'base64'));
const SET=hq=>JSON.stringify({agreed:'2026-10-21.1',holdPref:'landscape',season:'other',tires:'summer',quality:'high',hq,car:'yaris'});
const TYPES=(process.env.TYPES||'prius,kei,sienta').split(','),TAG=process.env.TAG||'new';
(async()=>{for(const hq of (process.env.HQS||'off').split(',')){const {br,pg,errs}=await open(844,390,1,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET(hq))});localStorage.setItem('snowdojo.tut','1');}`});
 try{await pg.waitForTimeout(1500);await pg.waitForFunction(()=>window.__dojo&&window.__ev,null,{timeout:120000});
  const r=await pg.evaluate(([TYPES])=>{const E=window.__ev,C=window.__dojo.car161,W=900,H=600,cv=document.createElement('canvas');cv.width=W;cv.height=H;
   const R=new THREE.WebGLRenderer({canvas:cv,antialias:true,preserveDrawingBuffer:true});R.setPixelRatio(1);R.setSize(W,H,false);const gr=E('renderer');R.outputEncoding=gr.outputEncoding;R.toneMapping=gr.toneMapping;R.toneMappingExposure=gr.toneMappingExposure;R.setClearColor(0xc9d2dc,1);
   const sc=new THREE.Scene();sc.add(new THREE.HemisphereLight(0xeef3fa,0x6a6258,.8));const k=new THREE.DirectionalLight(0xfff4e6,.95);k.position.set(5,8,6);sc.add(k);
   const g=new THREE.Mesh(new THREE.PlaneGeometry(200,200),new THREE.MeshLambertMaterial({color:0x6f767e}));g.rotation.x=-Math.PI/2;sc.add(g);const cam=new THREE.PerspectiveCamera(26,W/H,.1,400);const out={shots:{},info:{}};
   const stat=o=>{let dc=0,tri=0;o.traverse(q=>{if(q.isMesh){let v=true;for(let p=q;p;p=p.parent)if(p.visible===false)v=false;if(!v)return;dc++;tri+=(q.geometry.index?q.geometry.index.count:q.geometry.attributes.position.count)/3;}});return{dc,tri:Math.round(tri)};};
   const shot=(n,p,l,fov)=>{cam.fov=fov||26;cam.position.set(...p);cam.lookAt(...l);cam.updateProjectionMatrix();R.render(sc,cam);out.shots[n]=cv.toDataURL('image/png');};
   for(const t of TYPES){const o=E('newCar')(0x9c1c25,false,t);sc.add(o);const u=o.userData.c161,D=o.userData.dims,L=D.len;
    if(!u){out.info[t]={nou:1};sc.remove(o);continue;}const lod=C.lod(u.Q);const inf={};
    for(const lv of[0,1,2]){C.set(Object.assign(u,{g:o}),lv);inf['L'+lv]=stat(o);}C.set(u,0);
    if(u.tn[0])u.tn[0].visible=true;shot(t+'_f',[L*.5,1.1,L*.85],[0,.7,D.front*.6],24);shot(t+'_r',[-L*.45,1.2,-L*.85],[0,.8,-D.rear*.6],24);if(u.tn[0])u.tn[0].visible=false;
    // LOD 並排：三台同型（同距離看會一樣；這裡各放大看簡化品質）
    const o1=E('newCar')(0x9c1c25,false,t),o2=E('newCar')(0x9c1c25,false,t);for(const [q,lv,x] of[[o,0,-1],[o1,1,0],[o2,2,1]]){const uu=q.userData.c161;uu.g=q;C.set(uu,lv);q.position.set(x*(L+.6),0,0);q.rotation.y=-Math.PI/2+.5;sc.add(q);}
    shot(t+'_lod',[0,2.6,L*2.3],[0,.75,0],36);for(const q of[o,o1,o2])sc.remove(q);out.info[t]=Object.assign(inf,{add:u.Q.c161.add,cnt:u.Q.c161.cnt});}
   return out;},[TYPES]);
  for(const k in r.shots)save(TAG+'_'+hq+'_'+k,r.shots[k]);console.log(hq,JSON.stringify(r.info));
 }finally{console.log('errs',JSON.stringify(errs.slice(0,6)));await br.close();}}})();
