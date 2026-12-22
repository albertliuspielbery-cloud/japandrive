// [1.6.1-PHY] 車內群組姿態探針：node tools/phy161/grpprobe.js <s:kmh:秒,…>（車內、箱根）
// 回報：鏡頭額外俯仰 p、抬眼 dy、VCK.grp 跟車身的角度差（度）、grp 位置跟基本眼位的差（cm）、前方 20 m 路面／導航條上緣／門鏡座在畫面的 y
const {open,frames}=require('../hq/lib');
const LV=process.env.LV||'hakone',PTS=(process.argv[2]||'560:15:1').split(','),CAR=process.env.CAR||'yaris';
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'other',tires:'summer',quality:'high',hq:process.env.HQ||'off',car:CAR});
(async()=>{const {br,pg,errs}=await open(390,844,1,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.lang','zh');localStorage.setItem('snowdojo.tabhint','1');localStorage.setItem('snowdojo.view','in');}`});
 for(const P of PTS){const [s,kmh,t]=P.split(':').map(Number);
  for(const mode of (process.env.MODES||'off,body,eye').split(',')){
  const r=await pg.evaluate(async([LV,s,kmh,t,mode])=>{const D=window.__dojo,E=window.__ev,T=window.THREE;D.manual=true;D.camHook=null;
   const i=D.LEVELS.findIndex(l=>l.key===LV);D.startLevel(i);E('visSetView')(true);const K=E('PHY161').ck;K.on=mode!=='off';K.grpEye=mode==='eye';
   for(let n=0;n<10;n++)D.runFrame(1/60,D.coachPolicy());D.teleport(s,kmh/3.6);
   const hold=kmh/3.6;for(let n=0;n<t*60;n++){const p=D.coachPolicy();const v=D.sim.u;p.thr=v<hold-0.3?0.5:0;p.brk=v>hold+0.5?0.3:0;D.runFrame(1/60,p);}
   const LK=E('LOOK');if(LK){LK.drag=null;LK.yaw=LK.pitch=LK.ty=LK.tp=0;}
   await new Promise(r=>{let n=0;const f=()=>{if(++n>=4)r();else requestAnimationFrame(f);};requestAnimationFrame(f);});
   const cam=E('camera'),car=E('car'),body=car.userData.body,VCK=E('VCK');const g=VCK.grp;g.updateMatrixWorld(true);
   const qb=body.getWorldQuaternion(new T.Quaternion()).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),Math.PI));
   const qg=g.getWorldQuaternion(new T.Quaternion());const ang=+(qb.angleTo(qg)*180/Math.PI).toFixed(3);
   const py=v=>{const q=v.clone().project(cam);return Math.round((1-q.y)/2*innerHeight);};
   const road=d=>{const q=E('posAt')(Math.min(D.sim.s+d,E('totalLen')-1),D.sim.d);return py(new T.Vector3(q.x,q.y,q.z));};
   let nav=null;try{const H=E('typeof N1HUD!=="undefined"?N1HUD:null');if(H&&H.m&&H.m.visible){H.m.geometry.computeBoundingBox();const bb=H.m.geometry.boundingBox;nav=py(new T.Vector3((bb.min.x+bb.max.x)/2,bb.max.y,0).applyMatrix4(H.m.matrixWorld));}}catch(e){nav='err '+e;}
   // 車身上一點（前方引擎蓋前緣中央）在畫面上的 y（車外）＋同一點換算到 grp 座標
   const D0=car.userData.dims;const hood=py(new T.Vector3(0,D0.height*.62,D0.front-.3).applyMatrix4(body.matrixWorld));
   return{s:Math.round(D.sim.s),g:+(E('L').grade(D.sim.s)*100).toFixed(1),p:+(K.p*180/Math.PI).toFixed(2),dy:+(K.dy*100).toFixed(1),app:K.app,grpVsBodyDeg:ang,
    camY_minus_grpY_cm:+((cam.position.y-g.position.y)*100).toFixed(1),road20:road(20),road40:road(40),nav,hood};},[LV,s,kmh,t,mode]);
  console.log(mode.padEnd(5),JSON.stringify(r));}}
 console.log('errs',errs.slice(0,5));await br.close();})();
