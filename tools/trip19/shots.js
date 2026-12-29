// 拍圖：node tools/trip19/shots.js <輸出資料夾> [zh|en] [寬x高] [std|l|xl] [old＝只拍改前，OLD=1.8.1 的 index.html]
const {chromium}=require('playwright-core');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const [,,OUT,LG='zh',SZ='402x874',FS='std',MODE='new']=process.argv;fs.mkdirSync(OUT,{recursive:true});const [W,H]=SZ.split('x').map(Number);const pre=path.join(OUT,(MODE==='old'?'old':'t')+'_'+LG+(FS==='std'?'':'_'+FS)+(W===402?'':'_'+W)+'_');
const IAP=`window.__APP=1;window.open=()=>null;window.Capacitor={Plugins:{Haptics:{impact:()=>Promise.resolve(),notification:()=>Promise.resolve()},Share:{share:()=>Promise.resolve({})},Filesystem:{writeFile:()=>Promise.resolve({uri:'x'}),readFile:()=>Promise.reject(new Error('File does not exist'))},
 NativePurchases:{getProducts:async()=>({products:[{identifier:'tw.starlight.japandrive.full',priceString:'NT$190',price:190}]}),getPurchases:async()=>({purchases:[]}),addListener:()=>Promise.resolve({remove(){}})}}};`;
(async()=>{const br=await chromium.launch({executablePath:env.exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});const ctx=await br.newContext({viewport:{width:W,height:H},deviceScaleFactor:2,isMobile:true,hasTouch:true,locale:LG==='en'?'en-US':'zh-TW'});const pg=await ctx.newPage();pg.on('pageerror',e=>console.log('ERR',e.message));
await pg.addInitScript(IAP);await pg.addInitScript(([lg,fs])=>{window.__skipConsent=1;window.__LANG=lg;try{localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');localStorage.setItem('snowdojo.settings',JSON.stringify({agreed:'2026-10-21.1',region:'tw',holdPref:'portrait',fontScale:fs}));}catch(e){}},[LG,FS]);
await pg.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(env.three,'utf8'),contentType:'application/javascript'}));await pg.route('https://fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));
const page=MODE==='old'?process.env.OLD:path.join(env.WORK,LG==='en'?'en_test.html':'test.html');
await pg.goto('file://'+page,{timeout:240000,waitUntil:'domcontentloaded'});await pg.waitForFunction(()=>window.__bootOK&&window.__dojo,null,{timeout:240000});await pg.waitForTimeout(1500);
const shot=async n=>{await pg.evaluate(()=>document.querySelectorAll('.gm-tabhint,.u26-toast').forEach(x=>x.remove()));await pg.waitForTimeout(350);await pg.screenshot({path:pre+n+'.png'});};
const tab=k=>pg.evaluate(k=>window.__dojo.gameMenuTab(k),k);
await pg.evaluate(()=>{window.__dojo.openMenu();});await tab('guide');await shot('learn');
if(MODE==='new'){const tap=s=>pg.evaluate(s=>{const b=document.querySelector(s);b.scrollIntoView({block:'nearest'});b.click();},s);
 await tap('#tp19 [data-k="hokkaido"]');await shot('month');await tap('#tp19 [data-m="1"]');await shot('plan');
 await pg.evaluate(()=>{const T=window.__trip19;T.TP.p.done={rules:1,right18:1};T.render();});await shot('half');
 await pg.evaluate(()=>{const T=window.__trip19;T.TP.p.done={rules:1,right18:1,start:1};T.render();});await shot('freedone');
 await pg.evaluate(()=>{const T=window.__trip19;for(const k of T.TP.p.k)T.TP.p.done[k]=1;T.render();});await shot('alldone');
 await pg.evaluate(()=>window.__trip19.fold(true));await shot('fold');await pg.evaluate(()=>{const T=window.__trip19;T.make('hokkaido',1);T.TP.p.done={rules:1,right18:1};T.fold(true);});await shot('foldhalf');await pg.evaluate(()=>{const T=window.__trip19;T.TP.p=null;T.fold(true);});await shot('foldnew');await pg.evaluate(()=>window.__trip19.fold(false));
 await pg.evaluate(()=>{const T=window.__trip19;T.make('okinawa',7);T.render();});await shot('okinawa');
 await pg.evaluate(()=>{const D=window.__dojo,T=window.__trip19;D.IAP.owned=true;T.make('tokyo',11,false);T.render();});await shot('owner');
 await tab('check');await shot('checktab');}
await pg.evaluate(()=>{const I=window.__dojo.IAP;if(I)I.owned=false;});await tab('settings');await pg.evaluate(()=>{const e=document.querySelector('.rv19-row')||document.querySelector('.u26-cert');e.scrollIntoView({block:'center'});});await shot('set');await br.close();process.exit(0);})().catch(e=>{console.log(e);process.exit(1)});
