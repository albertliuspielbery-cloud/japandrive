// 第二輪畫質：功能檢查（自動判斷、設定頁、切換立即套用、自動降級、英文字串）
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
   const W=E('HQW');W.run=false;let t=1000;const hw=E('hqWatch');const st0=E('state');for(let k=0;k<16*25;k++){t+=40;hw(t);}const e1=E('hqLevel()');const toast=$('hqToast')&&$('hqToast').textContent;D.manual=true;
   const sA=JSON.parse(localStorage.getItem('snowdojo.hqAuto')).lvl;
   // 高畫質→標準（要重建車子）：開車中先不套用，暫停／回選單後才套用（FIN）
   E('HQL').rec={v:2,lvl:1,ceil:2,why:'test',ms:3,t:1};E('HQL').auto=1;E('hqSetLevel')('auto');const f0=E('hqLevel()'),car0=E('car');D.manual=false;E("state='run'");
   W.run=false;t=100000;for(let k=0;k<16*25;k++){t+=40;hw(t);}const f1={eff:E('hqLevel()'),pend:!!E('HQL.pend'),sameCar:E('car')===car0,carHQ:!!(E('car').userData.hqSnow)};
   E("state='pause'");hw(t+40);const f2={eff:E('hqLevel()'),pend:!!E('HQL.pend'),carHQ:!!(E('car').userData.hqSnow)};E("state='run'");D.manual=true;
   return{btns,old,lab,st,note,qlab,u,u2,o,e0,e1,toast,st0,f0,f1,f2,storedAfter:sA};});
  console.log(lang,JSON.stringify(b));
  if(lang==='zh'){ok(b.btns.join()==='自動,標準,高畫質,極高','四個選項');ok(b.old===0,'舊的兩個設定 UI 已移除');ok(b.lab==='畫質'&&b.qlab==='流暢度','標籤');
   ok(b.u.eff===2&&b.u.sky&&b.u.post&&b.u.saved==='ultra','切極高立即套用（天空、後處理、存檔）');ok(b.u2.street&&b.u2.carHQ&&b.u2.ck,'下一關：街景、車子、車內都是 HQ');
   ok(b.o.eff===0&&!b.o.sky&&!b.o.post&&!b.o.carHQ,'切回標準立即還原');ok(b.e0===2&&b.e1===1&&b.storedAfter===1,'自動降級一級並記住');ok(b.toast==='已自動降低畫質','降級提示');
   ok(b.f0===1&&b.f1.eff===1&&b.f1.pend&&b.f1.sameCar&&b.f1.carHQ,'開車中降到標準：先不重建車子',JSON.stringify(b.f1));ok(b.f2.eff===0&&!b.f2.pend&&!b.f2.carHQ,'暫停後才套用標準',JSON.stringify(b.f2));}
  else{const han=/[㐀-鿿]/;ok(!han.test(b.btns.join()+b.lab+b.note+b.qlab+(b.st||'')+b.u.st+b.u.pend+(b.toast||'')),'英文無中文殘留',b.btns.join(),b.lab,b.qlab,b.st,b.u.st,b.u.pend,b.toast);}
  ok(errs.length===0,lang+' 無 console error',JSON.stringify(errs.slice(0,5)));
 }catch(e){ok(false,'exception',e.message);}finally{await br.close();}}
console.log(fail?'FAILED '+fail:'ALL PASS');})();
