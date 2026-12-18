// [1.6-REST] 休息小任務的遊戲畫面（有 HUD、教練提示）：改後先跑（記下位置到 work/rest16/pos.json），改前（APP_HTML＝改前打包）照同樣位置拍
// 用法：flock /home/claude/wk/chromium.lock node tools/rest16/restshots.js <a|b>   輸出 tools/work/rest16/raw/rs_<a|b>_<場景>.png
const {open,frames}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const TAG=process.argv[2]||'a',OUT=path.join(env.WORK,'rest16','raw'),POS=path.join(env.WORK,'rest16','pos.json');fs.mkdirSync(OUT,{recursive:true});
const SET=season=>JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season,tires:'stud',quality:'high',hq:'off',car:'yaris',tod:'day',weather:'clear'});
const SC=[{id:'sumA',lv:'endless',seed:3434,season:'other'},{id:'sumP',lv:'endless',seed:3434,season:'other'},{id:'winP',lv:'karuizawa',season:'winter'}];
(async()=>{const pos=TAG==='a'?{}:JSON.parse(fs.readFileSync(POS,'utf8'));
 for(const S of SC){const {br,pg,errs}=await open(430,932,1,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET(S.season))});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');localStorage.setItem('snowdojo.lang','zh');localStorage.removeItem('snowdojo.rest16');}`});
  try{await pg.waitForTimeout(1500);
   const r=await pg.evaluate(async([S,P0])=>{const D=window.__dojo,E=window.__ev,c=D.sim,place=E('placeSim'),raf=()=>new Promise(r=>requestAnimationFrame(r));D.manual=true;
    const i=D.LEVELS.findIndex(l=>l.key===S.lv);if(S.seed)E('endlessSeedNext='+S.seed);D.openBrief(i);if(S.seed)E('endlessSeedNext='+S.seed);D.startLevel(i);
    const quiet=()=>{try{for(const t of D.TR.cars){t.active=false;t.obj.visible=false;t.wait=1e9;}}catch(e){}try{E('G23.ev.length=0;g23RmAll()');}catch(e){}};quiet();
    const step=async(n,ctl)=>{for(let k=0;k<n;k++){D.runFrame(1/60,ctl||{thr:0,brk:1,steer:0});if(k%3===0)await raf();}};
    const R=D.rest16&&D.rest16.R16;let P=P0;
    if(R){R.T0e=0;R.T0r=0;const tg=E('SNG').gaps.filter(g=>g.lotD&&!g.noch&&(g.k==='konbini'||g.k==='store')&&g.sd>0)[0];const cm=(tg.c[0]+tg.c[1])/2;place(cm-300,1.5,0,0);await step(150);
     const T=R.run.tgt;P={cm,c0:tg.c[0],sd:T.g.sd,sc:T.st.sc,dc:T.st.dc};}
    const posAt=E('posAt'),T3=window.THREE;let eye,tg;
    if(S.id==='sumA'){place(P.c0-14,1.5,0,0);await step(40);eye=posAt(P.c0-16,-4);eye.y+=11;tg=posAt(P.cm,P.sd*7);if(R)E('coach')('停車場到了：減速開進去','info',30,2);}
    else{place(P.sc,P.sd*P.dc,P.sd*Math.PI/2,0);await step(R?200:120);eye=posAt(P.sc-7,P.sd*(P.dc-12));eye.y+=11;tg=posAt(P.sc,P.sd*P.dc);}
    D.camHook=cm=>{cm.position.set(eye.x,eye.y,eye.z);cm.up.set(0,1,0);cm.lookAt(tg.x,tg.y+.5,tg.z);};
    for(let k=0;k<6;k++)await raf();return{P,coach:E('coachText'),done:R?R.run.done:null,state:D.state()};},[S,pos[S.id]||null]);
   if(TAG==='a')pos[S.id]=r.P;await frames(pg,3);await pg.screenshot({path:path.join(OUT,`rs_${TAG}_${S.id}.png`)});console.log(S.id,JSON.stringify(r));
  }finally{if(errs.length)console.log('errs',JSON.stringify(errs.slice(0,5)));await br.close();}}
 if(TAG==='a')fs.writeFileSync(POS,JSON.stringify(pos));})();
