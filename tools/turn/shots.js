// [1.3-TURN] 直角轉彎路口：改前／改後截圖（直拿手機 393×852、DPR 1）
// 用法：flock /home/claude/wk/chromium.lock timeout 900 node tools/turn/shots.js <tag> <off|on|ultra> [轉彎,…] [鏡頭,…]
//   改前：APP_HTML=<main 的 app/www/index.html>。輸出 tools/work/turn/raw/<tag>_<hq>_<轉彎>_<鏡頭>.png＋<tag>_<hq>_info.json
//   轉彎：oki420、city400、city584、rules518、rules682（關卡 key＋轉彎起點 s）
//   鏡頭：a100c／a50c／a20c／a0c（接近，追車）、a100k…a0k（車內）、o10c／o20c／o30c（直直開過頭 10／20／30 m，追車）、o10k／o20k／o30k（車內）
//   接近：停在轉彎前 N m（教練提示、車內導航照遊戲邏輯出現）。開過頭：暫時把「衝出路面」判定關掉，從轉彎前 35 m 以 25 km/h 直直開。
const {open,frames}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const TAG=process.argv[2]||'x',HQV=process.argv[3]||'on',SZ=(process.env.SZ||'393x852').split('x').map(Number),DPR=+(process.env.DPR||1);
const OUT=path.join(env.WORK,'turn','raw');fs.mkdirSync(OUT,{recursive:true});
const TURNS={oki420:['okinawa',420],city400:['city',400],city584:['city',584],rules518:['rules',518],rules682:['rules',682]};
const ALLC=['zg','zw','zt','a100c','a50c','a20c','a0c','a100k','a50k','a20k','a0k','o10c','o20c','o30c','o10k','o20k','o30k'];
const ONLY=process.argv[4]&&process.argv[4]!=='all'?process.argv[4].split(','):Object.keys(TURNS);
const CAMS=process.argv[5]?process.argv[5].split(','):ALLC;
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'other',tires:'summer',quality:'high',hq:HQV,car:'yaris',tod:'day',weather:'clear'});
(async()=>{const {br,pg,errs}=await open(SZ[0],SZ[1],DPR,{init:`window.__seed=s=>{Math.random=function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};window.__seed(777);if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.lang','zh');localStorage.setItem('snowdojo.tabhint','1');localStorage.setItem('snowdojo.view','out');}`});
 const info={};
 try{for(const tk of ONLY){const [key,T]=TURNS[tk];
  for(const cm of CAMS){const t0=Date.now();
   const r=await pg.evaluate(async([key,T,cm,HQV])=>{const D=window.__dojo,E=window.__ev;
    const st=E('settings');st.weather='clear';st.car='yaris';st.tod='day';if(st.hq!==HQV)E('hqSetLevel')(HQV);
    D.manual=true;D.camHook=null;
    const i=D.LEVELS.findIndex(l=>l.key===key);D.LEVELS[i].tod='day';
    if(!window.__openOff0)window.__openOff0=E('openOff');E('openOff=window.__openOff0');
    window.__seed(1000+i);D.startLevel(i);for(let n=0;n<20;n++)D.runFrame(1/60,{thr:0,brk:1,steer:0});
    const ck=cm.endsWith('k');E('visSetView')(ck);
    const pts=E('pts'),sim=E('sim'),h0=pts[T].h,B0=D.posAt(T,0),fx=Math.sin(h0),fz=Math.cos(h0);
    const sg=E('gameSegAt')(D.LEVELS[i],T+0.5),R=Math.abs(sg.r);
    const xi=()=>(sim.x-B0.x)*fx+(sim.z-B0.z)*fz;
    E('coachUntil=0;coachPri=0');
    if(cm[0]==='z'){const Z={zg:[J=>[J.R-109,1.2,1.6],J=>[J.R-100,5.6,2.85],38],zw:[J=>[J.R-57,1.4,1.5],J=>[J.R-50,4.9,2.35],32],zt:[J=>[J.R-30,-6*J.dir,26],J=>[J.R+22,0,0],62]}[cm];
     const Jq={R,y:B0.y,dir:sg.r<0?1:-1};D.teleport(T-140,0);for(let n=0;n<30;n++)D.runFrame(1/60,{thr:0,brk:1,steer:0});const a=Z[0](Jq),b=Z[1](Jq),pa=E('gAt')(B0,h0,a[0],a[1]),pb=E('gAt')(B0,h0,b[0],b[1]);E('car').visible=false;
     D.camHook=cam=>{cam.position.set(pa.x,B0.y+a[2],pa.z);cam.up.set(0,1,0);cam.lookAt(pb.x,B0.y+b[2],pb.z);cam.fov=Z[2];cam.updateProjectionMatrix();};}
    else if(cm[0]==='a'){const dist=+cm.slice(1,-1);D.teleport(T-dist,0);for(let n=0;n<90;n++)D.runFrame(1/60,{thr:0,brk:1,steer:0});}
    else{const k=+cm.slice(1,-1);E('openOff=()=>false');D.teleport(T-35,25/3.6);let n=0;
     while(xi()<R+k&&n<60*20){D.runFrame(1/60,{thr:0.12,brk:0,steer:0});n++;}
     for(let m=0;m<20;m++)D.runFrame(1/60,{thr:0,brk:1,steer:0});}
    const LK=E('LOOK');LK.drag=null;LK.yaw=LK.pitch=LK.ty=LK.tp=0;
    await new Promise(r=>{let n=0;const f=()=>{if(++n>=10)r();else requestAnimationFrame(f);};requestAnimationFrame(f);});
    let s2=document.getElementById('__hqhide');if(!s2){s2=document.createElement('style');s2.id='__hqhide';document.head.appendChild(s2);}
    s2.textContent='.count{display:none!important}'+((cm[0]==='o'||cm[0]==='z')?'*{visibility:hidden!important}canvas{visibility:visible!important}':'');
    const Rr=E('renderer');Rr.info.autoReset=false;Rr.info.reset();await new Promise(r=>requestAnimationFrame(r));const calls=Rr.info.render.calls,tris=Rr.info.render.triangles;Rr.info.autoReset=true;
    const coach=document.getElementById('coach');
    return{lvl:E('hqLevel()'),s:+sim.s.toFixed(1),d:+sim.d.toFixed(2),xi:+(xi()-R).toFixed(1),calls,tris,state:D.state(),coach:coach&&!coach.hidden?coach.textContent:'',
     nav:(()=>{try{return E('N1V.hudOn');}catch(e){return null;}})()};},[key,T,cm,HQV]);
   await frames(pg,2);const f=path.join(OUT,`${TAG}_${HQV}_${tk}_${cm}.png`);await pg.screenshot({path:f,timeout:240000});info[tk+'_'+cm]=r;
   await pg.evaluate(()=>{const h=document.getElementById('__hqhide');if(h)h.textContent='';const E=window.__ev;window.__dojo.camHook=null;E('car').visible=true;if(window.__openOff0)E('openOff=window.__openOff0');});
   console.log(tk,cm,JSON.stringify(r),((Date.now()-t0)/1000|0)+'s');}}
 }finally{const jf=path.join(OUT,`${TAG}_${HQV}_info.json`);let old={};try{old=JSON.parse(fs.readFileSync(jf,'utf8'));}catch(e){}fs.writeFileSync(jf,JSON.stringify(Object.assign(old,info),null,1));console.log('errs',JSON.stringify(errs.slice(0,10)));await br.close();}})();
