// [1.2-N3] 英文頁：t30／t23ui 讀到中文的地方，同步讀和等 300 ms 後讀各是什麼（判斷是翻譯延遲還是漏翻）
const {chromium}=require('playwright-core');const fs=require('fs');const env=require('../lib/env');
(async()=>{const br=await chromium.launch({executablePath:env.exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const ctx=await br.newContext({viewport:{width:+(process.env.VW||1000),height:+(process.env.VH||640)}});const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
 await pg.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(env.three,'utf8'),contentType:'application/javascript'}));await pg.route('https://fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));
 await pg.goto('file://'+env.WORK+'/'+(process.env.TF||'en_test.html'),{timeout:240000,waitUntil:'domcontentloaded'});
 await pg.waitForFunction(()=>window.__dojo&&window.__dojo.gameSettingsOpen&&window.__dojo.LEVELS.some(l=>l.key==='hwy'),null,{timeout:240000});await pg.waitForTimeout(1500);
 const r=await pg.evaluate(async()=>{const D=window.__dojo,o={};const idx=k=>D.LEVELS.findIndex(l=>l.key===k);const wait=t=>new Promise(r=>setTimeout(r,t));
  const rd=()=>({homeNext:(document.querySelector('.g19-next b')||{}).textContent,homeTag:(document.querySelector('.g19-next small')||{}).textContent,
   lvNext:(()=>{const nx=document.querySelector('#levels .lv.next');return nx&&nx.querySelector('.t').textContent;})(),lvN:document.querySelectorAll('#levels .lv').length,
   basicHead:(document.querySelector('.gm-lvgrp[data-g="basic"] h3')||{}).textContent,lede:(document.querySelector('#menu .lede')||{}).textContent,cert:(document.querySelector('.g19-certs .gm-hcard b')||{}).textContent,prog:(document.getElementById('gmProgAll')||{}).textContent});
  D.g19SeasonSet('other');D.openBrief(idx('abs'));D.gameSettingsOpen('car');document.querySelector('#gmSettings .seg[data-set="tires"] [data-v="summer"]').click();D.gameSettingsClose();await wait(50);
  const w=document.getElementById('g20tw');o.warn0=w&&[w.hidden,w.textContent];await wait(300);o.warn1=w&&[w.hidden,w.textContent];D.openMenu();
  localStorage.setItem('snowdojo.tut','1');D.openMenu();D.gameMenuTab('home');o.sync=rd();await wait(300);o.late=rd();D.gameMenuTab('levels');await wait(300);o.lv=rd();
  o.lvls=[...document.querySelectorAll('#levels .lv')].slice(0,4).map(b=>b.className+' | '+b.textContent.slice(0,40));
  return o;});
 console.log(JSON.stringify(r,null,1));console.log('errs',errs);await br.close();})();
