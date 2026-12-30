// [2.0-LOAD] 點關卡馬上有反應、載入卡片、回選單不重蓋背景
// 用法：先 bash tools/load20/build.sh；CHROMIUM=… node tools/suites/tload20.js（ONLY=tap,cancel,card,endless,menu,flow,life,lock,fit,rm；HQ=off|on|ultra；SHOT=資料夾 另存圖）
const {open}=require('../hq/lib');const res=[];const ok=(id,c,info)=>{res.push([id,!!c]);console.log((c?'PASS':'FAIL').padEnd(5),id.padEnd(34),info==null?'':JSON.stringify(info).slice(0,900));};
const ONLY=(process.env.ONLY||'tap,cancel,card,endless,menu,flow,life,lock,fit,rm').split(','),on=k=>ONLY.includes(k),SHOT=process.env.SHOT||'',HQV=process.env.HQ||'off';
const boot=(lang,W,H,o={})=>open(W,H,SHOT?2:1,{init:`localStorage.setItem('snowdojo.settings',${JSON.stringify(JSON.stringify(Object.assign({agreed:'2026-10-21.1',holdPref:W>H?'landscape':'portrait',season:'other',tires:'summer',quality:'high',hq:HQV,car:'yaris',region:'tw'},o.set||{})))});if(${o.notut?0:1})localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');localStorage.setItem('snowdojo.lang','${lang}');${o.init||''}`});
const HELP=()=>{const D=window.__dojo,E=window.__ev;window.__w=t=>new Promise(r=>setTimeout(r,t));window.__raf=()=>new Promise(r=>requestAnimationFrame(()=>r(performance.now())));window.__i=k=>D.LEVELS.findIndex(l=>l.key===k);window.$=id=>document.getElementById(id);
 window.__see=id=>{const e=typeof id==='string'?$(id):id;if(!e)return false;const r=e.getBoundingClientRect(),c=getComputedStyle(e);return r.width>4&&r.height>4&&c.visibility!=='hidden'&&+c.opacity>.02&&e.getClientRects().length>0;};
 // 蓋了幾次場景
 window.__bn=[];{const bp=E('buildPath');window.__setBP=bp;}window.__evb=()=>E("(()=>{const b=buildPath;let on=true;const w=visWorld;visWorld=function(lv){window.__bn.push(lv.key);return w.apply(this,arguments);};})()");window.__evb();
 const b=document.createElement('button');b.id='__tb';b.style.cssText='position:fixed;left:0;top:0;width:2px;height:2px';document.body.appendChild(b);window.__press=fn=>{b.onclick=fn;b.click();b.onclick=null;};
 window.__open=k=>__press(()=>E('openBrief')(__i(k)));window.__idle=async(ms)=>{const t=performance.now();while((D.load20.job||D.load20.ui&&!D.load20.ui.card.hidden)&&performance.now()-t<(ms||60000))await __w(30);return !D.load20.job;};
 window.__fin=async g=>{E("finish({grade:'"+(g||'A')+"',title:'測試',stats:[],lines:['a','b']})");await __w(g==='X'?1100:500);};
 window.__tr=el=>{const m=getComputedStyle(el).transform;return m==='none'?0:+m.split(',')[4];};};
