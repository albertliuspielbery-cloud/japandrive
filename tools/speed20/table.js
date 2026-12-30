// 盤點：點關卡（openBrief）→ 前 3 幀 → 開始（startRun）→ 前 3 幀，每一段花多少（CPU 分析，把一層包一層的同名函式合成一個）
//   LV=fuji,hwy… HQ=off,on,ultra MODE=first,warm（first＝App 開啟後第一次開關卡；warm＝開過別關 WARM=cross,… 之後）
//   PRE=1 選單的空檔工作先全部做完再點（＝在選單停幾秒之後才點）
//   TREE=20 印出 ≥20 ms 的呼叫樹；OUT=<檔.json> 存原始數字；APP_HTML=<打包> 換一份網頁
//   CPU=1 只量「網頁主執行緒真的用掉的 CPU 時間」（/proc 的 schedstat；別組也在跑時，牆上時間會亂跳，這個穩）
//   沒有設 PROF=0 時 CPU 分析會讓時間變慢一點（約一成），只拿來看比例；PROF=0 只量時間
const {open}=require('../hq/lib');const fs=require('fs');
const INIT=HQ=>`localStorage.setItem('snowdojo.settings',${JSON.stringify(JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'other',tires:'summer',quality:'high',hq:HQ,car:'yaris',region:'tw'}))});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');window.__IAP_TEST_UNLOCK=1;`;
const PROF=process.env.PROF!=='0',IDLE=+(process.env.IDLE||3500);
const run=(pg,k,st)=>pg.evaluate(async([k,st])=>{const D=window.__dojo,E=window.__ev,raf=()=>new Promise(r=>requestAnimationFrame(()=>r(performance.now()))),R=E('renderer'),pr=()=>R.info.programs.length;
  const i=D.LEVELS.findIndex(l=>l.key===k);if(i<0)return null;const o={},step=async(n,f)=>{await raf();const p0=pr(),t0=performance.now();f();const t1=performance.now(),a=[];let p=t1;for(let j=0;j<3;j++){const q=await raf();a.push(Math.round(q-p));p=q;}o[n]={sync:Math.round(t1-t0),f:a,prog:pr()-p0};};
  await step('brief',()=>E('openBrief')(i));if(st){await new Promise(r=>setTimeout(r,300));await step('start',()=>E('startRun')());}return o;},[k,st]);
// 主執行緒用掉的 CPU 毫秒（數字：點關卡同步＋前 3 幀、開始同步＋前 3 幀）；g＝顯示行程（編著色器、畫）用掉的
async function cpu(br,pg,k){const c=await br.newBrowserCDPSession(),L=(await c.send('SystemInfo.getProcessInfo')).processInfo,R=L.filter(p=>p.type==='renderer').map(p=>p.id),G=(L.find(p=>p.type==='GPU')||{}).id;await c.detach();
 const th=()=>{let t=0;for(const p of R){try{t+=+fs.readFileSync(`/proc/${p}/task/${p}/schedstat`,'utf8').split(' ')[0]/1e6;}catch(e){}}return t;},gp=()=>{let t=0;try{for(const q of fs.readdirSync(`/proc/${G}/task`))t+=+fs.readFileSync(`/proc/${G}/task/${q}/schedstat`,'utf8').split(' ')[0]/1e6;}catch(e){}return t;};
 const o={},one=async(n,f,a)=>{const x=th();await pg.evaluate(f,a);o[n]=Math.round(th()-x);},fr=async n=>{const x=th(),g=gp();await pg.evaluate(()=>new Promise(r=>{let i=0;const f=()=>{if(++i>3)r();else requestAnimationFrame(f);};requestAnimationFrame(f);}));o[n]=Math.round(th()-x);o[n+'g']=Math.round(gp()-g);};
 await one('b',k=>{const D=window.__dojo;window.__ev('openBrief')(D.LEVELS.findIndex(l=>l.key===k));},k);await fr('bf');await pg.waitForTimeout(300);await one('s',()=>window.__ev('startRun')());await fr('sf');return o;}
