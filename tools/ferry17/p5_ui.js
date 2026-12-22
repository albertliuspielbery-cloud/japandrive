/* ---------- 介面：手勢卡、前車距離、提示字、停好步驟、航行、簡介、手續、講評 ---------- */
// 手勢小圖：兩格動作來回換（跟真人的節奏一樣）；左邊的手拿紅色指揮棒
const FY_FIG={come:[['25,25 18,34 21,19','39,25 46,34 43,19','21,19 24,6'],['25,25 16,33 11,25','39,25 48,33 53,25','11,25 5,14']],right:[['25,25 21,36 20,47','39,25 50,25 60,25','20,47 19,59'],['25,25 21,36 20,47','39,25 50,21 60,15','20,47 19,59']],
 left:[['25,25 14,25 7,25','39,25 43,36 44,47','7,25 -5,25'],['25,25 14,21 7,16','39,25 43,36 44,47','7,16 -4,11']],slow:[['25,25 16,29 8,29','39,25 48,29 56,29','8,29 -2,29'],['25,25 17,34 10,39','39,25 47,34 54,39','10,39 1,43']],
 stop:[['25,25 18,12 35,3','39,25 46,12 29,3','35,3 45,-6'],['25,25 17,12 34,1','39,25 47,12 30,1','34,1 44,-8']],ok:[['25,25 22,12 23,0','39,25 43,36 44,47','23,0 23,-12'],['25,25 20,13 19,2','39,25 43,36 44,47','19,2 17,-10']]};
function fyFigSvg(g){const F=FY_FIG[g]||FY_FIG.come;const arm=f=>'<polyline points="'+f[0]+'"/><polyline points="'+f[1]+'"/><polyline class="bt" points="'+f[2]+'"/>';
 return '<svg viewBox="-8 -14 80 90" aria-hidden="true"><path d="M27,48 L26,72 M37,48 L38,72" class="lg"/><path d="M24,24 Q32,20 40,24 L39,49 L25,49 Z" class="vs"/><path d="M24.6,33 L39.4,33 M25,41 L39,41" class="rf"/><circle cx="32" cy="13" r="6.4" class="hd"/><path d="M24.6,12 A7.6,7.6 0 0 1 39.4,12 Z" class="hm"/><g class="ar f0">'+arm(F[0])+'</g><g class="ar f1">'+arm(F[1])+'</g></svg>';}
function fyHudEl(){let e=$('fyHud');if(e)return e;e=gameEl('div','fy-hud','<div class="fy-card" id="fyCard" hidden><div class="fy-fig" id="fyFig"></div><div class="fy-ct"><small id="fyCk"></small><b id="fyCj" lang="ja" data-noi18n></b><span id="fyCz"></span></div></div>'+
 '<div class="fy-dist" id="fyDist" hidden><b id="fyDv" data-noi18n></b><i><u></u><u></u><u></u><u></u><u></u></i><em lang="ja" data-noi18n id="fyDb"></em></div><div class="fy-toast" id="fyToast" hidden data-noi18n></div>',$('hud'));e.id='fyHud';return e;}
function fyToast(t,cls){if(guide.quiet)return;fyHudEl();const o=$('fyToast');o.textContent=t;o.className='fy-toast '+(cls||'');o.hidden=false;o.style.animation='none';void o.offsetWidth;o.style.animation='';clearTimeout(FY.toT);FY.toT=setTimeout(()=>{o.hidden=true;},cls==='best'?2600:1700);if(cls==='nice'&&n5Bus())fySnd('good');try{gameHaptic(cls==='best'?'pass':'ok');}catch(e){}}
const fyPut=(id,v)=>{const e=$(id);if(e&&e.textContent!==v)e.textContent=v;};
function fyHud(Q,dt){const el=fyHudEl(),run=state==='run'||state==='pause',cv=FY.cineOn||FY.ov;if(el.hidden!==(!run||!!cv))el.hidden=!run||!!cv;const app=$('app');if(app.classList.contains('fy-on')!==run)app.classList.toggle('fy-on',run);
 if(!run)return;const g=Q.g&&FY_G[Q.g],card=$('fyCard');if(card.hidden!==!g)card.hidden=!g;
 if(g&&FY.cg!==Q.g+Q.gt){FY.cg=Q.g+Q.gt;card.className='fy-card fy-'+g.c+' pop';void card.offsetWidth;$('fyFig').innerHTML=fyFigSvg(Q.g);fyPut('fyCk',fyT(FY_UI.crew));fyPut('fyCj',g.jp);fyPut('fyCz',fyT(g.zh));}
 const dist=$('fyDist'),sh=(Q.ph==='deck'&&Q.dk>=1||Q.ph==='park'&&!Q.pk||Q.ph==='q'||Q.ph==='up'&&sim.s<140)&&Q.gap<(Q.ph==='deck'||Q.ph==='park'?14:9);if(dist.hidden!==!sh)dist.hidden=!sh;
 if(sh){const m=Math.max(0,Q.gap),dk=Q.ph==='deck'||Q.ph==='park',n=dk?(m<.5?5:m<1.25?4:m<2.2?3:m<4?2:1):(m<1?4:m<3?2:1);const k='n'+n+(dk&&m<.45?' bad':dk&&m<=1.2?' ok':'');if(FY.dk0!==k){FY.dk0=k;dist.className='fy-dist '+k;}fyPut('fyDv',fyT(FY_UI.ahead)+' '+(m<10?m.toFixed(1):m.toFixed(0))+' m');fyPut('fyDb',dk?(m<.45?fyT(FY_UI.near):m<=1.2?fyT(FY_UI.good):m<3?'ピッピッピッ':m<5?'ピッ　ピッ':''):'');}
 const sf=$('m9s');if(sf){const w=fyT(sim.s<FYS.door?FY_UI2.port:sim.s<FYS.stern?FY_UI2.deck:FY_UI2.arr);if(sf.textContent!==w)sf.textContent=w;}}
