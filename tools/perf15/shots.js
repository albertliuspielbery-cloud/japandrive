// [1.5-PERF] 同位置同鏡頭截圖（改前／改後對照用），順便記這一幀的 draw call／三角形
// 用法：flock /home/claude/wk/chromium.lock timeout 600 node tools/perf15/shots.js <tag> <off|on|ultra> <關卡:s:out|in[:brk],…>
//   改前：APP_HTML=<改前打包的 index.html>（例：/home/claude/wk/perfbase/www/index.html）。輸出 tools/work/perf15/shots/<tag>_<hq>_<關卡>_<s>_<視角>.png／.json
const {open}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const tag=process.argv[2]||'x',HQV=process.argv[3]||'on',SC=(process.argv[4]||'city:200:out').split(',');
const OUT=path.join(env.WORK,'perf15','shots');fs.mkdirSync(OUT,{recursive:true});
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:HQV,car:'yaris'});
(async()=>{const {br,pg,errs}=await open(430,932,1,{init:`window.__seed=s=>{Math.random=function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};window.__seed(777);if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{for(const sc of SC){const [LV,S,V,BRK]=sc.split(':');
  const r=await pg.evaluate(async([LV,S,V,BRK])=>{const D=window.__dojo,E=window.__ev;const st=E('settings');st.weather='clear';st.tod='day';
   D.manual=true;D.camHook=null;try{E('QL.sample=function(){}');E('endlessSeedNext=424242');}catch(e){}
   const i=D.LEVELS.findIndex(l=>l.key===LV);window.__seed(1000+i);D.startLevel(i);for(let n=0;n<20;n++)D.runFrame(1/60,D.coachPolicy());
   E('visSetView')(V==='in');D.teleport(+S,0);const raf=()=>new Promise(r=>requestAnimationFrame(r));
   for(let n=0;n<30;n++){D.runFrame(1/60,{thr:0,brk:BRK?1:0.0,steer:0});await raf();}
   const hud=document.getElementById('hud');if(hud)hud.style.visibility='hidden';for(const id of['coach','hqToast'])try{document.getElementById(id).style.visibility='hidden';}catch(e){}
   const R=E('renderer');R.info.autoReset=false;R.info.reset();await raf();const calls=R.info.render.calls,tris=R.info.render.triangles;R.info.autoReset=true;
   let pf=null;try{pf={skip:D.pf15?1:0,mg:D.pf15?D.pf15.mg.n+'/'+D.pf15.mg.from:null};}catch(e){}
   return{calls,tris,pf,hq:E('hqLevel()')};},[LV,S,V,BRK]);
  const f=path.join(OUT,`${tag}_${HQV}_${LV}_${S}_${V}${BRK?'_brk':''}`);await pg.screenshot({path:f+'.png'});fs.writeFileSync(f+'.json',JSON.stringify(r));console.log(f,JSON.stringify(r));}
 }finally{if(errs.length)console.log('errs',JSON.stringify(errs.slice(0,5)));await br.close();}})();
