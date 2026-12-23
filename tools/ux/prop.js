// [1.2.1-UX] 其他畫面的改善提案：同一個畫面先拍現況，再注入示意 CSS／DOM（不改 index.html）拍「改後示意」
// 用法：flock /home/claude/wk/chromium.lock node tools/ux/prop.js   → tools/work/ux/proposals/P*_before.png / P*_after.png
process.env.PAGE='appT.html';
const path=require('path'),fs=require('fs');const {open,frames,clickText,clickLast}=require('../shots/lib');const env=require('../lib/env');
const PO=path.join(env.TOOLS,'work','ux','proposals');fs.mkdirSync(PO,{recursive:true});
const INIT="try{for(const k of['lpTip','lpHint','tabhint','rotHint'])localStorage.setItem('snowdojo.'+k,'1');}catch(e){}";
const MOCK={
 P1:`#fx17cel{background:radial-gradient(ellipse at 50% 30%,rgba(6,12,18,.82),rgba(6,12,18,.55) 70%)}#fx17cel .fx-stars{top:26%}`,
 P2:`.gm-mycar.mock-mc .gm-mc-note,.gm-mycar.mock-mc .gm-mc-set,.gm-mycar.mock-mc .u26-trip small{display:none!important}.gm-mycar.mock-mc{padding:10px 12px!important}`,
 P3:`.mock-empty{background:transparent!important;border:1.5px dashed rgba(190,215,235,.3)!important;color:transparent!important}.mock-note{font-size:14px!important;color:#9fb2c2!important;text-decoration:underline;text-underline-offset:3px}`,
 P4:`#result .u26-rep{display:flex!important;width:100%!important;justify-content:center;align-items:center;gap:8px;min-height:50px;border:1.5px solid #ffd100!important;color:#ffd100!important;background:rgba(255,209,0,.08)!important;font-weight:800;font-size:16px}#result .u26-rep::before{content:"▶";font-size:13px}`};
(async()=>{const {br,pg,errs}=await open(390,844,2,{init:INIT,safe:[0,0,47,34]});
 const clean=()=>pg.evaluate(()=>{for(const e of document.querySelectorAll('.gm-tabhint'))e.remove();});
 const snap=async n=>{await clean();await frames(pg,3);await pg.screenshot({path:path.join(PO,n+'.png')});console.log('shot',n);};
 const css=c=>pg.addStyleTag({content:c});
 try{await pg.waitForTimeout(800);if(await pg.$('#gmConsentOK'))await pg.click('#gmConsentOK').catch(()=>{});await require('../first18/agree')(pg);await pg.waitForTimeout(400);await clickText(pg,'直拿');await pg.waitForTimeout(400);await clickLast(pg,'會開到下雪');await pg.waitForTimeout(600);
  await pg.evaluate(()=>{const D=window.__dojo;D.QL.sample=()=>{};D.QL.apply(0);D.openMenu();D.gameMenuTab('home');});await pg.waitForTimeout(900);
  // P2 首頁：「這次自駕」卡在下面被分頁列擋住 → 縮成一列放到「下一步」卡下面
  await snap('P2_before');
  await css(MOCK.P2);console.log('P2',await pg.evaluate(()=>{const mc=[...document.querySelectorAll('.gm-mycar')].find(e=>e.offsetParent);const nx=mc&&[...mc.parentNode.children].find(e=>e.classList.contains('u26-routes'));if(mc&&nx){mc.classList.add('mock-mc');nx.before(mc);const ch=[...mc.parentNode.children];const i=ch.indexOf(mc);ch.forEach((e,j)=>e.style.setProperty('order',String(j),'important'));}return !!(mc&&nx);}));await pg.waitForTimeout(300);await snap('P2_after');
  // P3 關卡：沒練過的「—」灰格像不能按；最下面一大段說明 → 虛線空格＋一行「關於模擬的限制」
  await pg.evaluate(()=>window.__dojo.gameMenuTab('levels'));await pg.waitForTimeout(700);await pg.evaluate(()=>{const p=document.getElementById('gmPane_levels');p.scrollTop=1e5;let s=p;while(s&&s.scrollHeight<=s.clientHeight+2)s=s.parentElement;if(s)s.scrollTop=1e5;});await pg.waitForTimeout(300);await snap('P3_before');
  await css(MOCK.P3);console.log('P3',await pg.evaluate(()=>{let n=0;document.querySelectorAll('#levels .lv .u26-gr').forEach(g=>{if(!/[A-D]/.test(g.textContent)){g.classList.add('mock-empty');n++;}});
   const p=[...document.querySelectorAll('#gmPane_levels p, #gmPane_levels small, #gmPane_levels div')].find(e=>e.children.length===0&&/物理模型是簡化版/.test(e.textContent));if(p){p.textContent='ⓘ 關於模擬的限制（物理是簡化版，不能取代實地練習）';p.classList.add('mock-note');}return n+' '+!!p;}));
  await pg.waitForTimeout(300);await snap('P3_after');
  await pg.evaluate(()=>window.__dojo.gameMenuTab('home'));await pg.waitForTimeout(400);
  // P1／P4 結果頁
  await pg.evaluate(()=>{const D=window.__dojo;D.manual=true;D.startLevel(D.LEVELS.findIndex(l=>l.key==='abs'));let t=0;while(D.state()==='run'&&t<240){D.runFrame(1/60,D.coachPolicy());t+=1/60;}});
  await pg.waitForTimeout(1800);await snap('P1_before');
  await css(MOCK.P1);await pg.evaluate(()=>{const D=window.__dojo;D.openMenu();D.startLevel(D.LEVELS.findIndex(l=>l.key==='abs'));let t=0;while(D.state()==='run'&&t<240){D.runFrame(1/60,D.coachPolicy());t+=1/60;}});await pg.waitForTimeout(1800);await snap('P1_after');
  await pg.waitForTimeout(3500);await pg.evaluate(()=>{const R=document.getElementById('result');R.scrollTop=420;});await pg.waitForTimeout(300);await snap('P4_before');await css(MOCK.P4);await pg.waitForTimeout(200);await snap('P4_after');
 }catch(e){console.log('ERR',e.message);}console.log('errs',errs);await br.close();})();