const FY_UI2={port:FYT('港口','Port'),deck:FYT('車輛甲板','Car deck'),arr:FYT('抵達港','Arrival port')};
// 進度：第幾步
{const _p=gProgInfo;gProgInfo=function(){try{if(L&&L.fy17&&(state==='run'||state==='pause')){const Q=fyQ();const n=!Q||Q.ph==='q'||Q.ph==='w'?2:Q.ph==='up'?3:Q.ph==='deck'||Q.ph==='park'?4:Q.ph==='sail'||Q.ph==='wake'?5:6;return{frac:clamp((sim.s-20)/(FYS.fin-20),0,1),txt:fyZ('{0}／6 {1}',[n,FY_STN[n-1]])};}}catch(e){}return _p.apply(this,arguments);};}
const FY_STN=[FYT('手續','Check-in'),FYT('排隊','Line up'),FYT('上船','Board'),FYT('停好','Park'),FYT('航行','Sail'),FYT('下船','Drive off')];
FYT('{0}／6 {1}','{0}/6 {1}');
/* ---------- 全畫面／下方的卡片 ---------- */
function fyOvEl(){let e=$('fyOv');if(e)return e;e=gameEl('div','fy-ov',null,$('app'));e.id='fyOv';e.hidden=true;e.addEventListener('pointerdown',x=>x.stopPropagation());return e;}
function fyOvShow(k,html,cls){const e=fyOvEl();FY.ov=k;e.className='fy-ov '+(cls||'');e.innerHTML=html;e.hidden=false;return e;}
function fyOvHide(){const e=$('fyOv');if(e){e.hidden=true;e.innerHTML='';}FY.ov='';}
const fyClk=(id,f)=>{const b=$(id);if(b)b.addEventListener('click',e=>{e.stopPropagation();f(e);});};
// 依狀態開關畫面（示範時不開，教練自動做）
function fyOverlay(Q){const run=state==='run',auto=guide.demo||guide.quiet;const cine=(run||state==='pause')&&Q.ph==='sail';if(cine!==FY.cineOn){FY.cineOn=cine;if(cine){cam.init=false;if(!auto&&!Q.hn){Q.hn=1;fySnd('horn');}}else{fyCineEnd();if(run)$('hud').hidden=false;}}
 if(run&&cine&&!$('hud').hidden)$('hud').hidden=true;if(run&&cd>0&&(cine||Q.ph==='park'||Q.ph==='wake')){cd=0;const n=$('count');if(n)n.hidden=true;}   // 從暫停回來：這幾段車子不動，不用倒數
 if(!run){if(FY.ov&&FY.ov!=='desk')fyOvHide();return;}
 if(auto){if(cine)fySailUi(Q,true);else if(FY.ov)fyOvHide();return;}
 if(Q.ph==='park'&&!FY.ov&&Q.pk<5&&stats.t-Q.t0>1.1)fyParkOpen(Q);if(FY.ov==='park'&&Q.ph!=='park')fyOvHide();
 if(cine){if(FY.ov!=='sail')fySailUi(Q);else fySailTick(Q);}else if(FY.ov==='sail')fyOvHide();
 if(Q.ph==='wake'&&FY.ov!=='wake')fyWakeUi(Q);else if(FY.ov==='wake'&&Q.ph!=='wake')fyOvHide();}
/* 停好之後：5 個動作照順序點 */
// 國交省運航管理規程範本：熄火、拉手煞車、打 P 檔（這裡三個不分先後）→ 收後照鏡 → 下車
const FY_PK=['en','hb','p','mi','ba'],FY_PK3=['en','hb','p'];
const fyPkMiss=(Q,k)=>{if(k==='mi'||k==='ba')for(const x of FY_PK3)if(!Q.dn.includes(x))return x;return k==='ba'&&!Q.dn.includes('mi')?'mi':'';};
function fyParkOpen(Q){const R=rng(((Q.t0*1000)|0)+7),o=FY_PK.slice();for(let i=4;i>0;i--){const j=(R()*(i+1))|0;[o[i],o[j]]=[o[j],o[i]];}
 fyOvShow('park','<div class="fy-sheet"><div class="fy-h"><b>'+fyE(fyT(FY_UI.pkT))+'</b><small>'+fyE(fyT(FY_UI.pkS))+'</small></div><div class="fy-pk" role="group">'+o.map(k=>'<button type="button" class="fy-pb" data-k="'+k+'"><i>'+FY_ICO[k]+'</i><span>'+fyE(fyT(FY_UI.pk[k]))+'</span><em></em></button>').join('')+'</div><p class="fy-px" id="fyPx" role="status" aria-live="polite"></p></div>','fy-low');
 $('fyOv').querySelectorAll('.fy-pb').forEach(b=>{const n=Q.dn.indexOf(b.dataset.k);if(n>=0)fyPkOn(b,n+1);b.addEventListener('click',e=>{e.stopPropagation();fyParkTap(b.dataset.k);});});}
