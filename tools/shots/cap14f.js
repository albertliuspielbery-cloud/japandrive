// [1.4-STORE] 1.4 正式上架截圖的原始畫面（不改 index.html）：開車場景用 App 打包（極高畫質，遊戲本身的鏡頭：追車／車內＋玩家拖曳環顧），選車／地圖／結果頁用 appT 測試頁
// 用法（repo 根目錄，先 python3 app/mkapp.py、cd tools && node gen_pages.js）：
//   flock /home/claude/wk/chromium.lock timeout 880 node tools/shots/cap14f.js drive zh|en [場景,…]   → tools/work/asc14f/raw_<lang>/<場景>[_<快門>].png
//   flock /home/claude/wk/chromium.lock timeout 880 node tools/shots/cap14f.js ui zh|en [car,map,result] → car.png、map.png、result.png
// 440×956（iPhone 6.9 吋邏輯尺寸）×DPR 2.4 → 1056×2294（compose14f.py 用）。
// 場景參數：lv 關卡、s 位置、kmh、wx 天氣、tod 時段、ck 車內、car、snow（冬天＋釘胎）、look [yaw,pitch]（遊戲的拖曳環顧）、
//   snaps [秒,…]＝從擺好位置後照教練開，到這些時間點各拍一張（同一趟）、coach [文字,種類]＝拍之前顯示遊戲在那裡會講的那一句、
//   bear {s,sp,side,v,pause}＝這趟熊一定出現（遊戲本身的 B14.force，位置照路線的熊出沒路段）、npc {id:[s,d,ph]}＝把該關的 NPC 擺到那一段（京都，照 tools/kyoto/shots.js）
const MODE=process.argv[2]||'drive',LG=process.argv[3]||'zh';process.env.PAGE=LG==='en'?'en_appT.html':'appT.html';
const fs=require('fs'),path=require('path');const env=require('../lib/env');
const OUT=process.env.CAP_OUT||path.join(env.WORK,'asc14f','raw_'+LG);fs.mkdirSync(OUT,{recursive:true});
const VW=+(process.env.CAP_VW||440),VH=+(process.env.CAP_VH||956),DPR=+(process.env.CAP_DPR||process.env.DPR||2.4);   // vid14.js 叫的時候改成 443×960 ×2
const SAFE="(()=>{const add=()=>{const s=document.createElement('style');s.textContent=':root{--sal:0px!important;--sar:0px!important;--sat:62px!important;--sab:34px!important}';(document.head||document.documentElement).appendChild(s);};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',add);else add();})();";
const FLAGS="try{for(const k of['lpTip','lpHint','tabhint','rotHint','tut'])localStorage.setItem('snowdojo.'+k,'1');localStorage.setItem('snowdojo.qtip',JSON.stringify({go:1,first:1,n:9}));}catch(e){}";
const ONLY=process.argv[4]?process.argv[4].split(','):null;
const SEED="window.__seed=s=>{Math.random=function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};window.__seed(777);";
const KY_F1={kyc2:[712,2.05,'ride'],kyc3:[712.6,1.2,'ride'],kyc1:[742,-2.05,'ride'],pkn1:[700,3.2,'walk'],pkn2:[735,-3.2,'walk']};
const KY_F3={pkx1:[1951.2,-1.2,'walk'],pkx2:[1952.4,.4,'walk'],pkx3:[1953.3,-2.8,'walk']};
const SC={
 // 1 靠左：沖繩車內（1.4 每台車自己的內裝）
 oki_ck:{lv:'okinawa',s:6,kmh:35,wx:'clear',tod:'day',ck:1,car:'yaris',t:3.2},
 oki_ck2:{lv:'okinawa',s:2560,kmh:40,wx:'clear',tod:'day',ck:1,car:'yaris',t:2,look:[-.25,-.05]},
 // 2 雪地：輕井澤雪路追車；甩尾救援（冰面後輪滑出，教練當場提示）
 snow:{lv:'karuizawa',s:1500,kmh:85,wx:'light',tod:'day',car:'yaris',snow:1},
 over:{lv:'over',s:132,kmh:42,wx:'light',car:'yaris',snow:1,t:.5,snaps:[1.6,2.1,2.6,3.1]},
 bridge:{lv:'bridge',s:120,kmh:45,wx:'light',tod:'day',car:'yaris',snow:1},
 // 3 京都嵐山：窄巷（町家、電線桿、腳踏車）、渡月橋北詰（斑馬線人潮）、渡月橋
 ky_alley:{lv:'kyoto',s:672,kmh:18,wx:'clear',car:'yaris',t:1.6,npc:KY_F1},
 ky_alley2:{lv:'kyoto',s:672,kmh:18,wx:'clear',car:'yaris',t:1.6,npc:KY_F1,look:[.35,.03]},
 ky_kita:{lv:'kyoto',s:1912,kmh:6,wx:'clear',car:'yaris',t:2.2,npc:KY_F3},
 ky_bridge:{lv:'kyoto',s:2030,kmh:12,wx:'clear',car:'yaris',t:1.2,look:[-.3,.03]},
 // 4 交通規則：止まれ、平交道（1.4 原創電車）
 stop:{lv:'rules',s:92,kmh:20,wx:'clear',tod:'day',car:'yaris',t:1,coach:['前方「止まれ」：停止線前完全停住','warn']},
 rail:{lv:'rules',s:300,kmh:25,wx:'clear',tod:'day',car:'yaris',t:.2,snaps:[9.5,10.5,11.3,12.1]},
 // 5 高速公路 ETC
 etc:{lv:'hwy',s:20,kmh:25,wx:'clear',tod:'day',car:'yaris',t:1,coach:['前方 ETC 車道：時速 20 以下慢慢過；柵欄沒開就停住，不要倒車','warn']},
 // 6 熊：美瑛（ヒグマ、雪地）、富士河口湖（ツキノワグマ、紅葉）；車內版
 bear_biei:{lv:'biei',s:1515,kmh:40,wx:'light',car:'yaris',snow:1,t:.2,bear:{s:1600,sp:'higuma',side:1,v:1.1,pause:4},snaps:[3,4.2,5.4,6.6]},
 bear_biei_ck:{lv:'biei',s:1515,kmh:40,wx:'light',car:'yaris',snow:1,ck:1,t:.2,bear:{s:1600,sp:'higuma',side:1,v:1.1,pause:4},snaps:[3.6,5,6.4]},
 bear_fuji:{lv:'fuji',s:3515,kmh:40,wx:'clear',car:'yaris',t:.2,bear:{s:3600,sp:'tsuki',side:-1,v:1.1,pause:4},snaps:[3,4.2,5.4,6.6]},
 // 第 2 輪：熊停在車前約 15～20 m（教練示範會停下來等），這時遊戲講的那一句；京都北詰停車讓斑馬線上的行人
 bear2:{lv:'biei',s:1515,kmh:40,wx:'light',car:'yaris',snow:1,t:.2,bear:{s:1600,sp:'higuma',side:1,v:1.1,pause:4},snaps:[9.2],coach:['別按喇叭、別下車：熊受刺激可能衝過來。待在車裡，等牠離開再慢慢開走','warn']},
 bear2_ck:{lv:'biei',s:1515,kmh:40,wx:'light',car:'yaris',snow:1,ck:1,t:.2,bear:{s:1600,sp:'higuma',side:1,v:1.1,pause:4},snaps:[8.6],coach:['別按喇叭、別下車：熊受刺激可能衝過來。待在車裡，等牠離開再慢慢開走','warn']},
 ky_kita2:{lv:'kyoto',s:1912,kmh:6,wx:'clear',car:'yaris',t:.5,npc:KY_F3,snaps:[3,4.5,6]},
 // 7 雨夜、導航（車內）
 rain:{lv:'rain',s:300,kmh:40,ck:1,car:'yaris'},
 // 備用：夜間雪路的鹿
 deer:{lv:'abs',wx:'light',tod:'night',ck:1,car:'yaris',deer:158,snow:1,alt:1},
};
const pick=k=>SC[k].alt?!!(ONLY&&ONLY.includes(k)):(!ONLY||ONLY.includes(k));
async function drive(){
 const {open,frames}=require('../hq/lib');
 const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:'ultra',car:'yaris',carColor:'red'});
 const {br,pg,errs}=await open(VW,VH,DPR,{init:`window.__LANG=${JSON.stringify(LG)};${SEED}if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});${FLAGS}}`+SAFE});
 // 拍之前：環顧、等畫面穩定、喚醒 HUD、（需要時）顯示遊戲在這裡會講的那一句
 const prep=S=>pg.evaluate(async S=>{const D=window.__dojo,E=window.__ev;
   const LK=E('LOOK');LK.drag=null;LK.yaw=LK.pitch=LK.ty=LK.tp=0;
   if(S.look){LK.drag={};LK.ty=LK.yaw=S.look[0];LK.tp=LK.pitch=S.look[1];}else if(S.ck){LK.drag={};LK.ty=LK.yaw=0;LK.tp=LK.pitch=-.05;}
   await new Promise(r=>{let n=0;const f=()=>{if(++n>=14)r();else requestAnimationFrame(f);};requestAnimationFrame(f);});
   try{D.hud();}catch(e){}const n1=D.n1;if(n1)n1.frame(true);
   if(S.coach){const t=(window.__LANG==='en'&&E('typeof I18N_EN')==='object')?(E('I18N_EN')[S.coach[0]]||S.coach[0]):S.coach[0];E('coach')(t,S.coach[1],120,9);}
   for(const e of document.querySelectorAll('.gm-tabhint'))e.remove();
   let hs=document.getElementById('__nocount');if(!hs){hs=document.createElement('style');hs.id='__nocount';document.head.appendChild(hs);}hs.textContent='#count{display:none!important}'+(S.coach?'#coach.v23-out{opacity:1!important}':'');   // 指定的那一句：拍在它還顯示的時候（遊戲幾秒後才淡出）
   const ce=document.getElementById('coach'),cr=ce&&ce.getBoundingClientRect();window.__cst=ce?{hid:ce.hidden,cls:ce.className,op:getComputedStyle(ce).opacity,y:Math.round(cr.top),h:Math.round(cr.height)}:null;
   const b=D.b14&&D.b14.st();return{lvl:E('hqLevel()'),s:Math.round(E('sim.s')),kmh:Math.round(E('sim.speed')*3.6),st:D.state(),bear:b&&b.on?{ds:+(b.s-E('sim.s')).toFixed(1),d:+b.d.toFixed(2)}:null,coach:(document.querySelector('.coach:not([hidden])')||{}).textContent||'',cst:window.__cst};},S);
 try{
  for(const k of Object.keys(SC)){if(!pick(k))continue;const S=SC[k],t0=Date.now();
   await pg.evaluate(async S=>{const D=window.__dojo,E=window.__ev,RF=E('runFrame');
    const st=E('settings');st.season=S.snow?'winter':'other';st.tires=S.snow?'stud':'summer';if(S.wx)st.weather=S.wx;if(S.tod)st.tod=S.tod;st.car=S.car;st.carColor=S.col||'red';D.setCar(S.car);
    try{E('setPlayerPaint')();}catch(e){}if(E('hqLevel()')<2)E('hqSetLevel')('ultra');
    D.manual=true;D.camHook=null;E('visSetView')(!!S.ck);
    try{D.b14.force(S.bear?Object.assign({on:true},S.bear):{on:false});}catch(e){}
    const i=D.LEVELS.findIndex(l=>l.key===S.lv);window.__lvI=i;window.__tod0=D.LEVELS[i].tod;if(S.tod)D.LEVELS[i].tod=S.tod;window.__seed(1000+i);D.startLevel(i);
    for(let n=0;n<20;n++)RF(1/60,D.coachPolicy());
    if(S.deer){D.teleport(130,E('sim.d')||0);for(let n=0;n<3;n++)RF(1/60,D.coachPolicy());D.teleport(S.deer,E('sim.d')||0);for(let n=0;n<6;n++)RF(1/60,{thr:0.3,brk:0,steer:0});}
    else{if(S.s)D.teleport(S.s,0);if(S.kmh){const sm=E('sim');sm.speed=sm.u=S.kmh/3.6;}E('cam').init=false;
     if(S.npc){RF(1/60,D.coachPolicy());for(const n of D.LEVELS[i]._st.npc||[]){const q=S.npc[n.id];if(q){n.s=q[0];n.d=q[1];n.ph=q[2];n.hide=0;if(n.id.startsWith('pkx'))n.delay=0;}}}
     for(let n=0;n<(S.t||2)*60;n++)RF(1/60,D.coachPolicy());}
    window.__tRun=S.t||2;},S);
   const FS=Object.fromEntries((process.env.FSNAP||'').split(',').filter(Boolean).map(x=>x.split('=')));   // FSNAP='rail=11.3,ky_kita2=6'：只拍這些時間點
   const snaps=FS[k]?FS[k].split('/').map(Number):S.snaps||[null];
   for(const sn of snaps){
    if(sn!=null)await pg.evaluate(sn=>{const D=window.__dojo,RF=window.__ev('runFrame');const n=Math.max(0,Math.round((sn-window.__tRun)*60));for(let i=0;i<n&&D.state()==='run';i++)RF(1/60,D.coachPolicy());window.__tRun=sn;},sn);
    const r=await prep(S);await frames(pg,3);
    const f=k+(sn!=null?'_'+String(sn).replace('.','p'):'')+'.png';await pg.screenshot({path:path.join(OUT,f),timeout:240000});
    console.log(f,JSON.stringify(r),((Date.now()-t0)/1000|0)+'s');}
   await pg.evaluate(()=>{const D=window.__dojo;D.camHook=null;D.LEVELS[window.__lvI].tod=window.__tod0;try{D.b14.force(null);}catch(e){}const LK=window.__ev('LOOK');LK.drag=null;LK.ty=LK.tp=0;});}
 }finally{console.log('errs',JSON.stringify(errs.slice(0,10)));await br.close();}}
