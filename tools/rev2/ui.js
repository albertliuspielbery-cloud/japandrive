// 審查 2：設定頁（畫質列）、購買頁（兌換優惠代碼）中英文、直拿／橫拿截圖 → tools/work/rev2/ui/
// 用法：flock /home/claude/wk/chromium.lock timeout 900 node tools/rev2/ui.js
const L=require('../harness/p25a/lib');const fs=require('fs'),path=require('path');
const OUT=path.join(require('../lib/env').WORK,'rev2','ui');fs.mkdirSync(OUT,{recursive:true});
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',hq:'auto'});
const REDEEM=`(()=>{const P=window.__fakeIAP.P;P.presentOfferCodeRedeemSheet=async()=>{};})();`;
const sh=(pg,n)=>pg.screenshot({path:path.join(OUT,n+'.png')});
(async()=>{await L.launch();try{
 for(const lang of['zh','en'])for(const[vw,vh]of[[430,932],[932,430],[375,667]]){const T=lang+'_'+vw+'x'+vh;
  const[ctx,pg]=await L.open(T,{vw,vh,locale:lang==='en'?'en-US':'zh-TW',init:[L.seed({'snowdojo.settings':SET}),L.FAKE({}),REDEEM,`window.__LANG='${lang}';`]});
  await L.ev(pg,`D.gameSettingsOpen('view');await w(900);const r=$('hqRow');if(r)r.scrollIntoView({block:'center'});await w(400);`);await sh(pg,'set_'+T);
  const a=await pg.evaluate(L.AUDIT);console.log(T,'settings audit',JSON.stringify(a));
  await L.ev(pg,`const b=document.querySelector('#hqRow .seg button[data-v="ultra"]');if(b)b.click();await w(500);const r=$('hqRow');if(r)r.scrollIntoView({block:'center'});await w(300);`);await sh(pg,'set_ultra_'+T);
  if(process.env.ONLYSET){await L.ev(pg,`const r=$('hqRow');const t=[...document.querySelectorAll('#gmSettings .seg button')].find(b=>/Random|隨機/.test(b.textContent));if(t)t.scrollIntoView({block:'center'});await w(300);`);await sh(pg,'set_time_'+T);await ctx.close();continue;}
  await L.ev(pg,`D.gameSettingsClose();await w(300);D.iapOpen(idx('abs'));await w(1200);`);await sh(pg,'iap_'+T);
  const b=await pg.evaluate(L.AUDIT);console.log(T,'iap audit',JSON.stringify(b));
  await L.ev(pg,`$('iapRedeem').click();await w(5200);`);await sh(pg,'iap_ask_'+T);
  await ctx.close();}
 }finally{await L.done();}})();
