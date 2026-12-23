// [1.6.1-NCB] 新車：中型轎車 sed16、大型四驅休旅 suv16、雙門跑車 cpe16
//   ui：三台都能選（卡片、小圖、人數分組、車色 8 色、車種與模型一致）、跑車沒有四驅（自動改兩驅、四驅鈕藏起來、換回還原）、行前說明與驅動說明的後驅提醒、出發教練提醒
//   drive：三台各開完一關（ABS 緊急煞車，教練開）、成績存進 localStorage、重新載入後車款／專屬色／兩驅還原
//   phys：物理數值合理（轎車煞車比休旅短、跑車加速比敞篷小跑車快、休旅新雪阻力小、新雪參數用完還原）
//   model：高畫質玩家車三角形和現有車同級、低細節版 k+'lo' 建得起來且三角形較少、碰撞框包住模型（後照鏡除外）且不比模型大太多、標準／高畫質／極高沒有錯誤
//   en：英文名稱、說明、車色、提醒都有翻譯；英文模式的選車卡片與行前說明沒有中文
// 用法（repo 根目錄，先 node tools/gen_pages.js && python3 app/mkapp.py）：flock /home/claude/wk/chromium.lock node tools/suites/tnewcar161b.js（PART=ui,drive,phys,model,en）
const {open}=require('../hq/lib');
const PART=(process.env.PART||'ui,drive,phys,model,en').split(',');
const res=[];const ok=(id,cond,info)=>{res.push([id,!!cond]);console.log((cond?'PASS':'FAIL').padEnd(5),id.padEnd(26),info==null?'':JSON.stringify(info).slice(0,700));};
const SET=(c,x)=>JSON.stringify(Object.assign({agreed:'2026-10-21.1',region:'tw',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:'off',car:c||'yaris',drive:'4wd',tod:'day',weather:'clear'},x||{}));
const init=(c,x,lang)=>`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET(c,x))});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');localStorage.setItem('snowdojo.lang','${lang||'zh'}');}`;
const K=['sed16','suv16','cpe16'];
(async()=>{
 // ---------- ui ----------
 if(PART.includes('ui')){const {br,pg,errs}=await open(430,932,1,{init:init()});try{
  const r=await pg.evaluate(async K=>{const D=window.__dojo,E=window.__ev,X=D.ncb161,o={cars:{}};const raf=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
   const O=E('GCAR_ORDER');o.order=K.map(k=>O[O.indexOf(k)-1]+'>'+k);
   E('gameCarPickOpen')();await raf();const el=document.getElementById('gmCarPick');const card=k=>el.querySelector('.gm-car[data-v="'+k+'"]');
   const vis=()=>[...el.querySelectorAll('.ux-sw')].filter(b=>!b.hidden).map(b=>b.dataset.v);
   const d4=()=>[...document.querySelectorAll('.u26-onoff[data-k="drive"] [data-v="4wd"],[data-set="drive"] [data-v="4wd"]')].map(b=>b.hidden);
   const flt=f=>{const b=el.querySelector('.gm-cfilt [data-f="'+f+'"]');b.click();const v=K.filter(k=>!card(k).hidden);el.querySelector('.gm-cfilt [data-f="all"]').click();return v;};
   o.grp={f2:flt('2'),f5:flt('5'),fh:flt('h')};
   for(const k of K){const c=card(k);c.click();await raf();const im=c.querySelector('img');
    o.cars[k]={car:E('settings.car'),veh:E('VEH.type'),mesh:D.car().userData.type,lay:E('VEH.layout'),m:E('VEH.m'),n:c.querySelector('b').textContent,meta:c.querySelector('.gm-cmeta').textContent,
     img:!!(im&&im.getAttribute('src')&&im.getAttribute('src').length>2000),col:E('settings.carColor'),sw:vis(),drive:E('settings.drive'),d4:d4(),drv:(document.querySelector('[data-set="drive"]')||{parentNode:document}).parentNode.querySelector('p')?.textContent||''};}
   // 跑車 → 一般車：四驅還原、專屬色換回原本的顏色
   E('gameSelectCar')('yaris');E('settings').carColor='blue';E('gameSelectCar')('cpe16');o.back0={drive:E('settings.drive'),col:E('settings.carColor')};E('gameSelectCar')('yaris');await raf();
   o.back={drive:E('settings.drive'),col:E('settings.carColor'),d4:d4()};
   // 敞篷小跑車 ↔ 跑車 ↔ 一般車：兩台都沒四驅，最後還原四驅
   E('gameSelectCar')('rs15');E('gameSelectCar')('cpe16');o.rsCpe=E('settings.drive');E('gameSelectCar')('forester');o.rsCpeBack=E('settings.drive');
   // 行前說明：跑車用自己的後驅句子；換成廂型車（兩驅）用原本的句子；換成四驅一般車沒有後驅句
   const i=D.LEVELS.findIndex(l=>l.key==='biei');E('gameSelectCar')('cpe16');E('openBrief')(i);await raf();const bt=()=>E('gameTxt')(document.getElementById('brNote'));
   o.b1=bt();E('gameSelectCar')('hiace');await raf();o.b2=bt();E('settings').drive='ff';E('gameBriefFrNote')();await raf();o.b2b=bt();E('settings').drive='4wd';E('gameSelectCar')('yaris');await raf();o.b3=bt();E('gameSelectCar')('cpe16');await raf();o.b4=bt();
   // 出發：冬天跑車＝後驅警告；夏天輪流的提醒
   E('gameSelectCar')('cpe16');D.manual=true;D.startLevel(i);o.tipW=X.NCB.lastTip;o.coachW=E('coachEl').textContent;
   E('gameSelectCar')('suv16');D.startLevel(D.LEVELS.findIndex(l=>l.key==='okinawa'));o.tipS=X.NCB.lastTip;
   o.err=X.NCB.err;o.msg=X.NCB.msg;o.c15err=E('C15.err');return o;},K);
  ok('ui-order',r.order.join()==='prius>sed16,forester>suv16,rs15>cpe16',r.order);
  ok('ui-groups',r.grp.f2.join()==='sed16,cpe16'&&r.grp.f5.join()==='suv16'&&r.grp.fh.join()==='suv16',r.grp);
  for(const k of K){const c=r.cars[k];const pal=window=>0;
   ok('ui-pick-'+k,c.car===k&&c.veh===k&&c.mesh===k&&c.img&&/人座/.test(c.meta)&&c.sw.length===8&&c.sw.includes(c.col)&&c.sw.some(v=>/^n16_/.test(v)),c);}
  ok('ui-layout',r.cars.sed16.lay==='ff'&&r.cars.suv16.lay==='awd'&&r.cars.cpe16.lay==='fr'&&r.cars.suv16.m>2000&&r.cars.cpe16.m<1350,K.map(k=>r.cars[k].lay+'/'+r.cars[k].m));
  ok('ui-no4wd',r.cars.cpe16.drive==='ff'&&r.cars.cpe16.d4.every(x=>x)&&r.back.drive==='4wd'&&r.back.d4.every(x=>!x)&&r.rsCpe==='ff'&&r.rsCpeBack==='4wd'&&r.cars.sed16.d4.every(x=>!x),{cpe:[r.cars.cpe16.drive,r.cars.cpe16.d4],back:r.back,rsCpe:[r.rsCpe,r.rsCpeBack]});
  ok('ui-color-memory',r.back0.col==='n16_orange'&&r.back.col==='blue',{back0:r.back0,back:r.back});
  ok('ui-drive-label',/只有後驅/.test(r.cars.cpe16.drv)&&/常時四驅/.test(r.cars.suv16.drv),{cpe:r.cars.cpe16.drv,suv:r.cars.suv16.drv});
  ok('ui-brief-rwd',/雙門跑車/.test(r.b1)&&!/10 人座/.test(r.b1)&&!/10 人座|雙門跑車/.test(r.b2)&&/10 人座/.test(r.b2b)&&!/雙門跑車/.test(r.b2b)&&!/後驅/.test(r.b3)&&/雙門跑車/.test(r.b4),{b1:r.b1.slice(-60),b2:r.b2.slice(-50),b2b:r.b2b.slice(-50),b3:r.b3.slice(-30),b4:r.b4.slice(-40)});
  ok('ui-start-tip',/後驅跑車/.test(r.tipW||'')&&/後驅跑車/.test(r.coachW||'')&&!!r.tipS,{tipW:r.tipW,coach:r.coachW,tipS:r.tipS});
  ok('ui-errors',!errs.length&&r.err===0&&r.c15err===0,{errs:errs.slice(0,5),msg:r.msg});
 }finally{await br.close();}}
 // ---------- drive：開完一關、存檔、重新載入 ----------
 if(PART.includes('drive')){const {br,pg,errs}=await open(430,932,1,{http:true,init:init('yaris',{season:'winter'})});try{
  const r=await pg.evaluate(async K=>{const D=window.__dojo,E=window.__ev,o={};const i=D.LEVELS.findIndex(l=>l.key==='abs');
   for(const k of K){E('gameSelectCar')(k);D.manual=true;D.startLevel(i);let t=0;while(D.state()==='run'&&t<180){D.runFrame(1/60,D.coachPolicy());t+=1/60;}
    const lr=D.lastResult();let best=null;try{best=JSON.parse(localStorage.getItem('snowdojo.best')||'{}');}catch(e){}
    o[k]={state:D.state(),t:Math.round(t),grade:lr&&lr.grade,title:lr&&lr.title,veh:E('VEH.type'),saved:!!(best&&best.abs),car:JSON.parse(localStorage.getItem('snowdojo.settings')).car};}
   E('gameSelectCar')('cpe16');E('settings').carColor='n16_teal';E('persist')();return o;},K);
  for(const k of K)ok('drive-'+k,r[k].state!=='run'&&r[k].grade&&r[k].grade!=='X'&&r[k].veh===k&&r[k].saved&&r[k].car===k,r[k]);
  // 重新載入：車款、專屬色、兩驅（跑車）還原
  await pg.reload({waitUntil:'domcontentloaded'});await pg.waitForFunction(()=>window.__dojo&&window.__ev,null,{timeout:300000});await pg.waitForTimeout(800);
  const q=await pg.evaluate(()=>{const D=window.__dojo,E=window.__ev;return{car:E('settings.car'),col:E('settings.carColor'),drive:E('settings.drive'),veh:E('VEH.type'),mesh:D.car().userData.type,
   paint:E('carColorHex()')===E('CAR_COLORS').find(c=>c.k===E('settings.carColor')).hex,err:D.ncb161.NCB.err};});
  ok('drive-reload',q.car==='cpe16'&&q.col==='n16_teal'&&q.drive==='ff'&&q.veh==='cpe16'&&q.mesh==='cpe16'&&q.paint,q);
  ok('drive-errors',!errs.length&&q.err===0,{errs:errs.slice(0,5)});
 }finally{await br.close();}}
 // ---------- phys ----------
 if(PART.includes('phys')){const {br,pg,errs}=await open(430,932,1,{init:init()});try{
  const r=await pg.evaluate(()=>{const D=window.__dojo,E=window.__ev,o={brake:{},acc:{}};D.manual=true;const KMH=3.6;
   const brake=(ty,lv)=>{D.setCar(ty);D.startLevel(D.LEVELS.findIndex(l=>l.key===lv));const s=D.sim;s.u=50/KMH;s.speed=s.u;s.hold=false;const s0=s.s;let t=0;while(s.speed>.05&&t<20){D.physStep(1/240,{thr:0,brk:1,steer:0,analog:true,steerAnalog:true});t+=1/240;}return +(s.s-s0).toFixed(1);};
   const acc=(ty)=>{D.setCar(ty);E('settings').drive='ff';D.startLevel(D.LEVELS.findIndex(l=>l.key==='okinawa'));const s=D.sim;s.hold=false;let t=0;while(s.speed*KMH<80&&t<30){D.physStep(1/240,{thr:1,brk:0,steer:0,analog:true,steerAnalog:true});t+=1/240;}E('settings').drive='4wd';return +t.toFixed(2);};
   for(const ty of['sed16','suv16','cpe16','prius','forester'])o.brake[ty]=[brake(ty,'okinawa'),brake(ty,'biei')];
   for(const ty of['sed16','suv16','cpe16','rs15','prius'])o.acc[ty]=acc(ty);
   // 休旅：新雪的阻力只在這一步變小、用完還原
   // 休旅：新雪的阻力只在物理這一步變小、用完還原；開一段新雪路後也一樣
   const rr0=E('SURF.fresh.rr');D.setCar('suv16');D.startLevel(D.LEVELS.findIndex(l=>l.key==='biei'));for(let n=0;n<30;n++)D.runFrame(1/60,{thr:.5,brk:0,steer:0});o.rr={before:rr0,after:E('SURF.fresh.rr')};
   o.cardi={a:E('CARS.sed16'),b:E('CARS.suv16'),c:E('CARS.cpe16')};return o;});
  const b=r.brake,a=r.acc;
  ok('phys-brake',b.suv16[0]>b.sed16[0]&&b.suv16[1]>b.sed16[1]&&b.sed16[0]>10&&b.suv16[0]<30,b);
  ok('phys-accel',a.cpe16<a.rs15&&a.cpe16<a.sed16&&a.sed16<a.prius&&a.suv16<15&&a.cpe16>4,a);
  ok('phys-rr-restore',Math.abs(r.rr.before-r.rr.after)<1e-9,r.rr);
  const C=r.cardi;ok('phys-values',C.a.a+C.a.b>2.7&&C.a.a+C.a.b<2.9&&C.b.a+C.b.b>2.8&&C.c.a+C.c.b>2.5&&C.c.a+C.c.b<2.65&&C.b.h>C.a.h&&C.a.h>C.c.h,C);
  ok('phys-errors',!errs.length,{errs:errs.slice(0,5)});
 }finally{await br.close();}}
 // ---------- model：三角形、碰撞框、各畫質 ----------
 if(PART.includes('model')){const {br,pg,errs}=await open(430,932,1,{init:init()});try{
  for(const HQ of['off','on','ultra']){
   const r=await pg.evaluate(async([HQ,K])=>{const D=window.__dojo,E=window.__ev,o={tri:{},box:{}};const raf=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));E('hqSetLevel')(HQ);o.lvl=E('hqLevel()');
    const tri=g=>{let t=0;g.traverse(q=>{if(q.isMesh&&q.visible!==false&&q.renderOrder!==-1&&q.geometry&&!q.userData.dmg){const gg=q.geometry;t+=(gg.index?gg.index.count:gg.attributes.position.count)/3;}});return Math.round(t);};
    for(const k of[...K,'prius','forester','rs15','alphard']){E('gameSelectCar')(k);await raf();o.tri[k]=tri(D.car());}
    for(const k of K){E('gameSelectCar')(k);const car=D.car(),T=window.THREE,cc=E('carCorners')().slice();car.updateMatrixWorld(true);const S=D.ncb161.SPECS[k];
     const inv=new T.Matrix4().copy(car.matrixWorld).invert(),M=new T.Matrix4(),v=new T.Vector3();let zF=-9,zR=9,xM=0;const sg0=E('shadowGeo');
     car.traverse(q=>{if(!q.isMesh||q.isSprite||!q.geometry||!q.geometry.attributes.position||q.geometry===sg0)return;for(let p=q;p;p=p.parent)if(p.visible===false)return;
      const mt=[].concat(q.material||[]);if(mt.some(m=>m&&(m.transparent||m.depthWrite===false||(m.blending!=null&&m.blending!==1))))return;
      M.multiplyMatrices(inv,q.matrixWorld);const a=q.geometry.attributes.position;
      for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(M);if(v.y<.05)continue;zF=Math.max(zF,v.z);zR=Math.min(zR,v.z);if(!(Math.abs(v.z-S.mir)<.22&&v.y>S.belt(S.mir)-.06))xM=Math.max(xM,Math.abs(v.x));}});
     o.box[k]={lf:+cc[0].toFixed(3),lr:+cc[1].toFixed(3),hw:+cc[2].toFixed(3),zF:+zF.toFixed(3),zR:+(-zR).toFixed(3),xM:+xM.toFixed(3)};}
    // 開一下（車內、車外）沒有錯誤
    E('gameSelectCar')('cpe16');D.manual=true;D.startLevel(D.LEVELS.findIndex(l=>l.key==='biei'));E('visSetView')(true);for(let n=0;n<30;n++)D.runFrame(1/60,D.coachPolicy());await raf();
    o.ck=E('HQC.ck&&HQC.ck.k14type')||E('F24.ckType||""');E('visSetView')(false);await raf();o.err=D.ncb161.NCB.err;
    // 低細節版 k+'lo'（小車 LOD 用）：建得起來、三角形比一般版少
    if(HQ==='off'){const bt=P=>{let t=0;for(const g of[P.body,P.glass])if(g){const gg=g.geometry||g;t+=(gg.index?gg.index.count:gg.attributes.position.count)/3;}return Math.round(t);};o.lo={};
     for(const k of K){try{const S=E('CAR_SPECS')[k+'lo'];o.lo[k]=S?[bt(E('carParts')(k)),bt(E('carParts')(k+'lo')),S.lod]:null;}catch(e){o.lo[k]=String(e);}}}
    return o;},[HQ,K]);
   const ref=[r.tri.prius,r.tri.forester,r.tri.rs15,r.tri.alphard],lo=Math.min(...ref),hi=Math.max(...ref);
   ok('model-tri-'+HQ,K.every(k=>r.tri[k]>=lo*.85&&r.tri[k]<=hi*1.08),{tri:r.tri});
   ok('model-box-'+HQ,K.every(k=>{const b=r.box[k];return b.zF<=b.lf+.002&&b.zR<=b.lr+.002&&b.xM<=b.hw+.012&&b.lf-b.zF<.05&&b.lr-b.zR<.05&&b.hw-b.xM<.05;}),r.box);
   ok('model-cockpit-'+HQ,HQ==='off'||r.ck==='cpe16',{ck:r.ck,lvl:r.lvl});
   if(HQ==='off')ok('model-lod',K.every(k=>Array.isArray(r.lo[k])&&r.lo[k][2]===1&&r.lo[k][1]>0&&r.lo[k][1]<r.lo[k][0]),r.lo);
   ok('model-errors-'+HQ,!errs.length&&r.err===0,{errs:errs.slice(0,5)});}
 }finally{await br.close();}}
 // ---------- en ----------
 if(PART.includes('en')){const {br,pg,errs}=await open(430,932,1,{init:init('cpe16',{drive:'ff'},'en')});try{
  const r=await pg.evaluate(async K=>{const D=window.__dojo,E=window.__ev,X=D.ncb161,o={};const raf=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
   const keys=[];for(const k of K){const g=X.G16[k];keys.push(g.n,g.note,g.n+'：'+g.note,g.d);}for(const k in X.PAL)for(const c of X.PAL[k]){const cc=E('CAR_COLORS').find(x=>x.k===c);keys.push(cc.n);}
   keys.push(X.CPE_NOTE,X.CPE_DRV,X.SUV_DRV,X.CPE_WIN,...Object.values(X.TIPS).flat());
   o.miss=keys.filter(s=>{const v=E('i18nLookup')(s);return !v||/[一-龥]/.test(v);});o.n=keys.length;
   E('gameCarPickOpen')();await raf();await new Promise(r=>setTimeout(r,300));const el=document.getElementById('gmCarPick');
   o.cards=K.map(k=>{const c=el.querySelector('.gm-car[data-v="'+k+'"]');return c?c.textContent:'';});
   const i=D.LEVELS.findIndex(l=>l.key==='biei');E('gameCarPickClose')();E('openBrief')(i);await raf();await new Promise(r=>setTimeout(r,300));o.brief=(document.getElementById('brNote')||{}).textContent||'';
   o.err=X.NCB.err;return o;},K);
  ok('en-strings',!r.miss.length&&r.n>30,{n:r.n,miss:r.miss});
  ok('en-cards',r.cards.every(t=>t&&!/[一-龥]/.test(t)&&/seats/.test(t)),r.cards);
  ok('en-brief',/coupe/i.test(r.brief)&&!/[一-龥]{3}/.test(r.brief.slice(-120)),{brief:r.brief.slice(-140)});
  ok('en-errors',!errs.length&&r.err===0,{errs:errs.slice(0,5)});
 }finally{await br.close();}}
 const f=res.filter(x=>!x[1]);console.log('SUMMARY',res.length-f.length+'/'+res.length,'FAIL:',f.map(x=>x[0]).join(',')||'none');
})();
