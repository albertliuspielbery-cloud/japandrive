// [1.6.1-NCK] 新車兩台（高頂輕自動車 keiht、輕卡車 keitr）：選得到（順序、卡片、小圖、說明、驅動）、開完一關（教練開到結果頁、沒有事故、成績存檔）、
// 存檔後重開 App 還是這台、英文名稱與說明齊全（英文頁卡片沒有中文）、物理（0–60、輕卡車兩驅雪地後輪打滑比四驅多、側風）、碰撞框＝模型、三角形、車內（CK14／F24、鏡頭位置）
// 用法（repo 根目錄，先 node tools/gen_pages.js && python3 app/mkapp.py）：flock /home/claude/wk/chromium.lock node tools/suites/tnewcar161k.js
//   PART=ui,save,drive,phys,model,ck,en（預設全部）
const {open}=require('../hq/lib');
const PART=(process.env.PART||'ui,save,drive,phys,model,ck,en').split(',');
const res=[];const ok=(id,cond,info)=>{res.push([id,!!cond]);console.log((cond?'PASS':'FAIL').padEnd(5),id.padEnd(26),info==null?'':JSON.stringify(info).slice(0,700));};
const SET=(c,x)=>JSON.stringify(Object.assign({agreed:'2026-10-21.1',region:'tw',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:'off',car:c||'yaris',drive:'4wd',tod:'day',weather:'clear'},x||{}));
const init=(c,x,lang)=>`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET(c,x))});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');localStorage.setItem('snowdojo.lang','${lang||'zh'}');}`;
const K=['keiht','keitr'];
(async()=>{
 // ---------- 1 選車畫面 ----------
 if(PART.includes('ui')){const {br,pg,errs}=await open(430,932,1,{init:init()});try{
  const r=await pg.evaluate(async(K)=>{const D=window.__dojo,E=window.__ev,o={};const raf=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
   const O=E('GCAR_ORDER');o.order=O.slice(O.indexOf('kei'),O.indexOf('kei')+4).join();o.img=K.map(k=>(E('gameCarImg')(k)||'').length);
   E('gameCarPickOpen')();await raf();const el=document.getElementById('gmCarPick');const card=k=>el.querySelector('.gm-car[data-v="'+k+'"]');
   o.cards=K.map(k=>{const c=card(k);return c?{n:c.querySelector('b').textContent,meta:c.querySelector('.gm-cmeta').textContent,note:c.querySelector('.gm-cnote').textContent.slice(0,20),img:!!(c.querySelector('img')||{}).src,prev:(c.previousElementSibling||{dataset:{}}).dataset.v}:null;});
   o.sel={};for(const k of K){card(k).click();await raf();o.sel[k]={car:E('settings.car'),type:D.car().userData.type,veh:E('VEH.type'),lay:E('VEH.layout'),m:E('VEH.m'),drive:E('settings.drive'),d4:[...document.querySelectorAll('.u26-onoff[data-k="drive"] [data-v="4wd"],[data-set="drive"] [data-v="4wd"]')].every(b=>!b.hidden),
    desc:(E('CAR_DESC')[k]||'').slice(0,12),saved:JSON.parse(localStorage.getItem('snowdojo.settings')).car};}
   document.getElementById('uxPickGo').click();await raf();
   // 設定頁的車款格也有兩台（小圖不空白）
   E('gameSettingsOpen')('car');await raf();o.settings=K.map(k=>{const c=document.querySelector('#gmCars .gm-car[data-v="'+k+'"]');return !!(c&&c.querySelector('img')&&c.querySelector('img').getAttribute('src'));});E('gameSettingsClose')();await raf();
   // 驅動說明、行前說明：輕卡車兩驅＝自己的後驅提醒；四驅沒有；換回別台不殘留
   const i=D.LEVELS.findIndex(l=>l.key==='biei'),bt=()=>E('gameTxt')(document.getElementById('brNote'));const X=D.nck161;
   E('settings').drive='ff';E('gameSelectCar')('keitr');E('openBrief')(i);await raf();o.b2=bt();o.lbl=(document.querySelector('[data-set="drive"]').parentNode.querySelector('p')||{}).textContent||'';
   E('gameSelectCar')('hiace');await raf();o.bH=bt();E('gameSelectCar')('keiht');await raf();o.bK=bt();E('settings').drive='4wd';E('gameSelectCar')('keitr');await raf();o.b4=bt();
   E('gameSelectCar')('yaris');o.err=E('NCK.err');o.msg=E('NCK.msg');o.c15=E('C15.err');return o;},K);
  ok('ui-order',r.order==='kei,keiht,keitr,aqua'&&r.img.every(n=>n>1000),{order:r.order,img:r.img});
  ok('ui-cards',r.cards.every(c=>c&&c.img&&/人座/.test(c.meta))&&r.cards[0].prev==='kei'&&r.cards[1].prev==='keiht'&&/滑門/.test(r.cards[0].n)&&/不是一般租車/.test(r.cards[1].note),r.cards);
  ok('ui-select',K.every(k=>{const s=r.sel[k];return s.car===k&&s.type===k&&s.veh===k&&s.saved===k&&s.d4;})&&r.sel.keitr.lay==='fr'&&r.sel.keiht.lay==='ff'&&r.sel.keiht.m===940&&r.sel.keitr.m===850,r.sel);
  ok('ui-settings-grid',r.settings.every(x=>x),r.settings);
  ok('ui-brief',/輕卡車/.test(r.b2)&&!/10 人座/.test(r.b2)&&/輕卡車/.test(r.lbl)&&/10 人座/.test(r.bH)&&!/輕卡車/.test(r.bH)&&!/輕卡車|10 人座/.test(r.bK)&&!/輕卡車|10 人座/.test(r.b4),{b2:r.b2.slice(-60),bH:r.bH.slice(-40),bK:r.bK.slice(-40),b4:r.b4.slice(-40)});
  ok('ui-errors',!errs.length&&r.err===0&&r.c15===0,{errs:errs.slice(0,5),msg:r.msg});
 }finally{await br.close();}}
 // ---------- 2 存檔：重開 App（存檔裡是新車）還是這台 ----------
 if(PART.includes('save')){for(const k of K){const {br,pg,errs}=await open(430,932,1,{init:init(k,{carColor:'silver'})});try{
  const r=await pg.evaluate(async()=>{const D=window.__dojo,E=window.__ev;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
   return{car:E('settings.car'),type:D.car().userData.type,veh:E('VEH.type'),col:E('settings.carColor'),checked:(document.querySelector('.gm-car[aria-checked="true"]')||{dataset:{}}).dataset.v,err:E('NCK.err')};});
  ok('save-restore-'+k,r.car===k&&r.type===k&&r.veh===k&&r.col==='silver'&&r.checked===k&&!errs.length&&r.err===0,Object.assign(r,{errs:errs.slice(0,3)}));
 }finally{await br.close();}}}
 // ---------- 3 開完一關：教練開到結果頁（沒有事故），成績存進 snowdojo.best ----------
 if(PART.includes('drive')){const {br,pg,errs}=await open(430,932,1,{init:init()});try{
  const r=await pg.evaluate(async(K)=>{const D=window.__dojo,E=window.__ev,o={};D.manual=true;
   for(const [k,lv,drv,season] of[['keiht','okinawa','ff','summer'],['keitr','biei','4wd','winter'],['keitr','okinawa','ff','summer']]){const st=E('settings');st.drive=drv;st.season=season;E('gameSelectCar')(k);
    const i=D.LEVELS.findIndex(l=>l.key===lv);localStorage.removeItem('snowdojo.best');E('best')[lv]=undefined;D.startLevel(i);let t=0,maxKmh=0;
    while(D.state()==='run'&&t<1500){D.runFrame(1/60,D.coachPolicy());if(D.trafficVisual&&D.TR&&D.TR.on)D.trafficVisual(1/60);t+=1/60;maxKmh=Math.max(maxKmh,D.sim.speed*3.6);}
    const res=D.lastResult(),b=JSON.parse(localStorage.getItem('snowdojo.best')||'{}');
    o[k+'/'+lv]={state:D.state(),sec:Math.round(t),grade:res&&res.grade,title:res&&res.title,imp:D.impacts(),best:b[lv],type:D.car().userData.type,maxKmh:Math.round(maxKmh)};}
   o.err=E('NCK.err');o.msg=E('NCK.msg');return o;},K);
  for(const k of['keiht/okinawa','keitr/biei','keitr/okinawa']){const x=r[k];ok('drive-'+k,x.state==='result'&&x.grade&&x.grade!=='F'&&x.imp===0&&x.best===x.grade,x);}
  ok('drive-errors',!errs.length&&r.err===0,{errs:errs.slice(0,5),msg:r.msg});
 }finally{await br.close();}}
 // ---------- 4 物理：0–100、雪地起步後輪打滑（輕卡車兩驅 vs 四驅）、側風 ----------
 if(PART.includes('phys')){const {br,pg,errs}=await open(430,932,1,{init:init()});try{
  const r=await pg.evaluate(async(K)=>{const D=window.__dojo,E=window.__ev,o={};D.manual=true;const c=()=>D.sim,place=E('placeSim');
   const start=(k,lv)=>{E('gameSelectCar')(k);if(lv==='endless')D.seed(3003);D.startLevel(D.LEVELS.findIndex(l=>l.key===lv));D.runFrame(1/60,{thr:0,brk:1,steer:0});for(const t of D.TR.cars){t.active=false;t.obj.visible=false;t.wait=1e9;}};
   const lane=(s,thr,kmh)=>{const a=D.posAt(Math.min(s.s+7+Math.max(s.u,0)*0.7,D.totalLen()-1),1.5);const w=x=>{while(x>Math.PI)x-=2*Math.PI;while(x<-Math.PI)x+=2*Math.PI;return x;};
    const st=Math.max(-1,Math.min(1,w(Math.atan2(a.x-s.x,a.z-s.z)-s.psi)*2.2+(s.speed>4?s.beta*2.5:0)));const v=s.speed*3.6;return{thr:kmh&&v>kmh?0:thr,brk:0,steer:st,analog:true,steerAnalog:true};};
   const st=E('settings');
   // 0–60（沖繩夏天乾路、全油門、跟著車道；車流關掉）＋20 秒內最高時速
   o.acc={};for(const k of['kei','keiht','keitr','yaris']){st.drive='ff';start(k,'okinawa');place(300,1.5,0,0);let t=0,t60=null,vm=0;while(t<20&&D.state()==='run'){D.runFrame(1/60,lane(c(),1));t+=1/60;const v=c().speed*3.6;vm=Math.max(vm,v);if(t60==null&&v>=60)t60=+t.toFixed(1);}o.acc[k]={t60,vm:Math.round(vm)};}
   // 雪地（美瑛）全油門起步 3 秒（VSC／TRC 關掉，看輪胎本身）：後輪空轉（stR＝1）的幀數、車身側滑角最大值、3 秒後時速
   st.season='winter';const vsc0=st.vsc;st.vsc='off';o.slip={};for(const [k,d] of[['keitr','ff'],['keitr','4wd'],['keiht','ff'],['hiace','ff']]){st.drive=d;start(k,'biei');place(400,1.5,0,0);let n=0,b=0;
    for(let i=0;i<180;i++){D.runFrame(1/60,{thr:1,brk:0,steer:0});if(c().stR===1)n++;b=Math.max(b,Math.abs(c().beta||0));}o.slip[k+'/'+d]={n,beta:+b.toFixed(3),kmh:Math.round(c().speed*3.6)};}st.vsc=vsc0;
   // 側風：夏天無限自駕路時速 80 跟車道開 40 秒，同一段路「沒有側風」對照：陣風力量、離開車道中心最多多少
   st.season='summer';o.wind={};const SD=E('window.__dojo.nck161.NCK_SIDE');for(const k of['keiht','keitr']){for(const on of[0,1]){const A0=SD[k].A;if(!on)SD[k].A=0;st.drive='ff';start(k,'endless');place(300,1.5,0,80/3.6);let dev=0,t=0;E('NCK').gustMax=0;
    while(t<40&&D.state()==='run'){D.runFrame(1/60,lane(c(),.6,80));t+=1/60;if(t>3)dev=Math.max(dev,Math.abs(c().d-1.5));}SD[k].A=A0;o.wind[k+(on?'':'0')]={F:Math.round(E('NCK.gustMax')),dev:+dev.toFixed(2),st:D.state()};}}
   o.cars=K.map(k=>E('CARS')[k]);o.err=E('NCK.err');o.msg=E('NCK.msg');return o;},K);
  ok('phys-0to60',['keiht','keitr'].every(k=>r.acc[k].t60>=5&&r.acc[k].t60<=11)&&r.acc.keiht.t60>r.acc.yaris.t60&&r.acc.keitr.t60>=r.acc.keiht.t60-.3,r.acc);
  ok('phys-rear-slip',r.slip['keitr/ff'].n>r.slip['keitr/4wd'].n+10&&r.slip['keitr/ff'].n>r.slip['keiht/ff'].n&&r.slip['keitr/ff'].kmh<r.slip['keitr/4wd'].kmh,r.slip);
  ok('phys-wind',r.wind.keiht.F>150&&r.wind.keitr.F>80&&r.wind.keiht0.F===0&&['keiht','keitr'].every(k=>r.wind[k].st==='run'&&r.wind[k].dev<r.wind[k+'0'].dev+.6),r.wind);
  ok('phys-errors',!errs.length&&r.err===0,{errs:errs.slice(0,5),msg:r.msg,cars:r.cars});
 }finally{await br.close();}}
 // ---------- 5 模型：碰撞框＝模型外形、三角形、draw call（標準／高畫質／極高） ----------
 if(PART.includes('model')){const {br,pg,errs}=await open(430,932,1,{init:init()});try{
  const r=await pg.evaluate(async(K)=>{const D=window.__dojo,E=window.__ev,o={};D.manual=true;const T=window.THREE;
   for(const hq of['off','on','ultra']){E('hqSetLevel')(hq);for(const k of[...K,'kei','yaris','hiace']){E('gameSelectCar')(k);D.startLevel(D.LEVELS.findIndex(l=>l.key==='okinawa'));D.runFrame(1/60,{thr:0,brk:1,steer:0});
     await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
     const car=E('car'),cc=E('carCorners')().slice();car.updateMatrixWorld(true);const inv=new T.Matrix4().copy(car.matrixWorld).invert(),M=new T.Matrix4(),v=new T.Vector3();let zF=-9,zR=9,xM=0,yM=0,tri=0,dc=0;const sg0=E('shadowGeo');
     car.traverse(q=>{if(!q.isMesh||!q.geometry||!q.geometry.attributes.position||q.geometry===sg0)return;for(let p=q;p;p=p.parent)if(p.visible===false)return;
      const mt=[].concat(q.material||[]);dc++;tri+=(q.geometry.index?q.geometry.index.count:q.geometry.attributes.position.count)/3;if(mt.some(m=>m&&(m.transparent||m.depthWrite===false)))return;
      M.multiplyMatrices(inv,q.matrixWorld);const a=q.geometry.attributes.position;for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(M);if(v.y<.05)continue;zF=Math.max(zF,v.z);zR=Math.min(zR,v.z);yM=Math.max(yM,v.y);if(v.y<.95)xM=Math.max(xM,Math.abs(v.x));}});
     const Dm=car.userData.dims;o[hq+'/'+k]={lf:+cc[0].toFixed(3),lr:+cc[1].toFixed(3),hw:+cc[2].toFixed(3),zF:+zF.toFixed(3),zR:+(-zR).toFixed(3),xM:+xM.toFixed(3),yM:+yM.toFixed(3),h:Dm.height,tri:Math.round(tri),dc};}}
   o.err=E('NCK.err');o.msg=E('NCK.msg');return o;},K);
  for(const hq of['off','on','ultra'])for(const k of K){const x=r[hq+'/'+k];
   ok('model-box-'+hq+'-'+k,Math.abs(x.lf-x.zF)<=.03&&Math.abs(x.lr-x.zR)<=.03&&x.xM<=x.hw+.02&&x.yM<=x.h+.08,x);}   // 高畫質車頂多一支鯊魚鰭天線（約 5 cm），碰撞只看平面
  const T=hq=>K.map(k=>r[hq+'/'+k].tri),R=hq=>['kei','yaris','hiace'].map(k=>r[hq+'/'+k].tri);
  ok('model-tris',Math.max(...T('ultra'))<=Math.max(...R('ultra'))+1500&&Math.max(...T('off'))<=Math.max(...R('off'))+1500&&K.every(k=>r['ultra/'+k].dc<=r['ultra/yaris'].dc+1),{ultra:T('ultra'),ultraRef:R('ultra'),off:T('off'),offRef:R('off'),dc:K.map(k=>r['ultra/'+k].dc),dcY:r['ultra/yaris'].dc});
  ok('model-errors',!errs.length&&r.err===0,{errs:errs.slice(0,5),msg:r.msg});
 }finally{await br.close();}}
 // ---------- 6 車內：高畫質（CK14 自己那套）、標準（F24 輕自動車家族）、鏡頭位置（輕卡車駕駛座在車頭後約 1 m） ----------
 if(PART.includes('ck')){const {br,pg,errs}=await open(932,430,1,{init:init(null,{holdPref:'landscape'})});try{
  const r=await pg.evaluate(async(K)=>{const D=window.__dojo,E=window.__ev,o={};D.manual=true;const T=window.THREE;const raf=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
   for(const hq of['ultra','off'])for(const k of K){E('hqSetLevel')(hq);E('gameSelectCar')(k);E('visSetView')(true);D.startLevel(D.LEVELS.findIndex(l=>l.key==='okinawa'));D.runFrame(1/60,{thr:0,brk:1,steer:0});
    for(let i=0;i<4;i++)await raf();const car=E('car');car.updateMatrixWorld(true);const cam=E('camera'),p=car.worldToLocal(cam.position.clone());
    o[hq+'/'+k]={k14:E('HQC.ck&&HQC.ck.k14type')||null,f24:E('F24.ckType')||E('F24.ck&&F24.ck.type')||null,eyeZ:+p.z.toFixed(2),eyeY:+p.y.toFixed(2),front:car.userData.dims.front,
     mir:!!(E('HQC.ck')&&E('HQC.ck').grp.children.some(q=>q.material===E('CK14.mir'))),dash:E('VCK.grp.visible')};}
   E('visSetView')(false);o.err=E('NCK.err');o.msg=E('NCK.msg');o.ckErr=E('CK14.err');return o;},K);
  ok('ck-hq',K.every(k=>r['ultra/'+k].k14===k&&r['ultra/'+k].mir&&r['ultra/'+k].dash),K.map(k=>r['ultra/'+k]));
  ok('ck-std',K.every(k=>r['off/'+k].dash&&r['off/'+k].f24===k),K.map(k=>r['off/'+k]));   // 標準畫質：F24 家族車內是這台（HQC.ck 留著不顯示）
  const tr=r['ultra/keitr'],ht=r['ultra/keiht'];
  ok('ck-eye',tr.front-tr.eyeZ>.75&&tr.front-tr.eyeZ<1.15&&ht.front-ht.eyeZ>1.5&&ht.front-ht.eyeZ<2.0&&tr.eyeY>1.3&&ht.eyeY>1.3,{keitr:[tr.front,tr.eyeZ,tr.eyeY],keiht:[ht.front,ht.eyeZ,ht.eyeY]});
  ok('ck-errors',!errs.length&&r.err===0&&!r.ckErr,{errs:errs.slice(0,5),msg:r.msg,ck:r.ckErr});
 }finally{await br.close();}}
 // ---------- 7 英文：名稱、說明、提醒都有英文；英文頁的選車卡片沒有中文 ----------
 if(PART.includes('en')){const {br,pg,errs}=await open(430,932,1,{init:init(null,{},'en')});try{
  const r=await pg.evaluate(async(K)=>{const D=window.__dojo,E=window.__ev,o={};const raf=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));const X=D.nck161;
   const src=[...K.map(k=>X.NCK_G[k].n),...K.map(k=>X.NCK_G[k].note),...K.map(k=>E('CAR_DESC')[k]),X.NCK_FR,'輕卡車空車時後輪很輕：雪地起步、上坡後輪容易空轉，彎中鬆油門車尾容易滑出——鄉下常見四驅，雪地建議選四驅。',
    '一陣側風：車子被吹偏了。握穩方向盤、稍微減速，不要急打方向','車高、車身輕：橋上、隧道出口、海邊會被側風吹偏，握穩方向盤、稍微減速','重心高：彎道前先減速，車身側傾比一般車大','電動滑門：開門前看後方有沒有機車、腳踏車，停車位置留出開門空間',
    '輕卡車空車後輪很輕：雪地起步、彎中油門要很輕，後輪容易滑——切四驅比較穩','車頭就是駕駛座、沒有引擎蓋：跟前車多留車距，撞到時沒有緩衝','鄉下農道很窄：會車時靠左停下讓對方先過，小心路邊的水溝','空車後輪輕：急煞、下雨時後輪容易先打滑，煞車提早、輕踩'];
   o.miss=src.filter(s=>{const v=E('i18nLookup')(s);return !v||/[一-龥]/.test(v);}).map(s=>s.slice(0,16));
   E('gameCarPickOpen')();await raf();await new Promise(r=>setTimeout(r,400));await raf();const el=document.getElementById('gmCarPick');
   o.cards=K.map(k=>{const c=el.querySelector('.gm-car[data-v="'+k+'"]');return c?c.textContent:'';});
   // 行前說明（英文頁）：輕卡車兩驅
   E('settings').drive='ff';E('gameSelectCar')('keitr');E('openBrief')(D.LEVELS.findIndex(l=>l.key==='biei'));await raf();await new Promise(r=>setTimeout(r,300));o.brief=(document.getElementById('brNote')||{}).textContent||'';E('settings').drive='4wd';E('gameSelectCar')('yaris');
   o.err=E('NCK.err');return o;},K);
  ok('en-strings',!r.miss.length,r.miss);
  ok('en-cards',r.cards.every(t=>t&&!/[一-龥]/.test(t))&&/kei/i.test(r.cards[0])&&/kei truck/i.test(r.cards[1]),r.cards.map(t=>t.slice(0,90)));
  ok('en-brief',/kei truck/i.test(r.brief)&&!/[一-龥]{3}/.test(r.brief),r.brief.slice(-160));
  ok('en-errors',!errs.length&&r.err===0,{errs:errs.slice(0,5)});
 }finally{await br.close();}}
 const f=res.filter(x=>!x[1]).length;console.log('SUMMARY',res.length-f,'/',res.length,f?'FAIL '+res.filter(x=>!x[1]).map(x=>x[0]).join(','):'ALL PASS');
})();
