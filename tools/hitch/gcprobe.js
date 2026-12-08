// [1.4-OPT] 開一陣子會頓一下（GC）：量遊玩中 JS 配置量、GC 次數與暫停
// 用法（先 node tools/gen_pages.js && python3 app/mkapp.py）：
//   flock /home/claude/wk/chromium.lock node tools/hitch/gcprobe.js [輸出.json]
//   LV=sapporo,free（預設，依序開新頁）；HQ=off（hqSetLevel：off/on/ultra）；SEC=30（遊戲秒數，每秒 60 幀）；KMH=40；APP_HTML 指到 main 的打包＝改前
//   PROF=1：改用 CDP 配置追蹤（HeapProfiler trackAllocations，每個配置都記，含被 GC 掉的），列出每幀配置最多的函式、次數、平均大小（找熱點用，很慢；此時 GC 數字不能比）
// 量法：manual 模式，每個 rAF 幀先跑 runFrame(1/60, 沿車道自動駕駛)＋updateHud，再跑原本的 frame（畫面更新＋繪製），跟 tools/hitch/probe.js 一樣。
//   開跑前、跑完各呼叫一次 gc()（--expose-gc，紀錄裡是 "testing"）當起訖記號；中間的 --trace-gc 紀錄＝遊玩中的 GC。
//   配置量＝每次 GC 前的堆積 − 上次 GC 後的堆積，加總（MB）；除以遊戲秒數＝每秒配置量。
//   撞車或關卡結束（state 不是 run）就重開同一關，從同一位置再開（只算 run 的幀）。
// 瀏覽器的 stdout（--trace-gc）只會經由 DEBUG=pw:browser 印到 stderr：攔下來收集，不印出
process.env.DEBUG=(process.env.DEBUG?process.env.DEBUG+',':'')+'pw:browser';
let SINK=null;{const w=process.stderr.write.bind(process.stderr);process.stderr.write=(c,...a)=>{const t=String(c);if(t.includes('pw:browser')){if(SINK)for(const l of t.split('\n'))if(l.includes('[out]')&&/ ms: /.test(l))SINK.push(l.replace(/^.*\[out\]\s*/,''));return true;}return w(c,...a);};}
const {chromium}=require('playwright-core');const fs=require('fs'),path=require('path');
const env=require('../lib/env');
const LVS=(process.env.LV||'sapporo,free').split(',');
const HQ=process.env.HQ||'off',SEC=+process.env.SEC||30,KMH=+process.env.KMH||40,PROF=!!process.env.PROF;
const OUT=process.argv[2]||null;
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:'off',car:'yaris',tod:'day',weather:'clear',haptics:'on'});
async function open(lines){
 const src=fs.readFileSync(env.app,'utf8'),HOOK='window.__dojo={';
 if(src.split(HOOK).length!==2)throw new Error('hook');
 const PAGE=path.join(path.dirname(env.app),'__gc.html');
 fs.writeFileSync(PAGE,src.replace(HOOK,'window.__ev=s=>eval(s);'+HOOK));
 const br=await chromium.launch({executablePath:env.exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--force-color-profile=srgb','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required','--js-flags=--trace-gc --expose-gc'],
});SINK=lines;
 const ctx=await br.newContext({viewport:{width:+process.env.VW||215,height:+process.env.VH||466},deviceScaleFactor:1,isMobile:true,hasTouch:true,locale:'zh-TW'});const pg=await ctx.newPage();
 const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error')errs.push('console:'+m.text().slice(0,200));});
 await pg.route('https://fonts.googleapis.com/**',r=>r.fulfill({contentType:'text/css',body:''}));
 await pg.route('https://fonts.gstatic.com/**',r=>r.abort());
 await pg.addInitScript(`window.Capacitor=undefined;try{localStorage.setItem('snowdojo.consent','1')}catch(e){}if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`);
 await pg.goto('file://'+PAGE,{timeout:300000,waitUntil:'domcontentloaded'});
 await pg.waitForFunction(()=>window.__dojo&&window.__ev,null,{timeout:300000});
 await pg.waitForTimeout(800);
 return {br,pg,errs};}

