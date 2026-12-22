// [1.7-FERRY] 開發用：開一個瀏覽器（最多 14 分鐘），讀 /tmp/fy/cmd_<n>.js 依序執行（函式本體，可用 pg、shot、ev），結果寫 /tmp/fy/out_<n>.txt；cmd 內容 quit＝結束
const {open}=require('../hq/lib');const fs=require('fs'),path=require('path');
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'summer',tires:'summer',quality:'high',hq:process.env.HQ||'off',car:process.env.CAR||'prius',carColor:process.env.COL||'red'});
const INIT=`window.__LANG=${JSON.stringify(process.env.LG||'zh')};window.__skipConsent=1;if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`;
(async()=>{const T0=Date.now();const {br,pg,errs}=await open(+(process.env.W||430),+(process.env.H||932),+(process.env.DPR||1.5),{init:INIT});fs.writeFileSync('/tmp/fy/ready','1');
 const ev=(s)=>pg.evaluate(s=>window.__ev(s),s);const shot=async(f)=>{await pg.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));await pg.screenshot({path:f});};
 let n=+(process.env.N0||1);while(Date.now()-T0<840000){const f='/tmp/fy/cmd_'+n+'.js';if(!fs.existsSync(f)){await new Promise(r=>setTimeout(r,400));continue;}const src=fs.readFileSync(f,'utf8');if(src.trim()==='quit')break;let o='';const log=(...a)=>{o+=a.map(x=>typeof x==='string'?x:JSON.stringify(x)).join(' ')+'\n';};
  try{const r=await (new (Object.getPrototypeOf(async function(){}).constructor)('pg','shot','ev','log','errs',src))(pg,shot,ev,log,errs);if(r!==undefined)log(r);}catch(e){log('ERR '+(e&&e.stack||e));}
  log('[errs]',errs.slice(-5));fs.writeFileSync('/tmp/fy/out_'+n+'.txt',o);n++;}
 fs.writeFileSync('/tmp/fy/done','1');await br.close();})().catch(e=>{fs.writeFileSync('/tmp/fy/done','ERR '+e);process.exit(1);});
