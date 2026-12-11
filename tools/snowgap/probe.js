// [1.5-SNOWGAP] 開發用：在關卡裡跑一段 JS（頁內有 __ev）。用法：node tools/snowgap/probe.js <hq> <關卡> '<js 運算式>'
const {open}=require('../hq/lib');
(async()=>{const {br,pg,errs}=await open(390,844,1);const [HQ,LV,JS]=process.argv.slice(2);
 const r=await pg.evaluate(([HQ,LV,JS])=>{const E=window.__ev,D=window.__dojo;D.manual=true;E(`settings.hq='${HQ}';HQL.drop=0;hqRefresh()`);const idx=D.LEVELS.findIndex(l=>l.key===LV);
  D.openBrief(idx);D.startLevel(idx);D.runFrame(1/30,{thr:0,brk:1,steer:0});try{return E(JS);}catch(e){return 'ERR '+e.stack;}},[HQ,LV,JS]);
 console.log(typeof r==='string'?r:JSON.stringify(r,null,0));console.log('errs',errs.slice(0,3));await br.close();})();