// 同名函式一層包一層 → 合成一個；匿名函式用行號
function merge(P){const N=new Map(P.nodes.map(n=>[n.id,n])),self=new Map();P.samples.forEach((id,i)=>self.set(id,(self.get(id)||0)+(P.timeDeltas[i]||0)/1000));
 const nm=n=>{const f=n.callFrame,b=(f.functionName||'').replace(/^.*\./,'');return b&&b!=='(anonymous)'?b:'@'+(f.lineNumber+1);};
 const root={k:'root',t:0,s:0,c:new Map()};
 const go=(n,at)=>{const k=nm(n);let m=at;if(k!==at.k){let p=at,hit=null;/* 包裝之間夾著的箭頭函式：往上找同名的，合進去 */for(let u=0;p&&u<3;u++,p=p.up)if(p.k===k&&at.k[0]==='@'){hit=p;break;}m=hit||at.c.get(k);if(!m){m={k,ln:n.callFrame.lineNumber+1,t:0,s:0,c:new Map(),up:at};at.c.set(k,m);}}m.s+=self.get(n.id)||0;for(const c of n.children||[])go(N.get(c),m);};
 go(N.get(P.nodes[0].id),root);const sum=m=>{m.t=m.s;for(const c of m.c.values())m.t+=sum(c);return m.t;};sum(root);return root;}
const show=(m,min,d=0)=>{for(const c of [...m.c.values()].sort((a,b)=>b.t-a.t)){if(c.t<min||/idle|\(program/.test(c.k))continue;console.log('  '.repeat(d)+c.k+(c.k[0]==='@'?'':':'+c.ln)+' '+Math.round(c.t)+(c.s>=min/3?' (自己 '+Math.round(c.s)+')':''));show(c,min,d+1);}};
(async()=>{const HQS=(process.env.HQ||'on').split(','),LV=(process.env.LV||'fuji').split(','),MODES=(process.env.MODE||'first').split(','),ALL=[];
 const one=async(pg,k,HQ,mode)=>{if(process.env.CPU){const o=await cpu(pg.context().browser(),pg,k);console.log(`== ${k} HQ=${HQ} ${mode} 主執行緒 CPU：點關卡 ${o.b}+${o.bf} 開始 ${o.s}+${o.sf} 合計 ${o.b+o.bf+o.s+o.sf}（顯示行程 ${o.bfg}+${o.sfg}）`);ALL.push({k,HQ,mode,cpu:o});if(process.env.OUT)fs.writeFileSync(process.env.OUT,JSON.stringify(ALL));return;}let c,P;if(PROF){c=await pg.context().newCDPSession(pg);await c.send('Profiler.enable');await c.send('Profiler.setSamplingInterval',{interval:300});await c.send('Profiler.start');}
  const r=await run(pg,k,!process.env.NOSTART);if(PROF){P=(await c.send('Profiler.stop')).profile;await c.detach();}if(!r){console.log('沒有 '+k);return;}
  const f=x=>x?`${x.sync}+${x.f.join('+')} (shader ${x.prog})`:'-';console.log(`== ${k} HQ=${HQ} ${mode} 點關卡 ${f(r.brief)} 開始 ${f(r.start)}`);const o={k,HQ,mode,r};
  if(P){const M=merge(P),I={},S={};const w=(m,st)=>{const key=m.k+':'+m.ln;S[key]=(S[key]||0)+m.s;const n=!st.has(key);if(n){st.add(key);I[key]=(I[key]||0)+m.t;}for(const c of m.c.values())w(c,st);if(n)st.delete(key);};w(M,new Set());o.I=Object.fromEntries(Object.entries(I).filter(x=>x[1]>3).map(x=>[x[0],+x[1].toFixed(1)]));o.S=Object.fromEntries(Object.entries(S).filter(x=>x[1]>3).map(x=>[x[0],+x[1].toFixed(1)]));
   if(process.env.TREE)show(M,+process.env.TREE);if(process.env.TOP)console.log('  自己：'+Object.entries(S).filter(x=>!/idle|program|root/.test(x[0])).sort((a,b)=>b[1]-a[1]).slice(0,+process.env.TOP).map(x=>x[0]+' '+Math.round(x[1])).join('、'));}
  ALL.push(o);if(process.env.OUT)fs.writeFileSync(process.env.OUT,JSON.stringify(ALL));};
 for(const HQ of HQS)for(const mode of MODES){if(mode==='first')for(const k of LV){const {br,pg}=await open(390,844,1,{init:INIT(HQ)});await pg.waitForTimeout(IDLE);if(process.env.PRE)await pg.evaluate(()=>{const s=window.__dojo.sp20;if(s)s.idle();});try{await one(pg,k,HQ,mode+(process.env.PRE?'+先做好':''));}catch(e){console.log('ERR',k,String(e).slice(0,200));}await br.close();}
  else{const {br,pg}=await open(390,844,1,{init:INIT(HQ)});await pg.waitForTimeout(IDLE);for(const w of (process.env.WARM||'cross,rain').split(',')){await run(pg,w,1);await pg.waitForTimeout(1500);}for(const k of LV){try{await one(pg,k,HQ,mode);}catch(e){console.log('ERR',k,String(e).slice(0,200));}await pg.waitForTimeout(1200);}await br.close();}}})();
