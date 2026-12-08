// [1.3-FUJI] 新路線「東京 → 富士山・河口湖」：關卡建得起來、教練從頭開到終點完成（停進停車格）、評分項目觸發、導航與看板、各畫質沒錯誤、英文沒有漏翻
// 用法：node tools/suites/tfuji.js（用 App 打包 app/www/index.html；先 python3 app/mkapp.py）。ONLY=build,drive,eval,nav,hq,en 只跑部分
const fs=require('fs');process.chdir(__dirname+'/../work');
const {open}=require('../hq/lib');
const res=[];const ok=(id,cond,info)=>{res.push([id,!!cond]);console.log((cond?'PASS':'FAIL').padEnd(5),id.padEnd(28),info==null?'':JSON.stringify(info).slice(0,900));};
const ONLY=(process.env.ONLY||'').split(',').filter(Boolean),want=k=>!ONLY.length||ONLY.includes(k);
(async()=>{const {br,pg,errs}=await open(390,844,1,{init:`try{localStorage.setItem('snowdojo.lang','zh')}catch(e){}`});
 const E=s=>pg.evaluate(s=>window.__ev(s),s);
 // ---- 1 關卡建得起來：LEVELS、群組、上鎖（完整版）、地區、世界物件 ----
 if(want('build')){const r=await pg.evaluate(()=>{const D=window.__dojo,E=window.__ev;const i=D.LEVELS.findIndex(l=>l.key==='fuji');if(i<0)return{missing:1};const lv=D.LEVELS[i];
   D.manual=true;D.openBrief(i);D.startLevel(i);D.runFrame(1/60,{thr:0,brk:1,steer:0});
   const S=E('gameSeq()');const W=E('world');let lake=0,refl=0,leaf=0,meshes=0;W.traverse(o=>{if(o.userData.fjLake)lake++;if(o.userData.fjLeaf)leaf=o.count;if(o.isMesh)meshes++;});
   return{i,group:E("gameGroupOf(LEVELS.find(l=>l.key==='fuji'))"),inTrip:S.trip.includes('fuji'),paid:E("iapPaid('fuji')"),free:E("IAP_FREE.has('fuji')"),region:lv.region,regName:E("g20RegionName(LEVELS.find(l=>l.key==='fuji'))"),lat:lv.lat,lng:lv.lng,season:lv.season,tod:E('TOD.key'),
    total:Math.round(D.totalLen()),fuji:E('FJ.fuji.visible'),lake,refl,leaf,meshes,cleared:E('FJ.cleared'),rings:E('FJ.rings.length+":"+FJ.rings[0].scale.y'),refl:E('FJ.refl&&FJ.refl.parent===scene&&FJ.reflOn?1:0'),gx:E('GX.r.length'),npc:lv._st.npc.map(n=>n.id).join(','),tag:lv.tag,
    surfLeaf:E("LEVELS.find(l=>l.key==='fuji').surf(3320)"),surfFrost:E("LEVELS.find(l=>l.key==='fuji').surf(3460)"),signs:lv.signs.length,boards:lv.boards.length};});
  ok('build',!r.missing&&r.inTrip&&r.group==='trip'&&r.paid&&!r.free&&r.region==='fuji'&&r.regName==='山梨'&&r.lat&&r.lng&&r.season==='autumn'&&r.fuji&&r.lake===1&&r.refl===1&&r.leaf>300&&r.surfLeaf==='leaves'&&r.surfFrost==='frost'&&r.total>3900&&r.rings==='3:0.6',r);
  // 其他關卡看不到富士山
  const o=await pg.evaluate(()=>{const D=window.__dojo,E=window.__ev;const i=D.LEVELS.findIndex(l=>l.key==='kyushu');D.startLevel(i);D.runFrame(1/60,{thr:0,brk:1,steer:0});return{fuji:E('FJ.fuji.visible'),refl:E('!!(FJ.refl&&(FJ.refl.visible||FJ.reflOn))'),ringY:E('FJ.rings[0].scale.y')};});
  ok('fuji-only-on-route',!o.fuji&&!o.refl&&o.ringY===1,o);}
 // ---- 2 教練從頭開到終點：完成、停進停車格、事件都有發生、沒有事故 ----
 let drive=null;
 if(want('drive')||want('eval')){drive=await pg.evaluate(()=>{const d0trace=tr=>{const o=[];let last=null;for(const x of tr){const k=x[1];if(last!=null&&Math.abs(k-last)<1&&o.length&&o[o.length-1][0]==='same')continue;o.push(x);last=k;}return o;};const D=window.__dojo,E=window.__ev;const i=D.LEVELS.findIndex(l=>l.key==='fuji');D.manual=true;D.startLevel(i);const lv=D.LEVELS[i];
   const ev=[],last={};let t=0,maxKmh=0,stuckT=0,stuck=null,bumpN=0;const bumps=[],trace=[];const says=new Set();
   while(D.state()==='run'&&t<900){D.runFrame(1/60,D.coachPolicy());E('if(TR.on)trafficVisual(1/60)');t+=1/60;   // 車流的模型位置每幀更新（遊戲本身在 requestAnimationFrame 裡做；這裡同步跑很多幀，不更新的話 N5 會撞到車流的舊位置）
const st=lv._st;if(st&&st.npc)for(const n of st.npc){if(last[n.id]!==n.ph){ev.push(n.id+':'+n.ph+'@'+Math.round(D.sim.s));last[n.id]=n.ph;}}maxKmh=Math.max(maxKmh,D.sim.speed*3.6);
    const g=E('guide.say');if(g)says.add(g);if(Math.round(t*60)%300===0&&trace.length<80){const c=D.sim;trace.push([Math.round(t),+c.s.toFixed(1),+c.d.toFixed(2),+(c.speed*3.6).toFixed(1),c.gear,g,E('JSON.stringify([TR.lead?[+TR.lead.dist.toFixed(1),+TR.lead.gap.toFixed(1)]:null,TR.cars.filter(t=>t.active).map(t=>[t.dir,+t.s.toFixed(1),+t.d.toFixed(1),+(t.v*3.6).toFixed(1)]),L._st.etc140,L._st.pend&&L._st.pend.reason])'),JSON.stringify(D.coachPolicy())]);}const bn=E('CRX.bumpN');if(bn>bumpN){bumpN=bn;bumps.push({s:+D.sim.s.toFixed(1),d:+D.sim.d.toFixed(2),why:E('CRX.bumps[CRX.bumps.length-1]'),near:E(`N5.stat.filter(b=>b.s1>${D.sim.s-15}&&b.s0<${D.sim.s+15}).map(b=>{const l=locate(b.x,b.z,${Math.round(D.sim.s)});return [b.kind,+l.s.toFixed(1),+l.d.toFixed(2),+b.hl.toFixed(2),+b.hw.toFixed(2),b.h]})`)});}
    if(D.sim.speed<.3){stuckT+=1/60;if(stuckT>5&&!stuck)stuck={n5:E(`JSON.stringify({stat:N5.stat.filter(b=>b.s1>sim.s-12&&b.s0<sim.s+12).map(b=>{const l=locate(b.x,b.z,Math.round(sim.s));return[b.kind,+l.s.toFixed(1),+l.d.toFixed(2),+b.hl.toFixed(2),+b.hw.toFixed(2),b.h]}),bodies:n5Bodies().map(q=>{const l=locate(q.B.x,q.B.z,Math.round(sim.s));return[q.kind,+l.s.toFixed(1),+l.d.toFixed(2),q.B.hl,q.B.hw,q.o&&q.o.userData&&q.o.userData.type]}),hold:sim.hold,rHold:sim.rHold,wall:wallAt(sim.s+3,sim.d),wallP:WA.p,thr:sim.thr,u:sim.u,crx:CRX.kind,inC:CRX.inC})`),s:+D.sim.s.toFixed(1),d:+D.sim.d.toFixed(2),say:g,gear:D.sim.gear,lead:E('TR.lead?[+TR.lead.dist.toFixed(1),+TR.lead.gap.toFixed(1)]:null'),tr:E('TR.cars.filter(t=>t.active).map(t=>[t.dir,+t.s.toFixed(1),+t.d.toFixed(1),+(t.v*3.6).toFixed(1)])'),npc:lv._st.npc.filter(n=>!n.hide).map(n=>n.id+':'+Math.round(n.s)+':'+n.ph),obs:E('L.obstacle.s'),wall:D.sim.onWall};}else stuckT=0;}
   const r=D.lastResult(),st=lv._st;return{state:D.state(),t:Math.round(t),s:Math.round(D.sim.s),pend:st&&st.pend?st.pend.reason:null,grade:r&&r.grade,title:r&&r.title,stats:r&&r.stats,lines:r&&r.lines,maxKmh:Math.round(maxKmh),
    st:{mergeV:st.mergeV,tunV:st.tunV,lakeMax:st.lakeMax,busV:st.busV,parkMax:st.parkMax,cycGap:st.cycGap,cycSeen:st.cycSeen,curveMax:st.curveMax,slipMax:st.slipMax,badStop:st.badStop,parked:st.parked,etcMax:st.etcMax,pedViol:st.pedViol,green:st.green,obV:st.obV,v19close:st.v19close},
    viol:E('GRU.v.map(x=>x.k+":"+x.txt)'),stuck,bumps,trace:d0trace(trace),ev:ev.join(' '),says:[...says].slice(0,40)};});
  const d=drive;console.log(JSON.stringify(d).slice(0,3000));if(d.state==='run')console.log('TRACE',JSON.stringify(d.trace));
  ok('drive-complete',d.state!=='run'&&!d.pend&&d.title&&/抵達|安全/.test(d.title)&&d.st.parked===1,{state:d.state,t:d.t,pend:d.pend,title:d.title,grade:d.grade,parked:d.st.parked,s:d.s});
  ok('drive-grade-A',d.grade==='A',{grade:d.grade,viol:d.viol,bumps:d.bumps,st:d.st});
  ok('events-fired',/m1:go/.test(d.ev)&&/fj3:walk/.test(d.ev)&&/fjc:ride/.test(d.ev)&&/fb2:go/.test(d.ev)&&/ky1:walk/.test(d.ev)&&d.st.green,{ev:d.ev,green:d.st.green});}
 // ---- 3 評分項目觸發（教練的數字＋故意開快的情境） ----
 if(want('eval')&&drive){const d=drive,S=d.st;
  ok('eval-values',S.mergeV>=60&&S.tunV>0&&S.tunV<=72&&S.lakeMax>0&&S.lakeMax<=45&&S.busV>0&&S.busV<=25&&S.parkMax>0&&S.curveMax>0&&S.curveMax<=42&&S.slipMax>0&&S.slipMax<=40&&!S.badStop&&S.etcMax<=22,S);
  const lines=(d.lines||[]).join('\n');ok('eval-lines',/出隧道時速/.test(lines)&&/湖畔觀光區/.test(lines)&&/入彎/.test(lines)&&/落葉／結霜/.test(lines)&&/停進了停車格/.test(lines)&&/禁止停車/.test(lines)&&/自行車/.test(lines),lines.slice(0,600));
  // 故意：隧道出口 95、湖畔 60、落葉 60、停在湖畔路邊 8 秒、開過停車格 → 這些項目要扣
  const b=await pg.evaluate(()=>{const D=window.__dojo,E=window.__ev;const i=D.LEVELS.findIndex(l=>l.key==='fuji');D.manual=true;D.startLevel(i);const lv=D.LEVELS[i];const st=()=>lv._st;
   const drv=(kmh,untilS,maxT,lane)=>{let t=0;while(D.state()==='run'&&D.sim.s<untilS&&t<maxT){const c=D.sim,a=D.posAt(Math.min(c.s+8+Math.max(c.u,0)*.7,D.totalLen()-1),lane??1.5);let ang=Math.atan2(a.x-c.x,a.z-c.z)-c.psi;while(ang>Math.PI)ang-=2*Math.PI;while(ang<-Math.PI)ang+=2*Math.PI;
     const v=c.speed*3.6;D.runFrame(1/60,{thr:v<kmh-2?.6:0,brk:v>kmh+3?Math.min(.8,(v-kmh)/15):0,steer:Math.max(-1,Math.min(1,ang*2.2+(c.speed>4?c.beta*2.5:0))),analog:true,steerAnalog:true});t+=1/60;}return t;};
   D.teleport(1450,92/3.6);drv(95,1580,30);const tun=st().tunV;
   for(const n of st().npc)if(['fj3','fb1','fp1','fp2','ky1','ky2','fjc'].includes(n.id)){n.hide=1;n.s=1e5;n.ph='done';}
   D.teleport(2700,50/3.6);drv(60,2780,20);const lake=st().lakeMax;
   D.teleport(2800,0);let t=0;while(t<8&&D.state()==='run'){D.runFrame(1/60,{thr:0,brk:1,steer:0});t+=1/60;}const stop=st().badStop;
   D.teleport(3280,60/3.6);drv(60,3320,10);const slip=st().slipMax;const pend=st().pend?st().pend.reason:null;
   return{tun,lake,stop,slip,pend,state:D.state()};});
  ok('eval-catches-fast',b.tun>80&&b.lake>50&&b.stop===1&&b.slip>45,b);
  const p=await pg.evaluate(()=>{const D=window.__dojo,E=window.__ev;const i=D.LEVELS.findIndex(l=>l.key==='fuji');D.manual=true;D.startLevel(i);const lv=D.LEVELS[i];
   D.teleport(3900,15/3.6);let t=0;while(D.state()==='run'&&t<30){D.runFrame(1/60,{thr:.25,brk:0,steer:0});t+=1/60;}const r=D.lastResult();return{state:D.state(),miss:lv._st.parkMiss,parked:lv._st.parked,grade:r&&r.grade,slot:r&&r.stats&&r.stats.find(x=>x[0]==='停車')};});
  ok('park-miss-ends-not-A',p.state!=='run'&&p.miss===1&&!p.parked&&p.grade!=='A',p);}
 // ---- 4 導航與看板 ----
 if(want('nav')){const n=await pg.evaluate(()=>{const D=window.__dojo,E=window.__ev;const i=D.LEVELS.findIndex(l=>l.key==='fuji');D.manual=true;D.startLevel(i);D.runFrame(1/60,{thr:0,brk:1,steer:0});
   const N=D.n1,C=N.cache();const at=s=>{const a=N.at(s);return{k:a.k,ns:Math.round(a.ns),to:JSON.stringify(a.to),at:JSON.stringify(a.at),road:JSON.stringify(a.road),rtype:a.rtype,ban:!!a.ban};};
   return{M:C.M.map(m=>m.k+'@'+Math.round(m.s)).join(' '),fin:Math.round(C.fin),s0:at(10),s300:at(300),s1500:at(1500),s1740:at(1740),s2000:at(2000),s2200:at(2200),s2600:at(2600),s3500:at(3500),buildMs:E('N1V.buildMs'),
    signTex:E("(()=>{let n=0;world.traverse(o=>{if(o.material&&o.material.map===FJ_SIGN_TEX)n++;});return n;})()"),tunTex:E("(()=>{let n=0;world.traverse(o=>{if(o.material&&o.material.map===FJ_TUN_TEX)n++;});return n;})()"),
    boards:E("LEVELS.find(l=>l.key==='fuji').boards.map(b=>b.lines.join('/')).join(' | ')")};});
  console.log(JSON.stringify(n).slice(0,2500));
  ok('nav-maneuvers',/enter@60/.test(n.M)&&/etc@140/.test(n.M)&&/merge@430/.test(n.M)&&/exit@1760/.test(n.M)&&/exit@2150/.test(n.M)&&/etc@2310/.test(n.M)&&/straight@2520/.test(n.M)&&/dest@/.test(n.M),n.M);
  ok('nav-names',/大月 JCT/.test(n.s1500.at)&&/河口湖/.test(n.s1500.to)&&/河口湖 IC/.test(n.s2000.at)&&/中央自動車道/.test(n.s300.road)&&/河口湖畔/.test(n.s2600.road)&&/展望台/.test(n.s3500.road),n);
  ok('nav-exit-banner',n.s1740.ban&&n.s1740.k==='exit'&&n.s2000.k==='exit'&&n.s2000.rtype==='exp'&&n.s2200.rtype==='ramp',{a:n.s1740,b:n.s2000,c:n.s2200});
  ok('guide-signs',n.signTex===1&&n.tunTex===1&&/大月|中央道/.test(n.boards),{sign:n.signTex,tun:n.tunTex,boards:n.boards});}
 // ---- 5 各畫質：建關、開一段、畫幾幀，沒有錯誤 ----
 if(want('hq')){for(const hq of['off','on','ultra']){const e0=errs.length;const r=await pg.evaluate(async hq=>{const D=window.__dojo,E=window.__ev;E(`settings.hq='${hq}';HQL.drop=0;hqRefresh()`);const i=D.LEVELS.findIndex(l=>l.key==='fuji');D.manual=true;D.startLevel(i);
    const raf=()=>new Promise(r=>requestAnimationFrame(r));const out=[];for(const s of[200,1300,1600,2550,2900,3500,3930]){D.teleport(s,30/3.6);for(let k=0;k<20;k++)D.runFrame(1/60,D.coachPolicy());E('updateCarVisual(1/60,performance.now());updateCamera(1/60,false);renderer.render(scene,camera)');await raf();out.push(E('renderer.info.render.calls'));}
    return{lvl:E('hqLevel()'),calls:out,state:D.state(),refl:E('FJ.refl&&FJ.refl.visible')};},hq);
   ok('hq-'+hq,errs.length===e0&&r.calls.every(c=>c>0),Object.assign(r,{errs:errs.slice(e0,e0+3)}));}}
 // ---- 6 英文：本路線用到的字都有翻譯 ----
 // 允許的日文：路標本身的字（3D 標誌貼圖上就是日文，英文教練句照「Sign 落葉注意 (fallen leaves)」的寫法保留原文＋說明）。
 // [1.4-MOVE] 加「クマ注意」：[1.4-BEAR] 的熊警告牌，教練句「路標「クマ注意」：…」已有英文（Sign: クマ注意 (Bears)…），保留的日文是牌子上的字
 if(want('en')){const r=await pg.evaluate(()=>{const E=window.__ev;const o=[];E("(()=>{const lv=LEVELS.find(l=>l.key==='fuji');return lv;})()");
   const lv=E("LEVELS.find(l=>l.key==='fuji')");const T=s=>{const was=E('I18N.on');E('I18N.on=true');try{return E('i18nT')(s);}finally{E('I18N.on='+was);}};const CJK=/[㐀-鿿]/;
   const strs=[lv.name,lv.tag,lv.short,lv.scene,lv.goal,...lv.tips,...lv.zones.flatMap(z=>[z.name,z.say]),...lv.signs.map(s=>s.say),...lv.boards.map(b=>b.say),E("g20RegionName(LEVELS.find(l=>l.key==='fuji'))")];
   // 評分句：用假的數字跑一次各評分函式
   for(const st of[{tunV:60,lakeMax:40,busV:20,curveMax:38,slipMax:35,parked:1,cycSeen:1,cycGap:1.4,badStop:0,mergeV:70,etcMax:18,v19close:0,parkMax:22},{tunV:95,lakeMax:62,busV:40,curveMax:55,slipMax:58,parked:0,cycSeen:1,cycGap:.4,badStop:2,mergeV:40,etcMax:30,v19close:5,parkMax:40},{cycSeen:1}])
    for(const f of lv.evalParts){const x=f(st);if(x){strs.push(x.line);strs.push(x.stat[0]);strs.push(String(x.stat[1]));}}
   for(const k of['cyc','bus'])strs.push(...E('v19Fail')(k));
   const coachSrc=E("fjTick.toString()+fjCoach.toString()");const lits=[...coachSrc.matchAll(/'([^'\n]*[㐀-鿿][^'\n]*)'/g)].map(m=>m[1]).filter(s=>!/^[\s：✓]/.test(s)&&!/(時速|只有) $/.test(s));
   for(const s of lits)strs.push(s);
   const bad=[];for(const s of strs){if(!s)continue;const t=T(s);if(CJK.test(t.replace(/[^㐀-鿿]*\([^)]*\)/g,'').replace(/[（(][^)）]*[)）]/g,''))&&!/駐停車禁止|落葉注意|凍結注意|クマ注意|横断歩道|河口湖|中央道|トンネル|横風|大月|甲府/.test(t))bad.push([s.slice(0,40),t.slice(0,60)]);}
   const nums=['出隧道時速 71 ✓ 有先鬆油門，強光和側風都比較好應付','出隧道時速 90：太快了，出口前就要鬆油門','匯入時速 72 ✓ 和主線車流差不多','匯入時速只有 40：太慢，主線車要煞車閃你'].map(s=>[s,T(s)]).filter(x=>/[㐀-鿿]/.test(x[1]));
   return{n:strs.length,bad:bad.slice(0,12),nb:bad.length,nums};});
  ok('en-translated',r.nb===0&&!r.nums.length,r);}
 ok('no page errors',!errs.length,errs.slice(0,6));
 const nf=res.filter(r=>!r[1]).length;console.log(`tfuji: ${res.length-nf}/${res.length} PASS`);await br.close();process.exit(nf?1:0);})();
