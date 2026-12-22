// [1.7-SCH]／[1.7-KYT] 給使用者核准的實際遊戲畫面（直式、繁中）。用法：flock … node tools/sch17/final.js [off|on] [WxH]（CK=1 車內視角、OUTD=資料夾名、ONLY=school,kyt） → tools/work/sch17/final/*.png
const {open,frames}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const HQV=process.argv[2]||'on',SZ=(process.argv[3]||'390x844').split('x').map(Number),DPR=+(process.env.DPR||2),ONLY=(process.env.ONLY||'school,kyt').split(',');
const OUT=path.join(env.WORK,'sch17',process.env.OUTD||'final'),CK=process.env.CK==='1';fs.mkdirSync(OUT,{recursive:true});
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'other',tires:'summer',quality:'high',hq:HQV,car:'yaris',tod:'day',weather:'clear'});
(async()=>{const {br,pg,errs}=await open(SZ[0],SZ[1],DPR,{init:(CK?'window.__CK=1;':'')+`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.lang','zh');localStorage.setItem('snowdojo.tabhint','1');localStorage.removeItem('snowdojo.sch17ach');localStorage.removeItem('snowdojo.kyt17');}`});
 const shot=async(n,wait)=>{await pg.evaluate(()=>{try{window.__ev('cd=0');if(window.__dojo.state()==='run'){window.__dojo.hud();window.__ev('cam.init=false');}}catch(e){}});await frames(pg,wait||8);await pg.screenshot({path:path.join(OUT,n+'.png'),timeout:300000});console.log('shot',n);};
 const ev=(f,a)=>pg.evaluate(f,a);
 try{await ev(HQV=>{const D=window.__dojo,E=window.__ev;if(E('settings').hq!==HQV)E('hqSetLevel')(HQV);D.manual=true;},HQV);await pg.waitForTimeout(1500);
  if(ONLY.includes('school')){
   // 開始畫面（簡報頁）
   await ev(()=>{const D=window.__dojo;D.sch17.seed(2468);D.openBrief(D.LEVELS.findIndex(l=>l.key==='school17'));});await pg.waitForTimeout(900);await shot('S1_brief_top');
   await ev(()=>{const b=document.getElementById('schBrief');if(b)b.scrollIntoView({block:'start'});});await pg.waitForTimeout(400);await shot('S1_brief_meet');
   await ev(()=>{const D=window.__dojo;D.startLevel(D.LEVELS.findIndex(l=>l.key==='school17'));D.sch17auto=false;window.__ev('cd=0');if(window.__CK)window.__ev('visSetView')(true);
    window.__go=(fn,maxT)=>{let t=0;while(D.state()==='run'&&t<maxT){if(D.sch17.frz())return'frz';if(fn())return'ok';D.runFrame(1/60,D.coachPolicy());t+=1/60;if(Math.floor(t/1.5)!==Math.floor((t-1/60)/1.5))window.__ev('coachUntil=0');}return'to';};});
   const S=()=>'window.__dojo.LEVELS.find(l=>l.key==="school17")._st.sch';
   // 小學生成群（預兆圈）
   await ev(s=>window.__go(()=>{const S=eval(s);return S.hz.h1.om!=null&&window.__dojo.sim.s>S.P.h1k0.s-24;},60),S());await shot('S2_kids');
   // 球滾出來 → 小孩
   await ev(s=>window.__go(()=>{const S=eval(s);return S.hz.h2.om!=null&&S.B.d<1.2;},60),S());await shot('S3_ball');
   // 轉角 カーブミラー
   await ev(s=>window.__go(()=>{const S=eval(s);return S.hz.h3.om!=null&&window.__dojo.sim.s>286;},80),S());await shot('S4_mirror');
   // 學校門口：停在停止線前、導護志工舉旗、小朋友過馬路
   await ev(s=>window.__go(()=>{const S=eval(s);return S.hz.h7.ev!=null&&window.__dojo.sim.speed<.3&&S.P.h7k2.d>-1.0;},120),S());await shot('S5_crossing');
   // 道謝：最後一個小朋友揮手、導護志工鞠躬（真的動作）
   const gs=(k,v)=>ev(([s,k,v])=>window.__go(()=>{const S=eval(s),p=S.P[k];return Math.abs(window.__ev('schGest')(p,window.__ev('stats').t))>v;},60),[S(),k,v]);
   await gs('h7k5',.97);await shot('S5b_wave');await gs('h7g',.97);await shot('S5c_bow');
   // 看標誌小題（第一題，答對後）
   let r=await ev(s=>window.__go(()=>false,90),S());if(r==='frz'){await shot('S6_quiz_q1');await ev(()=>{const D=window.__dojo;D.sch17.answer(0);});await shot('S6_quiz_q1_ans',4);await ev(()=>window.__dojo.sch17.go());}
   // 高齡者
   await ev(s=>window.__go(()=>{const S=eval(s);return S.hz.h8.ev!=null&&S.P.h8e.d>-.8;},120),S());await shot('S7_elder');
   r=await ev(s=>window.__go(()=>false,90),S());if(r==='frz'){await shot('S8_quiz_q2');await ev(()=>{const D=window.__dojo;D.sch17.answer(1);});await shot('S8_quiz_q2_ans',4);await ev(()=>window.__dojo.sch17.go());}
   await ev(s=>{let q;while((q=window.__go(()=>window.__dojo.sim.s>1064,200))==='frz'){const D=window.__dojo;D.sch17.answer(D.sch17.SCH_Q[D.sch17.frz().k].a);D.sch17.go();}},S());await shot('S8b_goal');
   await ev(s=>{let q;while((q=window.__go(()=>false,200))==='frz'){const D=window.__dojo;D.sch17.answer(D.sch17.SCH_Q[D.sch17.frz().k].a);D.sch17.go();}},S());await pg.waitForTimeout(1500);await shot('S9_result_top');
   await ev(()=>{const b=document.getElementById('schRes');if(b)b.scrollIntoView({block:'start'});});await pg.waitForTimeout(400);await shot('S9_result_list');
  }
  // 內部檢查（不給使用者）：撞到人之後的畫面（車停住、人側躺在車外）
  if(ONLY.includes('hit')){for(const [n,ty,dd,ds,dp]of[['kid','kid',0,0,1],['elder','elder',-.6,0,1],['guard','guard',.3,-1,0]]){await ev(([ty,dd,ds,dp])=>{const D=window.__dojo,E=window.__ev;D.sch17.seed(41);const i=D.LEVELS.findIndex(l=>l.key==='school17');D.openBrief(i);D.startLevel(i);E('cd=0');const s=D.LEVELS[i]._st.sch;for(const id in s.P)s.P[id].v=0;s.C.p1.v=s.C.van.v=0;
      Object.assign(s.P.zz0,{v:1,ty,s:70,d:.6+dd,ds,dd:dp});E('placeSim')(55,.6,0,30/3.6);let h=0;for(let k=0;k<400&&h<16&&D.state()==='run';k++){D.runFrame(1/60,{thr:.3,brk:0,steer:0,analog:true,steerAnalog:true});if(D.LEVELS[i]._st.pend)h++;}},[ty,dd,ds,dp]);await shot('X_hit_'+n,12);
     const im=await ev(()=>{const D=window.__dojo;for(let k=0;k<200&&D.state()==='run';k++)D.runFrame(1/60,{thr:0,brk:0,steer:0});return{state:D.state(),box:(document.getElementById('result').innerText||'').slice(0,260)};});console.log(n,JSON.stringify(im));}}
  if(ONLY.includes('kyt')){
   await ev(()=>{const D=window.__dojo;localStorage.setItem('snowdojo.kyt17',JSON.stringify({best:{},cat:{tobi:[5,8],blind:[3,6],turn:[4,5],ped:[9,10],night:[3,4]},streak:{last:'',n:3},miss:[]}));D.openMenu();D.openBrief(D.LEVELS.findIndex(l=>l.key==='kyt17'));});await pg.waitForTimeout(1200);await shot('K1_mode');
   await ev(()=>{const K=window.__dojo.kyt17;K.manual(true);K.KYT.lastMiss=['s5','s1','c1'];K.start('miss');for(let i=0;i<12&&K.KYT.ph==='cd';i++)K.frame(.1);});await shot('K2_countdown',4);
   await ev(()=>{const K=window.__dojo.kyt17;for(let i=0;i<30&&K.KYT.ph==='cd';i++)K.frame(.1);for(let i=0;i<20;i++)K.frame(.1);const Z=K.zones(),cv=window.__ev('renderer').domElement.getBoundingClientRect();if(Z[1])K.tap(cv.left+Z[1].x,cv.top+Z[1].y);K.frame(.05);});await shot('K3_tap',3);
   await ev(()=>{const K=window.__dojo.kyt17;K.reveal();K.frame(.05);});await shot('K4_reveal');
   await ev(()=>{const K=window.__dojo.kyt17;K.next();for(let i=0;i<40&&K.KYT.ph==='cd';i++)K.frame(.1);const Z=K.zones(),cv=window.__ev('renderer').domElement.getBoundingClientRect();for(const z of Z)K.tap(cv.left+z.x,cv.top+z.y);if(K.KYT.ph==='tap')K.reveal();K.next();
    for(let i=0;i<40&&K.KYT.ph==='cd';i++)K.frame(.1);for(let i=0;i<15;i++)K.frame(.1);const Z2=K.zones();if(Z2[0])K.tap(cv.left+Z2[0].x,cv.top+Z2[0].y);if(Z2[2])K.tap(cv.left+Z2[2].x,cv.top+Z2[2].y);K.frame(.05);});await shot('K5_turn_tap',3);
   await ev(()=>{const K=window.__dojo.kyt17;if(K.KYT.ph==='tap')K.reveal();K.frame(.05);});await shot('K6_turn_reveal');
   await ev(()=>{const K=window.__dojo.kyt17;K.next();});await pg.waitForTimeout(800);await shot('K7_result');
  }
 }catch(e){console.log('ERR',e);}
 console.log('errs',JSON.stringify(errs.slice(0,10)));await br.close();})();
