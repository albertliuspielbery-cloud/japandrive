// [1.4.1-PLOG] 讀「效能紀錄（給開發者）」複製出來的文字，印出每一趟的摘要、每關最卡的位置、當時的設定
// 用法：node tools/plog/read.js <貼上的檔案>      （或 pbpaste | node tools/plog/read.js -）
//   TOP=8 每關列幾個最慢的事件（預設 8）；RUN=<id 或序號> 只看一趟；ALL=1 列出全部事件
// 貼上的文字前後多了別的字（訊息、引號）也沒關係：從第一個 { 讀到最後一個 }。
const fs=require('fs');
const arg=process.argv[2]||'-';
const raw=arg==='-'?fs.readFileSync(0,'utf8'):fs.readFileSync(arg,'utf8');
const a=raw.indexOf('{'),b=raw.lastIndexOf('}');
if(a<0||b<a){console.error('找不到 JSON（要從 { 開始到 } 結束）');process.exit(1);}
let o;try{o=JSON.parse(raw.slice(a,b+1));}catch(e){console.error('JSON 解析失敗：'+e.message+'（文字可能被截斷了：LINE 一則訊息最多 1 萬字，請改用備忘錄或郵件）');process.exit(1);}
if(!o||!Array.isArray(o.runs)){console.error('不是效能紀錄（沒有 runs）');process.exit(1);}
const TOP=+process.env.TOP||8,ALL=!!process.env.ALL;
const cols=o.cols||['t','ms','cpu','run','rnd','s','kmh','st','hqL','ql','dProg','dTex','dGeo','heapMB','tags'],TAGS=o.tags||[],STS=o.sts||[];
const ci=Object.fromEntries(cols.map((c,i)=>[c,i]));
const tagStr=m=>TAGS.filter((t,i)=>m&(1<<i)).join(',');
const pad=(s,n)=>String(s).padEnd(n),lp=(s,n)=>String(s).padStart(n);
const d=o.dev||{};
console.log('=== 裝置 ===');
console.log(`App ${d.app||'?'}（內容 ${d.game||'?'}）${d.gapp?'App 版':'網頁版'}  語言 ${d.lang||'?'}  匯出 ${o.exported||'?'}`);
console.log(`UA: ${d.ua||'?'}`);
console.log(`GPU: ${d.gpu||'?'}  DPR ${d.dpr}  螢幕 ${(d.scr||[]).join('×')}  視窗 ${(d.vp||[]).join('×')}  核心 ${d.cores||'?'}`);
let runs=o.runs.slice();
if(process.env.RUN){const k=process.env.RUN;runs=runs.filter((r,i)=>String(r.id)===k||String(i+1)===k);}
console.log(`\n=== 每一趟（${runs.length} 趟，舊→新）===`);
console.log(pad('#',3)+pad('關卡',12)+pad('時間',18)+pad('種類',9)+lp('秒',7)+lp('fps',7)+lp('1%低',7)+lp('p99ms',7)+lp('>34',6)+lp('>100',6)+lp('CPU',6)+lp('run',6)+lp('render',7)+'  畫質');
runs.forEach((r,i)=>{const q=r.q||{};
 console.log(pad(i+1,3)+pad(r.lv,12)+pad(r.t,18)+pad(r.k+(r.g?'/'+r.g:''),9)+lp(r.dur,7)+lp(r.fps,7)+lp(r.low1,7)+lp(r.p99,7)+lp(r.n34,6)+lp(r.n100,6)+lp(r.cpu,6)+lp(r.run,6)+lp(r.rnd,7)+
  `  hq=${q.hq}(L${q.hqL0}→${q.hqL}${q.hqMin<q.hqL0?' 最低'+q.hqMin:''}) QL ${q.ql0}→${q.ql}(最高 ${q.qlMax}，換 ${q.qlSteps} 次) 目標 ${q.fpsTarget}fps px ${(q.px||[]).join('×')}@${q.pr}${q.vs>0?' vsync '+q.vs+'ms':''}${r.ctx&&(r.ctx[0]||r.ctx[1])?' context lost '+r.ctx[0]+'/restored '+r.ctx[1]:''}${r.nGap?' 長停頓 '+r.nGap:''}${r.evDrop?' （事件超過 120 個，丟了最舊的 '+r.evDrop+' 個）':''}`);});
