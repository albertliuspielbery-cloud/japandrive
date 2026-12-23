// 選車小圖的檢查截圖：首頁「你的車」卡、選車視窗、關卡說明頁的「這關開」膠囊。
// 用法（repo 根目錄，先 node tools/gen_pages.js）：flock /home/claude/wk/chromium.lock node tools/carimg/shots.js zh [430x932,375x667,874x402]
// 輸出 tools/work/carimg_shots/<lang>_<WxH>_{home,pick,pick2,brief}.png
const LG=process.argv[2]||'zh';process.env.PAGE=LG==='en'?'en_appT.html':'appT.html';
const path=require('path'),fs=require('fs');const {open,frames,clickText,clickLast}=require('../shots/lib');const env=require('../lib/env');
const OUT=path.join(env.WORK,'carimg_shots');fs.mkdirSync(OUT,{recursive:true});
const SZ=(process.argv[3]||'430x932,375x667,874x402').split(',').map(s=>s.split('x').map(Number));
const T=LG==='en'?{port:'Portrait',win:'Winter snowYou'}:{port:'直拿',win:'會開到下雪'};
const INIT="try{for(const k of['lpTip','lpHint','tabhint','rotHint'])localStorage.setItem('snowdojo.'+k,'1');}catch(e){}";
(async()=>{for(const [w,h] of SZ){const {br,pg,errs}=await open(w,h,2,{init:INIT,safe:w>h?[44,44,0,21]:[0,0,47,34]});const N=n=>path.join(OUT,LG+'_'+w+'x'+h+'_'+n+'.png');
 try{await pg.waitForTimeout(800);if(await pg.$('#gmConsentOK'))await pg.click('#gmConsentOK').catch(()=>{});await require('../first18/agree')(pg);await pg.waitForTimeout(400);await clickText(pg,T.port);await pg.waitForTimeout(400);await clickLast(pg,T.win);await pg.waitForTimeout(600);
  await pg.evaluate(()=>{const D=window.__dojo;D.QL.sample=()=>{};D.QL.apply(0);D.gameSelectCar('noah');D.openMenu();D.gameMenuTab('home');for(const e of document.querySelectorAll('.gm-tabhint'))e.remove();});
  await pg.waitForTimeout(900);await pg.evaluate(()=>{const c=document.querySelector('.gm-mycar');if(c)c.scrollIntoView({block:'center'});});await frames(pg,3);await pg.screenshot({path:N('home')});
  const info=await pg.evaluate(()=>{const c=document.querySelector('.gm-mycar'),i=c&&c.querySelector('img');return{card:c&&Math.round(c.getBoundingClientRect().height),img:i&&[i.naturalWidth,Math.round(i.getBoundingClientRect().width),Math.round(i.getBoundingClientRect().height)]};});
  await pg.click('.gm-mycar .gm-mc-go');await pg.waitForTimeout(900);await frames(pg,3);await pg.screenshot({path:N('pick')});
  const pk=await pg.evaluate(()=>{const cs=[...document.querySelectorAll('#gmCarPick .gm-car')].map(c=>Math.round(c.getBoundingClientRect().height));const s=document.querySelector('#gmCarPick .sheet');return{cardH:[Math.min(...cs),Math.max(...cs)],cols:new Set([...document.querySelectorAll('#gmCarPick .gm-car')].map(c=>Math.round(c.getBoundingClientRect().left))).size,sheetH:s&&s.scrollHeight,overX:document.documentElement.scrollWidth>innerWidth};});
  await pg.evaluate(()=>{const el=document.getElementById('gmCarPick');const c=el.querySelector('.gm-car[data-v="hiace"]');c.scrollIntoView({block:'center'});});await pg.waitForTimeout(300);await frames(pg,2);await pg.screenshot({path:N('pick2')});
  await pg.evaluate(()=>{document.getElementById('gmPickX').click();const D=window.__dojo;D.openBrief(D.LEVELS.findIndex(l=>l.key==='rules'));});await pg.waitForTimeout(1200);await frames(pg,3);await pg.screenshot({path:N('brief')});
  const bc=await pg.evaluate(()=>{const c=document.getElementById('gmBrCar');return c&&{h:Math.round(c.getBoundingClientRect().height),w:Math.round(c.getBoundingClientRect().width),hidden:c.hidden};});
  console.log(LG,w+'x'+h,JSON.stringify({home:info,pick:pk,chip:bc}));
 }catch(e){console.log('ERR',w,h,e.message);}console.log('errs',errs);await br.close();}})();
