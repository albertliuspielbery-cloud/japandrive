/* ---------- 畫面：右轉燈按鈕、號誌小卡（把路口的號誌放大，手機上看得清楚）、第幾個路口 ---------- */
function rtRR(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();}
// 畫一組號誌：ph 燈號、ar 箭頭燈種類（0 沒有／1 只有右／3 左直右）；左上角 (x,y)、寬 w
function rtDrawSig(g,x,y,w,ph,ar){const q=RT_LAMP[ph],r=w*.135,cx=[w*.2,w*.5,w*.8],h=w*.36,LC={g:'#1fe3b0',y:'#ffbe2a',r:'#ff3b2c'},OF={g:'#12352e',y:'#3a3015',r:'#3d1916'};
 g.save();g.translate(x,y);g.fillStyle='#2a2f35';rtRR(g,0,0,w,h,w*.07);g.fill();g.strokeStyle='#6b737b';g.lineWidth=Math.max(1,w*.012);g.stroke();
 ['g','y','r'].forEach((k,i)=>{const on=q[0]===k;if(on){g.shadowColor=LC[k];g.shadowBlur=w*.1;}g.fillStyle=on?LC[k]:OF[k];g.beginPath();g.arc(cx[i],h/2,r,0,7);g.fill();g.shadowBlur=0;});
 if(ar){const y1=h+w*.03,h1=w*.33;g.fillStyle='#2a2f35';if(ar===3)rtRR(g,0,y1,w,h1,w*.06);else rtRR(g,w*.61,y1,w*.38,h1,w*.06);g.fill();g.strokeStyle='#6b737b';g.stroke();
  for(let i=ar===3?0:2;i<3;i++){const on=q[1]===3?i<2:q[1]===4?i===2:false;g.save();g.translate(cx[i],y1+h1/2);g.fillStyle='#121416';g.beginPath();g.arc(0,0,r,0,7);g.fill();g.rotate((i-1)*GQ90);g.fillStyle=on?'#2cf0a6':'#363c42';if(on){g.shadowColor='#2cf0a6';g.shadowBlur=w*.08;}
   const s=r/50;g.beginPath();g.moveTo(0,-40*s);g.lineTo(30*s,-6*s);g.lineTo(10*s,-6*s);g.lineTo(10*s,38*s);g.lineTo(-10*s,38*s);g.lineTo(-10*s,-6*s);g.lineTo(-30*s,-6*s);g.closePath();g.fill();g.restore();}}
 g.restore();return ar?w*.72:h;}
const RT_SGU={};function rtSigURL(ph,ar){const k=ph+ar;if(RT_SGU[k])return RT_SGU[k];const c=document.createElement('canvas');c.width=220;c.height=ar?166:92;rtDrawSig(c.getContext('2d'),8,6,204,ph,ar);return RT_SGU[k]=c.toDataURL();}
const RT_SGN={G:RTT('綠燈','Green'),Y:RTT('黃燈','Yellow'),Y2:RTT('黃燈','Yellow'),R:RTT('紅燈','Red'),SL:RTT('紅燈＋直行・左轉箭頭','Red with ↑ ← arrows'),RA:RTT('紅燈＋右箭頭','Red with a → arrow')};
RTT('路口','Junction');RTT('右轉燈','Signal');RTT('右轉燈（X）','Right signal (X)');RTT('號誌','Lights');
function rtUi(){const U=RT.ui;if(U.bl)return U;const hud=$('hud');
 const b=gameEl('button','rt-bl','<i aria-hidden="true">▶</i><span>右轉燈</span>',hud);b.type='button';b.id='rtBl';b.hidden=true;b.setAttribute('aria-pressed','false');b.addEventListener('click',e=>{e.stopPropagation();rtBlink();});
 const c=gameEl('div','rt-card','<canvas width="216" height="164"></canvas><div class="rt-dots"></div>',hud);c.id='rtCard';c.hidden=true;c.setAttribute('role','img');U.bl=b;U.card=c;U.g=c.querySelector('canvas').getContext('2d');U.dots=c.querySelector('.rt-dots');for(let i=0;i<5;i++)gameEl('i','',null,U.dots);
 gameCss('.rt-bl{position:absolute;right:max(12px,env(safe-area-inset-right,0px));top:46%;z-index:12;min-width:104px;min-height:50px;border-radius:12px;border:2px solid rgba(255,190,60,.6);background:rgba(10,16,23,.82);color:#ffe2a8;font:800 15px inherit;font-family:inherit;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:7px;touch-action:manipulation}.rt-bl[hidden]{display:none}.rt-bl i{font-style:normal;font-size:17px;color:#6d5a2c}.rt-bl.on{border-color:#ffb020;background:rgba(70,44,4,.88)}.rt-bl.on.lit i{color:#ffb020;text-shadow:0 0 10px #ffb020}#app.touch-mode .rt-bl{right:auto;left:max(16px,env(safe-area-inset-left,0px));top:calc(50% - 74px)}'+
  '.rt-card{position:fixed;z-index:30;right:12px;top:170px;width:112px;box-sizing:border-box;padding:6px 6px 7px;border-radius:12px;background:rgba(10,16,23,.8);border:1.5px solid rgba(255,255,255,.28);pointer-events:none}.rt-card[hidden]{display:none}.rt-card canvas{display:block;width:100%;height:auto}.rt-dots{display:flex;gap:5px;justify-content:center;margin-top:5px}.rt-dots i{width:9px;height:9px;border-radius:50%;background:rgba(255,255,255,.25)}.rt-dots i.now{background:#fff;box-shadow:0 0 0 2px rgba(255,255,255,.35)}.rt-dots i.ok{background:#3fd98a}.rt-dots i.ng{background:#ff6a5a}'+
  '@media (orientation:landscape){.rt-card{top:64px;right:calc(12px + env(safe-area-inset-right,0px))}}');return U;}
