// [1.3-FUJI] 新路線截圖（直拿手機）：中央道、隧道出口、湖畔富士山、觀光區、紅葉山路、車內導航、終點停車場
// 用法：flock /home/claude/wk/chromium.lock timeout 900 node tools/fuji/shots.js <tag> <off|on|ultra> [WxH] [場景,…]
// 輸出 tools/work/fuji/raw/<tag>_<hq>_<場景>.png；之後 python3 tools/fuji/compose.py 合成到 /home/claude/out13/fuji/
const {open,frames}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const TAG=process.argv[2]||'x',HQV=process.argv[3]||'on',SZ=(process.argv[4]||'390x844').split('x').map(Number),DPR=+(process.env.DPR||2);
const OUT=path.join(env.WORK,'fuji','raw');fs.mkdirSync(OUT,{recursive:true});
const CH=[0,2.7,-7.6,0,1.1,14,58],HI=[0,4.2,-9.5,0,1.6,30,60];
// cam：[車的座標系 鏡頭位置 xyz, 看的點 xyz, fov]；+x＝車的左邊
const SHOTS={
 hwy:{s:1930,u:76,t:2.5,cam:CH},
 tun:{s:1492,u:70,t:.8,cam:CH},
 lake:{s:2565,u:30,t:2,cam:[-2.2,3.4,-7,7,.6,14,60]},
 town:{s:2618,u:18,t:5,cam:[0,3.6,-9,0,1.2,22,58],ui:1},
 mtn:{s:3300,u:30,t:2.2,cam:CH},
 nav:{s:1650,u:80,t:2,ck:1,yaw:0,pitch:-.06,ui:1},
 park:{s:3925,u:6,t:5.5,cam:[-1.0,3.2,-8.5,1.2,1.4,30,58]},
 etc:{s:110,u:20,t:1.5,cam:CH,ui:1},
};
const ONLY=(process.argv[5]||Object.keys(SHOTS).join(',')).split(',');
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'other',tires:'summer',quality:'high',hq:HQV,car:'yaris'});
(async()=>{const {br,pg,errs}=await open(SZ[0],SZ[1],DPR,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.lang','zh');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{for(const k of ONLY){const S=SHOTS[k];if(!S)continue;const t0=Date.now();
  const r=await pg.evaluate(async([S,HQV])=>{const D=window.__dojo,E=window.__ev;
   const st=E('settings');st.weather='clear';st.car='yaris';if(st.hq!==HQV)E('hqSetLevel')(HQV);
   D.manual=true;D.camHook=null;E('visSetView')(!!S.ck);
   const i=D.LEVELS.findIndex(l=>l.key==='fuji');D.LEVELS[i].tod=S.tod||'dawn';D.startLevel(i);
   for(let n=0;n<20;n++)D.runFrame(1/60,D.coachPolicy());D.teleport(S.s,(S.u||0)/3.6);
   for(let n=0;n<S.t*60;n++)D.runFrame(1/60,D.coachPolicy());
   const car=E('car');car.visible=true;const THREE=window.THREE;const V=new THREE.Vector3(),Tt=new THREE.Vector3(),c=S.cam;
   if(c)D.camHook=cam=>{car.updateMatrixWorld(true);V.set(c[0],c[1],c[2]);car.localToWorld(V);Tt.set(c[3],c[4],c[5]);car.localToWorld(Tt);cam.position.copy(V);cam.up.set(0,1,0);cam.lookAt(Tt);cam.fov=c[6];cam.updateProjectionMatrix();};
   const LK=E('LOOK');LK.drag=null;LK.yaw=LK.pitch=LK.ty=LK.tp=0;if(S.ck){LK.drag={};LK.ty=LK.yaw=S.yaw;LK.tp=LK.pitch=S.pitch;}
   await new Promise(r=>{let n=0;const f=()=>{if(++n>=14)r();else requestAnimationFrame(f);};requestAnimationFrame(f);});
   let s2=document.getElementById('__hqhide');if(!s2){s2=document.createElement('style');s2.id='__hqhide';document.head.appendChild(s2);}
   s2.textContent=S.ui?'#count{display:none!important}':'*{visibility:hidden!important}canvas{visibility:visible!important}';
   return{lvl:E('hqLevel()'),s:Math.round(E('sim.s')),kmh:Math.round(D.sim.speed*3.6),say:E('guide.say'),fuji:E('FJ.fuji.visible'),refl:E('FJ.refl&&FJ.refl.visible'),sun:(()=>{const v=D.g23.sunDir();return[+Math.atan2(v.x,v.z).toFixed(2),+Math.asin(v.y).toFixed(2)];})(),faz:+E('FJ.az').toFixed(2),state:D.state()};},[S,HQV]);
  await frames(pg,3);const f=path.join(OUT,`${TAG}_${HQV}_${k}.png`);await pg.screenshot({path:f,timeout:240000});
  await pg.evaluate(()=>{const h=document.getElementById('__hqhide');if(h)h.textContent='';const LK=window.__ev('LOOK');LK.drag=null;LK.ty=LK.tp=0;window.__dojo.camHook=null;});
  console.log(k,JSON.stringify(r),((Date.now()-t0)/1000|0)+'s');}
 }finally{console.log('errs',JSON.stringify(errs.slice(0,10)));await br.close();}})();
