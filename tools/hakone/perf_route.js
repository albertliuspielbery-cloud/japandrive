// [1.6-HAKONE] 整條路線每 80 m 量一次 draw call／三角形（車外視角、白天），比較箱根和富士最重的地方
// 用法：flock /home/claude/wk/chromium.lock timeout 880 node tools/hakone/perf_route.js <off|on|ultra> [關卡,…]
const {open}=require('../hq/lib');const HQV=process.argv[2]||'off',KEYS=(process.argv[3]||'fuji,hakone').split(',');
(async()=>{const {br,pg,errs}=await open(430,932,1,{init:`try{localStorage.setItem('snowdojo.lang','zh')}catch(e){}`});
 try{const r=await pg.evaluate(async([HQV,KEYS])=>{const D=window.__dojo,E=window.__ev;E('hqSetLevel')(HQV);try{E('QL.sample=function(){}');}catch(e){}const out={};
   const raf=()=>new Promise(r=>requestAnimationFrame(r));
   for(const key of KEYS){const i=D.LEVELS.findIndex(l=>l.key===key);D.manual=true;D.startLevel(i);const T=D.totalLen(),R=E('renderer');const C=[];
    for(let s=20;s<T-40;s+=80){D.teleport(s,25/3.6);for(let n=0;n<40;n++)D.runFrame(1/60,D.coachPolicy());await raf();R.info.autoReset=false;R.info.reset();await raf();C.push([Math.round(D.sim.s),R.info.render.calls,R.info.render.triangles]);R.info.autoReset=true;}
    const mx=C.reduce((a,b)=>b[1]>a[1]?b:a,[0,0,0]),mt=C.reduce((a,b)=>b[2]>a[2]?b:a,[0,0,0]);out[key]={lvl:E('hqLevel()'),callsMax:mx[1],atS:mx[0],trisMax:mt[2],trisAt:mt[0],avg:Math.round(C.reduce((a,b)=>a+b[1],0)/C.length),C:C.map(c=>c[1]).join(',')};}
   return out;},[HQV,KEYS]);
  for(const k in r)console.log(HQV,k,JSON.stringify(r[k]));}finally{console.log('errs',JSON.stringify(errs.slice(0,5)));await br.close();}})();