function fyPkOn(b,n){b.classList.add('on');b.disabled=true;b.querySelector('em').textContent=n;}
const FY_ICO={p:'<b>P</b>',hb:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="7.5"/><path d="M12 8v5M12 15.6v.4M3 6.5a10 10 0 0 0 0 11M21 6.5a10 10 0 0 1 0 11"/></svg>',en:'<svg viewBox="0 0 24 24"><path d="M12 3v8M6.6 6.6a8 8 0 1 0 10.8 0"/></svg>',mi:'<svg viewBox="0 0 24 24"><path d="M4 8h9a4 4 0 0 1 4 4v3a2 2 0 0 1-2 2H7a3 3 0 0 1-3-3zM20 6v12"/></svg>',ba:'<svg viewBox="0 0 24 24"><path d="M5 9h14l-1 11H6zM9 9V7a3 3 0 0 1 6 0v2"/></svg>'};
function fyParkTap(k){const Q=fyQ();if(!Q||Q.ph!=='park'||Q.pk>=5)return false;const b=document.querySelector('#fyOv .fy-pb[data-k="'+k+'"]'),px=$('fyPx');if(!FY_PK.includes(k)||Q.dn.includes(k))return false;const ms=fyPkMiss(Q,k);
 if(ms){Q.pm++;fySnd('bad');if(b){b.classList.remove('sh');void b.offsetWidth;b.classList.add('sh');}if(px){px.className='fy-px bad';px.textContent=fyT(FY_UI.pkX[ms]);}return false;}
 Q.dn.push(k);Q.pk=Q.dn.length;document.querySelectorAll('#fyOv .fy-pb.sh').forEach(x=>x.classList.remove('sh'));fySnd(k);try{gameHaptic('ok');}catch(e){}if(b)fyPkOn(b,Q.pk);if(px){px.className='fy-px ok';px.textContent=Q.pk>=5?fyT(FY_UI.pkDone):'';}return true;}
/* 航行：時間、航線、廣播 */
function fySailUi(Q,demo){const A=fyL();if(FY.ov==='sail'){fySailTick(Q);return;}const rt=fyT(A.rt).split('→').map(x=>x.replace(/[（(].*$/,'').trim());
 fyOvShow('sail','<div class="fy-sail"><div class="fy-st"><small>'+fyE(fyT(FY_UI.sail))+'</small><b id="fyClk" data-noi18n>'+A.t0+'</b><span lang="ja" data-noi18n>'+A.ship+'</span></div><div class="fy-rt"><b>'+fyE(rt[0])+'</b><i><u id="fyRb"></u></i><b>'+fyE(rt[1]||'')+'</b></div>'+
  '<div class="fy-an"><p lang="ja" data-noi18n>'+FY_UI.sailJp+'</p><small>'+fyE(fyT(FY_UI.sailZh))+'</small></div>'+(demo?'':'<button type="button" class="btn" id="fySkip">'+fyE(fyT(FY_UI.skip))+'</button><button type="button" class="fy-pz" id="fyPz" aria-label="'+fyE(fyT('暫停'))+'">❚❚</button>')+'</div>','fy-full');fyClk('fyPz',()=>pause());
 fyClk('fySkip',()=>{const q=fyQ();if(q)q.sk=1;});if(!demo&&!Q.v1){Q.v1=1;fyVoice('本日はほしなぎフェリーをご利用いただき、ありがとうございます。'+FY_UI.sailJp);}fySailTick(Q);}
function fySailTick(Q){const A=fyL(),T=guide.demo?3.4:FY.sailT||10,u=clamp((stats.t-Q.t0)/T,0,1),h=x=>{const[a,b]=x.split(':');return +a*60+ +b;},m0=h(A.t0),m1=h(A.t1)+1440,m=Math.round(m0+(m1-m0)*u)%1440;fyPut('fyClk',Math.floor(m/60)+':'+String(Math.floor(m%60/10)*10).padStart(2,'0'));const b=$('fyRb');if(b)b.style.width=(u*100).toFixed(1)+'%';}
/* 快到了：回車上 */
function fyWakeUi(Q){const A=fyL();fyOvShow('wake','<div class="fy-sheet"><div class="fy-h"><b>'+fyE(fyT(FY_UI.wkT))+'</b><small lang="ja" data-noi18n>'+fyE(FY_UI.wkJp.replace('{0}',A.port))+'</small><small>'+fyE(fyF(FY_UI.wkZh,[fyT(A.portN)]))+'</small></div><p class="fy-px">'+fyE(fyT(FY_UI.wkS))+'</p><button type="button" class="btn primary" id="fyWk">'+fyE(fyT(FY_UI.wkGo))+'</button></div>','fy-low');
 if(!Q.v2){Q.v2=1;fyVoice(FY_UI.wkJp.replace('{0}',A.port));}fyClk('fyWk',fyWakeGo);}
function fyWakeGo(){const Q=fyQ();if(!Q||Q.ph!=='wake')return false;Q.wk=1;fySnd('on');fyOvHide();return true;}
addEventListener('keydown',e=>{if(!FY.ov||FY.ov==='desk')return;if(e.key==='Enter'||e.key===' '){if(FY.ov==='sail'){const q=fyQ();if(q)q.sk=1;}else if(FY.ov==='wake')fyWakeGo();else return;e.stopImmediatePropagation();e.preventDefault();}},true);
/* ---------- 簡介頁 ---------- */
function fyBrief(){const sh=$('brief')&&$('brief').querySelector('.sheet');if(!sh)return;const on=!!(LEVELS[levelIdx]&&LEVELS[levelIdx].fy17)&&state==='brief';let box=$('fyBrief');const go=$('brGo');sh.classList.toggle('fy-br',on);
 if(!on){if(box)box.remove();const a=$('fyGoRow');if(a)a.remove();if(go)go.style.display='';return;}
 if(!box){box=gameEl('div','fy-brief',null,null);box.id='fyBrief';sh.children[0].after(box);}const S=FY.store;
 box.innerHTML='<div class="fy-hero"><canvas id="fyHero" width="720" height="330"></canvas><span>'+fyE(fyT(FY_UI.hero))+'</span></div><div class="fy-co"><b lang="ja" data-noi18n>'+FY_CO.jp+'</b><small>'+fyE(fyT(FY_UI.fict))+'</small></div>'+
  '<div class="fy-lines">'+['hok','kyu'].map(k=>{const a=FY_LINES[k];return '<button type="button" class="fy-ln'+(FY.line===k?' on':'')+'" data-l="'+k+'" aria-pressed="'+(FY.line===k)+'"><b>'+fyE(fyT(a.n))+'</b><small>'+fyE(fyT(a.rt))+'</small><span>'+fyE(fyT(FY_UI.shipN))+'<i lang="ja" data-noi18n>'+a.ship+'</i></span>'+(S.best[k]?'<em>'+S.best[k]+'</em>':'')+'</button>';}).join('')+'</div>'+
  '<ol class="fy-steps">'+FY_UI.steps.map((s,i)=>'<li'+(i===2||i===3?' class="hi"':'')+'><i>'+(i+1)+'</i><span><b>'+fyE(fyT(s[0]))+'</b>'+fyE(fyT(s[1]))+'</span></li>').join('')+'</ol>'+
  '<div class="fy-box"><b>'+fyE(fyT(FY_UI.sigs))+'</b><div class="fy-sg">'+['come','right','left','slow','stop'].map(g=>'<span class="fy-'+FY_G[g].c+'">'+fyFigSvg(g)+'<b lang="ja" data-noi18n>'+FY_G[g].jp.replace('！','')+'</b><small>'+fyE(fyT(g==='stop'?FY_UI3.stop:FY_G[g].zh))+'</small></span>').join('')+'</div><small>'+fyE(fyT(FY_UI.sigT))+'</small></div>'+
  '<div class="fy-box"><b>'+fyE(fyT(FY_UI.real))+'</b><p>'+fyE(fyT(FY_UI.realT))+'</p></div>';
 box.querySelectorAll('.fy-ln').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();if(b.dataset.l!==FY.line)fyPick(b.dataset.l);}));
 if(go){go.style.display='none';let r=$('fyGoRow');if(!r){r=gameEl('div','actions fy-gorow','<button type="button" class="btn primary" id="fyGo"></button><button type="button" class="btn" id="fyQuick"></button>',null);r.id='fyGoRow';go.parentNode.before(r);fyClk('fyGo',()=>fyDesk());fyClk('fyQuick',()=>{FY.desk=null;fyStart();});}
  fyPut('fyGo',fyT(FY_UI.go));fyPut('fyQuick',fyT(FY_UI.quick));}
 clearTimeout(FY.heT);FY.heT=setTimeout(fyHero,60);}
