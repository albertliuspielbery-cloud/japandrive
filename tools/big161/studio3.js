// [1.6.1-BIG] 電車棚拍：通勤電車（2 節）、箱根登山電車（換配色）、京都小電車；改前＝原本 mvTrainGeo(q=1)，改後＝近景高細節版
// 用法：flock /home/claude/wk/chromium.lock node tools/big161/studio3.js <tag>；APP_HTML 指改前打包＝改前 → tools/work/big161/<tag>/tr_*.png
const {open}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const TAG=process.argv[2]||'now';const OUT=path.join(env.WORK,'big161',TAG);fs.mkdirSync(OUT,{recursive:true});
const save=(n,u)=>fs.writeFileSync(path.join(OUT,n+'.png'),Buffer.from(u.split(',')[1],'base64'));
(async()=>{const {br,pg,errs}=await open(844,390,1,{init:`window.__LANG='zh';localStorage.setItem('snowdojo.settings',JSON.stringify({agreed:'2026-10-21.1',season:'other',tires:'summer',quality:'high',hq:'on',car:'yaris'}));localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');`});
 try{await pg.waitForTimeout(1200);
  const r=await pg.evaluate(async()=>{const D=window.__dojo,E=window.__ev,W=1200,H=760,cv=document.createElement('canvas');cv.width=W;cv.height=H;const r=new THREE.WebGLRenderer({canvas:cv,antialias:true,preserveDrawingBuffer:true});r.setPixelRatio(1);r.setSize(W,H,false);
   const gr=E('renderer');r.outputEncoding=gr.outputEncoding;r.toneMapping=gr.toneMapping;r.toneMappingExposure=gr.toneMappingExposure;r.setClearColor(0xcfd6de,1);
   const sc=new THREE.Scene();sc.add(new THREE.HemisphereLight(0xeef3fa,0x6a6258,.85));const k=new THREE.DirectionalLight(0xfff4e6,.95);k.position.set(5,8,6);sc.add(k);
   const g=new THREE.Mesh(new THREE.PlaneGeometry(120,120),new THREE.MeshLambertMaterial({color:0x737a82}));g.rotation.x=-Math.PI/2;sc.add(g);const cam=new THREE.PerspectiveCamera(32,W/H,.1,300);
   const out={},tris={},B=D.big16,geo=kind=>B&&B.bgTrainHi?B.bgTrainHi(kind):E('mvTrainGeo')(kind,1);
   const shot=(kind,name,views)=>{const m=new THREE.Mesh(geo(kind),E('mvTrMat')(1));m.frustumCulled=false;sc.add(m);tris[name]=Math.round(m.geometry.attributes.position.count/3);
    for(const[v,p,t]of views){cam.position.set(...p);cam.lookAt(...t);r.render(sc,cam);out[name+'_'+v]=cv.toDataURL('image/png');}sc.remove(m);};
   const emuV=[['f',[4.6,2.7,25.5],[0,1.9,18.2]],['s',[5.6,1.5,4.4],[0,1.05,3.1]],['p',[4.2,5.6,8.2],[0,3.9,5.4]],['w',[8,3,24],[0,1.9,12]]];
   shot('emu','tr_emu',emuV);shot('tram','tr_tram',[['f',[4.4,2.6,12.6],[0,1.8,5.6]],['s',[6.5,3,1],[0,2.2,1]]]);
   const i=D.LEVELS.findIndex(l=>l.key==='hakone');D.openBrief(i);D.startLevel(i);if(B)B.BIG.tr={};try{E('MV.trGhk={}');}catch(e){}
   shot('emu','tr_hk',[emuV[0],emuV[3]]);return{out,tris};});
  for(const k in r.out)save(k,r.out[k]);console.log('tris',JSON.stringify(r.tris));
 }finally{if(errs.length)console.log('errs',JSON.stringify(errs.slice(0,6)));await br.close();}})();
