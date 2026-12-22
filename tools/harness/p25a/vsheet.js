// p25a：解鎖頁的狀態訊息在各尺寸都看得到；停用的購買鈕看起來是停用的；空商品清單；恢復購買取消／逾時；舊訊息清除
const L=require('./lib');
const LOC=process.env.LOC||'zh-TW',EN=LOC.startsWith('en');const FULL=process.env.FULL==='1';
const SIZES=(process.env.SIZES||'375x667,667x375,402x874,874x402,440x956').split(',').map(s=>s.split('x').map(Number));
const SET=JSON.stringify({agreed:'2026-10-21.1',region:'tw',holdPref:'landscape',season:'winter',tires:'stud'});
const LOG=(k,v)=>console.log(k,typeof v==='string'?v:JSON.stringify(v).slice(0,1500));
const res=[];const ok=(id,c,info)=>{res.push([id,!!c]);console.log((c?'PASS':'FAIL').padEnd(5),id.padEnd(34),info==null?'':JSON.stringify(info).slice(0,500));};
const ST=`const e=$('iapSt'),r=e.getBoundingClientRect(),b=$('iapBuy').getBoundingClientRect(),c=$('iapConsent').getBoundingClientRect(),inc=$('iapInc').getBoundingClientRect(),bar=document.querySelector('.iap-buy').getBoundingClientRect();
 const lis=[...$('iapInc').children].filter(li=>{const q=li.getBoundingClientRect();return q.bottom<=bar.top+1&&q.top>=0;}).length;
 return{msg:e.textContent,vis:!!e.textContent&&r.top>=0&&r.bottom<=innerHeight&&r.height>0,top:Math.round(r.top),bot:Math.round(r.bottom),ih:innerHeight,buyTop:Math.round(b.top),buyBot:Math.round(b.bottom),consentAboveBuy:c.bottom<=b.top+1,barH:Math.round(bar.height),incVisible:lis,buyDis:$('iapBuy').disabled,aria:$('iapBuy').getAttribute('aria-disabled'),op:getComputedStyle($('iapBuy')).opacity,price:$('iapPrice').textContent,buyTxt:$('iapBuy').textContent,restDis:$('iapRestore').disabled}`;