function rtUiHide(){const U=RT.ui;if(U.bl){U.bl.hidden=true;U.card.hidden=true;}}
function rtBlink(){const N=L&&rtIs(L)&&state==='run'&&L._st&&L._st.rt;if(!N)return;N.bl=N.bl?0:1;N.blT=stats.t;rtHud(L._st);try{gameHaptic('tap');}catch(e){}}
addEventListener('keydown',e=>{if(!e.repeat&&(e.key==='x'||e.key==='X')&&state==='run'&&L&&rtIs(L))rtBlink();});
function rtTickSnd(hi){try{if(!audio||!audio.ctx||!audio.on)return;const x=audio.ctx,t=x.currentTime,o=x.createOscillator(),g=x.createGain();o.type='square';o.frequency.value=hi?1750:1250;g.gain.setValueAtTime(.035,t);g.gain.exponentialRampToValueAtTime(.0001,t+.022);o.connect(g).connect(audio.master);o.start(t);o.stop(t+.03);}catch(e){}}
function rtHud(st){const U=rtUi(),N=st&&st.rt,on=!!(N&&N.S&&state==='run'&&rtIs(L)&&!FK.frz);if(U.bl.hidden===on)U.bl.hidden=!on;if(!on){if(!U.card.hidden)U.card.hidden=true;return;}
 const J=rtGeo()[N.k],S=N.S,lit=!!N.bl&&Math.floor((stats.t-N.blT)/.36)%2===0;if(U.b0!==N.bl){U.b0=N.bl;U.bl.classList.toggle('on',!!N.bl);U.bl.setAttribute('aria-pressed',String(!!N.bl));}if(U.l0!==lit){U.l0=lit;U.bl.classList.toggle('lit',lit);if(N.bl)rtTickSnd(lit);}
 const d=J.X-sim.s,sh=d<112&&d>-14&&N.res[N.k]==null;if(U.card.hidden===sh){U.card.hidden=!sh;U.pt=0;}if(!sh)return;if(--U.pt<=0){U.pt=40;rtCardPos();}
 const key=J.k+S.ph;if(key!==U.k0){U.k0=key;const g=U.g;g.clearRect(0,0,216,164);rtDrawSig(g,6,6,204,S.ph,J.ar);U.card.setAttribute('aria-label',i18nT(RT_SGN[S.ph]));const cv=g.canvas,h=J.ar?164:88;if(cv._h!==h){cv._h=h;cv.style.aspectRatio='216 / '+h;cv.style.objectFit='cover';cv.style.objectPosition='top';}
  for(let i=0;i<5;i++){const e=U.dots.children[i],r=N.res[i];e.className=r?(r.v.length?'ng':'ok'):i===N.k?'now':'';}}}
