// 購買頁改版提案（只做模擬截圖，不改 index.html）：在 App 打包的副本上加 CSS／小段 JS，拍「現在／方案 A／方案 B」
// 用法：flock /home/claude/wk/chromium.lock timeout 900 node tools/fin/iap_prop.js <cur|A|B>
// 輸出 tools/work/fin/iap/<方案>_<語言>_<WxH>[_ask].png、audit_<方案>.json（同意文字是否完整可見、字有沒有變）
const fs=require('fs'),path=require('path');
const V=process.argv[2]||'cur';
const WWW=path.resolve(__dirname,'../../app/www'),SRC=path.join(WWW,'index.html'),PAGE=path.join(WWW,'__iap_'+V+'.html');
const CSS={
cur:'',
// 方案 A：底部購買列保留（固定在下面），但壓扁：同意文字在最上面、價格＋購買一列、「恢復購買／兌換優惠代碼」兩個文字連結一列；
// 「一次買斷、Face ID」移到表格下方說明；「還沒解鎖」只用一行字提示，不再多一顆黃色「恢復購買」，改成把原本的「恢復購買」框起來
A:`
#iapSheet .iap-buy{grid-template-columns:minmax(0,1fr) minmax(0,1.7fr)!important;grid-template-areas:"ask ask" "con con" "pri buy" "res red" "hin hin" "not not";gap:4px 12px!important;padding-top:8px!important;align-items:center}
#iapSheet .iap-buy>*{order:0!important}
#iapSheet .iap-buy>.iap-consent{grid-area:con!important;font-size:11.5px!important;line-height:1.32!important;text-align:left;margin:0}
#iapSheet .iap-buy>.iap-price{grid-area:pri!important;font-size:20px!important;text-align:left;white-space:nowrap}
#iapSheet .iap-buy>#iapBuy{grid-area:buy!important;min-height:48px!important;font-size:17px!important}
#iapSheet .iap-buy>.iap-st{grid-area:ask!important}
#iapSheet .iap-buy>#iapRestore{grid-area:res!important;min-height:40px!important;font-size:14px!important;justify-self:stretch;padding:0 4px!important;white-space:normal;line-height:1.25}
#iapSheet .iap-buy>.iap-redeem{grid-area:red!important;min-height:40px!important;font-size:14px!important;justify-self:stretch;padding:0 4px!important;white-space:normal;line-height:1.25}
#iapSheet .iap-buy>.iap-retry{grid-area:hin!important}
#iapSheet .iap-buy>.iap-rdhint{display:none!important}
#iapSheet .iap-buy>.iap-rdnote{grid-area:not!important}
#iapSheet .iap-buy>.u26-once{display:none!important}
#iapSheet .iap-buy>.iap-rdask{grid-area:ask!important;padding:4px 10px!important;justify-content:flex-start}
#iapSheet .iap-rdask p{font-size:14px!important;flex:1 1 auto}
#iapSheet .iap-rdask .btn{display:none!important}
#iapSheet .iap-buy:has(#iapRdAsk:not([hidden])) #iapRestore{outline:2px solid #8fd3ff;outline-offset:2px;border-radius:10px;background:rgba(143,211,255,.12)!important}
#iapSheet .fin-once{margin:6px 0 0;text-align:center;font-size:14px;line-height:1.45;color:#d5dfe7}#iapSheet .fin-once b{color:#fff}
@media (orientation:landscape) and (max-height:560px){
 #iapSheet .iap-buy{grid-template-columns:auto minmax(0,1.3fr) minmax(0,1fr) minmax(0,1fr)!important;grid-template-areas:"ask ask ask ask" "con con con con" "pri buy res red" "hin hin hin hin" "not not not not";gap:2px 14px!important;padding-top:4px!important}
 #iapSheet .iap-buy>#iapBuy{min-height:42px!important}
 #iapSheet .iap-buy>.iap-consent{font-size:11px!important;line-height:1.3!important}
}`,
// 方案 B：比較表優先。直拿：購買區不固定，接在比較表後面（整頁捲動），按鈕排成一直列：同意文字 → 黃色購買 → 文字連結；
// 橫拿：左右兩欄，左邊比較表（可捲），右邊購買區一直看得到。「還沒解鎖」是購買區最上面一條淡藍提示，按鈕用原本的「恢復購買」（框起來），不再多一顆
B:`
#iapSheet .iap-buy{position:static!important;box-shadow:none!important;clip-path:none!important;background:transparent!important;border-top:1px solid var(--u-line,rgba(190,215,235,.14));margin-top:4px;padding-top:14px!important;
 grid-template-columns:1fr 1fr!important;grid-template-areas:"ask ask" "pri pri" "con con" "buy buy" "onc onc" "res red" "hin hin" "not not";gap:6px 10px!important}
#iapSheet .iap-buy>*{order:0!important}
#iapSheet .iap-buy>.iap-price{grid-area:pri!important;font-size:24px!important}
#iapSheet .iap-buy>.iap-consent{grid-area:con!important;font-size:12.5px!important;line-height:1.4!important;text-align:left;margin:0}
#iapSheet .iap-buy>#iapBuy{grid-area:buy!important;min-height:52px!important}
#iapSheet .iap-buy>.u26-once{grid-area:onc!important;font-size:13.5px!important;line-height:1.4}
#iapSheet .iap-buy>.iap-st{grid-area:ask!important}
#iapSheet .iap-buy>#iapRestore{grid-area:res!important;min-height:44px!important;font-size:15px!important}
#iapSheet .iap-buy>.iap-redeem{grid-area:red!important;min-height:44px!important;font-size:15px!important}
#iapSheet .iap-buy>.iap-retry{grid-area:hin!important}
#iapSheet .iap-buy>.iap-rdhint{grid-area:hin!important;margin:0!important}
#iapSheet .iap-buy>.iap-rdnote{grid-area:not!important}
#iapSheet .iap-buy>.iap-rdask{grid-area:ask!important;padding:6px 10px!important;justify-content:flex-start}
#iapSheet .iap-rdask p{font-size:14.5px!important}
#iapSheet .iap-rdask .btn{display:none!important}
#iapSheet .iap-buy:has(#iapRdAsk:not([hidden])) #iapRestore{outline:2px solid #8fd3ff;outline-offset:2px;border-radius:10px;background:rgba(143,211,255,.12)!important}
@media (orientation:landscape) and (max-height:560px){
 #iapSheet>.sheet{display:grid!important;grid-template-columns:minmax(0,1.45fr) minmax(0,1fr);grid-template-areas:"hd hd" "ld by" "tb by" "nt by";column-gap:16px;row-gap:8px!important;align-items:start;max-width:min(900px,100%)!important}
 #iapSheet>.sheet>.gm-bhead{grid-area:hd}#iapSheet>.sheet>.iap-lead{grid-area:ld;margin:0}#iapSheet>.sheet>.iap-cmp{grid-area:tb}#iapSheet>.sheet>.iap-note{grid-area:nt;margin:0}
 #iapSheet .iap-cmph,#iapSheet .iap-inc{grid-template-columns:1fr!important}#iapSheet .iap-hd2{display:none!important}#iapSheet .iap-inc{grid-auto-flow:row!important;grid-template-rows:none!important}#iapSheet .iap-inc>.iap-c2{border-left:0!important}
 #iapSheet .iap-buy{grid-area:by;position:sticky!important;top:calc(var(--u-sat,0px) + 58px);border-top:0;margin:0;padding:10px 12px!important;border-radius:12px;background:var(--u-card,#13202c)!important;border:1px solid var(--u-line,rgba(190,215,235,.14));
  grid-template-areas:"ask ask" "pri pri" "con con" "buy buy" "res red" "hin hin" "not not";gap:4px 8px!important}
 #iapSheet .iap-buy>.u26-once{display:none!important}
 #iapSheet .iap-buy>.iap-price{font-size:20px!important}
 #iapSheet .iap-buy>.iap-consent{font-size:11.5px!important;line-height:1.33!important}
 #iapSheet .iap-buy>#iapBuy{min-height:44px!important}
 #iapSheet .iap-buy>#iapRestore,#iapSheet .iap-buy>.iap-redeem{min-height:38px!important;font-size:13.5px!important;padding:0 2px!important}
}`};
const JS={A:`document.addEventListener('DOMContentLoaded',()=>{const iv=setInterval(()=>{const n=document.querySelector('#iapSheet .iap-note'),o=document.getElementById('u26Once');if(!n||!o)return;if(!document.getElementById('finOnce')){const p=document.createElement('p');p.id='finOnce';p.className='fin-once';p.innerHTML=o.innerHTML.replace('</b>','</b>　');n.before(p);}},300);});`};
let src=fs.readFileSync(SRC,'utf8');
const inj='<style id="finProp">'+CSS[V]+'</style>'+(JS[V]?'<script>'+JS[V]+'</script>':'');
src=src.replace('</head>',inj+'</head>');fs.writeFileSync(PAGE,src);
process.env.APP_HTML=PAGE;
const L=require('../harness/p25a/lib');
const OUT=path.join(require('../lib/env').WORK,'fin','iap');fs.mkdirSync(OUT,{recursive:true});
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',hq:'off'});
const REDEEM=`(()=>{const P=window.__fakeIAP.P;P.presentOfferCodeRedeemSheet=async()=>{};})();`;
const CONSENT={zh:'「解鎖完整版」是數位內容，購買完成後立即提供。點「購買」即表示你同意立即提供，並了解依《通訊交易解除權合理例外情事適用準則》第 2 條第 5 款，購買後不適用七日解除權。退款請向 Apple 申請。',
 en:'"Unlock Full Version" is digital content provided immediately after purchase. By tapping "Buy," you agree to immediate delivery. For purchases subject to Taiwan law, this means the 7-day cancellation right does not apply (Article 2, Subparagraph 5 of the Guidelines on Reasonable Exceptions to the Right of Rescission in Distance Sales). Refunds are handled by Apple.'};
