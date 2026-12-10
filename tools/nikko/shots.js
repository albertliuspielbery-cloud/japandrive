// [1.5-NIKKO] 日光いろは坂截圖（直拿手機）：設計預覽（原型）與完成圖（G1～G6，有 HUD 的是遊戲畫面）
// 用法（先 python3 app/mkapp.py）：flock /home/claude/wk/chromium.lock timeout 900 node tools/nikko/shots.js <tag> <off|on|ultra> [WxH] [場景,…]
// 輸出 tools/work/nikko/raw/<tag>_<hq>_<場景>.png；之後 python3 tools/nikko/compose.py 合成到 /home/claude/out15/nikko/
const {open,frames}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const TAG=process.argv[2]||'x',HQV=process.argv[3]||'on',SZ=(process.argv[4]||'390x844').split('x').map(Number),DPR=+(process.env.DPR||2);
const OUT=path.join(env.WORK,'nikko','raw');fs.mkdirSync(OUT,{recursive:true});
// cam：[車的座標系 鏡頭位置 xyz, 看的點 xyz, fov]；+x＝車的左邊
const SHOTS={
 top:{s:540,u:0,t:.3,cam:[0,330,0,0,0,1,50],tod:'day'},
 hp1:{s:120,u:20,t:.6,cam:[0,2.6,-7.4,0,1.6,24,58]},
 hpA:{s:262,u:20,t:.5,cam:[0,2.6,-7.4,0,1.8,24,58]},
 hpB:{s:296,u:18,t:.3,cam:[.4,2.5,-7.2,-1,1.8,20,60]},
 sgn:{s:270,u:0,t:.2,cam:[0,1.9,1,0,0,0,30],sign:1},
 sgn0:{s:130,u:0,t:.2,cam:[0,1.9,1,0,0,0,30],sign:0},
 heroA:{s:300,u:16,t:.3,cam:[-14,22,-26,12,2,18,56]},
 hp2:{s:232,u:18,t:.6,cam:[.6,2.4,-6.8,-2,2.2,20,60]},
 hero:{s:300,u:16,t:.6,cam:[-6,16,-22,22,4,30,56]},
 hero2:{s:540,u:16,t:.6,cam:[-4,12,-16,18,5,26,58]},
 ov:{s:540,u:0,t:.3,cam:[150,140,-180,-40,0,60,55],nofog:1},
 sl:{s:250,u:0,t:.3,cam:[18,14,-10,-20,0,25,60],nofog:1},
 sl2:{s:250,u:0,t:.3,cam:[-60,30,-10,-20,0,25,60],nofog:1},
 F1:{s:284,u:22,t:.3,cam:[.4,2.6,-7.4,0,0,0,52],ui:1,sign:1},
 F2:{s:436,u:16,t:.3,cam:[-14,22,-26,12,2,18,56]},
 F3:{s:150,u:0,t:.2,cam:[0,1.9,1,0,0,0,16],sign:0},
 F4:{s:600,u:14,t:.2,cam:[-45,48,-70,25,0,45,55]},
 // 完成圖
 G1:{lv:'nikko',at:'A[2].s0-22',u:20,t:.4,cam:[.4,2.6,-7.4,0,0,0,52],ui:1,sign:2},
 G2:{lv:'nikko',at:'A[15].s0-14',u:16,t:.3,cam:[-30,34,-46,10,0,30,55],bus:['A[15].s0+10',-.1,'go']},
 G3:{lv:'nikko',at:'lv.nk.AKE.Q-40',u:22,t:.6,cam:[.6,2.7,-7.6,0,1.4,24,56],ui:1,bus:['lv.nk.AKE.Q-11',1.5,'queue']},
 G4:{lv:'nikko2',at:'A[5].s1-2',u:17,t:.4,cam:[.4,2.6,-7.4,0,1.5,24,56],ui:1,bus:['A[6].s0+3',0,'go']},
 G5:{lv:'nikko2',at:'A[21].s0-5',u:15,t:.3,cam:[.4,2.6,-7.4,0,0,0,52],ui:1,sign:21},
 G6:{lv:'nikko',at:'lv.nk.TWO+20',u:24,t:3.4,cam:[-.7,2.9,-8,-3.2,1.2,30,58],ui:1},
 G7:{lv:'nikko',at:'lv.nk.TUN[0]-40',u:30,t:1.2,cam:[.3,2.6,-7.4,0,1.6,26,56],ui:1},
 G7f:{lv:'nikko',at:'lv.nk.TUN[0]-80',u:0,t:.2,cam:[-6,16,-36,0,6,110,52]},
 G7s:{lv:'nikko',at:'lv.nk.TUN[0]-30',u:0,t:.2,cam:[-26,22,-10,4,4,36,55]},
 G7x:{lv:'nikko',at:'lv.nk.TUN[1]+30',u:0,t:.2,cam:[3,4,8,0,4,-40,55]},
};
const ONLY=(process.argv[5]||Object.keys(SHOTS).join(',')).split(',');
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'other',tires:'summer',quality:'high',hq:HQV,car:'yaris'});
(async()=>{const {br,pg,errs}=await open(SZ[0],SZ[1],DPR,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.lang','zh');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{for(const k of ONLY){const S=SHOTS[k];if(!S)continue;const t0=Date.now();
  const r=await pg.evaluate(async([S,HQV])=>{const D=window.__dojo,E=window.__ev;
   const st=E('settings');st.weather='clear';st.car='yaris';if(st.hq!==HQV)E('hqSetLevel')(HQV);
   D.manual=true;D.camHook=null;E('visSetView')(false);
   const i=D.LEVELS.findIndex(l=>l.key===(S.lv||'nikko'));if(i<0)return{err:'no level'};const lv=D.LEVELS[i];if(S.tod)lv.tod=S.tod;D.startLevel(i);
   for(let n=0;n<20;n++)D.runFrame(1/60,D.coachPolicy());const A=lv.nk.arcs,sv=typeof S.s==='function'?S.s:null;D.teleport(S.at?eval(S.at):S.s,(S.u||0)/3.6);
   if(S.bus){D.runFrame(1/60,D.coachPolicy());const b=lv._st.npc.find(n=>n.id==='nkb1');Object.assign(b,{ph:S.bus[2]||'go',hide:0,s:eval(S.bus[0]),d:S.bus[1],v:4});lv._st.busSeen=1;}
   for(let n=0;n<S.t*60;n++)D.runFrame(1/60,D.coachPolicy());
   const car=E('car');car.visible=true;const THREE=window.THREE;const V=new THREE.Vector3(),Tt=new THREE.Vector3(),c=S.cam;
   const SG=S.sign!=null?E('NK').signs[S.sign]:null;let HP=null;
   if(S.hp!=null){const q=lv.nk.arcs[S.hp],m=(q.s0+q.s1)/2,pa=E('posAt'),A=pa(m,0),C=pa(m,q.dir*q.R),dx=A.x-C.x,dz=A.z-C.z,l=Math.hypot(dx,dz),h=S.hpv;
    HP={cx:A.x+dx/l*h[0],cy:A.y+h[1],cz:A.z+dz/l*h[0],tx:C.x-dx/l*h[2],ty:C.y+h[3],tz:C.z-dz/l*h[2]};}
   if(c)D.camHook=cam=>{car.updateMatrixWorld(true);V.set(c[0],c[1],c[2]);car.localToWorld(V);Tt.set(c[3],c[4],c[5]);car.localToWorld(Tt);cam.position.copy(V);if(SG)Tt.set(SG.x,SG.y+1.7,SG.z);if(HP){V.set(HP.cx,HP.cy,HP.cz);Tt.set(HP.tx,HP.ty,HP.tz);}cam.position.copy(V);cam.up.set(0,1,0);cam.lookAt(Tt);cam.fov=c[6];cam.far=Math.max(cam.far,2000);cam.updateProjectionMatrix();if(S.nofog){const f=E('scene').fog;if(f){if('density' in f)f.density=.0004;if('far' in f)f.far=1e5;}}};
   const HIDE=(S.hide||'').split(',').filter(Boolean);if(HIDE.length)E('world').traverse(o=>{if(o.isMesh&&o.material&&o.material.color&&HIDE.includes(o.material.color.getHexString())&&!o.isInstancedMesh)o.visible=false;});
   if(S.dbl){const m=E('MAT.terrain');m.side=THREE.DoubleSide;m.needsUpdate=true;}
   const LK=E('LOOK');LK.drag=null;LK.yaw=LK.pitch=LK.ty=LK.tp=0;
   await new Promise(r=>{let n=0;const f=()=>{if(++n>=14)r();else requestAnimationFrame(f);};requestAnimationFrame(f);});
   let s2=document.getElementById('__hqhide');if(!s2){s2=document.createElement('style');s2.id='__hqhide';document.head.appendChild(s2);}
   s2.textContent=S.ui?'#count{display:none!important}':'*{visibility:hidden!important}canvas{visibility:visible!important}';
   const NK=E('NK');return{lvl:E('hqLevel()'),s:Math.round(E('sim.s')),d:+D.sim.d.toFixed(2),kmh:Math.round(D.sim.speed*3.6),say:E('guide.say'),state:D.state(),nkErr:NK.err,trees:NK.trees,len:Math.round(E('totalLen'))};},[S,HQV]);
  await frames(pg,3);const f=path.join(OUT,`${TAG}_${HQV}_${k}.png`);await pg.screenshot({path:f,timeout:240000});
  await pg.evaluate(()=>{const h=document.getElementById('__hqhide');if(h)h.textContent='';window.__dojo.camHook=null;});
  console.log(k,JSON.stringify(r),((Date.now()-t0)/1000|0)+'s');}
 }finally{console.log('errs',JSON.stringify(errs.slice(0,10)));await br.close();}})();
