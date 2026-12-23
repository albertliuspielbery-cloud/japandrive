// [1.8-FST] 改前／改後：機器自己要等多久（不含看字、手指）。頁內計時：按下按鈕 → 下一個畫面出現／可以踩油門
// 用法：APP_HTML=…/index.html node tools/first18/measure.js old|new
const {chromium}=require('playwright-core');const env=require('../lib/env');const mode=process.argv[2]||'new';
(async()=>{const br=await chromium.launch({executablePath:env.exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});const out=[];
 for(const L of['zh','en'])for(const[W,H]of[[390,844],[844,390]]){const ctx=await br.newContext({viewport:{width:W,height:H},isMobile:true,hasTouch:true,deviceScaleFactor:1});const pg=await ctx.newPage();await pg.route('https://**',r=>r.abort());await pg.addInitScript(`window.__LANG='${L}';`);
  const T0=Date.now();await pg.goto('file://'+env.app,{timeout:240000,waitUntil:'domcontentloaded'});await pg.waitForFunction(()=>window.__bootOK,null,{timeout:240000,polling:30});const load=(Date.now()-T0)/1000;await pg.waitForTimeout(6000);
  const r=await pg.evaluate(async mode=>{const $=i=>document.getElementById(i),D=window.__dojo,until=async f=>{const t=performance.now();while(!f()&&performance.now()-t<60000)await new Promise(r=>requestAnimationFrame(r));return +((performance.now()-t)/1000).toFixed(2);},go=e=>{const t=performance.now();e.click();return t;},o={taps:0,screens:1};
   const drive=()=>D.state()==='run'&&$('count').hidden;const step=async(e,f)=>{const t=performance.now();o.taps++;e.click();await until(f);return +((performance.now()-t)/1000).toFixed(2);};
   if(mode==='old'){o.a=await step($('gmConsentOK'),()=>$('gmHold'));o.screens++;o.b=await step(document.querySelector('#gmHold [data-h]'),()=>$('g19Season'));o.screens++;o.c=await step(document.querySelector('#g19Season [data-s="winter"]'),()=>!$('g19Season'));o.screens++;{let seen=0;o.d=await step(document.querySelector('#gmHome .g19-next'),()=>{if(D.state()==='run'&&!$('count').hidden)seen=1;return seen&&drive();});}o.sum=+(o.a+o.b+o.c+o.d).toFixed(2);}
   else o.sum=o.a=await step($('gmConsentOK'),drive);o.screens++;return o;},mode);
  out.push(Object.assign({L,W,load:+load.toFixed(2)},r));console.log(JSON.stringify(out[out.length-1]));await ctx.close();}
 console.log('SUMMARY measure '+mode);await br.close();})().catch(e=>{console.log('FAIL',e.stack);process.exit(1);});
