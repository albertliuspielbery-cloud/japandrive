// [1.6.1-CAR] 盤點：各車型（標準／極高）三角形、draw call，加上單車預覽圖
const {open}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const OUT=path.join(env.WORK,'car161');fs.mkdirSync(OUT,{recursive:true});const save=(n,u)=>fs.writeFileSync(path.join(OUT,n+'.png'),Buffer.from(u.split(',')[1],'base64'));
const SET=hq=>JSON.stringify({agreed:'2026-10-21.1',holdPref:'landscape',season:'other',tires:'summer',quality:'high',hq,car:'yaris'});
const TYPES=(process.env.TYPES||'yaris,kei,prius,aqua,fit,sienta,freed,noah,serena,forester,alphard,hiace,ev15,rs15').split(',');
(async()=>{for(const hq of (process.env.HQS||'off,ultra').split(',')){const {br,pg,errs}=await open(844,390,1,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET(hq))});localStorage.setItem('snowdojo.tut','1');}`});
 try{await pg.waitForTimeout(1500);await pg.waitForFunction(()=>window.__dojo&&window.__ev&&window.__dojo.emg16,null,{timeout:120000});
  const r=await pg.evaluate(([hq,TYPES,shots])=>{const E=window.__ev,M=window.__dojo.emg16,W=900,H=600,cv=document.createElement('canvas');cv.width=W;cv.height=H;
   const R=new THREE.WebGLRenderer({canvas:cv,antialias:true,preserveDrawingBuffer:true});R.setPixelRatio(1);R.setSize(W,H,false);const gr=E('renderer');R.outputEncoding=gr.outputEncoding;R.toneMapping=gr.toneMapping;R.toneMappingExposure=gr.toneMappingExposure;R.setClearColor(0xc9d2dc,1);
   const sc=new THREE.Scene();sc.add(new THREE.HemisphereLight(0xeef3fa,0x6a6258,.8));const k=new THREE.DirectionalLight(0xfff4e6,.95);k.position.set(5,8,6);sc.add(k);
   const g=new THREE.Mesh(new THREE.PlaneGeometry(80,80),new THREE.MeshLambertMaterial({color:0x6f767e}));g.rotation.x=-Math.PI/2;sc.add(g);const cam=new THREE.PerspectiveCamera(26,W/H,.1,300);const out={shots:{},info:{}};
   const stat=o=>{let dc=0,tri=0;o.traverse(q=>{if((q.isMesh)&&q.visible!==false){let v=true;for(let p=q;p;p=p.parent)if(p.visible===false)v=false;if(!v)return;dc++;tri+=(q.geometry.index?q.geometry.index.count:q.geometry.attributes.position.count)/3*(q.isInstancedMesh?q.count:1);}});return{dc,tri:Math.round(tri)};};
   const shot=(n,p,l,fov)=>{cam.fov=fov||26;cam.position.set(...p);cam.lookAt(...l);cam.updateProjectionMatrix();R.render(sc,cam);out.shots[n]=cv.toDataURL('image/png');};
   const all=TYPES.map(t=>['car',t]).concat([['emg','pol'],['emg','amb']]);
   for(const [w,t] of all){let o;try{o=w==='car'?E('newCar')(0x9c1c25,false,t):M.build(t);}catch(e){out.info[t]={err:String(e)};continue;}o.visible=true;sc.add(o);const D=o.userData.dims||{};const L=D.len||4.3;out.info[t]=Object.assign(stat(o),{len:D.len,wid:D.wid});
    if(shots)shot(t,[L*.85,L*.33,L*.95],[0,(D.h||D.height||1.5)*.42,0]);sc.remove(o);}
   return out;},[hq,TYPES,!!process.env.SHOTS]);
  for(const k in r.shots)save('inv_'+hq+'_'+k,r.shots[k]);console.log(hq,JSON.stringify(r.info));
 }finally{console.log('errs',JSON.stringify(errs.slice(0,6)));await br.close();}}})();
