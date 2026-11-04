// 第二輪（車子細節與反射）對照圖：同位置同鏡頭拍一組。輸出 tools/work/hq2_shots/raw/<TAG>_<名稱>.png 與 info_<TAG>.json
// 用法：python3 app/mkapp.py
//   APP_HTML=<proto-HQ 打包的 index.html> TAG=base HQV=on  flock /home/claude/wk/chromium.lock node tools/hq/shots2.js
//   TAG=new HQV=ultra flock /home/claude/wk/chromium.lock node tools/hq/shots2.js        （ONLY=b,d 只拍部分；HQV=off/on/ultra）
const {open,frames}=require('./lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const TAG=process.env.TAG||'new',HQV=process.env.HQV||'ultra',OUT=path.join(env.WORK,'hq2_shots','raw');fs.mkdirSync(OUT,{recursive:true});
const SHOTS={
 b:{lv:'city',car:'yaris',t:3.0,cam:'side'},
 d:{lv:'city',car:'yaris',t:3.0,cam:'cockpit'},
 r:{lv:'rain',car:'yaris',t:6.0,cam:'cockpit',rain:1,ck:2.9},
 c:{lv:'gifu',car:'yaris',wx:'heavy',t:4.0,cam:'snow',snowT:150,blow:1},
 f:{lv:'city',car:'yaris',t:3.0,cam:'traffic'},
 x:{lv:'city',car:'yaris',t:3.0,cam:'refl'},
};
const ONLY=(process.env.ONLY||Object.keys(SHOTS).join(',')).split(',');
(async()=>{const {br,pg,errs}=await open(430,932,1);const info={};try{
 for(const k of Object.keys(SHOTS)){if(!ONLY.includes(k))continue;const S=SHOTS[k];
  const r=await pg.evaluate(async([S,HQV])=>{const D=window.__dojo,E=window.__ev;
   const st=E('settings');st.hq=HQV;st.car=S.car;st.weather=S.wx||'clear';st.tod='day';
   try{if(D.hqSetLevel)D.hqSetLevel(HQV);else if(D.hqSet)D.hqSet(HQV!=='off');}catch(e){}            // 天空／遠景（[HQ] 光線段）
   D.manual=true;D.camHook=null;E('visSetView')(S.cam==='cockpit');
   const i=D.LEVELS.findIndex(l=>l.key===S.lv);D.startLevel(i);
   try{(E('hqRefresh')(),E('hqCarApply')());}catch(e){}
   if(S.snowT)E('stats').t=S.snowT;
   for(let n=0;n<S.t*60;n++){D.runFrame(1/60,D.coachPolicy());}
   const car=E('car');car.visible=true;const THREE=window.THREE,scene=E('scene');
   window.__stage=window.__stage||[];for(const o of window.__stage){scene.remove(o);}window.__stage=[];
   const mk=(type,col)=>{const o=E('newCar')(col,false,type);scene.add(o);window.__stage.push(o);return o;};
   const sim=E('sim'),posAt=E('posAt'),LANE=E('LANE');
   const place=(o,ds,d,flip)=>{const p=posAt(sim.s+ds,d);o.position.set(p.x,p.y,p.z);o.rotation.set(0,p.h+(flip?Math.PI:0),0);o.visible=true;};
   const hideNpc=()=>{for(const o of E('G19.npc'))o.visible=false;for(const t of E('TR.cars'))t.obj.visible=false;};
   const V=new THREE.Vector3(),T=new THREE.Vector3();
   const local=(x,y,z,tx,ty,tz,fov)=>cam=>{car.updateMatrixWorld(true);V.set(x,y,z);car.localToWorld(V);T.set(tx,ty,tz);car.localToWorld(T);cam.position.copy(V);cam.up.set(0,1,0);cam.lookAt(T);cam.fov=fov||50;};
   if(S.cam==='side')D.camHook=local(3.6,1.15,4.4,.1,.72,.75,34);
   if(S.cam==='snow')D.camHook=local(-2.9,3.3,-4.8,0,.95,.1,44);
   if(S.cam==='refl')D.camHook=local(1.75,1.05,2.6,.35,.75,.2,38);
   if(S.blow&&E('typeof HQC')==='object'&&E('HQC.uBlow'))E('HQC').uBlow.value=.55;   // 第二輪：高速吹掉約一半（模擬約 70 km/h 開 20 秒）
   const LK=E('LOOK');LK.drag=null;LK.yaw=LK.pitch=LK.ty=LK.tp=0;if(S.cam==='cockpit'){LK.drag={};LK.ty=LK.yaw=.12;LK.tp=LK.pitch=-.1;}
   if(S.cam==='traffic'){hideNpc();const L=[['kei',0xf2f2f0,11,LANE,0],['hiace',0xf2f2f0,24,LANE,0],['prius',0x16181b,15,-LANE,1],['noah',0xb9bec4,30,-LANE,1],['fit',0xb3222b,38,LANE,0],['forester',0x2a4f8f,44,-LANE,1]];
    for(const[t,c,ds,d,fl]of L){const o=mk(t,c);place(o,ds,d,fl);const w=o.userData.wheels;if(w)for(const wh of w)if(wh.children[0])wh.children[0].rotation.x+=ds*.37;}D.camHook=local(-.6,3.0,-6.5,0,1.0,14,50);}
   for(const o of window.__stage)o.updateMatrixWorld(true);
   await new Promise(r=>{let n=0;const f=()=>{if(++n>=(S.ck?3:14))r();else requestAnimationFrame(f);};requestAnimationFrame(f);});
   const R=E('renderer');R.info.autoReset=false;
   // 量 6 幀平均（極高的即時反射每幀只畫一面）
   let acc={calls:0,tris:0};for(let q=0;q<6;q++){R.info.reset();await new Promise(r=>requestAnimationFrame(r));acc.calls+=R.info.render.calls;acc.tris+=R.info.render.triangles;}
   const out={calls:Math.round(acc.calls/6),tris:Math.round(acc.tris/6),geo:R.info.memory.geometries,tex:R.info.memory.textures,prog:R.info.programs.length,hq:E('typeof hqLevel')==='function'?E('hqLevel()'):-1};
   // 不含陰影貼圖：關掉陰影更新、手動畫一幀（主畫面＋該幀的反射面）
   {const sm=R.shadowMap,au=sm.autoUpdate;sm.autoUpdate=false;sm.needsUpdate=false;R.info.reset();R.render(E('scene'),E('camera'));out.noShadow=R.info.render.calls;out.noShadowTris=R.info.render.triangles;sm.autoUpdate=au;
    const H=E('typeof HQ2')==='object'?E('HQ2.R'):null;out.cubeFace=H&&H.n?H.calls:0;}
   R.info.autoReset=true;
   if(S.ck&&E('typeof HQ2')==='object'){const H=E('HQ2'),VK=E('VCK');H.wAge.fill(30);H.wT=0;VK.wOn=false;VK.wPh=0;for(const w of VK.wip)w.th=0;H.th0=[0,0];window.__vis.ckSim(S.ck,0);}   // 雨刷從停放開始，模擬 S.ck 秒後拍
   {let st=document.getElementById('__hqhide');if(!st){st=document.createElement('style');st.id='__hqhide';document.head.appendChild(st);}st.textContent='*{visibility:hidden!important}canvas{visibility:visible!important}';}
   return out;},[S,HQV]);
  await frames(pg,S.ck?1:2);
  await pg.screenshot({path:path.join(OUT,TAG+'_'+k+'.png')});
  await pg.evaluate(()=>{document.getElementById('__hqhide').textContent='';const LK=window.__ev('LOOK');LK.drag=null;LK.ty=LK.tp=0;});
  info[k]=r;console.log(k,JSON.stringify(r));}
 fs.writeFileSync(path.join(OUT,'info_'+TAG+'.json'),JSON.stringify(info,null,1));
}finally{console.log('errs',errs.slice(0,10));await br.close();}})();
