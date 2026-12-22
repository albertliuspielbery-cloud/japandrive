// [1.6.1-SEL] 選車介面精緻化：大預覽（主 renderer 即時畫、快取、關閉釋放）、規格推算、橫向車款列、左右滑／‹ ›／方向鍵換車、
// 篩選、車色換圖、選了真的換車＋存檔、取消還原、鎖住的完整版車款只預覽（App 沒買）、英文沒有中文、沒有錯誤
// 用法（repo 根目錄，先 node tools/gen_pages.js && python3 app/mkapp.py）：flock /home/claude/wk/chromium.lock node tools/suites/tsel161.js
//   PART=ui,lock,en（預設全部）
const {open}=require('../hq/lib');
const PART=(process.env.PART||'ui,se,lock,en').split(',');
const res=[];const ok=(id,cond,info)=>{res.push([id,!!cond]);console.log((cond?'PASS':'FAIL').padEnd(5),id.padEnd(26),info==null?'':JSON.stringify(info).slice(0,700));};
const SET=c=>JSON.stringify({agreed:'2026-10-21.1',region:'tw',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:'off',car:c||'yaris',carColor:'red',drive:'4wd',tod:'day',weather:'clear'});
const init=(c,x)=>`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET(c))});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`+(x||'');
const RAF="const raf=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));const sleep=ms=>new Promise(r=>setTimeout(r,ms));const until=async(f,ms)=>{const t=performance.now();while(!f()&&performance.now()-t<ms)await sleep(50);return f();};";
(async()=>{
 if(PART.includes('ui')){const {br,pg,errs}=await open(390,844,1,{init:init()});try{
  const r=await pg.evaluate(new Function('return (async()=>{'+RAF+`const D=window.__dojo,E=window.__ev,o={};const S=E('S161');
   E('openMenu')();await raf();
   const t0=performance.now();E('gameCarPickOpen')();o.openMs=+(performance.now()-t0).toFixed(1);await raf();
   const el=document.getElementById('gmCarPick'),H=el.querySelector('.s161-hero'),card=k=>el.querySelector('.gm-car[data-v="'+k+'"]');
   o.hero=!!H;o.name=H&&H.querySelector('.s161-n').textContent;o.view=S.view;
   o.rendered=await until(()=>S.cache.has(E('s161Key')('yaris','red')),20000);await until(()=>/^(blob|data):/.test(H.querySelector('.s161-img').getAttribute('src')||'')&&H.querySelector('.s161-img').naturalWidth===960,5000);o.gaero=E('typeof GAERO');o.rtNull=E('renderer').getRenderTarget()===null;o.ms=S.ms.slice();
   o.img=(H.querySelector('.s161-img').getAttribute('src')||'').slice(0,5);await sleep(400);o.nw=H.querySelector('.s161-img').naturalWidth;
   // 點小卡：真的換車
   card('forester').click();await raf();o.f={car:E('settings.car'),veh:E('VEH.type'),lay:E('VEH.layout'),mesh:D.car().userData.type,name:H.querySelector('.s161-n').textContent,sel:card('forester').getAttribute('aria-checked'),badge:H.querySelector('.s161-badge').textContent};
   // ‹ ›、方向鍵（全部清單裡 forester 的下一台／上一台）
   const L=E('s161List')(),i=L.indexOf('forester');H.querySelector('.s161-next').click();await raf();o.next={want:L[i+1],car:E('settings.car'),name:H.querySelector('.s161-n').textContent};
   dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowLeft',bubbles:true}));await raf();o.key=E('settings.car');
   // 左右滑（往左滑＝下一台）
   const st=H.querySelector('.s161-stage'),rc=st.getBoundingClientRect(),pe=(t,x)=>st.dispatchEvent(new PointerEvent(t,{pointerId:7,clientX:x,clientY:rc.top+60,bubbles:true}));
   pe('pointerdown',rc.left+250);pe('pointerup',rc.left+120);await raf();o.swipe=E('settings.car');
   pe('pointerdown',rc.left+120);pe('pointerup',rc.left+130);await raf();o.tap=E('settings.car');   // 小動作不算滑
   // 篩選 8 人以上：清單、編號
   el.querySelector('.gm-cfilt [data-f="8"]').click();await raf();await sleep(30);o.f8=E('s161List')().join();card('hiace').click();await raf();o.idx=H.querySelector('.s161-idx').textContent.replace(/\\s/g,'');
   o.hiace={car:E('settings.car'),stats:E('s161Stats')('hiace')};
   el.querySelector('.gm-cfilt [data-f="all"]').click();await raf();
   // 車色：換圖（快取多一張）
   const n0=S.cache.size;el.querySelector('.ux-sw[data-v="blue"]').click();await raf();o.col=E('settings.carColor');o.colRender=await until(()=>S.cache.has(E('s161Key')('hiace','blue')),20000);o.cacheGrow=S.cache.size-n0;
   // 驅動切兩驅：雪地穩定跟著變
   card('yaris').click();await raf();const sv=()=>H.querySelector('.s161-st[data-s="snow"]').dataset.v;o.snow4=sv();o.lab4=E('gameTxt')(H.querySelector('.s161-snowl'));
   const ff=el.querySelector('.u26-onoff[data-k="drive"] [data-v="ff"]');ff.click();await raf();o.snow2=sv();o.lab2=E('gameTxt')(H.querySelector('.s161-snowl'));
   el.querySelector('.u26-onoff[data-k="drive"] [data-v="4wd"]').click();await raf();
   // 大預覽卡片裡的輪胎／驅動切換：真的改設定、雪地穩定條即時變
   const seg=(k,v)=>H.querySelector('.s161-seg[data-k="'+k+'"] [data-v="'+v+'"]');o.ctl={vis:!!seg('tires','stud')&&seg('tires','stud').getBoundingClientRect().height>=36,s0:sv()};
   seg('tires','summer').click();await raf();o.ctl.tires=E('settings.tires');o.ctl.sSum=sv();o.ctl.pressed=seg('tires','summer').getAttribute('aria-pressed');o.ctl.saved=JSON.parse(localStorage.getItem('snowdojo.settings')).tires;
   seg('tires','stud').click();await raf();seg('drive','ff').click();await raf();o.ctl.drive=E('settings.drive');o.ctl.s2=sv();seg('drive','4wd').click();await raf();o.ctl.back=E('settings.tires')+'/'+E('settings.drive')+'/'+sv();
   card('forester').click();await raf();o.ctl.awd=[seg('drive','4wd').hidden,seg('drive','ff').hidden,E('gameTxt')(seg('drive','4wd'))].join();card('yaris').click();await raf();
   o.ctl.dupHidden=[...el.querySelectorAll('.u26-prow.s161-dup')].map(r=>getComputedStyle(r).display).join();
   // 就開這台：存檔、關閉後釋放
   card('noah').click();await raf();await until(()=>S.cache.has(E('s161Key')('noah','blue')),20000);document.getElementById('uxPickGo').click();await raf();
   o.go={closed:el.hidden,car:E('settings.car'),saved:JSON.parse(localStorage.getItem('snowdojo.settings')).car,savedCol:JSON.parse(localStorage.getItem('snowdojo.settings')).carColor,mesh:D.car().userData.type,released:S.E===null};
   // 取消（✕）：還原
   E('gameCarPickOpen')();await raf();card('prius').click();await raf();o.mid=E('settings.car');document.getElementById('gmPickX').click();await raf();o.cancel={car:E('settings.car'),released:S.E===null};
   // 重開：快取直接用、目前的車在大預覽
   E('gameCarPickOpen')();await raf();o.reopen={name:E('gameTxt')(H.querySelector('.s161-n')),nw:H.querySelector('.s161-img').naturalWidth,ph:H.querySelector('.s161-cw').classList.contains('s161-ph'),cached:S.cache.has(E('s161Key')('noah','blue'))};
   o.hBottom=Math.round(el.querySelector('.gm-cgrid').getBoundingClientRect().bottom);o.barTop=Math.round(document.getElementById('uxPickBar').getBoundingClientRect().top);
   document.getElementById('gmPickX').click();await raf();
   // 規格合理：加速 輕 < 小休旅 < 超跑；爬坡 露營車最低；雪地 常時四驅 ≥ 小休旅（四驅）
   const Q=k=>E('s161Stats')(k);o.stat={kei:Q('kei'),yaris:Q('yaris'),ryusei:Q('ryusei'),camper:Q('camper'),forester:Q('forester'),rs15:Q('rs15')};
   o.all=E('GCAR_ORDER').map(k=>{const s=Q(k);return k+':'+s.acc+'/'+s.climb+'/'+s.snow+'('+s.t100+'s)';}).join(' ');
   return o;})()`));
  console.log(JSON.stringify(r.all));
  ok('ui-hero',r.hero&&r.name&&r.view==='yaris',{name:r.name});
  ok('ui-open-fast',r.openMs<400,{openMs:r.openMs});
  ok('ui-render',r.rendered&&r.rtNull&&r.nw===960,{ms:r.ms,img:r.img,nw:r.nw,gaero:r.gaero});
  ok('ui-pick-card',r.f.car==='forester'&&r.f.veh==='forester'&&r.f.lay==='awd'&&r.f.mesh==='forester'&&r.f.sel==='true'&&/✓/.test(r.f.badge),r.f);
  ok('ui-next',r.next.car===r.next.want,r.next);
  ok('ui-key',r.key==='forester',{key:r.key});
  ok('ui-swipe',r.swipe===r.next.want&&r.tap===r.swipe,{swipe:r.swipe,tap:r.tap});
  ok('ui-filter',r.f8&&r.f8.split(',').every(k=>['noah','serena','alphard','hiace'].includes(k))&&/\/0?4$/.test(r.idx),{f8:r.f8,idx:r.idx});
  ok('ui-color',r.col==='blue'&&r.colRender&&r.cacheGrow>=1,{col:r.col,grow:r.cacheGrow});
  ok('ui-snow-drive',+r.snow2<+r.snow4&&r.lab4==='四驅'&&r.lab2==='兩驅',{s4:r.snow4,s2:r.snow2});
  ok('ui-ctl',r.ctl.vis&&r.ctl.tires==='summer'&&r.ctl.saved==='summer'&&r.ctl.pressed==='true'&&+r.ctl.sSum<+r.ctl.s0&&r.ctl.drive==='ff'&&+r.ctl.s2<+r.ctl.s0&&r.ctl.back==='stud/4wd/'+r.ctl.s0&&r.ctl.awd==='false,true,常時四驅'&&r.ctl.dupHidden==='none,none',r.ctl);
  ok('ui-go-saved',r.go.closed&&r.go.car==='noah'&&r.go.saved==='noah'&&r.go.mesh==='noah'&&r.go.released,r.go);
  ok('ui-cancel',r.mid==='prius'&&r.cancel.car==='noah'&&r.cancel.released,r.cancel);
  ok('ui-reopen',r.reopen.name.includes('中型保母車')&&!r.reopen.ph&&r.reopen.cached,r.reopen);
  ok('ui-strip-visible',r.hBottom<=r.barTop+2,{strip:r.hBottom,bar:r.barTop});
  const s=r.stat;ok('ui-stats-sane',s.kei.acc<s.yaris.acc&&s.yaris.acc<s.ryusei.acc&&s.camper.climb<=s.yaris.climb&&s.kei.climb<s.yaris.climb&&s.forester.snow>s.yaris.snow-0.01&&s.rs15.snow<s.yaris.snow,{kei:s.kei,yaris:s.yaris,ryusei:s.ryusei});
  ok('ui-no-err',!errs.length,errs.slice(0,3));
 }catch(e){ok('ui-crash',false,e.message);}await br.close();}
 if(PART.includes('se')){const {br,pg,errs}=await open(375,667,2,{init:init()});try{
  const r=await pg.evaluate(new Function('return (async()=>{'+RAF+`const E=window.__ev,o={};E('openMenu')();await raf();E('gameCarPickOpen')();await raf();await sleep(200);
   const el=document.getElementById('gmCarPick'),bt=document.getElementById('uxPickBar').getBoundingClientRect().top,R=q=>el.querySelector(q).getBoundingClientRect();
   o.scroll=el.scrollTop;o.bar=Math.round(bt);o.ctl=Math.round(R('.s161-ctl').bottom);o.strip=Math.round(R('.gm-cgrid').bottom);o.chips=Math.round(R('.gm-cfilt').top);o.stage=Math.round(R('.s161-stage').height);o.head=Math.round(el.querySelector('.gm-bhead').getBoundingClientRect().bottom);
   return o;})()`));
  ok('se-no-scroll',r.scroll===0&&r.ctl<=r.bar&&r.strip<=r.bar+2&&r.chips>=r.head-1&&r.stage>=95,r);ok('se-no-err',!errs.length,errs.slice(0,3));
 }catch(e){ok('se-crash',false,e.message);}await br.close();}
 // App 沒買：鎖住的完整版車款只預覽，不跳解鎖頁；按「看解鎖內容」才開
 if(PART.includes('lock')){const {br,pg,errs}=await open(390,844,1,{init:init('yaris','window.__APP=1;window.__IAP_FORCE=1;')});try{
  const r=await pg.evaluate(new Function('return (async()=>{'+RAF+`const D=window.__dojo,E=window.__ev,o={};const S=E('S161');E('openMenu')();await raf();
   E('gameCarPickOpen')();await raf();const el=document.getElementById('gmCarPick'),H=el.querySelector('.s161-hero');
   o.locked=D.c13Locked('ryusei');const L=E('s161List')();o.last=L.slice(-3);
   E('gameSelectCar')('alphard');await raf();
   // 一路按 › 直到看到流星
   let n=0;while(S.view!=='ryusei'&&n++<30){H.querySelector('.s161-next').click();await raf();}
   o.view=S.view;o.car=E('settings.car');o.open=!el.hidden;o.badge=E('gameTxt')(H.querySelector('.s161-badge'));o.unlock=!H.querySelector('.s161-unlock').hidden;
   o.sheet0=!!document.getElementById('iapSheet')&&!document.getElementById('iapSheet').hidden;H.querySelector('.s161-unlock').click();await raf();const sh=document.getElementById('iapSheet');o.after={car:E('settings.car'),pickOpen:!el.hidden,sheet:!!sh&&!sh.hidden};
   return o;})()`));
  ok('lock-preview',!r.sheet0&&r.locked&&r.view==='ryusei'&&r.car!=='ryusei'&&r.open&&/完整版/.test(r.badge)&&r.unlock,r);
  ok('lock-unlock-btn',r.after.car!=='ryusei'&&r.after.sheet,r.after);   // 解鎖頁照原本邏輯（流星：解鎖頁蓋在選車視窗上；露營車：先關選車視窗）
  ok('lock-no-err',!errs.length,errs.slice(0,3));
 }catch(e){ok('lock-crash',false,e.message);}await br.close();}
 // 英文：大預覽沒有中文
 if(PART.includes('en')){const {br,pg,errs}=await open(390,844,1,{init:init('yaris',"window.__LANG='en';")});try{
  const r=await pg.evaluate(new Function('return (async()=>{'+RAF+`const E=window.__ev,o={};E('openMenu')();await raf();E('gameCarPickOpen')();await raf();await sleep(300);
   const el=document.getElementById('gmCarPick'),H=el.querySelector('.s161-hero');const han=/[\\u3400-\\u9fff]/;const bad=[];
   // 新車色盤（[1.6.1-NCB] 合併後才有）：沒選中的車預覽用自己色盤裡的顏色；選中的車＝settings.carColor
   const NB=window.__dojo.ncb161,GC=E('GCARS');o.col={};if(NB)for(const k in NB.PAL)if(GC[k]){const c=E('s161Col')(k);o.col[k]=[c,NB.PAL[k].includes(c)];}
   o.cars=E('GCAR_ORDER').filter(k=>GC[k]);o.noTag=o.cars.filter(k=>!E('S161_TAG')[k]);o.selCol=[];
   for(const k of o.cars){E('gameSelectCar')(k);await raf();await sleep(120);if(E('settings.car')===k&&E('s161Col')(k)!==E('settings.carColor'))o.selCol.push(k);const t=H.innerText;if(han.test(t))bad.push(k+':'+t.replace(/\\s+/g,' ').slice(0,160));
    for(const b of H.querySelectorAll('[aria-label]'))if(han.test(b.getAttribute('aria-label')))bad.push(k+':aria:'+b.getAttribute('aria-label'));}
   const g=el.querySelector('.gm-cgrid');o.stripHan=[...g.querySelectorAll('.gm-car:not([hidden]) b')].filter(b=>han.test(b.textContent)).length;
   o.on=E('I18N.on');o.bad=bad;o.over=[...H.querySelectorAll('*')].filter(e=>e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).overflow!=='hidden'&&e.clientWidth>0&&!e.classList.contains('s161-bar')).map(e=>e.className).slice(0,5);
   return o;})()`));
  ok('en-on',r.on,null);ok('en-all-cars',r.cars.length>=17&&!r.noTag.length,{n:r.cars.length,noTag:r.noTag});
  ok('en-car-color',!r.selCol.length&&Object.values(r.col).every(x=>x[1]),{col:r.col,selCol:r.selCol});ok('en-no-han',!r.bad.length&&!r.stripHan,r);ok('en-no-overflow',!r.over.length,r.over);ok('en-no-err',!errs.length,errs.slice(0,3));
 }catch(e){ok('en-crash',false,e.message);}await br.close();}
 const f=res.filter(x=>!x[1]).length;console.log('SUMMARY '+(res.length-f)+'/'+res.length+(f?' FAIL='+f:''));
})();