// 頁內：開關卡、跑 n 幀（回傳實際 run 幀數、重開次數）
function drive(a){const [LV,HQ,N,KMH,phase]=a;const E=window.__ev,D=window.__dojo;
 const raf=()=>new Promise(r=>requestAnimationFrame(r));
 const idx=k=>D.LEVELS.findIndex(l=>l.key===k);
 if(!window.__G){const G=window.__G={on:false,inp:null};
  E(`frame=(function(F){return function(t){const G=window.__G;if(!G.on||state!=='run')return F(t);G.n++;window.__dojo.runFrame(1/60,G.inp());if(state==='run')updateHud(t);return F(t);};})(frame)`);}
 const G=window.__G;const autopilot=E('autopilot');G.inp=()=>autopilot(KMH);
 return (async()=>{
  const start=async()=>{E('openBrief')(idx(LV));const VIS2=E('VIS2');for(let i=0;i<200;i++){await raf();if(VIS2.warmFor===E('world')&&i>20)break;}
   D.startLevel(idx(LV));try{E('cd=0');}catch(e){}for(let i=0;i<3;i++)await raf();};
  if(phase==='start'){try{E('hqSetLevel')(HQ);}catch(e){}D.manual=true;await start();G.restarts=0;return {lv:LV,len:D.totalLen(),hq:(()=>{try{return E('hqLevel')();}catch(e){return null;}})()};}
  G.n=0;G.on=true;let guard=0;
  while(G.n<N&&guard++<N*4){await raf();if(E('state')!=='run'){G.on=false;G.restarts++;await start();G.on=true;}}
  G.on=false;return {frames:G.n,restarts:G.restarts,s:D.sim.s,state:E('state')};})();}

function parse(lines){// 取兩次 testing 之間的紀錄
 const ev=[];for(const l of lines){const m=l.match(/^\[\d+:0x[0-9a-f]+\]\s+(\d+) ms: (.+?) ([\d.]+) \(([\d.]+)\) -> ([\d.]+) \(([\d.]+)\) MB, (?:pooled: [\d.]+ MB, )?([\d.]+) \/ ([\d.]+) ms(.*)$/);
  if(!m)continue;ev.push({t:+m[1],kind:m[2].trim(),before:+m[3],after:+m[5],pause:+m[7],rest:m[9],testing:/testing/.test(m[9])});}
 return ev;}
function summarize(ev){// 起點＝第一筆 testing（開跑前的 gc()），終點＝下一筆 testing（跑完的 gc()）
 let i0=-1,i1=-1;for(let i=0;i<ev.length;i++)if(ev[i].testing){if(i0<0)i0=i;else{i1=i;break;}}
 if(i0<0||i1<0)return {err:'no markers',n:ev.length};
 const mid=ev.slice(i0+1,i1);let prevAfter=ev[i0].after,alloc=0;
 for(const e of mid){alloc+=Math.max(0,e.before-prevAfter);prevAfter=e.after;}
 alloc+=Math.max(0,ev[i1].before-prevAfter);
 const sc=mid.filter(e=>/Scavenge|Minor/i.test(e.kind)),mc=mid.filter(e=>/Mark-Compact|Mark-sweep/i.test(e.kind));
 const mx=a=>a.reduce((m,e)=>Math.max(m,e.pause),0);
 return {allocMB:+alloc.toFixed(1),scav:sc.length,scavMax:+mx(sc).toFixed(2),scavSum:+sc.reduce((s,e)=>s+e.pause,0).toFixed(1),major:mc.length,majorMax:+mx(mc).toFixed(2),majorList:mc.map(e=>e.kind+' '+e.pause+'ms '+e.before+'->'+e.after+'MB'),
  heapEnd:ev[i1].after,wallMs:ev[i1].t-ev[i0].t};}

function topAlloc(snap,n,frames){// 配置追蹤（每個配置都記次數、大小，含已被 GC 的）：依函式加總。平均 ≈12 B＝V8 的數字裝箱（HeapNumber；iPhone 的 JavaScriptCore 數字不配置），較大的＝物件／陣列／字串／閉包
 const S=snap.strings,fi=snap.trace_function_infos,F=snap.snapshot.meta.trace_function_info_fields.length;
 const fn=i=>(S[fi[i*F+1]]||'(anon)')+':'+(fi[i*F+4]+1);const m=new Map();let TC=0,TS=0,OC=0,OS=0;
 const walk=(nd,st)=>{for(let i=0;i<nd.length;i+=5){const f=fn(nd[i+1]),c=nd[i+2],z=nd[i+3];if(c){const o=m.get(f)||{f,c:0,s:0,from:new Map()};o.c+=c;o.s+=z;const p=st[st.length-1];if(p)o.from.set(p,(o.from.get(p)||0)+z);m.set(f,o);TC+=c;TS+=z;}st.push(f);walk(nd[i+4],st);st.pop();}};
 walk(snap.trace_tree,[]);for(const o of m.values())if(o.s/o.c>12.5){OC+=o.c;OS+=o.s;}
 const KB=b=>+(b/frames/1024).toFixed(2);
 return {perFrameKB:KB(TS),perFrameN:+(TC/frames).toFixed(0),objFnPerFrameKB:KB(OS),objFnPerFrameN:+(OC/frames).toFixed(0),
  top:[...m.values()].sort((a,b)=>b.s-a.s).slice(0,n).map(o=>({fn:o.f,KBf:KB(o.s),Nf:+(o.c/frames).toFixed(1),avg:+(o.s/o.c).toFixed(1),from:[...o.from.entries()].sort((a,b)=>b[1]-a[1]).slice(0,2).map(([k,b])=>k)}))};}

