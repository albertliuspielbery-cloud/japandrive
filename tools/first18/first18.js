/* ===== [1.8-FST] 第一次開 App：同意條款 → 直接開車 =====
   原本要連過「條款 → 直拿／橫拿 → 季節」三張視窗才到首頁，再自己找到「開始練習」。改成：
   ① 條款視窗、文字、按鈕、TERMS_VERSION 都沒動；按「我了解並同意」那一下直接進暖身（沒有倒數）。條款顯示時先把暖身的街道建好。
   ② 拿法＝手機當下的方向；季節＝日本現在的月份（12～3 月＝冬天有雪，其他＝其他季節），輪胎跟著季節一起設。開車畫面上有「行程：冬天・雪胎」小牌，點了就能換；
      結果卡、首頁「換季節／車」、設定也都能換。
   ③ 暖身第 3 步改成小挑戰：停進斑馬線停止線前的黃框（停止線是市區關本來就有的），停完馬上給星星，可以再停一次。隨時可以按「跳過暖身」。
   ④ 只有 1.8 以後才第一次同意條款的人（settings.f18）會走這條；舊玩家、已經選過拿法或季節的人，全部照 1.7。
   地區詢問照 [1.7-REGION]：暖身不算一趟，第一個關卡開完回選單才問，所以第一趟前後都不會連跳視窗。
   原始碼 tools/first18/first18.js，python3 tools/first18/inject.py 放進 index.html。測試 tools/suites/tfirst18.js。設計 tools/first18/設計.md。 */
const F18={on:false,go:false,pre:false,ph:'',line:0,m:-1,n:0,best:null,last:null,box:null,ui:null,ov:null,mode:'',eat:0,err:0,v:new THREE.Vector3()};
const F18_LEN=7,F18_T={'跳過暖身':'Skip','停這裡':'Stop here','第一趟完成':'First drive done','剛剛好！':'Perfect stop!','停進去了！':'Nice stop!','停下來了！':'Stopped!','衝過線了！':'Over the line!',
 '在日本，斑馬線有人要過，就停在這條線前。':'In Japan, if someone is about to cross, stop behind this line.','下次早一點踩煞車。':'Brake a little earlier next time.','黃框在左邊車道：日本靠左開。':'The box is in the left lane: Japan drives on the left.',
 '再停一次':'Try again','回首頁':'Home','先幫你設好了，點一下就換':'Set up for you. Tap to change','這次自駕':'This trip','繼續開車':'Keep driving','季節':'Season','手機':'Phone','之後在首頁「換季節／車」或「設定」也能換。':'Change it later on Home or in Settings.',
 '把手機轉橫就好。轉不動？先關掉手機的「直向鎖定」。':'Just turn your phone sideways. Stuck? Turn off rotation lock.','直接把手機轉直就好。':'Just turn your phone upright.','暖身在「關卡」裡':'Warm-up: see Levels',
 '暖身 3/3：停進前面的黃框':'Warm-up 3/3: stop in the yellow box','暖身 3/3：現在踩煞車！':'Warm-up 3/3: brake now!','暖身 3/3：還沒到，再往前開一點':'Warm-up 3/3: a little further','暖身 3/3：過線了，踩煞車停下來':'Warm-up 3/3: past the line, brake'};
i18n17o('FST',F18_T);
const f18S=zh=>I18N.on?(I18N_EN[zh]||zh):zh,f18Log=(e,w)=>{if(F18.err++<6){console.warn('[1.8-FST]',w,e);try{__elog(e,'f18 '+w);}catch(_){}}};
// 日本時間的月份：12～3 月預設冬天有雪（雪胎），其他月份預設其他季節（夏季胎）
function f18Season(t){const m=new Date((t==null?Date.now():+new Date(t))+9*3600e3).getUTCMonth()+1;return m===12||m<=3?'winter':'other';}
const f18Tire=s=>s==='winter'?'stud':'summer';
// 全新的玩家：沒同意過任何版本的條款，也沒有任何選過的設定、成績
function f18Fresh(){return gameConsentNeeded()&&!settings.agreed&&!settings.season&&!settings.holdPref&&!tutDone()&&!r17Recs();}
/* ---------- 同意 → 開車 ---------- */
function f18Start(){try{if(IS_TOUCH)settings.holdPref=innerWidth>innerHeight?'landscape':'portrait';settings.season=f18Season(window.__F18NOW);settings.tires=f18Tire(settings.season);settings.f18=1;
  startTutorial();g19SeasonSet(settings.season);}catch(e){f18Log(e,'start');persist();openMenu();}}   // g19SeasonSet：存檔、設定頁的按鈕一起同步
document.addEventListener('click',e=>{if(e.target&&e.target.id==='gmConsentOK')F18.go=f18Fresh();},true);
document.addEventListener('click',e=>{if(!F18.go||!e.target||e.target.id!=='gmConsentOK')return;F18.go=false;if(!gameConsentNeeded())f18Start();});   // 冒泡階段：原本的同意已經寫進 settings.agreed
// 看條款的時候先建好暖身的街道（同意後不用等）；條款視窗是不透明的，看不到後面
function f18Pre(){if(F18.pre||state!=='menu'||!f18Fresh())return;const c=$('gmConsent');if(!c||c.hidden)return;F18.pre=true;const s=settings.season,t=settings.tires,i=levelIdx;
 try{settings.season=f18Season(window.__F18NOW);settings.tires=f18Tire(settings.season);levelIdx=gameTutLevel();buildWorld(LEVELS[levelIdx]);resetSim();cam.init=false;}catch(e){f18Log(e,'pre');levelIdx=i;}finally{if(s===undefined)delete settings.season;else settings.season=s;settings.tires=t;}
 setTimeout(()=>{if(state==='menu'&&L===LEVELS[gameTutLevel()])try{f18wSet(f18Season(window.__F18NOW)==='winter');f18wWarm();f18wCoats();}catch(e){f18Log(e,'pre winter');}},250);}
