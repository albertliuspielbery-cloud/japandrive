// [1.6.1-BIG] 大車就在眼前時的每幀時間（最壞情況）：各關把玩家放到大車後方 15～25 m（車外視角），量 render／frame／runFrame、draw call、三角形。
// 用法（先 python3 app/mkapp.py）：flock /home/claude/wk/chromium.lock timeout 880 node tools/big161/perfveh.js <tag> <off|on|ultra>
//   APP_HTML 指改前的打包＝改前；TF＝計時幀數（預設 40）。輸出 tools/work/big161/perf_<tag>_<hq>.json
const {open}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const tag=process.argv[2]||'x',HQV=process.argv[3]||'on',TF=+(process.env.TF||40);
const SET=(season)=>JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season,tires:'stud',quality:'high',hq:HQV,car:'yaris'});
const SC=[
 {k:'citysnow',sea:'winter',pre:`D.teleport(L.BUS-20,0)`,name:'市區大雪公車'},
 {k:'mtnsnow',sea:'winter',pre:`D.teleport(L.STK-22,0)`,name:'山路大雪卡住的貨車'},
 {k:'biei',sea:'winter',pre:`D.teleport(900,0);E('gameTruckSpawn')('plow',925);E('GT.truck').v=0`,name:'除雪車'},
 {k:'biei',sea:'winter',pre:`D.teleport(900,0);E('gameTruckSpawn')('salt',922);E('GT.truck').v=0`,name:'撒鹽車'},
 {k:'kyoto',sea:'other',pre:`D.teleport(L.ky.BUS-22,0)`,name:'京都公車'},
 {k:'okinawa',sea:'other',pre:`D.teleport(1200,0)`,name:'沖繩街景（路邊機車）'},
];
(async()=>{const out={};
 for(const sc of SC){const {br,pg,errs}=await open(430,932,1,{init:`window.__LANG='zh';localStorage.setItem('snowdojo.settings',${JSON.stringify(SET(sc.sea))});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');`});
  try{const r=await pg.evaluate(async([sc,TF])=>{const D=window.__dojo,E=window.__ev,raf=()=>new Promise(r=>requestAnimationFrame(r));try{E('QL.sample=function(){}');}catch(e){}
    E('settings').weather='clear';D.manual=true;const i=D.LEVELS.findIndex(l=>l.key===sc.k);D.openBrief(i);D.startLevel(i);for(let n=0;n<20;n++){D.runFrame(1/60,{thr:0,brk:1,steer:0});await raf();}
    const L=E('L');eval(sc.pre);const pol={thr:0,brk:1,steer:0};for(let n=0;n<90;n++){D.runFrame(1/60,pol);await raf();}
    const R=E('renderer'),rr=R.render;let rT=0,info=null;R.render=function(){const a=performance.now();try{return rr.apply(this,arguments);}finally{rT+=performance.now()-a;if(!info&&arguments[0]===E('scene'))info={calls:R.info.render.calls,tris:R.info.render.triangles};}};
    const rnd=[],tot=[];let last=performance.now();for(let n=0;n<TF;n++){rT=0;info=null;D.runFrame(1/60,pol);await raf();const now=performance.now();tot.push(now-last);last=now;rnd.push(rT);}
    R.render=rr;await raf();const inf={calls:R.info.render.calls,tris:R.info.render.triangles};
    const st=a=>{const s=a.slice(2).sort((x,y)=>x-y);return{avg:+(s.reduce((x,y)=>x+y,0)/s.length).toFixed(2),p90:+s[Math.floor(s.length*.9)].toFixed(2)};};
    let near=0;try{const B=window.__dojo.big16;if(B)for(const l of B.BIG.objs){if(l.levels[0].object.visible)near++;}}catch(e){}
    return{render:st(rnd),frame:st(tot),info:inf,near};},[sc,TF]);
   out[sc.name]=r;console.log(tag,HQV,sc.name,JSON.stringify(r));}finally{if(errs.length)console.log('errs',errs.slice(0,4));await br.close();}}
 fs.writeFileSync(path.join(env.WORK,'big161',`perf_${tag}_${HQV}.json`),JSON.stringify(out,null,1));})();
