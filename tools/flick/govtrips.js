// [1.8.1-FLICK] 調節器離線跑很多趟：把 index.html 裡 ② 的原始程式抓出來 eval（1.8.1 審查的 gov.js、gov2.js 改寫），手機快慢是假設值（CPU 幾 ms＋1.5 倍解析度時 GPU 幾 ms）
//   看：熱過、鎖過 30 fps、開過低耗電模式之後，涼回來會不會回到預設；重開 App 是不是從預設開始；升失敗會不會每趟來回；一趟之內只降不升；壞掉的存檔
// 用法：node tools/flick/govtrips.js（不用瀏覽器）；tflick 的 gov 段也會跑
const fs=require('fs'),path=require('path');
function load(file){const S=fs.readFileSync(file||path.join(__dirname,'../../index.html'),'utf8'),a=S.indexOf('const FLK_K={hi:'),b=S.indexOf('{const _a=hqApplyAll;hqApplyAll=function(o,n)',a);let s=S.slice(a,b);const cut=(re,n)=>{if(!re.test(s))throw new Error('govtrips 對不上 '+n);s=s.replace(re,'');};
 cut(/\{const _v=v22Gov;.*\n/,'v22Gov');cut(/\{const _p=g23PowerFrame;.*\n/,'g23');cut(/\{const _r=g24PerfRelease;.*\n/,'g24');cut(/\{const _h=hqRefresh;.*\n/,'hqRefresh');cut(/function flkFence\(\)[\s\S]*?setTimeout\(poll,0\);\}\n/,'fence');cut(/\{const _f=frame;frame=function\(now\)\{FLK_G.ft.*\n/,'frame');return s;}
function mk(src,o,LS){const base=o.hq===2?2:1.5;const ctx=`let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
 const localStorage={getItem:k=>LS[k]===undefined?null:LS[k],setItem:(k,v)=>{LS[k]=v;}},window={},settings={quality:'${o.q||'auto'}',lowpower:'off',fpsCap:'auto',hq:'on'},HQL={eff:${o.hq==null?1:o.hq}},PERF={cap:false},PERF2={saver:false,saverN:0},G24P={vsOK:true,vs:1000/60},G23P={on:false},GQ_TIER={high:0,mid:2,low:3},FLK={on:true,gov:true,scale:1},FLK_GL2=true;let state='run',PR=1.5;
 const QL={pr:${base},lvl:0,floor:0,target:1/60,warm:{length:99},apply(i){this.lvl=i;this.pr=[${base},1.25,1,.8,.65][i];},sample(){}};const up=[];const renderer={setPixelRatio:v=>{const n=v>1.01?Math.min(3,Math.max(1,v*FLK.scale)):v;if(on&&n>PR+1e-6)up.push([PR,n]);PR=n;}};let on=false;
 function gameQualityApply(){}function flkLog(e,w){errs.push(w+' '+e.message);}const errs=[];let perf2Saver=()=>{},startRun=()=>{PERF.cap=false;state='run';};const perfCapWanted=()=>PERF.cap||QL.lvl>=2;
 ${src}
 return function run(sec,ph){on=false;const cap0=ph.vs||1000/60;G24P.vs=cap0;PERF2.saver=false;startRun();on=true;const pr0=PR,l0=perfCapWanted();let t=0,k=0,late=0,n=0;while(t<sec){const gpu=ph.gpu*(PR/1.5)**2*(ph.hot||1),ms=(ph.cpu+gpu)*(1+.12*(rnd()-.5))+(rnd()<.01?20:0),vs=Math.max(cap0,perfCapWanted()?1000/30:0),raw=Math.ceil(ms/cap0-.02)*cap0,r=Math.max(vs,raw)/1000;perf2Saver();QL.sample(r);if(!ph.nofence&&++k%15===0){FLK_G.fs[FLK_G.fn%400]=ms+rnd()*4;FLK_G.fn++;}n++;if(r*1000>vs*1.18)late++;t+=r;}
  return{pr0:+pr0.toFixed(2),pr:+PR.toFixed(2),l0,lock:perfCapWanted(),late:+(late/n*100).toFixed(1),up:up.length,errs};};`;return new Function('LS',ctx)(LS);}
// 情境：[名稱,設定,[[趟數,手機,標記],…],檢查]；R＝每趟結果（t＝標記）
const cool=(cpu,gpu,x)=>Object.assign({cpu,gpu,n:'涼'},x),hot=(cpu,gpu,h,x)=>Object.assign({cpu,gpu,hot:h,n:'燙'},x),BURN={cpu:14,gpu:14,n:'燙'};
const back=(R,pr,max)=>{const i0=R.findIndex(r=>r.t==='燙'||r.t==='低耗電'),a=R.slice(R.map(r=>r.t).lastIndexOf(R[i0].t)+1),k=a.findIndex(r=>r.pr>=pr-.01&&!r.lock);return k>=0&&k<max&&a.slice(k).every(r=>!r.lock);};
const CASES=[
 ['快的手機升到 1.75 以上、不掉格',{},[[8,cool(3,3)]],R=>R[0].pr===1.5&&R[7].pr>=1.75&&R[7].late<2],
 ['剛好的手機停在 1.5',{},[[8,cool(5,8.5)]],R=>R.every(r=>r.pr===1.5&&!r.lock)],
 ['剛好、熱 3 趟（GPU 慢 1.8 倍）再涼',{},[[2,cool(5,8.5)],[3,hot(5,8.5,1.8)],[10,cool(5,8.5)]],R=>back(R,1.5,6)],
 ['剛好、熱 3 趟（慢 3 倍）再涼',{},[[2,cool(5,8.5)],[3,hot(5,8.5,3)],[12,cool(5,8.5)]],R=>back(R,1.5,7)],
 ['CPU 忙（11 ms）熱 2 趟鎖 30 再涼',{},[[2,cool(11,3)],[2,{cpu:22,gpu:3,n:'燙'}],[10,cool(11,3)]],R=>R[3].lock&&back(R,1.5,7)],
 ['低耗電模式 2 趟再關掉',{},[[3,cool(3,3)],[2,{cpu:3,gpu:3,vs:1000/30,n:'低耗電'}],[8,cool(3,3)]],R=>back(R,1.5,4)],
 ['標準畫質熱過再涼',{hq:0},[[2,cool(5,8.5)],[3,hot(5,8.5,1.8)],[8,cool(5,8.5)]],R=>back(R,1.5,6)],
 ['極高、快的手機熱 1 趟鎖 30 再涼（量不到每格時間也要回得來）',{hq:2},[[2,cool(3,4,{nofence:1})],[1,Object.assign({nofence:1},BURN)],[11,cool(3,4,{nofence:1})]],R=>R[2].lock&&back(R,2,9)],
 ['極高、剛好的手機',{hq:2},[[2,cool(5,8)],[2,hot(5,8,1.8)],[9,cool(5,8)]],R=>back(R,R[0].pr,6)],
 ['手動「高」熱過再涼',{q:'high'},[[2,cool(5,8.5)],[3,hot(5,8.5,1.8)],[8,cool(5,8.5)]],R=>back(R,1.5,6)],
 ['快的手機熱 1 趟鎖 30 再涼',{},[[2,cool(3,4)],[1,BURN],[10,cool(3,4)]],R=>R[2].lock&&back(R,1.5,8)],
 ['熱過、鎖 30 之後關掉 App 重開：第一趟就是預設',{},[[2,cool(5,8.5)],[3,BURN],['reopen'],[2,cool(5,8.5)]],R=>R[4].lock&&R[5].pr0===1.5&&!R[5].l0&&R[5].pr===1.5],
 ['升到 1.75 的重開後記得',{},[[4,cool(3,3)],['reopen'],[1,cool(3,3)]],R=>R[4].pr0>=1.75],
 ['一直都慢的手機：升了又掉，越試越少，不會每趟來回',{},[[24,cool(5,16)]],R=>{const tries=R.slice(1).filter((r,i)=>r.pr0>R[i].pr).length;return tries>=2&&tries<=7&&R.every(r=>!r.lock||r.late<20);}],
 ['舊版存檔（降到最低、鎖 30）：第一趟還是預設',{ls:'{"q1":{"i":7,"no":0,"p":12,"l":1},"q2":{"i":5,"l":1}}'},[[1,cool(5,8.5)]],R=>R[0].pr0===1.5&&!R[0].l0],
 ...['','null','5','[]','{"q1":7}','{"q1":{"i":"x","no":-3}}','{"q1":{"u":1e99,"no":null}}','{bad'].map(ls=>['壞掉的存檔 '+(ls||'空字串'),{ls},[[2,cool(5,8.5)]],R=>R[0].pr0===1.5&&R[1].pr===1.5&&!R[1].lock])];
function all(file){const src=load(file),out=[];for(const[nm,o,ph,chk]of CASES){const LS={};if(o.ls!==undefined)LS['snowdojo.flk2']=o.ls;let run=mk(src,o,LS);const R=[];for(const[n,p]of ph){if(n==='reopen'){run=mk(src,o,LS);continue;}for(let i=0;i<n;i++)R.push(Object.assign({t:p.n},run(p.sec||150,p)));}
  const mono=R.every(r=>r.up===0),err=R.flatMap(r=>r.errs);let good=false;try{good=!!chk(R);}catch(e){err.push(e.message);}out.push({nm,ok:good&&mono&&!err.length,mono,err:err.slice(0,2),s:R.map(r=>r.t+(r.pr0!==r.pr?r.pr0+'→':'')+r.pr+(r.lock?'鎖30':'')).join(' ')});}return out;}
module.exports={all};
if(require.main===module){let bad=0;for(const r of all(process.argv[2])){if(!r.ok)bad++;console.log(r.ok?'PASS':'FAIL',r.nm,'｜',r.s,r.mono?'':'（一趟之內升過）',r.err.length?JSON.stringify(r.err):'');}console.log('SUMMARY govtrips',bad?bad+' 項不過':'全過');process.exit(bad?1:0);}
