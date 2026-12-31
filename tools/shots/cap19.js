// [1.9-STORE] 1.9.1 上架截圖的原始畫面（照 cap18.js，只換地點和輸出資料夾）（不改 index.html）：App 打包（app/www）＋極高畫質，遊戲自己的鏡頭（追車／車內＋玩家拖曳環顧）與介面
// 用法（repo 根目錄，先 python3 app/mkapp.py）：
//   flock /home/claude/wk/chromium.lock timeout 880 node tools/shots/cap19.js zh|en <場景[@秒/秒…],…>   → tools/work/asc19/raw_<lang>/<場景>[_<秒>].png
// 440×956（iPhone 6.9 吋邏輯尺寸）×DPR：預設 3 → 1320×2868；要放大框的場景（熊）用 DPR=6 拍（合成時一律只縮小、不放大）。試位置：DPR=1 TAG=p
// 遊戲在 iPhone 上「極高」的 3D 畫面是 2 倍像素（介面 3 倍）；上架圖把 3D 也用跟介面一樣的倍率算（setPR），其他設定不變。
// 場景：lv 關卡、at 位置、u 時速、t 開幾秒、until 式子（配 max 秒）、ck 車內、look [yaw,pitch]、wx、tod、snow、bear、rt（右轉關用 tools/right18/auto.js 開）、say [句子,種類]＝遊戲在那裡會講的那一句、js 截圖前的式子
const LG=process.argv[2]||'zh',fs=require('fs'),path=require('path');const {open,frames}=require('../hq/lib');const env=require('../lib/env');
const TAG=process.env.TAG?process.env.TAG+'_':'',DPR=+(process.env.DPR||3),HQV=process.env.HQV||'ultra',VW=+(process.env.VW||440),VH=+(process.env.VH||956);
const OUT=path.join(env.WORK,'asc19','raw_'+LG);fs.mkdirSync(OUT,{recursive:true});
const SEED="window.__seed=s=>{Math.random=function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};window.__seed(777);";
const BUS=m=>"(L._st.npc.find(n=>n.id==='hdb').s-sim.s)<"+m;
const SC={
 oki:{lv:'okinawa',at:6,u:35,t:3.2,wx:'clear',tod:'day',ck:1},                                  // 01 沖繩車內
 bus:{lv:'hakkoda',snow:1,at:1912,u:15,until:BUS(14),max:14,say:'last'},                         // 03 雪之迴廊，和遊覽車會車
 aso:{lv:'aso',at:2205,u:38,t:.6,look:[-.24,0]},                                                         // 02 阿蘇稜線草原
 rt:{lv:'right18',rt:"J.k===2&&S.in&&S.ph==='RA'&&S.t>.5",say:'last'},                          // 04 第 3 個路口：紅燈＋右箭頭
 rail:{lv:'rules',at:300,u:25,wx:'clear',tod:'day',t:9.5,look:[.2,0],say:['平交道：停車看、聽','warn']},   // 05 平交道，電車通過（1.9.3 街道重做後重拍：非冬季，角度避開人行道收尾的那一塊）
 etc:{lv:'hwy',at:9,u:25,wx:'clear',tod:'day',t:5,look:[-.02,0],say:['前方 ETC 車道：時速 20 以下慢慢過；柵欄沒開就停住，不要倒車','warn']},   // 06 ETC
 bear:{lv:'biei',at:1520,u:40,wx:'light',snow:1,ck:1,t:10,mv:1588,bear:{s:1600,sp:'higuma',side:-1,v:1.1,pause:9},say:['別按喇叭、別下車：熊受刺激可能衝過來。待在車裡，等牠離開再慢慢開走','warn']},   // 07 熊（北海道美瑛＝棕熊），停在路中間看車；放大框要 DPR=6
 result:{page:'result'},car:{page:'car',season:'other'},map:{page:'map',season:'other',pins:[]}};                       // 08～10