// 同意文字：在畫面裡完整看得到（沒被固定列／標題蓋住、沒被裁掉），而且在「購買」上方
const CHK=`(()=>{const c=document.getElementById('iapConsent'),b=document.getElementById('iapBuy');const r=c.getBoundingClientRect(),rb=b.getBoundingClientRect();
 const s=getComputedStyle(c);const vis=s.display!=='none'&&s.visibility!=='hidden'&&r.height>0;
 const inView=r.top>=0&&r.bottom<=innerHeight+.5&&r.left>=0&&r.right<=innerWidth+.5;
 let covered=false;for(const[x,y]of[[r.left+4,r.top+4],[r.right-4,r.top+4],[r.left+4,r.bottom-4],[r.right-4,r.bottom-4],[(r.left+r.right)/2,(r.top+r.bottom)/2]]){if(x<0||y<0||x>innerWidth||y>innerHeight)continue;const e=document.elementFromPoint(x,y);if(e&&e!==c&&!c.contains(e))covered=true;}
 const tb=document.querySelector('#iapSheet .iap-cmp').getBoundingClientRect(),buy=document.querySelector('#iapSheet .iap-buy').getBoundingClientRect();
 const visTbl=Math.max(0,Math.min(tb.bottom,innerHeight,buy.top>tb.top&&buy.left<tb.right-5?buy.top:1e9)-Math.max(tb.top,0));
 const restores=[...document.querySelectorAll('#iapSheet button')].filter(x=>{const q=x.getBoundingClientRect(),st=getComputedStyle(x);return q.height>0&&st.display!=='none'&&st.visibility!=='hidden'&&!x.closest('[hidden]')&&/恢復購買|Restore/i.test(x.textContent);}).length;
 return{text:c.textContent,vis,inView,covered,above:r.bottom<=rb.top+1||r.right<=rb.left+1,buyInView:rb.top>=0&&rb.bottom<=innerHeight,tableVisPx:Math.round(visTbl),tableH:Math.round(tb.height),barH:Math.round(buy.height),restores};})()`;
