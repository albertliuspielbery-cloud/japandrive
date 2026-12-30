// [1.9-TIPS] 開車提示：阿蘇的日文導航卡唸完就收、提示三段開關（全部／只留重要的／關）
// 用法：先 python3 tools/tips19/inject.py && python3 app/mkapp.py；CHROMIUM=… node tools/suites/ttips19.js（ONLY=nav,mode,keep,cab,ui；SHOT=資料夾 另存圖；HQ=off|on|ultra）
const {open}=require('../hq/lib');const res=[];const ok=(id,c,info)=>{res.push([id,!!c]);console.log((c?'PASS':'FAIL').padEnd(5),id.padEnd(30),info==null?'':JSON.stringify(info).slice(0,1200));};
const ONLY=(process.env.ONLY||'nav,mode,keep,cab,ui').split(','),on=k=>ONLY.includes(k),SHOT=process.env.SHOT||'',HQV=process.env.HQ||'off';
const boot=(lang,W,H,more)=>open(W,H,SHOT?2:1,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(JSON.stringify(Object.assign({agreed:'2026-10-21.1',holdPref:W>H?'landscape':'portrait',season:'other',tires:'summer',quality:'high',hq:HQV,car:'yaris',region:'tw'},more||{})))});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');localStorage.setItem('snowdojo.lang','${lang}');}`});
const HELP=()=>{const D=window.__dojo,E=window.__ev;D.manual=true;window.__w=t=>new Promise(r=>setTimeout(r,t));
 window.__i=k=>D.LEVELS.findIndex(l=>l.key===k);
 window.__vis=id=>{const e=document.getElementById(id);if(!e||e.hidden)return false;const c=getComputedStyle(e),r=e.getBoundingClientRect();return c.display!=='none'&&c.visibility!=='hidden'&&+c.opacity>.02&&r.width>4;};
 window.__hud=()=>E('updateHud(performance.now())');
 window.__say=(t,k)=>{E('coachUntil=0;coachPri=0;coachText=""');E('coach')(t,k,30,5);window.__hud();return{vis:window.__vis('coach'),txt:document.getElementById('coach').textContent};};
 window.__go=(k,s,v)=>{D.startLevel(window.__i(k));for(let i=0;i<8;i++)D.runFrame(1/60,D.coachPolicy());if(s)D.teleport(s,(v||0)/3.6);};};
