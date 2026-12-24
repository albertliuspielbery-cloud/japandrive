// 英文全關卡掃描：App 模式（已購買），每一關「說明頁 → 教練自動駕駛到結果頁」，再故意失敗一次看失敗結果頁；題庫逐題作答。
// 收集過程中 DOM 出現過的所有中文（文字節點、aria-label／title／placeholder；含 HUD、教練提示、結果頁），排除刻意保留的日文。
// 用法：TF=en_appT.html node tl10n_full.js [outdir] [402x874]   （KEYS=a,b 只跑幾關）
const {chromium}=require('playwright-core');const fs=require('fs');
const exe=require('../lib/env').exe;
const TF=process.env.TF||'en_appT.html';const out=process.argv[2]||'l10n3/full';const[vw,vh]=(process.argv[3]||'402x874').split('x').map(Number);fs.mkdirSync(out,{recursive:true});
const CAP=fs.readFileSync(require('../lib/env').tapp,'utf8').match(/const CAP=`([\s\S]*?)`;/)[1];
const SET=JSON.stringify({agreed:'2026-10-21.1',region:'tw',holdPref:vw>vh?'landscape':'portrait',season:'winter',tires:'stud'});
// 收集器：在 i18n 的觀察者之後註冊，所以讀到的是翻譯完的結果
const REC=`(()=>{const HAN=/[\\u3400-\\u9fff]/;const J=s=>s.replace(/[「『]?[\\u3400-\\u9fff\\u3040-\\u30ffー々〆・]+[」』]?\\s*\\([^)]*\\)/g,'').replace(/\\S*[\\u3040-\\u30ff]\\S*/g,'').replace(/\\([^)]*[\\u3400-\\u9fff][^)]*\\)/g,'').replace(/「[\\u3400-\\u9fff]{1,3}」/g,'');
 const R=window.__l10nRec={map:new Map(),where:'boot'};const add=(s,kind)=>{s=String(s||'').trim();if(!s||!HAN.test(s)||!HAN.test(J(s)))return;const k=s.slice(0,160);const o=R.map.get(k)||{n:0,where:new Set(),kind};o.n++;o.where.add(R.where);R.map.set(k,o);};
 const skip=n=>{const p=n.nodeType===1?n:n.parentElement;return !p||!p.isConnected||p.closest('script,style,[data-noi18n],svg,canvas,noscript');};
 const scanEl=el=>{if(!el||el.nodeType!==1||skip(el))return;for(const a of['aria-label','title','placeholder','alt'])if(el.hasAttribute(a))add(el.getAttribute(a),'attr');const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let n;while((n=w.nextNode()))if(!skip(n))add(n.nodeValue,'text');for(const c of el.querySelectorAll('[aria-label],[title],[placeholder]'))if(!skip(c))for(const a of['aria-label','title','placeholder'])if(c.hasAttribute(a))add(c.getAttribute(a),'attr');};
 const start=()=>{const mo=new MutationObserver(rs=>{for(const r of rs){if(r.type==='characterData'){if(!skip(r.target))add(r.target.nodeValue,'text');}else if(r.type==='attributes'){if(!skip(r.target))add(r.target.getAttribute(r.attributeName),'attr');}else for(const n of r.addedNodes){if(n.nodeType===3){if(!skip(n))add(n.nodeValue,'text');}else scanEl(n);}}});
  mo.observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['aria-label','title','placeholder','alt']});R.scan=()=>scanEl(document.body);};
 const wait=()=>{if(window.__bootOK)start();else setTimeout(wait,50);};wait();})();`;
