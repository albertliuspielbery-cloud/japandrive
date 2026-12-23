// [1.8-FST] 量新的第一次開 App＋拍圖。用法同 walk_old.js；NOW=2026-07-10 換月份（季節預設）；STAGE=drive,all
const {chromium}=require('playwright-core');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const L=process.env.LANGV||'zh',W=+(process.env.VW||390),H=+(process.env.VH||844),DPR=+(process.env.DPR||2),OUT=process.env.OUT||path.join(env.WORK,'first18','new');fs.mkdirSync(OUT,{recursive:true});
const tag=L+'_'+(W<H?'p':'l');
(async()=>{const br=await chromium.launch({executablePath:env.exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--force-color-profile=srgb']});
 const ctx=await br.newContext({viewport:{width:W,height:H},isMobile:true,hasTouch:true,deviceScaleFactor:DPR,locale:L==='en'?'en-US':'zh-TW',timezoneId:L==='en'?'America/Los_Angeles':'Asia/Taipei'});
 const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(/1\.8-FST|error/i.test(m.text()))errs.push(m.text().slice(0,200));});await pg.route('https://**',r=>r.abort());await pg.addInitScript(`window.__LANG='${L}';${process.env.HQ?`if(!localStorage.getItem('snowdojo.settings'))localStorage.setItem('snowdojo.settings','{"hq":"${process.env.HQ}"}');`:''}${process.env.NOW?`window.__F18NOW='${process.env.NOW}';`:''}`);
 const T0=Date.now();const now=()=>((Date.now()-T0)/1000);const log=[];const mark=(n,x)=>{log.push([n,+now().toFixed(2),x||'']);console.log(n.padEnd(26),now().toFixed(2),x||'');};
 let k=0;const shot=async n=>{await pg.evaluate(()=>new Promise(r=>{window.__hold=1;let k=0;const f=()=>++k>3?r():requestAnimationFrame(f);f();}));await pg.screenshot({path:path.join(OUT,tag+'_'+(++k)+'_'+n+'.png')});await pg.evaluate(()=>{window.__hold=0;});};
 await pg.goto('file://'+env.app,{timeout:240000,waitUntil:'domcontentloaded'});await pg.waitForFunction(()=>window.__bootOK,null,{timeout:240000});mark('載入完成');
 await pg.waitForTimeout(900);await shot('條款');await pg.waitForFunction(()=>window.__dojo.f18.F18.pre,null,{timeout:60000});mark('街道預先建好');await pg.waitForTimeout(2500);
 let t=Date.now();await pg.tap('#gmConsentOK');mark('點 同意');await pg.waitForFunction(()=>window.__dojo.state()==='run'&&document.getElementById('count').hidden,null,{polling:30});mark('可以開車','等 '+((Date.now()-t)/1000).toFixed(2)+' 秒（含點擊延遲）');
 const st=()=>pg.evaluate(()=>{const D=window.__dojo,F=D.f18.F18,s=D.settings;return{st:D.state(),tut:D.tutState()&&D.tutState().i,s:+D.sim.s.toFixed(1),kmh:+(D.sim.speed*3.6).toFixed(1),line:F.line,ph:F.ph,hold:s.holdPref,season:s.season,tires:s.tires,coach:document.getElementById('coach').hidden?'':document.getElementById('coach').textContent,dlg:[...document.querySelectorAll('.gm-consent')].filter(e=>!e.hidden).map(e=>e.id)};});
 await pg.waitForTimeout(400);console.log(JSON.stringify(await st()));await shot('開車第一秒');
 // 照提示開：油門 → 左右 → 停進黃框（物理用 runFrame 走，畫面照畫）
 const run=(fn,sec)=>pg.evaluate(async([src,sec])=>{const D=window.__dojo,f=eval(src);D.manual=true;let n=0;for(let t=0;t<sec&&D.state()==='run';t+=1/60){const inp=f(D);if(!inp)break;D.runFrame(1/60,Object.assign({analog:true,steerAnalog:true},inp));if(++n%12===0)await new Promise(r=>requestAnimationFrame(r));}await new Promise(r=>setTimeout(r,500));},[String(fn),sec]);
 const sim0=await pg.evaluate(()=>window.__dojo.stats?0:0);
 await pg.evaluate(()=>{const D=window.__dojo,h=()=>{if(D.state()==='run'){if(window.__hold&&D.tutState())D.tutTick();D.updateHud();}requestAnimationFrame(h);};h();});
 await run(D=>D.tutState().i===0?{thr:.55,brk:0,steer:0}:null,20);console.log(JSON.stringify(await st()));await shot('左右轉');
 await run(D=>D.tutState().i===1?{thr:.12,brk:0,steer:(window.__q=(window.__q||0)+1)%60<14?.6:window.__q%60<28?-.62:-D.sim.dpsi*2||0}:null,20);console.log(JSON.stringify(await st()));
 const keep=`(D=>{const F=D.f18.F18,c=D.sim,ap=D.f18ap;})`;
 await run(D=>{const F=D.f18.F18,c=D.sim,p=D.coachPolicy();if(F.ph==='brk'||F.line-c.s<42)return null;return{thr:c.speed*3.6<26?.4:0,brk:0,steer:p.steer||0};},30);console.log(JSON.stringify(await st()));await shot('停進黃框');
 await run(D=>{const F=D.f18.F18,c=D.sim,p=D.coachPolicy();const g=F.line-c.s-2.1;if(g<8&&!window.__s8){window.__s8=1;return null;}return{thr:c.speed*3.6<20&&g>10?.35:0,brk:c.speed*c.speed/(2*Math.max(.3,g-.5))>2.2?.5:0,steer:p.steer||0};},30);console.log(JSON.stringify(await st()));await shot('踩煞車');
 await run(D=>{const F=D.f18.F18,c=D.sim,p=D.coachPolicy();const g=F.line-c.s-2.1;return{thr:c.speed<1.5&&g>2?.25:0,brk:g<1.2||c.speed*c.speed/(2*Math.max(.3,g-.6))>2.2?.6:0,steer:p.steer||0};},30);
 await pg.waitForTimeout(800);console.log(JSON.stringify(await st()),JSON.stringify(await pg.evaluate(()=>window.__dojo.f18.F18.last)));await shot('結果');
 await pg.tap('#f18Again');await pg.waitForTimeout(700);console.log('再一次',JSON.stringify(await st()));await shot('再停一次');
 await pg.tap('#f18Trip');await pg.waitForTimeout(500);await shot('換季節');await pg.tap('#f18Ov [data-v="other"]');await pg.waitForTimeout(200);await pg.tap('#f18Ov [data-v="landscape"]');await pg.waitForTimeout(300);await shot('換季節2');console.log(JSON.stringify(await st()));await pg.tap('#f18Next');await pg.waitForTimeout(300);console.log(JSON.stringify(await st()));
 await pg.tap('#f18Skip');await pg.waitForTimeout(700);await shot('跳過到首頁');await pg.waitForTimeout(3000);console.log(JSON.stringify(await st()));
 console.log('SUMMARY walk_new '+tag+' 頁面錯誤 '+errs.length+' '+errs.slice(0,4).join('|'));fs.writeFileSync(path.join(OUT,tag+'.json'),JSON.stringify({log},null,1));await br.close();})().catch(e=>{console.log('FAIL',e.stack);process.exit(1);});
