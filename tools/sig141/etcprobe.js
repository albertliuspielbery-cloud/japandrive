// [1.4.1-SIG] ETC：教練開過每個收費站，記錄玩家走哪一道、兩支柵欄角度、車流的車有沒有從收費站過（過的時候那一道的柵欄有沒有開）
// 用法：flock /home/claude/wk/chromium.lock timeout 900 node tools/sig141/etcprobe.js [關卡,…]（APP_HTML 指 main＝改前）；LANE=-2 把玩家放右道
const {open}=require('../hq/lib');
const ONLY=(process.argv[2]||'okinawa,gifu,kyushu,fuji').split(',');
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:'off',car:'yaris'});
(async()=>{const {br,pg,errs}=await open(430,932,1,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.lang','zh');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{for(const k of ONLY){const r=await pg.evaluate(async([k,LN])=>{const D=window.__dojo,E=window.__ev;D.manual=true;const i=D.LEVELS.findIndex(l=>l.key===k);D.startLevel(i);
   const L=E('L'),TR=E('TR'),out=[];const raf=()=>new Promise(r=>requestAnimationFrame(r));
   for(const G of L.etc){
    if(LN!=null){/* 指定車道：停在收費站前 14 m 讀卡、等 1 秒，再放到車頭剛過柵欄（同截圖） */const put=s=>{D.teleport(s,0);const P=D.posAt(s,LN);Object.assign(D.sim,{x:P.x,z:P.z,d:LN});};
     put(G.s-14);for(let k=0;k<60;k++){D.runFrame(1/60,{thr:0,brk:1,steer:0});if(k%6===0)await raf();}const mid=G.bars.map(b=>+b.rotation.z.toFixed(2));put(G.s-1.8);for(let k=0;k<6;k++){D.runFrame(1/60,{thr:0,brk:1,steer:0});await raf();}
     out.push({s:G.s,lane:LN,d:+D.sim.d.toFixed(2),mid,pass:G.bars.map(b=>+b.rotation.z.toFixed(2)),state:D.state(),st:L._st['etc'+G.s]});continue;}
    D.teleport(G.s-160,60/3.6);
    const o={s:G.s,cars:[],bar:null,fail:null,maxOpenOther:0};let n=0;
    while(D.sim.s<G.s+25&&n<2400&&D.state()==='run'){const inp=D.coachPolicy();D.runFrame(1/60,inp);n++;
     if(n%3===0)await raf();
     for(const t of TR.cars)if(t.active&&t.dir>0&&Math.abs(G.s-t.s)<3){const ln=t.d>-.3?0:1;o.cars.push({d:+t.d.toFixed(2),ln,rot:G.bars.map(b=>+b.rotation.z.toFixed(2))});}
     const ds=G.s-(D.sim.s+2.2);if(ds<0.3&&ds>-0.5&&!o.bar){o.bar={d:+D.sim.d.toFixed(2),rot:G.bars.map(b=>+b.rotation.z.toFixed(2))};}}
    o.after=G.bars.map(b=>+b.rotation.z.toFixed(2));o.state=D.state();o.st=L._st['etc'+G.s];o.fail=E('typeof lastResult!=="undefined"&&lastResult?lastResult.reason||null:null');
    out.push(o);if(D.state()!=='run')break;}
   return out;},[k,process.env.LANE!=null?+process.env.LANE:null]);console.log(k,JSON.stringify(r));}
 }finally{console.log('errs',JSON.stringify(errs.slice(0,8)));await br.close();}})();
