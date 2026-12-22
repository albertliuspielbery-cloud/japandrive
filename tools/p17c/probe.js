// 探針：node tools/p17c/probe.js '<js 在頁內 eval（可 await）>'
const {open,frames}=require('../hq/lib');
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'other',tires:'summer',quality:'high',hq:process.env.HQ||'off',car:'yaris'});
(async()=>{const {br,pg,errs}=await open(+(process.env.VW||390),+(process.env.VH||844),1,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.lang',${JSON.stringify(process.env.LANG2||'zh')});localStorage.setItem('snowdojo.tabhint','1');}`});
 try{const r=await pg.evaluate(async code=>{const D=window.__dojo,Ev=window.__ev;const w=ms=>new Promise(r=>setTimeout(r,ms));return await (eval('(async()=>{'+code+'})()'));},process.argv[2]);
  console.log(JSON.stringify(r,null,1));if(process.env.SHOT){await frames(pg,3);await pg.screenshot({path:process.env.SHOT});}
 }catch(e){console.log('ERR',e.message);}finally{console.log('errs',JSON.stringify(errs.slice(0,8)));await br.close();}})();
