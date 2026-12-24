// 後車追撞怪誰：玩家在「該停的地方」停，但停的位置跟教練差一點（早 0／4／8 m 停），被後車撞到時講評會不會怪玩家。另外看讓救護車、行人、平交道、止まれ、二世谷跟在行人後面等巴士、八甲田會車
const L=require('./lib');(async()=>{await L.boot();const P=await L.open({ls:L.LS({},{'snowdojo.iap':L.OWN})}),pg=P.pg;
const KEYS=(process.env.KEYS||'rules,city,citysnow,school17,niseko,hakkoda,karuizawa,kyoto,hakone,endless').split(',');
for(const k of KEYS){const r=await pg.evaluate(async([k,EARLY])=>{const D=window.__dojo,E=window.__ev,T=D.t18,out=[];D.manual=true;const i=window.__li(k);
 const ctx=()=>{const c=D.sim,l=D.LEVELS[i];const R=(l.rules||[]).filter(r=>r.s>c.s-2).sort((a,b)=>a.s-b.s)[0];const n=(l._st&&l._st.npc||[]).filter(n=>!n.hide&&Math.abs(n.s-c.s)<25).map(n=>n.id+'@'+Math.round(n.s-c.s)).slice(0,4);const a=(E('G23.ev')||[]).filter(e=>e.k==='amb'&&e.ph!=='wait').map(e=>e.ph)[0];return{rule:R&&R.s-c.s<60?R.k+'+'+Math.round(R.s-c.s):'',npc:n.join(' '),amb:a||'',coach:document.getElementById('coach').hidden?'':document.getElementById('coach').textContent.slice(0,34)};};
 const verdict=()=>{const g=T.gr,u=T.u,b=T.bk;T.gr=0;T.u=0;T.bk=0;const f=T.fault();T.gr=g;T.u=u;T.bk=b;return f;};
 const run=(early)=>{const mr=Math.random;let q=k.length*77+5;Math.random=()=>{q=(q*16807)%2147483647;return q/2147483647;};try{E('openBrief')(i);D.startLevel(i);const stops=[];let still=0,skip=0,plan=null;
   for(let n=0;n<300*60&&D.state()==='run';n++){let p=E('coachPolicy()');const c=D.sim;
    if(early){// 教練的力道要停下來之前先停：偵測到教練在煞、速度會在 early+x 內停
      if(plan){p={thr:0,brk:.7,steer:p.steer};plan.t++;if(plan.t===60||plan.t===150)stops.push([Math.round(c.s),verdict(),plan.t/60,ctx()]);if(plan.t>170){plan=null;skip=240;}}
      else if(skip>0)skip--;else if(p.brk>.12&&p.thr===0&&c.speed<3.2+early*.35&&c.speed>1&&c.s>30){plan={t:0};}}
    else{if(c.speed<.25&&c.s>30){still++;if(still===40)stops.push([Math.round(c.s),verdict(),0,ctx()]);}else still=0;}
    E('runFrame')(1/60,Object.assign({analog:true,steerAnalog:true},p));E('if(TR.on)trafficVisual(1/60)');}
   return stops;}finally{Math.random=mr;}};
 for(const e of EARLY)for(const s of run(e))out.push([e,...s]);return out;},[k,[0,4,8]]);
 console.log('== '+k);for(const x of r)if(x[2]!=='ok'||process.env.V)console.log('  ',JSON.stringify(x));console.log('   共 '+r.length+' 次停，ok '+r.filter(x=>x[2]==='ok').length);}
console.log('errs',P.errs.slice(0,5));await P.close();await L.end();})().catch(e=>{console.error(e);process.exit(1);});
