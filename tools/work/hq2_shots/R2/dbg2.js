// node dbg2.js <levels comma> <mode 0|1|2> [top s for overhead shots, e.g. city@300@60] [page]
const env=require('/home/claude/wk/R2/tools/lib/env');const {chromium}=require('/home/claude/wk/R2/tools/node_modules/playwright-core');const fs=require('fs'),path=require('path');
const LV=(process.argv[2]||'city').split(','),MODE=+(process.argv[3]||2),TOPS=(process.argv[4]||'').split(',').filter(Boolean),PAGE=process.argv[5]||(env.WORK+'/test.html');
const OUT=path.join(__dirname,'dbg');fs.mkdirSync(OUT,{recursive:true});
(async()=>{const br=await chromium.launch({executablePath:env.exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const pg=await br.newPage({viewport:{width:430,height:932}});const errs=[];pg.on('pageerror',e=>errs.push('pe:'+e.message));pg.on('console',m=>{if(m.type()==='error'||m.type()==='warning'||/\[R2\]|\[HQ\]/.test(m.text()))errs.push(m.type()+':'+m.text().slice(0,300));});
 await pg.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(env.three,'utf8'),contentType:'application/javascript'}));
 await pg.route('https://fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));await pg.route('https://fonts.gstatic.com/**',r=>r.abort());
 await pg.goto('file://'+PAGE,{timeout:600000,waitUntil:'domcontentloaded'});
 await pg.waitForFunction(()=>window.__bootOK&&window.__dojo&&window.__vis,null,{timeout:600000});
 await pg.evaluate(()=>{const V=window.__vis,R=V.renderer,_r=R.render;R.render=function(sc,cm){const o=window.__camOv;if(o&&sc===V.scene){cm.position.set(o.p[0],o.p[1],o.p[2]);cm.up.set(0,1,0);cm.lookAt(o.t[0],o.t[1],o.t[2]);if(o.fov){cm.fov=o.fov;cm.updateProjectionMatrix();}if(o.far){cm.far=o.far;cm.updateProjectionMatrix();}cm.updateMatrixWorld();}return _r.apply(this,arguments);};});
 for(const k of LV){const r=await pg.evaluate(([k,mode])=>{const D=window.__dojo;D.settings.hq=['off','on','ultra'][mode];D.manual=true;const i=D.LEVELS.findIndex(l=>l.key===k);const lv=D.LEVELS[i];lv.tod='day';const t0=performance.now();D.openBrief(i);D.setL(i);D.startLevel(i);
   const ms=Math.round(performance.now()-t0);for(let q=0;q<20;q++)D.runFrame(1/60,{thr:0,brk:1,steer:0});const cnt={};for(const q of window.__v25.dbg)cnt[q[0]]=(cnt[q[0]]||0)+1;
   const inf=[];for(const q of window.__v25.dbg)if(/^r2/.test(q[0]))inf.push(q);return{ms,len:D.totalLen(),cnt,inf,st:window.__hq.stats,r2:window.__r2&&{on:window.__r2.on,lvl:window.__r2.lvl,dbg:window.__r2.dbgN,tims:window.__r2.tims.map(q=>[q.sp,q.N])}};},[k,MODE]);
  console.log(k,JSON.stringify(r).slice(0,1500));
  for(const t of TOPS){const[lv2,ss,hh,dd]=t.split('@');if(lv2!==k)continue;
   await pg.evaluate(([s,h,dd])=>{const D=window.__dojo;D.teleport(s);for(let q=0;q<6;q++)D.runFrame(1/60,{thr:0,brk:1,steer:0});const P=D.posAt(s,dd||0),P2=D.posAt(s+1,dd||0);const ux=P2.x-P.x,uz=P2.z-P.z;window.__camOv={p:[P.x-ux*h*.12,P.y+h,P.z-uz*h*.12],t:[P.x,P.y,P.z],fov:60,far:2000};},[+ss,+hh,+(dd||0)]);
   for(let q=0;q<4;q++)await pg.evaluate(()=>new Promise(r=>requestAnimationFrame(r)));await pg.waitForTimeout(200);
   const f=path.join(OUT,`top_${k}_${ss}_${MODE}.png`);await pg.locator('#gl').screenshot({path:f});const I=await pg.evaluate(()=>{const I=window.__vis.info();return[I.calls,I.triangles];});console.log('top',f,I);await pg.evaluate(()=>{window.__camOv=null;});}}
 console.log('errs',errs.length,JSON.stringify(errs.slice(0,12)));await br.close();})().catch(e=>{console.error(e);process.exit(1);});
