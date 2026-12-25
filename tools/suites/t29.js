// v19：一般駕駛新關卡（教練／示範 0 事故 A、違規偵測）、季節問題與預設輪胎、分組與連續編號、兩種證書、改名與品牌字
const {chromium}=require('playwright-core');const fs=require('fs');
const exe=require('../lib/env').exe;
const route=async pg=>{await pg.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(require('../lib/env').three,'utf8'),contentType:'application/javascript'}));await pg.route('https://fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));};
const TF=process.env.TF||'test.html',TC=TF.replace('test.html','testC.html');const only=process.argv.slice(2).concat((process.env.ONLY||'').split(',').filter(Boolean));const want=n=>!only.length||only.includes(n);
(async()=>{const br=await chromium.launch({executablePath:exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});const errs=[];let nP=0;const bad=[];const ok=(n,c)=>{if(c)nP++;else bad.push(n);console.log((c?'PASS ':'FAIL ')+n);};const R={};const out=(k,v)=>{R[k]=v;console.log(k.padEnd(16),JSON.stringify(v));};
// 1. 檔案文字：舊名稱、品牌字、收費字眼
{const html=fs.readFileSync(require('../lib/env').index,'utf8');
 const BR=['ENEOS','出光','apollostation','コスモ石油','Cosmo Oil','昭和シェル','Shell','キグナス','Esso','ExxonMobil','トヨタ','Toyota','Times Car','タイムズ','ニッポンレンタカー','オリックス','ORIX','日産','Nissan','Honda','ホンダ','Subaru','スバル','Mazda','マツダ','Suzuki','スズキ','Daihatsu','ダイハツ','Mitsubishi','三菱','Lexus','レクサス','Hertz','Avis','Budget Rent'];
 const hit=BR.filter(w=>new RegExp((/^[A-Za-z]/.test(w)?'\\b':'')+w.replace(/ /g,'\\s')+(/[A-Za-z]$/.test(w)?'\\b':''),'i').test(html));
 out('text',{oldName:(html.match(/雪地駕駛道場/g)||[]).length,newName:(html.match(/日本自駕道場/g)||[]).length,brands:hit,toll:(html.match(/收費/g)||[]).length,title:(html.match(/<title>([^<]*)<\/title>/)||[])[1]});}
const open=async(file,vw,vh)=>{const pg=await br.newPage({viewport:{width:vw||1000,height:vh||600}});pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,200));});await route(pg);
 await pg.goto(require('../lib/env').http+process.cwd()+'/'+file,{timeout:240000});await pg.waitForFunction(()=>window.__dojo&&window.__dojo.gameSettingsOpen,null,{timeout:240000});await pg.waitForTimeout(1200);return pg;};
