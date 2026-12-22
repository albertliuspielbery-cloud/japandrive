// [1.7-RENT] 各車款的檢查部位對位：每台車把所有找得到的部位都貼一處舊傷＋編號圈，拍 6 個視角 → 一張總覽（給自己看位置對不對）
// 用法：node tools/rent17/cars.js <資料夾> [車款,…]；HQ=on 高畫質車殼
const {chromium}=require('playwright-core');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const O=process.argv[2]||path.join(env.WORK,'rent17cars');fs.mkdirSync(O,{recursive:true});const CARS=(process.argv[3]||'').split(',').filter(Boolean);
(async()=>{const br=await chromium.launch({executablePath:env.exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
 const ctx=await br.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});const pg=await ctx.newPage();pg.on('pageerror',e=>errs.push(e.message));
 await pg.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(env.three,'utf8'),contentType:'application/javascript'}));await pg.route('https://fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));
 if(process.env.HQ)await pg.addInitScript(`try{const o=JSON.parse(localStorage.getItem('snowdojo.settings')||'{}');o.hq='${process.env.HQ}';localStorage.setItem('snowdojo.settings',JSON.stringify(o));}catch(e){}`);
 await pg.goto('file://'+env.WORK+'/test.html',{timeout:240000,waitUntil:'domcontentloaded'});await pg.waitForFunction(()=>window.__dojo&&window.__dojo.r17&&window.__bootOK,null,{timeout:240000});await pg.waitForTimeout(500);
 const list=CARS.length?CARS:await pg.evaluate(()=>Object.keys(window.__dojo.CARS));
 for(const c of list){await pg.evaluate(async c=>{const D=window.__dojo,r=D.r17,R=r.R17;D.setCar(c);D.settings.diff='std';r.seed(3);r.openBrief(r.idx());await new Promise(x=>setTimeout(x,150));document.getElementById('r17Pick').click();await new Promise(x=>setTimeout(x,150));
   R.spots=r.R17_SPOT.filter(sp=>R.cand[sp.id]).map(sp=>({id:sp.id,sp,kind:sp.k[0],roll:0,h:R.cand[sp.id],mesh:null}));r.r17ApplyDecals();document.getElementById('r17Bot').style.display='none';document.getElementById('r17Top').style.display='none';document.getElementById('r17SHud').style.display='none';},c);
  for(const[n,az,y,d]of[['fl',0.7,1.4,1],['rr',Math.PI+0.7,1.5,1],['top',0.5,9,1.05],['low',Math.PI/2,0.42,1.05],['rear',Math.PI,0.9,0.42]]){
   await pg.evaluate(([az,y,d])=>{const R=window.__dojo.r17.R17,C=R.cam,S=R.shape,L=S.z1-S.z0;C.open=null;C.zoom=false;C.focus=null;C.fc=null;C.az=C.azT=az;C.y=C.yT=Math.min(y,S.y1+2.4);C.dist=C.distT=Math.min(10,L*1.75*d);},[az,y,d]);await pg.waitForTimeout(350);
   await pg.screenshot({path:path.join(O,c+'_'+n+'.png'),clip:{x:0,y:230,width:390,height:340}});}
  console.log(c,JSON.stringify(await pg.evaluate(()=>{const R=window.__dojo.r17.R17,o={edge:[R.shape.edge,R.shape.edgeHow]};for(const s of R.spots)o[s.id]=[s.h.pl.x,s.h.pl.y,s.h.pl.z].map(v=>+v.toFixed(2));return o;})));}
 console.log('errs',errs.slice(0,5));await br.close();})();
