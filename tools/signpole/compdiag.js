// [1.4.1-SIGNPOLE] compprobe.js 的診斷版：每個 HQ 的結果（含新程式、現有程式的完整 cacheKey）寫到 $OUT_<hq>.json
// [1.4.1-FIX] 開車中有沒有編譯 shader：簡報頁先預熱（openBrief → visPrewarm），再開始開，沿路每隔 STEP m 放車跑幾幀（manual，autopilot），
//   列出開車中新編譯的程式與用到它的物件。用法：flock /home/claude/wk/chromium.lock node tools/fix141/compprobe.js
//   HQS=on,ultra（預設）；LV=okinawa,karuizawa,hwy,city,kyoto,fuji（預設）；STEP=40；FR=6（每個點跑幾幀）；TOD=day
//   SW=on|ultra：簡報頁預熱完再切到這個畫質才開始（切畫質後要重新預熱，審查）
//   [1.4.1-WARM] 每關各開新頁（＝開 App 後第一關）；SAME=1 改回同一頁依序開（第二關以後已有前一關編譯過的程式）
const {open}=require('../hitch/probe');
const HQS=(process.env.HQS||'on,ultra').split(','),LVS=(process.env.LV||'okinawa,karuizawa,hwy,city,kyoto,fuji').split(','),STEP=+process.env.STEP||40,FR=+process.env.FR||6;
let fail=0;
const SAME=!!process.env.SAME,GROUPS=SAME?[LVS]:LVS.map(l=>[l]);
(async()=>{for(const HQ of HQS)for(const LVG of GROUPS){const {br,pg,errs}=await open();
 try{await pg.evaluate(([HQ,TOD])=>{const E=window.__ev;E('hqSetLevel')(HQ);const st=E('settings');st.tod=TOD;st.weather='clear';window.__dojo.manual=true;},[HQ,process.env.TOD||'day']);
  for(const LV of LVG){const r=await pg.evaluate(async([LV,STEP,FR,SW])=>{const E=window.__ev,D=window.__dojo,THREE=window.THREE;const raf=()=>new Promise(r=>requestAnimationFrame(r));
   const i=D.LEVELS.findIndex(l=>l.key===LV);if(i<0)return{err:'no level'};D.manual=false;
   E('openBrief')(i);const VIS2=E('VIS2');for(let k=0;k<300;k++){await raf();if(VIS2.warmFor===E('world')&&k>20)break;}
   if(SW){E('hqSetLevel')(SW);for(let k=0;k<300;k++){await raf();if(VIS2.warmFor===E('world')&&k>20)break;}}const warm={ms:VIS2.warmMs|0,n:VIS2.warmN};D.manual=true;D.startLevel(i);
   const R=E('renderer'),gl=R.getContext();let comp=0;const f=gl.compileShader;gl.compileShader=function(){comp++;return f.apply(this,arguments);};
   const p0=new Set(R.info.programs.map(p=>p.id));const ap=E('autopilot'),Ltot=E('totalLen'),fin=Math.min(Ltot-20,(E('L').finishS||Ltot)-10);const at=[];
   for(let s=20;s<fin;s+=STEP){D.teleport(s,40/3.6);for(let n=0;n<FR;n++){const c0=comp;D.runFrame(1/30,ap(40));E('frame()');if(comp>c0)at.push(Math.round(s));}}
   gl.compileShader=f;
   const newP=R.info.programs.filter(p=>!p0.has(p.id));const own=[];
   E('scene').traverse(o=>{const ms=Array.isArray(o.material)?o.material:o.material?[o.material]:[];for(const m of ms){const pp=R.properties.get(m),pr=pp.currentProgram||pp.program;if(!pr||!newP.includes(pr))continue;
     const path=[];let q=o;while(q&&path.length<4){path.push((q.type||'')+(q.userData&&Object.keys(q.userData).length?'{'+Object.keys(q.userData).slice(0,4).join(',')+'}':''));q=q.parent;}
     const k=m.type+'|'+(m.customProgramCacheKey?m.customProgramCacheKey():'')+'|'+path.join('<');if(!own.includes(k))own.push(k);}});
   return{warm,comp,at:[...new Set(at)].slice(0,12),newP:newP.map(p=>p.name+':'+String(p.cacheKey)),allP:R.info.programs.filter(p=>!newP.includes(p)).map(p=>p.name+':'+String(p.cacheKey)),own:own.slice(0,8)};},[LV,STEP,FR,process.env.SW||'']);
   const bad=(r.comp||0)>0;if(bad)fail++;console.log((bad?'FAIL':'PASS').padEnd(5),HQ,LV);require('fs').writeFileSync(process.env.OUT+'_'+HQ+'.json',JSON.stringify(r));}
 }finally{console.log('errs',JSON.stringify(errs.slice(0,5)));await br.close();}}
 console.log('SUMMARY compprobe fail='+fail);})();
