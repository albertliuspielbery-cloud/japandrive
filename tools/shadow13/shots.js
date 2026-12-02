// [1.3-SHADOW] 改前／改後連拍：札幌、流星車、白天晴天，跟一台前車直行再左右轉，逐幀擷取畫面（同一個 evaluate 裡畫、馬上 toDataURL，不受 rAF 干擾）
// 用法：flock /home/claude/wk/chromium.lock node tools/shadow13/shots.js <輸出資料夾> [QL 等級=1] [畫質=off] [幀數=72] [FPS=30]
//   APP_HTML=<main 的打包> 拍改前
const fs=require('fs'),path=require('path');const {open}=require('../hq/lib');
const OUT=path.resolve(process.argv[2]||'shots'),QLV=+(process.argv[3]||1),HQ=process.argv[4]||'off',N=+(process.argv[5]||72),FPS=+(process.argv[6]||30);
fs.mkdirSync(OUT,{recursive:true});
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:HQ,car:'ryusei',weather:'clear',tod:'day'});
(async()=>{const {br,pg,errs}=await open(390,844,2,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{
  const frames=await pg.evaluate(([QLV,HQ,N,FPS])=>{const E=window.__ev,D=window.__dojo;D.manual=true;const st=E('settings');st.weather='clear';st.tod='day';
   E(`settings.hq='${HQ}';HQL.drop=0;hqRefresh()`);try{E('gameSelectCar')('ryusei');}catch(e){}
   const idx=D.LEVELS.findIndex(l=>l.key==='sapporo');E('QL.apply(0);QL.floor=0');D.openBrief(idx);D.startLevel(idx);E(`QL.apply(${QLV});QL.cool=1e9`);
   const dt=1/FPS;D.g22.placeSim(260,1.6,45/3.6,0);E('cam.init=false');
   E(`buildTraffic();TR.on=true;for(const t of TR.cars){t.active=false;t.obj.visible=false;t.wait=1e9;}
    {const a=TR.cars.find(t=>t.dir>0),b=TR.cars.find(t=>t.dir<0);a.s=sim.s+16;a.v=45/KMH;a.active=true;a.obj.visible=true;a.nextSlow=1e9;b.s=sim.s+70;b.vBase=b.v=40/KMH;b.active=true;b.obj.visible=true;}`);
   const cv=E('renderer').domElement,out=[];let t=0;
   const step=(inp,shot)=>{D.runFrame(dt,inp);E(`updateCarVisual(${dt},performance.now());if(TR.on)trafficVisual(${dt});updateCamera(${dt},false);renderer.render(scene,camera)`);if(shot)out.push(cv.toDataURL('image/jpeg',.9));};
   for(let i=0;i<30;i++)step({thr:.2,brk:0,steer:0},false);
   for(let i=0;i<N&&D.state()==='run';i++){t+=dt;let inp;try{inp=E('coachPolicy()');}catch(e){inp={thr:.2,brk:0,steer:0};}
    const gap=E('(()=>{const a=TR.cars.find(t=>t.dir>0&&t.active);return a?a.s-sim.s-a.half-playerHalf():99;})()');
    inp=Object.assign({},inp,{thr:E('sim.speed')*3.6<45&&gap>10?.35:0,brk:gap<7?.4:0});if(t>1.2)inp.steer=(inp.steer||0)+.18*Math.sin((t-1.2)*2.6);
    step(inp,true);}
   return out;},[QLV,HQ,N,FPS]);
  frames.forEach((u,i)=>fs.writeFileSync(path.join(OUT,'f'+String(i).padStart(3,'0')+'.jpg'),Buffer.from(u.split(',')[1],'base64')));
  console.log('frames',frames.length,'→',OUT);
 }finally{console.log('errs',JSON.stringify(errs.slice(0,5)));await br.close();}})();
