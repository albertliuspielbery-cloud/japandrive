// v18：App 模式（__APP＋假 Capacitor）
const {chromium}=require('playwright-core');const fs=require('fs');
const exe=require('../lib/env').exe;
const route=async pg=>{await pg.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(require('../lib/env').three,'utf8'),contentType:'application/javascript'}));await pg.route('https://fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));};
const TF=process.env.TF||'test.html';const only=process.argv.slice(2);const want=n=>!only.length||only.includes(n);
const CAP=`window.__APP=1;window.__capLog=[];const L=s=>window.__capLog.push(s);const FSK='__fakefs';const fsGet=()=>{try{return JSON.parse(sessionStorage.getItem(FSK)||'{}')}catch(e){return{}}};const fsSet=o=>sessionStorage.setItem(FSK,JSON.stringify(o));
window.Capacitor={Plugins:{Haptics:{impact:o=>{L('impact:'+o.style);return Promise.resolve();},notification:o=>{L('notify:'+o.type);return Promise.resolve();}},
 Share:{share:o=>{L('share:'+JSON.stringify(o.files)+':'+o.title);return Promise.resolve({});}},
 Filesystem:{writeFile:o=>{const s=fsGet();s[o.directory+'/'+o.path]=o.data;fsSet(s);L('write:'+o.directory+'/'+o.path+':'+String(o.data).length);return Promise.resolve({uri:'file:///'+o.directory+'/'+o.path});},
  readFile:o=>{const s=fsGet(),k=o.directory+'/'+o.path;L('read:'+k);return k in s?Promise.resolve({data:s[k]}):Promise.reject(new Error('File does not exist'));}}}};
window.open=(u,t)=>{L('open:'+u+':'+t);return {};};`;
const SAFE=(l,r,t,b)=>`(()=>{const add=()=>{const s=document.createElement('style');s.textContent=':root{--sal:${l}px!important;--sar:${r}px!important;--sat:${t}px!important;--sab:${b}px!important}';(document.head||document.documentElement).appendChild(s);};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',add);else add();})()`;
(async()=>{const br=await chromium.launch({executablePath:exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});const errs=[];const R={};
const open=async(vw,vh,safe,extra,file)=>{const ctx=await br.newContext({viewport:{width:vw,height:vh},deviceScaleFactor:2,isMobile:true,hasTouch:true});const pm=await ctx.newPage();pm.on('pageerror',e=>errs.push(vw+':'+e.message));
 await pm.addInitScript(CAP+(extra||''));if(safe)await pm.addInitScript(SAFE(...safe));await route(pm);await pm.goto(require('../lib/env').http+process.cwd()+'/'+(file||TF),{timeout:240000,waitUntil:'domcontentloaded'});return[ctx,pm];};
const ready=pm=>pm.waitForFunction(()=>window.__dojo&&window.__dojo.GAPP!==undefined&&window.__bootOK,null,{timeout:240000});
// ---- 載入畫面、震動、證書、背景暫停、連結、文字
if(want('boot')){const[ctx,pm]=await open(390,844,[0,0,59,34]);await ready(pm);await pm.waitForTimeout(500);
 R.bootShown=await pm.evaluate(()=>{const css=!!document.getElementById('gmBootCss');const d=document.createElement('div');d.id='gmBoot';d.innerHTML='<h1>雪地駕駛道場</h1><div class="gm-bsub">星光工作室</div><div class="gm-bbar"><i style="width:55%"></i></div><div class="gm-bmsg">載入中…</div>';document.body.appendChild(d);return{cssKept:css,note:'（截圖用：把同一份啟動畫面標記放回來）'};});
 await pm.waitForTimeout(200);await pm.screenshot({path:'v18_boot_port.png'});await ctx.close();}
if(want('main')){const[ctx,pm]=await open(844,390,[47,47,0,21]);
 await ready(pm);await pm.waitForTimeout(1200);R.bootAfterFirstFrame=await pm.evaluate(()=>({bootOK:window.__bootOK,loaderGone:!document.getElementById('gmBoot'),app:window.__dojo.GAPP,htmlClass:document.documentElement.className}));
 R.haptics=await pm.evaluate(async()=>{const D=window.__dojo;window.__capLog.length=0;D.settings.haptics='on';for(const k of['impact','slide','pass','fail'])D.gameHaptic(k);for(let i=0;i<6;i++)D.gameHaptic('abs');await new Promise(r=>setTimeout(r,300));D.gameHaptic('abs');
  const log=window.__capLog.slice();window.__capLog.length=0;D.manual=true;D.startLevel(D.LEVELS.findIndex(l=>l.key==='abs'));let f=0;for(let i=0;i<3000&&D.state()==='run';i++){D.runFrame(1/60,D.coachPolicy());if(D.sim.absOn)f++;}
  const absCalls=window.__capLog.filter(x=>x==='impact:MEDIUM').length;D.settings.haptics='off';window.__capLog.length=0;D.gameHaptic('impact');const off=window.__capLog.length;D.settings.haptics='on';
  return{direct:log,absRun:{absFrames:f,absHapticCalls:absCalls,after:'(節流 250ms；manual 模式時間不前進，所以以 performance.now 計)'},offCalls:off};});
 R.hapticSettingRow=await pm.evaluate(()=>{const D=window.__dojo;D.gameSettingsOpen();const row=document.querySelector('#gmSettings [data-gkey="haptics"]');const t={note:row.querySelector('p').textContent,disabled:[...row.querySelectorAll('button')].some(b=>b.disabled),keysPanelShown:!!(document.querySelector('#gmSettings .gm-keys')||{}).offsetParent};D.gameSettingsClose();return t;});
 R.cert=await pm.evaluate(async()=>{const D=window.__dojo,B=D.best();for(const k of['rules','start','abs','cross','over'])B[k]='A';D.openMenu();D.gameCertOpen('snow');document.getElementById('gmCertMake').click();await new Promise(r=>setTimeout(r,300));
  const btns=[...document.querySelectorAll('#gmCert .actions button')].filter(b=>!b.hidden).map(b=>b.textContent);window.__capLog.length=0;document.getElementById('gmCertShare').click();await new Promise(r=>setTimeout(r,500));return{buttons:btns,calls:window.__capLog.slice(),note:document.getElementById('gmCertNote').textContent};});
 await pm.waitForTimeout(300);await pm.screenshot({path:'v18_cert_land.png'});
 R.certFail=await pm.evaluate(async()=>{const S=window.Capacitor.Plugins.Share.share;window.Capacitor.Plugins.Share.share=()=>Promise.reject(new Error('Share failed (test)'));document.getElementById('gmCertShare').click();await new Promise(r=>setTimeout(r,500));window.Capacitor.Plugins.Share.share=S;
  const log=window.__errlog&&window.__errlog.buf?window.__errlog.buf:[];return{note:document.getElementById('gmCertNote').textContent,errlog:JSON.stringify(log.filter(x=>/cert/.test(JSON.stringify(x))).slice(-1)).slice(0,200)};});
 R.background=await pm.evaluate(async()=>{const D=window.__dojo;window.__dojo.gameCertClose&&D.gameCertClose();D.manual=true;D.startLevel(1);const s0=D.state();Object.defineProperty(document,'hidden',{get:()=>true,configurable:true});document.dispatchEvent(new Event('visibilitychange',{bubbles:true}));const s1=D.state();
  Object.defineProperty(document,'hidden',{get:()=>false,configurable:true});document.dispatchEvent(new Event('visibilitychange',{bubbles:true}));return{before:s0,afterHidden:s1};});
 R.links=await pm.evaluate(async()=>{const D=window.__dojo;D.resume&&D.resume();D.openMenu();window.__capLog.length=0;const href0=location.href;D.gameDocOpen('gmPrivacy');const a=document.querySelector('#gmPrivacy a[href^="https"]');a.click();await new Promise(r=>setTimeout(r,100));D.gameDocClose();
  D.gameDocOpen('gmLicense');const b=document.querySelector('#gmLicense a[href^="https"]');b.click();D.gameDocClose();return{calls:window.__capLog.slice(),stayed:location.href===href0,privacyFull:a.href};});
 R.texts=await pm.evaluate(()=>{const D=window.__dojo;D.openMenu();D.gameAboutOpen();const about=document.getElementById('gmAbout').innerText;D.gameAboutClose();D.gameDocOpen('gmPrivacy');const priv=document.getElementById('gmPrivacy').innerText;D.gameDocClose();
  D.gameSettingsOpen();const set=document.getElementById('gmSettings').innerText;D.gameSettingsClose();const menu=document.getElementById('menu').innerText;const all=[about,priv,set,menu].join('\n');
  const bad=['網頁','瀏覽器','claude','Claude','加到主畫面','付費','價格','HTTPS'].filter(w=>all.includes(w));return{aboutVersion:(about.match(/App 版本[^\n　]*/)||[''])[0],privacyHasFull:/完整版/.test(priv),forbiddenWordsVisible:bad,tiltMsg:D.GTL?undefined:undefined};});
 R.save=await pm.evaluate(async()=>{const D=window.__dojo;window.__capLog.length=0;D.settings.volMaster=0.42;localStorage.setItem('snowdojo.settings',JSON.stringify(D.settings));await new Promise(r=>setTimeout(r,700));
  const w=window.__capLog.filter(x=>x.startsWith('write:DATA/snowdojo_save.json'));const s=JSON.parse(JSON.parse(sessionStorage.getItem('__fakefs'))['DATA/snowdojo_save.json']);return{writes:w,keys:Object.keys(s.keys)};});
 await pm.evaluate(()=>{localStorage.clear();});await pm.reload({waitUntil:'domcontentloaded'});await pm.waitForFunction(()=>window.__dojo&&window.__bootOK,null,{timeout:240000});await pm.waitForTimeout(800);
 R.restore=await pm.evaluate(()=>({volMaster:window.__dojo.settings.volMaster,restoredFlag:sessionStorage.getItem('snowdojo.restored'),reads:window.__capLog.filter(x=>x.startsWith('read:'))}));
 await ctx.close();}
// ---- 安全區（模擬）：橫向左右 47px；直向上 59 下 34
if(want('certp')){const[ctx,pm]=await open(390,844,[0,0,59,34]);await ready(pm);await pm.waitForTimeout(500);await pm.evaluate(async()=>{const D=window.__dojo,B=D.best();for(const k of['rules','start','abs','cross','over'])B[k]='A';D.openMenu();D.gameCertOpen('snow');document.getElementById('gmCertName').value='小明';document.getElementById('gmCertMake').click();await new Promise(r=>setTimeout(r,400));document.getElementById('gmCertShare').scrollIntoView({block:'end'});});
 await pm.waitForTimeout(500);await pm.screenshot({path:'v18_cert_port.png'});await ctx.close();}
if(want('safe'))for(const[vw,vh,safe,tag]of[[844,390,[47,47,0,21],'land'],[390,844,[0,0,59,34],'port']]){const[ctx,pm]=await open(vw,vh,safe);await ready(pm);await pm.waitForTimeout(800);
 const chk=async(where)=>pm.evaluate(([safe,where])=>{const[l,r,t,b]=safe,W=innerWidth,H=innerHeight;const sel=['#wheelpad','#pBrk','#pGas','.hud-top .hbtn','#m9left > *','#m9gear','#m9spd','#coach','#m9more','#gmTabs .gm-tab','#menu .sheet > .gm-pane:not([hidden]) > *','#gmHome > .gm-hcard','#gmHome .g19-rscroll','#gmHome .g19-season','#m9look'];const bad=[],seen=[];
  for(const s of sel)for(const e of document.querySelectorAll(s)){const q=e.getBoundingClientRect();if(!q.width||!q.height||getComputedStyle(e).visibility==='hidden')continue;seen.push(s);const horizOnly=/#menu \.sheet|#gmHome/.test(s);/* v19：首頁變長（可捲動），路線卡在橫向捲動列裡：只檢查左右、檢查捲動列本身 */if(q.left<l-0.5||q.right>W-r+0.5||(!horizOnly&&(q.top<t-0.5||q.bottom>H-b+0.5)))bad.push(s+' ['+[q.left,q.top,q.right,q.bottom].map(Math.round)+']');}
  const w=document.getElementById('wheelpad').getBoundingClientRect(),p=document.querySelector('#touch .pedalpad').getBoundingClientRect();
  return{where,checked:[...new Set(seen)].length,outside:bad,wheelLeft:Math.round(w.left),wheelMin:l+16,pedalRightGap:Math.round(W-p.right),pedalMin:r+12};},[safe,where]);
 await pm.evaluate(()=>window.__dojo.openMenu());await pm.waitForTimeout(400);const m=await chk('menu');await pm.screenshot({path:'v18_menu_'+tag+'.png'});
 await pm.evaluate(()=>{const D=window.__dojo;D.manual=true;D.startLevel(D.LEVELS.findIndex(l=>l.key==='karuizawa'));for(let i=0;i<90;i++)D.runFrame(1/60,D.coachPolicy());D.hud();D.coachSayK('車距太近：雪地至少保持 4 秒（前車過路標後數到 4）','warn');});
 await pm.addStyleTag({content:'#count{display:none!important}'});
 const g=await chk('game');await pm.evaluate(()=>{document.getElementById('m9moreBtn').click();});const g2=await chk('game+more');await pm.evaluate(()=>{document.getElementById('m9moreBtn').click();});
 await pm.evaluate(([l,r,t,b])=>{for(const[css]of[['left:0;top:0;bottom:0;width:'+l+'px'],['right:0;top:0;bottom:0;width:'+r+'px'],['left:0;right:0;top:0;height:'+t+'px'],['left:0;right:0;bottom:0;height:'+b+'px']]){const d=document.createElement('div');d.style.cssText='position:fixed;z-index:99999;pointer-events:none;background:rgba(255,40,40,.28);'+css;document.body.appendChild(d);}},safe);
 await pm.waitForTimeout(500);await pm.screenshot({path:'v18_game_'+tag+'.png'});R['safe_'+tag]={menu:m,game:g,gameMore:g2};await ctx.close();}
// ---- WebGL 失敗
if(want('webgl'))for(const[mode,inj]of[['getContextNull',`(()=>{const o=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){if(/webgl/i.test(t))return null;return o.call(this,t,...a);};})();`],['noTHREE','']]){
 const ctx=await br.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});const pm=await ctx.newPage();await pm.addInitScript(CAP+inj);
 if(mode==='noTHREE')await pm.route('**/three.min.js',r=>r.fulfill({status:404,body:''}));else await route(pm);await pm.route('https://fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));
 await pm.goto(require('../lib/env').http+process.cwd()+'/'+TF,{timeout:240000});await pm.waitForTimeout(2500);
 R['webgl_'+mode]=await pm.evaluate(()=>{const b=document.getElementById('gmBoot');return{shown:!!b&&getComputedStyle(b).opacity!=='0',text:b?b.innerText.replace(/\s+/g,' ').slice(0,90):null,reloadBtn:!!document.getElementById('gmBootReload')};});
 if(mode==='getContextNull')await pm.screenshot({path:'v18_webgl_error_port.png'});await ctx.close();}
for(const k in R)console.log(k.padEnd(18),JSON.stringify(R[k]));console.log('errs',errs);await br.close();})();
