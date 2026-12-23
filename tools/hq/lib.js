// 高畫質原型截圖用：載入 App 打包（app/www/index.html）的副本，在遊戲 IIFE 裡掛 window.__ev（直接 eval，可讀寫內部變數）
const {chromium}=require('playwright-core');const fs=require('fs'),path=require('path');
const env=require('../lib/env');
// opts.http：用 http://127.0.0.1 開（不用 file://）。會「重新載入再看存檔」的測試一定要開：無頭瀏覽器用 file:// 重新載入時，localStorage 常常整份是空的，
//   跟遊戲無關——只有一行字的頁面也一樣（tools/m18/reload.js，2026-12-24：file:// 40 次掉 16 次、有使用者資料夾 40 次掉 11 次；http 80 次掉 0 次）。真的 App 用 capacitor:// 開，不是 file://
const serve=dir=>new Promise(ok=>{const T={html:'text/html',js:'application/javascript',css:'text/css',json:'application/json',png:'image/png',webp:'image/webp',woff2:'font/woff2'};const s=require('http').createServer((q,r)=>{const f=path.join(dir,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(dir+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()){r.writeHead(404);r.end();return;}r.writeHead(200,{'content-type':T[path.extname(f).slice(1)]||'application/octet-stream','cache-control':'no-store'});r.end(fs.readFileSync(f));});s.unref();s.listen(0,'127.0.0.1',()=>ok('http://127.0.0.1:'+s.address().port));});
async function open(vw,vh,dpr,opts={}){
 const src=fs.readFileSync(env.app,'utf8'),HOOK='window.__dojo={';
 if(src.split(HOOK).length!==2)throw new Error('hook');
 const dir=path.dirname(env.app),PAGE=path.join(dir,'__hq.html');
 fs.writeFileSync(PAGE,src.replace(HOOK,'window.__ev=s=>eval(s);'+HOOK));
 const br=await chromium.launch({executablePath:env.exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--force-color-profile=srgb','--ignore-gpu-blocklist']});
 const ctx=await br.newContext({viewport:{width:vw,height:vh},deviceScaleFactor:dpr||1,isMobile:true,hasTouch:true});const pg=await ctx.newPage();
 const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error')errs.push('console:'+m.text().slice(0,200));});
 await pg.route('https://fonts.googleapis.com/**',r=>r.fulfill({contentType:'text/css',body:''}));
 await pg.route('https://fonts.gstatic.com/**',r=>r.abort());
 await pg.addInitScript(`window.Capacitor=undefined;try{localStorage.setItem('snowdojo.consent','1')}catch(e){}`+(opts.init||''));
 await pg.goto(opts.http?await serve(dir)+'/__hq.html':'file://'+PAGE,{timeout:300000,waitUntil:'domcontentloaded'});
 await pg.waitForFunction(()=>window.__dojo&&window.__ev,null,{timeout:300000});
 await pg.waitForTimeout(800);
 return {br,ctx,pg,errs};}
const frames=(pg,n)=>pg.evaluate(n=>new Promise(res=>{let k=0;const f=()=>{if(++k>=n)res();else requestAnimationFrame(f);};requestAnimationFrame(f);}),n);
module.exports={open,frames};
