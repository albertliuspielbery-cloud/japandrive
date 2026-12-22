// [1.5-MONKEY] 猴子：沒放的關卡不受影響、教練開過去拿 A（經過 ≤15、會停下來等過馬路的猴子）、沒有幽靈（有狀態就有畫、畫的位置＝碰撞位置）、
//   車流不穿過路上的猴子、開車中不編譯 shader、直開撞到 → 「撞到猴子了」、開太快經過 → 不給 A、號誌圖鑑與英文
// 用法（先 python3 app/mkapp.py）：flock /home/claude/wk/chromium.lock node tools/suites/tmk15.js；HQS=off,ultra；ONLY=none,coach,hit,fast,sign,en
// （猴子群暫時放在富士關 s≈3420 的秋天山路測；日光路線做好後可改 LV＝路線的 key、S＝猴子位置）
const {open}=require('../hq/lib');
const HQS=(process.env.HQS||'off,ultra').split(','),ONLY=(process.env.ONLY||'none,coach,hit,fast,sign,en').split(','),LV=process.env.LV||'fuji',S=+(process.env.S||3420);
let pass=0,fail=0;const ok=(c,n,x)=>{if(c)pass++;else fail++;console.log((c?'PASS ':'FAIL ')+n+(x!=null?' '+(typeof x==='string'?x:JSON.stringify(x)):''));};
const SET=hq=>JSON.stringify({agreed:'2026-10-21.1',region:'tw',holdPref:'landscape',season:'other',tires:'summer',quality:'high',hq,car:'yaris'});
// 頁面內：放一群猴子（kind），簡報頁預熱，開始；policy 'coach'＝教練，數字＝固定時速直開（不煞車）；每 3 幀檢查幽靈、車流
const RUN=`async([LV,S,o])=>{const D=window.__dojo,E=window.__ev,X=D.mk15,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),raf=()=>new Promise(r=>requestAnimationFrame(r));const i=D.LEVELS.findIndex(l=>l.key===LV),lv=D.LEVELS[i];
 lv.mk15=[];delete lv._mk15sg;lv.signs=(lv.signs||[]).filter(q=>q.sym!=='j_monkey');X.mk15Spawn(lv,Object.assign({s:S,side:1,n:4,rail:{d:4.3,y:.93}},o.g));X.force({on:true});
 D.manual=false;E('openBrief')(i);const VIS2=E('VIS2');for(let k=0;k<300;k++){await raf();if(VIS2.warmFor===E('world')&&k>20)break;}D.manual=true;D.startLevel(i);
 const R=E('renderer'),gl=R.getContext();let comp=0;const f0=gl.compileShader;gl.compileShader=function(){comp++;return f0.apply(this,arguments);};
 for(let n=0;n<6;n++)D.runFrame(1/60,D.coachPolicy());D.teleport(S-(o.dist||170),(o.kmh||40)/3.6);const KMH=3.6,sim=E('sim'),posAt=E('posAt'),TR=E('TR');
 if(o.kmh){if(TR&&TR.on)for(const t of TR.cars){t.active=false;if(t.obj)t.obj.visible=false;t.wait=999;}}
 const rec={ghost:0,posErr:0,trOverlap:0,drawnMax:0,frames:0,state:null,reason:null,comp:0,maxDrawn:0,stopped:0,leaps:0};const v=new THREE.Vector3(),M=new THREE.Matrix4(),q=new THREE.Quaternion(),sc=new THREE.Vector3();
 for(let n=0;n<(o.frames||2600);n++){if(o.kmh&&TR&&TR.on)for(const t of TR.cars)if(t.active){t.active=false;if(t.obj)t.obj.visible=false;t.wait=999;}
  const cp=D.coachPolicy();if(o.aim){const g0=X.st()&&X.st().G[0],am=g0&&g0.m.find(m=>m.r===2&&m.st===0);if(am&&!g0.on)am.d=sim.d;}   // 坐在車道上的猴子放在車子正前方（出現前調整位置；測撞到）
  D.runFrame(1/60,o.kmh?Object.assign(cp,{thr:sim.u*KMH<o.kmh?.4:0,brk:0}):cp);rec.frames=n;if(o.trace&&(!X.st()||!X.st().G[0]||X.st().G[0].m.some(m=>Math.abs(m.s-sim.s)<11))){(rec.tr=rec.tr||[]).push([n,+sim.s.toFixed(1),+(sim.u*3.6).toFixed(1),+cp.thr.toFixed(2),+cp.brk.toFixed(2),+cp.steer.toFixed(2),+sim.d.toFixed(2),+(sim.r||0).toFixed(2),String(E('guide.say')||'').slice(0,12),(X.st()&&X.st().G[0]?X.st().G[0].m.map(m=>[+(m.s-sim.s).toFixed(2),+m.d.toFixed(2),m.st,+(m.rt||0).toFixed(2),m.ix]):null)]);if(rec.tr.length>50)rec.tr.shift();}
  const st=X.st();if(n%3===0&&st){const I=E('MK15.im')[E('n4HQ()')?'hi':'lo'];for(const g of st.G){if(!g)continue;for(const m of g.m){const want=!!(g.on&&!g.done&&m.st!==3),drawn=X.mk15Drawn(m);
     if(want!==drawn){rec.ghost++;if(!rec.g1){const I2=E('MK15.im')[E('n4HQ()')?'hi':'lo'];rec.g1={n,on:g.on,done:g.done,st:m.st,ix:m.ix,pz2:m.pz2,q:[I2.quad.count,I2.quad.visible,I2.quad.parent===E('scene')],s:[I2.sit.count,I2.sit.visible],state:E('state'),lvOn:!!E('MK15.lvOn'),pend:!!E('L._st.pend')};}}if(drawn){const im=m.pz2===2?I.sit:I.quad;im.getMatrixAt(m.ix,M);M.decompose(v,q,sc);const p=posAt(m.s,m.d),ob=X.mk15OBB(m);if(Math.hypot(v.x-p.x,v.z-p.z,v.y-p.y-m.y-(m.gy||0))>.01||Math.hypot(ob.x-v.x,ob.z-v.z)>.01)rec.posErr++;}
     if(g.on&&!g.done&&m.st!==3&&m.st!==4&&m.y<.4&&Math.abs(m.d)<3.4&&TR&&TR.on)for(const t of TR.cars)if(t.active&&Math.abs(t.s-m.s)<(t.half||2.2)+.2&&Math.abs(t.d-m.d)<1.0){rec.trOverlap++;if(!rec.t1)rec.t1={n,ts:+t.s.toFixed(1),td:+t.d.toFixed(2),tv:+t.v.toFixed(1),dir:t.dir,ms:+m.s.toFixed(1),md:+m.d.toFixed(2),mst:m.st,mr:m.r,cs:+sim.s.toFixed(1)};}}}
   rec.maxDrawn=Math.max(rec.maxDrawn,E('MK15.drawn')||0);if(sim.u<.3&&sim.s<S+10&&sim.s>S-60)rec.stopped++;}
  const stt=E('state');if(stt!=='run'||E('L._st.pend')){rec.state=stt;rec.reason=E('L._st.pend')?E('L._st.pend').reason:null;break;}if(sim.s>S+(o.past||60))break;}
 gl.compileShader=f0;rec.comp=comp;rec.grade=X.mk15Grade();rec.stat=Object.assign({},E('MK15.stat'));rec.endS=Math.round(sim.s);rec.err=E('MK15.err');
 rec.board=0;E('world').traverse(q=>{if(q.userData&&q.userData.mk15board)rec.board++;});rec.sign=(E('L.signs')||[]).filter(q=>q.sym==='j_monkey').length;
 rec.coachSaid=String(E('coachEl').textContent||'');const lr=E('lastResult');if(lr)rec.res={grade:lr.grade,l:(lr.lines||[]).slice(0,2),reason:lr.reason||lr.title};
 if(o.fin){const res={grade:'A',title:E('L.name')+'：安全又守規矩',lines:[],stats:[]};try{E('finish')(res);}catch(e){rec.finErr=String(e).slice(0,120);}rec.fin={grade:res.grade,title:res.title,lines:res.lines.slice(0,3)};}
 X.force(null);lv.mk15=[];delete lv._mk15sg;return rec;}`;
