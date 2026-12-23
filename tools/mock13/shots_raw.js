// [1.3-UIMOCK] 設計稿用的原始畫面：沒有 HUD 的駕駛畫面、失誤那一刻的重播畫面（含／不含重播介面）
// 用法：CHROMIUM=… flock /home/claude/wk/chromium.lock node tools/mock13/shots_raw.js <p|l> → tools/work/mock13/raw/*.png
const O=process.argv[2]||'p';process.env.PAGE='appT.html';
const path=require('path'),fs=require('fs');const {open,frames}=require('../shots/lib');const env=require('../lib/env');
const PO=path.join(env.TOOLS,'work','mock13','raw');fs.mkdirSync(PO,{recursive:true});
const INIT="try{for(const k of['lpTip','lpHint','tabhint','rotHint','tut'])localStorage.setItem('snowdojo.'+k,'1');}catch(e){}";
const [W,H]=O==='p'?[390,844]:[844,390];
const clickAny=(pg,ts,last)=>pg.evaluate(([ts,last])=>{const a=[...document.querySelectorAll('button,[role=button]')].filter(b=>b.offsetParent&&b.getBoundingClientRect().width>0&&ts.some(t=>b.textContent.includes(t)));const b=last?a[a.length-1]:a[0];if(!b)return false;b.click();return true;},[ts,last]);
const HIDE='#hud,#touch,#coach,.overlay,#gmRep,.gm-rep,#result,#menu,#gmTabs,.u26-cap{visibility:hidden!important}';
(async()=>{const {br,pg,errs}=await open(W,H,2,{init:INIT,safe:O==='p'?[0,0,47,34]:[47,47,0,21]});
 const snap=async n=>{await frames(pg,3);await pg.screenshot({path:path.join(PO,O+'_'+n+'.png')});console.log('shot',n);};
 const hide=async on=>pg.evaluate(([on,css])=>{let s=document.getElementById('mk13hide');if(!s){s=document.createElement('style');s.id='mk13hide';document.head.appendChild(s);}s.textContent=on?css:'';},[on,HIDE]);
 try{await pg.waitForTimeout(800);if(await pg.$('#gmConsentOK'))await pg.click('#gmConsentOK').catch(()=>{});await require('../first18/agree')(pg);await pg.waitForTimeout(400);
  await clickAny(pg,[O==='p'?'直拿':'橫拿']);await pg.waitForTimeout(400);await clickAny(pg,['會開到下雪'],true);await pg.waitForTimeout(600);
  await pg.evaluate(()=>{const D=window.__dojo;D.QL.sample=()=>{};D.QL.apply(0);});
  // 選單背景
  await pg.evaluate(()=>{const D=window.__dojo;D.openMenu();D.gameMenuTab('levels');});await pg.waitForTimeout(700);await hide(true);await snap('menubg');await hide(false);
  // 駕駛畫面（輕井澤）
  await pg.evaluate(()=>{const D=window.__dojo;D.manual=true;D.startLevel(D.LEVELS.findIndex(l=>l.key==='karuizawa'));let t=0;while(D.state()!=='run'&&t<10){D.runFrame(1/60,D.coachPolicy());t+=1/60;}t=0;while(D.state()==='run'&&t<25){D.runFrame(1/60,D.coachPolicy());t+=1/60;}});
  await pg.waitForTimeout(600);await hide(true);await snap('scene');await hide(false);
  // ABS 鹿：慢 1.6 秒才煞車 → 撞到
  await pg.evaluate(()=>{const D=window.__dojo;D.manual=true;D.startLevel(D.LEVELS.findIndex(l=>l.key==='abs'));let t=0,trig=null;
   while(D.state()==='run'&&t<70){const p=D.coachPolicy();if(trig==null&&p.brk>0.2)trig=t;if(trig==null||t<trig+1.6){p.brk=0;}else if(t>trig+2.3&&t<trig+2.7){p.brk=0;}else{p.brk=1;p.thr=0;}D.runFrame(1/60,p);t+=1/60;}});
  await pg.waitForTimeout(1500);await pg.evaluate(()=>{const c=document.getElementById('fx17cel');if(c)c.remove();});await pg.waitForTimeout(2500);
  const ms=await pg.evaluate(()=>(window.__v23mistakes||[]).map(m=>({t:m.t,kind:m.kind,txt:m.txt,sev:m.sev})));console.log('mistakes',JSON.stringify(ms));
  await pg.evaluate(()=>document.getElementById('v23Jump').click());await pg.waitForTimeout(1200);await snap('replay_ui');
  await hide(true);await snap('replay_frame');await hide(false);
  // 往後 1.4 秒（撞到前一刻）
  await pg.evaluate(()=>{const g=document.getElementById('grPlay');if(g)g.click();});await pg.waitForTimeout(1300);await pg.evaluate(()=>{const g=document.getElementById('grPlay');if(g)g.click();});await pg.waitForTimeout(300);await hide(true);await snap('replay_frame2');await hide(false);
 }catch(e){console.log('ERR',e.message);}console.log('errs',errs);await br.close();})();
