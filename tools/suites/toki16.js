// [1.6-REST] ⑦ 回歸：沖繩路線教練一路開到底不會卡住（整合回報：s≈2489 車流車停在路邊停車 pk1（d 2.95）後面排隊不走，教練跟著等）
// 用法（App 打包）：flock /home/claude/wk/chromium.lock node tools/suites/toki16.js；RUNS＝跑幾次（預設 4，每次不同亂數種子）；LV＝關卡（預設 okinawa）
const {open}=require('../hq/lib');
const res=[];const ok=(id,cond,info)=>{res.push([id,!!cond]);console.log((cond?'PASS':'FAIL').padEnd(5),id.padEnd(30),info==null?'':JSON.stringify(info).slice(0,700));};
const RUNS=+(process.env.RUNS||4),LV=process.env.LV||'okinawa',ONLYR=process.env.ONLYR!=null?+process.env.ONLYR:-1;
(async()=>{const errs=[];
 for(let rr=0;rr<RUNS;rr++){if(ONLYR>=0&&rr!==ONLYR)continue;const seed=1000+rr*7919;
  const P=await open(430,932,1,{init:`window.__seedv=${seed};(()=>{let s=${seed};Math.random=function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};})();if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(JSON.stringify({agreed:'2026-10-21.1',region:'tw',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:'off',car:'yaris',tod:'day',weather:'clear'}))});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');localStorage.setItem('snowdojo.lang','zh');}`});
  errs.push(...P.errs);
  try{await P.pg.waitForFunction(()=>window.__dojo&&window.__ev,null,{timeout:300000});await P.pg.waitForTimeout(1500);
   const r=await P.pg.evaluate(([LV,process_dbg])=>{const D=window.__dojo,E=window.__ev;D.manual=true;const i=D.LEVELS.findIndex(l=>l.key===LV);D.startLevel(i);let t=0,still=0,maxStill=0,stuckAt=null;const SB={};
    const TRV=E('trafficVisual'),TRo=E('TR');   /* 遊戲每幀畫面那一步會把車流車模型放到邏輯位置（frame() 裡，不在 runFrame）；只跑 runFrame 的話模型停在舊位置變成看不見的牆 */
    while(D.state()==='run'&&t<900){D.runFrame(1/60,D.coachPolicy());if(TRo.on)TRV(1/60);t+=1/60;const s=D.sim;if(s.speed<0.1&&s.s>60){still+=1/60;const kk=Math.round(s.s/10)*10;SB[kk]=(SB[kk]||0)+1/60;}else still=0;if(still>maxStill){maxStill=still;stuckAt=+s.s.toFixed(1);}if(still>20)break;}
    let dbg=null;if(process_dbg){const s=D.sim,st=D.L()._st,near=x=>Math.abs(x-s.s)<60;const c=D.sim,lc=(B)=>{const l=E('locate')(B.x,B.z,Math.round(c.s));return[+l.s.toFixed(1),+l.d.toFixed(2),+B.hl.toFixed(2),+B.hw.toFixed(2),B.kind,B.rs16||B.sng||''];},nb=[];for(const m of[E('N5').statB,E('SNG').bk])if(m)for(const a of m.values())for(const B of a){const l=E('locate')(B.x,B.z,Math.round(c.s));if(Math.abs(l.s-c.s)<8&&Math.abs(l.d)<6)nb.push(lc(B));}
    const who=o=>{if(!o)return'-';const t=D.TR.cars.find(t=>t.obj===o);if(t)return'TR '+JSON.stringify({a:t.active,s:+t.s.toFixed(1),d:t.d,dir:t.dir,v:t.v,w:t.wait,otk:t.g24otk,dg:t.r16dg,off:t.r16off,ty:t.type});const G=E('G24T');if(G.car&&G.car.obj===o)return'G24T';const st=D.L()._st;for(const n of st.npc||[]){if(E('VIS3').objs[n.id]===o)return'NPC '+JSON.stringify(n).slice(0,200);}return'?';};
    const bod=E('n5Bodies()').map(b=>{const l=E('locate')(b.B.x,b.B.z,Math.round(c.s));return[b.kind,+l.s.toFixed(1),+l.d.toFixed(2),who(b.o)];});
    dbg={nb:[...new Set(nb.map(JSON.stringify))],bod,speed:c.speed,onWall:c.onWall,hit:c.hitKind,wall:E('wallAt')(c.s,c.d)?E('WA.kind'):0,sb:Object.entries(SB).filter(e=>e[1]>3).map(e=>e[0]+':'+e[1].toFixed(0)).join(' '),d:+s.d.toFixed(2),f:D.coachPolicy(),coach:E('coachText'),npc:(st.npc||[]).filter(n=>near(n.s)).map(n=>[n.id,n.kind,+(+n.s).toFixed(1),n.d,+(n.v||0).toFixed(1),n.park?'P':'',n.dir,n.hide?'H':'',n.ph]),tr:(D.TR.cars||[]).filter(c=>c.active&&near(c.s)).map(c=>[+c.s.toFixed(1),c.d,c.dir,+(c.v||0).toFixed(2),c.r16dg||0]),g:(st.g&&st.g.cars||[]).filter(q=>q.on&&near(q.s)).map(q=>[q.role,+q.s.toFixed(1),q.d,q.v]),pend:st.pend};}
    const ev=D.state()==='result'?null:null;const R=D.rest16&&D.rest16.R16;
    return{state:D.state(),t:Math.round(t),s:+D.sim.s.toFixed(1),maxStill:+maxStill.toFixed(1),stuckAt,pend:(D.L()._st&&D.L()._st.pend)?D.L()._st.pend.reason:null,dodge:R&&R.npc&&R.npc.dodge||0,dbg};},[LV,!!process.env.DBG]);
   ok(`${LV}-run${rr}`,r.state==='result'&&!r.pend&&r.maxStill<15,r);if(r.dbg)console.log(JSON.stringify(r.dbg));
  }catch(e){ok(`${LV}-run${rr}`,false,String(e).slice(0,300));}finally{await P.br.close();}}
 const E2=errs.filter(e=>!/Failed to load resource/.test(e));ok('no page errors',!E2.length,E2.slice(0,3));   /* 網路資源（字型）載入失敗不算 */
 const f=res.filter(x=>!x[1]).map(x=>x[0]);console.log(`SUMMARY ${res.length-f.length}/${res.length} FAIL ${f.join(', ')}`);})();
