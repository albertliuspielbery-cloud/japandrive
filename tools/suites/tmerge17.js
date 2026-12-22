// [1.7-MERGE]／[1.7-KEYS] 整合檢查。用法（App 打包，先 python3 app/mkapp.py）：flock /home/claude/wk/chromium.lock node tools/suites/tmerge17.js；ONLY=keys,reset,next,desk,group,hit,leave（HQ=on 用高畫質跑 leave）
//   keys：舊存檔鍵 jdojo.* 一次性搬到 snowdojo.*（不蓋新鍵、只搬一次、各段落讀得到）；備份還原（清掉 localStorage → 從備份檔還原）後 1.6／1.7 成績都在
//   reset：設定頁「清除練習紀錄」：1.6／1.7 的成績、章、成就都清掉（存檔、記憶體、大補帖卡片、備份檔），重開不會跑回來；購買狀態、地區、語言、玩法難度還在
//   next：還沒買完整版時「下一關」（首頁、結果頁）永遠不是鎖住的關；免費的都練完不說「全部完成」；買了照原本
//   desk：租車櫃台題 11 個所在地 × 中英：答案含該地駕照、收費說明對、非台灣沒有「台灣／Taiwan」、英文沒有中文
//   group：情境玩法 4 關的順序、對照表各出現一次、38 項（31 個開車關卡＋3 個練習＋4 套題庫含危險預知）；既有英文沒被蓋掉
//   hit：撞到行人（市區、通學路）坐下、撞到自行車側倒：CRASH 不再轉他們、沒有 NaN、重來還原
//   leave：每個 1.7 關卡開 1.5 秒 → 重播清單（不重複、都在場景裡）→ 暫停（1.7 的浮層都收起來）→ 繼續 → 「回到路上」→ 回選單（浮層都收掉）→ 開市區關（不留別關的東西、開得動）；中英文；各段落的錯誤計數都是 0
const {open,frames}=require('../hq/lib');const ONLY=(process.env.ONLY||'keys,reset,next,desk,group,hit,leave').split(','),want=k=>ONLY.includes(k);
const res=[];const ok=(id,c,info)=>{res.push([id,!!c]);console.log((c?'PASS':'FAIL').padEnd(5),id.padEnd(34),info==null?'':JSON.stringify(info).slice(0,1100));};
const SET=x=>JSON.stringify(Object.assign({agreed:'2026-10-21.1',holdPref:'portrait',season:'other',tires:'summer',quality:'high',hq:'off',car:'yaris',region:'tw'},x||{}));
const seed=(lang,set,ls)=>`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');const o=${JSON.stringify(Object.assign({'snowdojo.settings':SET(set),'snowdojo.tut':'1','snowdojo.lang':lang||'zh','snowdojo.tabhint':'1'},ls||{}))};for(const k in o)localStorage.setItem(k,o[k]);}`;
const FS=`window.__APP=1;window.__IAP_TEST_UNLOCK=1;{const G=()=>{try{return JSON.parse(sessionStorage.getItem('__fs')||'{}')}catch(e){return{}}};window.Capacitor={Plugins:{Filesystem:{writeFile:o=>{const s=G();s[o.path]=o.data;sessionStorage.setItem('__fs',JSON.stringify(s));return Promise.resolve({uri:'x'});},readFile:o=>{const s=G();return o.path in s?Promise.resolve({data:s[o.path]}):Promise.reject(new Error('File does not exist'));}}}};}`;
const OLD={'jdojo.svc16':'{"fuel":"A","park":"B"}','jdojo.rent17':'{"stamps":["2026-12-20"],"best":1650,"eggs":1}','jdojo.ferry17':'{"best":{"hok":"A","kyu":"B"},"line":"kyu","ach":1}','jdojo.nav17lv':'ja','jdojo.ex17mode':'miss','jdojo.ach17':'["nav","calm"]'};
const GET=`(()=>{const E=window.__ev,o={ls:{}};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(/^(jdojo\\.|snowdojo\\.(svc16|rent17|ferry17|nav17lv|ex17mode|ach17|mig17|sch17|kyt17))/.test(k))o.ls[k]=localStorage.getItem(k);}
 o.svc=E('SVC.best');o.rent=E('R17.store');o.ferry=E('FY.store');o.nav=E('NV.lvl');o.ex=E('EX.mode');return o;})()`;
