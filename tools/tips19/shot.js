// [1.9-TIPS] 拍圖：阿蘇橫拿車內（跟使用者 2026-12-30 傳來的畫面同一段），導航卡唸的時候、唸完之後、「⋯」、設定頁。用法：OUT=資料夾 HQ=on node tools/tips19/shot.js
const {open}=require('../hq/lib');const OUT=process.env.OUT||'.',HQ=process.env.HQ||'on';
(async()=>{const {br,pg,errs}=await open(874,402,2,{init:`localStorage.setItem('snowdojo.settings',${JSON.stringify(JSON.stringify({agreed:'2026-10-21.1',holdPref:'landscape',season:'other',tires:'summer',quality:'high',hq:HQ,car:'yaris',region:'tw'}))});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');localStorage.setItem('snowdojo.lang','zh');`});
 try{await pg.evaluate(()=>{const D=window.__dojo,E=window.__ev;D.manual=true;try{E('QL.sample=function(){}');}catch(e){}
   window.__f=(n)=>{for(let i=0;i<n;i++){D.runFrame(1/60,D.coachPolicy());if(i%4===0)E('visLvPose(L._st&&L._st.npc,L)');}};
   window.__r=()=>E('updateCarVisual(1/30,performance.now());if(TR.on)trafficVisual(1/30);updateCamera(1/30,false);updateHud(performance.now());renderer.render(scene,camera)');
   D.startLevel(D.LEVELS.findIndex(l=>l.key==='aso'));window.__f(8);D.teleport(860,34/3.6);E('visSetView')(true);window.__f(120);});
  const shot=async n=>{await pg.evaluate(()=>{for(let i=0;i<3;i++)window.__r();});await pg.waitForTimeout(400);await pg.evaluate(()=>window.__r());await pg.screenshot({path:OUT+'/'+n+'.png'});};
  await pg.evaluate(()=>window.__f(90));await pg.waitForTimeout(1500);await pg.evaluate(()=>{const E=window.__ev,q=E('AS_VOICE')[1];E('fkSub')({jp:q[1],zh:q[2],kw:q[3],sec:40});});await shot('drive_1');
  await pg.evaluate(()=>{const E=window.__ev,q=E('AS_VOICE')[1];E('fkSub')({jp:q[1],zh:q[2],kw:q[3],sec:1});});await pg.waitForTimeout(2500);await pg.evaluate(()=>window.__f(30));await shot('drive_2');
  await pg.evaluate(()=>{window.__ev('gameM9More')(true);document.getElementById('m9more').style.overflow='hidden';/* 無頭瀏覽器合成層的假黑塊，iPhone 沒有 */});await shot('drive_3');console.log('s',await pg.evaluate(()=>window.__dojo.sim.s),'errs',errs.slice(0,3));
 }catch(e){console.log('例外',String(e).slice(0,500));}await br.close();})();
