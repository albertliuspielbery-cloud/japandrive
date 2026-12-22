// [1.6.1-MIR] 高畫質「頁面執行環境消失」調查：同一串步驟逐步跑，記每步記憶體／GPU 物件數，用 CDP 直接拿 Playwright 蓋掉的原始錯誤
// 用法：flock /home/claude/wk/chromium.lock node tools/mir161/crash.js <標籤> <off|on|ultra>
//   APP_HTML 指別的打包（改前比較）；MODE=mono（跟 tmir161 一樣整串一次跑）｜step（一步一個 evaluate）；LOOPS=n（step 模式整串跑幾輪，看有沒有一直增加）
//   RENDER=1 每步後等 2 個 rAF；VW/VH/DPR 畫布大小；ONLYSTEPS=a,b（只跑這幾步，二分用）
const {open}=require('../hq/lib');const fs=require('fs');
const TAG=process.argv[2]||'x',HQ=process.argv[3]||'on',MODE=process.env.MODE||'step',LOOPS=+(process.env.LOOPS||1),RENDER=process.env.RENDER==='1',ONLY=process.env.ONLYSTEPS?process.env.ONLYSTEPS.split(','):null;
const VW=+(process.env.VW||390),VH=+(process.env.VH||844),DPR=+(process.env.DPR||1),t0=Date.now(),T=()=>((Date.now()-t0)/1000).toFixed(1);
const log=(...a)=>console.log(TAG,T()+'s',...a);
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'other',tires:'summer',quality:'high',hq:HQ,car:'rs15',weather:'clear'});
const INIT=`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.lang','zh');localStorage.setItem('snowdojo.tabhint','1');localStorage.setItem('snowdojo.view','out');localStorage.setItem('snowdojo.roof15','1');}window.__boot=(+sessionStorage.getItem('__boot')||0)+1;sessionStorage.setItem('__boot',window.__boot);`;
const LIB=`window.__m=(()=>{const D=window.__dojo,E=window.__ev;const idx=D.LEVELS.findIndex(l=>l.key==='free');
 const start=()=>{D.manual=true;D.camHook=null;D.startLevel(idx);for(let n=0;n<5;n++)D.runFrame(1/60,{thr:0,brk:1,steer:0});};
 const upd=()=>{E('car').updateMatrixWorld(true);E('updateCamera')(1/60,false);E('visCockpitUpdate')(1/60,E('TOD.P'),0);};
 const view=ck=>{E('visSetView')(ck);upd();upd();};
 const dent=z=>{const c=D.sim,Dm=E('car').userData.dims,lz=z>0?Dm.front-.05:-Dm.rear+.05,cp=Math.cos(c.psi),sp=Math.sin(c.psi);E('v21dDent')(c.x+sp*lz,c.y+.6,c.z+cp*lz,4,'car');upd();};
 const S={start,in:()=>view(true),out:()=>view(false),dentF:()=>dent(1),dentR:()=>dent(-1),roofOff:()=>{D.c15.c15RoofSet(false);upd();},roofOn:()=>{D.c15.c15RoofSet(true);upd();},
  ryusei:()=>{E('settings').car='ryusei';D.setCar('ryusei');},rs15:()=>{E('settings').car='rs15';D.setCar('rs15');D.c15.c15RoofSet(true);},idle:()=>{for(let k=0;k<30;k++)upd();},hqOff:()=>{E('hqSetLevel')('off');upd();},hqOn:()=>{E('hqSetLevel')('on');upd();}};
 const mem=()=>{const R=E('renderer');return{hq:E('HQL.eff'),geo:R.info.memory.geometries,tex:R.info.memory.textures,prog:(R.info.programs||[]).length,lost:R.getContext().isContextLost(),boot:window.__boot};};
 return{S,mem};})();1`;
