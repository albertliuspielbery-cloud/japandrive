// v12: 車內／車後視角切換矩陣
const {chromium}=require('playwright-core');const fs=require('fs');
const exe=require('../lib/env').exe;
const route=async pg=>{await pg.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(require('../lib/env').three,'utf8'),contentType:'application/javascript'}));await pg.route('https://fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));};
const TF=process.env.TF||'test.html';
const SETUP=`(()=>{const D=window.__dojo;D.manual=true;const idx=k=>D.LEVELS.findIndex(l=>l.key===k);
 const drive=(n,pol)=>{for(let i=0;i<n&&D.state()==='run';i++)D.runFrame(1/60,pol?D.coachPolicy():{thr:D.sim.speed*3.6<30?0.3:0,brk:0,steer:0,analog:true,steerAnalog:true});};
 const go=k=>{D.settings.ghost='off';if(D.GR.on)D.gameRepClose();if(D.GR.on)D.GR.view='chase';D.startLevel(idx(k));drive(40,true);};
 return {
  course:()=>go('start'), route:()=>go('karuizawa'), pad:()=>go('pad'), rules:()=>go('rules'), S1_citysnow:()=>go('citysnow'), S2_mtnsnow:()=>go('mtnsnow'), endless:()=>go('endless'),
  demo:()=>{go('abs');D.startDemo(true);drive(30,true);},
  ghost:()=>{if(D.GR.on)D.gameRepClose();D.settings.ghost='on';D.startLevel(idx('abs'));drive(40,true);},
  replay:()=>{go('abs');drive(600,true);D.gameRepOpen('result');D.GR.view='chase';},
  afterPause:()=>{go('start');D.pause();D.resume();},
  afterRetry:()=>{go('start');D.finish({grade:'B',title:'t',stats:[],lines:[]});document.getElementById('rsRetry').click();drive(20,true);},
  afterCar:()=>{if(D.GR.on)D.gameRepClose();D.setCar('hiace');go('start');},
  afterCarKei:()=>{D.setCar('kei');go('start');},
 };})()`;
async function matrix(pg,entries,tag){const out={};const states=await pg.evaluate(SETUP=>Object.keys(eval(SETUP)),SETUP);
 for(const st of states){out[st]={};for(const e of entries){const r=await pg.evaluate(([SETUP,st,e])=>{const D=window.__dojo,S=eval(SETUP);
  const fire=e=>{if(e==='bView')document.getElementById('bView').click();else if(e==='keyF')document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'f',code:'KeyF',bubbles:true}));
   else if(e==='keyIME')document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'Process',code:'KeyF',bubbles:true}));
   else if(e==='pauseItem'){if(D.GR.on){const v=D.GR.view==='cockpit'?'chase':'cockpit';document.querySelector('#gmRep [data-v="'+v+'"]').click();return;}D.pause();const it=[...document.querySelectorAll('#pause button')].find(b=>/視角|\bview\b/i.test(b.textContent)&&b.offsetParent);if(!it)throw new Error('no pause item');it.click();D.resume();}
   else if(e==='repBtn'){const v=D.GR.view==='cockpit'?'chase':'cockpit';const b=document.querySelector('#gmRep [data-v="'+v+'"]');if(!b)throw new Error('no rep btn');b.click();}};
  const inV=x=>D.GR.on?x.rv==='cockpit':x.ck,outV=x=>D.GR.on?x.rv!=='cockpit':!x.ck;
  try{D.visSetView(false);S[st]();D.visSetView(false);const a=D.camStep(2);fire(e);const b=D.camStep(2);fire(e);const c=D.camStep(2);
   const okIn=inV(b)&&b.camDist<2.6&&b.dash,okOut=outV(c)&&c.camDist>3;return(okIn&&okOut?'OK':'NG')+` ${a.camDist}→${b.camDist}${b.dash?'+dash':''}→${c.camDist} [${b.state}]`;}catch(err){return 'ERR '+err.message;}},[SETUP,st,e]);
  out[st][e]=r;console.log(tag,st.padEnd(12),e.padEnd(7),r);}}
 out.persist=await pg.evaluate(SETUP=>{const D=window.__dojo,S=eval(SETUP);D.visSetView(true);S.course();const p1=D.camStep(2);S.route();const p2=D.camStep(2);S.afterCar();const p3=D.camStep(2);D.visSetView(false);D.setCar('aqua');
  return{nextLevel:p2.ck&&p2.camDist<2.6,afterCar:p3.ck&&p3.camDist<2.6,stored:(()=>{try{return localStorage.getItem('snowdojo.view')}catch(e){return'?'}})()};},SETUP);console.log(tag,'persist',JSON.stringify(out.persist));return out;}
(async()=>{const br=await chromium.launch({executablePath:exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
 const pg=await br.newPage({viewport:{width:1280,height:760}});pg.on('pageerror',e=>errs.push('d:'+e.message));await route(pg);await pg.goto('file://'+process.cwd()+'/'+TF,{timeout:120000});await pg.waitForTimeout(2000);
 const d=process.env.PHONE_ONLY?{}:await matrix(pg,(process.env.ENT||'bView,keyF,keyIME,pauseItem').split(','),'desk');
 const ctx=await br.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true});const pm=await ctx.newPage();pm.on('pageerror',e=>errs.push('m:'+e.message));await route(pm);await pm.goto('file://'+process.cwd()+'/'+TF,{timeout:240000,waitUntil:'domcontentloaded'});await pm.waitForFunction(()=>window.__dojo&&window.__dojo.camStep,null,{timeout:240000});await pm.waitForTimeout(2000);
 const m=await matrix(pm,(process.env.ENTM||'bView,pauseItem').split(','),'phone');
  const all=[d,m].flatMap(o=>Object.entries(o).filter(([k])=>k!=='persist').flatMap(([k,v])=>Object.entries(v).map(([e,r])=>[k,e,r])));console.log('NG count',all.filter(x=>!/^OK/.test(x[2])).length,'/',all.length);
 console.log('errs',errs);await br.close();})();
