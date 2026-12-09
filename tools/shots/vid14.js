// [1.4-STORE] App 預覽影片的原始畫面：遊戲本身逐格錄（不改 index.html）。886×1920（viewport 443×960 ×2），30 fps。
// 作法：頁面載入前接管 requestAnimationFrame 與 performance.now（虛擬時鐘），每一格：物理照教練（或指定輸入）跑 1/30 秒（慢動作＝1/60 秒）→
//   遊戲自己的 frame()（畫面、車流、鏡頭、HUD、教練提示的計時都用同一個虛擬時鐘）→ 截圖。所以畫面＝遊戲實際跑出來的樣子，只是不受電腦速度影響。
// 用法（repo 根目錄，先 python3 app/mkapp.py、cd tools && node gen_pages.js）：
//   flock /home/claude/wk/chromium.lock timeout 880 node tools/shots/vid14.js zh|en <段落,…>  → tools/work/vid14/<lang>/<段落>/00000.jpg …
//   flock /home/claude/wk/chromium.lock timeout 880 node tools/shots/vid14.js zh|en ui        → tools/work/vid14/<lang>/ui/result.png、map.png（介面畫面，靜止）
// 之後 python3 tools/shots/vid14.py zh|en（加字幕、剪接、ffmpeg 輸出 mp4）。
const LG=process.argv[2]||'zh',WHICH=(process.argv[3]||'').split(',').filter(Boolean);
const fs=require('fs'),path=require('path');const env=require('../lib/env');
const ROOT=path.join(env.WORK,'vid14',LG);fs.mkdirSync(ROOT,{recursive:true});
const VW=443,VH=960,DPR=2,FPS=30,JPGQ=+(process.env.JPGQ||92);
const SAFE="(()=>{const add=()=>{const s=document.createElement('style');s.textContent=':root{--sal:0px!important;--sar:0px!important;--sat:62px!important;--sab:34px!important}';(document.head||document.documentElement).appendChild(s);};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',add);else add();})();";
const FLAGS="try{for(const k of['lpTip','lpHint','tabhint','rotHint','tut'])localStorage.setItem('snowdojo.'+k,'1');localStorage.setItem('snowdojo.qtip',JSON.stringify({go:1,first:1,n:9}));}catch(e){}";
const SEED="window.__seed=s=>{Math.random=function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};window.__seed(777);";
// 虛擬時鐘：__VT.on 時，rAF 排隊不自己跑，pump(ms) 才用虛擬時間呼叫；performance.now 回虛擬時間；
// setTimeout 也照虛擬時間到期（教練提示、HUD 的自動淡出是用 setTimeout 計時的，不然錄一格要 1 秒多，提示一下就不見了）
const VCLOCK="(()=>{const RAF=window.requestAnimationFrame.bind(window),PN=performance.now.bind(performance),ST=window.setTimeout.bind(window),CT=window.clearTimeout.bind(window);"+
 "const V=window.__VT={on:false,t:0,q:[],tm:new Map(),id:1e7};"+
 "performance.now=()=>V.on?V.t:PN();window.requestAnimationFrame=cb=>{if(V.on){V.q.push(cb);return 1;}return RAF(t=>cb(V.on?V.t:t));};"+
 "window.setTimeout=function(fn,ms,...a){if(!V.on||typeof fn!=='function')return ST(fn,ms,...a);const id=++V.id;V.tm.set(id,{at:V.t+(+ms||0),fn,a});return id;};"+
 "window.clearTimeout=id=>{if(V.tm.has(id)){V.tm.delete(id);return;}CT(id);};"+
 "V.start=()=>{if(!V.on){V.t=PN();V.on=true;}};"+
 "V.stop=()=>{if(!V.on)return;V.on=false;const q=V.q;V.q=[];for(const cb of q)RAF(t=>cb(t));for(const[id,o]of V.tm)ST(o.fn,Math.max(0,o.at-V.t),...o.a);V.tm.clear();};"+
 "V.pump=ms=>{V.t+=ms;for(let g=0;g<50;g++){let best=null;for(const[id,o]of V.tm)if(o.at<=V.t&&(!best||o.at<best[1].at))best=[id,o];if(!best)break;V.tm.delete(best[0]);try{best[1].fn(...best[1].a);}catch(e){console.error('tm',e&&e.message);}}"+
 "const q=V.q;V.q=[];for(const cb of q){try{cb(V.t);}catch(e){console.error('pump',e&&e.message);}}};})();";
