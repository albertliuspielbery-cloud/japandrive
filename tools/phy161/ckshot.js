// [1.6.1-PHY] 車內視角截圖：node tools/phy161/ckshot.js <tag> <lv> <s:kmh:秒,…>  （PHY161.ck.on 由 CK=0/1 決定；CKS=0,1 同一次開瀏覽器兩種都拍，檔名 <tag>0_／<tag>1_）
const {open,frames}=require('../hq/lib');const fs=require('fs'),path=require('path');
const TAG=process.argv[2]||'x',LV=process.argv[3]||'hakone',PTS=(process.argv[4]||'400:20:1').split(','),OUT=process.env.OUT||'/home/claude/wk/T161PHY/tools/work/phy161';fs.mkdirSync(OUT,{recursive:true});
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'other',tires:'summer',quality:'high',hq:process.env.HQ||'off',car:'yaris'});
(async()=>{const {br,pg,errs}=await open(390,844,2,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.lang','zh');localStorage.setItem('snowdojo.tabhint','1');localStorage.setItem('snowdojo.view','in');}`});
 for(const P of PTS){const [s,kmh,t]=P.split(':').map(Number);
  for(const CKV of (process.env.CKS||process.env.CK||'1').split(',')){
  const r=await pg.evaluate(async([LV,s,kmh,t,CK])=>{const D=window.__dojo,E=window.__ev;D.manual=true;D.camHook=null;
   const i=D.LEVELS.findIndex(l=>l.key===LV);D.startLevel(i);E('visSetView')(true);try{E('PHY161').ck.on=CK!=='0';}catch(e){}
   for(let n=0;n<10;n++)D.runFrame(1/60,D.coachPolicy());D.teleport(s,kmh/3.6);
   const hold=kmh/3.6;for(let n=0;n<t*60;n++){const p=D.coachPolicy();const v=D.sim.u;p.thr=v<hold-0.3?0.5:0;p.brk=v>hold+0.5?0.3:0;D.runFrame(1/60,p);}
   const LK=E('LOOK');if(LK){LK.drag=null;LK.yaw=LK.pitch=LK.ty=LK.tp=0;}
   await new Promise(r=>{let n=0;const f=()=>{if(++n>=6)r();else requestAnimationFrame(f);};requestAnimationFrame(f);});
   const cam=E('camera'),T=window.THREE,py=D=>{const q=E('posAt')(Math.min(D.sim.s+D,E('totalLen')-1),D.sim.d);const v=new T.Vector3(q.x,q.y,q.z).project(cam);return Math.round((1-v.y)/2*innerHeight);};let ry={};try{for(const d of [20,40]){const q=E('posAt')(Math.min(D.sim.s+d,E('totalLen')-1),D.sim.d);const v=new T.Vector3(q.x,q.y,q.z).project(cam);ry['y'+d]=Math.round((1-v.y)/2*innerHeight);}}catch(e){ry.err=String(e);}let ckp=null,dy=null;try{ckp=+(E('PHY161').ck.p*180/Math.PI).toFixed(2);dy=+(E('PHY161').ck.app?E('PHY161').ck.dy*100:0).toFixed(1);}catch(e){}
   return{s:Math.round(D.sim.s),g:+(E('L').grade(D.sim.s)*100).toFixed(1),kmh:Math.round(D.sim.speed*3.6),ck:E('VIEW.cockpit'),ckp,dy,ry,state:D.state()};},[LV,s,kmh,t,CKV]);
  await frames(pg,2);const f=path.join(OUT,`${TAG}${process.env.CKS?CKV:''}_${LV}_${s}.png`);await pg.screenshot({path:f,timeout:240000});console.log(f,JSON.stringify(r));}}
 console.log('errs',errs.slice(0,5));await br.close();})();