// 右上角：排在檔位（P R N D B）和速限牌下面，不互相蓋
function rtCardPos(){const U=RT.ui;try{let b=0;for(const q of['#hud .m9-gear','#hud .m9-spd','#gmLim','#hud .hud-btns']){const e=document.querySelector(q);if(!e||e.hidden)continue;const r=e.getBoundingClientRect();if(r.height&&r.right>innerWidth*.55&&r.top<innerHeight*.4)b=Math.max(b,r.bottom);}
  for(const x of document.querySelectorAll('#hud *')){if(!x.offsetParent||!/^(R|D|B|P|N)$/.test((x.textContent||'').trim()))continue;const r=x.getBoundingClientRect();if(r.top<innerHeight*.4&&r.left>innerWidth*.45)b=Math.max(b,r.bottom);}
  if(b&&innerHeight>innerWidth)U.card.style.top=Math.round(b+10)+'px';else U.card.style.top='';}catch(e){rtLog(e,'pos');}}
{const _sh=show;show=function(id){const r=_sh.apply(this,arguments);try{if(id!=='hud')rtUiHide();else if(L&&rtIs(L)&&L._st&&L._st.rt)rtHud(L._st);}catch(e){rtLog(e,'show');}return r;};}
// 自己車子的右方向燈（車燈網格是 [1.6.1-CAR] 的）
{const _vf=visFrame;visFrame=function(){const r=_vf.apply(this,arguments);try{const N=L&&rtIs(L)&&state!=='menu'&&L._st&&L._st.rt,u=car&&car.userData.c161;if(N&&u&&u.tn&&u.tn[1]&&!sim.haz){const v=!!N.bl&&Math.floor((stats.t-N.blT)/.36)%2===0;if(u.tn[1].visible!==v)u.tn[1].visible=v;}
  if(N&&RT.O)for(const o of RT.O.cars){const q=o.userData.c161;if(q&&q.lvl>0&&o.visible)for(const w of o.userData.wheels)if(w.children[0])w.children[0].rotation.x=0;}}catch(e){rtLog(e,'tn');}return r;};}
/* ---------- 講評 ---------- */
const RT_WHY={cut:RTT('對向直行和左轉的車優先，就算你先開進路口也一樣。在中間等到真正的空檔，或等對向停下來。','Oncoming traffic going straight or turning left goes first, even if you entered first. Wait in the middle for a real gap, or until they stop.'),
 moto:RTT('大車停下來時，後面的機車可能照樣開過來（右直事故）。大車旁邊看清楚了再轉。','When a truck stops, a motorcycle behind it may keep coming. Look past the truck before you turn.'),
 sl:RTT('紅燈只亮直行、左轉箭頭：右轉方向還是紅燈，不能先開到路口中間等。停在停止線前，等右箭頭。','Red with only ↑ ←: right turns are still red, so you can\'t wait in the middle. Stay behind the line until → lights up.'),
 end:RTT('右箭頭滅了會變黃燈：還沒過停止線、停得下來就要停，等下一輪。','After → ends the light turns yellow: if you haven\'t crossed the line and can stop, stop and wait for the next round.'),
 red:RTT('紅燈時不能過停止線；只有箭頭亮的方向可以走。','Don\'t cross the line on red; only the direction of a lit arrow may go.'),
 yel:RTT('黃燈＝停：太近、沒辦法安全停下時才可以通過。','Yellow means stop, unless you are too close to stop safely.'),
 xw:RTT('轉進去的斑馬線，行人和自行車先過。注意力都在對向車時最容易漏看。','On the crosswalk you turn into, pedestrians and bicycles go first. They\'re easiest to miss while you watch oncoming cars.'),
 blk:RTT('前面會停在斑馬線上就先別轉，在路口中間等。','If you would end up stopped on the crosswalk, wait in the middle instead.'),
 lane:RTT('有右轉車道的路口：看到路面的右轉箭頭就先換過去；最後 30 公尺是黃線，不能再換。','Where there\'s a right-turn lane, move over as soon as you see the arrows; the last 30 m has a yellow line and you can\'t change.')};
