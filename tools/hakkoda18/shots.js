// [1.8-HKD] 八甲田截圖（引擎實拍、直拿手機）。先 python3 tools/hakkoda18/inject.py && python3 app/mkapp.py
// 用法：flock /home/claude/wk/chromium.lock timeout 880 node tools/hakkoda18/shots.js <tag> <off|on|ultra> [WxH] [場景,…]
// 輸出 tools/work/hakkoda18/raw/<tag>_<場景>.png
const {open,frames}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const TAG=process.argv[2]||'x',HQV=process.argv[3]||'on',SZ=(process.argv[4]||'390x844').split('x').map(Number),DPR=+(process.env.DPR||2);
const OUT=path.join(env.WORK,'hakkoda18','raw');fs.mkdirSync(OUT,{recursive:true});
// cam：[車的座標系 鏡頭 xyz, 看的點 xyz, fov]；+x＝車的左邊。at＝路線位置、d＝離路中心、u＝時速、t＝跑幾秒；js＝截圖前跑的式子
const SHOTS={
 brief:{page:'brief'},brief2:{page:'brief',scroll:520},map:{page:'levels'},
 foot:{at:150,u:36,t:1.2,ui:1},snow1:{at:690,u:30,t:1,ui:1},gate:{at:975,u:22,t:1,ui:1},numa:{at:1196,u:20,t:1,ui:1},
 in0:{at:1462,u:24,t:1,ui:1},in1:{at:1506,u:24,t:1,ui:1},mid:{at:1640,u:20,t:1,ui:1},ppl:{at:1676,u:14,t:4,until:'sim.s>1700',ui:1},
 top:{at:1838,u:22,t:1,ui:1},top2:{at:1905,u:0,t:.2,cam:[-.6,1.6,-9.5,.2,4.6,14,66]},bus:{at:1912,u:15,t:14,until:"(L._st.npc.find(n=>n.id==='hdb').s-sim.s)<17",ui:1},
 ck:{at:1846,u:22,t:.6,ck:1,ui:1},ck2:{at:2020,u:22,t:.6,ck:1,ui:1},pass0:{at:2286,u:28,t:.6,ui:1},pass:{at:2360,u:30,t:.8,ui:1},pass2:{at:2392,u:0,t:.2,cam:[-3.2,2.6,-9,1.6,2.0,16,62]},
 field:{at:2620,u:36,t:.8,ui:1},lot:{at:2925,u:12,t:1,ui:1},
 F2a:{at:1470,u:24,t:1,ui:1},F2b:{at:1484,u:24,t:1,ui:1},F3a:{at:1905,u:0,t:.2,cam:[-.9,1.5,-9.2,.1,4.5,14,64]},F3b:{at:1890,u:0,t:.2,cam:[-1.0,1.35,-8.8,.1,4.7,12,66]},F3c:{at:2042,u:0,t:.2,cam:[-1.2,1.4,-9,.2,4.7,14,66]},F2c:{at:1556,u:20,t:.6,ui:1},F5:{at:1912,u:15,t:14,until:"(L._st.npc.find(n=>n.id==='hdb').s-sim.s)<14.5",ui:1},F6:{at:2352,u:30,t:.7,ui:1},F4a:{at:1846,u:20,t:.5,ck:1,ui:1},F4b:{at:2026,u:20,t:.5,ck:1,ui:1},
 busF:{at:1912,u:15,t:14,until:"(L._st.npc.find(n=>n.id==='hdb').s-sim.s)<16",bus:[-.9,1.75,11.5,.3,1.75,5,42]},busG:{at:1912,u:15,t:14,until:"(L._st.npc.find(n=>n.id==='hdb').s-sim.s)<16",bus:[3.3,1.9,10.2,.2,1.7,1.5,58]},busR:{at:1912,u:15,t:14,until:"(L._st.npc.find(n=>n.id==='hdb').s-sim.s)<16",bus:[2.9,2.2,-10,.2,1.7,0,60]},
 btn:{at:2985,u:8,t:40,until:"document.querySelector('.hd18-shot')&&!document.querySelector('.hd18-shot').hidden",ui:1},card:{at:2985,u:8,t:40,until:"document.querySelector('.hd18-shot')&&!document.querySelector('.hd18-shot').hidden",ui:1,js:"document.querySelector('.hd18-shot').click()"},
 ft0:{at:98,u:20,t:.4,ui:1},ft1:{at:214,u:36,t:.6,ui:1},ft2:{at:330,u:36,t:.8,ui:1},ft3:{at:470,u:34,t:.8,ui:1},sn2:{at:590,u:32,t:.8,ui:1},suk:{at:898,u:28,t:.6,ui:1},suk2:{at:928,u:0,t:.2,cam:[-3.4,3.0,-7,9,3.2,24,58]},plw:{at:1028,u:20,t:.6,ui:1},pnd:{at:1112,u:22,t:.6,ui:1},pnd2:{at:1135,u:18,t:.6,ui:1},pnd3:{at:1118,u:0,t:.2,cam:[-3.4,3.4,-7,16,1.2,30,60]},land:{at:1846,u:20,t:.5,ck:1,ui:1},ent:{at:1448,u:22,t:.5,ui:1},ent2:{at:1476,u:22,t:.5,ui:1},fld:{at:2500,u:36,t:.8,ui:1},fld2:{at:2600,u:0,t:.2,cam:[-3.5,2.4,-8.5,8,2.4,16,58]},lt1:{at:2946,u:12,t:.6,ui:1},lt2:{at:2985,u:0,t:.2,cam:[-6,2.6,-8,5,1.8,16,58]},
 res:{at:2940,u:10,t:70,until:"(()=>{const b=document.querySelector('.hd18-shot');if(b&&!b.hidden)b.click();return state==='result';})()",ui:1,wait:6000,post:"document.getElementById('hd18Res').scrollIntoView({block:'center'})"},ppl2:{at:1684,u:14,t:9,until:'sim.s>1703',ui:1},
 over:{at:1880,u:0,t:.2,cam:[-14,24,-26,2,2,16,56]},overp:{at:2400,u:0,t:.2,cam:[-26,30,-40,6,0,40,56]}};
