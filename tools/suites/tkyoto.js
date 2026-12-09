// [1.4-KYOTO] 新路線「京都 → 嵐山」：關卡建得起來、教練從頭開到終點（停進停車格、要 A）、評分項目、導航、各畫質、英文、NPC 看得到＝撞得到、標誌
// 用法：node tools/suites/tkyoto.js（用 App 打包 app/www/index.html；先 python3 app/mkapp.py）。ONLY=build,drive,eval,nav,hq,en,npc,snap,sign 只跑部分
const fs=require('fs');process.chdir(__dirname+'/../work');
const {open}=require('../hq/lib');
const res=[];const ok=(id,cond,info)=>{res.push([id,!!cond]);console.log((cond?'PASS':'FAIL').padEnd(5),id.padEnd(28),info==null?'':JSON.stringify(info).slice(0,1200));};
const ONLY=(process.env.ONLY||'').split(',').filter(Boolean),want=k=>!ONLY.length||ONLY.includes(k);
(async()=>{const {br,pg,errs}=await open(390,844,1,{init:`try{localStorage.setItem('snowdojo.lang','zh')}catch(e){}`});
 // ---- 1 關卡建得起來 ----
 if(want('build')){const r=await pg.evaluate(()=>{const D=window.__dojo,E=window.__ev;const i=D.LEVELS.findIndex(l=>l.key==='kyoto');if(i<0)return{missing:1};const lv=D.LEVELS[i];
   D.manual=true;D.openBrief(i);D.startLevel(i);D.runFrame(1/60,{thr:0,brk:1,steer:0});const S=E('gameSeq()');let water=0,bank=0,hill=0,bridge=0,lat=0;
   E('world').traverse(o=>{const u=o.userData||{};if(u.kyWater)water++;if(u.kyBank)bank++;if(u.kyHill)hill++;if(u.kyBridge)bridge++;if(u.kyLat)lat=o.geometry.attributes.position.count/3;});
   return{i,group:E("gameGroupOf(LEVELS.find(l=>l.key==='kyoto'))"),inTrip:S.trip.includes('kyoto'),afterFuji:S.trip.indexOf('kyoto')>S.trip.indexOf('fuji'),paid:E("iapPaid('kyoto')"),free:E("IAP_FREE.has('kyoto')"),regName:E("g20RegionName(LEVELS.find(l=>l.key==='kyoto'))"),
    season:lv.season,tod:E('TOD.key'),tires:E('settings.tires'),total:Math.round(D.totalLen()),water,bank,hill,bridge,lat,gx:E('GX.r.length'),npc:lv._st.npc.map(n=>n.id).join(','),turns:E('TN.J.map(j=>j.s+":"+j.dest.T[0]).join(" ")'),
    crowd:E('KY.crowd.length'),cleared:E('KY.cleared'),signs:E('KYS.n'),oneway:E("(()=>{let n=0;world.traverse(o=>{if(o.material&&o.material.map===GSIGN_TEX.onewayU)n++;});return n;})()")};});
  ok('build',!r.missing&&r.inTrip&&r.afterFuji&&r.group==='trip'&&r.paid&&!r.free&&r.regName==='京都'&&r.season==='autumn'&&r.tires==='summer'&&r.water===1&&r.bank===1&&r.hill===1&&r.bridge===1&&r.lat>100&&r.total>2200&&r.crowd>=50&&r.oneway===1&&r.signs===2&&/486:嵐山/.test(r.turns)&&/1980:渡月橋/.test(r.turns),r);}
 // ---- 2 教練從頭開到終點 ----
 let drive=null;
 if(want('drive')||want('eval')){drive=await pg.evaluate(()=>{const D=window.__dojo,E=window.__ev;const i=D.LEVELS.findIndex(l=>l.key==='kyoto');D.manual=true;D.startLevel(i);const lv=D.LEVELS[i];
   const ev=[],last={};let t=0,maxKmh=0,stuckT=0,stuck=null,bumpN=0;const bumps=[],trace=[],says=new Set(),narSay=new Set();
   while(D.state()==='run'&&t<900){D.runFrame(1/60,D.coachPolicy());E('if(TR.on)trafficVisual(1/60)');t+=1/60;
    const st=lv._st;if(st&&st.npc)for(const n of st.npc){if(last[n.id]!==n.ph){ev.push(n.id+':'+n.ph+'@'+Math.round(D.sim.s));last[n.id]=n.ph;}}maxKmh=Math.max(maxKmh,D.sim.speed*3.6);
    const g=E('guide.say');if(g)says.add(g);if(g&&D.sim.s>512&&D.sim.s<1150){const m=g.match(/保持時速 (\d+)/);if(m&&+m[1]>30)narSay.add(g);}if(Math.round(t*60)%240===0&&trace.length<120)trace.push([Math.round(t),+D.sim.s.toFixed(1),+D.sim.d.toFixed(2),+(D.sim.speed*3.6).toFixed(1),g]);
    const bn=E('CRX.bumpN');if(bn>bumpN){bumpN=bn;bumps.push({s:+D.sim.s.toFixed(1),d:+D.sim.d.toFixed(2)});}
    if(D.sim.speed<.3){stuckT+=1/60;if(stuckT>25&&!stuck)stuck={s:+D.sim.s.toFixed(1),d:+D.sim.d.toFixed(2),say:g,pend:st.pend&&st.pend.reason};}else stuckT=0;}
   const r=D.lastResult(),st=lv._st;return{state:D.state(),t:Math.round(t),s:Math.round(D.sim.s),pend:st&&st.pend?st.pend.reason:null,grade:r&&r.grade,title:r&&r.title,stats:r&&r.stats,lines:r&&r.lines,maxKmh:Math.round(maxKmh),
    st:{busSeen:st.busSeen,busViol:st.busViol,narMax:st.narMax,walkV:st.walkV,oncV:st.oncV,cycSeen:st.cycSeen,cycGap:st.cycGap,truckV:st.truckV,pedViol:st.pedViol,rickV:st.rickV,brMax:st.brMax,parked:st.parked,green:st.green},
    viol:E('GRU.v.map(x=>x.k+":"+x.txt)'),ok:E('JSON.stringify(GRU.okN)'),stuck,bumps,trace,ev:ev.join(' '),says:[...says].slice(0,60),narSay:[...narSay]};});
  const d=drive;console.log(JSON.stringify(d).slice(0,4000));if(d.state==='run'||d.grade!=='A')console.log('TRACE',JSON.stringify(d.trace));
  ok('drive-complete',d.state!=='run'&&!d.pend&&d.title&&d.st.parked===1,{state:d.state,t:d.t,pend:d.pend,title:d.title,grade:d.grade,s:d.s,stuck:d.stuck});
  ok('drive-grade-A',d.grade==='A',{grade:d.grade,viol:d.viol,bumps:d.bumps,st:d.st});
  ok('events-fired',/kyb1:pull/.test(d.ev)&&/kyb1:gone/.test(d.ev)&&/pkn1:walk/.test(d.ev)&&/pkk1:out/.test(d.ev)&&/kyc1:ride/.test(d.ev)&&/kyc2:ride/.test(d.ev)&&/pkx1:walk/.test(d.ev)&&/pkx3:done/.test(d.ev)&&d.st.green,{ev:d.ev,green:d.st.green});
  ok('coach-speed-30',!d.narSay.length,{narSay:d.narSay,says:d.says.filter(s=>/時速/.test(s)).slice(0,12)});}
 // ---- 3 評分項目：教練的數字＋故意開快 ----
 if(want('eval')&&drive){const S=drive.st;
  ok('eval-values',S.busSeen&&!S.busViol&&S.narMax>0&&S.narMax<=32&&S.walkV>0&&S.walkV<=20&&S.oncV>0&&S.oncV<=20&&S.cycSeen&&(S.cycGap==null||S.cycGap>=1)&&S.truckV>0&&S.truckV<=30&&!S.pedViol&&S.rickV>0&&S.rickV<=20&&S.brMax>0&&S.brMax<=20,S);
  const lines=(drive.lines||[]).join('\n');ok('eval-lines',/公車/.test(lines)&&/窄巷/.test(lines)&&/行人/.test(lines)&&/腳踏車/.test(lines)&&/貨車/.test(lines)&&/人力車/.test(lines)&&/渡月橋/.test(lines)&&/停進了停車格/.test(lines),lines.slice(0,900));
  const b=await pg.evaluate(()=>{const D=window.__dojo,E=window.__ev;const i=D.LEVELS.findIndex(l=>l.key==='kyoto');const lv=D.LEVELS[i];const st=()=>lv._st;
   const drv=(kmh,untilS,maxT,lane)=>{let t=0;while(D.state()==='run'&&D.sim.s<untilS&&t<maxT){const c=D.sim,a=D.posAt(Math.min(c.s+8+Math.max(c.u,0)*.7,D.totalLen()-1),lane??1.5);let ang=Math.atan2(a.x-c.x,a.z-c.z)-c.psi;while(ang>Math.PI)ang-=2*Math.PI;while(ang<-Math.PI)ang+=2*Math.PI;
     const v=c.speed*3.6;D.runFrame(1/60,{thr:v<kmh-2?.6:0,brk:v>kmh+3?Math.min(.8,(v-kmh)/15):0,steer:Math.max(-1,Math.min(1,ang*2.2+(c.speed>4?c.beta*2.5:0))),analog:true,steerAnalog:true});t+=1/60;}return t;};
   const clear=()=>{D.runFrame(1/60,{thr:0,brk:1,steer:0});for(const n of st().npc)if(n.kind==='ped'||n.id==='kyt1'){n.hide=1;n.s=1e5;n.ph='done';}};
   // 公車要出站時從旁邊超過去
   D.manual=true;D.startLevel(i);D.teleport(220,35/3.6);drv(40,330,15,-.6);const bus=st().busViol,bv=E('GRU.v.map(x=>x.k).join(",")');
   // 窄巷 45、橋上 35
   D.startLevel(i);clear();D.teleport(680,40/3.6);drv(45,760,15);const nar=st().narMax;
   D.startLevel(i);clear();D.teleport(2010,35/3.6);drv(35,2120,15);const brm=st().brMax;
   return{bus,bv,nar,brm,state:D.state(),pend:st().pend&&st().pend.reason};});
  ok('eval-catches',b.bus===1&&/bus/.test(b.bv)&&b.nar>40&&b.brm>28,b);
  const p=await pg.evaluate(()=>{const D=window.__dojo,E=window.__ev;const i=D.LEVELS.findIndex(l=>l.key==='kyoto');D.manual=true;D.startLevel(i);const lv=D.LEVELS[i];
   D.teleport(2215,15/3.6);let t=0;while(D.state()==='run'&&t<30){D.runFrame(1/60,{thr:.25,brk:0,steer:0});t+=1/60;}const r=D.lastResult();return{state:D.state(),miss:lv._st.parkMiss,parked:lv._st.parked,grade:r&&r.grade};});
  ok('park-miss-ends-not-A',p.state!=='run'&&p.miss===1&&!p.parked&&p.grade!=='A',p);
  // 撞到腳踏車、人力車：失敗、文字對
  const h=await pg.evaluate(()=>{const D=window.__dojo,E=window.__ev;const i=D.LEVELS.findIndex(l=>l.key==='kyoto');const lv=D.LEVELS[i];const out={};
   for(const [id,s0,lane] of [['kyr1',1940,2.6]]){D.manual=true;D.startLevel(i);D.runFrame(1/60,{thr:0,brk:1,steer:0});for(const n of lv._st.npc)if(n.id.startsWith('pkx')||n.id==='ky1'||n.id==='ky2'){n.ph='done';n.hide=1;n.s=1e5;}D.teleport(s0,15/3.6);let t=0;
    while(D.state()==='run'&&t<12&&!lv._st.pend){const c=D.sim,a=D.posAt(Math.min(c.s+6,D.totalLen()-1),lane);let ang=Math.atan2(a.x-c.x,a.z-c.z)-c.psi;while(ang>Math.PI)ang-=2*Math.PI;while(ang<-Math.PI)ang+=2*Math.PI;D.runFrame(1/60,{thr:c.speed*3.6<15?.4:0,brk:0,steer:Math.max(-1,Math.min(1,ang*2.2))});t+=1/60;}
    out[id]={pend:lv._st.pend&&lv._st.pend.reason,lines:lv._st.pend&&lv._st.pend.lines&&lv._st.pend.lines[0],s:+D.sim.s.toFixed(1)};}return out;});
  ok('hit-rickshaw',h.kyr1.pend==='撞到人力車'&&/人力車/.test(h.kyr1.lines||''),h);
  // 貨車：對向有車時停在後面等，車過了才超（不能擦撞）
  const tk=await pg.evaluate(()=>{const D=window.__dojo,E=window.__ev;const i=D.LEVELS.findIndex(l=>l.key==='kyoto');const lv=D.LEVELS[i];D.manual=true;D.startLevel(i);D.runFrame(1/60,{thr:0,brk:1,steer:0});
   D.teleport(1360,25/3.6);E('(()=>{const t=TR.cars.find(t=>t.dir<0);t.s=sim.s+125;t.vBase=28/KMH;t.v=t.vBase;t.active=true;t.obj.visible=true;})()');
   const b0=E('CRX.bumpN');let t=0,minV=99,waited=false;while(D.state()==='run'&&D.sim.s<1445&&t<60){D.runFrame(1/60,D.coachPolicy());E('if(TR.on)trafficVisual(1/60)');t+=1/60;if(D.sim.s>1395&&D.sim.s<1425){minV=Math.min(minV,D.sim.speed*3.6);if(D.sim.speed<.3)waited=true;}}
   return{s:+D.sim.s.toFixed(1),t:+t.toFixed(1),bumps:E('CRX.bumpN')-b0,pend:lv._st.pend&&lv._st.pend.reason,waited,minV:+minV.toFixed(1),state:D.state()};});
  ok('truck-wait-oncoming',tk.s>=1445&&!tk.bumps&&!tk.pend&&tk.waited,tk);}
 // ---- 4 導航 ----
 if(want('nav')){const n=await pg.evaluate(()=>{const D=window.__dojo,E=window.__ev;const i=D.LEVELS.findIndex(l=>l.key==='kyoto');D.manual=true;D.startLevel(i);D.runFrame(1/60,{thr:0,brk:1,steer:0});
   const N=D.n1,C=N.cache();const at=s=>{const a=N.at(s);return{k:a.k,ns:Math.round(a.ns),to:JSON.stringify(a.to),at:JSON.stringify(a.at),road:JSON.stringify(a.road),rtype:a.rtype};};
   return{M:C.M.map(m=>m.k+'@'+Math.round(m.s)).join(' '),fin:Math.round(C.fin),s100:at(100),s400:at(400),s700:at(700),s1500:at(1500),s2050:at(2050),s2200:at(2200)};});
  console.log(JSON.stringify(n).slice(0,2000));
  ok('nav-maneuvers',/straight@160/.test(n.M)&&/right@486/.test(n.M)&&/left@1160/.test(n.M)&&/left@1980/.test(n.M)&&/dest@/.test(n.M),n.M);
  ok('nav-names',/国道9号/.test(n.s100.road)&&/住宅街/.test(n.s700.road)&&/嵯峨街道/.test(n.s1500.road)&&/渡月橋/.test(n.s2050.road)&&/嵐山/.test(n.s400.to),n);}
 // ---- 5 各畫質：建關、開幾段、沒有錯誤；人潮依畫質 ----
 if(want('hq')){const cr={};for(const hq of['off','on','ultra']){const e0=errs.length;const r=await pg.evaluate(async hq=>{const D=window.__dojo,E=window.__ev;E(`settings.hq='${hq}';HQL.drop=0;hqRefresh()`);const i=D.LEVELS.findIndex(l=>l.key==='kyoto');D.manual=true;D.startLevel(i);
    const raf=()=>new Promise(r=>requestAnimationFrame(r));const out=[];for(const s of[150,300,700,900,1430,1940,2060,2240]){D.teleport(s,20/3.6);for(let k=0;k<20;k++)D.runFrame(1/60,D.coachPolicy());E('updateCarVisual(1/60,performance.now());updateCamera(1/60,false);renderer.render(scene,camera)');await raf();out.push(E('renderer.info.render.calls'));}
    return{lvl:E('hqLevel()'),calls:out,crowd:E('KY.crowdN'),state:D.state()};},hq);
   cr[r.lvl]=r.crowd;ok('hq-'+hq,errs.length===e0&&r.calls.every(c=>c>0),Object.assign(r,{errs:errs.slice(e0,e0+3)}));}
  ok('crowd-tiers',cr[0]===16&&cr[1]===30&&cr[2]===44,cr);}
 // ---- 6 NPC：看得到＝撞得到（畫的位置＝判定的位置；人力車、腳踏車盒子＝模型大小） ----
 if(want('npc')){const r=await pg.evaluate(()=>{const D=window.__dojo,E=window.__ev,THREE=window.THREE;const i=D.LEVELS.findIndex(l=>l.key==='kyoto');D.manual=true;D.startLevel(i);D.runFrame(1/60,{thr:0,brk:1,steer:0});const lv=D.LEVELS[i];const bad=[],seen={};
   const chk=()=>{const st=lv._st;E('scene').updateMatrixWorld(true);for(const n of st.npc){if(n.hide)continue;const o=E('VIS3.objs')[n.id];if(!o){bad.push(n.id+':noObj');continue;}const P=E('visNpcPose')(n);if(Math.hypot(P.x-D.sim.x,P.z-D.sim.z)>60)continue;seen[n.id]=1;
     let v=o.visible,p=o.parent;while(p){if(!p.visible)v=false;p=p.parent;}if(!v&&!(n.id[0]==='p'))bad.push(n.id+':hidden');
     const w=new THREE.Vector3();o.getWorldPosition(w);if(Math.hypot(w.x-P.x,w.z-P.z)>.3)bad.push(n.id+':drawnAt+'+Math.hypot(w.x-P.x,w.z-P.z).toFixed(2));
     if(n.id==='kyr1'||n.id.startsWith('kyc')){const bb=new THREE.Box3().setFromObject(o),c=bb.getCenter(new THREE.Vector3()),l=E('locate')(c.x,c.z,Math.round(n.s)),sz=bb.getSize(new THREE.Vector3());
      const exp=n.id==='kyr1'?n.s+.69:n.s;if(Math.abs(l.s-exp)>.35||Math.abs(l.d-n.d)>.35)bad.push(n.id+':box@'+(l.s-exp).toFixed(2)+','+(l.d-n.d).toFixed(2));}}};
   for(const s of[200,280,640,700,760,830,1420,1945,1962,2045,2100]){D.teleport(s,0);for(const n of lv._st.npc){if(n.id==='kyc1'&&n.ph==='wait'&&s>=640){n.ph='ride';n.hide=0;n.s=s+30;}if((n.id==='kyc2'||n.id==='kyc3')&&n.ph==='wait'&&s>=640){n.ph='ride';n.hide=0;n.s=s+20+(n.id==='kyc3'?.6:0);}}
    for(let k=0;k<30;k++)D.runFrame(1/60,{thr:0,brk:1,steer:0});E('updateCarVisual(1/60,performance.now());visLvPose(L._st.npc,L)');chk();}
   return{bad,seen:Object.keys(seen).join(',')};});
  ok('npc-visible-at-collision',!r.bad.length&&/kyr1/.test(r.seen)&&/kyb1/.test(r.seen)&&/pkb1/.test(r.seen)&&/kyc/.test(r.seen),r);
  // 靜止的人潮都在牆外（車開不到）
  const w=await pg.evaluate(()=>{const D=window.__dojo,E=window.__ev;const i=D.LEVELS.findIndex(l=>l.key==='kyoto');D.manual=true;D.startLevel(i);const bad=[];
   for(const a of E('KY.crowd')){const l=E('locate')(a.x,a.z,0);const L2=E('locate');let best=null,bd=1e9;for(let s=0;s<D.totalLen();s+=4){const p=D.posAt(s,0),dd=(p.x-a.x)**2+(p.z-a.z)**2;if(dd<bd){bd=dd;best=s;}}const q=L2(a.x,a.z,best);if(!E(`wallAt(${q.s},${q.d}+Math.sign(${q.d})*-.3)`)&&!E(`wallAt(${q.s},${q.d})`))bad.push([a.key,+q.s.toFixed(1),+q.d.toFixed(2)]);}
   return{n:E('KY.crowd.length'),bad:bad.slice(0,8),nb:bad.length};});
  ok('crowd-behind-walls',w.n>0&&w.nb===0,w);}
 // ---- 6b 快照（指導模式用 JSON 複製 L._st）：st.npc 沒有函式；還原後公車（過了路口）、行人、轉進巷子的腳踏車位置朝向不變，畫的位置＝碰撞用的位置 ----
 if(want('snap')){const r=await pg.evaluate(()=>{const D=window.__dojo,E=window.__ev;const i=D.LEVELS.findIndex(l=>l.key==='kyoto');D.manual=true;D.startLevel(i);D.runFrame(1/60,{thr:0,brk:1,steer:0});const lv=D.LEVELS[i],K=lv.ky;
   const N=id=>lv._st.npc.find(n=>n.id===id);D.teleport(K.ALLEY-40,0);D.runFrame(1/60,{thr:0,brk:1,steer:0});
   Object.assign(N('kyb1'),{ph:'go',s:K.T1,ext:22,d:1.5,v:5,hide:0});Object.assign(N('kyc2'),{ph:'turn',s:K.ALLEY-1,d:3.2,turn:.8,hide:0});Object.assign(N('pkn1'),{ph:'walk',s:700,hide:0});
   Object.assign(N('pkk1'),{ph:'out',t:2,d:2.75,face:-Math.PI/2,hide:0});Object.assign(N('pkb2'),{hide:0});Object.assign(N('pkx2'),{ph:'walk',d:-1,hide:0});
   const ids=['kyb1','kyc2','pkn1','pkk1','pkb2','pkx2'],P=E('visNpcPose'),pose=()=>{const o={};for(const id of ids){const q=P(N(id));o[id]=[q.x,q.z,q.h];}return o;};
   const fn=lv._st.npc.filter(n=>Object.values(n).some(v=>typeof v==='function')).map(n=>n.id);const before=pose();
   const sn=E('snapshot()');E('restoreSnap')(sn,true);const after=pose(),bad=[];
   for(const id of ids){const a=before[id],b=after[id];const e=Math.hypot(a[0]-b[0],a[1]-b[1]),dh=Math.abs(Math.atan2(Math.sin(a[2]-b[2]),Math.cos(a[2]-b[2])));if(e>1e-6||dh>1e-6)bad.push(id+':pose+'+e.toFixed(2)+'/'+dh.toFixed(2));}
   // 畫的位置＝碰撞的位置（visLvPose 畫 VIS3 物件；腳踏車 kyHit 用 posAt(s,d).h＋turn，模型車頭朝 −x → 畫的朝向−π/2）
   E('updateCarVisual(1/60,performance.now());visLvPose(L._st.npc,L)');E('scene').updateMatrixWorld(true);const THREE=window.THREE;
   for(const id of ids){const n=N(id),o=E('VIS3.objs')[id];if(!o){bad.push(id+':noObj');continue;}const q=P(n),w=new THREE.Vector3();o.getWorldPosition(w);if(Math.hypot(w.x-q.x,w.z-q.z)>.3)bad.push(id+':drawnAt+'+Math.hypot(w.x-q.x,w.z-q.z).toFixed(2));}
   const k=N('kyc2'),kp=D.posAt(k.s,k.d),kh=kp.h+(k.turn||0),dh=Math.atan2(Math.sin(E('VIS3.objs').kyc2.rotation.y-Math.PI/2-kh),Math.cos(E('VIS3.objs').kyc2.rotation.y-Math.PI/2-kh));if(Math.abs(dh)>1e-3)bad.push('kyc2:heading+'+dh.toFixed(2));
   const bp=P(N('kyb1')),bt=D.posAt(K.T1,0);const busPast=Math.hypot(bp.x-bt.x,bp.z-bt.z)>15;
   for(let k2=0;k2<20;k2++)D.runFrame(1/60,{thr:0,brk:1,steer:0});
   return{fn,bad,busPast,state:D.state(),err:E('KY.err')};});
  ok('snapshot-restore',!r.fn.length&&!r.bad.length&&r.busPast&&r.state==='run'&&r.err===0,r);}
 // ---- 7 英文 ----
 if(want('en')){const r=await pg.evaluate(()=>{const E=window.__ev;const lv=E("LEVELS.find(l=>l.key==='kyoto')");const T=s=>{const was=E('I18N.on');E('I18N.on=true');try{return E('i18nT')(s);}finally{E('I18N.on='+was);}};
   const strs=[lv.name,lv.tag,lv.short,lv.scene,lv.goal,...lv.tips,...lv.zones.flatMap(z=>[z.name,z.say]),...lv.signs.map(s=>s.say),E("g20RegionName(LEVELS.find(l=>l.key==='kyoto'))"),'嵐山','自転車を除く'];
   for(const st of[{busSeen:1,busViol:0,narMax:28,walkV:15,oncV:18,cycSeen:1,cycGap:1.3,truckV:25,rickV:12,brMax:15,parked:1},{busSeen:1,busViol:1,narMax:48,walkV:35,oncV:33,cycSeen:1,cycGap:.4,truckV:45,rickV:30,brMax:34,parked:0,pedViol:1},{cycSeen:1}])
    for(const f of lv.evalParts){const x=f(st);if(x){strs.push(x.line);strs.push(x.stat[0]);strs.push(String(x.stat[1]));}}
   for(const k of['cyc','rick','ped','bus'])strs.push(...E('v19Fail')(k));
   const src=E("kyTick.toString()+kyCoach.toString()");const lits=[...src.matchAll(/'([^'\n]*[㐀-鿿][^'\n]*)'/g)].map(m=>m[1]).filter(s=>!/^[\s：✓]/.test(s)&&!/(時速|只有) $/.test(s));for(const s of lits)strs.push(s);
   const p=E('document.querySelector("#v19Opt p.fine")');const bad=[];
   for(const s of strs){if(!s)continue;const t=T(s);if(/[㐀-鿿]/.test(t.replace(/[（(][^)）]*[)）]/g,''))&&!/渡月橋|嵐山|中之島|自転車を除く|一方通行|止まれ|踏切|横断歩道|嵯峨|五条|徐行/.test(t))bad.push([s.slice(0,40),t.slice(0,60)]);}
   const nums=['窄巷速限 30：保持時速 25 左右','保持時速 25，眼睛看遠方'].map(s=>[s,T(s)]).filter(x=>/[㐀-鿿]/.test(x[1]));
   return{n:strs.length,bad:bad.slice(0,14),nb:bad.length,nums};});
  ok('en-translated',r.nb===0&&!r.nums.length,r);}
 // ---- 8 標誌：富士／沖繩的日本標誌不再是空白菱形；背板換成同形狀 ----
 if(want('sign')){const r=await pg.evaluate(()=>{const D=window.__dojo,E=window.__ev;const out={};for(const key of['fuji','okinawa','kyoto']){const i=D.LEVELS.findIndex(l=>l.key===key);D.manual=true;D.startLevel(i);
   const lv=D.LEVELS[i],syms=lv.signs.map(s=>s.sym);out[key]={syms:syms.join(','),swapped:E('KYS.n'),need:syms.filter(s=>{const sh=E('KYS.shape')[s];return sh&&sh!=='dia';}).length,jp:syms.filter(s=>E('KYS.tex')[s]).length};}return out;});
  ok('signs-jp',Object.values(r).every(x=>x.swapped===x.need)&&r.fuji.jp>=3&&r.okinawa.jp>=1,r);}
 ok('no page errors',!errs.length,errs.slice(0,6));
 const nf=res.filter(r=>!r[1]).length;console.log(`tkyoto: ${res.length-nf}/${res.length} PASS`);await br.close();process.exit(nf?1:0);})();
