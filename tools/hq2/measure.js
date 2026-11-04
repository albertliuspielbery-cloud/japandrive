// 第二輪畫質：量 renderer.info（draw calls、三角形）＋拍對照圖。
// 用法：flock /home/claude/wk/chromium.lock node tools/hq2/measure.js <tag> <hq>   （hq＝off/on/ultra；APP_HTML 可指到基底 proto-HQ 的 app/www/index.html）
//   SHOT=1 另存截圖到 $RAW/<tag>_<名稱>.png；DPR（預設 2）
const {open,frames}=require('../hq/lib');const fs=require('fs'),path=require('path');
const tag=process.argv[2]||'x',HQV=process.argv[3]||'off',DPR=+(process.env.DPR||2);
const RAW=process.env.RAW||path.join(require('../lib/env').WORK,'hq2_shots','raw');fs.mkdirSync(RAW,{recursive:true});
const SHOTS={
 city:{lv:'city',tod:'day',wx:'clear',t:3.0,cam:'chase'},
 snow:{lv:'gifu',tod:'day',wx:'light',t:4.0,cam:'snow'},
 night:{lv:'rain',tod:'night',wx:'clear',t:3.0,cam:'chase'},
 cockpit:{lv:'city',tod:'day',wx:'clear',t:3.0,cam:'cockpit'},
};
const ONLY=(process.env.ONLY||Object.keys(SHOTS).join(',')).split(',');
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:HQV});
(async()=>{const {br,pg,errs}=await open(430,932,DPR,{init:`window.__AOM=${JSON.stringify(process.env.AOM||'')};if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
 const info={};try{
 info.boot=await pg.evaluate(()=>{const E=window.__ev;return{hq:E('settings.hq'),lvl:typeof E('typeof hqLevel')==='string'&&E('typeof hqLevel')==='function'?E('hqLevel()'):null,pr:E('renderer.getPixelRatio()'),w2:E('renderer.capabilities.isWebGL2')};});
 for(const k of Object.keys(SHOTS)){if(!ONLY.includes(k))continue;const S=SHOTS[k];
  const r=await pg.evaluate(async S=>{const D=window.__dojo,E=window.__ev;const st=E('settings');st.weather=S.wx;st.tod=S.tod;st.car='yaris';
   D.manual=true;D.camHook=null;E('visSetView')(S.cam==='cockpit');const i=D.LEVELS.findIndex(l=>l.key===S.lv);D.startLevel(i);
   for(let n=0;n<S.t*60;n++)D.runFrame(1/60,D.coachPolicy());
   const car=E('car'),THREE=window.THREE;const V=new THREE.Vector3(),T=new THREE.Vector3();
   const local=(x,y,z,tx,ty,tz,fov)=>cam=>{car.updateMatrixWorld(true);V.set(x,y,z);car.localToWorld(V);T.set(tx,ty,tz);car.localToWorld(T);cam.position.copy(V);cam.up.set(0,1,0);cam.lookAt(T);cam.fov=fov||50;};
   if(S.cam==='snow')D.camHook=local(-3.2,2.6,-6.5,0,1.2,4,48);
   const LK=E('LOOK');LK.drag=null;LK.yaw=LK.pitch=LK.ty=LK.tp=0;if(S.cam==='cockpit'){LK.drag={};LK.ty=LK.yaw=.25;LK.tp=LK.pitch=-.12;}
   if(window.__AOM){const P=E('HQP');if(window.__AOM==='dbg')P.cM.uniforms.dbg.value=1;if(window.__AOM==='off')P.aoOn=false;}
   await new Promise(r=>{let n=0;const f=()=>{if(++n>=14)r();else requestAnimationFrame(f);};requestAnimationFrame(f);});
   const R=E('renderer');R.info.reset();await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
   const out={calls:R.info.render.calls,tris:R.info.render.triangles,pr:R.getPixelRatio(),buf:R.domElement.width+'x'+R.domElement.height,lvl:E('typeof hqLevel')==='function'?E('hqLevel()'):null,ql:E('QL.lvl'),v22:E('V22G.ext')};
   try{const P=E('HQP');out.post=P.on?{ms:P.ms,fx:P.fx,depth:P.depth,rt:P.w+'x'+P.h,ao:P.ao.width+'x'+P.ao.height}:null;}catch(e){}
   // 一幀實際花的時間（SwiftShader，只能相對比較）
   const gl=R.getContext(),px=new Uint8Array(4);const ts=[];for(let j=0;j<6;j++){const t0=performance.now();R.render(E('scene'),E('camera'));gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);ts.push(performance.now()-t0);}ts.sort((a,b)=>a-b);out.msSW=Math.round(ts[3]);
   let st2=document.getElementById('__hqhide');if(!st2){st2=document.createElement('style');st2.id='__hqhide';document.head.appendChild(st2);}st2.textContent='*{visibility:hidden!important}canvas{visibility:visible!important}';
   return out;},S);
  await frames(pg,3);if(process.env.SHOT)await pg.screenshot({path:path.join(RAW,tag+'_'+k+'.png')});
  await pg.evaluate(()=>{document.getElementById('__hqhide').textContent='';const LK=window.__ev('LOOK');LK.drag=null;LK.ty=LK.tp=0;window.__dojo.camHook=null;});
  info[k]=r;console.log(tag,k,JSON.stringify(r));}
 fs.writeFileSync(path.join(RAW,'info_'+tag+'.json'),JSON.stringify(info,null,1));console.log('boot',JSON.stringify(info.boot));
}finally{console.log('errs',JSON.stringify(errs.slice(0,10)));await br.close();}})();
