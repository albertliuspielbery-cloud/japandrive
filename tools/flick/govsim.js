// [1.8.1-FLICK] 調節器模擬：不看畫面，用假的「每格花多少毫秒」餵給遊戲真正的調節器，開 5 分鐘，數畫面跳了幾次（舊版、新版都能跑）
//   花的時間＝固定的部分＋跟像素數成正比的部分，再乘上路上忙不忙（慢慢起伏 ±25%）、偶爾一下 80 ms；螢幕 60 Hz：超過一格就等下一格
// 用法：flock … node tools/flick/govsim.js（APP_HTML＝要測的打包，預設 app/www/index.html）
const env=require('../lib/env');const {open,VT}=require('./cap');
const PAGE=([base,px,sec])=>{const E=window.__ev,D=window.__dojo,V=window.__VT,R=E('renderer'),Q=E('QL'),G=E('G24P');
 let seed=7;const rnd=()=>{seed=seed*16807%2147483647;return seed/2147483647;};const now=()=>V.t;const st=()=>({pr:+R.getPixelRatio().toFixed(3),ql:Q.lvl,ext:Math.min(E('V22G').ext,E('v22ExtMax')()),cap:E('perfCapWanted')()?30:60});
 G.vs=1000/60;G.vsOK=true;Q.warm.length=0;for(let i=0;i<90;i++)Q.warm.push(1/60);Q.target=1/60;const T0=V.t;let last=st(),log=[],n=0,sum=0;
 while(V.t-T0<sec*1000){const t=(V.t-T0)/1000,pr=R.getPixelRatio(),busy=1+.25*Math.sin(t/40*6.283)+.08*(rnd()-.5);let c=(base+px*pr*pr*(1-.06*(2-last.ext)))*busy;if(rnd()<.002)c+=80;
  let k=Math.max(1,Math.ceil(c/16.67));if(last.cap===30)k=Math.max(2,k);const d=k*16.6667;V.t+=d;n++;sum+=d;Q.sample(d/1000);E('v22Gov')(now());if(last.cap===60)try{E('g23PowerFrame')(d);}catch(e){}
  if(last.cap===30){E('g24ClockSample')(Math.ceil(c/16.67)*16.6667,true);if(k>Math.ceil(c/16.67))E('g24ClockSample')(16.6667,false);}else E('g24ClockSample')(d,true);
  try{E('g24PerfTick')(now());}catch(e){}if(E('perfCapWanted')()&&E('settings').fpsCap==='auto'){E('PERF').cap=true;if(Q.target!==1/30){if(E('PERF').qlT==null)E('PERF').qlT=Q.target;Q.target=1/30;}}
  const s=st();for(const f in s)if(s[f]!==last[f])log.push([+t.toFixed(1),f,last[f],s[f]]);last=s;}
 const N=f=>log.filter(x=>x[1]===f).length,up=log.filter(x=>x[1]==='pr'&&x[3]>x[2]).length;return{fps:+(n*1000/sum).toFixed(1),pr:N('pr'),prUp:up,ql:N('ql'),ext:N('ext'),cap:N('cap'),total:log.length,end:last,log:log.slice(0,14)};};
const PHONES=[['快的手機',5,2.5],['剛好的手機',7,4.6],['吃力的手機',9,7],['很吃力的手機',16,12]];
const INIT=()=>{const cfg={agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'auto',hq:'on',car:'yaris'};
 return VT+`window.Capacitor=undefined;try{localStorage.setItem('snowdojo.consent','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(JSON.stringify(cfg))});for(const k of['lpTip','lpHint','tabhint','rotHint','tut'])localStorage.setItem('snowdojo.'+k,'1');}catch(e){}`;};
async function run(pg,b,p,sec){await pg.evaluate(async()=>{await window.__FL.setup(window.__SCc,{idx:0,warm:4});window.__dojo.manual=false;});const r=await pg.evaluate(PAGE,[b,p,sec||300]);await pg.evaluate(()=>{window.__dojo.manual=true;window.__VT.stop();});return r;}
module.exports={PAGE,PHONES,INIT,run};
if(require.main===module)(async()=>{const {br,pg,errs}=await open(3,INIT());
 try{for(const[nm,b,p]of PHONES){const r=await run(pg,b,p);console.log(nm,'平均',r.fps,'fps｜解析度變',r.pr,'次（往上',r.prUp+'）、QL',r.ql,'、特效',r.ext,'、30/60 切換',r.cap,'｜結束',JSON.stringify(r.end),JSON.stringify(r.log));}
 }finally{console.log('errs',JSON.stringify(errs.slice(0,5)));await br.close();}})();
