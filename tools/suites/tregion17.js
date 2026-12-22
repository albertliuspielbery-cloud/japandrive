// [1.7-REGION] 依所在地切換規則：每個地區 × 中英文掃全部文字、台灣內容跟改前一致、選單只問一次且有存檔、舊存檔升級、設定可改、懶人包
// 用法：node tools/suites/tregion17.js（先 cd tools && node gen_pages.js；改前頁：IDX=<改前 index.html> WORK=tools/work/region17/base node gen_pages.js）
//   PART=zh,en,base,ask,pack,ui,set 只跑部分；REG=hk,us 只跑部分地區；V=1 印出細節
const {chromium}=require('playwright-core');const fs=require('fs'),path=require('path');
const env=require('../lib/env');const OUT=path.join(env.WORK,'region17');fs.mkdirSync(OUT,{recursive:true});
const PART=(process.env.PART||'zh,en,base,ask,pack,ui,set').split(','),want=k=>PART.includes(k);
const ALL=['tw','hk','mo','sg','my','us','ca','au','nz','jp','xx'],REG=(process.env.REG||ALL.join(',')).split(',');
const N={tw:['台灣','Taiwan'],hk:['香港','Hong Kong'],mo:['澳門','Macau'],sg:['新加坡','Singapore'],my:['馬來西亞','Malaysia'],us:['美國','the US'],ca:['加拿大','Canada'],au:['澳洲','Australia'],nz:['紐西蘭','New Zealand'],jp:['日本','Japan'],xx:['其他','Other']};
let nP=0,nF=0;const fails=[];
const ok=(n,c,i)=>{if(c)nP++;else{nF++;fails.push(n);}console.log((c?'PASS ':'FAIL ')+n+(i!=null&&(!c||process.env.V)?'  '+(typeof i==='string'?i:JSON.stringify(i)).slice(0,900):''));};
const route=async pg=>{await pg.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(env.three,'utf8'),contentType:'application/javascript'}));await pg.route('https://fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));};
const OKW=JSON.parse(fs.readFileSync(path.join(__dirname,'l10n_ok.json'),'utf8')).sort((a,b)=>b.length-a.length);
const HAN=/[\u3040-\u30ff\u3400-\u9fff\uf900-\ufaff\uff01-\uff60]/,strip=t=>{let x=t;for(const w of OKW)x=x.split(w).join('');return x;};
OKW.push('導流帯');
// 英文裡刻意保留日文原名（標誌、路名假名）；沒翻到的中文一定會有這些日文不用的字或中文標點
const ZHL=/[的這你們嗎沒還說讓就把很哪麼個點]|[，。]|台灣|地區/,zhLeft=t=>{const x=strip(t);return HAN.test(x)&&ZHL.test(x);};
const TWRE=/台灣|臺灣|台北|Taiwan|Taipei/;
// 頁面裡：收集所有會顯示的文字（資料＋大補帖＋圖鑑＋關於＋選單＋行前清單）
const COLLECT=async en=>{const D=window.__dojo,$=i=>document.getElementById(i),wait=ms=>new Promise(r=>setTimeout(r,ms)),T=s=>en&&D.t?D.t(s):s,o=[];
 const add=(w,s)=>{if(s!=null&&String(s).trim())o.push([w,String(s).replace(/\s+/g,' ').trim()]);};
 for(const l of D.LEVELS){for(const k of['name','tag','short','scene','goal','note','rulesFirstSay'])if(typeof l[k]==='string')add('lv.'+l.key+'.'+k,T(l[k]));(l.tips||[]).forEach((t,i)=>add('lv.'+l.key+'.tip'+i,T(t)));(l.zones||[]).forEach((z,i)=>{add('lv.'+l.key+'.zone'+i,T(z.name));add('lv.'+l.key+'.say'+i,T(z.say));});
  (l.quizBank||[]).forEach((q,i)=>{add('q.'+l.key+i,T(q.q));q.o.forEach((x,j)=>add('q.'+l.key+i+'.o'+j,T(x)));add('q.'+l.key+i+'.e',T(q.e));});}
 if(D.JUDGE_Q)D.JUDGE_Q.forEach((q,i)=>add('jq'+i,T(q.e)));
 for(const k in D.GCARS)add('car.'+k,T(D.GCARS[k].note));
 const txt=(w,root)=>{const W=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;while((n=W.nextNode())){const p=n.parentElement;if(p&&/^(STYLE|SCRIPT)$/.test(p.tagName))continue;if(p&&p.closest('[data-gkey="lang"],.u26-lang,.gm-lic'))continue;add(w,n.nodeValue);}};
 D.openMenu();await wait(en?160:60);txt('menu',$('menu'));
 for(const[b,id,w]of[['gmBookBtn','gmBook','book'],['gmSignsBtn','gmSigns','signs']]){const old=$(id);if(old)old.hidden=true;$(b).click();await wait(en?160:40);const el=$(id);
  if(w==='book')[...el.querySelectorAll('section.panel[id^="gmB"] li, .lede, .r17-cmp')].forEach(li=>txt('book:'+(li.className||'li'),li));else txt('signs',el);el.hidden=true;D.openMenu();}
 D.gameAboutOpen();await wait(en?160:40);[...$('gmAbout').querySelectorAll('section.panel')].forEach((s,i)=>{if(!/使用條款|Terms/.test(s.textContent))txt('about'+i,s);});$('gmAbout').hidden=true;D.openMenu();
 return o;};
(async()=>{const br=await chromium.launch({executablePath:env.exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
 const open=async(file,o)=>{o=o||{};const ctx=await br.newContext(Object.assign({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1},o.ctx||{}));if(o.init)await ctx.addInitScript(o.init);const pg=await ctx.newPage();pg.on('pageerror',e=>errs.push(path.basename(file)+': '+e.message));await route(pg);
  await pg.goto('file://'+(path.isAbsolute(file)?file:path.join(env.WORK,file)),{timeout:240000,waitUntil:'domcontentloaded'});await pg.waitForFunction(()=>window.__dojo&&window.__dojo.gameAboutOpen&&window.__bootOK,null,{timeout:240000});await pg.waitForTimeout(700);return[ctx,pg];};
 /* ---------- 文字掃描 ---------- */
 const scan=async lang=>{const en=lang==='en';const[ctx,pg]=await open(en?'en_test.html':'test.html');
  for(const r of REG){await pg.evaluate(r=>window.__dojo.region17.apply(r,true),r);await pg.waitForTimeout(en?250:60);
   const o=await pg.evaluate(COLLECT,en);fs.writeFileSync(path.join(OUT,lang+'_'+r+'.json'),JSON.stringify(o));
   const body=o.filter(x=>!/r17-cmp/.test(x[0])),cell=o.filter(x=>/r17-cmp/.test(x[0])),all=body.map(x=>x[1]).join('\n');
   if(r!=='tw')ok(lang+' '+r+' 沒有「台灣」',!body.some(x=>TWRE.test(x[1])),body.filter(x=>TWRE.test(x[1])).slice(0,6));
   ok(lang+' '+r+' 比較表 '+(en?'沒有中文':'有內容'),cell.length>100&&(!en||!cell.some(x=>HAN.test(strip(x[1])))),{n:cell.length,ex:cell.filter(x=>HAN.test(strip(x[1]))).slice(0,3)});
   const oth=[];for(const k of ALL)if(k!==r&&!['jp','xx','tw'].includes(k)){const re=new RegExp(N[k][en?1:0]);for(const x of body)if(re.test(x[1])&&!/^about/.test(x[0]))oth.push([k,x[0],x[1].slice(0,80)]);}
   ok(lang+' '+r+' 沒有混進別的地區',!oth.length,oth.slice(0,5));
   if(en){const bad=body.filter(x=>zhLeft(x[1]));ok('en '+r+' 沒有中文殘留',!bad.length,{n:bad.length,ex:bad.slice(0,6)});
    if(r==='us')ok('en us 靠左、紅燈、公里',/No right turn on red/.test(all)&&/not miles/.test(all)&&/Differs from the US/.test(all));
    if(r==='tw')ok('en tw 用台灣比較、黃燈說明',/Differs from Taiwan/.test(all)&&/Japanese translation/.test(all)&&/stricter than in Taiwan, where yellow only warns/.test(all));
    ok('en '+r+' 黃燈不說「和多數地方一樣」',!/yellow = stop[^.]*as in most/.test(all)&&/yellow = stop/.test(all));continue;}
   if(['hk','mo','sg','my','au','nz','jp','xx'].includes(r))ok('zh '+r+' 靠左的地方不說「右轉＝左轉」、不說「相反」',!/右轉[^。，]{0,6}(＝|就是|等於)[^。，]{0,6}的左轉/.test(all)&&!new RegExp('和'+N[r][0]+'.{0,4}相反').test(all),(all.match(/.{12}的左轉.{6}/g)||[]).slice(0,4));
   if(r==='us')ok('zh us 強調靠左、紅燈不能右轉、公里不是英里',/紅燈不能右轉/.test(all)&&/不是英里/.test(all)&&/美國是靠右/.test(all));
   if(!['tw','jp','xx'].includes(r))ok('zh '+r+' 駕照：國際駕照＋護照、10 人座 B 類不能開',new RegExp(N[r][0]+'駕照正本＋國際駕照').test(all)&&/B 類不能開/.test(all)&&!/譯本/.test(all),(all.match(/.{8}譯本.{8}/g)||[]).slice(0,4));
   if(r==='jp')ok('zh jp 日本駕照、10 人座可以開、不比較',/有效的日本駕照/.test(all)&&/可以開到 10 人座/.test(all)&&!/和日本不同|比日本嚴|日本是八角|國際駕照/.test(all));
   if(r==='xx')ok('zh xx 只講規則不比較',!/和其他(不同|一樣|相反)|其他(的左轉|是|多是|靠右|的停車)/.test(all),(all.match(/.{6}其他(不同|一樣|相反|的左轉|是|多是).{6}/g)||[]).slice(0,5));}
  // 教練、結果頁、提示框（函式裡寫死的句子）
  for(const r of REG.filter(x=>['tw','hk','us','jp'].includes(x))){const v=await pg.evaluate(async([r,en])=>{const D=window.__dojo,R=D.region17,W=ms=>new Promise(q=>setTimeout(q,ms));R.apply(r,true);const out={};const idx=D.LEVELS.findIndex(l=>l.key==='rules');D.manual=true;D.startLevel(idx);D.guide.quiet=false;for(let i=0;i<20;i++)D.runFrame(1/60,{thr:0,brk:1,steer:0});await W(80);
     R.coach('前方路口右轉：先讓對向直行車過完（日本的右轉＝台灣的左轉）');await W(en?200:40);out.coach=document.getElementById('coach').textContent;
     R.finish({grade:'B',title:'t',stats:[],lines:['有違規就不給 A：日本的交通規則和台灣有幾個地方不一樣。']});await W(en?400:80);out.res=document.getElementById('rsLines').textContent;
     R.toast([['租露營車先確認：',1],['乘車 9 人以下、總重 3.5 噸以下（台灣小型車駕照）',0]]);await W(en?200:40);out.toast=(document.querySelector('.u26-toast')||{}).textContent||'';document.querySelectorAll('.u26-toast').forEach(e=>e.remove());D.openMenu();return out;},[r,en]);
    const s=v.coach+v.res+v.toast;ok(lang+' '+r+' 教練／結果／提示框',v.coach.length>5&&v.toast.length>5&&(r==='tw'?TWRE.test(s):!TWRE.test(s))&&(!en||!HAN.test(strip(s))),v);
    if(!en&&r==='us')ok('zh us 結果頁說「和美國」',/日本的交通規則和美國/.test(v.res),v.res);}
  // 題庫作答畫面的標籤
  for(const r of REG.filter(x=>['tw','hk','us','xx'].includes(x))){const v=await pg.evaluate(async([r,en])=>{const D=window.__dojo,R=D.region17;R.apply(r,true);const i=D.LEVELS.findIndex(l=>l.key==='judge3');D.startLevel(i);const out=[];await new Promise(q=>setTimeout(q,60));const Q=D.LEVELS[i].quizBank;
     for(let n=0;n<Q.length;n++){R.GQ.i=n;R.show();R.pick(0);await new Promise(q=>setTimeout(q,en?60:5));out.push([Q[n].q.slice(0,12),(document.querySelector('#gqTxt .gm-tw')||{}).textContent||'',document.getElementById('gqTxt').textContent.slice(0,40)]);}document.getElementById('gqQuit').click();return out;},[r,en]);
    const tg=v.map(x=>x[1]).filter(Boolean),w=r==='tw'?(en?'Differs from Taiwan':'和台灣不同'):null;ok(lang+' '+r+' 題庫標籤',tg.length>4&&(w?tg.every(x=>x===w):!tg.some(x=>TWRE.test(x)))&&(!en||!tg.some(x=>HAN.test(x))),v.map(x=>x[1]).join('｜'));}
  await ctx.close();};
 if(want('zh'))await scan('zh');if(want('en'))await scan('en');
 /* ---------- 台灣：中文跟改前一字不差（比較表、設定列除外） ---------- */
 if(want('base')){const bf=path.join(OUT,'base','test.html');if(!fs.existsSync(bf))ok('改前頁存在',false,bf);else{const[c0,p0]=await open(bf);const a=await p0.evaluate(COLLECT,false);await c0.close();const[c1,p1]=await open('test.html');await p1.evaluate(()=>{const R=window.__dojo.region17;R.apply('us',true);R.apply('hk',true);R.apply('tw',true);});const b0=await p1.evaluate(COLLECT,false);
   const b=b0.filter(x=>!/r17-cmp/.test(x[0])&&!(x[0]==='menu'&&/^(平常開車的地區|台灣)$/.test(x[1])));const cnt=o=>{const m=new Map();for(const x of o){const k=x.join('|');m.set(k,(m.get(k)||0)+1);}return m;},A=cnt(a),B=cnt(b),lost=[],more=[];for(const[k,n]of A)for(let i=B.get(k)||0;i<n;i++)lost.push(k);for(const[k,n]of B)for(let i=A.get(k)||0;i<n;i++)more.push(k);
   const strip1=x=>x.replace(/^[^|]*\|/,'');const okL=lost.length===1&&/^日本的黃燈＝停止（已經無法安全停下時例外），和台灣的規定一樣。/.test(strip1(lost[0]));
   const okM=more.length===2&&more.some(x=>/^日本的黃燈＝停止（已經來不及安全停下時例外），比台灣嚴：台灣的黃燈是警告紅燈快亮了。/.test(strip1(x)))&&more.some(x=>x==='book:li|和台灣不同');   // 核准的兩處：黃燈那句、平交道補標籤
   ok('台灣內容跟改前只差核准的兩處（黃燈、平交道標籤）',a.length>800&&okL&&okM,{n0:a.length,n1:b.length,lost,more});
   const rail=await p1.evaluate(()=>{const c=window.__dojo.BOOK.find(c=>c[0]==='止まれ與平交道');return c[1].filter(t=>/^<b>平交道（踏切）/.test(t));});ok('平交道那條有「和台灣不同」',rail.length===1&&/和台灣不同<\/span>$/.test(rail[0]),rail);
   ok('沒有其他地方說黃燈和台灣一樣',!b.some(x=>/黃燈/.test(x[1])&&/一樣/.test(x[1])&&/台灣/.test(x[1])),b.filter(x=>/黃燈/.test(x[1])&&!/雙黃燈|旋轉黃燈/.test(x[1])));await c1.close();}}
 /* ---------- 選單、存檔、升級 ---------- */
 const S=x=>`localStorage.getItem('snowdojo.settings')||localStorage.setItem('snowdojo.settings',${JSON.stringify(JSON.stringify(x))});`;
 const SAVED=()=>JSON.parse(localStorage.getItem('snowdojo.settings')||'{}').region||null;
 if(want('ask')){
  {const[ctx,pg]=await open('testC.html',{ctx:{locale:'zh-HK',timezoneId:'Asia/Hong_Kong'}});await pg.click('#gmConsentOK');await pg.waitForSelector('#gmHold');await pg.waitForTimeout(1500);ok('同意、拿法還沒選好時不問',!(await pg.$('#r17Ask')));
   await pg.click('#gmHold [data-h="landscape"]');await pg.waitForSelector('#g19Season');await pg.click('#g19Season [data-s="other"]');await pg.waitForSelector('#r17Ask',{timeout:15000});
   const v=await pg.evaluate(()=>({sel:document.querySelector('#r17Ask [aria-pressed="true"]').textContent,n:document.querySelectorAll('.r17-grid button').length,ok:document.querySelector('.r17-ok').textContent}));v.saved=await pg.evaluate(SAVED);
   ok('新玩家：香港裝置預選香港、11 個選項、按之前不存',v.sel==='香港'&&v.n===11&&v.saved===null&&/香港/.test(v.ok),v);await pg.click('.r17-ok');
   ok('一鍵確認後存檔',await pg.evaluate(SAVED)==='hk'&&await pg.evaluate(()=>window.__dojo.region17.cur()==='hk'&&!document.getElementById('r17Ask')));
   await pg.reload();await pg.waitForFunction(()=>window.__dojo&&window.__dojo.region17&&window.__bootOK,null,{timeout:240000});await pg.waitForTimeout(4000);ok('重開不再問、還是香港',await pg.evaluate(()=>!document.getElementById('r17Ask')&&window.__dojo.region17.cur()==='hk'));
   const g=await pg.evaluate(()=>{const R=window.__dojo.region17,out={},DF=Intl.DateTimeFormat;const t=(L,tz)=>{Object.defineProperty(navigator,'languages',{value:L,configurable:true});Object.defineProperty(navigator,'language',{value:L[0],configurable:true});Intl.DateTimeFormat=function(){return{resolvedOptions:()=>({timeZone:tz})};};const r=R.guess();Intl.DateTimeFormat=DF;return r;};
     for(const[L,tz,w]of[['zh-TW','Asia/Taipei','tw'],['zh-Hant-TW','Asia/Tokyo','tw'],['zh-HK','Asia/Tokyo','hk'],['zh-Hant-MO','Asia/Macau','mo'],['en-US','Asia/Hong_Kong','hk'],['en-US','America/Chicago','us'],['en-US','Asia/Tokyo','us'],['en-CA','America/Toronto','ca'],['en-AU','Australia/Perth','au'],['en-NZ','Pacific/Auckland','nz'],['en-SG','Asia/Singapore','sg'],['ms-MY','Asia/Kuala_Lumpur','my'],['ja-JP','Asia/Tokyo','jp'],['ja','Asia/Tokyo','jp'],['fr-FR','Europe/Paris','xx'],['zh-Hans-CN','Asia/Shanghai','xx'],['zh-Hant','Asia/Taipei','tw']]){const r=t([L],tz);if(r!==w)out[L+' '+tz]=r+'≠'+w;}return out;});
   ok('裝置地區猜測 17 組',!Object.keys(g).length,g);await ctx.close();}
  const ver=await(async()=>{const[c,p]=await open('test.html');const v=await p.evaluate(()=>window.__dojo.TERMS_VERSION);await c.close();return v;})();
  const old={tires:'stud',drive:'4wd',car:'kei',carColor:'white',agreed:ver,holdPref:'landscape',season:'winter',voice:'off'};
  {const[ctx,pg]=await open('testC.html',{ctx:{locale:'fr-FR',timezoneId:'Europe/Paris'},init:S(old)+`localStorage.getItem('snowdojo.best')||localStorage.setItem('snowdojo.best','{"start":"A"}');const iv=setInterval(()=>{const D=window.__dojo;if(window.__bootOK&&D&&D.region17){clearInterval(iv);D.startLevel(D.LEVELS.findIndex(l=>l.key==='start'));}},20);`});   // 一開好就開始開車（問題還沒跳出來）
   await pg.waitForTimeout(3500);ok('開車中不問',await pg.evaluate(()=>!document.getElementById('r17Ask')&&window.__dojo.state()==='run'));
   await pg.evaluate(()=>{window.__dojo.pause();window.__dojo.openMenu();});await pg.waitForSelector('#r17Ask',{timeout:15000});const v=await pg.evaluate(()=>document.querySelector('#r17Ask [aria-pressed="true"]').dataset.r);ok('舊玩家猜不出地區：預選台灣',v==='tw',v);
   await pg.click('.r17-grid [data-r="us"]');await pg.click('.r17-ok');const w=await pg.evaluate(()=>({s:JSON.parse(localStorage.getItem('snowdojo.settings')),b:localStorage.getItem('snowdojo.best'),c:window.__dojo.region17.cur(),l:document.querySelector('#menu .lede').textContent}));
   ok('舊存檔升級：成績、車、設定都在，地區換成美國',w.s.region==='us'&&w.s.car==='kei'&&w.s.season==='winter'&&w.s.agreed===ver&&/"start":"A"/.test(w.b)&&w.c==='us'&&!/台灣/.test(w.l),w);
   ok('不會重新要求同意條款',await pg.evaluate(()=>{const c=document.getElementById('gmConsent');return !c||c.hidden;}));
   const z=await pg.evaluate(async()=>{const b=document.querySelector('.r17-set');if(!b)return['no row'];b.click();await new Promise(r=>setTimeout(r,100));document.querySelector('.r17-grid [data-r="mo"]').click();document.querySelector('.r17-ok').click();await new Promise(r=>setTimeout(r,100));return[JSON.parse(localStorage.getItem('snowdojo.settings')).region,b.querySelector('.u26-rv').textContent,window.__dojo.BOOK[0][1][0]];});ok('設定頁改成澳門：馬上生效並存檔',z[0]==='mo'&&z[1]==='澳門'&&/和澳門一樣/.test(z[2]),z);
   await ctx.close();}
  {const[ctx,pg]=await open('testC.html',{ctx:{locale:'en-US',timezoneId:'Asia/Singapore'},init:S(Object.assign({},old,{region:'zz'}))});await pg.waitForSelector('#r17Ask',{timeout:20000});const v=await pg.evaluate(()=>document.querySelector('#r17Ask [aria-pressed="true"]').dataset.r);ok('存檔裡的地區不認得：重問、預選新加坡',v==='sg',v);await pg.mouse.click(195,8);await pg.waitForTimeout(200);ok('點旁邊關掉＝用預選的',await pg.evaluate(SAVED)==='sg');await ctx.close();}}
 /* ---------- 版面 ---------- */
 if(want('ui'))for(const[lang,f]of[['zh','test.html'],['en','en_test.html']]){const[ctx,pg]=await open(f);for(const[w,h]of[[320,568],[375,667],[390,844],[844,390]]){await pg.setViewportSize({width:w,height:h});await pg.waitForTimeout(400);
  const v=await pg.evaluate(async()=>{const R=window.__dojo.region17,W=innerWidth,H=innerHeight;window.__dojo.openMenu();R.apply('hk',true);R.ask(false);await new Promise(r=>setTimeout(r,250));const el=document.getElementById('r17Ask'),ok=el.querySelector('.r17-ok').getBoundingClientRect(),sh=el.querySelector('.gm-csheet').getBoundingClientRect();const cut=[...el.querySelectorAll('.r17-grid button')].filter(b=>b.scrollWidth>b.clientWidth+1).map(b=>b.textContent);const bs=[...el.querySelectorAll('.r17-grid button')],im=[...el.querySelectorAll('.r17-grid img')];const o={okB:Math.round(ok.bottom),H,order:bs.map(b=>b.dataset.r).join(),bh:Math.min(...bs.map(b=>Math.round(b.getBoundingClientRect().height))),same:new Set(bs.map(b=>Math.round(b.getBoundingClientRect().width))).size===1,flags:im.length,loaded:im.every(i=>i.complete&&i.naturalWidth>0),globe:!!bs[10].querySelector('svg.r17-globe'),alt:im.every(i=>i.alt===''),txt:bs.every(b=>b.textContent.trim().length>1),two:bs.filter(b=>b.querySelector('span').getClientRects().length>1||b.querySelector('span').getBoundingClientRect().height>27).map(b=>b.textContent),noCountry:!/國家|countr/i.test(el.textContent),shR:Math.round(sh.right),W,cut,h44:Math.round(ok.height)};el.remove();
   R.bookOpen();await new Promise(r=>setTimeout(r,200));const d=document.getElementById('gmBCmp');o.closed=!d.open;document.querySelector('.r17-chip').click();for(let i=0;i<40;i++){await new Promise(r=>setTimeout(r,100));const t=d.getBoundingClientRect().top;if(t>0&&t<H*.5)break;}o.top=Math.round(d.getBoundingClientRect().top);o.open=d.open&&o.top>0&&o.top<H*.5;const s=d.querySelector('.r17-scroll'),b=document.getElementById('gmBook');o.pageX=b.scrollWidth-b.clientWidth;o.scr=s.scrollWidth>s.clientWidth;s.scrollLeft=400;await new Promise(r=>setTimeout(r,50));const th=d.querySelector('tbody th').getBoundingClientRect(),sr=s.getBoundingClientRect();o.sticky=Math.abs(th.left-sr.left)<3;o.cols=d.querySelectorAll('thead th').length;o.thFlags=d.querySelectorAll('thead img.r17-flag').length;o.rows=d.querySelectorAll('tbody tr').length;b.hidden=true;return o;});
  ok(lang+' '+w+'x'+h+' 旗幟：10 面都載入＋地球、台灣第一、同樣大小、每格 44 以上、都有文字',v.flags===10&&v.loaded&&v.globe&&v.alt&&v.txt&&v.same&&v.bh>=44&&v.noCountry&&v.order==='tw,hk,mo,sg,my,us,ca,au,nz,jp,xx'&&v.thFlags===10,v);ok(lang+' '+w+'x'+h+' 選單不用捲（最小螢幕最多捲一點）、按鈕不截字',v.okB<=v.H+(h<600&&w<400?60:0)&&v.shR<=v.W&&!v.cut.length&&v.h44>=42,v);ok(lang+' '+w+'x'+h+' 比較表：預設收合、點得開、表格自己橫捲、第一欄固定',v.closed&&v.open&&v.pageX<=1&&v.scr&&v.sticky&&v.cols===11&&v.rows===15,v);}await ctx.close();}
 /* ---------- 設定頁：標籤不被選項蓋住（中英 × 字級三段 × 寬度） ---------- */
 if(want('set'))for(const[lang,f]of[['zh','test.html'],['en','en_test.html']]){const[ctx,pg]=await open(f);for(const w of[320,375,390])for(const fs_ of['std','l','xl']){await pg.setViewportSize({width:w,height:844});const v=await pg.evaluate(async fs_=>{const D=window.__dojo;D.openMenu();const t=document.querySelectorAll('#gmTabs button')[3];t.click();const b=document.querySelector('#gmPane_settings .u26-fs [data-v="'+fs_+'"]');b.click();await new Promise(r=>setTimeout(r,250));const bad=[];let n=0;const W=innerWidth;
   for(const row of document.querySelectorAll('#gmPane_settings .u26-row')){if(!row.offsetParent)continue;const l=row.querySelector('.u26-rl'),c=row.querySelector('.u26-onoff,.u26-rv');if(!l||!c)continue;n++;const g=document.createRange();g.selectNodeContents(l);const a=g.getBoundingClientRect(),q=c.getBoundingClientRect(),R=row.getBoundingClientRect();const ov=a.right>q.left+1&&q.right>a.left+1&&a.bottom>q.top+1&&q.bottom>a.top+1&&q.width>0;const cut=[...row.querySelectorAll('.u26-onoff button')].filter(b=>!b.hidden&&(b.scrollWidth>b.clientWidth+1||b.scrollHeight>b.clientHeight+1)).map(b=>b.textContent);if(ov||q.right>R.right+1||q.left<R.left-1||R.right>W+1||cut.length)bad.push([l.textContent,ov?'蓋住':'',Math.round(q.left-R.left),Math.round(q.right-R.right),cut]);}
   return{n,bad};},fs_);ok('設定頁 '+lang+' '+w+' 字級 '+fs_+' 標籤和選項不重疊、不截字',v.n>=6&&!v.bad.length,v);
   if(process.env.SHOT&&w===375)await pg.screenshot({path:path.join(OUT,'set_'+lang+'_'+fs_+'.png')});}
  await pg.evaluate(()=>document.querySelector('#gmPane_settings .u26-fs [data-v="std"]').click());await ctx.close();}
 /* ---------- 懶人包 ---------- */
 if(want('pack'))for(const lang of['zh','en']){const en=lang==='en';const[ctx,pg]=await open(en?'en_test.html':'test.html');for(const r of REG){const v=await pg.evaluate(async r=>{const D=window.__dojo,P=D.pack;D.region17.apply(r,true);const c=await P.make(),i=P.info();return{n:c.length,over:i.over,text:P.log().map(l=>l.t).join(''),src:P.src.map(s=>s.join(' ')),bad:P.log().filter(l=>l.x0<40||l.x1>1040).length};},r);
   const t=v.text,s=v.src.join('\n');ok(lang+' '+r+' 懶人包 4～6 頁、不超出',v.n>=4&&v.n<=6&&v.over===0&&!v.bad,{n:v.n,over:v.over,bad:v.bad});
   if(r!=='tw')ok(lang+' '+r+' 懶人包沒有台灣',!TWRE.test(t+s),(t.match(/.{10}(台灣|臺灣|台北|Taiwan|Taipei).{10}/g)||[]).concat(v.src.filter(x=>TWRE.test(x))));
   if(en)ok('en '+r+' 懶人包沒有中文說明',!/駕照|護照|申請|出國|重點/.test(t),(t.match(/.{8}(駕照|護照|申請|出國|重點).{8}/g)||[]).slice(0,4));
   ok(lang+' '+r+' 懶人包駕照說明',r==='tw'?/譯本|translation/.test(t):r==='jp'?/日本駕照|Japanese licen[cs]e/.test(t):/國際駕照|International Driving Permit/.test(t));}await ctx.close();}
 if(want('ui')){const[ctx,pg]=await open('test.html');const v=await pg.evaluate(()=>{return[/flag-icons/.test(window.__dojo.region17.lic()),/Panayiotis Lipiridis/.test(window.__dojo.region17.lic()),(document.querySelector('.r17-set img')||{}).naturalWidth>0,(document.querySelector('.r17-set')||{}).textContent];});ok('授權頁有 flag-icons（MIT）、設定列有旗幟和文字',v[0]&&v[1]&&v[2]&&/台灣/.test(v[3]),v);await ctx.close();}
 ok('沒有頁面錯誤',!errs.length,errs.slice(0,5));await br.close();console.log('SUMMARY pass='+nP+' fail='+nF+(nF?'  '+fails.join('；'):''));process.exit(nF?1:0);})().catch(e=>{console.log('FAIL exception '+e.stack);console.log('SUMMARY pass='+nP+' fail='+(nF+1));process.exit(1);});
