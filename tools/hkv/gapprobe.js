// [1.6.1-HKV] 湯本段店家入口：列出最後開出來的入口（R16.gaps／SNG.gaps）、建街景時看到的入口（hkvGaps），入口處截圖
// 用法（GI＝第幾個湯本段入口，預設 0）：node tools/hkv/gapprobe.js <tag> <off|on|ultra,…> [shot]（APP_HTML 指改前打包＝改前）→ tools/work/hkv/raw/gap_<tag>_<hq>.png
const {open,frames}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const GI=+(process.env.GI||0),TAG=process.argv[2]||'x',HQS=(process.argv[3]||'off').split(','),SHOT=process.argv[4]==='shot';
const OUT=path.join(env.WORK,'hkv','raw');fs.mkdirSync(OUT,{recursive:true});
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'other',tires:'summer',quality:'high',hq:HQS[0],car:'yaris'});
(async()=>{const {br,pg,errs}=await open(720,1280,1.5,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.lang','zh');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{for(const hq of HQS){
  const r=await pg.evaluate(async([hq,SHOT,GI])=>{const D=window.__dojo,E=window.__ev,THREE=window.THREE;const st=E('settings');st.weather='clear';if(st.hq!==hq)E('hqSetLevel')(hq);
   D.manual=true;D.camHook=null;E('visSetView')(false);E('L=null');const i=D.LEVELS.findIndex(l=>l.key==='hakone'),lv=D.LEVELS[i];D.startLevel(i);for(let n=0;n<5;n++)D.runFrame(1/60,{thr:0,brk:1,steer:0});
   const T=lv.nk.TOWN,G=[];for(const A of[E('R16.gaps'),E('SNG.gaps')])for(const g of A||[])G.push({sd:g.sd,c:g.c.map(Math.round),p:g.p?g.p.map(Math.round):null,typ:g.typ||'sng',k:g.k});
   const town=G.filter(g=>g.c[0]<T[1]);const hs=E('typeof HKV!=="undefined"&&HKV.st?HKV.st:null');
   const out={hq,town,all:G.length,T,hk:hs&&{rows:hs.rows,walk:hs.walk,reach:hs.reach,gaps:hs.gaps,poleInGap:hs.poleInGap,walkInGap:hs.walkInGap,poles:hs.poles},skip:(E('R16.skip')||[]).filter(q=>q[1]<T[1])};
   if(SHOT&&town.length){const g=town[Math.min(GI,town.length-1)],m=(g.c[0]+g.c[1])/2,sd=g.sd;D.teleport(Math.max(5,m-30),0);for(let n=0;n<5;n++)D.runFrame(1/60,{thr:0,brk:1,steer:0});
    const posAt=E('posAt'),a=posAt(m-15,-sd*1.6),b=posAt(m+1,sd*4.8),cp=new THREE.Vector3(a.x,a.y+2.6,a.z),tp=new THREE.Vector3(b.x,b.y+.4,b.z);
    D.camHook=cam=>{cam.position.copy(cp);cam.up.set(0,1,0);cam.lookAt(tp);cam.fov=55;cam.updateProjectionMatrix();};E('coachEl').hidden=true;
    let s2=document.getElementById('__hqhide');if(!s2){s2=document.createElement('style');s2.id='__hqhide';document.head.appendChild(s2);}s2.textContent='*{visibility:hidden!important}canvas{visibility:visible!important}';
    await new Promise(r=>{let n=0;const f=()=>{if(++n>=14)r();else requestAnimationFrame(f);};requestAnimationFrame(f);});out.shot={m:Math.round(m),sd};}
   return out;},[hq,SHOT,GI]);
  if(r.shot){await frames(pg,3);await pg.screenshot({path:path.join(OUT,`gap_${TAG}${GI?'_g'+GI:''}_${hq}.png`)});await pg.evaluate(()=>{const h=document.getElementById('__hqhide');if(h)h.textContent='';window.__dojo.camHook=null;});}
  console.log(JSON.stringify(r));}
 }finally{console.log('errs',JSON.stringify(errs.slice(0,8)));await br.close();}})();