console.log('\n=== 每趟最慢的 5 幀（ms @ 位置 s、時速，CPU＝上一張的整幀 CPU）===');
runs.forEach((r,i)=>{if(!r.worst||!r.worst.length)return;console.log(`${i+1} ${r.lv}: `+r.worst.map(w=>`${w[0]}ms@s${w[1]} ${w[2]}km/h t${w[3]}s cpu${w[4]}${w[5]?' ['+tagStr(w[5])+']':''}`).join(' | '));});
// 每關最卡的位置：所有事件依毫秒排序，附當時的畫質與發生的事
const byLv={};
runs.forEach((r,i)=>{for(const e of r.ev||[]){(byLv[r.lv]=byLv[r.lv]||[]).push({r:i+1,e,q:r.q||{}});}});
console.log(`\n=== 每關最卡的地方（每關前 ${TOP} 個事件；>34 ms 開車中、>100 ms 其他畫面）===`);
for(const lv of Object.keys(byLv)){const L=byLv[lv].sort((x,y)=>y.e[ci.ms]-x.e[ci.ms]);const show=ALL?L:L.slice(0,TOP);
 console.log(`-- ${lv}（${L.length} 個事件）`);
 console.log('   '+pad('趟',4)+lp('ms',7)+lp('CPU',7)+lp('run',6)+lp('rnd',6)+lp('s',8)+lp('km/h',7)+'  '+pad('狀態',8)+pad('hqL/QL',8)+pad('Δ程式/貼圖/幾何',16)+pad('heap',7)+'發生的事');
 for(const {r,e}of show){const gpu=e[ci.ms]-e[ci.cpu];
  console.log('   '+pad(r,4)+lp(e[ci.ms],7)+lp(e[ci.cpu],7)+lp(e[ci.run],6)+lp(e[ci.rnd],6)+lp(e[ci.s],8)+lp(e[ci.kmh],7)+'  '+pad(STS[e[ci.st]]||e[ci.st],8)+pad(e[ci.hqL]+'/'+e[ci.ql],8)+pad(e[ci.dProg]+'/'+e[ci.dTex]+'/'+e[ci.dGeo],16)+pad(e[ci.heapMB]<0?'-':e[ci.heapMB],7)+
   (tagStr(e[ci.tags])||'')+(e[ci.cpu]>=e[ci.ms]*.6?'  ←CPU（上一張做太久）':gpu>25?'  ←不是 JS（GPU／系統／GC？）':''));}
 // 位置分組：100 m 一格，最常卡的地方
 const bin={};for(const {e}of L){if(STS[e[ci.st]]!=='run')continue;const k=Math.floor(e[ci.s]/100)*100;bin[k]=(bin[k]||0)+1;}
 const hot=Object.entries(bin).sort((x,y)=>y[1]-x[1]).slice(0,5);if(hot.length)console.log('   最常卡的路段（每 100 m）：'+hot.map(([k,n])=>`s${k}–${+k+100}: ${n} 次`).join('、'));}
console.log('\n=== 每趟的設定 ===');
runs.forEach((r,i)=>{console.log(`${i+1} ${r.lv}: `+Object.entries(r.set||{}).map(([k,v])=>k+'='+v).join(' '));});
console.log('\n說明：ms＝這張和上一張的間隔；CPU／run／rnd＝上一張在 rAF 裡花的時間（整幀／物理 runFrame／繪製 render）。');
console.log('      CPU 接近 ms → JS 做太久；CPU 很小但 ms 很大 → GPU 來不及、系統、GC 或其他事件。Δ程式＞0＝那時才編譯 shader。');
console.log('      tags：tunIn/tunOut 進出隧道、crash 撞擊、weather 天氣變化、rebuild 重建場景、coach 教練提示、ql 自動畫質換級、hq 畫質等級改變、countdown 倒數中。');
