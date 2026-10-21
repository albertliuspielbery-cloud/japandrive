const {chromium}=require('playwright-core');const fs=require('fs'),path=require('path');
const env=require('../lib/env');const exe=env.exe;
const APP='file://'+path.join(env.WORK,process.env.PAGE||'appT.html');
const CAP=`window.__capLog=[];window.Capacitor={Plugins:{Haptics:{impact:()=>Promise.resolve(),notification:()=>Promise.resolve()},Share:{share:()=>Promise.resolve({})},Filesystem:{writeFile:()=>Promise.resolve({uri:''}),readFile:()=>Promise.reject(new Error('none'))}}};`;
const SAFE=(l,r,t,b)=>`(()=>{const add=()=>{const s=document.createElement('style');s.textContent=':root{--sal:${l}px!important;--sar:${r}px!important;--sat:${t}px!important;--sab:${b}px!important}';(document.head||document.documentElement).appendChild(s);};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',add);else add();})()`;
async function open(vw,vh,dpr,opts={}){const br=await chromium.launch({executablePath:exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--force-color-profile=srgb']});
 const ctx=await br.newContext({viewport:{width:vw,height:vh},deviceScaleFactor:dpr,isMobile:true,hasTouch:true});const pg=await ctx.newPage();
 await pg.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(env.three,'utf8'),contentType:'application/javascript'}));
 await pg.route('https://fonts.googleapis.com/**',r=>r.fulfill({contentType:'text/css',body:[600,700].map(w=>"@font-face{font-family:'Barlow Condensed';font-weight:"+w+";src:url(file://"+env.fonts+"/barlow-condensed-latin-"+w+"-normal.woff2) format('woff2')}").join('')}));
 await pg.route('https://fonts.gstatic.com/**',r=>r.abort());const errs=[];pg.on('pageerror',e=>errs.push(e.message));
 await pg.addInitScript(CAP+(opts.init||''));await pg.addInitScript(SAFE(...(opts.safe||[0,0,62,34])));
 await pg.goto(APP,{timeout:240000,waitUntil:'domcontentloaded'});
 await pg.waitForFunction(()=>window.__dojo&&window.__dojo.GBOOT&&window.__dojo.GBOOT.firstFrame,null,{timeout:240000});
 return {br,ctx,pg,errs};}
const frames=(pg,n)=>pg.evaluate(n=>new Promise(res=>{let k=0;const f=()=>{if(++k>=n)res();else requestAnimationFrame(f);};requestAnimationFrame(f);}),n);
module.exports={open,frames};
async function clickText(pg,t){return pg.evaluate(t=>{const b=[...document.querySelectorAll('button,[role=button]')].find(b=>b.offsetParent&&b.getBoundingClientRect().width>0&&b.textContent.includes(t));if(!b)return false;b.click();return true;},t);}
module.exports.clickText=clickText;
async function clickLast(pg,t){return pg.evaluate(t=>{const a=[...document.querySelectorAll('button,[role=button]')].filter(b=>b.offsetParent&&b.getBoundingClientRect().width>0&&b.textContent.includes(t));const b=a[a.length-1];if(!b)return false;b.click();return true;},t);}
module.exports.clickLast=clickLast;