const RT_SHORT={cut:RTT('搶在對向車前面','Cut across oncoming traffic'),moto:RTT('沒注意大車後面的機車','Missed the motorcycle behind the truck'),sl:RTT('沒有右箭頭就過了停止線','Crossed the line without →'),end:RTT('箭頭滅了還衝','Went after the arrow ended'),red:RTT('闖紅燈','Ran the red'),yel:RTT('黃燈還衝','Went on yellow'),xw:RTT('沒讓斑馬線上的人','Didn\'t yield on the crosswalk'),blk:RTT('停在斑馬線上','Stopped on the crosswalk'),lane:RTT('沒走右轉車道','Not in the right-turn lane')};
for(const k in RT_WHY)RULE_EXPL['rt_'+k]=RT_WHY[k];
RTT('5 個路口都轉對了','All 5 turns done right');RTT('開完了，{0} 個路口轉對','Done: {0} junctions right');RTT('轉對','Right');RTT('違規','Violations');RTT('等待','Waited');RTT('右轉燈','Signal');RTT('{0}／5','{0}/5');RTT('{0} 秒','{0} s');
function rtEval(lv,st){const N=st.rt||rtInit(),v=(GRU.v||[]).length,R=N.res.map(r=>r||{v:['-'],bl:0,w:0}),ok=R.filter(r=>!r.v.length).length,wr=N.wrong||0,n=v+wr,miss=R.filter(r=>r.bl!==1).length;let grade=n===0?'A':n<=2?'B':'C';if(grade==='A'&&miss>1)grade='B';
 st.rtRes={res:N.res,ok,miss,wr,grade};const lines=[];const seen={};for(const r of N.res)if(r)for(const k of r.v)if(!seen[k]){seen[k]=1;lines.push(RT_WHY[k]);}
 if(wr)lines.push('有 '+wr+' 次沒有右轉，回到路口前重開。');if(miss)lines.push('右轉燈晚打或沒打 '+miss+' 次：路口前 30 公尺就要打，轉完會自己關。');
 if(!lines.length)lines.push('沒有箭頭燈就等空檔或等對向停；有箭頭燈就等箭頭。');
 return{grade,title:ok===5?'5 個路口都轉對了':i18nT('開完了，{0} 個路口轉對',{0:ok}),stats:[['轉對',ok+'／5'],['違規',String(v)],['右轉燈',(5-miss)+'／5'],['等待',R.reduce((a,r)=>a+(r.w||0),0)+' 秒']],lines};}
RTT('有 {0} 次沒有右轉，回到路口前重開。','{0} time(s) you didn\'t turn right and restarted before the junction.');RTT('右轉燈晚打或沒打 {0} 次：路口前 30 公尺就要打，轉完會自己關。','Signal late or missing {0} time(s): switch it on 30 m before the junction; it cancels after the turn.');RTT('沒有箭頭燈就等空檔或等對向停；有箭頭燈就等箭頭。','No arrow: wait for a gap or for oncoming traffic to stop. With an arrow: wait for the arrow.');
RTT('每個路口','Each junction');RTT('最該記住的一件事','The one thing to remember');RTT('考考看：4 題看圖題','Try the 4 picture questions');RTT('看大補帖「紅綠燈右轉」','Open the guide: Right turns at lights');RTT('右轉燈晚打','Signal late');RTT('右轉燈沒打','No signal');RTT('等了 {0} 秒','waited {0} s');
{const _fi=finish;finish=function(res){const r=_fi.apply(this,arguments);try{const lv=LEVELS[levelIdx];let el=$('rtRes');rtUiHide();if(!(rtIs(lv)&&lv._st&&lv._st.rtRes&&res.grade!=='X')){if(el)el.hidden=true;return r;}
  const R=lv._st.rtRes;if(!el){el=document.createElement('section');el.className='panel rt-res';el.id='rtRes';const ul=$('rsLines');ul.parentNode.insertBefore(el,ul);
   gameCss('.rt-res ul{list-style:none;padding:0;margin:0}.rt-res li{display:flex;align-items:center;gap:10px;padding:8px 2px;border-bottom:1px solid rgba(255,255,255,.08)}.rt-res li img{width:62px;height:auto;flex:none}.rt-res li div{flex:1;min-width:0}.rt-res li b{display:block;font-size:15px}.rt-res li small{display:block;font-size:13px;opacity:.78}.rt-res li em{font-style:normal;font-weight:800;font-size:18px}.rt-res li.ok em{color:#46d07f}.rt-res li.ng em,.rt-res li.ng small{color:#ff8a7a;opacity:1}'+
    '.rt-res .rt-top{border-radius:12px;padding:10px 12px;margin-bottom:10px;background:rgba(200,50,40,.14);border:1.5px solid rgba(255,110,100,.6)}.rt-res .rt-top h3{margin:0 0 4px;font-size:13px;color:#ff8a7a}.rt-res .rt-top p{margin:0;font-size:15px;line-height:1.5}.rt-res .rt-go{width:100%;margin-top:10px}');}
  el.hidden=false;const first=(R.res.find(x=>x&&x.v.length)||{v:[]}).v[0];
  el.innerHTML=(first?'<div class="rt-top"><h3>最該記住的一件事</h3><p>'+RT_WHY[first]+'</p></div>':'')+'<h2>每個路口</h2><ul>'+RT_DEF.map((D,i)=>{const q=R.res[i]||{v:[],bl:1,w:0},ok=!q.v.length,nt=[];if(!ok)for(const k of q.v)nt.push('<span>'+RT_SHORT[k]+'</span>');if(q.bl!==1)nt.push('<span>'+(q.bl===2?'右轉燈晚打':'右轉燈沒打')+'</span>');if(q.w>2)nt.push('<span>'+i18nT('等了 {0} 秒',{0:q.w})+'</span>');
   return'<li class="'+(ok?'ok':'ng')+'"><img alt="" src="'+rtSigURL({A:'G',B:'G',C:'RA',D:'SL',E:'Y2'}[D.type],D.ar)+'"><div><b>'+(i+1)+'. <span>'+D.n+'</span></b><small>'+(nt.join('・')||'&nbsp;')+'</small></div><em>'+(ok?'✓':'✕')+'</em></li>';}).join('')+'</ul><button type="button" class="btn rt-go">看大補帖「紅綠燈右轉」</button>';
  el.querySelector('.rt-go').addEventListener('click',()=>rtBookOpen());fkResKeep(el,res);}catch(e){rtLog(e,'res');}return r;};}
