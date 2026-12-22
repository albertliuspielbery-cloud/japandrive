// 1.1 購買頁（表格優先）：各尺寸、中英文都檢查
//  - 同意文字一字不改；只要「購買」整顆在畫面裡，同意文字也整段在畫面裡、沒被標題列或其他東西蓋住（逐段捲動檢查）
//  - 「購買」點得到（畫面中心點到的是它本身），真的點下去會呼叫購買
//  - 看得到的「恢復購買」只有一顆；黃色按鈕只有「購買」一顆；「兌換優惠代碼」按鈕和小字還在
//  - 兌換後還沒解鎖：一條淡藍提示（裡面沒有按鈕）、原本的「恢復購買」框起來、提示自動捲到看得到
//  - 沒有橫向捲動、按鈕字沒被裁掉；橫拿時購買區不用捲就看得到
// 用法：python3 app/mkapp.py && flock /home/claude/wk/chromium.lock timeout 900 node tools/harness/p25a/tbuy.js
//   LANGS=zh 或 en 只跑一種語言（全部跑約 20 分鐘，分兩次跑才不會超過 15 分鐘）；SIZES=430x932,375x667 只跑部分尺寸
//   SHOTS=1 另外拍總覽用的截圖到 tools/work/fin/final/
const L=require('./lib');const fs=require('fs');const path=require('path');
const OUT=path.join(require('../../lib/env').WORK,'fin','final');fs.mkdirSync(OUT,{recursive:true});const SHOTS=process.env.SHOTS==='1';
const SET=JSON.stringify({agreed:'2026-10-21.1',region:'tw',holdPref:'portrait',season:'winter',tires:'stud',hq:'off'});
const REDEEM=`(()=>{const P=window.__fakeIAP.P;P.presentOfferCodeRedeemSheet=async()=>{window.__iapLog.push('redeem');};})();`;
const CONSENT={zh:'「解鎖完整版」是數位內容，購買完成後立即提供。點「購買」即表示你同意立即提供，並了解依《通訊交易解除權合理例外情事適用準則》第 2 條第 5 款，購買後不適用七日解除權。退款請向 Apple 申請。',
 en:'"Unlock Full Version" is digital content provided immediately after purchase. By tapping "Buy," you agree to immediate delivery. For purchases subject to Taiwan law, this means the 7-day cancellation right does not apply (Article 2, Subparagraph 5 of the Guidelines on Reasonable Exceptions to the Right of Rescission in Distance Sales). Refunds are handled by Apple.'};
const SIZES=(process.env.SIZES||'375x667,390x844,402x874,430x932,440x956,667x375,844x390,874x402,932x430').split(',').map(s=>s.split('x').map(Number));
const res=[];const ok=(id,c,info)=>{res.push([id,!!c]);console.log((c?'PASS':'FAIL').padEnd(5),id.padEnd(40),info==null?'':JSON.stringify(info).slice(0,700));};
// 逐段捲動（四角往內縮 16px，避開按鈕圓角；Chromium 點擊判定會算圓角）：每個位置看「購買」是否整顆可見；可見時同意文字要整段可見、沒被蓋
const SCAN=`const el=$('iapSheet'),c=$('iapConsent'),b=$('iapBuy');const max=el.scrollHeight-el.clientHeight;const full=r=>r.top>=-.5&&r.bottom<=innerHeight+.5&&r.left>=-.5&&r.right<=innerWidth+.5&&r.height>0;
 const hit=(e,r)=>{const ix=Math.min(16,r.width/4),iy=Math.min(4,r.height/4);for(const[x,y]of[[r.left+ix,r.top+iy],[r.right-ix,r.top+iy],[r.left+ix,r.bottom-iy],[r.right-ix,r.bottom-iy],[(r.left+r.right)/2,(r.top+r.bottom)/2]]){const h=document.elementFromPoint(x,y);if(!h||!(h===e||e.contains(h)))return false;}return true;};
 const o={max,pos:0,buyVis:0,bad:[],buyHitAtBottom:false,consentAt0:false,buyAt0:false};
 for(let y=0;y<=max+20;y+=20){el.scrollTop=Math.min(y,max);await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));const rb=b.getBoundingClientRect(),rc=c.getBoundingClientRect();o.pos++;
  if(y===0){o.consentAt0=full(rc)&&hit(c,rc);o.buyAt0=full(rb)&&hit(b,rb);}
  if(full(rb)&&hit(b,rb)){o.buyVis++;if(!(full(rc)&&hit(c,rc)&&rc.bottom<=rb.top+1))o.bad.push(Math.round(el.scrollTop)+':c'+Math.round(rc.top)+'-'+Math.round(rc.bottom)+'/b'+Math.round(rb.top));}}
 el.scrollTop=max;await w(80);const rb=b.getBoundingClientRect();o.buyHitAtBottom=full(rb)&&hit(b,rb);
 const vis=x=>{const q=x.getBoundingClientRect(),s=getComputedStyle(x);return q.height>0&&s.display!=='none'&&s.visibility!=='hidden'&&!x.closest('[hidden]');};
 const btns=[...document.querySelectorAll('#iapSheet button')].filter(vis);
 o.restores=btns.filter(x=>/恢復購買|Restore/i.test(x.textContent)).map(x=>x.id||x.className);
 o.yellow=btns.filter(x=>{const bg=getComputedStyle(x).backgroundColor;const m=bg.match(/\\d+(\\.\\d+)?/g);return m&&+m[0]>200&&+m[1]>170&&+m[2]<90&&(m[3]==null||+m[3]>.5);}).map(x=>x.id||x.textContent.slice(0,12));
 o.redeem=vis($('iapRedeem'))?$('iapRedeem').textContent:null;o.hint=vis($('iapRdHint'))?$('iapRdHint').textContent:null;
 o.consent=c.textContent;o.buyTxt=b.textContent;o.buyDis=b.disabled;
 const ask=$('iapRdAsk');o.ask=vis(ask);if(o.ask){const q=ask.getBoundingClientRect();o.askBtns=ask.querySelectorAll('button').length;o.askTxt=ask.innerText;o.askLines=Math.round(q.height);}
 o.restoreOutline=getComputedStyle($('iapRestore')).outlineStyle;return o;`;
