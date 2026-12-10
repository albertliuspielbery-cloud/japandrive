// [1.5-SNOWGAP] 建關時多花的時間：每關 startLevel 總時間、sngCut（含盒子）時間、開口數（APP_HTML 指 main＝改前，只量總時間）
const {open}=require('../hq/lib');
(async()=>{const {br,pg,errs}=await open(390,844,1);const HQ=process.argv[2]||'off',LV=(process.argv[3]||'free,karuizawa,sapporo,citysnow,biei,gifu,endless').split(',');
 for(const key of LV){const r=await pg.evaluate(([key,hq])=>{const E=window.__ev,D=window.__dojo;D.manual=true;E(`settings.hq='${hq}';HQL.drop=0;hqRefresh()`);const idx=D.LEVELS.findIndex(l=>l.key===key);
   D.openBrief(idx);const a=[];for(let i=0;i<2;i++){const t=performance.now();D.startLevel(idx);a.push(Math.round(performance.now()-t));}
   const S=typeof window.__dojo.sng!=='undefined'?window.__dojo.sng.SNG:null;return{key,start:a,cut:S?S.ms:null,box:S?S.bms:null,gaps:S?S.gaps.length:null,boxes:S?S.boxes.length:null};},[key,HQ]);console.log(JSON.stringify(r));}
 console.log('errs',errs.slice(0,3));await br.close();})();