// 重點卡的標題：原本的寫法會變成「違規：違規：…」（1.7 就這樣），這一關只留一個
{const _ur=u13Result;u13Result=function(){const r=_ur.apply(this,arguments);try{if(rtIs(LEVELS[levelIdx])){const h=document.querySelector('#result .u13-key h3');if(h)h.textContent=h.textContent.replace(/^違規：(?=違規：)|^Violations: (?=Violation: )/,'');}}catch(e){rtLog(e,'key');}return r;};}
/* ---------- 開始頁：三種燈一眼看懂 ---------- */
RTT('看燈決定怎麼轉','Read the light first');RTT('沒有箭頭燈','No arrow light');RTT('有箭頭燈','Arrow light');RTT('綠燈開到中間，等對向過完再轉','On green, wait in the middle for oncoming traffic');RTT('紅燈＋→ 亮了才轉','Turn when → lights up under red');RTT('只亮 ↑ ←','Only ↑ ←');RTT('右轉還是紅燈，停在線前等','Right is still red: wait behind the line');RTT('右轉燈：點畫面左邊的「右轉燈」（鍵盤 X），轉完自己會關。','Signal: tap “Signal” on the left (keyboard X). It cancels after the turn.');
function rtBrief(lv){let el=$('rtBrief');if(!rtIs(lv)){if(el)el.hidden=true;return;}
 if(!el){el=document.createElement('section');el.className='panel rt-brief';el.id='rtBrief';const sc=$('brScene').closest('.u26-scene')||$('brScene');sc.parentNode.insertBefore(el,sc);
  gameCss('.rt-brief .rt-3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.rt-brief .rt-3 div{border-radius:12px;padding:9px 7px;background:rgba(10,16,26,.5);border:1px solid rgba(255,255,255,.14);text-align:center}.rt-brief .rt-3 span.i{display:flex;align-items:flex-start;justify-content:center;height:64px}.rt-brief .rt-3 img{width:84px;max-width:100%;height:auto}.rt-brief .rt-3 b{display:block;font-size:15px;margin-top:4px}.rt-brief .rt-3 small{display:block;font-size:13px;line-height:1.4;opacity:.85;margin-top:3px}.rt-brief p{margin:10px 0 0;font-size:14px;opacity:.88}');
  el.innerHTML='<h2>看燈決定怎麼轉</h2><div class="rt-3">'+[['G',0,'沒有箭頭燈','綠燈開到中間，等對向過完再轉'],['RA',1,'有箭頭燈','紅燈＋→ 亮了才轉'],['SL',3,'只亮 ↑ ←','右轉還是紅燈，停在線前等']].map(a=>'<div><span class="i"><img alt="" src="'+rtSigURL(a[0],a[1])+'"></span><b>'+a[2]+'</b><small>'+a[3]+'</small></div>').join('')+'</div><p>右轉燈：點畫面左邊的「右轉燈」（鍵盤 X），轉完自己會關。</p>';}
 el.hidden=false;}
{const _ob=openBrief;openBrief=function(i){rtHide();const r=_ob.apply(this,arguments);try{rtBrief(LEVELS[i]);}catch(e){rtLog(e,'brief');}return r;};}
/* ---------- 大補帖「紅綠燈右轉」：有箭頭／沒箭頭兩欄對照＋小圖 ---------- */
const RT_CH=RTT('紅綠燈右轉','Right turns at traffic lights');
const RT_ITEMS=[
 rtRegion('日本的右轉要<b>穿過對向車道</b>（＝台灣的左轉）。對向<b>直行、左轉</b>的車優先，就算你先開進路口也一樣。',r=>['日本的右轉要<b>穿過對向車道</b>'+rtLk(r)[0].replace('，要穿過對向車道','')+'。對向<b>直行、左轉</b>的車優先，就算你先開進路口也一樣。','A right turn in Japan <b>crosses the oncoming lane</b>'+(r17R(r)?rtLk(r)[1]:r17Cmp(r)?' (as in '+r.e+')':'')+'. Oncoming traffic going <b>straight or turning left</b> goes first, even if you entered the junction before it.',r17ds(r)]),
 '<b>等到一半變黃、變紅</b>：已經在路口裡右轉的車可以轉完，但不能擋到綠燈方向的車。還沒過停止線、停得下來，就要停。',
 '<b>箭頭燈滅了</b>會先變黃燈再變紅燈：還在停止線前就等下一輪。',
 '<b>時差式信號機</b>（號誌旁掛著牌子）：兩個方向變紅燈的時間不一樣。看不出對向是不是也紅燈了，<b>看到對向的車真的停下來</b>再轉。',
 '<b>右轉燈</b>在路口前 <b>30 公尺</b>就打；有右轉車道就提早換到<b>最右邊</b>那條。',
 '對向<b>大車停下來讓你</b>，後面可能還有<b>機車</b>衝出來：慢慢往前，看清楚再轉（サンキュー事故）。',
 '轉進去的<b>斑馬線</b>，行人和自行車先過。前面會停在斑馬線上，就先在路口中間等。',
 '紅燈＋<b>右箭頭</b>也可以<b>迴轉</b>（2012 年 4 月起），有「轉回禁止」標誌的路口不行。'];
