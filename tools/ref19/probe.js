// [1.9-REF] 在頁面裡執行一段 JS 看結果（開發用）：node tools/ref19/probe.js <hi|ultra> <關卡 key> <里程> <時段> <JS 檔>
const fs=require('fs');const {open,VT}=require('../flick/cap');const [,,q,lv,s,tod,f]=process.argv;
(async()=>{const set={agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'auto',hq:{std:'off',hi:'on',ultra:'ultra'}[q],car:'yaris',carColor:'red'};
 const {br,pg,errs}=await open(3,VT+`window.Capacitor=undefined;try{localStorage.setItem('snowdojo.consent','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(JSON.stringify(set))});}catch(e){}`);
 try{for(const k of lv.split(',')){await pg.evaluate(([S,o])=>window.__FL.setup(S,o),[{lv:k,s:+s,kmh:35,tod},{warm:20,idx:0}]);console.log(k,await pg.evaluate(js=>window.__ev(js),fs.readFileSync(f,'utf8')));}}catch(e){console.log('ERR',e.message);}finally{console.log('errs',JSON.stringify(errs.slice(0,6)));await br.close();}})();
