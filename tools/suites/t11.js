const {chromium}=require('playwright-core');const fs=require('fs');
const exe=require('../lib/env').exe;
(async()=>{const br=await chromium.launch({executablePath:exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const pg=await br.newPage({viewport:{width:1000,height:600}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,200))});
await pg.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(require('../lib/env').three,'utf8'),contentType:'application/javascript'}));
await pg.route('https://fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));
await pg.goto('file://'+process.cwd()+'/'+(process.env.TF||'test.html'),{timeout:90000});await pg.waitForTimeout(1000);
const out=await pg.evaluate(()=>{const D=window.__dojo;D.manual=true;const R={};const KMH=3.6;
 const wrapA=a=>{while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a;};
 const follow=(s,kmh)=>{const look=8+Math.max(s.u,0)*0.8;const a=D.posAt(s.s+look,1.5);const steer=Math.max(-1,Math.min(1,wrapA(Math.atan2(a.x-s.x,a.z-s.z)-s.psi)*2.2));const v=s.speed*3.6;return{thr:v<kmh-2?0.5:0,brk:0,steer,analog:true,steerAnalog:true};};
 const runDemo=()=>{let n=0;while(D.state()==='run'&&n<60*120){D.runFrame(1/60,D.coachPolicy());n++;}return D.state()+' | '+document.getElementById('deTitle').textContent+' | grade '+(D.guide.lastRes&&D.guide.lastRes.grade)+' | '+JSON.stringify(D.guide.lastRes&&D.guide.lastRes.stats);};
 // bad drivers per level
 const bad={0:s=>({thr:1,brk:0,steer:0,analog:false}),1:s=>follow(s,50),2:s=>follow(s,70),3:s=>follow(s,40),4:s=>follow(s,50),5:s=>{const f=follow(s,42);if(D.LEVELS[5]._st.kicked){f.steer=0.1;f.thr=0;}return f;},6:s=>follow(s,50),7:s=>follow(s,55)};
 for(const i of [0,1,2,3,4,5,6,7]){D.startLevel(i);const s=D.sim;let n=0;while(D.state()==='run'&&n<60*200){D.runFrame(1/60,bad[i](s));n++;}
  const r=D.lastResult();const line={bad:r?r.grade+' '+r.title:'?'};
  if(r&&r.grade==='X'){const sn=D.pickDemoStart();line.from=(D.guide.failT-sn.t).toFixed(1)+'s before';D.startDemo(false);line.demo=runDemo();}
  // full demo from start
  D.startLevel(i);for(let k=0;k<3;k++)D.runFrame(1/60,{thr:0,brk:0,steer:0,analog:true});D.guide.start=D.guide.start;D.startDemo(true);line.full=runDemo();
  R[D.LEVELS[i].key]=line;}
 return R;});
for(const k in out)console.log(k,JSON.stringify(out[k]));
console.log('errs',errs.slice(0,5));await br.close();})();