const RT_ITEMS_EN=['','<b>Yellow or red while you wait</b>: a car already turning inside the junction may finish, without getting in the way of traffic that has green. If you haven\'t crossed the line and can stop, stop.',
 '<b>When the arrow ends</b> the light goes yellow, then red: if you are still behind the line, wait for the next round.',
 '<b>時差式信号機</b> (on a sign beside the light): the two directions turn red at different times. You can\'t tell whether oncoming traffic has red too, so turn only once you <b>see them stop</b>.',
 '<b>Signal 30 m</b> before the junction; if there is a right-turn lane, move to the <b>far right</b> early.',
 'When an oncoming <b>truck stops to let you go</b>, a <b>motorcycle</b> may shoot out from behind it: creep forward and look before you turn (サンキュー事故).',
 'On the <b>crosswalk</b> you turn into, pedestrians and bicycles go first. If you would end up stopped on it, wait in the middle of the junction.',
 'Red plus a <b>→ arrow</b> also allows a <b>U-turn</b> (since April 2012), unless there is a no-U-turn sign.'];
RT_ITEMS.forEach((t,i)=>{if(i)RTT(t,RT_ITEMS_EN[i]);});
RTT('路口中間等，對向過完再轉','Wait in the middle, turn after they pass');RTT('綠燈就可以開到路口中間，靠中心內側、車身擺正','On green, move to the middle, just inside the center, car straight');RTT('等到空檔，或等對向停下來，再轉','Turn in a gap, or once oncoming traffic has stopped');RTT('紅燈＋右箭頭亮了，就可以右轉','Red plus → lit: you may turn right');RTT('只亮 ↑ ←：右轉還是紅燈，停在停止線前','Only ↑ ← lit: right is still red, stay behind the line');RTT('箭頭滅了：等下一輪，不要衝','Arrow gone: wait for the next round, don\'t rush');
{const at=BOOK.findIndex(c=>c[0]==='右轉／左轉');if(!BOOK.some(c=>c[0]===RT_CH))BOOK.splice(at>=0?at+1:BOOK.length,0,[RT_CH,RT_ITEMS.slice()]);if(!IAP_BOOK_FREE.includes(RT_CH))IAP_BOOK_FREE.push(RT_CH,'Right turns at traffic lights');}
{const _be=gameBookEl;gameBookEl=function(){const had=!!$('gmBook');const el=_be.apply(this,arguments);if(!had)try{const i=BOOK.findIndex(c=>c[0]===RT_CH),s=i>=0&&$('gmB'+i),h=s&&s.querySelector('h2');
  if(h&&!s.querySelector('.rt-2')){if(!RT.bcss){RT.bcss=1;gameCss('.rt-2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:6px 0 14px}.rt-2>div{border-radius:12px;overflow:hidden;background:rgba(10,16,26,.5);border:1px solid rgba(255,255,255,.16)}.rt-2 .ph{display:block;width:100%;aspect-ratio:3/2;object-fit:cover}.rt-2 .hd{display:flex;align-items:center;gap:8px;padding:9px 9px 0;min-height:52px}.rt-2 .hd img{width:58px;height:auto}.rt-2 .hd b{font-size:16px;line-height:1.25}.rt-2 ul{margin:6px 0 10px;padding:0 9px 0 24px;font-size:14px;line-height:1.5}.rt-2 li{margin:4px 0}');}
   const f=gameEl('div','rt-2',null,null),col=(im,ph,ar,t,li)=>'<div>'+(RT_IMG[im]?'<img class="ph" alt="" src="'+RT_IMG[im]+'">':'')+'<div class="hd"><img alt="" src="'+rtSigURL(ph,ar)+'"><b>'+t+'</b></div><ul>'+li.map(x=>'<li>'+x+'</li>').join('')+'</ul></div>';
   f.innerHTML=col('rt18a','G',0,'沒有箭頭燈',['綠燈就可以開到路口中間，靠中心內側、車身擺正','等到空檔，或等對向停下來，再轉'])+col('rt18d','RA',1,'有箭頭燈',['紅燈＋右箭頭亮了，就可以右轉','只亮 ↑ ←：右轉還是紅燈，停在停止線前','箭頭滅了：等下一輪，不要衝']);h.insertAdjacentElement('afterend',f);}}catch(e){rtLog(e,'book');}return el;};}
