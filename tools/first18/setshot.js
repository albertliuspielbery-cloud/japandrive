// [1.8-FST] 拍設定頁裡「季節」「拿手機的方式」在哪裡（給說明圖用）
const {open}=require('../hq/lib');const path=require('path');const env=require('../lib/env');const OUT=path.join(env.WORK,'first18','s_new');
(async()=>{const {br,pg}=await open(390,844,2.5,{init:`if(!localStorage.getItem('snowdojo.settings')){localStorage.setItem('snowdojo.settings',JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',region:'tw',f18:1,hq:'on'}));localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.lang','zh');localStorage.setItem('snowdojo.tabhint','1');}`});
 await pg.waitForTimeout(1500);await pg.evaluate(()=>window.__ev("gameMenuTab('home')"));await pg.waitForTimeout(700);await pg.screenshot({path:path.join(OUT,'home_w.png')});
 await pg.evaluate(()=>window.__ev("gameMenuTab('settings')"));await pg.waitForTimeout(900);await pg.screenshot({path:path.join(OUT,'set1.png')});
 const r=await pg.evaluate(()=>[...document.querySelectorAll('*')].filter(e=>e.children.length===0&&/拿手機的方式|^季節$|這次自駕的季節/.test(e.textContent)).map(e=>[e.textContent.slice(0,20),e.className,!!e.offsetParent,Math.round(e.getBoundingClientRect().top)]));console.log(JSON.stringify(r));
 await br.close();})();
