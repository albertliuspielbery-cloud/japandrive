// [1.3-QTIP] 畫質／流暢度提示設計稿截圖：設定 → 畫面、開車中「⋯」、暫停、駕駛畫面
// 用法：CHROMIUM=… flock /home/claude/wk/chromium.lock node tools/qtip/shots.js <p|l> <now|A|B|C> [zh|en]
//   now＝現況；A／B／C＝原型方案（頁面先設 window.__QTIP_PLAN，原型程式只在有設時才動作）→ tools/work/qtip/<方案>/<p|l>_*.png
const O=process.argv[2]||'p',PLAN=process.argv[3]||'now',LANG=process.argv[4]||'zh';process.env.PAGE=LANG==='en'?'en_appT.html':'appT.html';
const path=require('path'),fs=require('fs');const {open,frames}=require('../shots/lib');const env=require('../lib/env');
const PO=path.join(env.TOOLS,'work','qtip',PLAN+(LANG==='en'?'_en':''));fs.mkdirSync(PO,{recursive:true});
const INIT="try{for(const k of['lpTip','lpHint','tabhint','rotHint','tut'])localStorage.setItem('snowdojo.'+k,'1');localStorage.removeItem('snowdojo.qtip');}catch(e){}"+(PLAN!=='now'?"window.__QTIP_PLAN='"+PLAN+"';":'');
const [W,H]=O==='p'?[393,852]:[852,393];
const clickAny=(pg,ts,last)=>pg.evaluate(([ts,last])=>{const a=[...document.querySelectorAll('button,[role=button]')].filter(b=>b.offsetParent&&b.getBoundingClientRect().width>0&&ts.some(t=>b.textContent.includes(t)));const b=last?a[a.length-1]:a[0];if(!b)return false;b.click();return true;},[ts,last]);
(async()=>{const {br,pg,errs}=await open(W,H,2,{init:INIT,safe:O==='p'?[0,0,59,34]:[59,59,0,21]});let stk=0;pg.on('pageerror',e=>{if(stk++<1)console.log('STACK',e.stack);});
 const clean=()=>pg.evaluate(()=>{for(const e of document.querySelectorAll('.gm-tabhint'))e.remove();for(const e of document.querySelectorAll('.count'))e.style.visibility='hidden';});
 const snap=async n=>{await clean();await frames(pg,3);await pg.screenshot({path:path.join(PO,O+'_'+n+'.png')});console.log('shot',n);};
 const drive=(key,sec)=>pg.evaluate(([key,sec])=>{const D=window.__dojo;D.manual=true;D.startLevel(D.LEVELS.findIndex(l=>l.key===key));let t=0;while(D.state()!=='run'&&t<10){D.runFrame(1/60,D.coachPolicy());t+=1/60;}t=0;while(D.state()==='run'&&t<sec){D.runFrame(1/60,D.coachPolicy());t+=1/60;}},[key,sec]);
 try{await pg.waitForTimeout(800);if(await pg.$('#gmConsentOK'))await pg.click('#gmConsentOK').catch(()=>{});await pg.waitForTimeout(400);
  console.log('c1',await clickAny(pg,[O==='p'?'直拿':'橫拿',O==='p'?'Portrait':'Landscape']));await pg.waitForTimeout(400);console.log('c2',await clickAny(pg,['會開到下雪','snow'],true));await pg.waitForTimeout(600);
  await pg.evaluate(()=>{const D=window.__dojo;D.QL.sample=()=>{};D.QL.apply(0);});
  // 主選單（方案 B 第一次開 App 的提示條在這裡）
  await pg.evaluate(()=>{const D=window.__dojo;D.openMenu();D.gameMenuTab('home');});await pg.waitForTimeout(900);
  if(PLAN.includes('B'))await pg.evaluate(()=>window.__qtip&&window.__qtip.first());await pg.waitForTimeout(500);await snap('menu');await pg.evaluate(()=>window.__qtip&&window.__qtip.hide());await pg.waitForTimeout(300);
  // 設定 → 畫面
  if(PLAN!=='now')await pg.evaluate(()=>window.__qtip&&window.__qtip.fps(48));
  await pg.evaluate(()=>{window.__dojo.gameMenuTab('settings');});await pg.waitForTimeout(600);await snap('pane');
  const SEC=PLAN.includes('A')?'perf':'view';
  await pg.evaluate(s=>{window.__dojo.gameSettingsOpen(s);},SEC);await pg.waitForTimeout(800);await snap('set1');
  for(const y of [1,2,3,4]){const more=await pg.evaluate(()=>{const e=document.getElementById('gmSettings');const s=document.getElementById('gmSec_'+(document.getElementById('gmSec_perf')?'perf':'view'));const b=s.getBoundingClientRect();const before=e.scrollTop;e.scrollTop+=e.clientHeight-140;return e.scrollTop>before&&b.bottom>e.clientHeight;});if(!more)break;await pg.waitForTimeout(300);await snap('set'+(y+1));}
  if(PLAN.includes('A')){await pg.evaluate(()=>{const e=document.getElementById('gmSettings'),q=document.getElementById('qtLpHost');e.scrollTop+=q.getBoundingClientRect().top-e.getBoundingClientRect().top-(innerHeight>innerWidth?190:110);});await pg.waitForTimeout(300);await snap('set_state');}
  if(PLAN.includes('A')){await pg.evaluate(()=>window.__qtip&&window.__qtip.openDetail());await pg.waitForTimeout(400);await snap('set_detail');}
  await pg.evaluate(()=>{const b=document.getElementById('gmSetX');b&&b.click();});await pg.waitForTimeout(400);
  // 駕駛畫面：輕井澤 20 秒
  await drive('karuizawa',20);await pg.waitForTimeout(500);await pg.evaluate(()=>{const h=document.getElementById('hud');h&&h.classList.remove('v23-calm');});await snap('hud');
  // 開車中自動降級的提示（方案 B）
  if(PLAN==='now'){await pg.evaluate(()=>window.__qtip.toast('已自動降低畫質'));await pg.waitForTimeout(600);await snap('hud_drop');await pg.waitForTimeout(3200);}
  if(PLAN.includes('B')){await pg.evaluate(()=>window.__qtip&&window.__qtip.drop());await pg.waitForTimeout(500);await snap('hud_drop');await pg.evaluate(()=>window.__qtip&&window.__qtip.hide());}
  // 「⋯」更多
  const mo=await pg.evaluate(()=>{const b=document.getElementById('m9moreBtn');if(!b||!b.offsetParent)return false;b.click();return true;});console.log('more',mo);if(mo){await pg.waitForTimeout(400);await snap('more');await pg.evaluate(()=>document.getElementById('m9moreBtn').click());}
  // 暫停
  await pg.evaluate(()=>document.getElementById('bPause').click());await pg.waitForTimeout(300);
  console.log('st',await pg.evaluate(()=>window.__dojo.state()));
  if(await pg.evaluate(()=>window.__dojo.state())!=='pause'){await pg.keyboard.press('Escape');await pg.waitForTimeout(300);}
  if(PLAN!=='now')await pg.evaluate(()=>window.__qtip&&window.__qtip.fps(48));await pg.waitForTimeout(400);await snap('pause');
  if(PLAN.includes('C')){await pg.evaluate(()=>window.__qtip&&window.__qtip.pick('fast'));await pg.waitForTimeout(500);await snap('pause_fast');}
 }catch(e){console.log('ERR',e.message);}console.log('errs',errs);await br.close();})();
