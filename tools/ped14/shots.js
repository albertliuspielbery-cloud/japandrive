// [1.4-PED] 路人截圖（改前／改後）：在市區關的人行道上放一群人（用 window.__v23ped 資料介面，改前改後同一群人），鏡頭固定
// 用法：flock /home/claude/wk/chromium.lock timeout 880 node tools/ped14/shots.js <tag> <off|on|ultra> [場景,…]（APP_HTML 指到改前的打包＝改前；TIME=1 另量每幀繪圖時間）
// 場景：crowd（白天，16 人）、near（近看 6 人）、dusk／dawn／dayc（傍晚／清晨／白天，車停在人群旁，看真陰影）、night（夜裡）。輸出 tools/work/ped14/<tag>_<hq>_<場景>.png、<tag>_<hq>_info.json
const {open,frames}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const TAG=process.argv[2]||'x',HQV=process.argv[3]||'ultra',DPR=+(process.env.DPR||1.4);
const SC={crowd:{s:118,tod:'day',cam:[-7,-.5,2.3],look:[7,5.6,.8],fov:44,n:16},near:{s:118,tod:'day',cam:[-1.5,1.2,1.7],look:[4.5,5.8,.85],fov:40,n:16},
 dusk:{s:118,tod:'dusk',cam:[-3,1.0,1.8],look:[5,5.8,.6],fov:46,n:16,car:9},
 dawn:{s:118,tod:'dawn',cam:[-3,1.0,1.8],look:[5,5.8,.6],fov:46,n:16,car:9},dayc:{s:118,tod:'day',cam:[-3,1.0,1.8],look:[5,5.8,.6],fov:46,n:16,car:9},
 night:{s:118,tod:'night',cam:[-7,-.5,2.3],look:[7,5.6,.8],fov:44,n:16}};
