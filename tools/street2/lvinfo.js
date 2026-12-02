// [1.3-STREET2] 盤點：各關是否有雪、季節、地區、用到的樹／房子產生方式（InstancedMesh 種類與數量、V21S 合併塊、VIS2 店）
const {open}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const HQV=process.argv[2]||'ultra',ONLY=process.argv[3]?process.argv[3].split(','):null;
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:HQV,car:'yaris'});
(async()=>{const {br,pg,errs}=await open(430,932,1,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
 const out={};
 try{const keys=await pg.evaluate(()=>window.__dojo.LEVELS.map(l=>l.key));
  for(const k of (ONLY||keys)){const r=await pg.evaluate(k=>{const D=window.__dojo,E=window.__ev;const lvs=D.LEVELS,i=lvs.findIndex(l=>l.key===k),lv=lvs[i];if(lv.quiz||lv.quizBank)return{quiz:1};
    D.manual=true;D.startLevel(i);for(let n=0;n<5;n++)D.runFrame(1/60,D.coachPolicy());
    const W=E('world');const ims={};let meshes=0;
    W.traverse(o=>{if(o.isInstancedMesh){const g=o.geometry,p=g.parameters||{};const key=(o.name||'')+'|'+g.type+(p.height!=null?':h'+(+p.height).toFixed(1):'')+(o.userData.g8?':g8':'')+(o.userData.vtp?':vtp':'');ims[key]=(ims[key]||0)+o.count;}else if(o.isMesh)meshes++;});
    const f={};for(const n of['key','season','region','tod','weather','g19','v19','town','hw','visLv','route3','g19rain','urban','blockK'])if(lv[n]!=null&&lv[n]!==false)f[n]=typeof lv[n]==='object'?1:lv[n];
    const sk={};const TL=E('totalLen');for(let s=0;s<TL;s+=20){const q=lv.surf?lv.surf(s):'?';sk[q]=(sk[q]||0)+1;}
    return{f,v21:E('v21sOn(window.__dojo.LEVELS['+i+'])'),v21stats:E('V21S.stats'),TL:Math.round(TL),ims,meshes,surf:sk,vw:E("typeof visResolveWeather==='function'?visResolveWeather(window.__dojo.LEVELS["+i+"]):''")};},k);
   out[k]=r;console.log(k,JSON.stringify(r).slice(0,900));}
 }finally{fs.writeFileSync(path.join(env.WORK,'street2_lvinfo.json'),JSON.stringify(out,null,1));console.log('errs',JSON.stringify(errs.slice(0,5)));await br.close();}})();
