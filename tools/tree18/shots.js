// [1.8-TREE] 改前／改後同一個位置、同一個時間各拍一張（引擎實拍）。用法：tools/tree18/run.sh tools/tree18/shots.js <off|on> <關卡:里程[:時速[:秒數[:ck]]],…> [寬x高]　輸出 tools/work/tree18/raw/<關卡>_<里程>_<a|b>.png（a＝改前）
const {open,frames}=require('../hq/lib');const fs=require('fs'),path=require('path'),env=require('../lib/env');
const HQV=process.argv[2]||'on',LIST=process.argv[3].split(',').map(x=>{const[k,s,u,t,ck]=x.split(':');return{k,s:+s,u:+(u||24),t:+(t||1),ck:!!ck};}),SZ=(process.argv[4]||'360x640').split('x').map(Number);
const OUT=path.join(env.WORK,'tree18','raw');fs.mkdirSync(OUT,{recursive:true});
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:HQV,car:'yaris',region:'tw'});
(async()=>{const {br,pg,errs}=await open(SZ[0],SZ[1],+(process.env.DPR||3),{init:`localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.lang','zh');localStorage.setItem('snowdojo.lpTip','1');localStorage.setItem('snowdojo.tabhint','1');`});
 try{await pg.evaluate(q=>{const E=window.__ev;E('hqSetLevel')(q);E('QL.sample=function(){}');window.__dojo.manual=true;},HQV);
  for(const S of LIST)for(const ab of['a','b']){const r=await pg.evaluate(async([S,on])=>{const D=window.__dojo,E=window.__ev;E('WD18.on='+on);E('visSetView')(false);if(E('world'))E('disposeWorld()');const i=D.LEVELS.findIndex(l=>l.key===S.k),lv=D.LEVELS[i];if(lv.endless&&!lv._rg){lv._rg=lv.regen;lv.regen=function(){return lv._rg.call(lv,4242);};}D.startLevel(i);
    for(let n=0;n<10;n++)D.runFrame(1/60,D.coachPolicy());D.teleport(S.s,S.u/3.6);const st=D.LEVELS[i]._st;if(st)for(const q of['stopT','stopCnt'])st[q]=0;for(let n=0;n<S.t*60;n++)D.runFrame(1/60,D.coachPolicy());if(S.ck)E('visSetView')(true);
    E('cam.init=false');for(let q=0;q<3;q++){await new Promise(r=>setTimeout(r,120));D.runFrame(1/60,D.coachPolicy());}
    await new Promise(r=>{let n=0;const f=()=>{if(++n>=14)r();else requestAnimationFrame(f);};requestAnimationFrame(f);});let s2=document.getElementById('__h');if(!s2){s2=document.createElement('style');s2.id='__h';document.head.appendChild(s2);}s2.textContent='#count{display:none!important}';
    return{s:+E('sim.s').toFixed(1),d:+E('sim.d').toFixed(2),st:D.state(),err:E('WD18.err'),n:E('WD18.st.n'),tri:E('VIS.info&&VIS.info.triangles'),calls:E('VIS.info&&VIS.info.calls')};},[S,ab==='b']);
   await pg.waitForTimeout(500);await frames(pg,3);await pg.screenshot({path:path.join(OUT,`${S.k}_${S.s}_${ab}.png`),timeout:240000});console.log(S.k,S.s,ab,JSON.stringify(r));}
 }catch(e){console.log('例外',String(e).slice(0,700));}finally{if(errs.length)console.log('errs',JSON.stringify(errs.slice(0,6)));await br.close();}})();
