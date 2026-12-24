// [1.7] 測試共用：開 App 打包（掛 window.__ev 直接讀寫遊戲內部）、頁內的簡單自動駕駛（跟著主線某個 d 開）
const {chromium}=require('playwright-core');const fs=require('fs'),path=require('path');
const env=require('../lib/env');
const R=[];const ok=(name,cond,info)=>{R.push([name,!!cond]);console.log((cond?'PASS ':'FAIL ')+name+(info!=null?'  '+(typeof info==='string'?info:JSON.stringify(info)).slice(0,600):''));};
const summary=tag=>{const f=R.filter(r=>!r[1]);console.log('SUMMARY '+tag+' '+(R.length-f.length)+'/'+R.length+(f.length?' FAIL: '+f.map(r=>r[0]).join(' | '):''));};
let BR=null;
async function browser(){if(BR)return BR;BR=await chromium.launch({executablePath:env.exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--force-color-profile=srgb','--ignore-gpu-blocklist']});return BR;}
// file：'app'（App 打包＋__ev）、或 tools/work 下的測試頁名稱（test.html、en_test.html…；這些沒有 __ev）
async function page(o){o=o||{};const br=await browser();const ctx=await br.newContext({viewport:o.vp||{width:390,height:844},deviceScaleFactor:o.dpr||1,isMobile:true,hasTouch:true});const pg=await ctx.newPage();const errs=[];
 pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error'&&!/favicon|net::ERR/.test(m.text()))errs.push('console:'+m.text().slice(0,200));});
 await pg.route('https://fonts.googleapis.com/**',r=>r.fulfill({contentType:'text/css',body:''}));await pg.route('https://fonts.gstatic.com/**',r=>r.abort());
 await pg.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(env.three,'utf8'),contentType:'application/javascript'}));
 const lang=o.lang||'zh',SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'other',tires:'summer',quality:'high',hq:o.hq||process.env.HQX||'off',car:o.car||'yaris'});
 await pg.addInitScript(`try{localStorage.setItem('snowdojo.consent','1');if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.lang','${lang}');localStorage.setItem('snowdojo.tabhint','1');}}catch(e){}`+(o.init||''));
 let url;if(!o.file||o.file==='app'){const src=fs.readFileSync(o.html||process.env.APP17||env.app,'utf8'),HOOK='window.__dojo={';if(src.split(HOOK).length!==2)throw new Error('hook');const PAGE=path.join(path.dirname(env.app),'__t17.html');fs.writeFileSync(PAGE,src.replace(HOOK,'window.__ev=s=>eval(s);'+HOOK));url='file://'+PAGE;await pg.addInitScript('window.Capacitor=undefined;');}
 else url='file://'+env.WORK+'/'+o.file;
 await pg.goto(url,{timeout:300000,waitUntil:'domcontentloaded'});await pg.waitForFunction(()=>window.__dojo&&window.__dojo.fk17&&window.__dojo.LEVELS&&window.__dojo.LEVELS.some(l=>l.key==='jnav17'),null,{timeout:300000});await pg.waitForTimeout(400);
 if(!o.file||o.file==='app'){await pg.evaluate(DRV);await pg.evaluate(()=>window.__ev('window.__dojo.runFrame=function(dt,inp){return runFrame(dt,inp);}'));}   // __dojo.runFrame 是建立當時的版本，檔尾才包的（淡出、停住）吃不到 → 換成遊戲真的在跑的那個
 return{ctx,pg,errs};}
// 頁內：window.__drv({dAt(s),vAt(s,c),stop(),T,lk})——純追蹤主線上 (s+look, dAt) 的點；回傳 {s,d,t,state}
const DRV=()=>{const Ev=window.__ev;Ev(`window.__drv=async function(o){const D=window.__dojo;const T=o.T||60;let k=0;for(;k<T*60;k++){const c=sim;
  const look=(o.lk||5)+Math.max(c.u,0)*0.55,s2=Math.min(c.s+look,totalLen-1),p=o.pt?o.pt(c,look):posAt(s2,o.dAt?o.dAt(s2,c):LANE);
  const ang=wrapA(Math.atan2(p.x-c.x,p.z-c.z)-c.psi),steer=clamp(ang*2.4,-1,1),want=(o.vAt?o.vAt(c.s,c):30)/3.6;
  const thr=c.u<want-0.25?clamp((want-c.u)*0.35,0.06,0.7):0,brk=c.u>want+0.6?clamp((c.u-want)*0.3,0.05,0.9):(want<0.05?0.6:0);
  D.runFrame(1/60,{thr,brk,steer,analog:true,steerAnalog:true});if(state!=='run')break;if(o.stop&&o.stop(c))break;if(k%240===0)await new Promise(r=>setTimeout(r,0));}
  return{s:+sim.s.toFixed(1),d:+sim.d.toFixed(2),t:+stats.t.toFixed(1),state,k};};`);};
// 英文：頁面上看得到的文字（不含 data-noi18n 裡的日文練習內容）有沒有中文
const HAN=/[\u3400-\u9fff\uf900-\ufaff]/;
async function hanLeft(pg,sel){return pg.evaluate(([sel])=>{const out=[];const HAN=/[\u3400-\u9fff\uf900-\ufaff]/;const roots=[...document.querySelectorAll(sel)];
 for(const r of roots){const w=document.createTreeWalker(r,NodeFilter.SHOW_TEXT);let n;while((n=w.nextNode())){const t=n.nodeValue.trim();if(!t||!HAN.test(t.replace(/“[^”]*”/g,'')))continue;   /* 英文句子裡用 “ ” 引的是日文練習內容 */const p=n.parentElement;if(!p||p.closest('[data-noi18n],script,style'))continue;
   let vis=true;for(let e=p;e;e=e.parentElement){if(e.hidden||getComputedStyle(e).display==='none'){vis=false;break;}}if(vis)out.push(t.slice(0,60));}}return out;},[sel]);}
module.exports={ok,summary,page,browser,R,env,HAN,hanLeft,close:async()=>{if(BR)await BR.close();}};
