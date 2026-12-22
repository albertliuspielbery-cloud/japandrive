// [1.7 設計] 示意圖用：用遊戲引擎實際渲染（不改正式 index.html）。
// 載入「整合版 App 打包」的副本（預設 tools/work/des17/www/index.html；由 M161 的 app/www 複製），在遊戲 IIFE 裡掛 window.__ev（可讀寫內部變數），
// 原型場景只在這個截圖用副本裡注入（scene17.js），正式 index.html 的行為完全不變。
const {chromium}=require('playwright-core');const fs=require('fs'),path=require('path');
const TOOLS=path.resolve(__dirname,'..'),WORK=path.join(TOOLS,'work','des17');
const APP=path.resolve(process.env.APP_HTML||path.join(WORK,'www','index.html'));
const EXE=process.env.CHROMIUM||'/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
async function open(vw,vh,dpr,opts={}){
 const src=fs.readFileSync(APP,'utf8'),HOOK='window.__dojo={';
 if(src.split(HOOK).length!==2)throw new Error('hook');
 const PAGE=path.join(path.dirname(APP),'__des.html');
 fs.writeFileSync(PAGE,src.replace(HOOK,'window.__ev=s=>eval(s);'+HOOK));
 const br=await chromium.launch({executablePath:EXE,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--force-color-profile=srgb','--ignore-gpu-blocklist']});
 const ctx=await br.newContext({viewport:{width:vw,height:vh},deviceScaleFactor:dpr||1,isMobile:true,hasTouch:true});const pg=await ctx.newPage();
 const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error')errs.push('console:'+m.text().slice(0,200));});
 await pg.route('https://fonts.googleapis.com/**',r=>r.fulfill({contentType:'text/css',body:''}));
 await pg.route('https://fonts.gstatic.com/**',r=>r.abort());
 await pg.addInitScript(`window.Capacitor=undefined;try{localStorage.setItem('snowdojo.consent','1')}catch(e){}`+(opts.init||''));
 await pg.goto('file://'+PAGE,{timeout:300000,waitUntil:'domcontentloaded'});
 await pg.waitForFunction(()=>window.__dojo&&window.__ev,null,{timeout:300000});
 await pg.waitForTimeout(800);
 return {br,ctx,pg,errs};}
const frames=(pg,n)=>pg.evaluate(n=>new Promise(res=>{let k=0;const f=()=>{if(++k>=n)res();else requestAnimationFrame(f);};requestAnimationFrame(f);}),n);
module.exports={open,frames,WORK,APP};
