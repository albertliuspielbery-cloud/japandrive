// v24.2 碰撞分輕重、卡住馬上提示（使用者回報：輕微的就車損就好，撞到不能倒就直接提示）
// 用法：node tcrash.js（中文 test.html）；TF=en_test.html node tcrash.js（英文：另外檢查提示卡沒有中文）
const {chromium}=require('playwright-core');const fs=require('fs');const env=require('../lib/env');
const res=[];const ok=(id,cond,info)=>{res.push([id,!!cond,info]);console.log((cond?'PASS':'FAIL').padEnd(5),id.padEnd(22),info==null?'':JSON.stringify(info).slice(0,600));};
(async()=>{const br=await chromium.launch({executablePath:env.exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});const errs=[];
const TF=process.env.TF||'test.html',EN=/^en/.test(TF);
const pg=await br.newPage({viewport:{width:900,height:560}});pg.on('pageerror',e=>errs.push(e.message));
await pg.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(env.three,'utf8'),contentType:'application/javascript'}));await pg.route('https://fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));
await pg.goto('file://'+process.cwd()+'/'+TF,{timeout:900000,waitUntil:'domcontentloaded'});await pg.waitForFunction(()=>window.__bootOK&&window.__dojo&&window.__dojo.CRX,null,{timeout:900000});await pg.waitForTimeout(500);
const R=await pg.evaluate(async()=>{const D=window.__dojo,X=D.g22,c=()=>D.sim,idx=k=>D.LEVELS.findIndex(l=>l.key===k),o={};
 const card=()=>{const e=document.getElementById('crStuck');return !!(e&&!e.hidden);};
 const start=k=>{D.manual=true;D.openBrief(idx(k));D.startLevel(idx(k));D.runFrame(1/60,{thr:0,brk:1,steer:0});for(const t of D.TR.cars){t.active=false;t.obj.visible=false;t.wait=1e9;}};
 const run=(sec,inp,stop)=>{let t=0;while(t<sec&&D.state()==='run'){D.runFrame(1/60,typeof inp==='function'?inp():inp);t+=1/60;if(stop&&stop())break;}return +t.toFixed(2);};
 const pend=()=>{const s=D.L()._st;return s&&s.pend?s.pend.reason:null;};
 // 撞牆方向：哪個 dpsi 會往 +d 開
 const towardWall=(s,d)=>{X.placeSim(s,d,3,0.3);D.runFrame(1/60,{thr:0,brk:0,steer:0});const d0=c().d;D.runFrame(1/60,{thr:0,brk:0,steer:0});D.runFrame(1/60,{thr:0,brk:0,steer:0});return c().d>d0?1:-1;};
 // 1 輕擦雪牆（時速 50、角度 7°）：只有擦到，繼續開
 start('free');let sg=towardWall(300,2.5);X.placeSim(300,2.8,50/3.6,sg*0.12);let wall=false;let tw0=null;run(4,{thr:0.25,brk:0,steer:0},()=>{if(c().onWall&&tw0==null){wall=true;tw0=D.stats().t;}return tw0!=null&&D.stats().t-tw0>1.0;});
 o.snowBrush={wall,state:D.state(),pend:pend(),crash:c().crashKind};
 // 2 擦護欄：時速 60、法向約 12.5 km/h（以前 12 就算撞上）→ 繼續；法向 30 km/h → 事故
 start('bridge');let sB=null;for(let s=20;s<D.totalLen()-20;s+=2)if(X.wallAt(s,3.82)){sB=s;break;}
 if(sB!=null){sg=towardWall(sB+8,2.5);X.placeSim(sB+8,3.0,60/3.6,sg*Math.asin(12/60));let rw=false,kind='';run(2.5,{thr:0.2,brk:0,steer:0},()=>{if(c().onWall){rw=true;kind=c().wallKind;}return D.state()!=='run';});
  o.railBrush={sB,rw,kind,state:D.state(),pend:pend(),crash:c().crashKind};
  start('bridge');sg=towardWall(sB+8,2.5);X.placeSim(sB+8,2.6,60/3.6,sg*Math.asin(30/60));run(2.5,{thr:0,brk:0,steer:0},()=>!!pend()||D.state()!=='run');o.railHard={pend:pend(),state:D.state()};}
 // 3 低速輕碰前車（free 車流，時速 6）：凹痕、繼續開、記一次
 start('free');X.placeSim(300,1.5,6/3.6,0);const T0=D.TR.cars[0],ph=D.car().userData.dims.len/2;T0.s=300+ph+T0.half+0.6;T0.d=1.5;T0.v=0;T0.active=true;T0.obj.visible=true;T0.wait=0;
 const imp0=D.impacts();let hit=false;run(2,{thr:0.15,brk:0,steer:0},()=>{if(D.CRX.bumpN)hit=true;return false;});
 o.lightBump={bumpN:D.CRX.bumpN,state:D.state(),pend:pend(),card:card()};
 X.placeSim(320,1.5,0,0);for(const t of D.TR.cars){t.active=false;t.obj.visible=false;}const s1=c().s;run(3,{thr:0.4,brk:0,steer:0});o.lightBump.after=+(c().s-s1).toFixed(1);o.lightBump.state2=D.state();
 // 4 時速 50 撞上停著的車：照舊失敗，結算不拖
 start('free');X.placeSim(300,1.5,50/3.6,0);const T1=D.TR.cars[0];T1.s=330;T1.d=1.5;T1.v=0;T1.active=true;T1.obj.visible=true;T1.wait=0;
 let tHit=null,tm=0;while(tm<6&&D.state()==='run'){D.runFrame(1/60,{thr:0.3,brk:0,steer:0});tm+=1/60;if(tHit==null&&pend())tHit=tm;}
 const lr=D.lastResult();o.hardHit={tHit:tHit&&+tHit.toFixed(2),tEnd:+tm.toFixed(2),wait:tHit!=null?+(tm-tHit).toFixed(2):null,state:D.state(),grade:lr&&lr.grade,title:lr&&lr.title,bumpN:D.CRX.bumpN};
 // 5 卡進雪牆、踩油門：2 秒內出提示卡
 const stuckRun=(k,gearR,thr,lim)=>{start(k);const g=towardWall(300,2.0);X.placeSim(300,3.3,14/3.6,g*0.9);let tStop=null,t=0,tOff=null;
  while(t<(lim||8)&&D.state()==='run'){const sp=c().speed*3.6;if(tStop==null&&sp<2&&t>0.2)tStop=t;if(tStop!=null&&tOff==null&&t-tStop>0.1&&!c().onWall)tOff=t;
   if(gearR&&tStop!=null&&c().gear!=='R'&&sp<1)D.toggleRev();const ts=tStop!=null?t-tStop:-1;D.runFrame(1/60,typeof thr==='function'?thr(ts):{thr:tStop!=null?thr:0,brk:0,steer:0});t+=1/60;}
  return{off:tOff!=null&&tStop!=null?+(tOff-tStop).toFixed(2):null,tStop:tStop&&+tStop.toFixed(2),tCard:+t.toFixed(2),after:tStop!=null?+(t-tStop).toFixed(2):null,state:D.state(),card:card(),pen:+c().wallPen.toFixed(2),kind:D.CRX.kind,gear:c().gear};};
 o.stuckGas=stuckRun('free',false,0.6);
 // 卡片內容、按鈕
 await new Promise(r=>setTimeout(r,60));const el=document.getElementById('crStuck');o.cardTxt=el?el.innerText:'';o.btns=[...el.querySelectorAll('button')].filter(b=>!b.hidden).map(b=>b.id);
 // 6 「回到路上」：放回車道、停住、記一次失誤，之後能往前開
 document.getElementById('crRoad').click();o.road={state:D.state(),card:card(),d:+c().d.toFixed(2),speed:+c().speed.toFixed(2),rescue:D.CRX.rescueN,gear:c().gear,psi:+(c().psi-c().roadH).toFixed(2)};
 const s2=c().s;run(4,{thr:0.4,brk:0,steer:0});o.road.after=+(c().s-s2).toFixed(1);o.road.state2=D.state();o.road.card2=card();
 // 7 [1.3-STUCK] 倒車退得出來（R 檔踩油門）：以前這裡是「倒車也退不出來 → 出卡」，使用者回報卡住出不來後改成要退得出來、不出卡
 //   （只開到停下後 2.4 秒：一直踩著倒車會倒過整條路撞到對面雪牆，那是另一次撞）
 o.stuckRev=stuckRun('free',true,0.8,2.6);
 document.getElementById('crRetry').click();o.retry={state:D.state(),card:card(),rescue:D.CRX.rescueN,t:+D.stats().t.toFixed(2)};
 // 8 卡進雪牆、踩油門 0.4 秒沒動就放開：約 2.5 秒出卡（1.0.1：最近 4 秒踩過油門才累計）
 o.stuckIdle=stuckRun('free',false,ts=>({thr:ts>=0&&ts<0.4?0.6:0,brk:0,steer:0}));
 document.getElementById('crSelf').click();o.self={state:D.state(),card:card()};
 // 8b 1.0.1：貼著雪牆停好、踩煞車 5 秒（或從頭到尾沒踩油門）不出卡
 o.parkBrake=stuckRun('free',false,ts=>({thr:0,brk:ts>=0?1:0,steer:0}),6);
 o.parkIdle=stuckRun('free',false,0,6);
 o.gasThenBrake=stuckRun('free',false,ts=>({thr:ts>=0&&ts<0.4?0.6:0,brk:ts>=0.4?1:0,steer:0}),6);
 // 9 從失誤前重練（基礎關有快照）：卡住前先正常開 8 秒
 start('white');run(8,()=>({thr:c().speed*3.6<25?0.3:0,brk:0,steer:0}));const g9=towardWall(c().s+2,2.0);X.placeSim(c().s+2,3.3,14/3.6,g9*0.9);
 run(6,{thr:0.6,brk:0,steer:0});o.practice={card:card(),btn:!document.getElementById('crPractice').hidden,label:document.getElementById('crPractice').textContent};
 if(card()&&o.practice.btn){document.getElementById('crPractice').click();o.practice.after={state:D.state(),practice:D.guide.practice,card:card(),onWall:c().onWall};}
 // 10 示範模式不出卡
 start('free');D.guide.demo=true;D.guide.endS=1e9;const g10=towardWall(300,2.0);X.placeSim(300,3.3,14/3.6,g10*0.9);run(6,{thr:0.6,brk:0,steer:0});o.demo={card:card(),state:D.state()};D.guide.demo=false;
 // 11 打滑練習場：嵌進雪牆 → 約 2 秒拉回（不出卡）
 start('pad');D.runFrame(1/60,{thr:0,brk:0,steer:0});X.placeSim(355.5,0,0.5,0);const r0=D.L()._st.resetN||0;let t11=0;while(t11<14&&D.state()==='run'&&(D.L()._st.resetN||0)===r0){D.runFrame(1/60,{thr:0.6,brk:0,steer:0});t11+=1/60;}
 o.pad={t:+t11.toFixed(2),reset:(D.L()._st.resetN||0)-r0,card:card(),state:D.state()};
 // 12 無限雪路：卡住直接拖回（不出卡、不算事故）
 start('endless');const g12=towardWall(D.sim.s+20,2.0);X.placeSim(D.sim.s+20,3.3,14/3.6,g12*0.9);let t12=0;while(t12<10&&D.state()==='run'&&!(D.L()._st.wreck>0)){D.runFrame(1/60,{thr:0.6,brk:0,steer:0});t12+=1/60;}
 o.endless={t:+t12.toFixed(2),wreck:D.L()._st.wreck>0,acc:D.L()._st.acc,card:card()};
 // 13 市區（只看重疊的碰撞）：低速輕碰繼續；快的、撞人照舊失敗
 start('city');const p=c();D.gameNpcCrash('追撞前車',{position:{x:p.x+Math.sin(p.psi)*4,z:p.z+Math.cos(p.psi)*4}},1.2);o.city={minor:{state:D.state(),pend:pend(),bumpN:D.CRX.bumpN}};
 D.gameNpcCrash('追撞前車',{position:{x:p.x,z:p.z+4}},6);o.city.fast=pend();
 start('city');D.g19Crash('撞到行人',{position:{x:c().x,z:c().z+2}},1.0);o.city.ped=pend();
 // 14 結算：有輕微擦撞 → A 變 B、講評有說明
 start('free');D.CRX.bumpN=1;D.finish({grade:'A',title:'t',stats:[],lines:['a']});const r14=D.lastResult();o.grade={g:r14.grade,lines:r14.lines};
 // 15 分級
 D.guide.demo=true;o.minorDemo=D.crIsMinor('追撞前車',1.5);D.guide.demo=false;
 o.minorTot={slow:D.crIsMinor('和對向車擦撞',1.0,20/3.6),fast:D.crIsMinor('和對向車擦撞',1.0,45/3.6)};
 o.minor={a:D.crIsMinor('追撞前車',1.5),b:D.crIsMinor('追撞前車',3),c:D.crIsMinor('撞到行人',0.5),d:D.crIsMinor('左轉時撞到自行車',0.5),e:D.crIsMinor('被火車撞上',0.1),f:D.crIsMinor('追撞除雪車',1),rail:+(D.WALL.rail.thr*3.6).toFixed(1)};
 D.openMenu();return o;});
ok('snow-brush-continue',R.snowBrush.wall&&R.snowBrush.state==='run'&&!R.snowBrush.pend&&!R.snowBrush.crash,R.snowBrush);
ok('rail-brush-continue',R.railBrush&&R.railBrush.rw&&R.railBrush.kind==='rail'&&R.railBrush.state==='run'&&!R.railBrush.pend,R.railBrush);
ok('rail-hard-crash',R.railHard&&!!R.railHard.pend||(R.railHard&&R.railHard.state==='result'),R.railHard);
ok('light-bump-continue',R.lightBump.bumpN===1&&R.lightBump.state==='run'&&!R.lightBump.pend&&!R.lightBump.card&&R.lightBump.after>1.5&&R.lightBump.state2==='run',R.lightBump);
ok('hard-hit-fails',R.hardHit.grade==='X'&&R.hardHit.state==='result'&&R.hardHit.wait!=null&&R.hardHit.wait<=1.3&&R.hardHit.bumpN===0,R.hardHit);
ok('stuck-gas-card<2s',R.stuckGas.card&&R.stuckGas.state==='pause'&&R.stuckGas.after!=null&&R.stuckGas.after<=2.0,R.stuckGas);
ok('card-buttons',R.btns.includes('crRoad')&&R.btns.includes('crRetry')&&R.btns.includes('crSelf'),R.btns);
ok('back-on-road',R.road.state==='run'&&!R.road.card&&Math.abs(R.road.d-1.5)<0.05&&R.road.speed===0&&R.road.rescue===1&&R.road.gear==='D'&&Math.abs(R.road.psi)<0.05&&R.road.after>5&&R.road.state2==='run'&&!R.road.card2,R.road);
ok('stuck-reverse-escapes',!R.stuckRev.card&&R.stuckRev.gear==='R'&&R.stuckRev.off!=null&&R.stuckRev.off<=2.0&&R.stuckRev.state==='run',R.stuckRev);
ok('retry',R.retry.state==='run'&&!R.retry.card&&R.retry.rescue===0&&R.retry.t<0.1,R.retry);
ok('stuck-idle-card',R.stuckIdle.card&&R.stuckIdle.after!=null&&R.stuckIdle.after<=3.0,R.stuckIdle);
ok('park-brake-no-card',R.parkBrake.tStop!=null&&!R.parkBrake.card&&R.parkBrake.state==='run'&&R.parkBrake.after>=4.5,R.parkBrake);
ok('park-idle-no-card',R.parkIdle.tStop!=null&&!R.parkIdle.card&&R.parkIdle.state==='run'&&R.parkIdle.after>=4.5,R.parkIdle);
ok('gas-then-brake-no-card',!R.gasThenBrake.card&&R.gasThenBrake.state==='run',R.gasThenBrake);
ok('minor-not-in-demo',R.minorDemo===false,R.minorDemo);
ok('minor-total-speed-cap',R.minorTot.slow===true&&R.minorTot.fast===false,R.minorTot);
ok('self-dismiss',R.self.state==='run'&&!R.self.card,R.self);
ok('practice-from-snap',R.practice.card&&R.practice.btn&&R.practice.after&&R.practice.after.state==='run'&&R.practice.after.practice&&!R.practice.after.onWall,R.practice);
ok('demo-no-card',!R.demo.card&&R.demo.state==='run',R.demo);
ok('pad-pullback',R.pad.reset===1&&R.pad.t<=4.5&&!R.pad.card&&R.pad.state==='run',R.pad);
ok('endless-tow',R.endless.wreck&&R.endless.t<=3&&!R.endless.card&&R.endless.acc===0,R.endless);
ok('city-minor',R.city.minor.state==='run'&&!R.city.minor.pend&&R.city.minor.bumpN===1,R.city.minor);
ok('city-fast-fails',!!R.city.fast,R.city.fast);
ok('city-ped-fails',R.city.ped==='撞到行人',R.city.ped);
ok('grade-cap',R.grade.g==='B'&&R.grade.lines.some(l=>/擦撞|bump/i.test(l)),R.grade);
ok('classify',R.minor.a&&!R.minor.b&&!R.minor.c&&!R.minor.d&&!R.minor.e&&R.minor.f&&R.minor.rail===20,R.minor);
if(EN){const han=/[㐀-鿿]/;const t=R.cardTxt.split('\n').filter(l=>han.test(l));ok('en-card-noHan',t.length===0,{han:t,txt:R.cardTxt.slice(0,300)});}
ok('no-page-errors',errs.length===0,errs.slice(0,5));
const nf=res.filter(r=>!r[1]).length;console.log('SUMMARY',res.length-nf+'/'+res.length,nf?'FAIL':'PASS');await br.close();})().catch(e=>{console.error(e);process.exit(1);});
