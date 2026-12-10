// 1.1 效能表：各關 draw calls、三角形（開車中取樣 N 幀：平均／最大）
// 用法：flock /home/claude/wk/chromium.lock timeout 900 node tools/hq2/perf_all.js <tag> <off|on|ultra> [關卡 key,逗號分隔]（CAR=ryusei 換玩家車）
//   APP_HTML=<main 的 app/www/index.html> 量 main。VIEW=in：車內視角（[1.5-PERF] 加，預設車外）。FIX=1：無限雪路固定種子＋不依幀時間自動調畫質（[1.3] 加，比較用）。輸出 tools/work/hq2_shots/perf/<tag>.json（同 tag 會合併）
const {open}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const tag=process.argv[2]||'x',HQV=process.argv[3]||'off',ONLY=process.argv[4]?process.argv[4].split(','):null;
const VIN=process.env.VIEW==='in',FIX=!!process.env.FIX,NS=+(process.env.NS||8),GAP=+(process.env.GAP||45),WARM=+(process.env.WARM||120);
const OUT=path.join(env.WORK,'hq2_shots','perf');fs.mkdirSync(OUT,{recursive:true});
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:HQV,car:process.env.CAR||'yaris'});   // [1.3] CAR＝換玩家車量
(async()=>{const {br,pg,errs}=await open(430,932,1,{init:`window.__seed=s=>{Math.random=function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};window.__seed(777);if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
 const f=path.join(OUT,tag+'.json');let res={};try{res=JSON.parse(fs.readFileSync(f,'utf8'));}catch(e){}
 try{
  const keys=await pg.evaluate(()=>window.__dojo.LEVELS.map(l=>l.key));
  const list=(ONLY||keys).filter(k=>keys.includes(k));
  for(const k of list){const t0=Date.now();
   const r=await pg.evaluate(async([k,NS,GAP,WARM,FIX,VIN])=>{const D=window.__dojo,E=window.__ev;const st=E('settings');st.weather='clear';st.tod='day';
    D.manual=true;D.camHook=null;try{E('visSetView')(VIN);}catch(e){}const i=D.LEVELS.findIndex(l=>l.key===k);window.__seed(1000+i);
    if(FIX){try{E('endlessSeedNext=424242');E('QL.sample=function(){}');}catch(e){}}   // [1.3] FIX=1：無限雪路固定種子、關掉依幀時間自動調畫質（機器忙時比較才公平）
    D.startLevel(i);
    const lvl=E("typeof hqLevel==='function'?hqLevel():-1");
    for(let n=0;n<WARM;n++)D.runFrame(1/60,D.coachPolicy());
    const R=E('renderer');const C=[],T=[];
    // [1.3] 有 [1.3-STREET] 的話，另外記這一幀街景新網格實際畫了幾次／幾個三角形（不受其他動態物件的雜訊影響）
    const SC=[],STT=[];let stc=0,stt=0;const ST=E("typeof ST!=='undefined'?ST:null");
    if(ST&&ST.grp)for(const m of [...ST.chunks,ST.dec,ST.glow].filter(Boolean))m.onBeforeRender=function(){stc++;const g=this.geometry,n=g.attributes.position.count;stt+=Math.min(n,g.drawRange.count)/3;};const raf=()=>new Promise(r=>requestAnimationFrame(r));
    for(let q=0;q<NS;q++){for(let n=0;n<GAP;n++)D.runFrame(1/60,D.coachPolicy());await raf();R.info.autoReset=false;R.info.reset();stc=stt=0;await raf();let c=R.info.render.calls,t=R.info.render.triangles;
     if(!c){stc=stt=0;await raf();c=R.info.render.calls;t=R.info.render.triangles;}R.info.autoReset=true;C.push(c);T.push(t);SC.push(stc);STT.push(Math.round(stt));if(E('state')!=='run')break;}
    const av=a=>Math.round(a.reduce((x,y)=>x+y,0)/Math.max(1,a.length));
    return Object.assign({lvl,n:C.length,callsAvg:av(C),callsMax:Math.max(...C),trisAvg:av(T),trisMax:Math.max(...T),calls:C},ST&&ST.grp?{stCalls:SC,stCallsMax:Math.max(...SC),stTrisMax:Math.max(...STT),stTris:STT}:{});},[k,NS,GAP,WARM,FIX,VIN]);
   res[k]=r;console.log(tag,k,JSON.stringify(r),((Date.now()-t0)/1000|0)+'s');fs.writeFileSync(f,JSON.stringify(res,null,1));}
 }finally{console.log('errs',JSON.stringify(errs.slice(0,10)));await br.close();}})();
