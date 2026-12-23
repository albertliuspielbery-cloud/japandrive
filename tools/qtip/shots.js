// [1.3-QTIP] 畫質與流暢度：改前／改後截圖（設定分頁、設定頁、首頁提示、開車中降畫質提示、暫停後的「現在的狀態」）
// 用法：CHROMIUM=… flock /home/claude/wk/chromium.lock node tools/qtip/shots.js <p|l> <now|final> [zh|en]
//   now＝改前：先用改前的 index.html 產生測試頁到另一個 WORK（見 tools/qtip/base.sh），WORK=<那個資料夾> 再跑
//   final＝改後（這個分支）→ tools/work/qtip/<now|final>[_en]/<p|l>_*.png
const O=process.argv[2]||'p',TAG=process.argv[3]||'final',LANG=process.argv[4]||'zh';process.env.PAGE=LANG==='en'?'en_appT.html':'appT.html';
const path=require('path'),fs=require('fs');const {open,frames}=require('../shots/lib');const env=require('../lib/env');
const PO=path.join(env.TOOLS,'work','qtip',TAG+(LANG==='en'?'_en':''));fs.mkdirSync(PO,{recursive:true});
const INIT="try{for(const k of['lpTip','lpHint','tabhint','rotHint','tut'])localStorage.setItem('snowdojo.'+k,'1');localStorage.removeItem('snowdojo.qtip');}catch(e){}";
const [W,H]=O==='p'?[393,852]:[852,393];const NEW=TAG!=='now';
const clickAny=(pg,ts,last)=>pg.evaluate(([ts,last])=>{const a=[...document.querySelectorAll('button,[role=button]')].filter(b=>b.offsetParent&&b.getBoundingClientRect().width>0&&ts.some(t=>b.textContent.includes(t)));const b=last?a[a.length-1]:a[0];if(!b)return false;b.click();return true;},[ts,last]);
(async()=>{const {br,pg,errs}=await open(W,H,2,{init:INIT,safe:O==='p'?[0,0,59,34]:[59,59,0,21]});
 const clean=()=>pg.evaluate(()=>{for(const e of document.querySelectorAll('.gm-tabhint'))e.remove();for(const e of document.querySelectorAll('.count'))e.style.visibility='hidden';});
 const snap=async n=>{await clean();await frames(pg,3);await pg.screenshot({path:path.join(PO,O+'_'+n+'.png')});console.log('shot',n);};
 const drive=(key,sec)=>pg.evaluate(([key,sec])=>{const D=window.__dojo;D.manual=true;D.startLevel(D.LEVELS.findIndex(l=>l.key===key));let t=0;while(D.state()!=='run'&&t<10){D.runFrame(1/60,D.coachPolicy());t+=1/60;}t=0;while(D.state()==='run'&&t<sec){D.runFrame(1/60,D.coachPolicy());t+=1/60;}},[key,sec]);
 const scrollTo=(id,off)=>pg.evaluate(([id,off])=>{const e=document.getElementById('gmSettings'),q=document.getElementById(id);if(!q)return false;e.scrollTop+=q.getBoundingClientRect().top-e.getBoundingClientRect().top-off;return true;},[id,off]);
 try{await pg.waitForTimeout(800);if(await pg.$('#gmConsentOK'))await pg.click('#gmConsentOK').catch(()=>{});await require('../first18/agree')(pg);await pg.waitForTimeout(400);
  console.log('c1',await clickAny(pg,[O==='p'?'直拿':'橫拿',O==='p'?'Portrait':'Landscape']));await pg.waitForTimeout(400);console.log('c2',await clickAny(pg,['會開到下雪','snow'],true));await pg.waitForTimeout(600);
  await pg.evaluate(()=>{const D=window.__dojo;D.QL.sample=()=>{};D.QL.apply(0);});
  // 首頁（改後：第一次練完一關回首頁的提示卡）
  await pg.evaluate(()=>{const D=window.__dojo;D.openMenu();D.gameMenuTab('home');});await pg.waitForTimeout(900);
  if(NEW)await pg.evaluate(()=>window.__dojo.qtipFirst(true));await pg.waitForTimeout(500);await snap('menu');if(NEW)await pg.evaluate(()=>window.__dojo.qtipBarHide());await pg.waitForTimeout(300);
  // 底部「設定」分頁
  await pg.evaluate(()=>{window.__dojo.gameMenuTab('settings');});await pg.waitForTimeout(600);await snap('pane');
  // 設定頁
  await pg.evaluate(s=>{window.__dojo.gameSettingsOpen(s);},NEW?'perf':'view');await pg.waitForTimeout(800);await snap('set1');
  if(NEW){await scrollTo('qtLpHost',O==='p'?190:110);await pg.waitForTimeout(300);await snap('set_state');
   await pg.evaluate(()=>{const d=document.getElementById('qtAdv');d.open=true;});await scrollTo('qtAdv',O==='p'?150:100);await pg.waitForTimeout(400);await snap('set_detail');}
  else{await pg.evaluate(()=>{const e=document.getElementById('gmSettings');e.scrollTop+=e.clientHeight-140;});await pg.waitForTimeout(300);await snap('set2');}
  await pg.evaluate(()=>{const b=document.getElementById('gmSetX');b&&b.click();});await pg.waitForTimeout(400);
  // 駕駛畫面：輕井澤 20 秒
  await drive('karuizawa',20);await pg.waitForTimeout(500);await pg.evaluate(()=>{const h=document.getElementById('hud');h&&h.classList.remove('v23-calm');});await snap('hud');
  // 開車中自動降畫質的提示：改前＝原本的小字（__ev 呼叫原本的 hqToast），改後＝提示條
  if(NEW){await pg.evaluate(()=>window.__dojo.qtipDrop(true));await pg.waitForTimeout(500);await snap('hud_drop');await pg.evaluate(()=>window.__dojo.qtipBarHide());}
  else if(await pg.evaluate(()=>!!window.__ev)){await pg.evaluate(()=>window.__ev("hqToast('已自動降低畫質')"));await pg.waitForTimeout(600);await snap('hud_drop');await pg.waitForTimeout(3200);}
  // 讓畫面真的跑幾秒（App 量每秒張數用），再暫停 → 設定 → 現在的狀態
  await pg.evaluate(()=>{window.__dojo.manual=false;});await pg.waitForTimeout(4500);
  await pg.evaluate(()=>document.getElementById('bPause').click());await pg.waitForTimeout(500);await snap('pause');
  if(NEW){await pg.evaluate(()=>window.__dojo.gameSettingsOpen('perf'));await pg.waitForTimeout(600);await scrollTo('qtLpHost',O==='p'?190:110);await pg.waitForTimeout(300);await snap('set_state_run');
   console.log('fps',await pg.evaluate(()=>window.__dojo.QTIP.fps));}
 }catch(e){console.log('ERR',e.message);}console.log('errs',errs);await br.close();})();
