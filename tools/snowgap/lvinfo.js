// [1.5-SNOWGAP] 盤點用：各關有沒有雪牆、路邊設施清單（開發用）
const {open}=require('../hq/lib');
(async()=>{const {br,pg,errs}=await open(390,844,1);const HQ=process.env.HQ||'off';
 const keys=await pg.evaluate(()=>window.__dojo.LEVELS.map(l=>l.key));const only=(process.env.LV||'').split(',').filter(Boolean);
 for(const key of keys){if(only.length&&!only.includes(key))continue;
  const r=await pg.evaluate(([key,hq])=>{const E=window.__ev,D=window.__dojo;D.manual=true;E(`settings.hq='${hq}';HQL.drop=0;hqRefresh()`);const idx=D.LEVELS.findIndex(l=>l.key===key);
   try{D.openBrief(idx);D.startLevel(idx);}catch(e){return{err:String(e)};}
   return E(`(()=>{const o={key:L.key,name:L.name,ok:v22wLevelOk(L),sides:VISD.sides.filter(Boolean).length,cols:VISD.sides.map(x=>x&&x.cols),len:totalLen,season:L.season,winter:V25.winter,
    sites:(VIS2.siteList||[]).map(a=>a.join(':')),hq:(VIS2.hqSites||[]).length,v25:{}};for(const d of V25.dbg||[])o.v25[d[0]]=(o.v25[d[0]]||0)+1;return o;})()`);},[key,HQ]);
  console.log(JSON.stringify(r));}
 console.log('errs',errs.slice(0,3));await br.close();})();
