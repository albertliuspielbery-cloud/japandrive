// [1.8.1-FLICK] 每一格的錢花在哪裡：本機軟體繪圖（llvmpipe）的時間≈著色器運算量×像素數（不含記憶體頻寬，MSAA 的代價在這裡量不準），把同一種材質的東西藏起來，看少掉幾毫秒
// 用法：flock … node tools/flick/cost.js <hi|std|ultra> <場景,…> [頻率 TOP=12]　APP_HTML＝要量的打包；只印總時間：TOP=0
const env=require('../lib/env');const {open,VT}=require('./cap');const {SC}=require('./scenes');const q=process.argv[2]||'hi',ks=(process.argv[3]||'city').split(','),TOP=+(process.env.TOP==null?12:process.env.TOP);
(async()=>{const cfg={agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'auto',hq:{std:'off',hi:'on',ultra:'ultra'}[q],car:'yaris',carColor:'red'};
 const {br,pg,errs}=await open(3,VT+`window.Capacitor=undefined;${process.env.SET||''};try{localStorage.setItem('snowdojo.consent','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(JSON.stringify(cfg))});for(const k of['lpTip','lpHint','tabhint','rotHint','tut'])localStorage.setItem('snowdojo.'+k,'1');}catch(e){}`);
 try{for(const k of ks){const r=await pg.evaluate(async([S,idx,TOP])=>{const E=window.__ev,FL=window.__FL,V=window.__VT;const inf=await FL.setup(S,{idx,warm:20});const R=E('renderer'),gl=R.getContext(),px=new Uint8Array(4),sc=E('scene');
   const t1=()=>{const a=V.pn();R.render(sc,E('camera'));gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);return V.pn()-a;},med=n=>{const a=[];for(let i=0;i<n;i++)a.push(t1());a.sort((x,y)=>x-y);return a[n>>1];};
   med(3);const all=med(7),nm=new Map();const NAMES=['road','roadGloss','roadWet','terrain','mark','tree','birch','twig','pole','concrete'];const M=E('MAT');const G=new Map();
   sc.traverse(o=>{if(!(o.isMesh||o.isPoints||o.isLine||o.isSprite)||!o.visible)return;const m=Array.isArray(o.material)?o.material[0]:o.material;if(!m)return;let a=G.get(m);if(!a)G.set(m,a=[]);a.push(o);});
   const out=[];if(TOP)for(const[m,a]of G){let vis=false;for(const o of a){let p=o,v=true;while(p){if(!p.visible)v=false;p=p.parent;}if(v)vis=true;}if(!vis)continue;const L=a.map(o=>o.layers.mask);for(const o of a)o.layers.mask=0;const t=med(3);a.forEach((o,i)=>o.layers.mask=L[i]);const d=all-t;if(d<all*.012)continue;
     let n=Object.keys(M).find(x=>M[x]===m);if(!n){const o=a[0];n=(o.name||Object.keys(o.userData).slice(0,3).join('/')||'?')+':'+m.type.replace('Mesh','').replace('Material','')+(m.transparent?'(透明)':'');}out.push([n,a.length,+d.toFixed(1)]);}
   out.sort((x,y)=>y[2]-x[2]);V.stop();return{all:+all.toFixed(1),pr:inf.pr,w:inf.w,h:inf.h,calls:inf.calls,tris:inf.tris,out:out.slice(0,TOP)};},[SC[k],Object.keys(SC).indexOf(k),TOP]);
   console.log(k,q,'每格',r.all,'ms',r.pr+'x',r.w+'x'+r.h,'繪製',r.calls,'三角形',r.tris);for(const x of r.out)console.log('   ',x[2]+' ms',(x[2]/r.all*100).toFixed(0)+'%',x[0],'×'+x[1]);}
 }finally{console.log('errs',JSON.stringify(errs.slice(0,5)));await br.close();}})();