function rtBookOpen(){gameBookOpen();try{const el=$('gmBook'),i=BOOK.findIndex(c=>c[0]===RT_CH),s=$('gmB'+i);if(el&&s){const h=el.querySelector('.gm-bhead');el.scrollTo({top:el.scrollTop+s.getBoundingClientRect().top-el.getBoundingClientRect().top-(h?h.getBoundingClientRect().height:0)-10});}}catch(e){rtLog(e,'bookOpen');}}
/* ---------- 題庫「交通規則」加 4 題看圖題（圖是這一關的遊戲畫面，RT_IMG 在 p5_img.js） ---------- */
const RT_QZ=[
 {img:'rt18a',q:RTT('你要右轉。綠燈，這個路口沒有箭頭燈，對向一直有車。怎麼等？','You\'re turning right. Green light, no arrow light here, and oncoming traffic keeps coming. How do you wait?'),
  o:[RTT('開到路口中間、車身擺正，等對向過完再轉','Move to the middle, keep the car straight, turn after they pass'),RTT('停在停止線後面，等變紅燈再趕快轉','Stay behind the line and turn quickly when it goes red'),RTT('車頭先伸進對向車道，對方就會停下來','Nose into the oncoming lane so they stop for you')],a:0,
  e:RTT('沒有箭頭燈時，綠燈就可以開進路口，在中心點內側等。對向直行和左轉的車優先，就算你先進路口也一樣。','Without an arrow light you may enter on green and wait just inside the center. Oncoming traffic going straight or turning left has priority, even if you entered first.')},
 {img:'rt18b',q:RTT('你已經在路口中間等右轉，號誌變成紅燈，對向的車都停了。','You\'re already waiting in the middle to turn right. The light turns red and oncoming traffic has stopped.'),
  o:[RTT('留在原地，等下一次綠燈再轉','Stay where you are until the next green'),RTT('確認對向停了、斑馬線沒人，就把右轉轉完','Check that they\'ve stopped and the crosswalk is clear, then finish the turn'),RTT('倒車退回停止線後面','Reverse back behind the line')],a:1,
  e:RTT('已經在路口裡右轉的車，變紅燈也可以轉完，但不能擋到綠燈方向的車。留在路口中間反而會擋住橫向的車。','A car already turning right inside the junction may finish on red, without blocking traffic that has green. Staying in the middle would block the cross traffic.')},
 {img:'rt18c',q:RTT('你在右轉車道。紅燈亮著，下面只亮直行和左轉箭頭。','You\'re in the right-turn lane. The light is red, with only the ↑ and ← arrows lit below.'),
  o:[RTT('先開到路口中間等，箭頭一亮就能轉','Move to the middle first, ready for the arrow'),RTT('對向沒有車就可以右轉','Turn right if nothing is coming'),RTT('停在停止線前，等右轉箭頭亮','Stay behind the line until the → arrow lights up')],a:2,
  e:RTT('紅燈時只有箭頭亮的方向可以走。右轉方向還是紅燈，所以不能過停止線，也不能先到路口中間等。','On red, only the directions with a lit arrow may go. Right is still red, so you can\'t cross the line or wait in the middle.')},
 {img:'rt18d',q:RTT('紅燈亮著，下面亮了右轉箭頭。這時候可以做什麼？','The light is red with the → arrow lit below it. What may you do?'),
  o:[RTT('紅燈就是不能動，等綠燈才能右轉','Red means stop: wait for green to turn right'),RTT('可以右轉；沒有禁止迴轉的標誌，也可以迴轉','Turn right; you may also make a U-turn unless a sign forbids it'),RTT('只能右轉，迴轉一定違規','Right turns only; a U-turn is always illegal')],a:1,
  e:RTT('紅燈＋右箭頭：可以右轉。2012 年 4 月起，汽車也可以照右箭頭迴轉；有「轉回禁止」標誌的路口還是不行。','Red plus → means you may turn right. Since April 2012 cars may also make a U-turn on the → arrow, except where a no-U-turn sign is posted.')}];
