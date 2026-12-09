// [1.4.1-PACK] 對照圖原始截圖：node tools/pack141/shots.js all [zh|en]
// before＝大補帖標題列（把新按鈕藏起來＝和改前相同的 DOM）；after＝標題列（有「出國懶人包」）＋懶人包預覽頁＋每一頁的原圖（tools/work/pack141/）
const {chromium}=require('playwright-core');const fs=require('fs'),path=require('path');
const env=require('../lib/env');const OUT=path.join(env.WORK,'pack141');fs.mkdirSync(OUT,{recursive:true});
const tag=process.argv[2]||'all',lang=process.argv[3]||'zh',TF=lang==='en'?'en_test.html':'test.html';
(async()=>{const br=await chromium.launch({executablePath:env.exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
 const ctx=await br.newContext({viewport:{width:390,height:844},deviceScaleFactor:2.5,isMobile:true,hasTouch:true});const pg=await ctx.newPage();pg.on('pageerror',e=>errs.push(e.message));
 await pg.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(env.three,'utf8'),contentType:'application/javascript'}));await pg.route('https://fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));
 await pg.goto('file://'+env.WORK+'/'+TF,{timeout:240000,waitUntil:'domcontentloaded'});await pg.waitForFunction(()=>window.__dojo&&window.__dojo.gameBookOpen&&window.__bootOK,null,{timeout:240000});await pg.waitForTimeout(800);
 await pg.evaluate(()=>{window.__dojo.gameBookOpen();});await pg.waitForTimeout(900);
 await pg.evaluate(()=>{const w=document.querySelector('#gmBook .pk-hw');if(w)w.style.display='none';});await pg.waitForTimeout(200);
 await pg.screenshot({path:path.join(OUT,'before_'+lang+'_book.png'),clip:{x:0,y:0,width:390,height:420}});
 await pg.evaluate(()=>{const w=document.querySelector('#gmBook .pk-hw');if(w)w.style.display='';});await pg.waitForTimeout(200);
 await pg.screenshot({path:path.join(OUT,'after_'+lang+'_book.png'),clip:{x:0,y:0,width:390,height:420}});
 {
  await pg.evaluate(()=>document.getElementById('gmPackBtn').click());await pg.waitForFunction(()=>!document.getElementById('gmPackPdf').disabled,null,{timeout:60000});await pg.waitForTimeout(800);
  await pg.screenshot({path:path.join(OUT,'after_'+lang+'_sheet.png')});
  const pages=await pg.evaluate(async()=>{const cv=await window.__dojo.pack.make();return cv.map(c=>c.toDataURL('image/png'));});
  pages.forEach((u,i)=>fs.writeFileSync(path.join(OUT,'page_'+lang+'_'+(i+1)+'.png'),Buffer.from(u.split(',')[1],'base64')));
  console.log('pages',pages.length,JSON.stringify(await pg.evaluate(()=>window.__dojo.pack.info())));}
 console.log('errs',JSON.stringify(errs));await br.close();})();
