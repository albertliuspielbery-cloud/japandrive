// 除錯：某關一幀實際畫了哪些物件（依名稱／幾何／材質分組），存 JSON 方便比較兩個版本
// 用法：flock ... node tools/hq2/diffobj.js <tag> <level> [hq] [frames]
const {open}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const tag=process.argv[2],LV=process.argv[3]||'sapporo',HQV=process.argv[4]||'off',FR=+(process.argv[5]||165);
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:HQV,car:'yaris'});
(async()=>{const {br,pg,errs}=await open(430,932,1,{init:`window.__seed=s=>{Math.random=function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};window.__seed(777);if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
try{const r=await pg.evaluate(async([LV,FR])=>{const D=window.__dojo,E=window.__ev;const st=E('settings');st.weather='clear';st.tod='day';D.manual=true;
 const i=D.LEVELS.findIndex(l=>l.key===LV);window.__seed(1000+i);D.startLevel(i);for(let n=0;n<FR;n++)D.runFrame(1/60,D.coachPolicy());
 await new Promise(r=>requestAnimationFrame(r));
 const C={};const sc=E('scene');const tag=o=>{let p=o,ch=[];for(let k=0;k<3&&p;k++){ch.push(p.name||p.type);p=p.parent;}return ch.join('<')+'|'+(o.geometry&&o.geometry.type)+'|'+(o.material&&(o.material.type+(o.material.map?'+map':'')))+'|ud:'+Object.keys(o.userData||{}).join(',')+(o.isInstancedMesh?'|IM'+o.count:'');};
 const fn=function(r,s,cam){if(cam!==E('camera'))return;const k=tag(this);C[k]=(C[k]||0)+1;};
 sc.traverse(o=>{if(o.isMesh||o.isPoints||o.isLine||o.isSprite){o.__ob=o.onBeforeRender;o.onBeforeRender=fn;}});
 const R=E('renderer');R.info.autoReset=false;R.info.reset();await new Promise(r=>requestAnimationFrame(r));C.__calls=R.info.render.calls;R.info.autoReset=true;
 sc.traverse(o=>{if(o.__ob!==undefined){o.onBeforeRender=o.__ob;}});return C;},[LV,FR]);
 fs.writeFileSync(path.join(env.WORK,'hq2_shots','perf','obj_'+tag+'_'+LV+'.json'),JSON.stringify(r,null,1));console.log('calls',r.__calls);
}finally{console.log('errs',JSON.stringify(errs.slice(0,5)));await br.close();}})();
