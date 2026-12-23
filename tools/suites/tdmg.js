// [1.3-DMG] 碰撞損壞：刮痕出現＋重來清除、被撞的車會凹（自己的幾何複本，同款其他車不受影響）、車燈破了不發光、重來／回收後還原且看得到
// 用法（先 node tools/gen_pages.js && python3 app/mkapp.py）：flock /home/claude/wk/chromium.lock node tools/suites/tdmg.js
//   HQS=off,on,ultra（預設三種都跑）
const {open}=require('../hq/lib');
const HQS=(process.env.HQS||'off,on,ultra').split(',');
const res=[];const ok=(id,cond,info)=>{res.push([id,!!cond]);console.log((cond?'PASS':'FAIL').padEnd(5),id.padEnd(30),info==null?'':JSON.stringify(info).slice(0,400));};
const SET=JSON.stringify({agreed:'2026-10-21.1',region:'tw',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:'off',car:'yaris',tod:'day',weather:'clear'});
(async()=>{const {br,pg,errs}=await open(430,932,1,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{
 for(const HQ of HQS){
  const r=await pg.evaluate(async(HQ)=>{const D=window.__dojo,E=window.__ev,DMG=D.DMG,o={};
   const raf=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
   E('hqSetLevel')(HQ);const st=E('settings');st.tod='day';st.weather='clear';E('setTimeOfDay')('day');D.manual=true;D.camHook=null;
   const idx=k=>D.LEVELS.findIndex(l=>l.key===k),c=()=>D.sim,place=E('placeSim');
   const start=k=>{hold.length=0;D.startLevel(idx(k));D.runFrame(1/60,{thr:0,brk:1,steer:0});for(const t of D.TR.cars){t.active=false;t.obj.visible=false;t.wait=1e9;}};
   const tv=E('trafficVisual'),TRo=E('TR'),hold=[];const run=(sec,inp,stop)=>{let t=0;while(t<sec&&D.state()==='run'){for(const h of hold){h.v=0;h.vBase=0;}D.runFrame(1/60,inp);if(TRo.on)tv(1/60);t+=1/60;if(stop&&stop())break;}return +t.toFixed(2);};   // 和 frame() 一樣：物理後擺好車流的畫面位置
   const bodyOf=o=>{let g=null;o.traverse(q=>{if(!g&&q.isMesh&&q.material&&q.material.userData&&q.material.userData.paintC)g=q.geometry;});return g;};
   const mkLike=type=>{const f=E("typeof hqTrafficCar==='function'&&hqLevel()>=1?hqTrafficCar:newCar");return f(0xffffff,false,type);};
   const sum=g=>{const a=g.attributes.position.array;let s=0;for(let i=0;i<a.length;i+=7)s+=a[i]*((i%13)+1);return +s.toFixed(4);};
   const pPart=()=>{const p=E('V21D').parts;return p&&p.find(q=>q.kind==='body');};const pBody=()=>{const b=pPart();return b?b.o.geometry:null;};
   const pDecal=()=>{let n=0,vis=false;D.car().traverse(q=>{if(q.userData&&q.userData.dmg){n+=q.geometry.drawRange.count;vis=vis||q.visible;}});return{n,vis};};
   const pmChanged=()=>{const g=pBody();if(!g||!g.attributes.pm)return 0;const a=g.attributes.pm.array,b=pPart().g0.attributes.pm.array;let n=0;for(let i=0;i<a.length;i++)if(Math.abs(a[i]-b[i])>.05)n++;return n;};
   o.lvl=E('hqLevel()');
   // 1 刮痕：貼著護欄磨（bridge），時速 40、法向 6 km/h
   start('bridge');let sB=null;for(let s=20;s<D.totalLen()-20;s+=2)if(D.wallAt(s,3.82)){sB=s;break;}
   place(sB+8,2.5,0.3,3);D.runFrame(1/60,{thr:0,brk:0,steer:0});const d0=c().d;D.runFrame(1/60,{thr:0,brk:0,steer:0});const sg=c().d>d0?1:-1;
   start('bridge');
   // 高畫質以上：關卡開始後貼花 shader 已預先編好（第一次刮痕不再編譯）
   const R0=E('renderer');let warm=null;if(o.lvl>=1){for(let i=0;i<3;i++)await raf();const mp=DMG.mat?R0.properties.get(DMG.mat):null;warm={n0:mp&&mp.programs?mp.programs.size:0,ms:DMG.warmMs,n:DMG.warmN};}
   place(sB+8,3.0,sg*Math.asin(6/40),40/3.6);let rail=false;run(1.6,{thr:.25,brk:0,steer:0},()=>{if(c().onWall&&c().wallKind==='rail')rail=true;return false;});
   E('dmgPFlush')(true);if(warm){for(let i=0;i<3;i++)await raf();const mp=R0.properties.get(DMG.mat);warm.n1=mp.programs?mp.programs.size:0;warm.reused=mp.programs?[...mp.programs.values()].includes(mp.currentProgram):false;}o.warm=warm;const P=DMG.p;o.rail={rail,st:P?P.st.length:0,src:P?P.st.map(s=>s.src):[],pm:pmChanged(),dec:pDecal(),state:D.state()};
   start('bridge');o.railReset={p:!!DMG.p,dec:pDecal(),pm:pmChanged(),bodyShared:!!(bodyOf(D.car()).userData.shared)};
   // 2 側面擦撞停著的車（free）：並排、側面重疊 4 cm，時速 15 往前擦過
   start('free');const T0=D.TR.cars[0];T0.s=306;T0.d=1.5;T0.v=0;T0.active=true;T0.obj.visible=true;T0.wait=0;hold.push(T0);
   const half=(D.car().userData.dims.wid+T0.obj.userData.dims.wid)/2;place(304.5,1.5-half+.04,0,15/3.6);
   run(1.0,{thr:.1,brk:0,steer:0});E('dmgPFlush')(true);o.swipe={st:DMG.p?DMG.p.st.map(s=>s.src):[],pm:pmChanged(),dec:pDecal(),scr:DMG.cnt.scr};
   // 3 追撞停著的車（free，時速 30）：對方凹、燈破；同款其他車不動
   start('free');const T=D.TR.cars[1],type=T.type,shB=bodyOf(T.obj),sum0=sum(shB);
   T.s=318;T.d=1.5;T.v=0;T.active=true;T.obj.visible=true;T.wait=0;hold.push(T);place(300,1.5,0,30/3.6);
   let hitT=null;run(3,{thr:.3,brk:0,steer:0},()=>{if(DMG.npc.has(T.obj)&&hitT==null)hitT=D.stats().t;return hitT!=null&&D.stats().t-hitT>.25;});
   const rec=DMG.npc.get(T.obj);const body=rec&&rec.parts.find(p=>p.kind==='body');
   let mv=0;if(body){if(E('typeof c161Flush==="function"'))E('c161Flush()');const a=body.o.geometry.attributes.position.array,r0=body.o.geometry.userData.c161rest,b=r0?r0.pos:body.g0.attributes.position.array;/* 1.6.1 起撞擊那一角換成細分版車殼（頂點數不同）→ 和細分版沒變形的位置比 */for(let i=0;i<a.length;i++)mv=Math.max(mv,Math.abs(a[i]-b[i]));}
   let bs=null;if(body){const g=body.o.geometry,g0=body.g0;if(!g0.boundingSphere)g0.computeBoundingSphere();bs={dc:+g.boundingSphere.center.distanceTo(g0.boundingSphere.center).toFixed(3),r:+(g.boundingSphere.radius/g0.boundingSphere.radius).toFixed(3),root:E('n5Root')(T.obj),onRoad:+Math.hypot(T.obj.position.x-E('posAt')(T.s,T.d).x,T.obj.position.z-E('posAt')(T.s,T.d).z).toFixed(2)};}   // 凹過的車：外框沒跑掉、看得到、畫在道路位置（被推開的視覺位移 <1.5 m）
   const fresh=mkLike(type);const freshShared=bodyOf(fresh)===shB&&!!shB.userData.shared;
   const others=D.TR.cars.filter(t=>t!==T&&t.type===type).map(t=>bodyOf(t.obj)===shB);
   o.rear={hit:!!rec,type,cloned:!!body&&body.o.geometry!==shB&&body.g0===shB,mv:+mv.toFixed(3),sharedSame:sum(shB)===sum0,freshShared,others,npcBr:rec&&rec.br,pBr:DMG.p&&DMG.p.br,lampN:DMG.lampN,dec:rec&&rec.decN||0,visible:T.obj.visible,bs};
   // 4 晚上：破掉的燈不發光（玩家頭燈聚光燈、車流光暈點）
   E('setTimeOfDay')('night');for(let i=0;i<3;i++)await raf();
   const hl=E('visHL').intensity,TG=E('VIS_TG'),A=TG.geometry.attributes,Dm=T.obj.userData.dims;T.obj.updateMatrixWorld();const V=new window.THREE.Vector3();
   const tail=[-1,1].map(sd=>{V.set(sd*Dm.tailX,Dm.tailY,-(Dm.rear+.08)).applyMatrix4(T.obj.matrixWorld);let best=null,bd=1;for(let i=0;i<A.position.count;i++){const d=Math.hypot(A.position.getX(i)-V.x,A.position.getY(i)-V.y,A.position.getZ(i)-V.z);if(d<bd){bd=d;best=A.sz.getX(i);}}return best;});
   const hk=1-((DMG.p.br.h[0]+DMG.p.br.h[1])/2);
   o.night={hl:+hl.toFixed(2),hk,tailSz:tail.map(v=>v==null?null:+v.toFixed(2)),br:rec&&rec.br.t,kill:DMG.cnt.kill};
   // 重來（晚上）：還原，頭燈恢復
   st.tod='night';start('free');E('setTimeOfDay')('night');for(let i=0;i<3;i++)await raf();
   let restored=true;if(rec)for(const p of rec.parts)if(p.o.geometry!==p.g0||(p.m0&&p.o.material!==p.m0))restored=false;
   o.reset={npc:DMG.npc.size,restored,p:!!DMG.p,lampN:DMG.lampN,hl:+E('visHL').intensity.toFixed(2),objShared:bodyOf(T.obj)===shB};
   // 重來後這台車再出現：看得到、畫的位置＝碰撞位置
   T.s=D.sim.s+25;T.d=1.5;T.v=0;T.active=true;T.obj.visible=true;T.wait=0;hold.push(T);run(1/60,{thr:0,brk:1,steer:0});
   const pp=E('posAt')(T.s,T.d);o.reset.again={active:T.active,vis:E('n5Root')(T.obj),dx:+Math.hypot(T.obj.position.x-pp.x,T.obj.position.z-pp.z).toFixed(3)};
   st.tod='day';E('setTimeOfDay')('day');
   // 5 回收：輕撞（時速 12，不算事故、繼續開）凹了以後車子被收走（隱藏）→ 還原
   // [1.4-OPT] 修偶爾誤報（全套一起跑時三種畫質都 st3:'result'）：原本時速 12 撞停著的車，≥ 8 km/h 不算輕微擦撞（CRX.MINOR_KMH）→ 遊戲判「追撞前車」，
   //   撞後車子停住 0.3 秒就結算。單獨跑時車子撞後還在滑（> 1 km/h）、結算要等 1.2 秒，剛好在回收檢查之後；機器忙時接觸早晚差幾幀、撞後停住 → 先結算，回收沒跑到。
   //   改成時速 6 輕微擦撞（照樣會凹、遊戲繼續開），回收還原的檢查不再看時機；回收時 wait 設很大，不讓車流在 0.5 秒內又把它生出來。
   start('free');const T2=D.TR.cars[0],sh2=bodyOf(T2.obj);T2.s=318;T2.d=1.5;T2.v=0;T2.active=true;T2.obj.visible=true;T2.wait=0;hold.push(T2);place(318-T2.half-D.car().userData.dims.front-1.2,1.5,0,6/3.6);
   let h2=false;run(4,{thr:.08,brk:0,steer:0},()=>{h2=DMG.npc.has(T2.obj);return h2;});run(.1,{thr:0,brk:1,steer:0});const had=DMG.npc.has(T2.obj),st2=D.state();
   T2.active=false;T2.obj.visible=false;T2.wait=1e9;run(.5,{thr:0,brk:1,steer:0});   // [1.4-OPT] 回收後不要馬上又生出來（原本靠「已判撞車、等結算」時車流不生車）
   o.recycle={st2,st3:D.state(),had,after:DMG.npc.has(T2.obj),shared:bodyOf(T2.obj)===sh2,visFlag:T2.obj.visible,why:D.state()==='result'?((D.lastResult()||{}).title||'?'):null,hit:+(c().hitVn*3.6).toFixed(1),bumps:(E('CRX').bumps||[]).map(b=>b.why+':'+b.kmh)};
   // 6 紅燈前車（美瑛）：撞凹 → 重來 → 看得到、幾何還原
   o.route=null;const bi=idx('biei');if(bi>=0){D.startLevel(bi);D.runFrame(1/60,{thr:0,brk:1,steer:0});const lv=D.L(),ob=E('obstacleObj');
    if(lv.obstacle&&ob&&lv.obstacle.kind==='car'){const os=lv.obstacle.s,od=lv.obstacle.d??E('LANE');ob.visible=true;lv.obstacle.trigger=0;
     place(os-14,od,0,25/3.6);let hh=false;run(3,{thr:.3,brk:0,steer:0},()=>{hh=DMG.npc.has(ob);return hh;});const rr=DMG.npc.get(ob);
     D.startLevel(bi);D.runFrame(1/60,{thr:0,brk:1,steer:0});const ob2=E('obstacleObj');let back=true;if(rr)for(const p of rr.parts)if(p.o.geometry!==p.g0)back=false;
     o.route={hit:hh,same:ob2===ob,back,vis:E('n5Root')(ob2)||!(D.L().obstacle.trigger===0),npc:DMG.npc.size};}}
   // 7 效能：碰撞前後 draw call（高畫質以上）
   o.perf=null;{start('free');const R=D.renderer||E('renderer');const THREE=window.THREE;
    const T3=D.TR.cars[1];T3.s=318;T3.d=1.5;T3.v=0;T3.active=true;T3.obj.visible=true;T3.wait=0;hold.push(T3);
    const p0=E('posAt')(306,4.5),p1=E('posAt')(314,0);D.camHook=cam=>{cam.position.set(p0.x,p0.y+2.2,p0.z);cam.up.set(0,1,0);cam.lookAt(p1.x,p1.y+.6,p1.z);cam.fov=55;};   // 固定鏡頭：只比較碰撞造成的差
    // [1.3-MERGE] park() 把車速歸零後就結算（main 本來的行為）；合併版多出約 40 個繪製來自 [1.3-STREET] 在 s180–450 的路邊物件（跟損壞無關）：
    //   另外只數「損壞相關」的繪製（貼花 userData.dmg、被撞的車、玩家車），判定用這個；整體數字留著參考
    const own=o=>{for(let p=o;p;p=p.parent){if(p.userData&&p.userData.dmg)return true;if(p===T3.obj||p===E('car'))return true;}return false;};let dc=null;
    const rbd=R.renderBufferDirect;R.renderBufferDirect=function(c,s,g,m,o){if(dc&&own(o)){if(o.userData&&o.userData.c161)dc.c++;else dc.n++;}return rbd.apply(this,arguments);};
    const calls=async()=>{for(let i=0;i<3;i++)await raf();R.info.autoReset=false;R.info.reset();dc={n:0,c:0};await new Promise(r=>requestAnimationFrame(r));const n=R.info.render.calls;R.info.autoReset=true;(window.__dmgC=window.__dmgC||[]).push(dc.n);(window.__dmgX=window.__dmgX||[]).push(dc.c);dc=null;return n;};window.__dmgC=[];window.__dmgX=[];
    const park=()=>{place(306,1.5,0,0);T3.s=318;run(.1,{thr:0,brk:1,steer:0});};
    park();const b0=await calls();place(300,1.5,0,22/3.6);let h3=false;run(3,{thr:.3,brk:0,steer:0},()=>{h3=DMG.npc.has(T3.obj);return h3;});run(.3,{thr:0,brk:1,steer:0});
    park();const b1=await calls();E('V21D').live.length=0;
    // 1.2-N5 本來就有的短暫效果（雙黃燈閃爍、火花、白煙、氣囊）先收掉，只比較這次加的東西
    {const N=E('N5');for(const[o]of N.haz){for(const q of o.userData.n5haz||[])q.visible=false;}N.haz.clear();N.stmT=0;for(const k of['spk','stm'])if(N[k]){N[k].L.fill(0);N[k].any=false;N[k].o.visible=false;}if(N.ab)N.ab.visible=false;}
    run(.05,{thr:0,brk:1,steer:0});const b2=await calls();D.camHook=null;
    R.renderBufferDirect=rbd;o.perf={dmgBefore:window.__dmgC[0],dmgAfter:window.__dmgC[2],crash:window.__dmgX[2],before:b0,afterImmediate:b1,after:b2,hit:h3,pDec:pDecal().n,nDec:(DMG.npc.get(T3.obj)||{}).decN||0};}
   o.errlog=window.__errlog.buf.filter(e=>/dmg/.test(e.where)).map(e=>e.where+': '+e.msg);
   start('free');return o;},HQ);
  const t=HQ+' ';const sumAny=a=>a?a[0]+a[1]:0;
  console.log(t,'lvl',r.lvl);
  ok(t+'rail-scratch',r.rail.rail&&r.rail.st>0&&r.rail.src.includes('rail')&&(r.lvl>=1?r.rail.dec.n>0&&r.rail.dec.vis:r.rail.pm>0),r.rail);
  ok(t+'shader-prewarmed',r.lvl<1||(r.warm&&r.warm.n0>=1&&r.warm.n1===r.warm.n0&&r.warm.reused),r.warm);
  ok(t+'rail-reset',!r.railReset.p&&r.railReset.dec.n===0&&r.railReset.pm===0&&r.railReset.bodyShared,r.railReset);
  ok(t+'swipe-scratch',r.swipe.st.includes('car')&&(r.lvl>=1?r.swipe.dec.n>0:r.swipe.pm>0),r.swipe);
  ok(t+'npc-dent',r.rear.hit&&r.rear.cloned&&r.rear.mv>.02&&r.rear.visible,r.rear);
  ok(t+'npc-dent-visible',r.rear.bs&&r.rear.bs.root&&r.rear.bs.dc<.2&&r.rear.bs.r>.9&&r.rear.bs.r<1.1&&r.rear.bs.onRoad<1.5,r.rear.bs);
  ok(t+'shared-untouched',r.rear.sharedSame&&r.rear.freshShared&&r.rear.others.every(x=>x),r.rear);
  ok(t+'lamps-broken',sumAny(r.rear.npcBr&&r.rear.npcBr.t)>0&&sumAny(r.rear.pBr&&r.rear.pBr.h)>0,{n:r.rear.npcBr,p:r.rear.pBr});
  ok(t+'lamp-decal',r.lvl<1||r.rear.dec>0,{dec:r.rear.dec});
  ok(t+'night-no-glow',r.night.hl<=9*r.night.hk+.01&&r.night.tailSz.every((v,i)=>!(r.night.br&&r.night.br[i])||v===0||v==null),r.night);
  ok(t+'restart-restore',r.reset.npc===0&&r.reset.restored&&!r.reset.p&&r.reset.lampN===0&&r.reset.hl>8&&r.reset.objShared,r.reset);
  ok(t+'restart-visible',r.reset.again.vis&&r.reset.again.dx<.05,r.reset.again);
  ok(t+'recycle-restore',r.recycle.had&&!r.recycle.after&&r.recycle.shared&&r.recycle.visFlag===false,r.recycle);
  ok(t+'route-obstacle',!r.route||(r.route.hit&&r.route.back&&r.route.vis&&r.route.npc===0),r.route);
  ok(t+'perf-drawcalls',r.perf&&r.perf.hit&&r.perf.dmgAfter-r.perf.dmgBefore<=3&&r.perf.crash<=5,r.perf);   // 原本的損壞照舊最多多 3 次繪製；1.6.1 核准的重撞外觀（燈罩裂紋每顆破燈 1、撞擊角擦傷 1）另外算，最多 5
  ok(t+'no-dmg-errors',r.errlog.length===0,r.errlog);
 }
 ok('page-errors',errs.length===0,errs.slice(0,5));
 }finally{const f=res.filter(x=>!x[1]);console.log('SUMMARY',res.length-f.length+'/'+res.length,f.length?'FAIL '+f.map(x=>x[0]).join(', '):'ALL PASS');await br.close();}})();
