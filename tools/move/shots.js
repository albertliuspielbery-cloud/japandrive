// [1.4-LOOK] 盤點截圖：同一個腳本拍各關的正常距離／近看畫面（不改 index.html）
// 用法：flock /home/claude/wk/chromium.lock timeout 590 node tools/look/shots.js <場景檔.json> <off|on|ultra> [場景,…]
//   場景檔：{ "名稱": {lv, s, u(km/h), t(秒), cam:[鏡頭xyz, 看的點xyz, fov], tgt:'car'|'npc:<id>'|'train'|'bike'|'deer'|'bear'|'world',
//            set:{npcId:[s,d,ph]}, pre:'頁內 JS（關卡開始後執行）', post:'頁內 JS（擺好鏡頭後、截圖前）', tod, weather, season, sz:'390x600'} }
//   cam 是在 tgt 的座標系（+x＝左、+z＝前）；tgt:'world' 時 cam 用 posAt(s,d) 的路面座標：[s,d,高, s,d,高, fov]
// 輸出 tools/work/look/shots/<hq>_<場景>.png
const {open,frames}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const SF=path.resolve(env.ROOT,process.argv[2]),HQV=process.argv[3]||'on';const SC=JSON.parse(fs.readFileSync(SF,'utf8'));
const ONLY=(process.argv[4]||Object.keys(SC).join(',')).split(',').filter(k=>SC[k]);
const OUT=path.join(env.WORK,'move','shots',process.env.TAG||'cur');fs.mkdirSync(OUT,{recursive:true});
const DPR=+(process.env.DPR||2);
(async()=>{
 // 依尺寸分組開瀏覽器
 const bySz={};for(const k of ONLY){const z=SC[k].sz||'390x600';(bySz[z]=bySz[z]||[]).push(k);}
 for(const z in bySz){const SZ=z.split('x').map(Number);
 const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:HQV,car:'yaris'});
 const {br,pg,errs}=await open(SZ[0],SZ[1],DPR,{init:`window.__seed=s=>{Math.random=function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};window.__seed(777);if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.lang','zh');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{for(const k of bySz[z]){const S=SC[k];const t0=Date.now();
  try{
  const r=await pg.evaluate(async([S,HQV])=>{const D=window.__dojo,E=window.__ev,THREE=window.THREE;
   const st=E('settings');st.weather=S.weather||'clear';st.car='yaris';if(S.season)st.season=S.season;if(st.hq!==HQV)E('hqSetLevel')(HQV);
   D.manual=true;D.camHook=null;try{E('visSetView')(false);}catch(e){}try{E('QL.sample=function(){}');E('endlessSeedNext=424242');}catch(e){}
   const i=D.LEVELS.findIndex(l=>l.key===S.lv);const lv=D.LEVELS[i];if(S.tod)lv.tod=S.tod;window.__seed(1000+i);D.startLevel(i);
   for(let n=0;n<20;n++)D.runFrame(1/60,D.coachPolicy());
   if(S.pre)(0,eval)(S.pre);
   if(S.s!=null)D.teleport(S.s,(S.u||0)/3.6);
   if(S.set){D.runFrame(1/60,D.coachPolicy());for(const n of (lv._st&&lv._st.npc)||[]){const q=S.set[n.id];if(q){n.s=q[0];n.d=q[1];n.ph=q[2];n.hide=0;if(q[3]!=null)n.v=q[3];if(n.delay!=null)n.delay=0;}}}
   for(let n=0;n<(S.t||1)*60;n++)D.runFrame(1/60,S.idle?{thr:0,brk:1,steer:0,analog:true,steerAnalog:true}:D.coachPolicy());
   const car=E('car');car.visible=S.hideCar?false:true;const V=new THREE.Vector3(),Tt=new THREE.Vector3(),c=S.cam;
   const getT=()=>{const t=S.tgt||'car';if(t==='car')return car;if(t.startsWith('npc:'))return E('VIS3.objs')[t.slice(4)];if(t==='train')return E('GN.train');if(t==='bike')return E('GN.bike');if(t==='deer')return E('DEER');
    if(t==='bear'){const b=E('B14.obj');for(const q in b)if(b[q].visible)return b[q];return null;}if(t.startsWith('eval:'))return (0,eval)(t.slice(5));return null;};
   if(S.tgt==='world'){const P=E('posAt'),a=P(c[0],c[1]),b=P(c[3],c[4]);D.camHook=cam=>{cam.position.set(a.x,a.y+c[2],a.z);cam.up.set(0,1,0);cam.lookAt(b.x,b.y+c[5],b.z);cam.fov=c[6];cam.updateProjectionMatrix();};}
   else if(c){D.camHook=cam=>{const T=getT()||car;T.updateMatrixWorld(true);V.set(c[0],c[1],c[2]);T.localToWorld(V);Tt.set(c[3],c[4],c[5]);T.localToWorld(Tt);cam.position.copy(V);cam.up.set(0,1,0);cam.lookAt(Tt);cam.fov=c[6];cam.updateProjectionMatrix();};}
   const LK=E('LOOK');LK.drag=null;LK.yaw=LK.pitch=LK.ty=LK.tp=0;
   if(S.post)(0,eval)(S.post);
   await new Promise(r=>{let n=0;const f=()=>{if(++n>=12)r();else requestAnimationFrame(f);};requestAnimationFrame(f);});
   let s2=document.getElementById('__hqhide');if(!s2){s2=document.createElement('style');s2.id='__hqhide';document.head.appendChild(s2);}
   s2.textContent=S.ui?'#count{display:none!important}':'*{visibility:hidden!important}canvas{visibility:visible!important}';
   const T=getT();const R=E('renderer');return{lvl:E('hqLevel()'),s:Math.round(E('sim.s')),kmh:Math.round(D.sim.speed*3.6),tgt:T?{vis:T.visible,p:[T.position.x|0,T.position.z|0]}:null,state:D.state(),calls:R.info.render.calls,tris:R.info.render.triangles};},[S,HQV]);
  await frames(pg,3);const f=path.join(OUT,`${HQV}_${k}.png`);await pg.screenshot({path:f,timeout:240000});
  await pg.evaluate(()=>{const h=document.getElementById('__hqhide');if(h)h.textContent='';window.__dojo.camHook=null;});
  console.log(k,JSON.stringify(r),((Date.now()-t0)/1000|0)+'s');
  }catch(e){console.log('ERR',k,e.message.slice(0,300));}}
 }finally{if(errs.length)console.log('errs',JSON.stringify(errs.slice(0,6)));await br.close();}}
})();
