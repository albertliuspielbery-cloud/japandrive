// 對照圖：HQ=0（現在）／HQ=1（高畫質）各拍一組，同位置同鏡頭。輸出 tools/work/hq_shots/raw/<hq>_<名稱>.png 與 info_<hq>.json
// 用法：flock /home/claude/wk/chromium.lock node tools/hq/shots.js   （HQ=0/1，ONLY=a,b 只拍部分）
const {open,frames}=require('./lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const HQ=+(process.env.HQ||0),OUT=path.join(env.WORK,'hq_shots','raw');fs.mkdirSync(OUT,{recursive:true});
const ONLY=(process.env.ONLY||'a,b,c,d,e,f,g').split(',');
const SHOTS={
 a:{lv:'city',car:'yaris',wx:'clear',t:3.0,cam:'chase'},
 b:{lv:'city',car:'yaris',wx:'clear',t:3.0,cam:'side'},
 c:{lv:'gifu',car:'yaris',wx:'heavy',t:4.0,cam:'snow',snowT:150},
 d:{lv:'city',car:'yaris',wx:'clear',t:3.0,cam:'cockpit'},
 e:{lv:'city',car:'yaris',wx:'clear',t:3.0,cam:'trio'},
 f:{lv:'city',car:'yaris',wx:'clear',t:3.0,cam:'traffic'},
 g:{lv:'rain',car:'yaris',wx:'clear',t:3.0,cam:'rain'},
};
(async()=>{const {br,pg,errs}=await open(430,932,1);const info={};try{
 for(const k of Object.keys(SHOTS)){if(!ONLY.includes(k))continue;const S=SHOTS[k];
  const r=await pg.evaluate(async([S,HQ])=>{const D=window.__dojo,E=window.__ev;
   if(E('typeof hqSetLevel')==='function')E('hqSetLevel')(HQ?'on':'off');
   const st=E('settings');st.car=S.car;st.weather=S.wx;st.tod='day';
   D.manual=true;D.camHook=null;E('visSetView')(S.cam==='cockpit');
   const i=D.LEVELS.findIndex(l=>l.key===S.lv);D.startLevel(i);
   if(S.snowT)E('stats').t=S.snowT;
   const pol=()=>({thr:.35,brk:0,steer:0,analog:true,steerAnalog:true});
   for(let n=0;n<S.t*60;n++){D.runFrame(1/60,D.coachPolicy());}
   // freeze: no further sim; stage extras
   const car=E('car');car.visible=true;const THREE=window.THREE,camera=E('camera'),scene=E('scene');
   window.__stage=window.__stage||[];for(const o of window.__stage){scene.remove(o);}window.__stage=[];
   const mk=(type,col)=>{const f=E('typeof hqTrafficCar')==='function'?E('hqTrafficCar'):E('newCar');const o=f(col,false,type);scene.add(o);window.__stage.push(o);return o;};
   const sim=E('sim'),posAt=E('posAt'),LANE=E('LANE');
   const place=(o,ds,d,flip)=>{const p=posAt(sim.s+ds,d);o.position.set(p.x,p.y,p.z);o.rotation.set(0,p.h+(flip?Math.PI:0),0);o.visible=true;};
   // hide other npc for staged shots
   const hideNpc=()=>{for(const o of E('G19.npc'))o.visible=false;for(const t of E('TR.cars'))t.obj.visible=false;};
   const V=new THREE.Vector3(),T=new THREE.Vector3();
   const local=(x,y,z,tx,ty,tz,fov)=>cam=>{car.updateMatrixWorld(true);V.set(x,y,z);car.localToWorld(V);T.set(tx,ty,tz);car.localToWorld(T);cam.position.copy(V);cam.up.set(0,1,0);cam.lookAt(T);cam.fov=fov||50;};
   if(S.cam==='side')D.camHook=local(3.6,1.15,4.4,.1,.72,.75,34);
   if(S.cam==='snow')D.camHook=local(-2.9,3.3,-4.8,0,.95,.1,44);
   const LK=E('LOOK');LK.drag=null;LK.yaw=LK.pitch=LK.ty=LK.tp=0;if(S.cam==='cockpit'){LK.drag={};LK.ty=LK.yaw=.25;LK.tp=LK.pitch=-.12;}
   if(S.cam==='rain'){D.camHook=local(-2.2,1.7,-4.2,0,1.1,-.6,40);}
   if(S.cam==='trio'){hideNpc();car.visible=false;const a=mk('kei',0xf2f2f0),b=mk('noah',0x1d3152),c=mk('hiace',0xb9bec4);
    const p0=posAt(160,LANE),h=p0.h,R=new THREE.Vector3(Math.cos(h),0,-Math.sin(h)),f=new THREE.Vector3(Math.sin(h),0,Math.cos(h));
    const set=(o,dx,dz)=>{o.position.set(p0.x+R.x*dx+f.x*dz,p0.y,p0.z+R.z*dx+f.z*dz);o.rotation.set(0,h,0);};set(a,0,0);set(b,.15,-6.2);set(c,.3,-13.2);
    D.camHook=cam=>{cam.position.set(p0.x+f.x*10.0-R.x*3.4,p0.y+1.8,p0.z+f.z*10.0-R.z*3.4);cam.up.set(0,1,0);cam.lookAt(p0.x-f.x*2.0+R.x*.5,p0.y+.85,p0.z-f.z*2.0+R.z*.5);cam.fov=54;};}
   if(S.cam==='traffic'){hideNpc();const L=[['kei',0xf2f2f0,11,LANE,0],['hiace',0xf2f2f0,24,LANE,0],['prius',0x16181b,15,-LANE,1],['noah',0xb9bec4,30,-LANE,1],['fit',0xb3222b,38,LANE,0],['forester',0x2a4f8f,44,-LANE,1]];
    for(const[t,c,ds,d,fl]of L)place(mk(t,c),ds,d,fl);D.camHook=local(-.6,3.0,-6.5,0,1.0,14,50);}
   for(const o of window.__stage)o.updateMatrixWorld(true);
   await new Promise(r=>{let n=0;const f=()=>{if(++n>=12)r();else requestAnimationFrame(f);};requestAnimationFrame(f);});
   const R=E('renderer');R.info.autoReset=false;R.info.reset();await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
   // second RAF: measure only one frame
   R.info.reset();await new Promise(r=>requestAnimationFrame(r));const out={calls:R.info.render.calls,tris:R.info.render.triangles,geo:R.info.memory.geometries,tex:R.info.memory.textures,prog:R.info.programs.length};R.info.autoReset=true;
   {let st=document.getElementById('__hqhide');if(!st){st=document.createElement('style');st.id='__hqhide';document.head.appendChild(st);}st.textContent='*{visibility:hidden!important}canvas{visibility:visible!important}';}
   return out;},[S,HQ]);
  await frames(pg,3);
  await pg.screenshot({path:path.join(OUT,HQ+'_'+k+'.png')});
  await pg.evaluate(()=>{document.getElementById('__hqhide').textContent='';const LK=window.__ev('LOOK');LK.drag=null;LK.ty=LK.tp=0;});
  info[k]=r;console.log(k,JSON.stringify(r));}
 fs.writeFileSync(path.join(OUT,'info_'+HQ+'.json'),JSON.stringify(info,null,1));
}finally{console.log('errs',errs.slice(0,10));await br.close();}})();
