// v16: FX17 三個函式、沒有 AudioContext 時、證書尺寸與截圖、慶祝截圖、音效節點數、背景 suspend
const {chromium}=require('playwright-core');const fs=require('fs');
const exe=require('../lib/env').exe;
const TF=process.env.TF||'test.html';
(async()=>{const br=await chromium.launch({executablePath:exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
const route=async pg=>{await pg.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(require('../lib/env').three,'utf8'),contentType:'application/javascript'}));await pg.route('https://fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));};
const R={};
for(const noAudio of[false,true]){const pg=await br.newPage({viewport:{width:1280,height:760}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error')errs.push('c:'+m.text())});await route(pg);
 if(noAudio)await pg.addInitScript(()=>{delete window.AudioContext;delete window.webkitAudioContext;window.AudioContext=undefined;window.webkitAudioContext=undefined;});
 await pg.goto('file://'+process.cwd()+'/'+TF,{timeout:120000});await pg.waitForTimeout(2500);
 const r=await pg.evaluate(async()=>{const F=window.FX17,o={has:!!F};const res={};for(const n of['tap','ok','star','record','fail','nope'])res[n]=F.sfx(n);o.sfx=res;
  o.celA=!!F.celebrate('A',true);await new Promise(r=>setTimeout(r,2600));o.celGone=!document.getElementById('fx17cel');o.celX=F.celebrate('X',false);
  const c=F.certificateCanvas({name:'',date:'2026-12-20',levels:[{label:'起步',grade:'A',stars:3}],total:3,version:'v17'});o.cert=[c.width,c.height];
  o.cert2=!!F.certificateCanvas(null);o.stats=F.stats();o.errlog=window.__errlog?window.__errlog.dump():'';return o;});
 R[noAudio?'noAudioContext':'withAudio']=Object.assign(r,{errs});await pg.close();}
// driving: node counts, peak voices under a burst, background suspend
{const pg=await br.newPage({viewport:{width:640,height:360}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));await route(pg);await pg.goto('file://'+process.cwd()+'/'+TF,{timeout:120000});await pg.waitForTimeout(2500);
 const r=await pg.evaluate(async()=>{const D=window.__dojo,F=window.FX17;D.startLevel(D.LEVELS.findIndex(l=>l.key==='free'));await new Promise(r=>setTimeout(r,1500));const s0=F.stats();
  for(let i=0;i<40;i++)F.sfx(i%2?'star':'tap');const s1=F.stats();D.sim.haz=true;await new Promise(r=>setTimeout(r,1200));const s2=F.stats();
  return{afterStart:s0,burst40:s1,afterHaz:s2};});
 await pg.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange',{bubbles:true}));});await pg.waitForTimeout(500);
 r.hiddenState=await pg.evaluate(()=>window.FX17.stats().ctx);
 await pg.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>false});document.dispatchEvent(new Event('visibilitychange',{bubbles:true}));});await pg.waitForTimeout(500);
 r.visibleState=await pg.evaluate(()=>window.FX17.stats().ctx);r.errs=errs;R.driving=r;await pg.close();}
for(const k in R)console.log(k.padEnd(16),JSON.stringify(R[k]));await br.close();})();
