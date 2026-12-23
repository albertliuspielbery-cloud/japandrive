// [1.3-CARS] 未來概念車（流星 RYUSEI／北辰 HOKUSHIN）：選車（卡片、小圖、車色、就開這台）、完整版上鎖、開得動（2WD／4WD／新手）、
// 三角形數、車內、發光件跟車燈、碰撞損壞（凹痕、刮痕、燈破）、聲音（純電動：沒有引擎聲、低速只剩胎噪、流星加速聲浪）、各畫質沒有錯誤
// 用法（repo 根目錄，先 node tools/gen_pages.js && python3 app/mkapp.py）：flock /home/claude/wk/chromium.lock node tools/suites/tcars13.js
//   PART=ui,lock,drive,snd（預設全部）、HQS=off,on,ultra
const {open}=require('../hq/lib');const {chromium}=require('playwright-core');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const PART=(process.env.PART||'ui,lock,drive,snd').split(','),HQS=(process.env.HQS||'off,on,ultra').split(',');
const res=[];const ok=(id,cond,info)=>{res.push([id,!!cond]);console.log((cond?'PASS':'FAIL').padEnd(5),id.padEnd(28),info==null?'':JSON.stringify(info).slice(0,500));};
const SET=c=>JSON.stringify({agreed:'2026-10-21.1',region:'tw',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:'off',car:c||'yaris',tod:'day',weather:'clear'});
const init=(c,x)=>`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET(c))});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`+(x||'');
(async()=>{
 // ---------- 1 選車畫面 ----------
 if(PART.includes('ui')){const {br,pg,errs}=await open(430,932,1,{init:init()});try{
  const r=await pg.evaluate(async()=>{const D=window.__dojo,E=window.__ev,o={};const raf=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
   o.order=E('GCAR_ORDER').slice(-2);o.img=['ryusei','hokushin'].map(k=>(E('gameCarImg')(k)||'').length);
   E('gameCarPickOpen')();await raf();const el=document.getElementById('gmCarPick');o.open=!el.hidden;
   const card=k=>el.querySelector('.gm-car[data-v="'+k+'"]');o.cards=['ryusei','hokushin'].map(k=>{const c=card(k);return c?{n:c.querySelector('b').textContent,meta:c.querySelector('.gm-cmeta').textContent,img:!!(c.querySelector('img')||{}).src,lock:c.classList.contains('iap-locked')}:null;});
   const vis=()=>[...el.querySelectorAll('.ux-sw')].filter(b=>!b.hidden).map(b=>b.dataset.v);o.sw0=vis();
   card('ryusei').click();await raf();o.sel=E('settings.car');o.sw1=vis();o.col1=E('settings.carColor');
   el.querySelector('.ux-sw[data-v="r_lava"]').click();await raf();o.col2=E('settings.carColor');
   const bar=document.getElementById('uxPickBar');o.bar=bar.querySelector('.ux-pb-t b').textContent;
   document.getElementById('uxPickGo').click();await raf();o.closed=el.hidden;o.after=E('settings.car')+'/'+E('settings.carColor');
   o.my=(document.querySelector('.gm-mycar .gm-mc-n')||{}).textContent;
   // 換回一般車：專屬色不能留在一般車上
   E('gameSelectCar')('yaris');o.back=E('settings.car')+'/'+E('settings.carColor');
   // 設定頁車色列：一般車 8 色，流星 8 色（含專屬色）
   const csw=()=>[...document.querySelectorAll('.csw button')].filter(b=>!b.hidden).map(b=>b.dataset.v);o.cswY=csw();E('gameSelectCar')('hokushin');o.cswH=csw();o.colH=E('settings.carColor');
   o.msg=E('C13.msg');o.en=['流星 RYUSEI（未來電動超跑）','北辰 HOKUSHIN（雪原探查概念車）','後驅／電動四驅','熔岩橙','全部 2 台'].map(s=>E('i18nLookup')(s));
   o.err=E('C13.err');return o;});
  ok('ui-order',r.order.join()==='ryusei,hokushin'&&r.img.every(n=>n>1000),{order:r.order,img:r.img});
  ok('ui-cards',r.open&&r.cards.every(c=>c&&c.img&&!c.lock&&/人座|seats/.test(c.meta)),r.cards);
  ok('ui-select',r.sel==='ryusei'&&r.sw1.length===8&&r.sw1.includes('r_lava')&&!r.sw1.includes('khaki')&&r.sw0.length===8&&!r.sw0.includes('r_lava'),{sw0:r.sw0,sw1:r.sw1,col1:r.col1});
  ok('ui-color-go',r.col2==='r_lava'&&r.closed&&r.after==='ryusei/r_lava'&&/流星|Ryusei/.test(r.my||'')&&/流星|Ryusei/.test(r.bar),{after:r.after,my:r.my,bar:r.bar});
  ok('ui-color-fix',r.back==='yaris/red'&&r.cswY.length===8&&r.cswH.length===8&&r.cswH.includes('h_polar')&&r.colH==='red',{back:r.back,cswY:r.cswY,cswH:r.cswH,colH:r.colH});
  ok('ui-i18n',r.en.every(s=>s&&!/[一-龥]/.test(s)),r.en);
  ok('ui-errors',!errs.length&&r.err===0,{errs:errs.slice(0,5),msg:r.msg});
 }finally{await br.close();}}
 // ---------- 2 完整版上鎖（App，沒買） ----------
 if(PART.includes('lock')){const {br,pg,errs}=await open(430,932,1,{init:init('ryusei','window.__APP=1;window.__IAP_FORCE=1;')});try{
  const r=await pg.evaluate(async()=>{const D=window.__dojo,E=window.__ev,o={};const raf=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
   o.active=E('IAP.active');o.boot=E('settings.car');   // 存檔是流星但沒買：開機後不能開它
   E('gameCarPickOpen')();await raf();const el=document.getElementById('gmCarPick');const card=k=>el.querySelector('.gm-car[data-v="'+k+'"]');
   o.lock=['ryusei','hokushin','yaris'].map(k=>card(k).classList.contains('iap-locked'));o.badge=!card('ryusei').querySelector('.c13-full').hidden;o.note=!!el.querySelector('.c13-note:not([hidden])');
   card('hokushin').click();await raf();const sh=document.getElementById('iapSheet');o.sheet=!!sh&&!sh.hidden;o.car=E('settings.car');
   o.row=E('iapRows()').find(r=>r[0]==='未來概念車');
   // 開始關卡也不行
   E('iapClose')();await raf();E('gameCarPickClose')();await raf();
   // 買了：鎖拿掉、可以選
   E('iapGrant')('test',true);await raf();E('gameCarPickOpen')();await raf();o.lock2=['ryusei','hokushin'].map(k=>card(k).classList.contains('iap-locked'));
   card('ryusei').click();await raf();o.car2=E('settings.car');o.err=E('C13.err');o.msg=E('C13.msg');return o;});
  ok('lock-boot',r.active&&r.boot!=='ryusei',{active:r.active,boot:r.boot});
  ok('lock-cards',r.lock.join()==='true,true,false'&&r.badge&&r.note,{lock:r.lock,badge:r.badge,note:r.note});
  ok('lock-click',r.sheet&&r.car!=='hokushin'&&r.row&&r.row[1]===0&&r.row[2]===2,{sheet:r.sheet,car:r.car,row:r.row});
  ok('lock-grant',r.lock2.join()==='false,false'&&r.car2==='ryusei',{lock2:r.lock2,car2:r.car2});
  ok('lock-errors',!errs.length&&r.err===0,{errs:errs.slice(0,5),msg:r.msg});
 }finally{await br.close();}}
 // ---------- 3 開車、三角形、車內、發光件、損壞（各畫質） ----------
 if(PART.includes('drive')){const {br,pg,errs}=await open(430,932,1,{init:init()});try{
  for(const HQ of HQS){
   const r=await pg.evaluate(async(HQ)=>{const D=window.__dojo,E=window.__ev,o={};const raf=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
    E('hqSetLevel')(HQ);D.manual=true;D.camHook=null;const st=E('settings');st.tod='day';st.weather='clear';E('setTimeOfDay')('day');o.lvl=E('hqLevel()');
    const idx=k=>D.LEVELS.findIndex(l=>l.key===k),c=()=>D.sim,place=E('placeSim'),TRo=E('TR'),tv=E('trafficVisual');
    const start=k=>{D.startLevel(idx(k));D.runFrame(1/60,{thr:0,brk:1,steer:0});for(const t of D.TR.cars){t.active=false;t.obj.visible=false;t.wait=1e9;}};
    const run=(sec,inp,f)=>{let t=0;while(t<sec&&D.state()==='run'){D.runFrame(1/60,typeof inp==='function'?inp(t):inp);if(TRo.on)tv(1/60);if(f)f();t+=1/60;}return t;};
    const tri=g=>{let t=0;g.traverse(q=>{if(q.isMesh&&q.visible!==false&&q.renderOrder!==-1&&q.geometry&&!q.userData.dmg){const gg=q.geometry;t+=(gg.index?gg.index.count:gg.attributes.position.count)/3;}});return Math.round(t);};
    o.tri={};for(const k of['prius','ryusei','hokushin','yaris']){E('gameSelectCar')(k);o.tri[k]=tri(D.car());}   // yaris 放最後：一開頁就是它，選同一台不會重建
    // 1.6.1 核准的車燈細節（外側方向燈、倒車燈、投射燈，併在玻璃那個網格）多了幾個三角形：開／關 CAR161 相減
    o.kit={};const ptri=k=>{const P=E('carParts')(k);let t=0;for(const n of['body','glass','lamp','head','plate'])if(P[n]){const g=P[n];t+=(g.index?g.index.count:g.attributes.position.count)/3;}return t;};
    for(const k in o.tri){o.kit[k]=0;if(E('typeof CAR161!=="undefined"')){const n1=ptri(k);E('CAR161.on=false');o.kit[k]=Math.round(n1-ptri(k));E('CAR161.on=true');}}
    // 開得動：雪地（free）全油門 4 秒；流星 2WD／4WD、真實／新手；北辰 4WD
    const drive=(k,drv,diff,vsc)=>{E('gameSelectCar')(k);st.drive=drv;st.diff=diff;st.vsc=vsc;start('free');let bmax=0,spin=0;
     run(3,{thr:1,brk:0,steer:0,analog:true,steerAnalog:true});const kmh=Math.round(c().speed*3.6);
     const s0=c().s+5,d0=c().d;start('free');place(s0,d0,0,30/3.6);run(2,{thr:1,brk:0,steer:.05,analog:true,steerAnalog:true},()=>{bmax=Math.max(bmax,Math.abs(c().beta||0));if(c().stR===2)spin++;});return{kmh,beta:+bmax.toFixed(2),spin};};
    o.d={r2:drive('ryusei','ff','real','off'),r4:drive('ryusei','4wd','real','off'),rE:drive('ryusei','ff','easy','off'),h4:drive('hokushin','4wd','real','off'),y4:drive('yaris','4wd','real','off'),f4:drive('forester','4wd','real','off')};
    st.diff='std';st.vsc='on';st.drive='4wd';
    // 車內（高畫質以上用自己的車內）
    E('gameSelectCar')('ryusei');start('free');E('visSetView')(true);run(.3,{thr:0,brk:1,steer:0});await raf();const FCK=E('typeof FCK!=="undefined"?FCK:null');
    o.ck={view:!!E('VIEW.cockpit'),fck:o.lvl>=1?!!(E('C13')&&document&&true):null};try{o.ck.vis=E('(()=>{let v=null;try{v=VCK.grp.visible;}catch(e){}return v;})()');}catch(e){}
    E('visSetView')(false);
    // 發光件跟車燈：雨天夜間（g19hl）開／關燈
    const ri=idx('rain');let lt=null;if(ri>=0){D.startLevel(ri);E('g19HlSet')(0);run(1.5,{thr:0,brk:1,steer:0});for(let i=0;i<3;i++)await raf();const off=+E('C13.lk').toFixed(2);
     E('g19HlSet')(1);run(1.5,{thr:0,brk:1,steer:0});for(let i=0;i<3;i++)await raf();const on=+E('C13.lk').toFixed(2);
     let glow=0;D.car().traverse(q=>{if(q.userData&&q.userData.c13glow)glow++;});lt={off,on,glow,col:+E('C13.glowMat').color.r.toFixed(2),wm:E('C13.wm')?+E('C13.wm').emissive.r.toFixed(2):null};}
    o.lt=lt;
    // 損壞：追撞停著的車（時速 30）→ 凹痕、燈破；貼著護欄磨（bridge）→ 刮痕
    const DMG=E('DMG');start('free');const T=D.TR.cars[1];T.s=318;T.d=1.5;T.v=0;T.active=true;T.obj.visible=true;T.wait=0;const hold=[T];place(300,1.5,0,30/3.6);
    run(2.5,{thr:.3,brk:0,steer:0},()=>{for(const h of hold){h.v=0;h.vBase=0;}});const pPart=()=>{const p=E('V21D').parts;return p&&p.find(q=>q.kind==='body');};
    let mv=0;const b=pPart();if(b){if(E('typeof c161Flush==="function"'))E('c161Flush()');const a=b.o.geometry.attributes.position.array,r0=b.o.geometry.userData.c161rest,a0=r0?r0.pos:b.g0.attributes.position.array;/* 1.6.1 起撞擊那一角的車殼會換成細分版，頂點數和原本不同 → 和細分版「還沒變形」的位置比（原本拿不同長度的陣列相減，得到 NaN） */for(let i=0;i<a.length;i++)mv=Math.max(mv,Math.abs(a[i]-a0[i]));}
    o.dmg={p:!!DMG.p,br:DMG.p&&DMG.p.br,npc:DMG.npc.has(T.obj),mv:+mv.toFixed(3)};
    start('bridge');let sB=null;for(let s=20;s<D.totalLen()-20;s+=2)if(D.wallAt(s,3.82)){sB=s;break;}
    let scr=null;if(sB!=null){place(sB+8,2.5,0.3,3);D.runFrame(1/60,{thr:0,brk:0,steer:0});const d0=c().d;D.runFrame(1/60,{thr:0,brk:0,steer:0});const sg=c().d>d0?1:-1;
     start('bridge');place(sB+8,3.0,sg*Math.asin(6/40),40/3.6);run(1.6,{thr:.25,brk:0,steer:0});E('dmgPFlush')(true);scr={st:DMG.p?DMG.p.st.length:0,n:DMG.cnt.scr};}
    o.scr=scr;start('free');o.reset=!DMG.p;
    o.err=E('C13.err');o.msg=E('C13.msg');return o;},HQ);
   {const base=(r.tri.yaris-r.kit.yaris)*(r.lvl?1.05:1.15),B=k=>r.tri[k]-r.kit[k];ok('drive-tri-'+HQ,['ryusei','hokushin'].every(k=>B(k)<=base&&r.kit[k]<=450),{tri:r.tri,kit:r.kit,base:Math.round(base)});}   // 車身照 1.3 的預算不變；1.6.1 核准的車燈細節另外算，每台最多 450（標準畫質量到 268～428）   // 高畫質和現有車同級；標準畫質多一點（發光件、端面分格）
   ok('drive-go-'+HQ,r.d.r4.kmh>25&&r.d.h4.kmh>20&&r.d.rE.kmh>15,r.d);
   ok('drive-hard-'+HQ,Math.min(r.d.r2.beta,r.d.r4.beta)>Math.max(r.d.y4.beta,r.d.f4.beta)&&r.d.rE.beta<r.d.r2.beta,{r2:r.d.r2,r4:r.d.r4,rE:r.d.rE,y4:r.d.y4,f4:r.d.f4});   // 雪地全油門＋小轉向（VSC 關）：流星比一般車容易甩尾；新手難度比較穩
   ok('drive-cockpit-'+HQ,r.ck.view,r.ck);
   ok('drive-lights-'+HQ,r.lt&&r.lt.glow===1&&r.lt.off<.1&&r.lt.on>.9&&(r.lvl<1||r.lt.wm>.9),r.lt);
   ok('drive-dmg-'+HQ,r.dmg.p&&r.dmg.npc&&r.dmg.mv>.005&&r.dmg.br&&(r.dmg.br.h[0]||r.dmg.br.h[1])&&r.scr&&r.scr.st>0&&r.reset,{dmg:r.dmg,scr:r.scr,reset:r.reset});
   ok('drive-errors-'+HQ,!errs.length&&r.err===0,{errs:errs.slice(0,5),msg:r.msg});}
 }finally{await br.close();}}
 // ---------- 4 聲音（OfflineAudioContext 跑遊戲的音訊鏈；和 tsnd13 同一套量法） ----------
 if(PART.includes('snd')){const br=await chromium.launch({executablePath:env.exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});const errs=[];try{
  const pg=await br.newPage({viewport:{width:900,height:560}});pg.on('pageerror',e=>errs.push(e.message));
  await pg.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(env.three,'utf8'),contentType:'application/javascript'}));await pg.route('https://fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));await pg.route('https://fonts.gstatic.com/**',r=>r.abort());
  await pg.addInitScript('window.__SND_TEST=1;');await pg.goto('file://'+path.join(env.WORK,'test.html'),{timeout:900000,waitUntil:'domcontentloaded'});
  await pg.waitForFunction(()=>window.__bootOK&&window.__dojo&&window.__dojo.snd,null,{timeout:900000});await pg.waitForTimeout(800);
  const R=await pg.evaluate(async()=>{const S=window.__dojo.snd,{audio,FXA,sim,VEH,VIEW,G24A}=S;window.__dojo.manual=true;S.mute();const SR=22050;
   async function rend(o){const dur=o.dur||3,STEP=128*8,ctx=new OfflineAudioContext(1,Math.round(SR*dur),SR);
    const sv={ctx:audio.ctx,on:audio.on,parts:FXA.parts,state:S.state(),type:VEH.type,ck:VIEW.cockpit,sim:Object.assign({},sim),t:S.stats().t};
    audio.ctx=ctx;audio.on=true;FXA.parts=null;VEH.type=o.car;VIEW.cockpit=!!o.ck;
    for(const k in G24A)if(!['rpm','engOn','engK','prof','lastT'].includes(k))delete G24A[k];Object.assign(G24A,{rpm:800,engOn:o.engOn!==false,engK:1,prof:'',lastT:0});
    S.build(ctx);const B=S.bus(ctx);S.levels(ctx);
    if(o.part==='eng'){B.sfx.disconnect();B.amb.disconnect();}else if(o.part==='road'){B.eng.disconnect();B.sfx.disconnect();}
    let prev=0;const u=o.kmh/3.6;const info={th:0};
    for(let k=1;k<Math.floor(SR*dur/STEP);k++){const tt=k*STEP/SR;ctx.suspend(tt).then(()=>{const dt=tt-prev;prev=tt;S.setState('run');
      const thr=typeof o.thr==='function'?o.thr(tt):o.thr;Object.assign(sim,{u,speed:u,thr,brk:0,gear:'D',beta:0,lock:false,spin:false,absOn:false,haz:false,steer:0,r:0,keyF:'dry',keyR:'dry',d:-1.5});S.stats().t=tt;S.drive(dt);
      if(!G24A.engOn)info.off=1;ctx.resume();});}
    const buf=await ctx.startRendering(),d=buf.getChannelData(0);const w=o.win||[.6,0],n0=Math.round(SR*(dur-w[0])),n1=n0+Math.round(SR*(w[0]-w[1]));let e=0;for(let i=n0;i<n1;i++)e+=d[i]*d[i];
    info.db=+(10*Math.log10(e/(n1-n0)+1e-18)).toFixed(1);info.eg=+FXA.parts.eg.gain.value.toFixed(4);info.fut=FXA.parts.c13f?+FXA.parts.c13f.g.gain.value.toFixed(4):null;
    FXA.parts=null;audio.ctx=sv.ctx;audio.on=sv.on;FXA.parts=sv.parts;S.setState(sv.state);VEH.type=sv.type;VIEW.cockpit=sv.ck;Object.assign(sim,sv.sim);S.stats().t=sv.t;return info;}
   const o={};
   for(const car of['ryusei','hokushin','prius']){o[car]={low:await rend({car,kmh:8,thr:.15,part:'eng',dur:3}),lowRoad:await rend({car,kmh:8,thr:.15,part:'road',dur:3}),
     acc:await rend({car,kmh:60,thr:.9,part:'eng'}),accRoad:await rend({car,kmh:60,thr:.9,part:'road'}),start:await rend({car,kmh:20,thr:t=>t>1?.9:0,part:'eng',engOn:false,dur:2.5})};}
   return o;});
  const r=R.ryusei,h=R.hokushin,p=R.prius;
  ok('snd-no-engine',r.acc.eg===0&&h.acc.eg===0&&!r.start.off&&!h.start.off,{r:r.acc,h:h.acc,rs:r.start,hs:h.start});
  // [1.4] 門檻更新：1.3 合併後「路噪、風噪再降」把胎噪與低頻路噪調小 6 dB（[1.3-SND] S13_AMB.a／r 0.5），馬達聲沒變，
  //   所以「馬達比胎噪小多少」整個少了 6 dB：流星低速 8 km/h 馬達 −65.6 dB、胎噪 −65.3 dB（原本胎噪 −59.2）；60 km/h 加速聲浪 −34.0、胎噪 −35.6（原本 −29.4）。
  //   跟路噪比的流星門檻一起往上移 6 dB；北辰本來就小很多（低速小 12 dB、加速小 17 dB），維持原本的門檻。
  ok('snd-low-tyre',r.low.db<r.lowRoad.db+1&&h.low.db<h.lowRoad.db-6,{r:[r.low.db,r.lowRoad.db],h:[h.low.db,h.lowRoad.db]});   // 低速：流星馬達不比胎噪大（原本小 6 dB 以上），北辰小 6 dB 以上
  ok('snd-ryusei-wave',r.acc.fut>0&&r.acc.db>h.acc.db+4&&r.acc.db>r.accRoad.db-8&&r.acc.db<r.accRoad.db+4&&h.acc.db<h.accRoad.db-10,{ryusei:r.acc,road:r.accRoad.db,hokushin:h.acc.db,hRoad:h.accRoad.db,prius:p.acc.db});   // 流星加速聲浪：聽得到、跟胎噪差不多大（胎噪 −8 到 +4 dB；原本 −14 到 −2），北辰馬達柔和（比胎噪小 10 dB 以上）
  ok('snd-errors',!errs.length,errs.slice(0,5));
 }finally{await br.close();}}
 const fail=res.filter(x=>!x[1]);console.log('SUMMARY',res.length-fail.length+'/'+res.length,fail.length?'FAIL '+fail.map(x=>x[0]).join(','):'ALL PASS');
})();