// 跟 tmir161 同一串：A（車內撞、進出、重來）→ B（先撞、進車內、再撞、離開、車內重來）→ 換流星靜止 → 換回 → 開關車頂 → 車內切畫質
const SEQ='start,in,dentF,out,in,out,start,out,in,out,start,out,dentF,in,dentR,out,in,start,out,ryusei,start,in,idle,rs15,start,out,roofOff,roofOn,in,hqOff,hqOn,out'.split(',').filter(s=>!ONLY||ONLY.includes(s));
const rss=()=>{let r=0,g=0,o=0;try{for(const p of fs.readdirSync('/proc')){if(!/^\d+$/.test(p))continue;let c;try{c=fs.readFileSync('/proc/'+p+'/cmdline','utf8');}catch(e){continue;}if(!c.includes('headless-shell.real'))continue;const m=/VmRSS:\s+(\d+)/.exec(fs.readFileSync('/proc/'+p+'/status','utf8')),k=m?m[1]/1024:0;if(c.includes('--type=renderer'))r+=k;else if(c.includes('--type=gpu'))g+=k;else o+=k;}}catch(e){}return{rend:Math.round(r),gpu:Math.round(g),other:Math.round(o)};};
(async()=>{const P=await open(VW,VH,DPR,{init:INIT}),pg=P.pg,cdp=await P.ctx.newCDPSession(pg);
 P.br.on('disconnected',()=>log('!! browser disconnected'));pg.on('crash',()=>log('!! page crash'));pg.on('close',()=>log('page close'));pg.on('framenavigated',f=>log('!! framenavigated',f.url().slice(-40)));
 for(const ev of['Inspector.targetCrashed','Inspector.detached','Runtime.executionContextDestroyed','Runtime.executionContextsCleared','Page.frameStartedLoading','Page.frameNavigated'])cdp.on(ev,d=>log('!! CDP',ev,JSON.stringify(d||{}).slice(0,160)));
 await cdp.send('Runtime.enable');await cdp.send('Page.enable');try{await cdp.send('Inspector.enable');}catch(e){}
 // 直接用 CDP 執行：錯誤原文不會被 Playwright 改寫
 const run=async expr=>{try{const r=await cdp.send('Runtime.evaluate',{expression:expr,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)return{err:'JS: '+((r.exceptionDetails.exception&&r.exceptionDetails.exception.description)||r.exceptionDetails.text).slice(0,300)};return{v:r.result.value};}catch(e){return{err:'CDP: '+String(e.message||e).slice(0,300)};}};
 // JS 記憶體：performance.memory 沒開精確模式時是粗略快取值（整場不變），改用 CDP（先強制回收）
 const heap=async()=>{try{await cdp.send('HeapProfiler.collectGarbage');const h=await cdp.send('Runtime.getHeapUsage');return 'heap '+(h.usedSize/1048576).toFixed(1)+'MB';}catch(e){return 'heap ?';}};
 await pg.waitForTimeout(2500);let r=await run(LIB);log('lib',JSON.stringify(r));r=await run('JSON.stringify(window.__m.mem())');log('boot',r.v||r.err,await heap(),JSON.stringify(rss()));
 let fail=null;
 if(MODE==='mono'){const s0=Date.now();r=await run(`(async()=>{for(const k of ${JSON.stringify(SEQ)}){console.log('[step]'+k);window.__m.S[k]();}return JSON.stringify(window.__m.mem());})()`);log('mono',((Date.now()-s0)/1000).toFixed(1)+'s',r.v||r.err,await heap(),JSON.stringify(rss()));fail=r.err;
  const a=await run('JSON.stringify(window.__m?window.__m.mem():"no lib, boot="+window.__boot)');log('after',a.v||a.err);}
 else for(let l=0;l<LOOPS&&!fail;l++){let i=0;for(const k of SEQ){const s0=Date.now();r=await run(`(async()=>{window.__m.S[${JSON.stringify(k)}]();${RENDER?'await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));':''}return JSON.stringify(window.__m.mem());})()`);
   if(LOOPS===1||i===SEQ.length-1||r.err)log('L'+l,String(++i).padStart(2),k.padEnd(8),((Date.now()-s0)/1000).toFixed(1)+'s',r.v||r.err,await heap(),JSON.stringify(rss()));else i++;if(r.err){fail=k+': '+r.err;break;}}}
 log('RESULT',fail?'FAIL '+fail:'OK','errs',JSON.stringify(P.errs.slice(0,4)));await P.br.close();})().catch(e=>{console.log(TAG,'FATAL',String(e).slice(0,400));process.exit(1);});
