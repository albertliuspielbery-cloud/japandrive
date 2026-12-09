// [1.4-STORE] 影片「黑冰」段落用：甩尾救援關照教練開／不反打時，車尾滑出的角度（beta）與教練提示，找會滑出來的輸入與時間
// 用法：flock /home/claude/wk/chromium.lock timeout 300 node tools/shots/probe14ice.js
const {open}=require('../hq/lib');
(async()=>{const {br,pg,errs}=await open(300,600,1,{init:"try{localStorage.setItem('snowdojo.settings',JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:'off',car:'yaris'}));}catch(e){}"});
 try{for(const mode of['coach','late','throttle']){
  const r=await pg.evaluate(mode=>{const D=window.__dojo,E=window.__ev,RF=E('runFrame');D.manual=true;const st=E('settings');st.season='winter';st.tires='stud';st.weather='light';D.setCar('yaris');
   const i=D.LEVELS.findIndex(l=>l.key==='over');D.startLevel(i);for(let n=0;n<20;n++)RF(1/60,D.coachPolicy());D.teleport(128,0);const sm=E('sim');sm.speed=sm.u=42/3.6;
   const out=[];let t=0,lastC='';
   while(t<9&&D.state()==='run'){const p=D.coachPolicy(),c=D.sim;
    if(mode==='late'&&c.s>150&&c.s<215){p.steer=Math.max(-1,Math.min(1,p.steer-c.beta*1.5*0.9));}   // 反打晚、少
    if(mode==='throttle'&&c.s>150&&c.s<175){p.thr=.6;p.brk=0;}
    RF(1/60,p);t+=1/60;const ce=document.querySelector('.coach:not([hidden])'),ct=ce?ce.textContent:'';
    if(Math.round(t*60)%15===0||ct!==lastC){out.push([+t.toFixed(2),+c.s.toFixed(0),+(c.beta*57.3).toFixed(1),Math.round(c.speed*3.6),c.over?1:0,ct!==lastC?ct.slice(0,24):'']);lastC=ct;}}
   return {state:D.state(),out};},mode);
  console.log(mode,r.state);for(const o of r.out)if(Math.abs(o[2])>2||o[5])console.log(' ',JSON.stringify(o));}}
 finally{console.log('errs',JSON.stringify(errs.slice(0,5)));await br.close();}})();
