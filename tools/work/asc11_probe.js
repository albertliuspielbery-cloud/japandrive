// 1.1 上架資料檢查：讀遊戲內部資料（對照表、關卡、車款名、畫質選項）
const {open}=require('../hq/lib');
(async()=>{const {br,pg,errs}=await open(430,932,1);
 const r=await pg.evaluate(()=>{const E=window.__ev;const o={};
  o.rows=E('iapRows()');o.free=[...E('IAP_FREE')];o.book=E('BOOK.length');o.bookFree=E('IAP_BOOK_FREE');
  o.levels=E('LEVELS').map(l=>[l.key,l.name,E('gameGroupOf')(l)]);
  try{o.cars=E('GCAR_ORDER').map(k=>[k,E('typeof gameCarName')==='function'?E('gameCarName')(k):'',JSON.stringify(E('CAR_SPECS')[k]&&E('CAR_SPECS')[k].name||'')]);}catch(e){o.cars=String(e);}
  try{o.hqlvl=E('hqLevel()');o.hqset=E('settings').hq;}catch(e){o.hq=String(e);}
  o.ver=E('GAME_VERSION');return o;});
 console.log(JSON.stringify(r,null,1));console.log('errs',errs);await br.close();})();
