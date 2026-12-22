// [1.7-EXIT] 錯過交流道：建得起來、免費（App 未購買不鎖）、對照表多一列；一般模式下みなと IC（換左車道、走 ETC・一般、柵欄開、A）；
// 故意錯過：錯過→下一個出口さくら（拔卡、一般車道、收費亭對話、答錯可換一句）→ 淡出回みなと前 → 下みなと（一般車道精算）→ A、成就；
// 違規：本線倒車＝結束、迴轉（逆走）＝結束、停路肩＝違規、壓導流帶＝危險；卡沒拔走 ETC 從さくら出去＝C；卡拔了走 ETC 專用＝柵欄不開、等工作人員；英文沒有中文殘留
// 用法：python3 app/mkapp.py && (cd tools && node gen_pages.js) && node tools/suites/texit17.js   ONLY=build,lock,normal,miss,toll,viol,etc,en
const T=require('../p17c/tlib');const {ok}=T;const ONLY=(process.env.ONLY||'build,lock,normal,miss,toll,viol,etc,en').split(',');const want=k=>ONLY.includes(k);
const START=async(pg,mode)=>pg.evaluate(async mode=>{const D=window.__dojo,Ev=window.__ev;Ev('EX').mode=mode;D.manual=true;const i=D.LEVELS.findIndex(l=>l.key==='icmiss17');D.startLevel(i);Ev('cd=0');for(let n=0;n<5;n++)D.runFrame(1/60,{thr:0.1,brk:0,steer:0});return i;},mode);
// 頁內：照 s 決定要開的 d 與速度（匝道、收費站用 exG 的函式）
const PLAN=`window.__plan=function(o){const IC=EX_IC,g0=IC[0].g,g1=IC[1].g;return{
  dAt(s,c){const E=L._st.ex||{};const g=E.ret||E.ic===0?g0:g1;const exitNow=o.mode==='normal'||E.ic===1||E.ret;
   if(!exitNow||s<g.sA-1400)return o.stayRight&&!E.ret?-LANE:(s<g.sA-1600?-LANE:LANE);
   if(s<g.sA+30)return LANE;if(s<g.sA+80)return LANE+(s-g.sA-30)/50*3.25;if(s<g.sW0+20)return g.laneIn(s)+1.75;const ln=o.lane||'M';return lerp(g.dc,g.lane[ln],clamp((s-g.sW0-20)/40,0,1));},
  vAt(s,c){const E=L._st.ex||{};const g=E.ret||E.ic===0?g0:g1;const onRamp=c.d>3.9;if(!onRamp)return 82;if(s<g.sN-20)return 60;if(s<g.sW1-10)return 40;if(s<g.boothS-14)return 18;
   const ln=E.lane||'M';const staffed=ln==='L'||(ln==='M'&&!E.etc);if(staffed&&!E.ph2&&!E.talk)return s>g.boothS-1.5?0:8;return 15;}};};`;