if(f18Fresh()){let n=0;const iv=setInterval(()=>{if(!window.__bootOK&&++n<200)return;clearInterval(iv);setTimeout(f18Pre,400);},100);}
/* ---------- 暖身：小牌、跳過、第 3 步停進黃框 ---------- */
const f18Trip=()=>{const w=settings.season==='winter',t=settings.tires==='stud';return I18N.on?(w?'Trip: winter':'Trip: no snow')+(t?', snow tires':''):(w?'行程：冬天':'行程：其他季節')+(t?'・雪胎':'');};   // 寫「行程」：這是要去玩的季節，不是眼前這條街的天氣
function f18Ui(){if(F18.ui)return F18.ui;const b=gameEl('div','f18-bar',null,$('hud'));b.id='f18Bar';b.hidden=true;b.setAttribute('data-noi18n','');
 const trip=gameEl('button','f18-trip',null,b),skip=gameEl('button','f18-skip',null,b);trip.type=skip.type='button';trip.id='f18Trip';skip.id='f18Skip';skip.textContent=f18S('跳過暖身');
 trip.addEventListener('click',e=>{e.stopPropagation();f18Arm(e);f18Open('set');});skip.addEventListener('click',e=>{e.stopPropagation();f18Arm(e);f18Skip();});
 const lb=gameEl('div','f18-lb','<span></span><b></b><small>m</small>',$('hud'));lb.id='f18Lb';lb.hidden=true;lb.setAttribute('data-noi18n','');lb.setAttribute('aria-hidden','true');lb.children[0].textContent=f18S('停這裡');return F18.ui={bar:b,trip,skip,lb,m:lb.children[1]};}
// HUD 的按鈕是 pointerup 就先觸發（v12.1），真正的 click 晚一點才到；這時畫面已經換掉，會點到底下的首頁卡片 → 吃掉那一下
function f18Arm(e){if(!e.isTrusted)F18.eat=performance.now();}
addEventListener('click',e=>{if(!F18.eat||!e.isTrusted)return;const t=F18.eat;F18.eat=0;if(performance.now()-t<600){e.stopImmediatePropagation();e.preventDefault();}},true);
function f18Hide(){$('hud').classList.toggle('f18-on',F18.on);if(F18.ui){F18.ui.bar.hidden=true;F18.ui.lb.hidden=true;}if(F18.ov)F18.ov.hidden=true;F18.mode='';F18.ph='';f18BoxOff();}
function f18Off(){if(F18.on)f18Lite(false);F18.on=false;F18.n=0;F18.best=null;f18Hide();}
{const _g=g19SeasonSet;g19SeasonSet=function(){const r=_g.apply(this,arguments);if(F18.on)f18wSync();if(F18.ui)F18.ui.trip.textContent=f18Trip();return r;};}
/* 暖身只要一條街：遠處的房子細節、路人少畫一點，三角形壓在上限內（標準 16 萬、高畫質 28 萬）；離開就恢復 */
function f18Lite(on){S2.AHEAD=on?170:320;S2.lastS=-1e9;V21S.tier=-1;}
// 街景 200 m 一塊：眼前這塊畫中等細節，超過 200 m 遠的、已經開過的只畫必要的（高畫質的細節串 userData.r2 由 r2LodFrame 管）
{const _t=v21sTier;v21sTier=function(){if(!F18.on||!L||L!==LEVELS[gameTutLevel()])return _t.apply(this,arguments);V21S.tier=-1;const t=QL.lvl>=3?0:1,c=camera.position,fx=Math.sin(sim.psi),fz=Math.cos(sim.psi);
  for(const m of V21S.chunks){if(m.userData.r2)continue;const g=m.geometry,q=g.boundingSphere.center,f=(q.x-c.x)*fx+(q.z-c.z)*fz,n=m.userData.v21s.cut[f>200||f<-45?0:t];if(g.drawRange.count!==n)g.setDrawRange(0,n);}};}
{const _l=r2LodFrame;r2LodFrame=function(){if(!F18.on)return _l.apply(this,arguments);const s=sim.s;sim.s=s-125;try{return _l.apply(this,arguments);}finally{sim.s=s;}};}
{const _g=v23Gather;v23Gather=function(){const o=_g.apply(this,arguments);if(F18.on){let n=0;for(let i=0;i<o.length;i++)if(f18Few(o[i]))o[n++]=o[i];o.length=n;}return o;};}
const f18Few=a=>a.type!=='chicken'&&a.type!=='cat'&&!(typeof a.key==='string'&&/^st\d*[13579]$/.test(a.key))&&(a.x-sim.x)**2+(a.z-sim.z)**2<8100;   // 路人一半、90 m 以內，不畫貓和雞
{const _n=n4Season;n4Season=function(){return F18W.sea||(F18W.on&&F18W.coat?'W':_n.apply(this,arguments));};}   // 冬天：路人換成大衣、圍巾（衣服模型先建好才換，見 f18wCoats）
function f18BoxOff(){const b=F18.box;if(!b)return;F18.box=null;if(b.parent)b.parent.remove(b);b.geometry.dispose();b.material.dispose();}
// 黃框：畫在路面上的四條邊（車道中央，長 7 m），前緣貼著停止線；平的、壓得過去
function f18BoxOn(ln){f18BoxOff();const P=[],s1=ln-.35,s0=ln-F18_LEN,a=LANE-1.2,b=LANE+1.2,w=.18,q=(u0,u1,d0,d1)=>{const c=[[u0,d0],[u1,d0],[u1,d1],[u0,d1]].map(x=>{const p=posAt(x[0],x[1]);return[p.x,p.y+.062,p.z];});for(const k of[0,1,2,0,2,3])P.push(...c[k]);};
 q(s0,s1,a,a+w);q(s0,s1,b-w,b);q(s0,s0+w,a+w,b-w);q(s1-w,s1,a+w,b-w);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));
 const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0xffc800,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));m.name='f18Box';scene.add(m);F18.box=m;F18.line=ln;F18.m=-1;
 const p=posAt(ln-F18_LEN/2,LANE);F18.v0=[p.x,p.y+1.9,p.z];}
