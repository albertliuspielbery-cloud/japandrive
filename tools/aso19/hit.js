// [1.9-ASO] 教練從 S 開到 E，每 5 公尺記前車、對向車的距離，第一次碰撞印出來。用法：node tools/aso19/hit.js <起點> <終點>
const {open}=require('../hq/lib');const S=+process.argv[2]||1250,T=+process.argv[3]||2700;
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'other',tires:'summer',quality:'high',hq:'off',car:process.env.CAR||'yaris',region:'tw'});
(async()=>{const {br,pg,errs}=await open(390,844,1,{init:`localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.lang','zh');`});
 const r=await pg.evaluate(async([S,T])=>{const D=window.__dojo,E=window.__ev;D.manual=true;D.startLevel(D.LEVELS.findIndex(l=>l.key==='aso'));for(let n=0;n<10;n++)D.runFrame(1/60,D.coachPolicy());D.teleport(S,9);const out=[];let ls=S,mg=99,hit=null;
  for(let n=0;n<60*200&&D.state()==='run'&&D.sim.s<T;n++){D.runFrame(1/60,D.coachPolicy());const c=D.sim,st=E('L._st'),N=Object.fromEntries((st.npc||[]).map(q=>[q.id,q])),l=N.asl1,o=N.aso1;const g=l&&!l.hide?l.s-c.s:null;if(g!=null)mg=Math.min(mg,g);
   if(c.s-ls>=12){ls=c.s;out.push([Math.round(c.s),+c.d.toFixed(1),Math.round(c.speed*3.6),g==null?'-':+g.toFixed(1),l&&!l.hide?Math.round(l.v*3.6):'-',o&&!o.hide?Math.round(o.s-c.s):'-',E('TR.cars').filter(t=>t.active).map(t=>(t.dir>0?'+':'-')+Math.round(t.s-c.s)).join('/')]);}
   if(c.hitVn>.3&&!hit)hit=[+c.s.toFixed(1),+c.d.toFixed(2),'vn',+c.hitVn.toFixed(2),c.hitKind,'前車',g,l&&l.d,'對向',o&&o.s-c.s,o&&o.hide,E('TR.cars').filter(t=>t.active).map(t=>[t.dir,+(t.s-c.s).toFixed(1),+t.d.toFixed(2)])];}
  return{hit,mg,out};},[S,T]);console.log('碰撞',JSON.stringify(r.hit),'最近車距(車心)',r.mg);console.log(r.out.map(x=>x.join(' ')).join('\n'));console.log(errs.slice(0,3));await br.close();})();
