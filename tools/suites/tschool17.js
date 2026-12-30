// [1.7-SCH] 通學路（スクールゾーン）回歸測試。用 App 打包（先 python3 app/mkapp.py）：flock /home/claude/wk/chromium.lock node tools/suites/tschool17.js
// ONLY=build,play,demo,bad,frz,ghost,en,perf（預設全部）；HQS=off,on（perf 的畫質）
//  build：關卡在 LEVELS（基礎必練、免費）、建得起來、標線換成路側帶＋綠色路肩（沒有中央線）、標誌／カーブミラー／學校／ハンプ／狹さく都在、導護志工模型拿掉指揮棒
//  play ：教練政策開完整關（看標誌小題自動答對）：完成、A、9 個危險都判定且全部預判、小朋友 23／23、0 違規、分數 ≥ 90
//  demo ：startDemo(true) 教練示範整關 → 「這就是 A 級的開法」（endDemo 拿到 A）
//  bad  ：時速 40 直直開、不減速：失敗（撞到）或有違規／太晚、分數 < 80、不是 A；另一趟時速 25 不讓斑馬線 → 38 條違規
//  fair ：時速 30、沒注意預兆、人衝出後 0.75 秒才煞死 → 停得住（6 個種子 × 3 種衝出）；時速 50 就停不住
//  frz  ：看標誌小題停格：停格中 runFrame 120 次，物理狀態（位置、速度、航向、計時、危險狀態）完全不變；答完繼續開，速度接著原本的
//  ghost：路邊停車、宅配車、對向車、腳踏車：看得到的都在場景裡、畫的位置＝碰撞位置；撞得到（開過去會撞上）；行人代理在換關後不會留在舊世界被畫出來
//  en   ：英文頁：簡報、HUD、停格卡片、結果頁的文字沒有中文（日文詞照 l10n_ok.json）
//  perf ：標準／高畫質在幾個點量 draw call、三角形（跟市區關 city 比），カーブミラー即時反射的成本
const {open}=require('../hq/lib');const fs=require('fs'),path=require('path');
const res=[];const ok=(id,cond,info)=>{res.push([id,!!cond]);console.log((cond?'PASS':'FAIL').padEnd(5),id.padEnd(30),info==null?'':JSON.stringify(info).slice(0,600));};
const ONLY=(process.env.ONLY||'build,play,demo,bad,fair,frz,ghost,crash,wait,thank,back,en,perf').split(','),want=k=>ONLY.includes(k),HQS=(process.env.HQS||'off,on').split(',');
const ALLOW=JSON.parse(fs.readFileSync(path.join(__dirname,'l10n_ok.json'),'utf8'));
const INIT=(lang,hq)=>`window.__LANG='${lang}';if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',region:'tw',season:'other',tires:'summer',quality:'high',hq:hq||'off',car:'yaris',tod:'day',weather:'clear'}))});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');localStorage.setItem('snowdojo.lang','${lang}');localStorage.removeItem('snowdojo.sch17ach');localStorage.removeItem('snowdojo.kyt17live');}`;
const LIB=`window.__t17=(()=>{const D=window.__dojo,E=window.__ev;const idx=()=>D.LEVELS.findIndex(l=>l.key==='school17');
 const start=(seed)=>{const i=idx();D.manual=true;if(seed!=null)D.sch17.seed(seed);D.openBrief(i);D.startLevel(i);return D.LEVELS[i];};
 const S=()=>{const lv=D.LEVELS[idx()];return lv._st&&lv._st.sch;};
 const drive=(pol,maxT)=>{let t=0;while(D.state()==='run'&&t<maxT){if(D.sch17.frz()){if(D.sch17auto)break;D.sch17.answer(D.sch17.SCH_Q[D.sch17.frz().k].a);D.sch17.go();}D.runFrame(1/60,pol());t+=1/60;}return t;};
 const lanePol=(kmh,dd)=>()=>{const c=D.sim,a=D.posAt(Math.min(c.s+6+Math.max(c.u,0)*.5,9999),dd==null?.9:dd),w=x=>{while(x>Math.PI)x-=2*Math.PI;while(x<-Math.PI)x+=2*Math.PI;return x;};const v=c.speed*3.6;
  return{thr:v<kmh-1?.35:0,brk:v>kmh+2?.3:0,steer:Math.max(-1,Math.min(1,w(Math.atan2(a.x-c.x,a.z-c.z)-c.psi)*2.4)),analog:true,steerAnalog:true};};
 return{D,E,idx,start,S,drive,lanePol};})();0;`;   // 最後的 0：evaluate 不要把整個 __dojo 序列化回來（高畫質時太大，頁面會被關掉）