// 2. 分組、連續編號、首頁推薦、熱門路線卡（模擬 v19a 的新路線：group:'trip'、season、region）
if(want('menu')){const pg=await open(TF);
 out('groups',await pg.evaluate(()=>{const D=window.__dojo;D.openMenu();const sec=[...document.querySelectorAll('.gm-lvgrp')].map(s=>s.dataset.g+':'+[...s.querySelectorAll('.lv .n')].map(n=>n.textContent).join(',')+' ['+(s.querySelector('h3').textContent)+']');
  const tags=Object.fromEntries(D.LEVELS.map(l=>[l.key,l.tag]));const quizInLevels=!!document.querySelector('#levels .gm-lvgrp[data-g="quiz"]');const guideLinks=[...document.querySelectorAll('#gmQuizHost .g19-qbtns .btn')].map(b=>b.textContent);
  const groupOf=Object.fromEntries(D.LEVELS.map(l=>[l.key,l.group]));return{sec,tags,quizInLevels,guideLinks,groupOf,lede:document.querySelector('#menu .lede').textContent,prog:document.getElementById('gmProgAll').textContent};}));
 out('tripRoutes',await pg.evaluate(()=>{const D=window.__dojo;const fake=[{key:'okinawa',name:'那霸 → 美麗海',region:'沖繩',season:'summer'},{key:'asahikawa',name:'旭川 → 美瑛富良野',region:'北海道',season:'winter'},{key:'fukuoka',name:'福岡 → 由布院別府',region:'九州',season:'autumn'}]
   .map(f=>Object.assign({},D.LEVELS.find(l=>l.key==='karuizawa'),f,{group:'trip',short:f.name+'（測試用）'}));D.LEVELS.push(...fake);const r={};
  for(const s of['winter','other']){D.settings.season=s;D.openMenu();r[s]={cards:[...document.querySelectorAll('.g19-rscroll .gm-hcard')].map(b=>b.querySelector('b').textContent+'|'+b.querySelector('small').textContent),trip:[...document.querySelectorAll('.gm-lvgrp[data-g="trip"] .lv')].map(b=>b.querySelector('.n').textContent+' '+b.querySelector('.t').textContent)};}
  const sc=document.querySelector('.g19-rscroll');r.scroll={overflowX:getComputedStyle(sc).overflowX,scrollW:sc.scrollWidth,clientW:sc.clientWidth};
  for(const f of fake)D.LEVELS.splice(D.LEVELS.indexOf(D.LEVELS.find(l=>l.key===f.key)),1);D.settings.season=undefined;D.openMenu();r.after=D.LEVELS.length;return r;}));
 out('nextStep',await pg.evaluate(()=>{const D=window.__dojo;const b=D.best();const nm=()=>{const n=D.g19Next();return n?n.warm?'warm':n.g+':'+n.lv.key:null;};const r={};localStorage.removeItem('snowdojo.tut');r.fresh=nm();localStorage.setItem('snowdojo.tut','1');
  for(const s of['winter','other']){D.settings.season=s;r[s+'_start']=nm();for(const k of['rules','hwy','city','park','rain'])b[k]='A';r[s+'_basicDone']=nm();for(const k of['start','abs','cross','over'])b[k]='B';r[s+'_snowDone']=nm();for(const k of Object.keys(b))if(k!=='__rec')delete b[k];D.GDONE.clear();}
  D.settings.season=undefined;D.openMenu();r.homeCard=document.querySelector('.g19-next b').textContent;return r;}));
 out('certs',await pg.evaluate(()=>{const D=window.__dojo,b=D.best();const st=()=>({basic:D.gameCertUnlocked('basic').ok,snow:D.gameCertUnlocked('snow').ok,missB:D.gameCertUnlocked('basic').missing.map(l=>l.key).join(','),missS:D.gameCertUnlocked('snow').missing.map(l=>l.key).join(',')});const r={none:st()};
  for(const k of['rules','hwy','city','park','rain'])b[k]='A';r.basicA=st();for(const k of['start','abs','cross','over'])b[k]='A';r.allA=st();b.rain='B';r.rainB=st();b.rain='A';
  const dB=D.gameCertData('小明','basic'),dS=D.gameCertData('小明','snow');r.data={basic:[dB.title,dB.levels.map(l=>l.label).join('／'),dB.total],snow:[dS.title,dS.levels.map(l=>l.label).join('／'),dS.total],fullTitle:dB.fullTitle};
  D.openMenu();D.gameMenuTab('home');r.homeCards=[...document.querySelectorAll('.g19-certs .gm-hcard')].map(c=>c.dataset.cert+':'+c.querySelector('small').textContent);
  D.gameCertOpen('snow');r.openSnow=document.querySelector('#gmCert .gm-certbody .lede').textContent;const cv0=window.FX17&&window.FX17.certificateCanvas;let seenTitle=null;
  if(cv0){window.FX17.certificateCanvas=o=>{seenTitle=o.title;return cv0(o);};}document.getElementById('gmCertMake').click();r.canvasTitle=seenTitle;r.canvas=!!document.querySelector('#gmCertOut canvas');if(cv0)window.FX17.certificateCanvas=cv0;
  D.gameCertClose();D.gameCertOpen('basic');r.openBasic=document.querySelector('#gmCert .gm-certbody .lede').textContent;D.gameCertClose();for(const k of Object.keys(b))if(k!=='__rec')delete b[k];return r;}));
 out('quiz3',await pg.evaluate(()=>{const D=window.__dojo;D.startLevel(D.LEVELS.findIndex(l=>l.key==='judge3'));const n=D.JUDGE_Q3.length,tw=D.JUDGE_Q3.filter(q=>q.tw).length;
  document.querySelector('#gqOpts button').click();const badge=!!document.querySelector('#gqTxt .gm-tw');return{n,tw,badge,shown:!document.getElementById('gmQuiz').hidden,tag:document.getElementById('gqTag').textContent};}));
 out('book',await pg.evaluate(()=>{const D=window.__dojo;const t=D.BOOK.map(c=>c[0]);D.gameBookOpen();const html=document.getElementById('gmBook').innerText;return{chapters:t,need:['高速公路與 ETC','停車與加油','租車取還車與保險（免責補償、NOC）','事故處理流程','速限與超車','止まれ與平交道'].map(x=>t.includes(x)),asof:/2026 年 10 月/.test(html),noToll:!/收費/.test(html)};}));
 out('about',await pg.evaluate(()=>{const D=window.__dojo;return{version:D.GAME_VERSION,terms:D.TERMS_VERSION,eyebrow:document.querySelector('#menu header .eyebrow').textContent,h1:document.querySelector('#menu header h1').textContent,docTitle:document.title};}));
 await pg.close();}
