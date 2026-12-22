// [1.7-RENT] 開發用探針：簡介 → 櫃台 → 繞車（截圖）→ …；用法：node tools/rent17/probe.js <輸出資料夾> [步驟,…]
const {chromium}=require('playwright-core');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const O=process.argv[2]||path.join(env.WORK,'rent17');fs.mkdirSync(O,{recursive:true});const STEPS=(process.argv[3]||'brief,desk,walk').split(',');
const F=process.env.TF||'test.html',VW=+(process.env.VW||390),VH=+(process.env.VH||844);
(async()=>{const br=await chromium.launch({executablePath:env.exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
 const ctx=await br.newContext({viewport:{width:VW,height:VH},deviceScaleFactor:+(process.env.DPR||2),isMobile:true,hasTouch:true});const pg=await ctx.newPage();
 pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text().slice(0,200));});
 await pg.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(env.three,'utf8'),contentType:'application/javascript'}));await pg.route('https://fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));
 if(process.env.PRE)await pg.addInitScript(process.env.PRE);
 await pg.goto('file://'+env.WORK+'/'+F,{timeout:240000,waitUntil:'domcontentloaded'});await pg.waitForFunction(()=>window.__dojo&&window.__dojo.r17&&window.__bootOK,null,{timeout:240000});await pg.waitForTimeout(800);
 const shot=async n=>{await pg.screenshot({path:path.join(O,n+'.png')});console.log('shot',n);};
 const ev=async(f,a)=>{try{return await pg.evaluate(f,a);}catch(e){return{err:e.message};}};
 console.log('lv',await ev(()=>{const D=window.__dojo;return{idx:D.r17.idx(),n:D.LEVELS.length,group:D.LEVELS[D.r17.idx()]&&D.LEVELS[D.r17.idx()].group};}));
 if(process.env.CAR)await ev(c=>window.__dojo.setCar(c),process.env.CAR);
 await ev(()=>{const D=window.__dojo;D.r17.seed(+(window.__SEED||7));D.r17.openBrief(D.r17.idx());});await pg.waitForTimeout(1500);
 if(STEPS.includes('brief'))await shot('a_brief');
 await ev(()=>document.getElementById('r17Go').click());await pg.waitForTimeout(400);if(STEPS.includes('desk'))await shot('b_desk');
 console.log('spots',JSON.stringify(await ev(()=>{const R=window.__dojo.r17.R17;return{spots:R.spots.map(s=>s.id+':'+s.kind),decoys:R.decoys.map(d=>d.id),cand:Object.keys(R.cand||{}),shape:R.shape&&{y1:+R.shape.y1.toFixed(2),wb:+R.shape.wb.toFixed(2),z0:+R.shape.z0.toFixed(2),z1:+R.shape.z1.toFixed(2),mL:!!R.shape.mL}};})));
 await ev(()=>{const r=window.__dojo.r17;r.r17DeskPick(1);r.r17DeskPick(0);r.r17DeskNext();r.r17DeskPick(0);r.r17DeskNext();r.r17DeskPick(1);r.r17DeskNext();});await pg.waitForTimeout(1500);
 if(STEPS.includes('walk'))await shot('c_walk');
 for(const v of(process.env.VIEWS||'').split(',').filter(Boolean)){await ev(v=>{const R=window.__dojo.r17.R17,C=R.cam;const[a,y,d,z,o]=v.split(':');C.az=C.azT=+a;C.y=C.yT=+y;C.dist=C.distT=+d;C.zoom=z==='1';},v);await pg.waitForTimeout(900);await shot('v_'+v.replace(/[:.]/g,'_'));}

 if(process.env.ALL)await ev(()=>{const D=window.__dojo.r17,R=D.R17;R.spots=D.R17_SPOT.filter(sp=>R.cand[sp.id]&&!/^mir[LR]$/.test(sp.id)).map(sp=>({id:sp.id,sp,kind:sp.k[sp.k.length-1],roll:0,h:R.cand[sp.id],mesh:null}));D.r17ApplyDecals();});
 if(process.env.ALL)await ev(()=>{const R=window.__dojo.r17.R17;R.found={};});
 if(STEPS.includes('spots')){const ids=await ev(()=>window.__dojo.r17.R17.spots.map(s=>s.id).concat(window.__dojo.r17.R17.decoys.map(d=>d.id)));
  for(const id of ids){await ev(id=>{const D=window.__dojo.r17,R=D.R17,C=R.cam;const s=R.spots.find(x=>x.id===id)||R.decoys.find(x=>x.id===id);const sp=D.R17_SPOT.find(x=>x.id===id)||{};const H=R.shape.y1;
    const p=s.h.pl,zc=(R.shape.z0+R.shape.z1)/2;const az=/^(mud|shine)/.test(id)?Math.sign(p.x)*Math.PI/2:/g$/.test(id)?Math.sign(p.x)*Math.PI*0.8:Math.atan2(p.x,p.z-zc);C.open=null;C.zoom=false;C.focus=p.clone();C.fc=p.clone();C.az=C.azT=az;C.dist=C.distT=2.8;C.y=C.yT=sp.need==='hi'?H+2.1:(sp.need==='lo'||sp.need==='low'||sp.need==='loGate')?0.42:1.3;
    if(sp.need==='zoom'){C.zoom=true;C.dist=C.distT=4;}if(sp.need==='door'||sp.need==='gate'){D.r17View('O');C.az=C.azT;C.y=C.yT;C.dist=C.distT;}},id);
   await pg.waitForTimeout(1200);const r=await ev(id=>{const D=window.__dojo.r17,R=D.R17;const s=R.spots.find(x=>x.id===id)||R.decoys.find(x=>x.id===id);const wp=s.mesh.getWorldPosition(new THREE.Vector3());const q=D.r17Scr(wp);return{q,res:D.r17Tap(q.x,q.y),open:R.cam.open};},id);
   console.log('tap',id,JSON.stringify(r));await pg.waitForTimeout(300);await shot('s_'+id);}
  await ev(()=>{const C=window.__dojo.r17.R17.cam;C.open=null;C.zoom=false;C.focus=null;C.az=C.azT=0.75;C.y=C.yT=1.55;});await pg.waitForTimeout(1000);await shot('d_walkdone');}
 console.log('state',JSON.stringify(await ev(()=>{const R=window.__dojo.r17.R17;return{phase:R.phase,view:Object.keys(R.view||{}),partOk:R.partOk};})));
 console.log('errs',errs.slice(0,8));await br.close();})();