const good=r=>r.svc.fuel==='A'&&r.svc.park==='B'&&r.rent.stamps.length===1&&r.rent.best===1650&&r.ferry.best.hok==='A'&&r.ferry.best.kyu==='B'&&r.nav==='ja'&&r.ex==='miss'&&r.ls['snowdojo.ach17']==='["nav","calm"]';
const HAN=/[\u3400-\u9fff]/;const errs=[];const wait=pg=>pg.waitForFunction(()=>window.__dojo&&window.__ev&&window.__bootOK,null,{timeout:300000});
(async()=>{
 if(want('keys')){const P=await open(390,844,1,{init:FS+seed('zh',{},Object.assign({'snowdojo.ex17mode':'normal'},OLD))});const pg=P.pg;await pg.waitForTimeout(1500);
  let r=await pg.evaluate(GET);ok('keys-migrated',r.ls['snowdojo.svc16']===OLD['jdojo.svc16']&&r.ls['snowdojo.rent17']&&r.ls['snowdojo.ferry17']&&r.ls['snowdojo.nav17lv']==='ja'&&r.ls['snowdojo.mig17']==='1'&&r.ls['jdojo.svc16'],r.ls);
  ok('keys-not-overwritten',r.ls['snowdojo.ex17mode']==='normal'&&r.ex==='normal',{ex:r.ex});
  await pg.evaluate(()=>localStorage.setItem('snowdojo.ex17mode','miss'));await pg.waitForTimeout(900);
  // 只搬一次：清掉新鍵再開，舊鍵不會又跑回來（之後放回去測還原）
  const keep=await pg.evaluate(()=>{const v=localStorage.getItem('snowdojo.nav17lv');localStorage.removeItem('snowdojo.nav17lv');return v;});await pg.reload({timeout:300000});await wait(pg);await pg.waitForTimeout(800);
  r=await pg.evaluate(GET);ok('keys-once',!r.ls['snowdojo.nav17lv']&&r.nav!=='ja',{nav:r.nav});
  await pg.evaluate(v=>{localStorage.setItem('snowdojo.nav17lv',v);localStorage.setItem('snowdojo.sch17ach','1');localStorage.setItem('snowdojo.kyt17','{"best":{"day":90}}');},keep);await pg.waitForTimeout(1200);
  const bk=await pg.evaluate(()=>Object.keys(JSON.parse(JSON.parse(sessionStorage.getItem('__fs'))['snowdojo_save.json']).keys));ok('backup-has-all',['svc16','rent17','ferry17','nav17lv','ex17mode','ach17','sch17ach','kyt17'].every(k=>bk.includes('snowdojo.'+k)),bk);
  await pg.evaluate(()=>{localStorage.clear();sessionStorage.removeItem('snowdojo.restored');});await pg.reload({timeout:300000});await pg.waitForFunction(()=>sessionStorage.getItem('snowdojo.restored')==='1',null,{timeout:120000}).catch(()=>{});await pg.waitForTimeout(2500);await wait(pg);await pg.waitForTimeout(1000);
  r=await pg.evaluate(GET);ok('restore-results-back',good(r)&&r.ls['snowdojo.sch17ach']==='1'&&/90/.test(r.ls['snowdojo.kyt17']||'')&&!r.ls['jdojo.svc16'],r);errs.push(...P.errs.filter(e=>!/ERR_FAILED|net::/.test(e)));await P.br.close();
  // 全新安裝：沒有舊鍵就什麼都不寫（不會蓋掉還沒讀到的備份）
  const Q=await open(390,844,1,{init:FS+seed('zh')});r=await Q.pg.evaluate(GET);ok('fresh-no-flag',!r.ls['snowdojo.mig17'],r.ls);await Q.br.close();}
 if(want('reset')){const BUY='{"owned":true,"at":"2026-12-01T00:00:00.000Z","via":"buy"}';const P=await open(390,844,1,{init:FS.replace('window.__IAP_TEST_UNLOCK=1;','window.__IAP_FORCE=1;')+seed('en',{region:'hk'},Object.assign({'snowdojo.iap':BUY,'snowdojo.best':'{"rules":"A","park":"B"}','snowdojo.sch17ach':'1','snowdojo.kyt17':'{"best":{"day":90},"streak":{"last":"2026-12-22","n":3}}','snowdojo.kyt17live':'on','snowdojo.rest16':'4'},OLD))});const pg=P.pg;await pg.waitForTimeout(1500);
  const ST=()=>{const E=window.__ev,g=k=>localStorage.getItem('snowdojo.'+k),j=k=>{try{return JSON.parse(g(k)||'null');}catch(e){return g(k);}};window.__dojo.gameBookOpen();const best=[...document.querySelectorAll('#gmBook .svc-best')].map(e=>e.textContent).filter(Boolean);const b=document.getElementById('gmBook');b.hidden=true;window.__dojo.openMenu();
    return{owned:E('IAP.owned'),iap:g('iap'),region:j('settings').region,lang:g('lang'),nav:g('nav17lv'),ex:g('ex17mode'),live:g('kyt17live'),best:E('Object.keys(best).filter(k=>k!=="__rec")'),svc:E('SVC.best'),svcUi:best,rent:E('R17.store'),ferry:E('FY.store'),kyt:E('kytRec()').best,streak:E('kytRec()').streak.n,ach:[g('sch17ach'),g('ach17'),g('rest16')],old:Object.keys(localStorage).filter(k=>/^jdojo\.(svc16|rent17|ferry17|ach17)/.test(k)),locked:E("iapLocked('rent17')")};};
  const a=await pg.evaluate(ST);await pg.evaluate(async()=>{const w=t=>new Promise(r=>setTimeout(r,t));window.__ev('gameMenuTab')('settings');await w(200);document.querySelector('.u26-danger').click();await w(100);document.querySelector('.u26-cfyes').click();await w(200);});await pg.waitForTimeout(1200);const b=await pg.evaluate(ST);
  const bk=await pg.evaluate(()=>JSON.parse(JSON.parse(sessionStorage.getItem('__fs'))['snowdojo_save.json']).keys);await pg.reload({timeout:300000});await wait(pg);await pg.waitForTimeout(1200);const c=await pg.evaluate(ST);
  const had=a.owned&&a.svc.fuel==='A'&&a.rent.stamps.length===1&&a.ferry.best.hok==='A'&&a.streak===3&&a.ach.every(Boolean);ok('reset-had-records',had,a);
  const clean=x=>!x.best.length&&!Object.keys(x.svc).length&&!x.svcUi.some(t=>/[ABC]/.test(t))&&!x.rent.stamps.length&&!x.rent.best&&!Object.keys(x.ferry.best).length&&!x.ferry.ach&&!Object.keys(x.kyt).length&&!x.streak&&!x.ach.some(Boolean)&&!x.old.length;
  const kept=x=>x.owned===true&&x.iap===BUY&&!x.locked&&x.region==='hk'&&x.lang==='en'&&x.nav==='ja'&&x.ex==='miss'&&x.live==='on'&&x.ferry.line==='kyu';
  ok('reset-clears-new-records',clean(b),b);ok('reset-keeps-purchase-region-lang',kept(b),b);ok('reset-after-reopen',clean(c)&&kept(c),c);
  ok('reset-backup-too',!bk['snowdojo.rent17']&&!bk['snowdojo.svc16']&&!bk['snowdojo.kyt17']&&!bk['snowdojo.ach17']&&bk['snowdojo.iap']===BUY,Object.keys(bk));errs.push(...P.errs.filter(e=>!/ERR_FAILED|net::/.test(e)));await P.br.close();}
 if(want('next')||want('group')){const P=await open(390,844,1,{init:'window.__APP=1;window.__IAP_FORCE=1;'+seed('zh')});const pg=P.pg;await pg.waitForTimeout(600);
  if(want('group')){const g=await pg.evaluate(()=>{const E=window.__ev,D=window.__dojo;return{n:D.LEVELS.length,play:E('gameSeq()').play17,basic:E('gameSeq()').basic,quiz:E('gameSeq()').quiz,rows:E('iapRows()').map(r=>r.slice(0,4)),free:D.LEVELS.filter(l=>!E('iapPaid')(l.key)).map(l=>l.key),dup:D.LEVELS.map(l=>l.key).filter((k,i,a)=>a.indexOf(k)!==i)};});
   ok('group-order',g.play.join()==='jnav17,rent17,ferry17,icmiss17'&&!g.basic.includes('rent17')&&g.basic.includes('school17')&&g.quiz.includes('kyt17'),{play:g.play,basic:g.basic,quiz:g.quiz});
   ok('group-38-entries',g.n===38&&!g.dup.length,{n:g.n,dup:g.dup});const R=g.rows.filter(r=>/情境玩法|渡輪|租車/.test(r[0]));ok('compare-rows-once',R.length===1&&R[0][1]===1&&R[0][2]===4&&!/1\.7/.test(R[0][0]),g.rows);
   const en=await pg.evaluate(()=>{const I=window.__ev('I18N_EN');return Object.fromEntries(['繼續','左轉','右轉','前方','平均時速','窄路會車','看結果','下一題','{0} 分','{0} 分鐘','危險預知','放大','停好'].map(k=>[k,I[k]]));});
   ok('i18n-kept',en['繼續']==='Resume'&&en['左轉']==='Left turn'&&en['右轉']==='Right turn'&&en['前方']==='Ahead:'&&[undefined,'{0} pts'].includes(en['{0} 分'])&&en['{0} 分鐘']==='{0} min'&&en['危險預知']==='Hazard prediction',en);}
  if(want('next')){const r=await pg.evaluate(async()=>{const E=window.__ev,D=window.__dojo,w=t=>new Promise(r=>setTimeout(r,t)),lock=k=>E('iapLocked')(k),out={home:[],bad:[],resBad:[],res:{}};const B=D.best();D.manual=true;
    for(const sea of['winter','other']){E('settings').season=sea;for(const k of Object.keys(B))if(k!=='__rec')delete B[k];D.GDONE.clear();
     for(let i=0;i<60;i++){const n=E('g19Next()');if(!n)break;const k=n.lv?n.lv.key:'warm';out.home.push(sea[0]+':'+k);if(lock(k))out.bad.push(k);if(!n.lv)break;B[k]='A';}
     D.openMenu();await w(80);out['done_'+sea]=[...document.querySelectorAll('#gmHome .g19-next small,#gmHome .g19-next .u22-kick')].map(e=>e.textContent);}
    // 結果頁：每個免費關拿 A → 下一關不能是鎖住的
    for(const k of Object.keys(B))if(k!=='__rec')delete B[k];D.GDONE.clear();const nb=document.getElementById('rsNext');
    for(const l of D.LEVELS.filter(l=>!lock(l.key)&&!l.kyt17)){D.levelIdxSet?0:0;E('levelIdx='+D.LEVELS.indexOf(l));E("state='run'");E('L=LEVELS[levelIdx]');E('finish')({grade:'A',title:'t',stats:[],lines:['a','b']});await w(60);const nk=nb.hidden?null:nb.dataset.next;out.res[l.key]=nk;if(nk&&lock(nk)||nb.querySelector('.iap-lk'))out.resBad.push(l.key+'>'+nk);}
    out.todo=document.getElementById('rsTodo').textContent;
    // 沒過：先跳過這關 → 免費的
    E("levelIdx=LEVELS.findIndex(l=>l.key==='start');state='run';L=LEVELS[levelIdx]");E('finish')({grade:'X',title:'t',stats:[],lines:['a','b']});await w(60);out.x=[nb.hidden,nb.dataset.next,nb.textContent];
    // 買了：照原本（起步的下一關是 ABS）
    D.iapGrant?D.iapGrant('test',true):E("iapGrant('test',true)");for(const k of Object.keys(B))if(k!=='__rec')delete B[k];E("levelIdx=LEVELS.findIndex(l=>l.key==='start');state='run';L=LEVELS[levelIdx]");E('finish')({grade:'A',title:'t',stats:[],lines:['a','b']});await w(60);out.own=nb.dataset.next;D.openMenu();return out;});
   ok('next-home-never-locked',r.home.length>10&&!r.bad.length,{bad:r.bad,home:r.home.join(' ')});ok('next-result-never-locked',!r.resBad.length&&Object.keys(r.res).length>8,{bad:r.resBad,res:r.res});
   ok('next-free-done-text',r.done_winter.some(t=>/免費的關卡都練完了/.test(t))&&![...r.done_winter,...r.done_other].some(t=>/^全部完成/.test(t)),{w:r.done_winter,o:r.done_other,todo:r.todo});
   ok('next-skip-free',r.x[0]||!!r.x[1]&&/先跳過/.test(r.x[2]),r.x);ok('next-owned-same',r.own==='abs',r.own);}
  errs.push(...P.errs.filter(e=>!/ERR_FAILED|net::/.test(e)));await P.br.close();}
 if(want('desk'))for(const lang of['zh','en']){const P=await open(390,844,1,{init:seed(lang)});const pg=P.pg;await pg.waitForTimeout(500);
  const r=await pg.evaluate(async lang=>{const D=window.__dojo,E=window.__ev,V=D.r17,G=D.region17,w=t=>new Promise(r=>setTimeout(r,t)),out={};D.manual=true;
   const txt=()=>{const e=document.getElementById('r17Sheet').cloneNode(true);e.querySelectorAll('[data-noi18n]').forEach(n=>n.remove());document.body.appendChild(e);const t=e.innerText;e.remove();return t;};
   for(const id of G.IDS){G.apply(id,false);E('openBrief')(V.idx());V.r17Begin('full');await w(60);const o={q0:[...document.querySelectorAll('#r17Sheet .svc-opt')].map(b=>b.innerText),all:[txt()]};
    for(const i of[1,2]){V.r17DeskPick(i);await w(20);o['w'+i]=document.getElementById('r17X').innerText;o.all.push(txt());}o.ok0=V.r17DeskPick(0);await w(20);o.a0=document.getElementById('r17X').innerText;o.all.push(txt());V.r17DeskNext();await w(30);
    o.q1=[...document.querySelectorAll('#r17Sheet .svc-opt')].map(b=>b.innerText);for(const i of[1,2]){V.r17DeskPick(i);await w(20);o['e'+i]=document.getElementById('r17X').innerText;o.all.push(txt());}o.ok1=V.r17DeskPick(0);await w(20);o.all.push(txt());
    const R=G.REGION17[id];o.z=lang==='zh'?R.z:R.a;o.doc=id==='tw'?null:E('r17Doc')(R)[0][lang==='zh'?0:1];o.toll=E('r17Toll')(R)[lang==='zh'?0:1];o.all=o.all.join('\n');E('r17Cancel')();out[id]=o;}
   G.apply('tw',false);return out;},lang);
  const bad=[];for(const id in r){const o=r[id],n=s=>s.replace(/\s+/g,' ').toLowerCase();if(!o.ok0||!o.ok1)bad.push(id+':答案不是第 1 個');
   if(id==='tw'){if(!(lang==='zh'?/日文譯本/:/translation/i).test(o.q0[0])||!(/eTag/).test(o.q1[2]))bad.push('tw 原句變了');}
   else{if(!n(o.doc).startsWith(n(o.q0[0])))bad.push(id+':選項≠REGION「'+o.q0[0]+'」');if(!n(o.w1+o.w2).includes(n(o.doc).slice(0,60)))bad.push(id+':說明不是 REGION 的');if(!n(o.e2).includes(n(o.toll).slice(0,24)))bad.push(id+':收費比較「'+o.e2+'」');
    if(!['jp','xx'].includes(id)&&!o.q0[0].includes(o.z))bad.push(id+':沒有地名');if(/台灣|Taiwan|eTag/.test(o.all))bad.push(id+':還有台灣「'+(o.all.match(/.{0,14}(台灣|Taiwan|eTag).{0,14}/)||[])[0]+'」');if(new Set(o.q0).size!==3||new Set(o.q1).size!==3)bad.push(id+':選項重複');}
   if(lang==='en'&&HAN.test(o.all))bad.push(id+':英文有中文「'+(o.all.match(/.{0,10}[\u3400-\u9fff]+.{0,10}/)||[])[0]+'」');}
  ok('desk-regions-'+lang,Object.keys(r).length===11&&!bad.length,bad.length?bad:Object.fromEntries(Object.entries(r).map(([k,o])=>[k,o.q0[0]])));if(lang==='zh')console.log('收費說明',JSON.stringify(Object.fromEntries(Object.entries(r).map(([k,o])=>[k,o.e2.replace(/\n/g,' ')]))).slice(0,1500));
  errs.push(...P.errs.filter(e=>!/ERR_FAILED|net::/.test(e)));await P.br.close();}
 if(want('hit')){const P=await open(390,844,1,{init:seed('zh')});const pg=P.pg;await pg.waitForTimeout(500);
  const LIB=`window.__h=(()=>{const D=window.__dojo,E=window.__ev;const draw=()=>E('updateCarVisual(1/60,performance.now());updateCamera(1/60,false);visFrame();renderer.render(scene,camera)');
   const nan=()=>{let n=0;const T=E('V23C').types;for(const k in T)for(const j of['near','far']){const im=T[k][j];if(!im||!im.count)continue;const A=im.geometry.attributes.iA;if(A)for(let i=0;i<im.count*4;i++)if(!(A.array[i]===A.array[i]))n++;}return n;};
   const after=n=>{for(let i=0;i<n;i++){D.runFrame(1/60,{thr:0,brk:1,steer:0});if(i%6===0)draw();}draw();return{pend:(E('L._st.pend')||{}).reason||null,state:D.state(),dn:E('[...M17.dn]'),down:E('PPL.stat.down'),nan:nan(),fall:E('C161.fall.map(f=>({own:m17Own(f.o)}))'),pf:!!E('PPL.fall'),soft:E('C161.cnt.soft'),banTxt:E("C161.ui.banS?C161.ui.banS.textContent:''")};};
   return{D,E,draw,nan,after,start:k=>{D.manual=true;D.startLevel(D.LEVELS.findIndex(l=>l.key===k));for(let i=0;i<6;i++)D.runFrame(1/60,{thr:0,brk:1,steer:0});draw();}};})();1`;
  await pg.evaluate(LIB);
  const a=await pg.evaluate(()=>{const H=window.__h,E=H.E;H.start('city');E("G19.cur=0");const r=E(`(()=>{const q={i:0,s:sim.s+carCorners()[0]+1.1,d:sim.d,vd:0,on:true,t:0};g19PedPose(q,0);window.__q=q;return !!G19.ped[0];})()`);for(let i=0;i<3;i++)H.draw();E("g19PedPose(__q,0);visFrame()");
   E("sim.u=8;sim.speed=8;__q.s=sim.s+carCorners()[0]-.1;g19PedPose(__q,0);visFrame()");const hit=E('g19PedHit(__q)');const o=H.after(40);o.r=r;o.hit=hit;H.start('city');H.draw();o.reset=[E('M17.dn.size'),E('PPL.downs.length')];return o;});
  ok('hit-ped-city-sits',a.hit&&/行人/.test(a.pend||'')&&a.dn.length===1&&a.down>=1&&!a.nan&&!a.fall.some(f=>f.own)&&a.soft>0&&/行人/.test(a.banTxt)&&!a.reset[0]&&!a.reset[1],a);
  const s=await pg.evaluate(()=>{const H=window.__h,E=H.E;H.start('school17');const id=E(`(()=>{const S=L._st.sch,id=Object.keys(S.P)[0],p=S.P[id];p.v=1;p.dn=0;p.s=sim.s+carCorners()[0]+.05;p.d=sim.d;return id;})()`);E('sim.u=6;sim.speed=6');E("schPedHits(L._st.sch,sim,20)");const o=H.after(40);o.id=id;o.sd=E('SCH.dn.size');return o;});
  ok('hit-ped-school-sits',/小朋友|高齡者|志工/.test(s.pend||'')&&s.sd+s.dn.length>=1&&s.down>=1&&!s.nan&&!s.fall.some(f=>f.own)&&/行人/.test(s.banTxt),s);
  const b=await pg.evaluate(()=>{const H=window.__h,E=H.E,D=H.D;H.start('fuji');const cyc=E('typeof FJ_E')!=='undefined'?1:1;let cy=null;const n=E('L._st.npc').fjc?E('L._st.npc').fjc:E('L._st.npc').find&&E('L._st.npc').find(x=>x.id==='fjc');if(!n)return{none:1};window.__cy=n;
    E("__cy.ph='ride';__cy.hide=0;__cy.s=sim.s+8;__cy.d=sim.d");for(let i=0;i<3;i++){D.runFrame(1/60,{thr:0,brk:0,steer:0});H.draw();}E('__cy.s=sim.s+carCorners()[0]+.6;__cy.d=sim.d;sim.u=7;sim.speed=7');H.draw();for(let i=0;i<20&&!E('L._st.pend');i++){D.runFrame(1/60,{thr:.3,brk:0,steer:0});H.draw();}const pf0=!!E('PPL.fall');const o=H.after(40);o.pf0=pf0;return o;});
  ok('hit-bike-falls-once',b.none!==1&&/自行車|腳踏車/.test(b.pend||'')&&b.pf0&&!b.fall.some(f=>f.own)&&!b.nan&&b.soft>0&&/行人/.test(b.banTxt),b);
  errs.push(...P.errs.filter(e=>!/ERR_FAILED|net::/.test(e)));await P.br.close();}
 if(want('leave'))for(const lang of['zh','en']){const P=await open(390,844,1,{init:seed(lang,{hq:process.env.HQ||'off'})});const pg=P.pg;await pg.waitForTimeout(500);
  await pg.evaluate(()=>{const D=window.__dojo,E=window.__ev,vis=e=>{if(!e||e.hidden)return false;const c=getComputedStyle(e),r=e.getBoundingClientRect();return c.display!=='none'&&c.visibility!=='hidden'&&+c.opacity>.02&&r.width>2&&r.height>2;};
   window.__L={vis:()=>[...document.querySelectorAll('[id^="fk"],[id^="ex"],[id^="nv"],[id^="fy"],[id^="sch"],[id^="kyt"],[id^="r17"],#gmKyt')].filter(e=>e.tagName!=='STYLE'&&e.id!=='r17Ask'&&vis(e)&&!e.closest('#brief,#result,#menu')&&![...e.id].every(c=>c===' ')).map(e=>e.id),
    draw:()=>E('updateCarVisual(1/60,performance.now());updateCamera(1/60,false);if(TR.on)trafficVisual(1/60);renderer.render(scene,camera)'),
    rep:()=>{const a=E('gameRepObjs()'),sc=E('scene'),S=new Set(),o={n:a.length,dup:0,off:0,nul:0};for(const x of a){if(!x){o.nul++;continue;}if(S.has(x))o.dup++;S.add(x);let q=x;while(q.parent)q=q.parent;if(q!==sc)o.off++;}return o;},
    err:()=>{const o={};for(const k of['SCH','KYT','R17','FK','EX','NV','FY','M17','PPL','M161','BIG','CAR161','C161','PHY161','HKV'])try{const v=E(k+'.err');if(v)o[k]=v;}catch(e){}return o;}};});
  const out={},bad=[];for(const k of['school17','rent17','jnav17','icmiss17','ferry17']){const r=await pg.evaluate(async k=>{const D=window.__dojo,E=window.__ev,L=window.__L,w=t=>new Promise(r=>setTimeout(r,t)),o={};D.manual=true;const i=D.LEVELS.findIndex(l=>l.key===k);E('openBrief')(i);await w(120);
     if(k==='rent17')D.r17.r17Begin('ret');else D.startLevel(i);await w(60);o.st0=D.state();const step=n=>{for(let q=0;q<n&&D.state()==='run';q++){let p;try{p=E('coachPolicy()');}catch(e){p={thr:.2,brk:0,steer:0};}D.runFrame(1/60,p);if(q%15===0)L.draw();}L.draw();};
     step(90);o.rep=L.rep();o.s=+D.sim.s.toFixed(1);const run0=L.vis();E('pause()');await w(500);o.st1=D.state();o.pv=L.vis();document.getElementById('psGo').click();await w(500);o.st2=D.state();const run1=L.vis();o.lost=run0.filter(x=>!run1.includes(x));
     try{E('crToRoad()');}catch(e){o.cr=String(e).slice(0,120);}step(60);o.st3=D.state();o.s3=+D.sim.s.toFixed(1);o.fin=[D.sim.x,D.sim.z,D.sim.u].every(Number.isFinite);
     E('openMenu()');await w(500);o.mv=L.vis();const c=D.LEVELS.findIndex(l=>l.key==='city');D.startLevel(c);step(60);o.city=[D.state(),+D.sim.s.toFixed(1)];o.crep=L.rep();o.cv=L.vis();E('openMenu()');await w(60);return o;},k);out[k]=r;
    const b=(c,t)=>{if(!c)bad.push(k+':'+t);};b(r.st0==='run','沒開起來 '+r.st0);b(!r.rep.dup&&!r.rep.off&&!r.rep.nul,'重播清單 '+JSON.stringify(r.rep));b(r.st1==='pause'&&!r.pv.length,'暫停時還看得到 '+r.pv);b(r.st2==='run','繼續後 '+r.st2);b(!r.lost.length,'繼續後不見 '+r.lost);b(!r.cr&&r.fin&&r.st3==='run','回到路上 '+(r.cr||r.st3));
    b(!r.mv.length,'選單還看得到 '+r.mv);b(r.city[0]==='run'&&r.city[1]>3,'市區關 '+r.city);b(!r.crep.dup&&!r.crep.off&&!r.crep.nul,'市區關重播清單 '+JSON.stringify(r.crep));b(!r.cv.length,'市區關還看得到 '+r.cv);}
  // KYT 不是開車關卡：打開、關掉
  const ky=await pg.evaluate(async()=>{const w=t=>new Promise(r=>setTimeout(r,t)),E=window.__ev,L=window.__L;window.__kyt17Open();await w(300);const a=L.vis(),s=E('state');E('kytClose()');await w(400);const b=L.vis(),s2=E('state');E('openMenu()');await w(200);return{a,s,b,s2,c:L.vis(),st:E('state')};});if(!ky.a.length||ky.c.length||ky.st!=='menu')bad.push('kyt17:'+JSON.stringify(ky));
  const er=await pg.evaluate(()=>window.__L.err());ok('leave-clean-'+lang,!bad.length,bad.length?bad:out);ok('block-errors-'+lang,!Object.keys(er).length,er);errs.push(...P.errs.filter(e=>!/ERR_FAILED|net::/.test(e)));await P.br.close();}
 ok('page-errors',!errs.length,errs.slice(0,8));const f=res.filter(r=>!r[1]);console.log('SUMMARY tmerge17 '+(res.length-f.length)+'/'+res.length,f.length?'FAIL '+f.map(x=>x[0]).join(','):'PASS');process.exit(f.length?1:0);})();