const FY_UI3={stop:FYT('停','Stop')};
// 簡介頁的圖：同一個場景實際畫一張
function fyHero(){const cv=$('fyHero');if(!cv||!fyOn()||state!=='brief')return false;const P=camera.position.clone(),Qn=camera.quaternion.clone(),f=camera.fov,far=camera.far,asp=camera.aspect;try{const el=renderer.domElement,W=el.width,H=el.height;fyFrame(0);const A=fyL();camera.position.set(A.ld*.6-1,6.4,22);camera.up.set(0,1,0);camera.lookAt(9,9.5,120);const wh=Math.min(H,W*cv.height/cv.width);camera.fov=2*Math.atan(Math.tan(19*Math.PI/180)*H/wh)*180/Math.PI;camera.far=420;camera.updateProjectionMatrix();sky.position.copy(camera.position);renderer.render(scene,camera);
  const g=cv.getContext('2d'),sy=(H-wh)/2;g.drawImage(el,0,sy,W,wh,0,0,cv.width,cv.height);cv.classList.add('ok');}catch(e){fyLog(e,'hero');}finally{camera.position.copy(P);camera.quaternion.copy(Qn);camera.fov=f;camera.far=far;camera.updateProjectionMatrix();}return true;}
function fyPick(k){fyApplyLine(k);FY.desk=null;FY.q0=null;try{disposeWorld();}catch(e){fyLog(e,'pick');}if(state==='result')show('brief');openBrief(levelIdx);}
/* ---------- 乘船手續 ---------- */
function fyCarLen(){const D=car&&car.userData.dims;return D?D.len:4.2;}
function fyDesk(){if(typeof iapLvLocked==='function'&&iapLvLocked(levelIdx)){iapOpen(levelIdx);return;}try{initAudio();}catch(e){}FY.desk={i:0,mis:0,ans:0,t:0};$('brief').hidden=true;fyDeskShow();}
function fyDeskShow(){const D=FY.desk,q=FY_DESK[D.i],len=fyCarLen();D.ans=0;const o=q.len?FY_LEN:q.o,args=q.len?[len.toFixed(1)]:null;
 fyOvShow('desk','<div class="fy-desk"><div class="fy-top"><span class="fy-logo" aria-hidden="true"></span><div><b lang="ja" data-noi18n>'+FY_CO.jp+'</b><small>'+fyE(fyT(FY_UI.deskT))+' · '+fyE(fyF(FY_UI.of,[D.i+1]))+'</small></div></div><div class="fy-pr"><i style="width:'+Math.round(100*(D.i+1)/3)+'%"></i></div>'+
  '<div class="fy-clerk"><span class="fy-av" aria-hidden="true"></span><div><p lang="ja" data-noi18n>'+q.jp+'</p><small>'+fyE(fyT(q.gl))+'</small></div></div>'+(q.len?'<div class="fy-tape"><svg viewBox="0 0 300 74" aria-hidden="true"><path class="bd" d="M40 50 L44 34 Q58 30 74 28 L100 13 Q140 8 186 12 L214 28 Q246 30 258 38 L260 50 Z"/><circle cx="82" cy="51" r="11"/><circle cx="216" cy="51" r="11"/><path class="mt" d="M38 68 H262 M38 62 V74 M262 62 V74"/></svg><b data-noi18n>'+len.toFixed(1)+' m</b></div>':'')+
  '<h3>'+fyE(fyF(q.q,args))+'</h3><div class="fy-op">'+o.map((x,i)=>'<button type="button" class="btn" data-i="'+i+'">'+fyE(fyT(x))+'</button>').join('')+'</div><div class="fy-x" id="fyX" hidden></div><div class="actions"><button type="button" class="btn primary" id="fyNx" hidden></button><button type="button" class="btn" id="fyBk">'+fyE(fyT(FY_UI.back))+'</button></div></div>','fy-full fy-solid');
 $('fyOv').scrollTop=0;$('fyOv').querySelectorAll('.fy-op .btn').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();fyDeskPick(+b.dataset.i);}));fyClk('fyNx',fyDeskNext);fyClk('fyBk',()=>{FY.desk=null;fyOvHide();$('brief').hidden=false;});}
