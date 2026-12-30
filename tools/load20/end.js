// 結束關卡：真的由教練開到終點（或撞車、暫停回選單），量從結束那一步起每一幀多久。小視窗，讓繪圖的時間少一點、主執行緒的停頓看得出來
// LV=start,hwy KIND=end|fail|pause HQ=on
const {open}=require('../hq/lib');
(async()=>{const HQ=process.env.HQ||'on',{br,pg,errs}=await open(+(process.env.VW||195),+(process.env.VH||422),1,{init:`localStorage.setItem('snowdojo.settings',${JSON.stringify(JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'other',tires:'summer',quality:'high',hq:HQ,car:'yaris',region:'tw'}))});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');window.__IAP_TEST_UNLOCK=1;`});
 await pg.waitForTimeout(2000);const c=await pg.context().newCDPSession(pg);
 for(const k of (process.env.LV||'start,hwy,aso,rules,fuji').split(','))for(const kind of (process.env.KIND||'end').split(',')){
  await pg.evaluate(k=>{const D=window.__dojo,E=window.__ev,i=D.LEVELS.findIndex(l=>l.key===k);D.manual=true;E('openBrief')(i);E('startRun')();},k);
  const n=await pg.evaluate(async([kind,k])=>{const D=window.__dojo,E=window.__ev;let n=0;const lim=kind==='end'?60*1200:60*12,t0=performance.now();const lv=E('L');let st=0;
    while(D.state()==='run'&&n<lim){const s0=D.sim.s;D.runFrame(1/60,D.coachPolicy());n++;if(D.sim.speed<.05)st++;if(kind==='end'){const F=lv.finishS||lv.finish||E('totalLen');if(D.sim.s>F-2)break;}if(n%600===0)await new Promise(r=>setTimeout(r));if(performance.now()-t0>100000)break;}
    return[n,D.sim.s,D.state(),E('totalLen')];},[kind,k]);
  if(process.env.PROF){await c.send('Profiler.enable');await c.send('Profiler.setSamplingInterval',{interval:500});await c.send('Profiler.start');}
  const r=await pg.evaluate(async kind=>{const D=window.__dojo,E=window.__ev,raf=()=>new Promise(r=>requestAnimationFrame(()=>r(performance.now())));const T=[];
    if(kind==='pause'){D.manual=false;for(let i=0;i<6;i++)await raf();E('pause')();for(let i=0;i<8;i++)await raf();const a=performance.now();document.getElementById('psMenu').click();const s=performance.now()-a;let p=performance.now();for(let i=0;i<8;i++){const q=await raf();T.push(Math.round(q-p));p=q;}return{sync:Math.round(s),T,st:D.state()};}
    if(kind==='fail'){E("pendFail('測試撞車',failLines('crash'))");}
    let mx=0,m=0,fs=0;while(D.state()==='run'&&m<1500){const a=performance.now();D.runFrame(1/60,D.coachPolicy());const d=performance.now()-a;if(D.state()!=='run')fs=d;else mx=Math.max(mx,d);m++;}
    D.manual=false;const L=[];let p=performance.now(),t0=p,sh=0;const ob=new PerformanceObserver(l=>{for(const e of l.getEntries())L.push([Math.round(e.startTime-t0),Math.round(e.duration)]);});try{ob.observe({entryTypes:['longtask']});}catch(e){}
    for(let i=0;i<22;i++){const q=await raf();T.push(Math.round(q-p));p=q;if(!sh&&!document.getElementById('result').hidden)sh=Math.round(q-t0);}
    return{finishStep:Math.round(fs),maxStep:Math.round(mx),m,T,resultAt:sh,grade:E('lastResult&&lastResult.grade'),st:D.state(),L};},kind);
  console.log(k,kind,'HQ='+HQ,JSON.stringify(n),JSON.stringify(r));
  if(process.env.PROF){const {profile:P}=await c.send('Profiler.stop');const N=new Map(P.nodes.map(n=>[n.id,n])),self=new Map();P.samples.forEach((id,i)=>self.set(id,(self.get(id)||0)+(P.timeDeltas[i]||0)/1000));const I={};const nm=n=>(n.callFrame.functionName||'(匿名)')+':'+(n.callFrame.lineNumber+1);
   const tot=(id,st)=>{const n=N.get(id),m=nm(n);let t=self.get(id)||0;const f=!st.has(m);if(f)st.add(m);for(const c of n.children||[])t+=tot(c,st);if(f){st.delete(m);I[m]=(I[m]||0)+t;}return t;};tot(P.nodes[0].id,new Set());console.log(Object.entries(I).sort((a,b)=>b[1]-a[1]).slice(0,60).map(x=>x[0]+' '+Math.round(x[1])).join(' | '));}
  await pg.evaluate(()=>{window.__dojo.manual=false;window.__ev('openMenu')();});await pg.waitForTimeout(500);}
 console.log('errs',errs.slice(0,3));await br.close();})();
