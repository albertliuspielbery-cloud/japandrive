// [1.7-SCH] 開發用：任一關卡定點截圖（追尾／車內）。用法：flock … node tools/sch17/look.js <key> <s,s,…> [off|on|ultra] [WxH] [ck]
// 輸出 tools/work/sch17/look/<key>_<s>_<hq>[_ck].png
const {open,frames}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const KEY=process.argv[2]||'city',SS=(process.argv[3]||'100').split(','),HQV=process.argv[4]||'off',SZ=(process.argv[5]||'390x844').split('x').map(Number),CK=process.argv[6]==='ck';
const OUT=path.join(env.WORK,'sch17','look');fs.mkdirSync(OUT,{recursive:true});
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'other',tires:'summer',quality:'high',hq:HQV,car:'yaris'});
(async()=>{const {br,pg,errs}=await open(SZ[0],SZ[1],+(process.env.DPR||1),{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.lang','zh');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{for(const s of SS){const r=await pg.evaluate(async([KEY,s,HQV,CK,PRE])=>{const D=window.__dojo,Ev=window.__ev;const st=Ev('settings');if(st.hq!==HQV)Ev('hqSetLevel')(HQV);
   D.manual=true;const i=D.LEVELS.findIndex(l=>l.key===KEY);D.startLevel(i);Ev('visSetView')(CK);
   for(let n=0;n<10;n++)D.runFrame(1/60,{thr:0,brk:1,steer:0});D.teleport(+s,0);for(let n=0;n<30;n++)D.runFrame(1/60,{thr:0,brk:1,steer:0});
   if(PRE)Ev(PRE);
   await new Promise(r=>{let n=0;const f=()=>{if(++n>=10)r();else requestAnimationFrame(f);};requestAnimationFrame(f);});
   const ri=Ev('renderer.info.render');return{s:Math.round(Ev('sim.s')),d:Ev('sim.d').toFixed(2),dc:ri.calls,tri:ri.triangles,state:D.state()};},[KEY,s,HQV,CK,process.env.PRE||'']);
  await frames(pg,2);const f=path.join(OUT,`${KEY}_${s}_${HQV}${CK?'_ck':''}.png`);await pg.screenshot({path:f,timeout:240000});console.log(s,JSON.stringify(r));}
 }finally{console.log('errs',JSON.stringify(errs.slice(0,10)));await br.close();}})();