const f18Brk=u=>u*u/7+u*.8+2;   // 乾路面：反應 0.8 秒＋不用踩死的煞車距離
// 停止線＝市區關的斑馬線（前 2 m）和號誌路口；都太近或開過頭了就回起點
function f18Next(){const f=sim.s+carCorners()[0],need=f18Brk(sim.speed)+12,L0=(L.rules||[]).filter(r=>r.k==='xwalk'&&!r.after||r.k==='signal').map(r=>r.k==='signal'?r.s-.45:r.s-2);let ln=L0.find(x=>x-f>need);if(ln==null){resetSim();cam.init=false;physAcc=0;ln=L0[0];}f18BoxOn(ln);f18Ph('go');}
function f18Ph(p){if(F18.ph===p)return;F18.ph=p;gameTutMark();}
{const _m=gameTutMark;gameTutMark=function(){if(!(F18.on&&tut&&tut.i===2&&state==='run'))return _m.apply(this,arguments);const k=GTUT_EL[2];GTUT_EL[2]=F18.ph==='brk'?k:GTUT_EL[0];try{_m.apply(this,arguments);}finally{GTUT_EL[2]=k;}
  if(F18.ph==='roll'){document.querySelectorAll('.gm-tutfocus').forEach(e=>e.classList.remove('gm-tutfocus'));for(const id of['gmFinger','gmTutKey']){const e=$(id);if(e)e.hidden=true;}}};}
const F18_SAY=['油門推到時速 20','方向盤左右各一次'];   // 有手指動畫指著，字只要一行
// 第 2 步：照手指動畫的幅度滑（左右各 36 px）就算。原本看轉向量 0.5，要滑超過 79 px，從方向盤中心滑到邊緣（約 57 px）也不算，會卡住。只改暖身的判定，方向盤手感不變
const f18Wheel=()=>{if(tut&&tut.i===1&&touch.steerOn){if(touch.steer>.1)tut.l=true;else if(touch.steer<-.1)tut.r=true;}};
{const _t=tutTick;tutTick=function(){f18Wheel();if(!F18.on||!tut)return _t.apply(this,arguments);if(tut.i<2){const S=TUT[tut.i],o=S.say;if(IS_TOUCH)S.say=F18_SAY[tut.i];let r;try{r=_t.apply(this,arguments);}finally{S.say=o;}if(tut&&tut.i===2)try{f18Next();}catch(e){f18Log(e,'box');}return r;}return f18Tick();};}
function f18Tick(){const c=sim,g=F18.line-c.s-carCorners()[0],u=c.speed,kmh=u*KMH;if(g>170){f18Next();return;}   // 開出路外被放回起點：重新選停止線
 if(u<.4&&c.brk>.25&&g<=F18_LEN){f18Done(g);return;}
 f18Ph(g<f18Brk(u)?'brk':kmh<22?'go':'roll');
 coach(g<-.3?'暖身 3/3：過線了，踩煞車停下來':u<.6&&g>F18_LEN&&c.brk>.25?'暖身 3/3：還沒到，再往前開一點':F18.ph==='brk'&&u>1?'暖身 3/3：現在踩煞車！':'暖身 3/3：停進前面的黃框','info',.5,5);}
{const _u=updateCamera;updateCamera=function(){const r=_u.apply(this,arguments);if(F18.ui)try{f18Label();if(F18.mode==='res'&&state==='f18')f18Cam();}catch(e){f18Log(e,'label');}return r;};}
function f18Label(){const U=F18.ui,on=F18.on&&!!tut&&state==='run';if(U.bar.hidden===on)U.bar.hidden=!on;if(!on||!F18.box||tut.i!==2){if(!U.lb.hidden)U.lb.hidden=true;return;}
 const v=F18.v,p=F18.v0;camera.updateMatrixWorld();v.set(p[0],p[1],p[2]).project(camera);const cv=renderer.domElement,W=cv.clientWidth,H=cv.clientHeight,show=v.z<1&&Math.abs(v.x)<1.1;if(U.lb.hidden===show)U.lb.hidden=!show;if(!show)return;
 const m=Math.max(0,Math.round(F18.line-sim.s-carCorners()[0]));if(m!==F18.m){F18.m=m;U.m.textContent=m;}
 U.lb.style.transform='translate(-50%,-100%) translate('+Math.min(W-70,Math.max(70,(v.x+1)/2*W)).toFixed(1)+'px,'+Math.min(H*.6,Math.max(H*.26,(1-v.y)/2*H)).toFixed(1)+'px)';}
// 結果卡的背景：從右前方看車頭和停止線（畫面中心移到卡片以外的地方；離開後每幀的鏡頭本來就會還原 fov 和位移）
function f18Cam(){const c=sim,l=car.userData.dims.len/2,fx=Math.sin(c.psi),fz=Math.cos(c.psi),lx=Math.cos(c.psi),lz=-Math.sin(c.psi),cv=renderer.domElement,W=cv.clientWidth,H=cv.clientHeight,pt=W<H,A=pt?10.6:8.6,B=pt?5:4.6,o=F18.ov.firstChild;
 camera.position.set(c.x+fx*A-lx*B,c.y+(pt?3.8:2.9),c.z+fz*A-lz*B);camera.up.set(0,1,0);camera.lookAt(c.x+fx*(l+.2),c.y+.6,c.z+fz*(l+.2));camera.fov=pt?62:50;
 if(pt)camera.setViewOffset(W,H,0,Math.round(Math.min(H*.4,o.offsetHeight/2)),W,H);else camera.setViewOffset(W,H,Math.round(Math.min(W*.3,o.offsetWidth/2)),0,W,H);camera.updateProjectionMatrix();camera.updateMatrixWorld();sky.position.copy(camera.position);}
/* ---------- 停好：星星、再停一次、下一關；季節和拿法的切換 ---------- */
function f18Done(g){const a=Math.abs(g),lane=Math.abs(sim.d-LANE)<1.3,st=!lane?1:g>=-.05&&g<=1.2?3:g>=-.5&&g<=3.2?2:1;const first=!F18.n++;if(g>=-.05&&lane)F18.best=Math.min(F18.best==null?99:F18.best,Math.max(0,g));F18.last={g,st,lane};
 tut=null;try{localStorage.setItem('snowdojo.tut','1');}catch(e){}f18Open('res');gameSfx(st===3?'star':'ok');try{gameHaptic('pass');}catch(e){}if(first)gameSaveMirror();}
