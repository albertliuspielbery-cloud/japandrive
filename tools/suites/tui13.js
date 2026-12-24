// [1.3-UI] 結果頁重點卡與跳轉、駕駛畫面配置（保存、重開保留、安全區、恢復預設、左手、靈敏度、大小）、關卡地圖（點選進關、鍵盤、列表切換）
// 用法：cd tools/work && flock /home/claude/wk/chromium.lock node ../suites/tui13.js     （TF=en_test.html 跑英文頁）
const {chromium}=require('playwright-core');const fs=require('fs');const env=require('../lib/env');
const TF=process.env.TF||'test.html',STUB=fs.readFileSync(__dirname+'/fxstub.js','utf8');
const SAFE=(l,r,t,b)=>`(()=>{const add=()=>{const s=document.createElement('style');s.textContent=':root{--sal:${l}px!important;--sar:${r}px!important;--sat:${t}px!important;--sab:${b}px!important}';(document.head||document.documentElement).appendChild(s);};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',add);else add();})()`;
const INIT="try{for(const k of['lpTip','lpHint','tabhint','rotHint','tut'])localStorage.setItem('snowdojo.'+k,'1');}catch(e){}";
const EN=/^en/.test(TF);const OKW=JSON.parse(fs.readFileSync(__dirname+'/l10n_ok.json','utf8')).sort((a,b)=>b.length-a.length);   // 英文裡刻意保留的日文詞
let pass=0,fail=0;const ok=(name,c,info)=>{if(c)pass++;else fail++;console.log((c?'PASS ':'FAIL ')+name+(info!==undefined?'  '+JSON.stringify(info):''));};
(async()=>{const br=await chromium.launch({executablePath:env.exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
 // 英文頁：新介面裡不能有中文（文字和 aria-label）
 const leak=async(pm,name,sel)=>{if(!EN)return;await pm.waitForTimeout(400);const o=await pm.evaluate(([sel,okw])=>{const H=/[\u3400-\u9fff]/;const strip=t=>{for(const w of okw)t=t.split(w).join('');return t;};const bad=t=>H.test(strip(t));const out=[];for(const r of document.querySelectorAll(sel)){const w=document.createTreeWalker(r,NodeFilter.SHOW_TEXT);let n;while((n=w.nextNode()))if(bad(n.nodeValue))out.push(n.nodeValue.trim());for(const e of[r,...r.querySelectorAll('*')]){const a=e.getAttribute('aria-label');if(a&&bad(a))out.push('@'+a);}}return out;},[sel,OKW]);ok('EN '+name+' 沒有中文',!o.length,o.slice(0,8));};
 // 重開 App：無頭瀏覽器開 file:// 偶爾重開後整個 localStorage 是空的（只剩 init script 的鍵，不是遊戲清的），遇到就把重開前的內容寫回再重開一次，並記下次數
 let wiped=0;const relaunch=async(pm,ready)=>{const snap=await pm.evaluate(()=>{const o={};for(const k of Object.keys(localStorage))o[k]=localStorage.getItem(k);return o;});
  for(let i=0;i<2;i++){await pm.reload({waitUntil:'domcontentloaded'});await pm.waitForFunction(ready,null,{timeout:240000});await pm.waitForTimeout(1200);
   const lost=await pm.evaluate(snap=>Object.keys(snap).some(k=>localStorage.getItem(k)==null),snap);if(!lost)return;wiped++;await pm.evaluate(snap=>{for(const k in snap)localStorage.setItem(k,snap[k]);},snap);}};
 const open=async(vw,vh,safe,ctx0)=>{const ctx=ctx0||await br.newContext({viewport:{width:vw,height:vh},isMobile:true,hasTouch:true});const pm=await ctx.newPage();pm.on('pageerror',e=>errs.push(vw+':'+e.message));
  await pm.addInitScript(STUB);await pm.addInitScript(INIT);await pm.addInitScript(SAFE(...safe));
  await pm.route('http://localhost/**',r=>{const f=require('path').join(env.WORK,decodeURIComponent(new URL(r.request().url()).pathname));if(!fs.existsSync(f)||fs.statSync(f).isDirectory())return r.fulfill({status:404,body:''});r.fulfill({path:f});});   // 用 http 開（不用 file://）：file:// 重開後存檔常常整份不見，跟遊戲無關
  await pm.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(env.three,'utf8'),contentType:'application/javascript'}));await pm.route('https://fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));
  await pm.goto('http://localhost/'+TF,{timeout:240000,waitUntil:'domcontentloaded'});await pm.waitForFunction(()=>window.__dojo&&window.__dojo.u13Map&&window.__dojo.gameSettingsOpen,null,{timeout:240000});await pm.waitForTimeout(1200);
  await pm.evaluate(()=>{const D=window.__dojo;D.QL.sample=()=>{};});return[ctx,pm];};
 // ---------- A 結果頁（直拿） ----------
 {const[ctx,pm]=await open(390,844,[0,0,47,34]);
  await pm.evaluate(()=>{const D=window.__dojo;D.manual=true;D.startLevel(D.LEVELS.findIndex(l=>l.key==='abs'));let t=0,trig=null;
   while(D.state()==='run'&&t<70){const p=D.coachPolicy();if(trig==null&&p.brk>0.2)trig=t;if(trig==null||t<trig+1.6){p.brk=0;}else if(t>trig+2.3&&t<trig+2.7){p.brk=0;}else{p.brk=1;p.thr=0;}D.runFrame(1/60,p);t+=1/60;}});
  await pm.waitForFunction(()=>!document.getElementById('result').hidden,null,{timeout:20000}).catch(()=>{});await pm.waitForTimeout(1200);
  const r=await pm.evaluate(()=>{const D=window.__dojo;
   const R=document.getElementById('result'),vis=e=>!!e&&e.getBoundingClientRect().height>0&&getComputedStyle(e).display!=='none';
   const key=R.querySelector('.u13-key');const M=window.__v23mistakes.slice();const m=D.U13.m;
   return{state:D.state(),grade:D.lastResult().grade,key:!!key,good:key&&key.classList.contains('good'),fold:R.classList.contains('u13-fold'),h3:key&&key.querySelector('h3').textContent,
    stats:vis(document.getElementById('rsStats')),map:vis(R.querySelector('.v23-mapbox')),lines:vis(document.getElementById('rsLines')),bar:vis(document.getElementById('rsRetry')),more:document.getElementById('u13More').getAttribute('aria-expanded'),
    thumb:!!document.getElementById('u13Thumb'),go:!!document.getElementById('u13Go'),mt:m&&m.t,mk:m&&m.kind,maxSev:Math.max(0,...M.map(x=>x.sev||0)),mSev:m&&m.sev,
    keyTop:key&&Math.round(key.getBoundingClientRect().top),goBottom:Math.round(document.getElementById('u13Go').getBoundingClientRect().bottom),barTop:Math.round(document.getElementById('rsRetry').getBoundingClientRect().top)};});
  ok('A1 撞鹿後結果頁有重點卡（紅框）',r.state==='result'&&r.key&&!r.good,r);
  await leak(pm,'結果頁重點卡','#result .u13-key,#u13More');
  ok('A2 挑最嚴重的失誤',r.mSev===r.maxSev&&r.mk==='hit',{mk:r.mk,mSev:r.mSev,max:r.maxSev});
  ok('A3 其他資訊預設收起（數據、路線回顧、講評看不到，底部按鈕在）',r.fold&&!r.stats&&!r.map&&!r.lines&&r.bar&&r.more==='false');
  ok('A4 縮圖和主按鈕在第一屏',r.thumb&&r.go&&r.goBottom<=r.barTop,{goBottom:r.goBottom,barTop:r.barTop});
  const r2=await pm.evaluate(()=>{const b=document.getElementById('u13More');b.click();const vis=e=>!!e&&getComputedStyle(e).display!=='none'&&e.getBoundingClientRect().height>0;const o={exp:b.getAttribute('aria-expanded'),stats:vis(document.getElementById('rsStats')),lines:vis(document.getElementById('rsLines'))};b.click();o.back=document.getElementById('result').classList.contains('u13-fold');return o;});
  ok('A5 點「其他資訊」展開／再點收起',r2.exp==='true'&&r2.stats&&r2.lines&&r2.back,r2);
  const r3=await pm.evaluate(()=>{const D=window.__dojo,GR=D.GR,m=D.U13.m;document.getElementById('u13Thumb').click();const B=GR.buf;const want=Math.max(B[0].t,m.t-2);
   const o={on:GR.on,state:D.state(),t:+GR.t.toFixed(3),want:+want.toFixed(3),rate:GR.rate,mt:m.t,repVisible:!document.getElementById('gmRep').hidden};D.gameRepClose();o.back=D.state();o.resVis=!document.getElementById('result').hidden;
   document.getElementById('u13Go').click();o.goT=+GR.t.toFixed(3);o.goOn=GR.on;D.gameRepClose();return o;});
  ok('A6 點縮圖跳到重播出事前 2 秒（慢動作）',r3.on&&r3.state==='replay'&&Math.abs(r3.t-r3.want)<0.02&&r3.rate===0.5&&r3.repVisible,r3);
  ok('A7 關閉重播回結果頁；紅鈕也跳到同一時間',r3.back==='result'&&r3.resVis&&r3.goOn&&Math.abs(r3.goT-r3.want)<0.02,r3);
  // 沒有失誤：綠框
  const r4=await pm.evaluate(()=>{const D=window.__dojo;D.manual=true;D.startLevel(D.LEVELS.findIndex(l=>l.key==='abs'));let t=0;while(D.state()==='run'&&t<70){D.runFrame(1/60,D.coachPolicy());t+=1/60;}
   const key=document.querySelector('#result .u13-key');return{grade:D.lastResult().grade,n:window.__v23mistakes.length,good:key&&key.classList.contains('good'),txt:key&&key.textContent.slice(0,160)};});
  ok('A8 沒有失誤時換成綠框「做得好／離滿分差什麼」',r4.good&&/做得好|What went well/.test(r4.txt)&&/離滿分|full marks/.test(r4.txt),r4);
  // 縮圖：排一張，等下一次畫到螢幕後從畫布縮圖
  const r5=await pm.evaluate(()=>new Promise(res=>{const D=window.__dojo;D.U13.cap=[];D.u13CapReq(3);let n=0;const f=()=>{if(D.U13.cap.length||++n>90)res({n:D.U13.cap.length,len:D.U13.cap[0]&&D.U13.cap[0].url.length,pend:D.U13.capPend});else requestAnimationFrame(f);};requestAnimationFrame(f);}));
  ok('A9 出事那一刻會從畫布縮一張圖',r5.n===1&&r5.len>3000&&r5.pend===false,r5);
  await ctx.close();}
 // ---------- B 駕駛畫面配置（橫拿，有瀏海） ----------
 {const ctx=await br.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true});let[,pm]=await open(844,390,[47,47,0,21],ctx);
  const st=async()=>pm.evaluate(()=>{const D=window.__dojo;D.manual=true;D.startLevel(D.LEVELS.findIndex(l=>l.key==='karuizawa'));D.hud&&D.hud();D.u13HudApply();
   const rc=s=>{const e=document.querySelector(s);const r=e.getBoundingClientRect();return{l:Math.round(r.left),r:Math.round(r.right),t:Math.round(r.top),b:Math.round(r.bottom),w:Math.round(r.width),cx:Math.round(r.left+r.width/2),tf:e.style.transform};};
   const B=D.u13Base();return{wh:rc('#wheelpad'),pd:rc('#touch .pedalpad'),gr:rc('#m9gear'),gas:rc('#pGas'),brk:rc('#pBrk'),base:{whcx:Math.round(B.wh.x+B.wh.w/2),whw:Math.round(B.wh.w)},W:innerWidth,H:innerHeight,set:JSON.stringify(D.settings.hud13||null),lh:D.settings.hudLH,sens:D.settings.steerSens,keys:Object.keys(localStorage).join(','),raw:(localStorage.getItem('snowdojo.settings')||'').slice(0,80)};});
  const toMenu=()=>pm.evaluate(()=>{const D=window.__dojo;D.openMenu();});
  const r0=await st();await toMenu();
  // 從設定打開
  const e0=await pm.evaluate(()=>{const D=window.__dojo;D.gameSettingsOpen('ctrl');const row=document.getElementById('u13HudRow');const o={row:!!row&&row.getBoundingClientRect().height>0,sensHidden:getComputedStyle(document.querySelector('#gmSettings [data-gkey="steerSens"]')).display==='none'};row.click();
   const ed=document.getElementById('u13Ed');o.ed=!!ed&&!ed.hidden;o.items=ed.querySelectorAll('.u13-it').length;o.setHidden=document.getElementById('gmSettings').hidden;o.role=ed.getAttribute('role');return o;});
  await leak(pm,'配置畫面','#u13Ed');
  ok('B1 設定 → 操作有「駕駛畫面配置」，點了打開配置畫面（3 個按鈕可拖）',e0.row&&e0.ed&&e0.items===3&&e0.setHidden&&e0.role==='dialog',e0);
  // 拖曳方向盤：往右 80、往上 40
  const w0=await pm.evaluate(()=>{const r=document.querySelector('#u13Ed .u13-it.wh').getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2};});
  await pm.mouse.move(w0.x,w0.y);await pm.mouse.down();await pm.mouse.move(w0.x+40,w0.y-20,{steps:4});await pm.mouse.move(w0.x+80,w0.y-40,{steps:4});await pm.mouse.up();
  const e1=await pm.evaluate(()=>{const D=window.__dojo;const r=document.querySelector('#u13Ed .u13-it.wh').getBoundingClientRect();document.querySelector('#u13Ed .u13-bg').click();document.querySelector('#u13Ed .u13-bg').click();
   const o={cx:Math.round(r.left+r.width/2),sz:document.querySelector('#u13Ed .u13-sz').textContent};document.getElementById('u13EdOK').click();o.closed=document.getElementById('u13Ed').hidden;o.setBack=!document.getElementById('gmSettings').hidden;
   o.stored=JSON.parse(localStorage.getItem('snowdojo.settings')).hud13;D.gameSettingsClose();return o;});
  ok('B2 拖曳＋放大後按「完成」存進 settings（localStorage）',e1.closed&&e1.setBack&&e1.stored&&e1.stored.l.wh.x>0.05&&e1.stored.l.wh.y<-0.05&&Math.abs(e1.stored.l.wh.s-1.1)<0.001&&e1.sz==='110%',e1);
  await leak(pm,'設定入口','#u13HudRow');
  const r1=await st();
  ok('B3 開車時方向盤真的移動、變大',r1.wh.cx-r0.wh.cx>=60&&Math.abs(r1.wh.w-r0.wh.w*1.1)<=2&&r1.wh.tf.includes('scale'),{before:r0.wh,after:r1.wh});
  // 重開 App
  await relaunch(pm,()=>window.__dojo&&window.__dojo.u13HudApply);await pm.evaluate(()=>{window.__dojo.QL.sample=()=>{};});
  const r2=await st();ok('B4 重開 App 後配置還在',r2.set&&r2.set!=='null'&&JSON.parse(r2.set).l.wh.x>0.05&&Math.abs(r2.wh.cx-r1.wh.cx)<=2&&Math.abs(r2.wh.w-r1.wh.w)<=2,{set:r2.set,wh:r2.wh,keys:r2.keys,raw:r2.raw});
  // 安全區：拖到最左下角
  await toMenu();await pm.evaluate(()=>window.__dojo.u13EdOpen());
  const w1=await pm.evaluate(()=>{const r=document.querySelector('#u13Ed .u13-it.wh').getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2};});
  await pm.mouse.move(w1.x,w1.y);await pm.mouse.down();await pm.mouse.move(w1.x-200,w1.y+150,{steps:6});await pm.mouse.move(w1.x-600,w1.y+400,{steps:6});await pm.mouse.up();
  const p1=await pm.evaluate(()=>{const r=document.querySelector('#u13Ed .u13-it.pd').getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2};});
  await pm.mouse.move(p1.x,p1.y);await pm.mouse.down();await pm.mouse.move(p1.x+300,p1.y+300,{steps:6});await pm.mouse.up();
  await pm.evaluate(()=>document.getElementById('u13EdOK').click());
  const r3=await st();const S={l:47,r:844-47,b:390-21};
  ok('B5 拖到角落也會留在安全區內（避開瀏海、Home 條）',r3.wh.l>=S.l-1&&r3.wh.b<=S.b+1&&r3.pd.r<=S.r+1&&r3.pd.b<=S.b+1,{wh:r3.wh,pd:r3.pd,S});
  // 恢復預設
  await toMenu();const e3=await pm.evaluate(()=>{const D=window.__dojo;D.u13EdOpen();document.getElementById('u13EdReset').click();const o={pre:document.querySelector('#u13Ed .u13-pre [data-p="std"]').getAttribute('aria-pressed')};document.getElementById('u13EdOK').click();return o;});
  const r4=await st();ok('B6 恢復預設：位置、大小、左手、靈敏度回原樣',e3.pre==='true'&&r4.wh.tf===''&&r4.pd.tf===''&&Math.abs(r4.wh.cx-r0.wh.cx)<=1&&r4.lh==='off'&&r4.sens===1,{wh:r4.wh,lh:r4.lh,sens:r4.sens});
  // 左手模式
  await toMenu();const e4=await pm.evaluate(()=>{const D=window.__dojo;D.u13EdOpen();const sw=document.getElementById('u13Lh');sw.click();const o={aria:sw.getAttribute('aria-checked')};const r=document.querySelector('#u13Ed .u13-it.wh').getBoundingClientRect();o.prevRight=r.left>innerWidth/2;document.getElementById('u13EdOK').click();return o;});
  const r5=await st();
  ok('B7 左手模式：方向盤到右邊、踏板到左邊（油門在外側）',e4.aria==='true'&&e4.prevRight&&r5.wh.cx>r5.W/2&&r5.pd.cx<r5.W/2&&r5.gas.l<r5.brk.l&&r5.lh==='on'&&r5.wh.r<=r5.W-47+1&&r5.pd.l>=47-1,{wh:r5.wh,pd:r5.pd,gasL:r5.gas.l,brkL:r5.brk.l});
  // 靈敏度
  await toMenu();await pm.evaluate(()=>{const D=window.__dojo;D.u13EdOpen();const i=document.getElementById('u13Sens');i.value='1.4';i.dispatchEvent(new Event('input'));document.getElementById('u13EdOK').click();});
  const r6=await pm.evaluate(()=>{const D=window.__dojo;D.manual=true;D.startLevel(1);D.touch.steerOn=true;D.touch.steer=0.4;const s=D.readInput().steer;D.touch.steerOn=false;D.touch.steer=0;return{sens:D.settings.steerSens,steer:+s.toFixed(3),row:document.querySelector('#u13HudRow em').textContent};});
  ok('B8 方向盤靈敏度真的套用到輸入（0.4 × 1.4 = 0.56）',r6.sens===1.4&&Math.abs(Math.abs(r6.steer)-0.56)<0.01,r6);
  // 取消不存
  await toMenu();const r7=await pm.evaluate(()=>{const D=window.__dojo;D.u13EdOpen();document.getElementById('u13Lh').click();document.getElementById('u13EdX').click();return{lh:D.settings.hudLH,closed:document.getElementById('u13Ed').hidden};});
  ok('B9 按「取消」不會存',r7.lh==='on'&&r7.closed,r7);
  // 直拿各存一套：換直拿後是預設位置
  await pm.setViewportSize({width:390,height:844});await pm.waitForTimeout(400);
  const r8=await pm.evaluate(()=>{const D=window.__dojo;const L=D.u13Lay('p');return{def:['wh','pd','gr'].every(k=>!L[k].x&&!L[k].y&&L[k].s===1),l:JSON.stringify(D.settings.hud13.l.wh)};});
  ok('B10 直拿、橫拿各存一套',r8.def,r8);
  await pm.evaluate(()=>{const D=window.__dojo;D.u13EdOpen();document.getElementById('u13EdReset').click();document.getElementById('u13EdOK').click();});
  await ctx.close();}
 // ---------- C 關卡地圖（直拿） ----------
 {const[ctx,pm]=await open(390,844,[0,0,47,34]);
  const c1=await pm.evaluate(()=>{const D=window.__dojo;D.openMenu();D.gameMenuTab('levels');const P=document.getElementById('gmPane_levels');const pins=[...document.querySelectorAll('#u13Map .u13-pin')];
   const keys=[].concat(...D.U13_REG.map(r=>D.u13RegKeys(r))).filter(k=>k!=='warm');
   return{map:P.classList.contains('u13-mapmode'),pins:pins.length,labels:pins.map(p=>p.getAttribute('aria-label')),listHidden:getComputedStyle(document.getElementById('levels').closest('section')||document.getElementById('levels')).display==='none',
    all:D.LEVELS.every(l=>keys.includes(l.key)),dup:keys.length!==new Set(keys).size,next:!!document.getElementById('u13Next'),svg:!!document.querySelector('#u13Map svg path'),img:document.querySelectorAll('#u13Map img').length,
    pinMin:Math.min(...pins.map(p=>p.querySelector('.c').getBoundingClientRect().width)),tyo:D.u13RegKeys(D.U13_REG.find(r=>r.k==='tyo')),
    // [1.3-MERGE] 富士山路線：自己一個地區（不在北海道），圖釘和名字不和其他圖釘疊在一起
    fuji:D.u13RegKeys(D.U13_REG.find(r=>r.k==='fuji')||{keys:[]}),hokFuji:D.u13RegKeys(D.U13_REG.find(r=>r.k==='hok')).includes('fuji'),
    overlap:(()=>{const R=[];for(const p of pins)for(const s of['.c','.n']){const r=p.querySelector(s).getBoundingClientRect();R.push([p.dataset.r+s,r]);}const o=[];
     for(let i=0;i<R.length;i++)for(let j=i+1;j<R.length;j++){const[a,x]=R[i],[b,y]=R[j];if(a.split('.')[0]===b.split('.')[0])continue;if(x.left<y.right-1&&y.left<x.right-1&&x.top<y.bottom-1&&y.top<x.bottom-1)o.push(a+'×'+b);}return o;})()};});
  await leak(pm,'關卡地圖','#u13Map,.u13-vt');
  ok('C1 關卡頁預設顯示地圖（程式畫的 SVG、沒有圖片）',c1.map&&c1.listHidden&&c1.svg&&c1.img===0,c1);
  // [1.5-NIKKO] 圖釘 8 → 9（加日光）；[1.6-HAKONE] 9 → 10（加箱根）
  ok('C2 每一關都在某個地區、不重複；圖釘至少 44 px、有 aria-label',c1.all&&!c1.dup&&c1.pins===11&&c1.pinMin>=43.5&&c1.labels.every(l=>l&&l.length>4),{pins:c1.pins,pinMin:c1.pinMin,labels:c1.labels});
  ok('C2b 富士山自己一個圖釘（不在北海道），圖釘和名字都沒疊到別的圖釘',c1.fuji.length===1&&c1.fuji[0]==='fuji'&&!c1.hokFuji&&!c1.overlap.length,{fuji:c1.fuji,overlap:c1.overlap});
  ok('C3 東京・出發前：暖身＋基礎＋1.7 新玩法＋題庫',c1.tyo.join()==='warm,rules,hwy,city,park,rain,school17,jnav17,right18,rent17,ferry17,icmiss17,judge3,kyt17,judge2,judge',c1.tyo);
  // 假裝玩過幾關：開過亮、拿 A 有標記
  const c2=await pm.evaluate(()=>{const D=window.__dojo,b=D.best();b.sapporo='A';b.abs='B';b.karuizawa='C';D.gameMenuTab('home');D.gameMenuTab('levels');const pin=k=>document.querySelector('#u13Map .u13-pin[data-r="'+k+'"]');
   return{hokLit:pin('hok').classList.contains('lit')||pin('hok').classList.contains('next'),hokA:(pin('hok').querySelector('.a')||{}).textContent,nagLit:pin('nag').classList.contains('lit'),nagA:!!pin('nag').querySelector('.a'),gifuLit:pin('gifu').classList.contains('lit'),label:pin('hok').getAttribute('aria-label')};});
  ok('C4 開過的地區亮起、拿 A 有標記',c2.hokLit&&/A/.test(c2.hokA||'')&&c2.nagLit&&!c2.nagA&&!c2.gifuLit,c2);
  // 鍵盤：Tab 到北海道圖釘按 Enter → 清單，Esc 關
  await pm.evaluate(()=>document.querySelector('#u13Map .u13-pin[data-r="hok"]').focus());await pm.keyboard.press('Enter');await pm.waitForTimeout(200);
  const c3=await pm.evaluate(()=>{const sh=document.getElementById('u13Sheet');const rows=[...sh.querySelectorAll('.u13-lv')];return{open:!sh.hidden,rows:rows.length,keys:rows.map(r=>r.dataset.k),focus:document.activeElement&&document.activeElement.className,exp:document.querySelector('#u13Map .u13-pin[data-r="hok"]').getAttribute('aria-expanded')};});
  await leak(pm,'地區清單','#u13Sheet');
  ok('C5 鍵盤按 Enter 打開北海道清單（焦點移到第一關）',c3.open&&c3.rows===15/* [1.8-NIS] 14 → 15（加二世谷） */&&/u13-lv/.test(c3.focus||'')&&c3.exp==='true',c3);
  await pm.keyboard.press('Escape');await pm.waitForTimeout(100);
  const c4=await pm.evaluate(()=>({closed:document.getElementById('u13Sheet').hidden,focus:document.activeElement&&document.activeElement.dataset.r}));
  ok('C6 Esc 關閉清單，焦點回到圖釘',c4.closed&&c4.focus==='hok',c4);
  // 點地點進關
  const c5=await pm.evaluate(()=>{const D=window.__dojo;document.querySelector('#u13Map .u13-pin[data-r="hok"]').click();const b=document.querySelector('#u13Sheet .u13-lv[data-k="abs"]');b.click();return{state:D.state(),brief:!document.getElementById('brief').hidden,title:(document.querySelector('#brief .title,#brief h2')||{}).textContent};});
  ok('C7 點地圖上的地點 → 清單 → 進關（簡報頁）',c5.state==='brief'&&c5.brief&&/ABS/.test(c5.title||''),c5);
  // 切成列表，重開後記得
  const c6=await pm.evaluate(()=>{const D=window.__dojo;D.openMenu();D.gameMenuTab('levels');document.querySelector('.u13-vt [data-v="list"]').click();const P=document.getElementById('gmPane_levels');
   return{map:P.classList.contains('u13-mapmode'),list:getComputedStyle(document.getElementById('levels')).display!=='none'&&document.getElementById('levels').getBoundingClientRect().height>0,mapHidden:getComputedStyle(document.getElementById('u13Map')).display==='none',ls:localStorage.getItem('snowdojo.lvview'),set:D.settings.lvview};});
  ok('C8 切換成列表',!c6.map&&c6.list&&c6.mapHidden&&c6.set==='list',c6);
  await relaunch(pm,()=>window.__dojo&&window.__dojo.u13Map);
  const c7=await pm.evaluate(()=>{const D=window.__dojo;const ls0=localStorage.getItem('snowdojo.lvview')+'/'+D.settings.lvview+'/'+Object.keys(localStorage).join(',');D.openMenu();D.gameMenuTab('levels');const P=document.getElementById('gmPane_levels');const o={ls0,map:P.classList.contains('u13-mapmode')};document.querySelector('.u13-vt [data-v="map"]').click();o.back=P.classList.contains('u13-mapmode');return o;});
  ok('C9 重開後記得列表；可以切回地圖',!c7.map&&c7.back,c7);
  // 橫拿：地圖和清單並排
  await pm.setViewportSize({width:844,height:390});await pm.waitForTimeout(500);
  const c8=await pm.evaluate(()=>{const D=window.__dojo;D.gameMenuTab('levels');document.querySelector('#u13Map .u13-pin[data-r="hok"]').click();const a=document.querySelector('#u13Map .u13-stage').getBoundingClientRect(),b=document.getElementById('u13Sheet').getBoundingClientRect();return{side:b.left>=a.right-2,stageH:Math.round(a.height),W:innerWidth};});
  ok('C10 橫拿時地圖和清單左右並排',c8.side&&c8.stageH>150,c8);
  await ctx.close();}
 ok('沒有頁面錯誤',!errs.length,errs.slice(0,5));
 if(wiped)console.log('NOTE 重開後 localStorage 被無頭瀏覽器清空 '+wiped+' 次（已寫回再重開）');
 console.log('SUMMARY tui13 '+pass+'/'+(pass+fail)+(fail?' FAIL':' PASS'));await br.close();})();
