// v23：無限自駕路、日本路況事件、行人與動物、天氣、導航資料、分類震動、行車軌跡、出錯時間點、省電與記憶體
const {chromium}=require('playwright-core');const fs=require('fs');
const exe=require('../lib/env').exe;
const route=async pg=>{await pg.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(require('../lib/env').three,'utf8'),contentType:'application/javascript'}));await pg.route('https://fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));};
const TF=process.env.TF||'test.html';const only=process.argv.slice(2);const want=n=>!only.length||only.includes(n);
const res=[];const ok=(id,cond,info)=>{res.push([id,!!cond,info]);console.log((cond?'PASS':'FAIL').padEnd(5),id.padEnd(20),info==null?'':JSON.stringify(info).slice(0,700));};
// 頁面裡共用的工具（每段 evaluate 都先放進去）
const LIB=`const D=window.__dojo,X=D.g23,wait=t=>new Promise(r=>setTimeout(r,t));D.manual=true;
const idx=k=>D.LEVELS.findIndex(l=>l.key===k);
const w=a=>{while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a;};
const steerTo=(d,look)=>{const c=D.sim,a=D.posAt(c.s+(look||8),d);return Math.max(-1,Math.min(1,w(Math.atan2(a.x-c.x,a.z-c.z)-c.psi)*2));};
function noTraffic(){for(const t of D.TR.cars){t.active=false;t.obj.visible=false;t.wait=1e9;}}
function sum(seed,tod){D.settings.season='other';D.settings.tires='summer';D.settings.tod=tod||'day';D.setTod(tod||'day');D.seed(seed);D.openBrief(idx('endless'));D.startLevel(idx('endless'));return D.LEVELS[idx('endless')];}
function evOf(k,f){return X.ev().find(e=>e.k===k&&(!f||f(e)));}
function place(s,d,kmh){X.placeSim(s,d==null?1.5:d,(kmh||0)/3.6);}
function runCoach(until,T,cb){let t=0;while(D.state()==='run'&&t<(T||60)){const f=D.coachPolicy();if(cb)cb(f,t);D.runFrame(1/60,f);t+=1/60;if(until&&until(t))break;}return t;}
function runFix(kmh,d,until,T,cb){let t=0;while(D.state()==='run'&&t<(T||60)){const c=D.sim;const f={thr:c.speed*3.6<kmh?0.6:0,brk:c.speed*3.6>kmh+3?0.3:0,steer:steerTo(d==null?1.5:d)};if(cb)cb(f,t);D.runFrame(1/60,f);t+=1/60;if(until&&until(t))break;}return t;}
const viol=()=>D.GRU.v.map(v=>v.k);const acc=()=>{const L=D.LEVELS[idx('endless')];return L._st?L._st.acc:0;};`;
(async()=>{const br=await chromium.launch({executablePath:exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required','--enable-precise-memory-info']});const errs=[];
const pg=await br.newPage({viewport:{width:900,height:560}});pg.on('pageerror',e=>errs.push(e.message));await route(pg);
await pg.goto('file://'+process.cwd()+'/'+TF,{timeout:900000,waitUntil:'domcontentloaded'});await pg.waitForFunction(()=>window.__bootOK&&window.__dojo&&window.__dojo.g23,null,{timeout:900000});await pg.waitForTimeout(500);
const E=async body=>pg.evaluate('(async()=>{'+LIB+body+'})()');
// ================= 1. 無限自駕路 =================
if(want('summer')){const r=await E(`const o={};
 D.settings.season='winter';o.wName=D.LEVELS[idx('endless')].name;o.wTag=D.LEVELS[idx('endless')].tag;D.settings.season='other';o.sName=D.LEVELS[idx('endless')].name;o.sTag=D.LEVELS[idx('endless')].tag;
 const kinds={},surfs=new Set(),minR=[],tun=[],rails=[];for(let sd=1;sd<=40;sd++){const r=X.genSummer23(sd);for(const e of r.ev23)kinds[e.k]=(kinds[e.k]||0)+1;for(let s=0;s<r.total;s+=5)surfs.add(r.surf(s));
  minR.push(Math.min(...r.segs.filter(g=>g.r).map(g=>Math.abs(g.r))));if(r.tunnel)tun.push(r.tunnel.s1-r.tunnel.s0);rails.push(r.rules23.filter(q=>q.k==='rail').length);
  if(r.rules23.some(q=>q.k==='rail'&&q.s<200))o.railEarly=true;}
 o.kinds=kinds;o.surfs=[...surfs];o.minR=Math.min(...minR);o.tunN=tun.length;o.rails=rails.reduce((a,b)=>a+b,0);
 const L=sum(20,'day');o.run={name:L.name,summer:L._sum23,season:L.season,ev:X.ev().length,lights:!!L.g19hl,rain:!!L.rainAt,wall:X.wallAt(500,4.2)};
 o.edgeSurf=X.surfAt(500,4.5);
 // 冬季還是無限雪路：雪路面、鹿
 D.settings.season='winter';D.settings.tires='stud';D.seed(7);D.openBrief(idx('endless'));D.startLevel(idx('endless'));const W=D.LEVELS[idx('endless')];const ws=new Set();for(let s=0;s<W.route.total;s+=5)ws.add(W.route.surf(s));
 const wk={};for(let sd=1;sd<=12;sd++){W.regen(sd);for(const e of W.ev23src)wk[e.k]=(wk[e.k]||0)+1;}o.winter={name:W.name,summer:W._sum23,snow:ws.has('snow'),deer:W.route.deerS.length,ev:wk};
 // 夏季：教練開一段（含平交道）
 const L2=sum(20,'day');const rail=L2.rules.find(q=>q.k==='rail');place(rail.s-150,1.5,40);noTraffic();let minK=99;runCoach(()=>D.sim.s>rail.s+20,60,()=>{if(D.sim.s>rail.s-8&&D.sim.s<rail.s)minK=Math.min(minK,D.sim.speed*3.6);});
 o.rail={minK:+minK.toFixed(1),viol:viol(),acc:acc(),past:D.sim.s>rail.s+20};
 // 評分格式一樣，標題換成無限自駕路
 D.LEVELS[idx('endless')]._st.odo=3500;const ev=D.LEVELS[idx('endless')].evaluate(Object.assign({},D.LEVELS[idx('endless')]._st,{odo:3500,acc:0,t:300}));o.grade=ev.grade;o.title=ev.title;D.openMenu();return o;`);
 ok('summer-name',r.sName==='無限自駕路'&&/無限自駕路/.test(r.sTag)&&r.wName==='無限雪路'&&/無限雪路/.test(r.wTag),{s:r.sName,w:r.wName,tag:r.sTag});
 ok('summer-route',['signal','xwalk','child','darkped','animal','narrow','tunnel','amb'].every(k=>r.kinds[k]>0)&&r.surfs.every(k=>k==='dry'||k==='wet')&&r.surfs.length===2&&r.minR<90&&r.tunN>10&&r.rails>40&&!r.railEarly,r);
 ok('summer-run',r.run.summer&&r.run.season==='summer'&&r.run.ev>5&&r.run.lights&&r.run.rain&&r.edgeSurf!=='fresh'&&r.winter.snow&&!r.winter.summer&&r.winter.name==='無限雪路'&&r.winter.ev.amb>=9&&r.winter.ev.animal>=9,{run:r.run,edge:r.edgeSurf,w:r.winter});
 ok('summer-rail',r.rail.minK<1&&r.rail.past&&!r.rail.viol.length&&r.rail.acc===0,r.rail);
 ok('summer-grade',r.grade==='A'&&r.title==='無限自駕路成績',{g:r.grade,t:r.title});}
// ================= 2. 日本特有路況：窄路待避所、上坡優先、隧道、救護車、號誌 =================
if(want('jp')){const r=await E(`const o={};const find=f=>{for(let sd=1;sd<300;sd++){const g=X.genSummer23(sd);if(f(g))return sd;}return null;};
 const sDown=find(g=>g.ev23.some(e=>e.k==='narrow'&&!e.up)),sUp=find(g=>g.ev23.some(e=>e.k==='narrow'&&e.up)),sTun=find(g=>g.tunnel),sAmb=find(g=>g.ev23.some(e=>e.k==='amb')),sSig=find(g=>g.ev23.some(e=>e.k==='signal'&&e.ph0<0.55));
 const narrow=(seed,bad)=>{sum(seed);const e=evOf('narrow');place(e.s0-100,1.5,30);noTraffic();let minGap=99,inBay=0;
  const f0=t=>D.sim.s>e.s1+20||D.state()!=='run';if(bad)runFix(25,0.3,f0,90);else runCoach(f0,120,()=>{if(D.sim.d>1.9&&D.sim.speed<0.3)inBay++;});
  return{up:e.up,viol:viol(),acc:acc(),inBay,ok:X.stats().narrowOk,past:D.sim.s>e.s1+20,cars:e.ph};};
 o.down=narrow(sDown,false);o.downBad=narrow(sDown,true);o.up=narrow(sUp,false);
 // 隧道：教練開燈、減速；不開燈 → 違規
 const tun=(bad)=>{sum(sTun);const e=evOf('tunnel');place(e.s0-200,1.5,50);noTraffic();if(bad)runFix(50,1.5,()=>D.sim.s>e.s1+40,60);else runCoach(()=>D.sim.s>e.s1+40,90);
  const S=X.stats();return{viol:viol(),inK:S.tunIn,lights:S.tunLights,outK:S.tunOut,ok:S.ok.tunnel||0,hl:D.G19.hl};};
 o.tun=tun(false);o.tunBad=tun(true);
 // 救護車：教練靠左停；照開 → 違規
 const amb=(bad)=>{sum(sAmb);const e=evOf('amb');place(e.s-60,1.5,40);noTraffic();let maxD=0,minK=99,saw=false,heard=0;
  const done=()=>e.ph==='done'||D.state()!=='run';const cb=()=>{if(e.ph==='come'&&e.as>D.sim.s-8&&e.as<D.sim.s+8){maxD=Math.max(maxD,D.sim.d);minK=Math.min(minK,D.sim.speed*3.6);}if(e.ph==='come')saw=true;if(e.heard)heard++;};
  if(bad)runFix(40,1.5,done,60,cb);else runCoach(done,90,cb);const S=X.stats();return{viol:viol(),ok:S.ambOk,kmh:S.ambKmh,maxD:+maxD.toFixed(2),minK:+minK.toFixed(1),saw,heard:heard>0,acc:acc()};};
 o.amb=amb(false);o.ambBad=amb(true);
 // 號誌：教練紅燈停；闖紅燈 → 違規
 const sig=(bad)=>{sum(sSig);const e=evOf('signal',q=>q.ph0<0.55);place(e.s-160,1.5,40);noTraffic();let stopK=99,phs=new Set();
  const until=()=>D.sim.s>e.s+15||D.state()!=='run';const cb=()=>{phs.add(e.ph);if(D.sim.s>e.s-12&&D.sim.s<e.s)stopK=Math.min(stopK,D.sim.speed*3.6);};
  if(bad)runFix(40,1.5,until,60,cb);else runCoach(until,90,cb);return{viol:viol(),phs:[...phs],stopK:+stopK.toFixed(1),lamp:e.lamps&&e.lamps.map(m=>m.material.color.getHexString())};};
 o.sig=sig(false);o.sigBad=sig(true);D.openMenu();return o;`);
 ok('narrow-yield',!r.down.up&&r.down.inBay>30&&r.down.ok===true&&!r.down.viol.length&&r.down.acc===0&&r.down.past,r.down);
 ok('narrow-noYield',r.downBad.viol.includes('yield23'),r.downBad);
 ok('narrow-uphill',r.up.up&&r.up.ok===true&&!r.up.viol.length&&r.up.acc===0&&r.up.past&&r.up.inBay===0,r.up);
 ok('tunnel',r.tun.lights===true&&r.tun.inK<=55&&r.tun.ok===1&&!r.tun.viol.length&&r.tunBad.viol.includes('tunnel23')&&r.tunBad.lights===false,{c:r.tun,b:r.tunBad});
 ok('ambulance',r.amb.saw&&r.amb.heard&&r.amb.ok===true&&r.amb.maxD>=1.75&&r.amb.minK<=12&&!r.amb.viol.length&&r.amb.acc===0&&r.ambBad.viol.includes('amb23')&&r.ambBad.ok===false,{c:r.amb,b:r.ambBad});
 ok('signal',r.sig.phs.includes(2)&&r.sig.stopK<1&&!r.sig.viol.length&&(r.sigBad.viol.includes('sig23')||r.sigBad.viol.includes('sig23y')),{c:r.sig,b:r.sigBad});}
// ================= 3. 行人與動物 =================
if(want('ped')){const r=await E(`const o={};const find=f=>{for(let sd=1;sd<300;sd++){const g=X.genSummer23(sd);if(f(g))return sd;}return null;};
 const sX=find(g=>g.ev23.some(e=>e.k==='xwalk')),sC=find(g=>g.ev23.some(e=>e.k==='child')),sDk=find(g=>g.ev23.some(e=>e.k==='darkped'));
 const xw=(bad)=>{sum(sX);const e=evOf('xwalk');place(e.s-120,1.5,40);noTraffic();let stopK=99,pedOn=0;const u=()=>D.sim.s>e.s+15||D.state()!=='run';
  const cb=()=>{if(D.sim.s>e.s-12&&D.sim.s<e.s)stopK=Math.min(stopK,D.sim.speed*3.6);if(e.pid!=null)pedOn++;};if(bad)runFix(40,1.5,u,40,cb);else runCoach(u,60,cb);
  return{viol:viol(),acc:acc(),stopK:+stopK.toFixed(1),pedOn,ok:X.stats().ok.xw||0};};
 o.xw=xw(false);o.xwBad=xw(true);
 const ch=(kmh)=>{sum(sC);const e=evOf('child');place(e.s-150,1.5,kmh||40);noTraffic();const u=()=>D.sim.s>e.s+20||D.state()!=='run';let seen=false;const cb=()=>{if(e.pid!=null)seen=true;};
  if(kmh)runFix(kmh,1.5,u,40,cb);else runCoach(u,60,cb);const S=X.stats();return{seen,childKmh:S.childKmh,hit:S.childHit,acc:acc(),ok:S.ok.child||0,park:!!X.pool().park};};
 o.ch=ch(0);o.chFast=ch(55);
 const dk=(bad)=>{sum(sDk,'night');const e=evOf('darkped');place(e.s-170,1.5,40);noTraffic();const u=()=>(e.done)||D.state()!=='run';if(bad)runFix(50,1.5,u,40);else runCoach(u,80);
  const S=X.stats();return{gap:S.darkGap,kmh:S.darkKmh,viol:viol(),acc:acc(),tod:D.gameTod()};};
 o.dk=dk(false);o.dkBad=dk(true);
 // 白天不出現
 {sum(sDk,'day');const e=evOf('darkped');place(e.s-100,1.5,40);noTraffic();runFix(40,1.5,()=>D.sim.s>e.s+40,30);o.dkDay=e.pid==null&&!e.done;}
 // 每種動物：放一個事件在玩家前面
 const ani=(type,kmh)=>{sum(sX);noTraffic();const base=X.ev().filter(e=>e.k!=='animal');const s0=600;const e={k:'animal',s:s0,type};X.ev().length=0;X.ev().push(e);place(s0-200,1.5,kmh||40);
  let maxAbsD=0,minAbsD=99,stood=0,speedAtStop=null,ph=new Set();const u=()=>(e.ph==='gone'&&D.sim.s>s0+5)||D.sim.s>s0+60||D.state()!=='run';
  const cb=()=>{if(e.id!=null){maxAbsD=Math.max(maxAbsD,Math.abs(e.d));minAbsD=Math.min(minAbsD,Math.abs(e.d));if(e.ph==='stand')stood++;}ph.add(e.ph);};
  if(kmh)runFix(kmh,1.5,u,60,cb);else runCoach(u,90,cb);const S=X.stats();return{type,ph:[...ph],hit:S.aniHit.slice(),viol:viol(),acc:acc(),stood,minAbsD:+minAbsD.toFixed(2),past:D.sim.s>s0,stopT:+(e.stopT||0).toFixed(1)};};
 o.ani={};for(const t of X.G23_ANI?Object.keys(X.G23_ANI):[])o.ani[t]=ani(t);
 o.aniBadBig=ani('boar',60);o.aniBadSmall=ani('chicken',50);
 // 介面：spawn／update／remove／list，沒有視覺模型時用簡單形狀；有 __v23vis 時用它的模型與動畫
 const V0=window.__v23vis;const id=window.__v23ped.spawn('child',{x:1,y:0,z:2,h:0.5,anim:'walk'});const l1=window.__v23ped.list();const e1=X.G23.ents.get(id);o.api={fb:V0?!e1.obj.userData.g23fb:!!e1.obj.userData.g23fb,visBlock:!!V0,list:l1.length,upd:window.__v23ped.update(id,{x:5,anim:'run'}),x:e1.obj.position.x,rm:window.__v23ped.remove(id),after:window.__v23ped.list().length};
 let anim=null;window.__v23vis={makePed:V0&&V0.makePed,makeAnimal:t=>{const g=new window.THREE.Group();g.userData.custom=t;return g;},animate:(ob,a)=>{anim=a;}};
 const id2=window.__v23animal.spawn('serow',{x:0,y:0,z:0,h:0,anim:'idle'});const e2=X.G23.ents.get(id2);window.__v23animal.update(id2,{anim:'walk',dt:0.1});o.vis={custom:e2.obj.userData.custom,anim,types:window.__v23animal.types.length};window.__v23animal.remove(id2);if(V0)window.__v23vis=V0;else delete window.__v23vis;
 // 動物注意標誌、地區
 o.signs=['deer','fox','monkey','boar','serow','tanuki','cat','chicken'].map(t=>!!X.signTex('a23_'+t)&&X.signTex('a23_'+t)!==X.signTex('a23_deer')||t==='deer');
 o.region={biei:X.g23RegionOf(D.LEVELS[idx('biei')]),gifu:X.g23RegionOf(D.LEVELS[idx('gifu')]),okinawa:X.g23RegionOf(D.LEVELS[idx('okinawa')]),kyushu:X.g23RegionOf(D.LEVELS[idx('kyushu')])};
 D.settings.jp23='on';const evB=X.g23EvFor(D.LEVELS[idx('biei')]),evO=X.g23EvFor(D.LEVELS[idx('okinawa')]);D.settings.jp23='off';const evOff=X.g23EvFor(D.LEVELS[idx('biei')]);
 o.routes={biei:evB.map(e=>e.k+(e.type?':'+e.type:'')),okinawa:evO.map(e=>e.k+(e.type?':'+e.type:'')),off:evOff.length,sign:(D.LEVELS[idx('biei')].signs||[]).some(s=>/^a23_/.test(s.sym))};
 D.openMenu();return o;`);
 ok('xwalk',r.xw.stopK<12&&r.xw.pedOn>0&&!r.xw.viol.length&&r.xw.acc===0&&r.xw.ok===1&&r.xwBad.viol.includes('xwalk23'),{c:r.xw,b:r.xwBad});
 ok('child',r.ch.seen&&r.ch.childKmh<=30&&r.ch.hit===0&&r.ch.acc===0&&r.ch.ok===1&&r.chFast.childKmh>45&&(r.chFast.hit>0||r.chFast.acc>0),{c:r.ch,f:r.chFast});
 ok('darkPed',r.dk.tod==='night'&&r.dk.gap>=0.9&&r.dk.kmh<=32&&!r.dk.viol.length&&r.dk.acc===0&&(r.dkBad.viol.includes('dark23')||r.dkBad.acc>0)&&r.dkDay,{c:r.dk,b:r.dkBad,day:r.dkDay});
 const A=r.ani;ok('animals',Object.values(A).every(a=>a.hit.length===0&&a.acc===0&&a.past)&&A.serow.stood>0&&A.serow.stopT>=1.5&&A.monkey.stood>0&&A.deer.minAbsD<0.9&&A.chicken.stood>0,A);
 ok('animalHit',r.aniBadBig.acc>0&&r.aniBadBig.hit.includes('boar')&&r.aniBadSmall.viol.includes('animal23')&&r.aniBadSmall.acc===0,{big:r.aniBadBig,small:r.aniBadSmall});
 ok('pedAnimalAPI',r.api.fb&&r.api.list===1&&r.api.upd&&r.api.x===5&&r.api.rm&&r.api.after===0&&r.vis.custom==='serow'&&r.vis.anim==='walk'&&r.vis.types===8,{api:r.api,vis:r.vis});
 ok('animalSigns',r.signs.every(Boolean)&&r.region.biei==='hokkaido'&&r.region.gifu==='chubu'&&r.region.okinawa==='okinawa'&&r.routes.biei.some(x=>/animal:(deer|fox)/.test(x))&&r.routes.okinawa.some(x=>/animal:(cat|chicken)/.test(x))&&r.routes.off===0&&r.routes.sign,{signs:r.signs,region:r.region,routes:r.routes});}
// ================= 4. 天氣：霧、夕陽、颱風 =================
if(want('weather')){const r=await E(`const o={};const find=f=>{for(let sd=1;sd<400;sd++){const g=X.genSummer23(sd);if(f(g))return sd;}return null;};
 const sF=find(g=>g.fogZones.length&&g.fogZones[0].s1-g.fogZones[0].s0>300),sT=find(g=>g.typhoon&&g.typhoon.s1-g.typhoon.s0>500);
 const fog=(bad)=>{const L=sum(sF);const z=L.route.fogZones[0];place(z.s0-150,1.5,40);noTraffic();let minVis=999,safe=null;const cb=()=>{minVis=Math.min(minVis,X.G23W.vis);if(X.G23W.safeKmh!=null)safe=X.G23W.safeKmh;};
  const u=()=>D.sim.s>z.s0+(z.s1-z.s0)*0.6||D.state()!=='run';if(bad)runFix(60,1.5,u,60,cb);else runCoach(u,120,cb);const S=X.stats();return{minVis,safe,over:+S.fogOverT.toFixed(1),max:S.fogMaxKmh,acc:acc()};};
 o.fog=fog(false);o.fogBad=fog(true);
 // 夕陽：傍晚、車頭朝太陽
 const glare=(bad)=>{const L=sum(sF,'dusk');noTraffic();const sd=X.sunDir();let best=null,bc=-2;for(let s=200;s<L.route.total-300;s+=10){const h=D.posAt(s,0).h,cs=(Math.sin(h)*sd.x+Math.cos(h)*sd.z)/Math.hypot(sd.x,sd.z);if(cs>bc){bc=cs;best=s;}}
  place(best-60,1.5,45);let mx=0;const u=()=>D.sim.s>best+60||D.state()!=='run';const cb=()=>{mx=Math.max(mx,X.G23W.glare);};if(bad)runFix(60,1.5,u,30,cb);else runCoach(u,60,cb);
  const S=X.stats();return{tod:D.gameTod(),sunY:+sd.y.toFixed(2),cos:+bc.toFixed(3),mx:+mx.toFixed(2),glareT:+S.glareT.toFixed(1),kmh:S.glareKmh,said:/夕陽/.test(D.guide.say+document.getElementById('coach').textContent)||S.glareT>0};};
 o.gl=glare(false);o.glBad=glare(true);
 const typ=(bad)=>{const L=sum(sT);const z=L.route.typhoon;place(z.s0-120,1.5,bad?80:45);noTraffic();let aqua=false,wip=null,wOn=false,rain=0;
  const u=()=>D.sim.s>z.s0+250||D.state()!=='run';const cb=()=>{if(X.surfAt(D.sim.s,1.5)==='aqua')aqua=true;if(X.G23W.typhoon){wip=X.G23W.wipers;wOn=wOn||X.VCK().wOn;rain=Math.max(rain,X.G23W.rain);}};
  if(bad)runFix(85,1.5,u,40,cb);else runCoach(u,90,cb);const S=X.stats();return{hydro:S.hydro,typMax:S.typMax,aqua,wip,wOn,rain,acc:acc()};};
 o.ty=typ(false);o.tyBad=typ(true);
 // 結果頁講評
 const res={grade:'A',title:'t',stats:[],lines:[]};D.finish(res);o.lines=(D.lastResult()||{}).lines||[];D.openMenu();return o;`);
 ok('fog',r.fog.minVis<80&&r.fog.safe>0&&r.fog.over<1&&r.fog.acc===0&&r.fogBad.over>2&&r.fogBad.max>=55,{c:r.fog,b:r.fogBad});
 ok('glare',r.gl.tod==='dusk'&&r.gl.cos>0.9&&r.gl.mx>0.35&&r.gl.glareT>0&&r.gl.kmh<=45&&r.glBad.kmh>=55,{c:r.gl,b:r.glBad});
 ok('typhoon',r.ty.hydro===0&&r.ty.typMax<=60&&r.ty.acc===0&&r.ty.wip==='max'&&r.ty.wOn&&r.ty.rain>0.9&&r.tyBad.hydro>0&&r.tyBad.aqua,{c:r.ty,b:r.tyBad});
 ok('weatherLines',r.lines.some(l=>/水漂/.test(l)),r.lines);}
// ================= 5. 導航資料 =================
if(want('nav')){const r=await E(`const o={};D.settings.season='winter';D.settings.tires='stud';D.openBrief(idx('biei'));D.startLevel(idx('biei'));noTraffic();
 const R=window.__v23nav.info(),RP=window.__v23nav.route();o.route={level:R.level,n:RP.length,arr:Array.isArray(RP[0]),len:R.len,turns:R.turns.length,kinds:[...new Set(R.turns.map(t=>t.kind))],first:R.turns[0]};
 const n0=window.__v23nav.now();runCoach(null,4);const n1=window.__v23nav.now();o.now0=n0;o.now1=n1;
 // 下一個轉彎的距離會隨著前進變短；過了就換下一個
 const t=R.turns.find(q=>q.s>D.sim.s+30);X.placeSim(t.s-25,1.5,0);D.runFrame(1/60,{thr:0,brk:1,steer:0});const a=window.__v23nav.now();X.placeSim(t.s+5,1.5,0);D.runFrame(1/60,{thr:0,brk:1,steer:0});const b=window.__v23nav.now();o.cross={t:t.s,a:a.next,b:b.next};
 const L=sum(3);const e=window.__v23nav.now();o.endless={odo:e.odo,endless:e.endless,next:e.next,turns:window.__v23nav.info().turns.map(q=>q.kind).filter((v,i,A)=>A.indexOf(v)===i)};D.openMenu();return o;`);
 ok('nav-route',r.route.level==='biei'&&r.route.n>100&&r.route.arr&&r.route.turns>3&&r.route.first&&typeof r.route.first.s==='number',r.route);
 ok('nav-now',r.now0.next&&r.now1.next&&r.now1.s>r.now0.s&&(r.now1.next.dist<r.now0.next.dist||r.now1.next.txt!==r.now0.next.txt)&&['left','right','straight'].includes(r.now1.next.dir)&&typeof r.now1.x==='number'&&r.now1.remain>0&&Math.abs(r.cross.a.dist-25)<3&&r.cross.b.dist!==r.cross.a.dist,{n0:r.now0,n1:r.now1,cross:r.cross});
 ok('nav-endless',r.endless.endless&&r.endless.odo>=0&&r.endless.turns.length>=3,r.endless);}
// ================= 6. 分類震動、行車軌跡、出錯時間點 =================
if(want('ui')){const r=await E(`const o={};D.settings.haptics='on';const vib=[];const nv=navigator.vibrate;Object.defineProperty(navigator,'vibrate',{value:p=>{vib.push(p);return true;},configurable:true});
 const G=X.GH23;const c0={abs:G.abs,slip:G.slip,rumble:G.rumble};
 // ABS：雪地全力煞車；打滑：雪地急打方向盤；震動線：壓著外側線開
 D.settings.season='winter';D.settings.tires='stud';D.seed(5);D.openBrief(idx('endless'));D.startLevel(idx('endless'));noTraffic();X.placeSim(300,1.5,50/3.6);let t=0;while(t<2.5){D.runFrame(1/60,{thr:0,brk:1,steer:0});t+=1/60;}
 X.placeSim(300,1.5,45/3.6);t=0;while(t<2){D.runFrame(1/60,{thr:0.8,brk:0,steer:t<1?1:-1});t+=1/60;}
 X.placeSim(300,3.0,40/3.6);t=0;while(t<3){D.runFrame(1/60,{thr:0.3,brk:0,steer:steerTo(3.0)});t+=1/60;}
 o.hap={abs:G.abs-c0.abs,slip:G.slip-c0.slip,rumble:G.rumble-c0.rumble,via:G.via,vib:vib.length};
 o.cap={calls:[],via:G.via};
 D.settings.haptics='off';o.offOk=X.g23Haptic('abs')===false;D.settings.haptics='on';
 // 行車軌跡：號誌路口闖紅燈、彎道太快、平交道前急煞
 const find=f=>{for(let sd=1;sd<300;sd++){const g=X.genSummer23(sd);if(f(g))return sd;}return null;};const sS=find(g=>g.ev23.some(e=>e.k==='signal'&&e.ph0<0.55));
 const L=sum(sS);noTraffic();const e=evOf('signal',q=>q.ph0<0.55);place(e.s-160,1.5,40);runFix(40,1.5,()=>D.sim.s>e.s+30,40);place(e.s+150,1.5,70);runFix(70,1.5,()=>D.sim.s>e.s+400,20);
 // 急煞（太晚煞車）
 const rail=L.rules.find(q=>q.k==='rail'&&q.s>e.s+200)||L.rules.find(q=>q.k==='rail');place(rail.s-60,1.5,55);runFix(55,1.5,()=>D.sim.s>rail.s-25,20);t=0;while(t<3&&D.state()==='run'){D.runFrame(1/60,{thr:0,brk:1,steer:steerTo(1.5)});t+=1/60;}
 const T=window.__v23trace;const s0=T.samples[0];o.trace={n:T.samples.length,keys:s0?Object.keys(s0):[],spots:T.spots.map(q=>q.kind+':'+q.over),sum:T.summary(),ev:T.events.map(q=>q.k).slice(0,8),level:T.level};
 const M=window.__v23mistakes;o.mist={list:M.list.map(m=>m.kind+':'+m.txt+':'+m.canSeek).slice(0,6)};const i=M.list.findIndex(m=>m.canSeek);o.mist.jump=M.jump(i);o.mist.state=D.state();D.gameRepClose&&D.gameRepClose();
 // 給 UI／視覺區塊的資料形狀
 const T2=window.__v23trace,M2=window.__v23mistakes,H2=window.__v23haptics,W2=window.__v23weather;const p0=T2.pts[0];
 o.shape={key:T2.key,ptKeys:p0?Object.keys(p0):[],arr:Array.isArray(M2),mk:[...new Set(M2.map(m=>m.kind))],sev:M2.every(m=>m.sev>=1&&m.sev<=3&&m.key===T2.key&&typeof m.t==='number'),
  cats:H2.cats.map(c=>c.k),w:{fog:typeof W2.fog,vis:typeof W2.vis,typhoon:typeof W2.typhoon,rain:typeof W2.rain,glare:typeof W2.glare},power:typeof window.__v23power.on,grMax:D.g23.grMax()};
 H2.set('abs',false);const vn=vib.length;o.shape.absOff=X.haptic('abs')===false&&vib.length===vn;H2.set('abs',true);o.shape.absOn=X.haptic('abs')!==false;o.shape.test=H2.test('rumble')!==false;
 Object.defineProperty(navigator,'vibrate',{value:nv,configurable:true});D.openMenu();return o;`);
 ok('apiShapes',r.shape.key==='endless'&&['t','s','x','z','v','ref','d'].every(k=>r.shape.ptKeys.includes(k))&&r.shape.arr&&r.shape.mk.includes('rule')&&r.shape.mk.includes('speed')&&r.shape.sev&&r.shape.cats.join()==='abs,slip,rumble,alert'&&r.shape.w.fog!=='undefined'&&r.shape.w.typhoon==='boolean'&&r.shape.power==='boolean'&&r.shape.absOff&&r.shape.absOn&&r.shape.test&&r.shape.grMax===1350,r.shape);
 ok('haptics',r.hap.abs>0&&r.hap.slip>0&&r.hap.rumble>0&&r.hap.vib>0&&r.hap.via==='vibrate'&&r.offOk,{hap:r.hap,cap:r.cap});
 ok('trace',r.trace.n>50&&['t','s','x','z','kmh','brk','ref'].every(k=>r.trace.keys.includes(k))&&r.trace.sum.fast>0&&r.trace.sum.late>0&&r.trace.ev.includes('rule'),r.trace);
 ok('mistakes',r.mist.list.length>0&&r.mist.list.some(x=>/^rule:違規：紅燈/.test(x))&&r.mist.jump===true&&r.mist.state==='replay',r.mist);}
// ================= 7. 省電、記憶體 =================
if(want('power')){const r=await E(`const o={};const P=X.G23P;let vis=[],evs=[];const V0=window.__v23vis;window.__v23vis=Object.assign({},V0||{},{power:(on,why)=>vis.push(on+':'+why)});addEventListener('v23power',e=>evs.push(e.detail.on+':'+e.detail.reason));
 const B={level:0.15,charging:false,_l:{},addEventListener(k,f){this._l[k]=f;}};const chk=X.g23Battery(B);o.low={on:P.on,why:P.reason,cap:X.perfCapWanted()};
 B.charging=true;B.level=0.5;B._l.chargingchange();o.charge={on:P.on,why:P.reason};
 for(let i=0;i<120;i++)X.g23PowerFrame(16.7);o.fast={on:P.on};for(let i=0;i<400;i++)X.g23PowerFrame(45);o.slow={on:P.on,why:P.reason,cap:X.perfCapWanted()};
 o.vis=vis;o.evs=evs;X.g23PowerSet(false,null);if(V0)window.__v23vis=V0;else delete window.__v23vis;
 // 換關 20 次：幾何體、貼圖數量持平
 // 重播緩衝 45 秒的記憶體：雪路車流全開開 50 秒，估計每秒的資料量
 {D.settings.season='winter';D.settings.tires='stud';D.openBrief(idx('endless'));D.startLevel(idx('endless'));let t=0;const h0=performance.memory&&performance.memory.usedJSHeapSize;while(t<50&&D.state()==='run'){D.runFrame(1/60,D.coachPolicy());t+=1/60;}
  const B=D.g23.grBuf();let num=0;for(const b of B){for(const k in b){const v=b[k];if(typeof v==='number')num++;else if(Array.isArray(v))num+=v.length;}}o.rep={n:B.length,sec:+(B[B.length-1].t-B[0].t).toFixed(1),estKB:Math.round(num*8/1024),heapDeltaMB:h0?+((performance.memory.usedJSHeapSize-h0)/1048576).toFixed(1):null};D.openMenu();}
 const R=D.renderer,seq=['free','biei','endless','rules','okinawa','park','free','endless','gifu','city'];const mem=[];D.settings.season='other';
 for(let k=0;k<20;k++){const key=seq[k%seq.length];const i=idx(key);if(i<0)continue;D.openBrief(i);D.startLevel(i);for(let f=0;f<5;f++)D.runFrame(1/60,{thr:0.3,brk:0,steer:0});D.camStep(2);
  mem.push({k:key,g:R.info.memory.geometries,t:R.info.memory.textures,e:X.G23.ents.size});D.openMenu();}
 const first=mem.slice(0,10),last=mem.slice(10);o.mem={gFirst:Math.max(...first.map(m=>m.g)),gLast:Math.max(...last.map(m=>m.g)),tFirst:Math.max(...first.map(m=>m.t)),tLast:Math.max(...last.map(m=>m.t)),ents:Math.max(...mem.map(m=>m.e)),seq:mem.map(m=>m.k+':'+m.g+'/'+m.t)};
 return o;`);
 ok('power-battery',r.low.on&&r.low.why==='battery'&&r.low.cap&&!r.charge.on,{low:r.low,charge:r.charge});
 ok('power-slow',!r.fast.on&&r.slow.on&&r.slow.why==='slow'&&r.slow.cap&&r.vis.length>=2&&r.evs.length>=2,{fast:r.fast,slow:r.slow,vis:r.vis,evs:r.evs});
 ok('replay45',r.rep.n>=1300&&r.rep.sec>=43&&r.rep.estKB<4096,r.rep);
 ok('memory-flat',r.mem.gLast<=r.mem.gFirst*1.05+20&&r.mem.tLast<=r.mem.tFirst+4&&r.mem.ents<=4,r.mem);}
// ================= 教練開無限自駕路一大段（救護車、動物、號誌、斑馬線、停車竄出、窄路）：零事故、零違規 =================
if(want('drive')){const r=await E(`const find=f=>{for(let sd=1;sd<300;sd++){const g=X.genSummer23(sd);if(f(g))return sd;}return null;};
 const sd=find(g=>['amb','animal','signal','xwalk','child','narrow'].every(k=>g.ev23.some(e=>e.k===k&&e.s<2400)));const L=sum(sd);const goal=Math.max(...X.ev().filter(e=>e.k==='narrow').map(e=>e.s1))+30;
 let t=0;while(D.state()==='run'&&t<600&&D.sim.s<goal){D.runFrame(1/60,D.coachPolicy());t+=1/60;}
 const S=X.stats();return{sd,goal,s:Math.round(D.sim.s),t:Math.round(t),acc:L._st.acc,why:L._st.accWhy,viol:D.GRU.v.map(v=>v.k+':'+v.txt),n:S.n,ok:S.ok,ev:X.ev().filter(e=>e.s<goal).map(e=>e.k)};`);
 ok('summer-coachRun',r.s>=r.goal&&r.acc===0&&r.viol.length===0&&Object.keys(r.n).length>=4&&Object.keys(r.n).every(k=>r.ok[k]===r.n[k]),r);}
const pass=res.filter(x=>x[1]).length;console.log('SUMMARY',pass+'/'+res.length,'pass',res.filter(x=>!x[1]).map(x=>x[0]).join(','));
console.log('errs',JSON.stringify(errs));await br.close();})();
