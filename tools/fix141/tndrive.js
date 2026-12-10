// [1.4.1-WARM] 照路線開過每個街廓路口（教練自動駕駛），不能撞到東西：N5.lastHit、撞擊次數、狀態。LV=okinawa,city,rules,kyoto HQS=off,on
const {open}=require('../hitch/probe');
(async()=>{let bad=0;for(const HQ of (process.env.HQS||'off,on').split(',')){const {br,pg,errs}=await open();
 try{await pg.evaluate(HQ=>{window.__ev('hqSetLevel')(HQ);},HQ);
  for(const LV of (process.env.LV||'okinawa,city,rules,kyoto').split(',')){const r=await pg.evaluate(async(LV)=>{const E=window.__ev,D=window.__dojo;const i=D.LEVELS.findIndex(l=>l.key===LV);D.manual=true;D.startLevel(i);
   const out=[];const nJ=E('TN').J.length;
   for(let j=0;j<nJ;j++){D.startLevel(i);const J=E('TN').J[j];D.teleport(Math.max(5,J.s-70),30/3.6);E('N5.lastHit=null');const ic0=E("typeof stats!=='undefined'&&stats.impacts||0");let n=0,st='';
    while(n++<60*40){D.runFrame(1/60,D.coachPolicy());st=D.state();if(st!=='run'||E('sim.s')>J.s+J.len+J.R+60)break;}
    out.push({J:j,s0:Math.round(J.s),end:Math.round(E('sim.s')),st,hit:E('N5.lastHit?N5.lastHit.kind:null'),crash:E('sim.crashKind||""'),res:st==='result'?((document.getElementById('rsTitle')||{}).textContent||'')+' | '+((document.querySelector('#result .why, #rsWhy, #rsSub')||{}).textContent||'').slice(0,120):'',tn:E('TN').boxes.filter(B=>E('tnBoxOn')(B)).length});}
   return{lvl:E('hqLevel()'),out};},LV);
   const b=r.out.some(o=>o.hit==='static'||o.crash||o.st!=='run'&&o.st!=='finish');if(b)bad++;console.log((b?'FAIL':'PASS').padEnd(5),HQ,LV,JSON.stringify(r));}
 }finally{console.log('errs',JSON.stringify(errs.slice(0,3)));await br.close();}}console.log('SUMMARY tndrive bad='+bad);})();
