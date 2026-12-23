// [1.6.1-CRASH] 撞擊那一幀花在哪裡：APP_HTML=<打包> node tools/crash161/hitch.js [on,ultra] [次數]   （要先拿 chromium.lock）
//   每次開新瀏覽器、開新關卡，撞第一下（最慢的一下）；印撞擊幀 CPU（扣掉繪製）、之後 10 幀最大、C161 各段、CPU 取樣（撞擊幀裡各函式含下層的毫秒）
const {open,install,scenario}=require('../hitch/probe');const HQS=(process.argv[2]||'on,ultra').split(','),N=+(process.argv[3]||1),PROF=process.env.PROF!=='0';
const md=a=>{const s=[...a].sort((x,y)=>x-y);return s[s.length>>1];};const sum={};
(async()=>{for(let n=0;n<N;n++)for(const HQ of HQS)for(const S of(process.env.SCEN||'parked,rail').split(',')){const {br,pg}=await open();
 await pg.evaluate(HQ=>{window.__ev('hqSetLevel')(HQ);const st=window.__ev('settings');st.tod='day';st.weather='clear';window.__ev('setTimeOfDay')('day');window.__dojo.manual=true;window.__dojo.camHook=null;window.__POSTN=14;},HQ);await pg.evaluate(install);
 let c=null;if(PROF){c=await pg.context().newCDPSession(pg);await c.send('Profiler.enable');await c.send('Profiler.setSamplingInterval',{interval:100});await c.send('Profiler.start');}
 const r=await pg.evaluate(scenario,S);const F=r.frames,ci=r.crash,cr=F[ci]||{};const T=await pg.evaluate(()=>{try{const C=window.__ev('C161');return{tm:C.tm,max:C.tmMax,cnt:C.cnt,prep:C.prepMs,q:C.q||null};}catch(e){return null;}});
 const cpu=f=>(f.tot||0)-(f.render||0),nx=F.slice(ci+1,ci+11).map(cpu);const k=HQ+' '+S;(sum[k]=sum[k]||{c:[],n:[],m:[]}).c.push(+cpu(cr).toFixed(1));sum[k].n.push(+Math.max(...nx).toFixed(1));sum[k].m.push(+md(F.slice(Math.max(0,ci-40),ci-1).map(cpu)).toFixed(1));
 const top=Object.entries(cr).filter(([k,v])=>typeof v==='number'&&v>1&&!/^(i|imp0|imp1|t0|t1|prog)$/.test(k)).sort((a,b)=>b[1]-a[1]).slice(0,16).map(([k,v])=>k+' '+v.toFixed(1)).join(', ');
 console.log('=='+k,'撞擊幀 CPU',cpu(cr).toFixed(1),'之後10幀',nx.map(v=>v.toFixed(0)).join(' '),'\n  ',top,'\n  ',JSON.stringify(T));
 if(c){const p=(await c.send('Profiler.stop')).profile,by=new Map(p.nodes.map(x=>[x.id,x]));for(const x of p.nodes)for(const q of x.children||[])by.get(q).par=x.id;const nm=x=>x.callFrame.functionName||('?'+x.callFrame.lineNumber);let t=p.startTime;const inc={},self={};let tot=0;
  for(let i=0;i<p.samples.length;i++){const dt=p.timeDeltas[i];t+=dt;const st=[];for(let x=by.get(p.samples[i]);x;x=by.get(x.par))st.push(x);if(!st.some(x=>nm(x)==='impactFx'))continue;tot+=dt;const sn=nm(st[0])+':'+st[0].callFrame.lineNumber;self[sn]=(self[sn]||0)+dt;const seen=new Set();for(const x of st){const q=nm(x)+':'+x.callFrame.lineNumber;if(nm(x)==='impactFx'&&seen.has('impactFx'))break;if(!seen.has(q)){seen.add(q);inc[q]=(inc[q]||0)+dt;}}}
  const f=o=>Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,34).map(([k,v])=>k+' '+(v/1000).toFixed(1)).join(', ');console.log('   impactFx 取樣合計',(tot/1000).toFixed(1),'\n   含下層：',f(inc),'\n   自己：',f(self));}
 await br.close();}
 console.log('中位數',Object.entries(sum).map(([k,v])=>k+'：平時 '+md(v.m)+'｜撞擊幀 '+md(v.c)+' ['+v.c+']｜之後最慢 '+md(v.n)+' ['+v.n+']').join('\n       '));process.exit(0);})();