// 3. 新關卡：教練開（非示範，違規照算）0 事故 A；示範整關 A；亂開會被記違規
if(want('coach')){const pg=await open(TF);
 out('coachRuns',await pg.evaluate(()=>{const D=window.__dojo;D.manual=true;const r={};
  for(const key of['hwy','city','park','rain']){const i=D.LEVELS.findIndex(l=>l.key===key);D.startLevel(i);let n=0,acc=0;
   while(D.state()==='run'&&n<60*240){const g=D.LEVELS[i]._st.g;if(g&&g.fuel&&g.fuel.open)D.g19FuelPick(0);D.runFrame(1/60,D.coachPolicy());if(D.sim.hitVn>0.5||D.sim.crashKind)acc++;n++;}
   const res=D.lastResult();r[key]={state:D.state(),grade:res&&res.grade,viol:D.GRU.v.length,accidentFrames:acc,simSec:Math.round(n/60),stats:res&&res.stats.map(x=>x.join(':')).join(' | ')};}
  return r;}));
 out('demoRuns',await pg.evaluate(()=>{const D=window.__dojo;D.manual=true;const r={};
  for(const key of['hwy','city','park','rain','rules']){const i=D.LEVELS.findIndex(l=>l.key===key);D.startLevel(i);for(let k=0;k<3;k++)D.runFrame(1/60,{thr:0,brk:0,steer:0,analog:true});D.startDemo(true);let n=0;
   while(D.state()==='run'&&n<60*300){D.runFrame(1/60,D.coachPolicy());n++;}r[key]=D.state()+' | '+document.getElementById('deTitle').textContent+' | grade '+(D.guide.lastRes&&D.guide.lastRes.grade)+' | '+Math.round(n/60)+'s';}
  return r;}));
 out('badDrivers',await pg.evaluate(()=>{const D=window.__dojo;D.manual=true;const r={};const wrapA=a=>{while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a;};
  const follow=(kmh,d)=>{const s=D.sim,look=8+Math.max(s.u,0)*0.8,a=D.posAt(s.s+look,d==null?1.5:d);const steer=Math.max(-1,Math.min(1,wrapA(Math.atan2(a.x-s.x,a.z-s.z)-s.psi)*2.2));return{thr:s.speed*3.6<kmh-2?0.6:0,brk:s.speed*3.6>kmh+4?0.4:0,steer,analog:true,steerAnalog:true};};
  const run=(key,pol,max)=>{const i=D.LEVELS.findIndex(l=>l.key===key);D.startLevel(i);let n=0;while(D.state()==='run'&&n<60*max){const g=D.LEVELS[i]._st.g;if(g&&g.fuel&&g.fuel.open)D.g19FuelPick(2);D.runFrame(1/60,pol(D.sim,g));n++;}
   const res=D.lastResult();return{state:D.state(),grade:D.state()==='result'&&res?res.grade:null,title:D.state()==='result'&&res?res.title:null,viol:D.GRU.v.map(v=>v.k)};};
  r.hwyFast=run('hwy',()=>follow(60),40);                                     // ETC 衝過去（柵欄沒開）
  r.hwyRight=run('hwy',(s,g)=>{const e=g&&Object.values(g.ev).find(x=>x.ph);if(s.s<80)return D.coachPolicy();return follow(85,s.s>640?-1.5:1.5);},75);   // 一直開右側
  r.cityFast=run('city',()=>follow(40),60);                                   // 不停斑馬線、闖紅燈
  r.parkWrongFuel=run('park',(s,g)=>D.coachPolicy(),15);                    // 選軽油
  r.rainNoLights=run('rain',()=>follow(45),20);                              // 不開燈
  return r;}));
 await pg.close();}