Object.assign(SC,process.env.EXTRA?JSON.parse(process.env.EXTRA):{});
const LIST=(process.argv[3]||'').split(',').filter(Boolean).map(x=>{const[k,q]=x.split('@');return{k,snaps:q?q.split('/').map(Number):null};});
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:HQV,car:process.env.CAR||'yaris',carColor:'red',region:LG==='en'?'us':'tw'});
const KEYS="localStorage.setItem('snowdojo.lang','"+LG+"');for(const k of['tut','lpTip','lpHint','tabhint','rotHint'])localStorage.setItem('snowdojo.'+k,'1');localStorage.setItem('snowdojo.qtip',JSON.stringify({go:1,first:1,n:9}));";
// 介面頁：成績是示範用的假紀錄（BEST）；結果頁是真的開完一趟（高速公路關，第 95～98 秒故意超速）
const BEST={start:'A',rules:'A',hwy:'A',city:'B',school17:'A',right18:'A',abs:'B',cross:'A',sapporo:'A',karuizawa:'B',gifu:'A',okinawa:'A',fuji:'B',kyoto:'A',niseko:'A',hakkoda:'B',nikko:'A'};
// 地圖那張：基礎和其他非雪季路線都開過，下一關就是阿蘇（九州的圖釘變成 ▶、下面的卡片寫熊本機場 → 牛奶之路・大觀峰）
const BEST_MAP=Object.assign({},BEST,{park:'A',rain:'B',kyushu:'A',nikko2:'B',hakone:'B',endless:'—'});
async function ui(pg,k,S){
 const snap=async n=>{await pg.evaluate(()=>{for(const e of document.querySelectorAll('.gm-tabhint,.u26-toast'))e.remove();const m=document.getElementById('m9moreBtn');if(m)m.classList.remove('gm-lpbadge');});await frames(pg,3);await pg.screenshot({path:path.join(OUT,TAG+n+'.png'),timeout:300000});console.log('shot',n);};
 await pg.evaluate(([B,pr])=>{const D=window.__dojo;window.__pr(pr);Object.assign(D.best(),B);D.manual=true;try{window.__ev('hideAll');}catch(e){}D.openMenu();D.gameMenuTab('home');},[S.page==='map'?BEST_MAP:BEST,Math.min(DPR,2)]);await pg.waitForTimeout(900);
 if(S.season)await pg.evaluate(v=>window.__dojo.g19SeasonSet(v),S.season);
 if(S.page==='car'){await pg.evaluate(()=>{window.__ev('V23.grime.value=0');document.querySelector('.gm-mycar .gm-mc-go').click();});await pg.waitForTimeout(1200);
  for(const v of S.cars||['yaris']){console.log('pick',v,await pg.evaluate(V=>{const el=document.getElementById('gmCarPick'),c=el.querySelector('.gm-car[data-v="'+V+'"]');if(!c)return[...el.querySelectorAll('.gm-car')].map(e=>e.dataset.v);c.click();return true;},v));await pg.waitForTimeout(3000);
   await pg.evaluate(()=>{const c=document.querySelector('#gmCarPick .gm-car[aria-checked="true"]'),g=c&&c.closest('.gm-cgrid');if(!g)return;const a=c.getBoundingClientRect(),b=g.getBoundingClientRect();g.scrollTo({left:g.scrollLeft+a.left-b.left-(b.width-a.width)/2,behavior:'instant'});});await pg.waitForTimeout(500);   // 縮圖列捲到選的那台在中間（前後的車都看得到）
   await snap(k+'_'+v);}
  await pg.evaluate(()=>{const x=[...document.querySelectorAll('#gmCarPick button')].find(b=>b.offsetParent&&/關閉|Close/.test(b.textContent));if(x)x.click();});await pg.waitForTimeout(500);}
 if(S.page==='map'){await pg.evaluate(()=>window.__dojo.gameMenuTab('levels'));await pg.waitForTimeout(1200);await snap(k);
  for(const r of S.pins||[]){console.log('pin',r,await pg.evaluate(r=>{const p=document.querySelector('#u13Map .u13-pin[data-r="'+r+'"]');if(!p)return[...document.querySelectorAll('#u13Map .u13-pin')].map(e=>e.dataset.r);p.click();return true;},r));await pg.waitForTimeout(700);
   await pg.evaluate(()=>{for(let e=document.getElementById('u13Map');e;e=e.parentElement)if(e.scrollTop>0)e.scrollTop=0;});await pg.waitForTimeout(400);await snap(k+'_'+r);}}
 // 右轉關真的開完一趟：第 4 個路口「只亮直行、左轉箭頭」時開過停止線 → 講評挑出這一件
 if(S.page==='result'){console.log('run',await pg.evaluate(async W=>{const D=window.__dojo,E=window.__ev;window.__pr(1.5);window.__seed(1040);const st=E('settings');st.season='other';st.tires='summer';st.weather='clear';
    // 縮圖：遊戲存 320 寬的小圖；上架圖改存跟截圖一樣的像素（同一個畫面，只是不糊）
    E('u13Cap=function(){const t=U13.capPend;U13.capPend=false;const c=renderer.domElement;const k=document.createElement("canvas");k.width='+W+';k.height=Math.round('+W+'*c.height/c.width);k.getContext("2d").drawImage(c,0,0,k.width,k.height);U13.cap.push({t,url:k.toDataURL("image/jpeg",.92)});if(U13.cap.length>8)U13.cap.shift();u13ThumbFix();}');window.__pr(.4);
    // 違規那一刻：無頭瀏覽器平常不畫，先停下來畫 14 幀（鏡頭、車子跟上）再照遊戲的方式存縮圖
    E('u13CapReq=function(t){U13.capPend=t;window.__cap=1;}');D.startLevel(D.LEVELS.findIndex(l=>l.key==='right18'));E('cd=0');window.__cap=0;let out;
    for(let q=0;q<9&&D.state()==='run';q++){out=await window.__rta({mode:{3:'mid'},until:()=>window.__cap,T:420});if(window.__cap){window.__cap=0;await window.__raf(14);window.__pr(W/innerWidth);await window.__raf(3);E('renderer.setRenderTarget(null);renderer.render(scene,camera);u13Cap()');window.__pr(.4);}}
    window.__pr(W/innerWidth);return[D.state(),out.t,E('U13.cap.length'),E('lastResult&&lastResult.grade')];},Math.round(VW*Math.min(DPR,3))));
  await pg.waitForFunction(()=>!document.getElementById('result').hidden,null,{timeout:20000}).catch(()=>{});await pg.waitForTimeout(1500);await pg.evaluate(()=>{const c=document.getElementById('fx17cel');if(c)c.remove();});await pg.waitForTimeout(2500);await snap(k);}}
