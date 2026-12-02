// [1.3-HITCH] 撞擊那一幀的 CPU 取樣（CDP Profiler）：列出撞擊幀（＋後 N 幀）裡最花時間的函式（self time）
// flock /home/claude/wk/chromium.lock node tools/hitch/prof.js   （HQ=on、SCEN=parked、REP=2、NF=1）
const {open,install,scenario}=require('./probe');
const HQ=process.env.HQ||'on',SCEN=process.env.SCEN||'parked',REP=+process.env.REP||2,NF=+process.env.NF||1;
(async()=>{const {br,pg}=await open();
 try{await pg.evaluate(HQ=>{window.__ev('hqSetLevel')(HQ);const st=window.__ev('settings');st.tod='day';st.weather='clear';window.__ev('setTimeOfDay')('day');window.__dojo.manual=true;window.__POSTN=12;},HQ);
  await pg.evaluate(install);const cdp=await pg.context().newCDPSession(pg);await cdp.send('Profiler.enable');await cdp.send('Profiler.setSamplingInterval',{interval:40});
  for(let rep=1;rep<=REP;rep++){await cdp.send('Profiler.start');
   const r=await pg.evaluate(scenario,SCEN);
   const sync=await pg.evaluate(()=>{const t=performance.now();const f=function __hitchSync(){const e=performance.now()+4;let x=0;while(performance.now()<e)x++;return x;};f();return t;});
   const {profile}=await cdp.send('Profiler.stop');
   const byId=new Map();for(const n of profile.nodes)byId.set(n.id,n);const par=new Map();for(const n of profile.nodes)for(const c of n.children||[])par.set(c,n.id);
   let t=profile.startTime;const ts=profile.timeDeltas.map(d=>t+=d);
   let syncT=null;profile.samples.forEach((id,i)=>{if(syncT==null&&byId.get(id).callFrame.functionName==='__hitchSync')syncT=ts[i];});
   const off=syncT-sync*1000;const F=r.frames,ci=r.crash;const w0=F[ci].t0*1000+off,w1=F[Math.min(F.length-1,ci+NF-1)].t1*1000+off;
   const self=new Map(),incl=new Map();let tot=0;
   profile.samples.forEach((id,i)=>{if(ts[i]<w0||ts[i]>w1)return;const dt=(ts[i+1]||ts[i])-ts[i];tot+=dt;const n=byId.get(id),k=n.callFrame.functionName+':'+n.callFrame.lineNumber;self.set(k,(self.get(k)||0)+dt);
    const seen=new Set();for(let q=id;q!=null;q=par.get(q)){const m=byId.get(q),kk=m.callFrame.functionName+':'+m.callFrame.lineNumber;if(!seen.has(kk)){seen.add(kk);incl.set(kk,(incl.get(kk)||0)+dt);}}});
   console.log('==',HQ,SCEN,'#'+rep,JSON.stringify([r.info.lang,r.info.hitch0,r.info.hitch1]),'crash tot',F[ci].tot.toFixed(1),'sampled',(tot/1000).toFixed(1),'ms');
   console.log(' self:',[...self].sort((a,b)=>b[1]-a[1]).slice(0,22).map(([k,v])=>k+'='+(v/1000).toFixed(1)).join('  '));
   console.log(' incl:',[...incl].sort((a,b)=>b[1]-a[1]).filter(([k])=>!/^(\(root\)|:|frame|\(program\))/.test(k)).slice(0,30).map(([k,v])=>k+'='+(v/1000).toFixed(1)).join('  '));}
 }finally{await br.close();}})();