(async()=>{const all={app:env.app,hq:HQ,sec:SEC,kmh:KMH,levels:{}};
 for(const LV of LVS){const lines=[];const {br,pg,errs}=await open(lines);
  try{const info=await pg.evaluate(drive,[LV,HQ,0,KMH,'start']);
   await pg.evaluate(drive,[LV,HQ,120,KMH,'run']);   // 暖身 2 秒
   let cdp=null;if(PROF){cdp=await pg.context().newCDPSession(pg);await cdp.send('HeapProfiler.enable');await cdp.send('HeapProfiler.startTrackingHeapObjects',{trackAllocations:true});}
   await pg.evaluate(()=>window.gc());await pg.waitForTimeout(300);
   const t0=Date.now();const r=await pg.evaluate(drive,[LV,HQ,SEC*60,KMH,'run']);const wall=Date.now()-t0;
   await pg.evaluate(()=>window.gc());
   // 渲染程序的 stdout 是整塊緩衝：多呼叫幾次 gc() 把紀錄擠出來（終點記號之後的不算）
   for(let k=0;k<6&&lines.filter(x=>/testing/.test(x)).length<2;k++){await pg.evaluate(()=>{for(let i=0;i<25;i++)window.gc();});await pg.waitForTimeout(400);}
   const sum=summarize(parse(lines));const gs=r.frames/60;if(process.env.DUMP)fs.writeFileSync(process.env.DUMP,lines.join('\n'));
   const res=Object.assign({},info,r,{wallMs:wall},sum,{allocMBperSec:+(sum.allocMB/gs).toFixed(2),scavPerMin:+(sum.scav/gs*60).toFixed(1)},{errs:errs.slice(0,5)});
   if(cdp){let ch=[];cdp.on('HeapProfiler.addHeapSnapshotChunk',e=>ch.push(e.chunk));await cdp.send('HeapProfiler.stopTrackingHeapObjects',{reportProgress:false});res.prof=topAlloc(JSON.parse(ch.join('')),+process.env.TOPN||40,r.frames);ch=null;}
   all.levels[LV]=res;
   console.log(`${LV} hq=${HQ}(${info.hq}) frames=${r.frames} restarts=${r.restarts} alloc=${sum.allocMB}MB (${res.allocMBperSec} MB/遊戲秒) scavenge=${sum.scav}（${res.scavPerMin}/分，最長 ${sum.scavMax} ms） major=${sum.major}（最長 ${sum.majorMax} ms） heapEnd=${sum.heapEnd}MB wall=${wall}ms`);
   if(sum.majorList&&sum.majorList.length)console.log('  major: '+sum.majorList.join(' | '));
   if(res.prof){const P=res.prof;console.log(`  配置追蹤（GC 數字此時不準，只看配置）：每幀 ${P.perFrameKB} KB／${P.perFrameN} 個；平均 >12.5 B 的函式（物件類）每幀 ${P.objFnPerFrameKB} KB／${P.objFnPerFrameN} 個`);
    for(const t of P.top)console.log(`   ${String(t.KBf).padStart(6)} KB/幀 ${String(t.Nf).padStart(6)} 個/幀 平均 ${String(t.avg).padStart(6)} B  ${t.fn}  ← ${t.from.join(' ; ')}`);}
   if(errs.length)console.log('  errs:',errs.slice(0,3));
  }finally{await br.close();}}
 if(OUT)fs.writeFileSync(OUT,JSON.stringify(all,null,1));})().catch(e=>{console.error(e);process.exit(1);});
