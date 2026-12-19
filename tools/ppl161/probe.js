// [1.6.1-PPL] 探針：在頁面裡算一段式子（EXPR 環境變數或第 2 個參數）
const {open,frames}=require('../hq/lib');
(async()=>{const {br,pg,errs}=await open(600,400,1);try{await pg.waitForTimeout(1000);
 const r=await pg.evaluate(s=>{try{return JSON.stringify(window.__ev(s));}catch(e){return 'ERR '+e.message;}},process.argv[2]);console.log(r);}finally{console.log('errs',JSON.stringify(errs.slice(0,5)));await br.close();}})();
