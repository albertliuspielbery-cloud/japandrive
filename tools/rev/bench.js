// 審查：自動畫質的第一次效能測試在「沒開過極高」時是否會完成（模擬真機 ceil=2）
const {open}=require('../hq/lib');
(async()=>{const {br,pg,errs}=await open(430,932,1,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'winter'}));localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});let fail=0;const ok=(c,...a)=>{console.log(c?'PASS':'FAIL',...a);if(!c)fail++;};
try{
 await pg.waitForFunction(()=>window.__ev('HQL.rec')!=null,null,{timeout:60000}).catch(()=>{});
 const r=await pg.evaluate(async()=>{const E=window.__ev,w=t=>new Promise(r=>setTimeout(r,t));
  E('hqCeil=()=>({c:2,why:"stub"})');E('HQL').rec=null;localStorage.removeItem('snowdojo.hqAuto');E('HQL').auto=0;E('hqRefresh')();
  const inst0=E('HQP.inst');E('hqBenchMaybe')();const on=E('HQB.on');await w(11000);
  return{inst0,on,after:E('HQB.on'),rec:E('HQL.rec'),n:E('HQB.ms.length'),eff:E('hqLevel()'),state:E('state')};});
 console.log(JSON.stringify(r));
 ok(r.on===true,'bench 開始');ok(r.after===false&&r.rec&&r.rec.ms!=null,'bench 完成並存檔');
 ok(!errs.length,'no errs',JSON.stringify(errs.slice(0,3)));
}catch(e){ok(false,'exc',e.message);}finally{console.log(fail?'FAILED '+fail:'ALL PASS');await br.close();}})();
