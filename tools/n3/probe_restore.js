// [1.2-N3] 購買頁「恢復購買」捲到看得到後的位置（tiap sheet-close 用）
const {chromium}=require('playwright-core');const fs=require('fs');const env=require('../lib/env');
(async()=>{const br=await chromium.launch({executablePath:env.exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 for(const tf of ['test.html','en_test.html']){const ctx=await br.newContext({viewport:{width:402,height:874},isMobile:true,hasTouch:true});const pg=await ctx.newPage();
 const CAP=fs.readFileSync(env.tapp,'utf8').match(/const CAP=`([\s\S]*?)`;/)[1];await pg.addInitScript(CAP+";window.Capacitor.Plugins.NativePurchases={getProducts:async()=>({products:[{identifier:'tw.starlight.japandrive.full',priceString:'NT$190',price:190,currencyCode:'TWD',title:'x'}]}),getPurchases:async()=>({purchases:[]}),addListener:()=>Promise.resolve({remove(){}})};");
 await pg.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(env.three,'utf8'),contentType:'application/javascript'}));await pg.route('https://fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));
 await pg.goto('file://'+env.WORK+'/'+tf,{waitUntil:'domcontentloaded'});await pg.waitForFunction(()=>window.__bootOK&&window.__dojo&&window.__dojo.IAP);await pg.waitForTimeout(900);
 await pg.evaluate(()=>window.__dojo.iapOpen());await pg.waitForTimeout(500);
 const r=await pg.evaluate(()=>{const s=document.getElementById('iapSheet');const g=id=>{const x=document.getElementById(id);x.scrollIntoView({block:'nearest'});const q=x.getBoundingClientRect();const h=document.elementFromPoint(q.left+q.width/2,q.top+q.height/2);return{top:Math.round(q.top),bot:Math.round(q.bottom),h:q.height,ih:innerHeight,st:s.scrollTop,hit:h&&(h.id||h.className),disp:getComputedStyle(x).display,par:x.parentNode.className};};return{buy:g('iapBuy'),restore:g('iapRestore')};});
 console.log(tf,JSON.stringify(r));await ctx.close();}await br.close();})();
