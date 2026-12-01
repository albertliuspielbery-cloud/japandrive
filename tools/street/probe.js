// [1.3-STREET] 各關卡路邊物件盤點（高畫質 on）：哪些關已經有電線桿／電線／矢羽根／販賣機…，避免重複
// 用法：flock /home/claude/wk/chromium.lock node tools/street/probe.js [hq] [關卡,..]
const {open}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const HQV=process.argv[2]||'on',ONLY=process.argv[3]?process.argv[3].split(','):null;
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:HQV,car:'yaris'});
(async()=>{const {br,pg,errs}=await open(430,932,1,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
 const out={};
 try{const keys=await pg.evaluate(()=>window.__dojo.LEVELS.map(l=>l.key));
  for(const k of (ONLY||keys)){const r=await pg.evaluate(k=>{const D=window.__dojo,E=window.__ev;const lvs=D.LEVELS,i=lvs.findIndex(l=>l.key===k),lv=lvs[i];if(lv.quiz||lv.quizBank)return{quiz:1};
    D.manual=true;D.startLevel(i);for(let n=0;n<5;n++)D.runFrame(1/60,D.coachPolicy());
    const W=E('world'),VIS2=E('VIS2');const ims={};let lines=0;
    const full=new Map();for(const w of VIS2.win)full.set(w.o,w.n);
    W.traverse(o=>{if(o.isLineSegments)lines++;if(o.isInstancedMesh){const g=o.geometry,p=g.parameters||{};const key=g.type+(p.height!=null?':h'+(+p.height).toFixed(2):'')+(p.radiusTop!=null?':r'+(+p.radiusTop).toFixed(2):'')+':'+(o.material.color?o.material.color.getHexString():'')+(o.material.map?':map':'');ims[key]=(ims[key]||0)+(full.get(o)||o.count);}});
    const sl={};for(const s of VIS2.siteList||[])sl[s[0]]=(sl[s[0]]||0)+1;
    const f={};for(const n of['key','season','region','tod','weather','g19','v19','town','hw','arrows','whiteout','endless','visLv','route3','blizz','g19rain'])if(lv[n]!=null&&lv[n]!==false)f[n]=typeof lv[n]==='object'?1:lv[n];
    const sk={};const TL=E('totalLen');for(let s=0;s<TL;s+=20){const q=E('L').surf(s);sk[q]=(sk[q]||0)+1;}
    return{f,TL:Math.round(TL),CR:E('CR').length,lines,v21:!!(E('V21S').stats),v21s:E('V21S').stats,sites:sl,hqSites:(VIS2.hqSites||[]).length,ims,surf:sk,hq:E('hqLevel()'),st:E('typeof ST!=="undefined"&&ST.stats?ST.stats:null')};},k);
   out[k]=r;console.log(k,JSON.stringify(r));}
 }finally{fs.writeFileSync(path.join(env.WORK,'street_probe_'+HQV+'.json'),JSON.stringify(out,null,1));console.log('errs',JSON.stringify(errs.slice(0,5)));await br.close();}})();
