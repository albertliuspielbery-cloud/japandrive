const {chromium}=require('playwright-core');const fs=require('fs');
const exe=require('../lib/env').exe;
(async()=>{const br=await chromium.launch({executablePath:exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const pg=await br.newPage({viewport:{width:1280,height:760}});
const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(require('../lib/env').three,'utf8'),contentType:'application/javascript'}));
await pg.route('https://fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));
await pg.goto('file://'+process.cwd()+'/'+(process.env.TF||'test.html'));await pg.waitForTimeout(800);
const out=await pg.evaluate(()=>{const D=window.__dojo;D.manual=true;const R={};
 const wrapA=a=>{while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a;};
 function drive(i,policy,maxT=200){D.startLevel(i);const s=D.sim;let t=0;const dt=1/60;
  while(D.state()==='run'&&t<maxT){const inp=policy(s,t);D.runFrame(dt,inp);t+=dt;}
  const r=D.lastResult();return r?{g:r.grade,title:r.title,stats:(r.stats||[]).map(x=>x.join(':')).join(' | ')}:{state:D.state(),s:s.s.toFixed(1)};}
 function follow(s,kmh,opts={}){const look=8+Math.max(s.u,0)*0.8;const a=D.posAt(Math.min(s.s+look,9999),1.5);
  const ang=wrapA(Math.atan2(a.x-s.x,a.z-s.z)-s.psi);let steer=Math.max(-1,Math.min(1,ang*2.2 - (opts.cs? s.beta*2.5:0)));
  const v=s.speed*3.6;return{thr:v<kmh-2?0.3:0,brk:v>kmh+2?Math.min(1,(v-kmh)/15):0,steer,analog:true,steerAnalog:true};}
 // L1 start
 R.start_good=drive(0,s=>follow(s,20));
 R.start_full=drive(0,s=>{const f=follow(s,25);f.thr=1;f.analog=false;return f;});
 // L2 abs
 R.abs_good=drive(1,(s,t)=>{const st=D.LEVELS[1]._st;if(st.trig&&D.stats().t-st.trigT>0.8)return{thr:0,brk:1,steer:follow(s,0).steer,analog:false,steerAnalog:true};return follow(s,50);});
 R.abs_late=drive(1,(s,t)=>{const st=D.LEVELS[1]._st;if(st.trig&&D.stats().t-st.trigT>1.6)return{thr:0,brk:1,steer:0,analog:false};return follow(s,50);});
 // L3 downhill
 R.down_B=drive(2,(s,t)=>{if(s.gear==='D'&&s.s>20)s.gear='B';const tgt=s.s>480?25:38;return follow(s,tgt);});
 R.down_D=drive(2,(s,t)=>follow(s,60));
 // L4 crossing
 R.cross_good=drive(3,(s)=>{const gap=220.5-4.4-s.s;let tgt=s.s<120?40:Math.min(13,Math.max(0,gap*0.9));const f=follow(s,tgt);if(gap<6)f.brk=0.6;return f;});
 R.cross_bad=drive(3,(s)=>{const gap=220.5-4.4-s.s;const f=follow(s,40);if(gap<40){f.brk=1;f.thr=0;}return f;});
 // L5 understeer
 R.under_good=drive(4,(s)=>follow(s,s.s<150?50:32));
 R.under_fast=drive(4,(s)=>follow(s,50));
 // L6 oversteer
 R.over_none=drive(5,(s)=>{const f=follow(s,42);if(D.LEVELS[5]._st.kicked){f.steer=0.1;f.thr=0;f.brk=0;}return f;});
 R.over_cs=drive(5,(s)=>{const f=follow(s,42,{cs:true});if(D.LEVELS[5]._st.kicked){f.thr=0;}return f;});
 // L7 bridge
 R.bridge_good=drive(6,(s)=>follow(s,s.s<200?50:28));
 R.bridge_fast=drive(6,(s)=>follow(s,50));
 // L8 whiteout
 R.white_good=drive(7,(s)=>follow(s,28),260);
 // L9 free
 // free now has traffic: original (traffic-blind) policy with traffic switched off, and a policy that keeps a 4 s gap
 R.free_notraffic=drive(8,(s,t)=>{if(t===0)D.trafficReset(false);const k=s.keyF;return follow(s,(k==='black'||k==='mirror'||k==='ice')?25:40,{cs:true});},400);
 R.free=drive(8,(s)=>{const k=s.keyF;let tgt=(k==='black'||k==='mirror'||k==='ice')?25:40;const ld=D.TR.lead;
  if(ld&&ld.dist<90)tgt=Math.min(tgt,Math.max(0,(ld.dist-6)/4.5*3.6));const f=follow(s,tgt,{cs:true});{const look=5+Math.max(s.u,0)*0.6;const q=D.posAt(s.s+look,1.8);f.steer=Math.max(-1,Math.min(1,wrapA(Math.atan2(q.x-s.x,q.z-s.z)-s.psi)*2.4-s.beta*2.5));}if(ld&&ld.dist<12){f.thr=0;f.brk=Math.max(f.brk,0.5);}return f;},400);
 return R;});
console.log(JSON.stringify(out,null,1));console.log('errs',errs);
await br.close();})();
