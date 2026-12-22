// [1.6.1-PPL] 人形效能：市區關人行道 24 人（走／站）＋原本的路邊人群；固定鏡頭量
//   render：同一畫面重畫 34 次（每次重畫陰影圖）的中位數 ms；chars：v23Chars（含 [1.4-PED] 影子）每次的平均 ms（300 次）；calls／tris（一幀）
// 用法：node perf.js <tag> <off|on|ultra>（APP_HTML 指改前打包＝改前）→ tools/work/ppl161/perf_<tag>_<hq>.json
const {open,frames}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const TAG=process.argv[2]||'x',HQV=process.argv[3]||'on';const OUT=path.join(env.WORK,'ppl161');fs.mkdirSync(OUT,{recursive:true});
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'landscape',season:'other',tires:'summer',quality:'high',hq:HQV,car:'yaris'});
(async()=>{const {br,pg,errs}=await open(932,430,1,{init:`window.__seed=s=>{Math.random=function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};window.__seed(777);if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{await pg.waitForTimeout(1500);
 const r=await pg.evaluate(async()=>{const D=window.__dojo,E=window.__ev,THREE=window.THREE;const st=E('settings');st.weather='clear';st.tod='day';D.manual=true;D.camHook=null;E('visSetView')(false);
  const i=D.LEVELS.findIndex(l=>l.key==='city');window.__seed(1000+i);D.startLevel(i);for(let n=0;n<20;n++)D.runFrame(1/60,D.coachPolicy());const S0=104;D.teleport(S0,0);for(let n=0;n<30;n++)D.runFrame(1/60,{thr:0,brk:1,steer:0});
  E('coachEl').hidden=true;const posAt=E('posAt');const T=['adult','adult','coat','down','adult','kid','adult','coat'],L=[];
  for(let j=0;j<24;j++){const ds=(j%12)*1.4+(j>11?.7:0),dd=j>11?6.6:5.4,p=posAt(S0+6+ds,(j%2?dd:-dd)+(j%3)*.15);const walk=j%3!==1;L.push({id:900+j,type:T[j%T.length],x:p.x,z:p.z,y:p.y+.18,heading:p.h+(j%2?Math.PI:0),anim:walk?'walk':'stand',speed:walk?1.2:0});}
  window.__v23ped=L;const rf=n=>new Promise(r=>{let k=0;const f=()=>{if(++k>=n)r();else requestAnimationFrame(f);};requestAnimationFrame(f);});
  const a=posAt(S0-2,0),b=posAt(S0+20,0),cp=new THREE.Vector3(a.x,a.y+1.3,a.z),tp=new THREE.Vector3(b.x,b.y+1.0,b.z);
  D.camHook=cam=>{cam.position.copy(cp);cam.up.set(0,1,0);cam.lookAt(tp);cam.fov=55;cam.updateProjectionMatrix();};
  await rf(20);const R=E('renderer'),gl=R.getContext(),px=new Uint8Array(4),cam=E('camera'),sc=E('scene');R.info.autoReset=false;R.info.reset();await rf(1);const calls=R.info.render.calls,tris=R.info.render.triangles;R.info.autoReset=true;
  const med=()=>{const t=[];for(let k=0;k<34;k++){D.camHook(cam);R.shadowMap.needsUpdate=true;const t0=performance.now();R.render(sc,cam);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);if(k>=4)t.push(performance.now()-t0);}t.sort((x,y)=>x-y);return +t[t.length>>1].toFixed(2);};
  const ms=med();const vc=E('v23Chars');const V23=E('V23');let tc=0;for(let k=0;k<20;k++)vc();const t0=performance.now();for(let k=0;k<300;k++){V23.dt=1/60;vc();}tc=(performance.now()-t0)/300;
  // 角色 InstancedMesh 這一幀實際畫的三角形
  let ptri=0,pn=0;const V23C=E('V23C'),seen=new Set();for(const k in V23C.types){const T=V23C.types[k];for(const im of[T.near,T.far]){if(seen.has(im)||!im.visible||!im.count)continue;seen.add(im);const g=im.geometry;ptri+=(g.attributes.position.count/3)*im.count;pn+=im.count;}}
  return{calls,tris,ms,charsMs:+tc.toFixed(3),pedTris:ptri,peds:pn,lvl:E('hqLevel()')};});
  console.log(JSON.stringify(r));fs.writeFileSync(path.join(OUT,`perf_${TAG}_${HQV}.json`),JSON.stringify(r));
 }finally{console.log('errs',JSON.stringify(errs.slice(0,8)));await br.close();}})();
