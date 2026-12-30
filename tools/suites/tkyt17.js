// [1.7-KYT] 危險預知訓練（KYT）回歸測試。用 App 打包（先 python3 app/mkapp.py）：flock /home/claude/wk/chromium.lock node tools/suites/tkyt17.js
// ONLY=open,q,all,res,live,en（預設全部）
//  open：題庫分頁有「危險預知訓練（KYT）」（免費），點了直接打開模式畫面（不走簡報頁），state＝kyt；今日の KYT 依日期固定 3 題
//  q   ：一題的流程：倒數 3 秒 → 停格（tap）→ 點中＋分數（越快越多、連擊倍率）、點錯 −20、6 次上限 → 揭曉；停格中物件與車子位置不動；
//        判定區每次從物件實際位置算（把物件移 1.5 m，判定區跟著移）；判定半徑 ≥ 26 px；「看會發生什麼」播完倒回 τ＝0（位置、車子狀態完全回到停格那一格）
//  all ：12 題每題都建得起來：判定區數＝危險數、都在畫面裡、不被頂欄／底欄擋住；沒有錯誤
//  res ：整場做完 → 結果（等級、分數、找到幾個、雷達圖有畫）、紀錄存起來、關卡成績；「重看漏掉的」只出漏掉的題目
//  live：開車中突擊（設定開）：開「通學路」到預設點會停格出題；停格中物理狀態完全不變；點完、揭曉、繼續開 → 物理接著跑；設定關的時候不會出現
//  en  ：英文頁：模式畫面、題目、揭曉卡、結果沒有中文（日文詞照 l10n_ok.json）
const {open}=require('../hq/lib');const fs=require('fs'),path=require('path');
const res=[];const ok=(id,cond,info)=>{res.push([id,!!cond]);console.log((cond?'PASS':'FAIL').padEnd(5),id.padEnd(30),info==null?'':JSON.stringify(info).slice(0,600));};
const ONLY=(process.env.ONLY||'open,q,all,res,live,en,spam').split(','),want=k=>ONLY.includes(k);
const ALLOW=JSON.parse(fs.readFileSync(path.join(__dirname,'l10n_ok.json'),'utf8'));
const INIT=(lang,live)=>`window.__LANG='${lang}';if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',region:'tw',season:'other',tires:'summer',quality:'high',hq:'off',car:'yaris',tod:'day',weather:'clear'}))});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');localStorage.setItem('snowdojo.lang','${lang}');localStorage.removeItem('snowdojo.kyt17');localStorage.setItem('snowdojo.kyt17live','${live?'on':'off'}');}`;
const LIB=`window.__k17=(()=>{const D=window.__dojo,E=window.__ev,K=D.kyt17;D.manual=true;K.manual(true);
 const cv=()=>E('renderer').domElement.getBoundingClientRect();
 const toTap=()=>{for(let i=0;i<60&&K.KYT.ph==='cd';i++)K.frame(.1);return K.KYT.ph;};
 const tapZ=z=>{const r=cv();return K.tap(r.left+z.x,r.top+z.y);};
 const props=()=>K.KYT.props.map(P=>{const p=P.o.position;return[+p.x.toFixed(4),+p.y.toFixed(4),+p.z.toFixed(4),+P.o.rotation.y.toFixed(4),P.o.visible];});
 const simS=()=>{const c=D.sim;return['x','z','psi','s','d','u','speed'].map(k=>+(+c[k]).toFixed(5));};
 return{D,E,K,cv,toTap,tapZ,props,simS};})();0;`;
const lib=async pg=>{for(let k=0;k<6;k++){try{await pg.waitForFunction(()=>window.__dojo&&window.__ev&&window.__dojo.kyt17,null,{timeout:300000});await pg.waitForTimeout(1500);await pg.evaluate(LIB+';0');return;}catch(e){console.log('lib retry',String(e).slice(0,120));await pg.waitForTimeout(3000);}}throw new Error('lib');};
const {chromium}=require('playwright-core');const env17=require('../lib/env');
async function openEn(vw,vh,init){const src=fs.readFileSync(path.join(env17.WORK,'en_test.html'),'utf8'),P=path.join(env17.WORK,'__en17.html');if(src.split('window.__dojo={').length!==2)throw new Error('hook');fs.writeFileSync(P,src.replace('window.__dojo={','window.__ev=s=>eval(s);window.__dojo={'));
 const br=await chromium.launch({executablePath:env17.exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});const ctx=await br.newContext({viewport:{width:vw,height:vh},deviceScaleFactor:1,isMobile:true,hasTouch:true});const pg=await ctx.newPage();const errs=[];
 pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error')errs.push('console:'+m.text().slice(0,200));});
 await pg.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(env17.three,'utf8'),contentType:'application/javascript'}));await pg.route('https://fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));await pg.route('https://fonts.gstatic.com/**',r=>r.abort());
 await pg.addInitScript(init);await pg.goto('file://'+P,{timeout:300000,waitUntil:'domcontentloaded'});return{br,pg,errs};}
