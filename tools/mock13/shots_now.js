// [1.3-UIMOCK] 改前截圖：關卡選單、駕駛畫面（HUD）、結果頁（有失誤）、設定 → 操作
// 用法：CHROMIUM=… flock /home/claude/wk/chromium.lock node tools/mock13/shots_now.js <p|l> → tools/work/mock13/now/*.png
const O=process.argv[2]||'p';process.env.PAGE='appT.html';
const path=require('path'),fs=require('fs');const {open,frames}=require('../shots/lib');const env=require('../lib/env');
const PO=path.join(env.TOOLS,'work','mock13','now');fs.mkdirSync(PO,{recursive:true});
const INIT="try{for(const k of['lpTip','lpHint','tabhint','rotHint','tut'])localStorage.setItem('snowdojo.'+k,'1');}catch(e){}";
const [W,H]=O==='p'?[390,844]:[844,390];
const clickAny=(pg,ts,last)=>pg.evaluate(([ts,last])=>{const a=[...document.querySelectorAll('button,[role=button]')].filter(b=>b.offsetParent&&b.getBoundingClientRect().width>0&&ts.some(t=>b.textContent.includes(t)));const b=last?a[a.length-1]:a[0];if(!b)return false;b.click();return true;},[ts,last]);
(async()=>{const {br,pg,errs}=await open(W,H,2,{init:INIT,safe:O==='p'?[0,0,47,34]:[47,47,0,21]});
 const clean=()=>pg.evaluate(()=>{for(const e of document.querySelectorAll('.gm-tabhint'))e.remove();});
 const snap=async n=>{await clean();await frames(pg,3);await pg.screenshot({path:path.join(PO,O+'_'+n+'.png')});console.log('shot',n);};
 try{await pg.waitForTimeout(800);if(await pg.$('#gmConsentOK'))await pg.click('#gmConsentOK').catch(()=>{});await require('../first18/agree')(pg);await pg.waitForTimeout(400);
  console.log('c1',await clickAny(pg,[O==='p'?'直拿':'橫拿']));await pg.waitForTimeout(400);console.log('c2',await clickAny(pg,['會開到下雪'],true));await pg.waitForTimeout(600);
  // 假裝玩過幾關（有成績才看得出現在的標記樣式）
  await pg.evaluate(()=>{const D=window.__dojo;D.QL.sample=()=>{};D.QL.apply(0);});
  await pg.evaluate(()=>{const D=window.__dojo;D.openMenu();D.gameMenuTab('levels');});await pg.waitForTimeout(900);await snap('levels');
  await pg.evaluate(()=>{document.getElementById('menu').scrollTop=700;});await pg.waitForTimeout(300);await snap('levels2');
  await pg.evaluate(()=>{document.getElementById('menu').scrollTop=0;});
  for(const seg of ['路線','雪地']){console.log('seg',seg,await pg.evaluate(t=>{const b=[...document.querySelectorAll('#menu button')].find(b=>b.offsetParent&&b.textContent.trim()===t);if(b)b.click();return !!b;},seg));await pg.waitForTimeout(500);await snap('levels_'+(seg==='路線'?'route':'snow'));}
  // 設定 → 操作（「更多」的設定頁）
  await pg.evaluate(()=>{window.__dojo.gameMenuTab('settings');});await pg.waitForTimeout(500);await snap('settings_tab');
  await pg.evaluate(()=>{window.__dojo.gameSettingsOpen?window.__dojo.gameSettingsOpen('ctrl'):0;});await pg.waitForTimeout(600);await snap('settings_ctrl');
  await pg.evaluate(()=>{const e=document.getElementById('gmSettings');e.scrollTop+=e.clientHeight-120;});await pg.waitForTimeout(300);await snap('settings_ctrl2');
  await pg.evaluate(()=>{const b=document.getElementById('gmSetX');b&&b.click();});await pg.waitForTimeout(300);
  // 駕駛畫面：輕井澤路線開 25 秒
  await pg.evaluate(()=>{const D=window.__dojo;D.manual=true;D.startLevel(D.LEVELS.findIndex(l=>l.key==='karuizawa'));let t=0;while(D.state()!=='run'&&t<10){D.runFrame(1/60,D.coachPolicy());t+=1/60;}t=0;while(D.state()==='run'&&t<25){D.runFrame(1/60,D.coachPolicy());t+=1/60;}});
  await pg.waitForTimeout(600);await pg.evaluate(()=>{const h=document.getElementById('hud');h&&h.classList.remove('v23-calm');});await snap('hud');
  // 結果頁（ABS 鹿：看到鹿後 1.6 秒才踩煞車、中途放開一次）
  await pg.evaluate(()=>{const D=window.__dojo;D.manual=true;D.startLevel(D.LEVELS.findIndex(l=>l.key==='abs'));let t=0,trig=null;
   while(D.state()==='run'&&t<70){const p=D.coachPolicy();if(trig==null&&p.brk>0.2)trig=t;if(trig==null||t<trig+1.6){p.brk=0;}else if(t>trig+2.3&&t<trig+2.7){p.brk=0;}else{p.brk=1;p.thr=0;}D.runFrame(1/60,p);t+=1/60;}});
  await pg.waitForTimeout(1500);await pg.evaluate(()=>{const c=document.getElementById('fx17cel');if(c)c.remove();});await pg.waitForTimeout(2600);await snap('result');
  console.log('res',await pg.evaluate(()=>{const R=document.getElementById('result');return {h:R.scrollHeight,lr:window.__dojo.lastResult&&JSON.stringify(window.__dojo.lastResult()).slice(0,400),ms:(window.__v23mistakes||[]).length,jump:(document.getElementById('v23Jump')||{}).textContent};}));
  for(const y of [1,2,3]){await pg.evaluate(y=>{const R=document.getElementById('result');R.scrollTop=y*(R.clientHeight-80);},y);await pg.waitForTimeout(250);await snap('result'+(y+1));}
 }catch(e){console.log('ERR',e.message);}console.log('errs',errs);await br.close();})();
