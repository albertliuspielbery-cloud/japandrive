// [1.6.1-BIG] 改前／改後交錯量（同一段時間內，減少機器忙碌度的影響）：大車在眼前 15～25 m，每幀「繪製＋等 GPU 畫完」時間（render 後 readPixels 1 點同步）。
// 用法：flock /home/claude/wk/chromium.lock timeout 880 node tools/big161/perfab.js <off|on> [情境,…]
//   BASE＝改前的打包（預設 tools/work/big161/base/index.html）；改後＝app/www/index.html。輸出 tools/work/big161/perfab_<hq>.json
const {open}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const HQV=process.argv[2]||'on',ONLY=(process.argv[3]||'').split(',').filter(Boolean),TF=+(process.env.TF||30);
const BASE=process.env.BASE||path.join(env.WORK,'big161','base','index.html'),AFTER=env.app;
const SET=(season)=>JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season,tires:'stud',quality:'high',hq:HQV,car:'yaris'});
const SC=[
 {id:'city',k:'citysnow',sea:'winter',pre:`D.teleport(L.BUS-20,0)`,name:'市區大雪公車'},
 {id:'mtn',k:'mtnsnow',sea:'winter',pre:`D.teleport(L.STK-22,0)`,name:'山路大雪卡住的貨車'},
 {id:'plow',k:'biei',sea:'winter',pre:`D.teleport(900,0);E('gameTruckSpawn')('plow',925);E('GT.truck').v=0`,name:'除雪車'},
 {id:'salt',k:'biei',sea:'winter',pre:`D.teleport(900,0);E('gameTruckSpawn')('salt',922);E('GT.truck').v=0`,name:'撒鹽車'},
 {id:'kyoto',k:'kyoto',sea:'other',pre:`D.teleport(L.ky.BUS-22,0)`,name:'京都公車＋臨停貨車'},
 {id:'oki',k:'okinawa',sea:'other',pre:`D.teleport(1200,0)`,name:'沖繩街景（路邊機車）'},
].filter(s=>!ONLY.length||ONLY.includes(s.id));
async function one(app,sc){process.env.APP_HTML=app;env.app=app;const {br,pg,errs}=await open(430,932,1,{init:`window.__LANG='zh';localStorage.setItem('snowdojo.settings',${JSON.stringify(SET(sc.sea))});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');`});
 try{return await pg.evaluate(async([sc,TF])=>{const D=window.__dojo,E=window.__ev,raf=()=>new Promise(r=>requestAnimationFrame(r));try{E('QL.sample=function(){}');}catch(e){}
   E('settings').weather='clear';D.manual=true;const i=D.LEVELS.findIndex(l=>l.key===sc.k);D.openBrief(i);D.startLevel(i);const pol={thr:0,brk:1,steer:0};for(let n=0;n<15;n++){D.runFrame(1/60,pol);await raf();}
   const L=E('L');eval(sc.pre);for(let n=0;n<60;n++){D.runFrame(1/60,pol);await raf();}
   const R=E('renderer'),S=E('scene'),gl=R.getContext(),px=new Uint8Array(4),rr=R.render;let t=0,info=null;
   R.render=function(sc2){const a=performance.now();try{return rr.apply(this,arguments);}finally{if(sc2===S){gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);if(!info)info={calls:R.info.render.calls,tris:R.info.render.triangles};}t+=performance.now()-a;}};
   const ts=[];for(let n=0;n<TF;n++){t=0;D.runFrame(1/60,pol);await raf();ts.push(t);}R.render=rr;
   const s=ts.slice(3).sort((x,y)=>x-y),avg=s.reduce((x,y)=>x+y,0)/s.length;return{ms:+avg.toFixed(2),med:+s[s.length>>1].toFixed(2),calls:info&&info.calls,tris:info&&info.tris};},[sc,TF]);}
 finally{if(errs.length)console.log('errs',errs.slice(0,3));await br.close();}}
(async()=>{const out={};let flip=false;
 for(const sc of SC){const order=flip?['a','b']:['b','a'];flip=!flip;const r={};for(const w of order)r[w]=await one(w==='a'?AFTER:BASE,sc);
  r.pct=r.b&&r.a?+((r.a.med/r.b.med-1)*100).toFixed(1):null;out[sc.name]=r;console.log(HQV,sc.name,JSON.stringify(r));}
 fs.writeFileSync(path.join(env.WORK,'big161',`perfab_${HQV}.json`),JSON.stringify(out,null,1));})();