function f18Card(){if(F18.ov)return F18.ov;const o=gameEl('div','f18-ov',null,$('app'));o.id='f18Ov';o.hidden=true;o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-labelledby','f18T');o.setAttribute('data-noi18n','');
 o.innerHTML='<div class="f18-card"><div class="f18-hd"><small></small><div class="f18-st" role="img"></div><h2 id="f18T"></h2><p class="f18-d"></p><p class="f18-tip"></p></div><div class="f18-act"><button class="btn primary" type="button" id="f18Next"></button><div class="f18-2"><button class="btn" type="button" id="f18Again"></button><button class="btn" type="button" id="f18Home"></button></div></div>'+
  '<div class="f18-set"><h3></h3><div class="f18-r"><span></span><div class="seg" role="group" data-k="season"><button type="button" data-v="winter"><b></b><small></small></button><button type="button" data-v="other"><b></b><small></small></button></div></div>'+
  (IS_TOUCH?'<div class="f18-r"><span></span><div class="seg" role="group" data-k="hold"><button type="button" data-v="portrait"><b></b></button><button type="button" data-v="landscape"><b></b></button></div></div>':'')+'<p class="f18-fine"></p></div></div>';
 const q=s=>o.querySelector(s),tx=(s,z)=>{q(s).textContent=f18S(z);};tx('#f18Again','再停一次');tx('#f18Home','回首頁');
 const R=o.querySelectorAll('.f18-r');R[0].children[0].textContent=f18S('季節');R[0].children[1].setAttribute('aria-label',f18S('季節'));tx('[data-v="winter"] b','冬天有雪');tx('[data-v="winter"] small','雪胎');tx('[data-v="other"] b','其他季節');tx('[data-v="other"] small','夏季胎');
 if(R[1]){R[1].children[0].textContent=f18S('手機');R[1].children[1].setAttribute('aria-label',f18S('手機'));tx('[data-v="portrait"] b','直拿');tx('[data-v="landscape"] b','橫拿');}
 o.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const k=b.parentNode.dataset.k;gameSfx('tap');if(k==='season'){g19SeasonSet(b.dataset.v);f18Sync();}else if(k==='hold'){f18Hold(b.dataset.v);f18Sync(true);}
  else if(b.id==='f18Next'){if(F18.mode==='set')f18Back();else openBrief(gameTutNextIdx());}else if(b.id==='f18Again')f18Again();else if(b.id==='f18Home')openMenu();});
 addEventListener('resize',()=>{if(F18.mode)f18Sync();});F18.ov=o;return o;}
function f18Sync(tapped){const o=f18Card(),land=innerWidth>innerHeight;o.querySelectorAll('[data-k="season"] button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.v===settings.season)));o.querySelectorAll('[data-k="hold"] button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.v===settings.holdPref)));
 const w=settings.holdPref,turn=IS_TOUCH&&(w==='landscape')!==land;o.querySelector('.f18-fine').classList.toggle('on',!!(turn&&(tapped||F18.turn)));o.querySelector('.f18-fine').textContent=f18S(turn&&(tapped||F18.turn)?(w==='landscape'?'把手機轉橫就好。轉不動？先關掉手機的「直向鎖定」。':'直接把手機轉直就好。'):'之後在首頁「換季節／車」或「設定」也能換。');if(tapped)F18.turn=turn;if(F18.ui)F18.ui.trip.textContent=f18Trip();
 if(F18.mode==='res'){const n=LEVELS[(()=>{const t=G19.tutDoneT,i=gameTutNextIdx();G19.tutDoneT=t;return i;})()];$('f18Next').textContent=i18nT('下一關：{0}',{0:i18nT(n.name)});}else $('f18Next').textContent=f18S('繼續開車');}
const f18M=x=>x.toFixed(1);
function f18Open(mode){const o=f18Card(),res=mode==='res',en=I18N.on,R=F18.last;F18.mode=mode;F18.turn=false;state='f18';show('f18');gameTutMark();if(F18.ui)F18.ui.lb.hidden=true;$('coach').hidden=true;coachUntil=0;o.classList.toggle('set',!res);
 const q=s=>o.querySelector(s);if(res){q('.f18-hd small').textContent=f18S('第一趟完成');q('.f18-st').innerHTML='★★★'.split('').map((x,i)=>'<i'+(i<R.st?' class="on"':'')+'>★</i>').join('');q('.f18-st').setAttribute('aria-label',en?R.st+' of 3 stars':R.st+' 顆星');
  q('h2').textContent=f18S(R.g<-.05?'衝過線了！':R.st===3?'剛剛好！':R.st===2?'停進去了！':'停下來了！');const a=f18M(Math.abs(R.g)),bs=F18.n>1&&F18.best!=null?(en?' · best '+f18M(F18.best)+' m':'・最佳 '+f18M(F18.best)+' 公尺'):'';
  q('.f18-d').innerHTML=(R.g<-.05?(en?'<b>'+a+' m</b> past the stop line':'超過停止線 <b>'+a+'</b> 公尺'):(en?'<b>'+a+' m</b> before the stop line':'離停止線 <b>'+a+'</b> 公尺'))+bs;
  q('.f18-tip').textContent=f18S(!R.lane?'黃框在左邊車道：日本靠左開。':R.g<-.5?'下次早一點踩煞車。':'在日本，斑馬線有人要過，就停在這條線前。');q('.f18-set h3').textContent=f18S('先幫你設好了，點一下就換');}
 else q('.f18-set h3').textContent=f18S('這次自駕');
 f18Sync();o.hidden=false;o.firstChild.scrollTop=0;setTimeout(()=>{try{$('f18Next').focus({preventScroll:true});}catch(e){}},30);}
function f18Back(){F18.ov.hidden=true;F18.mode='';for(const k in keys)keys[k]=false;gTouchClear();state='run';show('hud');cd=.01;physAcc=0;gameTutMark();}
function f18Again(){if(F18.ov)F18.ov.hidden=true;F18.mode='';tut={i:2,l:true,r:true};levelIdx=gameTutLevel();startRun();$('hTag').textContent='00 · 暖身';$('hName').textContent='基本操作';$('hGoal').textContent='跟著提示做 3 個動作';cd=.01;f18Next();}
/* ---------- 暖身街道跟著季節走：冬天＝落葉樹（沒有櫻花）、草地枯黃、屋頂和草地留一點殘雪、天空偏冷；路面一直是乾的柏油 ----------
   不重建世界：同一條街，把場景裡「街景材質」換成多一段冬天算法的複本（依頂點的顏色、法線、高度認出草地／屋頂／樹叢，雪斑用世界座標的雜訊算在像素上，不加三角形），
   落葉的樹種換成枯枝幾何（位置、大小不變）。換季節＝換材質和幾何的指標，馬上生效；離開暖身就換回原本的，市區關完全一樣。 */
