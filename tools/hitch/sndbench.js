// [1.3-HITCH] 撞擊音效 n5Snd 的 CPU：當下建節點（HITCH.off）vs 用備好的節點；交錯各跑 N 次取中位數
// flock /home/claude/wk/chromium.lock node tools/hitch/sndbench.js [N]
const {open}=require('./probe');const N=+process.argv[2]||30;
(async()=>{const {br,pg}=await open();try{await pg.evaluate(()=>{const D=window.__dojo;D.manual=true;D.startLevel(D.LEVELS.findIndex(l=>l.key==='free'));});await pg.waitForTimeout(500);
 const r=await pg.evaluate(async N=>{const E=window.__ev,H=E('HITCH');const o={};const med=a=>{a=a.slice().sort((x,y)=>x-y);return +a[a.length>>1].toFixed(3);};
  for(const tier of[[3,'car',45],[2,'rail',25]]){const t={orig:[],pool:[]};let first=null;
   for(let i=0;i<N;i++)for(const off of[true,false]){if(!off)E('hsndFill')(200);H.off=off;const a=performance.now();E('n5Snd')(...tier);const d=performance.now()-a;H.off=false;t[off?'orig':'pool'].push(d);await new Promise(r=>setTimeout(r,20));}
   o[tier.join('_')]={orig:med(t.orig),pool:med(t.pool),origFirst:+t.orig[0].toFixed(2),poolFirst:+t.pool[0].toFixed(2)};}
  return o;},N);console.log(JSON.stringify(r));}finally{await br.close();}})();
