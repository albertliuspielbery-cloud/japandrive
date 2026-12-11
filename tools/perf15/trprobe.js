// [1.5-PERF] 透明物件盤點：主畫面每個透明（混色）draw call 的種類、材質、不透明度、相關 uniform、畫幾個點／實例、畫面覆蓋估計；
//   另列「看不到卻在畫」的候選（opacity≈0、count 0、強度 uniform≈0）。
// 用法：flock /home/claude/wk/chromium.lock timeout 900 node tools/perf15/trprobe.js <off|on|ultra> <關卡:s[:in|out][:天氣][:時段],…>
const {open}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const HQV=process.argv[2]||'on',SC=(process.argv[3]||'nikko:500').split(',');
const SRC=fs.readFileSync(env.app,'utf8');const IDS=[...new Set([...SRC.matchAll(/(?:^|[;{}\n])\s*(?:const|let|var)\s+([A-Z][A-Za-z0-9_$]*)\s*=/g)].map(m=>m[1]))];
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:HQV,car:'yaris'});
(async()=>{const {br,pg,errs}=await open(430,932,1,{init:`window.__seed=s=>{Math.random=function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};window.__seed(777);if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{for(const sc of SC){const [LV,S,V,WX,TODV]=sc.split(':');
  const r=await pg.evaluate(async([LV,S,V,WX,TODV,IDS])=>{const D=window.__dojo,E=window.__ev,THREE=window.THREE;const st=E('settings');st.weather=WX||'clear';st.tod=TODV||'day';
   D.manual=true;D.camHook=null;try{E('QL.sample=function(){}');E('endlessSeedNext=424242');}catch(e){}
   const i=D.LEVELS.findIndex(l=>l.key===LV);window.__seed(1000+i);D.startLevel(i);for(let n=0;n<30;n++)D.runFrame(1/60,D.coachPolicy());
   try{E('visSetView')(V==='in');}catch(e){}D.teleport(+S||300,40/3.6);const raf=()=>new Promise(r=>requestAnimationFrame(r));
   for(let n=0;n<40;n++){D.runFrame(1/60,D.coachPolicy());await raf();}
   const nm=new Map();for(const id of IDS){let v;try{v=E(id);}catch(e){continue;}if(!v||typeof v!=='object')continue;if(v.isObject3D||v.isMaterial){nm.set(v,id);continue;}
    let ks;try{ks=Object.keys(v).slice(0,300);}catch(e){continue;}for(const k of ks){let x;try{x=v[k];}catch(e){continue;}if(x&&(x.isObject3D||x.isMaterial)&&!nm.has(x))nm.set(x,id+'.'+k);}}
   const name=o=>{let p=o;const path=[];while(p&&path.length<6){if(nm.has(p))return nm.get(p)+(path.length?'>'+path.join('>'):'');path.unshift(p.type+(p.name?'#'+p.name:''));p=p.parent;}
    const m=Array.isArray(o.material)?o.material[0]:o.material;return (m&&nm.has(m)?'mat:'+nm.get(m):'?')+':'+path.slice(-3).join('>');};
   const R=E('renderer'),cam=E('camera'),out=[];const rbd=R.renderBufferDirect;
   R.renderBufferDirect=function(cm,scn,g2,mat,obj,grp){if(cm===cam&&mat&&(mat.transparent||mat.blending!==THREE.NormalBlending)){
     const u={};if(mat.uniforms)for(const k in mat.uniforms){const v=mat.uniforms[k].value;if(typeof v==='number')u[k]=Math.round(v*1000)/1000;}
     const pc=g2.attributes.position?g2.attributes.position.count:0,dr=Math.min(g2.drawRange.count,g2.index?g2.index.count:pc);
     out.push({n:name(obj),type:obj.type,mt:mat.type,ro:obj.renderOrder,op:Math.round((mat.opacity==null?1:mat.opacity)*1000)/1000,bl:mat.blending,dw:mat.depthWrite,dt:mat.depthTest,
      cnt:dr,inst:obj.isInstancedMesh?obj.count:(g2.isInstancedBufferGeometry?g2.instanceCount:null),u,ud:Object.keys(obj.userData||{}).slice(0,4).join('|'),
      sz:mat.size,vis:obj.visible});}
    return rbd.apply(this,arguments);};
   await raf();R.renderBufferDirect=rbd;
   return{lv:LV,s:S,v:V,hq:E('hqLevel()'),ql:E('QL.lvl'),wx:E('VISW.key'),out};},[LV,S,V,WX,TODV,IDS]);
  console.log(`== ${r.lv} s${r.s} ${r.v||'out'} hq${r.hq} ql${r.ql} 天氣${r.wx} 透明 ${r.out.length}`);
  for(const o of r.out)console.log(' ',JSON.stringify(o));}
 }finally{if(errs.length)console.log('errs',JSON.stringify(errs.slice(0,5)));await br.close();}})();
