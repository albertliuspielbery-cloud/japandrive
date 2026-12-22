// 兌換優惠代碼（Apple Offer Code）：App 打包（app/www/index.html）上用假的 NativePurchases.presentOfferCodeRedeemSheet 檢查
// 按鈕呼叫外掛、關閉後刷新（iapVerify）、兌換成功的提示、取消／沒兌換不提示、沒有外掛方法時隱藏按鈕並顯示說明；截圖到 tools/work/redeem_shots/
// 用法：python3 app/mkapp.py && flock /home/claude/wk/chromium.lock node tools/harness/p25a/tredeem.js
const L=require('./lib');const fs=require('fs');const path=require('path');
const OUT=path.join(require('../../lib/env').WORK,'redeem_shots');fs.mkdirSync(OUT,{recursive:true});
const SET=JSON.stringify({agreed:'2026-10-21.1',region:'tw',holdPref:'portrait',season:'winter',tires:'stud'});
const res=[];const ok=(id,c,info)=>{res.push([id,!!c]);console.log((c?'PASS':'FAIL').padEnd(5),id.padEnd(30),info==null?'':JSON.stringify(info).slice(0,600));};
// mode：emit＝兌換成功且 transactionUpdated 先到；verify＝只有關閉後的 getPurchases 查得到；none＝關掉沒兌換；cancel／fail＝外掛 reject
const REDEEM=`(()=>{const F=window.__fakeIAP,P=F.P;P.presentOfferCodeRedeemSheet=async()=>{window.__iapLog.push('redeem');const s=F.st();await new Promise(r=>setTimeout(r,300));
 if(s.rmode==='cancel')throw new Error('User cancelled');if(s.rmode==='fail')throw new Error('Offer code redemption requires iOS 16.0 or later');
 if(s.rmode==='emit'||s.rmode==='verify'){s.owned=true;F.sv(s);}if(s.rmode==='emit')F.emit('transactionUpdated',{productIdentifier:'tw.starlight.japandrive.full',transactionId:'2000001'});};})();`;
const ST=`const b=$('iapRedeem'),n=$('iapRdNote'),q=b.getBoundingClientRect(),bar=document.querySelector('.iap-buy').getBoundingClientRect();
 return{btn:!b.hidden&&q.height>0,txt:b.textContent,h:Math.round(q.height),inView:q.top>=0&&q.bottom<=innerHeight,dis:b.disabled,note:!n.hidden,noteTxt:n.textContent,msg:$('iapSt').textContent,owned:D.IAP.owned,open:!$('iapSheet').hidden,
  hint:!$('iapRdHint').hidden,hintTxt:$('iapRdHint').textContent,ask:!$('iapRdAsk').hidden&&$('iapRdAsk').getBoundingClientRect().height>0,askTxt:$('iapRdAsk').innerText,askInView:(()=>{const a=$('iapRdAsk').getBoundingClientRect();return a.top>=0&&a.bottom<=innerHeight;})(),toast:[...document.querySelectorAll('.iap-toast')].map(x=>x.textContent).join('|'),log:window.__iapLog.join(','),barTxt:document.querySelector('.iap-buy').innerText,consent:$('iapConsent').textContent}`;
