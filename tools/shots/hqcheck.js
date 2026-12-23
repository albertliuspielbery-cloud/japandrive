// 高畫質開關檢查：同一畫面 HQ 關 → 開 → 關，比較第一張和最後一張（應完全相同）；設定頁按鈕（中／英）存在且能切換。
// node tools/shots/hqcheck.js   （先 node tools/gen_pages.js）
const CWD0=process.cwd();process.env.PAGE=process.env.PAGE||'appT.html';
const {open,frames,clickText,clickLast}=require('./lib');const fs=require('fs'),path=require('path');
const OUT=path.resolve(CWD0,process.argv[2]||'tools/work/hq_shots');fs.mkdirSync(OUT,{recursive:true});
(async()=>{const {br,pg,errs}=await open(430,932,1,{init:"window.__IAP_TEST_UNLOCK=1;"});
 await pg.waitForTimeout(800);await pg.click('#gmConsentOK').catch(()=>{});await require('../first18/agree')(pg);await pg.waitForTimeout(500);await clickText(pg,process.env.PAGE.startsWith('en')?'Portrait':'直拿');await pg.waitForTimeout(500);
 await clickLast(pg,process.env.PAGE.startsWith('en')?'Winter snow':'會開到下雪');await pg.waitForTimeout(800);
 const ui=await pg.evaluate(()=>{const s=document.querySelector('[data-set="hq"]');if(!s)return 'no seg';const h=s.closest('.set').previousElementSibling;return (h?h.textContent:'')+' | '+[...s.querySelectorAll('button')].map(b=>b.textContent+':'+b.getAttribute('aria-pressed')).join(' ')+' | '+document.getElementById('hqDesc').textContent;});
 console.log('UI',ui);
 await pg.evaluate(()=>{const b=document.querySelector('[data-set="hq"] button[data-v="on"]');b.click();});
 console.log('after click on:',await pg.evaluate(()=>window.__dojo.HQ.on+' saved='+JSON.parse(localStorage.getItem('snowdojo.settings')).hq));
 await pg.evaluate(()=>{const b=document.querySelector('[data-set="hq"] button[data-v="off"]');b.click();});
 await pg.addStyleTag({content:'#count,#hud,.coach,#coach,#m9gear,.gm-tabhint{display:none!important}'});
 await pg.evaluate(()=>{const D=window.__dojo;D.settings.weather='clear';D.manual=true;const i=D.LEVELS.findIndex(l=>l.key==='karuizawa');D.LEVELS[i].tod='day';D.startLevel(i);let t=0;while(t<40){D.runFrame(1/60,D.coachPolicy());t+=1/60;}D.cam.init=false;});
 await pg.waitForTimeout(6000);await frames(pg,4);const A=await pg.screenshot();await pg.waitForTimeout(800);await frames(pg,4);const A2=await pg.screenshot();
 await pg.evaluate(()=>window.__dojo.hqSet(true));await pg.waitForTimeout(800);await frames(pg,4);const B=await pg.screenshot();
 await pg.evaluate(()=>window.__dojo.hqSet(false));await pg.waitForTimeout(800);await frames(pg,4);const C=await pg.screenshot();
 fs.writeFileSync(OUT+'/chk_off1.png',A);fs.writeFileSync(OUT+'/chk_on.png',B);fs.writeFileSync(OUT+'/chk_off2.png',C);
 fs.writeFileSync(OUT+'/chk_off1b.png',A2);console.log('control off1==off1b',A.equals(A2),'off1==off2',A.equals(C),'off1==on',A.equals(B),'errs',errs);await br.close();})();
