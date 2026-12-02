// v20：審查必改項目，每項一個斷言（文字搜尋或行為檢查），列出 PASS／FAIL
const {chromium}=require('playwright-core');const fs=require('fs');
const exe=require('../lib/env').exe;
const route=async pg=>{await pg.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(require('../lib/env').three,'utf8'),contentType:'application/javascript'}));await pg.route('https://fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));};
const TF=process.env.TF||'test.html',EN=/(^|\/)en_/.test(TF),TC=TF.replace('test.html','testC.html'),IDX=require('../lib/env').index;
const CAP=fs.readFileSync(require('../lib/env').tapp,'utf8').match(/const CAP=`([\s\S]*?)`;/)[1];
const res=[];const ok=(id,cond,info)=>{res.push([id,!!cond,info]);console.log((cond?'PASS':'FAIL').padEnd(5),id.padEnd(14),info==null?'':JSON.stringify(info).slice(0,300));};
(async()=>{const br=await chromium.launch({executablePath:exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
const H=fs.readFileSync(IDX,'utf8').replace(/\/\* \[I18N\] v24[\s\S]*?\/\* \[I18N\] v24 end \*\//,'');/* l10n2：英文字典的中文 key 不算進原始碼字數檢查 */const has=(t,n)=>{const c=H.split(t).length-1;return n==null?c>0:c===n;};
// ---------- r1 內容（文字） ----------
ok('r1-E1',has('由布院 IC',0)&&(H.split('湯布院 IC').length-1)>=5,   // 1.2：N1 導航地名表多了幾處「湯布院 IC」，只要不出現「由布院 IC」
 {yufuIC:H.split('湯布院 IC').length-1});
ok('r1-E2',has('乾燥路面大約 18 公尺（不含反應時間）')&&!has('乾燥路面大約 14 公尺'));
ok('r1-E3',has('時速 30 在冰上也要 40 公尺以上才停得住')&&!has('50 公尺以上才停得住'));
ok('r1-S1',has('「左折可」（白底藍箭頭）')&&!has('沒有「紅燈右轉」'));
ok('r1-S2',!has('5 分鐘內上下客')&&H.split('上下客，或 5 分鐘內的裝卸貨可以').length-1>=3);
ok('r1-S3',!has('台灣多用雙黃線表示禁止跨越')&&has('和台灣的黃實線意思接近'));
ok('r1-S4',has('國道 58 號 → 449 號（海邊）')&&has("'終點 料金所'")&&!has("'出口 左側'"));
ok('r1-S5',has("name:'名古屋 → 白川鄉'")&&has('沒有經過高山市區')&&has('雙向通行（對向車就在旁邊車道）'));
ok('r1-S6',has('群馬・長野縣界碓氷一帶')&&!has('長野縣碓氷一帶'));
ok('r1-S7',has('經首都高或圏央道接關越道、上信越道'));
ok('r1-S8',has('11 月下旬起清晨可能結霜')&&!has('12 月後才可能結冰'));
ok('r1-S9',has("plate:'ETC 20km/h'")&&has("plate:'上り坂 8%'")&&!has('ETC 減速')&&!has('登坂 8%'));
ok('r1-S10',has('夏、秋、冬的熱門自駕路線')&&!has('四季的熱門自駕路線'));
ok('r1-S11',has('塞車車尾提醒後車')&&!has('日本行駛中不會開雙黃燈'));
ok('r1-S13',has('輕自動車較晚'));
ok('r1-S14',!has('4 點多')&&has('4 點左右'));
// ---------- r2（文字部分） ----------
ok('r2-D1',has('乾燥路面約 9～10 公尺停住，濕路面約 11～12 公尺')&&has('約是乾燥的 1.2 倍')&&!has('1.3 倍以上'));
ok('r2-D2',has('a:m<=52&&c<2')&&has('a:m<=42}'));
ok('r2-D3',has('q.v-5.5*dt'));
ok('r2-D5',has('飛騨清見～白川郷平常速限 70'));
ok('r2-E2E3-src',has('if(gap<gameGapLim())coach('));
// ---------- r4／r5（文字部分） ----------
ok('r4-1-5',has('行前檢定',0)&&has('行前練習完成證明'));
ok('r4-1-3',has('除星光工作室有故意或重大過失')&&!has('對因使用本 App 所生之損害不負賠償責任'));
ok('r4-terms',has("TERMS_VERSION='2026-10-16.2'")||has("TERMS_VERSION='2026-10-20.1'")||has("TERMS_VERSION='2026-10-21.1'"));   // l10n2：IAP 事先同意，條款升版
ok('r5-text',!has('開車時可按')&&!has('手機或電腦內建'),{});
ok('ver',has("const GAME_VERSION='28.1'"));   // v21：版本號更新
const open=async(file,vw,vh,mobile,init)=>{const ctx=await br.newContext(mobile?{viewport:{width:vw,height:vh},deviceScaleFactor:2,isMobile:true,hasTouch:true}:{viewport:{width:vw||1000,height:vh||640}});const pg=await ctx.newPage();
 pg.on('pageerror',e=>errs.push(e.message));if(init)await pg.addInitScript(init);await route(pg);await pg.goto('file://'+process.cwd()+'/'+file,{timeout:240000,waitUntil:'domcontentloaded'});
 await pg.waitForFunction(()=>window.__dojo&&window.__dojo.gameSettingsOpen&&window.__dojo.LEVELS.some(l=>l.key==='hwy'),null,{timeout:240000});await pg.waitForTimeout(1500);return[ctx,pg];};
// ---------- 行為：桌機 ----------
{const[ctx,pg]=await open(TF);
 const r=await pg.evaluate(async()=>{const D=window.__dojo,o={};const idx=k=>D.LEVELS.findIndex(l=>l.key===k);const wait=t=>new Promise(r=>setTimeout(r,t));
  // r3-1 路線卡地區名
  D.openMenu();D.gameMenuTab('home');o.cards=[...document.querySelectorAll('.g19-rscroll .gm-hcard small')].map(s=>s.textContent);
  // r2-E1 輪胎
  D.g19SeasonSet('other');const t={};D.openBrief(idx('start'));t.start=D.settings.tires;D.openBrief(idx('biei'));t.biei=D.settings.tires;D.openBrief(idx('free'));t.free=D.settings.tires;
  D.openBrief(idx('okinawa'));t.okinawa=D.settings.tires;D.openBrief(idx('hwy'));t.hwy=D.settings.tires;D.openMenu();t.menu=D.settings.tires;o.tires=t;
  // 簡報：手動換夏季胎 → 警示
  D.openBrief(idx('abs'));D.gameSettingsOpen('car');document.querySelector('#gmSettings .seg[data-set="tires"] [data-v="summer"]').click();D.gameSettingsClose();await wait(50);
  const w=document.getElementById('g20tw');o.briefWarn=!!w&&!w.hidden&&/夏季胎|Summer tires/.test(w.textContent);o.globalKept=(D.openMenu(),D.settings.tires);
  D.openBrief(idx('abs'));o.levelKept=D.settings.tires;D.manual=true;document.getElementById('brGo').click();await wait(30);D.updateHud();o.hudWarn=/⚠/.test(document.getElementById('hMu').textContent);
  // 冬用タイヤ規制 路線夏季胎最高 B
  const fake={boards:[{lines:['冬用タイヤ規制','x']}],evaluate:()=>({grade:'A',lines:[]})};D.settings.tires='summer';window.__dojo.G20&&0;
  const g20w=window.__dojo.v19TiresFor;o.capB=(()=>{const lv=D.LEVELS[idx('gifu')];lv._g20ev=false;const ev=lv.evaluate;lv.evaluate=()=>({grade:'A',lines:[]});try{D.openBrief(idx('gifu'));D.settings.tires='summer';document.getElementById('brGo').click();const r=D.LEVELS[idx('gifu')].evaluate({},null);return r.grade;}finally{}})();
  D.openMenu();
  // r2-E2／E3
  D.startLevel(idx('okinawa'));o.gapOk=D.gameGapLim();D.startLevel(idx('biei'));o.gapBiei=D.gameGapLim();D.startLevel(idx('karuizawa'));o.gapKz=D.gameGapLim();D.startLevel(idx('rules'));o.gapOther=D.gameGapLim();
  // r2-E4
  D.startLevel(idx('hwy'));o.e4={reason:D.crashReason({stuckT:0,crashScrape:false,d:0}),lines:D.failLines('crash')};
  // r2-D4 岐阜白天
  D.openBrief(idx('gifu'));o.gifuSurf=[1800,2100,2600].map(s=>D.L().surf(s));D.openMenu();
  // r3-4 題庫按鈕
  D.openBrief(idx('judge3'));await wait(700);o.quizGo=document.getElementById('brGo').textContent;D.openMenu();
  // r3-7／10 下一關、關數
  localStorage.setItem('snowdojo.tut','1');D.openMenu();D.gameMenuTab('home');if(document.documentElement.lang==='en')await wait(400);/* [1.2-N3] 英文翻譯是 DOM 變動後才換，等一下再讀 */o.homeNext=document.querySelector('.g19-next b').textContent;o.homeTag=document.querySelector('.g19-next small').textContent;
  const nx=document.querySelector('#levels .lv.next');o.levelsNext=nx&&nx.querySelector('.t').textContent;o.nextBadge=nx&&getComputedStyle(nx,'::before').content;
  o.basicHead=document.querySelector('.gm-lvgrp[data-g="basic"] h3').textContent;o.lede=document.querySelector('#menu .lede').textContent;o.certMiss=document.querySelector('.g19-certs .gm-hcard b').textContent;
  o.prog=document.getElementById('gmProgAll').textContent;
  // r3-8 底部動作列
  D.openBrief(idx('rules'));const bb=document.getElementById('brGo').parentNode,br0=bb.getBoundingClientRect();o.briefBar={pos:getComputedStyle(bb).position,bottom:Math.round(innerHeight-br0.bottom),h:Math.round(br0.height)};
  D.startLevel(idx('abs'));D.finish({grade:'X',title:'t',stats:[],lines:['a','b']});await wait(1600);const rb=document.getElementById('rsNext').parentNode,rr=rb.getBoundingClientRect();o.resultBar={pos:getComputedStyle(rb).position,bottom:Math.round(innerHeight-rr.bottom)};
  // r3-11 挑戰
  o.rsBest=(document.querySelector('#gmRsStars .gm-rsbest')||{}).textContent;
  // r4
  o.terms=D.GTERMS.slice();o.priv=D.GPRIVACY.slice();o.lic=D.gameLicenseHTML();o.font=D.gameFontLine();
  D.gameAboutOpen();o.about=document.getElementById('gmAbout').innerText;D.gameAboutClose();
  // r3 建議：題庫回饋、HUD 文字
  D.startLevel(idx('judge3'));{const Q=D.JUDGE_Q3[0];const bs=[...document.querySelectorAll('#gqOpts button')];(bs.find(b=>b.textContent!==Q.o[Q.a])||bs[0]).click();}o.qres=document.getElementById('gqRes').innerHTML;
  o.snowBtn=document.getElementById('tSnow').textContent;o.canvasLabel=document.querySelector('canvas[aria-label]')&&document.querySelector('canvas[aria-label]').getAttribute('aria-label');
  o.tutLevel=D.LEVELS[D.gameTutLevel()].key;
  return o;});
 ok('r3-1',r.cards.length>=6&&r.cards.every(t=>!/okinawa|biei|gifu|kyushu/.test(t))&&['沖繩','北海道','岐阜','大分'].every(x=>r.cards.some(t=>t.includes(x))),r.cards);
 ok('r2-E1-default',r.tires.start==='stud'&&r.tires.biei==='stud'&&r.tires.free==='stud'&&r.tires.okinawa==='summer'&&r.tires.hwy==='summer'&&r.tires.menu==='summer',r.tires);
 ok('r2-E1-warn',r.briefWarn&&r.hudWarn&&r.globalKept==='summer'&&r.levelKept==='summer',{b:r.briefWarn,h:r.hudWarn,g:r.globalKept,l:r.levelKept});
 ok('r2-E1-gifuB',r.capB==='B',r.capB);
 ok('r2-E2',r.gapOk===2,r.gapOk);ok('r2-E3',r.gapBiei===4&&r.gapKz===4&&r.gapOther===3,[r.gapBiei,r.gapKz,r.gapOther]);
 ok('r2-E4',/護欄/.test(r.e4.reason)&&/護欄/.test(r.e4.lines[0])&&!/雪/.test(r.e4.lines.join('')),r.e4);
 ok('r2-D4',r.gifuSurf.every(k=>k!=='slush'),r.gifuSurf);
 ok('r3-4',r.quizGo===(EN?'Start quiz':'開始作答'),r.quizGo);
 ok('r3-7',r.homeNext===r.levelsNext&&/下一關|Next/.test(r.nextBadge),{home:r.homeNext,levels:r.levelsNext,badge:r.nextBadge});
 ok('r3-10',/已完成 0／5|第 1 關（共 5 關）|level 1 of 5/.test(r.homeTag)&&/0\/5/.test(r.basicHead)&&/基礎必練 5 關|5 Basics levels/.test(r.lede)&&/還差 5 關|5 more to go/.test(r.certMiss),{tag:r.homeTag,head:r.basicHead,cert:r.certMiss,prog:r.prog});
 ok('r3-8',r.briefBar.pos==='fixed'&&r.briefBar.bottom<=1&&r.resultBar.pos==='fixed'&&r.resultBar.bottom<=1,{b:r.briefBar,r:r.resultBar});
 ok('r3-11',/挑戰 1 次|\b1 attempts?\b/.test(r.rsBest||'')&&!/完成 1 次|complet/i.test(r.rsBest||''),r.rsBest);
 ok('r4-1-3b',r.terms.some(t=>/除星光工作室有故意或重大過失/.test(t)));
 ok('r4-1-4',r.terms.some(t=>/第 2 條第 5 款/.test(t)&&/七日解除權/.test(t)));
 ok('r4-publisher',r.terms.some(t=>/星光工作室 Starlight Studio（個人開發者）/.test(t))&&/發行：星光工作室 Starlight Studio（個人開發者）/.test(r.about),{});
 ok('r4-privacy',['傾斜','回覆'].every(k=>r.priv.some(t=>t.includes(k))));
 ok('r4-web-fonts',/Noto Sans TC/.test(r.font)&&!/Capacitor/.test(r.lic));
 ok('r3-quote',/<b>/.test(r.qres)&&!/「「/.test(r.qres),r.qres);
 ok('r3-hud-text',r.snowBtn===(EN?'SNOW mode':'雪地模式')&&/日本自駕|Japan Drive Dojo/.test(r.canvasLabel||''),[r.snowBtn,r.canvasLabel]);
 ok('r3-warm',r.tutLevel==='city',r.tutLevel);
 await ctx.close();}
// ---------- 同意 → 聲音（testC） ----------
{const[ctx,pg]=await open(TC);await pg.evaluate(()=>document.getElementById('gmConsentOK').click());await pg.waitForTimeout(300);
 const r=await pg.evaluate(()=>{const D=window.__dojo;D.manual=true;D.startLevel(D.LEVELS.findIndex(l=>l.key==='rules'));D.updateHud();const b=document.getElementById('bSound');return{on:D.audio.on,text:b.textContent,pressed:b.getAttribute('aria-pressed')};});
 ok('r3-9',r.on&&r.text==='聲音：開'&&r.pressed==='true',r);await ctx.close();}
// ---------- 手機直拿：不提示橫放；橫向 HUD：速限牌不蓋檔位 ----------
{const[ctx,pg]=await open(TF,390,844,true);const r=await pg.evaluate(()=>{const D=window.__dojo;D.settings.holdPref='portrait';const idx=k=>D.LEVELS.findIndex(l=>l.key===k);D.openBrief(idx('rules'));const a=document.getElementById('brNote').textContent;
  D.settings.holdPref='landscape';D.openBrief(idx('judge3'));const b=document.getElementById('brNote').textContent;D.openBrief(idx('rules'));const c=document.getElementById('brNote').textContent;return{portrait:a,quiz:b,landscapePref:c};});
 ok('r3-3',!/橫放/.test(r.portrait)&&!/橫放/.test(r.quiz)&&/橫放/.test(r.landscapePref),r);await ctx.close();}
{const[ctx,pg]=await open(TF,844,390,true);const r=await pg.evaluate(async()=>{const D=window.__dojo;D.manual=true;D.startLevel(D.LEVELS.findIndex(l=>l.key==='rules'));D.teleport(60,30/3.6);for(let i=0;i<30;i++)D.runFrame(1/60,{thr:0.2,brk:0,steer:0,analog:true});
  D.hud();D.updateHud();await new Promise(r=>setTimeout(r,400));D.updateHud();const lim=document.getElementById('gmLim').getBoundingClientRect(),g=document.getElementById('m9gear').getBoundingClientRect();
  const hit=!(lim.right<=g.left||lim.left>=g.right||lim.bottom<=g.top||lim.top>=g.bottom);return{lim:[lim.left,lim.top,lim.right,lim.bottom].map(Math.round),gear:[g.left,g.top,g.right,g.bottom].map(Math.round),hit,shown:!document.getElementById('gmLim').hidden};});
 ok('r3-6',r.shown&&!r.hit,r);await pg.screenshot({path:'v20_hud_land.png'});await ctx.close();}
// ---------- App 模式：授權、隱私、關於、鍵盤字樣 ----------
{const[ctx,pg]=await open(TF,390,844,true,CAP);const r=await pg.evaluate(()=>{const D=window.__dojo;D.gameAboutOpen();const about=document.getElementById('gmAbout').innerText;D.gameAboutClose();
  return{lic:D.gameLicenseHTML(),font:D.gameFontLine(),priv:D.GPRIVACY.join('|'),about,padTips:D.LEVELS.find(l=>l.key==='pad').tips.join('|'),look:[...document.querySelectorAll('#gmSettings p')].map(p=>p.textContent).filter(t=>/環顧/.test(t)).join('|')};});
 ok('r4-1-6',/Capacitor/.test(r.lic)&&/Drifty/.test(r.lic)&&!/Noto Sans/.test(r.lic)&&/Barlow/.test(r.lic)&&!/Noto/.test(r.font),{font:r.font});
 ok('r4-priv-app',/iCloud/.test(r.priv));
 ok('app-about',/App 版本 1\.3\.0　·　發行[\s\S]*內容版本 28\.1/.test(r.about));
 ok('r5-keyboard',!/鍵盤/.test(r.padTips)&&!/桌機/.test(r.look),{look:r.look});
 await ctx.close();}
const f=res.filter(x=>!x[1]);console.log('\nSUMMARY',res.length-f.length+'/'+res.length,'pass',f.length?'FAIL: '+f.map(x=>x[0]).join(','):'');
console.log('errs',errs.slice(0,6));await br.close();})();
