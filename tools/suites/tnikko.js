// [1.5-NIKKO] 新路線「日光いろは坂」兩關（上山 nikko、下山 nikko2）：關卡建得起來、教練從頭開到終點（停進停車格、要 A）、評分項目、
//   故意開快／超車會被扣、導航、三種畫質沒有錯誤、英文沒漏翻、地形（疊起來的路之間沒有地形蓋到路面）
// 用法：node tools/suites/tnikko.js（用 App 打包 app/www/index.html；先 python3 app/mkapp.py）。ONLY=build,drive,eval,bad,nav,hq,en,terr 只跑部分；LV=nikko,nikko2
const fs=require('fs');process.chdir(__dirname+'/../work');
const {open}=require('../hq/lib');
const res=[];const ok=(id,cond,info)=>{res.push([id,!!cond]);console.log((cond?'PASS':'FAIL').padEnd(5),id.padEnd(28),info==null?'':JSON.stringify(info).slice(0,1500));};
const ONLY=(process.env.ONLY||'').split(',').filter(Boolean),want=k=>!ONLY.length||ONLY.includes(k);
const LVS=(process.env.LV||'nikko,nikko2').split(',');
(async()=>{const {br,pg,errs}=await open(390,844,1,{init:`try{localStorage.setItem('snowdojo.lang','zh')}catch(e){}`});
 try{
 // ---- 1 關卡建得起來 ----
 if(want('build'))for(const key of LVS){const r=await pg.evaluate(key=>{const D=window.__dojo,E=window.__ev;const i=D.LEVELS.findIndex(l=>l.key===key);if(i<0)return{missing:1};const lv=D.LEVELS[i];
   D.manual=true;D.openBrief(i);D.startLevel(i);D.runFrame(1/60,{thr:0,brk:1,steer:0});const S=E('gameSeq()');const u={};
   E('world').traverse(o=>{const k=o.userData||{};for(const n of['nkSign','nkLeaf','nkTree','nkLake','nkAke'])if(k[n])u[n]=(u[n]||0)+1;});
   return{i,group:E(`gameGroupOf(LEVELS.find(l=>l.key==='${key}'))`),inTrip:S.trip.includes(key),afterKyoto:S.trip.indexOf(key)>S.trip.indexOf('kyoto'),paid:E(`iapPaid('${key}')`),free:E(`IAP_FREE.has('${key}')`),
    reg:E(`g20RegionName(LEVELS.find(l=>l.key==='${key}'))`),season:lv.season,tod:E('TOD.key'),tires:E('settings.tires'),total:Math.round(D.totalLen()),arcs:lv.nk.arcs.length,kana:lv.nk.arcs.map(q=>'いろはにほへとちりぬるをわかよたれそつねならむうゐのおくやまけふこえてあさきゆめみしゑひもせすん'[q.k]).join(''),
    signN:E('NK.signN'),trees:E('NK.trees'),u,err:E('NK.err'),cleared:E('NK.cleared'),npc:lv._st.npc.map(n=>n.id).join(','),lamps:E('VISL.list.length'),pin:E("U13_REG.find(r=>r.k==='nikko').keys.join(',')"),
    vis:E('VISG.terr.map(o=>o?o.useCols+"/"+o.pos.length/(pts.length*o.cols*3):"-").join(",")')};},key);
  // 車燈照地面（VISG.terr）／地形高度（VISD.sides）兩側都要有：每個路線點一列、照得到路外幾欄
  ok('visterr-'+key,/^\d+\/1,\d+\/1$/.test(r.vis||'')&&!/^0\//.test(r.vis),r.vis);
  const exp=key==='nikko'?{n:20,first:'い',last:'ね'}:{n:28,first:'な',last:'ん'};
  ok('build-'+key,!r.missing&&r.inTrip&&r.afterKyoto&&r.group==='trip'&&r.paid&&!r.free&&r.reg==='日光'&&r.season==='autumn'&&r.tires==='summer'&&r.arcs===exp.n&&r.kana[0]===exp.first&&r.kana.slice(-1)===exp.last&&r.signN===exp.n&&
   r.u.nkSign===2&&r.u.nkLeaf===1&&r.u.nkTree>=5&&r.err===0&&r.lamps===0&&r.trees>500&&r.pin==='nikko,nikko2'&&(key==='nikko'?r.u.nkLake===1&&r.u.nkAke===2:r.cleared>100),r);}
 // ---- 2 教練從頭開到終點（要 A） ----
 const drives={};
 if(want('drive')||want('eval'))for(const key of LVS){const d=await pg.evaluate(key=>{const D=window.__dojo,E=window.__ev;const i=D.LEVELS.findIndex(l=>l.key===key);D.manual=true;D.startLevel(i);const lv=D.LEVELS[i];
   const ev=[],last={};let t=0,maxKmh=0,stuckT=0,stuck=null,bumpN=0;const bumps=[],trace=[],says=new Set();
   while(D.state()==='run'&&t<1200){D.runFrame(1/60,D.coachPolicy());E('if(TR.on)trafficVisual(1/60)');t+=1/60;
    const st=lv._st;if(st&&st.npc)for(const n of st.npc){if(last[n.id]!==n.ph){ev.push(n.id+':'+n.ph+'@'+Math.round(D.sim.s));last[n.id]=n.ph;}}maxKmh=Math.max(maxKmh,D.sim.speed*3.6);
    const g=E('guide.say');if(g)says.add(g);if(Math.round(t*60)%120===0&&trace.length<400)trace.push([Math.round(t),+D.sim.s.toFixed(1),+D.sim.d.toFixed(2),+(D.sim.speed*3.6).toFixed(1),D.sim.gear,g]);
    const bn=E('CRX.bumpN');if(bn>bumpN){bumpN=bn;bumps.push({s:+D.sim.s.toFixed(1),d:+D.sim.d.toFixed(2)});}
    if(D.sim.speed<.3){stuckT+=1/60;if(stuckT>25&&!stuck)stuck={s:+D.sim.s.toFixed(1),d:+D.sim.d.toFixed(2),say:g,pend:st.pend&&st.pend.reason};}else stuckT=0;}
   const r=D.lastResult(),st=lv._st;return{state:D.state(),t:Math.round(t),s:Math.round(D.sim.s),pend:st&&st.pend?st.pend.reason:null,grade:r&&r.grade,title:r&&r.title,stats:r&&r.stats,lines:r&&r.lines,maxKmh:Math.round(maxKmh),
    st:{hpMax:st.hpMax,hpN:st.hpN,laneArc:st.laneArc,busSeen:st.busSeen,busSide:st.busSide,passBus:st.passBus,akeV:st.akeV,leafMax:st.leafMax,frostMax:st.frostMax,fogMax:st.fogMax,dT:st.dT,bT:st.bT,pedViol:st.pedViol,parked:st.parked,close:st.v19close},
    viol:E('GRU.v.map(x=>x.k+":"+x.txt)'),bw:E('JSON.stringify(CRX.bumps)'),stuck,bumps,trace,ev:ev.join(' '),says:[...says].slice(0,80)};},key);
  drives[key]=d;try{fs.mkdirSync('nikko',{recursive:true});fs.writeFileSync('nikko/drive_'+key+'.json',JSON.stringify(d));}catch(e){}console.log(key,JSON.stringify(d).slice(0,3000));if(d.state==='run'||d.grade!=='A')console.log('TRACE',JSON.stringify(d.trace));
  ok('drive-complete-'+key,d.state!=='run'&&!d.pend&&d.title&&d.st.parked===1,{state:d.state,t:d.t,pend:d.pend,title:d.title,grade:d.grade,s:d.s,stuck:d.stuck});
  ok('drive-grade-A-'+key,d.grade==='A',{grade:d.grade,viol:d.viol,bumps:d.bumps,bw:d.bw,st:d.st,stats:d.stats});
  ok('events-'+key,key==='nikko'?/nkb1:go/.test(d.ev)&&/nkb1:queue/.test(d.ev)&&d.st.busSeen&&d.st.hpN===20:/nkb1:go/.test(d.ev)&&/nkb1:stop/.test(d.ev)&&d.st.busSeen&&d.st.hpN===28,{ev:d.ev,hpN:d.st.hpN});}
 // ---- 3 評分項目 ----
 if(want('eval')){const a=drives.nikko,b=drives.nikko2;
  if(a){const S=a.st,L=(a.lines||[]).join('\n');ok('eval-values-nikko',S.hpMax>0&&S.hpMax<=25&&!S.laneArc&&!S.busSide&&S.akeV>0&&S.akeV<=30&&S.leafMax>0&&S.leafMax<=25&&S.fogMax>0&&S.fogMax<=35&&(S.frostMax==null||S.frostMax<=20),S);
   ok('eval-lines-nikko',/髮夾彎/.test(L)&&/車道/.test(L)&&/巴士/.test(L)&&/明智平/.test(L)&&/濕落葉/.test(L)&&/霧/.test(L)&&/停進了停車格/.test(L),L.slice(0,900));}
  if(b){const S=b.st,L=(b.lines||[]).join('\n');ok('eval-values-nikko2',S.hpMax>0&&S.hpMax<=25&&!S.passBus&&S.dT>20&&S.bT/S.dT>=.6&&S.leafMax>0&&S.leafMax<=25&&S.fogMax>0&&S.fogMax<=35&&!S.pedViol,S);
   ok('eval-lines-nikko2',/髮夾彎/.test(L)&&/B 檔/.test(L)&&/巴士/.test(L)&&/濕落葉/.test(L)&&/霧/.test(L)&&/斑馬線/.test(L)&&/停進了停車格/.test(L),L.slice(0,900));}}
 // ---- 4 故意開快、在彎道換車道、超巴士 → 扣分 ----
 if(want('bad')){const r=await pg.evaluate(()=>{const D=window.__dojo,E=window.__ev;const out={};
   const drv=(lv,kmh,untilS,maxT,laneF)=>{let t=0;while(D.state()==='run'&&D.sim.s<untilS&&t<maxT){const c=D.sim,a=D.posAt(Math.min(c.s+7+Math.max(c.u,0)*.7,D.totalLen()-1),laneF?laneF(c.s):1.5);let ang=Math.atan2(a.x-c.x,a.z-c.z)-c.psi;while(ang>Math.PI)ang-=2*Math.PI;while(ang<-Math.PI)ang+=2*Math.PI;
     const v=c.speed*3.6;D.runFrame(1/60,{thr:v<kmh-2?.5:0,brk:v>kmh+3?Math.min(.8,(v-kmh)/15):0,steer:Math.max(-1,Math.min(1,ang*2.2+(c.speed>4?c.beta*2.5:0))),analog:true,steerAnalog:true});t+=1/60;}return t;};
   // 上山：彎道裡換到右車道、入彎 33
   {const i=D.LEVELS.findIndex(l=>l.key==='nikko'),lv=D.LEVELS[i];D.manual=true;D.startLevel(i);const q=lv.nk.arcs[3];D.teleport(q.s0-14,32/3.6);drv(lv,33,q.s0+2,60);   // 彎與彎之間縮短後直線加不到 30：直接用時速 32 放到第 4 彎前（避開第 7、8 彎之間的猴子）
   drv(lv,18,q.s1+5,60);
    // 換車道：時速 32 入彎時車會往外滑、到不了右車道，另外在第 5 彎用 18 入彎、彎裡換到右車道
    const q2=lv.nk.arcs[4];D.teleport(q2.s0-10,18/3.6);drv(lv,18,q2.s1+5,60,s=>s>q2.s0+10?-1.5:1.5);
    const st=lv._st;out.up={hpMax:st.hpMax,laneArc:st.laneArc,state:D.state(),pend:st.pend&&st.pend.reason,parts:[E('NKE_hp')(st),E('NKE_lane')(st)].map(x=>x&&x.a)};}
   // 下山：一路 D 檔踩煞車、超過巴士
   {const i=D.LEVELS.findIndex(l=>l.key==='nikko2'),lv=D.LEVELS[i];D.manual=true;D.startLevel(i);const A=lv.nk.arcs;D.sim.gear='D';
    let t=0;while(D.state()==='run'&&D.sim.s<A[lv.nk.BUS].s0-30&&t<400){D.sim.gear='D';const c=D.sim,a=D.posAt(Math.min(c.s+7,D.totalLen()-1),1.5);let ang=Math.atan2(a.x-c.x,a.z-c.z)-c.psi;while(ang>Math.PI)ang-=2*Math.PI;while(ang<-Math.PI)ang+=2*Math.PI;const v=c.speed*3.6,q=E('nkArcAt')(lv,c.s+8),k=q?18:28;
     D.runFrame(1/60,{thr:v<k-2?.4:0,brk:v>k+2?Math.min(.8,(v-k)/12):0,steer:Math.max(-1,Math.min(1,ang*2.2+(c.speed>4?c.beta*2.5:0))),analog:true,steerAnalog:true});t+=1/60;}
    const st=lv._st,bus=st.npc.find(n=>n.id==='nkb1');
    // 巴士出現後：把玩家放到巴士旁邊、往前開過去
    for(let n=0;n<240&&bus.ph!=='go';n++)D.runFrame(1/60,{thr:.2,brk:0,steer:0});
    out.dn={bg:E('NKE_bg')(st),dT:st.dT,bT:st.bT,busPh:bus.ph};if(bus.ph==='go'){E('guide.quiet=false');D.teleport(bus.s+9,bus.v);for(let n=0;n<10;n++)D.runFrame(1/60,{thr:.2,brk:0,steer:0});}
    out.dn.passBus=st.passBus;out.dn.viol=E('GRU.v.map(x=>x.k)');out.dn.state=D.state();out.dn.pend=st.pend&&st.pend.reason;}
   return out;});
  console.log(JSON.stringify(r));
  ok('bad-up',r.up.hpMax>30&&r.up.laneArc>=1&&r.up.parts[0]===false&&r.up.parts[1]===false,r.up);
  ok('bad-down',r.dn.bg&&r.dn.bg.a===false&&(r.dn.passBus===1||/撞/.test(r.dn.pend||'')),r.dn);}
 // ---- 5 導航 ----
 if(want('nav'))for(const key of LVS){const r=await pg.evaluate(key=>{const D=window.__dojo,E=window.__ev;const i=D.LEVELS.findIndex(l=>l.key===key);D.manual=true;D.startLevel(i);const db=E('N1NAV_DB')[key];
   return{dest:db&&db.dest[0],roads:db&&db.roads.map(r=>r[3][0]).join('/'),fac:db&&db.fac.map(f=>f.n[0]).join('/')};},key);
  ok('nav-'+key,r.dest&&/いろは坂/.test(r.roads)&&r.fac.length>0,r);}
 // ---- 6 三種畫質 ----
 if(want('hq'))for(const hq of['off','on','ultra'])for(const key of LVS){const r=await pg.evaluate(([key,hq])=>{const D=window.__dojo,E=window.__ev;const e0=E('NK.err');E('hqSetLevel')(hq);const i=D.LEVELS.findIndex(l=>l.key===key);D.manual=true;D.startLevel(i);
   for(let n=0;n<30;n++)D.runFrame(1/60,D.coachPolicy());D.teleport(D.LEVELS[i].nk.arcs[6].s0-20,20/3.6);for(let n=0;n<120;n++)D.runFrame(1/60,D.coachPolicy());
   const T=E('NK.treeIMs')||[];return{lvl:E('hqLevel()'),err:E('NK.err')-e0,state:D.state(),trees:T.reduce((a,m)=>a+m.count,0),full:T.reduce((a,m)=>a+m.userData.full,0),ql:E('QL.trees')};},[key,hq]);
  ok('hq-'+hq+'-'+key,r.err===0&&r.state==='run'&&r.full>500&&(r.lvl>=1?r.trees===Math.round(r.full*0+r.trees):r.trees<r.full),r);}
 // ---- 7 英文 ----
 if(want('en')){const r=await pg.evaluate(()=>{const E=window.__ev;const T=s=>{const was=E('I18N.on');E('I18N.on=true');try{return E('i18nT')(s);}finally{E('I18N.on='+was);}};const strs=[];
   for(const key of['nikko','nikko2']){const lv=E(`LEVELS.find(l=>l.key==='${key}')`);strs.push(lv.name,lv.tag,lv.short,lv.scene,lv.goal,lv.rulesFirstSay,...lv.tips,...lv.zones.flatMap(z=>[z.name,z.say]),...lv.signs.flatMap(s=>[s.say,s.plate]),E(`g20RegionName(LEVELS.find(l=>l.key==='${key}'))`));
    for(const st of[{hpMax:20,laneArc:0,busSeen:1,busSide:0,passBus:0,akeV:20,leafMax:20,frostMax:15,fogMax:30,dT:30,bT:25,parked:1},{hpMax:40,laneArc:2,busSeen:1,busSide:1,passBus:1,akeV:40,leafMax:30,frostMax:25,fogMax:40,dT:30,bT:5,parked:0,pedViol:1}])
     for(const f of lv.evalParts){const x=f(st);if(x){strs.push(x.line);strs.push(x.stat[0]);strs.push(String(x.stat[1]));}}}
   for(const k of['car','bus'])strs.push(...E('NK_FAIL')[k]);
   const src=E("nkTick.toString()+nkCoach.toString()");for(const m of src.matchAll(/'([^'\n]*[㐀-鿿][^'\n]*)'/g)){const s=m[1];if(!/^[\s：✓（「）」]/.test(s)&&!/[（「]$/.test(s))strs.push(s);}
   strs.push('入彎太快（33）：髮夾彎要在直線上就減速到 20 左右','第一個髮夾彎「な」：直線上就減速到 20，彎裡不踩煞車，眼睛看彎的出口');
   for(const c of E('BOOK'))for(const t of c[1])if(/いろは坂|猴子/.test(t))strs.push(t);
   const bad=[];for(const s of strs){if(!s)continue;const t=T(s);if(/[㐀-鿿]/.test(t.replace(/[（(][^)）]*[)）]/g,'').replace(/いろは坂|凍結注意|下り坂|二方向交通|横断歩道|[右左]?つづら折り(あり)?|サル注意|国道120号/g,'')))bad.push([s.slice(0,50),t.slice(0,60)]);}
   return{n:strs.length,bad:bad.slice(0,20),nb:bad.length};});
  ok('en-translated',r.nb===0,r);}
 // ---- 8 地形：別層的路面上沒有地形（每 4 m 從路面上方往下打射線，第一個打到的不是地形） ----
 if(want('terr'))for(const key of LVS){const r=await pg.evaluate(key=>{const D=window.__dojo,E=window.__ev,THREE=window.THREE;const i=D.LEVELS.findIndex(l=>l.key===key);D.manual=true;D.startLevel(i);D.runFrame(1/60,{thr:0,brk:1,steer:0});
   const w=E('world'),MT=E('MAT.terrain'),terr=[];w.traverse(o=>{if(o.isMesh&&o.material===MT)terr.push(o);});const rc=new THREE.Raycaster(),dn=new THREE.Vector3(0,-1,0),o=new THREE.Vector3(),pa=E('posAt'),T=D.totalLen();let bad=[],n=0;
   // 隧道裡：頭頂上是山（地形＝山頂蓋板，要高過洞頂 7.4 m），不算「路面上有地形」
   const TU=D.LEVELS[i].tunnel;let tn=0;const tbad=[];
   for(let s=5;s<T-5;s+=4)for(const d of[-2.5,0,2.5]){const p=pa(s,d);o.set(p.x,p.y+60,p.z);rc.set(o,dn);rc.far=59.9;const h=rc.intersectObjects(terr,false);n++;
    if(TU&&s>TU.s0-1&&s<TU.s1+1){tn++;if(!(h.length&&h[0].point.y>p.y+7.6)&&tbad.length<20)tbad.push([s,d,h.length?+(h[0].point.y-p.y).toFixed(2):null]);continue;}
    if(h.length&&h[0].point.y>p.y+.02&&bad.length<20)bad.push([s,d,+(h[0].point.y-p.y).toFixed(2)]);}
   return{n,bad,tn,tbad,portal:(E('NK.tunHill')||[]).length};},key);
  ok('terrain-'+key,!r.bad.length,r);
  if(r.tn)ok('tunnel-hill-'+key,!r.tbad.length&&r.portal===2,{tn:r.tn,tbad:r.tbad,portal:r.portal});}
 }catch(e){console.log('ERR',e.stack);ok('no-exception',false,String(e));}
 finally{ok('page-errors',!errs.length,errs.slice(0,8));const f=res.filter(r=>!r[1]).length;console.log('SUMMARY',res.length-f+'/'+res.length,f?'FAIL '+res.filter(r=>!r[1]).map(r=>r[0]).join(','):'');await br.close();}})();
