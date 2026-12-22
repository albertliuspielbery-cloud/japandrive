// [1.6.1-HKV] 箱根起點街景截圖：預設追尾視角（不設 cam）＋車內視角＋俯瞰
// 用法：flock /home/claude/wk/chromium.lock node tools/hkv/shots.js <tag> <off|on|ultra> [WxH] [場景,…]   （APP_HTML 指改前打包＝改前）
// 輸出 tools/work/hkv/raw/<tag>_<hq>_<場景>.png
const {open,frames}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const TAG=process.argv[2]||'x',HQV=process.argv[3]||'on',SZ=(process.argv[4]||'390x844').split('x').map(Number),DPR=+(process.env.DPR||2);
const OUT=path.join(env.WORK,'hkv','raw');fs.mkdirSync(OUT,{recursive:true});
const SHOTS={
 c0:{at:'12',u:0,t:.6,ui:1},          // 出發點，追尾
 c1:{at:'90',u:20,t:.6,ui:1},
 c2:{at:'150',u:20,t:.6,ui:1},        // 斑馬線／紅綠燈前
 c3:{at:'250',u:20,t:.6,ui:1},
 k0:{at:'12',u:0,t:.6,ui:1,ck:1},     // 車內
 k1:{at:'90',u:20,t:.6,ui:1,ck:1},
 k2:{at:'150',u:20,t:.6,ui:1,ck:1},
 k3:{at:'250',u:20,t:.6,ui:1,ck:1},
 top:{at:'110',u:0,t:.2,cam:[-26,60,-40,0,0,40,58]},
 top2:{at:'250',u:0,t:.2,cam:[-26,60,-40,0,0,40,58]},
 side:{at:'100',u:0,t:.2,cam:[9,5,-6,-4,2.5,22,60]},
};
const ONLY=(process.argv[5]||Object.keys(SHOTS).join(',')).split(',');
const PRE=process.env.PRE||'';const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'other',tires:'summer',quality:'high',hq:HQV,car:'yaris'});
(async()=>{const {br,pg,errs}=await open(SZ[0],SZ[1],DPR,{init:`window.__PRE=${JSON.stringify(PRE)};if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.lang','zh');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{for(const k of ONLY){const S=SHOTS[k];if(!S)continue;const t0=Date.now();
  const r=await pg.evaluate(async([S,HQV])=>{const D=window.__dojo,Ev=window.__ev;
   const st=Ev('settings');st.weather='clear';st.car='yaris';if(st.hq!==HQV)Ev('hqSetLevel')(HQV);
   D.manual=true;D.camHook=null;Ev('visSetView')(!!S.ck);
   const i=D.LEVELS.findIndex(l=>l.key==='hakone');const lv=D.LEVELS[i];D.startLevel(i);Ev('visSetView')(!!S.ck);
   for(let n=0;n<20;n++)D.runFrame(1/60,D.coachPolicy());D.teleport(eval(S.at),(S.u||0)/3.6);
   for(let n=0;n<S.t*60;n++)D.runFrame(1/60,D.coachPolicy());
   const car=Ev('car');const THREE=window.THREE;const V=new THREE.Vector3(),Tt=new THREE.Vector3(),c=S.cam;
   if(c){car.visible=true;D.camHook=cam=>{car.updateMatrixWorld(true);V.set(c[0],c[1],c[2]);car.localToWorld(V);Tt.set(c[3],c[4],c[5]);car.localToWorld(Tt);cam.position.copy(V);cam.up.set(0,1,0);cam.lookAt(Tt);cam.fov=c[6];cam.updateProjectionMatrix();};}
   if(window.__PRE)Ev(window.__PRE);const LK=Ev('LOOK');LK.drag=null;LK.yaw=LK.pitch=LK.ty=LK.tp=0;
   await new Promise(r=>{let n=0;const f=()=>{if(++n>=14)r();else requestAnimationFrame(f);};requestAnimationFrame(f);});
   let s2=document.getElementById('__hqhide');if(!s2){s2=document.createElement('style');s2.id='__hqhide';document.head.appendChild(s2);}
   s2.textContent=S.ui?'#count{display:none!important}':'*{visibility:hidden!important}canvas{visibility:visible!important}';
   const ri=Ev('renderer.info.render');return{s:Math.round(Ev('sim.s')),dc:ri.calls,tri:ri.triangles,hk:Ev('typeof HKV!=="undefined"?JSON.stringify(HKV.st):""')};},[S,HQV]);
  await frames(pg,3);const f=path.join(OUT,`${TAG}_${HQV}_${k}.png`);await pg.screenshot({path:f,timeout:240000});
  await pg.evaluate(()=>{const h=document.getElementById('__hqhide');if(h)h.textContent='';window.__dojo.camHook=null;window.__ev('visSetView')(false);});
  console.log(k,JSON.stringify(r),((Date.now()-t0)/1000|0)+'s');}
 }finally{console.log('errs',JSON.stringify(errs.slice(0,10)));await br.close();}})();
