// [1.4-KYOTO] 關卡地圖（#u13Map）截圖：看「嵐山」圖釘有沒有和其他圖釘、名字重疊
// 用法：flock /home/claude/wk/chromium.lock timeout 900 node tools/kyoto/mapshot.js [WxH]
const {open}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const SZ=(process.argv[2]||'430x932').split('x').map(Number);const OUT=path.join(env.WORK,'kyoto','raw');fs.mkdirSync(OUT,{recursive:true});
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'other',tires:'summer',quality:'high',hq:'on',car:'yaris',lvview:'map'});
(async()=>{const {br,pg,errs}=await open(SZ[0],SZ[1],2,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.lang','zh');localStorage.setItem('snowdojo.tabhint','1');localStorage.setItem('snowdojo.lvview','map');}`});
 try{await pg.evaluate(()=>{const D=window.__dojo;try{D.QL.sample=()=>{};}catch(e){}D.openMenu();D.gameMenuTab('levels');});await pg.waitForTimeout(800);
  await pg.evaluate(()=>{for(const e of document.querySelectorAll('.gm-tabhint'))e.remove();const m=document.getElementById('u13Map');if(m)m.scrollIntoView({block:'start'});});await pg.waitForTimeout(300);
  const el=await pg.$('#u13Map');await el.screenshot({path:path.join(OUT,'map_'+SZ.join('x')+'.png')});
  const pins=await pg.evaluate(()=>[...document.querySelectorAll('#u13Map [data-k], #u13Map .u13-pin')].map(e=>(e.dataset.k||'')+':'+e.textContent.trim().slice(0,12)));console.log(JSON.stringify(pins));
 }finally{console.log('errs',JSON.stringify(errs.slice(0,10)));await br.close();}})();
