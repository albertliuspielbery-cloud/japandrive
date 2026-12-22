// [1.7-NAV] 跟著日文導航開：建得起來、完整版鎖（App 未購買→鎖頭、點了開解鎖頁、對照表多一列；網頁版／測試頁全開）、簡報頁（三段字幕、暖身 6 題、這關會聽到）、
// 照正確路線開到旅館（紅燈停、右車線）→ A、每一句 ✓；轉錯 → リルート（淡出、放回路口前、多 45 秒、再唸一次、該句 ✕）；每一條錯路都會觸發；左車道直走＝車線錯；
// 沒有語音合成（speechSynthesis 拿掉）照樣能玩（字幕＋ポーン）；三段字幕的字幕條內容；英文沒有中文殘留（日文練習內容除外）
// 用法：python3 app/mkapp.py && (cd tools && node gen_pages.js) && node tools/suites/tnav17.js   ONLY=build,lock,brief,drive,wrong,all,resay,lane,pause,jaonly,novoice,en
const T=require('../p17c/tlib');const {ok}=T;const ONLY=(process.env.ONLY||'build,lock,brief,drive,wrong,all,resay,lane,pause,jaonly,novoice,en').split(',');const want=k=>ONLY.includes(k);
const PLAN=`window.__nplan=function(o){o=o||{};return{
  dAt(s){if(o.left)return LANE;if(s>NV_X.ow0+18&&s<NV_X.lf+120)return -LANE;if(s>NV_X.ow0&&s<=NV_X.ow0+18)return LANE-(s-NV_X.ow0)/18*2*LANE;if(s>=NV_X.lf+120&&s<NV_X.lf+150)return -LANE+(s-NV_X.lf-120)/30*2*LANE;return LANE;},
  vAt(s,c){const S=NV_SIG.j2,fb=s+gameFront();if(S&&S.st==='R'&&fb<S.stop+0.2&&fb>S.stop-40){const g=S.stop-1.0-fb;return Math.max(0,g*1.6);}
   for(const[a,b,v]of[[NV_X.j1-30,NV_X.j1+22,13],[NV_X.b2-12,NV_X.b2+52,24],[NV_X.j3-28,NV_X.j3+22,13],[NV_X.j4-24,NV_X.j4+18,12],[NV_X.y6-15,NV_X.y6+62,22]])if(s>a&&s<b)return v;return o.v||34;}};};`;
