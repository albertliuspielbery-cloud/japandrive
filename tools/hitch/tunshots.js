// [1.4.1-TUN] 出隧道白光：改前／改後同一組畫面（看起來要一樣）
// 用法（先 python3 app/mkapp.py）：flock /home/claude/wk/chromium.lock node tools/hitch/tunshots.js <tag> [輸出資料夾]
//   APP_HTML 指到 main 的打包＝改前（DOM 白光）；預設＝這個分支的打包（WebGL 白光）。HQ=on（預設；off／ultra）、LV=gifu、KMH=40
// 作法：虛擬時鐘（同 tools/shots/vid14.js）：每格物理跑 2×1/60 秒（自動駕駛）→ 遊戲自己的 frame()（v19Frame 的白光衰減用同一個時鐘）→ 截圖，
//   所以兩個版本同一格的白光不透明度完全一樣。每一格另外拍一張「藏起 HUD」的（只剩畫布＋白光層）拿來算像素差。
const {chromium}=require('playwright-core');const fs=require('fs'),path=require('path');
const env=require('../lib/env');
const TAG=process.argv[2]||'cur',OUT=path.resolve(process.argv[3]||path.join(env.WORK,'tun','shots',TAG));
const HQ=process.env.HQ||'on',LV=process.env.LV||'gifu',KMH=+process.env.KMH||40;
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:'off',car:'yaris',tod:'day',weather:'clear',haptics:'on'});
const SEED="window.__seed=s=>{Math.random=function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};window.__seed(777);";
const VCLOCK="(()=>{const RAF=window.requestAnimationFrame.bind(window),PN=performance.now.bind(performance),ST=window.setTimeout.bind(window),CT=window.clearTimeout.bind(window);"+
 "const V=window.__VT={on:false,t:0,q:[],tm:new Map(),id:1e7};"+
 "performance.now=()=>V.on?V.t:PN();window.requestAnimationFrame=cb=>{if(V.on){V.q.push(cb);return 1;}return RAF(t=>cb(V.on?V.t:t));};"+
 "window.setTimeout=function(fn,ms,...a){if(!V.on||typeof fn!=='function')return ST(fn,ms,...a);const id=++V.id;V.tm.set(id,{at:V.t+(+ms||0),fn,a});return id;};"+
 "window.clearTimeout=id=>{if(V.tm.has(id)){V.tm.delete(id);return;}CT(id);};"+
 "V.start=()=>{if(!V.on){V.t=PN();V.on=true;}};"+
 "V.pump=ms=>{V.t+=ms;for(let g=0;g<50;g++){let best=null;for(const[id,o]of V.tm)if(o.at<=V.t&&(!best||o.at<best[1].at))best=[id,o];if(!best)break;V.tm.delete(best[0]);try{best[1].fn(...best[1].a);}catch(e){}}"+
 "const q=V.q;V.q=[];for(const cb of q){try{cb(V.t);}catch(e){console.error('pump',e&&e.message);}}};})();";
