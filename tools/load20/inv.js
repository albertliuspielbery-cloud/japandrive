// 盤點：每一關用哪一套街景（季節、輪胎照預設）；SEASON=winter
const {open}=require('../hq/lib');
(async()=>{const W=process.env.SEASON==='winter';const {br,pg}=await open(600,276,1,{init:`localStorage.setItem('snowdojo.settings',${JSON.stringify(JSON.stringify({agreed:'2026-10-21.1',holdPref:'landscape',season:W?'winter':'other',tires:W?'snow':'summer',quality:'high',hq:process.env.HQ||'on',car:'yaris',region:'tw'}))});localStorage.setItem('snowdojo.tut','1');window.__IAP_TEST_UNLOCK=1;`});
 const keys=await pg.evaluate(()=>window.__dojo.LEVELS.map(l=>l.key));const fs=require('fs');fs.mkdirSync('/tmp/inv',{recursive:true});
 for(const k of keys){let r;try{r=await pg.evaluate(async k=>{const D=window.__dojo,E=window.__ev;D.manual=true;const i=D.LEVELS.findIndex(l=>l.key===k),lv=D.LEVELS[i];if(lv.quiz||lv.pad)return{k,n:lv.name,skip:lv.quiz?'題庫':'場地'};D.startLevel(i);const L=E('L'),end=L.finish||L.end||400;D.teleport(Math.min(end*.35,260),8);for(let q=0;q<50;q++)D.runFrame(1/60,D.coachPolicy());
   const g=s=>{try{return E(s);}catch(e){return'?';}};const o={k,n:lv.name,v21s:!!g('v21sOn(L)'),bld:!!g('BLD.on'),s2:!!g('S2.on'),hq:!!g('HQ_.on'),gnd:!!g('GND.on&&GND.cur!==undefined?1:GND.on'),r2:!!g('R2.on')};
   E('updateCarVisual(1/60,performance.now());updateCamera(1/60,false)');return o;},k);await pg.evaluate(()=>{window.__dojo.manual=false;const p=window.__ev;});await pg.waitForTimeout(1200);if(!r.skip)await pg.screenshot({path:'/tmp/inv/'+k+'.png'});}catch(e){r={k,err:String(e).slice(0,100)};}console.log(JSON.stringify(r));}
 await br.close();})();
