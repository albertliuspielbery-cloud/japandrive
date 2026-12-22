// [1.7] 整合檢查的「頁內」部分（tmerge17 用；也可以用沒有瀏覽器的 jsdom 先試）：每個函式都在頁面裡跑，靠 window.__dojo、window.__ev
//   rescue(關卡, 'practice'|'demo')：撞到行人 → 結果頁按「從失誤前重練」／「看教練怎麼救」→ 時間走過同一秒，沒被撞的人不能自己坐下
//   nextk(買了沒)：下一關、首頁大卡、「全部完成／免費的都練完了」和進度對得上
//   nums()：上架文字、審查備註要用的數字（免費／全部），直接從對照表、關卡表算
//   refs()：示範後「換我從同一點試」、暫停、繼續都叫到最新的函式、只跑一次
module.exports={
 rescue:async([k,mode])=>{const D=window.__dojo,E=window.__ev,w=t=>new Promise(r=>setTimeout(r,t)),o={k,mode};D.manual=true;const vis=()=>E('updateCarVisual(1/60,performance.now());updateCamera(1/60,false);renderer.render(scene,camera)');
  const step=(n,inp,v)=>{for(let i=0;i<n&&D.state()==='run';i++){let q=inp;if(!q)try{q=E('coachPolicy()');}catch(e){q={thr:.2,brk:0,steer:0};}if(D.sch17.frz()){D.sch17.answer(D.sch17.SCH_Q[D.sch17.frz().k].a);D.sch17.go();}D.runFrame(1/60,q);if(i%(v||3)===0)vis();}};
  const i=D.LEVELS.findIndex(l=>l.key===k);E('openBrief')(i);if(k==='rent17')D.r17.r17Begin('ret');else D.startLevel(i);await w(80);
  // 前面有人（不是站在路邊的背景人）→ 把車放到他面前撞上去
  const near=()=>{const O=E('V23C').out,c=D.sim;let b=null,bd=45;for(const a of O){if(!a||!a.key||/^(st|amb)/.test(a.key)||a.down||!/auto|adult|kid|elder|coat|down|office|umbrella|student|worker|guard/.test(a.type))continue;const dx=a.x-c.x,dz=a.z-c.z,f=dx*Math.sin(c.psi)+dz*Math.cos(c.psi),l=dx*Math.cos(c.psi)-dz*Math.sin(c.psi);if(f>2&&f<bd&&Math.abs(l)<4.5){b={key:a.key,f,l,x:a.x,z:a.z};bd=f;}}return b;};
  for(let n=0;n<900&&D.state()==='run'&&!E('L._st.pend');n++){step(k==='rent17'&&E('stats.t')<6.4?6:6,k==='rent17'?{thr:0,brk:1,steer:0}:null,3);if(E('stats.t')<6)continue;const q=near();if(!q)continue;const c=D.sim,F=E('carCorners()')[0],s=c.s+q.f-F+.25,d=c.d+q.l;
   E('placeSim')(s,d,0,7);step(2,{thr:0,brk:0,steer:0},1);const p=E('L._st.pend');if(p&&/行人|小孩|小朋友|高齡者|志工/.test(p.reason||'')){o.hit=p.reason;o.key=q.key;break;}if(p||D.state()!=='run'){o.other=(p&&p.reason)||D.state();break;}}
  if(!o.hit){o.t=E('stats.t');return o;}
  o.tHit=+E('stats.t').toFixed(2);for(let n=0;n<40&&D.state()==='run';n++)step(20,{thr:0,brk:1,steer:0},4);await w(1300);o.res=D.state();o.dn0=E('M17.dn.size');o.sat=E('PPL.downs.length');o.snaps=E('guide.snaps.length');
  document.getElementById(mode==='practice'?'rsPractice':'rsDemo').click();await w(120);o.st=D.state();o.t0=+E('stats.t').toFixed(2);o.at=E('guide.'+mode);o.dn=E('M17.dn.size');o.sch=E('SCH.dn.size');o.n=0;
  for(let n=0;n<600&&D.state()==='run';n++){step(2,mode==='practice'?{thr:0,brk:.8,steer:0}:null,1);if(E('PPL.downs.length')&&!E('L._st.pend')){o.n++;o.who=E('PPL.downs[0].key');}if(E('stats.t')>o.tHit+2)break;}
  o.t1=+E('stats.t').toFixed(2);E('openMenu()');return o;},
 nextk:async own=>{const D=window.__dojo,E=window.__ev,w=t=>new Promise(r=>setTimeout(r,t)),o={};E('IAP.active=true');E('IAP.owned='+!!own);E('settings.season="other"');
  const wipe=()=>E('for(const k in best)delete best[k];GDONE.clear()'),fin=k=>{E(`levelIdx=LEVELS.findIndex(l=>l.key==='${k}');state='run';LEVELS[levelIdx]._st={};stats=newStats();guide.demo=false;guide.practice=false;finish({grade:'A',title:'t',stats:[],lines:['a','b']})`);const nb=document.getElementById('rsNext');return{todo:(document.getElementById('rsTodo').textContent||'').slice(0,60),next:nb.hidden?null:nb.dataset.next||''};};
  const free=k=>own||!E(`iapLocked('${k}')`),all=[].concat(...Object.values(E('gameSeq()'))).filter(k=>k!=='warm'),can=all.filter(free),play=E('gameSeq()').play17.filter(free),home=async()=>{E('openMenu()');await w(250);const c=document.querySelector('#gmHome .g19-next');return{card:c?c.textContent.slice(0,90):'',prog:(document.getElementById('gmProgAll')||{}).textContent,a:(document.querySelector('#gmHomeX .u26-certs .u26-ch span')||{}).textContent,n:(E('g19Next()')||{lv:{}}).lv.key||null};};
  o.first={};for(const k of play){wipe();o.first[k]=fin(k);}
  wipe();for(const k of can)if(!play.includes(k))fin(k);o.butPlay=await home();o.play=play;
  wipe();const last=can[0];for(const k of can)if(k!==last)E(`best['${k}']='A'`);o.lastFirst=fin(play[play.length-1]);o.lastWant=last;
  wipe();for(const k of can)E(`best['${k}']='A'`);o.done=fin(play[play.length-1]);o.home=await home();o.tot=all.length;o.can=can.length;
  // 自由練習只有「—」：練過也算進「拿 A」的分子
  if(own){E("best.free='—'");o.free=await home();}wipe();return o;},
 nums:()=>{const E=window.__ev,o={};E('IAP.active=true');E('IAP.owned=false');const row=k=>{const r=E('iapRows()').find(x=>x[0]===k);return r?[r[1],r[2]]:null;};
  o.basic=row('暖身與基礎必練');o.routes=row('熱門路線');o.play=row('情境玩法');o.quiz=row('題庫');o.book=row('大補帖');o.scen=row('情境練習');o.snow=row('雪地關卡');o.cars=E('Object.keys(GCARS).length');o.paidCars=(row('未來概念車')||[0,0])[1]+(row('露營車（6 人座）')||[0,0])[1];o.levels=E('LEVELS.filter(l=>!l.quiz&&!/^(free|pad|endless)$/.test(l.key)).length');o.ver=E('APP_VERSION');
  const nm=k=>E(`LEVELS.find(l=>l.key==='${k}').name`),en=t=>E('I18N_EN')[t]||t;o.names=['school17','kyt17','icmiss17','jnav17','rent17','ferry17'].map(k=>[en(nm(k)).replace(/\s*[（(]ス.*$/,''),E(`iapLocked('${k}')`)?1:0]);return o;},
 refs:async()=>{const D=window.__dojo,E=window.__ev,w=t=>new Promise(r=>setTimeout(r,t)),o={};D.manual=true;E("window.__c={};for(const f of['startPractice','pause','resume','emgFixReset','r16Reset','sngLotReset'])eval('{const _f='+f+';'+f+'=function(){window.__c.'+f+'=(window.__c.'+f+'||0)+1;return _f.apply(this,arguments);};}')");
  D.startLevel(D.LEVELS.findIndex(l=>l.key==='city'));for(let i=0;i<400;i++)D.runFrame(1/60,E('coachPolicy()'));document.getElementById('bPause').click();o.p=[D.state(),window.__c.pause];document.getElementById('psGo').click();o.r=[D.state(),window.__c.resume];E('cd=0');
  E('fail("t",["a"])');await w(900);E('startDemo(false)');o.demo=[D.state(),E('guide.demo')];for(let i=0;i<3600&&D.state()==='run';i++)D.runFrame(1/60,E('coachPolicy()'));await w(700);o.st=D.state();window.__c={};document.getElementById('deTry').click();await w(80);o.c=Object.assign({},window.__c);o.st2=D.state();E('openMenu()');return o;}};
