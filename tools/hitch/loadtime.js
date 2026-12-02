// [1.3-HITCH] 預先編譯／準備多花的時間：開頁到可玩、簡報頁 visPrewarm（renderer.compile）、[1.3-HITCH] 準備（JIT 暖身＋外框＋備用複本）
// flock /home/claude/wk/chromium.lock node tools/hitch/loadtime.js [次數]   （APP_HTML 指到 main＝改前；HQ=on|ultra）
const {open}=require('./probe');
const N=+process.argv[2]||3,HQ=process.env.HQ||'on';
(async()=>{const out=[];
 for(let i=0;i<N;i++){const {br,pg,loadMs}=await open();
  try{const r=await pg.evaluate(async HQ=>{const E=window.__ev,D=window.__dojo;E('hqSetLevel')(HQ);const raf=()=>new Promise(r=>requestAnimationFrame(r));
    const idx=k=>D.LEVELS.findIndex(l=>l.key===k);const t0=performance.now();E('openBrief')(idx('free'));const ob=performance.now()-t0;const V=E('VIS2');
    for(let k=0;k<300&&V.warmFor!==E('world');k++)await raf();const t1=performance.now();D.startLevel(idx('free'));const sr=performance.now()-t1;for(let k=0;k<4;k++)await raf();
    const H=E("typeof HITCH!=='undefined'?HITCH:null");return{openBrief:+ob.toFixed(1),prewarm:+V.warmMs.toFixed(1),startRun:+sr.toFixed(1),dmgWarm:E('DMG.warmMs')||0,progs:E('renderer').info.programs.length,jit:H&&H.jitMs,prep:H&&H.prepMs};},HQ);
   r.loadMs=loadMs;out.push(r);console.log(JSON.stringify(r));}finally{await br.close();}}
 const med=k=>{const a=out.map(x=>x[k]||0).sort((a,b)=>a-b);return a[a.length>>1];};
 console.log('median',JSON.stringify(Object.fromEntries(['loadMs','openBrief','prewarm','startRun','progs','jit','prep'].map(k=>[k,med(k)]))));})();
