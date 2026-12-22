// [1.6.1-BIG] 二輪棚拍：會動的腳踏車（instanced，三種變體）＋路邊停的速克達／機車（街景網格，在關卡裡拍）
// 用法：flock /home/claude/wk/chromium.lock node tools/big161/studio2.js <tag> [hq]；APP_HTML 指改前打包＝改前 → tools/work/big161/<tag>/bike_*.png、moto_*.png
const {open}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const TAG=process.argv[2]||'now',HQ=process.argv[3]||'on';const OUT=path.join(env.WORK,'big161',TAG);fs.mkdirSync(OUT,{recursive:true});
const save=(n,u)=>fs.writeFileSync(path.join(OUT,n+'.png'),Buffer.from(u.split(',')[1],'base64'));
const SET=(season)=>JSON.stringify({agreed:'2026-10-21.1',holdPref:'landscape',season,tires:'summer',quality:'high',hq:HQ,car:'yaris'});
(async()=>{const {br,pg,errs}=await open(844,390,1,{init:`window.__LANG='zh';localStorage.setItem('snowdojo.settings',${JSON.stringify(SET('other'))});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');`});
 pg.on('console',m=>{const t=m.text();if(t.includes('1.6.1-BIG'))console.log('W',t.slice(0,300));});
 try{await pg.waitForTimeout(1200);
  // A) 腳踏車三種變體（媽媽車、學生、觀光）
  const a=await pg.evaluate(()=>{const E=window.__ev,W=1200,H=760,cv=document.createElement('canvas');cv.width=W;cv.height=H;const r=new THREE.WebGLRenderer({canvas:cv,antialias:true,preserveDrawingBuffer:true});r.setPixelRatio(1);r.setSize(W,H,false);
   const gr=E('renderer');r.outputEncoding=gr.outputEncoding;r.toneMapping=gr.toneMapping;r.toneMappingExposure=gr.toneMappingExposure;r.setClearColor(0xcfd6de,1);
   const sc=new THREE.Scene();sc.add(new THREE.HemisphereLight(0xeef3fa,0x6a6258,.85));const k=new THREE.DirectionalLight(0xfff4e6,.95);k.position.set(5,8,6);sc.add(k);
   const g=new THREE.Mesh(new THREE.PlaneGeometry(40,40),new THREE.MeshLambertMaterial({color:0x737a82}));g.rotation.x=-Math.PI/2;sc.add(g);
   const q=1,geo=E('mvBikeGeo')(q),mat=E('mvBkMat')(q),B=E('mvBikeInst')(),im=new THREE.InstancedMesh(geo,mat,3);im.frustumCulled=false;
   for(let i=0;i<3;i++){B.iBk.setXYZW(i,.6,.8,i,.37+i*.21);B.iBk2.setXYZW(i,1,0,0,0);const m=new THREE.Matrix4().makeTranslation((i-1)*1.25,0,0);im.setMatrixAt(i,m);}
   B.iBk.needsUpdate=true;B.iBk2.needsUpdate=true;sc.add(im);const cam=new THREE.PerspectiveCamera(30,W/H,.05,100);
   cam.position.set(3.4,1.55,3.6);cam.lookAt(0,.7,0);r.render(sc,cam);const f=cv.toDataURL('image/png');cam.position.set(-3.6,1.4,2.6);cam.lookAt(0,.7,0);r.render(sc,cam);const s=cv.toDataURL('image/png');
   return{f,s,tris:geo.userData.tris};});
  save('bike_f',a.f);save('bike_s',a.s);console.log('bike tris',a.tris);
  // B) 路邊停的機車（沖繩：街景網格的 bikes 位置）
  const b=await pg.evaluate(async()=>{const D=window.__dojo,E=window.__ev,raf=()=>new Promise(r=>requestAnimationFrame(r));D.manual=true;const out={};
   for(const key of['okinawa','karuizawa']){const i=D.LEVELS.findIndex(l=>l.key===key);D.openBrief(i);D.startLevel(i);for(let n=0;n<10;n++){D.runFrame(1/60,{thr:0,brk:1,steer:0});await raf();}
    const dbg=E('V25.dbg').filter(x=>x[0]==='bikes');const R=E('renderer'),S=E('scene'),PA=E('posAt'),sz=R.getSize(new THREE.Vector2());out[key+'_n']=dbg.length;if(!dbg.length)continue;
    const [_,s,side]=dbg[Math.min(1,dbg.length-1)];D.teleport(s-30,0);for(let n=0;n<30;n++){D.runFrame(1/60,{thr:0,brk:1,steer:0});await raf();}
    const p=PA(s-1.6,side*4.6),t=PA(s+.2,side*7.0);const c=new THREE.PerspectiveCamera(40,sz.x/sz.y,.1,800);c.position.set(p.x,p.y+1.7,p.z);c.lookAt(t.x,t.y+.45,t.z);R.render(S,c);out[key]=R.domElement.toDataURL('image/png');
    const p2=PA(s+2.4,side*5.4);c.position.set(p2.x,p2.y+1.25,p2.z);c.lookAt(t.x,t.y+.45,t.z);R.render(S,c);out[key+'2']=R.domElement.toDataURL('image/png');}
   out.err=E('BIG.err');try{const L=E('bgScooterParts')([.5,.1,.1]);out.sc=L.length;}catch(e){out.scErr=e.message;}
   return out;});
  for(const k in b)if(typeof b[k]==='string')save('moto_'+k,b[k]);console.log('moto',b.okinawa_n,b.karuizawa_n,'err',b.err,b.sc,b.scErr);
 }finally{if(errs.length)console.log('errs',JSON.stringify(errs.slice(0,6)));await br.close();}})();
