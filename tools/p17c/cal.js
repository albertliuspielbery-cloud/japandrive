// 校準截圖：任一關卡、任一位置（追尾或車內）。用法：node tools/p17c/cal.js <key> <s> <hq> [ck] [d] [u km/h] [out]
const {open,frames}=require('../hq/lib');const path=require('path'),fs=require('fs');const env=require('../lib/env');
const [key,s,hq,ck,d,u,out]=process.argv.slice(2);const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'other',tires:'summer',quality:'high',hq:hq||'on',car:'yaris'});
(async()=>{const {br,pg,errs}=await open(390,844,2,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.lang','zh');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{const r=await pg.evaluate(async([key,s,hq,ck,d,u])=>{const D=window.__dojo,Ev=window.__ev;const st=Ev('settings');if(st.hq!==hq)Ev('hqSetLevel')(hq);
  D.manual=true;const i=D.LEVELS.findIndex(l=>l.key===key);D.startLevel(i);Ev('visSetView')(ck==='1');
  for(let n=0;n<10;n++)D.runFrame(1/60,D.coachPolicy());D.teleport(+s,(+u||0)/3.6);if(d)Ev('sim').d=+d;
  for(let n=0;n<30;n++)D.runFrame(1/60,D.coachPolicy());await new Promise(r=>{let n=0;const f=()=>{if(++n>=10)r();else requestAnimationFrame(f);};requestAnimationFrame(f);});
  return{s:Ev('sim.s'),d:Ev('sim.d'),dc:Ev('renderer.info.render.calls')};},[key,s,hq,ck,d,u]);
  await frames(pg,3);const f=out||path.join(env.WORK,'p17c_cal_'+key+'_'+s+'.png');await pg.screenshot({path:f});console.log(JSON.stringify(r),f);
 }finally{console.log('errs',JSON.stringify(errs.slice(0,5)));await br.close();}})();
