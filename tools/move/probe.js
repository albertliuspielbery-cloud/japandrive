// [1.4-MOVE] 探針：在頁內執行一段 JS（argv[3]），印出結果。用法：node tools/move/probe.js <off|on|ultra> '<js>'
const {open}=require('../hq/lib');const HQV=process.argv[2]||'off',JS=process.argv[3]||'1';
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:HQV,car:'yaris'});
(async()=>{const {br,pg,errs}=await open(430,932,1,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{const r=await pg.evaluate(async JS=>{const D=window.__dojo,E=window.__ev,THREE=window.THREE;D.manual=true;const raf=()=>new Promise(r=>requestAnimationFrame(r));return await (new Function('D','E','THREE','raf','return (async()=>{'+JS+'})()'))(D,E,THREE,raf);},JS);console.log(JSON.stringify(r,null,0));}
 catch(e){console.log('ERR',e.message.slice(0,600));}finally{if(errs.length)console.log('errs',JSON.stringify(errs.slice(0,6)));await br.close();}})();
