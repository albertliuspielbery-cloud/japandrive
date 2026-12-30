// [1.9-TIPS] 給使用者看的圖：車內的時速條 顯示／隱藏／儀表被擋住的車、「⋯」、設定頁。用法：OUT=資料夾 node tools/tips19/shot2.js
const {open}=require('../hq/lib');const OUT=process.env.OUT||'.';
(async()=>{const {br,pg,errs}=await open(874,402,2,{init:`localStorage.setItem('snowdojo.settings',${JSON.stringify(JSON.stringify({agreed:'2026-10-21.1',holdPref:'landscape',season:'other',tires:'summer',quality:'high',hq:'on',car:'forester',region:'tw'}))});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');localStorage.setItem('snowdojo.lpHint','1');localStorage.setItem('snowdojo.view','in');localStorage.setItem('snowdojo.lang','zh');`});
 try{await pg.evaluate(()=>{const D=window.__dojo,E=window.__ev;D.manual=true;try{E('QL.sample=function(){}');}catch(e){}window.__r=()=>E('updateCarVisual(1/30,performance.now());if(TR.on)trafficVisual(1/30);updateCamera(1/30,false);updateHud(performance.now());renderer.render(scene,camera)');
   window.__car=c=>{E('settings').car=c;D.startLevel(D.LEVELS.findIndex(l=>l.key==='aso'));for(let i=0;i<8;i++)D.runFrame(1/60,D.coachPolicy());D.teleport(880,40/3.6);for(let i=0;i<40;i++)D.runFrame(1/60,D.coachPolicy());for(let i=0;i<4;i++)window.__r();};window.__car('forester');});
  const shot=async n=>{await pg.waitForTimeout(3800);await pg.evaluate(()=>{for(let i=0;i<2;i++)window.__r();});await pg.screenshot({path:OUT+'/c_'+n+'.png'});};
  await pg.evaluate(()=>window.__ev('cabSet')('on'));await shot(1);await pg.evaluate(()=>window.__ev('cabSet')('off'));await shot(2);
  await pg.evaluate(()=>{window.__ev('gameM9More')(true);document.getElementById('m9more').style.overflow='hidden';});await shot(3);await pg.evaluate(()=>{window.__ev('gameM9More')(false);window.__car('hiace');});await shot(4);
  await pg.evaluate(()=>window.__dojo.gameSettingsOpen('view'));await pg.waitForTimeout(700);await pg.screenshot({path:OUT+'/c_5.png'});console.log('errs',errs.slice(0,3));
 }catch(e){console.log('例外',String(e).slice(0,400));}await br.close();})();
