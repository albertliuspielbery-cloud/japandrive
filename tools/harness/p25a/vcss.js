const L=require('./lib');
(async()=>{await L.launch();const[ctx,pg]=await L.open('css',{vw:375,vh:667,locale:'en-US',init:[L.seed({'snowdojo.settings':JSON.stringify({agreed:'2026-10-21.1',region:'tw',holdPref:'landscape'})}),L.FAKE({})]});
 const r=await L.ev(pg,`D.iapOpen();await w(800);const out={};for(const id of['iapConsent','iapSt','iapPrice','iapBuy','iapRestore']){const e=$(id),c=getComputedStyle(e);out[id]={fs:c.fontSize,lh:c.lineHeight,m:c.margin};}
 const rules=[];for(const ss of document.styleSheets){let rs;try{rs=ss.cssRules}catch(e){continue}const walk=rs=>{for(const r of rs){if(r.cssRules&&!r.selectorText)walk(r.cssRules);else if(r.selectorText&&$('iapRestore').matches(r.selectorText)&&/font|padding/.test(r.style.cssText))rules.push((r.parentRule&&r.parentRule.conditionText||'')+' '+r.selectorText+' {'+r.style.cssText.slice(0,120)+'}');}};walk(rs);}
 out.rules=rules;return out;`);console.log(JSON.stringify(r,null,1));await L.done();})();