(async()=>{await L.launch();const audit={};try{
 for(const[lang,vw,vh]of[['zh',430,932],['en',375,667],['zh',932,430]]){const T=V+'_'+lang+'_'+vw+'x'+vh;
  const[ctx,pg]=await L.open(T,{vw,vh,locale:lang==='en'?'en-US':'zh-TW',init:[L.seed({'snowdojo.settings':SET}),L.FAKE({}),REDEEM,`window.__LANG='${lang}';`]});
  await L.ev(pg,`D.iapOpen(idx('abs'));await w(1500);`);
  await pg.screenshot({path:path.join(OUT,T+'.png')});audit[T]=await pg.evaluate(CHK);
  await L.ev(pg,`$('iapRedeem').click();await w(5400);`);
  await pg.screenshot({path:path.join(OUT,T+'_ask.png')});audit[T+'_ask']=await pg.evaluate(CHK);
  for(const k of[T,T+'_ask']){const a=audit[k];a.textSame=a.text===CONSENT[lang];console.log(k,JSON.stringify(Object.assign({},a,{text:a.text.slice(0,24)+'…'})));}
  await ctx.close();}
 fs.writeFileSync(path.join(OUT,'audit_'+V+'.json'),JSON.stringify(audit,null,1));
}finally{await L.done();try{fs.unlinkSync(PAGE);}catch(e){}}})();
