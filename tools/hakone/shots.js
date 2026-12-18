// [1.6-HAKONE] 箱根截圖（直拿手機）：PROTO=1 用設計預覽的原型關卡（tools/hakone/proto.js），不設就用正式關卡（index.html 的 [1.6-HAKONE]）
// 用法（先 python3 app/mkapp.py）：flock /home/claude/wk/chromium.lock timeout 880 node tools/hakone/shots.js <tag> <off|on|ultra> [WxH] [場景,…]
// 環境變數：SEASON=winter|autumn|summer  TOD=dawn|day|dusk  FOG=1
// 輸出 tools/work/hakone/raw/<tag>_<hq>_<場景>.png；之後 python3 tools/hakone/compose.py 合成到 /home/claude/out16/hak/
const {open,frames}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const PROTO=require('./proto.js');
const TAG=process.argv[2]||'x',HQV=process.argv[3]||'on',SZ=(process.argv[4]||'390x844').split('x').map(Number),DPR=+(process.env.DPR||2);
const OUT=path.join(env.WORK,'hakone','raw');fs.mkdirSync(OUT,{recursive:true});
const OPT={season:process.env.SEASON||'winter',tod:process.env.TOD||'dawn',fog:!!process.env.FOG};
// cam：[車的座標系 鏡頭位置 xyz, 看的點 xyz, fov]；+x＝車的左邊。at：路線位置（可用 E.*、A[i]＝第 i 個髮夾彎）
const CH=[.4,2.6,-7.4,0,1.4,24,56];
const SHOTS={
 town:{at:'E.CW-34',u:18,t:2.4,cam:CH,ui:1},
 townP:{at:'E.CW-30',u:12,t:1.6,cam:[.4,2.7,-7.6,0,1.4,24,54],ui:1,peds:[['ky1',-1.4],['ky2',2.2]]},
 town2:{at:'E.CW-60',u:0,t:.2,cam:[-7,9,-14,1,1,34,56]},
 hp:{at:'A[2].s0-30',u:16,t:.5,cam:[.6,4.2,-9,-6,0,30,58],ui:1,bus:['A[2].s0+(A[2].s1-A[2].s0)*.55',-1.2]},
 hpTop:{at:'A[1].s1+8',u:0,t:.2,cam:[-36,46,-30,10,0,40,55]},
 hpH:{at:'A[2].s0-34',u:0,t:.3,cam:[-8,16,-20,-2,0,34,56],bus:['A[2].s0+(A[2].s1-A[2].s0)*.5',-1.0]},
 hpH2:{at:'A[2].s0-16',u:0,t:.3,cam:[-3,15,-11,6,-1,20,56],bus:['A[2].s0+(A[2].s1-A[2].s0)*.45',-1.0]},
 rail:{at:'E.RAIL-80',u:20,t:9,train:14,cam:[.4,3.6,-9.5,-.4,1.5,14,60],ui:1},
 rail2:{at:'E.RAIL-80',u:20,t:16.2,cam:[.4,3.6,-9.5,-.4,1.5,14,60]},
 rail3:{at:'E.RAIL-80',u:20,t:14,cam:[.4,3.6,-9.5,-.4,1.5,14,60]},
 ice:{at:'E.ICE[0]+20',u:24,t:.6,cam:[.4,2.2,-6.6,0,.6,20,56],ui:1},
 lake:{at:'E.LAKE[0]+90',u:20,t:.6,cam:[1.2,3.2,-8,-3,1.6,24,60],fuji:-.18,ui:1},
 lake2:{at:'E.LAKE[0]+120',u:0,t:.2,cam:[3,6,-10,-14,2,30,58],fuji:-.45},
 // 完成圖（正式關卡；鏡頭 far 照遊戲，不另外拉遠）
 G1:{at:'E.CW-30',u:12,t:1.6,cam:[.4,2.7,-7.6,0,1.4,24,54],ui:1,peds:[['ky1',-1.4],['ky2',2.2]],real:1},
 G2:{at:'A[2].s0-16',u:0,t:.3,cam:[-3,11,-12,5,0,22,56],bus:['A[2].s0+(A[2].s1-A[2].s0)*.45',-.3],real:1},
 G3:{at:'E.RAIL-80',u:20,t:9,train:14,cam:[.4,3.6,-9.5,-.4,1.5,14,60],ui:1,real:1},
 G4:{at:'E.LAKE[0]+60',u:22,t:.6,cam:[.9,3.0,-8,-2.2,1.6,24,58],ui:1,real:1},
 G5:{at:'E.BOARD-45',u:30,t:.4,cam:[.4,2.6,-7.4,0,1.4,24,56],ui:1,real:1},
 G6:{at:'E.ICE[0]+20',u:20,t:.6,cam:[.4,2.2,-6.6,0,.6,20,56],ui:1,real:1},
 G7:{at:'A[1].s1+8',u:0,t:.2,cam:[-36,46,-30,10,0,40,55],real:1},
 G8:{at:'A[5].s1+20',u:20,t:.5,cam:[.4,2.6,-7.4,0,1.4,24,56],ui:1,real:1},
};
const ONLY=(process.argv[5]||Object.keys(SHOTS).join(',')).split(',');
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'other',tires:'summer',quality:'high',hq:HQV,car:'yaris'});
(async()=>{const {br,pg,errs}=await open(SZ[0],SZ[1],DPR,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.lang','zh');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{if(process.env.PROTO){const idx=await pg.evaluate(src=>window.__ev(src),PROTO(OPT));console.log('level idx',idx);}
  for(const k of ONLY){const S=SHOTS[k];if(!S)continue;const t0=Date.now();
  const r=await pg.evaluate(async([S,HQV])=>{const D=window.__dojo,Ev=window.__ev;
   const st=Ev('settings');st.weather='clear';st.car='yaris';if(st.hq!==HQV)Ev('hqSetLevel')(HQV);
   D.manual=true;D.camHook=null;Ev('visSetView')(false);
   const i=D.LEVELS.findIndex(l=>l.key==='hakone');const lv=D.LEVELS[i];D.startLevel(i);
   const E=lv.nk,A=E.arcs;
   for(let n=0;n<20;n++)D.runFrame(1/60,D.coachPolicy());D.teleport(eval(S.at),(S.u||0)/3.6);
   if(S.bus){D.runFrame(1/60,D.coachPolicy());const b=lv._st.npc.find(n=>n.id==='hkb');Object.assign(b,{s:eval(S.bus[0]),d:S.bus[1],hide:0,ph:S.real?'shot':b.ph,v:0});}
   for(let n=0;n<S.t*60;n++)D.runFrame(1/60,D.coachPolicy());
   if(S.peds)for(const [id,d] of S.peds){const p=lv._st.npc.find(n=>n.id===id);if(p)Object.assign(p,{hide:0,d,ph:'walk',t0:-99,v:0,vw:0});}
   if(S.train){const tr=Ev('GN.train'),c0=Ev('posAt')(E.RAIL,0);let n=0;for(;n<1200;n++){D.runFrame(1/60,D.coachPolicy());if(tr&&tr.visible&&Math.hypot(tr.position.x-c0.x,tr.position.z-c0.z)<S.train)break;}S._tw=n;}
   const FJ=Ev('FJ');if(S.fuji!=null&&FJ.fuji&&!S.real){const p=Ev('posAt')(eval(S.at)+40,0);FJ.fuji.position.set(Math.sin(p.h+S.fuji)*560,0,Math.cos(p.h+S.fuji)*560);FJ.fuji.visible=true;}
   const car=Ev('car');car.visible=true;const THREE=window.THREE;const V=new THREE.Vector3(),Tt=new THREE.Vector3(),c=S.cam;
   if(c)D.camHook=cam=>{car.updateMatrixWorld(true);V.set(c[0],c[1],c[2]);car.localToWorld(V);Tt.set(c[3],c[4],c[5]);car.localToWorld(Tt);cam.position.copy(V);cam.up.set(0,1,0);cam.lookAt(Tt);cam.fov=c[6];if(!S.real)cam.far=Math.max(cam.far,2000);cam.updateProjectionMatrix();};
   const LK=Ev('LOOK');LK.drag=null;LK.yaw=LK.pitch=LK.ty=LK.tp=0;
   await new Promise(r=>{let n=0;const f=()=>{if(++n>=14)r();else requestAnimationFrame(f);};requestAnimationFrame(f);});
   let s2=document.getElementById('__hqhide');if(!s2){s2=document.createElement('style');s2.id='__hqhide';document.head.appendChild(s2);}
   s2.textContent=S.ui?'#count{display:none!important}':'*{visibility:hidden!important}canvas{visibility:visible!important}';
   return{hkT:!!Ev('GN.train&&GN.train.userData.hkTrain'),rim:Ev('HK.rim'),tw:S._tw,s:Math.round(Ev('sim.s')),kmh:Math.round(D.sim.speed*3.6),say:Ev('guide.say'),state:D.state(),nkErr:Ev('NK').err,trees:Ev('NK').trees,len:Math.round(Ev('totalLen')),rail:E.RAIL,spots:Ev('GRU.spots.length'),gates:Ev('GRU.gates.length'),bus:JSON.stringify((lv._st.npc.find(n=>n.id==='hkb')||{})),busObj:!!Ev('VIS3.objs.hkb'),ph:Ev('GRU.spots.map(s=>s.k+":"+(s.st&&s.st.ph))').join()};},[S,HQV]);
  await frames(pg,3);const f=path.join(OUT,`${TAG}_${HQV}_${k}.png`);await pg.screenshot({path:f,timeout:240000});
  await pg.evaluate(()=>{const h=document.getElementById('__hqhide');if(h)h.textContent='';window.__dojo.camHook=null;});
  console.log(k,JSON.stringify(r),((Date.now()-t0)/1000|0)+'s');}
 }finally{console.log('errs',JSON.stringify(errs.slice(0,10)));await br.close();}})();
