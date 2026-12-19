// [1.6.1-NCK] 選車視窗截圖（輕自動車附近的卡片）：APP_HTML 指到 main 的打包＝加入前
// 用法：[APP_HTML=…] flock /home/claude/wk/chromium.lock timeout 600 node tools/nck161/pickshot.js <tag>
const {open,frames}=require('../hq/lib');const path=require('path'),fs=require('fs');const env=require('../lib/env');
const OUT=path.join(env.WORK,'nck161');fs.mkdirSync(OUT,{recursive:true});const tag=process.argv[2]||'after';
(async()=>{const set=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:'on',car:'kei',carColor:'pearl',tod:'day',weather:'clear'});
 const {br,pg,errs}=await open(430,932,1.5,{init:`localStorage.setItem('snowdojo.settings',${JSON.stringify(set)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.lang','zh');`});
 try{const r=await pg.evaluate(async()=>{const E=window.__ev;E('gameCarPickOpen')();await new Promise(r=>setTimeout(r,500));const c=document.querySelector('#gmCarPick .gm-car[data-v="keiht"]')||document.querySelector('#gmCarPick .gm-car[data-v="kei"]');if(c)c.scrollIntoView({block:'center'});
   await new Promise(r=>setTimeout(r,400));return{y:c?c.getBoundingClientRect().top:null,order:[...document.querySelectorAll('#gmCarPick .gm-car')].map(b=>b.dataset.v).slice(0,5).join()};});
  await frames(pg,3);await pg.screenshot({path:path.join(OUT,'pick_'+tag+'.png')});console.log(tag,JSON.stringify(r));
 }finally{console.log('errs',JSON.stringify(errs.slice(0,5)));await br.close();}})();
