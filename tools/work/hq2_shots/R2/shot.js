// HQ 街景對照：node shot.js <outDir> [scenes comma] [modes: 0,1] [perf 0/1]
// 同一頁：每個場景先 HQ 關拍、再 HQ 開重建同一關拍（同位置同鏡頭）
const env=require('/home/claude/wk/R2/tools/lib/env');const {chromium}=require('/home/claude/wk/R2/tools/node_modules/playwright-core');const fs=require('fs'),path=require('path');
const OUT=path.resolve(process.argv[2]||'/home/claude/wk/R2/tools/work/hq2_shots/raw');fs.mkdirSync(OUT,{recursive:true});
const SC=(process.argv[3]||'karuizawa,sapporo,okinawa,city,close').split(',');
const MODES=(process.argv[4]||'0,1').split(',').map(Number);const PERF=process.argv[5]==='1';
let POS={};try{POS=JSON.parse(fs.readFileSync(path.join(__dirname,'pos.json'),'utf8'));}catch(e){}
const DEF={karuizawa:{lv:'karuizawa',s:2809},sapporo:{lv:'sapporo',s:2191},okinawa:{lv:'okinawa',s:250},city:{lv:'city',s:'X'},close:{lv:'city',s:300,side:1}};
(async()=>{const br=await chromium.launch({executablePath:env.exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const pg=await br.newPage({viewport:{width:430,height:932},deviceScaleFactor:1});const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error'||/HQ/.test(m.text()))errs.push('c:'+m.text().slice(0,300));});
 await pg.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(env.three,'utf8'),contentType:'application/javascript'}));
 await pg.route('https://fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));await pg.route('https://fonts.gstatic.com/**',r=>r.abort());
 const PAGE=process.argv[6]||(env.WORK+'/test.html');await pg.goto('file://'+PAGE,{timeout:600000,waitUntil:'domcontentloaded'});
 await pg.waitForFunction(()=>window.__bootOK&&window.__dojo&&window.__vis,null,{timeout:600000});await pg.waitForTimeout(500);
 await pg.evaluate(()=>{const V=window.__vis,R=V.renderer,_r=R.render;R.render=function(sc,cm){const o=window.__camOv;if(o&&sc===V.scene){cm.position.set(o.p[0],o.p[1],o.p[2]);cm.up.set(0,1,0);cm.lookAt(o.t[0],o.t[1],o.t[2]);if(o.fov){cm.fov=o.fov;cm.updateProjectionMatrix();}cm.updateMatrixWorld();}return _r.apply(this,arguments);};});
 const raf=n=>pg.evaluate(n=>new Promise(res=>{let k=0;const f=()=>{if(++k>=n)res();else requestAnimationFrame(f);};requestAnimationFrame(f);}),n);
 const res={};
 for(const sc of SC){const[nm,ss,sd2,lat]=sc.split('@');const cfg=Object.assign({},DEF[nm],POS[nm]||{});if(ss)cfg.s=ss==='X'?'X':+ss;if(sd2)cfg.side=+sd2;if(lat)cfg.lat=+lat;
  for(const hq of MODES){
   const info=await pg.evaluate(([cfg,hq])=>{window.__dojo.settings.hq=['off','on','ultra'][hq];window.__camOv=null;for(const e of document.querySelectorAll('body *'))e.style.visibility='';const D=window.__dojo;D.manual=true;const i=D.LEVELS.findIndex(l=>l.key===cfg.lv);if(i<0)return{err:'nolv'};const lv=D.LEVELS[i];lv.tod='day';
    const t0=performance.now();D.openBrief(i);D.setL(i);D.startLevel(i);const ms=performance.now()-t0;if(window.__QL){window.__QL.floor=0;window.__QL.apply(0);}
    for(let k=0;k<200;k++)D.runFrame(1/60,{thr:0,brk:1,steer:0});return{ok:1,len:D.totalLen(),cross:(D.L()&&D.L().crossings)||lv.crossings||null,ms:Math.round(ms),hq:window.__hq?window.__hq.stats:null};},[cfg,hq]);
   if(info.err){console.log(sc,info.err);continue;}
   let s=cfg.s;if(s==='X'){s=(info.cross&&info.cross.length?info.cross[0]:300)-22;}
   await pg.evaluate(s=>{const D=window.__dojo;D.teleport(s);for(let k=0;k<10;k++)D.runFrame(1/60,{thr:0,brk:1,steer:0});},s);
   if(cfg.side){await pg.evaluate(cfg=>{const D=window.__dojo;const P=D.posAt(cfg.s,cfg.d0||1.5),p={x:P.x,y:P.y,z:P.z},h=P.h;const fx=Math.sin(h),fz=Math.cos(h),rx=Math.cos(h),rz=-Math.sin(h);const sd=cfg.side;
     if(cfg.cam==='obl'){const b=cfg.back||7,hh=cfg.h||3.4,la=cfg.look||30,lt=cfg.lat||8,ex=p.x-fx*b+rx*sd*(cfg.off||1.2),ez=p.z-fz*b+rz*sd*(cfg.off||1.2),ey=p.y+hh;
      window.__camOv={p:[ex,ey,ez],t:[p.x+fx*la+rx*sd*lt,p.y+(cfg.ty||2.2),p.z+fz*la+rz*sd*lt],fov:cfg.fov||62};return;}
     const ex=p.x+rx*sd*0.5-fx*0.1,ez=p.z+rz*sd*0.5-fz*0.1,ey=p.y+1.25;const yaw=cfg.yaw||0.25;
     window.__camOv={p:[ex,ey,ez],t:[ex+rx*sd*10+fx*10*yaw,ey+(cfg.up||1.2),ez+rz*sd*10+fz*10*yaw],fov:cfg.fov||62};},Object.assign({},cfg,{s}));}
   if(cfg.hud===false)await pg.evaluate(()=>{const gl=document.getElementById('gl');for(const e of document.querySelectorAll('body *')){if(e!==gl&&!e.contains(gl))e.style.visibility='hidden';}});
   if(process.env.HIDETREES)await pg.evaluate(()=>{const R2=window.__r2;for(const q of R2.tims){q.hi.visible=q.lo.visible=false;q.hi.parent.remove(q.hi);q.lo.parent.remove(q.lo);}R2.tims.length=0;});
   if(process.env.SWAPMAT)await pg.evaluate(v=>{const R2=window.__r2,V=window.__v25;if(!R2||!R2.std)return;const m=v==='lam'?R2.std:R2.mat;if(v==='nobump'){R2.mat.bumpMap=null;R2.mat.needsUpdate=true;}else for(const o of V.meshes)o.material=m;},process.env.SWAPMAT);
   await raf(4);await pg.waitForTimeout(250);await raf(3);
   await pg.evaluate(()=>{for(const e of document.querySelectorAll('body *')){if(e.children.length)continue;const t=(e.textContent||'').trim();if(/^[1-3]$/.test(t)&&parseFloat(getComputedStyle(e).fontSize)>50)e.style.visibility='hidden';}});
   const f=path.join(OUT,sc+'_'+(['base','hq','ultra'][hq])+'.png');await pg.locator('#gl').screenshot({path:f});
   const shot=await pg.evaluate(()=>{const I=window.__vis.info(),R=window.__vis.renderer.info;return{calls:I.calls,tris:I.triangles,geo:R.memory.geometries,tex:R.memory.textures};});
   const r=res[sc+'_'+(['base','hq','ultra'][hq])]={s,shot,build:info.ms,hq:info.hq};
   if(PERF){const len=info.len,A=[];const save=await pg.evaluate(()=>{const o=window.__camOv;window.__camOv=null;return o;});
    const pr=cfg.pr||[80,len-60],st=Math.max(40,(pr[1]-pr[0])/16);for(let t=pr[0];t<pr[1];t+=st){await pg.evaluate(s=>{const D=window.__dojo;D.teleport(s);for(let k=0;k<6;k++)D.runFrame(1/60,{thr:0,brk:1,steer:0});},t);await raf(3);
     A.push(await pg.evaluate(()=>{const I=window.__vis.info();return{c:I.calls,t:I.triangles};}));}
    const av=k=>Math.round(A.reduce((a,b)=>a+b[k],0)/A.length),mx=k=>Math.max(...A.map(b=>b[k]));r.perf={n:A.length,calls:av('c'),callsMax:mx('c'),tris:av('t'),trisMax:mx('t')};}
   console.log(sc,['base','hq','ultra'][hq],JSON.stringify(r));}}
 fs.writeFileSync(path.join(OUT,'result.json'),JSON.stringify({res,errs},null,1));console.log('errs',errs.length,errs.slice(0,8));await br.close();})().catch(e=>{console.error(e);process.exit(1);});