const lib=async pg=>{for(let k=0;k<6;k++){try{await pg.waitForFunction(()=>window.__dojo&&window.__ev&&window.__dojo.sch17,null,{timeout:300000});await pg.waitForTimeout(1500);await pg.evaluate(LIB+';0');return;}catch(e){console.log('lib retry',String(e).slice(0,120));await pg.waitForTimeout(3000);}}throw new Error('lib');};
const {chromium}=require('playwright-core');const env17=require('../lib/env');
async function openEn(vw,vh,init){const src=fs.readFileSync(path.join(env17.WORK,'en_test.html'),'utf8'),P=path.join(env17.WORK,'__en17.html');if(src.split('window.__dojo={').length!==2)throw new Error('hook');fs.writeFileSync(P,src.replace('window.__dojo={','window.__ev=s=>eval(s);window.__dojo={'));
 const br=await chromium.launch({executablePath:env17.exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});const ctx=await br.newContext({viewport:{width:vw,height:vh},deviceScaleFactor:1,isMobile:true,hasTouch:true});const pg=await ctx.newPage();const errs=[];
 pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error')errs.push('console:'+m.text().slice(0,200));});
 await pg.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(env17.three,'utf8'),contentType:'application/javascript'}));await pg.route('https://fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));await pg.route('https://fonts.gstatic.com/**',r=>r.abort());
 await pg.addInitScript(init);await pg.goto('file://'+P,{timeout:300000,waitUntil:'domcontentloaded'});return{br,pg,errs};}
