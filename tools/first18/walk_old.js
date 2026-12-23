// [1.8-FST] 量 1.7 的第一次開 App：從開啟到能開車要點幾下、幾個畫面、各花多久（機器等待），順便拍圖。
// 用法：APP_HTML=<1.7 打包>/index.html LANGV=zh VW=390 VH=844 OUT=<資料夾> node tools/first18/walk_old.js
const {chromium}=require('playwright-core');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const L=process.env.LANGV||'zh',W=+(process.env.VW||390),H=+(process.env.VH||844),OUT=process.env.OUT||path.join(env.WORK,'first18','old');fs.mkdirSync(OUT,{recursive:true});
const tag=L+'_'+(W<H?'p':'l');
(async()=>{const br=await chromium.launch({executablePath:env.exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--force-color-profile=srgb']});
 const ctx=await br.newContext({viewport:{width:W,height:H},isMobile:true,hasTouch:true,deviceScaleFactor:+(process.env.DPR||2),locale:L==='en'?'en-US':'zh-TW',timezoneId:L==='en'?'America/Los_Angeles':'Asia/Taipei'});
 const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));await pg.route('https://**',r=>r.abort());await pg.addInitScript(`window.__LANG='${L}';${process.env.HQ?`if(!localStorage.getItem('snowdojo.settings'))localStorage.setItem('snowdojo.settings','{"hq":"${process.env.HQ}"}');`:''}`);
 const T0=Date.now();const now=()=>((Date.now()-T0)/1000);const log=[];const mark=(n,x)=>{log.push([n,+now().toFixed(2),x||'']);console.log(n.padEnd(26),now().toFixed(2),x||'');};
 let k=0;const shot=async n=>{await pg.screenshot({path:path.join(OUT,tag+'_'+(++k)+'_'+n+'.png')});};
 await pg.goto('file://'+env.app,{timeout:240000,waitUntil:'domcontentloaded'});await pg.waitForFunction(()=>window.__bootOK,null,{timeout:240000});mark('載入完成');
 await pg.waitForTimeout(900);
 let taps=0;const chars=s=>pg.evaluate(s=>{const e=document.querySelector(s);return e?e.innerText.replace(/\s+/g,'').length:0;},s);
 const tapT=async(sel,n)=>{const t=Date.now();await pg.tap(sel);taps++;mark('點 '+n);return t;};
 const wait=async(fn,n,t)=>{await pg.waitForFunction(fn,null,{timeout:120000,polling:50});mark(n+' 出現','等 '+((Date.now()-t)/1000).toFixed(2)+' 秒');};
 mark('條款','字數 '+await chars('#gmConsent .gm-csheet'));await shot('條款');
 let t=await tapT('#gmConsentOK','同意');await wait(()=>!!document.getElementById('gmHold'),'拿法',t);mark('拿法','字數 '+await chars('#gmHold .gm-csheet'));await pg.waitForTimeout(500);await shot('拿法');
 t=await tapT('#gmHold [data-h="'+(W<H?'portrait':'landscape')+'"]','拿法');await wait(()=>!!document.getElementById('g19Season'),'季節',t);mark('季節','字數 '+await chars('#g19Season .gm-csheet'));await pg.waitForTimeout(500);await shot('季節');
 t=await tapT('#g19Season [data-s="winter"]','季節');await wait(()=>!document.getElementById('g19Season')&&!document.getElementById('menu').hidden,'首頁',t);mark('首頁','字數 '+await chars('#menu'));await pg.waitForTimeout(900);await shot('首頁');
 const b=await pg.evaluate(()=>{const e=document.querySelector('#gmHome .g19-next');const r=e.getBoundingClientRect();return{t:e.innerText,y:r.top,b:r.bottom,H:innerHeight};});console.log(JSON.stringify(b));
 t=await tapT('#gmHome .g19-next','暖身卡');await wait(()=>window.__dojo.state()==='run','暖身（倒數）',t);await wait(()=>document.getElementById('count').hidden&&window.__dojo.state()==='run','可以開車',t);await pg.waitForTimeout(300);await shot('暖身');
 console.log('SUMMARY walk_old '+tag+' 點 '+taps+' 下；畫面 '+k+' 個；頁面錯誤 '+errs.length+' '+errs.slice(0,2).join('|'));
 fs.writeFileSync(path.join(OUT,tag+'.json'),JSON.stringify({taps,k,log},null,1));await br.close();})().catch(e=>{console.log('FAIL',e.stack);process.exit(1);});
