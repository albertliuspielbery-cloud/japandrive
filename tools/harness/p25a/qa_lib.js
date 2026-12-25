const {chromium}=require('playwright-core');const fs=require('fs');const path=require('path');
const exe=require('../../lib/env').exe;
const CAP=fs.readFileSync(require('../../lib/env').tapp,'utf8').match(/const CAP=`([\s\S]*?)`;/)[1];
const PID='tw.starlight.japandrive.full';
const FAKE=o=>`(()=>{const O=${JSON.stringify(o)};window.__iapLog=[];const L=s=>window.__iapLog.push(s);
 const st=()=>{try{return JSON.parse(sessionStorage.getItem('__fakeiap')||'{}')}catch(e){return{}}};const sv=x=>sessionStorage.setItem('__fakeiap',JSON.stringify(x));
 if(sessionStorage.getItem('__fakeiap')==null)sv(O);const lis={};
 const P={getProducts:async()=>{L('getProducts');if(st().offline)throw new Error('The Internet connection appears to be offline.');return{products:[{identifier:'${PID}',priceString:'NT$190',price:190,currencyCode:'TWD',title:'Unlock'}]};},
  getPurchases:async()=>{L('getPurchases');const s=st();if(s.offline)throw new Error('StoreKit unavailable');return{purchases:s.owned?[{productIdentifier:'${PID}',transactionId:'1000001'}]:[]};},
  purchaseProduct:async x=>{L('purchase:'+x.productIdentifier);const s=st();await new Promise(r=>setTimeout(r,150));if(s.offline)throw new Error('The Internet connection appears to be offline.');if(s.mode==='cancel')throw new Error('User cancelled');if(s.mode==='pending')throw new Error('Transaction pending');if(s.mode==='fail')throw new Error('Payment failed');s.owned=true;sv(s);return{productIdentifier:x.productIdentifier,transactionId:'1000002'};},
  restorePurchases:async()=>{L('restore');const s=st();if(s.offline)throw new Error('offline');if(s.restorable){s.owned=true;sv(s);}},
  addListener:(ev,fn)=>{lis[ev]=fn;return Promise.resolve({remove(){}});}};
 window.Capacitor=window.Capacitor||{Plugins:{}};window.Capacitor.Plugins=window.Capacitor.Plugins||{};window.Capacitor.Plugins.NativePurchases=P;window.__fakeIAP={P,st,sv,emit:(ev,d)=>lis[ev]&&lis[ev](d)};})();`;
const seed=o=>`(()=>{if(sessionStorage.getItem('__seed'))return;sessionStorage.setItem('__seed','1');localStorage.clear();const o=${JSON.stringify(o)};for(const k in o)localStorage.setItem(k,o[k]);})();`;
const route=async pg=>{await pg.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(require('../../lib/env').three,'utf8'),contentType:'application/javascript'}));await pg.route('https://fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));await pg.route('https://fonts.gstatic.com/**',r=>r.abort());};
const errs=[];const cons=[];
let br;
async function launch(){br=await chromium.launch({executablePath:exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});return br;}
async function open(tag,{vw=402,vh=874,locale='zh-TW',init=[],file='qa_app.html',wait=true}={}){
 const ctx=await br.newContext({viewport:{width:vw,height:vh},deviceScaleFactor:1,isMobile:true,hasTouch:true,locale});const pg=await ctx.newPage();
 pg.on('pageerror',e=>errs.push(tag+': '+e.message));pg.on('console',m=>{if(m.type()==='error')cons.push(tag+': '+m.text().slice(0,300));});
 await pg.addInitScript(CAP);for(const s of init)await pg.addInitScript(s);await route(pg);
 await pg.goto(require('../../lib/env').http+require('../../lib/env').WORK+'/'+file,{timeout:300000,waitUntil:'domcontentloaded'});
 if(wait){await pg.waitForFunction(()=>window.__bootOK&&window.__dojo&&window.__dojo.IAP,null,{timeout:300000});await pg.waitForTimeout(900);}
 return[ctx,pg];}
async function reboot(pg){await pg.reload({waitUntil:'domcontentloaded',timeout:300000});await pg.waitForFunction(()=>window.__bootOK&&window.__dojo&&window.__dojo.IAP,null,{timeout:300000});await pg.waitForTimeout(900);}
const shot=(pg,n)=>pg.screenshot({path:require('../../lib/env').WORK+'/qa_shots/'+n+'.png'}).catch(e=>console.log('shot fail',n,e.message));
const res=[];const ok=(id,c,info)=>{res.push([id,!!c,info]);console.log((c?'PASS':'FAIL').padEnd(5),id.padEnd(30),info==null?'':JSON.stringify(info).slice(0,600));};
const H="const D=window.__dojo,$=id=>document.getElementById(id),idx=k=>D.LEVELS.findIndex(l=>l.key===k),w=t=>new Promise(r=>setTimeout(r,t));";
const ev=(pg,body)=>pg.evaluate(new Function('return (async()=>{'+H+body+'})()'));
// visible+hit-testable check for selector
const vis=(pg,sel)=>pg.evaluate(s=>{const b=document.querySelector(s);if(!b)return null;const q=b.getBoundingClientRect();if(!q.width)return{v:false,hidden:true};const h=document.elementFromPoint(q.left+q.width/2,q.top+q.height/2);return{v:q.top>=0&&q.bottom<=innerHeight&&q.left>=0&&q.right<=innerWidth&&!!h&&(h===b||b.contains(h)),x:q.left+q.width/2,y:q.top+q.height/2,w:Math.round(q.width),h:Math.round(q.height),top:Math.round(q.top),hit:h&&(h.id||h.className)};},sel);
async function edgeSwipe(ctx,pg,vh){const cdp=await ctx.newCDPSession(pg);const y=Math.round(vh/2);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:6,y}]});for(const x of[30,60,100,150])await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y+3}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await pg.waitForTimeout(450);}
async function done(){const f=res.filter(x=>!x[1]);console.log('\nSUMMARY',res.length-f.length+'/'+res.length,f.length?'FAIL: '+f.map(x=>x[0]).join(','):'');console.log('PAGEERR',JSON.stringify(errs));console.log('CONSOLEERR',JSON.stringify(cons.slice(0,30)));await br.close();}
module.exports={launch,open,reboot,shot,ok,ev,vis,edgeSwipe,done,FAKE,seed,errs,cons,res,PID};
