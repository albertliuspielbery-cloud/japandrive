// [1.9-GND] 每個效果各花多少著色時間：同一格關掉一個再畫，取最小值（本機軟體繪圖，只看比例）
// 用法：flock … node tools/gnd19/part.js <hi|std|ultra> <場景,…>
const {open,VT}=require('../flick/cap');const {SC}=require('../flick/scenes');const q=process.argv[2]||'hi',ks=(process.argv[3]||'hwy').split(',');
(async()=>{const cfg={agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'auto',hq:{std:'off',hi:'on',ultra:'ultra'}[q],car:'yaris',carColor:'red'};
 const {br,pg,errs}=await open(3,VT+`window.Capacitor=undefined;${process.env.SET||''};try{localStorage.setItem('snowdojo.consent','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(JSON.stringify(cfg))});for(const k of['lpTip','lpHint','tabhint','rotHint','tut'])localStorage.setItem('snowdojo.'+k,'1');}catch(e){}`);
 try{for(const k of ks){const r=await pg.evaluate(async([S,idx])=>{const E=window.__ev,V=window.__VT;try{E('FLK').aa=false;}catch(e){}await window.__FL.setup(S,{idx,warm:20,pr:.75});const R=E('renderer'),gl=R.getContext(),px=new Uint8Array(4),sc=E('scene'),G=E('GND'),M=E('MAT');
   const t1=()=>{const a=V.pn();R.render(sc,E('camera'));gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);return V.pn()-a;},best=n=>{let m=1e9;t1();for(let i=0;i<n;i++)m=Math.min(m,t1());return m;};
   const an=v=>{G.T.value.anisotropy=v;G.T.value.needsUpdate=true;},hide=m=>{const L=[];sc.traverse(o=>{if(o.material===m){L.push([o,o.layers.mask]);o.layers.mask=0;}});return()=>L.forEach(([o,k])=>o.layers.mask=k);};
   const T={全部:()=>()=>{},全關:()=>{const k=G.K.value;G.K.value=0;G.M.value=0;return()=>{G.K.value=k;G.M.value=1;};},'標準級著色':()=>{G.relief=false;return()=>{G.relief=true;};},'不要近處草葉':()=>{G.near=false;return()=>{G.near=true;};},'各向異性1':()=>{an(1);return()=>an(4);},'各向異性2':()=>{an(2);return()=>an(4);},'不要遠山':()=>{G.M.value=0;return()=>{G.M.value=1;};},'藏草葉':()=>hide(G.tm),'藏大平面':()=>hide(G.pm),'藏地形':()=>hide(M.terrain)};
   const out={};for(let rd=0;rd<3;rd++)for(const n in T){const u=T[n]();const t=best(4);u();out[n]=Math.min(out[n]||1e9,t);}V.stop();return out;},[SC[k],Object.keys(SC).indexOf(k)]);
  console.log(k,q,Object.entries(r).map(([n,t])=>n+' '+t.toFixed(1)).join('｜'));}
 }finally{console.log('errs',JSON.stringify(errs.slice(0,5)));await br.close();}})();
