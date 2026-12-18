// [1.6-REST] 載入頁面，印出前幾個錯誤（找載入失敗）
const {chromium}=require('playwright-core');const fs=require('fs'),path=require('path');const env=require('../lib/env');
(async()=>{const br=await chromium.launch({executablePath:env.exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});const pg=await (await br.newContext({viewport:{width:400,height:800}})).newPage();
 const errs=[];pg.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n').slice(0,3).join(' | ')));pg.on('console',m=>{if(m.type()==='error'||m.type()==='warning')errs.push(m.type()+':'+m.text().slice(0,300));});
 await pg.route('https://fonts.googleapis.com/**',r=>r.fulfill({contentType:'text/css',body:''}));await pg.route('https://fonts.gstatic.com/**',r=>r.abort());
 await pg.addInitScript(`window.Capacitor=undefined;try{localStorage.setItem('snowdojo.consent','1')}catch(e){}`);
 await pg.goto('file://'+env.app,{timeout:300000,waitUntil:'domcontentloaded'});await pg.waitForTimeout(15000);
 console.log('dojo',await pg.evaluate(()=>!!window.__dojo));console.log(errs.slice(0,8).join('\n'));await br.close();})();