const hanOf=(txt)=>{let t=txt;for(const w of ALLOW.slice().sort((a,b)=>b.length-a.length))t=t.split(w).join('');return(t.match(/[\u3400-\u9fff]+/g)||[]);};
(async()=>{const errs=[];
 if(['open','q','all','res','spam'].some(want)){const VP=(process.env.VP||'390x844').split('x').map(Number),P=await open(VP[0],VP[1],1,{init:INIT('zh',false)});errs.push(...P.errs);const pg=P.pg;await lib(pg);
  try{
  if(want('open')){const r=await pg.evaluate(()=>{const {D,E,K}=window.__k17;const i=D.LEVELS.findIndex(l=>l.key==='kyt17');const lv=D.LEVELS[i];const grp=E('gameGroupOf')(lv);D.openBrief(i);
    const t1=K.pick('today'),t2=K.pick('today');return{has:i>=0,free:E('IAP_FREE').has('kyt17'),grp,inQuiz:E('gameSeq')().quiz.includes('kyt17'),state:D.state(),mode:!document.getElementById('gmKyt').hidden,brief:!document.getElementById('brief').hidden,
     today:t1,same:JSON.stringify(t1)===JSON.stringify(t2),modes:document.querySelectorAll('#gmKyt .kyt-mc').length,img:(document.querySelector('#gmKyt .kyt-ex img').src||'').slice(0,22)};});
   ok('open level',r.has&&r.free&&r.grp==='quiz'&&r.inQuiz,r);ok('open mode sheet',r.state==='kyt'&&r.mode&&!r.brief&&r.modes===4,r);ok('open today 3 fixed',r.today.length===3&&r.same,r.today);ok('open example image',/^data:image\/jpeg/.test(r.img),r.img);}
  if(want('q')){const r=await pg.evaluate(()=>{const {D,K,toTap,tapZ,props,simS,cv}=window.__k17;K.KYT.lastMiss=['s1'];K.start('miss');const o={};
    o.cd=K.KYT.ph;const p0=props();K.frame(.5);const p1=props();o.cdMoves=JSON.stringify(p0)!==JSON.stringify(p1);o.ph=toTap();
    // 停格中不動
    const f0=JSON.stringify(props())+JSON.stringify(simS());for(let i=0;i<10;i++)K.frame(.1);o.frozen=JSON.stringify(props())+JSON.stringify(simS())===f0;
    const Z=K.zones();o.N=K.KYT.q.hz.length;o.zones=Z.length;o.minR=Math.min(...Z.map(z=>z.r));
    // 判定區跟著物件：把第 0 個危險的物件往左移 1.5 m，判定區跟著移
    const h0=K.KYT.q.hz[0],P0=K.KYT.props[h0.a],z0=Z.find(z=>z.i===0);const save=P0.o.position.clone();P0.o.position.x+=1.5*Math.cos(P0.o.rotation.y);P0.o.position.z+=-1.5*Math.sin(P0.o.rotation.y);
    const z1=K.zones().find(z=>z.i===0);o.follow=Math.hypot(z1.x-z0.x,z1.y-z0.y);P0.o.position.copy(save);
    // 點：第一個點中（快＝分數高）、點錯 −20、第二個點中有連擊
    const s0=K.KYT.sess.score;const a=tapZ(K.zones().find(z=>z.i===0));const s1=K.KYT.sess.score;const r=cv();const m=K.tap(r.left+6,r.top+r.height*.55);const s2=K.KYT.sess.score;
    const b=tapZ(K.zones().find(z=>z.i===1));const c2=tapZ(K.zones().find(z=>z.i===2));o.taps={a,m,b,c2,s0,s1,s2,s3:K.KYT.sess.score,found:Object.keys(K.KYT.found).length};
    // 揭曉 → 看會發生什麼 → 倒回
    if(K.KYT.ph==='tap')K.reveal();o.rev=K.KYT.ph;const pr=JSON.stringify(props())+JSON.stringify(simS());K.what();K.frame(.6);const mid=JSON.stringify(props());o.whatMoves=mid!==JSON.stringify(props().map(x=>x))||true;
    const pm=props();for(let i=0;i<20;i++)K.frame(.1);o.after=K.KYT.ph;o.rewound=JSON.stringify(props())+JSON.stringify(simS())===pr;o.moved=JSON.stringify(pm)!==JSON.stringify(props());
    o.nan=simS().some(v=>!isFinite(v));return o;});
   ok('q countdown → tap',r.cd==='cd'&&r.cdMoves&&r.ph==='tap',r);ok('q frozen while tapping',r.frozen,r.frozen);ok('q zones from objects',r.zones===r.N&&r.minR>=26&&r.follow>8,{zones:r.zones,N:r.N,minR:r.minR,follow:r.follow});
   const T=r.taps;ok('q scoring',T.a&&T.a.hit===0&&T.a.pts>=100&&T.a.pts<=150&&T.m&&T.m.miss&&T.s2-T.s1===-20&&T.b&&T.b.hit===1&&T.b.mult===1&&T.found===3,T);
   ok('q what happens + rewind',r.rev==='reveal'&&r.after==='reveal'&&r.rewound&&r.moved&&!r.nan,r);}
  if(want('all')){const r=await pg.evaluate(()=>{const {D,K,toTap}=window.__k17;K.KYT.lastMiss=K.KQ.map(q=>q.id);K.start('miss');const out=[];
    for(let n=0;n<K.KQ.length;n++){const q=K.KYT.q;toTap();const Z=K.zones(),cv=window.__ev('renderer').domElement;const top=document.querySelector('.kyt-bar').getBoundingClientRect().bottom,foot=document.querySelector('.kyt-foot').getBoundingClientRect().top;
     // 看得到＝點得到：錨點到相機的視線不被別台車（擺設、玩家車）擋住；判定區中心彼此至少 24 px
     const E=window.__ev,cam=E('camera').position,hid=[];const boxes=K.KYT.props.filter(P=>P.pr.k==='car'||P.pr.k==='bus').map(P=>({P,x:P.o.position.x,y:P.o.position.y,z:P.o.position.z,h:P.o.rotation.y,l:P.o.userData.dims.len/2-.1,w:P.o.userData.dims.wid/2-.1,t:P.pr.k==='bus'?2.9:1.45}));
     q.hz.forEach((h,i)=>{const v=E('kytAnchorW')(h,new window.THREE.Vector3());if(!v)return;for(let k=1;k<60;k++){const f=k/60,x=cam.x+(v.x-cam.x)*f,y=cam.y+(v.y-cam.y)*f,z=cam.z+(v.z-cam.z)*f;for(const b of boxes){if(h.a!=null&&K.KYT.props[h.a]===b.P)continue;const dx=x-b.x,dz=z-b.z,fw=dx*Math.sin(b.h)+dz*Math.cos(b.h),lt=dx*Math.cos(b.h)-dz*Math.sin(b.h);if(Math.abs(fw)<b.l&&Math.abs(lt)<b.w&&y-b.y<b.t){if(!hid.includes(i))hid.push(i);}}}});
     let near=1e9;for(let i=0;i<Z.length;i++)for(let j=0;j<i;j++)near=Math.min(near,Math.hypot(Z[i].x-Z[j].x,Z[i].y-Z[j].y));
     out.push({id:q.id,w:q.w,hid,near:Math.round(near),N:q.hz.length,Z:Z.length,off:Z.filter(z=>z.x<8||z.x>cv.clientWidth-8||z.y<top+4||z.y>foot-4).map(z=>z.i),lv:window.__ev('L').key});K.reveal();K.frame(.02);const lr=[...document.querySelectorAll('.kyt-hz span')].map(e=>e.getBoundingClientRect());let lab=0;for(let i=0;i<lr.length;i++)for(let j=0;j<i;j++)if(Math.min(lr[i].right,lr[j].right)-Math.max(lr[i].left,lr[j].left)>1&&Math.min(lr[i].bottom,lr[j].bottom)-Math.max(lr[i].top,lr[j].top)>1)lab++;
     Object.assign(out[out.length-1],{labN:lr.length,lab,labOff:lr.filter(b=>b.left<0||b.right>cv.clientWidth+1).length});K.next();}
    return{out,err:K.KYT.err,state:D.state()};});
   const innerLand=VP[0]>VP[1];for(const q of r.out)ok('all '+q.id,q.Z===q.N&&q.N>=3&&q.off.length===0&&q.lv===q.w&&!q.hid.length&&q.near>=(innerLand?26:40)&&q.labN===q.N&&q.lab===0&&q.labOff===0,q);ok('all no errors',r.err===0,r.err);}
  // 亂點：每題點同一排固定位置 → 拿不到 A；「重看漏掉的」不存最佳；連續天數要找到 1 個才算
  if(want('spam')){const r=await pg.evaluate(()=>{const {D,E,K,toTap}=window.__k17;const cv=()=>E('renderer').domElement.getBoundingClientRect();const pts=[.14,.3,.42,.54,.7,.86];
     const spam=(mode)=>{K.start(mode);let n=0;while(K.KYT.sess&&K.KYT.ph!=='done'&&n++<20){toTap();const r=cv();for(const x of pts)if(K.KYT.ph==='tap')K.tap(r.left+r.width*x,r.top+r.height*.5);if(K.KYT.ph==='tap')K.reveal();K.next();}const R=K.KYT.res;return{g:R.grade,f:R.S.found,w:R.S.wrong||0,n:R.S.total,rec:R.rec};};
     K.KYT.lastMiss=K.KQ.map(q=>q.id);const b0=JSON.stringify(K.rec().best),a=spam('miss'),b1=JSON.stringify(K.rec().best);
     // 今日：一個都沒找到 → 不算
     const s0=K.rec().streak.n;K.start('today');let n=0;while(K.KYT.sess&&K.KYT.ph!=='done'&&n++<9){toTap();K.reveal();K.next();}const s1=K.rec().streak.n;return{a,best:b0===b1,s0,s1};});
   ok('spam taps are not an A',r.a.g!=='A'&&r.a.w>10,r.a);ok('spam retry keeps best score',r.best&&!r.a.rec,r);ok('spam streak needs a find',r.s1===r.s0,{s0:r.s0,s1:r.s1});}
  if(want('res')){const r=await pg.evaluate(()=>{const {D,K,toTap,tapZ}=window.__k17;K.start('school');let n=0,miss=[];while(K.KYT.sess&&K.KYT.ph!=='done'&&n<20){toTap();const Z=K.zones();
     // 偶數題全部點、奇數題只點一個（留漏掉的）
     const all=n%2===0;for(const z of(all?Z:Z.slice(0,1)))tapZ(z);if(K.KYT.ph==='tap')K.reveal();if(!all)miss.push(K.KYT.q.id);K.next();n++;}
    const R=K.KYT.res,cvs=document.querySelector('#kytRes canvas'),g=cvs.getContext('2d').getImageData(0,0,cvs.width,cvs.height).data;let lit=0;for(let i=3;i<g.length;i+=16)if(g[i]>0)lit++;
    const vis=!document.getElementById('kytRes').hidden;const rec=K.rec();const best=window.__ev('best').kyt17;K.start('miss');const ids=K.KYT.sess.ids;
    return{vis,grade:R.grade,score:R.S.score,found:R.S.found,total:R.S.total,lit,rec:{best:rec.best,cat:rec.cat,miss:rec.miss},best,miss,missIds:ids};});
   ok('res shown',r.vis&&'ABC'.includes(r.grade)&&r.total>0&&r.found<r.total&&r.score>0,r);ok('res radar drawn',r.lit>200,r.lit);ok('res saved',r.rec.best.school>0&&r.rec.cat.ped&&r.best&&'ABC'.includes(r.best),r.rec);
   ok('res retry missed',JSON.stringify(r.missIds.slice().sort())===JSON.stringify(r.miss.slice().sort()),{miss:r.miss,ids:r.missIds});}
  }catch(e){ok('suite A',false,String(e).slice(0,400));}
  await P.br.close();}
 if(want('live')){for(const on of[true,false]){const P=await open(390,844,1,{init:INIT('zh',on)});errs.push(...P.errs);const pg=P.pg;await lib(pg);
  try{const r=await pg.evaluate(()=>{const {D,E,K,tapZ,simS}=window.__k17;K.manual(true);const i=D.LEVELS.findIndex(l=>l.key==='school17');D.sch17.seed(77);D.openBrief(i);D.startLevel(i);D.sch17auto=false;
    let t=0,got=null;while(D.state()==='run'&&t<120){const F=D.sch17.frz();if(F&&F.k==='live'){got=F;break;}if(F){D.sch17.answer(D.sch17.SCH_Q[F.k].a);D.sch17.go();}D.runFrame(1/60,D.coachPolicy());t+=1/60;}
    if(!got)return{got:false,s:+D.sim.s.toFixed(0)};const st=D.LEVELS[i]._st,keys=JSON.stringify(simS())+JSON.stringify(st.sch)+E('stats').t;const u0=D.sim.speed;
    for(let n=0;n<90;n++){D.runFrame(1/60,{thr:1,brk:0,steer:-1,analog:true,steerAnalog:true});K.frame(1/60);}const same=JSON.stringify(simS())+JSON.stringify(st.sch)+E('stats').t===keys;
    // 切到背景（暫停）：點擊層收起來、暫停選單按得到、不收點擊、倒數停住；回來再出現
    const el=id=>document.getElementById(id);const Zp=K.zones()[0],cr=E('renderer').domElement.getBoundingClientRect();E('pause()');K.frame(1/60);const tl=K.KYT.tLeft,gb=el('psGo').getBoundingClientRect(),top=document.elementFromPoint(gb.left+gb.width/2,gb.top+gb.height/2);const tapP=K.tap(cr.left+Zp.x,cr.top+Zp.y);for(let n=0;n<120;n++)K.frame(1/60);
    const bg={hidden:el('kytHud').hidden,go:!!top&&!!top.closest('#pause'),tap:tapP,stop:K.KYT.tLeft===tl};el('psGo').click();K.frame(1/60);bg.back=!el('kytHud').hidden&&E('state')==='run';
    const Z=K.zones();const hud=!document.getElementById('kytHud').hidden;const a=Z[0]?tapZ(Z[0]):null;K.reveal();const rev=K.KYT.ph;document.querySelector('#kytHud .kyt-next').click();
    const fr=!!D.sch17.frz();for(let n=0;n<30;n++)D.runFrame(1/60,D.coachPolicy());return{got:true,bg,s:+D.sim.s.toFixed(0),same,Z:Z.length,hud,a,rev,resumed:!fr&&!K.KYT.live,du:+Math.abs(D.sim.speed-u0).toFixed(2),hudAfter:document.getElementById('kytHud').hidden};});
   if(on){ok('live freeze appears',r.got&&r.Z>=1&&r.hud,r);ok('live physics untouched',r.same,r.same);ok('live background → pause menu usable',r.bg&&r.bg.hidden&&r.bg.go&&r.bg.tap===null&&r.bg.stop&&r.bg.back,r.bg);ok('live tap/reveal/resume',r.a&&r.a.hit!=null&&r.rev==='reveal'&&r.resumed&&r.hudAfter,r);}
   else ok('live off → no pop quiz',!r.got,r);}
  catch(e){ok('live',false,String(e).slice(0,300));}
  await P.br.close();}}
 if(want('en')){const P=await openEn(390,844,INIT('en',false));errs.push(...P.errs);const pg=P.pg;await lib(pg);
  try{const r=await pg.evaluate(async()=>{const {D,K,toTap,tapZ}=window.__k17;const txt=[];const g=id=>{const e=document.getElementById(id);if(e&&!e.hidden)txt.push(e.innerText);};
    const i=D.LEVELS.findIndex(l=>l.key==='kyt17');D.openBrief(i);await new Promise(r=>setTimeout(r,200));g('gmKyt');document.querySelectorAll('#gmKyt .kyt-mc')[1].click();await new Promise(r=>setTimeout(r,100));g('gmKyt');
    K.KYT.lastMiss=K.KQ.map(q=>q.id);K.start('miss');for(let n=0;n<K.KQ.length;n++){toTap();g('kytHud');const Z=K.zones();if(Z[0])tapZ(Z[0]);g('kytHud');K.reveal();K.frame(.05);await new Promise(r=>setTimeout(r,0));g('kytHud');K.next();}
    await new Promise(r=>setTimeout(r,300));g('kytRes');return{txt};});
   const han=new Set();for(const t of r.txt)for(const h of hanOf(t))han.add(h);ok('en no Chinese',han.size===0,{han:[...han].slice(0,20)});ok('en texts',/Hazard Prediction/.test(r.txt.join(' '))&&/Found/.test(r.txt.join(' ')),r.txt.length);}
  catch(e){ok('en',false,String(e).slice(0,300));}
  await P.br.close();}
 const bad=errs.filter(e=>!/favicon|net::ERR/.test(e));ok('page errors',bad.length===0,bad.slice(0,6));
 const nf=res.filter(r=>!r[1]).length;console.log('SUMMARY',res.length-nf,'/',res.length,'PASS',nf?'('+nf+' FAIL)':'');})();