(async()=>{
 if(want('build')||want('lock')){const {pg,errs,ctx}=await T.page({});
  const b=await pg.evaluate(()=>{const D=window.__dojo,Ev=window.__ev;const i=D.LEVELS.findIndex(l=>l.key==='icmiss17');D.manual=true;D.startLevel(i);const F=D.fk17.FK;
   return{i,grp:D.gameGroupOf(D.LEVELS[i]),free:Ev("!iapPaid('icmiss17')"),B:F.B.map(b=>b.id),walls:F.B.map(b=>b.E.length),gore:F.B.filter(b=>b.gore).length,fkMs:F.stat.ms,
    gtype:typeof Ev('L.gameWall')==='function'&&!!Ev('L.gameWall._fk17'),row:Ev('iapRows()').find(r=>/情境玩法/.test(r[0]))};});
  ok('build: level in 情境玩法 group, 2 ramps with gore',b.grp==='play17'&&b.B.join()==='minato,sakura'&&b.gore===2,b);ok('build: wall hook installed',b.gtype);
  ok('lock: free (not paid) + comparison row counts it as free',b.free&&b.row&&b.row[1]>=1,b.row);
  // App 模式＋沒買：卡片不上鎖
  await ctx.close();const p2=await T.page({init:'window.__APP=1;window.__IAP_FORCE=1;'});const lk=await p2.pg.evaluate(()=>{const Ev=window.__ev,D=window.__dojo;return{active:Ev('IAP.active'),owned:Ev('IAP.owned'),ex:Ev("iapLocked('icmiss17')"),nav:Ev("iapLocked('jnav17')")};});
  ok('lock: App not purchased → exit level unlocked, nav locked',lk.active&&!lk.owned&&lk.ex===false&&lk.nav===true,lk);await p2.ctx.close();
  ok('build: no page errors',errs.length===0,errs);}
 const run=async(mode,o)=>{const {pg,errs,ctx}=await T.page({});await pg.evaluate(p=>window.__ev(p),PLAN);await START(pg,mode);return{pg,errs,ctx};};
 if(want('normal')){const {pg,errs,ctx}=await run('normal');
  const r=await pg.evaluate(async()=>{const P=window.__plan({mode:'normal'});const out=await window.__drv({dAt:P.dAt,vAt:P.vAt,T:200});const Ev=window.__ev;const E=Ev('L._st.ex');
   return{out,res:Ev('lastResult')&&{g:Ev('lastResult.grade'),t:Ev('lastResult.title')},leftS:E&&E.leftS,lane:E&&E.lane,dang:E&&E.dang,viol:E&&E.viol,gv:Ev('GRU.v.map(v=>v.k)'),miss:E&&E.miss};});
  ok('normal: exits at Minato, finishes with A',r.res&&r.res.g==='A'&&r.miss===0,r);ok('normal: moved to left lane ≥1 km before exit',r.leftS>=1000,r.leftS);
  const ui=await pg.evaluate(()=>{const e=document.getElementById('exRes');return e&&!e.hidden?e.innerText:'';});ok('normal: result checklist shown',/左車道|left lane/.test(ui),ui.slice(0,120));
  ok('normal: no errors',errs.length===0&&(await pg.evaluate(()=>window.__ev('FK.err+NV.err+EX.err')))===0,errs);await ctx.close();}
 if(want('miss')){const {pg,errs,ctx}=await run('miss');
  // 第一段：留在右車道錯過みなと → さくら前拔卡 → 一般車道停在收費亭
  const a=await pg.evaluate(async()=>{const Ev=window.__ev;const P=window.__plan({mode:'miss',stayRight:true,lane:'L'});const log={};
   let out=await window.__drv({dAt:P.dAt,vAt:P.vAt,T:140,stop:c=>Ev('L._st.ex.ic')===1});log.missed=Ev('L._st.ex.miss');log.no=!document.getElementById('exNo').hidden;log.sub=(document.querySelector('#fkSub .fk-sj')||{}).textContent;
   out=await window.__drv({dAt:P.dAt,vAt:P.vAt,T:120,stop:c=>c.s>window.__ev('EX_IC')[1].sA-450});document.getElementById('exEtc').click();log.etc=Ev('L._st.ex.etc');
   out=await window.__drv({dAt:P.dAt,vAt:P.vAt,T:120,stop:c=>!!Ev('L._st.ex.talk')});log.talk=!!Ev('L._st.ex.talk');log.lane=Ev('L._st.ex.lane');{const e=document.getElementById('exTalk');log.dlg=!!e&&!e.hidden;}log.out=out;log.res=Ev('lastResult&&lastResult.title');log.miss2=Ev('L._st.ex.miss');log.np=Ev('L._st.ex.np.map(q=>[q.t,Math.round(q.s-sim.s),Math.round(q.v*3.6),q.off?1:0])');return log;});
  ok('miss: passing Minato on the main line = missed (no penalty), next exit Sakura',a.missed===1,a);ok('miss: "what not to do" card + Japanese re-route subtitle',a.no&&/次の出口|さくら/.test(a.sub||''),a.sub);
  ok('miss: ETC card removed, 一般 lane, stopped at booth → dialogue',a.etc===false&&a.lane==='L'&&a.talk&&a.dlg,a);
  // 對話：先選錯（我沒有 ETC 卡）→ 提示 → 換一句 → 選對 → 照指示回頭
  const b=await pg.evaluate(async()=>{const Ev=window.__ev,w=ms=>new Promise(r=>setTimeout(r,ms));const q=s=>document.querySelector(s);q('#exTalk .ex-op[data-i="1"]').click();await w(30);const hint=(q('#exTalk .ex-hint')||{}).textContent||'';
   q('#exTalk .ex-back').click();await w(30);q('#exTalk .ex-op[data-i="0"]').click();await w(30);const reply=(q('#exTalk .ex-st b')||{}).textContent||'';q('#exTalk .ex-go').click();await w(30);
   for(let n=0;n<240&&Ev('FK.frz');n++)window.__dojo.runFrame(1/60,{thr:0,brk:0,steer:0});return{hint,reply,ret:Ev('L._st.ex.ret'),s:Ev('sim.s'),d:Ev('sim.d'),u:Ev('sim.u'),talkOk:Ev('L._st.ex.talkOk')};});
  ok('miss: wrong phrase shows a hint, can pick again',/錯過|missed/.test(b.hint),b.hint);ok('miss: staff reply in Japanese (係員の案内…みなとIC)',/係員の案内/.test(b.reply)&&/みなとIC/.test(b.reply),b.reply);
  ok('miss: fade → back before Minato (return leg), left lane, ~80 km/h',b.ret&&Math.abs(b.s-1300)<40&&b.d>0.5&&b.u>18,b);
  // 回程：下みなと、一般車道精算、通過柵欄
  const c=await pg.evaluate(async()=>{const Ev=window.__ev,w=ms=>new Promise(r=>setTimeout(r,ms));const P=window.__plan({mode:'miss',lane:'L'});
   let out=await window.__drv({dAt:P.dAt,vAt:P.vAt,T:150,stop:()=>!!Ev('L._st.ex.talk')});const talk=Ev('L._st.ex.talk&&L._st.ex.talk.key');const op=document.querySelector('#exTalk .ex-op[data-i="0"]');if(op){op.click();await w(30);}const go=document.querySelector('#exTalk .ex-go');if(go){go.click();await w(30);}
   out=await window.__drv({dAt:P.dAt,vAt:()=>15,T:30});await w(400);return{talk,out,g:Ev('lastResult&&lastResult.grade'),t:Ev('lastResult&&lastResult.title'),stats:Ev('lastResult&&lastResult.stats'),ach:JSON.parse(localStorage.getItem('snowdojo.ach17')||'[]'),
    chk:(document.getElementById('exRes')||{}).innerText||''};});
  ok('miss: return → Minato 一般 lane dialogue → finish A 冷靜繞回',c.talk==='minato'&&c.g==='A'&&/冷靜繞回/.test(c.t||''),c);ok('miss: achievement stored',c.ach.includes('calm'),c.ach);
  ok('miss: result stats show detour / toll = original section',JSON.stringify(c.stats).includes('原區間')&&/\+\d/.test(JSON.stringify(c.stats)),c.stats);
  ok('miss: no errors',errs.length===0&&(await pg.evaluate(()=>window.__ev('FK.err+NV.err+EX.err')))===0,errs);await ctx.close();}
 if(want('toll')){// 收費站：從匝道開進「一般」車道（狀態直接設成「錯過みなと、已從さくら下來」）
  const AT=(pg,etc)=>pg.evaluate(etc=>{const Ev=window.__ev;Ev('Object.assign(L._st.ex,{ic:1,miss:1,passed:true,ph:"ramp",etc:'+etc+',etcOutAt:'+(etc?'null':'{s:0}')+'})');Ev('placeSim(EX_IC[1].g.sW1-24,EX_IC[1].g.dc,0,5)');Ev('cam').init=false;},etc);
  const GO=`window.__toTalk=async T=>{const P=window.__plan({mode:'miss',lane:'L'});return window.__drv({dAt:P.dAt,vAt:P.vAt,T:T||40,stop:()=>!!L._st.ex.talk||(sim.s>EX_IC[1].g.boothS-3&&sim.speed<0.15&&L._st.ex.etc)});}`;
  let {pg,errs,ctx}=await run('miss');await pg.evaluate(p=>window.__ev(p),GO);await AT(pg,true);
  let r=await pg.evaluate(async()=>{const Ev=window.__ev,D=window.__dojo;await window.__toTalk();for(let n=0;n<90;n++)D.runFrame(1/60,{thr:0,brk:1,steer:0});const talk0=!!Ev('L._st.ex.talk');if(Ev('L._st.ex.etc'))document.getElementById('exEtc').click();for(let n=0;n<90;n++)D.runFrame(1/60,{thr:0,brk:1,steer:0});return{talk0,talk1:!!Ev('L._st.ex.talk'),etc:Ev('L._st.ex.etc'),state:Ev('state')};});
  ok('toll: may stop in the 一般 lane with the card still in, take it out there, then talk',!r.talk0&&r.talk1&&!r.etc,r);
  r=await pg.evaluate(async()=>{const Ev=window.__ev,D=window.__dojo,w=ms=>new Promise(r=>setTimeout(r,ms)),vis=()=>{const e=document.getElementById('exTalk');return !!e&&!e.hidden&&e.getClientRects().length>0;},o={};o.a=vis();Ev('pause()');await w(50);o.p=vis();Ev('resume()');Ev('cd=0');await w(60);o.r=vis();
   Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange',{bubbles:true}));await w(80);o.hid=Ev('state');delete document.hidden;document.dispatchEvent(new Event('visibilitychange',{bubbles:true}));if(Ev('state')==='pause')Ev('resume()');Ev('cd=0');await w(60);o.b=vis();
   const op=document.querySelector('#exTalk .ex-op[data-i="0"]');if(o.b&&op){op.click();await w(30);const go=document.querySelector('#exTalk .ex-go');if(go)go.click();for(let n=0;n<300&&Ev('FK.frz');n++)D.runFrame(1/60,{thr:0,brk:0,steer:0});}o.ret=Ev('L._st.ex.ret');o.s=Math.round(Ev('sim.s'));return o;});
  ok('toll: dialogue survives pause and switching apps (not stuck), and can be finished',r.a&&!r.p&&r.r&&r.hid==='pause'&&r.b&&r.ret&&Math.abs(r.s-1300)<40,r);await ctx.close();
  // 倒車：收費站＝警告；卡住卡片沒有「自己倒車試試」；「回到路上」放回匝道，接著開得到對話
  ({pg,errs,ctx}=await run('miss'));await pg.evaluate(p=>window.__ev(p),GO);await AT(pg,false);
  r=await pg.evaluate(async()=>{const Ev=window.__ev,D=window.__dojo,w=ms=>new Promise(r=>setTimeout(r,ms)),o={};Ev(`window.__co=[];{const _c=coach;coach=function(t){window.__co.push(String(t));return _c.apply(this,arguments);};}`);
   for(let n=0;n<60;n++)D.runFrame(1/60,{thr:0,brk:1,steer:0});Ev('sim.gear="R"');const s0=Ev('sim.s');for(let n=0;n<150&&Ev('state')==='run';n++)D.runFrame(1/60,{thr:0.4,brk:0,steer:0});o.back=+(s0-Ev('sim.s')).toFixed(1);o.state=Ev('state');o.res=Ev('state')==='run'?null:Ev('lastResult&&lastResult.title');o.say=window.__co.filter(t=>/倒車/.test(t));return o;});
  ok('toll: reversing at the plaza is a warning, not the end of the run',r.state==='run'&&r.back>0.5&&r.say.some(t=>/不要倒車/.test(t)),r);await ctx.close();
  for(const[nm,pos]of[['toll lane','EX_IC[1].g.boothS-6,EX_IC[1].g.lane.L'],['ramp','EX_IC[1].g.sN+60,EX_IC[1].g.laneIn(EX_IC[1].g.sN+60)+1.75']]){({pg,errs,ctx}=await run('miss'));await pg.evaluate(p=>window.__ev(p),GO);await AT(pg,false);
   r=await pg.evaluate(async pos=>{const Ev=window.__ev,D=window.__dojo,o={};Ev('placeSim('+pos+',0,0)');for(let n=0;n<4;n++)D.runFrame(1/60,{thr:0,brk:1,steer:0});const s0=Ev('sim.s');Ev('crShow()');const sb=document.getElementById('crSelf');o.self=!!sb&&!sb.hidden&&sb.getClientRects().length>0;o.tip=document.getElementById('crTip').textContent;document.getElementById('crRoad').click();Ev('cd=0');const W=Ev('fkWhere()');o.b=W.b&&W.out?W.b.id:null;o.ds=+(s0-Ev('sim.s')).toFixed(1);o.d=+Ev('sim.d').toFixed(1);await window.__toTalk(60);o.talk=!!Ev('L._st.ex.talk');o.state=Ev('state');return o;},pos);
   ok('toll: stuck in the '+nm+' → “back on the road” puts you on the ramp and the run goes on to the booth',r.b==='sakura'&&r.talk&&r.state==='run',r);ok('toll: stuck card ('+nm+') does not tell you to reverse',!r.self&&!/排 R|倒出來|倒開/.test(r.tip),{self:r.self,tip:r.tip});await ctx.close();}}
 if(want('viol')){// 倒車
  let {pg,errs,ctx}=await run('normal');let r=await pg.evaluate(async()=>{const Ev=window.__ev,D=window.__dojo;Ev('placeSim(900,-LANE,0,0)');Ev('sim.gear="R"');for(let n=0;n<120&&Ev('state')==='run';n++)D.runFrame(1/60,{thr:0.4,brk:0,steer:0});await new Promise(r=>setTimeout(r,1200));return{st:Ev('state'),g:Ev('lastResult&&lastResult.grade'),t:Ev('lastResult&&lastResult.title'),l:Ev('lastResult&&lastResult.lines')};});
  ok('viol: reversing on the expressway ends the run (9,000 円・2 點)',r.g==='X'&&/倒車/.test(r.t)&&/9,000/.test(JSON.stringify(r.l)),r);await ctx.close();
  // 迴轉
  ({pg,errs,ctx}=await run('normal'));r=await pg.evaluate(async()=>{const Ev=window.__ev,D=window.__dojo;Ev('placeSim(900,2.6,-0.95,4)');for(let n=0;n<180&&Ev('state')==='run';n++)D.runFrame(1/60,{thr:0.15,brk:0,steer:-1});await new Promise(r=>setTimeout(r,1200));return{g:Ev('lastResult&&lastResult.grade'),t:Ev('lastResult&&lastResult.title')};});
  ok('viol: U-turn / wrong way ends the run',r.g==='X'&&/逆走/.test(r.t||''),r);await ctx.close();
  // 停路肩：真的開過去停（從左車道往左靠、踩煞車停住），不直接塞位置
  ({pg,errs,ctx}=await run('normal'));r=await pg.evaluate(async()=>{const Ev=window.__ev;Ev('L._st.ex.np.forEach(q=>q.off=true)');Ev('L._st.ex.carT=1e9');Ev('placeSim(400,LANE,0,14)');await window.__drv({dAt:()=>2.95,vAt:s=>s>470?0:45,T:22,stop:()=>Ev('L._st.ex.viol.length')>0&&Ev('sim.speed')<0.3});return{v:Ev('L._st.ex.viol'),d:+Ev('sim.d').toFixed(2),left:+(Ev('sim.d')+Ev('carCorners()')[2]).toFixed(2),state:Ev('state')};});
  ok('viol: driving onto the shoulder and stopping there = “stopped on the shoulder”',r.v.length===1&&r.v[0].k==='shoulder',r);await ctx.close();
  // 導流帶
  ({pg,errs,ctx}=await run('normal'));r=await pg.evaluate(async()=>{const Ev=window.__ev,D=window.__dojo;const g=window.__ev('EX_IC')[0].g;Ev('placeSim('+(g.sG+8)+',2.6,0.08,14)');for(let n=0;n<90;n++)D.runFrame(1/60,{thr:0.1,brk:0,steer:0.08});return{dg:Ev('L._st.ex.dang'),st:Ev('state')};});
  ok('viol: cutting across the gore = danger (not a violation)',r.dg.some(x=>x.k==='gore'),r);await ctx.close();}
 if(want('etc')){// 卡沒拔、走 ETC・一般從さくら出去 → C
  let {pg,errs,ctx}=await run('miss');let r=await pg.evaluate(async()=>{const Ev=window.__ev;const P=window.__plan({mode:'miss',stayRight:true,lane:'M'});await window.__drv({dAt:P.dAt,vAt:P.vAt,T:400});await new Promise(r=>setTimeout(r,500));return{g:Ev('lastResult&&lastResult.grade'),t:Ev('lastResult&&lastResult.title'),through:Ev('L._st.ex.etcThrough')};});
  ok('etc: card left in, ETC lane at Sakura → leaves at Sakura, grade C',r.g==='C'&&r.through,r);await ctx.close();
  // 卡拔了卻走 ETC 專用 → 柵欄不開，等工作人員 → 對話
  ({pg,errs,ctx}=await run('miss'));r=await pg.evaluate(async()=>{const Ev=window.__ev;const P=window.__plan({mode:'miss',stayRight:true,lane:'R'});await window.__drv({dAt:P.dAt,vAt:P.vAt,T:200,stop:c=>c.s>window.__ev('EX_IC')[1].sA-450});document.getElementById('exEtc').click();
   const g=Ev('EX_IC')[1].g;await window.__drv({dAt:P.dAt,vAt:(s,c)=>c.d>3.9&&s>g.gateS-14?(s>g.gateS-3?0:6):P.vAt(s,c),T:200,stop:()=>!!Ev('L._st.ex.talk')});return{talk:!!Ev('L._st.ex.talk'),wrong:Ev('L._st.ex.etcWrong'),lane:Ev('L._st.ex.lane'),gate:Ev('EX_IC[1].gates.find(x=>x.k==="R").ang')};});
  ok('etc: card out in the ETC-only lane → barrier stays shut, staff comes (dialogue)',r.talk&&r.wrong&&r.lane==='R'&&r.gate<0.2,r);await ctx.close();}
 if(want('en')){const {pg,errs,ctx}=await T.page({lang:'en'});await pg.evaluate(p=>window.__ev(p),PLAN);
  const brief=await pg.evaluate(async()=>{const D=window.__dojo,Ev=window.__ev;const i=D.LEVELS.findIndex(l=>l.key==='icmiss17');Ev('openBrief')(i);await new Promise(r=>setTimeout(r,300));return document.getElementById('brief').innerText.slice(0,200);});
  const h1=await T.hanLeft(pg,'#brief');ok('en: brief has no Chinese (Japanese practice text excluded)',h1.length===0,h1.slice(0,6));
  await START(pg,'miss');const h2=await pg.evaluate(async()=>{const Ev=window.__ev;const P=window.__plan({mode:'miss',stayRight:true,lane:'L'});await window.__drv({dAt:P.dAt,vAt:P.vAt,T:140,stop:()=>Ev('L._st.ex.ic')===1});await new Promise(r=>setTimeout(r,300));return 1;});
  const h3=await T.hanLeft(pg,'#hud');ok('en: HUD (ETC button, miss card, subtitle) has no Chinese',h3.length===0,h3.slice(0,6));
  await pg.evaluate(async()=>{const Ev=window.__ev;const P=window.__plan({mode:'miss',lane:'L'});await window.__drv({dAt:P.dAt,vAt:P.vAt,T:120,stop:c=>c.s>window.__ev('EX_IC')[1].sA-450});document.getElementById('exEtc').click();await window.__drv({dAt:P.dAt,vAt:P.vAt,T:120,stop:()=>!!Ev('L._st.ex.talk')});await new Promise(r=>setTimeout(r,300));});
  const h4=await T.hanLeft(pg,'#exTalk');ok('en: toll dialogue (glosses) has no Chinese',h4.length===0,h4.slice(0,6));
  await pg.evaluate(async()=>{const Ev=window.__ev,w=ms=>new Promise(r=>setTimeout(r,ms));document.querySelector('#exTalk .ex-op[data-i="0"]').click();await w(30);document.querySelector('#exTalk .ex-go').click();for(let n=0;n<240&&Ev('FK.frz');n++)window.__dojo.runFrame(1/60,{thr:0,brk:0,steer:0});await w(200);});
  const h5=await T.hanLeft(pg,'#fkOv');ok('en: re-route overlay note has no Chinese',h5.length===0,h5.slice(0,6));
  await pg.evaluate(async()=>{const Ev=window.__ev,w=ms=>new Promise(r=>setTimeout(r,ms));const P=window.__plan({mode:'miss',lane:'L'});await window.__drv({dAt:P.dAt,vAt:P.vAt,T:150,stop:()=>!!Ev('L._st.ex.talk')});const op=document.querySelector('#exTalk .ex-op[data-i="0"]');if(op){op.click();await w(30);}const go=document.querySelector('#exTalk .ex-go');if(go){go.click();await w(30);}await window.__drv({dAt:P.dAt,vAt:()=>15,T:30});await w(1500);});
  const h6=await T.hanLeft(pg,'#result');ok('en: result page has no Chinese',h6.length===0,h6.slice(0,8));ok('en: no errors',errs.length===0&&(await pg.evaluate(()=>window.__ev('FK.err+NV.err+EX.err')))===0,errs);await ctx.close();}
 T.summary('texit17');await T.close();})().catch(async e=>{T.ok('crash',false,e.message);T.summary('texit17');await T.close();});
