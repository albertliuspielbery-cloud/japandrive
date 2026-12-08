// [1.4-KYOTO] 新路線原型截圖（直拿手機）：窄巷、平交道、北詰、渡月橋
// 用法：flock /home/claude/wk/chromium.lock timeout 900 node tools/kyoto/shots.js <tag> <off|on|ultra> [WxH] [場景,…]
// 輸出 tools/work/kyoto/raw/<tag>_<hq>_<場景>.png；之後 python3 tools/kyoto/compose.py 合成到 /home/claude/out14/kyoto/
const {open,frames}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const TAG=process.argv[2]||'x',HQV=process.argv[3]||'on',SZ=(process.argv[4]||'390x844').split('x').map(Number),DPR=+(process.env.DPR||2);
const OUT=path.join(env.WORK,'kyoto','raw');fs.mkdirSync(OUT,{recursive:true});
const CH=[0,2.7,-7.6,0,1.1,14,58];
// cam：[車的座標系 鏡頭位置 xyz, 看的點 xyz, fov]；+x＝車的左邊
const SHOTS={
 narrow:{s:690,u:16,t:1.2,cam:[0,2.3,-6.8,0,1.4,22,58]},
 rail:{s:850,u:20,t:9.2,cam:[.4,3.6,-9.5,-.4,1.5,14,60]},
 kita:{s:1912,u:14,t:1,cam:[0,2.6,-7.2,0,1.2,20,60]},
 bridge:{s:2030,u:12,t:1.2,cam:[-1.2,3.0,-8,.4,1.3,22,62]},
 bridge2:{s:2075,u:10,t:1,cam:[2.2,2.0,-5,-14,1.6,16,64]},
 stop1:{s:596,u:8,t:.5,cam:[.3,1.7,1.8,2.4,2.0,20,42]},
 gojo:{s:205,u:25,t:1,cam:[0,2.8,-8,0,1.3,22,58]},
 // 上架／完成圖（有 HUD）：NPC 先擺到畫面裡
 F1:{s:688,u:18,t:1.6,cam:[0,2.5,-7.2,0,1.3,22,58],ui:1,set:{kyc2:[712,2.05,'ride'],kyc3:[712.6,1.2,'ride'],kyc1:[742,-2.05,'ride'],pkn1:[700,3.2,'walk'],pkn2:[735,-3.2,'walk']}},
 F2:{s:850,u:20,t:11.4,cam:[.4,3.6,-9.5,-.4,1.5,14,60],ui:1},
 F3:{s:1918,u:6,t:2.2,cam:[0,2.9,-8,0,1.2,20,60],ui:1,set:{pkx1:[1951.2,-1.2,'walk'],pkx2:[1952.4,.4,'walk'],pkx3:[1953.3,-2.8,'walk']}},
 F4:{s:2040,u:12,t:1.2,cam:[-1.2,3.0,-8,.4,1.3,22,62],ui:1},
 rail2:{s:850,u:20,t:11.6,cam:[.4,3.6,-9.5,-.4,1.5,14,60]},
};
const ONLY=(process.argv[5]||Object.keys(SHOTS).join(',')).split(',');
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'other',tires:'summer',quality:'high',hq:HQV,car:'yaris'});
(async()=>{const {br,pg,errs}=await open(SZ[0],SZ[1],DPR,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.lang','zh');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{for(const k of ONLY){const S=SHOTS[k];if(!S)continue;const t0=Date.now();
  const r=await pg.evaluate(async([S,HQV])=>{const D=window.__dojo,E=window.__ev;
   const st=E('settings');st.weather='clear';st.car='yaris';if(st.hq!==HQV)E('hqSetLevel')(HQV);
   D.manual=true;D.camHook=null;E('visSetView')(false);
   const i=D.LEVELS.findIndex(l=>l.key==='kyoto');D.LEVELS[i].tod=S.tod||'day';D.startLevel(i);
   for(let n=0;n<20;n++)D.runFrame(1/60,D.coachPolicy());D.teleport(S.s,(S.u||0)/3.6);
   if(S.set){D.runFrame(1/60,D.coachPolicy());for(const n of D.LEVELS[i]._st.npc){const q=S.set[n.id];if(q){n.s=q[0];n.d=q[1];n.ph=q[2];n.hide=0;if(n.id.startsWith('pkx'))n.delay=0;}}}
   for(let n=0;n<S.t*60;n++)D.runFrame(1/60,D.coachPolicy());
   const car=E('car');car.visible=true;const THREE=window.THREE;const V=new THREE.Vector3(),Tt=new THREE.Vector3(),c=S.cam;
   if(c)D.camHook=cam=>{car.updateMatrixWorld(true);V.set(c[0],c[1],c[2]);car.localToWorld(V);Tt.set(c[3],c[4],c[5]);car.localToWorld(Tt);cam.position.copy(V);cam.up.set(0,1,0);cam.lookAt(Tt);cam.fov=c[6];cam.updateProjectionMatrix();};
   const LK=E('LOOK');LK.drag=null;LK.yaw=LK.pitch=LK.ty=LK.tp=0;
   await new Promise(r=>{let n=0;const f=()=>{if(++n>=14)r();else requestAnimationFrame(f);};requestAnimationFrame(f);});
   let s2=document.getElementById('__hqhide');if(!s2){s2=document.createElement('style');s2.id='__hqhide';document.head.appendChild(s2);}
   s2.textContent=S.ui?'#count{display:none!important}':'*{visibility:hidden!important}canvas{visibility:visible!important}';
   return{lvl:E('hqLevel()'),s:Math.round(E('sim.s')),kmh:Math.round(D.sim.speed*3.6),say:E('guide.say'),state:D.state()};},[S,HQV]);
  await frames(pg,3);const f=path.join(OUT,`${TAG}_${HQV}_${k}.png`);await pg.screenshot({path:f,timeout:240000});
  await pg.evaluate(()=>{const h=document.getElementById('__hqhide');if(h)h.textContent='';window.__dojo.camHook=null;});
  console.log(k,JSON.stringify(r),((Date.now()-t0)/1000|0)+'s');}
 }finally{console.log('errs',JSON.stringify(errs.slice(0,10)));await br.close();}})();