function fyDeskAns(){const D=FY.desk,q=FY_DESK[D.i];if(!q.len)return q.a;const l=fyCarLen();return l<4?0:l<5?1:2;}
function fyDeskPick(i){const D=FY.desk;if(!D||D.ans)return false;const q=FY_DESK[D.i],ok=i===fyDeskAns(),b=document.querySelector('#fyOv .fy-op .btn[data-i="'+i+'"]'),x=$('fyX');if(b)b.classList.add(ok?'good':'bad');x.hidden=false;x.className='fy-x '+(ok?'ok':'bad');x.innerHTML='<b>'+fyE(fyT(ok?FY_UI.ok:FY_UI.bad))+'</b><p>'+fyE(fyT(q.x))+'</p>';
 try{gameSfx(ok?'ok':'bad');}catch(e){}if(!ok){D.mis++;if(b)b.disabled=true;return false;}D.ans=1;document.querySelectorAll('#fyOv .fy-op .btn').forEach(o=>{o.disabled=true;});const n=$('fyNx');n.hidden=false;n.textContent=fyT(FY_UI.next);
 if(D.i===2){const A=fyL();n.textContent=fyT(FY_UI.toLane);x.insertAdjacentHTML('beforeend','<div class="fy-slip"><b lang="ja" data-noi18n>'+A.ship+'</b><span>'+fyE(fyT(FY_UI.slip))+'</span><dl><div><dt>'+fyE(fyT(FY_UI.slipLane))+'</dt><dd>'+fyE(fyF(FY_UI.slipN,[A.lane]))+'</dd></div><div><dt>'+fyE(fyT(FY_UI.slipLen))+'</dt><dd data-noi18n>'+fyCarLen().toFixed(1)+' m</dd></div></dl></div>');}
 try{n.scrollIntoView({block:'nearest'});}catch(e){}return true;}