// 要拍的格：白光開始那一格之後第幾格（每格 1/30 秒）；另外在白光前（鏡頭距出口 9.5 m，還在隧道裡）拍一張 fpre
const PICK=(process.env.PICK||'0,9,21').split(',').map(Number);
(async()=>{fs.mkdirSync(OUT,{recursive:true});
 const src=fs.readFileSync(env.app,'utf8'),HOOK='window.__dojo={';if(src.split(HOOK).length!==2)throw new Error('hook');
 const PAGE=path.join(path.dirname(env.app),'__tunshot.html');fs.writeFileSync(PAGE,src.replace(HOOK,'window.__ev=s=>eval(s);'+HOOK));
 const br=await chromium.launch({executablePath:env.exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--force-color-profile=srgb','--ignore-gpu-blocklist']});
 try{const ctx=await br.newContext({viewport:{width:430,height:932},deviceScaleFactor:2,isMobile:true,hasTouch:true,locale:'zh-TW'});const pg=await ctx.newPage();
  const errs=[];pg.on('pageerror',e=>errs.push(e.message));
  await pg.route('https://fonts.googleapis.com/**',r=>r.fulfill({contentType:'text/css',body:''}));await pg.route('https://fonts.gstatic.com/**',r=>r.abort());
  await pg.addInitScript(SEED+VCLOCK+`window.Capacitor=undefined;try{localStorage.setItem('snowdojo.consent','1');for(const k of['lpTip','lpHint','tabhint','rotHint','tut'])localStorage.setItem('snowdojo.'+k,'1');localStorage.setItem('snowdojo.qtip',JSON.stringify({go:1,first:1,n:9}));}catch(e){}if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});}`);
  await pg.goto('file://'+PAGE,{timeout:300000,waitUntil:'domcontentloaded'});await pg.waitForFunction(()=>window.__dojo&&window.__ev,null,{timeout:300000});await pg.waitForTimeout(800);
  const info=await pg.evaluate(async([HQ,LV,KMH])=>{const D=window.__dojo,E=window.__ev,RF=E('runFrame');E('hqSetLevel')(HQ);const st=E('settings');st.tod='day';st.weather='clear';E('setTimeOfDay')('day');D.manual=true;D.camHook=null;
   const raf=()=>new Promise(r=>requestAnimationFrame(r));const i=D.LEVELS.findIndex(l=>l.key===LV);
   E('openBrief')(i);const VIS2=E('VIS2');for(let k=0;k<200;k++){await raf();if(VIS2.warmFor===E('world')&&k>20)break;}
   window.__seed(4141);D.startLevel(i);try{E('cd=0');}catch(e){}const T=E('L').tunnel;
   E('placeSim')(T.s1-70,E('LANE'),0,KMH/3.6);E('cam').init=false;
   for(const e of document.querySelectorAll('.gm-tabhint'))e.remove();
   let hs=document.getElementById('__nocount');if(!hs){hs=document.createElement('style');hs.id='__nocount';document.head.appendChild(hs);}hs.textContent='#count{display:none!important}';
   window.__VT.start();const ap=E('autopilot');window.__step=()=>{for(let n=0;n<2;n++)if(D.state()==='run')RF(1/60,ap(KMH));try{D.hud();}catch(e){}window.__VT.pump(1000/30);
    return{cs:+(E('sim.s-(VIEW.cockpit?0:5.5)')-T.s1).toFixed(2),ad:+E('V19.adapt').toFixed(4),op:(document.getElementById('v19adapt')||E('V19_OV')).style.opacity,st:D.state()};};
   for(let n=0;n<20;n++)window.__step();
   return{T,hq:E('hqLevel()'),dom:!!document.getElementById('v19adapt'),tun:typeof E("typeof TUN!=='undefined'&&TUN")};},[HQ,LV,KMH]);
  console.log(TAG,'HQ',HQ,'info',JSON.stringify(info));
  // 一路開：鏡頭到出口前 9.5 m 拍一張（白光前，還在隧道裡）；白光開始那一格＝0，之後第 PICK 格各拍一張
  const shot=async(k,r,n)=>{await pg.screenshot({path:path.join(OUT,`f${k}.png`)});
   await pg.evaluate(()=>{let s=document.getElementById('__nohud');if(!s){s=document.createElement('style');s.id='__nohud';document.head.appendChild(s);}s.textContent='#app>*:not(#gl):not(#v19adapt){visibility:hidden!important}';});
   await pg.screenshot({path:path.join(OUT,`f${k}_nohud.png`)});
   await pg.evaluate(()=>{document.getElementById('__nohud').textContent='';});
   rec.push(Object.assign({k,frame:n},r));console.log(' 拍',k,JSON.stringify(r));};
  const rec=[];let f0=-1,pre=false;const after=PICK.filter(k=>k>=0),last=Math.max(...after);
  for(let n=0;n<600;n++){const r=await pg.evaluate(()=>window.__step());
   if(!pre&&r.cs>-9.5){pre=true;await shot('pre',r,n);}
   if(f0<0&&r.ad>0&&r.cs>-20)f0=n;
   if(f0>=0&&after.includes(n-f0))await shot(n-f0,r,n);
   if(f0>=0&&n-f0>=last)break;}
  if(f0<0)throw new Error('沒有白光');
  fs.writeFileSync(path.join(OUT,'info.json'),JSON.stringify({tag:TAG,app:env.app,hq:HQ,info,f0,rec,errs},null,1));
  if(errs.length)console.log('errs',errs.slice(0,3));
 }finally{await br.close();}})();
