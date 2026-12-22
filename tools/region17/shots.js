// [1.7-REGION] 對照圖用截圖（直拿 390×844 @2x）→ tools/work/region17/shots/；再跑 python3 tools/region17/compose.py
const {chromium}=require('playwright-core');const fs=require('fs'),path=require('path');const env=require('../lib/env');const OUT=path.join(env.WORK,'region17','shots');fs.mkdirSync(OUT,{recursive:true});
const route=async pg=>{await pg.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(env.three,'utf8'),contentType:'application/javascript'}));await pg.route('https://fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));};
(async()=>{const br=await chromium.launch({executablePath:env.exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});const ctx=await br.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});const pg=await ctx.newPage();await route(pg);
 await pg.goto('file://'+env.WORK+'/test.html',{timeout:240000,waitUntil:'domcontentloaded'});await pg.waitForFunction(()=>window.__dojo&&window.__dojo.region17&&window.__bootOK,null,{timeout:240000});await pg.waitForTimeout(1500);
 const shot=async n=>{await pg.waitForTimeout(350);await pg.screenshot({path:path.join(OUT,n+'.png')});console.log('shot',n);};
 const ev=(f,a)=>pg.evaluate(f,a);
 // ① 選單（香港裝置、英文介面另拍）與設定列
 await ev(()=>{const R=window.__dojo.region17;window.__dojo.openMenu();R.apply('hk',true);R.ask(true);});await shot('ask_hk');await ev(()=>document.getElementById('r17Ask').remove());
 await ev(()=>{const t=[...document.querySelectorAll('#gmTabs button')].find(b=>/設定/.test(b.textContent));if(t)t.click();});await shot('set_hk');
 // ② 同一頁大補帖：三個地區 × 三段
 for(const r of['tw','hk','us']){await ev(r=>{const R=window.__dojo.region17;window.__dojo.openMenu();R.apply(r,true);R.bookOpen();},r);await pg.waitForTimeout(300);
  for(const[k,re]of[['left','靠左與右駕'],['turn','右轉／左轉'],['stop','止まれ與平交道'],['speed','速限與超車'],['rent','租車取還車'],['etc','高速公路與 ETC']]){const y=await ev(re=>{const b=document.getElementById('gmBook'),s=[...b.querySelectorAll('section.panel')].find(x=>x.querySelector('h2')&&x.querySelector('h2').textContent.includes(re));if(!s)return null;b.scrollTop=0;const hd=b.querySelector('.gm-bhead').getBoundingClientRect();b.scrollTop=s.getBoundingClientRect().top-hd.height-14;return Math.round(s.getBoundingClientRect().height);},re);await shot('book_'+k+'_'+r);console.log(k,r,y);}
  await ev(()=>{document.getElementById('gmBook').hidden=true;});}
 // ③ 駕照提醒：行前清單（展開）
 for(const r of['tw','hk','us']){await ev(r=>{const R=window.__dojo.region17;R.apply(r,true);window.__dojo.openMenu();const t=[...document.querySelectorAll('#gmTabs button')].find(b=>/學習/.test(b.textContent));if(t)t.click();},r);await pg.waitForTimeout(400);
  await ev(()=>{const li=[...document.querySelectorAll('#gmPane_check li,.g20-ck')].find(x=>/證件/.test(x.textContent));if(!li)return;const b=li.querySelector('.u26-ckt');if(b&&!li.classList.contains('u26-open'))b.click();li.scrollIntoView({block:'center'});});await shot('lic_'+r);}
 // ④ 比較表：原樣兩個橫捲位置，加上全表（另開寬視窗把表完整畫出）
 await ev(()=>{const R=window.__dojo.region17;R.apply('hk',true);window.__dojo.openMenu();R.bookOpen();document.querySelector('.r17-chip').click();});await pg.waitForTimeout(900);await shot('cmp_a');
 await ev(()=>{document.querySelector('.r17-scroll').scrollLeft=470;});await shot('cmp_b');
 await ev(()=>{const b=document.getElementById('gmBook');b.scrollTop+=600;document.querySelector('.r17-scroll').scrollLeft=0;});await shot('cmp_c');await ev(()=>{document.querySelector('.r17-scroll').scrollLeft=940;});await shot('cmp_d');
 await br.close();console.log('SUMMARY shots ok');})().catch(e=>{console.log('FAIL '+e.stack);process.exit(1);});
