// 第二輪 R4 對照圖：夜景燈光與天氣互動。同位置同鏡頭，直拿 430×932。
// 用法：flock /home/claude/wk/chromium.lock node tools/hq/night.js <標籤> [hq=off|on|ultra]
//   APP_HTML=app/www_base/index.html → proto-HQ 基底；不設＝目前 app/www。ONLY=a,b 只拍部分。
// 輸出 tools/work/hq2_shots/raw/<標籤>_<場景>.png、info_<標籤>.json（renderer.info：calls、三角形）
const {open,frames}=require('./lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const TAG=process.argv[2]||'new',HQV=process.argv[3]||'ultra',OUT=path.join(env.WORK,'hq2_shots','raw');fs.mkdirSync(OUT,{recursive:true});
const ONLY=(process.env.ONLY||'a,b,c,d,e,f').split(',');
const CH=[0,3.6,-10,0,.2,24,55];   // 車後上方往前看（看得到頭燈照在路上）
const SHOTS={
 a:{lv:'city',tod:'night',wx:'clear',s:340,t:2.5,cam:CH},                       // 夜晚市區：頭燈＋路燈
 b:{lv:'citysnow',tod:'night',wx:'light',s:520,t:2.5,cam:CH},                   // 夜晚雪地
 c:{lv:'rain',tod:'night',wx:'clear',s:300,t:2.5,cam:CH,hl:2},                  // 雨夜（遠光）
 d:{lv:'citysnow',tod:'day',wx:'clear',s:300,t:9,cam:[2.6,4.2,8,0,0,-14,55],weave:1,fadeT:16},   // 白天雪地胎痕（從車前往後看）
 e:{lv:'citysnow',tod:'night',wx:'clear',s:212,t:2.0,cam:[3.5,2.6,-7,-9,.8,17,60]},   // 便利商店夜景
 f:{lv:'rain',tod:'night',wx:'clear',s:300,t:2.5,cam:CH,hl:1},                  // 雨夜（近光）：與 c 比遠近光
};
(async()=>{const {br,pg,errs}=await open(430,932,1);const info={};try{
 for(const k of Object.keys(SHOTS)){if(!ONLY.includes(k))continue;const S=SHOTS[k];
  const r=await pg.evaluate(async([S,HQV,DBG])=>{const D=window.__dojo,E=window.__ev;
   E('renderer').debug.checkShaderErrors=true;const st=E('settings');st.hq=HQV;st.weather=S.wx;if(E('typeof hqSetLevel')==='function')E('hqSetLevel')(HQV);else if(E('typeof hqSet')==='function')E('hqSet')(HQV!=='off');
   D.manual=true;D.camHook=null;if(E('typeof HQN')!=='undefined')E('HQN').fadeT=S.fadeT||0;E('visSetView')(false);
   const i=D.LEVELS.findIndex(l=>l.key===S.lv);D.LEVELS[i].tod=S.tod;D.startLevel(i);
   for(let n=0;n<20;n++)D.runFrame(1/60,D.coachPolicy());
   if(S.s)D.teleport(S.s,0);
   let n=0;const T=S.t*60;
   while(n<T){const p=D.coachPolicy();if(S.weave){p.steer=Math.sin(n/45)*.22;p.thr=Math.max(p.thr||0,.45);p.brk=0;}D.runFrame(1/60,p);if(S.weave){E('updateCarVisual')(1/60,performance.now());E('updateTracks')();}n++;}
   if(S.hl!=null&&E('typeof g19HlSet')==='function'){E('L').g19hl&&E('g19HlSet')(S.hl);D.runFrame(1/60,{thr:0,brk:0,steer:0});}
   const car=E('car');car.visible=true;const THREE=window.THREE;
   const V=new THREE.Vector3(),Tt=new THREE.Vector3(),c=S.cam;
   D.camHook=cam=>{car.updateMatrixWorld(true);V.set(c[0],c[1],c[2]);car.localToWorld(V);Tt.set(c[3],c[4],c[5]);car.localToWorld(Tt);cam.position.copy(V);cam.up.set(0,1,0);cam.lookAt(Tt);cam.fov=c[6];cam.updateProjectionMatrix();};
   const LK=E('LOOK');LK.drag=null;LK.yaw=LK.pitch=LK.ty=LK.tp=0;
   await new Promise(r=>{let n=0;const f=()=>{if(++n>=12)r();else requestAnimationFrame(f);};requestAnimationFrame(f);});
   const R=E('renderer');R.info.autoReset=false;R.info.reset();await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
   R.info.reset();await new Promise(r=>requestAnimationFrame(r));const out={calls:R.info.render.calls,tris:R.info.render.triangles,prog:R.info.programs.length,hl:E('typeof G19')!=='undefined'?E('G19.hl'):null,s:Math.round(E('sim.s')),dbg:DBG?E(DBG):undefined};R.info.autoReset=true;
   {let st=document.getElementById('__hqhide');if(!st){st=document.createElement('style');st.id='__hqhide';document.head.appendChild(st);}st.textContent='*{visibility:hidden!important}canvas{visibility:visible!important}';}
   return out;},[S,HQV,process.env.DBG||'']);
  await frames(pg,3);
  await pg.screenshot({path:path.join(OUT,TAG+'_'+k+'.png')});
  await pg.evaluate(()=>{document.getElementById('__hqhide').textContent='';});
  info[k]=r;console.log(k,JSON.stringify(r));}
 const f=path.join(OUT,'info_'+TAG+'.json');let old={};try{old=JSON.parse(fs.readFileSync(f,'utf8'));}catch(e){}
 fs.writeFileSync(f,JSON.stringify(Object.assign(old,info),null,1));
}finally{console.log('errs',JSON.stringify(errs.slice(0,10)));await br.close();}})();