if(!JUDGE_Q2.some(q=>q.img==='rt18a')){JUDGE_Q2.push(...RT_QZ);JUDGE2.short=RTT(JUDGE2.short.replace('15 題','19 題').replace('右轉禮讓、','右轉禮讓、紅綠燈右轉（附圖）、'),'19 questions: signs (with images), yielding on right turns, right turns at traffic lights (with images), railroad crossings, yellow lights, pedestrians, bicycles, passing lane, drunk driving, phones, reporting accidents, ETC and parking.');}
{const _u=gameSignURL;gameSignURL=function(k){return typeof k==='string'&&k.slice(0,4)==='rt18'?RT_IMG[k]||_u.call(this,'xwalk'):_u.apply(this,arguments);};}
{const _q=gameQuizImg;gameQuizImg=function(Q){const r=_q.apply(this,arguments);try{const f=$('gqImg'),w=!!(Q&&Q.img&&/^rt18/.test(Q.img));if(f){f.classList.toggle('rt-wide',w);if(w)f.querySelector('img').alt=i18nT('路口的遊戲畫面');}}catch(e){rtLog(e,'quiz');}return r;};}
RTT('路口的遊戲畫面','Game view of the junction');
gameCss('.gq-img.rt-wide img{width:100%;max-width:440px;height:auto;aspect-ratio:3/2;object-fit:cover;border-radius:12px}');
try{if(window.__dojo)window.__dojo.rt18={RT,DEF:RT_DEF,X:RT_X,R:RT_R,FIN:RT_FIN,geo:rtGeo,enter:rtEnter,go:rtGo,blink:rtBlink,pose:rtPose,at:rtAt,obj:rtObj,P:RT_P,sig:rtDrawSig,book:rtBookOpen,QZ:RT_QZ};}catch(e){}
/* ===== [1.8-RT] end ===== */
