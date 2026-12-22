// [1.5-CARS] 1.5 新車（小型電動車 ev15、敞篷小跑車 rs15）：選車（順序、卡片、小圖、車色、就開這台）、沒有四驅（自動改兩驅、換回還原）、
// 開得動、動能回收（D 比一般車減速多、B 再多）、冬天續航短、後驅雪地比一般車容易甩尾、三角形數、車頂開關（只能停車、幾何換掉、車內沒有車頂內襯）、
// 電量 HUD、行前說明（英文模式、簡報頁換車）、英文、聲音（電動車沒有引擎聲、低速有接近通報音、車頂開比較大聲）、各畫質沒有錯誤
// [1.5] 露營車：卡片、4 色、完整版上鎖（App 沒買）、行前說明、限高標誌、開得動、三角形、柴油聲；重開 App 還原（車款、專屬色、車頂、四驅、原本車色）
// 用法（repo 根目錄，先 node tools/gen_pages.js && python3 app/mkapp.py）：flock /home/claude/wk/chromium.lock node tools/suites/tcars15.js
//   PART=ui,lock,restore,drive,snd（預設全部）、HQS=off,on,ultra
const {open}=require('../hq/lib');const {chromium}=require('playwright-core');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const PART=(process.env.PART||'ui,lock,restore,drive,snd').split(','),HQS=(process.env.HQS||'off,on,ultra').split(',');
const res=[];const ok=(id,cond,info)=>{res.push([id,!!cond]);console.log((cond?'PASS':'FAIL').padEnd(5),id.padEnd(28),info==null?'':JSON.stringify(info).slice(0,600));};
const SET=c=>JSON.stringify({agreed:'2026-10-21.1',region:'tw',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:'off',car:c||'yaris',drive:'4wd',tod:'day',weather:'clear'});
const init=(c,x)=>`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET(c))});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`+(x||'');
(async()=>{
 // ---------- 1 選車畫面、驅動、英文 ----------
 if(PART.includes('ui')){const {br,pg,errs}=await open(430,932,1,{init:init()});try{
  const r=await pg.evaluate(async()=>{const D=window.__dojo,E=window.__ev,o={};const raf=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
   const blank=()=>[...document.querySelectorAll('.gm-car img')].filter(i=>!i.getAttribute('src')).map(i=>i.closest('.gm-car').dataset.v);o.blank0=blank();
   E('gameSettingsOpen')('car');await raf();o.blankS={n:document.querySelectorAll('.gm-car img').length,b:blank()};E('gameSettingsClose')();await raf();
   const KN=['kei','aqua','fit','yaris','prius','forester','freed','sienta','noah','serena','alphard','hiace','ev15','rs15','camper','ryusei','hokushin'],O=E('GCAR_ORDER').filter(k=>KN.includes(k));o.order=O.slice(O.indexOf('prius'),O.indexOf('prius')+4).join();o.last=O.slice(-3).join();o.img=['ev15','rs15','camper'].map(k=>(E('gameCarImg')(k)||'').length);
   E('gameCarPickOpen')();await raf();const el=document.getElementById('gmCarPick');const card=k=>el.querySelector('.gm-car[data-v="'+k+'"]');
   o.cards=['ev15','rs15','camper'].map(k=>{const c=card(k);return c?{n:c.querySelector('b').textContent,meta:c.querySelector('.gm-cmeta').textContent,img:!!(c.querySelector('img')||{}).src,prev:(()=>{let p=c.previousElementSibling;while(p&&!KN.includes(p.dataset.v))p=p.previousElementSibling;return p?p.dataset.v:null;})()}:null;});
   const vis=()=>[...el.querySelectorAll('.ux-sw')].filter(b=>!b.hidden).map(b=>b.dataset.v);o.sw0=vis();
   const d4=()=>[...document.querySelectorAll('.u26-onoff[data-k="drive"] [data-v="4wd"],[data-set="drive"] [data-v="4wd"]')].map(b=>b.hidden);
   card('ev15').click();await raf();o.ev={car:E('settings.car'),col:E('settings.carColor'),sw:vis(),drive:E('settings.drive'),d4:d4()};
   el.querySelector('.ux-sw[data-v="e15_sage"]').click();await raf();o.ev.col2=E('settings.carColor');
   card('rs15').click();await raf();o.rs={car:E('settings.car'),col:E('settings.carColor'),sw:vis(),drive:E('settings.drive'),d4:d4(),ffOn:(el.querySelector('.u26-onoff[data-k="drive"] [data-v="ff"]')||{getAttribute:()=>null}).getAttribute('aria-pressed')};
   card('camper').click();await raf();o.cm={car:E('settings.car'),col:E('settings.carColor'),sw:vis(),drive:E('settings.drive'),d4:d4(),toast:[...document.querySelectorAll('.u26-toast')].map(t=>t.textContent).join('|')};card('rs15').click();await raf();   // 露營車珍珠白 → 小跑車也有珍珠白，就留著
   document.getElementById('uxPickGo').click();await raf();o.after=E('settings.car')+'/'+E('settings.carColor');o.bar=document.querySelector('#uxPickBar .ux-pb-t b').textContent;
   // 行前說明：小跑車用自己的後驅句子（英文模式：畫面英文，原文用 gameTxt 讀）
   const i=D.LEVELS.findIndex(l=>l.key==='biei');E('openBrief')(i);await raf();const bt=()=>E('gameTxt')(document.getElementById('brNote'));o.briefSrc=bt();o.brief=(document.getElementById('brNote')||{}).textContent||'';E('gameSelectCar')('hiace');await raf();o.briefH=(document.getElementById('brNote')||{}).textContent||'';
   // 簡報頁換車：四驅一般車 → 小跑車（改兩驅，出後驅提醒）→ 廂型車（還原四驅，不殘留）→ 露營車兩驅（自己的提醒）
   E('gameSelectCar')('yaris');await raf();o.b0=bt();E('gameSelectCar')('rs15');await raf();o.b1=bt();o.b1en=(document.getElementById('brNote')||{}).textContent||'';E('gameSelectCar')('hiace');await raf();o.b2=bt();
   E('settings').drive='ff';E('gameSelectCar')('camper');await raf();o.b3=bt();E('settings').drive='4wd';E('gameSelectCar')('yaris');
   // 車色記憶：一般車卡其（電動車沒有這色）→ 電動車（冰河藍）→ 換回一般車還原卡其
   E('settings').carColor='khaki';E('gameSelectCar')('ev15');o.mem0=E('settings.carColor');E('gameSelectCar')('fit');o.mem1=E('settings.carColor');E('settings').carColor='red';
   // 換回一般車：驅動還原四驅、專屬色不留
   E('gameSelectCar')('ev15');E('gameSelectCar')('forester');o.back={drive:E('settings.drive'),col:E('settings.carColor'),d4:d4()};
   const csw=()=>[...document.querySelectorAll('.csw button')].filter(b=>!b.hidden).map(b=>b.dataset.v);o.cswF=csw();E('gameSelectCar')('rs15');o.cswR=csw();E('gameSelectCar')('yaris');
   // 選車視窗按「關閉」取消（還原原車）不能寫車色記憶：一般車藍 → 露營車 → 開視窗點一般車 → 關閉（回到露營車）→ 真的換回一般車要是藍
   E('gameSelectCar')('yaris');E('settings').carColor='blue';E('gameSelectCar')('camper');o.cancel={c0:E('settings.carColor')};E('gameCarPickOpen')();await raf();card('yaris').click();await raf();o.cancel.mid=E('settings.carColor');
   document.getElementById('gmPickX').click();await raf();o.cancel.car=E('settings.car');o.cancel.col=E('settings.carColor');E('gameSelectCar')('yaris');o.cancel.back=E('settings.carColor');E('settings').carColor='red';
   o.en=['小型電動車','敞篷小跑車','前驅（前馬達）','後驅（沒有四驅）','冰河藍','深林綠','電量 {p}%・{r} km','車頂：關（停車時可開）',E('window.__dojo.c15.R15_NOTE')].map(s=>E('i18nLookup')(s));
   o.book=['停車與加油','冬季規制'].map(t=>(E('BOOK').find(c=>c[0]===t)||[0,[]])[1].some(x=>/快充（急速充電）|後驅/.test(x)));o.noTM=!E('BOOK').some(c=>c[1].some(x=>/CHAdeMO/.test(x)));
   o.en.push(...['露營車（6 人座）',E('window.__dojo.c15.CMP_NOTE'),'租露營車先確認：','流星、北辰（未來概念車）和露營車屬於完整版。'].map(s=>E('i18nLookup')(s)));
   o.err=E('C15.err');o.msg=E('C15.msg');return o;});
  ok('ui-thumbs',!r.blank0.length&&!r.blankS.b.length&&r.blankS.n>=16,{boot:r.blank0,settings:r.blankS});
  ok('ui-pick-cancel',r.cancel.c0==='pearl'&&r.cancel.mid==='blue'&&r.cancel.car==='camper'&&r.cancel.col==='pearl'&&r.cancel.back==='blue',r.cancel);
  ok('ui-order',r.order==='prius,ev15,rs15,forester'&&r.last==='camper,ryusei,hokushin'&&r.img.every(n=>n>1000),{order:r.order,last:r.last,img:r.img});
  ok('ui-cards',r.cards.every(c=>c&&c.img&&/人座|seats/.test(c.meta))&&r.cards[0].prev==='prius'&&r.cards[1].prev==='ev15'&&r.cards[2].prev==='hiace',r.cards);
  ok('ui-camper',r.cm.car==='camper'&&r.cm.col==='pearl'&&r.cm.sw.length===4&&['pearl','silver','e15_sand','e15_sage'].every(x=>r.cm.sw.includes(x))&&r.cm.drive==='4wd'&&r.cm.d4.every(x=>!x)&&/9|3\.5/.test(r.cm.toast),r.cm);
  ok('ui-drive-row',r.rs.ffOn==='true',{ffOn:r.rs.ffOn});
  ok('ui-colors',r.ev.col==='e15_ice'&&r.ev.sw.length===8&&r.ev.sw.includes('e15_ice')&&!r.ev.sw.includes('red')&&r.ev.col2==='e15_sage'&&r.rs.col==='red'&&r.rs.sw.includes('r15_sea')&&!r.sw0.includes('e15_ice')&&r.after==='rs15/pearl'&&/敞篷|roadster/i.test(r.bar),{ev:r.ev,rs:r.rs,sw0:r.sw0,after:r.after});
  ok('ui-no4wd',r.ev.drive==='ff'&&r.rs.drive==='ff'&&r.ev.d4.every(x=>x)&&r.rs.d4.every(x=>x)&&r.back.drive==='4wd'&&r.back.d4.every(x=>!x),{ev:[r.ev.drive,r.ev.d4],rs:[r.rs.drive,r.rs.d4],back:r.back});
  ok('ui-brief',/敞篷小跑車|convertible roadster/i.test(r.brief)&&!/10 人座|10-seat/i.test(r.brief)&&!/敞篷小跑車|convertible roadster/i.test(r.briefH)&&/敞篷小跑車/.test(r.briefSrc),{brief:r.brief.slice(-80),hiace:r.briefH.slice(-60)});
  ok('ui-brief-switch',!/後驅/.test(r.b0)&&/敞篷小跑車/.test(r.b1)&&!/[一-龥]{4}/.test(r.b1en.slice(-60))&&!/敞篷小跑車|10 人座/.test(r.b2)&&/露營車/.test(r.b3)&&!/10 人座/.test(r.b3),{b0:r.b0.slice(-40),b1:r.b1.slice(-40),b1en:r.b1en.slice(-50),b2:r.b2.slice(-40),b3:r.b3.slice(-50)});
  ok('ui-color-memory',r.mem0==='e15_ice'&&r.mem1==='khaki',{ev:r.mem0,back:r.mem1});
  ok('ui-palette-fix',r.back.col==='red'&&r.cswF.length===8&&!r.cswF.includes('r15_sea')&&r.cswR.includes('r15_sea')&&r.cswR.length===8,{back:r.back.col,cswF:r.cswF,cswR:r.cswR});
  ok('ui-i18n-book',r.en.every(s=>s&&!/[一-龥]/.test(s))&&r.book.every(x=>x)&&r.noTM,{en:r.en,book:r.book,noTM:r.noTM});
  ok('ui-errors',!errs.length&&r.err===0,{errs:errs.slice(0,5),msg:r.msg});
 }finally{await br.close();}}
 // ---------- 1b 完整版上鎖（App，沒買）：露營車鎖、電動車／小跑車不鎖 ----------
 if(PART.includes('lock')){const {br,pg,errs}=await open(430,932,1,{init:init('camper','window.__APP=1;window.__IAP_FORCE=1;')});try{
  const r=await pg.evaluate(async()=>{const D=window.__dojo,E=window.__ev,o={};const raf=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
   o.active=E('IAP.active');o.boot=E('settings.car');
   E('gameCarPickOpen')();await raf();const el=document.getElementById('gmCarPick');const card=k=>el.querySelector('.gm-car[data-v="'+k+'"]');
   o.lock=['camper','ev15','rs15'].map(k=>card(k).classList.contains('iap-locked'));o.badge=!card('camper').querySelector('.c13-full').hidden;o.icon=!!card('camper').querySelector('.iap-lk');
   const nt=el.querySelector('.c13-note');o.note=nt&&!nt.hidden?nt.textContent:'';
   card('camper').click();await raf();const sh=document.getElementById('iapSheet');o.sheet=!!sh&&!sh.hidden;o.car=E('settings.car');o.pickClosed=el.hidden;
   if(o.sheet){const q=sh.getBoundingClientRect(),t=document.elementFromPoint(q.left+q.width/2,q.top+Math.min(q.height/2,200));o.top=!!t&&(sh.contains(t)||t===sh);}
   o.row=E('iapRows()').find(q=>q[0]==='露營車（6 人座）');E('iapClose')();await raf();
   card('ev15').click();await raf();o.ev=E('settings.car');
   E('iapGrant')('test',true);await raf();o.lock2=card('camper').classList.contains('iap-locked');card('camper').click();await raf();o.car2=E('settings.car');
   o.err=E('C15.err');o.msg=E('C15.msg');return o;});
  ok('lock-boot',r.active&&r.boot!=='camper',{active:r.active,boot:r.boot});
  ok('lock-cards',r.lock.join()==='true,false,false'&&r.badge&&r.icon,{lock:r.lock,badge:r.badge,icon:r.icon});
  ok('lock-click',r.sheet&&r.pickClosed&&r.top&&r.car!=='camper'&&r.row&&r.row[1]===0&&r.row[2]===1&&r.ev==='ev15',{sheet:r.sheet,pickClosed:r.pickClosed,top:r.top,car:r.car,row:r.row,ev:r.ev});
  ok('lock-note',/露營車|camper/i.test(r.note)&&/流星|Ryusei/.test(r.note),{note:r.note});   // 這頁可能是英文模式
  ok('lock-grant',!r.lock2&&r.car2==='camper',{lock2:r.lock2,car2:r.car2});
  ok('lock-errors',!errs.length&&r.err===0,{errs:errs.slice(0,5),msg:r.msg});
 }finally{await br.close();}}
 // ---------- 1c 重開 App 的還原：車款、專屬色、車頂開、四驅記號、原本的車色 ----------
 if(PART.includes('restore')){for(const [car,col,roof] of[['rs15','r15_sea','1'],['ev15','e15_sage','0']]){
  const set=JSON.stringify({agreed:'2026-10-21.1',region:'tw',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:'on',car,carColor:col,drive:'ff',tod:'day',weather:'clear'});
  const {br,pg,errs}=await open(430,932,1,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(set)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.roof15','${roof}');localStorage.setItem('snowdojo.c15was4','1');localStorage.setItem('snowdojo.c15col','blue');}`});try{
  const r=await pg.evaluate(async()=>{const D=window.__dojo,E=window.__ev,o={};const raf=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));await raf();
   o.car=E('settings.car');o.col=E('settings.carColor');o.open=E('C15.open');o.was4=E('C15.was4');o.type=D.car().userData.type;o.paint=E('carColorHex()')===E('CAR_COLORS').find(c=>c.k===E('settings.carColor')).hex;
   let tri=0;D.car().traverse(q=>{if(q.isMesh&&q.geometry&&q.renderOrder!==-1)tri+=(q.geometry.index?q.geometry.index.count:q.geometry.attributes.position.count)/3;});o.tri=Math.round(tri);
   o.openParts=!!E('CAR_PARTS.rs15o');
   E('gameSelectCar')('forester');o.back={drive:E('settings.drive'),col:E('settings.carColor')};o.err=E('C15.err');o.msg=E('C15.msg');return o;});
  ok('restore-'+car,r.car===car&&r.col===col&&r.type===car&&r.paint&&r.was4&&(car!=='rs15'||(r.open&&r.openParts))&&r.back.drive==='4wd'&&r.back.col==='blue'&&!errs.length&&r.err===0,Object.assign(r,{errs:errs.slice(0,3)}));
 }finally{await br.close();}}}
 // ---------- 2 開車、回收、電量、甩尾、三角形、車頂、車內（各畫質） ----------
 if(PART.includes('drive')){const {br,pg,errs}=await open(430,932,1,{init:init()});try{
  for(const HQ of HQS){
   const r=await pg.evaluate(async(HQ)=>{const D=window.__dojo,E=window.__ev,o={};const raf=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));const X=D.c15;
    E('hqSetLevel')(HQ);D.manual=true;D.camHook=null;const st=E('settings');st.tod='day';st.weather='clear';E('setTimeOfDay')('day');o.lvl=E('hqLevel()');X.c15RoofSet(false);
    const idx=k=>D.LEVELS.findIndex(l=>l.key===k),c=()=>D.sim,place=E('placeSim');
    const start=k=>{D.startLevel(idx(k));D.runFrame(1/60,{thr:0,brk:1,steer:0});for(const t of D.TR.cars){t.active=false;t.obj.visible=false;t.wait=1e9;}};
    const run=(sec,inp,f)=>{let t=0;while(t<sec&&D.state()==='run'){D.runFrame(1/60,typeof inp==='function'?inp(t):inp);if(f)f();t+=1/60;}return t;};
    const tri=g=>{let t=0;g.traverse(q=>{if(q.isMesh&&q.visible!==false&&q.renderOrder!==-1&&q.geometry&&!q.userData.dmg){const gg=q.geometry;t+=(gg.index?gg.index.count:gg.attributes.position.count)/3;}});return Math.round(t);};
    o.tri={};for(const k of['yaris','hiace','ev15','rs15','camper']){E('gameSelectCar')(k);o.tri[k]=tri(D.car());}
    // 放開油門的減速（沖繩夏天乾路，同一個位置 50 km/h 滑行 1 秒）
    const coast=(k,gear)=>{E('gameSelectCar')(k);start('okinawa');place(400,-1.5,0,50/3.6);c().gear=gear||'D';const u0=c().u;run(1,{thr:0,brk:0,steer:0});return +((u0-c().u)).toFixed(2);};
    o.dec={y:coast('yaris'),p:coast('prius'),ev:coast('ev15'),evB:coast('ev15','B')};
    // 電量：夏天／冬天的續航、開一段會掉
    E('gameSelectCar')('ev15');start('okinawa');const rS=X.c15Range(),b0=E('C15.bat');run(4,{thr:.8,brk:0,steer:0});o.bat={sum:rS,drop:+(b0-E('C15.bat')).toFixed(3)};
    start('biei');o.bat.win=X.c15Range();o.bat.winF=E('C15.win');
    // 冬天的判斷：基礎關（g19）看設定的季節、沒季節的雪地關是冬天
    st.season='summer';start('rain');o.bat.g19S=E('C15.win');st.season='winter';start('rain');o.bat.g19W=E('C15.win');st.season='summer';start('free');o.bat.free=E('C15.win');st.season='winter';
    // 「高さ制限」：只放在淨高真的不夠的結構物前面（現有路線都沒有 → 不管開哪台都沒有標誌）；有的話所有車都看得到，教練只對露營車說
    const hs=()=>(E('L.signs')||[]).filter(q=>/^j_height/.test(q.sym)).length;
    E('gameSelectCar')('camper');st.drive='4wd';start('okinawa');o.sign={cm:hs(),spots:E('LEVELS').filter(l=>X.c15HSpots(l).length).map(l=>l.key)};
    E('gameSelectCar')('yaris');start('okinawa');o.sign.y=hs();
    // 假的低矮結構物：淨高 3.5 → 標 3.3（j_height）、3.7 → 3.5（j_height_35）、4.6 太高、3.2（標 3.0，露營車過不去）都不放
    const fk={key:'t15',signs:[{s:100,sym:'stop',say:'x'}],lowClear:[{s:500,clr:3.5},{s:900,clr:4.6},{s:1300,clr:3.2},{s:1700,clr:3.7}]};X.c15Signs(fk);X.c15Signs(fk);const hq=fk.signs.filter(q=>q.c15);
    o.sign.fake={n:hq.length,s:hq.map(q=>q.s).join(),sym:hq.map(q=>q.sym).join(),sayY:hq.map(q=>q.say)};o.sign.art=hq.every(q=>typeof E('MK.ART')[q.sym]==='function'&&E('KYS.shape')[q.sym]==='circ');
    const ce=E('coachEl'),t0=ce.textContent,h0=ce.hidden;E('coach')('');o.sign.ce=ce.textContent===t0&&ce.hidden===h0;
    const SG=E('SIGNS'),bi=SG.findIndex(q=>q[0]==='j_height'),be=SG[bi]||[];o.sign.book={i:bi,after:(SG[bi-1]||[])[0],n:SG.length,tw:/台灣/.test(be[4]||''),en:be.slice(1).every(k=>!!E('I18N_EN')[k])};
    E('gameSelectCar')('camper');start('free');o.sign.fake.sayC=hq.map(q=>q.say);run(3,{thr:1,brk:0,steer:0});o.cmKmh=Math.round(c().speed*3.6);
    // 露營車的碰撞框（審查）：模型（後照鏡那一段除外）每個點都在框內、框也不比模型長；倒車撞橋欄杆，車尾最後面（備胎罩）停在欄杆、不穿過去也不提早停
    {const T=window.THREE,car=E('car'),cc=E('carCorners')().slice();car.updateMatrixWorld(true);const inv=new T.Matrix4().copy(car.matrixWorld).invert(),M=new T.Matrix4(),v=new T.Vector3();let zF=-9,zR=9,xM=0;
     const sg0=E('shadowGeo'),skip=[];   // 車身實體：半透明的光（車燈照地、光暈）、影子不算
     car.traverse(q=>{if(!q.isMesh||q.isSprite||!q.geometry||!q.geometry.attributes.position||q.geometry===sg0)return;for(let p=q;p;p=p.parent)if(p.visible===false)return;
      const mt=[].concat(q.material||[]);if(mt.some(m=>m&&(m.transparent||m.depthWrite===false||(m.blending!=null&&m.blending!==1)))){skip.push(q.name||q.geometry.type);return;}
      M.multiplyMatrices(inv,q.matrixWorld);const a=q.geometry.attributes.position;let f0=zF,x0=xM;
      for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(M);if(v.y<.05)continue;zF=Math.max(zF,v.z);zR=Math.min(zR,v.z);if(v.z<1.7)xM=Math.max(xM,Math.abs(v.x));}
      if((zF>2.6&&f0<=2.6)||(xM>1.1&&x0<=1.1))skip.push('BIG:'+(q.name||'')+'/'+q.geometry.type+'/'+(mt[0]&&mt[0].type)+'/'+a.count);});
     o.box={lf:+cc[0].toFixed(3),lr:+cc[1].toFixed(3),hw:+cc[2].toFixed(3),zF:+zF.toFixed(3),zR:+(-zR).toFixed(3),xM:+xM.toFixed(3),skip:skip.slice(0,8)};
     start('bridge');let sB=null;for(let s=20;s<D.totalLen()-20;s+=2)if(D.wallAt(s,3.82)){sB=s;break;}o.box.sB=sB;
     if(sB!=null){place(sB+20,0,0.3,3);D.runFrame(1/60,{thr:0,brk:0,steer:0});const d0=c().d;D.runFrame(1/60,{thr:0,brk:0,steer:0});const sg=c().d>d0?1:-1;   // +dpsi 讓車頭往哪一側
      start('bridge');place(sB+20,-sg*(3.8-o.box.lr-.6),Math.PI/2,0);c().gear='R';let pen=-9;const lc=E('locate');   // runFrame 不更新車的 mesh：車尾位置用 sim 算（car.rotation.y＝psi，車頭朝 +z）
      run(4,{thr:.25,brk:0,steer:0},()=>{const q=c(),tx=q.x+zR*Math.sin(q.psi),tz=q.z+zR*Math.cos(q.psi);pen=Math.max(pen,Math.abs(lc(tx,tz,q.i).d)-3.8);});
      o.box.pen=+pen.toFixed(3);o.box.st=D.state();}}
    // 鐵道橋（ガード下，日本交通規則練習）：梁底 3.5 m、橋台撞得到（車子的牆在橋台前 15 cm）、路堤範圍沒有房子、標誌所有車都看得到、教練只對露營車說
    {const R=X.R15,sgOf=()=>(E('L.signs')||[]).filter(q=>/^j_height/.test(q.sym));
     const seen=()=>{const tx=E('signTex')('j_height');let n=0;E('world').traverse(q=>{if(q.isMesh&&q.material&&q.material.map===tx){let v=true;for(let p=q;p;p=p.parent)if(p.visible===false)v=false;if(v)n++;}});return n;};
     const ride=k=>{E('gameSelectCar')(k);start('rules');const L0=sgOf(),sg=L0[0],out={n:L0.length,s:sg?Math.round(sg.s):null,seen:seen(),said:false,empty:false};if(!sg)return out;
      // 教練：記下 coach 被叫的內容（瞬移會跳過前面的路口，違規提示的優先順序比較高，畫面上可能被蓋掉，所以看呼叫）
      E("(()=>{const _c=coach;window.__c15cl=[];window.__c15cr=()=>{coach=_c;};coach=function(t){window.__c15cl.push(t);return _c.apply(this,arguments);};})()");
      D.teleport(sg.s-50,8);const ce=E('coachEl');run(9,{thr:.15,brk:0,steer:0},()=>{if(!ce.hidden&&ce.textContent==='')out.empty=true;});window.__c15cr();
      const cl=window.__c15cl;out.said=cl.some(t=>/^「高さ制限 3\.3 m」/.test(t||''));out.blank=cl.filter(t=>t==='').length;out.past=c().s>sg.s;return out;};
     o.rail={y:ride('yaris'),cm:ride('camper'),gb:+R.gb.toFixed(3),hit:R.hit,houseN:R.houseN,hid:R.hid};
     const m=R.mesh,P=E('posAt'),p0=P(R.s,0),a=m.geometry.attributes.position;let lo=99;   // 梁底：橋在路面範圍（|x|<3.9）最低的點，比那裡的路面高多少
     for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i);if(Math.abs(x)>=3.9||y<1)continue;lo=Math.min(lo,y-(P(R.s+z,x).y-p0.y));}o.rail.lo=+lo.toFixed(3);
     let wall=true;for(let s=R.s-R.half-.2;s<=R.s+R.half+.2;s+=.5)for(const sd of[1,-1])if(!D.wallAt(s,sd*3.86))wall=false;o.rail.wall=wall;   // 橋台範圍：車子的牆在 3.85 m
     place(R.s-30,0,0.3,3);D.runFrame(1/60,{thr:0,brk:0,steer:0});const d0=c().d;D.runFrame(1/60,{thr:0,brk:0,steer:0});const sgn=c().d>d0?1:-1;   // +dpsi 讓車頭往哪一側
     start('rules');place(R.s-2.4,2.6,sgn*.1,3);let ext=0;const cc=E('carCorners'),wr=E('wrapA');   // 斜著貼牆開進橋下：車身最外側不能超過橋台面（4.0 m）
     const s1=c().s;let rs=0;for(let n=0;n<90;n++){if(D.state()==='pause'){E('resume()');rs++;}if(D.state()!=='run')break;D.runFrame(1/60,{thr:.3,brk:0,steer:0});   // 無頭瀏覽器失焦會自動暫停：接著跑
      const q=c();if(Math.abs(q.s-R.s)<R.half+.5){const[lf,lr,hw]=cc(),an=Math.abs(wr(q.psi-q.roadH));ext=Math.max(ext,Math.abs(q.d)+hw*Math.cos(an)+Math.max(lf,lr)*Math.sin(an));}}
     o.rail.ext=+ext.toFixed(3);o.rail.dbg={s1:+s1.toFixed(1),s2:+c().s.toFixed(1),d2:+c().d.toFixed(2),st:D.state(),sgn,rs};}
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
   ok('drive-tri-'+HQ,r.tri.ev15<=r.tri.hiace&&r.tri.rs15<=r.tri.hiace&&r.tri.ev15<=r.tri.yaris*1.1&&r.tri.camper<=r.tri.hiace*1.05,r.tri);
   ok('drive-camper-'+HQ,r.sign.cm===0&&r.sign.y===0&&r.sign.spots.join()==='rules'&&r.cmKmh>10,{sign:{cm:r.sign.cm,y:r.sign.y,spots:r.sign.spots},kmh:r.cmKmh});
   ok('camper-box-'+HQ,r.box.lf>=r.box.zF-.01&&r.box.lf<=r.box.zF+.03&&r.box.lr>=r.box.zR-.01&&r.box.lr<=r.box.zR+.03&&r.box.xM<=r.box.hw+.03&&r.box.sB!=null&&r.box.pen<=.03&&r.box.pen>=-.1,r.box);   // 倒車撞欄杆：車尾貼著欄杆（不穿過、也不隔一段就撞到）
   ok('rail-sign-'+HQ,r.rail.y.n===1&&r.rail.cm.n===1&&r.rail.y.seen>=1&&r.rail.cm.seen>=1&&!r.rail.y.said&&r.rail.cm.said&&r.rail.y.blank>=1&&!r.rail.y.empty&&!r.rail.cm.empty&&r.rail.y.past&&r.rail.cm.past,{y:r.rail.y,cm:r.rail.cm});   // 標誌所有車都有、教練只對露營車說
   ok('rail-height-'+HQ,Math.abs(r.rail.gb-3.5)<.05&&r.rail.lo>=3.49&&r.rail.lo<=3.56,{gb:r.rail.gb,lo:r.rail.lo});
   ok('rail-wall-houses-'+HQ,r.rail.wall&&r.rail.ext<=4.0&&r.rail.ext>=3.7&&r.rail.hit===0&&r.rail.houseN>0,{wall:r.rail.wall,ext:r.rail.ext,hit:r.rail.hit,houseN:r.rail.houseN,hid:r.rail.hid,dbg:r.rail.dbg});
   ok('height-sign-'+HQ,r.sign.fake.n===2&&r.sign.fake.s==='460,1660'&&r.sign.fake.sym==='j_height,j_height_35'&&r.sign.fake.sayY.every(t=>t==='')&&r.sign.fake.sayC.every(t=>/^「高さ制限 3\.[35] m」/.test(t))&&r.sign.art&&r.sign.ce,r.sign.fake);
   ok('height-book-'+HQ,r.sign.book.i>0&&r.sign.book.after==='j_minspd'&&r.sign.book.tw&&r.sign.book.en,r.sign.book);   // 圖鑑張數不寫死（猴子模組也會加卡）
   ok('drive-regen-'+HQ,r.dec.ev>r.dec.y*1.6&&r.dec.ev>r.dec.p*1.5&&r.dec.evB>r.dec.ev+.2,r.dec);   // m/s 每秒：電動車 D 約等於油電 B 檔，B 再多
   ok('drive-battery-'+HQ,r.bat.winF&&r.bat.win<r.bat.sum*.75&&r.bat.win>r.bat.sum*.55&&r.bat.drop>0&&r.bat.g19S===false&&r.bat.g19W===true&&r.bat.free===true,r.bat);   // 冬天續航少 3～4 成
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
   o.rsC=await rend({car:'rs15',kmh:60,thr:.9,ck:1});o.rsO=await rend({car:'rs15',kmh:60,thr:.9,ck:1,open:1});o.rsEng=await rend({car:'rs15',kmh:60,thr:.9,part:'eng'});o.cm=await rend({car:'camper',kmh:40,thr:.6,part:'eng'});o.hi=await rend({car:'hiace',kmh:40,thr:.6,part:'eng'});
   return o;});
  ok('snd-ev-no-engine',R.evAcc.eg===0&&!R.evAcc.off&&R.evLow.eg===0,{acc:R.evAcc,low:R.evLow});
  ok('snd-ev-avas',R.evLow.avas>.005&&R.evFast.avas<.001&&R.evLowCk.avas<R.evLow.avas*.5&&R.evLow.db>R.evFast.db,{low:R.evLow,ck:R.evLowCk,fast:R.evFast});   // 20 km/h 以下車外聽得到、車內小聲
  ok('snd-ev-quiet',R.evAcc.db<R.road.db+2,{motor:R.evAcc.db,road:R.road.db});
  ok('snd-rs-roof',R.rsO.db>R.rsC.db+2&&R.rsEng.eg>0,{closed:R.rsC.db,open:R.rsO.db,eng:R.rsEng});
  ok('snd-camper',R.cm.eg>0&&R.cm.db>-60&&Math.abs(R.cm.db-R.hi.db)<8,{camper:R.cm,hiace:R.hi});   // 柴油引擎聲，跟廂型車同級
  ok('snd-errors',!errs.length,errs.slice(0,5));
 }finally{await br.close();}}
 const fail=res.filter(x=>!x[1]);console.log('SUMMARY',res.length-fail.length+'/'+res.length,fail.length?'FAIL '+fail.map(x=>x[0]).join(','):'ALL PASS');
})();
