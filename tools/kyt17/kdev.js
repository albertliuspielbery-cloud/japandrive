// [1.7-KYT] 開發用：KYT 流程截圖＋每題判定區檢查。用法：flock … node tools/kyt17/kdev.js [off|on] [all|q1,q2…]
const {open,frames}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const HQV=process.argv[2]||'off',WHICH=process.argv[3]||'flow';
const OUT=path.join(env.WORK,'kyt17','dev');fs.mkdirSync(OUT,{recursive:true});
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'other',tires:'summer',quality:'high',hq:HQV,car:'yaris'});
(async()=>{const W=+(process.env.VW||390),H=+(process.env.VH||844);const {br,pg,errs}=await open(W,H,+(process.env.DPR||1),{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.lang','${process.env.LANG17||'zh'}');localStorage.setItem('snowdojo.tabhint','1');}`});
 const shot=async n=>{await frames(pg,4);await pg.screenshot({path:path.join(OUT,n+'_'+HQV+'.png'),timeout:240000});};
 try{await pg.evaluate(HQV=>{const D=window.__dojo,E=window.__ev;if(E('settings').hq!==HQV)E('hqSetLevel')(HQV);D.manual=true;},HQV);
  const st=await pg.evaluate(()=>{const D=window.__dojo;const i=D.LEVELS.findIndex(l=>l.key==='kyt17');D.openBrief(i);return{state:D.state(),i,mode:!document.getElementById('gmKyt').hidden};});console.log('open',JSON.stringify(st));
  await pg.waitForTimeout(500);await shot('k0_mode');
  // 每題：倒數 → 停格 → 判定區（在畫面裡、不被上下欄擋住）
  const ids=WHICH==='flow'?['s1','s4','c3','r1']:WHICH==='all'?null:WHICH.split(',');
  const info=await pg.evaluate(ids=>{const D=window.__dojo,K=D.kyt17;K.manual(true);K.KYT.lastMiss=ids||K.KQ.map(q=>q.id);K.start('miss');return K.KYT.sess.ids;},ids);console.log('ids',info.join(','));
  for(let qi=0;qi<info.length;qi++){
   const a=await pg.evaluate(()=>{const K=window.__dojo.kyt17;for(let i=0;i<14&&K.KYT.ph==='cd';i++)K.frame(.1);return{ph:K.KYT.ph,tau:K.KYT.tau,id:K.KYT.q.id};});
   if(qi===0)await shot('k1_cd_'+a.id);
   const b=await pg.evaluate(()=>{const K=window.__dojo.kyt17;for(let i=0;i<30&&K.KYT.ph==='cd';i++)K.frame(.1);const cv=window.__ev('renderer').domElement;const Z=K.zones();
     const top=document.querySelector('.kyt-bar').getBoundingClientRect().bottom,foot=document.querySelector('.kyt-foot').getBoundingClientRect().top;return{ph:K.KYT.ph,id:K.KYT.q.id,N:K.KYT.q.hz.length,W:cv.clientWidth,H:cv.clientHeight,top,foot,Z:Z.map(z=>({i:z.i,x:Math.round(z.x),y:Math.round(z.y),r:Math.round(z.r),d:+z.dist.toFixed(1)}))};});
   const bad=b.Z.filter(z=>z.x<10||z.x>b.W-10||z.y<b.top+8||z.y>b.foot-8);console.log('Q',b.id,'N',b.N,'zones',JSON.stringify(b.Z),bad.length?'OFF '+JSON.stringify(bad):'ok','bar',Math.round(b.top),Math.round(b.foot));
   await shot('k2_tap_'+b.id);
   // 點第一個危險＋點一次空白（點錯）
   const c=await pg.evaluate(()=>{const K=window.__dojo.kyt17,Z=K.zones(),cv=window.__ev('renderer').domElement.getBoundingClientRect();const out=[];if(Z[0])out.push(K.tap(cv.left+Z[0].x,cv.top+Z[0].y));out.push(K.tap(cv.left+8,cv.top+cv.height*.5));return{out,score:K.KYT.sess.score,found:Object.keys(K.KYT.found)};});console.log(' taps',JSON.stringify(c));
   await pg.evaluate(()=>{window.__dojo.kyt17.frame(.05);});if(qi===0)await shot('k3_hit_'+b.id);
   await pg.evaluate(()=>{const K=window.__dojo.kyt17;K.reveal();K.frame(.05);});await shot('k4_rev_'+b.id);
   if(qi===0){await pg.evaluate(()=>{const K=window.__dojo.kyt17;K.what();for(let i=0;i<10;i++)K.frame(.1);});await shot('k5_what_'+b.id);await pg.evaluate(()=>{const K=window.__dojo.kyt17;for(let i=0;i<14;i++)K.frame(.1);});}
   await pg.evaluate(()=>{const K=window.__dojo.kyt17;K.next();});}
  await pg.waitForTimeout(400);await shot('k6_result');
  const r=await pg.evaluate(()=>{const K=window.__dojo.kyt17;return{res:K.KYT.res&&{grade:K.KYT.res.grade,score:K.KYT.res.S.score,found:K.KYT.res.S.found,total:K.KYT.res.S.total},rec:K.rec(),err:K.KYT.err,sch:window.__dojo.sch17.SCH.err};});console.log(JSON.stringify(r));
 }catch(e){console.log('ERR',e);}
 console.log('errs',JSON.stringify(errs.slice(0,12)));await br.close();})();