async function ui(){
 // 同 cap13.js ui()：測試頁副本掛 window.__ev；選車停在一般租車（小型休旅），地圖點「京都」圖釘，結果頁＝高速公路關故意超速 3 秒
 {const src=fs.readFileSync(path.join(env.WORK,process.env.PAGE),'utf8'),HOOK='window.__dojo={';if(src.split(HOOK).length!==2)throw new Error('hook');
  const P='__asc14_'+process.env.PAGE;fs.writeFileSync(path.join(env.WORK,P),src.replace(HOOK,'window.__ev=s=>eval(s);'+HOOK));process.env.PAGE=P;}
 const {open,frames,clickText,clickLast}=require('./lib');
 const want=k=>!ONLY||ONLY.includes(k);
 const T=LG==='en'?{port:'Portrait',win:'Winter snowYou'}:{port:'直拿',win:'會開到下雪'};
 const {br,pg,errs}=await open(VW,VH,DPR,{init:FLAGS,safe:[0,0,62,34]});
 const clean=()=>pg.evaluate(()=>{for(const e of document.querySelectorAll('.gm-tabhint'))e.remove();const m=document.getElementById('m9moreBtn');if(m)m.classList.remove('gm-lpbadge');});
 const snap=async n=>{await clean();await frames(pg,3);await pg.screenshot({path:path.join(OUT,n+'.png')});console.log('shot',n);};
 try{await pg.waitForTimeout(800);if(await pg.$('#gmConsentOK'))await pg.click('#gmConsentOK').catch(()=>{});await require('../first18/agree')(pg);await pg.waitForTimeout(400);await clickText(pg,T.port);await pg.waitForTimeout(400);await clickLast(pg,T.win);await pg.waitForTimeout(600);
  await pg.evaluate(()=>{const D=window.__dojo;D.QL.sample=()=>{};D.QL.apply(0);D.gameSelectCar('yaris');const b=D.best();Object.assign(b,{rules:'A',hwy:'A',city:'B',start:'A',abs:'B',cross:'A',sapporo:'A',karuizawa:'B',gifu:'A',okinawa:'A',fuji:'B'});D.openMenu();D.gameMenuTab('home');});await pg.waitForTimeout(900);
  if(want('car')){
   await pg.evaluate(()=>document.querySelector('.gm-mycar .gm-mc-go').click());await pg.waitForTimeout(900);
   console.log('pick',await pg.evaluate(V=>{const el=document.getElementById('gmCarPick');const c=el.querySelector('.gm-car[data-v="'+V+'"]');if(!c)return 'nocard';c.click();
     for(let e=c.parentElement;e&&e!==document.body;e=e.parentElement)if(e.scrollHeight>e.clientHeight+4)e.scrollTop=0;return true;   /* 清單捲回最上面（輕自動車、小型油電、小型掀背、小型休旅…） */},process.env.PICK||'yaris'));
   await pg.waitForTimeout(700);await snap('car');
   await pg.evaluate(()=>{const x=[...document.querySelectorAll('#gmCarPick button')].find(b=>b.offsetParent&&/關閉|Close/.test(b.textContent));if(x)x.click();});await pg.waitForTimeout(500);}
  if(want('map')){
   await pg.evaluate(()=>{const D=window.__dojo;D.gameMenuTab('levels');});await pg.waitForTimeout(900);
   console.log('pin',await pg.evaluate(()=>{const p=document.querySelector('#u13Map .u13-pin[data-r="kyoto"]');if(!p)return [...document.querySelectorAll('#u13Map .u13-pin')].map(e=>e.dataset.r);p.click();return true;}));await pg.waitForTimeout(600);
   await pg.evaluate(()=>{for(let e=document.getElementById('u13Map');e;e=e.parentElement)if(e.scrollTop>0)e.scrollTop=0;});await pg.waitForTimeout(400);
   await snap('map');}
  if(want('result')){
   await pg.evaluate(()=>{const D=window.__dojo;D.U13.mapSel=null;});
   console.log('run',await pg.evaluate(async([RLV,SP])=>{const D=window.__dojo;D.manual=true;D.startLevel(D.LEVELS.findIndex(l=>l.key===RLV));let t=0,k=0;const raf=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));const RF=window.__ev('runFrame');
    while(D.state()==='run'&&t<240){if(t>SP[0]-1&&(k++%6===0))await raf();const p=D.coachPolicy();if(t>SP[0]&&t<SP[1]){p.thr=1;p.brk=0;}RF(1/60,p);t+=1/60;}return [D.state(),'thumbs',D.U13&&D.U13.cap.length];},[process.env.RLV||'hwy',(process.env.RSP||'95-98').split('-').map(Number)]));
   await pg.waitForFunction(()=>!document.getElementById('result').hidden,null,{timeout:20000}).catch(()=>{});await pg.waitForTimeout(1500);await pg.evaluate(()=>{const c=document.getElementById('fx17cel');if(c)c.remove();});await pg.waitForTimeout(2500);
   await snap('result');}
 }catch(e){console.log('ERR',e.message);}console.log('errs',errs);await br.close();}
(MODE==='ui'?ui:drive)();
