// [1.8-NIS] 二世谷路線實拍（直拿手機，遊戲引擎畫面）：先 python3 app/mkapp.py
// 用法：flock /home/claude/wk/chromium.lock timeout 880 node tools/niseko18/shots.js <tag> <off|on|ultra> [WxH] [場景,…]；DPR=2
// 輸出 tools/work/niseko18/<tag>_<hq>_<場景>.png
const {open,frames}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const TAG=process.argv[2]||'x',HQV=process.argv[3]||'on',SZ=(process.argv[4]||'390x844').split('x').map(Number),DPR=+(process.env.DPR||1);
const OUT=path.join(env.WORK,'niseko18');fs.mkdirSync(OUT,{recursive:true});
// at 路線位置、u 時速、t 開幾秒；cam：車子座標 [鏡頭 xyz, 看的點 xyz, fov]（沒寫＝遊戲自己的追車鏡頭）；ui 1＝保留遊戲介面
const S={start:{at:8,u:0,t:.1,ui:1,card:1},gal:{at:318,u:34,t:1.2,ui:1},galin:{at:372,u:34,t:1.2,ui:1},brg:{at:505,u:28,t:1,ui:1},climb:{at:1010,u:34,t:3,ui:1},snow:{at:1225,u:32,t:3,ui:1},plow:{at:1190,u:26,t:9,ui:1},
 top:{at:1575,u:26,t:1.5,ui:1},lot:{at:1596,u:12,t:.6,ui:1,lat:3},lot2:{at:1640,u:0,t:.4,d:14,yaw:1.2,ui:1},down:{at:1960,u:30,t:1.5,ui:1},shin:{at:2030,u:30,t:.8,ui:1},shmid:{at:2150,u:30,t:1,ui:1},shend:{at:2252,u:28,t:.8,ui:1},shout:{at:2284,u:27,t:1.3,ui:1},
 dn2:{at:2480,u:33,t:1,ui:1},truck:{at:2800,u:32,t:0,ui:1,truck:18},truck2:{at:2800,u:32,t:0,ui:1,truck:-12},yo0:{at:3010,u:44,t:1.2,ui:1},yo:{at:3170,u:46,t:1.5,ui:1},yo2:{at:3330,u:46,t:1,ui:1},vil0:{at:3660,u:24,t:1.5,ui:1},vil:{at:3700,u:20,t:1.8,ui:1},vil2:{at:3800,u:20,t:2,ui:1},vil3:{at:3890,u:12,t:3,ui:1},
 ck:{at:3170,u:46,t:1,ui:1,ck:1},cksnow:{at:1280,u:30,t:1.5,ui:1,ck:1},cksh:{at:2240,u:28,t:.6,ui:1,ck:1},
 z1:{at:2500,u:0,t:.1,cam:[16,6,2,40,-12,20,40]},lot4:{at:1622,u:0,t:.4,d:10.5,yaw:.62,ui:1},lot5:{at:1616,u:0,t:.4,d:9,yaw:.95,ui:1},lot3:{at:1618,u:14,t:.6,ui:1},hi1:{at:560,u:0,t:.1,cam:[60,60,-60,0,-10,40,60]},hi2:{at:2060,u:0,t:.1,cam:[30,34,-46,0,0,40,60]},hi3:{at:1640,u:0,t:.1,cam:[-26,34,-30,18,0,8,60]},hi4:{at:2500,u:0,t:.1,cam:[40,50,-60,0,0,60,60]},hi5:{at:3700,u:0,t:.1,cam:[-20,40,-50,0,0,60,60]}};