const ONLY=(process.argv[4]||'crowd,near').split(',');
const OUT=path.join(env.WORK,'ped14');fs.mkdirSync(OUT,{recursive:true});
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'landscape',season:'other',tires:'summer',quality:'high',hq:HQV,car:'yaris'});
(async()=>{const {br,pg,errs}=await open(932,430,DPR,{init:`window.__seed=s=>{Math.random=function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};window.__seed(777);if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
 const info={};try{await pg.waitForTimeout(1500);await pg.waitForFunction(()=>window.__dojo&&window.__ev,null,{timeout:120000});
 for(const k of ONLY){const S=SC[k];if(!S)continue;
  const r=await pg.evaluate(async S=>{const D=window.__dojo,E=window.__ev,THREE=window.THREE;E('renderer').debug.checkShaderErrors=true;const st=E('settings');st.weather='clear';st.tod=S.tod;D.manual=true;D.camHook=null;E('visSetView')(false);
   const i=D.LEVELS.findIndex(l=>l.key==='city'),lv=D.LEVELS[i],t0=lv.tod;lv.tod=S.tod;window.__seed(1000+i);D.startLevel(i);for(let n=0;n<20;n++)D.runFrame(1/60,D.coachPolicy());D.teleport(S.s+(S.car!=null?S.car:-14),0);
   for(let n=0;n<30;n++)D.runFrame(1/60,{thr:0,brk:1,steer:0});lv.tod=t0;E('coachEl').hidden=true;const posAt=E('posAt');
   // 一群人：人行道上走路、站著聊天；型別輪流（大人、羽絨、大衣、小孩）
   const T=['adult','adult','coat','down','adult','kid','adult','coat','adult','down','adult','adult','coat','adult','kid','adult'],L=[];
   // 人行道的高度：往下打一條射線找地面（只在截圖工具裡做；遊戲裡的人由街景產生時就帶正確的高度）
   const objs=[];E('world').traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&o.geometry&&o.geometry.attributes.position&&o.visible)objs.push(o);});const rc=new THREE.Raycaster();rc.camera=E('camera');
   const gy=p=>{rc.set(new THREE.Vector3(p.x,p.y+3,p.z),new THREE.Vector3(0,-1,0));const h=rc.intersectObjects(objs,false).find(h=>h.face&&h.face.normal.y>.5);return h?h.point.y:p.y;};
   for(let j=0;j<S.n;j++){const ds=(j%8)*1.7+(j>7?.8:0),dd=j>7?6.6:5.4,p=posAt(S.s+ds,dd+(j%3)*.15);const walk=j%3!==1;L.push({id:900+j,type:T[j%T.length],x:p.x,z:p.z,y:gy(p),heading:p.h+(j%2?Math.PI:0),anim:walk?'walk':'stand',speed:walk?1.2:0});}
   window.__v23ped=L;const rf=n=>new Promise(r=>{let k=0;const f=()=>{if(++k>=n)r();else requestAnimationFrame(f);};requestAnimationFrame(f);});
   const a=posAt(S.s+S.cam[0],S.cam[1]),b=posAt(S.s+S.look[0],S.look[1]),cp=new THREE.Vector3(a.x,a.y+S.cam[2],a.z),tp=new THREE.Vector3(b.x,b.y+S.look[2],b.z);
   D.camHook=cam=>{cam.position.copy(cp);cam.up.set(0,1,0);cam.lookAt(tp);cam.fov=S.fov;cam.updateProjectionMatrix();};
   let s2=document.getElementById('__hqhide');if(!s2){s2=document.createElement('style');s2.id='__hqhide';document.head.appendChild(s2);}s2.textContent='*{visibility:hidden!important}canvas{visibility:visible!important}';
   E('renderer').shadowMap.needsUpdate=true;await rf(12);const R=E('renderer');R.info.autoReset=false;R.info.reset();await rf(1);const calls=R.info.render.calls,tris=R.info.render.triangles;R.info.autoReset=true;
   // TIME=1：同一個畫面重畫 40 次（每次都重畫陰影圖），量每幀 GPU＋CPU 時間的中位數（headless 是軟體繪圖，只拿來比改前改後）
   //   有 [1.4-PED] 時同一個畫面再量兩種：人都不進陰影 pass（noPed）、近景的人全部用預設深度材質的站姿影子（allNear＝改前的做法），只比陰影的成本
   let ms=null,msNoPed=null,msAllNear=null;if(S.time){const gl=R.getContext(),px=new Uint8Array(4),cam=E('camera'),sc=E('scene');
    const med=()=>{const t=[];for(let k=0;k<34;k++){D.camHook(cam);R.shadowMap.needsUpdate=true;const t0=performance.now();R.render(sc,cam);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);if(k>=4)t.push(performance.now()-t0);}t.sort((x,y)=>x-y);return +t[t.length>>1].toFixed(2);};
    ms=med();const P=D.p14&&D.p14.P14;if(P&&P.near){const ims=[...P.near],sv=ims.map(m=>[m.castShadow,m.customDepthMaterial]);
     ims.forEach(m=>m.castShadow=false);msNoPed=med();ims.forEach(m=>{m.castShadow=m.visible&&m.count>0;m.customDepthMaterial=undefined;});msAllNear=med();ims.forEach((m,i)=>{m.castShadow=sv[i][0];m.customDepthMaterial=sv[i][1];});}}
   const shN=E("Object.keys(V23C.types).filter(k=>V23_HUMS.has(k.split('@')[0])).reduce((a,k)=>{const m=V23C.types[k].near;return a+(m.castShadow&&m.visible?m.count:0);},0)");   // 進陰影 pass 的人數（改前改後同一算法）
   return{calls,tris,shN,ms,msNoPed,msAllNear,p14:D.p14?D.p14.stats():null,lvl:E('hqLevel()'),shAct:E('VIS2.shAct')};},Object.assign({time:!!process.env.TIME},S));
  await frames(pg,3);await pg.screenshot({path:path.join(OUT,`${TAG}_${HQV}_${k}.png`),timeout:240000});
  await pg.evaluate(()=>{window.__dojo.camHook=null;window.__v23ped=null;const h=document.getElementById('__hqhide');if(h)h.textContent='';});info[k]=r;console.log(k,JSON.stringify(r));}
 fs.writeFileSync(path.join(OUT,`${TAG}_${HQV}_info.json`),JSON.stringify(info,null,1));
 }finally{console.log('errs',JSON.stringify(errs.slice(0,8)));await br.close();}})();