const START=async(pg,lvl)=>pg.evaluate(async lvl=>{const D=window.__dojo,Ev=window.__ev;if(lvl)Ev('NV').lvl=lvl;D.manual=true;const i=D.LEVELS.findIndex(l=>l.key==='jnav17');D.startLevel(i);Ev('cd=0');for(let n=0;n<5;n++)D.runFrame(1/60,{thr:0,brk:0,steer:0});return i;},lvl);
(async()=>{
 if(want('build')||want('lock')){const {pg,errs,ctx}=await T.page({});
  const b=await pg.evaluate(()=>{const D=window.__dojo,Ev=window.__ev;const i=D.LEVELS.findIndex(l=>l.key==='jnav17');D.manual=true;D.startLevel(i);const F=D.fk17.FK;
   return{grp:D.gameGroupOf(D.LEVELS[i]),paid:Ev("iapPaid('jnav17')"),n:F.B.length,wrong:F.B.filter(b=>b.sp.wrong).length,sig:Object.keys(Ev('NV_SIG')),len:Ev('totalLen'),row:Ev('iapRows()').find(r=>/情境玩法/.test(r[0])),
    locked:Ev("iapLocked('jnav17')"),gx:Ev('GX.n')};});
  ok('build: level in 情境玩法 group, 11 wrong branches, 3 signals',b.grp==='play17'&&b.wrong===11&&b.sig.length===3,b);
  ok('lock: paid level; web/test page not locked; comparison table row (free < total)',b.paid&&!b.locked&&b.row&&b.row[1]<b.row[2],b.row);
  ok('build: no page errors',errs.length===0,errs);await ctx.close();
  const p2=await T.page({init:'window.__APP=1;window.__IAP_FORCE=1;'});const lk=await p2.pg.evaluate(async()=>{const Ev=window.__ev,D=window.__dojo,w=ms=>new Promise(r=>setTimeout(r,ms));Ev('openMenu')();await w(200);
   const i=D.LEVELS.findIndex(l=>l.key==='jnav17');const btn=[...document.querySelectorAll('#menu button, #menu .gm-lvcard, #menu [data-i]')].find(b=>(b.innerText||'').includes('跟著日文導航開'));
   const lockIcon=btn?/🔒|鎖|lock/i.test(btn.innerHTML+btn.className+(btn.getAttribute('aria-label')||'')):null;Ev('iapLvLocked('+i+')');
   let sheet=false;try{Ev('openBrief')(i);await w(200);sheet=!!document.getElementById('iapSheet')&&!document.getElementById('iapSheet').hidden;}catch(e){}
   if(!sheet&&btn){btn.click();await w(300);sheet=!!document.getElementById('iapSheet')&&!document.getElementById('iapSheet').hidden;}
   const rows=[...document.querySelectorAll('#iapInc .iap-row')].map(r=>r.innerText.replace(/\s+/g,' '));return{locked:Ev("iapLvLocked("+i+")"),lockIcon,sheet,rows:rows.filter(r=>/情境玩法/.test(r))};});
  ok('lock: App not purchased → card locked, opening it shows the unlock sheet',lk.locked&&lk.sheet,lk);ok('lock: unlock sheet lists the new row',lk.rows.length===1,lk.rows);
  const buy=await p2.pg.evaluate(()=>{const Ev=window.__ev;Ev('IAP.owned=true');return Ev("iapLocked('jnav17')");});ok('lock: purchased → unlocked',buy===false);
  const cons=await p2.pg.evaluate(()=>{const t=document.getElementById('iapConsent');return t?t.textContent:'';});
  ok('lock: purchase consent text unchanged',cons==='「解鎖完整版」是數位內容，購買完成後立即提供。點「購買」即表示你同意立即提供，並了解依《通訊交易解除權合理例外情事適用準則》第 2 條第 5 款，購買後不適用七日解除權。退款請向 Apple 申請。',cons);
  await p2.ctx.close();}
 if(want('brief')){const {pg,errs,ctx}=await T.page({});
  const r=await pg.evaluate(async()=>{const Ev=window.__ev,D=window.__dojo,w=ms=>new Promise(r=>setTimeout(r,ms));localStorage.removeItem('snowdojo.nav17lv');const i=D.LEVELS.findIndex(l=>l.key==='jnav17');Ev('openBrief')(i);await w(200);
   const seg=[...document.querySelectorAll('#nvLvl button')].map(b=>b.textContent);document.querySelector('#nvLvl button[data-v="ja"]').click();await w(50);const pvJa=document.getElementById('nvPv').innerText;const store=localStorage.getItem('snowdojo.nav17lv');
   document.querySelector('#nvLvl button[data-v="full"]').click();await w(50);const pvFull=document.getElementById('nvPv').innerText;
   // 暖身：6 題（先按播放再答）
   let n=0;for(let k=0;k<6;k++){document.getElementById('nvWp').click();await w(20);const W=Ev('NV.warm');const a=W.q[W.i][1];document.querySelector('.nv-wr button[data-a="'+a+'"]').click();n++;await w(20);}
   const W=Ev('NV.warm');return{seg,pvJa,pvFull,store,wi:W.i,wok:W.ok,wq:document.getElementById('nvWq').innerText,gl:document.querySelectorAll('.nv-gl b').length,go:await (async()=>{for(let k=0;k<70;k++){const t=document.getElementById('brGo').textContent;if(t==='出發')return t;await w(100);}return document.getElementById('brGo').textContent;})()};});
  ok('brief: 3 subtitle levels, choice stored',r.seg.length===3&&r.store==='ja',r);ok('brief: preview "Japanese only" has no Chinese gloss; "full" has it',!/紅綠燈/.test(r.pvJa)&&/紅綠燈/.test(r.pvFull),{ja:r.pvJa,full:r.pvFull});
  ok('brief: warm-up 6 questions scored',r.wi===6&&r.wok===6&&/6／6|6\/6/.test(r.wq),r.wq);ok('brief: phrase list (6) and 出發 button',r.gl===6&&r.go==='出發',r);ok('brief: no errors',errs.length===0&&(await pg.evaluate(()=>window.__ev('FK.err+NV.err+EX.err')))===0,errs);await ctx.close();}
 if(want('drive')){const {pg,errs,ctx}=await T.page({});await pg.evaluate(p=>window.__ev(p),PLAN);await START(pg,'kw');
  const r=await pg.evaluate(async()=>{const Ev=window.__ev,w=ms=>new Promise(r=>setTimeout(r,ms));const P=window.__nplan({});const subs=[];let lastSub='';
   const out=await window.__drv({dAt:P.dAt,vAt:P.vAt,T:320,stop:()=>{const t=(document.querySelector('#fkSub .fk-sj')||{}).textContent||'';if(t&&t!==lastSub){lastSub=t;subs.push(t);}return false;}});await w(800);
   const N=Ev('L._st.nv');return{out,g:Ev('lastResult&&lastResult.grade'),t:Ev('lastResult&&lastResult.title'),wrong:N&&N.wrong,res:N&&Object.fromEntries(Object.entries(N.res).map(([k,v])=>[k,v.ok])),subs,gv:Ev('GRU.v.map(v=>v.k)'),
    j2:Ev('L._st.nv.sig.j2&&L._st.nv.sig.j2.stopT'),li:document.querySelectorAll('#nvRes li').length,ok:document.querySelectorAll('#nvRes li.ok').length,ply:document.querySelectorAll('#nvRes .nv-ply').length};});
  ok('drive: correct route to the ryokan → A, no wrong turns',r.g==='A'&&r.wrong===0,r);ok('drive: every instruction understood first time',r.res&&Object.entries(r.res).filter(([k])=>k!=='i7').every(([,v])=>v===true),r.res);
  ok('drive: stopped at the red light (1st signal), no violations',r.j2>1&&r.gv.length===0,{j2:r.j2,gv:r.gv});
  ok('drive: heard 9+ Japanese lines incl. 道なり／2つ目の信号／右側の車線／斜め左／目的地周辺',r.subs.length>=9&&['道なり','2つ目の信号','右側の車線','斜め左','目的地周辺'].every(k=>r.subs.some(t=>t.includes(k))),r.subs);
  ok('drive: result lists every line with ✓ and a replay button',r.li===7&&r.ok===7&&r.ply===7,{li:r.li,ok:r.ok,ply:r.ply});
  const rp=await pg.evaluate(async()=>{const Ev=window.__ev;const b=document.querySelectorAll('#nvRes .nv-ply')[2];const n0=Ev('FKV.pon');b.click();return{n:Ev('FKV.pon')-n0,last:Ev('FKV.last')};});
  ok('drive: replay button speaks that line again',rp.n===1&&/2つ目の信号/.test(rp.last),rp);ok('drive: no errors',errs.length===0&&(await pg.evaluate(()=>window.__ev('FK.err+NV.err+EX.err')))===0,errs);await ctx.close();}
 if(want('wrong')){const {pg,errs,ctx}=await T.page({});await pg.evaluate(p=>window.__ev(p),PLAN);await START(pg,'full');
  const r=await pg.evaluate(async()=>{const Ev=window.__ev,D=window.__dojo,w=ms=>new Promise(r=>setTimeout(r,ms));const P=window.__nplan({});
   await window.__drv({dAt:P.dAt,vAt:P.vAt,T:60,stop:c=>c.s>window.__ev('NV_X').j1-40});const h0=Ev('sim.psi');let fr=null;
   // 不轉，直直開進路口
   const out=await window.__drv({pt:(c,look)=>({x:c.x+Math.sin(h0)*30,z:c.z+Math.cos(h0)*30}),vAt:()=>20,T:20,stop:()=>{if(Ev('FK.frz'))return true;return false;}});
   fr=!!Ev('FK.frz');const ov=document.getElementById('fkOv');const ovT=ov&&!ov.hidden?ov.innerText:'';const t0=Ev('stats.t');
   for(let n=0;n<240&&Ev('FK.frz');n++)D.runFrame(1/60,{thr:0,brk:0,steer:0});await w(50);const N=Ev('L._st.nv');
   return{fr,ovT,s:Ev('sim.s'),d:Ev('sim.d'),wrong:N.wrong,pen:N.penT,i1:N.res.i1.wrong,said:N.res.i1.said,sub:(document.querySelector('#fkSub .fk-sj')||{}).textContent,state:Ev('state'),dt:Ev('stats.t')-t0,cnt:document.getElementById('nvCnt').innerText};});
  ok('wrong: going straight at a left turn → re-route overlay (ルートを外れました)',r.fr&&/ルートを外れました/.test(r.ovT),r.ovT);
  ok('wrong: placed ~120 m before the junction, still running',Math.abs(r.s-210)<15&&r.state==='run',r);ok('wrong: +45 s, wrong-turn count 1, line heard again',r.wrong===1&&r.pen===45&&r.i1===1&&/左方向/.test(r.sub||''),r);
  ok('wrong: HUD counter shows 轉錯 1',/轉錯 1/.test(r.cnt),r.cnt);
  const r2=await pg.evaluate(async()=>{const Ev=window.__ev,w=ms=>new Promise(r=>setTimeout(r,ms));const P=window.__nplan({});await window.__drv({dAt:P.dAt,vAt:P.vAt,T:320});await w(800);const N=Ev('L._st.nv');
   return{g:Ev('lastResult&&lastResult.grade'),i1:N.res.i1.ok,top:(document.querySelector('#nvRes .nv-top')||{}).innerText||'',ng:document.querySelectorAll('#nvRes li.ng').length,stats:Ev('lastResult.stats')};});
  ok('wrong: finish with one wrong turn → B, that line ✕, "most important problem" card',r2.g==='B'&&r2.i1===false&&r2.ng===1&&/信号/.test(r2.top),r2);ok('wrong: no errors',errs.length===0&&(await pg.evaluate(()=>window.__ev('FK.err+NV.err+EX.err')))===0,errs);await ctx.close();}
 if(want('all')){const {pg,errs,ctx}=await T.page({});await START(pg,'kw');
  const r=await pg.evaluate(async()=>{const Ev=window.__ev,D=window.__dojo;const F=Ev('FK'),out={};
   for(const b of F.B){if(!b.sp.wrong)continue;Ev('L._st.nv=null');Ev('FK.frz=null');D.runFrame(1/60,{thr:0,brk:0,steer:0});
    const u=b.sp.commit?b.sp.commit+8:Math.min(b.len-8,b.len*0.8);let k=0;while(k<b.C.length-1&&b.U[k+1]<u)k++;const a=b.C[k],c=b.C[Math.min(k+1,b.C.length-1)],t=(u-b.U[k])/Math.max(1e-6,b.U[k+1]-b.U[k]);
    const x=a[0]+(c[0]-a[0])*t,z=a[1]+(c[1]-a[1])*t,hd=Math.atan2(c[0]-a[0],c[1]-a[1]);const l=Ev('fkLoc')(x,z,b.kind==='sd'?(b.sp.s0+b.sp.s1)/2:b.X,300);
    Ev('placeSim')(l.s,l.d,Ev('wrapA')(hd-l.h),4);Ev('cam').init=false;D.runFrame(1/60,{thr:0,brk:0,steer:0});D.runFrame(1/60,{thr:0,brk:0,steer:0});
    const N=Ev('L._st.nv');out[b.id]={frz:!!Ev('FK.frz'),d:+l.d.toFixed(1),wrong:N?N.wrong:-1,state:Ev('state')};Ev('FK.frz=null');const ov=document.getElementById('fkOv');if(ov)ov.hidden=true;}
   return out;});
  const bad=Object.entries(r).filter(([k,v])=>!(v.frz&&v.wrong===1&&v.state==='run'));ok('all: every wrong branch (11) triggers a re-route',Object.keys(r).length===11&&bad.length===0,bad.length?bad:Object.keys(r));ok('all: no errors',errs.length===0&&(await pg.evaluate(()=>window.__ev('FK.err+NV.err+EX.err')))===0,errs);await ctx.close();}
 if(want('resay')){// 每一個轉錯點：放回之後第一句＝「現在」該做的事（左右由路的幾何算），之後到路口前沒有過期的距離、沒有兩句連唸
  const {pg,errs,ctx}=await T.page({});await pg.evaluate(p=>window.__ev(p),PLAN);await START(pg,'kw');
  const r=await pg.evaluate(async()=>{const Ev=window.__ev,D=window.__dojo,F=Ev('FK'),X=Ev('NV_X'),P=window.__nplan({}),out=[];
   Ev(`window.__say=[];{const _f=fkSayJa;fkSayJa=function(t){window.__say.push([Math.round(sim.s),+stats.t.toFixed(1),t]);return _f.apply(this,arguments);};}`);
   const turn=x=>{const a=Ev('posAt')(x-2,0).h,b=Ev('posAt')(x+20,0).h;return Ev('wrapA')(b-a)>0?'L':'R';};
   for(const b of F.B){if(!b.sp.wrong)continue;const I=Ev('NV_DEC').find(i=>i.wrong.includes(b.id));Ev('L._st.nv=nvStInit();FK.frz=null');const N=Ev('L._st.nv');for(const J of Ev('NV_DEC'))if(J.dec<I.X){N.res[J.id].ok=true;N.res[J.id].said={far:1,near:1};}if(b.id[0]==='j'&&b.id[1]==='2')N.res.i3.said={far:1};
    const u=b.sp.commit?b.sp.commit+8:Math.min(b.len-8,b.len*0.8);let k=0;while(k<b.C.length-1&&b.U[k+1]<u)k++;const a=b.C[k],c=b.C[Math.min(k+1,b.C.length-1)],t=(u-b.U[k])/Math.max(1e-6,b.U[k+1]-b.U[k]),x=a[0]+(c[0]-a[0])*t,z=a[1]+(c[1]-a[1])*t,l=Ev('fkLoc')(x,z,b.kind==='sd'?(b.sp.s0+b.sp.s1)/2:b.X,300);
    Ev('placeSim')(l.s,l.d,Ev('wrapA')(Math.atan2(c[0]-a[0],c[1]-a[1])-l.h),4);D.runFrame(1/60,{thr:0,brk:0,steer:0});const frz=!!Ev('FK.frz');window.__say.length=0;for(let n=0;n<240&&Ev('FK.frz');n++)D.runFrame(1/60,{thr:0,brk:0,steer:0});
    const s0=Math.round(Ev('sim.s')),two=/^j2/.test(b.id),tx=two?X.j3:I.X;let mid=null;await window.__drv({dAt:P.dAt,vAt:P.vAt,T:90,stop:c=>c.s>tx-6});const say=window.__say.slice(),f=(say[0]||[0,0,''])[2],bad=[];
    if(!frz)bad.push('no re-route');if(!say.length)bad.push('silent');
    if(b.id==='b2'){if(!/道なり/.test(f))bad.push('first line should be 道なり');}else if(b.id==='lf'){if(!/右(側の)?車線/.test(f))bad.push('first line should be the right lane');}else if(b.id==='y6'){if(!/斜め左方向/.test(f))bad.push('first line should be 斜め左');}
    else if(two){if(!/2つ目の信号/.test(f)||!/右方向/.test(f)||/まもなく/.test(f))bad.push('two signals ahead: must say 2つ目の信号を右, not まもなく右');if(!say.some(q=>q[0]>X.j2+20&&/まもなく、右方向/.test(q[2])))bad.push('no まもなく右方向 before the real turn');if(say.some(q=>q[0]<X.j2+5&&/まもなく/.test(q[2])))bad.push('まもなく before the first signal');}
    else{const w=turn(I.X);if(!(w==='L'?/左方向/.test(f)&&!/右方向/.test(f):/右方向/.test(f)&&(f.indexOf('左方向')<0||f.indexOf('右方向')<f.indexOf('左方向'))))bad.push('first line does not match the turn ahead ('+w+')');}
    for(const q of say){const m=/(\d+)メートル先/.exec(q[2]);if(m&&Math.abs(tx-q[0]-(+m[1]))>80)bad.push('stale distance '+m[1]+' m said '+(tx-q[0])+' m before');}
    for(let i=1;i<say.length;i++)if(say[i][1]-say[i-1][1]<4)bad.push('two lines within '+(say[i][1]-say[i-1][1]).toFixed(1)+' s');out.push({id:b.id,s0,say,bad});}
   return out;});
  for(const q of r)ok('resay '+q.id+': after the re-route (s='+q.s0+') every line fits what to do now',q.bad.length===0,{bad:q.bad,say:q.say});ok('resay: all 11 wrong turns covered',r.length===11);ok('resay: no errors',errs.length===0,errs);await ctx.close();}
 if(want('pause')){// 語音合成換成假的（記錄 speak／cancel）
  const {pg,errs,ctx}=await T.page({init:"window.__sp=[];try{Object.defineProperty(window,'SpeechSynthesisUtterance',{configurable:true,value:function(t){this.text=t;}});Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{getVoices:()=>[{lang:'ja-JP',name:'t'}],speak:u=>window.__sp.push([performance.now(),'speak',u.text]),cancel:()=>window.__sp.push([performance.now(),'cancel']),addEventListener(){},pause(){},resume(){}}});}catch(e){}"});await pg.evaluate(p=>window.__ev(p),PLAN);await START(pg,'kw');
  const r=await pg.evaluate(async()=>{const Ev=window.__ev,D=window.__dojo,w=ms=>new Promise(r=>setTimeout(r,ms)),vis=id=>{const e=document.getElementById(id);return !!e&&!e.hidden&&e.getClientRects().length>0;},spk=t=>window.__sp.filter(x=>x[1]==='speak'&&x[0]>=t&&!/[\u4e00-\u9fff]{4,}，/.test(x[2])).map(x=>x[2]),o={};
   try{Ev('initAudio()');}catch(e){}Ev('audio').on=true;let t=performance.now();Ev('fkSayJa')('いち');await w(100);Ev('fkSayJa')('に');await w(900);o.two=spk(t);
   const P=window.__nplan({});t=performance.now();await window.__drv({dAt:P.dAt,vAt:P.vAt,T:40,stop:c=>{const e=document.getElementById('fkSub');return c.s>262&&e&&!e.hidden;}});o.sub0=vis('fkSub');Ev('fkSayJa')('まもなく、信号を左方向です。');await w(60);t=performance.now();Ev('pause()');o.subP=vis('fkSub');await w(900);o.afterPause=spk(t);Ev('resume()');Ev('cd=0');await w(60);o.subR=vis('fkSub');o.rp=!!document.querySelector('#fkSub .fk-rp')&&document.querySelector('#fkSub .fk-rp').getClientRects().length>0;
   Ev('fkReroute')({t:'ルートを外れました',s:'x',sec:2.2,back:{s:210,d:Ev('LANE'),u:7}});for(let n=0;n<20;n++)D.runFrame(1/60,{thr:0,brk:0,steer:0});await w(60);o.ov0=vis('fkOv');Ev('pause()');await w(60);o.ovP=vis('fkOv');Ev('resume()');Ev('cd=0');await w(60);o.ovR=vis('fkOv');for(let n=0;n<240&&Ev('FK.frz');n++)D.runFrame(1/60,{thr:0,brk:0,steer:0});o.placed=Math.round(Ev('sim.s'));
   Ev('fkReroute')({t:'x',s:'x',sec:2.2,back:{s:210,d:Ev('LANE'),u:7}});Ev('fkSayJa')('さん');await w(50);t=performance.now();Ev('openMenu()');await w(900);o.ovM=vis('fkOv');o.subM=vis('fkSub');o.afterMenu=spk(t);return o;});
  ok('pause: a new line replaces one that has not started yet (no double speech)',r.two.length===1&&r.two[0]==='に',r.two);ok('pause: voice stops when paused (nothing spoken after)',r.afterPause.length===0,r.afterPause);
  ok('pause: subtitle and “play again” come back after resuming',r.sub0&&!r.subP&&r.subR&&r.rp,r);ok('pause: re-route card hides under the pause page, returns, and finishes',r.ov0&&!r.ovP&&r.ovR&&Math.abs(r.placed-210)<4,r);ok('pause: back to the menu → no card, no subtitle, no voice',!r.ovM&&!r.subM&&r.afterMenu.length===0,r);ok('pause: no errors',errs.length===0,errs);await ctx.close();}
 if(want('jaonly')){const {pg,errs,ctx}=await T.page({});await pg.evaluate(p=>window.__ev(p),PLAN);await START(pg,'ja');
  const r=await pg.evaluate(async()=>{const Ev=window.__ev;Ev(`window.__co=[];{const _c=coach;coach=function(t){window.__co.push([Math.round(sim.s),String(t)]);return _c.apply(this,arguments);};}`);const P=window.__nplan({}),Q=window.__nplan({left:true});
   await window.__drv({dAt:P.dAt,vAt:P.vAt,T:200,stop:c=>c.s>window.__ev('NV_X').ow0+4});const s1=Ev('sim.s');await window.__drv({dAt:Q.dAt,vAt:()=>30,T:70,stop:c=>c.s>window.__ev('NV_X').lf+60});return{co:window.__co,s1,s2:Ev('sim.s'),lane:Ev('L._st.nv&&L._st.nv.res.i5.lane')};});
  const leak=r.co.filter(c=>/直走|左轉|右轉|右車道|左車道|右邊|左邊|第 ?\d ?個|順著路|斜左/.test(c[1]));ok('jaonly: the Chinese coach never gives the answer (whole route + wrong lane)',leak.length===0&&r.co.length>0&&r.s1>1100&&r.lane===false,{leak,co:r.co});ok('jaonly: no errors',errs.length===0,errs);await ctx.close();}
 if(want('lane')){const {pg,errs,ctx}=await T.page({});await pg.evaluate(p=>window.__ev(p),PLAN);await START(pg,'kw');
  const r=await pg.evaluate(async()=>{const Ev=window.__ev,w=ms=>new Promise(r=>setTimeout(r,ms));Ev('placeSim(NV_X.ow0+40,LANE,0,8)');Ev('cam').init=false;const P=window.__nplan({left:true});
   await window.__drv({dAt:P.dAt,vAt:()=>30,T:60,stop:c=>c.s>window.__ev('NV_X').lf+80});const N=Ev('L._st.nv');return{lane:N.res.i5.lane,ok:N.res.i5.ok,frz:!!Ev('FK.frz'),state:Ev('state'),s:Ev('sim.s')};});
  ok('lane: staying in the left lane past the split = lane wrong (no crash, no re-route)',r.lane===false&&r.ok===false&&r.state==='run',r);await ctx.close();}
 if(want('novoice')){const {pg,errs,ctx}=await T.page({init:"try{Object.defineProperty(window,'speechSynthesis',{value:undefined,configurable:true});Object.defineProperty(window,'SpeechSynthesisUtterance',{value:undefined,configurable:true});}catch(e){}"});
  await pg.evaluate(p=>window.__ev(p),PLAN);
  const vs=await pg.evaluate(()=>{const Ev=window.__ev;return{ok:Ev('FKV.ok'),st:Ev('fkJaState()')};});ok('novoice: no speech synthesis detected',vs.ok===false&&vs.st==='none',vs);
  const br=await pg.evaluate(async()=>{const Ev=window.__ev,D=window.__dojo;const i=D.LEVELS.findIndex(l=>l.key==='jnav17');Ev('openBrief')(i);await new Promise(r=>setTimeout(r,200));document.getElementById('nvWp').click();return{vo:(document.querySelector('.nv-vo')||{}).textContent,wq:document.getElementById('nvWq').innerText};});
  ok('novoice: brief says subtitles + chime; warm-up shows the Japanese text to read',/語音合成|字幕/.test(br.vo)&&/[ぁ-ん]|方向|車線/.test(br.wq),br);
  await START(pg,'ja');const r=await pg.evaluate(async()=>{const Ev=window.__ev,w=ms=>new Promise(r=>setTimeout(r,ms));const P=window.__nplan({});await window.__drv({dAt:P.dAt,vAt:P.vAt,T:320});await w(800);
   return{g:Ev('lastResult&&lastResult.grade'),pon:Ev('FKV.pon'),said:Ev('FKV.said'),err:Ev('FKV.err')};});
  ok('novoice: whole route playable (A) with chime only',r.g==='A'&&r.pon>=9&&r.said===0,r);ok('novoice: no errors',errs.length===0&&(await pg.evaluate(()=>window.__ev('FK.err+NV.err+EX.err')))===0,errs);await ctx.close();}
 if(want('en')){const {pg,errs,ctx}=await T.page({lang:'en'});await pg.evaluate(p=>window.__ev(p),PLAN);
  await pg.evaluate(async()=>{const Ev=window.__ev,D=window.__dojo;const i=D.LEVELS.findIndex(l=>l.key==='jnav17');Ev('openBrief')(i);await new Promise(r=>setTimeout(r,300));document.getElementById('nvWp').click();await new Promise(r=>setTimeout(r,100));});
  const h1=await T.hanLeft(pg,'#brief');ok('en: brief has no Chinese (Japanese practice text excluded)',h1.length===0,h1.slice(0,8));
  await START(pg,'full');await pg.evaluate(async()=>{const P=window.__nplan({});await window.__drv({dAt:P.dAt,vAt:P.vAt,T:30,stop:c=>c.s>60});await new Promise(r=>setTimeout(r,300));});
  const h2=await T.hanLeft(pg,'#hud');const sub=await pg.evaluate(()=>(document.querySelector('#fkSub .fk-sz')||{}).textContent);ok('en: HUD (subtitle translation, turn card, counters) has no Chinese',h2.length===0&&/turn left/i.test(sub||''),{h2:h2.slice(0,6),sub});
  await pg.evaluate(async()=>{const Ev=window.__ev,D=window.__dojo;const P=window.__nplan({});await window.__drv({dAt:P.dAt,vAt:P.vAt,T:60,stop:c=>c.s>window.__ev('NV_X').j1-40});const h0=Ev('sim.psi');await window.__drv({pt:(c)=>({x:c.x+Math.sin(h0)*30,z:c.z+Math.cos(h0)*30}),vAt:()=>20,T:20,stop:()=>!!Ev('FK.frz')});for(let n=0;n<70;n++)D.runFrame(1/60,{thr:0,brk:0,steer:0});});
  const h3=await T.hanLeft(pg,'#fkOv');ok('en: re-route overlay has no Chinese',h3.length===0,h3);
  await pg.evaluate(async()=>{const Ev=window.__ev,D=window.__dojo;for(let n=0;n<200&&Ev('FK.frz');n++)D.runFrame(1/60,{thr:0,brk:0,steer:0});const P=window.__nplan({});await window.__drv({dAt:P.dAt,vAt:P.vAt,T:320});await new Promise(r=>setTimeout(r,1500));});
  const h4=await T.hanLeft(pg,'#result');ok('en: result page has no Chinese',h4.length===0,h4.slice(0,8));ok('en: no errors',errs.length===0&&(await pg.evaluate(()=>window.__ev('FK.err+NV.err+EX.err')))===0,errs);await ctx.close();}
 T.summary('tnav17');await T.close();})().catch(async e=>{T.ok('crash',false,e.message);T.summary('tnav17');await T.close();});