// 4. 季節：1.8 起同意後不問，照日本月份預設、直接開車；結果卡／小牌可換；冬天 → 雪胎、其他 → 夏季胎；設定頁可改
if(want('season')){for(const[vw,vh,mob]of[[1000,600,false],[390,844,true]]){const ctx=await br.newContext(mob?{viewport:{width:vw,height:vh},deviceScaleFactor:2,isMobile:true,hasTouch:true}:{viewport:{width:vw,height:vh}});const pg=await ctx.newPage();pg.on('pageerror',e=>errs.push(e.message));await route(pg);await pg.addInitScript("window.__F18NOW='2026-07-10'");
  await pg.goto(require('../lib/env').http+process.cwd()+'/'+TC,{timeout:240000});await pg.waitForFunction(()=>window.__dojo&&window.__dojo.gameSettingsOpen,null,{timeout:240000});await pg.waitForTimeout(1200);
  const r={};r.before=await pg.evaluate(()=>({consent:!!document.getElementById('gmConsent')&&!document.getElementById('gmConsent').hidden,season:!!document.getElementById('g19Season'),tires:window.__dojo.settings.tires}));
  await pg.evaluate(()=>document.getElementById("gmConsentOK").click());await pg.waitForTimeout(1600);
  r.afterConsent=await pg.evaluate(()=>({hold:!!document.getElementById('gmHold'),season:!!document.getElementById('g19Season')}));
  r.auto=await pg.evaluate(()=>{const s=window.__dojo.settings;return{state:window.__dojo.state(),season:s.season,tires:s.tires,hold:s.holdPref||null};});
  await pg.evaluate(()=>{document.getElementById('f18Trip').click();document.querySelector('#f18Ov [data-v="winter"]').click();});await pg.waitForTimeout(300);
  r.winter=await pg.evaluate(()=>{const s=window.__dojo.settings;return{season:s.season,tires:s.tires,saved:JSON.parse(localStorage.getItem('snowdojo.settings')).season,dialog:!!document.getElementById('g19Season')};});
  await pg.evaluate(()=>window.__dojo.f18.skip());await pg.waitForTimeout(300);r.homeSeg=await pg.evaluate(()=>[...document.querySelectorAll('.g19-season button')].map(b=>b.textContent+':'+b.getAttribute('aria-pressed')).join(','));
  r.settingsRow=await pg.evaluate(()=>{const D=window.__dojo;D.gameSettingsOpen('car');const row=document.querySelector('#gmSec_car [data-gkey="season"]');if(!row)return null;row.querySelector('[data-v="other"]').click();
   const t=document.querySelector('#gmSettings .seg[data-set="tires"] [aria-pressed="true"]');const res={season:D.settings.season,tires:D.settings.tires,tirePressed:t&&t.dataset.v};D.gameSettingsClose();return res;});
  await pg.reload({timeout:240000,waitUntil:'domcontentloaded'});await pg.waitForFunction(()=>window.__dojo&&window.__dojo.gameSettingsOpen,null,{timeout:240000});await pg.waitForTimeout(1500);
  r.reload=await pg.evaluate(()=>({season:window.__dojo.settings.season,tires:window.__dojo.settings.tires,ask:!!document.getElementById('g19Season'),consent:!document.getElementById('gmConsent')||document.getElementById('gmConsent').hidden}));
  out('season_'+(mob?'phone':'desk'),r);{const n='season-'+(mob?'phone ':'desk '),a=r.auto,rl=r.reload;ok(n+'同意前沒有季節視窗，同意後直接開車、不問拿法和季節',r.before.consent&&!r.before.season&&!r.afterConsent.hold&&!r.afterConsent.season&&a.state==='run');ok(n+'7 月預設其他季節＋夏季胎',a.season==='other'&&a.tires==='summer'&&a.hold===(mob?'portrait':null));
   ok(n+'小牌換冬天＝雪胎、有存檔、首頁一致',r.winter.season==='winter'&&r.winter.tires==='stud'&&r.winter.saved==='winter'&&/(冬天有雪|Winter snow):true/.test(r.homeSeg));ok(n+'設定頁換其他季節＝夏季胎',!!r.settingsRow&&r.settingsRow.season==='other'&&r.settingsRow.tires==='summer'&&r.settingsRow.tirePressed==='summer');ok(n+'重開記得住、不再問',rl.season==='other'&&rl.tires==='summer'&&!rl.ask&&rl.consent);}await ctx.close();}}
console.log('errs',errs.slice(0,8));if(nP+bad.length)console.log('SUMMARY t29 season '+nP+'/'+(nP+bad.length)+(bad.length?' FAIL '+bad.join('；'):' PASS'));await br.close();process.exitCode=bad.length?1:0;})();