function fyDeskNext(){const D=FY.desk;if(!D||!D.ans)return;D.i++;if(D.i<3){fyDeskShow();return;}D.done=1;fyStart();}
function fyStart(){fyOvHide();try{startRun();}catch(e){fyLog(e,'start');}}
/* ---------- 講評 ---------- */
function fyEval(lv,st){const Q=st.fy||{},cp=Math.round((Q.pd||0)*100),side=!Q.lr&&cp<=45,D=FY.desk&&FY.desk.done?FY.desk:null,avg=Q.rt&&Q.rt.length?Q.rt.reduce((a,b)=>a+b,0)/Q.rt.length:0,cm=Math.round((Q.pe||0)*100),left=Q.ln>0&&Q.ls/Q.ln>.1;
 const S=[],push=(k,ok,t)=>S.push([k,ok?1:0,t]);
 if(D)push(0,!D.mis,D.mis?fyZ(FY_RES.deskBad,[D.mis]):FY_RES.deskOk);else S.push([0,2,FY_RES.deskSkip]);
 push(1,!Q.early,Q.early?fyZ(FY_RES.qBad,[Q.early]):FY_RES.qOk);push(2,Q.rok&&!Q.miss,Q.rok&&!Q.miss?fyZ(FY_RES.rOk,[Math.round((Q.rb||0)*100)]):FY_RES.rBad);
 push(7,side,side?fyZ(FY_RES.sOk,[cp]):Q.lr?fyZ(FY_RES.sBad,[Q.lr]):fyZ(FY_RES.sOff,[cp]));
 const slow=Q.vm<=10.5,near=Q.pe!=null&&Q.pe<=.5;push(3,near&&slow,!slow?fyZ(FY_RES.gFast,[Math.round(Q.vm)]):near?fyZ(FY_RES.gOk,[Q.gn,cm]):fyZ(FY_RES.gBad,[cm]));push(4,!Q.pm,Q.pm?fyZ(FY_RES.pBad,[Q.pm]):FY_RES.pOk);
 push(5,true,FY_RES.dOk);push(6,!Q.sv&&left,Q.sv?FY_RES.jStop:left?FY_RES.jOk:FY_RES.jLeft);
 let pr=S.filter(s=>s[1]===0).length;if(D&&D.mis)pr--;pr+=Q.bn||0;const g=pr===0?'A':pr<=2?'B':'C',lines=[];   // 手續答錯只提醒、不影響評等
 if(g==='A')lines.push(FY_RES.lA);if(Q.bn)lines.push(fyZ(FY_RES.lBump,[Q.bn]));if(!near&&Q.pe!=null)lines.push(fyZ(FY_RES.lErr,[(Q.pe||0).toFixed(1)]));if(!side)lines.push(FY_RES.lSide);if(Q.sv)lines.push(RULE_EXPL.stop);lines.push(FY_RES.lReal);
 if(!guide.demo&&!guide.quiet)FY.res={S,g,line:FY.line,Q:{pe:Q.pe,avg,vm:Q.vm,bn:Q.bn}};
 return{grade:g,title:FY_RES.t[g],stats:[[FY_RES.s[0],fyZ(FY_RES.m,[(Q.pe||0).toFixed(1)])],[FY_RES.s[1],avg?fyZ(FY_RES.sec,[avg.toFixed(1)]):'—'],[FY_RES.s[2],Math.round(Q.vm||0)+' km/h'],[FY_RES.s[3],fyZ(FY_RES.n,[Q.bn||0])]],lines};}