(async()=>{for(const hq of HQS){const {br,pg,errs}=await open(640,360,1,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET(hq))});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{await pg.waitForTimeout(1500);await pg.waitForFunction(()=>window.__dojo&&window.__ev&&window.__dojo.mk15,null,{timeout:120000});const T=hq+' ';
  if(ONLY.includes('none')){const r=await pg.evaluate(()=>{const D=window.__dojo,E=window.__ev;D.manual=true;const out={};for(const k of['fuji','karuizawa','kyoto']){const i=D.LEVELS.findIndex(l=>l.key===k);D.startLevel(i);for(let n=0;n<30;n++)D.runFrame(1/60,D.coachPolicy());
    let inScene=0;E('scene').traverse(o=>{if(o.userData&&o.userData.mk15)inScene++;});out[k]={on:!!E('MK15.lvOn'),inScene,st:!!(E('L._st')||{}).mk15,drawn:E('MK15.drawn')||0};}return out;});
   ok(Object.values(r).every(o=>!o.on&&!o.inScene&&!o.st&&!o.drawn),T+'none: 沒放猴子的關卡不掛模型、不跑邏輯',r);}
  if(ONLY.includes('coach')){const w=await pg.evaluate(eval(RUN),[LV,S,{g:{kind:'road',board:true},trace:!!process.env.TRACE}]);if(w.tr)for(const x of w.tr)console.log(JSON.stringify(x));console.log(T+'coach-road',JSON.stringify(w));
   ok(w.grade.seen&&!w.grade.hit&&w.grade.ok&&w.state==null&&w.stopped>60,T+'coach: 猴子坐在車道上 → 教練慢慢停、等牠走開再過（≤15、拿得到 A）',{g:w.grade,stopped:w.stopped});
   ok(w.ghost===0&&w.posErr===0,T+'coach: 坐在車道上那群沒有幽靈',{ghost:w.ghost,posErr:w.posErr});
   const r=await pg.evaluate(eval(RUN),[LV,S,{g:{kind:'mix'}}]);console.log(T+'coach',JSON.stringify(r));
   ok(r.grade.seen&&!r.grade.hit&&r.grade.ok&&r.state==null,T+'coach: 教練開過猴子群（過馬路＋坐護欄），沒撞到，經過 ≤15（拿得到 A）',r.grade);
   ok(r.ghost===0&&r.posErr===0&&r.maxDrawn>=3,T+'coach: 沒有幽靈（有狀態就有畫、畫的位置＝碰撞框）',{ghost:r.ghost,posErr:r.posErr,maxDrawn:r.maxDrawn});
   ok(r.trOverlap===0,T+'coach: 車流沒有穿過路上的猴子',r.trOverlap);
   ok(r.comp===0,T+'coach: 開車中沒有編譯 shader（簡報頁已預熱）',r.comp);
   ok(w.sign===1&&w.board===1,T+'coach: 自動放了「サル注意」標誌和禁止餵猴告示',{sign:w.sign,board:w.board});ok(!r.err,T+'coach: 沒有錯誤',r.err);}
  if(ONLY.includes('hit')){const r=await pg.evaluate(eval(RUN),[LV,S,{g:{kind:'road',n:2},kmh:70,dist:120,frames:900,aim:true,trace:!!process.env.TRACE}]);if(r.tr)for(const x of r.tr.slice(-30))console.log(JSON.stringify(x));console.log(T+'hit',JSON.stringify(r));
   ok(r.reason==='撞到猴子了'&&r.grade.hit&&r.stat.hit>=1,T+'hit: 時速 70 直開撞到路上的猴子 → 「撞到猴子了」',{reason:r.reason,stat:r.stat});ok(r.ghost===0&&r.posErr===0,T+'hit: 撞到前後都沒有幽靈',{ghost:r.ghost,posErr:r.posErr});}
  if(ONLY.includes('fast')){const r=await pg.evaluate(eval(RUN),[LV,S,{g:{kind:'rail',n:3},kmh:30,dist:120,frames:1400,past:30,fin:true}]);console.log(T+'fast',JSON.stringify(r));
   ok(!r.grade.hit&&r.grade.pass&&r.grade.maxKmh>=25&&!r.grade.ok,T+'fast: 時速 30 經過護欄上的猴子：沒撞到，但超過 15',r.grade);
   ok(r.fin&&r.fin.grade==='B'&&r.fin.lines.some(l=>/經過猴子時時速/.test(l))&&/：抵達$/.test(r.fin.title||''),T+'fast: 結果頁不給 A、有評語、標題不是「安全又守規矩」',r.fin);}
  if(ONLY.includes('sign')){const r=await pg.evaluate(()=>{const E=window.__ev,S=E('SIGNS'),ix=k=>S.findIndex(s=>s[0]===k);const tw=s=>/台灣|台北/.test(s[4])?'台灣':'重點';
    const cv=k=>{const c=E('gameSignCanvas')(k,64),d=c.getContext('2d').getImageData(0,0,64,64).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i]>0)n++;return n;};
    return{tsu:ix('j_tsuR'),rail:ix('rail'),mon:ix('j_monkey'),ani:ix('animal'),labT:tw(S[ix('j_tsuR')]),labM:tw(S[ix('j_monkey')]),px:['j_tsuR','j_tsuL','j_monkey'].map(cv),a23:E('signTex')('a23_monkey')===E('gameSignTex')('j_monkey'),bt:!!E('mk15BoardTex')().image};});
   ok(r.tsu>=0&&r.tsu===r.rail-1&&r.mon===r.ani+1,T+'sign: 圖鑑位置（つづら折り在踏切前、猴子在動物注意後）',r);ok(r.labT==='台灣'&&r.labM==='重點',T+'sign: 第 5 欄標籤（台灣／重點）',r);
   ok(r.px.every(n=>n>1500)&&r.a23&&r.bt,T+'sign: 號誌圖、g23 猴子路標換新圖、告示牌貼圖',r);}
  if(ONLY.includes('en')){const r=await pg.evaluate(()=>{const E=window.__ev,EN=E('I18N_EN'),SAY=E('MK15_SAY'),miss=[];for(const k in SAY){for(const t of[].concat(SAY[k]))if(!EN[t])miss.push(t);}
    for(const s of E('SIGNS'))if(/^j_(tsu|monkey)/.test(s[0]))for(const t of s.slice(2))if(!EN[t])miss.push(t);if(!EN['つづら折り'])miss.push('つづら折り');return miss;});ok(r.length===0,T+'en: 猴子的中文都有英文',r);}
 }catch(e){fail++;console.log('FAIL exception',hq,e.message);}finally{if(errs.length)console.log('errs',JSON.stringify(errs.slice(0,6)));await br.close();}}
 console.log('SUMMARY tmk15 pass',pass,'fail',fail);})();
