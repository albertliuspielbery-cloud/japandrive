// 第二輪畫質：功能檢查（自動判斷、設定頁、切換立即套用、自動降級、[1.2-N3] 自動回升、英文字串）
// 用法：flock /home/claude/wk/chromium.lock timeout 900 node tools/hq2/func.js
const {open,frames}=require('../hq/lib');
(async()=>{let fail=0;const ok=(c,...a)=>{console.log(c?'PASS':'FAIL',...a);if(!c)fail++;};
for(const lang of['zh','en']){
 const {br,pg,errs}=await open(430,932,1,{init:`window.__LANG='${lang}';if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'winter'}));localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{
  await pg.waitForFunction(()=>window.__ev('HQL.rec')!=null,null,{timeout:60000}).catch(()=>{});
  const a=await pg.evaluate(()=>{const E=window.__ev;return{hq:E('settings.hq'),eff:E('hqLevel()'),rec:E('HQL.rec'),ceil:E('hqCeil()'),stored:localStorage.getItem('snowdojo.hqAuto')};});
  console.log(lang,'auto',JSON.stringify(a));ok(a.hq==='auto'&&a.eff===0&&a.rec&&a.rec.lvl===0,'預設自動、軟體繪圖判成標準');
  const b=await pg.evaluate(async()=>{const D=window.__dojo,E=window.__ev,$=id=>document.getElementById(id),w=t=>new Promise(r=>setTimeout(r,t));
   E('gameSettingsOpen')('view');await w(400);const row=$('hqRow');const btns=row?[...row.querySelectorAll('button')].map(b=>b.textContent):[];
   const old=document.querySelectorAll('#todPanel [data-set="hq"], #menu .settings [data-set="hq"]').length;
   const lab=row&&row.querySelector('label').textContent,st=$('hqState')&&$('hqState').textContent,note=row&&row.querySelector('p.fine').textContent;
   const qlab=document.querySelector('[data-gkey="quality"] label').textContent;
   // 點「極高」
   row.querySelector('button[data-v="ultra"]').click();await w(100);
   const u={eff:E('hqLevel()'),sky:E('HQ.on'),post:E('HQP.on'),pr0:E('QL.tiers[0].pr'),st:$('hqState').textContent,pend:$('hqPend').textContent,pendH:$('hqPend').hidden,saved:JSON.parse(localStorage.getItem('snowdojo.settings')).hq};
   E('gameSettingsClose')();await w(200);
   D.manual=true;const i=D.LEVELS.findIndex(l=>l.key==='city');D.startLevel(i);for(let n=0;n<120;n++)D.runFrame(1/60,D.coachPolicy());await w(300);
   const R=E('renderer');R.info.reset();await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
   const u2={calls:R.info.render.calls,street:E('HQ_.on'),carHQ:!!(E('car').userData.hqSnow),ck:!!E('HQC.ck')};
   // 切回標準
   E('hqSetLevel')('off');await w(100);const o={eff:E('hqLevel()'),sky:E('HQ.on'),post:E('HQP.on'),pr0:E('QL.tiers[0].pr'),carHQ:!!(E('car').userData.hqSnow)};
   // 自動降級：假裝自動判斷是極高，開車時幀率 25 fps 持續 12 秒
   E('HQL').rec={v:2,lvl:2,ceil:2,why:'test',ms:3,t:1};E('HQL').auto=2;E('hqSetLevel')('auto');const e0=E('hqLevel()');D.manual=false;
   const W=E('HQW');W.run=false;let t=1000;const hw=E('hqWatch');const st0=E('state');for(let k=0;k<16*25;k++){t+=40;hw(t);}const e1=E('hqLevel()');const qb=document.querySelector('.qt-bar.qt-drive');const toast=qb?qb.querySelector('b').textContent:($('hqToast')&&$('hqToast').textContent);D.manual=true;
   const sA=JSON.parse(localStorage.getItem('snowdojo.hqAuto')).lvl;
   // 高畫質→標準（要重建車子）：開車中先不套用，暫停／回選單後才套用（FIN）
   E('HQL').rec={v:2,lvl:1,ceil:2,why:'test',ms:3,t:1};E('HQL').auto=1;E('hqSetLevel')('auto');const f0=E('hqLevel()'),car0=E('car');D.manual=false;E("state='run'");
   W.run=false;t=100000;for(let k=0;k<16*25;k++){t+=40;hw(t);}const f1={eff:E('hqLevel()'),pend:!!E('HQL.pend'),sameCar:E('car')===car0,carHQ:!!(E('car').userData.hqSnow)};
   E("state='pause'");hw(t+40);const f2={eff:E('hqLevel()'),pend:!!E('HQL.pend'),carHQ:!!(E('car').userData.hqSnow)};E("state='run'");D.manual=true;
   return{btns,old,lab,st,note,qlab,u,u2,o,e0,e1,toast,st0,f0,f1,f2,storedAfter:sA};});
  console.log(lang,JSON.stringify(b));
  if(lang==='zh'){ok(b.btns.join()==='自動,標準,高畫質,極高','四個選項');ok(b.old===0,'舊的兩個設定 UI 已移除');ok(b.lab==='畫質'&&b.qlab==='解析度與雪花量','標籤');
   ok(b.u.eff===2&&b.u.sky&&b.u.post&&b.u.saved==='ultra','切極高立即套用（天空、後處理、存檔）');ok(b.u2.street&&b.u2.carHQ&&b.u2.ck,'下一關：街景、車子、車內都是 HQ');
   ok(b.o.eff===0&&!b.o.sky&&!b.o.post&&!b.o.carHQ,'切回標準立即還原');ok(b.e0===2&&b.e1===1&&b.storedAfter===1,'自動降級一級並記住');ok(b.toast==='畫面吃力，已自動調低畫質'||b.toast==='已自動降低畫質','降級提示',b.toast);
   ok(b.f0===1&&b.f1.eff===1&&b.f1.pend&&b.f1.sameCar&&b.f1.carHQ,'開車中降到標準：先不重建車子',JSON.stringify(b.f1));ok(b.f2.eff===0&&!b.f2.pend&&!b.f2.carHQ,'暫停後才套用標準',JSON.stringify(b.f2));}
  else{const han=/[㐀-鿿]/;ok(!han.test(b.btns.join()+b.lab+b.note+b.qlab+(b.st||'')+b.u.st+b.u.pend+(b.toast||'')),'英文無中文殘留',b.btns.join(),b.lab,b.qlab,b.st,b.u.st,b.u.pend,b.toast);}
  // [1.2-N3] 自動畫質回升：只在自動、冷卻＋連續 60 秒順才升、不在開車中套用、最多升到第一次偵測、防反覆
  const U=await pg.evaluate(async()=>{const D=window.__dojo,E=window.__ev,$=id=>document.getElementById(id);const hw=E('hqWatch');let t=5e6;
   const reset=()=>E("Object.assign(HQU,{good:0,drv:0,since:0,ready:false,n:0,upDrv:-1,fail:0,run:false});HQW.run=false;HQL.drop=0;QL.lvl=0;QL.target=1/60;G23P.on=false;settings.fpsCap='auto';settings.lowpower='off';G24P.vsOK=false");
   const drive=(sec,fps)=>{E("state='run'");const dt=1000/fps;for(let k=0,n=Math.round(sec*fps);k<n;k++){t+=dt;hw(t);}};
   const stop=st=>{E("state='"+(st||'pause')+"'");t+=16;hw(t);};
   const rec=o=>{E('HQL').rec=Object.assign({v:2,why:'test',t:1},o);E('HQL').auto=o.lvl;E('hqSetLevel')('auto');reset();};
   const lv=()=>E('hqLevel()');const o={};D.manual=false;
   // 1 極高 → 太慢降到高畫質 → 順 100 秒（冷卻中）不升 → 再 90 秒順：開車中只記下、不套用 → 暫停才升回極高
   rec({lvl:2,lvl0:2,ceil:2,ms:3});o.a0=lv();drive(14,25);o.a1=lv();drive(100,60);o.a2={eff:lv(),ready:E('HQU.ready')};drive(90,60);o.a3={eff:lv(),ready:E('HQU.ready')};
   stop('pause');o.a4={eff:lv(),stored:JSON.parse(localStorage.getItem('snowdojo.hqAuto')).lvl,toast:$('hqToast')&&$('hqToast').textContent};
   // 2 已在上限：再順也不升
   drive(100,60);stop();o.b={eff:lv(),n:E('HQU.n')};
   // 3 升級後很快又變慢 → 算失敗一次、冷卻加倍（240 秒）
   drive(14,25);o.c0={eff:lv(),fail:E('HQU.fail'),upFail:JSON.parse(localStorage.getItem('snowdojo.hqAuto')).upFail};drive(200,60);stop();o.c1=lv();drive(130,60);stop();o.c2={eff:lv(),n:E('HQU.n')};
   // 第二次升級後就到每次開啟的次數上限（2）
   drive(14,25);drive(400,60);stop();o.c3={eff:lv(),n:E('HQU.n'),fail:E('HQU.fail')};
   // 4 標準 → 高畫質（要重建車子）：開車中不換車，暫停才換
   rec({lvl:0,lvl0:1,ceil:2,ms:9});const car0=E('car');drive(200,60);o.d0={eff:lv(),ready:E('HQU.ready'),sameCar:E('car')===car0,carHQ:!!E('car').userData.hqSnow};
   stop('result');o.d1={eff:lv(),carHQ:!!E('car').userData.hqSnow};
   // 5 幀率不夠穩（55 fps 以下）、系統鎖 30 Hz、省電、解析度被降：都不升
   rec({lvl:0,lvl0:1,ceil:2,ms:9});drive(300,50);stop();o.e1=lv();
   rec({lvl:0,lvl0:1,ceil:2,ms:9});E('G23P.on=true');drive(300,60);stop();o.e2=lv();E('G23P.on=false');
   rec({lvl:0,lvl0:1,ceil:2,ms:9});E("settings.fpsCap='30'");drive(300,60);stop();o.e3=lv();E("settings.fpsCap='auto'");
   rec({lvl:0,lvl0:1,ceil:2,ms:9});drive(150,60);E('QL.lvl=2');drive(150,60);stop();o.e4=lv();E('QL.lvl=0');
   // 中間掉一秒就重算
   rec({lvl:0,lvl0:1,ceil:2,ms:9});drive(150,60);drive(1,30);drive(50,60);stop();o.e5=lv();
   // 6 手動選標準／高畫質：不會自動改
   rec({lvl:0,lvl0:2,ceil:2,ms:3});E('hqSetLevel')('off');drive(400,60);stop();o.f={eff:lv(),hq:E('settings.hq')};
   // 7 過熱降級（drop）先還原，自動結果不動；1.1 舊紀錄（沒有 lvl0）用效能測試毫秒數推上限
   rec({lvl:2,lvl0:2,ceil:2,ms:3});E('HQL.drop=1');E('hqRefresh()');o.g0=lv();drive(200,60);stop();o.g1={eff:lv(),drop:E('HQL.drop'),auto:E('HQL.auto')};
   E('HQL').rec={v:2,lvl:1,ceil:2,ms:5,slow:1};o.top=[E('hquTop()')];E('HQL').rec={v:2,lvl:0,ceil:1,ms:5};o.top.push(E('hquTop()'));E('HQL').rec={v:2,lvl:0,ceil:0,ms:null};o.top.push(E('hquTop()'));E('HQL').rec={v:2,lvl:1,ceil:2,ms:10};o.top.push(E('hquTop()'));
   // 8 累計失敗 2 次（存在 hqAuto）→ 之後都不再自動升
   rec({lvl:0,lvl0:2,ceil:2,ms:3,upFail:2});drive(400,60);stop();o.h=lv();
   // 9 效能測試存檔時記下 lvl0
   E('HQL').rec=null;E('hqBenchSave')(1,{c:2,why:'t'},9);o.bench=JSON.parse(localStorage.getItem('snowdojo.hqAuto')).lvl0;
   D.manual=true;E('hqSetLevel')('off');E("state='menu'");return o;});
  console.log(lang,'up',JSON.stringify(U));
  if(lang==='zh'){ok(U.a0===2&&U.a1===1,'回升前：先降一級');ok(U.a2.eff===1&&!U.a2.ready,'冷卻中不升',JSON.stringify(U.a2));ok(U.a3.eff===1&&U.a3.ready,'開車中只記下、不套用',JSON.stringify(U.a3));
   ok(U.a4.eff===2&&U.a4.stored===2&&U.a4.toast==='已自動提高畫質','暫停時升回一級並記住',JSON.stringify(U.a4));ok(U.b.eff===2&&U.b.n===1,'不超過第一次偵測的上限');
   ok(U.c0.eff===1&&U.c0.fail===1&&U.c0.upFail===1,'升級後很快又慢＝失敗一次',JSON.stringify(U.c0));ok(U.c1===1&&U.c2.eff===2,'失敗後冷卻加倍',U.c1,JSON.stringify(U.c2));ok(U.c3.eff===1&&U.c3.n===2,'每次開啟最多升 2 次',JSON.stringify(U.c3));
   ok(U.d0.eff===0&&U.d0.ready&&U.d0.sameCar&&!U.d0.carHQ&&U.d1.eff===1&&U.d1.carHQ,'標準→高畫質：開車中不重建車子，結算時才換',JSON.stringify([U.d0,U.d1]));
   ok(U.e1===0&&U.e2===0&&U.e3===0&&U.e4===0&&U.e5===0,'不夠順／省電／30 fps／解析度降／中途掉幀都不升',JSON.stringify([U.e1,U.e2,U.e3,U.e4,U.e5]));
   ok(U.f.eff===0&&U.f.hq==='off','手動選擇不自動改');ok(U.g0===1&&U.g1.eff===2&&U.g1.drop===0&&U.g1.auto===2,'過熱降級先還原',JSON.stringify(U.g1));
   ok(U.top.join()==='2,1,0,1','舊紀錄推上限',U.top.join());ok(U.h===0,'累計失敗 2 次後不再升');ok(U.bench===1,'效能測試記下 lvl0');}
  else{ok(U.a4.toast&&!/[㐀-鿿]/.test(U.a4.toast),'英文回升提示',U.a4.toast);}
  ok(errs.length===0,lang+' 無 console error',JSON.stringify(errs.slice(0,5)));
 }catch(e){ok(false,'exception',e.message);}finally{await br.close();}}
console.log(fail?'FAILED '+fail:'ALL PASS');})();