const F18W={on:false,world:null,sw:[],tr:[],mats:new Map(),geo:null,u:{sun:{value:new THREE.Vector3(.3,.8,.3)}},c:new THREE.Color(),c2:new THREE.Color(),ms:0,sea:null,coat:false,cq:null};
const F18W_BARE=new Set(['sakura','broad','broadA','street','maple','ginkgo']);   // 冬天會落葉的樹種；杉、檜、樟、生垣照樣是綠的
const F18W_GLSL='varying vec3 vF18p;varying vec3 vF18n;varying vec4 vF18k;\n',F18W_NOISE='float f18h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}\nfloat f18n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(f18h(i),f18h(i+vec2(1,0)),f.x),mix(f18h(i+vec2(0,1)),f18h(i+vec2(1,1)),f.x),f.y);}\n';
// 冬天的材質：原本的材質照跑，最後再依「草地 x／樹叢 y／斜屋頂 z／平屋頂 w」改顏色
function f18wMat(m,kind){let c=F18W.mats.get(m);if(c)return c;c=m.clone();c.userData={shared:true,f18:1};const roof=kind==='v25'?'(uv.x>.625&&uv.x<.875&&uv.y>.875)':kind==='s2'?'(uv.x<.5&&uv.y>.75&&uv.y<.875)':kind==='v21'?'(position.y>2.4)':'false';
 c.onBeforeCompile=function(sh,r){if(m.onBeforeCompile)m.onBeforeCompile.call(m,sh,r);sh.uniforms.f18s=F18W.u.sun;
  sh.vertexShader=F18W_GLSL+sh.vertexShader.replace('#include <color_vertex>',`#include <color_vertex>
	{vec3 q=${kind==='flat'?'vec3(0.,1.,0.)':'color.rgb'};float g=step(max(q.r*1.04,q.b*1.12),q.g),up=step(.72,normal.y),low=${kind==='terr'?'1.':'step(position.y,1.3)'};
	 float gr=${kind==='terr'||kind==='flat'?'1.':'g*up*low'},rf=${roof}&&g<.5&&normal.y>.3&&position.y>2.?1.:0.;
	 vF18p=(modelMatrix*vec4(position,1.)).xyz;vF18n=normal;vF18k=vec4(gr,g*(1.-gr),rf*step(normal.y,.97),${kind==='terr'||kind==='flat'?'0.':'(1.-g)*step(.97,normal.y)*step(2.4,position.y)'});}`);
  sh.fragmentShader='uniform vec3 f18s;\n'+F18W_GLSL+F18W_NOISE+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
	{vec3 c0=diffuseColor.rgb;float lm=dot(c0,vec3(.3,.55,.15)),a=f18n(vF18p.xz*.32),b=f18n(vF18p.xz*1.35+9.),d=f18n(vF18p.xz*5.3),n=a*.55+b*.32+d*.13;
	 vec3 S=vec3(.80,.86,.93);
	 if(vF18k.x>.5){vec3 dry=mix(vec3(1.10,1.00,.60),vec3(.98,.90,.66),b)*lm;c0=mix(dry,c0*vec3(1.05,.85,.8),.16);c0=mix(c0,S*(.86+.14*d),smoothstep(.555,.61,n));}
	 else if(vF18k.y>.5)c0=mix(c0,lm*vec3(.98,1.02,.82),.45)*.86;
	 else if(vF18k.z>.5){float sh=clamp(.62-dot(normalize(vF18n),f18s),-.4,.6);c0=mix(c0,S*(.88+.12*d),smoothstep(.0,.08,sh*.6+n-.50));}
	 else if(vF18k.w>.5)c0=mix(c0,S*(.88+.12*d),smoothstep(.52,.59,n));
	 diffuseColor.rgb=c0;}`);};
 c.customProgramCacheKey=()=>'f18w'+kind+'|'+(m.customProgramCacheKey?m.customProgramCacheKey.call(m):'');F18W.mats.set(m,c);return c;}
function f18wKind(m){if(m===MAT.terrain)return'terr';if(m===V21S.mat)return'v21';if(V25&&(m===V25.mat||m===R2.mat||m===R2.std))return'v25';if(m===S2.mat)return's2';const q=m.color;if(m.type==='MeshLambertMaterial'&&!m.vertexColors&&!m.map&&q&&q.g>q.r*1.1&&q.g>q.b*1.1&&(m.userData==null||!m.userData.shared))return'flat';return null;}
// 枯枝：樹幹、主枝、細枝（實體，近看有厚度）＋小枝的貼圖卡（畫在街景圖集沒用到的一格）
function f18wTwig(){if(!S2.tex||S2.tex.f18)return;S2.tex.f18=1;S2_CELL.f18tw=[2,7];const g=S2.tex.image.getContext('2d'),r=rng(1818);g.save();g.setTransform(1,0,0,1,2*S2_C,7*S2_C);g.beginPath();g.rect(0,0,S2_C,S2_C);g.clip();g.clearRect(0,0,S2_C,S2_C);g.lineCap='round';
 const br=(x,y,a,l,w,k)=>{const x2=x+Math.cos(a)*l,y2=y-Math.sin(a)*l;g.strokeStyle='rgb('+(150+k*14)+','+(138+k*13)+','+(128+k*12)+')';g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.stroke();if(k<4)for(let i=0;i<(k<2?3:2);i++)br(x2,y2,a+(r()-.5)*1.25,l*(.66+r()*.16),Math.max(2.1,w*.66),k+1);};
 br(64,127,Math.PI/2,34,6,0);g.restore();S2.tex.needsUpdate=true;}
function f18wBare(sp,lod){const B=s2B(),R=rng(1810+sp.length*7+lod),wide=sp==='sakura',tp=wide?[.4,2.7,.1]:[.1,3.2,.05],bark=s2c(wide?'#5c5450':'#72685e'),tw=s2c(wide?'#857f7a':'#98908a');
 s2Trunk(B,[[0,0,0],[tp[0]*.4,tp[1]*.55,0],tp],wide?.3:.24,wide?.2:.16,lod?4:6,bark);const N=wide?6:6,H=wide?5.9:7.4,W=wide?2.9:2.1;
 const card=(p,dx,dy,dz,s)=>{const l=Math.hypot(dx,dy,dz)||1,u=[dx/l,dy/l,dz/l],a=R()*6.283;let v=[u[1]*Math.sin(a)-u[2]*Math.cos(a),u[2]*Math.sin(a*1.7)-u[0]*Math.sin(a),u[0]*Math.cos(a)-u[1]*Math.sin(a*1.7)];const m=Math.hypot(v[0],v[1],v[2])||1;v=v.map(q=>q/m*s*.5);
  const t=[p[0]+u[0]*s,p[1]+u[1]*s,p[2]+u[2]*s],q=(o,e)=>[o[0]+v[0]*e,o[1]+v[1]*e,o[2]+v[2]*e];s2Quad(B,q(p,-1),q(p,1),q(t,1),q(t,-1),s2k(tw,.85+R()*.3),s2UV('f18tw'),[u[0]*.5,.85,u[2]*.5]);};
 for(let i=0;i<N;i++){const a=i/N*6.283+R()*.6,top=i===N-1,r=top?.3:W*(.75+R()*.35),y=top?H*.86:H*(.62+R()*.2),e=[tp[0]+Math.cos(a)*r,y,tp[2]+Math.sin(a)*r],m=[tp[0]+Math.cos(a)*r*.5,tp[1]+(y-tp[1])*.55+.15,tp[2]+Math.sin(a)*r*.5];
  s2Trunk(B,lod?[tp,e]:[tp,m,e],wide?.13:.1,.045,lod?3:4,bark);const n=lod?2:4;
  for(let j=0;j<n;j++){const b=a+(R()-.5)*2,p=j%2?e:[(m[0]+e[0])/2,(m[1]+e[1])/2,(m[2]+e[2])/2];card(p,Math.cos(b)*(top?.5:.95),.55+R()*.7,Math.sin(b)*(top?.5:.95),(lod?2.7:1.9)*(.8+R()*.4));}
  if(!lod)for(let j=0;j<2;j++){const b=a+(j?-1:1)*(.6+R()*.4),q=[m[0]+Math.cos(b)*1.1,m[1]+.75+R()*.4,m[2]+Math.sin(b)*1.1];s2Trunk(B,[m,q],.06,.03,3,bark);card(q,Math.cos(b),.8,Math.sin(b),1.5+R()*.5);}}
 return s2Geo(B);}
function f18wGeo(sp){const k=sp==='sakura'?'sakura':'broad',G=F18W.geo||(F18W.geo={});if(!G[k]){f18wTwig();G[k]=s2NR(()=>({hi:f18wBare(k,0),lo:f18wBare(k,1)}));}return G[k];}
// 收集這條街要換的東西（建好世界後做一次）
function f18wScan(){F18W.world=world;F18W.sw.length=0;F18W.tr.length=0;world.traverse(o=>{if(!o.isMesh||Array.isArray(o.material))return;if(!o.isInstancedMesh){const k=f18wKind(o.material);if(k)F18W.sw.push([o,o.material,f18wMat(o.material,k)]);}});
 const tf=typeof V22S!=='undefined'&&V22S.tuft;if(tf&&tf.parent){let c=F18W.mats.get(tf.material);if(!c){const m=tf.material;c=m.clone();c.userData={shared:true,f18:1};c.onBeforeCompile=m.onBeforeCompile;c.customProgramCacheKey=m.customProgramCacheKey;c.color.setRGB(1.1,.98,.72);F18W.mats.set(m,c);}F18W.sw.push([tf,tf.material,c]);}
 if(R2.on||R2.tims.length)for(const q of R2.tims)if(F18W_BARE.has(q.sp)&&q.hi.parent&&S2.tmat&&q.hi.material===S2.tmat){const G=f18wGeo(q.sp);F18W.tr.push([q.hi,q.hi.geometry,G.hi],[q.lo,q.lo.geometry,G.lo]);}
 for(const im of S2.gims){const u=im.userData.s2t;if(u&&F18W_BARE.has(u.sp)){const G=f18wGeo(u.sp);F18W.tr.push([u,u.hi,G.hi,'hi',im],[u,u.lo,G.lo,'lo',im]);}}}
function f18wSet(on){on=!!on;const t0=performance.now();if(F18W.world&&F18W.world!==world){F18W.on=false;F18W.warm=null;F18W.world=null;F18W.sw.length=F18W.tr.length=0;}if(on===F18W.on)return;if(!world)return;
 if(on&&!F18W.world)f18wScan();F18W.on=on;for(const q of F18W.sw)if(on||q[0].material===q[2])q[0].material=q[on?2:1];
 for(const q of F18W.tr){if(q[3]){q[0][q[3]]=q[on?2:1];if(q[4].geometry===q[on?1:2])q[4].geometry=q[on?2:1];}else q[0].geometry=q[on?2:1];}
 if(VIS.sunDir)F18W.u.sun.value.copy(VIS.sunDir).normalize();VISG.dirty=true;F18W.ms=+(performance.now()-t0).toFixed(1);}
// 該不該是冬天的樣子：只有新玩家的暖身
function f18wSync(){try{f18wSet(F18.on&&settings.season==='winter'&&L===LEVELS[gameTutLevel()]);}catch(e){f18Log(e,'winter');}}
// 兩個季節的著色器都先編譯好：之後換季節不會頓
function f18wWarm(){if(F18W.warm===world||!world)return;const on=F18W.on;try{f18wSet(!on);renderer.compile(scene,camera);}finally{f18wSet(on);}renderer.compile(scene,camera);F18W.warm=world;}
// 路人的冬裝、春裝模型：看條款、停在卡片上的時候一次建一種；開車中不建。冬裝沒建完就先穿原本的，不會卡
function f18wCoats(){if(F18W.cq||F18W.coat||!PPL.on)return;const T=PERF2_V23.filter(k=>PPL_TYPES.has(k)),Q=F18W.cq=[];for(const sea of['W','M'])for(const k of T)Q.push([sea,k]);const nW=T.length;let n=0;
 const step=()=>{if(state==='run'){setTimeout(step,400);return;}const q=Q.shift();if(!q){F18W.cq=null;return;}try{F18W.sea=q[0];pplTC();v23Type(q[1]);}catch(e){f18Log(e,'coat');Q.length=0;}finally{F18W.sea=null;pplTC();}if(++n===nW)F18W.coat=true;setTimeout(step,40);};setTimeout(step,200);}
// 從首頁進暖身：反正正在建街道，冬裝一起建好
function f18wCoatNow(){if(F18W.coat||F18W.cq||!PPL.on)return;try{F18W.sea='W';pplTC();for(const k of PERF2_V23)if(PPL_TYPES.has(k))v23Type(k);F18W.coat=true;}finally{F18W.sea=null;pplTC();}}
function f18wFree(){F18W.warm=null;f18wSet(false);F18W.world=null;F18W.sw.length=F18W.tr.length=0;for(const c of F18W.mats.values())c.dispose();F18W.mats.clear();}
// 天空偏冷：每幀照原本算完再偏一點，畫完就還原（高畫質記進它自己的還原表；標準畫質只動 visWeatherRestore 會還原的那幾個值）
{const _v=visFrame;visFrame=function(){const r=_v.apply(this,arguments);if(F18W.on)try{f18wSky();}catch(e){f18Log(e,'sky');}return r;};}
function f18wPut(h,o,k,v){if(h)hqRec(o,k,v);else if(o[k].isColor)o[k].copy(v);else o[k]=v;}
function f18wSky(){if(F18W.world!==world){f18wSync();return;}V19.sea.value=0;   // 遠山、草叢用原本冬天的樣子（v19Frame 每幀會重設，離開就回來）
 const h=!!(HQ.on&&HQ.dome),C=F18W.c,tu=visDome.material.uniforms.top;
 f18wPut(h,scene.fog,'color',C.copy(scene.fog.color).lerp(F18W.c2.setRGB(.70,.77,.85),.5));f18wPut(h,scene,'background',C);f18wPut(h,tu,'value',C.copy(tu.value).lerp(F18W.c2.setRGB(.30,.40,.55),.55));f18wPut(h,sun,'intensity',sun.intensity*.86);
 if(h){const u=HQ.dome.uniforms;u.mid.value.lerp(F18W.c2.setRGB(.62,.70,.80),.6);u.cov.value=Math.max(u.cov.value,.62);u.cLit.value.lerp(F18W.c2.setRGB(.86,.90,.96),.6);u.cDark.value.lerp(F18W.c2.setRGB(.52,.58,.67),.6);u.sunK.value*=.55;}}
function f18Skip(){tut=null;try{localStorage.setItem('snowdojo.tut','1');}catch(e){}openMenu();u26Toast(f18S('暖身在「關卡」裡'));const t=document.querySelector('body>.u26-toast:last-of-type');if(t){t.style.whiteSpace='nowrap';if(innerWidth<innerHeight)t.style.bottom='calc(var(--u-sab) + 92px)';}}
function f18Hold(v){settings.holdPref=v;persist();document.querySelectorAll('[data-gkey="holdPref"]').forEach(r=>r._sync&&r._sync());}
// 設定頁「這次自駕」：季節下面加一列「手機：直拿／橫拿」（原本只在「更多」裡面，不好找）；電腦沒有
function f18SetRow(){try{const s=IS_TOUCH&&document.querySelector('#gmPane_settings .u26-onoff [data-v="winter"]'),r=s&&s.closest('.u26-row');if(!r||r.parentNode.querySelector('.f18-hold'))return;const n=u26Row(r.parentNode,'手機','f18-hold');u26OnOff(n,()=>settings.holdPref||'',f18Hold,[['portrait','直拿'],['landscape','橫拿']]);r.after(n);}catch(e){f18Log(e,'set row');}}
{const _b=u26SetBuild;u26SetBuild=function(){const r=_b.apply(this,arguments);f18SetRow();return r;};}f18SetRow();
addEventListener('keydown',e=>{if(e.key!=='Escape'||state!=='f18')return;e.preventDefault();e.stopImmediatePropagation();if(F18.mode==='set')f18Back();else openMenu();},true);
{const _s=startTutorial;startTutorial=function(){f18Off();F18.on=!!settings.f18;const r=_s.apply(this,arguments);f18wSync();if(F18.on)try{f18wWarm();if(F18W.on&&!F18.pre)f18wCoatNow();f18wCoats();f18Lite(true);cd=.01;$('hud').classList.add('f18-on');const U=f18Ui();U.trip.textContent=f18Trip();U.bar.hidden=false;}catch(e){f18Log(e,'ui');}return r;};}
{const _s=startRun;startRun=function(){if(!tut){f18Off();f18wFree();}return _s.apply(this,arguments);};}
{const _o=openMenu;openMenu=function(){f18Off();f18wFree();return _o.apply(this,arguments);};}
{const _o=openBrief;openBrief=function(){f18Off();f18wFree();return _o.apply(this,arguments);};}
gameCss('#hud.f18-on .lvl,#hud.f18-on #m9lvl{visibility:hidden!important}#hud.f18-on #coach{font-size:19px!important;padding:9px 14px!important}html[lang="en"] #app.touch-mode #hud.f18-on #coach{font-size:17px!important;padding:6px 13px!important}@media (orientation:landscape) and (max-width:740px){#app.touch-mode #hud.f18-on #coach{top:calc(var(--sat) + 58px)!important}}@media (orientation:landscape) and (max-height:350px){#hud .f18-bar{top:calc(var(--sat) + 114px)}}@media (orientation:landscape){html[lang="en"] #app.touch-mode #hud.f18-on #coach{top:calc(var(--sat) + 60px)!important}}.f18-bar{position:absolute;z-index:31;display:flex;gap:8px;top:calc(var(--sat) + 120px);right:calc(var(--sar) + 12px);pointer-events:auto}.f18-bar[hidden],.f18-lb[hidden],.f18-ov[hidden]{display:none!important}'+
 '.f18-bar button{min-height:44px;padding:0 14px;border-radius:22px;border:1px solid rgba(255,255,255,.4);background:rgba(10,16,23,.82);color:#fff;font:800 15px/1 var(--body);white-space:nowrap;cursor:pointer;-webkit-tap-highlight-color:transparent}.f18-trip::after{content:"";display:inline-block;width:7px;height:7px;margin:0 2px 3px 9px;border:solid currentColor;border-width:0 2px 2px 0;transform:rotate(45deg)}.f18-bar .f18-skip{border-color:#ffd100;color:#ffd100}'+
 '.f18-lb{position:absolute;left:0;top:0;z-index:9;display:flex;align-items:baseline;gap:6px;padding:7px 13px 8px;border-radius:12px;background:#ffd100;color:#111;font:800 16px/1.1 var(--body);white-space:nowrap;pointer-events:none;will-change:transform;box-shadow:0 3px 12px rgba(0,0,0,.4)}.f18-lb b{font-size:25px;font-variant-numeric:tabular-nums}.f18-lb small{font-size:14px;margin-left:-3px}.f18-lb::after{content:"";position:absolute;left:50%;bottom:-9px;margin-left:-10px;border:10px solid transparent;border-top-color:#ffd100;border-bottom:0}'+
 '.f18-ov{position:absolute;inset:0;z-index:40;display:flex;align-items:flex-end;justify-content:center;padding:0 calc(var(--sar) + 10px) calc(var(--sab) + 10px) calc(var(--sal) + 10px);pointer-events:auto;background:linear-gradient(180deg,rgba(8,14,20,0) 20%,rgba(8,14,20,.6) 75%)}'+
 '.f18-card{box-sizing:border-box;width:100%;max-width:460px;max-height:100%;overflow-y:auto;padding:16px 18px 14px;border-radius:20px;background:#13202c;border:1px solid rgba(190,215,235,.26);color:#fff;font-family:var(--body);box-shadow:0 10px 40px rgba(0,0,0,.5)}'+
 '.f18-hd{text-align:center}.f18-hd small{display:block;font-size:14px;font-weight:800;color:#ffd100}.f18-st{font-size:40px;line-height:1.1;letter-spacing:4px;margin:2px 0 0 4px}.f18-st i{font-style:normal;color:#3a4b5a}.f18-st i.on{color:#ffd100}.f18-st i{display:inline-block}.f18-st i.on{animation:f18Pop .45s cubic-bezier(.3,1.6,.5,1) both}.f18-st i:nth-child(2){animation-delay:.12s}.f18-st i:nth-child(3){animation-delay:.24s}@keyframes f18Pop{from{transform:scale(.4) rotate(-25deg)}to{transform:none}}@media (prefers-reduced-motion:reduce){.f18-st i.on{animation:none}}.f18-hd h2{margin:2px 0 2px;font-size:27px;line-height:1.2}.f18-d{margin:0;font-size:17px}.f18-d b{font-size:22px;color:#ffd100}.f18-tip{margin:6px 0 12px;font-size:15px;line-height:1.45;color:#c3d0db}'+
 '.f18-act .btn{width:100%;min-height:52px;font-size:18px;font-weight:800}.f18-2{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}.f18-2 .btn{min-height:46px;font-size:16px}'+
 '.f18-set{margin-top:14px;padding-top:12px;border-top:1px solid rgba(190,215,235,.2)}.f18-set h3{margin:0 0 8px;font-size:15px;color:#c3d0db;font-weight:700}.f18-r{display:flex;align-items:center;gap:10px;margin-top:8px}.f18-r>span{flex:none;width:3.6em;font-size:15px;font-weight:700}html[lang="en"] .f18-r>span{width:4em}'+
 '.f18-r .seg{flex:1;display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:0}.f18-r .seg button{min-height:46px;padding:4px 6px;font:700 15px/1.2 var(--body);border-radius:10px;border:1px solid rgba(190,215,235,.26);background:#182837;color:#c3d0db;cursor:pointer}.f18-r .seg button small{display:block;font-size:12.5px;font-weight:600;opacity:.85}.f18-r .seg button[aria-pressed="true"]{border-color:#ffd100;background:rgba(255,209,0,.14);color:#ffd100}.f18-fine{margin:10px 0 0;font-size:13px;line-height:1.45;color:#9fb2c2}'+
 '.f18-ov.set .f18-hd,.f18-ov.set .f18-2{display:none}.f18-ov.set .f18-card{display:flex;flex-direction:column}.f18-ov.set .f18-set{order:-1;margin:0 0 14px;padding:0;border:0}.f18-ov.set .f18-set h3{font-size:19px;color:#fff}'+
 '@media (orientation:landscape) and (max-height:520px){.f18-ov{align-items:center;justify-content:flex-end;padding-top:calc(var(--sat) + 8px);background:linear-gradient(90deg,rgba(8,14,20,0) 30%,rgba(8,14,20,.6) 80%)}.f18-card{max-width:410px;padding:10px 16px}.f18-ov:not(.set) .f18-hd{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;column-gap:12px}.f18-hd>p{width:100%}.f18-ov:not(.set) .f18-hd small{display:none}.f18-st{font-size:24px;line-height:1;letter-spacing:2px;margin:0}.f18-hd h2{font-size:21px;margin:0}.f18-d{font-size:15px}.f18-d b{font-size:18px}.f18-tip{margin:0 0 7px;font-size:13px;line-height:1.35}.f18-act .btn{min-height:46px;font-size:17px;line-height:1.15}.f18-2{margin-top:6px}.f18-2 .btn{min-height:44px}.f18-set{margin-top:8px;padding-top:6px}.f18-ov:not(.set) .f18-set h3{font-size:13px;margin:0}.f18-r{margin-top:5px}.f18-r .seg button{min-height:44px}.f18-fine{margin-top:6px}.f18-ov:not(.set) .f18-fine:not(.on){display:none}}html[lang="en"] .f18-act .btn.primary{font-size:16.5px}');
try{if(window.__dojo)Object.assign(window.__dojo,{startTutorial:()=>startTutorial()}).f18={F18,F18W,wset:f18wSet,wfree:f18wFree,fresh:f18Fresh,season:f18Season,start:f18Start,skip:f18Skip,open:f18Open,back:f18Back,again:f18Again,next:f18Next,done:f18Done,brk:f18Brk,T:F18_T};}catch(e){}
/* ===== [1.8-FST] end ===== */
