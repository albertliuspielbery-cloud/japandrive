// [1.4.1-SIG] 改前／改後截圖：號誌近／遠（白天、夜間、壞天氣）、ETC 通過瞬間。APP_HTML 指 main 的打包＝改前。
// 用法：TAG=before|after flock /home/claude/wk/chromium.lock timeout 900 node tools/sig141/shots.js [場景,…]
//   → tools/work/sig141/<TAG>/<場景>.png ＋ <場景>.json（目標燈在畫面上的位置，合成放大框用）
const {open,frames}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const TAG=process.env.TAG||'after',OUT=path.join(env.WORK,'sig141',TAG);fs.mkdirSync(OUT,{recursive:true});
const VW=+(process.env.VW||430),VH=+(process.env.VH||932),DPR=+(process.env.DPR||1.25);
const SC=require('./scenes.js');const ONLY=process.argv[2]?process.argv[2].split(','):null;
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:process.env.HQ||'on',car:'yaris'});
(async()=>{const {br,pg,errs}=await open(VW,VH,DPR,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.lang','zh');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{for(const sc of SC.filter(s=>!ONLY||ONLY.includes(s.id))){
   await pg.setViewportSize({width:sc.vw||VW,height:sc.vh||VH});await frames(pg,2);
   const info=await pg.evaluate(async(sc)=>{const D=window.__dojo,E=window.__ev,THREE=window.THREE;D.manual=true;D.camHook=null;
    const i=D.LEVELS.findIndex(l=>l.key===sc.key),lv=D.LEVELS[i];if(sc.tod)lv.tod=sc.tod;if(sc.lvSet)Object.assign(lv,sc.lvSet);
    const st=E('settings');st.weather=sc.weather||'clear';try{E('visSetView')(false);}catch(e){}
    if(sc.preStart)eval(sc.preStart);D.startLevel(i);const raf=()=>new Promise(r=>requestAnimationFrame(r));
    if(sc.pre)eval(sc.pre);
    for(const step of sc.steps||[]){const tp=typeof step.tp==='string'?E(step.tp):step.tp;if(tp!=null){D.teleport(tp,step.u||0);if(step.d!=null){const P=D.posAt(tp,step.d);Object.assign(D.sim,{x:P.x,z:P.z,d:step.d});}}
     for(let n=0;n<(step.n||1);n++){D.runFrame(1/60,step.inp||{thr:0,brk:1,steer:0});if(step.each)eval(step.each);}}
    if(sc.post)eval(sc.post);
    if(sc.cam){const car=E('car'),A=new THREE.Vector3(),B=new THREE.Vector3(),c=sc.cam;D.camHook=cam=>{car.updateMatrixWorld(true);A.set(...c.p);car.localToWorld(A);B.set(...c.t);car.localToWorld(B);cam.position.copy(A);cam.up.set(0,1,0);cam.lookAt(B);cam.fov=c.fov||62;cam.updateProjectionMatrix();};}
    let s2=document.getElementById('__hqhide');if(!s2){s2=document.createElement('style');s2.id='__hqhide';document.head.appendChild(s2);}s2.textContent='*{visibility:hidden!important}canvas{visibility:visible!important}';
    for(let n=0;n<(sc.settle||8);n++){if(sc.frameJs)eval(sc.frameJs);await raf();}
    // 目標燈在畫面上的位置（css px）與距離
    const out={tod:E('TOD.key')};if(sc.target){const cam=E('camera');const W=eval(sc.target);if(W){const v=new THREE.Vector3(W.x,W.y,W.z);out.dist=+v.distanceTo(cam.position).toFixed(1);v.project(cam);out.sx=(v.x*.5+.5)*innerWidth;out.sy=(-v.y*.5+.5)*innerHeight;}}
    try{const S=D.sig&&D.sig.SIG;if(S)out.sig={n:S.n,stat:S.stat,ms:+S.ms.toFixed(3)};}catch(e){}
    if(sc.report)try{out.rep=eval(sc.report);}catch(e){out.rep='ERR '+e.message;}
    return out;},sc);
   await frames(pg,2);await pg.screenshot({path:path.join(OUT,sc.id+'.png')});fs.writeFileSync(path.join(OUT,sc.id+'.json'),JSON.stringify(info));console.log(TAG,sc.id,JSON.stringify(info));}
 }finally{console.log('errs',JSON.stringify(errs.slice(0,8)));await br.close();}})();
