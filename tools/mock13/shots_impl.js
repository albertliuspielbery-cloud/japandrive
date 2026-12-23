// [1.3-UI] 實作後截圖（中文，App 打包頁 appT）：關卡地圖、地區清單、駕駛畫面配置、結果頁重點卡
// 用法：CHROMIUM=… flock /home/claude/wk/chromium.lock node tools/mock13/shots_impl.js <p|l> → tools/work/mock13/impl/*.png
const O=process.argv[2]||'p';process.env.PAGE='appT.html';
const path=require('path'),fs=require('fs');const {open,frames}=require('../shots/lib');const env=require('../lib/env');
const PO=path.join(env.TOOLS,'work','mock13','impl');fs.mkdirSync(PO,{recursive:true});
const INIT="try{for(const k of['lpTip','lpHint','tabhint','rotHint','tut'])localStorage.setItem('snowdojo.'+k,'1');}catch(e){}";
const [W,H]=O==='p'?[390,844]:[844,390];
const clickAny=(pg,ts,last)=>pg.evaluate(([ts,last])=>{const a=[...document.querySelectorAll('button,[role=button]')].filter(b=>b.offsetParent&&b.getBoundingClientRect().width>0&&ts.some(t=>b.textContent.includes(t)));const b=last?a[a.length-1]:a[0];if(!b)return false;b.click();return true;},[ts,last]);
(async()=>{const {br,pg,errs}=await open(W,H,2,{init:INIT,safe:O==='p'?[0,0,47,34]:[47,47,0,21]});
 const snap=async n=>{await pg.evaluate(()=>{for(const e of document.querySelectorAll('.gm-tabhint'))e.remove();});await frames(pg,3);await pg.screenshot({path:path.join(PO,O+'_'+n+'.png')});console.log('shot',n);};
 try{await pg.waitForTimeout(800);if(await pg.$('#gmConsentOK'))await pg.click('#gmConsentOK').catch(()=>{});await require('../first18/agree')(pg);await pg.waitForTimeout(400);
  await clickAny(pg,[O==='p'?'直拿':'橫拿']);await pg.waitForTimeout(400);await clickAny(pg,['會開到下雪'],true);await pg.waitForTimeout(600);
  await pg.evaluate(()=>{const D=window.__dojo;D.QL.sample=()=>{};D.QL.apply(0);const b=D.best();Object.assign(b,{rules:'A',hwy:'B',start:'A',abs:'B',cross:'C',sapporo:'A',karuizawa:'B'});D.openMenu();D.gameMenuTab('home');D.gameMenuTab('levels');});
  await pg.waitForTimeout(900);await snap('map');
  await pg.evaluate(()=>{document.querySelector('#u13Map .u13-pin[data-r="hok"]').click();});await pg.waitForTimeout(500);
  if(O==='p')await pg.evaluate(()=>{const s=document.getElementById('u13Sheet');s.scrollIntoView({block:'end'});});await pg.waitForTimeout(300);await snap('map_sheet');
  await pg.evaluate(()=>{const D=window.__dojo;D.U13.mapSel=null;D.gameMenuTab('settings');D.gameSettingsOpen('ctrl');});await pg.waitForTimeout(500);await snap('settings_row');
  await pg.evaluate(()=>document.getElementById('u13HudRow').click());await pg.waitForTimeout(600);await snap('editor');
  await pg.evaluate(()=>{document.getElementById('u13Lh').click();});await pg.waitForTimeout(300);await snap('editor_lh');
  await pg.evaluate(()=>{document.getElementById('u13EdX').click();window.__dojo.gameSettingsClose();});await pg.waitForTimeout(300);
  await pg.evaluate(()=>{const D=window.__dojo;D.manual=true;D.startLevel(D.LEVELS.findIndex(l=>l.key==='abs'));let t=0,trig=null;
   while(D.state()==='run'&&t<70){const p=D.coachPolicy();if(trig==null&&p.brk>0.2)trig=t;if(trig==null||t<trig+1.6){p.brk=0;}else if(t>trig+2.3&&t<trig+2.7){p.brk=0;}else{p.brk=1;p.thr=0;}D.runFrame(1/60,p);t+=1/60;}});
  await pg.waitForFunction(()=>!document.getElementById('result').hidden,null,{timeout:20000}).catch(()=>{});await pg.waitForTimeout(1500);await pg.evaluate(()=>{const c=document.getElementById('fx17cel');if(c)c.remove();});await pg.waitForTimeout(2500);await snap('result');
  await pg.evaluate(()=>document.getElementById('u13More').click());await pg.waitForTimeout(300);await snap('result_open');
 }catch(e){console.log('ERR',e.message);}console.log('errs',errs);await br.close();})();
