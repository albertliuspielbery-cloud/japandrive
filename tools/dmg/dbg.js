const {open}=require('../hq/lib');
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:process.argv[2]||'off',car:'yaris',tod:'day',weather:'clear'});
(async()=>{const {br,pg,errs}=await open(430,932,1,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{const r=await pg.evaluate(()=>{const D=window.__dojo,E=window.__ev,DMG=D.DMG,place=E('placeSim'),c=()=>D.sim;D.manual=true;
  const start=k=>{D.startLevel(D.LEVELS.findIndex(l=>l.key===k));D.runFrame(1/60,{thr:0,brk:1,steer:0});for(const t of D.TR.cars){t.active=false;t.obj.visible=false;t.wait=1e9;}};
  start('free');const T=D.TR.cars[1];T.s=318;T.d=1.5;T.v=0;T.active=true;T.obj.visible=true;T.wait=0;place(300,1.5,0,30/3.6);
  const log=[];const _f=E('impactFx');let n=0;
  E('window.__hookIF=1');
  for(let i=0;i<180&&D.state()==='run';i++){const hv=c().hitVn;D.runFrame(1/60,{thr:.3,brk:0,steer:0});if(DMG.lampN&&!log.length){const reg=E('N5.cars').map(w=>w.deref()).filter(Boolean);
    log.push({t:D.stats().t,s:c().s,Ts:T.s,Tpos:[T.obj.position.x,T.obj.position.z],car:[c().x,c().z],reg:reg.length,inReg:reg.includes(T.obj),root:E('n5Root')(T.obj),dmglog:DMG.log,find:null});}}
  const L0=log[0];return {log,npc:DMG.npc.size,dl:DMG.log};});
  console.log(JSON.stringify(r,null,0));}finally{console.log('errs',errs.slice(0,5));await br.close();}})();
