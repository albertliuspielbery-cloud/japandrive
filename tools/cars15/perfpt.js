// [1.5-CARS] 同一個位置（停住）量每台車的 draw call／三角形：車外追車視角＋車內視角（極高／標準），排除「開到哪裡」造成的差異
// 用法：flock /home/claude/wk/chromium.lock timeout 880 node tools/cars15/perfpt.js [hq] [關卡:位置,…]
const {open}=require('../hq/lib');
const HQ=process.argv[2]||'ultra',PTS=(process.argv[3]||'biei:400,kyushu:1200').split(',').map(x=>x.split(':'));
const CARS=(process.env.CARS||'yaris,alphard,hiace,ev15,rs15,rs15o,camper').split(',');
(async()=>{const {br,pg,errs}=await open(430,932,1,{init:`window.__seed=s=>{Math.random=function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};localStorage.setItem('snowdojo.settings','{"agreed":"2026-10-21.1","holdPref":"portrait","season":"winter","tires":"stud","quality":"high","hq":"${HQ}","car":"yaris","tod":"day","weather":"clear"}');localStorage.setItem('snowdojo.tut','1');`});
 try{const out={};for(const [lv,s] of PTS)for(const car0 of CARS)for(const ck of[0,1]){
  const r=await pg.evaluate(async([lv,s,car0,ck,HQ])=>{const D=window.__dojo,E=window.__ev,X=D.c15;const car=car0==='rs15o'?'rs15':car0;X.c15RoofSet(car0==='rs15o');
   if(E('hqLevel()')!==({off:0,on:1,ultra:2})[HQ])E('hqSetLevel')(HQ);D.setCar(car);E('visSetView')(!!ck);D.manual=true;const i=D.LEVELS.findIndex(l=>l.key===lv);window.__seed(1000+i);D.startLevel(i);
   for(let n=0;n<10;n++)D.runFrame(1/60,{thr:0,brk:1,steer:0});D.teleport(+s,0);for(let n=0;n<60;n++)D.runFrame(1/60,{thr:0,brk:1,steer:0});
   const R=E('renderer'),raf=()=>new Promise(r=>requestAnimationFrame(r));for(let k=0;k<6;k++)await raf();R.info.autoReset=false;R.info.reset();await raf();const c=R.info.render.calls,t=R.info.render.triangles;R.info.autoReset=true;
   X.c15RoofSet(false);E('visSetView')(false);return{calls:c,tris:t};},[lv,s,car0,ck,HQ]);
  out[lv+(ck?' 車內':' 車外')]=Object.assign(out[lv+(ck?' 車內':' 車外')]||{},{[car0]:r.calls+'/'+Math.round(r.tris/1000)+'k'});}
  for(const k in out)console.log(HQ,k,JSON.stringify(out[k]));
 }finally{console.log('errs',JSON.stringify(errs.slice(0,5)));await br.close();}})();
