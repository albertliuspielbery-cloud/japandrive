// [1.4.1-SIGNPOLE] 無限雪路換段：逐幀記 shader 編譯次數，看是不是都集中在換段那一幀（SGP.comp＝換世界那一下 renderer.compile 新增的程式數）
//   用法：HQS=on,ultra flock /home/claude/wk/chromium.lock node tools/signpole/swapdiag.js
const {open}=require('../hitch/probe');
(async()=>{for(const HQ of (process.env.HQS||'on,ultra').split(',')){const {br,pg,errs}=await open();
 try{const r=await pg.evaluate(async([HQ])=>{const E=window.__ev,D=window.__dojo;const raf=()=>new Promise(r=>requestAnimationFrame(r));E('hqSetLevel')(HQ);const st=E('settings');st.tod='day';st.weather='clear';
  const i=D.LEVELS.findIndex(l=>l.key==='endless');D.manual=false;E('openBrief')(i);const VIS2=E('VIS2');for(let k=0;k<300;k++){await raf();if(VIS2.warmFor===E('world')&&k>20)break;}
  D.manual=true;const R=E('renderer'),gl=R.getContext();let comp=0;const f=gl.compileShader;gl.compileShader=function(){comp++;return f.apply(this,arguments);};
  D.startLevel(i);const start={comp,sgp:E('SGP.comp')};comp=0;const ap=E('autopilot');const log=[];let n=0;
  const tl0=E('totalLen'),fin=tl0-20,pts=[];let c0=0;
  for(let s=20;s<fin;s+=40){const a=comp,r0=E('L._st.routes'),n0=R.info.programs.length;D.teleport(s,40/3.6);for(let k=0;k<6;k++){const b=comp,rr=E('L._st.routes');D.runFrame(1/30,ap(40));E('frame()');if(comp>b)log.push({s,k,comp:comp-b,sw:E('L._st.routes')!==rr,routes:E('L._st.routes'),tl:Math.round(E('totalLen')),sgp:E('SGP.comp')});}
   if(comp>a){const np=R.info.programs.slice(n0).map(p=>p.name+':'+String(p.cacheKey).split(',').slice(-1)[0].slice(0,40));log.push({s,np});}}
  gl.compileShader=f;return{start,tl0:Math.round(tl0),log};},[HQ]);
  console.log(HQ,JSON.stringify(r));
 }finally{console.log('errs',JSON.stringify(errs.slice(0,3)));await br.close();}}})();