(async()=>{
 const run=async(lang,W,H,f,more)=>{const {br,pg,errs}=await boot(lang,W,H,more);try{await pg.evaluate(HELP);await f(pg);}catch(e){ok('例外',false,String(e).slice(0,600));}ok('沒有錯誤 '+lang+' '+W,!errs.length,errs.slice(0,3));await br.close();};
 if(on('nav'))for(const[W,H]of[[874,402],[390,844]])await run('zh',W,H,async pg=>{
  const r=await pg.evaluate(async()=>{const D=window.__dojo,o={};window.__go('aso',730,30);let n=0;while(!window.__vis('fkSub')&&n++<400)D.runFrame(1/60,D.coachPolicy());window.__hud();o.on=window.__vis('fkSub');o.txt=(document.querySelector('#fkSub .fk-sj')||{}).textContent;const t0=performance.now();
   while(window.__vis('fkSub')&&performance.now()-t0<15000){window.__hud();await window.__w(100);}o.sec=+((performance.now()-t0)/1000).toFixed(1);await window.__w(500);o.hidden=document.getElementById('fkSub').hidden;
   // 下一句照樣會出來；舊的計時不能把新的收掉
   window.__ev('fkSub')({jp:'甲',zh:'甲',sec:1});await window.__w(900);window.__ev('fkSub')({jp:'乙',zh:'乙',sec:3});await window.__w(1500);o.second=window.__vis('fkSub');await window.__w(2300);o.second2=!window.__vis('fkSub');
   // 暫停回來：已經收掉的不能再跑出來
   D.pause();await window.__w(100);D.resume();await window.__w(200);o.resume=!window.__vis('fkSub');return o;});
  ok('導航卡唸完就收 '+W+'x'+H,r.on&&/急カーブ/.test(r.txt)&&r.hidden&&r.sec>4&&r.sec<11&&r.second&&r.second2&&r.resume,r);});
 if(on('mode'))await run('zh',874,402,async pg=>{
  const r=await pg.evaluate(async()=>{const D=window.__dojo,E=window.__ev,S=E('tipsSet'),o={};window.__go('aso',300,20);const one=m=>{S(m);return{info:window.__say('測試一般提示','info').vis,warn:window.__say('測試提醒','warn').vis,danger:window.__say('測試危險','danger').vis,saved:JSON.parse(localStorage.getItem('snowdojo.settings')).tips};};
   for(const m of['all','key','off'])o[m]=one(m);
   // 藏起來的還是記在暫停頁
   D.pause();o.hist=[...document.querySelectorAll('#gmCoachHist li')].map(x=>x.textContent);D.resume();
   // 導航卡：關掉就不出現；正在顯示時切換會馬上收
   S('all');E('fkSub')({jp:'丙',zh:'丙',sec:5});o.n1=window.__vis('fkSub');S('key');o.n2=window.__vis('fkSub');E('fkSub')({jp:'丁',zh:'丁',sec:5});o.n3=window.__vis('fkSub');S('all');
   // 踏板黃框
   const hint=(m,k)=>{S(m);for(const e of document.querySelectorAll('.m9hint'))e.classList.remove('m9hint');E('GC.last={}');window.__say('放開油門測試'+m+k,k);return !!document.querySelector('.m9hint');};o.hint=[hint('all','info'),hint('key','info'),hint('key','danger'),hint('off','danger')];S('all');return o;});
  const j=x=>[x.info,x.warn,x.danger].map(Number).join('');
  ok('三段：全部／只留重要的／關',j(r.all)==='111'&&j(r.key)==='001'&&j(r.off)==='000'&&r.all.saved==='all'&&r.key.saved==='key'&&r.off.saved==='off',{all:r.all,key:r.key,off:r.off});
  ok('藏起來的還是記在暫停頁',r.hist.length>=3&&r.hist.some(t=>/測試/.test(t)),r.hist);ok('導航卡跟著開關',r.n1&&!r.n2&&!r.n3,[r.n1,r.n2,r.n3]);ok('踏板黃框跟著開關',r.hint.map(Number).join('')==='1010',r.hint);});
 if(on('keep'))await run('zh',390,844,async pg=>{
  const r=await pg.evaluate(async()=>{const D=window.__dojo,E=window.__ev,S=E('tipsSet'),o={};S('off');
   // 暖身照樣有提示；結束後恢復關
   E('startTutorial')();window.__hud();o.tut=window.__say('暖身提示','info').vis;o.mode=E('tipsMode')();E('tut=null');window.__hud();o.after=window.__say('一般','info').vis;
   // 日文導航練習：字幕是題目，關掉提示也要在，唸完只變淡、不收
   const k=E('NV_KEY');D.startLevel(window.__i(k));for(let i=0;i<4;i++)D.runFrame(1/60,{thr:0,brk:0,steer:0,analog:true});E('fkSub')({jp:'題目',zh:'題目',sec:1});window.__hud();o.nav=window.__vis('fkSub');await window.__w(2200);o.nav2=window.__vis('fkSub')&&document.getElementById('fkSub').classList.contains('old');
   // 換到阿蘇：上一關留下的字幕不會跟過去
   D.startLevel(window.__i('aso'));window.__hud();o.left=window.__vis('fkSub');
   // 壞掉的設定值 → 全部
   return o;});
  ok('暖身不受影響',r.tut&&r.mode==='all'&&!r.after,r);ok('日文導航練習不受影響',r.nav&&r.nav2&&!r.left,r);},{tips:'壞掉'});
 if(on('cab'))for(const[W,H]of[[874,402],[390,844]])await run('zh',W,H,async pg=>{
  const r=await pg.evaluate(async()=>{const D=window.__dojo,E=window.__ev,S=E('cabSet'),o={def:E('settings.cabSpd'),car:{}};window.__go('aso',300,20);const V=()=>{window.__hud();const e=document.getElementById('m9spd'),g=document.getElementById('m9g');return !window.__vis('m9spd')?'無':getComputedStyle(g).display==='none'?'小':'全';};
   E('visSetView')(false);S('off');o.out=V();E('visSetView')(true);o.inn=V();S('on');o.on=V();S('off');E('tut={i:0}');o.tut=V();E('tut=null');o.back=V();o.save=JSON.parse(localStorage.getItem('snowdojo.settings')).cabSpd;
   // 收起時車上的儀表還在：車內的物件要看得見、數字跟著車速
   o.mesh=!!(E('V21K.on')&&E('V21K.ct'));
   for(const c of['yaris','forester','hiace','camper','keitr','keiht','sienta']){E('settings').car=c;D.startLevel(window.__i('aso'));for(let i=0;i<6;i++)D.runFrame(1/60,D.coachPolicy());o.car[c]=E('car.userData.type')===c?V():'車沒換';}
   E('settings').car='yaris';E('visSetView')(false);window.__hud();E('gameM9More')(true);const b=document.getElementById('m9cab');o.btnOut=b.hidden;E('visSetView')(true);E('gameM9More')(true);o.btnIn=!b.hidden&&b.textContent;b.click();o.click=E('settings.cabSpd')+'／'+b.textContent;return o;});
  const po=W<H,want={yaris:'無',forester:'小',hiace:'小',camper:'小',keitr:'小',keiht:po?'小':'無',sienta:po?'小':'無'};
  ok('車內的時速條 '+W+'x'+H,r.def==='on'&&r.out==='全'&&r.inn==='無'&&r.on==='全'&&r.tut==='全'&&r.back==='無'&&r.save==='off'&&r.mesh&&r.btnOut&&r.btnIn==='車內的時速條：隱藏'&&r.click==='on／車內的時速條：顯示',r);
  if(HQV==='off')ok('儀表看不到的車留小數字（標準畫質）'+W,JSON.stringify(r.car)===JSON.stringify(want),r.car);});
 if(on('ui'))for(const[lang,W,H]of[['zh',390,844],['zh',874,402],['en',320,568]])await run(lang,W,H,async pg=>{
  const r=await pg.evaluate(async()=>{const D=window.__dojo,E=window.__ev,o={def:E('settings.tips')};D.gameSettingsOpen('view');await window.__w(300);const d=document.querySelector('#gmSettings [data-gkey="tips"]'),d2=document.querySelector('#gmSettings [data-gkey="cabSpd"]');o.cab=[...d2.children].map(x=>x.textContent).join('|');o.over2=[...d2.querySelectorAll('button,p,label')].some(b=>b.scrollWidth>b.clientWidth+1||b.getBoundingClientRect().right>innerWidth);o.row=!!d;o.label=d.querySelector('label').textContent;o.b=[...d.querySelectorAll('button')].map(b=>b.textContent+(b.getAttribute('aria-pressed')==='true'?'*':''));o.note=d.querySelector('p').textContent;o.over=[...d.querySelectorAll('button,p,label')].some(b=>b.scrollWidth>b.clientWidth+1||b.getBoundingClientRect().right>innerWidth);
   d.querySelectorAll('button')[1].click();o.set=E('settings.tips');o.press=[...d.querySelectorAll('button')].map(b=>b.getAttribute('aria-pressed')).join();D.gameSettingsClose();
   window.__go('aso',300,20);window.__hud();const b=document.getElementById('m9tips');o.btn=[b.textContent];for(let i=0;i<3;i++){b.click();o.btn.push(b.textContent);}o.last=E('settings.tips');E('gameM9More')(true);await window.__w(200);const q=b.getBoundingClientRect();o.box=[q.left,q.top,q.right,q.bottom].map(Math.round);o.in=q.left>=0&&q.right<=innerWidth&&q.bottom<=innerHeight;return o;});
  ok('設定和「⋯」 '+lang+' '+W,r.def==='all'&&r.row&&r.b[0].endsWith('*')&&r.set==='key'&&r.press==='false,true,false'&&!r.over&&!r.over2&&r.last==='key'&&new Set(r.btn).size===3&&r.in&&(lang==='zh'||!/[\u3400-\u9fff]/.test(r.label+r.b+r.note+r.btn+r.cab)),r);
  if(SHOT){await pg.screenshot({path:SHOT+'/more_'+lang+'_'+W+'.png'});await pg.evaluate(()=>{window.__ev('gameM9More')(false);window.__dojo.gameSettingsOpen('view');});await pg.waitForTimeout(500);await pg.screenshot({path:SHOT+'/set_'+lang+'_'+W+'.png'});}});
 const p=res.filter(r=>r[1]).length;console.log(`SUMMARY 開車提示 ${p}/${res.length} ${p===res.length?'PASS':'FAIL'}`);process.exit(p===res.length?0:1);})();
