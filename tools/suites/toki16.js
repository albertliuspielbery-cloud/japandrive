// [1.6-REST] ⑦ 回歸：沖繩路線教練一路開到底不會卡住（整合回報：s≈2489 車流車停在路邊停車 pk1（d 2.95）後面排隊不走，教練跟著等）
// 用法（App 打包）：flock /home/claude/wk/chromium.lock node tools/suites/toki16.js；RUNS＝跑幾次（預設 4，每次不同亂數種子）；LV＝關卡（預設 okinawa）
const {open}=require('../hq/lib');
const res=[];const ok=(id,cond,info)=>{res.push([id,!!cond]);console.log((cond?'PASS':'FAIL').padEnd(5),id.padEnd(30),info==null?'':JSON.stringify(info).slice(0,700));};
const RUNS=+(process.env.RUNS||4),LV=process.env.LV||'okinawa';
(async()=>{const errs=[];
 for(let rr=0;rr<RUNS;rr++){const seed=1000+rr*7919;
  const P=await open(430,932,1,{init:`window.__seedv=${seed};(()=>{let s=${seed};Math.random=function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};})();if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:'off',car:'yaris',tod:'day',weather:'clear'}))});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');localStorage.setItem('snowdojo.lang','zh');}`});
  errs.push(...P.errs);
  try{await P.pg.waitForFunction(()=>window.__dojo&&window.__ev,null,{timeout:300000});await P.pg.waitForTimeout(1500);
   const r=await P.pg.evaluate(LV=>{const D=window.__dojo,E=window.__ev;D.manual=true;const i=D.LEVELS.findIndex(l=>l.key===LV);D.startLevel(i);let t=0,still=0,maxStill=0,stuckAt=null;
    while(D.state()==='run'&&t<900){D.runFrame(1/60,D.coachPolicy());t+=1/60;const s=D.sim;if(s.speed<0.1&&s.s>60)still+=1/60;else still=0;if(still>maxStill){maxStill=still;stuckAt=+s.s.toFixed(1);}if(still>20)break;}
    const ev=D.state()==='result'?null:null;const R=D.rest16&&D.rest16.R16;
    return{state:D.state(),t:Math.round(t),s:+D.sim.s.toFixed(1),maxStill:+maxStill.toFixed(1),stuckAt,pend:(D.L()._st&&D.L()._st.pend)?D.L()._st.pend.reason:null,dodge:R&&R.npc&&R.npc.dodge||0};},LV);
   ok(`${LV}-run${rr}`,r.state==='result'&&!r.pend&&r.maxStill<15,r);
  }catch(e){ok(`${LV}-run${rr}`,false,String(e).slice(0,300));}finally{await P.br.close();}}
 ok('no page errors',!errs.length,errs.slice(0,3));
 const f=res.filter(x=>!x[1]).map(x=>x[0]);console.log(`SUMMARY ${res.length-f.length}/${res.length} FAIL ${f.join(', ')}`);})();
