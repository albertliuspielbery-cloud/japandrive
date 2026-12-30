// 盤點：點關卡（openBrief）→ 前 3 幀 → 開始（startRun）→ 前 3 幀，每一段花多少（CPU 分析，把一層包一層的同名函式合成一個）
//   LV=fuji,hwy… HQ=off,on,ultra MODE=first,warm（first＝App 開啟後第一次開關卡；warm＝開過別關 WARM=cross,… 之後）
//   TREE=20 印出 ≥20 ms 的呼叫樹；OUT=<檔.json> 存原始數字；APP_HTML=<打包> 換一份網頁
//   沒有設 PROF=0 時 CPU 分析會讓時間變慢一點（約一成），只拿來看比例；PROF=0 只量時間
const {open}=require('../hq/lib');const fs=require('fs');
const INIT=HQ=>`localStorage.setItem('snowdojo.settings',${JSON.stringify(JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'other',tires:'summer',quality:'high',hq:HQ,car:'yaris',region:'tw'}))});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');window.__IAP_TEST_UNLOCK=1;`;
const PROF=process.env.PROF!=='0',IDLE=+(process.env.IDLE||3500);
const run=(pg,k,st)=>pg.evaluate(async([k,st])=>{const D=window.__dojo,E=window.__ev,raf=()=>new Promise(r=>requestAnimationFrame(()=>r(performance.now()))),R=E('renderer'),pr=()=>R.info.programs.length;
  const i=D.LEVELS.findIndex(l=>l.key===k);if(i<0)return null;const o={},step=async(n,f)=>{await raf();const p0=pr(),t0=performance.now();f();const t1=performance.now(),a=[];let p=t1;for(let j=0;j<3;j++){const q=await raf();a.push(Math.round(q-p));p=q;}o[n]={sync:Math.round(t1-t0),f:a,prog:pr()-p0};};
  await step('brief',()=>E('openBrief')(i));if(st){await new Promise(r=>setTimeout(r,300));await step('start',()=>E('startRun')());}return o;},[k,st]);
// 同名函式一層包一層 → 合成一個；匿名函式用行號
function merge(P){const N=new Map(P.nodes.map(n=>[n.id,n])),self=new Map();P.samples.forEach((id,i)=>self.set(id,(self.get(id)||0)+(P.timeDeltas[i]||0)/1000));
 const nm=n=>{const f=n.callFrame,b=(f.functionName||'').replace(/^.*\./,'');return b&&b!=='(anonymous)'?b:'@'+(f.lineNumber+1);};
 const root={k:'root',t:0,s:0,c:new Map()};
 const go=(n,at)=>{const k=nm(n);let m=at;if(k!==at.k){let p=at,hit=null;/* 包裝之間夾著的箭頭函式：往上找同名的，合進去 */for(let u=0;p&&u<3;u++,p=p.up)if(p.k===k&&at.k[0]==='@'){hit=p;break;}m=hit||at.c.get(k);if(!m){m={k,ln:n.callFrame.lineNumber+1,t:0,s:0,c:new Map(),up:at};at.c.set(k,m);}}m.s+=self.get(n.id)||0;for(const c of n.children||[])go(N.get(c),m);};
 go(N.get(P.nodes[0].id),root);const sum=m=>{m.t=m.s;for(const c of m.c.values())m.t+=sum(c);return m.t;};sum(root);return root;}
const show=(m,min,d=0)=>{for(const c of [...m.c.values()].sort((a,b)=>b.t-a.t)){if(c.t<min||/idle|\(program/.test(c.k))continue;console.log('  '.repeat(d)+c.k+(c.k[0]==='@'?'':':'+c.ln)+' '+Math.round(c.t)+(c.s>=min/3?' (自己 '+Math.round(c.s)+')':''));show(c,min,d+1);}};
(async()=>{const HQS=(process.env.HQ||'on').split(','),LV=(process.env.LV||'fuji').split(','),MODES=(process.env.MODE||'first').split(','),ALL=[];
 const one=async(pg,k,HQ,mode)=>{let c,P;if(PROF){c=await pg.context().newCDPSession(pg);await c.send('Profiler.enable');await c.send('Profiler.setSamplingInterval',{interval:300});await c.send('Profiler.start');}
  const r=await run(pg,k,!process.env.NOSTART);if(PROF){P=(await c.send('Profiler.stop')).profile;await c.detach();}if(!r){console.log('沒有 '+k);return;}
  const f=x=>x?`${x.sync}+${x.f.join('+')} (shader ${x.prog})`:'-';console.log(`== ${k} HQ=${HQ} ${mode} 點關卡 ${f(r.brief)} 開始 ${f(r.start)}`);const o={k,HQ,mode,r};
  if(P){const M=merge(P),I={},S={};const w=(m,st)=>{const key=m.k+':'+m.ln;S[key]=(S[key]||0)+m.s;const n=!st.has(key);if(n){st.add(key);I[key]=(I[key]||0)+m.t;}for(const c of m.c.values())w(c,st);if(n)st.delete(key);};w(M,new Set());o.I=Object.fromEntries(Object.entries(I).filter(x=>x[1]>3).map(x=>[x[0],+x[1].toFixed(1)]));o.S=Object.fromEntries(Object.entries(S).filter(x=>x[1]>3).map(x=>[x[0],+x[1].toFixed(1)]));
   if(process.env.TREE)show(M,+process.env.TREE);if(process.env.TOP)console.log('  自己：'+Object.entries(S).filter(x=>!/idle|program|root/.test(x[0])).sort((a,b)=>b[1]-a[1]).slice(0,+process.env.TOP).map(x=>x[0]+' '+Math.round(x[1])).join('、'));}
  ALL.push(o);if(process.env.OUT)fs.writeFileSync(process.env.OUT,JSON.stringify(ALL));};
 for(const HQ of HQS)for(const mode of MODES){if(mode==='first')for(const k of LV){const {br,pg}=await open(390,844,1,{init:INIT(HQ)});await pg.waitForTimeout(IDLE);try{await one(pg,k,HQ,mode);}catch(e){console.log('ERR',k,String(e).slice(0,200));}await br.close();}
  else{const {br,pg}=await open(390,844,1,{init:INIT(HQ)});await pg.waitForTimeout(IDLE);for(const w of (process.env.WARM||'cross,rain').split(',')){await run(pg,w,1);await pg.waitForTimeout(1500);}for(const k of LV){try{await one(pg,k,HQ,mode);}catch(e){console.log('ERR',k,String(e).slice(0,200));}await pg.waitForTimeout(1200);}await br.close();}}})();