const ONLY=(process.argv[5]||Object.keys(SHOTS).join(',')).split(',');
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:HQV,car:process.env.CAR||'yaris',region:'tw'});
(async()=>{const {br,pg,errs}=await open(SZ[0],SZ[1],DPR,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.lang','${process.env.LANG2||'zh'}');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{for(const k of ONLY){const S=SHOTS[k];if(!S){console.log('沒有這個場景',k);continue;}const t0=Date.now();
  if(S.page){await pg.evaluate(async([p])=>{const D=window.__dojo,Ev=window.__ev;D.manual=true;if(p==='brief')Ev('openBrief')(D.LEVELS.findIndex(l=>l.key==='hakkoda'));else{D.openMenu();Ev('gameMenuTab')('levels');}},[S.page]);await pg.waitForTimeout(2500);if(S.page==='brief')await pg.waitForFunction(()=>/開始駕駛|Start/.test((document.getElementById('brGo')||{}).textContent||''),null,{timeout:60000}).catch(()=>{});if(S.scroll)await pg.evaluate(y=>{for(const e of document.querySelectorAll('#brief,#brief .sheet,#brief *'))if(e.scrollHeight>e.clientHeight+40&&getComputedStyle(e).overflowY!=='visible')e.scrollTop=y;},S.scroll);await pg.waitForTimeout(500);await pg.screenshot({path:path.join(OUT,`${TAG}_${k}.png`),timeout:240000});console.log(k);continue;}
  const r=await pg.evaluate(async([S,HQV])=>{const D=window.__dojo,Ev=window.__ev;D.manual=true;D.camHook=null;Ev('visSetView')(false);if(Ev('settings.hq')!==HQV)Ev('hqSetLevel')(HQV);
   try{Ev('QL.sample=function(){}');}catch(e){}const i=D.LEVELS.findIndex(l=>l.key==='hakkoda'),lv=D.LEVELS[i];D.startLevel(i);
   for(let n=0;n<10;n++)D.runFrame(1/60,D.coachPolicy());D.teleport(S.at,(S.u||0)/3.6);const st=lv._st;if(st)for(const q of['stopT','stopCnt'])st[q]=0;
   for(let n=0;n<S.t*60;n++){D.runFrame(1/60,D.coachPolicy());if(S.until&&Ev(S.until))break;}if(S.js)Ev(S.js);
   const car=Ev('car');car.visible=true;const T=window.THREE,V=new T.Vector3(),W=new T.Vector3(),c=S.cam;if(S.ck)Ev('visSetView')(true);
   if(c)D.camHook=cam=>{car.updateMatrixWorld(true);V.set(c[0],c[1],c[2]);car.localToWorld(V);W.set(c[3],c[4],c[5]);car.localToWorld(W);cam.position.copy(V);cam.up.set(0,1,0);cam.lookAt(W);cam.fov=c[6];cam.updateProjectionMatrix();};
   if(S.bus){const b=Ev("VIS3.objs.hdb"),q=S.bus;D.camHook=cam=>{b.updateMatrixWorld(true);V.set(q[0],q[1],q[2]);b.localToWorld(V);W.set(q[3],q[4],q[5]);b.localToWorld(W);cam.position.copy(V);cam.up.set(0,1,0);cam.lookAt(W);cam.fov=q[6];cam.updateProjectionMatrix();};}
   const LK=Ev('LOOK');LK.drag=null;LK.yaw=LK.pitch=LK.ty=LK.tp=0;Ev('cam.init=false');
   for(let q=0;q<3;q++){await new Promise(r=>setTimeout(r,130));D.runFrame(1/60,D.coachPolicy());}
   await new Promise(r=>{let n=0;const f=()=>{if(++n>=14)r();else requestAnimationFrame(f);};requestAnimationFrame(f);});
   let s2=document.getElementById('__hqhide');if(!s2){s2=document.createElement('style');s2.id='__hqhide';document.head.appendChild(s2);}
   s2.textContent=S.ui?'#count{display:none!important}':'*{visibility:hidden!important}canvas{visibility:visible!important}';
   return{s:Math.round(Ev('sim.s')),d:+Ev('sim.d').toFixed(2),kmh:Math.round(D.sim.speed*3.6),st:D.state(),err:Ev('HD18.err'),nkErr:Ev('NK').err,mt:Ev('HD18.mt&&HD18.mt.visible'),walls:Ev('HD18.mesh.length'),trees:Ev('NK').trees,tri:Ev('VIS.info&&VIS.info.triangles'),calls:Ev('VIS.info&&VIS.info.calls'),far:Math.round(Ev('camera.far')),fd:+Ev('scene.fog.density').toFixed(5),lvl:Ev('hqLevel()'),bus:JSON.stringify((lv._st.npc||[]).filter(n=>n.id==='hdb').map(n=>[n.ph,Math.round(n.s),n.hide]))};},[S,HQV]);
  await pg.waitForTimeout(S.wait||900);if(S.post){await pg.evaluate(x=>window.__ev(x),S.post);await pg.waitForTimeout(600);}await frames(pg,3);await pg.screenshot({path:path.join(OUT,`${TAG}_${k}.png`),timeout:240000});await pg.evaluate(()=>{const h=document.getElementById('__hqhide');if(h)h.textContent='';window.__dojo.camHook=null;});console.log(k,JSON.stringify(r),((Date.now()-t0)/1000|0)+'s');}
 }catch(e){console.log('例外',String(e).slice(0,900));}finally{console.log('errs',JSON.stringify(errs.slice(0,8)));const lg=await pg.evaluate(()=>{try{return window.__ev("typeof ERRLOG!=='undefined'?ERRLOG.slice(-6):[]");}catch(e){return[];}}).catch(()=>[]);if(lg.length)console.log('log',JSON.stringify(lg).slice(0,900));await br.close();}})();