const setMode=(pg,o)=>pg.evaluate(o=>{const s=window.__fakeIAP.st();Object.assign(s,o);window.__fakeIAP.sv(s);},o);
(async()=>{await L.launch();
 for(const[VW,VH]of SIZES){const T=LOC.slice(0,2)+'_'+VW+'x'+VH;
  {const[ctx,pg]=await L.open(T+'_A',{vw:VW,vh:VH,locale:LOC,init:[L.seed({'snowdojo.settings':SET}),L.FAKE({})]});
   await L.ev(pg,`D.iapOpen(idx('abs'));await w(1200);`);const s0=await L.ev(pg,ST);LOG(T+' A loaded',s0);await L.shot(pg,'v_'+T+'_A_loaded');
   ok(T+' buy-enabled-when-price',!s0.buyDis&&s0.aria==='false'&&+s0.op===1&&/190/.test(s0.buyTxt),s0);
   for(const mode of['cancel','pending','fail','offlinebuy','notfound']){
    if(mode==='offlinebuy'||mode==='notfound'){await pg.evaluate(m=>{const P=window.__fakeIAP.P;P._pp=P._pp||P.purchaseProduct;P.purchaseProduct=async()=>{throw new Error(m==='notfound'?'Cannot find product for id tw.starlight.japandrive.full':'SKErrorDomain error 2: Cannot connect to iTunes Store');};},mode);}
    else await setMode(pg,{mode});
    if(mode==='notfound'){await L.ev(pg,`D.IAP.msg='';D.IAP.price='NT$190';D.IAP.pFail=false;D.iapOpen(idx('abs'));await w(200);`);}
    await L.ev(pg,`$('iapBuy').click();await w(600);`);const s=await L.ev(pg,ST);
    ok(T+' status-visible '+mode,s.vis&&s.consentAboveBuy,s);if(FULL||mode==='pending'||mode==='cancel')await L.shot(pg,'v_'+T+'_A_'+mode);
    if(mode==='offlinebuy')await pg.evaluate(()=>{const P=window.__fakeIAP.P;P.purchaseProduct=P._pp;});}
   // restore: user cancels Apple ID sign-in
   await pg.evaluate(()=>{const P=window.__fakeIAP.P;P._rp=P.restorePurchases;P.restorePurchases=async()=>{throw new Error('User cancelled');};});
   await L.ev(pg,`D.IAP.msg='';D.iapOpen(idx('abs'));await w(300);$('iapRestore').click();await w(500);`);const rc=await L.ev(pg,ST);
   ok(T+' restore-cancel-msg',rc.vis&&(EN?/Restore canceled/.test(rc.msg):/已取消恢復購買/.test(rc.msg))&&!rc.restDis,rc);if(FULL)await L.shot(pg,'v_'+T+'_A_restorecancel');
   // restore: hangs -> watchdog
   await pg.evaluate(()=>{window.__IAP_RESTORE_MS=1500;const P=window.__fakeIAP.P;P.restorePurchases=()=>new Promise(()=>{});});
   await L.ev(pg,`$('iapRestore').click();await w(300);`);const r1=await L.ev(pg,ST);await pg.waitForTimeout(1700);const r2=await L.ev(pg,ST);
   ok(T+' restore-watchdog',r1.restDis&&r1.buyDis&&!r2.restDis&&!r2.buyDis&&r2.vis&&(EN?/isn't responding/.test(r2.msg):/沒有回應/.test(r2.msg)),{r1,r2});if(FULL)await L.shot(pg,'v_'+T+'_A_restoretimeout');
   await ctx.close();}
  // B: offline at launch -> greyed buy, retry -> price, stale message cleared
  {const[ctx,pg]=await L.open(T+'_B',{vw:VW,vh:VH,locale:LOC,init:[L.seed({'snowdojo.settings':SET}),L.FAKE({offline:true}),'window.__IAP_PRICE_MS=2000;']});
   await L.ev(pg,`D.iapOpen(idx('abs'));await w(2600);`);const b=await L.ev(pg,ST);const sty=await L.ev(pg,`const c=getComputedStyle($('iapBuy'));return{op:c.opacity,filter:c.filter,bg:c.backgroundColor}`);
   ok(T+' buy-looks-disabled',b.buyDis&&b.aria==='true'&&+sty.op<0.6&&/grayscale/.test(sty.filter)&&b.vis,{b,sty});await L.shot(pg,'v_'+T+'_B_noprice');
   await L.ev(pg,`$('iapRestore').click();await w(600);`);const rb=await L.ev(pg,ST);LOG(T+' B restore offline',rb.msg);
   await setMode(pg,{offline:false});await L.ev(pg,`$('iapRetry').click();await w(800);`);const ra=await L.ev(pg,ST);
   ok(T+' retry-clears-stale',!ra.msg&&!ra.buyDis&&ra.aria==='false'&&/190/.test(ra.price),{before:rb.msg,after:ra});if(FULL)await L.shot(pg,'v_'+T+'_B_retry');
   await ctx.close();}
  // C: empty product list
  {const[ctx,pg]=await L.open(T+'_C',{vw:VW,vh:VH,locale:LOC,init:[L.seed({'snowdojo.settings':SET}),L.FAKE({}),'window.__IAP_PRICE_MS=2000;',`(()=>{const P=window.Capacitor.Plugins.NativePurchases;P.getProducts=async()=>{window.__iapLog.push('getProducts-empty');return{products:[]};};})();`]});
   await L.ev(pg,`D.iapOpen(idx('abs'));await w(2600);`);const c=await L.ev(pg,ST);const el=await pg.evaluate(()=>{try{return JSON.stringify(window.__errlog&&window.__errlog.buf).slice(-400);}catch(e){return 'x'+e.message;}});
   ok(T+' empty-products-neutral',c.vis&&(EN?/Couldn't load product info from the App Store/.test(c.msg):/暫時無法從 App Store 取得商品資訊/.test(c.msg))&&!/connection|網路/.test(c.msg)&&c.buyDis,{c,el});await L.shot(pg,'v_'+T+'_C_empty');
   LOG(T+' elog',el);
   await ctx.close();}
 }
 const f=res.filter(x=>!x[1]);console.log('\nSUMMARY',res.length-f.length+'/'+res.length,f.length?'FAIL: '+f.map(x=>x[0]).join(','):'');
 await L.done();})();
