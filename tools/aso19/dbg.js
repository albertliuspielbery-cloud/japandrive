// [1.9-ASO] 除錯：畫的那一刻霧濃度、遠平面、每種材質的三角形。用法：run 同 shots.js，參數＝路線位置 [畫質]
const {open}=require('../hq/lib');const S=+process.argv[2]||2205,HQV=process.argv[3]||'on';
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'other',tires:'summer',quality:'high',hq:HQV,car:'yaris',region:'tw'});
(async()=>{const {br,pg,errs}=await open(390,844,1,{init:`localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');`});
 const r=await pg.evaluate(async S=>{const D=window.__dojo,Ev=window.__ev;D.manual=true;const i=D.LEVELS.findIndex(l=>l.key==='aso');D.startLevel(i);for(let n=0;n<10;n++)D.runFrame(1/60,D.coachPolicy());D.teleport(S,8);const out=[],log=[];const F=Ev('scene').fog;const U=Ev('sun'),W=Ev('hemi');let v=F.density;Object.defineProperty(F,'density',{get(){return v;},set(x){v=x;if(log.length<60)log.push(x.toFixed(5)+' '+(new Error().stack.split('\n').slice(2,4).map(q=>q.trim().slice(3,40)).join(' < ')));}});
  const R=Ev('renderer'),b0=R.renderBufferDirect;let seen=0;R.renderBufferDirect=function(c,sc,g,m){if(!seen&&c===Ev('camera')&&m===Ev('MAT.terrain')){seen=1;out.push(v,c.far,'#'+F.color.getHexString(),'sun',+U.intensity.toFixed(3),'hemi',+W.intensity.toFixed(3),Ev('state'));log.push('--畫地形--');}return b0.apply(this,arguments);};
  for(let n=0;n<2;n++){seen=0;D.runFrame(1/60,D.coachPolicy());await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));}
  out.push(log.slice(-26));
  return{out,plane:Ev('AS19.ground&&AS19.ground.visible'),hz:Ev('VIS3.hz'),q:Ev("sim.s")};},S);console.log(JSON.stringify(r,null,1),errs.slice(0,3));await br.close();})();
