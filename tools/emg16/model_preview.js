// [1.6-EMG] 模型升級預覽：三台車各兩個角度（高畫質）、標準畫質版、跟玩家車同框；量三角形與 draw call
// 用法：flock /home/claude/wk/chromium.lock timeout 880 node tools/emg16/model_preview.js → tools/work/emg16/m_*.png、m_info.json
const {open}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const OUT=path.join(env.WORK,'emg16');fs.mkdirSync(OUT,{recursive:true});const save=(n,u)=>fs.writeFileSync(path.join(OUT,n+'.png'),Buffer.from(u.split(',')[1],'base64'));
const SET=hq=>JSON.stringify({agreed:'2026-10-21.1',holdPref:'landscape',season:'other',tires:'summer',quality:'high',hq,car:'yaris'});
(async()=>{for(const hq of['ultra','off']){const {br,pg,errs}=await open(844,390,1,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET(hq))});localStorage.setItem('snowdojo.tut','1');}`});
 try{await pg.waitForTimeout(1500);await pg.waitForFunction(()=>window.__dojo&&window.__ev&&window.__dojo.emg16,null,{timeout:120000});
  const r=await pg.evaluate((hq)=>{const E=window.__ev,M=window.__dojo.emg16,W=1500,H=900,cv=document.createElement('canvas');cv.width=W;cv.height=H;
   const R=new THREE.WebGLRenderer({canvas:cv,antialias:true,preserveDrawingBuffer:true});R.setPixelRatio(1);R.setSize(W,H,false);const gr=E('renderer');R.outputEncoding=gr.outputEncoding;R.toneMapping=gr.toneMapping;R.toneMappingExposure=gr.toneMappingExposure;R.setClearColor(0xc9d2dc,1);
   const sc=new THREE.Scene();sc.add(new THREE.HemisphereLight(0xeef3fa,0x6a6258,.8));const k=new THREE.DirectionalLight(0xfff4e6,.95);k.position.set(5,8,6);sc.add(k);const f=new THREE.DirectionalLight(0xdfe8ff,.35);f.position.set(-6,3,-3);sc.add(f);
   try{sc.environment=null;}catch(e){}
   const g=new THREE.Mesh(new THREE.PlaneGeometry(80,80),new THREE.MeshLambertMaterial({color:0x6f767e}));g.rotation.x=-Math.PI/2;sc.add(g);const cam=new THREE.PerspectiveCamera(26,W/H,.1,300);const out={shots:{},info:{}};
   const stat=o=>{let dc=0,tri=0;o.traverse(q=>{if(q.isMesh&&q.visible!==false){dc++;tri+=(q.geometry.index?q.geometry.index.count:q.geometry.attributes.position.count)/3;}});return{dc,tri:Math.round(tri)};};
   const shot=(n,p,l,fov)=>{cam.fov=fov||26;cam.position.set(...p);cam.lookAt(...l);cam.updateProjectionMatrix();R.render(sc,cam);out.shots[n]=cv.toDataURL('image/png');};
   for(const kind of['amb','fire','pol']){const o=M.build(kind);o.visible=true;sc.add(o);o.userData.litA.visible=true;o.userData.litB.visible=true;for(const h of o.userData.halos)h.visible=true;
    const Dm=o.userData.dims,L=Dm.len;out.info[kind]=Object.assign(stat(o),{dims:Dm});
    shot(kind+'_f',[L*.85,L*.33,L*.95],[0,Dm.h*.42,0]);if(hq!=='off'){o.userData.litB.visible=false;shot(kind+'_r',[-L*.85,L*.3,-L*.95],[0,Dm.h*.45,0]);shot(kind+'_s',[L*1.5,Dm.h*.55,0],[0,Dm.h*.5,0],24);}sc.remove(o);}
   if(hq!=='off'){const car=E('newCar')(0xb03030,false,'yaris');sc.add(car);out.info.player=stat(car);const a=M.build('amb'),p=M.build('pol'),fi=M.build('fire');for(const o of[a,p,fi]){o.visible=true;sc.add(o);}
    a.position.set(-2.6,0,0);car.position.set(0,0,0);p.position.set(2.4,0,0);fi.position.set(5.2,0,-.3);for(const o of[a,p,fi]){o.userData.litA.visible=true;o.userData.litB.visible=false;}
    shot('group',[9,4.2,12],[1.6,1.0,0],30);}
   return out;},hq);
  for(const k in r.shots)save('m_'+hq+'_'+k,r.shots[k]);fs.writeFileSync(path.join(OUT,'m_info_'+hq+'.json'),JSON.stringify(r.info));console.log(hq,JSON.stringify(r.info));
 }finally{console.log('errs',JSON.stringify(errs.slice(0,6)));await br.close();}}})();
