// 量玩家等多久（改前、改後同一支）：APP_HTML=<打包> LV=start,hwy HQ=off|on|ultra REP=1
//   點關卡 → 畫面第一次有變化（送上螢幕）、→ 可以按開始；按開始 → 開車畫面；結果頁 → 回選單出現；結果頁按「下一關」（玩過的）→ 開車
const {open}=require('../hq/lib');
(async()=>{const HQ=process.env.HQ||'on',{br,pg,errs}=await open(390,844,1,{init:`localStorage.setItem('snowdojo.settings',${JSON.stringify(JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'other',tires:'summer',quality:'high',hq:HQ,car:'yaris',region:'tw'}))});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');window.__IAP_TEST_UNLOCK=1;`});
 await pg.waitForTimeout(3500);
 await pg.evaluate(()=>{const b=document.createElement('button');b.id='__t';b.style.cssText='position:fixed;left:0;top:0;width:2px;height:2px';document.body.appendChild(b);
  window.__press=fn=>{b.onclick=fn;b.click();b.onclick=null;};window.__raf=()=>new Promise(r=>requestAnimationFrame(()=>r(performance.now())));window.__vis=id=>{const e=document.getElementById(id);return !!e&&!e.hidden&&e.getClientRects().length>0;};});
 for(let rep=0;rep<(+process.env.REP||1);rep++)for(const k of (process.env.LV||'start,hwy,fuji,aso').split(',')){const r=await pg.evaluate(async k=>{const D=window.__dojo,E=window.__ev,raf=window.__raf,V=window.__vis,i=D.LEVELS.findIndex(l=>l.key===k),w=t=>new Promise(r=>setTimeout(r,t));const o={};
   await w(700);await raf();
   let t0=performance.now();window.__press(()=>E('openBrief')(i));await raf();o.first=await raf()-t0;
   for(let n=0;n<600;n++){const b=document.getElementById('brGo');if(V('brGo')&&!b.classList.contains('gm-prep'))break;await raf();}o.ready=await raf()-t0;
   await w(400);await raf();t0=performance.now();document.getElementById('brGo').click();await raf();o.run1=await raf()-t0;for(let n=0;n<4;n++)await raf();const a=performance.now();await raf();await raf();o.steady=(performance.now()-a)/2;
   await w(600);E("finish({grade:'A',title:'測試',stats:[],lines:['a']})");await w(900);await raf();
   t0=performance.now();document.getElementById('rsMenu').click();await raf();o.menu=await raf()-t0;o.menuSt=E('state');return o;},k);
  console.log(k,'HQ='+HQ,'第一次有變化',Math.round(r.first),'可以開始',Math.round(r.ready),'按開始到開車畫面',Math.round(r.run1),'(平常一張',Math.round(r.steady)+')','回選單',Math.round(r.menu),r.menuSt);}
 console.log('errs',errs.slice(0,4));await br.close();})();
