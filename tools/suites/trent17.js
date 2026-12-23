// [1.7-RENT] 新玩法 2「租車到還車」：流程走得完（櫃台 → 繞車 → 簽名 → 車內 → 開車＋自助加油 → 還車檢查 → 結算）、舊傷找齊與漏看計分、
// 部位「看過」判定、車損（[1.6.1-CRASH] 四區／本段備用累計）與油量結算正確、完整版鎖（App 模式未購買有效、網頁版全開、對照表多一列）、
// 不同車款部位都找得到且貼得上、英文沒有中文殘留
// 用法：node tools/suites/trent17.js（先 cd tools && node gen_pages.js）；ONLY=flow,pick,bill,cars,view,ev,fix,lock,en 只跑部分
const {chromium}=require('playwright-core');const fs=require('fs'),path=require('path');
const env=require('../lib/env');
const ONLY=(process.env.ONLY||'flow,pick,bill,cars,view,ev,fix,lock,en').split(',');const want=k=>ONLY.includes(k);
const R=[];const ok=(name,cond,info)=>{R.push([name,!!cond]);console.log((cond?'PASS ':'FAIL ')+name+(info!=null?'  '+(typeof info==='string'?info:JSON.stringify(info)).slice(0,400):''));};
const route=async pg=>{await pg.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(env.three,'utf8'),contentType:'application/javascript'}));await pg.route('https://fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));};
const OKW=JSON.parse(fs.readFileSync(path.join(__dirname,'l10n_ok.json'),'utf8')).concat(['レギュラー','ハイオク','軽油','満タン','精算機','領収書','現金','クレジットカード','セルフ','「軽」','道場レンタカー','返却チェック','スタンプカード']).sort((a,b)=>b.length-a.length);
const HAN=/[\u3040-\u30ff\u3400-\u9fff\uf900-\ufaff\uff01-\uff60]/;
(async()=>{const br=await chromium.launch({executablePath:env.exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
 const open=async(file,extra,vp)=>{const ctx=await br.newContext({viewport:vp||{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});const pg=await ctx.newPage();
  pg.on('pageerror',e=>errs.push(file+': '+e.message));if(extra)await pg.addInitScript(extra);await route(pg);
  await pg.goto('file://'+env.WORK+'/'+file,{timeout:240000,waitUntil:'domcontentloaded'});await pg.waitForFunction(()=>window.__dojo&&window.__dojo.r17&&window.__bootOK,null,{timeout:240000});await pg.waitForTimeout(500);return[ctx,pg];};
 // 簡介 → 櫃台三題（前兩題先選錯）→ 繞車（找到除了 skip 以外的舊傷、看過全部部位）→ 簽名 → 車內確認；回傳狀態
 const PICK=async(pg,o)=>pg.evaluate(async o=>{const D=window.__dojo,r=D.r17,Rr=r.R17,w=ms=>new Promise(x=>setTimeout(x,ms));const out={};
  r.clearStore&&o.clear&&r.clearStore();r.seed(o.seed||11);r.openBrief(r.idx());await w(300);out.brief=!!document.getElementById('r17Brief')&&!!document.getElementById('r17Go')&&document.getElementById('brGo').style.display==='none';
  document.getElementById('r17Go').click();await w(200);out.desk=Rr.phase==='desk';out.spots=Rr.spots.map(s=>s.id);out.traps=Rr.spots.filter(s=>s.sp.trap).length;
  out.w1=r.r17DeskPick(1);out.w1txt=(document.getElementById('r17X')||{}).innerText||'';r.r17DeskPick(0);r.r17DeskNext();r.r17DeskPick(2);r.r17DeskPick(0);r.r17DeskNext();r.r17DeskPick(o.plan==null?1:o.plan);r.r17DeskNext();await w(500);
  out.walk=Rr.phase==='walk';out.deskMis=Rr.desk.mis;out.plan=Rr.desk.plan;
  // 部位看過：每個部位的代表點都把相機擺好、跑 ViewTick
  const C=Rr.cam,H=Rr.shape.y1,zc=(Rr.shape.z0+Rr.shape.z1)/2;const need=id=>(D.r17.R17_SPOT.find(x=>x.id===id)||{}).need;
  const aim=async id=>{const h=r.r17PL(id);if(!h)return false;const p=h.pl;C.open=null;C.zoom=false;C.focus=p.clone();C.fc=p.clone();C.az=C.azT=/g$/.test(id)?Math.sign(p.x)*Math.PI*0.8:Math.atan2(p.x,p.z-zc);C.dist=C.distT=2.8;const n=need(id);
   C.y=C.yT=n==='hi'?H+2.1:(n==='lo'||n==='low'||n==='loGate')?0.42:1.3;if(n==='zoom'){C.zoom=true;C.dist=C.distT=4;}if(n==='door'||n==='gate'){r.r17View('O');C.az=C.azT;C.y=C.yT;C.dist=C.distT;C.fc=C.focus&&C.focus.clone();}
   await w(120);for(let k=0;k<7;k++){r.r17ViewTick(0.1);}return!!Rr.view[id];};
  out.viewed={};if(o.view)for(const P of D.r17.R17_PART)for(const id of P.pts)if(r.r17PL(id))out.viewed[id]=await aim(id);
  out.partOk=Object.assign({},Rr.partOk);
  // 舊傷：相機對準、用畫面座標點（r17Tap）；skip 的那處不點
  out.tap={};for(const s of Rr.spots){if(o.skip&&o.skip.includes(s.id))continue;for(let t=0;t<4&&!Rr.found[s.id];t++){await aim(s.id);await w(60+t*250);const q=r.r17Scr(s.mesh.getWorldPosition(new THREE.Vector3()));out.tap[s.id]=r.r17Tap(q.x,q.y);if(t)console.log('點第 '+(t+1)+' 次 '+s.id);}}   // 車門、尾門打開的動畫照真實時間跑：機器慢的時候還沒開好就點會落空（人也會再點一次）
  // 泥巴：不扣分
  const d=Rr.decoys[0];if(d){const p=d.h.pl;C.open=null;C.focus=p.clone();C.fc=p.clone();C.az=C.azT=Math.sign(p.x)*Math.PI/2;C.y=C.yT=0.8;C.dist=C.distT=2.8;await w(150);const q=r.r17Scr(d.mesh.getWorldPosition(new THREE.Vector3()));out.decoy=r.r17Tap(q.x,q.y);}
  out.found=Object.keys(Rr.found);out.photos=Object.values(Rr.photos).filter(Boolean).map(u=>u.length);out.score=Rr.score;out.allView=Rr.allViewBonus;
  r.r17WalkDone(true);await w(200);out.sign=Rr.phase==='sign'&&!!document.getElementById('r17Pad');
  // 簽名：在畫布上拖一筆
  const cv=document.getElementById('r17Pad'),b=cv.getBoundingClientRect();const ev=(t,x,y)=>cv.dispatchEvent(new PointerEvent(t,{bubbles:true,clientX:b.left+x,clientY:b.top+y,pointerId:7,pointerType:'touch'}));
  ev('pointerdown',20,40);for(let i=1;i<=20;i++)ev('pointermove',20+i*14,40+Math.sin(i)*20);ev('pointerup',300,40);out.signEnabled=!document.getElementById('r17Signed').disabled;
  document.getElementById('r17Signed').click();await w(200);out.inner=Rr.phase==='inner';
  out.departDis=document.getElementById('r17Depart').disabled;
  document.getElementById('r17cFuel').click();document.getElementById('r17cEtc').click();const se=document.getElementById('r17Seat');se.value=65;se.dispatchEvent(new Event('input',{bubbles:true}));
  const mb=document.getElementById('r17Mir'),mr=mb.getBoundingClientRect(),me=(t,x,y)=>mb.dispatchEvent(new PointerEvent(t,{bubbles:true,clientX:mr.left+x,clientY:mr.top+y,pointerId:8,pointerType:'touch'}));me('pointerdown',60,20);me('pointermove',86,2);me('pointerup',86,2);
  document.getElementById('r17StL').click();out.egg=Rr.egg&&/雨刷|wipers/i.test(document.getElementById('r17BMsg').innerText);document.getElementById('r17StR').click();
  out.inner5=['fuel','etc','seat','mir','blink'].map(k=>Rr.inner[k]);out.departOk=!document.getElementById('r17Depart').disabled;return out;},o);
 // 開車：手動模式＋教練開；碰到加油畫面就照正解點完、按「拿收據」；到還車
 const DRIVE=async(pg,o)=>pg.evaluate(async o=>{const D=window.__dojo,r=D.r17,Rr=r.R17,V=D.svc16,w=ms=>new Promise(x=>setTimeout(x,ms));const out={fuelOpened:false,svcSteps:0};
  document.getElementById('r17Depart').click();await w(100);out.run=D.state()==='run'&&D.L().key==='rent17';out.decals=Rr.decals.filter(m=>m.parent).length;
  D.manual=true;let t=0;const dt=1/60;
  while(t<420&&D.state()==='run'){if(Rr.fuelOpen){out.fuelOpened=true;if(o.noFuel){r.r17FuelDone(false);out.quit=D.L()._st.g.r17.quit;}else{const c=V.SVC_SC[V.SVC.k];if(c&&V.SVC.k){for(let i=0;i<c.steps.length;i++){const S=c.steps[i];if(S.pad){V.svcKey('5');V.svcKey('OK');}else V.svcPick(S.a);V.svcNext();out.svcSteps++;}
     const b=document.getElementById('r17FuelGo');out.fuelBtn=!!b;if(b)b.click();}}}
   if(o.bump&&!out.bumped&&D.sim.s>200){window.__dojo.r17.R17.z[0]=0.35;out.bumped=true;}
   const f=D.coachPolicy();D.runFrame(dt,f);t+=dt;if(Math.round(t*60)%600===0){(out.tr=out.tr||[]).push(Math.round(D.sim.s));await w(0);}}
  D.manual=false;const g=D.L()._st.g||{};out.t=+t.toFixed(1);out.s=+D.sim.s.toFixed(1);out.d=+D.sim.d.toFixed(2);out.dpsi=+(((D.sim.psi-D.sim.roadH+Math.PI*3)%(Math.PI*2))-Math.PI).toFixed(2);out.kmh=+(D.sim.speed*3.6).toFixed(1);out.state=D.state();out.fu=g.r17&&g.r17.fu;out.exOk=g.r17&&g.r17.exOk;out.exV=g.r17&&g.r17.exV;out.pk=g.r17&&g.r17.pk;
  out.viol=(D.lastResult()||{}).grade;await w(700);out.phase=Rr.phase;out.retCard=!!document.getElementById('r17RtA');return out;},o);
 const RET=async(pg,etc)=>pg.evaluate(async etc=>{const D=window.__dojo,r=D.r17,Rr=r.R17,w=ms=>new Promise(x=>setTimeout(x,ms));const bt=document.getElementById(etc?'r17RtA':'r17RtB');if(!bt)return{err:'no return card',items:[],missed:[],txt:''};bt.click();await w(300);const ck=Rr.phase==='check';
  let li=0;for(let k=0;k<40&&li<4&&Rr.phase==='check';k++){await w(300);li=document.querySelectorAll('#r17Chk li').length;}r.r17SettleOpen();await w(1800);const L=Rr.lastRun||{};const sh=document.getElementById('r17Sheet');sh.scrollTop=sh.scrollHeight;await w(80);const scroll=Math.round(document.querySelector('.r17-fin').getBoundingClientRect().top-document.querySelector('.r17-what').getBoundingClientRect().bottom),dim=document.querySelectorAll('.r17-scard2 .old').length;
  return{ck,li,scroll,dim,phase:Rr.phase,grade:L.grade,stamped:L.stamped,total:L.total,items:L.items,missed:L.missed,fueled:L.fueled,late:L.late,txt:document.getElementById('r17Sheet').innerText,stamps:Rr.store.stamps.length,
   stampOn:!!document.querySelector('#r17Stamp.on'),virtual:/虛擬金額|Virtual amounts/.test(document.getElementById('r17Sheet').innerText)};},etc);
 if(want('flow')){const[ctx,pg]=await open('test.html',`try{localStorage.removeItem('snowdojo.rent17')}catch(e){}`);
  const lv=await pg.evaluate(()=>{const D=window.__dojo,i=D.r17.idx(),L=D.LEVELS[i];return{i,group:L&&L.group,key:L&&L.key,free:typeof D.IAP_FREE!=='undefined'&&D.IAP_FREE.has('rent17')};});
  ok('level rent17 registered in 情境玩法 group, not free',lv.i>=0&&lv.group==='play17'&&!lv.free,lv);
  const a=await PICK(pg,{seed:11,view:true,skip:null,clear:true});
  ok('brief: timeline + go/return-only buttons',a.brief,a.brief);ok('desk opens with 3–5 old marks (≥1 trap)',a.desk&&a.spots.length>=3&&a.spots.length<=5&&a.traps>=1,{n:a.spots,traps:a.traps});
  ok('desk wrong answer explains (international permit not valid)',a.w1===false&&/國際駕照/.test(a.w1txt),a.w1txt.slice(0,40));ok('walk-around opens after desk; plan cdw',a.walk&&a.plan==='cdw'&&a.deskMis===2,{walk:a.walk,plan:a.plan,mis:a.deskMis});
  const vk=Object.keys(a.viewed),vOk=vk.filter(k=>a.viewed[k]);ok('every part point can be "viewed" with the right camera',vk.length>=18&&vOk.length===vk.length,{n:vk.length,miss:vk.filter(k=>!a.viewed[k])});
  ok('all parts checked bonus',a.allView&&Object.values(a.partOk).every(v=>v===true||v==='na'),a.partOk);
  ok('every old mark found by tapping it on screen',a.spots.every(id=>a.tap[id]==='found'),a.tap);ok('photo thumbnail taken per find',a.photos.length===a.spots.length&&a.photos.every(n=>n>2000),a.photos);
  ok('decoy (mud) explains, no penalty',a.decoy==='decoy',a.decoy);ok('sign pad + signed → cabin',a.sign&&a.signEnabled&&a.inner,{s:a.sign,e:a.signEnabled,i:a.inner});
  ok('cabin: depart locked until all 5, wiper easter egg',a.departDis&&a.egg&&a.inner5.every(Boolean)&&a.departOk,{d:a.departDis,egg:a.egg,i:a.inner5,ok:a.departOk});
  const d=await DRIVE(pg,{});ok('drive starts with decals on the car',d.run&&d.decals>=a.spots.length,{run:d.run,decals:d.decals});
  ok('stopped before the sidewalk (no violation)',d.exOk&&!d.exV,{exOk:d.exOk,exV:d.exV});ok('self-service fuel screen opened and completed → full',d.fuelOpened&&d.fuelBtn&&d.fu===2,{o:d.fuelOpened,btn:d.fuelBtn,fu:d.fu,steps:d.svcSteps});
  ok('parked in the return bay → return flow',d.pk&&d.phase==='ret'&&d.retCard,{pk:d.pk,phase:d.phase,card:d.retCard,s:d.s,d:d.d,dpsi:d.dpsi,kmh:d.kmh,t:d.t,state:d.state});
  const r1=await RET(pg,true);ok('staff check list animates then settle',r1.ck&&r1.li>=4&&r1.phase==='done',{ck:r1.ck,li:r1.li,phase:r1.phase});
  ok('perfect run: A, ¥0, stamp, virtual label',r1.grade==='A'&&r1.total===0&&r1.stamped&&r1.stampOn&&r1.virtual&&r1.stamps===1,{g:r1.grade,t:r1.total,st:r1.stamped,on:r1.stampOn,v:r1.virtual,n:r1.stamps,txt:r1.txt.slice(0,200)});
  // 第二趟：漏拍一處舊傷、不加油、中途有前方車損 → B／C、NOC＋補油
  const b=await PICK(pg,{seed:23,view:false,skip:null});const skip=[b.spots[0]];await pg.evaluate(()=>{});
  const b2=await PICK(pg,{seed:23,view:false,skip});ok('second rental: one mark left unphotographed',b2.found.length===b2.spots.length-1&&!b2.found.includes(skip[0]),{found:b2.found,skip});
  const d2=await DRIVE(pg,{noFuel:true,bump:true});ok('closing the pump screen = leave without fuel; run still reaches return',d2.phase==='ret'&&d2.fu===0&&d2.fuelOpened,{phase:d2.phase,fu:d2.fu,t:d2.t,tr:d2.tr});
  const r2=await RET(pg,false);
  ok('missed mark charged as damage (NOC), not full → fuel fee, ETC left in car',r2.missed.includes(skip[0])&&r2.items.includes('noc')&&r2.items.includes('fuel')&&!r2.fueled,{missed:r2.missed,items:r2.items});
  ok('bill total = NOC 20,000 + fuel 3,080',r2.total===20000+14*220,r2.total);ok('not perfect: grade C, no new stamp',r2.grade==='C'&&!r2.stamped&&r2.stamps===1,{g:r2.grade,st:r2.stamped,n:r2.stamps});
  ok('no stamp this time: says what was missing, old stamp shown dimmed',/這次沒有蓋章，差：1 處舊傷沒拍到、有新的損傷、沒加滿油、ETC 卡忘了拔/.test(r2.txt)&&/之前得到/.test(r2.txt)&&r2.dim===1&&!r2.stampOn,{dim:r2.dim,on:r2.stampOn});ok('first stamp says it was earned this time',/這次蓋到第 1 個章/.test(r1.txt)&&r1.dim===0,r1.dim);ok('settlement scrolls to the end: last text fully above the buttons',r1.scroll>=0&&r2.scroll>=0,[r1.scroll,r2.scroll]);
  ok('receipt lists the missed mark and new front damage',/沒記錄|not recorded/.test(r2.txt)&&/車頭|Front/.test(r2.txt),r2.txt.slice(0,300));
  await ctx.close();}
 if(want('pick')){const[ctx,pg]=await open('test.html');   // 只練取車、只練還車
  const p=await pg.evaluate(async()=>{const D=window.__dojo,r=D.r17,Rr=r.R17,w=ms=>new Promise(x=>setTimeout(x,ms));r.seed(9);r.openBrief(r.idx());await w(300);document.getElementById('r17Pick').click();await w(300);const walk=Rr.phase==='walk';
   const s0=Rr.spots[0];r.r17Found(s0,s0.mesh.getWorldPosition(new THREE.Vector3()));const pn=r.R17_PART.find(P=>P.pts.includes(s0.id)||(s0.id.startsWith('mir')&&P.n===6)).n,row=[...document.querySelectorAll('#r17Parts .r17-pt')].find(x=>x.querySelector('i').textContent===String(pn));const seen={ok:Rr.partOk[pn]===true,cls:row.classList.contains('ok'),txt:row.innerText.replace(/\n/g,' '),cnt:document.getElementById('r17VCnt').textContent};
   r.r17WalkDone(true);await w(100);const b=document.getElementById('r17Signed');b.disabled=false;b.click();await w(100);const txt=document.getElementById('r17Sheet').innerText,ph=Rr.phase,n=Rr.spots.length;
   r.openBrief(r.idx());await w(200);document.getElementById('r17Ret').click();await w(200);return{walk,ph,n,txt,seen,st:D.state(),mode:Rr.mode,found:Object.keys(Rr.found).length===Rr.spots.length,dec:Rr.decals.length};});
  ok('pick-up only: walk → sign → result lists the missed marks',p.walk&&p.ph==='pickres'&&p.txt.includes('1／'+p.n)&&/沒拍到/.test(p.txt),p);ok('photographed part counts as checked: ✓, green, counter',p.seen.ok&&p.seen.cls&&/✓/.test(p.seen.txt)&&/舊傷/.test(p.seen.txt)&&/^[1-9]/.test(p.seen.cnt),p.seen);ok('return only: drives straight off with old marks already recorded',p.st==='run'&&p.mode==='ret'&&p.found&&p.dec>=3,{st:p.st,mode:p.mode,f:p.found,dec:p.dec});await ctx.close();}
 if(want('bill')){const[ctx,pg]=await open('test.html');
  const b=await pg.evaluate(()=>{const r=window.__dojo.r17,B=o=>r.r17Bill(Object.assign({plan:'cdw',missed:0,newAny:false,fueled:true,late:false},o)).total;
   const z=r.R17.z;z[0]=z[1]=z[2]=z[3]=0;const n0=r.r17NewDmg().any;z[2]=0.5;const n1=r.r17NewDmg();z[2]=0;window.__dojo.C161={z:[0,0.7,0,0]};const n2=r.r17NewDmg();delete window.__dojo.C161;
   return{clean:B({}),cdw:B({newAny:true}),full:B({newAny:true,plan:'full'}),none:B({missed:1,plan:'none'}),fuel:B({fueled:false}),late:B({late:true}),all:B({missed:2,plan:'none',fueled:false,late:true}),n0,n1,n2};});
  ok('bill: clean ¥0, CDW only NOC ¥20,000, full cover ¥0, none ¥70,000',b.clean===0&&b.cdw===20000&&b.full===0&&b.none===70000,b);
  ok('bill: fuel ¥3,080, late ¥1,650, all together',b.fuel===3080&&b.late===1650&&b.all===70000+3080+1650,b);
  ok('new damage: own zones and [1.6.1-CRASH] C161.z (rear severe)',!b.n0&&b.n1.any&&b.n1.zones[0].i===2&&b.n2.any&&b.n2.zones[0].i===1&&b.n2.zones[0].lv===2,{n1:b.n1,n2:b.n2});
  await ctx.close();}
 if(want('cars')){const[ctx,pg]=await open('test.html');
  const r=await pg.evaluate(async()=>{const D=window.__dojo,r=D.r17,w=ms=>new Promise(x=>setTimeout(x,ms));const out={};const cars=Object.keys(D.CARS);r.openBrief(r.idx());await w(200);
   for(const k of cars){D.setCar(k);await w(30);const n=r.r17Gen(100+cars.indexOf(k));const R=r.R17;const parts=D.r17.R17_PART.map(P=>P.pts.some(id=>R.cand[id])?1:0);
    const decal=R.spots.every(s=>s.mesh&&s.mesh.parent&&s.mesh.visible);const dims=D.car().userData.dims;
    // 位置要在車殼外框附近（不會飄在半空或跑進車裡）
    const visY=[];
    // 看得到的刮痕線（貼圖裡的亮線）最下面那條的高度，往下找到真的變黑的地方（頂點 pm 自己內插，不用遊戲裡的 r17Edge）
    const visGap=(m,h)=>{const im=h&&m.material.map.image,g=im.getContext('2d').getImageData(0,0,im.width,im.height).data;let lo=0;for(let y=0;y<im.height;y++){let n=0;for(let x=0;x<im.width;x++){const i=(y*im.width+x)*4;if(g[i]>235&&g[i+3]>235)n++;}if(n>=6)lo=y;}const vl=1-(lo+1)/im.height;
     const A=m.geometry.attributes.position,U=m.geometry.attributes.uv,p=new THREE.Vector3();let a=null,b=null;for(let i=0;i<A.count;i++){if(Math.abs(U.getX(i)-0.5)>0.12)continue;p.fromBufferAttribute(A,i).applyMatrix4(m.matrixWorld);D.car().worldToLocal(p);const q={v:U.getY(i),y:p.y,x:p.x};if(q.v<=vl+1e-6&&(!a||q.v>a.v))a=q;if(q.v>=vl-1e-6&&(!b||q.v<b.v))b=q;}
     if(!a)a=b;if(!b)b=a;if(!a)return null;const y0=b.v-a.v>1e-6?a.y+(b.y-a.y)*(vl-a.v)/(b.v-a.v):a.y;if(R.shape.edgeHow==='plate')return y0-R.shape.edge;
     const M2=r.r17Meshes(),t=[0,1,2,3,4].map(()=>new THREE.Vector3());for(let y=y0;y>0.15;y-=0.005){const k=r.r17Ray(M2,[a.x,y,R.shape.z0-1.2],[a.x,y,R.shape.z1]);const G=k&&k.o.geometry.attributes;if(!G||!G.pm)continue;[k.f.a,k.f.b,k.f.c].forEach((q,i)=>t[i].fromBufferAttribute(G.position,q));k.o.worldToLocal(t[3].copy(k.p));THREE.Triangle.getBarycoord(t[3],t[0],t[1],t[2],t[4]);
      if(G.pm.getX(k.f.a)*t[4].x+G.pm.getX(k.f.b)*t[4].y+G.pm.getX(k.f.c)*t[4].z<0.12)return y0-y;}return null;};
    const bad=R.spots.filter(s=>{const p=s.h.pl;return Math.abs(p.x)>dims.wid/2+0.15||p.y<0.05||p.y>dims.height+0.15||p.z>dims.front+0.15||p.z<-dims.rear-0.15;}).map(s=>s.id);
    const M=r.r17Meshes(),low=[],off=[];const car=D.car(),v=new THREE.Vector3();for(const sp of r.R17_SPOT){const h=R.cand[sp.id];if(!h)continue;const m=r.r17Decal(sp.k[0],h,r.r17Size({id:sp.id,kind:sp.k[0],h}),0,M,sp.id);if(m.userData.tri<(h.wheel?2:26))low.push(sp.id+':'+m.userData.tri);
     // 刮痕（真的畫出來的三角形）的中心要落在部位框裡；尾門下緣：刮痕下緣緊貼保險桿上方（0～5 cm）
     {const A=m.geometry.attributes.position,I=m.geometry.index;m.updateWorldMatrix(true,false);const c=new THREE.Vector3();let y0=1e9,y1=-1e9;for(let q=0;q<I.count;q++){v.fromBufferAttribute(A,I.getX(q)).applyMatrix4(m.matrixWorld);car.worldToLocal(v);c.add(v);y0=Math.min(y0,v.y);y1=Math.max(y1,v.y);}c.multiplyScalar(1/Math.max(1,I.count));
      const e=R.shape.edge;if(!r.r17InBox(r.r17PartBox(sp.id,R.shape),c,0.03))off.push(sp.id+'@'+[c.x,c.y,c.z].map(n=>n.toFixed(2)));if(sp.id==='tailLo'&&(y0<e-0.02||y0>e+0.05))off.push('tailLo gap '+(y0-e).toFixed(3));if(sp.id==='tailLo'){const vg=visGap(m,h);visY.push(vg==null?'none':+(vg*100).toFixed(1));if(vg==null||vg<-0.005||vg>0.055)off.push('tailLo visible gap '+vg);}if(sp.id==='scufR'&&(y1>e+0.06||y1<e-0.12))off.push('scufR gap '+(y1-e).toFixed(3));}
     if(!r.r17FitOk(sp.id,m)&&!h.wheel)off.push(sp.id+' on '+JSON.stringify(m.userData.own));m.parent.remove(m);m.geometry.dispose();}
    const none=(r.R17_NO[k]||[]);for(const sp of r.R17_SPOT)if(!R.cand[sp.id]&&!none.includes(sp.id)&&!/g$/.test(sp.id))off.push(sp.id+' missing');for(const id of none)if(R.cand[id])off.push(id+' should not exist');
    out[k]={n,low,off,visY,edge:+(R.shape.edge||0).toFixed(2)+(R.shape.edgeHow||''),use:Object.keys(R.cand).length-low.length,parts:parts.reduce((a,b)=>a+b,0),miss:D.r17.R17_PART.filter((P,i)=>!parts[i]).map(P=>P.n),decal,bad};}
   r.r17Reset();return out;});
  const bad=Object.entries(r).filter(([k,v])=>v.n<3||v.parts<9||!v.decal||v.bad.length||v.off.length||Object.keys(v).length&&v.use<16);ok('every car: ≥3 marks placed, ≥9 of 11 parts found, every mark sits inside its named part (tailgate edge right above the bumper)',bad.length===0,bad.length?bad:Object.fromEntries(Object.entries(r).map(([k,v])=>[k,v.parts+(v.miss.length?' miss '+v.miss:'')+(v.low.length?' low '+v.low:'')+' e'+v.edge+' 線離黑邊 '+v.visY+'cm'])));
  await ctx.close();}
 // 只用畫面上的按鈕和手指拖曳（不直接設鏡頭）：22 台都要能把部位全部看過，鏡頭全程在車外
 if(want('view')){const[ctx,pg]=await open('test.html');const res={};
  for(const k of await pg.evaluate(()=>Object.keys(window.__dojo.CARS))){res[k]=await pg.evaluate(async k=>{const D=window.__dojo,r=D.r17,R=r.R17,w=ms=>new Promise(x=>setTimeout(x,ms));D.settings.diff='std';D.setCar(k);r.seed(77);r.openBrief(r.idx());await w(120);document.getElementById('r17Pick').click();await w(120);
    const st=document.getElementById('r17Stage'),C=R.cam,S=R.shape;let near=9,at='',nv0=document.getElementById('r17VCnt').textContent;const chk=n=>{const p=D.car().worldToLocal(D.f24Dbg.camera().position.clone());if(p.y>S.y1+0.15)return;const d=Math.max(Math.abs(p.x)-S.wb,p.z>0?p.z-S.z1:S.z0-p.z);if(d<near){near=d;at=n;}};
    const run=(n,nm)=>{for(let i=0;i<n;i++){r.r17CamFrame(0.1);chk(nm);r.r17ViewTick(0.1);}};const b=st.getBoundingClientRect(),ev=(t,x,y)=>st.dispatchEvent(new PointerEvent(t,{bubbles:true,clientX:b.left+x,clientY:b.top+y,pointerId:9,pointerType:'touch'}));
    const drag=(deg,nm)=>{let left=Math.abs(deg);const dir=deg>0?-1:1;while(left>0.01){let x=200;ev('pointerdown',x,200);x+=dir*12;ev('pointermove',x,200);for(let i=0;i<10&&left>0.01;i++){const px=Math.min(6.2,left/180*Math.PI/0.0085);x+=dir*px;ev('pointermove',x,200);left-=px*0.0085*180/Math.PI;run(1,nm);}ev('pointerup',x,200);}};
    const btn=(v,nm)=>{document.querySelector('.r17-v[data-v="'+v+'"]').click();run(14,nm);};const face=a=>{const d=Math.atan2(Math.sin(a-C.az),Math.cos(a-C.az))*180/Math.PI;drag(d,'turn');run(8,'turn');};
    drag(380,'default');btn('H','H');drag(380,'H');btn('H','H');btn('D','D');drag(380,'D');btn('D','D');btn('Z','Z');drag(380,'Z');btn('Z','Z');
    face(1.57);btn('O','O');run(20,'O');btn('O','O');face(-1.57);btn('O','O');run(20,'O');btn('O','O');face(Math.PI);const lab=document.getElementById('r17OpenB').textContent;btn('O','gate');run(20,'gate');const gate=C.open==='gate';btn('D','gate>D');run(12,'gate>D');drag(380,'gate>D');
    const miss=r.R17_PART.filter(P=>R.partOk[P.n]!==true&&R.partOk[P.n]!=='na').map(P=>P.n),na=r.R17_PART.filter(P=>R.partOk[P.n]==='na').map(P=>P.n);const rows=[...document.querySelectorAll('#r17Parts .r17-pt')].map(e=>e.innerText.replace(/\s+/g,' '));const out={miss,na,near:+near.toFixed(2),at,gate,has:r.r17HasGate(),lab,cnt:document.getElementById('r17VCnt').textContent,nv0,r9:rows[8],r10:rows[9],r5:rows[4],r2:rows[1]};r.r17Reset();return out;},k);}
  const E=Object.entries(res),bad=E.filter(([k,v])=>v.miss.length);ok('every car: all parts get their ✓ using only the buttons and dragging',E.length>=22&&!bad.length,bad.length?bad:{n:E.length});
  const inb=E.filter(([k,v])=>v.near<0.3);ok('every car: camera never goes inside the car',!inb.length,inb.length?inb:Object.fromEntries(E.map(([k,v])=>[k,v.near])));
  const t=res.keitr;ok('kei truck: no side skirts / scuff plate, total shrinks to 9 from the start, drop gate and bed corners named',t&&t.na.join()==='5,10'&&/／9$/.test(t.cnt)&&/／9$/.test(t.nv0)&&/後擋板下緣/.test(t.r9)&&/沒有此部位/.test(t.r10)&&/沒有此部位/.test(t.r5)&&/貨斗後角/.test(t.r2)&&!t.gate,t);
  ok('other cars keep 11 parts',E.every(([k,v])=>k==='keitr'||/／11$/.test(v.cnt)),E.filter(([k,v])=>k!=='keitr'&&!/／11$/.test(v.cnt)));
  ok('trunk-lid cars say trunk lid; camper has a fixed rear wall (no tailgate to open)',['sed16','cpe16','rs15','ryusei'].every(k=>/行李廂蓋下緣/.test(res[k].r9)&&res[k].gate&&/行李廂蓋/.test(res[k].lab))&&/後牆下緣/.test(res.camper.r9)&&!res.camper.gate&&E.every(([k,v])=>v.gate===v.has),{sed16:res.sed16,camper:res.camper});await ctx.close();}
 // 電動車：不用加油（一張短卡、結算寫照約定、不扣分不收費）
 if(want('ev')){const[ctx,pg]=await open('test.html');const e=await pg.evaluate(async()=>{const D=window.__dojo,r=D.r17,R=r.R17,w=ms=>new Promise(x=>setTimeout(x,ms)),T=id=>(document.getElementById(id)||{}).innerText||'';const out={};D.setCar('ev15');r.seed(5);r.openBrief(r.idx());await w(250);out.brief=document.querySelector('.r17-tl').innerText.replace(/\s+/g,' ');out.goal=D.LEVELS[r.idx()].goal;
    document.getElementById('r17Pick').click();await w(150);R.mode='full';for(const s of R.spots)R.found[s.id]=1;r.r17InnerOpen();out.gauge=T('r17cFuel');document.getElementById('r17cFuel').click();out.gauge2=T('r17cFuel');for(const k of['etc','seat','mir','blink'])R.inner[k]=true;document.getElementById('r17cEtc').click();document.getElementById('r17StR').click();document.getElementById('r17Depart').disabled=false;document.getElementById('r17Depart').click();await w(100);
    out.card=R.phase==='ev'&&T('r17Sheet').replace(/\s+/g,' ');const go=document.getElementById('r17EvGo');out.locked=go.hidden;const o=[...document.querySelectorAll('#r17Sheet .svc-opt')];o[1].click();out.wrong=T('r17EvX');out.still=go.hidden;o[0].click();out.right=T('r17EvX');out.open=!go.hidden;out.mis=R.desk.mis;go.click();await w(100);out.run=D.state()==='run';
    D.manual=true;let t=0;while(t<420&&D.state()==='run'){const f=D.coachPolicy();D.runFrame(1/60,f);t+=1/60;if(R.fuelOpen){out.pump=true;break;}if(Math.round(t*60)%600===0)await w(0);}D.manual=false;out.t=+t.toFixed(0);await w(700);out.ret=R.phase;const a=document.getElementById('r17RtA');if(a){a.click();await w(200);r.r17SettleOpen();await w(1500);}out.last=R.lastRun;out.txt=T('r17Sheet').replace(/\s+/g,' ');
    D.setCar('sienta');r.openBrief(r.idx());await w(150);out.back=/加滿油/.test(document.querySelector('.r17-tl').innerText)&&/加滿油/.test(D.LEVELS[r.idx()].goal);return out;});
  ok('EV brief: no refuel step, goal says so; petrol car text comes back',/不用加油/.test(e.brief)&&/電動車不用加油/.test(e.goal)&&e.back,{b:e.brief,back:e.back});ok('EV: battery gauge, then one short card with a choice (wrong pick explains, no penalty)',/電量/.test(e.gauge)&&/電量足夠/.test(e.gauge2)&&e.card&&/不用加油/.test(e.card)&&e.locked&&/各家約定不同/.test(e.wrong)&&e.still&&/答對/.test(e.right)&&e.open&&e.mis===0,e);
  ok('EV: drives past the station without the pump screen',e.run&&!e.pump&&e.ret==='ret',{t:e.t,ret:e.ret,pump:e.pump});ok('EV settlement: 電量 照約定, ¥0, grade A',e.last&&e.last.grade==='A'&&e.last.total===0&&/電量 照約定 ✓/.test(e.txt)&&!/油量/.test(e.txt),{l:e.last,t:e.txt.slice(0,160)});await ctx.close();}
 // 車損：上一場撞凹的車殼不帶進來；撞凹後舊傷貼在新的表面上；逾時進位
 if(want('fix')){const[ctx,pg]=await open('test.html');const f=await pg.evaluate(async()=>{const D=window.__dojo,r=D.r17,R=r.R17,V=D.V21D,w=ms=>new Promise(x=>setTimeout(x,ms));const out={};D.setCar('sienta');r.seed(3);r.openBrief(r.idx());await w(200);
    const dent=()=>{const body=D.car().getObjectByProperty('isMesh',true);const big=r.r17Meshes().sort((a,b)=>b.geometry.attributes.position.count-a.geometry.attributes.position.count).find(o=>o.geometry.attributes.pm),g0=big.geometry,g=g0.clone(),P=g.attributes.position;for(let i=0;i<P.count;i++){const z=P.getZ(i);if(z<-1.4)P.setZ(i,-1.4+(z+1.4)*0.75);if(z>1.2)P.setZ(i,1.2+(z-1.2)*0.75);}g.computeBoundingSphere();g.computeBoundingBox();big.geometry=g;V.parts=[{o:big,g0}];V.dmg=0.8;return{big,g0};};
    const d=dent();let c=0;window.c161Seen=0;document.getElementById('r17Pick').click();await w(200);out.restored=d.big.geometry===d.g0&&V.dmg===0;out.seedPos=R.spots.map(s=>s.id+':'+s.h.pl.z.toFixed(2));
    // 開車撞凹後開還車檢查：重貼
    const gap=()=>{let mx=0;const M=r.r17Meshes();for(const s of R.spots){if(!s.mesh||s.h.wheel)continue;const A=s.mesh.geometry.attributes.position,N=s.mesh.geometry.attributes.normal,I=new Set(s.mesh.geometry.index.array),v=new THREE.Vector3(),n=new THREE.Vector3();s.mesh.updateWorldMatrix(true,false);for(const i of I){v.fromBufferAttribute(A,i).applyMatrix4(s.mesh.matrixWorld);n.fromBufferAttribute(N,i).transformDirection(s.mesh.matrixWorld);const rc=new THREE.Raycaster(v.clone().addScaledVector(n,0.02),n.clone().negate(),0,1),h=rc.intersectObjects(M,false)[0];mx=Math.max(mx,h?h.distance-0.02:1);}}return +mx.toFixed(3);};
    let sd=0;for(let q=1;q<60&&!sd;q++){r.r17Gen(q);if(R.spots.some(s=>s.id==='tailLo')&&R.spots.some(s=>/^bF/.test(s.id)))sd=q;}out.sd=sd;out.g0=gap();const d2=dent();out.g1=gap();R.sum={missed:[],nd:{zones:[{i:1,lv:2}],scr:0,any:true},fueled:true,late:true,m:17*60+0.4,viol:[],bill:{items:[],total:0},probs:1,grade:'B',mode:'full',plan:'cdw',found:R.spots.length,N:R.spots.length};r.r17CheckOpen();out.g2=gap();out.lost=R.spots.filter(s=>s.lost).map(s=>s.id+(s.mesh?'!':''));out.hm=r.r17HmR({late:true,m:17*60+0.4})+' '+r.r17HmR({late:false,m:17*60-0.4});r.r17Reset();V.dmg=0;d2.big.geometry=d2.g0;V.parts=null;return out;});
  ok('new rental: last run\'s dented body is restored before the walk-around',f.restored,f.seedPos);ok('return check after a crash: old marks re-laid on the dented body (no floating)',f.sd>0&&f.g0<0.03&&f.g1>0.05&&f.g2<0.03&&f.lost.every(x=>!x.endsWith('!')),f);ok('late by seconds shows 17:01, on time shows 16:59',f.hm==='17:01 16:59',f.hm);await ctx.close();}
 if(want('lock')){const[ctx,pg]=await open('test.html',`window.__APP=1;window.__IAP_FORCE=1;`);
  const r=await pg.evaluate(async()=>{const D=window.__dojo,r=D.r17,w=ms=>new Promise(x=>setTimeout(x,ms));const i=r.idx();const lk=D.iapLocked('rent17');
   const btn=[...document.querySelectorAll('#levels .lv')].find(b=>/租車到還車/.test(b.innerText));const icon=!!(btn&&btn.querySelector('.iap-lk'));
   D.startLevel(i);await w(150);const iap=document.getElementById('iapSheet');const sheet=!!iap&&!iap.hidden;const phase=r.R17.phase;
   const rows=[...document.querySelectorAll('#iapInc .iap-row')].map(x=>x.innerText.replace(/\n/g,' | '));const row=rows.find(t=>/^情境玩法/.test(t));const basic=rows.find(t=>/^暖身與基礎必練/.test(t));
   if(iap)D.iapClose&&D.iapClose();r.openBrief(i);await w(100);const brief=!document.getElementById('brief').hidden;return{lk,icon,sheet,phase,row,basic,brief};});
  ok('app unpaid: rent17 locked, lock icon in level list',r.lk&&r.icon,r);ok('app unpaid: starting opens the purchase sheet, no rental phase',r.sheet&&!r.phase,r);
  ok('compare sheet: counted in 情境玩法 row (free 1/4); basics row still ✓',!!r.row&&/1\/4/.test(r.row)&&/4/.test(r.row)&&!!r.basic&&!/\//.test(r.basic.split('|')[1]||''),{row:r.row,basic:r.basic});
  ok('app unpaid: brief stays closed',!r.brief,r.brief);await ctx.close();
  const[c2,p2]=await open('test.html');const w2=await p2.evaluate(async()=>{const D=window.__dojo,r=D.r17;const lk=D.iapLocked('rent17');r.openBrief(r.idx());await new Promise(x=>setTimeout(x,150));document.getElementById('r17Go').click();await new Promise(x=>setTimeout(x,150));return{lk,phase:r.R17.phase};});
  ok('web: everything open (no lock, rental starts)',!w2.lk&&w2.phase==='desk',w2);await c2.close();}
 if(want('en')){const[ctx,pg]=await open('en_test.html',`try{localStorage.removeItem('snowdojo.rent17')}catch(e){}`);
  const grab=()=>pg.evaluate(()=>{const out=[];for(const id of['brief','r17']){const e=document.getElementById(id);if(!e||e.hidden)continue;const c=e.cloneNode(true);c.querySelectorAll('[data-noi18n],[hidden]').forEach(n=>n.remove());document.body.appendChild(c);c.hidden=false;c.style.position='fixed';c.style.left='-9999px';c.style.width='390px';out.push(c.innerText);c.remove();}
   const pg=document.querySelector('.gm-prog span');if(pg&&!document.getElementById('hud').hidden)out.push(pg.textContent);const co=document.getElementById('coach');if(co&&!co.hidden)out.push(co.innerText);return out.join('\n');});
  const bad=t=>{let s=t;for(const w of OKW)s=s.split(w).join('');return[...new Set(s.split('\n').filter(l=>HAN.test(l)))];};const miss=[];
  await pg.evaluate(async()=>{const r=window.__dojo.r17;r.seed(5);r.openBrief(r.idx());await new Promise(x=>setTimeout(x,300));});miss.push(...bad(await grab()).map(l=>'brief: '+l));
  const cap=await pg.evaluate(()=>[...document.querySelectorAll('.r17-tl b')].map(b=>b.innerText));ok('en: step titles keep their capital letters (5th = Return)',cap[4]==='Return'&&cap.every(t=>/^[A-Z]/.test(t)),cap);
  await pg.evaluate(async()=>{document.getElementById('r17Go').click();await new Promise(x=>setTimeout(x,200));});miss.push(...bad(await grab()).map(l=>'desk: '+l));
  for(const st of['w','r','n','w','r','n','p','n']){await pg.evaluate(st=>{const r=window.__dojo.r17;if(st==='w')r.r17DeskPick(1);else if(st==='r')r.r17DeskPick(0);else if(st==='p')r.r17DeskPick(2);else r.r17DeskNext();},st);await pg.waitForTimeout(60);miss.push(...bad(await grab()).map(l=>'desk '+st+': '+l));}
  await pg.waitForTimeout(400);miss.push(...bad(await grab()).map(l=>'walk: '+l));
  const tap=await pg.evaluate(async()=>{const D=window.__dojo,r=D.r17,R=r.R17,C=R.cam,zc=(R.shape.z0+R.shape.z1)/2,H=R.shape.y1;const s=R.spots[0],p=s.h.pl;const n=s.sp.need;C.focus=p.clone();C.fc=p.clone();C.az=C.azT=/g$/.test(s.id)?Math.sign(p.x)*Math.PI*0.8:Math.atan2(p.x,p.z-zc);C.dist=C.distT=2.8;C.y=C.yT=n==='hi'?H+2.1:n==='near'||n==='zoom'||!n?1.3:0.42;
   if(n==='zoom')C.zoom=true;if(n==='door'||n==='gate')r.r17View('O');await new Promise(x=>setTimeout(x,200));const q=r.r17Scr(s.mesh.getWorldPosition(new THREE.Vector3()));return r.r17Tap(q.x,q.y);});
  await pg.waitForTimeout(100);miss.push(...bad(await grab()).map(l=>'walk found: '+l));
  await pg.evaluate(async()=>{const r=window.__dojo.r17;r.r17View('H');r.r17View('O');r.r17Hint();await new Promise(x=>setTimeout(x,100));});miss.push(...bad(await grab()).map(l=>'walk hint: '+l));
  await pg.evaluate(()=>{window.__dojo.r17.r17WalkDone(false);});await pg.waitForTimeout(100);miss.push(...bad(await grab()).map(l=>'confirm: '+l));
  await pg.evaluate(()=>{const b=document.getElementById('r17Leave');if(b)b.click();});await pg.waitForTimeout(150);miss.push(...bad(await grab()).map(l=>'sign: '+l));
  await pg.evaluate(()=>{window.__dojo.r17.r17InnerOpen();document.getElementById('r17StL').click();document.getElementById('r17cEtc').click();});await pg.waitForTimeout(100);miss.push(...bad(await grab()).map(l=>'cabin: '+l));
  // 結算（直接用假的結果）：漏拍、車損、沒加油、逾時、違規 → 全部文字
  await pg.evaluate(async()=>{const D=window.__dojo,r=D.r17,R=r.R17;R.mode='full';R.z=[0.4,0,0,0];R.fuelMis=2;R.egg=true;R.sum=r.r17Summary({g:{r17:{fu:0,frz:-400}}});R.sum.viol=[{txt:'沒有靠左（開在右側車道）'}];R.sum.probs+=1;R.sum.grade='C';R.ret={etc:false};R.phase='ret';
   r.r17SettleOpen();await new Promise(x=>setTimeout(x,1500));});miss.push(...bad(await grab()).map(l=>'settle: '+l));
  // 其他車款的部位名稱、電動車短卡
  for(const k of['keitr','camper','ryusei']){await pg.evaluate(async k=>{const D=window.__dojo,r=D.r17,R=r.R17,w=ms=>new Promise(x=>setTimeout(x,ms));D.setCar(k);r.seed(8);r.openBrief(r.idx());await w(200);document.getElementById('r17Pick').click();await w(300);for(const s of R.spots)r.r17Found(s,s.mesh.getWorldPosition(new THREE.Vector3()));R.cam.az=R.cam.azT=Math.PI;r.r17View('O');await w(150);},k);miss.push(...bad(await grab()).map(l=>k+': '+l));}
  await pg.evaluate(async()=>{const r=window.__dojo.r17;r.r17InnerOpen();document.getElementById('r17cFuel').click();await new Promise(x=>setTimeout(x,80));});miss.push(...bad(await grab()).map(l=>'ev cabin: '+l));
  await pg.evaluate(async()=>{const r=window.__dojo.r17;r.r17EvOpen();document.querySelector('#r17Sheet .svc-opt').click();await new Promise(x=>setTimeout(x,80));});const evT=await grab();miss.push(...bad(evT).map(l=>'ev card: '+l));ok('en: EV card translated, "license" spelled the US way everywhere',/no refueling/i.test(evT)&&!/licence/i.test(await pg.evaluate(()=>JSON.stringify(window.__dojo.r17.R17_EN))),evT.slice(0,120));
  const u=[...new Set(miss.map(l=>l.replace(/^[^:]*: /,'')))];ok('en: no Chinese left in the rental flow',u.length===0&&tap==='found',{tap,miss:u.slice(0,14)});
  const iapRow=await pg.evaluate(async()=>{const D=window.__dojo;D.iapOpen&&D.iapOpen();await new Promise(x=>setTimeout(x,150));const rows=[...document.querySelectorAll('#iapInc .iap-row')].map(x=>x.innerText.replace(/\n/g,' | '));return rows.find(t=>/^Situations/i.test(t))||rows.join(' / ');});
  ok('en compare-sheet row translated',/^Situations/i.test(iapRow)&&!HAN.test(iapRow),iapRow);await ctx.close();}
 ok('no page errors',errs.length===0,errs.slice(0,6));
 console.log('SUMMARY',R.filter(r=>r[1]).length+'/'+R.length,'FAIL',R.filter(r=>!r[1]).map(r=>r[0]).join(' | '));await br.close();})();
