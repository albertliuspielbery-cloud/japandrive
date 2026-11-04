// 效能：沿路線每 step 公尺取樣（追車鏡頭），列 draw calls / 三角形 平均與最大。node perf2.js <page> <levels> <modes> [step]
const env=require('/home/claude/wk/R2/tools/lib/env');const {chromium}=require('/home/claude/wk/R2/tools/node_modules/playwright-core');const fs=require('fs');
const PAGE=process.argv[2],LV=(process.argv[3]||'city').split(','),MODES=(process.argv[4]||'0,1,2').split(',').map(Number),STEP=+(process.argv[5]||25);
(async()=>{const br=await chromium.launch({executablePath:env.exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const pg=await br.newPage({viewport:{width:430,height:932}});const errs=[];pg.on('pageerror',e=>errs.push('pe:'+e.message));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,200));});
 await pg.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(env.three,'utf8'),contentType:'application/javascript'}));
 await pg.route('https://fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));await pg.route('https://fonts.gstatic.com/**',r=>r.abort());
 await pg.goto('file://'+PAGE,{timeout:600000,waitUntil:'domcontentloaded'});await pg.waitForFunction(()=>window.__bootOK&&window.__dojo&&window.__vis,null,{timeout:600000});
 const out={};
 for(const kk of LV)for(const m of MODES){const[k,ra,rb]=kk.split('@');const r=await pg.evaluate(async([k,m,STEP,ra,rb])=>{const D=window.__dojo;D.settings.hq=['off','on','ultra'][m];D.manual=true;const i=D.LEVELS.findIndex(l=>l.key===k);D.LEVELS[i].tod='day';D.openBrief(i);D.setL(i);D.startLevel(i);
   if(window.__QL){window.__QL.floor=0;window.__QL.apply(0);}const len=D.totalLen(),A=[];const raf=()=>new Promise(r=>requestAnimationFrame(r));
   for(let s=ra?+ra:40;s<(rb?+rb:len-40);s+=STEP){D.teleport(s);for(let q=0;q<8;q++)D.runFrame(1/60,{thr:0,brk:1,steer:0});await raf();await raf();const I=window.__vis.info();A.push([I.calls,I.triangles]);}
   const av=j=>Math.round(A.reduce((a,b)=>a+b[j],0)/A.length),mx=j=>Math.max(...A.map(b=>b[j]));return{n:A.length,calls:av(0),callsMax:mx(0),tris:av(1),trisMax:mx(1)};},[k,m,STEP,ra,rb]);
  out[k+'_'+m]=r;console.log(k,['std','hq','ultra'][m],JSON.stringify(r));}
 console.log('errs',errs.length,JSON.stringify(errs.slice(0,6)));fs.writeFileSync(__dirname+'/perf_'+require('path').basename(require('path').dirname(PAGE))+'.json',JSON.stringify(out,null,1));await br.close();})().catch(e=>{console.error(e);process.exit(1);});
