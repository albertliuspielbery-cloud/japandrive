// 1.2.1 難度：雪地 80 km/h 煞車距離（新手 vs 標準）、標準／真實物理與 main 相同、截圖（設定頁中英、標準「太快」）
// 用法（repo 根目錄）：node tools/gen_pages.js；基準頁：git show <main>:index.html > tools/work/diff/base/index.html 後
//   WORK=$PWD/tools/work/diff/base IDX=$PWD/tools/work/diff/base/index.html node tools/gen_pages.js
//   flock /home/claude/wk/chromium.lock node tools/diff/check.js
const {chromium}=require('playwright-core');const fs=require('fs');const env=require('../lib/env');
const OUT=env.WORK+'/diff';fs.mkdirSync(OUT,{recursive:true});
const res=[];const ok=(id,c,info)=>{res.push([id,!!c]);console.log((c?'PASS':'FAIL').padEnd(5),id.padEnd(24),info==null?'':JSON.stringify(info).slice(0,700));};
(async()=>{const br=await chromium.launch({executablePath:env.exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});const errs=[];
const open=async(file,vp,mob)=>{const pg=await br.newPage(Object.assign({viewport:vp||{width:900,height:560}},mob?{isMobile:true,hasTouch:true,deviceScaleFactor:2}:{}));pg.on('pageerror',e=>errs.push(file+': '+e.message));
 await pg.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(env.three,'utf8'),contentType:'application/javascript'}));await pg.route('https://fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));
 await pg.goto('file://'+file,{timeout:900000,waitUntil:'domcontentloaded'});await pg.waitForFunction(()=>window.__bootOK&&window.__dojo&&window.__dojo.g22,null,{timeout:900000});await pg.waitForTimeout(500);return pg;};
const measure=(pg,diffs)=>pg.evaluate(async diffs=>{const D=window.__dojo,X=D.g22,c=()=>D.sim,idx=k=>D.LEVELS.findIndex(l=>l.key===k),o={};
 const start=k=>{D.manual=true;D.openBrief(idx(k));D.startLevel(idx(k));D.runFrame(1/60,{thr:0,brk:1,steer:0});for(const t of D.TR.cars){t.active=false;t.obj.visible=false;t.wait=1e9;}};
 const brake=(b,surf)=>{start('free');if(surf)D.L().padSurf=()=>surf;X.placeSim(300,1.5,80/3.6,0);const s0=c().s;let t=0;
  while(t<20&&c().speed>0.3&&D.state()==='run'){D.runFrame(1/60,{thr:0,brk:b,steer:0,analog:true,steerAnalog:true});t+=1/60;}const r={m:+(c().s-s0).toFixed(1),t:+t.toFixed(2),kmh:+(c().speed*3.6).toFixed(1)};if(surf)delete D.L().padSurf;return r;};
 const drive=()=>{start('free');X.placeSim(300,1.5,40/3.6,0);const seq=[[2,{thr:0.7,brk:0,steer:0}],[1,{thr:0.3,brk:0,steer:0.35}],[1,{thr:0,brk:0.8,steer:-0.2}],[1.5,{thr:0.5,brk:0,steer:0.1}]];
  for(const[d,i]of seq){let t=0;while(t<d){D.runFrame(1/60,Object.assign({analog:true,steerAnalog:true},i));t+=1/60;}}const s=c();return [s.x,s.z,s.u,s.v,s.psi,s.r].map(v=>+v.toFixed(5)).join(',');};
 for(const d of diffs){if(d)D.settings.diff=d;o[d||'base']={snowFull:brake(1,'snow'),snowLight:brake(0.3,'snow'),iceFull:brake(1,'ice'),dryFull:brake(1,'dry'),drive:drive()};}
 return o;},diffs);