const hanOf=(txt)=>{let t=txt;for(const w of ALLOW.slice().sort((a,b)=>b.length-a.length))t=t.split(w).join('');return(t.match(/[\u3400-\u9fff]+/g)||[]);};
(async()=>{const errs=[];
 // ================= build / play / demo / bad / frz / ghost =================
 if(['build','play','demo','bad','fair','frz','ghost','crash','wait','thank','back'].some(want)){const P=await open(390,844,1,{init:INIT('zh','off')});errs.push(...P.errs);const pg=P.pg;await lib(pg);
  try{
  if(want('build')){const r=await pg.evaluate(()=>{const {D,E,start}=window.__t17;const lv=start(7);const O=D.sch17.SCH.obj;const g=E('gameGroupOf')(lv);
    const marks=[];E('world').children.forEach(o=>{if(o.isMesh&&o.material===E('MAT').mark)marks.push(o);});
    let guardTri=0,workerTri=0,baton=0;try{const G=E('pplGeo')('guard','M',2),W=E('pplGeo')('worker','M',2);guardTri=G.attributes.position.count;workerTri=W.attributes.position.count;}catch(e){}
    return{has:!!lv,free:E('IAP_FREE').has('school17'),grp:g,inBasic:E('gameSeq')().basic.includes('school17'),obj:!!O,rmMark:O&&O.stat.rmMark,marksLeft:marks.length,mir:O&&O.mir.length,cars:O&&Object.keys(O.cars),
     green:O&&O.green.geometry.attributes.position.count,total:E('totalLen'),guardTri,workerTri,err:D.sch17.SCH.err,kyt:D.LEVELS.some(l=>l.key==='kyt17')};});
   ok('build level',r.has&&r.free&&r.grp==='basic'&&r.inBasic,r);ok('build world',r.obj&&r.rmMark>=1&&r.marksLeft===0&&r.mir===2&&r.green>1000&&r.total>1100,r);
   ok('build guard no baton',r.guardTri>0&&r.guardTri<r.workerTri,{g:r.guardTri,w:r.workerTri});ok('build no errors',r.err===0,r.err);}
  if(want('play')){const r=await pg.evaluate(()=>{const {D,start,S,drive}=window.__t17;D.sch17auto=true;start(12345);const T=drive(()=>D.coachPolicy(),420);const s=S(),res=D.lastResult();D.sch17auto=false;
    return{state:D.state(),T:+T.toFixed(0),grade:res&&res.grade,title:res&&res.title,hz:Object.fromEntries(Object.entries(s.hz).map(([k,v])=>[k,v.res])),home:s.home,viol:s.viol.map(v=>v.k),sc:D.sch17.schScore(s,false),comboMax:s.comboMax,overT:+s.overT.toFixed(1),maxK:+s.maxK.toFixed(0),pend:D.LEVELS[window.__t17.idx()]._st.pend};});
   ok('play finished',r.state==='result'&&!r.pend,{state:r.state,T:r.T,pend:r.pend});ok('play grade A',r.grade==='A',{g:r.grade,title:r.title});
   ok('play all anticipated',Object.values(r.hz).every(x=>x==='A'),r.hz);ok('play kids 23/23 0 viol',r.home===23&&r.viol.length===0,{home:r.home,viol:r.viol});
   ok('play score ≥90',r.sc.total>=90&&r.sc.sp===20&&r.overT===0,{sc:r.sc,maxK:r.maxK,combo:r.comboMax});}
  if(want('demo')){const r=await pg.evaluate(()=>{const {D,start,drive}=window.__t17;start(321);drive(()=>D.coachPolicy(),6);D.startDemo(true);let t=0;while(D.state()==='run'&&t<480){D.runFrame(1/60,D.coachPolicy());t+=1/60;}
    return{state:D.state(),t:+t.toFixed(0),res:D.guide.lastRes&&D.guide.lastRes.grade,title:document.getElementById('deTitle').textContent};});
   ok('demo full → A',r.state==='demoend'&&r.res==='A',r);}
  if(want('bad')){const r=await pg.evaluate(()=>{const {D,E,start,S,drive,lanePol}=window.__t17;start(12345);drive(lanePol(40),300);const s=S(),res=D.lastResult();const a={state:D.state(),grade:res&&res.grade,title:res&&res.title,hz:Object.fromEntries(Object.entries(s.hz).map(([k,v])=>[k,v.res])),viol:s.viol.map(v=>v.k),sc:D.sch17.schScore(s,false)};
    // 時速 25、照開不讓斑馬線：只開到學校（先記到 38 條違規，之後可能撞到過馬路的小朋友）
    start(12345);const S1=S();S1.C.onc.ph=2;E('placeSim')(528,.9,0,25/3.6);let t=0;while(D.state()==='run'&&D.sim.s<600&&t<200){if(D.sch17.frz()){D.sch17.answer(0);D.sch17.go();}D.runFrame(1/60,lanePol(25,.9)());t+=1/60;}
    const s2=S();return{a,b:{state:D.state(),s:+D.sim.s.toFixed(0),viol:s2.viol.map(v=>v.k),h7:s2.hz.h7.res,F:s2.F}};});
   ok('bad 40 km/h not A',r.a.grade!=='A'&&(r.a.grade==='X'||r.a.sc.total<80||r.a.viol.length>0),r.a);ok('bad crosswalk → 38',r.b.viol.includes('xw38'),r.b);}
  if(want('fair')){const r=await pg.evaluate(()=>{const {D,E,start,S,lanePol}=window.__t17,out=[];
    // 公平：時速 30、完全沒注意到預兆，人衝出來後 0.75 秒才踩死煞車（一般人的反應時間）→ 停得住、不撞到。每種危險 × 6 個種子
    const run=(seed,hz,from,react,kmh)=>{start(seed);const s=S();s.C.onc.ph=2;E('placeSim')(from(s),hz==='h2'?.2:.9,0,kmh/3.6);E('sim').gear='D';let te=null,t=0;while(D.state()==='run'&&t<25){const h=S().hz[hz];if(te==null&&h.ev!=null)te=t;const p=lanePol(kmh,hz==='h2'?.2:.9)();if(te!=null&&t-te>=react){p.thr=0;p.brk=1;}D.runFrame(1/60,p);t+=1/60;
       const st=D.LEVELS[window.__t17.idx()]._st;if(st.pend)return{hit:st.pend.reason,te};if(te!=null&&D.sim.speed<.2)return{ok:1,gap:hz==='h2'?+(S().P.h2k.s-D.sim.s-E('carCorners()')[0]).toFixed(1):null};}return{to:1,te,s:D.sim.s};};
    for(const seed of[1,22,333,4444,5,66]){out.push(['h2@30',seed,run(seed,'h2',s=>s.L.h2-45,.75,30)]);out.push(['h1@30',seed,run(seed,'h1',s=>s.L.h1-36,.75,30)]);out.push(['h4@30',seed,run(seed,'h4',s=>s.L.h4-42,.75,30)]);}
    const fast=[1,22,333].map(seed=>run(seed,'h2',s=>s.L.h2-45,.75,50));return{out,fast};});
   ok('fair 30 km/h stops in time',r.out.every(o=>o[2].ok),r.out.filter(o=>!o[2].ok).concat(r.out.slice(0,2)));ok('fair 50 km/h does not',r.fast.some(o=>o.hit),r.fast);}
  if(want('frz')){const r=await pg.evaluate(()=>{const {D,E,start,S}=window.__t17;start(5);D.sch17auto=false;let t=0;while(D.state()==='run'&&!D.sch17.frz()&&t<200){D.runFrame(1/60,D.coachPolicy());t+=1/60;}
    const F=D.sch17.frz();if(!F)return{noFrz:1,s:D.sim.s};const pick=o=>JSON.stringify(o);const c=D.sim,keys=['x','z','y','psi','s','d','u','v','r','speed','beta','steer','thr','brk'];const snap=()=>pick(keys.map(k=>c[k]))+pick(S())+E('stats').t.toFixed(6);
    const a=snap(),u0=c.speed;for(let i=0;i<120;i++)D.runFrame(1/60,{thr:1,brk:0,steer:1,analog:true,steerAnalog:true});const b=snap();const vis=!document.getElementById('schQz').hidden;
    D.sch17.answer(D.sch17.SCH_Q[F.k].a);const ans=S().q[F.k];D.sch17.go();D.runFrame(1/60,D.coachPolicy());const after={frz:!!D.sch17.frz(),du:Math.abs(c.speed-u0),hidden:document.getElementById('schQz').hidden};
    return{k:F.k,same:a===b,vis,ans,after,u0};});
   ok('frz state unchanged',!r.noFrz&&r.same&&r.vis,r);ok('frz answer & resume',r.ans&&r.ans.ok===1&&!r.after.frz&&r.after.hidden&&r.after.du<.3,r);}
  if(want('ghost')){const r=await pg.evaluate(()=>{const {D,E,start,S}=window.__t17;start(99);const O=D.sch17.SCH.obj,posAt=E('posAt'),out=[];
    const chk=(name,o,s,d,flip)=>{const p=posAt(s,d);let v=o.visible,q=o;while(q){if(!q.visible){v=false;break;}q=q.parent;}let inS=false;q=o;while(q){if(q===E('scene')){inS=true;break;}q=q.parent;}const w=new window.THREE.Vector3();o.updateMatrixWorld(true);o.getWorldPosition(w);out.push({name,v,inS,err:+Math.hypot(w.x-p.x,w.z-p.z).toFixed(3)});};
    // 等每台車都出現（對向車要開到 h6 附近）
    let t=0;while(D.state()==='run'&&D.sim.s<S().L.h6-30&&t<200){if(D.sch17.frz()){D.sch17.answer(D.sch17.SCH_Q[D.sch17.frz().k].a);D.sch17.go();}D.runFrame(1/60,D.coachPolicy());t+=1/60;}
    for(let i=0;i<40;i++)D.runFrame(1/60,D.coachPolicy());E('renderer').render(E('scene'),E('camera'));/* 走真正的 render（存光線→乘→畫→還原）；單獨呼叫 visFrame 亮度會累乘 */const s=S();if(s.C.onc.v)chk('onc',O.cars.onc,s.C.onc.s,s.C.onc.d);
    // 路邊的車：開到 40 m 前看（165 m 外、後面 60 m 外不畫）
    for(const k of['p1','van','p3']){const C=s.C[k];E('placeSim')(C.s-40,.9,0,0);E('schSync()');chk(k,O.cars[k],C.s,C.d);}
    // 撞得到：把車子放在停著的車後面直直開過去
    start(99);const s2=S();E('placeSim')(s2.C.p1.s-8,1.6,0,15/3.6);let hit=null;for(let i=0;i<300&&D.state()==='run';i++){D.runFrame(1/60,{thr:.2,brk:0,steer:0,analog:true,steerAnalog:true});const st=D.LEVELS[window.__t17.idx()]._st;if(st.pend){hit=st.pend.reason;break;}}
    // 換關後行人代理不留在舊世界
    const n0=[...E('V23C').prox].filter(o=>o.userData.v23k&&String(o.userData.v23k).startsWith('sch')).length;D.openBrief(D.LEVELS.findIndex(l=>l.key==='city'));const n1=[...E('V23C').prox].filter(o=>o.userData.v23k&&String(o.userData.v23k).startsWith('sch')&&o.parent).length;
    return{out,hit,n0,n1};});
   ok('ghost drawn = collision pos',r.out.length===4&&r.out.every(o=>o.v&&o.inS&&o.err<.05),r.out);ok('ghost parked car solid',!!r.hit,r.hit);ok('ghost proxies cleared',r.n0>0&&r.n1===0,{n0:r.n0,n1:r.n1});}
   // 擦撞／正撞（時速 10、30）、撞到人之後車子停的位置（畫面上不能壓到倒地的人）
  if(want('crash')){const r=await pg.evaluate(()=>{const {D,E,start,S}=window.__t17,KM=3.6,out={};const st=()=>D.LEVELS[window.__t17.idx()]._st;const cc=()=>E('carCorners()');
    const run=i=>{D.runFrame(1/60,i);E('schSync()');};const car=(kmh,mode)=>{start(31);E('schSync()');const s=S(),C=s.C.p1;for(const id in s.P)s.P[id].v=0;const Dm=D.sch17.SCH.obj.cars.p1.userData.dims,hw=cc()[2];if(mode==='front')E('placeSim')(C.s-10,C.d,0,kmh/KM);else E('placeSim')(C.s-1.5,C.d-Dm.wid/2-hw-.04,.05,kmh/KM);E('sim').gear='D';
      let t=0,pend=null,passed=false;const T0=s.t;while(D.state()==='run'&&t<5){run({thr:D.sim.speed*KM<kmh?.25:0,brk:0,steer:0,analog:true,steerAnalog:true});t+=1/60;if(st().pend&&!pend)pend=st().pend.reason;if(D.sim.s-cc()[1]>C.s+Dm.len/2)passed=true;}
      return{pend,hit:!!s.hit,bump:s.bumpN||0,crx:E('CRX').bumpN,tick:+(s.t-T0).toFixed(1),passed,over:+(D.sim.s+cc()[0]-(C.s-Dm.len/2)).toFixed(2)};};
    out.s10=car(10,'side');out.s30=car(30,'side');out.f10=car(10,'front');out.f30=car(30,'front');
    // 人：不同型別、朝向、側向位置、速度；撞到後油門踩到底 1.5 秒
    out.ped=[];for(const [ty,kmh,dd,ds,dp]of[['kid',10,0,0,1],['kid',30,0,0,1],['kid',30,.7,0,1],['kid',30,-.8,0,-1],['kid',50,.3,1,0],['kid',30,.6,-1,0],['elder',30,.2,0,1],['elder',30,-.75,0,1],['guard',30,0,-1,0],['guard',50,.8,0,1]]){start(41);const s=S();for(const id in s.P)s.P[id].v=0;s.C.p1.v=s.C.van.v=0;
      const p=s.P.zz0;Object.assign(p,{v:1,ty,s:70,d:.6+dd,ds,dd:dp});E('placeSim')(55,.6,0,kmh/KM);E('sim').gear='D';let t=0,hit=0,worst=9,s0=0,push=0;const A=()=>E('playerOBB()'),H=ty==='kid'?1.1:1.65;
      while(D.state()==='run'&&t<6){D.runFrame(1/60,{thr:hit?1:(D.sim.speed*KM<kmh?.3:0),brk:0,steer:0,analog:true,steerAnalog:true});t+=1/60;if(st().pend&&!hit){hit=t;s0=D.sim.s;}
       if(p.dn){const q=E('posAt')(p.s,p.d),h=E('schFace')(p.s,p.ds,p.dd),ax=Math.cos(h),az=-Math.sin(h),sd=((D.sim.x-q.x)*ax+(D.sim.z-q.z)*az)>0?-1:1,a=A();for(let k=0;k<=1.001;k+=.1){const x=q.x+ax*sd*H*k,z=q.z+az*sd*H*k,rx=x-a.x,rz=z-a.z,f=Math.abs(rx*a.fx+rz*a.fz)-a.hl,l=Math.abs(rx*a.lx+rz*a.lz)-a.hw;worst=Math.min(worst,Math.max(f,l));}}
       if(hit)push=Math.max(push,D.sim.s-s0);if(hit&&t-hit>1.5)break;}
      out.ped.push({ty,kmh,dd,pend:!!hit,reason:st().pend&&st().pend.reason||null,worst:+worst.toFixed(2),push:+push.toFixed(2),v:+(D.sim.speed*KM).toFixed(1),state:D.state()});}
    // 重播：一開始小孩站著，撞到的那一刻才倒
    {start(42);const s=S();for(const id in s.P)s.P[id].v=0;s.C.p1.v=s.C.van.v=0;const p=s.P.zz0;Object.assign(p,{v:1,ty:'kid',s:70,d:.6,ds:0,dd:1});E('placeSim')(50,.6,0,30/KM);E('sim').gear='D';E('schSync()');let t=0;while(D.state()==='run'&&t<12){D.runFrame(1/60,{thr:D.sim.speed*KM<30?.3:0,brk:0,steer:0,analog:true,steerAnalog:true});E('schSync()');t+=1/60;}
      const dn=()=>D.sch17.SCH.dn.has('schzz0'),live=dn();E('gameRepOpen()');const G=E('GR'),B=G.buf;G.play=false;G.t=Math.max(B[0].t,p.dnT-1);E('gameRepApply(true)');E('schSync()');const before=dn();G.t=p.dnT+.2;E('gameRepApply(true)');E('schSync()');const after=dn();E('gameRepClose()');out.rep={state:D.state(),on:G.on,live,before,after};}
    // 腳踏車
    {start(43);const s=S();for(const id in s.P)s.P[id].v=0;s.C.p1.v=s.C.van.v=0;s.K.s=80;s.K.d=.6;s.K.go=0;E('placeSim')(62,.6,0,30/KM);let t=0,hit=0,s0=0,push=0;while(D.state()==='run'&&t<6){D.runFrame(1/60,{thr:hit?1:.2,brk:0,steer:0,analog:true,steerAnalog:true});t+=1/60;if(st().pend&&!hit){hit=t;s0=D.sim.s;}if(hit)push=Math.max(push,D.sim.s-s0);if(hit&&t-hit>1.4)break;}out.bike={hit:!!hit,reason:st().pend&&st().pend.reason,push:+push.toFixed(2),front:+(D.sim.s+cc()[0]-(80-.85)).toFixed(2)};}
    // 花台正面
    {start(44);const s=S();for(const id in s.P)s.P[id].v=0;s.C.onc.ph=2;E('placeSim')(515,2.4,0,20/KM);let t=0,mx=0;const d0=D.sim.d;while(D.state()==='run'&&t<4){D.runFrame(1/60,{thr:.2,brk:0,steer:0,analog:true,steerAnalog:true});t+=1/60;if(D.sim.s+cc()[0]<527.5)mx=Math.max(mx,Math.abs(D.sim.v));}out.plant={front:+(D.sim.s+cc()[0]).toFixed(2),lat:+mx.toFixed(2),pend:st().pend&&st().pend.reason,kind:E('sim').crashKind};}
    return out;});
   const noStall=o=>!!o.pend||(!o.hit&&o.tick>4.5);
   ok('crash 10 km/h scrape continues',!r.s10.pend&&r.s10.bump===1&&!r.s10.hit&&r.s10.tick>4.5,r.s10);ok('crash 30 km/h scrape never stalls',noStall(r.s30)&&(r.s30.pend||r.s30.bump>0),r.s30);
   ok('crash 10 km/h head-on fails',!!r.f10.pend&&!r.f10.passed&&r.f10.over<.5,r.f10);ok('crash 30 km/h head-on fails',!!r.f30.pend&&!r.f30.passed&&r.f30.over<.6,r.f30);
   ok('crash person: fails',r.ped.every(o=>o.pend),r.ped.filter(o=>!o.pend));ok('crash person: never driven over',r.ped.every(o=>o.worst>-.12),r.ped.map(o=>[o.ty,o.kmh,o.dd,o.worst,o.push,o.v]));ok('crash person: stops at once',r.ped.every(o=>o.push<(o.kmh>30?4:2)),r.ped.map(o=>o.push));
   ok('crash replay: falls at the impact',r.rep.live&&!r.rep.before&&r.rep.after,r.rep);ok('crash cyclist stops the car',r.bike.hit&&r.bike.push<2,r.bike);ok('crash planter blocks head-on',r.plant.front<528.2,r.plant);}
  // 玩家停著：走過來的人自己停；窄路互等時對向車會慢慢過
  if(want('wait')){const r=await pg.evaluate(()=>{const {D,E,start,S}=window.__t17,out={};const st=()=>D.LEVELS[window.__t17.idx()]._st,lf=E('carCorners()')[0],hold={thr:0,brk:.6,steer:0,analog:true,steerAnalog:true};
    {start(51);const s=S();E('placeSim')(s.L.h8-28-lf,.9,0,0);for(let i=0;i<120;i++)D.runFrame(1/60,hold);const om=s.hz.h8.om!=null,ev=s.hz.h8.ev!=null;E('placeSim')(s.L.h8-lf+1.2,.9,0,0);let mn=9;for(let i=0;i<60*14&&D.state()==='run';i++){D.runFrame(1/60,hold);const p=s.P.h8e,q=E('posAt')(p.s,p.d),a=E('playerOBB()'),rx=q.x-a.x,rz=q.z-a.z;mn=Math.min(mn,Math.max(Math.abs(rx*a.fx+rz*a.fz)-a.hl,Math.abs(rx*a.lx+rz*a.lz)-a.hw)-.24);}
     out.elder={om,ev,d:+s.P.h8e.d.toFixed(2),gap:+mn.toFixed(2),pend:!!st().pend,hit:!!s.hit};}
    {start(52);const s=S();E('placeSim')(s.L.h6-48-lf,.35,0,0);let t=0,t0=null;while(D.state()==='run'&&t<60){D.runFrame(1/60,hold);t+=1/60;if(s.C.onc.v&&t0==null)t0=t;if(t0!=null&&s.C.onc.s<D.sim.s-7)break;}out.onc={t:+(t-(t0||0)).toFixed(1),passed:s.C.onc.v?s.C.onc.s<D.sim.s-7:s.C.onc.ph===2,pend:!!st().pend,bump:s.bumpN||0,d:+s.C.onc.d.toFixed(2)};}
    return out;});
   ok('wait: walker stops for a stopped car',r.elder.ev&&!r.elder.pend&&!r.elder.hit&&r.elder.gap>.2,r.elder);ok('wait: oncoming car gets past',r.onc.passed&&!r.onc.pend&&!r.onc.bump&&r.onc.t<45,r.onc);}
  // 道謝：最後一個小朋友揮手、導護志工鞠躬是真的動作（shader 量有寫進去），沒停就沒有
  if(want('thank')){const r=await pg.evaluate(async()=>{const raf=n=>new Promise(r=>{let k=0;const f=()=>{if(++k>=n)r();else requestAnimationFrame(f);};requestAnimationFrame(f);});const {D,E,start,S}=window.__t17;start(61);const s=S();s.C.onc.ph=2;const lf=E('carCorners()')[0];E('placeSim')(571.5-lf-14,.9,0,4);let t=0,w=0,b=0,n=0,tw=0,tb=0,flagX=0;const g=p=>E('schGest')(p,E('stats').t);
     while(D.state()==='run'&&t<45){D.runFrame(1/60,D.coachPolicy());t+=1/60;const a=g(s.P.h7k5),c=g(s.P.h7g);if(a>.02)tw+=1/60;if(c<-.02)tb+=1/60;w=Math.max(w,a);b=Math.min(b,c);if((a>.9&&!(n&1))||(c<-.9&&!(n&2))){await raf(6);D.sch17.SCH.stat.gest=0;await raf(3);if(D.sch17.SCH.stat.gest>0)n|=a>.9?1:2;flagX=Math.max(flagX,D.sch17.SCH.obj.flag.rotation.x);}if(s.P.h7g.ge&&E('stats').t>s.P.h7g.gT+2)break;}
     return{w,b:+b.toFixed(2),tw:+tw.toFixed(1),tb:+tb.toFixed(1),drawn:n,flagX:+flagX.toFixed(2),viol:s.viol.map(v=>v.k),home:s.P.h7k5.home};});
   ok('thank: wave + bow are real motions',r.w>.95&&r.b<-.95&&r.tw>1&&r.tw<2&&r.tb>.8&&r.tb<1.8&&r.drawn===3&&r.flagX>.2,r);}
  // 看完教練示範按「回結果頁」：明細還是自己的
  if(want('back')){const r=await pg.evaluate(async()=>{const {D,E,start,S,drive,lanePol}=window.__t17;start(12345);const s0=S();for(const id in s0.P)if(id.startsWith('h7')||id==='h8e'||id==='h2k')s0.P[id].v=0;E('placeSim')(1000,.9,0,34/3.6);drive(lanePol(34),60);if(D.state()!=='result')return{state:D.state()};
     const box=()=>{const e=document.getElementById('schRes');return e&&!e.hidden?e.textContent:null;};const a=box(),ra=D.sch17.res();D.startDemo(true);let t=0;while(D.state()==='run'&&t<480){D.runFrame(1/60,D.coachPolicy());t+=1/60;}const mid=D.state();await new Promise(r=>setTimeout(r,600));document.getElementById('deBack').click();const b=box(),rb=D.sch17.res();
     return{mid,state:D.state(),had:!!a,same:a===b,score:[ra.sc.total,rb.sc.total],n:(a||'').length};});
   ok('back: own details kept after the demo',r.mid==='demoend'&&r.state==='result'&&r.had&&r.same&&r.score[0]===r.score[1],r);}
 }catch(e){ok('suite A',false,String(e).slice(0,400));}
  await P.br.close();}
 // ================= en =================
 if(want('en')){const P=await openEn(390,844,INIT('en','off'));errs.push(...P.errs);const pg=P.pg;await lib(pg);
  try{const r=await pg.evaluate(async()=>{const {D,start,S,drive}=window.__t17;const txt=[];const grab=(el)=>{if(el&&!el.hidden)txt.push(el.innerText||el.textContent||'');};
    const i=window.__t17.idx();D.openBrief(i);await new Promise(r=>setTimeout(r,300));grab(document.getElementById('brief'));
    D.manual=true;D.sch17.seed(4);D.startLevel(i);let t=0,coachT=new Set();D.sch17auto=false;
    while(D.state()==='run'&&t<420){const F=D.sch17.frz();if(F){await new Promise(r=>setTimeout(r,120));grab(document.getElementById('schQz'));D.sch17.answer(1-D.sch17.SCH_Q[F.k].a);await new Promise(r=>setTimeout(r,120));grab(document.getElementById('schQz'));D.sch17.go();}
     D.runFrame(1/60,D.coachPolicy());t+=1/60;if(((t*60)|0)%20===0){const c=document.getElementById('coach');if(c&&!c.hidden)coachT.add(c.textContent);grab(document.getElementById('schHud'));const rg=document.getElementById('schRings');if(rg)txt.push(rg.innerText);await new Promise(r=>setTimeout(r,0));}}
    await new Promise(r=>setTimeout(r,800));grab(document.getElementById('result'));return{state:D.state(),txt:txt.concat([...coachT]),grade:D.lastResult()&&D.lastResult().grade};});
   const han=new Set();for(const t of r.txt)for(const h of hanOf(t))han.add(h);ok('en no Chinese',han.size===0,{han:[...han].slice(0,20),state:r.state,grade:r.grade});
   const all=r.txt.join('\n');ok('en key texts present',/Kids home|Hazard awareness/.test(all)&&/Each hazard|anticipated|Anticipated/.test(all)&&/Keep driving/.test(all),{len:all.length});}
  catch(e){ok('suite en',false,String(e).slice(0,300));}
  await P.br.close();}
 // ================= perf =================
 if(want('perf'))for(const hq of HQS){const P=await open(390,844,1,{init:INIT('zh',hq)});errs.push(...P.errs);const pg=P.pg;await lib(pg);
  try{const r=await pg.evaluate(async([hq])=>{const {D,E,start}=window.__t17;const out={hqLevel:E('hqLevel()')};const raf=n=>new Promise(r=>{let k=0;const f=()=>{if(++k>=n)r();else requestAnimationFrame(f);};requestAnimationFrame(f);});
    const meas=async(key,ss)=>{const i=D.LEVELS.findIndex(l=>l.key===key);D.manual=true;D.openBrief(i);D.startLevel(i);const o=[];for(const s of ss){D.teleport(s,0);for(let n=0;n<20;n++)D.runFrame(1/60,{thr:0,brk:1,steer:0});await raf(8);const ri=E('VIS.info')||{};
      const t0=performance.now();for(let n=0;n<10;n++)E('renderer').render(E('scene'),E('camera'));const ms=(performance.now()-t0)/10;o.push({s,calls:ri.calls,tri:ri.triangles,ms:+ms.toFixed(1),mir:D.sch17.SCH.stat.mirN||0});}return o;};
    out.sch=await meas('school17',[40,180,262,575,700,880]);out.city=await meas('city',[60,300,680]);return out;},[hq]);
   const mx=a=>Math.max(...a.map(o=>o.calls)),mt=a=>Math.max(...a.map(o=>o.tri));
   ok('perf '+hq,mx(r.sch)<=mx(r.city)*1.35+25,{sch:r.sch,city:r.city});}
  catch(e){ok('perf '+hq,false,String(e).slice(0,300));}
  await P.br.close();}
 const bad=errs.filter(e=>!/favicon|net::ERR/.test(e));ok('page errors',bad.length===0,bad.slice(0,6));
 const nf=res.filter(r=>!r[1]).length;console.log('SUMMARY',res.length-nf,'/',res.length,'PASS',nf?'('+nf+' FAIL)':'');})();
