// [1.3-TURN] 開發用：直角轉彎路口盤點＋直直開過頭時車子怎麼走（s、d、速度、碰撞）
const {open}=require('../hq/lib');
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'other',tires:'summer',quality:'high',hq:process.env.HQ||'on',car:'yaris'});
(async()=>{const {br,pg,errs}=await open(393,852,1,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.lang','zh');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{
 const turns=await pg.evaluate(()=>{const D=window.__dojo,out=[];for(const lv of D.LEVELS){let a=0;for(const sg of lv.segs||[]){const n=Math.round(sg.len);if(sg.r){const ang=n/Math.abs(sg.r)*180/Math.PI;if(ang>=60&&Math.abs(sg.r)<40)out.push({key:lv.key,s:a,len:n,r:+sg.r.toFixed(2),deg:Math.round(ang)});}a+=n;}}return out;});
 console.log(JSON.stringify(turns));
 for(const t of turns){if(t.s<30)continue;
  const r=await pg.evaluate(async t=>{const D=window.__dojo,E=window.__ev;D.manual=true;const i=D.LEVELS.findIndex(l=>l.key===t.key);D.startLevel(i);for(let n=0;n<10;n++)D.runFrame(1/60,{thr:0,brk:1,steer:0});
   D.teleport(t.s-40,30/3.6);const log=[];const sim=E('sim');const imp0=D.impacts();
   for(let n=0;n<60*11;n++){D.runFrame(1/60,{thr:0.15,brk:0,steer:0});if(n%30==0)log.push([+(n/60).toFixed(1),+sim.s.toFixed(1),+sim.d.toFixed(2),+(sim.speed*3.6).toFixed(1),+sim.x.toFixed(1),+sim.z.toFixed(1),D.state()]);}
   return{log,imp:D.impacts()-imp0,state:D.state()};},t);
  console.log(t.key,t.s,JSON.stringify(r));}
 }finally{console.log('errs',JSON.stringify(errs.slice(0,5)));await br.close();}})();
