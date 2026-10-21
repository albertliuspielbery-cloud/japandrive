// v7b: 時段路面 / 除雪車 / 兩條路線 / 判斷力 / 省電
const {chromium}=require('playwright-core');const fs=require('fs');
const exe=require('../lib/env').exe;
(async()=>{const br=await chromium.launch({executablePath:exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const pg=await br.newPage({viewport:{width:1280,height:760}});const errs=[];pg.on('pageerror',e=>errs.push(e.stack.split('\n').slice(0,3).join(' | ')));pg.on('console',m=>{if(m.type()==='error')errs.push('c:'+m.text())});
await pg.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(require('../lib/env').three,'utf8'),contentType:'application/javascript'}));
await pg.route('https://fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));
await pg.goto('file://'+process.cwd()+'/'+(process.env.TF||'test.html'),{timeout:120000});await pg.waitForTimeout(2500);
const out=await pg.evaluate(()=>{const D=window.__dojo;D.manual=true;const R={};const KMH=3.6;const clamp=(x,a,b)=>x<a?a:x>b?b:x;
 const wrapA=a=>{while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a;};
 const idx=k=>D.LEVELS.findIndex(l=>l.key===k);const mu=k=>D.settings.tires==='stud'?({...{}},k):k;
 const SURFmu=k=>{const S={dry:.85,wet:.65,snow:.4,fresh:.3,ice:.15,black:.08,mirror:.065,mixed:.22,slush:.35,hardsnow:.33,thinice:.10,plowed:.42}[k];return S;};
 // 1) time of day → surface
 const probe={free:[[100,'乾燥'],[590,'濕柏油'],[700,'黑冰'],[900,'壓雪'],[1200,'新雪'],[1380,'結冰']],bridge:[[100,'濕路'],[300,'橋面']],karuizawa:[[940,'高速橋面'],[1200,'高速乾路'],[1580,'山路背陰'],[1720,'山路向陽'],[2500,'市區濕路'],[2900,'路口鏡面冰']]};
 R.tod={};const KZ=D.LEVELS[idx('karuizawa')],kz0=KZ.tod;for(const t of['day','dawn','dusk','night']){D.setTod(t);KZ.tod=t;const row={};for(const lk in probe){D.setL(idx(lk));const L=D.L();row[lk]=probe[lk].map(([s,n])=>n+':'+L.surf(s)+'('+SURFmu(L.surf(s))+')').join(' ');}R.tod[t]=row;}KZ.tod=kz0;
 // day identity for the original levels + free + endless
 D.setTod('day');let diffs=0,checked=0;for(let i=0;i<=9;i++){D.setL(i);const L=D.L(),base=L._surf0||L.surf;for(let s=0;s<D.totalLen();s+=1){checked++;if(L.surf(s)!==base(s))diffs++;}}R.dayIdentity={checked,diffs};
 // 2) trucks on the endless road
 {D.seed(4242);D.startLevel(idx('endless'));const s=D.sim;let t=0;
  while(t<8){const v=s.speed*KMH;const a=D.posAt(s.s+10,1.5);D.runFrame(1/60,{thr:v<40?0.4:0,brk:0,steer:clamp(wrapA(Math.atan2(a.x-s.x,a.z-s.z)-s.psi)*2.2,-1,1),analog:true,steerAnalog:true});t+=1/60;}
  const before=D.L().surf(s.s+30);const T=D.gameTruckSpawn('plow',s.s+70);const truckS0=T.s;
  const after=D.L().surf(T.s-30),surfAhead=D.L().surf(T.s+40);let sawWarn=false,sawBlind=false,maxBlind=0,coachSeen=new Set();t=0;
  while(t<20&&T.active){const v=s.speed*KMH,gap=T.s-s.s-6.5;const tgt=gap>14?30:Math.max(0,gap-8)*2;const a=D.posAt(s.s+10,1.5);
   D.runFrame(1/60,{thr:v<tgt?0.3:0,brk:v>tgt+3?0.4:0,steer:clamp(wrapA(Math.atan2(a.x-s.x,a.z-s.z)-s.psi)*2.2,-1,1),analog:true,steerAnalog:true});t+=1/60;
   const c=D.coachText();coachSeen.add(c.slice(0,10));if(/除雪車（旋轉黃燈）/.test(c))sawWarn=true;if(/噴起的雪/.test(c))sawBlind=true;maxBlind=Math.max(maxBlind,D.GT.blind);}
  // pass it in the opposite lane
  let sawPass=false;t=0;while(t<8&&T.active){const v=s.speed*KMH;const a=D.posAt(s.s+10,-1.5);D.runFrame(1/60,{thr:v<35?0.4:0,brk:0,steer:clamp(wrapA(Math.atan2(a.x-s.x,a.z-s.z)-s.psi)*2.2,-1,1),analog:true,steerAnalog:true});t+=1/60;}sawPass=!!T.passWarned;
  R.plow={truckKmh:+(T.v*KMH).toFixed(1),behindSurf:before+'→'+after+' (μ '+SURFmu(before)+'→'+SURFmu(after)+')',aheadSurf:surfAhead,warnCoach:sawWarn,blindCoach:sawBlind,maxBlind:+maxBlind.toFixed(2),passCoach:sawPass};
  // salt truck + crash into it
  const T2=D.gameTruckSpawn('salt',s.s+50);const salt=D.L().surf(T2.s-60);const acc0=D.L()._st.acc;t=0;
  while(t<10&&D.L()._st.acc===acc0){const a=D.posAt(s.s+10,1.5);D.runFrame(1/60,{thr:0.8,brk:0,steer:clamp(wrapA(Math.atan2(a.x-s.x,a.z-s.z)-s.psi)*2.2,-1,1),analog:true,steerAnalog:true});t+=1/60;}
  R.salt={behindSurf:salt,crashAccident:D.L()._st.acc-acc0,why:D.L()._st.accWhy.slice(-1)[0],state:D.state()};}
 // 3) both routes with the coach's driving + following-gap / truck / deer awareness
 const routeDriver=()=>{const s=D.sim,L=D.L(),st=L._st;const f=D.coachPolicy();let lim=99;
  const ld=D.TR.lead;if(ld&&ld.dist<80)lim=Math.min(lim,Math.max(0,(ld.dist-8)/4)*KMH);
  const T=D.GT.truck;if(T&&T.active){const gap=T.s-s.s-6.5;if(gap>0&&gap<120)lim=Math.min(lim,Math.max(0,(gap-25)/3)*KMH);}
  if(st.deer&&st.deer.s-s.s<80&&st.deer.s>s.s)lim=Math.min(lim,Math.max(0,(st.deer.s-s.s-12)/3)*KMH);
  if(s.speed*KMH>lim){f.thr=0;f.brk=Math.max(f.brk,Math.min(1,(s.speed*KMH-lim)/10+0.2));}return f;};
 for(const k of['karuizawa','sapporo']){D.setTod(D.LEVELS[idx(k)].tod);D.startLevel(idx(k));const s=D.sim;let t=0,minD=9,maxD=-9,rail=0,onc=[],zones=[],trucks=0,lastT=null,green=false;
  while(D.state()==='run'&&t<1200){D.runFrame(1/60,routeDriver());t+=1/60;minD=Math.min(minD,s.d);maxD=Math.max(maxD,s.d);if(s.onWall&&s.wallKind==='rail')rail++;
   const z=D.L()._st.zoneI;if(zones[zones.length-1]!==z)zones.push(z);if(D.GT.truck&&D.GT.truck!==lastT){lastT=D.GT.truck;trucks++;}if(D.L()._st.green)green=true;
   if(Math.round(t*60)%600===0)for(const c of D.TR.cars)if(c.active&&c.dir<0&&D.gameHwK(D.L(),c.s)>0.99)onc.push(+c.d.toFixed(2));}
  const r=D.lastResult();R[k]={result:r?r.grade+' '+r.title:D.state()+' s='+s.s.toFixed(0),simSec:Math.round(t),todUsed:D.gameTod(),zonesVisited:zones.join(','),trucksMet:trucks,greenLight:green,dRange:[+minD.toFixed(2),+maxD.toFixed(2)],railContactFrames:rail,
   oncomingDOnHighway:[...new Set(onc)].slice(0,4),stats:r&&r.stats.map(x=>x.join(':')).join(' | ')};}
 D.setTod('day');
 // multi-lane walls
 {D.setL(idx('karuizawa'));R.walls={hw_median:D.wallAt(500,-4.4),hw_left:D.wallAt(500,4.0),hw_passLane:D.wallAt(500,-1.5),town_right:D.wallAt(2600,-4.0),town_left:D.wallAt(2600,4.0)};
  D.startLevel(idx('karuizawa'));const s=D.sim;D.teleport(400,45/KMH);s.d=-1.5;const p=D.posAt(400,-1.5);s.x=p.x;s.z=p.z;s.psi=s.roadH-0.25;let t=0,minD=9,kind='';
  while(t<3&&D.state()==='run'){D.runFrame(1/60,{thr:0,brk:0.3,steer:0,analog:true,steerAnalog:true});t+=1/60;minD=Math.min(minD,s.d);if(s.onWall)kind=s.wallKind;}
  R.medianHit={minD:+minD.toFixed(2),wallKind:kind,state:D.state()};}
 // 4) judgement quiz
 const quiz=pick=>{D.startLevel(idx('judge'));const st=D.state();for(let i=0;i<D.JUDGE_Q.length;i++){D.gameQuizPick(pick(D.JUDGE_Q[i]));D.gameQuizNext();}const r=D.lastResult();return{stateDuringQuiz:st,grade:r.grade,title:r.title};};
 R.quizAllRight=quiz(q=>q.a);R.quizAllWrong=quiz(q=>(q.a+1)%q.o.length);R.quizCount=D.JUDGE_Q.length;
 R.doneCountLabel=document.getElementById('rsTag').textContent;
 // 5) low power
 {const before={pr:D.renderer.getPixelRatio(),flakes:D.QL.flakes,lvl:D.QL.lvl};D.openMenu();document.querySelector('[data-set="lowpower"] [data-v="on"]').click();
  const on={pr:D.renderer.getPixelRatio(),flakes:D.QL.flakes,lvl:D.QL.lvl,setting:D.settings.lowpower};D.QL.apply(0);const tryUp=D.QL.lvl;
  document.querySelector('[data-set="lowpower"] [data-v="off"]').click();R.lowpower={before,on,afterTryUpgrade:tryUp,offSetting:D.settings.lowpower};}
 R.boot=D.GBOOT;R.padPrecompute={done:D.GPAD.done,src:D.GPAD.src};
 return R;});
for(const k in out)console.log(k.padEnd(14),JSON.stringify(out[k]));console.log('errs',errs.slice(0,6));await br.close();})();