// 1) main 基準 vs 這版（std／real／easy）
let pg=await open(env.WORK+'/diff/base/test.html');const base=(await measure(pg,[null])).base;await pg.close();
pg=await open(env.WORK+'/test.html');const N=await measure(pg,['std','real','easy']);await pg.close();
console.log(JSON.stringify({base,N},null,1));
ok('std-same-as-main',JSON.stringify(N.std)===JSON.stringify(base),{base:base.drive,std:N.std.drive});
ok('real-same-as-main',JSON.stringify(N.real)===JSON.stringify(base));
ok('easy-snow-shorter',N.easy.snowFull.m<N.std.snowFull.m*0.92,{easy:N.easy.snowFull,std:N.std.snowFull});
ok('easy-dry-same',Math.abs(N.easy.dryFull.m-N.std.dryFull.m)<3,{easy:N.easy.dryFull,std:N.std.dryFull});
ok('easy-light-press',N.easy.snowLight.m<N.std.snowLight.m,{easy:N.easy.snowLight,std:N.std.snowLight});
// 2) 截圖：設定頁（直拿 390×844）中英、標準「太快」
for(const[f,tag]of[['test.html','zh'],['en_test.html','en']]){pg=await open(env.WORK+'/'+f,{width:390,height:844},true);
 const r=await pg.evaluate(()=>{const D=window.__dojo;D.settings.diff='std';D.gameSettingsOpen('ctrl');return null;});await pg.waitForTimeout(1200);
 const info=await pg.evaluate(()=>{const r=document.getElementById('diffRow');if(!r)return null;r.scrollIntoView({block:'center'});return{txt:r.innerText,pressed:[...r.querySelectorAll('button')].map(b=>b.getAttribute('aria-pressed')).join(',')};});
 await pg.waitForTimeout(500);await pg.screenshot({path:OUT+'/settings_'+tag+'.png'});ok('ui-'+tag,info&&(tag==='zh'?/難度/.test(info.txt)&&/真實/.test(info.txt):/Difficulty/.test(info.txt)&&/Realistic/.test(info.txt)&&!/[一-鿿]/.test(info.txt))&&info.pressed==='false,true,false',info);
 // 點「新手」→ 存起來
 await pg.evaluate(()=>{document.querySelector('#diffRow button[data-v="easy"]').click();});const sv=await pg.evaluate(()=>JSON.parse(localStorage.getItem('snowdojo.settings')||'{}').diff);ok('persist-'+tag,sv==='easy',sv);
 if(tag==='zh'||tag==='en'){await pg.evaluate(()=>{const D=window.__dojo;D.gameSettingsClose&&D.gameSettingsClose();D.settings.diff='std';});
  await pg.evaluate(()=>{const D=window.__dojo,idx=k=>D.LEVELS.findIndex(l=>l.key===k);try{localStorage.setItem('snowdojo.lpTip','1');}catch(e){}D.openBrief(idx('free'));D.startLevel(idx('free'));});await pg.waitForFunction(()=>document.getElementById('count').hidden,null,{timeout:120000}).catch(()=>{});await pg.waitForTimeout(500);
  const w=await pg.evaluate(async()=>{const D=window.__dojo,X=D.g22;D.manual=true;
   for(let i=0;i<300;i++)D.runFrame(1/60,{thr:0,brk:1,steer:0,analog:true,steerAnalog:true});
   for(const t of D.TR.cars){t.active=false;t.obj.visible=false;t.wait=1e9;}
   let best=null;for(let s=150;s<D.totalLen()-200;s+=10){const q=D.pts()[s];if(q&&Math.abs(q.curv||0)>0.01){best=s;break;}}X.placeSim(Math.max(60,(best||400)-150),1.5,90/3.6,0);
   let t=0,txt='';while(t<2.5&&D.state()==='run'){D.runFrame(1/60,{thr:0.12,brk:0,steer:0,analog:true,steerAnalog:true});t+=1/60;const e=document.getElementById('coach');txt=e&&!e.hidden?e.textContent:'';if(/太快|Too fast/.test(txt))break;}
   D.manual=false;return{ref:D.DIFF.ref,over:D.DIFF.over,lw:D.DIFF.lastWarn,st:D.state(),txt,t:+t.toFixed(2),kmh:Math.round(D.sim.speed*3.6),curveAt:best};});
  await pg.waitForTimeout(300);w.shotTxt=await pg.evaluate(()=>document.getElementById('coach').textContent);await pg.screenshot({path:OUT+'/drive_std_toofast_'+tag+'.png'});ok('toofast-'+tag,/太快|Too fast/.test(w.txt)&&/太快|Too fast/.test(w.shotTxt),w);}
 await pg.close();}
ok('no-page-errors',errs.length===0,errs.slice(0,5));
console.log('SUMMARY',res.filter(r=>r[1]).length+'/'+res.length);await br.close();})();
