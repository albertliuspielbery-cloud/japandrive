// [1.3-STREET2] 哪些物件在畫（draw call 分類）：同 perf_all 的取樣位置，每幀記 onBeforeRender 的物件種類；APP_HTML 指到 main 比較
const {open}=require('../hq/lib');const env=require('../lib/env');const fs=require('fs'),path=require('path');
const tag=process.argv[2]||'x',HQV=process.argv[3]||'ultra',K=process.argv[4]||'okinawa';
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:HQV,car:'yaris'});
(async()=>{const {br,pg,errs}=await open(430,932,1,{init:`window.__seed=s=>{Math.random=function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};window.__seed(777);if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{const r=await pg.evaluate(async K=>{const D=window.__dojo,E=window.__ev;const st=E('settings');st.weather='clear';st.tod='day';D.manual=true;D.camHook=null;try{E('visSetView')(false);}catch(e){}
   const i=D.LEVELS.findIndex(l=>l.key===K);window.__seed(1000+i);try{E('endlessSeedNext=424242');E('QL.sample=function(){}');}catch(e){}D.startLevel(i);for(let n=0;n<120;n++)D.runFrame(1/60,D.coachPolicy());
   const sc=E('scene'),cnt={};let cur=null;const key=o=>{let p=o,g='';while(p){if(p.name==='s2'){g='s2house';break;}if(p.name==='st13'){g='st13';break;}if(p.userData&&p.userData.v21s){g='v21s';break;}p=p.parent;}
    if(g)return g;const u=o.userData||{};if(u.s2t)return's2tree';if(u.f24)return'f24tree';if(u.r2t)return'r2tree';if(u.v19)return'v19:'+(o.material&&o.material.type);if(o.isInstancedMesh)return'im:'+(o.geometry.type);return(o.name||'')+':'+(o.material&&(o.material.type||''))+(o.material&&o.material.map?':map':'');};
   sc.traverse(o=>{if(!(o.isMesh||o.isPoints||o.isLine||o.isSprite))return;const p=o.onBeforeRender;o.onBeforeRender=function(){if(cur){const k=key(this);cur[k]=(cur[k]||0)+1;}return p.apply(this,arguments);};});
   const raf=()=>new Promise(r=>requestAnimationFrame(r));const out=[];
   for(let q=0;q<8;q++){for(let n=0;n<45;n++)D.runFrame(1/60,D.coachPolicy());await raf();cur={};await raf();out.push({s:Math.round(E('sim.s')),ql:E('QL.lvl'),hq:E('hqLevel()'),c:cur});cur=null;}
   return out;},K);
  fs.writeFileSync(path.join(env.WORK,'dcdiff_'+tag+'.json'),JSON.stringify(r,null,1));
  const tot={};for(const f of r)for(const k in f.c)tot[k]=(tot[k]||0)+f.c[k];console.log(tag,JSON.stringify(r.map(f=>[f.s,f.ql,f.hq,Object.values(f.c).reduce((a,b)=>a+b,0)])));
  console.log(Object.entries(tot).sort((a,b)=>b[1]-a[1]).map(([k,v])=>k+'='+(v/8).toFixed(1)).join(' '));
 }finally{console.log('errs',JSON.stringify(errs.slice(0,5)));await br.close();}})();
