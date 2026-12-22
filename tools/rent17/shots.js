// [1.7-RENT] 完成圖：實際遊戲畫面（直拿 390×844 @2x）：櫃台、繞車檢查（新手難度＋陷阱點）、車內確認、加油、還車檢查、結算（完美／漏拍）
// 用法：node tools/rent17/shots.js <輸出資料夾>（之後 python3 tools/rent17/final.py <資料夾> /home/claude/out17/b）
const {chromium}=require('playwright-core');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const O=process.argv[2]||path.join(env.WORK,'rent17shots');fs.mkdirSync(O,{recursive:true});const F=process.env.TF||'test.html';
(async()=>{const br=await chromium.launch({executablePath:env.exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
 const ctx=await br.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});const pg=await ctx.newPage();
 pg.on('pageerror',e=>errs.push(e.message));
 await pg.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(env.three,'utf8'),contentType:'application/javascript'}));await pg.route('https://fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));
 await pg.addInitScript(`try{localStorage.removeItem('jdojo.rent17')}catch(e){}`);
 await pg.goto('file://'+env.WORK+'/'+F,{timeout:240000,waitUntil:'domcontentloaded'});await pg.waitForFunction(()=>window.__dojo&&window.__dojo.r17&&window.__bootOK,null,{timeout:240000});await pg.waitForTimeout(800);
 const shot=async n=>{await pg.screenshot({path:path.join(O,n+'.png')});console.log('shot',n);};
 const ev=(f,a)=>pg.evaluate(f,a);
 const CAR=process.env.CAR||'sienta',SEED=+(process.env.SEED||41);
 // 一趟：skip＝不拍的舊傷 id 前綴（漏拍）
 const rental=async(tag,miss)=>{
  await ev(([c,sd])=>{const D=window.__dojo;D.setCar(c);D.settings.diff='easy';D.r17.seed(sd);D.r17.openBrief(D.r17.idx());},[CAR,SEED]);await pg.waitForTimeout(1400);
  if(tag==='a')await shot('0_brief');
  await ev(()=>document.getElementById('r17Go').click());await pg.waitForTimeout(300);
  await ev(()=>{window.__dojo.r17.r17DeskPick(1);});await pg.waitForTimeout(300);if(tag==='a')await shot('1_desk_wrong');
  await ev(()=>{const r=window.__dojo.r17;r.r17DeskPick(0);r.r17DeskNext();r.r17DeskPick(0);r.r17DeskNext();r.r17DeskPick(1);});await pg.waitForTimeout(300);if(tag==='a')await shot('1_desk_plan');
  await ev(()=>window.__dojo.r17.r17DeskNext());await pg.waitForTimeout(1500);if(tag==='a')await shot('2_walk_start');
  const info=await ev(()=>{const R=window.__dojo.r17.R17;return R.spots.map(s=>({id:s.id,trap:!!s.sp.trap,need:s.sp.need||''}));});console.log(tag,'spots',JSON.stringify(info));
  const aim=async(id,keep)=>ev(([id,keep])=>{const D=window.__dojo,r=D.r17,R=r.R17,C=R.cam,H=R.shape.y1,zc=(R.shape.z0+R.shape.z1)/2;const h=r.r17PL(id);if(!h)return null;const p=h.pl;const n=(r.R17_SPOT.find(x=>x.id===id)||{}).need;
   C.open=null;C.zoom=false;C.focus=p.clone();C.fc=p.clone();C.az=C.azT=/g$/.test(id)?Math.sign(p.x)*Math.PI*0.8:Math.atan2(p.x,p.z-zc)+(keep?0.35:0);C.dist=C.distT=keep?3.4:2.8;
   C.y=C.yT=n==='hi'?H+2.1:(n==='lo'||n==='low'||n==='loGate')?0.42:1.3;if(n==='zoom'){C.zoom=true;C.dist=C.distT=4;}if(n==='door'||n==='gate'){r.r17View('O');C.az=C.azT;C.y=C.yT;C.dist=C.distT;C.fc=C.focus&&C.focus.clone();}return n;},[id,!!keep]);
  const tapSpot=async id=>{await aim(id);await pg.waitForTimeout(700);return ev(id=>{const r=window.__dojo.r17,s=r.R17.spots.find(x=>x.id===id);const q=r.r17Scr(s.mesh.getWorldPosition(new THREE.Vector3()));return r.r17Tap(q.x,q.y);},id);};
  // 先看過幾個部位（讓確認表有 ✓）
  for(const id of['bFL','bFR','mirL','doorL','whFL','whRL'])if(await aim(id)!==null){await pg.waitForTimeout(250);await ev(()=>{for(let k=0;k<7;k++)window.__dojo.r17.r17ViewTick(0.1);});}
  const order=info.filter(s=>!s.trap).concat(info.filter(s=>s.trap));let trapShot=false,skipped=false;
  for(const s of order){if(miss&&s.trap&&!skipped){skipped=true;continue;}const res=await tapSpot(s.id);console.log(tag,'tap',s.id,res);
   if(tag==='a'&&s.trap&&!trapShot&&res==='found'){trapShot=true;await aim(s.id,true);await pg.waitForTimeout(500);await shot('2_walk_trap');}}
  await ev(()=>{const C=window.__dojo.r17.R17.cam;C.open=null;C.zoom=false;C.focus=null;C.az=C.azT=0.75;C.y=C.yT=1.55;C.dist=C.distT=7.2;});await pg.waitForTimeout(1400);if(tag==='a')await shot('2_walk_photos');
  await ev(()=>window.__dojo.r17.r17WalkDone(true));await pg.waitForTimeout(300);
  await ev(()=>{const cv=document.getElementById('r17Pad'),b=cv.getBoundingClientRect();const e=(t,x,y)=>cv.dispatchEvent(new PointerEvent(t,{bubbles:true,clientX:b.left+x,clientY:b.top+y,pointerId:7,pointerType:'touch'}));
   e('pointerdown',30,60);for(let i=1;i<=26;i++)e('pointermove',30+i*10,60+Math.sin(i*0.7)*26);e('pointerup',300,60);});await pg.waitForTimeout(200);if(tag==='a')await shot('3_sign');
  await ev(()=>document.getElementById('r17Signed').click());await pg.waitForTimeout(300);
  await ev(()=>{document.getElementById('r17cFuel').click();document.getElementById('r17cEtc').click();const se=document.getElementById('r17Seat');se.value=65;se.dispatchEvent(new Event('input',{bubbles:true}));document.getElementById('r17StL').click();});await pg.waitForTimeout(500);
  if(tag==='a')await shot('4_cabin');
  await ev(()=>{const mb=document.getElementById('r17Mir'),mr=mb.getBoundingClientRect(),me=(t,x,y)=>mb.dispatchEvent(new PointerEvent(t,{bubbles:true,clientX:mr.left+x,clientY:mr.top+y,pointerId:8,pointerType:'touch'}));me('pointerdown',60,20);me('pointermove',86,2);me('pointerup',86,2);document.getElementById('r17StR').click();});
  await ev(()=>document.getElementById('r17Depart').click());await pg.waitForTimeout(500);
  // 開車：手動模式＋教練開；加油畫面截一張
  let fuelShot=false;
  for(let k=0;k<80;k++){const st=await ev(()=>{const D=window.__dojo,R=D.r17.R17;D.manual=true;let t=0;while(t<6&&D.state()==='run'&&!R.fuelOpen){D.runFrame(1/60,D.coachPolicy());t+=1/60;}return{st:D.state(),fo:R.fuelOpen,s:D.sim.s};});
   if(st.fo){if(tag==='a'&&!fuelShot){fuelShot=true;await ev(()=>{const V=window.__dojo.svc16,c=V.SVC_SC[V.SVC.k];for(let i=0;i<2;i++){V.svcPick(c.steps[i].a);V.svcNext();}V.svcPick(0);});await pg.waitForTimeout(400);await shot('5_fuel');}
    await ev(()=>{const V=window.__dojo.svc16,c=V.SVC_SC[V.SVC.k];while(V.SVC.k&&V.SVC.i<c.steps.length){const S=c.steps[V.SVC.i];if(!V.SVC.answered){if(S.pad){V.svcKey('5');V.svcKey('OK');}else V.svcPick(S.a);}V.svcNext();}const b=document.getElementById('r17FuelGo');if(b)b.click();});await pg.waitForTimeout(200);continue;}
   if(st.st!=='run')break;if(tag==='a'&&k===2){await ev(()=>{window.__dojo.manual=false;});await pg.waitForTimeout(600);await shot('5_drive');}}
  await ev(()=>{window.__dojo.manual=false;});await pg.waitForTimeout(1200);
  await ev(()=>{const b=document.getElementById('r17RtA');if(b)b.click();});if(miss){await pg.waitForFunction(()=>{const K=window.__dojo.r17.R17.chk;return K&&K.steps[K.i]&&K.steps[K.i].spot;},null,{timeout:60000}).catch(()=>{});await pg.waitForTimeout(1100);}else await pg.waitForTimeout(2600);await shot(tag==='a'?'6_check':'6_check_miss');
  await ev(()=>window.__dojo.r17.r17SettleOpen());await pg.waitForTimeout(2600);await shot(tag==='a'?'7_settle':'7_settle_miss');
  await ev(()=>{const s=document.getElementById('r17Sheet');s.scrollTop=s.scrollHeight;});await pg.waitForTimeout(400);await shot(tag==='a'?'7_settle2':'7_settle_miss2');
  console.log(tag,'last',JSON.stringify(await ev(()=>window.__dojo.r17.R17.lastRun)));};
 // DESK=1：只拍補充的三張（第一個補償方案的說明、電動車短卡、輕卡的部位表）
 if(process.env.DESK){await ev(()=>{const D=window.__dojo,r=D.r17;D.setCar('sienta');D.settings.diff='easy';r.seed(41);r.openBrief(r.idx());});await pg.waitForTimeout(1200);await ev(()=>{const r=window.__dojo.r17;document.getElementById('r17Go').click();r.r17DeskPick(0);r.r17DeskNext();r.r17DeskPick(0);r.r17DeskNext();r.r17DeskPick(0);});await pg.waitForTimeout(500);await shot('1_desk_full');
  await ev(()=>{const D=window.__dojo,r=D.r17;D.setCar('ev15');r.openBrief(r.idx());document.getElementById('r17Pick').click();r.r17EvOpen();document.querySelector('#r17Sheet .svc-opt').click();});await pg.waitForTimeout(500);await shot('4_ev_card');
  await ev(()=>{const D=window.__dojo,r=D.r17;D.setCar('keitr');r.seed(12);r.openBrief(r.idx());document.getElementById('r17Pick').click();});await pg.waitForTimeout(1500);await ev(()=>{const C=window.__dojo.r17.R17.cam;C.az=C.azT=2.4;});await pg.waitForTimeout(1500);await shot('2_walk_keitr');
  console.log('errs',errs.slice(0,6));await br.close();return;}
 await rental('a',null);
 if(!process.env.ONE)await rental('b',true);
 console.log('errs',errs.slice(0,6));await br.close();})();
