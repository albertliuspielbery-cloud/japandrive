// 在頁面裡執行一段程式（argv[2] 檔案或字串），印出結果
const {open}=require('../hq/lib');const fs=require('fs');
const SET=hq=>JSON.stringify({agreed:'2026-10-21.1',holdPref:'landscape',season:'other',tires:'summer',quality:'high',hq,car:'yaris'});
(async()=>{const hq=process.env.HQ||'off';const {br,pg,errs}=await open(600,400,1,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET(hq))});localStorage.setItem('snowdojo.tut','1');}`});
 try{await pg.waitForTimeout(1500);let src=process.argv[2];if(fs.existsSync(src))src=fs.readFileSync(src,'utf8');
  const r=await pg.evaluate(src);console.log(typeof r==='string'?r:JSON.stringify(r,null,0));}
 finally{console.log('errs',JSON.stringify(errs.slice(0,6)));await br.close();}})();