const FY_FULL=FYT('已經是 A。換另一條航線，把兩個船章都集滿。','Already an A. Sail the other route and collect both ferry stamps.');
function fyResBox(){let b=$('fyRes');const lv=LEVELS[levelIdx],on=!!(lv&&lv.fy17&&FY.res&&FY.resOn&&(state==='result'));$('result').classList.toggle('fy-rs',on);if(!on){if(b)b.remove();return;}if(!b){b=gameEl('div','fy-res',null,null);b.id='fyRes';}{const k=document.querySelector('#result .u13-key');(k||$('rsStats')).after(b);if(k&&FY.res.g==='A')for(const e of k.querySelectorAll('p>b'))if(/已經是 A|Already an A/.test(e.textContent))e.textContent=fyT(FY_FULL);}const R=FY.res,o=R.line==='hok'?'kyu':'hok';
 b.innerHTML='<h3>'+fyE(fyT(FY_UI.each))+'</h3><ul class="fy-ck">'+R.S.map(([k,ok,t])=>'<li class="'+['no','yes','sk'][ok]+'"><i>'+['✕','✓','–'][ok]+'</i><span><b>'+fyE(fyT(FY_RES.st[k]))+'</b><small>'+fyE(fyT(t))+'</small></span></li>').join('')+'</ul>'+
  '<div class="fy-box fy-sts"><b>'+fyE(fyT(FY_UI.stamps))+'</b><div>'+['hok','kyu'].map(k=>'<span class="fy-stp '+k+(FY.store.best[k]?' on':'')+(FY.newSt===k?' new':'')+'"><i>'+fyE(fyT(FY_UI.stp))+'</i><small>'+fyE(fyT(FY_LINES[k].n))+'</small></span>').join('')+'</div><p'+(FY.newAch?' class="ach"':'')+'>'+fyE(fyT(FY.newAch?FY_UI.ach:FY_UI.stampT))+'</p></div>'+
  '<button type="button" class="btn" id="fySw">'+fyE(fyF(FY_UI.sw,[fyT(FY_LINES[o].n)]))+'</button>';
 fyClk('fySw',()=>{FY.resOn=false;fyPick(o);});}
{const _f=finish;finish=function(res){const lv=LEVELS[levelIdx],me=lv&&lv.fy17&&!guide.demo&&res;let pass=me&&res.grade!=='X';if(me){FY.newSt='';FY.newAch=false;FY.resOn=!!pass;if(pass&&!guide.practice){const k=FY.line,b=FY.store.best;if(!b[k])FY.newSt=k;if(!b[k]||res.grade<b[k])b[k]=res.grade;if(b.hok&&b.kyu&&!FY.store.ach){FY.store.ach=1;FY.newAch=true;}fySave();}}
  const r=_f.apply(this,arguments);try{fyOvHide();FY.cineOn=false;fyResBox();}catch(e){fyLog(e,'finish');}return r;};}
/* ---------- 流程掛勾 ---------- */
{const _o=openBrief;openBrief=function(i){fyOvHide();FY.desk=null;FY.resOn=false;FY.cineOn=false;const lv=LEVELS[i];if(lv&&lv.fy17)fyApplyLine(FY.line);const r=_o.apply(this,arguments);try{fyBrief();fyLeave();}catch(e){fyLog(e,'brief');}return r;};}
{const _o=openMenu;openMenu=function(){fyOvHide();FY.desk=null;FY.resOn=false;FY.cineOn=false;const r=_o.apply(this,arguments);try{fyBrief();fyResBox();fyLeave();}catch(e){fyLog(e,'menu');}return r;};}
{const _s=startRun;startRun=function(){fyOvHide();FY.cineOn=false;FY.q0=null;FY.cg='';FY.dim=0;FY.res=null;FY.resOn=false;const r=_s.apply(this,arguments);try{fyResBox();fyLeave();if(L&&L.fy17&&state==='run'){for(const m of FYW.mk||[])fyCrewPose(m,'rest',0,1);fyFrame(0);}}catch(e){fyLog(e,'run');}return r;};}
function fyLeave(){const on=!!(L&&L.fy17&&(state==='run'||state==='pause'));$('app').classList.toggle('fy-on',on);try{if(!on||state!=='run')lastHud.m9s=null;}catch(e){}if(!on&&FY.hum)fyHum(0);const h=$('fyHud');if(h&&!on)h.hidden=true;}
{const _s=show;show=function(id){const r=_s.apply(this,arguments);try{if(id!=='hud')fyHum(0);if(id==='result')fyResBox();const d=$('fyDim');if(d)d.hidden=true;}catch(e){}return r;};}
// 卡住提示卡：文字換成船上的說法；「回到路上」放回自己的車道（甲板上不是路的左側，放錯會疊到別的車），後車往後讓
const FY_STK=[FYT('車子頂住旁邊的東西，動不了。','The car is wedged against something and can\'t move.'),FYT('下次：先停住，排 R 慢慢倒開，再看誘導員的手勢往前。在船上擦撞，先告訴船上人員；租車也要通知租車公司。','Next time: stop, back off slowly in R, then follow the crew signals again. If you touch something on board, tell the crew first — and the rental company too.')];
{const _c=crShow;crShow=function(){const r=_c.apply(this,arguments);try{if(L&&L.fy17){$('crWhy').textContent=fyT(FY_STK[0]);$('crTip').textContent=fyT(FY_STK[1]);}}catch(e){fyLog(e,'stuck');}return r;};}
{const _r=crToRoad;crToRoad=function(){const r=_r.apply(this,arguments);try{if(L&&L.fy17){const c=sim,Q=fyQ(),s=c.s;placeSim(s,s>FYS.turnE?LANE:fyLat(s),0,0);c.gear='D';cam.init=false;CRX.ax=c.x;CRX.az=c.z;if(Q){const cc=carCorners(),q=Q.q[3];if(q&&q.on){q.s=Math.min(q.s,s-cc[1]-q.f-1.2);q.v=0;}}}}catch(e){fyLog(e,'road');}return r;};}
// 車內導航：出港以前不在路上，中控螢幕只顯示船名，擋風玻璃不顯示轉彎箭頭
{const _n=n1Frame;n1Frame=function(){const Q=L&&L.fy17?fyQ():null;if(!L||!L.fy17||(Q&&Q.ph==='out')){if(FY.nvK){FY.nvK='';N1V.key='';N1V.x=1e9;}return _n.apply(this,arguments);}
  if(N1HUD)N1HUD.m.visible=false;N1V.hudOn=false;N1V.last=null;if(!VIEW.cockpit||!VCK.grp.visible)return;const T=n1Target();if(!T)return;const A=fyL(),k=A.ship+T.c.width+(T.hq?1:0);if(k===FY.nvK&&FY.nvT===T.t)return;FY.nvK=k;FY.nvT=T.t;
  const g=T.g,w=T.c.width,h=T.c.height;g.save();g.fillStyle='#0e1a24';g.fillRect(0,0,w,h);g.fillStyle=A.c;g.fillRect(0,h*.82,w,h*.18);g.fillStyle='#eaf2f7';g.textAlign='center';g.textBaseline='middle';const p=Math.min(h*.24,w*.11);g.font='800 '+Math.round(p)+'px '+FY_JPF;g.fillText(A.ship,w/2,h*(T.strip?.42:.36));if(!T.strip){g.font='600 '+Math.round(p*.55)+'px '+FY_JPF;g.fillStyle='#9fb6c6';g.fillText('フェリー乗船中',w/2,h*.62);}g.restore();T.t.needsUpdate=true;if(T.hq)T.m.color.setScalar(.9);};}