(async()=>{await L.launch();
 for(const lang of(process.env.LANGS||'zh,en').split(','))for(const[vw,vh]of SIZES){const T=lang+'_'+vw+'x'+vh,land=vw>vh;
  const[ctx,pg]=await L.open(T,{vw,vh,locale:lang==='en'?'en-US':'zh-TW',init:[L.seed({'snowdojo.settings':SET}),L.FAKE({}),REDEEM,`window.__LANG='${lang}';window.__IAP_REDEEM_GRACE=8000;`]});
  await L.ev(pg,`D.iapOpen(idx('abs'));await w(1200);`);
  if(SHOTS){await pg.screenshot({path:path.join(OUT,T+'_top.png')});}
  const s=await L.ev(pg,SCAN);
  if(SHOTS){await pg.screenshot({path:path.join(OUT,T+'_bottom.png')});}
  ok(T+' consent-text',s.consent===CONSENT[lang],s.consent.slice(0,40));
  ok(T+' consent-visible-with-buy',s.buyVis>0&&!s.bad.length&&s.buyHitAtBottom,{buyVis:s.buyVis,pos:s.pos,bad:s.bad.slice(0,5)});
  if(land)ok(T+' landscape-buy-no-scroll',s.buyAt0&&s.consentAt0,{buyAt0:s.buyAt0,consentAt0:s.consentAt0});
  ok(T+' one-restore',s.restores.length===1&&s.restores[0]==='iapRestore',s.restores);
  ok(T+' yellow-only-buy',s.yellow.length===1&&s.yellow[0]==='iapBuy',s.yellow);
  ok(T+' redeem-kept',!!s.redeem&&!!s.hint&&(lang==='en'?/Redeem offer code/.test(s.redeem):s.redeem==='兌換優惠代碼'),{r:s.redeem,h:s.hint});
  const au=await pg.evaluate(L.AUDIT);ok(T+' layout',!au.hscroll&&!au.offR.length&&!au.clip.length,au);
  // 「購買」點得到：捲到看得到後用手指點中心，外掛有收到購買
  const tap=await L.ev(pg,`const b=$('iapBuy');b.scrollIntoView({block:'nearest'});await w(100);const q=b.getBoundingClientRect();const h=document.elementFromPoint(q.left+q.width/2,q.top+q.height/2);return{x:q.left+q.width/2,y:q.top+q.height/2,hit:h===b||b.contains(h),dis:b.disabled,h:Math.round(q.height)}`);
  await L.ev(pg,`const s=window.__fakeIAP.st();s.mode='cancel';window.__fakeIAP.sv(s);`);
  await pg.touchscreen.tap(tap.x,tap.y);await pg.waitForTimeout(700);const lg=await pg.evaluate(()=>window.__iapLog.join(','));
  ok(T+' buy-tappable',tap.hit&&!tap.dis&&tap.h>=44&&/purchase:/.test(lg),{tap,lg:lg.slice(-80)});
  // 兌換後還沒解鎖
  await L.ev(pg,`D.IAP.msg='';$('iapSheet').scrollTop=0;const s=window.__fakeIAP.st();s.mode='';window.__fakeIAP.sv(s);$('iapRedeem').click();await w(6200);`);
  const iv=await L.ev(pg,`const r=$('iapRdAsk').getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight&&r.height>0;`);
  const a=await L.ev(pg,SCAN);a.inView0=iv;
  ok(T+' ask-state',a.ask&&a.askBtns===0&&a.inView0&&a.restoreOutline==='solid'&&a.restores.length===1&&a.yellow.length===1&&!a.bad.length&&a.consent===CONSENT[lang],{ask:a.ask,btns:a.askBtns,inView:a.inView0,outline:a.restoreOutline,restores:a.restores,yellow:a.yellow,bad:a.bad.slice(0,3),txt:a.askTxt,h:a.askLines});
  if(SHOTS){await L.ev(pg,`$('iapRdAsk').scrollIntoView({block:'start'});await w(100);`);await pg.screenshot({path:path.join(OUT,T+'_ask.png')});}
  const au2=await pg.evaluate(L.AUDIT);ok(T+' layout-ask',!au2.hscroll&&!au2.offR.length&&!au2.clip.length,au2);
  await ctx.close();}
 const f=res.filter(x=>!x[1]);console.log('\nSUMMARY',res.length-f.length+'/'+res.length,f.length?'FAIL: '+f.map(x=>x[0]).join(','):'');await L.done();})().catch(e=>{console.error(e);process.exit(1);});
