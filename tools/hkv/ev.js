// [1.6.1-HKV] 探針：開箱根、移到 S，在遊戲 IIFE 裡算 EXPR（可多個，用 ;; 分開），印 JSON
const {open}=require('../hq/lib');
const S=+(process.argv[2]||100),HQV=process.argv[3]||'on',EXPR=process.argv[4]||'1';
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'other',tires:'summer',quality:'high',hq:HQV,car:'yaris'});
(async()=>{const {br,pg,errs}=await open(390,844,1,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{const r=await pg.evaluate(async([S,EXPR])=>{const D=window.__dojo,E=window.__ev;const st=E('settings');st.weather='clear';D.manual=true;
  const i=D.LEVELS.findIndex(l=>l.key==='hakone');D.startLevel(i);for(let n=0;n<30;n++)D.runFrame(1/60,D.coachPolicy());D.teleport(S,20/3.6);
  const raf=()=>new Promise(r=>requestAnimationFrame(r));for(let n=0;n<10;n++){D.runFrame(1/60,D.coachPolicy());await raf();}
  const out=[];for(const x of EXPR.split(';;')){try{out.push(E(x));}catch(e){out.push('ERR '+e.message);}}return out;},[S,EXPR]);
  if(process.env.OUTF)require("fs").writeFileSync(process.env.OUTF,JSON.stringify(r,null,1));for(const x of r)console.log(JSON.stringify(x).slice(0,6000));
 }finally{console.log('errs',JSON.stringify(errs.slice(0,5)));await br.close();}})();
