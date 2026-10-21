// v8b: 交通規則事件
const {chromium}=require('playwright-core');const fs=require('fs');
const exe=require('../lib/env').exe;
(async()=>{const br=await chromium.launch({executablePath:exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const pg=await br.newPage({viewport:{width:1280,height:760}});const errs=[];pg.on('pageerror',e=>errs.push(e.stack.split('\n').slice(0,3).join(' | ')));pg.on('console',m=>{if(m.type()==='error')errs.push('c:'+m.text())});
await pg.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(require('../lib/env').three,'utf8'),contentType:'application/javascript'}));
await pg.route('https://fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));
await pg.goto('file://'+process.cwd()+'/'+(process.env.TF||'test.html'),{timeout:120000});await pg.waitForTimeout(2500);
const out=await pg.evaluate(()=>{const D=window.__dojo;D.manual=true;const R={};const KMH=3.6;const wrapA=a=>{while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a;};
 const idx=k=>D.LEVELS.findIndex(l=>l.key===k),RL=idx('rules');
 const lane=(s,kmh,d=1.5)=>{const a=D.posAt(Math.min(s.s+7+Math.max(s.u,0)*0.7,D.totalLen()-1),d);const st=Math.max(-1,Math.min(1,wrapA(Math.atan2(a.x-s.x,a.z-s.z)-s.psi)*2.2+(s.speed>4?s.beta*2.5:0)));const v=s.speed*KMH;return{thr:v<kmh-1.5?0.3:0,brk:v>kmh+2?Math.min(0.8,(v-kmh)/12):0,steer:st,analog:true,steerAnalog:true};};
 const viol=()=>D.GRU.v.map(v=>v.k+':'+v.txt);
 const until=(fn,cond,maxT)=>{let t=0;while(D.state()==='run'&&t<maxT){D.runFrame(1/60,fn(D.sim,t));t+=1/60;if(cond&&cond(D.sim,t))break;}return t;};
 const spot=(k,n=0)=>D.GRU.spots.filter(x=>x.k===k)[n];
 // 1) 止まれ: proper full stop (coach policy for the first stop) passes; rolling through at 25 km/h is flagged
 D.startLevel(RL);until(()=>D.coachPolicy(),s=>s.s>140,80);const sp1=spot('stop');R.stopFull={violations:viol(),stopped:sp1.st.stopped,passed:sp1.st.passed,okStop:D.GRU.okN.stop+'/'+D.GRU.okN.stopN,state:D.state()};
 D.startLevel(RL);D.teleport(720,25/KMH);until(s=>lane(s,25),s=>s.s>805,30);const sp2=spot('stop',1);R.stopRolling={violations:viol(),stopped:sp2.st.stopped,minKmhNearLine:null,state:D.state()};
 // a 'stop' that is slow (5 km/h) but never reaches < 1 km/h for 0.5 s is still flagged
 D.startLevel(RL);D.teleport(760,20/KMH);until(s=>{const fb=s.s+D.carCorners()[0];return lane(s,fb<788?Math.max(5,(788-fb)*1.2):5);},s=>s.s>800,40);R.stopCreeping={violations:viol(),stopped:spot('stop',1).st.stopped};
 // 2) 踏切: no alarm (s=1100) - not stopping is flagged, stopping passes; alarm crossing (s=360): coach waits, entering during the alarm is flagged
 D.startLevel(RL);D.teleport(1020,30/KMH);until(s=>lane(s,30),s=>s.s>1115,30);R.railNoStop={violations:viol(),state:D.state()};
 D.startLevel(RL);D.teleport(1020,30/KMH);until(()=>D.coachPolicy(),s=>s.s>1115,60);R.railStop={violations:viol(),stopped:spot('rail',1).st.stopped,state:D.state()};
 D.startLevel(RL);D.teleport(240,30/KMH);let ph=[];const rs=spot('rail');let waitT=0;until(()=>{const f=D.coachPolicy();return f;},(s,t)=>{if(rs.st.ph!=='idle'&&s.speed<0.3)waitT+=1/60;if(!ph.length||ph[ph.length-1].split('@')[0]!==rs.st.ph)ph.push(rs.st.ph+'@'+t.toFixed(1));return s.s>375;},90);
 R.railAlarmCoach={violations:viol(),phases:ph,coachWaitedSec:+waitT.toFixed(1),trainSeen:true,state:D.state()};
 D.startLevel(RL);D.teleport(240,30/KMH);let ended='';until(s=>lane(s,30),s=>s.s>378,40);R.railAlarmIgnore={violations:viol(),state:D.state(),result:D.lastResult()&&D.state()!=='run'?D.lastResult().title:'(still running)'};
 // stopping on the tracks
 D.startLevel(RL);D.teleport(1050,25/KMH);until(s=>{const fb=s.s+D.carCorners()[0];if(fb>1104.5&&fb<1110&&s.s<1106)return{thr:0,brk:1,steer:0,analog:true,steerAnalog:true};return lane(s,fb<1098?15:8);},(s,t)=>t>18,20);R.railStopOnTracks={violations:viol()};
 // 3) right turn: not yielding to oncoming traffic -> flagged and/or collision; coach yields
 D.startLevel(RL);D.teleport(445,30/KMH);until(s=>lane(s,s.s>505?14:30),s=>s.s>545,40);R.rturnNoYield={violations:viol(),state:D.state(),result:D.state()!=='run'&&D.lastResult()?D.lastResult().title:''};
 D.startLevel(RL);D.teleport(445,30/KMH);let waited=0;until(()=>D.coachPolicy(),(s,t)=>{if(s.speed<0.2&&s.s>505)waited+=1/60;return s.s>545;},60);R.rturnYield={violations:viol(),waitedSec:+waited.toFixed(1),ok:D.GRU.okN.rt+'/'+D.GRU.okN.rtN,state:D.state()};
 // 4) left turn with a bicycle at the left rear
 D.startLevel(RL);D.teleport(625,25/KMH);until(s=>lane(s,s.s>670?12:25),s=>s.s>700,40);R.lturnNoCheck={violations:viol(),state:D.state(),result:D.state()!=='run'&&D.lastResult()?D.lastResult().title:''};
 D.startLevel(RL);D.teleport(625,25/KMH);until(()=>D.coachPolicy(),s=>s.s>700,60);R.lturnYield={violations:viol(),ok:D.GRU.okN.lt+'/'+D.GRU.okN.ltN,state:D.state()};
 // 5) keep left: leaving the car park into the right-hand lane; driving on the right on a straight
 D.startLevel(RL);until(s=>lane(s,s.s<30?12:25,s.s>20?-1.5:0),s=>s.s>70,30);R.keepLeftExit={violations:viol(),minD:+D.sim.d.toFixed(2)};
 D.startLevel(RL);until(s=>lane(s,s.s<30?12:25),s=>s.s>70,30);R.keepLeftOk={violations:viol(),d:+D.sim.d.toFixed(2)};
 // 6) speed limit: 10 % over is coached, sustained is a violation
 D.startLevel(RL);D.teleport(560,30/KMH);let sawCoach=false;until(s=>lane(s,40),(s,t)=>{if(/速限 30/.test(D.coachText()))sawCoach=true;return s.s>675;},30);R.speeding={violations:viol(),limit:D.GRU.limit,coach:sawCoach};
 // 7) whole level by the coach: 0 violations
 D.startLevel(RL);const T=until(()=>D.coachPolicy(),null,400);const r=D.lastResult();R.coachFullLevel={state:D.state(),simSec:Math.round(T),violations:viol(),grade:r&&r.grade,title:r&&r.title,stats:r&&r.stats.map(x=>x.join(':')).join(' | ')};
 // 8) routes / free / endless carry the rule events
 R.ruleSpots={};for(const k of['karuizawa','sapporo','free','endless','rules','start','abs','down','cross','under','over','bridge','white']){D.setL(idx(k));R.ruleSpots[k]=D.GRU.spots.map(s=>s.k+'@'+s.s+(s.alarm?'(警報)':'')).join(' ')||'—';}
 D.seed(4242);D.startLevel(idx('endless'));R.endlessSeeded=D.GRU.spots.map(s=>s.k+'@'+s.s).join(' ');
 // AI traffic stops at the free-practice 止まれ
 D.startLevel(idx('free'));D.teleport(520,0);let aiStop=null;const sp=spot('stop');until(()=>({thr:0,brk:1,steer:0,analog:true,steerAnalog:true}),(s,t)=>{for(const c of D.TR.cars){const line=c.dir>0?sp.s:sp.s+12,fr=c.s+c.dir*c.half,gap=(line-fr)*c.dir;if(c.active&&gap>0&&gap<6&&c.v<0.3)aiStop={t:+t.toFixed(1),dir:c.dir,gapToLine:+gap.toFixed(1)};}return aiStop||t>40;},45);
 R.aiTrafficStops=aiStop;
 // gear: waiting at the stop line with the brake held does not slip into R
 D.startLevel(RL);D.teleport(1050,20/KMH);until(s=>{const fb=s.s+D.carCorners()[0];return fb>1097.5?{thr:0,brk:0.8,steer:0,analog:true,steerAnalog:true}:lane(s,15);},(s,t)=>t>22,23);R.noAutoReverseAtStop={gear:D.sim.gear,kmh:+(D.sim.speed*KMH).toFixed(1)};
 return R;});
for(const k in out)console.log(k.padEnd(18),JSON.stringify(out[k]));console.log('errs',errs);await br.close();})();