const KY_F1={kyc2:[722,2.05,'ride'],kyc3:[722.6,1.2,'ride'],kyc1:[760,-2.05,'ride'],pkn1:[705,3.2,'walk'],pkn2:[745,-3.2,'walk']};
// 段落：pre＝開始錄之前先跑幾秒（不錄）、n＝格數、slow＝[從第幾格起, 到第幾格]用 1/60 秒（半速）、其他同 cap14f.js
const SEG={
 oki:{lv:'okinawa',s:4,kmh:35,wx:'clear',tod:'day',ck:1,car:'yaris',pre:.1,n:96},
 rail:{lv:'rules',s:300,kmh:25,wx:'clear',tod:'day',car:'yaris',pre:9.6,n:96},   // 停在停止線前，電車從左邊通過
 etc:{lv:'hwy',s:8,kmh:22,wx:'clear',tod:'day',car:'yaris',pre:.2,n:96},
 ice:{lv:'over',s:128,kmh:42,wx:'light',car:'yaris',snow:1,pre:1.9,n:150,slow:[35,95]},   // probe14ice.js：照教練開，約 s=166 後輪上冰、車尾滑出約 10°，教練反打救回
 bear:{lv:'biei',s:1520,kmh:40,wx:'light',car:'yaris',snow:1,ck:1,pre:4.2,n:100,bear:{s:1600,sp:'higuma',side:1,v:1.1,pause:4}},   // 車內：熊走到路中間停下來看車，教練減速停住
 kyoto:{lv:'kyoto',s:668,kmh:18,wx:'clear',car:'yaris',pre:.2,n:45,npc:KY_F1},
 fuji:{lv:'fuji',s:2530,kmh:30,wx:'clear',car:'yaris',pre:.5,n:40,look:[.5,.05]},
 gifu:{lv:'gifu',s:1700,kmh:60,wx:'light',tod:'day',car:'yaris',snow:1,pre:.5,n:40},
 rain:{lv:'rain',s:290,kmh:40,ck:1,car:'yaris',pre:.3,n:48},
 crash:{crash:1,n:90,look:[-.75,.08]},   // 追車視角＋玩家拖曳環顧（從左前方看撞上的那一角）
};
async function drive(pg,frames,k){const S=SEG[k],dir=path.join(ROOT,k);if(!process.env.NOSHOT){fs.rmSync(dir,{recursive:true,force:true});fs.mkdirSync(dir,{recursive:true});}const t0=Date.now();
 const info=await pg.evaluate(async S=>{const D=window.__dojo,E=window.__ev,RF=E('runFrame');window.__VT.stop();
  const st=E('settings');st.season=S.snow?'winter':'other';st.tires=S.snow?'stud':'summer';st.weather=S.wx||'clear';if(S.tod)st.tod=S.tod;st.car=S.car||'yaris';st.carColor='red';D.setCar(st.car);
  try{E('setPlayerPaint')();}catch(e){}if(E('hqLevel()')<2)E('hqSetLevel')('ultra');
  D.manual=true;D.camHook=null;E('visSetView')(!!S.ck);try{D.b14.force(S.bear?Object.assign({on:true},S.bear):{on:false});}catch(e){}
  window.__held=[];window.__pol=null;
  if(S.crash){
   // 碰撞損壞（同 cap13.js crash()）：自由練習，30 km/h 偏一側追撞停著的前車；鏡頭＝遊戲的追車視角（撞後環顧看車頭那一側）
   const i=D.LEVELS.findIndex(l=>l.key==='free');st.tod='day';D.LEVELS[i].tod='day';window.__seed(4242);D.startLevel(i);E('setTimeOfDay')('day');RF(1/60,{thr:0,brk:1,steer:0});
   for(const t of D.TR.cars){t.active=false;t.obj.visible=false;t.wait=1e9;}
   const f=E("hqLevel()>=1&&typeof hqTrafficCar==='function'?hqTrafficCar:newCar"),T=D.TR.cars[1],o=f(0xeeece6,false,'noah');o.rotation.order='YXZ';E('scene').add(o);try{E('n5Reg')(o);}catch(e){}
   T.obj.visible=false;T.obj=o;T.type='noah';T.half=o.userData.dims.len/2;if(o.userData.tl)T.tlBase=o.userData.tl.color.getHex();T.v=0;T.active=true;o.visible=true;T.wait=0;T.s=372;T.d=1.5;window.__held=[T];
   o.traverse(q=>{if(q.isMesh&&q.material&&q.material.userData&&q.material.userData.paintC){q.material=q.material.clone();q.material.color.setHex(0xeeece6);q.userData.__own=1;}});   /* 前車漆成白色（同 cap13.js） */
   window.__yaw=S.yaw||0;window.__npc0=D.DMG&&D.DMG.cnt?D.DMG.cnt.npc:0;
   E('placeSim')(352,1.5-1.2,0,30/3.6);   /* 1.4 偏 1.65 m 會擦過去沒撞到 → 偏 1.2 m（重疊約半個車寬） */E('cam').init=false;window.__pol={thr:.35,brk:0,steer:0};window.__crashT=0;
  }else{
   const i=D.LEVELS.findIndex(l=>l.key===S.lv);if(S.tod)D.LEVELS[i].tod=S.tod;window.__seed(1000+i);D.startLevel(i);
   for(let n=0;n<20;n++)RF(1/60,D.coachPolicy());
   D.teleport(S.s,0);if(S.kmh){const sm=E('sim');sm.speed=sm.u=S.kmh/3.6;}E('cam').init=false;
   if(S.npc){RF(1/60,D.coachPolicy());for(const n of D.LEVELS[i]._st.npc||[]){const q=S.npc[n.id];if(q){n.s=q[0];n.d=q[1];n.ph=q[2];n.hide=0;}}}
   for(let n=0;n<(S.pre||0)*60;n++)RF(1/60,D.coachPolicy());}
  const LK=E('LOOK');LK.drag=null;LK.yaw=LK.pitch=LK.ty=LK.tp=0;if(S.look){LK.drag={};LK.ty=LK.yaw=S.look[0];LK.tp=LK.pitch=S.look[1];}else if(S.ck){LK.drag={};LK.ty=LK.yaw=0;LK.tp=LK.pitch=-.05;}
  for(const e of document.querySelectorAll('.gm-tabhint'))e.remove();
  let hs=document.getElementById('__nocount');if(!hs){hs=document.createElement('style');hs.id='__nocount';document.head.appendChild(hs);}hs.textContent='#count{display:none!important}';
  window.__VT.start();for(let n=0;n<(S.warm||24);n++){if(S.warmRun&&D.state()==='run'){RF(1/60,D.coachPolicy());RF(1/60,D.coachPolicy());}try{D.hud();}catch(e){}window.__VT.pump(1000/30);}   // 鏡頭與 HUD 先追上（車內視角的鏡頭要幾格才定位）
  return{s:Math.round(E('sim.s')),kmh:Math.round(E('sim.speed')*3.6),st:D.state()};},S);
 let last=null;
 for(let f=0;f<S.n;f++){const slow=S.slow&&f>=S.slow[0]&&f<S.slow[1];
  last=await pg.evaluate(([slow,crash,f])=>{const D=window.__dojo,E=window.__ev,RF=E('runFrame');const n=slow?1:2;
   for(let i=0;i<n;i++){if(D.state()!=='run')break;for(const T of window.__held){T.v=0;T.vBase=0;}
    let p=window.__pol||D.coachPolicy();
    if(crash){const c=D.sim;if(window.__hitT==null&&(c.speed<4||D.DMG&&D.DMG.cnt&&D.DMG.cnt.npc>window.__npc0))window.__hitT=f;if(window.__hitT!=null)p={thr:0,brk:1,steer:0};}
    RF(1/60,p);}
   if(crash&&window.__yaw&&window.__hitT!=null&&f-window.__hitT>2){const LK=E('LOOK'),k=Math.min(1,(f-window.__hitT-2)/18),y=window.__yaw*k*k*(3-2*k);LK.drag={};LK.ty=LK.yaw=y;LK.tp=LK.pitch=.08*k;}   // 撞到後環顧到撞到的那一角（玩家拖曳環顧，遊戲本身的功能）
   try{D.hud();}catch(e){}window.__VT.pump(slow?1000/60:1000/30);
   if(window.__LANG==='en'){window.__fw=window.__fw||new Set();const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while((n=w.nextNode())){const t=n.nodeValue;if(/[！？]/.test(t)&&n.parentElement&&n.parentElement.offsetParent!==null)window.__fw.add(t.trim().slice(0,80));}}   // 英文畫面上有沒有全形 ！？
   const b=D.b14&&D.b14.st();return{s:+E('sim.s').toFixed(1),kmh:Math.round(E('sim.speed')*3.6),st:D.state(),coach:((document.querySelector('.coach:not([hidden])')||{}).textContent||'').slice(0,30),bear:b&&b.on?+(b.s-E('sim.s')).toFixed(1):null};},[slow,!!S.crash,f]);
  if(!process.env.NOSHOT)await pg.screenshot({path:path.join(dir,String(f).padStart(5,'0')+'.jpg'),type:'jpeg',quality:JPGQ,timeout:240000});   // NOSHOT=1：只跑一遍檢查（不截圖、不覆蓋已錄的格）
  if(f%15===0)console.log(k,f,JSON.stringify(last),((Date.now()-t0)/1000|0)+'s');}
 await pg.evaluate(()=>{window.__VT.stop();window.__dojo.camHook=null;window.__held=[];window.__pol=null;window.__hitT=null;try{window.__dojo.b14.force(null);}catch(e){}const LK=window.__ev('LOOK');LK.drag=null;LK.ty=LK.tp=0;});
 const fw=await pg.evaluate(()=>{const a=[...(window.__fw||[])];window.__fw=new Set();return a;});
 console.log('done',k,JSON.stringify(info),'→',JSON.stringify(last),((Date.now()-t0)/1000|0)+'s','全形！？',JSON.stringify(fw));}
async function main(){
 if(WHICH.includes('ui'))return uiShots();
 const {open,frames}=require('../hq/lib');
 const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:'ultra',car:'yaris',carColor:'red'});
 const {br,pg,errs}=await open(VW,VH,DPR,{init:VCLOCK+`window.__LANG=${JSON.stringify(LG)};${SEED}if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});${FLAGS}}`+SAFE});
 try{for(const k of WHICH){if(SEG[k])await drive(pg,frames,k);else console.log('no seg',k);}}
 finally{console.log('errs',JSON.stringify(errs.slice(0,10)));await br.close();}}
// 介面（靜止）：結果頁（高速公路關，故意超速 3 秒）、關卡地圖點「京都」—— 用 cap14f.js ui 同樣的流程，只是尺寸 443×960 ×2
async function uiShots(){const {execFileSync}=require('child_process');
 const out=path.join(ROOT,'ui');fs.mkdirSync(out,{recursive:true});
 execFileSync(process.execPath,[path.join(__dirname,'cap14f.js'),'ui',LG,'map,result'],{stdio:'inherit',env:Object.assign({},process.env,{CAP_VW:'443',CAP_VH:'960',CAP_DPR:'2',CAP_OUT:out})});}
main();
