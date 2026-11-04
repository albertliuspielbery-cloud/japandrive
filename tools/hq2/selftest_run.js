// 在 headless Chromium 跑 app/selftest.js（先 SELFTEST=1 python3 app/mkapp.py）：第一階段直拿，第二階段重開 App；收集 SELFTEST 行
const {chromium}=require('playwright-core');const env=require('../lib/env');
(async()=>{const br=await chromium.launch({executablePath:env.exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const ctx=await br.newContext({viewport:{width:430,height:932},deviceScaleFactor:1,isMobile:true,hasTouch:true,locale:'zh-TW'});const pg=await ctx.newPage();
 const lines=[];let done=null;pg.on('console',m=>{const t=m.text();if(/^SELFTEST/.test(t)){lines.push(t);console.log(t.slice(0,200));if(/PHASE1 DONE|PHASE2 DONE/.test(t))done=t;}else if(m.type()==='error')console.log('CONSOLE ERROR',t.slice(0,200));});
 pg.on('pageerror',e=>console.log('PAGEERROR',e.message));
 await pg.route('http://127.0.0.1:8765/**',r=>r.abort());
 for(const ph of[1,2]){done=null;if(ph===1)await pg.goto('file://'+env.app,{timeout:240000});else await pg.reload({timeout:240000});
  const t0=Date.now();while(!done&&Date.now()-t0<360000)await pg.waitForTimeout(1000);if(!done){console.log('TIMEOUT phase',ph);break;}}
 const f=lines.filter(l=>/ FAIL|PAGEERR/.test(l));console.log('SUMMARY pass',lines.filter(l=>/ PASS/.test(l)).length,'fail',f.length);await br.close();})();
