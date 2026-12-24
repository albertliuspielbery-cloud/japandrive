// [1.6-HAKONE] 新路線「箱根湯本 → 芦ノ湖」：關卡建得起來、教練從頭開到終點（停進停車格、要 A）、事件（對向巴士、平交道後的車隊）、
//   故意開快／彎裡會車／對面沒空間進平交道／湖畔停車會被扣、導航、三種畫質沒有錯誤、英文沒漏翻、地形沒蓋到路面、登山小電車換回來、遠處不裁切（far）、車流不重疊
// 用法：node tools/suites/thakone.js（用 App 打包 app/www/index.html；先 python3 app/mkapp.py）。ONLY=build,drive,eval,bad,nav,hq,en,terr,train,rest,sig,hkv 只跑部分（sig＝[1.6.1-HAK] 第一個紅綠燈會變綠、燈色＝邏輯、撒鹽車排在中間時不會提早變綠；hkv＝[1.6.1-HKV] 湯本街景）
const fs=require('fs');process.chdir(__dirname+'/../work');
const {open}=require('../hq/lib');
const res=[];const ok=(id,cond,info)=>{res.push([id,!!cond]);console.log((cond?'PASS':'FAIL').padEnd(5),id.padEnd(26),info==null?'':JSON.stringify(info).slice(0,1500));};
const ONLY=(process.env.ONLY||'').split(',').filter(Boolean),want=k=>!ONLY.length||ONLY.includes(k);
const KEY='hakone';
(async()=>{const {br,pg,errs}=await open(390,844,1,{init:`try{localStorage.setItem('snowdojo.lang','zh')}catch(e){}`});
 try{
 // ---- 1 關卡建得起來 ----
 if(want('build')){const r=await pg.evaluate(key=>{const D=window.__dojo,E=window.__ev;const i=D.LEVELS.findIndex(l=>l.key===key);if(i<0)return{missing:1};const lv=D.LEVELS[i];
   D.manual=true;D.openBrief(i);D.startLevel(i);D.runFrame(1/60,{thr:0,brk:1,steer:0});const S=E('gameSeq()');const u={};
   E('world').traverse(o=>{const k=o.userData||{};for(const n of['nkSign','nkLeaf','nkTree','nkLake'])if(k[n])u[n]=(u[n]||0)+1;});
   return{i,group:E(`gameGroupOf(LEVELS.find(l=>l.key==='${key}'))`),inTrip:S.trip.includes(key),afterNikko:S.trip.indexOf(key)>S.trip.indexOf('nikko2'),paid:E(`iapPaid('${key}')`),free:E(`IAP_FREE.has('${key}')`),
    reg:E(`g20RegionName(LEVELS.find(l=>l.key==='${key}'))`),ssn:E(`g19SeasonOf(LEVELS.find(l=>l.key==='${key}'))`),season:lv.season,tod:E('TOD.key'),tires:E('settings.tires'),total:Math.round(D.totalLen()),arcs:lv.nk.arcs.length,
    signN:E('NK.signN'),trees:E('NK.trees'),u,err:E('NK.err'),hkErr:E('HK.err'),npc:lv._st.npc.map(n=>n.id).join(','),lamps:E('VISL.list.length'),pin:E("U13_REG.find(r=>r.k==='hakone').keys.join(',')"),
    rail:E('GRU.spots.filter(s=>s.k==="rail").length'),gates:E('GRU.gates.length'),fuji:E('FJ.fuji.visible'),emg:lv.emg16&&[lv.emg16.s,lv.emg16.s0,lv.emg16.s1,typeof lv.emg16.busy],
    yl:E('JSON.stringify(HK.yl||null)'),ylN:(()=>{let n=0;E('world').traverse(o=>{if(o.userData&&o.userData.ylLine)n++;});return n;})(),fog:+E('scene.fog.density').toFixed(4),rim:E('HK.rim'),far:Math.round(E('camera.far')),snowWall:E('typeof SNG!=="undefined"&&SNG.gaps?SNG.gaps.length:0'),
    vis:E('VISG.terr.map(o=>o?o.useCols+"/"+o.pos.length/(pts.length*o.cols*3):"-").join(",")')};},KEY);
  ok('build',!r.missing&&r.inTrip&&r.afterNikko&&r.group==='trip'&&r.paid&&!r.free&&r.reg==='箱根'&&r.ssn==='winter'&&r.season==='autumn'&&r.tod==='dawn'&&r.tires==='stud'/* 1.8 起預設雪胎：這條路有結冰，規定要冬季輪胎或雪鏈 */&&r.arcs===6&&r.signN===0&&!r.u.nkSign&&!r.u.nkLeaf&&
   r.u.nkTree>=5&&r.u.nkLake===1&&r.err===0&&r.hkErr===0&&r.lamps===0&&r.trees>400&&r.pin==='hakone'&&r.rail===1&&r.gates>=2&&r.fuji&&r.emg&&r.emg[3]==='function'&&/hkb/.test(r.npc)&&/hkq1/.test(r.npc),r);
  {const y=JSON.parse(r.yl||'null');ok('yellow-line',y&&y.cleared>20&&y.seg>900&&r.ylN===1,{yl:r.yl,ylN:r.ylN});}
  ok('visterr',/^\d+\/1,\d+\/1$/.test(r.vis||'')&&!/^0\//.test(r.vis),r.vis);
  ok('far-no-clip',r.fog<.006&&r.far>400&&r.rim>500,{fog:r.fog,far:r.far,rim:r.rim});}
 // ---- 2 教練從頭開到終點（要 A）＋車流不重疊 ----
 let d=null;
 if(want('drive')||want('eval')){d=await pg.evaluate(key=>{const D=window.__dojo,E=window.__ev;const i=D.LEVELS.findIndex(l=>l.key===key);D.manual=true;D.startLevel(i);const lv=D.LEVELS[i];
   const ev=[],last={};let t=0,maxKmh=0,stuckT=0,stuck=null,bumpN=0,ovl=[],trainN=0;const bumps=[],trace=[],says=new Set();
   // 重疊檢查：對向車流（TR）和巴士／車隊（v19 NPC）在路線座標上的長方形不能重疊
   const box=(s,d,hl,hw)=>[s-hl,s+hl,d-hw,d+hw],hit=(a,b)=>a[0]<b[1]&&b[0]<a[1]&&a[2]<b[3]&&b[2]<a[3];
   while(D.state()==='run'&&t<1200){D.runFrame(1/60,D.coachPolicy());E('if(TR.on)trafficVisual(1/60)');t+=1/60;
    const st=lv._st;if(st&&st.npc)for(const n of st.npc){if(last[n.id]!==n.ph){ev.push(n.id+':'+n.ph+'@'+Math.round(D.sim.s));last[n.id]=n.ph;}}maxKmh=Math.max(maxKmh,D.sim.speed*3.6);
    if(E('GN.train.visible'))trainN++;
    if(Math.round(t*60)%6===0&&ovl.length<10){const B=[];for(const tc of E('TR.cars'))if(tc.active)B.push(['TR'+tc.dir,box(tc.s,tc.d==null?(tc.dir>0?1.5:-1.5):tc.d,tc.half||2.2,.85)]);
     if(st&&st.npc)for(const n of st.npc)if(!n.hide&&n.kind!=='ped')B.push([n.id,box(n.s,n.d,n.kind==='bus'?5.45:2.25,n.kind==='bus'?1.25:.85)]);
     for(let a=0;a<B.length;a++)for(let b=a+1;b<B.length;b++)if(hit(B[a][1],B[b][1]))ovl.push([B[a][0],B[b][0],Math.round(D.sim.s)]);}
    const g=E('guide.say');if(g)says.add(g);if(Math.round(t*60)%120===0&&trace.length<400)trace.push([Math.round(t),+D.sim.s.toFixed(1),+D.sim.d.toFixed(2),+(D.sim.speed*3.6).toFixed(1),g]);
    const bn=E('CRX.bumpN');if(bn>bumpN){bumpN=bn;bumps.push({s:+D.sim.s.toFixed(1),d:+D.sim.d.toFixed(2)});}
    if(D.sim.speed<.3){stuckT+=1/60;if(stuckT>30&&!stuck)stuck={s:+D.sim.s.toFixed(1),d:+D.sim.d.toFixed(2),say:g};}else stuckT=0;}
   const r=D.lastResult(),st=lv._st;return{state:D.state(),t:Math.round(t),s:Math.round(D.sim.s),pend:st&&st.pend?st.pend.reason:null,grade:r&&r.grade,title:r&&r.title,stats:r&&r.stats,lines:r&&r.lines,maxKmh:Math.round(maxKmh),
    st:{townMax:st.townMax,hpMax:st.hpMax,hpN:st.hpN,yCross:st.yCross,busSeen:st.busSeen,busWait:st.busWait,busArc:st.busArc,railBox:st.railBox,frostMax:st.frostMax,fogMax:st.fogMax,badStop:st.badStop,pedViol:st.pedViol,parked:st.parked,close:st.v19close},
    viol:E('GRU.v.map(x=>x.k+":"+x.txt)'),okN:E('JSON.stringify(GRU.okN)'),stuck,bumps,trace,ovl,trainN,ev:ev.join(' '),says:[...says].slice(0,60),hkErr:E('HK.err')};},KEY);
  try{fs.mkdirSync('hakone',{recursive:true});fs.writeFileSync('hakone/drive.json',JSON.stringify(d));}catch(e){}
  if(d.state==='run'||d.grade!=='A')console.log('TRACE',JSON.stringify(d.trace));
  ok('drive-complete',d.state!=='run'&&!d.pend&&d.title&&d.st.parked===1,{state:d.state,t:d.t,pend:d.pend,title:d.title,s:d.s,stuck:d.stuck});
  ok('drive-grade-A',d.grade==='A',{grade:d.grade,viol:d.viol,bumps:d.bumps,st:d.st,stats:d.stats});
  ok('events',/hkb:go/.test(d.ev)&&/hkb:gone/.test(d.ev)&&/hkq1:go/.test(d.ev)&&d.st.busSeen&&d.st.busWait&&d.st.hpN===6&&d.trainN>30,{ev:d.ev,hpN:d.st.hpN,busWait:d.st.busWait,trainN:d.trainN});
  ok('no-overlap',!d.ovl.length,d.ovl);
  ok('no-err',d.hkErr===0,d.hkErr);
  console.log('time',d.t,'s; says',JSON.stringify(d.says).slice(0,1200));}
 // ---- 3 評分項目 ----
 if(want('eval')&&d){const S=d.st,L=(d.lines||[]).join('\n');
  ok('eval-values',S.townMax>0&&S.townMax<=31&&S.hpMax>0&&S.hpMax<=21&&!S.yCross&&!S.busArc&&!S.railBox&&S.frostMax>0&&S.frostMax<=25&&S.fogMax>0&&S.fogMax<=35&&!S.badStop&&!S.pedViol,S);
  ok('eval-lines',/溫泉街/.test(L)&&/髮夾彎/.test(L)&&/黃線/.test(L)&&/巴士/.test(L)&&/平交道/.test(L)&&/結冰/.test(L)&&/霧/.test(L)&&/停進了停車格/.test(L),L.slice(0,900));}
 // ---- 4 故意：開快入彎、巴士轉彎時開進彎、對面沒空間進平交道、湖畔停車 ----
 if(want('bad')){const r=await pg.evaluate(key=>{const D=window.__dojo,E=window.__ev;const out={};const i=D.LEVELS.findIndex(l=>l.key===key),lv=D.LEVELS[i],K=lv.nk;
   const drv=(kmh,untilS,maxT,lane)=>{let t=0;while(D.state()==='run'&&D.sim.s<untilS&&t<maxT){const c=D.sim,a=D.posAt(Math.min(c.s+5+Math.max(c.u,0)*.5,D.totalLen()-1),lane==null?1.5:lane);let ang=Math.atan2(a.x-c.x,a.z-c.z)-c.psi;while(ang>Math.PI)ang-=2*Math.PI;while(ang<-Math.PI)ang+=2*Math.PI;
     const v=c.speed*3.6;D.runFrame(1/60,{thr:v<kmh-2?.5:0,brk:v>kmh+3?Math.min(.8,(v-kmh)/15):0,steer:Math.max(-1,Math.min(1,ang*2.2+(c.speed>4?c.beta*2.5:0))),analog:true,steerAnalog:true});t+=1/60;}return t;};
   // 開快入第 2 彎
   {D.manual=true;D.startLevel(i);const q=K.arcs[1];D.teleport(q.s0-30,32/3.6);drv(33,q.s0+3,30);const st=lv._st;out.hp={hpMax:st.hpMax,a:E('HKE_hp')(st).a};}
   // 巴士轉彎時開進彎（等巴士進彎再開）
   {D.manual=true;D.startLevel(i);const q=K.arcs[K.HB];D.teleport(q.s0-160,20/3.6);const st=lv._st;let n=0;const b=()=>st.npc.find(x=>x.id==='hkb');
    while(n<3600&&D.state()==='run'){const c=D.sim,f=c.s+2.5;if(f<q.s0-14)drv(20,q.s0-14,.2);else{D.runFrame(1/60,{thr:0,brk:.6,steer:0});}const B=b();n++;if(B&&B.ph==='go'&&B.s<q.s1-12)break;}
    drv(25,q.s0+6,6);out.bus={n,bs:Math.round(b().s),s0:Math.round(q.s0),s1:Math.round(q.s1),cs:Math.round(D.sim.s),busArc:st.busArc,a:E('HKE_bus')(st).a,ph:b().ph,state:D.state(),pend:st.pend&&st.pend.reason};}
   // 對面沒空間就進平交道：警報結束後馬上開過去（車隊還沒走）
   {D.manual=true;D.startLevel(i);D.teleport(K.RAIL-80,20/3.6);const st=lv._st;drv(20,K.RAIL-4,20);let n=0;while(n<2400&&D.state()==='run'){D.runFrame(1/60,{thr:0,brk:.8,steer:0});n++;const sp=E('hkRail()');if(sp.st.alarmDone&&sp.st.ph==='idle')break;}
    drv(8,K.RAIL+3,6);out.rail={railBox:st.railBox,a:E('HKE_rail')(st).a,q1:st.npc.find(x=>x.id==='hkq1').ph};}
   // 黃線區開到對向車道（宮ノ下之後的直線）
   {D.manual=true;D.startLevel(i);D.teleport(K.MIYA[1]+15,25/3.6);const st=lv._st;drv(25,K.MIYA[1]+60,10,-1.2);out.yl={yCross:st.yCross,a:E('HKE_yl')(st).a};}
   // 白虛線區（溫泉街）不算
   {D.manual=true;D.startLevel(i);D.teleport(60,20/3.6);const st=lv._st;drv(20,110,10,-1.2);out.yw={yCross:st.yCross||0};}
   // 湖畔停車拍照
   {D.manual=true;D.startLevel(i);D.teleport(K.NOSTOP[0]+40,20/3.6);const st=lv._st;for(let n=0;n<300;n++)D.runFrame(1/60,{thr:0,brk:.8,steer:0});out.stop={badStop:st.badStop,a:E('FJE_stop')(st).a};}
   return out;},KEY);
  ok('bad-hp',r.hp.hpMax>27&&r.hp.a===false,r.hp);
  ok('bad-bus',(r.bus.busArc===1&&r.bus.a===false)||/巴士/.test(r.bus.pend||''),r.bus);
  ok('bad-rail',r.rail.railBox===1&&r.rail.a===false,r.rail);
  ok('bad-yellow',r.yl.yCross>=1&&r.yl.a===false&&r.yw.yCross===0,{yl:r.yl,yw:r.yw});
  ok('bad-stop',r.stop.badStop>=1&&r.stop.a===false,r.stop);}
 // ---- 5 導航 ----
 if(want('nav')){const r=await pg.evaluate(key=>{const D=window.__dojo,E=window.__ev;const i=D.LEVELS.findIndex(l=>l.key===key);D.manual=true;D.startLevel(i);const db=E('N1NAV_DB')[key];
   return{dest:db&&db.dest[0],roads:db&&db.roads.map(r=>r[3][0]).join('/'),fac:db&&db.fac.map(f=>f.n[0]).join('/')};},KEY);
  ok('nav',r.dest&&/国道1号/.test(r.roads)&&/踏切/.test(r.fac),r);}
 // ---- 6 三種畫質 ----
 if(want('hq'))for(const hq of['off','on','ultra']){const r=await pg.evaluate(([key,hq])=>{const D=window.__dojo,E=window.__ev;const e0=E('NK.err'),h0=E('HK.err');E('hqSetLevel')(hq);const i=D.LEVELS.findIndex(l=>l.key===key);D.manual=true;D.startLevel(i);
   for(let n=0;n<30;n++)D.runFrame(1/60,D.coachPolicy());D.teleport(D.LEVELS[i].nk.arcs[2].s0-20,20/3.6);for(let n=0;n<120;n++)D.runFrame(1/60,D.coachPolicy());
   const T=E('NK.treeIMs')||[];return{lvl:E('hqLevel()'),err:E('NK.err')-e0+E('HK.err')-h0,state:D.state(),full:T.reduce((a,m)=>a+m.userData.full,0)};},[KEY,hq]);
  ok('hq-'+hq,r.err===0&&r.state==='run'&&r.full>400,r);}
 // ---- 7 英文 ----
 if(want('en')){const r=await pg.evaluate(()=>{const E=window.__ev;const T=s=>{const was=E('I18N.on');E('I18N.on=true');try{return E('i18nT')(s);}finally{E('I18N.on='+was);}};const strs=[];
   const lv=E(`LEVELS.find(l=>l.key==='hakone')`);strs.push(lv.name,lv.tag,lv.short,lv.scene,lv.goal,lv.rulesFirstSay,...lv.tips,...lv.zones.flatMap(z=>[z.name,z.say]),...lv.signs.flatMap(s=>[s.say,s.plate]),...lv.boards.flatMap(b=>[b.say,...b.lines]),E(`g20RegionName(LEVELS.find(l=>l.key==='hakone'))`));
   for(const st of[{townMax:25,hpMax:18,busSeen:1,busWait:1,frostMax:18,fogMax:28,parked:1},{townMax:45,hpMax:35,busSeen:1,busArc:1,railBox:1,frostMax:40,fogMax:45,parked:0,pedViol:1,badStop:1},{busSeen:1}])
    for(const f of lv.evalParts){const x=f(st);if(x){strs.push(x.line);strs.push(x.stat[0]);strs.push(String(x.stat[1]));}}
   for(const k of['car','bus'])strs.push(...E('HK_FAIL')[k]);strs.push(E('HK_TIRE'));
   const src=E("hkTick.toString()+hkCoach.toString()+hkBus.toString()+hkQueue.toString()");for(const m of src.matchAll(/'([^'\n]*[㐀-鿿][^'\n]*)'/g)){const s=m[1];if(!/^[\s：✓（「）」]/.test(s)&&!/[（「]$/.test(s))strs.push(s);}
   strs.push('入彎太快（33）：髮夾彎要在直線上就減速到 20 左右');
   for(const c of E('BOOK'))for(const t of c[1])if(/箱根|芦ノ湖/.test(t))strs.push(t);
   const bad=[];for(const s of strs){if(!s)continue;const t=T(s);if(/[㐀-鿿]/.test(t.replace(/[（(][^)）]*[)）]/g,'').replace(/すべり止め(必要)?|必要|凍結注意|横断歩道|踏切あり|駐停車禁止|[右左]?つづら折り(あり)?|国道1号/g,'')))bad.push([s.slice(0,50),t.slice(0,60)]);}
   return{n:strs.length,bad:bad.slice(0,20),nb:bad.length};});
  ok('en-translated',r.nb===0,r);}
 // ---- 8 地形：路面上沒有地形 ----
 if(want('terr')){const r=await pg.evaluate(key=>{const D=window.__dojo,E=window.__ev,THREE=window.THREE;const i=D.LEVELS.findIndex(l=>l.key===key);D.manual=true;D.startLevel(i);D.runFrame(1/60,{thr:0,brk:1,steer:0});
   const w=E('world'),MT=E('MAT.terrain'),terr=[];w.traverse(o=>{if(o.isMesh&&o.material===MT)terr.push(o);});const rc=new THREE.Raycaster(),dn=new THREE.Vector3(0,-1,0),o=new THREE.Vector3(),pa=E('posAt'),T=D.totalLen();let bad=[],n=0;
   for(let s=5;s<T-5;s+=4)for(const d of[-2.5,0,2.5]){const p=pa(s,d);o.set(p.x,p.y+60,p.z);rc.set(o,dn);rc.far=59.9;const h=rc.intersectObjects(terr,false);n++;if(h.length&&h[0].point.y>p.y+.02&&bad.length<20)bad.push([s,d,+(h[0].point.y-p.y).toFixed(2)]);}
   return{n,bad};},KEY);
  ok('terrain',!r.bad.length,r);}
 // ---- 9 登山小電車：箱根用自己的配色（MV 幾何另一份），其他關卡換回原本的 ----
 if(want('train')){const r=await pg.evaluate(key=>{const D=window.__dojo,E=window.__ev;D.manual=true;const run=n=>{for(let k=0;k<n;k++)D.runFrame(1/60,{thr:0,brk:1,steer:0});E('mvTrainSetup()');};
   const geo=()=>E('MV.tr&&MV.tr.mesh.geometry'),hk=()=>E('MV.trGhk?Object.values(MV.trGhk):[]');
   const i=D.LEVELS.findIndex(l=>l.key===key);D.startLevel(i);run(3);const a=hk().includes(geo());
   // [1.6.1-BIG] 箱根配色改成原創深梅紫（原本深綠）：數紅、藍都比綠高的頂點（遠景原本網格＋近景高細節版都要是這個配色）
   const cnt=g=>{const c=g.attributes.color;let n=0;for(let i=0;i<c.count;i+=7){if(c.getX(i)>c.getY(i)*1.25&&c.getZ(i)>c.getY(i)*1.05)n++;}return n;};
   const col=Math.min(cnt(E('MV.tr.mesh.geometry')),E("typeof bgTrainHi==='function'")?cnt(E("bgTrainHi('emu')")):999);
   const k=D.LEVELS.findIndex(l=>l.key==='kyoto');D.startLevel(k);run(3);const b=!hk().includes(geo());const fuji=E('FJ.fuji.visible');
   const f=D.LEVELS.findIndex(l=>l.key==='rules');D.startLevel(f);run(3);const c=!hk().includes(geo());return{a,plum:col,b,c,fujiOnKyoto:fuji};},KEY);
  ok('train-color',r.a&&r.plum>20&&r.b&&r.c&&!r.fujiOnKyoto,r);}
 // ---- 10 [1.6-FIX] 箱根休息任務：黃線區右側店家不開口、不提示；右轉進出路外設施不算跨黃線；停在店家停車場不算湖畔駐停車 ----
 if(want('rest')){const r=await pg.evaluate(key=>{const D=window.__dojo,E=window.__ev;const i=D.LEVELS.findIndex(l=>l.key===key);D.manual=true;D.startLevel(i);D.runFrame(1/60,{thr:0,brk:1,steer:0});
   const lv=D.LEVELS[i],K=lv.nk,yc=lv.yellowC,ym=(yc[0][0]+yc[0][1])/2,out={};
   out.noGo=[E('r16gNoGo')(lv,ym,-1),E('r16gNoGo')(lv,ym,1),E('r16gNoGo')(lv,K.NOSTOP[0]+60,1),E('r16gNoGo')(lv,K.NOSTOP[0]+60,-1),E('r16gBusy')(lv,ym,-1),E('r16gBusy')(lv,ym,1)];
   const inR=(R,s)=>R.some(q=>s+12>=q[0]&&s-12<=q[1]);
   out.gaps=E('JSON.stringify(R16.gaps.map(g=>[g.k,Math.round((g.c[0]+g.c[1])/2),g.sd]))');
   out.badGap=E('R16.gaps').filter(g=>{const m=(g.c[0]+g.c[1])/2;return(g.sd<0&&inR(yc,m))||inR([K.NOSTOP],m);}).length;
   // 休息任務：假的右側開口（黃線區）、湖畔開口都不會被選
   const SNG=E('SNG'),R16=E('R16'),fake=[{k:'konbini',s:ym,sd:-1,c:[ym-5,ym+5],p:[ym-9,ym+9],lotD:12,R0:ym-14,R1:ym+14,fake16:1},{k:'konbini',s:K.NOSTOP[0]+60,sd:1,c:[K.NOSTOP[0]+55,K.NOSTOP[0]+65],p:[K.NOSTOP[0]+51,K.NOSTOP[0]+69],lotD:12,R0:K.NOSTOP[0]+46,R1:K.NOSTOP[0]+74,fake16:1}];
   SNG.gaps.push(...fake);E('window.__sf16=r16StallFind;r16StallFind=g=>g.fake16?{sc:g.s,dc:9}:window.__sf16(g)');
   const picked=[];try{for(const [g,s0] of[[fake[0],ym-400],[fake[1],K.NOSTOP[0]+60-400]]){D.teleport(s0,10/3.6);E('r16Reset()');R16.run.tried=null;const pk=E('r16Pick()');picked.push(pk&&pk.g&&pk.g.fake16?1:0);}}
   finally{E('r16StallFind=window.__sf16');for(const g of fake){const k=SNG.gaps.indexOf(g);if(k>=0)SNG.gaps.splice(k,1);}}
   out.picked=picked;
   // 黃線：右側開口前後跨中線不算；沒有開口時照樣算
   const tick=E('hkTick'),C=E('sim');const runT=(c,n)=>{const st=Object.assign({},lv._st,{yT:0,yOn:0,yCross:0,stopT:0,stopCnt:0,badStop:0,ySaid:1,hpSaid:1,qSaid:1,fujiSaid:1,slotSaid:1,frostSaid:1,fogSaid:1});for(let k=0;k<n;k++)tick(lv,st,c,1/60);return st;};
   const yc0=Object.assign({},C,{s:ym,d:-1.2,speed:6,u:6});const g1={k:'konbini',s:ym+10,sd:-1,c:[ym+6,ym+16],p:[ym+2,ym+20],lotD:12};
   const yNo=runT(yc0,60).yCross||0;SNG.gaps.push(g1);let yGap;try{yGap=runT(yc0,60).yCross||0;}finally{SNG.gaps.splice(SNG.gaps.indexOf(g1),1);}
   out.yl=[yNo,yGap];
   // 湖畔：停在路上 3 秒＝駐停車；停在路外（停車場，|d|>3）不算
   const sOn=runT(Object.assign({},C,{s:K.NOSTOP[0]+60,d:1.5,speed:0,u:0}),200).badStop||0,sOff=runT(Object.assign({},C,{s:K.NOSTOP[0]+60,d:6,speed:0,u:0}),200).badStop||0;
   out.stop=[sOn,sOff];return out;},KEY);
  ok('rest-hk-nogo',r.noGo[0]==='yl'&&r.noGo[1]==null&&r.noGo[2]==='nostop'&&r.noGo[3]==='nostop'&&r.noGo[4]==='yl'&&r.badGap===0,r);
  ok('rest-hk-pick',r.picked.join()==='0,0',r.picked);
  ok('rest-hk-yellow',r.yl[0]>=1&&r.yl[1]===0,r.yl);
  ok('rest-hk-lotstop',r.stop[0]>=1&&r.stop[1]===0,r.stop);}
 // ---- 11 [1.6.1-HAK] 第一個紅綠燈：玩家在停止線前停下（前車後方 8／45／70 m）30 秒內一定變綠；號誌燈色每秒都＝邏輯（st.green）；其他路線關卡同樣的路口也跟著 ----
 if(want('sig')){const r=await pg.evaluate(()=>{const D=window.__dojo,E=window.__ev;const out={};
   const lamp=X=>{E('sigFrame()');const R=E('SIG.reg').filter(e=>e.cr&&e.ob);const on=k=>R.filter(e=>e.k===k).some(e=>Math.max(e.m.material.color.r,e.m.material.color.g,e.m.material.color.b)>.55);return{n:R.length,g:on('g'),r:on('r'),y:on('y')};};
   const drive=(key,back,tp)=>{const i=D.LEVELS.findIndex(l=>l.key===key);D.manual=true;D.startLevel(i);const lv=D.LEVELS[i],o=lv.obstacle,X=lv.crossings[0],tgt=o.s-back;if(tp)D.teleport(tgt-60,20/3.6);
    let t=0,bad=0,red0=null;
    while(D.state()==='run'&&t<120){const c=D.sim,a=D.posAt(Math.min(c.s+6,D.totalLen()-1),1.5);let ang=Math.atan2(a.x-c.x,a.z-c.z)-c.psi;while(ang>Math.PI)ang-=2*Math.PI;while(ang<-Math.PI)ang+=2*Math.PI;
     const dist=tgt-c.s,vA=Math.sqrt(2*1.5*Math.max(0,dist-.5)),v=c.speed;D.runFrame(1/60,{thr:v<Math.min(5.5,vA)-.3?.4:0,brk:dist<.5?.6:v>vA?.5:0,steer:Math.max(-1,Math.min(1,ang*2.2))});t+=1/60;
     if(red0==null&&tgt-c.s<20){const L0=lamp(X);red0=L0.r&&!L0.g&&!lv._st.green;}if(dist<1&&v<.05)break;}
    const stopS=D.sim.s,os0=o.s;let tg=null,say=null,shown=null;
    for(let k=0;k<60*35;k++){D.runFrame(1/60,{thr:0,brk:.6,steer:0});if(k%30===0){const L1=lamp(X),g=!!lv._st.green;if(L1.g!==g||L1.r!==!g||L1.y)bad++;if(g&&tg==null){tg=k/60;say=D.hk161.goText();shown=E('coachText');}}}
    const L2=lamp(X);return{stopS:+stopS.toFixed(1),gap:+(os0-stopS).toFixed(1),red0,tg,n:L2.n,bad,green:!!lv._st.green,refl:E('VIS_C.sig[1]>.5'),obMoved:o.s>os0+3||o.s>1e8,state:D.state(),say,shown,s1:+D.sim.s.toFixed(1),os1:+o.s.toFixed(1)};};
   out.h8=drive('hakone',8,false);out.h45=drive('hakone',45,true);out.h70=drive('hakone',70,true);
   for(const k of['fuji','kyoto','nikko2'])out[k]=drive(k,10,true);
   // 鏡面冰的路口（美瑛）：直接停在前車後方 12 m，轉綠提示照舊講冰
   {const i=D.LEVELS.findIndex(l=>l.key==='biei');D.manual=true;D.startLevel(i);const lv=D.LEVELS[i],o=lv.obstacle;D.teleport(o.s-12,0);let say=null,tg=null;
    for(let k=0;k<60*8&&tg==null;k++){D.runFrame(1/60,{thr:0,brk:.6,steer:0});if(lv._st.green){tg=k/60;say=D.hk161.goText();}}out.biei={tg,say,green:!!lv._st.green,surf:E('surfAt(sim.s,sim.d)'),state:D.state()};}
   // 撒鹽車排在中間（前車後方 38 m）：[1.6.1-HAK] 和 [1.2.1-GHOST] 撒鹽車排隊不能同一幀各加一次等待時間 → 仍要 2.5 秒才綠（原本 1.25 秒）
   {const i=D.LEVELS.findIndex(l=>l.key==='hakone');D.manual=true;D.startLevel(i);const lv=D.LEVELS[i],o=lv.obstacle;D.teleport(o.s-38,0);
    E(`(()=>{const D=obstacleObj.userData.dims,T=gameTruckSpawn('salt',L.obstacle.s-(D?D.len/2:2.2)-3-4.4);T.v=0;for(const t of TR.cars){t.active=false;t.obj.visible=false;t.wait=1e9;}})()`);
    let tg=null,q=0;for(let k=0;k<60*6&&tg==null;k++){D.runFrame(1/60,{thr:0,brk:.6,steer:0});if(E('!!(GT.truck&&GT.truck.queued)'))q++;if(lv._st.green)tg=+((k+1)/60).toFixed(2);}
    out.salt={tg,q,gap:+(o.s-D.sim.s).toFixed(1),w:E('L._st.hk161W'),waitT:E('L._st.waitT'),state:D.state()};}
   return out;});
  ok('sig-salt',r.salt.state==='run'&&r.salt.q>60&&r.salt.tg!=null&&r.salt.tg>=2.4&&r.salt.tg<=2.7,r.salt);
  for(const k of['h8','h45','h70']){const x=r[k];ok('sig-'+k,x.state==='run'&&x.red0&&x.tg!=null&&x.tg<=30&&x.n===3&&!x.bad&&x.green&&x.refl&&x.obMoved,x);}
  for(const k of['fuji','kyoto','nikko2']){const x=r[k];ok('sig-'+k,x.tg!=null&&x.tg<=30&&x.n===3&&!x.bad&&x.green,x);}
  ok('sig-say',/拉開距離/.test(r.h8.say||'')&&!/冰/.test(r.h8.say||'')&&/拉開距離/.test(r.kyoto.say||'')&&/鏡面冰/.test(r.biei.say||'')&&r.biei.green,{h8:r.h8.say,kyoto:[r.kyoto.say,r.kyoto.shown],biei:r.biei});}
 // ---- [1.6.1-HKV] 湯本溫泉街街景：三種畫質都建得起來、方塊樓拿掉、店屋都在牆後（車開不到）、招牌網格 1 個、宮ノ下的方塊樓還在 ----
 if(want('hkv'))for(const hq of['off','on','ultra']){const r=await pg.evaluate(([key,hq])=>{const D=window.__dojo,E=window.__ev;E('hqSetLevel')(hq);E('L=null');const i=D.LEVELS.findIndex(l=>l.key===key);D.manual=true;D.startLevel(i);D.runFrame(1/60,{thr:0,brk:1,steer:0});
   let sg=0,lat=0;E('world').traverse(o=>{if(o.userData.hkvSign)sg++;if(o.userData.kyLat)lat++;});const st=E('HKV.st')||{};
   // 湯本段兩側 4.5～6 m（人行道）車開不到；人行道上沒有碰撞盒擋到車道
   //   [修 2026-12-22] 店家入口（最後開出來的 R16.gaps／SNG.gaps：開口＋店面前）本來就開得進去 → 跳過，其餘每一點都要是牆（wall＝n）
   const G=E('hkvFinalGaps()');let wall=0,n=0,gapPts=0;for(let s=4;s<330;s+=3)for(const d of[4.6,-4.6]){if(E(`inCrossing(${s})`))continue;if(G.some(([sd,a,b])=>sd===Math.sign(d)&&s>a-1&&s<b+1)){gapPts++;continue;}n++;if(E(`wallAt(${s},${d})`))wall++;}
   let cull=null;E('world').traverse(o=>{if(o.userData.hkvSign){const b=o.geometry.boundingSphere;cull={fc:o.frustumCulled,r:b?+b.radius.toFixed(1):null};}});
   const GB=E('HKV.gab')||[];let gapSide=0;for(const[sd,a,b]of G)if(GB.some(([s,q])=>q===sd&&(Math.abs(s-a)<14||Math.abs(s-b)<14)))gapSide++;const cnt=()=>{let v=0;E('world').traverse(o=>{if(o.isMesh)v++;});return v;};let vm=[cnt(),0];const st1=JSON.parse(JSON.stringify(st));if(hq!=='ultra'){E('HKV.opt.noGable=true');E('L=null');D.startLevel(i);D.runFrame(1/60,{thr:0,brk:1,steer:0});vm[1]=cnt();E('HKV.opt.noGable=false');}else vm[1]=vm[0];
   return{st:st1,sg,lat,err:E('HKV.err||0'),wall,n,gapPts,cull,gapSide,vm,miya:E('HKV.cbCut')};},[KEY,hq]);
  ok('hkv-build-'+hq,r.st.rows&&r.st.rows[0]>=15&&r.st.rows[1]>=12&&!r.err&&r.st.lo===(hq==='off'),r);
  ok('hkv-reach-'+hq,r.st.reach===0&&r.st.pts>300&&r.wall===r.n&&r.n>150,{reach:r.st.reach,pts:r.st.pts,wall:r.wall,n:r.n,gapPts:r.gapPts});
  ok('hkv-gap-'+hq,r.st.poleInGap===0&&r.st.walkInGap===0&&r.st.poles>=5&&r.st.walk>0,{gaps:r.st.gaps,poleInGap:r.st.poleInGap,walkInGap:r.st.walkInGap,poles:r.st.poles,walk:r.st.walk});
  ok('hkv-gable-'+hq,r.st.gab>=4&&r.st.tri.gable<6000&&r.st.gabReach===0&&r.gapSide>=2&&r.vm[0]===r.vm[1],{gab:r.st.gab,gabReach:r.st.gabReach,gapSide:r.gapSide,tri:r.st.tri.gable,vm:r.vm});   // [2026-12-22] 入口旁山牆補細節：最外緣車開不到、每個入口旁都有補、網格數跟不補一樣
  ok('hkv-cull-'+hq,r.cull&&r.cull.fc===true&&r.cull.r>20,r.cull);
  ok('hkv-mesh-'+hq,r.sg===1&&r.lat===1&&r.st.cbCut>=1,{sg:r.sg,lat:r.lat,cbCut:r.st.cbCut});}
 }catch(e){console.log('ERR',e.stack);ok('no-exception',false,String(e));}
 finally{ok('page-errors',!errs.length,errs.slice(0,8));const f=res.filter(r=>!r[1]).length;console.log('SUMMARY',res.length-f+'/'+res.length,f?'FAIL '+res.filter(r=>!r[1]).map(r=>r[0]).join(','):'');await br.close();}})();
