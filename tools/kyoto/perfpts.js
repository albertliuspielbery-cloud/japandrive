// [1.4-KYOTO] 效能：在路線的幾個位置量 draw calls／三角形（perf_all 只量得到開頭一段）
// NOCROWD=1：不畫京都的靜止人潮（看人潮佔多少）。用法：flock /home/claude/wk/chromium.lock timeout 900 node tools/kyoto/perfpts.js <off|on|ultra> [key] [s,s,…｜key:s,key:s,…]
const {open}=require('../hq/lib');
const HQV=process.argv[2]||'on',KEY0=process.argv[3]||'kyoto',PTS=(process.argv[4]||'200,700,880,1500,1930,2050,2230').split(',').map(x=>x.includes(':')?x.split(':'):[KEY0,x]);   // 位置可寫 key:s
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'other',tires:'summer',quality:'high',hq:HQV,car:'yaris'});
(async()=>{const {br,pg,errs}=await open(430,932,1,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{const out=[];for(const[KEY,s0]of PTS){const s=+s0;const r=await pg.evaluate(async([KEY,s,NOC])=>{const D=window.__dojo,E=window.__ev;const st=E('settings');st.weather='clear';D.manual=true;D.camHook=null;try{E('visSetView')(false);}catch(e){}
   try{E('QL.sample=function(){}');}catch(e){}const i=D.LEVELS.findIndex(l=>l.key===KEY);D.startLevel(i);for(let n=0;n<20;n++)D.runFrame(1/60,D.coachPolicy());D.teleport(s,20/3.6);if(NOC){try{E('KY.crowd=[];KY.crowdLvl=-1;kyCrowdTier()');}catch(e){}}for(let n=0;n<40;n++)D.runFrame(1/60,D.coachPolicy());
   const R=E('renderer'),raf=()=>new Promise(r=>requestAnimationFrame(r));const C=[],T=[];for(let q=0;q<4;q++){for(let n=0;n<8;n++)D.runFrame(1/60,D.coachPolicy());await raf();R.info.autoReset=false;R.info.reset();await raf();C.push(R.info.render.calls);T.push(R.info.render.triangles);R.info.autoReset=true;}
   return{s:Math.round(E('sim.s')),lvl:E('hqLevel()'),calls:Math.max(...C),tris:Math.max(...T),v21:E('V21S.stats&&V21S.stats.tris')};},[KEY,s,!!process.env.NOCROWD]);out.push(r);console.log(HQV,KEY,JSON.stringify(r));}
 }finally{console.log('errs',JSON.stringify(errs.slice(0,10)));await br.close();}})();
