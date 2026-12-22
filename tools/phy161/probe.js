// [1.6.1-PHY] 探針：坡道後滑＋踩油門
const {open}=require('../hq/lib');
(async()=>{const {br,pg,errs}=await open(390,844,1,{init:`localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.lang','zh');localStorage.setItem('snowdojo.settings',JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'other',tires:'summer',quality:'high',hq:'off',car:'yaris'}));`});
 const r=await pg.evaluate(()=>{const D=window.__dojo,E=window.__ev;D.manual=true;const out={};
  const i=D.LEVELS.findIndex(l=>l.key===(window.__LV||'hakone'));D.startLevel(i);const L=D.LEVELS[i];const len=E('totalLen');
  let gm=0,gs=0;for(let s=20;s<len-20;s+=2){const g=E('L').grade(s);if(g>gm){gm=g;gs=s;}}out.gmax=[+gm.toFixed(3),gs,len];
  const c=D.sim;
  const run=(s,gear,seq)=>{D.teleport(s,0);c.gear=gear;c.u=0;c.speed=0;const log=[];let t=0;for(const [dur,inp] of seq){for(let n=0;n<dur*60;n++){D.runFrame(1/60,inp);t+=1/60;if(n%15===0)log.push([+t.toFixed(2),+(c.u*3.6).toFixed(1)]);}}return{g:+E('L').grade(c.s).toFixed(3),log:log.map(x=>x.join(':')).join(' ')};};
  out.D=run(gs,'D',[[2,{thr:0,brk:0,steer:0}],[5,{thr:1,brk:0,steer:0}]]);
  return out;});
 console.log(JSON.stringify(r,null,1));console.log('errs',errs.slice(0,5));await br.close();})();
