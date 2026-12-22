// [1.6-EMG] 讓緊急車輛、裝雪鏈、事故處理練習
//   model：三台車（救護車／消防車／警車）draw call、三角形、看得到的外形＝碰撞框（userData.dims）、沒有租車「わ」牌（車牌是貼圖，檢查貼圖集）
//   rear／onc／inter：無限自駕路三種出現方式，教練讓行 → 判定 ✓、沒事故；車流（開著）不穿過救護車；有狀態才畫；照開不讓 → amb23
//   route：京都・嵐山固定 1 次（後方）、箱根（key 'hakone'）接點：對向
//   hakone：（1.6 整合）箱根用 lv.emg16 的區段：整趟教練開出現 1 次、讓行 ✓、救護車不進 busy 區（巴士／平交道）、沒穿過車流；照開不讓 → amb23
//   chain：山路大雪 s 250 左側開了チェーン着脱場（雪牆開口＋看板），停進去 → 7 步卡片 → 裝好；沒裝開過去 → chain16、不給 A
//   acc：事故處理練習（一般道路免費、高速公路完整版鎖）、陷阱卡教練說明、結果頁按鈕、大補帖按鈕、NOC
//   warm：簡報頁預熱後，開車中救護車出現不編譯 shader；en：新中文都有英文
// 用法（先 python3 app/mkapp.py）：flock /home/claude/wk/chromium.lock node tools/suites/temg16.js；ONLY=model,rear,onc,inter,route,chain,fix,acc,warm,en
const {open}=require('../hq/lib');
const ONLY=(process.env.ONLY||'model,rear,onc,inter,route,hakone,chain,fix,acc,warm,en').split(',');
let pass=0,fail=0;const ok=(c,n,x)=>{if(c)pass++;else fail++;console.log((c?'PASS ':'FAIL ')+n+(x!=null?' '+(typeof x==='string'?x:JSON.stringify(x)).slice(0,900):''));};
const SET=hq=>JSON.stringify({agreed:'2026-10-21.1',region:'tw',holdPref:'landscape',season:'other',tires:'summer',quality:'high',hq,car:'yaris'});
const LIB=`const D=window.__dojo,E=window.__ev,X=D.g23,M=D.emg16;D.manual=true;const idx=k=>D.LEVELS.findIndex(l=>l.key===k);
const w=a=>{while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a;};
const steerTo=(d,look)=>{const c=D.sim,a=D.posAt(c.s+(look||8),d);return Math.max(-1,Math.min(1,w(Math.atan2(a.x-c.x,a.z-c.z)-c.psi)*2));};
const viol=()=>D.GRU.v.map(v=>v.k);
function findSeed(dir){for(let sd=1;sd<400;sd++){const g=X.genSummer23(sd);const ev=M.prep({key:'endless',endless:true,_sum23:true},g.ev23.map(e=>Object.assign({},e)));const a=ev.find(e=>e.k==='amb');if(a&&a.dir===dir)return sd;}return null;}
function sum(seed){D.settings.season='other';D.settings.tires='summer';D.settings.tod='day';D.setTod('day');D.seed(seed);D.openBrief(idx('endless'));D.startLevel(idx('endless'));return D.LEVELS[idx('endless')];}
function ambOf(){return E('G23').ev.find(e=>e.k==='amb');}
// 救護車 vs 車流：路面座標的長方形重疊（救護車用 dims，車流用 half／寬）
function trOverlap(e){const o=M.EMG&&E('g23Pool')()[e.v==='pol'?'pol':e.v==='fire'?'fire':'amb'],Dm=o.userData.dims;let n=0,first=null;
 for(const t of D.TR.cars){if(!t.active)continue;const tw=(t.obj.userData.dims&&t.obj.userData.dims.wid)||1.7,td=t.d==null?(t.dir>0?1.5:-1.5):t.d;
  if(Math.abs(t.s-e.as)<(t.half||2.2)+Dm.len/2-0.05&&Math.abs(td-e.ad)<tw/2+Dm.wid/2-0.05){n++;if(!first)first={ts:+t.s.toFixed(1),td:+td.toFixed(2),as:+e.as.toFixed(1),ad:e.ad,dir:t.dir};}}return{n,first};}
function runE(drive,T){const e=ambOf();let t=0,saw=0,heard=0,minK=99,maxD=-9,ov=0,ov1=null,ghost=0,yielded=0,g1=null;const o=()=>E('g23Pool')()[e.v==='pol'?'pol':e.v==='fire'?'fire':'amb'];
 while(D.state()==='run'&&t<T){const f=drive();D.runFrame(1/60,f);t+=1/60;
  if(e.ph==='come'){saw++;if(e.heard)heard++;const r=e.as-D.sim.s;if(Math.abs(r)<8){minK=Math.min(minK,D.sim.speed*3.6);maxD=Math.max(maxD,D.sim.d);}const q=trOverlap(e);ov+=q.n;if(q.n&&!ov1)ov1=q.first;
   const P=o(),pp=D.posAt(e.as,e.ad),dd=Math.hypot(P.position.x-pp.x,P.position.z-pp.z);if(!P.visible||dd>0.05){ghost++;if(!g1)g1={t:+t.toFixed(2),vis:P.visible,dd:+dd.toFixed(2),rel:+(e.as-D.sim.s).toFixed(1),stuck:e.stuck,st:D.state(),q:D.guide&&D.guide.quiet,as:+e.as.toFixed(1),tl:D.totalLen()};}for(const c of D.TR.cars)if(c.active&&c._g23amb)yielded++;}
  else if(e.ph==='done'&&o().visible)ghost++;
  if(e.ph==='done')break;}
 const S=X.stats();return{dir:e.dir,v:e.v,ph:e.ph,saw,heard:heard>0,minK:+minK.toFixed(1),maxD:+maxD.toFixed(2),ok:S.ambOk,kmh:S.ambKmh,viol:viol(),acc:(E('L')._st&&E('L')._st.acc)||0,ov,ov1,ghost,g1,yielded:yielded>0,t:+t.toFixed(1)};}
const coachF=()=>D.coachPolicy();
const fixF=(kmh,d)=>()=>{const c=D.sim;return{thr:c.speed*3.6<kmh?0.6:0,brk:c.speed*3.6>kmh+3?0.3:0,steer:steerTo(d==null?1.5:d)};};`;
(async()=>{const {br,pg,errs}=await open(844,390,1,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET('on'))});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
 const ev=(fn,arg)=>pg.evaluate(`(async()=>{${LIB};return (${fn})(${JSON.stringify(arg||null)});})()`);
 try{await pg.waitForTimeout(1500);await pg.waitForFunction(()=>window.__dojo&&window.__ev&&window.__dojo.emg16,null,{timeout:120000});
  if(ONLY.includes('model')){const r=await ev(()=>{const out={};for(const k of['amb','fire','pol']){const g=M.build(k);g.updateMatrixWorld(true);let dc=0,tri=0;const b=new THREE.Box3();
     const SG=E('shadowGeo');g.traverse(o=>{if(o.isMesh&&o.geometry!==SG){dc++;tri+=o.geometry.attributes.position.count/3;o.geometry.computeBoundingBox();const bb=o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld);b.union(bb);}});const s=b.getSize(new THREE.Vector3()),c=b.getCenter(new THREE.Vector3()),Dm=g.userData.dims;
     out[k]={dc,tri:Math.round(tri),len:+s.z.toFixed(2),wid:+s.x.toFixed(2),h:+s.y.toFixed(2),cz:+c.z.toFixed(2),dims:Dm,lit:!!g.userData.litA,halo:g.userData.halos.length};}
    const P=E('g23Pool')();out.pool={amb:P.amb.userData.emg16,fire:P.fire.userData.emg16,pol:P.pol&&P.pol.userData.emg16,inScene:[P.amb,P.fire,P.pol].every(o=>o.parent===E('scene'))};
    const cv=E('EMG').tex.image,g2=cv.getContext('2d'),d=g2.getImageData(3*128,0,128,128).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i]>0)n++;out.platePx=n;return out;});
   console.log('model',JSON.stringify(r));
   for(const k of['amb','fire','pol']){const m=r[k];ok(m.dc<=14&&m.tri<16000,'model '+k+': draw call ≤14、三角形 <16000（參數化車殼＋配件）',{dc:m.dc,tri:m.tri});
    ok(Math.abs(m.len-m.dims.len)<=0.05&&Math.abs(m.wid-m.dims.widMirror)<=0.03&&m.dims.wid<=m.dims.widMirror&&Math.abs(m.cz)<0.05,'model '+k+': 看得到的外形＝碰撞框（長度、置中；寬＝車身，含後照鏡另記）',m);ok(m.lit&&m.halo===2,'model '+k+': 有左右兩組閃燈＋光暈',m);}
   ok(r.pool.amb==='amb'&&r.pool.fire==='fire'&&r.pool.pol==='pol'&&r.pool.inScene,'model: v23 車輛池換成新模型、多了警車',r.pool);ok(r.platePx>2000,'model: 車牌貼圖有畫（一般白牌）',r.platePx);}
  for(const dir of['rear','onc','inter']){if(!ONLY.includes(dir))continue;
   const r=await ev(async(dir)=>{const sd=findSeed(dir);if(sd==null)return{err:'no seed'};const out={sd};
     for(const bad of[false,true]){sum(sd);const e=ambOf();const s0=dir==='inter'?e.sig-150:e.s-60;X.placeSim(s0,1.5,40/3.6);for(let i=0;i<3;i++)D.runFrame(1/60,{thr:0,brk:0,steer:0});
      out[bad?'bad':'good']=runE(bad?fixF(40,1.5):coachF,90);}return out;},dir);
   console.log(dir,JSON.stringify(r));if(r.err){ok(false,dir+': 找得到種子',r);continue;}const g=r.good,b=r.bad;
   ok(g.ph==='done'&&g.saw&&g.heard&&g.ok===true&&!g.viol.length&&g.acc===0,dir+': 教練讓行 → ✓、沒違規、沒事故',g);
   ok(g.ov===0&&b.ov===0,dir+': 車流沒有穿過緊急車輛',{g:g.ov,g1:g.ov1,b:b.ov,b1:b.ov1});ok(g.ghost===0&&b.ghost===0,dir+': 有狀態才畫、畫的位置＝判定位置',{g:g.ghost,b:b.ghost,g1:g.g1,b1:b.g1});
   ok(b.viol.includes('amb23')&&b.ok!==true,dir+': 照開不讓 → 違規 amb23',b);}
  if(ONLY.includes('route')){const r=await ev(()=>{const k=D.LEVELS[idx('kyoto')];const ev=E('g23EvFor')(k);const a=ev.find(e=>e.k==='amb');
    const fake={key:'hakone',segs:[{len:400},{len:200,r:150},{len:600},{len:200,r:-150},{len:500},{len:300}],finishS:2100};const h=M.prep(fake,[]).find(e=>e.k==='amb');
    const city=E('g23EvFor')(D.LEVELS[idx('karuizawa')]).filter(e=>e.k==='amb').length;
    let run=null;D.openBrief(idx('kyoto'));D.startLevel(idx('kyoto'));const e=ambOf();if(e){X.placeSim(e.s-50,1.5,35/3.6);run=runE(coachF,80);}
    return{kyoto:a&&{dir:a.dir,v:a.v,s:a.s},hakone:h&&{dir:h.dir,v:h.v,s:h.s},karuizawa:city,run};});console.log('route',JSON.stringify(r));
   ok(r.kyoto&&r.kyoto.dir==='rear'&&r.hakone&&r.hakone.dir==='onc'&&r.karuizawa===0,'route: 京都固定 1 次（後方）、箱根接點（對向）、其他路線不加',r);
   ok(r.run&&r.run.ph==='done'&&r.run.ok===true&&r.run.acc===0&&r.run.ghost===0,'route: 京都教練讓行 ✓',r.run);}
  if(ONLY.includes('hakone')){const r=await ev(()=>{const i=idx('hakone'),lv=D.LEVELS[i],out={};D.settings.season='other';D.settings.tires='studless';
    D.openBrief(i);D.startLevel(i);const Q=lv.emg16,W=M.hkWin(lv),all=E('G23').ev.filter(e=>e.k==='amb');out.n=all.length;out.W=W&&{T:W.T,A:W.A};out.em=Q&&[Q.s,Q.s0,Q.s1];
    const e=all[0];if(!e)return out;out.ev={s:e.s,dir:e.dir,v:e.v};let t=0,come=0,bz=0,maxAs=-1,ghost=0,ov=0,ov1=null;const o=()=>E('g23Pool')()[e.v==='pol'?'pol':e.v==='fire'?'fire':'amb'];
    // 整趟教練開（從起點到停車格）
    while(D.state()==='run'&&t<600){D.runFrame(1/60,D.coachPolicy());t+=1/60;if(e.ph==='come'){come++;if(Q.busy(e.as))bz++;maxAs=Math.max(maxAs,e.as);const q=trOverlap(e);ov+=q.n;if(q.n&&!ov1)ov1=q.first;
      const P=o(),pp=D.posAt(e.as,e.ad);if(!P.visible||Math.hypot(P.position.x-pp.x,P.position.z-pp.z)>0.05)ghost++;}else if(e.ph==='done'&&o().visible)ghost++;}
    const S=X.stats();out.run={st:D.state(),t:+t.toFixed(0),ph:e.ph,come:come>0,bz,maxAs:Math.round(maxAs),ok:S.ambOk,n:S.n.amb,viol:viol(),acc:(lv._st&&lv._st.acc)||0,ghost,ov,ov1,hk:M.EMG.stat.hk,grade:D.lastResult()&&D.lastResult().grade};
    // 照開不讓（時速 30、車道中央）
    D.startLevel(i);const e2=ambOf();X.placeSim(e2.s-40,1.5,30/3.6);t=0;while(D.state()==='run'&&t<60){D.runFrame(1/60,fixF(30,1.5)());t+=1/60;if(e2.ph==='done')break;}out.bad={ph:e2.ph,viol:viol(),ok:X.stats().ambOk};return out;});
   console.log('hakone',JSON.stringify(r));const R=r.run||{};
   ok(r.n===1&&r.ev&&r.ev.dir==='onc'&&r.W&&r.ev.s===r.W.T&&r.W.T>=r.em[1]&&r.W.A<=r.em[2],'hakone: 箱根 1 次（對向）、用 lv.emg16 的區段',{n:r.n,ev:r.ev,W:r.W,em:r.em});
   ok(R.come&&R.ph==='done'&&R.ok===true&&R.n===1&&!R.viol.includes('amb23')&&R.acc===0,'hakone: 整趟教練開出現 1 次、讓行 ✓、沒事故',R);
   ok(R.bz===0&&R.maxAs<=r.W.A,'hakone: 救護車不進巴士／平交道區（busy）',{bz:R.bz,maxAs:R.maxAs,A:r.W.A});
   ok(R.ghost===0&&R.ov===0,'hakone: 畫的位置＝判定位置、車流沒穿過',{g:R.ghost,ov:R.ov,ov1:R.ov1});
   ok(r.bad.viol.includes('amb23')&&r.bad.ok!==true,'hakone: 照開不讓 → amb23',r.bad);}
  if(ONLY.includes('chain')){const r=await ev(()=>{const i=idx('mtnsnow'),lv=D.LEVELS[i],C=M.EMG.CH,out={};
    D.settings.season='winter';D.settings.tires='studless';D.openBrief(i);D.startLevel(i);for(let k=0;k<3;k++)D.runFrame(1/60,{thr:0,brk:1,steer:0});
    const g=M.lot();out.lot=g&&{c:g.c,lotD:g.lotD};out.signs=lv.signs.filter(q=>/chain|board/.test(q.sym)).map(q=>q.sym);out.wall=[E('wallAt')(C,6),E('wallAt')(C,2),E('wallAt')(C-30,6)];
    // 停進着脱場
    X.placeSim(C,6.2,0);let t=0;while(t<3&&!M.EMG.ui){D.runFrame(1/60,{thr:0,brk:1,steer:0});t+=1/60;}out.open=!!M.EMG.ui&&M.EMG.ui.D.key;out.want3=M.chainData().steps[3];out.steps=M.EMG.ui&&M.EMG.ui.D.steps.slice();
    out.coach=0;if(M.EMG.ui){M.pick('直接停在路肩裝');out.coachTxt=M.EMG.ui.coach;for(const s of M.EMG.ui.D.steps)M.pick(s);out.res=M.EMG.ui.res;const b=M.EMG.ui.el.querySelector('[data-x]');b.click();}
    out.done=M.EMG.ch.done;out.miss=M.EMG.ch.miss;
    // 開過規制區（時速 25），再用 50 開一段 → 超速記錄
    X.placeSim(C+5,1.5,20/3.6);t=0;while(D.state()==='run'&&t<20){const c=D.sim;D.runFrame(1/60,{thr:c.speed*3.6<(t<8?25:50)?.5:0,brk:0,steer:steerTo(1.5)});t+=1/60;}
    out.v1=viol();out.overT=+M.EMG.ch.overT.toFixed(1);const res={};const st=lv._st;const R=lv.evaluate(st,lv);out.eval1={g:R.grade,l:R.lines.filter(x=>/雪鏈/.test(x))};
    // 沒裝就開過去
    D.startLevel(i);X.placeSim(C-40,1.5,25/3.6);t=0;while(D.state()==='run'&&t<12){const c=D.sim;D.runFrame(1/60,{thr:c.speed*3.6<25?.4:0,brk:0,steer:steerTo(1.5)});t+=1/60;}
    out.v2=viol();const R2=lv.evaluate(lv._st,lv);out.eval2={g:R2.grade,l:R2.lines.filter(x=>/雪鏈/.test(x)),st:R2.stats.find(x=>x[0]==='雪鏈')};out.ui2=!!M.EMG.ui;
    // 示範（教練開）不做這段
    return out;});console.log('chain',JSON.stringify(r));
   ok(r.lot&&r.lot.lotD>0&&r.signs.includes('board')&&r.signs.includes('chain16')&&r.signs.includes('chain'),'chain: チェーン着脱場（雪牆開口、看板、規制標誌）',{lot:r.lot,signs:r.signs});
   ok(!r.wall[0]&&!r.wall[1]&&!!r.wall[2],'chain: 開口裡開得進去，旁邊雪牆照樣撞得到',r.wall);
   ok(r.open==='chain'&&r.steps.length===7&&r.steps[3]===r.want3,'chain: 停進着脱場 → 7 步卡片（驅動輪照目前的車）',{open:r.open,steps:r.steps,want:r.want3});
   ok(/路肩/.test(r.coachTxt||'')&&r.done&&r.miss===1&&r.res&&r.res.grade==='B','chain: 陷阱卡有教練說明、照順序點完 → 裝好（失誤 1 → B）',{c:r.coachTxt,done:r.done,miss:r.miss,res:r.res});
   ok(!r.v1.includes('chain16')&&r.overT>1&&r.eval1.l.some(x=>/裝好/.test(x))&&r.eval1.l.some(x=>/30/.test(x)),'chain: 裝好後沒有違規、超過 30 有記錄',{v:r.v1,overT:r.overT,e:r.eval1});
   ok(r.v2.includes('chain16')&&r.eval2.g!=='A'&&r.eval2.st&&r.eval2.st[1]==='沒裝'&&!r.ui2,'chain: 沒裝就開進規制區 → chain16、不給 A',{v:r.v2,e:r.eval2});}
  if(ONLY.includes('acc')){const r=await ev(()=>{const out={};const U=M.accOpen('road');out.open=!!U&&U.D.key;M.pick('先把車開走再說');out.coach=M.EMG.ui.coach;for(const s of M.ACC.road.steps)M.pick(s);
    out.res=M.EMG.ui.res;out.noc=/NOC/.test(M.EMG.ui.el.textContent);out.btns=[...M.EMG.ui.el.querySelectorAll('button')].map(b=>b.textContent);M.close(true);
    const I=D.IAP,a0=I.active,o0=I.owned;I.active=true;I.owned=false;const h=M.accOpen('hwy');const sheet=document.querySelector('.iap-sheet,#iapSheet');out.hwyLocked=h===null;try{D.iapClose&&D.iapClose();}catch(e){}
    I.owned=true;const h2=M.accOpen('hwy');out.hwyOpen=!!h2&&h2.D.key;M.close(true);I.active=a0;I.owned=o0;
    // 結果頁按鈕：撞車後才出現
    const i=idx('rain');D.openBrief(i);D.startLevel(i);M.EMG.crashed=true;E('finish')({grade:'B',title:'t',lines:['x'],stats:[]});const b=document.getElementById('rsAcc16');out.rsBtn=!!b&&!b.hidden;
    D.startLevel(i);E('finish')({grade:'B',title:'t',lines:['x'],stats:[]});out.rsBtnNo=!b||b.hidden;b&&b.click();out.fromRes=M.EMG.ui&&M.EMG.ui.D.key;M.close(true);
    // 大補帖
    E('gameBookEl')();out.book=['gmAcc16a','gmAcc16b'].map(k=>!!document.getElementById(k));return out;});console.log('acc',JSON.stringify(r));
   ok(r.open==='road'&&/72/.test(r.coach||'')&&r.res&&r.res.grade==='B'&&r.noc,'acc: 一般道路練習：陷阱卡說明（第 72 條）、結果 B、說明 NOC',r);
   ok(r.hwyLocked&&r.hwyOpen==='hwy','acc: 高速公路版是完整版（沒買 → 開購買頁；買了 → 可以練）',{l:r.hwyLocked,o:r.hwyOpen});
   ok(r.rsBtn&&r.rsBtnNo&&r.fromRes==='road','acc: 撞車後結果頁有「練習事故處理」，沒撞車不出現',r);ok(r.book.every(Boolean),'acc: 大補帖「事故處理流程」有兩個練習按鈕',r.book);}
  if(ONLY.includes('warm')){const r=await ev(async()=>{const raf=()=>new Promise(r=>requestAnimationFrame(r));const sd=findSeed('rear');D.settings.season='other';D.seed(sd);D.manual=false;const i=idx('endless');D.openBrief(i);
    const VIS2=E('VIS2');for(let k=0;k<400;k++){await raf();if(VIS2.warmFor===E('world')&&k>20)break;}D.manual=true;D.startLevel(i);const P0=new Set(E('renderer').info.programs.map(p=>p.cacheKey));const gl=E('renderer').getContext();let comp=0;const f0=gl.compileShader;gl.compileShader=function(){comp++;return f0.apply(this,arguments);};
    const e=ambOf();X.placeSim(e.s-40,1.5,40/3.6);let t=0,seen=0;while(D.state()==='run'&&t<40){D.runFrame(1/60,D.coachPolicy());t+=1/60;if(e.ph==='come'){seen++;if(seen%10===1)E('renderer').render(E('scene'),E('camera'));}if(e.ph==='done')break;}
    gl.compileShader=f0;const nw=E('renderer').info.programs.filter(p=>!P0.has(p.cacheKey)).map(p=>p.name+':'+String(p.cacheKey).slice(0,160));const R=E('renderer'),MT=E('EMG').mats,mine=[],used=[];for(const k in MT){const pp=R.properties.get(MT[k]),pr=pp.currentProgram||pp.program;if(pr){used.push(k);if(!P0.has(pr.cacheKey))mine.push(k);}}return{comp,seen,keys:E('WARM').keys.includes('emg16'),nw,mine,used};});console.log('warm',JSON.stringify(r));
   ok(r.seen>0&&r.mine.length===0&&r.used.length>=10&&r.keys,'warm: 簡報頁預熱過，緊急車輛的材質開車中不再編譯 shader（其他系統另計 comp）',r);}
  // [1.6-FIX] 示範 → 從同一點練習：EMG 狀態（講評、撞車旗標、卡片）清空、雪鏈要重裝；卡片開著時 Esc 只關卡片（不暫停、不關大補帖）
  if(ONLY.includes('fix')){const r=await ev(()=>{const i=idx('mtnsnow'),out={},EM=M.EMG,G=E('guide');
    D.settings.season='winter';D.settings.tires='studless';D.openBrief(i);D.startLevel(i);for(let k=0;k<120;k++)D.runFrame(1/60,D.coachPolicy());
    const dirty=()=>{EM.ch.done=true;EM.lines=['舊講評'];EM.crashed=true;E('emgUiOpen')(M.chainData(),{inRun:true});};
    const esc=()=>document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));   // 從 body 發（跟實際按鍵一樣：window 的捕獲階段先、冒泡階段後）
    const snap=()=>({done:EM.ch.done,lines:EM.lines.length,crashed:EM.crashed,ui:!!EM.ui,demo:G.demo,practice:G.practice,state:D.state()});
    // Esc：開車中的雪鏈卡片 → 只關卡片、不暫停
    out.st0=D.state();E('emgUiOpen')(M.chainData(),{inRun:true});out.st1=D.state();esc();out.escRun={ui:!!EM.ui,state:D.state(),st0:out.st0,st1:out.st1};
    dirty();G.failS=D.sim.s+20;G.failT=E('stats').t+20;E('startDemo')(false);out.demo=snap();   // 用名字呼叫（D.startDemo 是建立 __dojo 當時的版本，不經過後來的包層；按鈕是用名字呼叫）
    for(let k=0;k<30;k++)D.runFrame(1/60,D.coachPolicy());
    dirty();E('startPractice')();out.prac=snap();out.snap=!!G.snap&&!G.full;
    // Esc：大補帖上開事故處理卡片 → 第一次只關卡片，大補帖還在
    E('openMenu')();E('gameBookOpen')();M.accOpen('road');const bk=()=>{const b=document.getElementById('gmBook');return !!b&&!b.hidden;};out.esc0={ui:!!EM.ui,book:bk()};
    esc();out.esc1={ui:!!EM.ui,book:bk()};esc();out.esc2={book:bk()};
    return out;});console.log('fix',JSON.stringify(r));
   ok(!r.escRun.ui&&r.escRun.state==='run','fix: 開車中雪鏈卡片按 Esc 只關卡片、不暫停',r.escRun);
   ok(r.demo.demo&&!r.demo.done&&!r.demo.lines&&!r.demo.crashed&&!r.demo.ui,'fix: 教練示範清掉 EMG 狀態',r.demo);
   ok(r.snap&&r.prac.practice&&!r.prac.demo&&r.prac.state==='run'&&!r.prac.done&&!r.prac.lines&&!r.prac.crashed&&!r.prac.ui,'fix: 從同一點練習後 EMG 狀態清空、雪鏈要重裝',r.prac);
   ok(r.esc0.ui&&r.esc0.book&&!r.esc1.ui&&r.esc1.book&&!r.esc2.book,'fix: 大補帖上的事故卡片 Esc 先關卡片，再按才關大補帖',{a:r.esc0,b:r.esc1,c:r.esc2});}
  if(ONLY.includes('en')){const r=await ev(()=>{const EN=E('I18N_EN'),miss=[];const chk=t=>{if(!EN[t])miss.push(t);};
    for(const v of['amb','fire','pol'])for(const d of['rear','inter','onc'])chk(M.say(v,d));
    for(const k of['road','hwy']){const A=M.ACC[k];[A.tag,A.title,A.sit].concat(A.steps,A.long).forEach(chk);for(const[t,x]of A.traps){chk(t);chk(x);chk('✗ '+x);chk('你選了「'+t+'」：'+x);}}
    const vs=D.settings.drive;for(const dr of['ff','4wd']){D.settings.drive=dr;const C=M.chainData();[C.tag,C.title,C.sit].concat(C.steps,C.long).forEach(chk);for(const[t,x]of C.traps){chk(t);chk(x);chk('✗ '+x);}}D.settings.drive=vs;
    ['この先 チェーン規制','チェーン着脱場','練習事故處理','練習：一般道路的事故','練習：高速公路的事故','緊急車輛接近時開進路口','在路口裡停車，擋住緊急車輛','チェーン規制區沒有裝雪鏈就開進去'].forEach(chk);
    // 英文介面實際翻譯（含數字）
    const T=E('i18nT'),I=E('I18N'),on=I.on;I.on=true;const tr=['點錯 2 次。','裝雪鏈後超過時速 30 共 5 秒（最高時速 44）：雪鏈要照說明書，多半是 30 以下。','下一步（第 3 步）是哪一張？'].map(s=>T(s));I.on=on;
    return{miss,tr};});console.log('en',JSON.stringify(r));
   ok(r.miss.length===0,'en: 新的中文都有英文',r.miss);ok(r.tr.every(s=>!/[\u4e00-\u9fff]/.test(s)),'en: 有數字的句子也翻得到',r.tr);}
 }catch(e){fail++;console.log('FAIL exception',e.message);}finally{const E2=errs.filter(x=>!/favicon|net::/.test(x));if(E2.length)console.log('errs',JSON.stringify(E2.slice(0,6)));ok(!E2.some(x=>/emg16|1\.6-EMG/.test(x)),'沒有 [1.6-EMG] 錯誤',E2.slice(0,3));await br.close();}
 console.log('SUMMARY temg16 pass',pass,'fail',fail);})();
