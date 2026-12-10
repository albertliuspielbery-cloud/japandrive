// [1.5-CARS] 1.5 新車（小型電動車 ev15、敞篷小跑車 rs15）：選車（順序、卡片、小圖、車色、就開這台）、沒有四驅（自動改兩驅、換回還原）、
// 開得動、動能回收（D 比一般車減速多、B 再多）、冬天續航短、後驅雪地比一般車容易甩尾、三角形數、車頂開關（只能停車、幾何換掉、車內沒有車頂內襯）、
// 電量 HUD、行前說明、英文、聲音（電動車沒有引擎聲、低速有接近通報音、車頂開比較大聲）、各畫質沒有錯誤
// 用法（repo 根目錄，先 node tools/gen_pages.js && python3 app/mkapp.py）：flock /home/claude/wk/chromium.lock node tools/suites/tcars15.js
//   PART=ui,drive,snd（預設全部）、HQS=off,on,ultra
const {open}=require('../hq/lib');const {chromium}=require('playwright-core');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const PART=(process.env.PART||'ui,drive,snd').split(','),HQS=(process.env.HQS||'off,on,ultra').split(',');
const res=[];const ok=(id,cond,info)=>{res.push([id,!!cond]);console.log((cond?'PASS':'FAIL').padEnd(5),id.padEnd(28),info==null?'':JSON.stringify(info).slice(0,600));};
const SET=c=>JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:'off',car:c||'yaris',drive:'4wd',tod:'day',weather:'clear'});
const init=(c,x)=>`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET(c))});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`+(x||'');
(async()=>{
 // ---------- 1 選車畫面、驅動、英文 ----------
 if(PART.includes('ui')){const {br,pg,errs}=await open(430,932,1,{init:init()});try{
  const r=await pg.evaluate(async()=>{const D=window.__dojo,E=window.__ev,o={};const raf=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
   const O=E('GCAR_ORDER');o.order=O.slice(O.indexOf('prius'),O.indexOf('prius')+4).join();o.last=O.slice(-2).join();o.img=['ev15','rs15'].map(k=>(E('gameCarImg')(k)||'').length);
   E('gameCarPickOpen')();await raf();const el=document.getElementById('gmCarPick');const card=k=>el.querySelector('.gm-car[data-v="'+k+'"]');
   o.cards=['ev15','rs15'].map(k=>{const c=card(k);return c?{n:c.querySelector('b').textContent,meta:c.querySelector('.gm-cmeta').textContent,img:!!(c.querySelector('img')||{}).src,prev:(c.previousElementSibling||{dataset:{}}).dataset.v}:null;});
   const vis=()=>[...el.querySelectorAll('.ux-sw')].filter(b=>!b.hidden).map(b=>b.dataset.v);o.sw0=vis();
   const d4=()=>[...document.querySelectorAll('.u26-onoff[data-k="drive"] [data-v="4wd"],[data-set="drive"] [data-v="4wd"]')].map(b=>b.hidden);
   card('ev15').click();await raf();o.ev={car:E('settings.car'),col:E('settings.carColor'),sw:vis(),drive:E('settings.drive'),d4:d4()};
   el.querySelector('.ux-sw[data-v="e15_sage"]').click();await raf();o.ev.col2=E('settings.carColor');
   card('rs15').click();await raf();o.rs={car:E('settings.car'),col:E('settings.carColor'),sw:vis(),drive:E('settings.drive'),d4:d4()};
   document.getElementById('uxPickGo').click();await raf();o.after=E('settings.car')+'/'+E('settings.carColor');o.bar=document.querySelector('#uxPickBar .ux-pb-t b').textContent;
   // 行前說明：小跑車用自己的後驅句子
   const i=D.LEVELS.findIndex(l=>l.key==='biei');E('openBrief')(i);await raf();o.brief=(document.getElementById('brNote')||{}).textContent||'';E('gameSelectCar')('hiace');await raf();o.briefH=(document.getElementById('brNote')||{}).textContent||'';
   // 換回一般車：驅動還原四驅、專屬色不留
   E('gameSelectCar')('ev15');E('gameSelectCar')('forester');o.back={drive:E('settings.drive'),col:E('settings.carColor'),d4:d4()};
   const csw=()=>[...document.querySelectorAll('.csw button')].filter(b=>!b.hidden).map(b=>b.dataset.v);o.cswF=csw();E('gameSelectCar')('rs15');o.cswR=csw();E('gameSelectCar')('yaris');
   o.en=['小型電動車','敞篷小跑車','前驅（前馬達）','後驅（沒有四驅）','冰河藍','深林綠','電量 {p}%・{r} km','車頂：關（停車時可開）',E('window.__dojo.c15.R15_NOTE')].map(s=>E('i18nLookup')(s));
   o.book=['停車與加油','冬季規制'].map(t=>(E('BOOK').find(c=>c[0]===t)||[0,[]])[1].some(x=>/CHAdeMO|後驅/.test(x)));
   o.err=E('C15.err');o.msg=E('C15.msg');return o;});
  ok('ui-order',r.order==='prius,ev15,rs15,forester'&&r.last==='ryusei,hokushin'&&r.img.every(n=>n>1000),{order:r.order,last:r.last,img:r.img});
  ok('ui-cards',r.cards.every(c=>c&&c.img&&/人座|seats/.test(c.meta))&&r.cards[0].prev==='prius'&&r.cards[1].prev==='ev15',r.cards);
  ok('ui-colors',r.ev.col==='e15_ice'&&r.ev.sw.length===8&&r.ev.sw.includes('e15_ice')&&!r.ev.sw.includes('red')&&r.ev.col2==='e15_sage'&&r.rs.col==='red'&&r.rs.sw.includes('r15_sea')&&!r.sw0.includes('e15_ice')&&r.after==='rs15/red'&&/敞篷|roadster/i.test(r.bar),{ev:r.ev,rs:r.rs,sw0:r.sw0,after:r.after});
  ok('ui-no4wd',r.ev.drive==='ff'&&r.rs.drive==='ff'&&r.ev.d4.every(x=>x)&&r.rs.d4.every(x=>x)&&r.back.drive==='4wd'&&r.back.d4.every(x=>!x),{ev:[r.ev.drive,r.ev.d4],rs:[r.rs.drive,r.rs.d4],back:r.back});
  ok('ui-brief',/敞篷小跑車|convertible roadster/i.test(r.brief)&&!/10 人座|10-seat/i.test(r.brief)&&!/敞篷小跑車|convertible roadster/i.test(r.briefH),{brief:r.brief.slice(-80),hiace:r.briefH.slice(-60)});
  ok('ui-palette-fix',r.back.col==='red'&&r.cswF.length===8&&!r.cswF.includes('r15_sea')&&r.cswR.includes('r15_sea')&&r.cswR.length===8,{back:r.back.col,cswF:r.cswF,cswR:r.cswR});
  ok('ui-i18n-book',r.en.every(s=>s&&!/[一-龥]/.test(s))&&r.book.every(x=>x),{en:r.en,book:r.book});
  ok('ui-errors',!errs.length&&r.err===0,{errs:errs.slice(0,5),msg:r.msg});
 }finally{await br.close();}}
 // ---------- 2 開車、回收、電量、甩尾、三角形、車頂、車內（各畫質） ----------
 if(PART.includes('drive')){const {br,pg,errs}=await open(430,932,1,{init:init()});try{
  for(const HQ of HQS){
   const r=await pg.evaluate(async(HQ)=>{const D=window.__dojo,E=window.__ev,o={};const raf=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));const X=D.c15;
    E('hqSetLevel')(HQ);D.manual=true;D.camHook=null;const st=E('settings');st.tod='day';st.weather='clear';E('setTimeOfDay')('day');o.lvl=E('hqLevel()');X.c15RoofSet(false);
    const idx=k=>D.LEVELS.findIndex(l=>l.key===k),c=()=>D.sim,place=E('placeSim');
    const start=k=>{D.startLevel(idx(k));D.runFrame(1/60,{thr:0,brk:1,steer:0});for(const t of D.TR.cars){t.active=false;t.obj.visible=false;t.wait=1e9;}};
    const run=(sec,inp,f)=>{let t=0;while(t<sec&&D.state()==='run'){D.runFrame(1/60,typeof inp==='function'?inp(t):inp);if(f)f();t+=1/60;}return t;};
    const tri=g=>{let t=0;g.traverse(q=>{if(q.isMesh&&q.visible!==false&&q.renderOrder!==-1&&q.geometry&&!q.userData.dmg){const gg=q.geometry;t+=(gg.index?gg.index.count:gg.attributes.position.count)/3;}});return Math.round(t);};
    o.tri={};for(const k of['yaris','hiace','ev15','rs15']){E('gameSelectCar')(k);o.tri[k]=tri(D.car());}
    // 放開油門的減速（沖繩夏天乾路，同一個位置 50 km/h 滑行 1 秒）
    const coast=(k,gear)=>{E('gameSelectCar')(k);start('okinawa');place(400,-1.5,0,50/3.6);c().gear=gear||'D';const u0=c().u;run(1,{thr:0,brk:0,steer:0});return +((u0-c().u)).toFixed(2);};
    o.dec={y:coast('yaris'),p:coast('prius'),ev:coast('ev15'),evB:coast('ev15','B')};
    // 電量：夏天／冬天的續航、開一段會掉
    E('gameSelectCar')('ev15');start('okinawa');const rS=X.c15Range(),b0=E('C15.bat');run(4,{thr:.8,brk:0,steer:0});o.bat={sum:rS,drop:+(b0-E('C15.bat')).toFixed(3)};
    start('biei');o.bat.win=X.c15Range();o.bat.winF=E('C15.win');
    // 雪地全油門＋小轉向（VSC 關）：後驅小跑車比前驅一般車容易甩尾；電動車開得動
    st.vsc='off';const drive=(k)=>{E('gameSelectCar')(k);start('free');run(3,{thr:1,brk:0,steer:0});const kmh=Math.round(c().speed*3.6);let bmax=0;
     const s0=c().s+5,d0=c().d;start('free');place(s0,d0,0,30/3.6);run(2,{thr:1,brk:0,steer:.05},()=>{bmax=Math.max(bmax,Math.abs(c().beta||0));});return{kmh,beta:+bmax.toFixed(2),drive:st.drive};};
    o.d={rs:drive('rs15'),ev:drive('ev15'),y:drive('yaris'),a:drive('aqua')};st.vsc='on';
    // 車頂：開著車時不能開關；停車時可以，幾何換掉、車內（高畫質 CK14／標準 F24）重建且沒有車頂內襯
    E('gameSelectCar')('rs15');start('free');E('visSetView')(true);run(.4,{thr:0,brk:1,steer:0});await raf();await raf();
    const ckTri=()=>{const C=E('HQC.ck');if(o.lvl>=1&&C&&C.grp)return tri(C.grp);const F=E('F24.ck');return F&&F.dm?tri(F.dm):-1;};
    const triC=tri(D.car()),ckC=ckTri(),ckObjC=o.lvl>=1?E('HQC.ck'):E('F24.ck');
    run(1.2,{thr:.6,brk:0,steer:0});X.c15RoofToggle();const moving=E('C15.open');run(2.5,{thr:0,brk:1,steer:0});
    X.c15RoofToggle();await raf();await raf();await raf();const triO=tri(D.car()),ckO=ckTri(),ckObjO=o.lvl>=1?E('HQC.ck'):E('F24.ck');
    o.roof={moving,open:E('C15.open'),triC,triO,ckC,ckO,rebuilt:ckObjC!==ckObjO,ckType:o.lvl>=1?E('HQC.ck&&HQC.ck.k14type'):E('F24.ckType'),btn:(document.getElementById('c15roof')||{}).hidden===false};
    run(2.5,{thr:.6,brk:0,steer:0});o.roof.drive=Math.round(c().speed*3.6);X.c15RoofSet(false);E('visSetView')(false);
    // 電量 HUD（電動車才有）
    E('gameSelectCar')('ev15');start('okinawa');run(1,{thr:.5,brk:0,steer:0});await raf();await raf();const hb=document.getElementById('c15bat');o.hud=hb?{hid:hb.hidden,t:hb.textContent}:null;
    E('gameSelectCar')('yaris');start('okinawa');run(.3,{thr:0,brk:1,steer:0});await raf();await raf();o.hudY=hb?hb.hidden:null;
    o.err=E('C15.err');o.msg=E('C15.msg');return o;},HQ);
   ok('drive-tri-'+HQ,r.tri.ev15<=r.tri.hiace&&r.tri.rs15<=r.tri.hiace&&r.tri.ev15<=r.tri.yaris*1.1,r.tri);
   ok('drive-regen-'+HQ,r.dec.ev>r.dec.y*1.6&&r.dec.ev>r.dec.p*1.5&&r.dec.evB>r.dec.ev+.2,r.dec);   // m/s 每秒：電動車 D 約等於油電 B 檔，B 再多
   ok('drive-battery-'+HQ,r.bat.winF&&r.bat.win<r.bat.sum*.75&&r.bat.win>r.bat.sum*.55&&r.bat.drop>0,r.bat);   // 冬天續航少 3～4 成
   ok('drive-snow-'+HQ,r.d.ev.kmh>15&&r.d.rs.kmh>10&&r.d.rs.drive==='ff'&&r.d.rs.beta>Math.max(r.d.y.beta,r.d.a.beta),r.d);
   ok('drive-roof-'+HQ,r.roof.moving===false&&r.roof.open&&r.roof.triO!==r.roof.triC&&r.roof.rebuilt&&r.roof.ckType==='rs15'&&r.roof.ckO<r.roof.ckC&&r.roof.btn&&r.roof.drive>8,r.roof);
   ok('drive-hud-'+HQ,r.hud&&!r.hud.hid&&/%/.test(r.hud.t)&&/km/.test(r.hud.t)&&r.hudY===true,{hud:r.hud,y:r.hudY});
   ok('drive-errors-'+HQ,!errs.length&&r.err===0,{errs:errs.slice(0,5),msg:r.msg});}
 }finally{await br.close();}}
 // ---------- 3 聲音（OfflineAudioContext 跑遊戲的音訊鏈；和 tcars13 同一套量法） ----------
 if(PART.includes('snd')){const br=await chromium.launch({executablePath:env.exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});const errs=[];try{
  const pg=await br.newPage({viewport:{width:900,height:560}});pg.on('pageerror',e=>errs.push(e.message));
  await pg.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(env.three,'utf8'),contentType:'application/javascript'}));await pg.route('https://fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));await pg.route('https://fonts.gstatic.com/**',r=>r.abort());
  await pg.addInitScript('window.__SND_TEST=1;');await pg.goto('file://'+path.join(env.WORK,'test.html'),{timeout:900000,waitUntil:'domcontentloaded'});
  await pg.waitForFunction(()=>window.__bootOK&&window.__dojo&&window.__dojo.snd,null,{timeout:900000});await pg.waitForTimeout(800);
  const R=await pg.evaluate(async()=>{const S=window.__dojo.snd,{audio,FXA,sim,VEH,VIEW,G24A}=S,C15=window.__dojo.c15.C15;window.__dojo.manual=true;S.mute();const SR=22050;
   async function rend(o){const dur=o.dur||3,STEP=128*8,ctx=new OfflineAudioContext(1,Math.round(SR*dur),SR);
    const sv={ctx:audio.ctx,on:audio.on,parts:FXA.parts,state:S.state(),type:VEH.type,ck:VIEW.cockpit,sim:Object.assign({},sim),t:S.stats().t,open:C15.open};
    audio.ctx=ctx;audio.on=true;FXA.parts=null;VEH.type=o.car;VIEW.cockpit=!!o.ck;C15.open=!!o.open;
    for(const k in G24A)if(!['rpm','engOn','engK','prof','lastT'].includes(k))delete G24A[k];Object.assign(G24A,{rpm:800,engOn:o.engOn!==false,engK:1,prof:'',lastT:0});
    S.build(ctx);const B=S.bus(ctx);S.levels(ctx);
    if(o.part==='eng'){B.sfx.disconnect();B.amb.disconnect();}else if(o.part==='road'){B.eng.disconnect();B.sfx.disconnect();}
    let prev=0;const u=o.kmh/3.6;const info={};
    for(let k=1;k<Math.floor(SR*dur/STEP);k++){const tt=k*STEP/SR;ctx.suspend(tt).then(()=>{const dt=tt-prev;prev=tt;S.setState('run');
      Object.assign(sim,{u,speed:u,thr:o.thr,brk:0,gear:'D',beta:0,lock:false,spin:false,absOn:false,haz:false,steer:0,r:0,keyF:'dry',keyR:'dry',d:-1.5});S.stats().t=tt;S.drive(dt);
      if(!G24A.engOn)info.off=1;ctx.resume();});}
    const buf=await ctx.startRendering(),d=buf.getChannelData(0);const n0=Math.round(SR*(dur-.6)),n1=Math.round(SR*dur);let e=0;for(let i=n0;i<n1;i++)e+=d[i]*d[i];
    info.db=+(10*Math.log10(e/(n1-n0)+1e-18)).toFixed(1);info.eg=+FXA.parts.eg.gain.value.toFixed(4);info.avas=FXA.parts.c15a?+FXA.parts.c15a.g.gain.value.toFixed(4):null;
    FXA.parts=null;audio.ctx=sv.ctx;audio.on=sv.on;FXA.parts=sv.parts;S.setState(sv.state);VEH.type=sv.type;VIEW.cockpit=sv.ck;Object.assign(sim,sv.sim);S.stats().t=sv.t;C15.open=sv.open;return info;}
   const o={};
   o.evLow=await rend({car:'ev15',kmh:8,thr:.15,part:'eng'});o.evLowCk=await rend({car:'ev15',kmh:8,thr:.15,part:'eng',ck:1});o.evFast=await rend({car:'ev15',kmh:40,thr:.15,part:'eng'});
   o.evAcc=await rend({car:'ev15',kmh:60,thr:.9,part:'eng',engOn:false});o.road=await rend({car:'ev15',kmh:60,thr:.9,part:'road'});
   o.rsC=await rend({car:'rs15',kmh:60,thr:.9,ck:1});o.rsO=await rend({car:'rs15',kmh:60,thr:.9,ck:1,open:1});o.rsEng=await rend({car:'rs15',kmh:60,thr:.9,part:'eng'});
   return o;});
  ok('snd-ev-no-engine',R.evAcc.eg===0&&!R.evAcc.off&&R.evLow.eg===0,{acc:R.evAcc,low:R.evLow});
  ok('snd-ev-avas',R.evLow.avas>.005&&R.evFast.avas<.001&&R.evLowCk.avas<R.evLow.avas*.5&&R.evLow.db>R.evFast.db,{low:R.evLow,ck:R.evLowCk,fast:R.evFast});   // 20 km/h 以下車外聽得到、車內小聲
  ok('snd-ev-quiet',R.evAcc.db<R.road.db+2,{motor:R.evAcc.db,road:R.road.db});
  ok('snd-rs-roof',R.rsO.db>R.rsC.db+2&&R.rsEng.eg>0,{closed:R.rsC.db,open:R.rsO.db,eng:R.rsEng});
  ok('snd-errors',!errs.length,errs.slice(0,5));
 }finally{await br.close();}}
 const fail=res.filter(x=>!x[1]);console.log('SUMMARY',res.length-fail.length+'/'+res.length,fail.length?'FAIL '+fail.map(x=>x[0]).join(','):'ALL PASS');
})();
