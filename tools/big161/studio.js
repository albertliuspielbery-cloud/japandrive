// [1.6.1-BIG] 大型車棚拍：把關卡裡實際的大車物件暫時搬進棚拍場景，拍前 3/4、後 3/4、側面，並量三角形／draw call。
// 用法（先 python3 app/mkapp.py）：flock /home/claude/wk/chromium.lock node tools/big161/studio.js <tag> [hq]
//   APP_HTML 指到改前的打包＝改前。輸出 tools/work/big161/<tag>/*.png、stats.json
const {open}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const TAG=process.argv[2]||'now',HQ=process.argv[3]||'on';const OUT=path.join(env.WORK,'big161',TAG);fs.mkdirSync(OUT,{recursive:true});
const save=(n,u)=>fs.writeFileSync(path.join(OUT,n+'.png'),Buffer.from(u.split(',')[1],'base64'));
const SET=(season)=>JSON.stringify({agreed:'2026-10-21.1',holdPref:'landscape',season,tires:season==='winter'?'studless':'summer',quality:'high',hq:HQ,car:'yaris'});
const INIT=(season)=>`window.__LANG='zh';if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET(season))});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`;
const STUDIO=`window.__studio=function(list){const E=window.__ev,W=1200,H=760;let cv=window.__stc;if(!cv){cv=window.__stc=document.createElement('canvas');cv.width=W;cv.height=H;
  window.__str=new THREE.WebGLRenderer({canvas:cv,antialias:true,preserveDrawingBuffer:true});window.__str.setPixelRatio(1);window.__str.setSize(W,H,false);}
 const r=window.__str,gr=E('renderer');r.outputEncoding=gr.outputEncoding;r.toneMapping=gr.toneMapping;r.toneMappingExposure=gr.toneMappingExposure;r.setClearColor(0xcfd6de,1);
 const sc=new THREE.Scene();sc.add(new THREE.HemisphereLight(0xeef3fa,0x6a6258,.85));const k=new THREE.DirectionalLight(0xfff4e6,.95);k.position.set(5,8,6);sc.add(k);const f=new THREE.DirectionalLight(0xdfe8ff,.35);f.position.set(-6,3,-3);sc.add(f);
 const g=new THREE.Mesh(new THREE.PlaneGeometry(80,80),new THREE.MeshLambertMaterial({color:0x737a82}));g.rotation.x=-Math.PI/2;sc.add(g);const cam=new THREE.PerspectiveCamera(30,W/H,.1,300);const out={},stats={};
 for(const[name,o,len,ht]of list){if(!o){stats[name]='none';continue;}const sv={p:o.parent,pos:o.position.clone(),rot:o.rotation.clone(),vis:o.visible,sc:o.scale.clone()};
  sc.add(o);o.position.set(0,0,0);o.rotation.set(0,0,0);o.scale.set(1,1,1);o.visible=true;o.updateMatrixWorld(true);
  let tri=0,calls=0;const lvl=[];
  const shoot=(px,py,pz,ly,fov,dist)=>{cam.fov=fov||30;cam.updateProjectionMatrix();cam.position.set(px,py,pz);cam.lookAt(0,ly,0);r.render(sc,cam);return cv.toDataURL('image/png');};
  const L=len;out[name+'_f']=shoot(L*.78,L*.3,L*1.02,ht*.42,30);stats[name+'_near']={calls:r.info.render.calls,tris:r.info.render.triangles};
  out[name+'_r']=shoot(-L*.76,L*.28,-L*1.0,ht*.45,30);
  out[name+'_s']=shoot(L*1.55,ht*.5,0.001,ht*.45,30);
  // 中距離、遠距離（LOD）三角形
  shoot(L*2.6,L*.6,L*3.2,ht*.4,30);stats[name+'_mid']={calls:r.info.render.calls,tris:r.info.render.triangles};
  shoot(L*6,L*1.2,L*8,ht*.4,30);stats[name+'_far']={calls:r.info.render.calls,tris:r.info.render.triangles};
  sc.remove(o);if(sv.p)sv.p.add(o);o.position.copy(sv.pos);o.rotation.copy(sv.rot);o.scale.copy(sv.sc);o.visible=sv.vis;}
 return{out,stats};};`;
(async()=>{const all={};
 const run=async(season,fn)=>{const {br,pg,errs}=await open(844,390,1,{init:INIT(season)});
  try{await pg.waitForTimeout(1200);await pg.evaluate(c=>window.__ev(c),STUDIO);await fn(pg);}finally{if(errs.length)console.log('errs',JSON.stringify(errs.slice(0,6)));await br.close();}};
 const grab=async(pg,key,pick)=>{const r=await pg.evaluate(([key,pick])=>{const D=window.__dojo,E=window.__ev;D.manual=true;const i=D.LEVELS.findIndex(l=>l.key===key);D.openBrief(i);D.startLevel(i);
   for(let k=0;k<45;k++){D.runFrame(1/30,{thr:0,brk:1,steer:0});E('visFrame')&&0;}E('renderer').render(E('scene'),E('camera'));for(let k=0;k<25;k++)D.runFrame(1/30,{thr:0,brk:1,steer:0});E('renderer').render(E('scene'),E('camera'));
   try{E('v22tRemodel')();}catch(e){}const list=eval(pick);return window.__studio(list);},[key,pick]);for(const k in r.out)save(k,r.out[k]);Object.assign(all,r.stats);console.log(key,JSON.stringify(r.stats));};
 await run('winter',async pg=>{
  await grab(pg,'citysnow',`[['bus',D.v22tObj('bus'),10.9,3.1]]`);
  await grab(pg,'mtnsnow',`(E("VIS3.objs.t1").visible=true,E("VIS3.objs.t2").visible=true,[['truck10',D.v22tObj('t2'),9,3.6],['truck4',D.v22tObj('stk'),9,3.4],['plownpc',E('VIS3.objs.t1'),10,3.6]])`);
  await grab(pg,'biei',`(E('gameTruckObj')('salt'),E('gameTruckObj')('plow'),E('v22tRemodel')(),E('typeof big16Sweep==="function"&&big16Sweep()'),[['salt',E('GT.objs.salt'),8.8,3.4],['plow',E('GT.objs.plow'),10,3.6]])`);
 });
 await run('other',async pg=>{
  await grab(pg,'hwy',`[['truck2',D.v22tObj('g19'),5,3]]`);
  await grab(pg,'kyoto',`[['buskyoto',E('VIS3.objs.kyb1'),10.9,3.1],['truckkyoto',E('VIS3.objs.kyt1'),9,3.4]]`);
  await grab(pg,'nikko',`[['busnikko',E('VIS3.objs.nkb1'),10.9,3.1]]`);
 });
 fs.writeFileSync(path.join(OUT,'stats.json'),JSON.stringify(all,null,1));console.log('done');
})();
