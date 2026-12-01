// v8b: 重播 / 教練幽靈車 / 手機傾斜轉向
const {chromium}=require('playwright-core');const fs=require('fs');
const exe=require('../lib/env').exe;
(async()=>{const br=await chromium.launch({executablePath:exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const pg=await br.newPage({viewport:{width:1280,height:760}});const errs=[];pg.on('pageerror',e=>errs.push(e.stack.split('\n').slice(0,3).join(' | ')));pg.on('console',m=>{if(m.type()==='error')errs.push('c:'+m.text())});
await pg.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(require('../lib/env').three,'utf8'),contentType:'application/javascript'}));
await pg.route('https://fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));
await pg.goto('file://'+process.cwd()+'/'+(process.env.TF||'test.html'),{timeout:120000});await pg.waitForTimeout(2500);
const R={};
// ---------- 1) replay after a late-brake deer crash (L2) ----------
R.replay=await pg.evaluate(()=>{const D=window.__dojo;D.manual=true;const wrapA=a=>{while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a;};
 const follow=(s,kmh)=>{const a=D.posAt(s.s+8+Math.max(s.u,0)*0.8,1.5);const st=Math.max(-1,Math.min(1,wrapA(Math.atan2(a.x-s.x,a.z-s.z)-s.psi)*2.2));const v=s.speed*3.6;return{thr:v<kmh-2?0.3:0,brk:v>kmh+2?Math.min(1,(v-kmh)/15):0,steer:st,analog:true,steerAnalog:true};};
 D.startLevel(1);const s=D.sim;let t=0;while(D.state()==='run'&&t<200){const st=D.LEVELS[1]._st;const inp=(st.trig&&D.stats().t-st.trigT>1.6)?{thr:0,brk:1,steer:0,analog:false}:follow(s,50);D.runFrame(1/60,inp);t+=1/60;}
 const B=D.GR.buf,ann=D.gameRepAnnotate();const span=B[B.length-1].t-B[0].t;
 let dtMax=0;for(let i=1;i<B.length;i++)dtMax=Math.max(dtMax,B[i].t-B[i-1].t);
 const trigEv=D.GR.ev.find(e=>e.k==='trig'),firstBrk=B.find(b=>trigEv&&b.t>=trigEv.t&&b.brk>0.3);
 return{result:D.lastResult().grade+' '+D.lastResult().title,samples:B.length,spanSec:+span.toFixed(2),maxStepSec:+dtMax.toFixed(3),fields:Object.keys(B[0]).filter(k=>k!=='dyn').join(','),
  events:D.GR.ev.map(e=>e.k+':'+e.txt+'@'+e.t.toFixed(2)),annotations:ann.map(a=>a.k+':'+a.txt+'@'+a.t.toFixed(2)),
  expectedLate:trigEv&&firstBrk?+(firstBrk.t-trigEv.t-0.3).toFixed(2):null,replayBtnVisible:!document.getElementById('gmRepBtn').hidden};});
await pg.waitForTimeout(1200);
await pg.evaluate(()=>{const R=document.getElementById('result'),m=document.getElementById('u13More');if(R&&m&&R.classList.contains('u13-fold'))m.click();});   // [1.3-UI] 結果頁「其他資訊」預設收起，重播鈕在裡面
await pg.click('#gmRepBtn');await pg.waitForTimeout(600);
R.replayOpen=await pg.evaluate(()=>{const D=window.__dojo;return{state:D.state(),overlay:!document.getElementById('gmRep').hidden,t:D.GR.t,t0:D.GR.buf[0].t,t1:D.GR.buf[D.GR.buf.length-1].t,anns:document.querySelectorAll('#grAnns .gr-ann').length};});
// timeline drag with the mouse: press at 25 %, drag to 75 %
{const bb=await pg.locator('#grTl').boundingBox();const y=bb.y+bb.height/2;await pg.mouse.move(bb.x+bb.width*0.25,y);await pg.mouse.down();const a=await pg.evaluate(()=>window.__dojo.GR.t);
 await pg.mouse.move(bb.x+bb.width*0.5,y,{steps:4});const b=await pg.evaluate(()=>window.__dojo.GR.t);await pg.mouse.move(bb.x+bb.width*0.75,y,{steps:4});const c=await pg.evaluate(()=>({t:window.__dojo.GR.t,play:window.__dojo.GR.play,simS:window.__dojo.sim.s}));await pg.mouse.up();
 R.drag=await pg.evaluate(([a,b,c])=>{const G=window.__dojo.GR,t0=G.buf[0].t,t1=G.buf[G.buf.length-1].t,k=t=>+((t-t0)/(t1-t0)).toFixed(3);return{at25:k(a),at50:k(b),at75:k(c.t),pausedWhileDragging:!c.play,resumedAfter:G.play,carMovedTo:+c.simS.toFixed(1)};},[a,b,c]);}
// views + speed + close
R.views=await pg.evaluate(async()=>{const D=window.__dojo,o={};for(const v of['top','side','chase']){document.querySelector('#gmRep .gr-views [data-v="'+v+'"]').click();await new Promise(r=>setTimeout(r,250));o[v]=document.querySelector('#gmRep .gr-views [data-v="'+v+'"]').getAttribute('aria-pressed');}
 document.getElementById('grRate').click();o.rate=D.GR.rate;document.getElementById('grRate').click();o.rate2=D.GR.rate;document.getElementById('grClose').click();await new Promise(r=>setTimeout(r,200));
 o.afterClose={state:D.state(),resultShown:!document.getElementById('result').hidden,simRestored:D.sim.s.toFixed(2)};return o;});
// world rebuilt in between (another level built): the replay rebuilds the recorded level first
R.replayRebuild=await pg.evaluate(()=>{const D=window.__dojo;const key0=D.L().key;D.setL(0);const keyMid=D.L().key;const ok=D.gameRepOpen('result');const keyIn=D.L().key;D.GR.t=D.GR.buf[D.GR.buf.length-1].t;D.gameRepApply(true);
 const p=D.posAt(D.sim.s,D.sim.d);const err=Math.hypot(p.x-D.sim.x,p.z-D.sim.z);D.gameRepClose();return{recorded:key0,builtInBetween:keyMid,opened:ok,replayLevel:keyIn,posOnRoadErr:+err.toFixed(3),stateAfter:D.state()};});
// ---------- 2) pad: replay after a skid attempt ----------
R.padReplay=await pg.evaluate(async()=>{const D=window.__dojo;D.manual=true;const i=D.LEVELS.findIndex(l=>l.key==='pad');D.startLevel(i);const s=D.sim;let t=0;
 while(t<8&&s.speed*3.6<30){D.runFrame(1/60,{thr:0.5,brk:0,steer:0,analog:true,steerAnalog:true});t+=1/60;}D.padKickReq();
 let k=0;while(k<8*60&&!D.L()._st.att.length){const c=D.padCoachPolicy();D.runFrame(1/60,c);k++;}
 const btn=document.getElementById('gmPadRep');const vis=btn&&!btn.hidden;const att=D.L()._st.att.length;const simS=s.s;btn.click();await new Promise(r=>setTimeout(r,300));
 const st=D.state(),focus=D.GR.padFocus,tNow=D.GR.t,kick=D.GR.ev.find(e=>e.k==='kick');const ann=D.GR.ann.map(a=>a.txt);
 document.getElementById('grClose').click();await new Promise(r=>setTimeout(r,200));return{attempts:att,buttonVisible:vis,stateInReplay:st,startsAtKickMinus:kick?+(kick.t-tNow).toFixed(2):null,annotations:ann,stateAfter:D.state(),simBack:Math.abs(D.sim.s-simS)<1e-9};});
// ---------- 3) ghost independence: identical player trajectory with and without the ghost ----------
R.ghost=await pg.evaluate(()=>{const D=window.__dojo;D.manual=true;const wrapA=a=>{while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a;};
 const drive=(i,ghost,N)=>{D.settings.ghost=ghost?'on':'off';D.startLevel(i);const s=D.sim,tr=[];let gs=null;
  for(let f=0;f<N&&D.state()==='run';f++){const a=D.posAt(s.s+8+Math.max(s.u,0)*0.8,1.5);const st=Math.max(-1,Math.min(1,wrapA(Math.atan2(a.x-s.x,a.z-s.z)-s.psi)*2.2-s.beta*1.5));const v=s.speed*3.6;
   D.runFrame(1/60,{thr:v<44?0.45:0,brk:v>47?0.3:0,steer:st,analog:true,steerAnalog:true});tr.push([s.x,s.z,s.psi,s.u,s.v,s.r,s.steer,s.thr,s.brk,D.stats().t,D.stats().maxKmh,D.stats().slideT]);
  if(ghost&&f===900)gs={active:D.GG.active,ghostS:+D.GG.c.s.toFixed(1),playerS:+s.s.toFixed(1),hud:document.getElementById('gmGhost').textContent,objVisible:D.GG.objB.visible};}
  return{tr,gs,res:D.lastResult()&&D.state()!=='run'?D.lastResult().grade:D.state()};};
 const out={};for(const[name,i,N]of[['under',4,2400],['over',5,2400],['down',2,2400]]){const A=drive(i,false,N),B=drive(i,true,N);let maxd=0,diffFrames=0;
  for(let f=0;f<Math.min(A.tr.length,B.tr.length);f++){let d=0;for(let k=0;k<A.tr[f].length;k++)d=Math.max(d,Math.abs(A.tr[f][k]-B.tr[f][k]));if(d>0)diffFrames++;maxd=Math.max(maxd,d);}
  out[name]={frames:A.tr.length+'/'+B.tr.length,diffFrames,maxAbsDiff:maxd,endState:A.res+'/'+B.res,ghost:B.gs};}
 D.settings.ghost='off';return out;});
// ghost in the rules level (coach obeys rules) + practice from a snapshot
R.ghostRules=await pg.evaluate(()=>{const D=window.__dojo;D.manual=true;D.settings.ghost='on';const i=D.LEVELS.findIndex(l=>l.key==='rules');D.startLevel(i);const s=D.sim;let t=0,minGap=1e9,maxLead=0;
 while(t<60&&D.state()==='run'){D.runFrame(1/60,{thr:0,brk:1,steer:0,analog:true,steerAnalog:true});t+=1/60;}
 const r={ghostS:+D.GG.c.s.toFixed(1),playerS:+s.s.toFixed(1),ghostMemDone:Object.keys(D.GG.mem.done).length,playerViol:D.GRU.v.length,hud:document.getElementById('gmGhost').textContent};D.settings.ghost='off';return r;});
R.practiceGhost=await pg.evaluate(()=>{const D=window.__dojo;D.manual=true;D.settings.ghost='on';D.startLevel(4);const s=D.sim;let t=0;
 while(D.state()==='run'&&t<80){const v=s.speed*3.6;const a=D.posAt(s.s+10,1.5);let st=Math.atan2(a.x-s.x,a.z-s.z)-s.psi;while(st>Math.PI)st-=2*Math.PI;while(st<-Math.PI)st+=2*Math.PI;D.runFrame(1/60,{thr:v<52?0.5:0,brk:0,steer:Math.max(-1,Math.min(1,st*2.2)),analog:true,steerAnalog:true});t+=1/60;}
 const res=D.lastResult().grade;D.guide.snap=D.pickDemoStart();D.guide.full=false;D.startPractice();const g0=D.GG.active?{mode:D.GG.mode,dS:+(D.GG.c.s-s.s).toFixed(3)}:null;
 for(let k=0;k<300;k++)D.runFrame(1/60,D.coachPolicy());const g1={ghostS:+D.GG.c.s.toFixed(1),playerS:+s.s.toFixed(1)};
 D.startDemo(false);const dm=D.GG.active?D.GG.mode:null;D.settings.ghost='off';return{firstRun:res,practiceGhostStart:g0,after5s:g1,demoGhostMode:dm};});
// ---------- 4) tilt steering ----------
R.tiltSupported=await pg.evaluate(async()=>{const D=window.__dojo;D.openMenu();D.GTL.unsupported=false;D.gameTiltOn();await new Promise(r=>setTimeout(r,100));
 const ev=(b,g)=>window.dispatchEvent(new DeviceOrientationEvent('deviceorientation',{alpha:0,beta:b,gamma:g}));ev(5,2);await new Promise(r=>setTimeout(r,50));
 const o={center:D.GTL.center};const map={};for(const g of[2,4,10,15,27,40,-8,-23]){ev(5,g);map[g]=+D.gameTiltSteer().toFixed(3);}o.steerByGamma=map;
 D.startLevel(4);ev(5,17);o.readInputSteer=+D.readInput().steer.toFixed(3);o.analog=D.readInput().steerAnalog;await new Promise(r=>setTimeout(r,1700));o.stillOn=D.GTL.on;D.gameTiltOff();D.openMenu();return o;});
R.tiltUnsupported=await pg.evaluate(async()=>{const D=window.__dojo;D.GTL.unsupported=false;D.GTL.got=false;
 document.querySelector('#menu details.panel').open=true;document.querySelector('[data-set="tilt"] [data-v="on"]').click();const on0=D.GTL.on;await new Promise(r=>setTimeout(r,1700));
 const note=document.getElementById('gmTiltNote');return{onRightAfterClick:on0,onAfter1700ms:D.GTL.on,unsupported:D.GTL.unsupported,setting:D.settings.tilt,note:note.hidden?null:note.textContent,segHidden:document.querySelector('[data-set="tilt"]').hidden,
  hudBtnHidden:document.getElementById('gmTiltBtn').hidden,toast:(document.getElementById('gmToast')||{}).textContent,steerUnaffected:D.readInput().steer};});
for(const k in R)console.log(k.padEnd(16),JSON.stringify(R[k]));console.log('errs',errs);await br.close();})();
