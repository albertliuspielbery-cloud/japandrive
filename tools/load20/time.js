// 量「點關卡卡片→簡介頁」「開始→第一幀」「結束→結果頁」「回選單」各要多久、主執行緒卡多久。LV=aso,first HQ=on|off|ultra
const {open}=require('../hq/lib');
(async()=>{const HQ=process.env.HQ||'on',{br,pg,errs}=await open(390,844,1,{init:`localStorage.setItem('snowdojo.settings',${JSON.stringify(JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'other',tires:'summer',quality:'high',hq:HQ,car:'yaris',region:'tw'}))});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');window.__IAP_TEST_UNLOCK=1;`});
 await pg.waitForTimeout(3000);
 const keys=(process.env.LV||'start,hwy,fuji,aso').split(',');
 for(let rep=0;rep<(+process.env.REP||1);rep++)for(const k of keys){const r=await pg.evaluate(async k=>{const D=window.__dojo,E=window.__ev,T=[],raf=()=>new Promise(r=>requestAnimationFrame(()=>r(performance.now()))),w=t=>new Promise(r=>setTimeout(r,t));
   const i=D.LEVELS.findIndex(l=>l.key===k);if(i<0)return'沒有 '+k;const prog=()=>E('renderer').info.programs.length;
   const step=async(name,f)=>{await w(400);await raf();const p0=prog(),t0=performance.now();f();const t1=performance.now();const a=await raf(),b=await raf(),c=await raf();T.push([name,'同步',Math.round(t1-t0),'第1幀',Math.round(a-t1),'第2幀',Math.round(b-a),'第3幀',Math.round(c-b),'新 shader',prog()-p0]);};
   await step('點關卡',()=>E('openBrief')(i));await step('開始',()=>E('startRun')());await w(1500);
   await step('結束',()=>E("finish({grade:'A',title:'測試',stats:[],lines:['a']})"));await w(700);T.push(['結果頁顯示',E('state')]);
   await step('回選單',()=>E('openMenu')());return T;},k);console.log('== '+k);if(typeof r==='string')console.log(r);else for(const x of r)console.log('  ',x.join(' '));}
 console.log('errs',errs.slice(0,3));await br.close();})();