(async()=>{const {br,pg,errs}=await open(VW,VH,DPR,{init:`${SEED}try{if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});${KEYS}}}catch(e){}`});
 try{
  // 瀏海／Home 指示條的安全區照 iPhone 6.9 吋（62／34）：env() 真的有值，跟真機的排版一樣（1.4 只蓋 --sat，用 env() 直接寫的速限牌會往上 24）
  {const c=await pg.context().newCDPSession(pg);await c.send('Emulation.setSafeAreaInsetsOverride',{insets:{top:62,bottom:34,left:0,right:0}});}await pg.waitForTimeout(300);await pg.evaluate(([A,H])=>{const E=window.__ev;E(A);E('QL.sample=function(){}');window.__dojo.manual=true;{const RF=E('runFrame');window.__dojo.runFrame=(a,b)=>RF(a,b);}   // 一律走最外層的 runFrame（__dojo 掛的是早期版本，後面包上去的功能會跳過）
   if(E('settings.hq')!==H||E('hqLevel()')<2)E('hqSetLevel')(H);
   window.__pr=p=>{E('V22G').prCap=9;E('QL.tiers')[0].pr=p;E('QL').pr=p;E('renderer').setPixelRatio(p);};
   E('{const _c=coach;coach=function(t,k){window.__lc=[t,k];return _c.apply(this,arguments);};}');
   window.__raf=n=>new Promise(r=>{let k=0;const f=()=>{if(++k>=n)r();else requestAnimationFrame(f);};requestAnimationFrame(f);});},[require('../right18/auto'),HQV]);
  for(const {k,snaps} of LIST){const S=SC[k];if(!S){console.log('沒有場景',k);continue;}const t0=Date.now();
   if(S.page){await ui(pg,k,S);console.log(k,'ui',((Date.now()-t0)/1000|0)+'s');continue;}
   await pg.evaluate(async S=>{const D=window.__dojo,E=window.__ev,st=E('settings');window.__pr(.6);D.manual=true;D.camHook=null;
    st.season=S.snow?'winter':'other';st.tires=S.snow?'stud':'summer';if(S.wx)st.weather=S.wx;if(S.tod)st.tod=S.tod;if(S.car){st.car=S.car;D.setCar(S.car);}st.carColor=S.col||'red';try{E('setPlayerPaint')();}catch(e){}
    try{D.b14.force(S.bear?Object.assign({on:true},S.bear):{on:false});}catch(e){}
    const i=D.LEVELS.findIndex(l=>l.key===S.lv),lv=D.LEVELS[i];window.__lvI=i;window.__tod0=lv.tod;if(S.tod)lv.tod=S.tod;window.__seed(S.seed||1000+i);E('visSetView')(!!S.ck);D.startLevel(i);
    const run=n=>{for(let q=0;q<n&&D.state()==='run';q++)D.runFrame(1/60,S.hold?{thr:S.hold[0],brk:S.hold[1],steer:0}:D.coachPolicy());};
    if(S.rt){E('cd=0');await window.__rta({mode:S.mode||{},until:E('(N,S,J)=>{const P=RT_P;return '+S.rt+';}'),T:300});window.__t=0;return;}
    run(20);try{E('nisCardOff(true)');}catch(e){}if(S.at){D.teleport(S.at,0);const sm=E('sim');sm.speed=sm.u=(S.u||0)/3.6;}const ls=lv._st;if(ls)for(const q of['stopT','stopCnt'])if(q in ls)ls[q]=0;E('cam').init=false;
    if(S.lat!=null){const p=E('posAt')(S.at,S.lat),v=(S.u||0)/3.6;Object.assign(E('sim'),{x:p.x,z:p.z,d:S.lat,psi:p.h+(S.yaw||0),u:v,v:0,speed:v});}
    if(S.pre)E(S.pre);
    if(S.until){for(let q=0;q<(S.max||20)*60&&D.state()==='run';q++){D.runFrame(1/60,D.coachPolicy());if(S.vis)E('updateCarVisual(1/60,performance.now())');if(E(S.until))break;}}else run(Math.round((S.t||1)*60));window.__t=S.t||0;},S);
   for(const sn of (snaps||[null])){
    const r=await pg.evaluate(async([S,sn,pr])=>{const D=window.__dojo,E=window.__ev;window.__pr(.6);
     if(sn!=null){for(let q=Math.round((sn-window.__t)*60);q>0&&D.state()==='run';q--)D.runFrame(1/60,D.coachPolicy());window.__t=sn;}
     if(S.mv!=null){const p=E('posAt')(S.mv,1.5);Object.assign(E('sim'),{x:p.x,z:p.z,d:1.5,s:S.mv,psi:p.h,u:0,v:0,speed:0});E('cam').init=false;for(let q=0;q<3;q++)D.runFrame(1/60,{thr:0,brk:.4,steer:0});}   // 停下來之後再往前挪一點（熊近一點看得清楚）
     E('visSetView')(!!S.ck);const LK=E('LOOK');LK.drag=null;LK.yaw=LK.pitch=LK.ty=LK.tp=0;if(S.look||S.ck){const l=S.look||[0,-.05];LK.drag={};LK.ty=LK.yaw=l[0];LK.tp=LK.pitch=l[1];}
     await window.__raf(14);try{D.hud();}catch(e){}const n1=D.n1;if(n1)n1.frame(true);
     if(S.lv==='right18'){E('RT.ui.pt=0;if(L._st.rt.bl)L._st.rt.blT=stats.t;rtHud(L._st)');await window.__raf(3);}
     if(S.js)E(S.js);
     try{E('ui23Wake')(600000);}catch(e){}   // 遊戲介面剛碰過的樣子（字都亮著；遊戲幾秒後會把次要的字變淡）
     if(S.say){E('coachUntil=0');try{E('GC.last={}');}catch(e){}const q=S.say==='last'?window.__lc:S.say;E('coach')(q[0],q[1]||'info',120,9);E('coachUntil=1e15');}
     for(const e of document.querySelectorAll('.gm-tabhint'))e.remove();const m=document.getElementById('m9moreBtn');if(m)m.classList.remove('gm-lpbadge');
     let h=document.getElementById('__h');if(!h){h=document.createElement('style');h.id='__h';document.head.appendChild(h);}h.textContent='#count{display:none!important}'+(S.say?'#coach.v23-out{opacity:1!important}':'')+(S.css||'');
     await window.__raf(3);window.__pr(pr);await window.__raf(3);const cv=E('renderer').domElement;
     return{lvl:E('hqLevel()'),cv:[cv.width,cv.height],s:+E('sim.s').toFixed(1),d:+E('sim.d').toFixed(2),kmh:Math.round(E('sim.speed')*3.6),st:D.state(),coach:(document.querySelector('#coach:not([hidden])')||{}).textContent||''};},[S,sn,DPR]);
    await pg.waitForTimeout(900);await frames(pg,2);   // 教練那一句的淡入、英文排版
    const f=TAG+k+(sn!=null?'_'+String(sn).replace('.','p'):'')+'.png';await pg.screenshot({path:path.join(OUT,f),timeout:300000});console.log(f,JSON.stringify(r),((Date.now()-t0)/1000|0)+'s');if(process.env.DBG)console.log('dbg',await pg.evaluate(x=>window.__ev(x),process.env.DBG));}
   await pg.evaluate(()=>{const D=window.__dojo;window.__pr(.6);D.camHook=null;D.LEVELS[window.__lvI].tod=window.__tod0;try{D.b14.force(null);}catch(e){}const LK=window.__ev('LOOK');LK.drag=null;LK.ty=LK.tp=0;});}
 }catch(e){console.log('例外',String(e).slice(0,900));}finally{console.log('errs',JSON.stringify(errs.slice(0,8)));await br.close();}})();