(async()=>{
 const run=async(lang,W,H,f,o)=>{const {br,pg,errs}=await boot(lang,W,H,o);try{await pg.waitForTimeout(1200);await pg.evaluate(HELP);await f(pg);}catch(e){ok('例外',false,String(e).slice(0,600));}ok('沒有錯誤 '+lang+' '+W+'x'+H,!errs.length,errs.slice(0,3));await br.close();};
 const shot=(pg,n)=>SHOT?pg.screenshot({path:SHOT+'/'+n+'.png'}):null;
 if(on('tap'))await run('zh',390,844,async pg=>{
  const r=await pg.evaluate(async()=>{const D=__dojo,E=__ev,o={};__bn.length=0;const t0=performance.now();__open('fuji');o.syncMs=Math.round(performance.now()-t0);o.sync={st:D.state(),brief:__see('brief'),name:$('brName').textContent,map:!!document.querySelector('#gmMap svg polyline'),tips:$('brTips').children.length,built:__bn.length,L:E('L.key'),go:__see('brGo'),ld:__see('ldGo'),txt:$('ldGo').querySelector('.ld-t').textContent};
   const bar=$('ldGo').querySelector('.ld-tr i');await __raf();await __raf();const a=__tr(bar);await __w(0);o.anim=getComputedStyle(bar).animationName;o.a11y={role:!!document.querySelector('.ld-row [role=progressbar][aria-label]'),live:$('ldLive').getAttribute('aria-live'),say:$('ldLive').textContent};
   await __idle();o.done={built:__bn.slice(),L:E('L.key'),go:__see('brGo'),ld:__see('ldGo'),txt:$('brGo').textContent,say:$('ldLive').textContent,last:D.load20.last,rec:JSON.parse(localStorage.getItem('snowdojo.load')||'null'),warm:E('VIS2.warmFor===world')};
   const n=__bn.length;const t1=performance.now();$('brGo').click();o.startMs=Math.round(performance.now()-t1);o.run={st:D.state(),rebuilt:__bn.length-n,wall:E('!!M18W.pre||M18W.w===world')};await __raf();
   // 準備中就按：記住，好了自動開始
   await __fin();$('rsMenu').click();await __w(200);__open('biei');await __raf();$('ldGo').click();o.got={cls:$('ldGo').className,txt:$('ldGo').querySelector('.ld-t').textContent,st:D.state()};await __idle();await __w(60);o.auto=D.state();
   // 鍵盤 Enter 也一樣
   await __fin();$('rsMenu').click();await __w(200);__open('gifu');await __raf();document.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));window.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));o.key=D.load20.job&&D.load20.job.auto;await __idle();await __w(60);o.keySt=D.state();return o;});
  ok('點下去：簡介頁先出來，還沒蓋',r.sync.st==='brief'&&r.sync.brief&&r.sync.map&&r.sync.tips>=3&&r.sync.built===0&&r.sync.L!=='fuji'&&!r.sync.go&&r.sync.ld&&r.sync.txt==='準備場景…',Object.assign({ms:r.syncMs},r.sync));
  ok('進度條：CSS transform 動畫',r.anim==='ld20');ok('進度條：唸得出來',r.a11y.role&&r.a11y.live==='polite'&&r.a11y.say==='準備場景…'&&r.done.say==='準備好了',r.a11y);
  ok('好了：只蓋一次、換成開始鈕',r.done.built.join()==='fuji'&&r.done.L==='fuji'&&r.done.go&&!r.done.ld&&r.done.txt==='開始駕駛'&&r.done.warm,r.done);
  ok('記住這一關花的時間',r.done.rec&&r.done.rec.v===1&&Object.keys(r.done.rec.t).some(k=>/\|fuji$/.test(k)),r.done.rec);
  ok('按開始：不用再蓋',r.run.st==='run'&&r.run.rebuilt===0,Object.assign({ms:r.startMs},r.run));
  ok('準備中就按：看得出收到，好了自動開始',/got/.test(r.got.cls)&&r.got.txt==='收到，好了就開始'&&r.got.st==='brief'&&r.auto==='run',[r.got,r.auto]);ok('準備中按 Enter 一樣',r.key===true&&r.keySt==='run',[r.key,r.keySt]);});
 if(on('cancel'))await run('zh',390,844,async pg=>{
  const r=await pg.evaluate(async()=>{const D=__dojo,E=__ev,o={};const st=()=>({st:D.state(),L:E('L.key'),built:__bn.slice(),tod:E('TOD.key'),bt:E('TOD.builtKey'),job:!!D.load20.job});
   // 還沒開始蓋就返回：不蓋，時段放回去
   __bn.length=0;const L0=E('L.key'),t0=E('TOD.key');__open('rain');const mid=E('TOD.key');$('brBack').click();await __w(700);o.a=Object.assign(st(),{L0,t0,mid,menu:__see('menu')});
   // 蓋好、還在畫的時候返回
   __open('rain');while(D.load20.job&&D.load20.job.ph==='wait')await __w(5);$('brBack').click();await __w(500);o.b=Object.assign(st(),{menu:__see('menu'),ld:$('brief').classList.contains('ld-on')});
   // 連點兩關：後面那一關
   __bn.length=0;__open('hwy');__open('park');await __raf();await __idle();o.c=Object.assign(st(),{name:$('brName').textContent,go:__see('brGo')});
   __bn.length=0;__open('hwy');await __raf();await __raf();await __w(1);while(D.load20.job&&D.load20.job.ph==='wait')await __w(5);__open('aso');await __idle();o.d=Object.assign(st(),{name:$('brName').textContent});
   // 準備中程式直接開始：當場做完
   __bn.length=0;__open('hwy');E('startRun')();o.e=Object.assign(st(),{});await __w(300);o.e2=st();
   // 換時段：一樣有進度，好了才換
   await __fin();$('rsMenu').click();await __w(200);__open('karuizawa');await __idle();__bn.length=0;const nb=[...document.querySelectorAll('#gmTodSeg button')].find(b=>b.dataset.v==='night');nb.click();o.f={job:!!D.load20.job,ld:__see('ldGo'),sync:__bn.length};await __idle();Object.assign(o.f,{built:__bn.slice(),tod:E('TOD.builtKey'),on:(document.querySelector('#gmTodSeg [aria-pressed=true]')||{dataset:{}}).dataset.v,go:__see('brGo')});return o;});
  ok('準備中按返回：還沒蓋就不蓋',r.a.st==='menu'&&r.a.menu&&!r.a.built.length&&r.a.L===r.a.L0&&r.a.mid==='night'&&r.a.tod===r.a.t0&&!r.a.job,r.a);ok('已經蓋好才返回：留著、不重蓋',r.b.st==='menu'&&r.b.menu&&!r.b.ld&&r.b.L==='rain'&&r.b.built.join()==='rain'&&r.b.tod===r.b.bt,r.b);
  ok('連點兩關：只蓋後面那一關',r.c.st==='brief'&&r.c.L==='park'&&r.c.built.join()==='park'&&r.c.go&&/停車/.test(r.c.name),r.c);ok('蓋好第一關才點第二關',r.d.L==='aso'&&r.d.built.join()==='hwy,aso'&&!r.d.job,r.d);
  ok('準備中程式直接開始',r.e.st==='run'&&r.e.L==='hwy'&&r.e.built.join()==='hwy'&&!r.e.job&&r.e2.st==='run'&&r.e2.built.length===1,[r.e,r.e2]);
  ok('簡介頁換時段：也有進度',r.f.job&&r.f.ld&&r.f.sync===0&&r.f.built.join()==='karuizawa'&&r.f.tod==='night'&&r.f.on==='night'&&r.f.go,r.f);});
 if(on('card'))await run('zh',390,844,async pg=>{
  const r=await pg.evaluate(async()=>{const D=__dojo,E=__ev,o={};
   // 玩過的「下一關」：不經過簡介，載入卡片 → 開車
   E("best.biei='A'");__open('okinawa');await __idle();$('brGo').click();await __raf();await __fin();const nb=$('rsNext');nb.dataset.next='biei';nb.textContent='下一關：旭川 → 美瑛・富良野';nb.hidden=false;__bn.length=0;nb.click();
   o.a={card:__see('ldCard'),name:$('ldCard').querySelector('b').textContent,tip:$('ldCard').querySelector('.ld-tip').textContent,txt:$('ldCard').querySelector('.ld-s').textContent,built:__bn.length,role:$('ldCard').querySelector('.ld-tr').getAttribute('role')};
   const seen=[];while(D.load20.job){seen.push([D.state(),__see('ldCard')]);await __w(20);}o.a.covered=seen.every(x=>x[1]);await __w(300);o.a2={st:D.state(),card:__see('ldCard'),L:E('L.key'),built:__bn.slice(),cd:E('cd')>.5||E('stats.t')<1.5};
   // 沒玩過的：先看簡介
   await __fin();nb.dataset.next='gifu';E("delete best.gifu");nb.textContent='下一關：名古屋 → 白川鄉';nb.hidden=false;nb.click();o.b={card:__see('ldCard'),st:D.state(),ld:__see('ldGo')};await __idle();
   // 再試一次：同一關不重蓋、不出卡片
   $('brGo').click();await __raf();await __fin('X');__bn.length=0;$('rsRetry').click();o.c={card:__see('ldCard'),st:D.state(),built:__bn.length};await __w(200);
   // 上次很快的關：直接做，不閃
   await __fin();const R=D.load20.rec,k=E('HQL.eff')+'|park';R[k]=90;__bn.length=0;__open('park');o.d={ld:__see('ldGo'),card:__see('ldCard'),L:E('L.key'),built:__bn.length,st:D.state()};await __w(700);o.d2={rec:R[k],go:__see('brGo')};
   // KYT：直接進題目，要換場景時先出卡片
   $('brBack').click();await __w(150);__bn.length=0;__open('kyt17');o.e={card:__see('ldCard'),name:$('ldCard').querySelector('b').textContent,built:__bn.length};await __idle();await __w(300);o.e2={st:D.state(),L:E('L.key'),built:__bn.slice(),ui:__see('gmKyt'),card:__see('ldCard')};
   __press(()=>E('kytStart')('all'));await __w(100);await __idle();o.e3={st:D.state(),L:E('L.key')};
   // 下一題換到別的場景
   {const S=E('KYT.sess'),q=E("KQ.find(q=>q.w!=='school17')");S.ids[S.i+1]=q.id;__bn.length=0;__press(()=>E('kytNext')());o.e4={card:__see('ldCard'),built:__bn.length};await __idle();await __w(150);Object.assign(o.e4,{L:E('L.key'),want:q.w,st:D.state(),q:E('KYT.q').id===q.id,after:__bn.slice()});}
   E('kytClose')();await __w(200);o.e5=D.state();return o;});
  ok('下一關（玩過）：載入卡片，有關名和提示',r.a.card&&/美瑛/.test(r.a.name)&&r.a.tip.length>4&&r.a.txt==='準備場景…'&&r.a.built===0&&r.a.role==='progressbar',r.a);ok('下一關：卡片一直蓋到開車畫面出來',r.a.covered&&r.a2.st==='run'&&!r.a2.card&&r.a2.L==='biei'&&r.a2.built.join()==='biei'&&r.a2.cd,r.a2);
  ok('下一關（沒玩過）：先看簡介',!r.b.card&&r.b.st==='brief'&&r.b.ld,r.b);ok('再試一次：不重蓋、不出卡片',!r.c.card&&r.c.st==='run'&&r.c.built===0,r.c);ok('很快的關：直接做，不閃',!r.d.ld&&!r.d.card&&r.d.L==='park'&&r.d.built===1&&r.d2.go,[r.d,r.d2]);
  ok('KYT：先出卡片再進題目',r.e.card&&r.e.built===0&&r.e2.st==='kyt'&&r.e2.L==='school17'&&r.e2.built.join()==='school17'&&r.e2.ui&&!r.e2.card,[r.e,r.e2]);ok('KYT：下一題換場景也有卡片',r.e4.card&&r.e4.built===0&&r.e4.L===r.e4.want&&r.e4.st==='kyt'&&r.e4.q&&r.e4.after.length===1&&r.e5==='menu',[r.e3,r.e4,r.e5]);});
 if(on('endless'))await run('zh',390,844,async pg=>{
  const r=await pg.evaluate(async()=>{const D=__dojo,E=__ev,o={},sd=()=>E("byKey('endless').route.seed")||JSON.stringify(E("byKey('endless').segs").slice(0,6)).length+':'+E('pts[900].x').toFixed(2);__bn.length=0;__open('endless');await __idle();o.s0=sd();o.x0=E('pts[900].x');o.b0=__bn.length;$('brGo').click();o.a={st:D.state(),built:__bn.length,same:E('pts[900].x')===o.x0,card:__see('ldCard'),odo:E("byKey('endless')._st.odo")};
   for(let i=0;i<5;i++)await __raf();await __fin('—');__bn.length=0;$('rsRetry').click();o.b={card:__see('ldCard'),built:__bn.length,st:D.state()};await __idle();await __w(100);o.b2={st:D.state(),built:__bn.length,diff:E('pts[900].x')!==o.x0,rep:E('GR.world===world')};
   // 選單換季節：路線資料換了，留著的場景不能再拿來用
   await __fin('—');$('rsMenu').click();await __w(300);o.k={kept:D.load20.kept(),hold:D.load20.hold};__press(()=>E('g19SeasonSet')('winter'));await __w(300);__bn.length=0;__open('endless');await __idle();o.c={built:__bn.length,sum:E("byKey('endless')._sum23"),need:D.load20.needs(E("byKey('endless')")),name:$('brName').textContent};return o;});
  ok('無限雪路：簡介就蓋好這一趟的路',r.b0===1&&r.a.st==='run'&&r.a.built===1&&r.a.same&&!r.a.card&&r.a.odo!=null,r.a);ok('再試一次：換新的路，有卡片',r.b.card&&r.b.built===0&&r.b2.st==='run'&&r.b2.built===1&&r.b2.diff,[r.b,r.b2]);ok('換季節後重蓋',r.k.kept&&r.c.built===1&&!r.c.sum&&!r.c.need,[r.k,r.c]);});
 if(on('menu'))await run('zh',390,844,async pg=>{
  const r=await pg.evaluate(async()=>{const D=__dojo,E=__ev,o={},draws=async ms=>{const a=E('renderer.info.render.frame');await __w(ms);return E('renderer.info.render.frame')-a;};
   o.boot={L:E('L.key'),n:await draws(700)};
   const vis=()=>E("(()=>{const r=[];for(const t of TR.cars)if(t.obj.visible)r.push('車流');for(const e of(typeof G23!=='undefined'&&G23.ents||[]))r.push('事件'+e.kind);if(G19.npc)for(const x of G19.npc)if(x.visible)r.push('npc');if(GN.cars)for(const x of GN.cars)if(x.visible)r.push('gn');if(GN.train&&GN.train.visible)r.push('電車');if(DEER&&DEER.visible)r.push('鹿');if(GT.truck&&GT.truck.active)r.push('除雪車');return r;})()"),snd=()=>E("(()=>{const o={};for(const k of['engG','sq','wind','abs','beep']){const g=audio[k]&&audio[k].gain;if(g)o[k]=+g.value.toFixed(4);}return o;})()");
   for(const k of['rules','rain','citysnow']){__open(k);await __idle();$('brGo').click();E('cd=0');for(let i=0;i<30;i++){D.runFrame(1/60,D.coachPolicy());}await __w(400);if(k==='rules')try{E("gameBell(true)");}catch(e){}if(k==='rain'){E('pause')();await __w(150);}else await __fin();__bn.length=0;const w0=E('world.uuid'),t0=performance.now();$(k==='rain'?'psMenu':'rsMenu').click();const ms=Math.round(performance.now()-t0);await __w(900);{const t=performance.now();while(D.load20.still>0&&performance.now()-t<9000)await __w(50);}
    o[k]={ms,built:__bn.slice(),same:E('world.uuid')===w0,st:D.state(),menu:__see('menu'),vis:vis(),snd:snd(),bell:E('GRU.bell?+GRU.bell.g.gain.value.toFixed(3):0'),siren:E("typeof G23!=='undefined'&&!!G23.siren&&!!G23.siren.on"),stop:await draws(600),tires:D.settings.tires,tod:E('TOD.key')+'/'+E('TOD.builtKey')};}
   __press(()=>{});o.wake=await draws(500);while(D.load20.still>0)await __w(50);o.wake2=await draws(500);
   // 選單裡不算整條路的反光；再進同一關時原本那張接回來、不用重算
   o.ref={n0:E('REF19.ups'),blank:E('R19_U.r19T.value===r19Blank()')};
   // 再點同一關：不用重蓋
   __bn.length=0;__open('citysnow');o.same={built:__bn.length,go:__see('brGo'),ld:__see('ldGo'),txt:$('brGo').textContent,st:D.state()};$('brGo').click();o.same.run=D.state();await __raf();await __raf();await __w(300);Object.assign(o.ref,{n1:E('REF19.ups'),back:E('R19_U.r19T.value===REF19.tex'),hq:E('hqLevel()'),err:E('REF19.err')});await __raf();await __fin();$('rsMenu').click();await __w(200);
   // 改了會影響場景的設定 → 重蓋；只改音量不用
   D.settings.volMaster=.5;__bn.length=0;__open('citysnow');o.vol={job:!!D.load20.job,built:__bn.length};$('brBack').click();await __w(100);D.settings.volMaster=1;
   __press(()=>E('g19SeasonSet')('winter'));__bn.length=0;__open('citysnow');o.sea={job:!!D.load20.job};await __idle();o.sea.built=__bn.slice();$('brBack').click();await __w(150);
   // 選單裡改時段、天氣：照舊用雪路背景重蓋，之後照舊會動
   __bn.length=0;document.querySelector('[data-set="tod"] [data-v="dusk"]').click();o.tod={built:__bn.slice(),L:E('L.key'),key:E('TOD.key')};o.tod.n=await draws(700);document.querySelector('[data-set="weather"] [data-v="heavy"]').click();o.wx={built:__bn.slice(),W:E('VIS3.builtW')};document.querySelector('[data-set="weather"] [data-v="auto"]').click();document.querySelector('[data-set="tod"] [data-v="day"]').click();o.back=[E('TOD.key'),E('L.key')];
   // 程式直接開（測試、內部）：從選單進來一定重蓋
   __open('park');await __idle();$('brBack').click();await __w(100);__bn.length=0;D.startLevel(__i('park'));o.prog={built:__bn.slice(),st:D.state()};return o;});
  ok('剛開 App：背景照舊會動',r.boot.L==='free'&&r.boot.n>=3,r.boot);
  for(const k of['rules','rain','citysnow'])ok('回選單不重蓋：'+k,r[k].st==='menu'&&r[k].menu&&!r[k].built.length&&r[k].same,r[k]);
  ok('車流、事件、電車、鹿都收好',['rules','rain','citysnow'].every(k=>!r[k].vis.length&&!r[k].bell&&!r[k].siren),['rules','rain','citysnow'].map(k=>r[k].vis));ok('聲音停了',['rules','rain','citysnow'].every(k=>Object.values(r[k].snd).every(v=>v<.002)),['rules','rain','citysnow'].map(k=>r[k].snd));
  ok('背景畫幾張就停、點了才再畫',['rules','rain','citysnow'].every(k=>r[k].stop===0)&&r.wake>0&&r.wake2===0,[r.rules.stop,r.rain.stop,r.citysnow.stop,r.wake,r.wake2]);
  ok('再點同一關：不用重蓋',r.same.built===0&&r.same.go&&!r.same.ld&&r.same.txt==='開始駕駛'&&r.same.run==='run',r.same);ok('選單不算路面反光、再進同一關接回來',r.ref.n0===r.ref.n1&&!r.ref.err&&(r.ref.hq<1||r.ref.blank&&r.ref.back),r.ref);ok('改音量不重蓋、改季節重蓋',!r.vol.job&&!r.vol.built&&r.sea.job&&r.sea.built.join()==='citysnow',[r.vol,r.sea]);
  ok('選單改時段、天氣照舊',r.tod.built.join()==='free'&&r.tod.L==='free'&&r.tod.key==='dusk'&&r.tod.n>=2&&r.wx.W==='heavy'&&r.back.join()==='day,free',[r.tod,r.wx,r.back]);ok('程式直接開：照舊重蓋',r.prog.built.join()==='park'&&r.prog.st==='run',r.prog);});
 if(on('flow'))await run('zh',390,844,async pg=>{
  const r=await pg.evaluate(async()=>{const D=__dojo,E=__ev,o={};
   // 教練示範、從失誤前重練、重播：進關流程改了之後照舊
   __open('abs');await __idle();$('brGo').click();E('cd=0');D.manual=true;let n=0;while(D.state()==='run'&&n++<9000){const f=D.coachPolicy();f.brk=0;f.thr=0;D.runFrame(1/60,f);}o.g=D.lastResult().grade;D.manual=false;await __w(1200);o.fail=D.state();__bn.length=0;E('gameRepOpen')();await __w(400);o.rep={on:E('GR.on'),built:__bn.length};E('gameRepClose')();await __w(150);
   $('rsPractice').click();await __w(120);o.prac={st:D.state(),p:D.guide.practice,built:__bn.length};await __fin('X');$('rsDemo').click();await __w(200);o.demo={st:D.state(),d:D.guide.demo,built:__bn.length};E("endDemo({grade:'A'})");await __w(600);$('deBack').click();await __w(100);
   // 回選單 → 再進同一關 → 重播的場景還是這一關
   $('rsMenu').click();await __w(200);o.menu=D.state();
   // 舊玩家的暖身：卡片
   __bn.length=0;__press(()=>E('startTutorial')());o.tut={card:__see('ldCard'),name:$('ldCard').querySelector('b').textContent,built:__bn.length};await __idle();await __w(80);Object.assign(o.tut,{st:D.state(),tut:!!E('tut'),name2:$('hName').textContent,after:__bn.slice()});
   // 暖身做完自動開下一關的簡介（計時器叫的）
   E("tut={i:2,l:true,r:true};F18.on=false");E("Object.assign(sim,{u:0,v:0,speed:0,brk:.6})");E('tutTick')();__bn.length=0;let t=performance.now();while(D.state()==='run'&&performance.now()-t<4000)await __w(20);o.next={st:D.state(),job:!!D.load20.job,built:__bn.length};await __idle();o.next.go=__see('brGo');$('brBack').click();await __w(100);
   // 租車：按鈕換成準備中，好了才出現三顆
   __open('rent17');o.rent={r17:__see('r17Go'),ld:__see('ldGo')};await __raf();$('ldGo').click();await __idle();await __w(100);Object.assign(o.rent,{ph:E('R17.phase'),sheet:!!document.querySelector('#r17Sheet')});E('r17Cancel')();await __w(100);o.rent.back={st:D.state(),go:__see('r17Go'),job:!!D.load20.job};$('brBack').click();await __w(100);
   // 渡輪：換航線要重蓋；圖要畫得出來
   __open('ferry17');o.fy={row:__see('fyGo'),ld:__see('ldGo')};await __idle();await __w(150);Object.assign(o.fy,{go:__see('fyGo'),hero:$('fyHero').classList.contains('ok')});__bn.length=0;const lb=[...document.querySelectorAll('.fy-ln')].find(b=>!b.classList.contains('on'));lb.click();o.fy2={ld:__see('ldGo'),built:__bn.length};await __idle();await __w(200);Object.assign(o.fy2,{after:__bn.slice(),line:E('FY.line')===lb.dataset.l,hero:$('fyHero').classList.contains('ok')});$('fyQuick').click();o.fy2.st=D.state();E('pause')();$('psMenu').click();await __w(150);
   // 買完整版 → 自動打開剛剛點的那一關（不是點擊叫的）
   E("IAP.active=true;IAP.owned=false");__open('kyoto');o.buy={sheet:__see('iapSheet'),st:D.state(),job:!!D.load20.job};await __w(50);E("iapGrant('test')");Object.assign(o.buy,{st2:D.state(),job2:!!D.load20.job,name:$('brName').textContent});await __idle();o.buy.go=__see('brGo');return o;});
  ok('失誤前重練、示範、重播：不重蓋',r.fail==='result'&&r.prac.st==='run'&&r.prac.p&&!r.prac.built&&r.demo.st==='run'&&r.demo.d&&!r.demo.built&&r.rep.on&&!r.rep.built&&r.menu==='menu',[r.prac,r.demo,r.rep]);ok('暖身：載入卡片',r.tut.card&&r.tut.name==='暖身 30 秒'&&r.tut.built===0&&r.tut.st==='run'&&r.tut.tut&&r.tut.name2==='基本操作'&&r.tut.after.length===1,r.tut);
  ok('暖身完自動開下一關：也有進度',r.next.st==='brief'&&r.next.job&&r.next.built<=1&&r.next.go,r.next)/* 每 20 ms 才看一次，看到時可能已經蓋好了；有 job＝走的是有進度的流程 */;ok('租車：準備中先按 → 自動到櫃台',!r.rent.r17&&r.rent.ld&&r.rent.ph==='desk'&&r.rent.back.st==='brief'&&r.rent.back.go&&!r.rent.back.job,r.rent);
  ok('渡輪：簡介圖、換航線',!r.fy.row&&r.fy.ld&&r.fy.go&&r.fy.hero&&r.fy2.ld&&r.fy2.built===0&&r.fy2.after.join()==='ferry17'&&r.fy2.line&&r.fy2.hero&&r.fy2.st==='run',[r.fy,r.fy2]);ok('買完自動打開那一關：也有進度',r.buy.sheet&&!r.buy.job&&r.buy.st2==='brief'&&r.buy.job2&&/嵐山/.test(r.buy.name)&&r.buy.go,r.buy);});
 if(on('life'))await run('zh',390,844,async pg=>{
  const r=await pg.evaluate(async()=>{const D=__dojo,E=__ev,o={};let hid=false;Object.defineProperty(document,'hidden',{get:()=>hid,configurable:true});const vis=h=>{hid=h;document.dispatchEvent(new Event('visibilitychange'));};
   // 準備中切到背景：不蓋；回來接著做，先按的還記得
   __bn.length=0;__open('hwy');$('ldGo');await __raf();$('ldGo').click();vis(true);await __w(900);o.bg={job:!!D.load20.job,st:D.state(),built:__bn.length};vis(false);await __idle();await __w(100);o.bg2={st:D.state(),built:__bn.slice()};
   await __fin();$('rsMenu').click();await __w(1200);const f0=E('renderer.info.render.frame');vis(true);await __w(100);vis(false);await __w(500);o.bgMenu=E('renderer.info.render.frame')-f0;
   // 準備中斷線（WebGL context lost）
   const ext=E('renderer').getContext().getExtension('WEBGL_lose_context');const lose=async(wait)=>{__bn.length=0;__open(wait?'gifu':'biei');if(!wait)while(D.load20.job&&D.load20.job.ph==='wait')await __w(4);ext.loseContext();await __w(600);const a={job:!!D.load20.job,msg:__see('perfLost'),go:__see('brGo')};ext.restoreContext();await __w(100);await __idle();{const t=performance.now();while(__see('perfLost')&&performance.now()-t<8000)await __w(50);}await __w(200);return Object.assign(a,{st:D.state(),L:E('L.key'),go2:__see('brGo'),lost:E('PERF.lost'),msg2:__see('perfLost'),built:__bn.slice()});};
   o.lose1=await lose(true);$('brBack').click();await __w(200);o.lose2=await lose(false);$('brGo').click();await __w(300);o.after=D.state();
   E('pause')();$('psMenu').click();await __w(1300);__bn.length=0;ext.loseContext();await __w(400);ext.restoreContext();await __w(1200);o.loseMenu={n:E('renderer.info.render.frame'),/* 恢復時 three 從 0 重數 */st:D.state(),L:E('L.key'),built:__bn.slice()};
   // 進出 6 次：網格、貼圖不會一直多
   const M=()=>{const m=E('renderer.info.memory');return[m.geometries,m.textures,E('scene.children.length')];};o.mem=[];for(let i=0;i<6;i++){for(const k of['rules','citysnow']){__open(k);await __idle();$('brGo').click();await __w(120);await __fin();$('rsMenu').click();await __w(150);}o.mem.push(M());}return o;});
  ok('準備中切到背景再回來',r.bg.job&&r.bg.st==='brief'&&r.bg2.st==='run'&&r.bg2.built.join()==='hwy',[r.bg,r.bg2]);ok('選單切背景回來：背景重畫幾張',r.bgMenu>0,r.bgMenu);
  ok('還沒蓋就斷線：恢復後接著做',r.lose1.job&&r.lose1.msg&&!r.lose1.go&&r.lose1.st==='brief'&&r.lose1.L==='gifu'&&r.lose1.go2&&!r.lose1.lost&&!r.lose1.msg2,r.lose1);ok('蓋好才斷線：恢復後接著做',r.lose2.msg&&!r.lose2.msg2&&r.lose2.st==='brief'&&r.lose2.L==='biei'&&r.lose2.go2&&r.after==='run',[r.lose2,r.after]);ok('選單裡斷線：背景回得來',r.loseMenu.n>0&&r.loseMenu.st==='menu',r.loseMenu);
  const m=r.mem;ok('進出 6 次不會一直多',m[5][0]<=Math.max(m[1][0],m[2][0])+6&&m[5][1]<=Math.max(m[1][1],m[2][1])+3&&m[5][2]<=Math.max(m[1][2],m[2][2])+1,m);});
 if(on('lock'))await run('zh',390,844,async pg=>{
  const r=await pg.evaluate(async()=>{const D=__dojo,E=__ev,o={};E("IAP.active=true;IAP.owned=false");const L0=E('L.key');__bn.length=0;__open('kyoto');await __w(500);o.a={sheet:__see('iapSheet'),st:D.state(),built:__bn.length,job:!!D.load20.job,L:E('L.key')===L0,ld:__see('ldGo')};E('iapClose')();await __w(100);
   E("levelIdx="+__i('kyoto'));__press(()=>E('startRun')());await __w(300);o.b={sheet:__see('iapSheet'),st:D.state(),built:__bn.length,card:__see('ldCard')};E('iapClose')();return o;});
  ok('鎖住的關：不先蓋、不出進度',r.a.sheet&&r.a.st==='menu'&&!r.a.built&&!r.a.job&&r.a.L&&!r.a.ld&&r.b.sheet&&!r.b.built&&!r.b.card,r);});
 if(on('fit'))for(const[lang,W,H]of[['zh',375,667],['zh',667,375],['en',320,568],['en',375,667],['en',844,390],['zh',1024,768]])await run(lang,W,H,async pg=>{
  await pg.evaluate(()=>{__ev('ld20Next=function(J){J.same=false;}');});
  const Q=await pg.evaluate(async()=>{const D=__dojo,E=__ev,box=e=>{const r=e.getBoundingClientRect();return[r.left,r.top,r.right,r.bottom].map(Math.round);},over=e=>e.scrollWidth>e.clientWidth+1,HAN=/[\u4e00-\u9fff]/;__open('hakkoda');await __w(250);const g=$('ldGo'),b=box(g),t=g.querySelector('.ld-t'),p=box(g.querySelector('.ld-tr'));
   const o={brief:{b,in:b[0]>=0&&b[2]<=innerWidth&&b[3]<=innerHeight&&b[3]-b[1]>=48,t:t.textContent,ov:over(t)||over(g),pin:p[0]>b[0]&&p[2]<b[2]&&p[3]<=b[3]&&p[2]-p[0]>80,pg:document.documentElement.scrollWidth<=innerWidth,top:(e=>!!e&&(e===g||g.contains(e)))(document.elementFromPoint((b[0]+b[2])/2,(b[1]+b[3])/2))}};g.click();await __w(60);o.brief.got=t.textContent;o.brief.gc=g.classList.contains('got');o.brief.ov2=over(t);return o;});await shot(pg,'brief_'+lang+'_'+W);
  const C=await pg.evaluate(async()=>{const E=__ev,box=e=>{const r=e.getBoundingClientRect();return[r.left,r.top,r.right,r.bottom].map(Math.round);};E('ld20Drop')();E('ld20Card')(__dojo.LEVELS[__i('hakkoda')],()=>{});await __w(250);const c=$('ldCard'),q=[...c.querySelectorAll('small,b,.ld-tr,.ld-s,.ld-tip')].map(box);const r={full:JSON.stringify(box(c)),in:q.every(x=>x[0]>=0&&x[2]<=innerWidth&&x[1]>=0&&x[3]<=innerHeight),ord:q.every((x,i)=>!i||x[1]>=q[i-1][3]-1),txt:c.textContent,top:c.contains(document.elementFromPoint(innerWidth/2,innerHeight/2))};return r;});await shot(pg,'card_'+lang+'_'+W);
  ok('準備鈕放得下 '+lang+' '+W+'x'+H,Q.brief.in&&!Q.brief.ov&&!Q.brief.ov2&&Q.brief.gc&&Q.brief.pin&&Q.brief.pg&&Q.brief.top,Q.brief);ok('載入卡片放得下 '+lang+' '+W+'x'+H,C.in&&C.ord&&C.top,C);
  if(lang==='en')ok('英文沒有漏翻 '+W,!/[\u4e00-\u9fff]/.test(Q.brief.t+Q.brief.got+C.txt),[Q.brief.t,Q.brief.got,C.txt]);});
 if(on('rm')){const {br,pg,errs}=await boot('zh',390,844);await pg.emulateMedia({reducedMotion:'reduce'});await pg.evaluate(HELP);
  const r=await pg.evaluate(async()=>{const D=__dojo,o={};__open('hwy');await __raf();const g=$('ldGo');o.txt=g.querySelector('.ld-t').textContent;o.bar=__see(g.querySelector('.ld-tr'));o.go=g.querySelector('.ld-tr').classList.contains('go');await __idle();o.done=__see('brGo');return o;});ok('減少動態效果：只留文字',r.txt==='準備場景…'&&!r.bar&&!r.go&&r.done,r);ok('沒有錯誤 rm',!errs.length,errs.slice(0,3));await br.close();}
 const bad=res.filter(r=>!r[1]);console.log('SUMMARY 載入畫面 '+(res.length-bad.length)+'/'+res.length+' PASS'+(bad.length?' FAIL: '+bad.map(r=>r[0]).join('、'):''));process.exit(bad.length?1:0);})();
