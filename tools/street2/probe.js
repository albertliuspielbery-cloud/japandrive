// [1.3-STREET2] 盤點：非雪地關卡的房子（V25.dbg）、樹（F24／HQ_／R2／VIS4）數量與位置（高畫質）
const {open}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const HQV=process.argv[2]||'ultra',ONLY=(process.argv[3]||'okinawa,kyushu,hwy,city,park,rain,fuji').split(',');
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'other',tires:'summer',quality:'high',hq:HQV,car:'yaris'});
(async()=>{const {br,pg,errs}=await open(430,932,1,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
 const out={};
 try{for(const k of ONLY){const r=await pg.evaluate(k=>{const D=window.__dojo,E=window.__ev;const i=D.LEVELS.findIndex(l=>l.key===k);D.manual=true;D.startLevel(i);for(let n=0;n<5;n++)D.runFrame(1/60,D.coachPolicy());
    const dbg={};for(const q of E('V25.dbg')){const a=dbg[q[0]]||(dbg[q[0]]=[]);if(a.length<12)a.push(q.slice(1).join('/'));}
    const f24=E('F24.trees.ims').map(im=>{const G=E('F24.trees.geo');let sp='?';for(const s in G)if(G[s].hi===im.userData.f24.hi)sp=s;return sp+':'+im.userData.full;});
    const hq=E('HQ_.trees').reduce((a,t)=>{a[t.sp]=(a[t.sp]||0)+1;return a;},{});
    const tIM=E('treeIMs').length;
    return{dbg,f24n:f24.length,f24:f24.slice(0,60).join(' '),hq,r2:E('R2.tims').map(q=>q.sp+':'+q.N).join(' '),treeIMs:tIM,v25:E('V25.stats'),hqst:E('HQ_.stats&&HQ_.stats.trees')};},k);
   out[k]=r;console.log(k,JSON.stringify(r));}
 }finally{fs.writeFileSync(path.join(env.WORK,'street2_probe.json'),JSON.stringify(out,null,1));console.log('errs',JSON.stringify(errs.slice(0,5)));await br.close();}})();
