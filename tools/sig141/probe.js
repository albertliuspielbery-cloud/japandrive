// [1.4.1-SIG] 探針：各關號誌燈數、ETC、時段天氣；PROBE='<js>' 在每關跑一段（回傳值印出）
// 用法：flock /home/claude/wk/chromium.lock timeout 900 node tools/sig141/probe.js [關卡,…]（APP_HTML 指 main＝改前）
const {open}=require('../hq/lib');
const ONLY=process.argv[2]?process.argv[2].split(','):null;
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:process.env.HQ||'off',car:'yaris'});
(async()=>{const {br,pg,errs}=await open(430,932,1,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.lang','zh');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{const keys=await pg.evaluate(()=>window.__dojo.LEVELS.map(l=>l.key));
  for(const k of (ONLY||keys)){const r=await pg.evaluate(async([k,PR])=>{const D=window.__dojo,E=window.__ev;D.manual=true;const i=D.LEVELS.findIndex(l=>l.key===k);D.startLevel(i);
    for(let n=0;n<5;n++)D.runFrame(1/60,D.coachPolicy());await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
    const L=E('L'),S=D.sig?D.sig.SIG:null;const o={k,tod:E('TOD.key'),cr:E('CR').slice(),etc:(L.etc||[]).map(e=>e.s),bars:(L.etc||[]).map(e=>e.bars?e.bars.length:0),obst:L.obstacle?[L.obstacle.s,L.obstacle.kind]:null,
     g19sig:E('G19.sig.length'),g23sig:E("G23.ev.filter(e=>e.k==='signal').length"),rail:E('GRU.lamps.length'),ped:E('V22S.ped.length'),sig:S?S.stat:null,n:S?S.n:null};
    if(PR)try{o.pr=eval(PR);}catch(e){o.pr='ERR '+e.message;}return o;},[k,process.env.PROBE||'']);console.log(JSON.stringify(r));}
 }finally{console.log('errs',JSON.stringify(errs.slice(0,10)));await br.close();}})();
