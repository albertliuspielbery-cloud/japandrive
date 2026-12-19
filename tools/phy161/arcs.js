const {open}=require('../hq/lib');
(async()=>{const {br,pg}=await open(390,844,1,{init:`localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.lang','zh');`});
 const r=await pg.evaluate(()=>{const D=window.__dojo,E=window.__ev;D.manual=true;const i=D.LEVELS.findIndex(l=>l.key==='hakone');D.startLevel(i);const A=D.LEVELS[i].nk.arcs;
  const ys=[];for(let s=500;s<700;s+=5)ys.push(s+':'+E('posAt')(s,0).y.toFixed(2));
  return {arcs:A.map(a=>[Math.round(a.s0),Math.round(a.s1)]),ys:ys.join(' ')};});
 console.log(JSON.stringify(r));await br.close();})();