const ONLY=(process.argv[5]||Object.keys(S).join(',')).split(',');
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:HQV,car:process.env.CAR||'yaris',region:'tw'});
if(process.env.BRIEF)S.brief={brief:1};
(async()=>{const {br,pg,errs}=await open(SZ[0],SZ[1],DPR,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.lang','zh');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{for(const k of ONLY){const s=S[k]||(k==='brief'||k==='map'||k==='levels'?{page:k}:null);if(!s){console.log('沒有場景',k);continue;}const t0=Date.now();
  if(s.page){const r=await pg.evaluate(async k=>{const D=window.__dojo,E=window.__ev;D.manual=true;const i=D.LEVELS.findIndex(l=>l.key==='niseko');if(k==='levels'){D.openMenu();E('gameMenuTab')('levels');await new Promise(r=>setTimeout(r,600));const b=[...document.querySelectorAll('#levels .lv')].find(b=>/二世谷/.test(b.textContent));if(b)b.scrollIntoView({block:'center'});return{found:!!b};}
    D.openBrief(i);await new Promise(r=>setTimeout(r,900));if(k==='map'){const m=document.getElementById('gmMap');m.scrollIntoView({block:'start'});}return{h:document.documentElement.scrollHeight};},k);await frames(pg,6);await pg.screenshot({path:path.join(OUT,`${TAG}_${HQV}_${k}.png`),timeout:240000});console.log(k,JSON.stringify(r));continue;}
  const r=await pg.evaluate(async([s,HQV])=>{const D=window.__dojo,E=window.__ev;if(E('settings').hq!==HQV)E('hqSetLevel')(HQV);try{E('QL.sample=function(){}');}catch(e){}D.manual=true;D.camHook=null;E('visSetView')(!!s.ck);
   const i=D.LEVELS.findIndex(l=>l.key==='niseko');if(i<0)return{miss:1};const t1=performance.now();D.startLevel(i);const bt=Math.round(performance.now()-t1),lv=D.LEVELS[i];
   if(!s.card)E('nisCardOff(true)');const run=n=>{for(let q=0;q<n;q++)D.runFrame(1/60,D.coachPolicy());};run(5);if(s.at>8)D.teleport(s.at,s.u/3.6);
   if(s.d){const p=E('posAt')(s.at,s.d);Object.assign(D.sim,{x:p.x,z:p.z,d:s.d,psi:p.h+(s.yaw||0),u:0,v:0,speed:0});}
   if(s.truck!=null){const n=lv._st.npc.find(q=>q.id==='nt1');for(let q=0;q<1500;q++){run(1);E('updateCarVisual(1/60,performance.now());NIS.puff&&nisPuff(1/60)');if(n.ph==='go'&&n.s-D.sim.s<s.truck)break;}}else run(Math.round(s.t*60));
   const car=E('car'),THREE=window.THREE,V=new THREE.Vector3(),T=new THREE.Vector3(),c=s.cam;if(c)D.camHook=cam=>{car.updateMatrixWorld(true);V.set(c[0],c[1],c[2]);car.localToWorld(V);T.set(c[3],c[4],c[5]);car.localToWorld(T);cam.position.copy(V);cam.up.set(0,1,0);cam.lookAt(T);cam.fov=c[6];cam.updateProjectionMatrix();};
   const R=E('renderer');await new Promise(r=>{let n=0;const f=()=>{if(++n>=(s.card?6:22))r();else requestAnimationFrame(f);};requestAnimationFrame(f);});R.info.autoReset=false;R.info.reset();await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));const inf=[R.info.render.calls,R.info.render.triangles];R.info.autoReset=true;
   let h=document.getElementById('__h');if(!h){h=document.createElement('style');h.id='__h';document.head.appendChild(h);}h.textContent=s.ui?'#count{display:none!important}':'*{visibility:hidden!important}canvas{visibility:visible!important}';
   return{bt,s:Math.round(D.sim.s),d:+D.sim.d.toFixed(2),kmh:Math.round(D.sim.speed*3.6),st:D.state(),inf,far:Math.round(E('camera.far')),say:E('guide.say'),err:E('NIS.err'),stat:E('NIS.stat')};},[s,HQV]);
  await frames(pg,2);await pg.screenshot({path:path.join(OUT,`${TAG}_${HQV}_${k}.png`),timeout:240000});await pg.evaluate(()=>{const h=document.getElementById('__h');if(h)h.textContent='';window.__dojo.camHook=null;});
  console.log(k,JSON.stringify(r),((Date.now()-t0)/1000|0)+'s');}
 }catch(e){console.log('EXC',String(e).slice(0,600));}finally{console.log('errs',JSON.stringify(errs.slice(0,8)));await br.close();}})();