// 碰到誘導員：畫面變暗
{const _p=pendFail;pendFail=function(why){const r=_p.apply(this,arguments);try{if(L&&L.fy17&&FY.dim>0){let d=$('fyDim');if(!d){d=gameEl('div','fy-dim',null,$('app'));d.id='fyDim';}d.hidden=false;d.style.animation='none';void d.offsetWidth;d.style.animation='';}}catch(e){}return r;};}
// 建世界：先照練習場的精簡流程跑（其他段落都不加東西），再把它加的拿掉、換成港口與船
{const _b=buildPad;buildPad=function(lv){if(!lv||!lv.fy17)return _b.apply(this,arguments);obstacleObj=null;FLY.length=0;PADC.length=0;PADAV.length=0;lv._statics=[];fogBase=.0085;scene.fog.density=fogBase*QL.fogMul;scene.fog.color.set('#d6dde4');scene.background.copy(scene.fog.color);hemi.intensity=.95;sun.intensity=.5;sky.userData.mm.uniforms.haze.value=.45;sprMat.uniforms.fogD.value=fogBase*QL.fogMul;};}
function fyWorld(){for(const o of world.children.slice()){world.remove(o);if(o.userData&&(o.userData.dims))continue;o.traverse(m=>{if(m.isInstancedMesh)m.dispose();if(m.geometry&&!m.isSprite&&m.geometry!==shadowGeo&&!(m.geometry.userData&&m.geometry.userData.shared))m.geometry.dispose();});}
 VISL.list.length=0;VISL.glow=null;treeIMs.length=0;VIS2.win.length=0;VIS2.wires=null;VIS2.parked=[];try{GRU.spots=[];GX.r.length=0;GX.n=0;PERF.merged.length=0;}catch(e){}
 const own=!PERF.texBuild;if(own)PERF.texBuild=new Set();try{const mr=Math.random;Math.random=g8R;try{fyBuildAll();}finally{Math.random=mr;}}finally{if(own){for(const t of PERF.texBuild)if(!perfCachedTex(t))PERF.worldTex.push(t);PERF.texBuild=null;}}FY.q0=null;try{fyFrame(0);}catch(e){fyLog(e,'first');}}
queueMicrotask(()=>queueMicrotask(()=>queueMicrotask(()=>queueMicrotask(()=>{const _b=buildWorld;buildWorld=function(lv){const me=!!(lv&&lv.fy17);let r;FY.building=me;try{r=_b.apply(this,arguments);}finally{FY.building=false;}
 if(me){lv.gameWall=()=>false;   /* 換關流程會把 gameWall 清掉 → 會多出路肩雪牆（看不到的牆）；每次建完再設回 */
  try{fyWorld();}catch(e){fyLog(e,'build');console.error(e);}}else if(FYW.root){for(const k in FYW)delete FYW[k];Object.assign(FYW,{root:null,col:[],cb:new Map(),cv:[],mk:[]});}return r;};}))));
// 重播：車列和誘導員也要跟著回到當時的位置
{const _g=gameRepObjs;gameRepObjs=function(){const a=_g.apply(this,arguments);if(fyOn())for(const o of FYW.cv)a.push(o);return a;};}
// 完整版對照表
if(typeof iapRows==='function'){const _r=iapRows;iapRows=function(){const R=_r.apply(this,arguments);try{const has=LEVELS.some(l=>l.fy17&&gameGroupOf(l)==='basic'),b=R.find(r=>r[0]==='暖身與基礎必練');if(has&&b){b[2]--;if(b[1]>=b[2])b[4]=[];}const i=R.findIndex(r=>r[0]==='題庫');R.splice(i<0?R.length:i,0,['汽車渡輪（上船・停進甲板・下船）',0,1,null,[]]);}catch(e){fyLog(e,'iap');}return R;};}
FYT('汽車渡輪（上船・停進甲板・下船）','Car ferry (board, park on deck, drive off)');