const KEYS=process.env.KEYS?process.env.KEYS.split(','):null;
(async()=>{const br=await chromium.launch({executablePath:exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
const ctx=await br.newContext({viewport:{width:vw,height:vh},deviceScaleFactor:1,isMobile:true,hasTouch:true,locale:'en-US'});const pg=await ctx.newPage();pg.on('pageerror',e=>errs.push(e.message));
await pg.addInitScript(`(()=>{if(sessionStorage.getItem('__seed'))return;sessionStorage.setItem('__seed','1');localStorage.clear();localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');})();`);
await pg.addInitScript(CAP+';window.__IAP_TEST_UNLOCK=1;');await pg.addInitScript(REC);
await pg.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(require('../lib/env').three,'utf8'),contentType:'application/javascript'}));await pg.route('https://fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));
await pg.goto('file://'+process.cwd()+'/'+TF,{timeout:240000,waitUntil:'domcontentloaded'});await pg.waitForFunction(()=>window.__bootOK&&window.__dojo&&window.__dojo.gameMenuTab&&window.__l10nRec&&window.__l10nRec.scan,null,{timeout:240000});await pg.waitForTimeout(800);
const ev=(code)=>pg.evaluate(new Function('return (async()=>{const D=window.__dojo,$=id=>document.getElementById(id),idx=k=>D.LEVELS.findIndex(l=>l.key===k),w=t=>new Promise(r=>setTimeout(r,t)),R=window.__l10nRec;'+code+'})()'));
const keys=KEYS||await ev(`return D.LEVELS.map(l=>l.key)`);const log=[];
const runs=[];for(const k of keys){runs.push([k,'winter']);if(k==='endless')runs.push([k,'other']);}
for(const[k,sea]of runs){const t0=Date.now();try{
 const r=await ev(`R.where='${k}${sea==='other'?'(summer)':''}';D.manual=false;if(D.g19SeasonSet)D.g19SeasonSet('${sea}');D.openMenu();await w(150);const i=idx('${k}');const lv=D.LEVELS[i];D.openBrief(i);await w(500);R.scan();
  if(lv.quiz){$('brGo').click();await w(400);let q=0;while(q<40&&$('gmQuiz')&&!$('gmQuiz').hidden){const o=document.querySelector('#gqOpts button:not([disabled])');if(o)o.click();await w(120);R.scan();const nx=$('gqNext');if(nx&&!nx.hidden)nx.click();else break;await w(120);q++;}R.scan();await w(300);R.scan();return{quiz:true,q,state:D.state()};}
  D.manual=true;D.startLevel(i);let n=0;const LIM=60*(lv.endless?70:lv.pad?60:'${k}'==='free'?90:700);
  while(D.state()==='run'&&n<LIM){const L=D.L&&D.L();const g=L&&L._st&&L._st.g;if(g&&g.fuel&&g.fuel.open&&D.g19FuelPick)D.g19FuelPick(0);const pol=(lv.pad&&D.padCoachPolicy)?D.padCoachPolicy():D.coachPolicy();D.runFrame(1/60,pol);n++;if(n%600===0){D.hud&&D.hud();D.updateHud&&D.updateHud();await w(0);R.scan();}}
  if(D.state()==='run'){D.pause();await w(200);R.scan();const pe=$('psEnd');if(pe&&!pe.hidden)pe.click();else if(lv.pad&&D.padFinish)D.padFinish();else if(D.endlessFinish)D.endlessFinish();}
  await w(900);R.scan();const res=D.lastResult()||{};
  // 沒拿 A 時「想拿 A：」接的是目標去掉第一句的後半：拿 A 的這一輪不會出現，直接放上去掃
  {const h=(lv.goal||'').replace(/^.*?。/,''),td=$('rsTodo');if(h&&td&&D.state()==='result'){td.textContent='想拿 A：'+h;await w(120);R.scan();}}
  // 失敗一次：油門全開＋打方向
  let fail=null;if(!lv.endless&&!lv.pad&&'${k}'!=='free'){D.startLevel(i);if(D.CRX)D.CRX.mute=1e9;/* v24.2 起卡住會先跳提示卡（英文卡片由 tcrash 檢查），這裡關掉，讓失敗路徑跑到結算、掃失敗講評 */let m=0;while(D.state()==='run'&&m<60*90){D.runFrame(1/60,{thr:1,brk:0,steer:m>120?0.8:0});m++;if(m%600===0){await w(0);R.scan();}}await w(900);R.scan();fail=(D.lastResult()||{}).grade;}
  D.manual=false;return{state:D.state(),grade:res.grade,sec:(n/60)|0,fail};`);
 log.push(k+' '+sea+' '+JSON.stringify(r)+' '+Math.round((Date.now()-t0)/1000)+'s');console.log(log[log.length-1]);
}catch(e){log.push(k+' EXC '+e.message.slice(0,200));console.log(log[log.length-1]);}}
// 其他頁：設定、關於、隱私、授權、大補帖、號誌、證書、解鎖頁、行前清單
await ev(`for(const[nm,f]of[['settings',()=>D.gameSettingsOpen()],['about',()=>{D.gameSettingsClose();D.gameAboutOpen();}],['privacy',()=>{D.gameAboutClose();D.gameDocOpen('gmPrivacy');}],['license',()=>{D.gameDocClose();D.gameDocOpen('gmLicense');}],['book',()=>{D.gameDocClose();D.gameBookOpen();}],['signs',()=>{document.getElementById('gmBookX').click();D.gameSignsOpen();}],['check',()=>{document.getElementById('gmSignsX').click();D.openMenu();D.gameMenuTab('check');}],['guide',()=>D.gameMenuTab('guide')],['levels',()=>D.gameMenuTab('levels')],['home',()=>D.gameMenuTab('home')]]){R.where=nm;try{f();}catch(e){}await w(400);R.scan();}`);
const left=await pg.evaluate(()=>[...window.__l10nRec.map].map(([k,o])=>[k,o.n,o.kind,[...o.where].join(',')]));
// 字典英文裡本來就保留的日文詞（矢羽根、若葉、原付…）不算漏翻
/* l10n_ok.json＝v24 翻譯檔（strings/*.json）英文欄裡保留的日文詞，由舊版 strings 資料夾抽出 */const OK=new Set(JSON.parse(fs.readFileSync(__dirname+'/l10n_ok.json','utf8')));
const bad=s=>(s.match(/[\u3400-\u9fff\u3040-\u30ffー々・]+/g)||[]).some(r=>/[\u3400-\u9fff]/.test(r)&&!OK.has(r)&&![...OK].some(o=>o.includes(r)&&/[\u3040-\u30ff]/.test(o)));
// 白名單（只有這兩句，要一字不差）：「跟著日文導航開」這一關教玩家聽懂日文導航，英文句子裡刻意引用導航唸的日文原句（「左方向」…），翻掉就沒得教。句子改了就會再變紅，要重新看過。
const NAV_JA=new Set(['The satnav only speaks Japanese: understand “左方向”, “道なり”, “2つ目の信号”, “右側の車線” and “斜め左”, and follow them. Take a wrong turn and it re-routes (リルート).',
 'Listen for the direction first: “左方向” left, “右方向” right, “斜め左” bear left at a Y-junction.']);
const zhMode=await pg.evaluate(()=>!window.__dojo.I18N.on);const keep=zhMode?[]:left.filter(x=>!NAV_JA.has(x[0])&&bad(x[0]));left.length=0;left.push(...keep);if(zhMode)console.log('（中文模式：只檢查每一關都跑得完、沒有錯誤）');
fs.writeFileSync(out+'/leftovers.txt',left.map(x=>x.join('\t')).join('\n'));fs.writeFileSync(out+'/runs.txt',log.join('\n'));
const miss=await pg.evaluate(()=>window.__dojo.i18nMissing?window.__dojo.i18nMissing():[]);fs.writeFileSync(out+'/missing_lookups.txt',miss.join('\n'));
const ex=log.filter(l=>/ EXC /.test(l)).length;
console.log('SUMMARY leftovers',left.length,'runs',runs.length,'exceptions',ex,'pageerrors',errs.length);console.log('errs',JSON.stringify(errs.slice(0,5)));
process.exitCode=left.length||ex||errs.length?1:0;await br.close();})();