const HAN=/[㐀-鿿]/;
const CONSENT='「解鎖完整版」是數位內容，購買完成後立即提供。點「購買」即表示你同意立即提供，並了解依《通訊交易解除權合理例外情事適用準則》第 2 條第 5 款，購買後不適用七日解除權。退款請向 Apple 申請。';
(async()=>{await L.launch();
 const open=(tag,{vw,vh,lang,fake,redeem=true,extra=[]})=>L.open(tag,{vw,vh,locale:lang==='en'?'en-US':'zh-TW',init:[L.seed({'snowdojo.settings':SET}),L.FAKE(fake||{}),...(redeem?[REDEEM]:[]),`window.__LANG='${lang}';window.__IAP_REDEEM_GRACE=8000;`,...extra]});
 // 1 截圖：直拿 430×932、橫拿 932×430，中英文
 for(const lang of['zh','en'])for(const[vw,vh]of[[430,932],[932,430]]){const T=lang+'_'+vw+'x'+vh;const[ctx,pg]=await open(T,{vw,vh,lang});
  await L.ev(pg,`D.iapOpen(D.LEVELS.findIndex(l=>l.key==='abs'));await w(1200);${vh>vw?"$('iapRedeem').scrollIntoView({block:'center'});await w(100);":''}`);const s=await L.ev(pg,ST);   // 1.1 起直拿購買區接在表格後面：先捲到兌換鈕
  await pg.screenshot({path:OUT+'/redeem_'+T+'.png'});
  ok(T+' button',s.btn&&s.h>=44&&s.inView&&!s.note&&s.hint&&(lang==='en'?/Usually unlocks automatically\. If not, tap “Restore Purchases”/.test(s.hintTxt):/兌換後通常會自動解鎖；若沒有解鎖，請按「恢復購買」/.test(s.hintTxt))&&(lang==='en'?/Redeem offer code/.test(s.txt):s.txt==='兌換優惠代碼'),s);
  if(lang==='en')ok(T+' no-han-in-bar',!HAN.test(s.barTxt),s.barTxt);else ok(T+' consent-unchanged',s.consent===CONSENT);
  const au=await pg.evaluate(L.AUDIT);ok(T+' layout',!au.hscroll&&!au.offR.length&&!au.clip.length,au);
  // 兌換畫面關閉、還沒偵測到解鎖 → 提示按「恢復購買」
  await pg.evaluate(()=>{const s=window.__fakeIAP.st();s.rmode='none';window.__fakeIAP.sv(s);});await L.ev(pg,`$('iapRedeem').click();await w(900);`);const a0=await L.ev(pg,ST);await pg.waitForTimeout(5600);const a=await L.ev(pg,ST);
  await pg.screenshot({path:OUT+'/redeem_'+T+'_ask.png'});
  ok(T+' ask-after-check',!a0.ask&&/查詢|Checking/.test(a0.msg)&&a.ask&&!a.msg&&a.askInView&&!a.hint&&(lang==='en'?/Not unlocked yet\? Tap “Restore Purchases”/.test(a.askTxt)&&!HAN.test(a.askTxt):/還沒解鎖嗎？請按「恢復購買」解鎖完整版/.test(a.askTxt)),a);
  const au2=await pg.evaluate(L.AUDIT);ok(T+' layout-ask',!au2.hscroll&&!au2.offR.length&&!au2.clip.length,au2);
  await ctx.close();}
 // 2 兌換成功（transactionUpdated 先到）→ 解鎖、關頁、提示「兌換完成」
 {const[ctx,pg]=await open('emit',{vw:430,vh:932,lang:'zh',fake:{rmode:'emit'}});
  const r=await L.ev(pg,`D.iapOpen(idx('abs'));await w(800);$('iapRedeem').click();await w(50);const mid=$('iapRedeem').disabled;await w(700);const o=(()=>{${ST}})();o.mid=mid;o.state=D.state();return o;`);
  ok('emit unlock+toast',!r.ask&&r.mid&&r.owned&&!r.open&&/兌換完成，已解鎖完整版/.test(r.toast)&&/redeem/.test(r.log)&&r.state==='brief',r);await ctx.close();}
 // 3 只有關閉後的 iapVerify 查得到 → 一樣解鎖並提示
 {const[ctx,pg]=await open('verify',{vw:430,vh:932,lang:'en',fake:{rmode:'verify'}});
  const r=await L.ev(pg,`D.iapOpen();await w(800);const n0=window.__iapLog.filter(x=>x==='getPurchases').length;$('iapRedeem').click();await w(1000);const o=(()=>{${ST}})();o.gp=window.__iapLog.filter(x=>x==='getPurchases').length-n0;return o;`);
  ok('verify unlock+toast (en)',r.owned&&!r.open&&/Code redeemed\. Full Version unlocked/.test(r.toast)&&r.gp>=1,r);await ctx.close();}
 // 4 關掉沒兌換 → 沒提示、沒訊息，關閉後有查（getPurchases 3 次）
 {const[ctx,pg]=await open('none',{vw:430,vh:932,lang:'zh',fake:{rmode:'none'}});
  const r=await L.ev(pg,`D.iapOpen();await w(800);const n0=window.__iapLog.filter(x=>x==='getPurchases').length;$('iapRedeem').click();await w(6500);const o=(()=>{${ST}})();o.gp=window.__iapLog.filter(x=>x==='getPurchases').length-n0;return o;`);
  ok('closed-no-change',!r.owned&&r.open&&!r.toast&&!r.msg&&r.gp===3&&!r.dis&&r.ask,r);
  // 之後（寬限期過了）才從別處解鎖：照舊的提示，不是「兌換完成」
  const r2=await L.ev(pg,`await w(2000);window.__fakeIAP.emit('transactionUpdated',{productIdentifier:'tw.starlight.japandrive.full',transactionId:'9'});await w(300);return (()=>{${ST}})();`);
  ok('later-grant-normal-toast',r2.owned&&/已解鎖完整版：/.test(r2.toast)&&!/兌換完成/.test(r2.toast),r2);await ctx.close();}
 // 4b 提示（1.1 起只是一行字，不另放按鈕；原本的「恢復購買」框起來）→ 按「恢復購買」解鎖（兌換完成的提示）
 {const[ctx,pg]=await open('askrestore',{vw:430,vh:932,lang:'zh',fake:{rmode:'none',restorable:true}});
  const r=await L.ev(pg,`D.iapOpen();await w(800);$('iapRedeem').click();await w(6500);const a=!$('iapRdAsk').hidden&&!$('iapRdAsk').querySelector('button')&&$('iapSheet').classList.contains('iap-asking');$('iapRestore').click();await w(700);const o=(()=>{${ST}})();o.a=a;return o;`);
  ok('ask-restore',r.a&&r.owned&&!r.open&&/restore/.test(r.log)&&/兌換完成，已解鎖完整版/.test(r.toast),r);await ctx.close();}
 // 5 取消（不提示）、舊 iOS（說明）
 {const[ctx,pg]=await open('cancel',{vw:430,vh:932,lang:'zh',fake:{rmode:'cancel'}});
  const r=await L.ev(pg,`D.iapOpen();await w(800);$('iapRedeem').click();await w(900);return (()=>{${ST}})();`);
  ok('cancel-silent',!r.ask&&!r.owned&&!r.msg&&!r.toast&&!r.dis,r);
  const r2=await L.ev(pg,`const s=window.__fakeIAP.st();s.rmode='fail';window.__fakeIAP.sv(s);$('iapRedeem').click();await w(900);return (()=>{${ST}})();`);
  ok('old-ios-msg',/iOS 16\.3/.test(r2.msg),r2);await pg.screenshot({path:OUT+'/redeem_zh_430x932_oldios.png'});await ctx.close();}
 // 6 外掛沒有 presentOfferCodeRedeemSheet（舊版 App）→ 按鈕隱藏，顯示說明
 for(const lang of['zh','en']){const[ctx,pg]=await open('nomethod_'+lang,{vw:430,vh:932,lang,redeem:false});
  const r=await L.ev(pg,`D.iapOpen();await w(800);D.iapRedeem();await w(100);return (()=>{${ST}})();`);
  ok('no-method '+lang,!r.btn&&r.note&&(lang==='en'?/Offer codes can be redeemed in the iPhone app/.test(r.noteTxt):/請在 iPhone App 內兌換/.test(r.noteTxt))&&!/redeem/.test(r.log),r);
  await pg.screenshot({path:OUT+'/redeem_'+lang+'_430x932_noplugin.png'});await ctx.close();}
 // 7 已解鎖 → 按鈕和說明都不顯示
 {const[ctx,pg]=await open('owned',{vw:430,vh:932,lang:'zh',fake:{owned:true}});
  const r=await L.ev(pg,`D.iapOpen();await w(800);return (()=>{${ST}})();`);ok('owned-hidden',r.owned&&!r.btn&&!r.note,r);await ctx.close();}
 const f=res.filter(x=>!x[1]);console.log('SUMMARY',res.length-f.length+'/'+res.length,f.map(x=>x[0]).join(', '));await L.done();})().catch(e=>{console.error(e);process.exit(1);});
