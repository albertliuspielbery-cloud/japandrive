const Q=require('../p25a/qa_lib');const fs=require('fs');const path=require('path');
const {chromium}=require('playwright-core');
const exe=require('../../lib/env').exe;
const CAP=fs.readFileSync(require('../../lib/env').tapp,'utf8').match(/const CAP=`([\s\S]*?)`;/)[1];
const APP=require('../../lib/env').app;
const errs=[],cons=[],net=[];let br;
async function launch(){br=await chromium.launch({executablePath:exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});console.log('BROWSER PID',br.process&&br.process()?br.process().pid:'?');return br;}
// safe-area simulation: override CSS vars
const SA=(t,b,l,r)=>`document.addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent=':root{--sat:${t}px!important;--sab:${b}px!important;--sal:${l}px!important;--sar:${r}px!important}';document.head.appendChild(s);});`;
async function open(tag,{vw=393,vh=852,locale='zh-TW',init=[],wait=true,lang=null,sa=null}={}){
 const ctx=await br.newContext({viewport:{width:vw,height:vh},deviceScaleFactor:1,isMobile:true,hasTouch:true,locale,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148'});
 const pg=await ctx.newPage();
 pg.on('pageerror',e=>errs.push(tag+': '+e.message));pg.on('console',m=>{if(m.type()==='error'||m.type()==='warning')cons.push(tag+' ['+m.type()+']: '+m.text().slice(0,300));});
 pg.on('request',r=>{const u=r.url();if(!u.startsWith('file:')&&!u.startsWith('data:')&&!u.startsWith('blob:'))net.push(tag+': '+u);});
 pg.on('popup',p=>net.push(tag+' POPUP: '+p.url()));
 await pg.addInitScript(CAP);if(sa)await pg.addInitScript(SA(...sa));for(const s of init)await pg.addInitScript(s);
 await pg.goto('file://'+APP,{timeout:300000,waitUntil:'domcontentloaded'});
 if(wait){await pg.waitForFunction(()=>window.__bootOK&&window.__dojo&&window.__dojo.IAP,null,{timeout:300000});await pg.waitForTimeout(900);}
 return[ctx,pg];}
const shot=(pg,n,full)=>pg.screenshot({path:require('../../lib/env').WORK+'/shots/'+n+'.png',fullPage:!!full}).catch(e=>console.log('shot fail',n,e.message));
const H="const D=window.__dojo,$=id=>document.getElementById(id),idx=k=>D.LEVELS.findIndex(l=>l.key===k),w=t=>new Promise(r=>setTimeout(r,t));";
const ev=(pg,body)=>pg.evaluate(new Function('return (async()=>{'+H+body+'})()'));
// layout audit: elements overflowing viewport horizontally, text clipped, overlapping buttons
const AUDIT=`(()=>{const W=innerWidth,Hh=innerHeight;const out={hscroll:document.documentElement.scrollWidth>W+1,offR:[],clip:[],tiny:[],cjk:[]};
 const vis=e=>{const s=getComputedStyle(e);if(s.visibility==='hidden'||s.display==='none'||+s.opacity===0)return false;let p=e;while(p){if(p.hidden)return false;p=p.parentElement;}const r=e.getBoundingClientRect();return r.width>0&&r.height>0;};
 for(const e of document.querySelectorAll('button,a,.btn,h1,h2,h3,p,li,label,span')){if(!vis(e))continue;const r=e.getBoundingClientRect();
  if(r.right>W+2||r.left<-2){if(e.textContent.trim())out.offR.push((e.id||e.className||e.tagName)+':'+e.textContent.trim().slice(0,30)+' L'+Math.round(r.left)+' R'+Math.round(r.right));}
  if((e.tagName==='BUTTON'||e.classList.contains('btn'))&&e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).overflow!=='visible')out.clip.push(e.textContent.trim().slice(0,30));
  if((e.tagName==='BUTTON'||e.tagName==='A')&&(r.height<30||r.width<30)&&r.top>=0&&r.top<Hh&&e.textContent.trim())out.tiny.push(e.textContent.trim().slice(0,20)+' '+Math.round(r.width)+'x'+Math.round(r.height));}
 return out;})()`;
async function done(){console.log('PAGEERR',JSON.stringify(errs,null,0));console.log('CONSOLE',JSON.stringify(cons.slice(0,60)));console.log('NET',JSON.stringify([...new Set(net)].slice(0,60)));await br.close();}
module.exports={launch,open,shot,ev,done,AUDIT,FAKE:Q.FAKE,seed:Q.seed,errs,cons,net,PID:Q.PID};
