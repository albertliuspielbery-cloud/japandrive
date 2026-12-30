// [2.0-ETC] 柵欄：撞到時停在當時的高度、被推歪；重播照當時的角度；說明寫時速和開幾成；判定跟以前一樣。SHOT=1 另存圖
const {open}=require('../hq/lib');const res=[];const ok=(id,c,info)=>{res.push([id,!!c]);console.log((c?'PASS':'FAIL').padEnd(5),id.padEnd(30),info==null?'':JSON.stringify(info).slice(0,700));};
(async()=>{for(const lang of['zh','en']){const {br,pg,errs}=await open(874,402,1,{init:`localStorage.setItem('snowdojo.lang','${lang}');localStorage.setItem('snowdojo.settings',${JSON.stringify(JSON.stringify({agreed:'2026-10-21.1',holdPref:'landscape',season:'other',tires:'summer',quality:'high',hq:process.env.HQ||'off',car:'yaris',region:'tw'}))});localStorage.setItem('snowdojo.tut','1');window.__IAP_TEST_UNLOCK=1;`});
 const r=await pg.evaluate(async lang=>{const D=window.__dojo,E=window.__ev,raf=()=>new Promise(r=>requestAnimationFrame(r)),w=t=>new Promise(r=>setTimeout(r,t));D.manual=true;const O={};
  const frame=()=>{E('v19Frame(performance.now())');};
  const run=(v0,brakeAt,after=90)=>{D.startLevel(D.LEVELS.findIndex(l=>l.key==='okinawa'));const G=E('L').etc[0];D.teleport(G.s-60,v0/3.6);const o={};let n=0;const g=()=>E('L')._st['etc'+G.s];
   while(n++<1500&&!(g()&&g().done)){const ds=G.s-(D.sim.s+E('carCorners()')[0]),k=D.sim.speed*3.6,inp=D.coachPolicy();inp.brk=0;inp.thr=0;if(ds<brakeAt&&k>14)inp.brk=1;else if(k<Math.min(v0,16)||(ds>brakeAt&&k<v0))inp.thr=.35;D.runFrame(1/60,inp);frame();}
   o.v=Math.round(g().v);o.open=g().hit?+g().hit.o.toFixed(2):1;o.hit=!!g().hit;const lane=G._sig.lane;o.z0=+G.bars[lane].rotation.z.toFixed(3);o.slow20=!!g().slow20;for(let q=0;q<after&&D.state()==='run';q++){D.runFrame(1/60,{thr:0,brk:1,steer:0,analog:true});frame();}
   for(let q=0;q<4;q++)frame();o.z=+G.bars[lane].rotation.z.toFixed(3);o.y=+G.bars[lane].rotation.y.toFixed(3);o.state=D.state();const lr=D.lastResult();o.lines=o.state==='result'&&lr?lr.lines.slice(0,2):null;o.title=lr&&lr.title;return o;};
  O.ok20=run(20,99);O.late=run(45,8);O.fast=run(60,2);
  // 重播：撞到前是關的，撞到那一刻停在同一個高度，之後不會變成全開
  run(45,8);const G=E('L').etc[0],lane=G._sig.lane,B=E('GR').buf,hit=E('L')._st['etc'+G.s].hit;await w(1200);E('gameRepOpen')('test');await raf();const at=t=>{E('GR').t=t;E('GR').play=false;E('gameRepApply')(true);frame();return[+G.bars[lane].rotation.z.toFixed(2),+G.bars[lane].rotation.y.toFixed(2)];};
  O.rep={on:E('GR').on,before:at(hit.t-1.2),hit:at(hit.t+.02),end:at(B[B.length-1].t),want:-hit.o*1.45,recN:B[B.length-1].dyn.filter(x=>G.bars.includes(x)).length};E('gameRepClose')();frame();
  const T=E('i18nT');O.tx=(O.late.lines||[]).concat(O.fast.lines||[]).map(x=>lang==='en'?T(x):x);
  // 高速公路關：沒開就往前
  D.startLevel(D.LEVELS.findIndex(l=>l.key==='hwy'));const sp=E('GRU.spots').find(s=>s.k==='etc');D.teleport(sp.s-20,15/3.6);for(let q=0;q<420&&D.sim.s<sp.s+4;q++)D.runFrame(1/60,Object.assign(D.coachPolicy(),{thr:.3,brk:0}));for(let q=0;q<40;q++)D.runFrame(1/60,{thr:0,brk:1,steer:0,analog:true});
  const a=E('G19').etc.find(o=>o.sp===sp).arm;O.hwy={z:+a.rotation.z.toFixed(2),y:+a.rotation.y.toFixed(2)};D.startLevel(D.LEVELS.findIndex(l=>l.key==='hwy'));O.hwy.re=+E('G19').etc.find(o=>o.sp.k==='etc').arm.rotation.y.toFixed(2);
  O.arms={};for(const k of['icmiss17','park','rules']){D.startLevel(D.LEVELS.findIndex(l=>l.key===k));for(let q=0;q<30;q++)D.runFrame(1/60,D.coachPolicy());const A=D.etc20.arms(),b=E('GR').buf;O.arms[k]=[A.length,b.length?b[b.length-1].dyn.filter(x=>A.includes(x)).length:0];}O.err=D.etc20.E20.err;return O;},lang);
 if(lang==='zh'){ok('20 以下：照常通過',!r.ok20.hit&&r.ok20.state==='run'&&Math.abs(r.ok20.z)>1.3&&r.ok20.y===0&&!r.ok20.slow20,r.ok20);
  ok('太晚煞車：判定撞到',r.late.hit&&r.late.state==='result'&&r.late.open<.85,r.late);ok('撞到後柵欄停在當時高度並被推歪',Math.abs(r.late.z-(-r.late.open*1.45))<.03&&r.late.y>.9,[r.late.z,r.late.y]);
  ok('太快會先提醒',r.late.slow20&&r.fast.slow20);ok('說明寫時速和幾成',/通過時速 \d+，柵欄才打開 [1-8] 成/.test(r.tx[0])&&/還沒打開/.test(r.tx[2]),r.tx);
  ok('重播照當時的角度',r.rep.on&&r.rep.before[0]===0&&r.rep.before[1]===0&&Math.abs(r.rep.hit[0]-r.rep.want)<.12&&Math.abs(r.rep.end[0]-r.rep.want)<.05&&r.rep.end[1]>.9&&r.rep.recN===2,r.rep);
  ok('高速公路關：硬闖柵欄被推歪',Math.abs(r.hwy.z)<.95&&r.hwy.y>.9,r.hwy);ok('重來時柵欄扶正',r.hwy.re===0,r.hwy.re);ok('每種柵欄都錄進重播',r.arms.icmiss17[0]===6&&r.arms.park[0]===2&&r.arms.rules[0]>=2&&Object.values(r.arms).every(a=>a[0]===a[1]),r.arms);}
 else ok('英文說明沒有漏翻',r.tx.length>=4&&!r.tx.some(x=>/[\u3400-\u9fff]/.test(x)),r.tx);
 if(lang==='zh'){const g=await pg.evaluate(()=>{const E=window.__ev,c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),r=x.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=r;x.fillRect(0,0,64,64);const a=[...x.getImageData(0,0,64,64).data],f=c._glow20;E('glow20Wash')(c);const b=x.getImageData(0,0,64,64).data;let mx=0;for(let i=0;i<a.length;i+=4){mx=Math.max(mx,Math.abs(a[i+3]-b[i+3]),a[i+3]>8?Math.abs(a[i]-b[i]):0);}return{f,after:c._glow20,mx,n:E('GLOW20').n,light:E('lightTex').image._glow20};});ok('光暈貼圖上傳前清過、外觀不變',g.f===1&&g.after===0&&g.mx<=1&&g.n>3&&g.light===0,g);}
 ok(lang+' 沒有錯誤',!errs.length&&!r.err,errs.slice(0,3));await br.close();}
 const p=res.filter(r=>r[1]).length;console.log(`SUMMARY 柵欄重播 tetc20 ${p}/${res.length}`);process.exit(p===res.length?0:1);})();
