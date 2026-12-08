// [1.4-KYOTO] 除錯：在某個位置畫一幀，列出三角形最多的物件（依材質／名稱分組）
// 用法：flock /home/claude/wk/chromium.lock timeout 900 node tools/kyoto/tris.js <off|on|ultra> <s> [key]
const {open}=require('../hq/lib');
const HQV=process.argv[2]||'off',S=+(process.argv[3]||886),KEY=process.argv[4]||'kyoto';
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'other',tires:'summer',quality:'high',hq:HQV,car:'yaris'});
(async()=>{const {br,pg,errs}=await open(430,932,1,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{const r=await pg.evaluate(async([KEY,S])=>{const D=window.__dojo,E=window.__ev;D.manual=true;try{E('QL.sample=function(){}');}catch(e){}const i=D.LEVELS.findIndex(l=>l.key===KEY);D.startLevel(i);for(let n=0;n<20;n++)D.runFrame(1/60,D.coachPolicy());D.teleport(S,20/3.6);for(let n=0;n<40;n++)D.runFrame(1/60,D.coachPolicy());
   const acc=new Map();const raf=()=>new Promise(r=>requestAnimationFrame(r));await raf();
   E('scene').traverse(o=>{if(!o.isMesh&&!o.isPoints&&!o.isLine)return;o.__kb=o.onBeforeRender;o.onBeforeRender=function(rr,sc,cam,g){const ic=this.isInstancedMesh?this.count:(g.isInstancedBufferGeometry?g.instanceCount:1);const n=(g.index?Math.min(g.index.count,g.drawRange.count):Math.min(g.attributes.position.count,g.drawRange.count))/3*ic;
     const m=Array.isArray(this.material)?this.material[0]:this.material,ud=Object.keys(this.userData||{}).join('|'),pu=this.parent&&Object.keys(this.parent.userData||{}).join('|');const k=(m&&m.type)+':'+(ud||pu||'')+':'+(this.isInstancedMesh?'I':'');const a=acc.get(k)||{n:0,c:0};a.n+=n;a.c++;acc.set(k,a);if(this.__kb)this.__kb.apply(this,arguments);};});
   await raf();await raf();E('scene').traverse(o=>{if(o.__kb!==undefined){o.onBeforeRender=o.__kb||function(){};delete o.__kb;}});
   const R=E('renderer');return{info:[R.info.render.calls,R.info.render.triangles],top:[...acc.entries()].sort((a,b)=>b[1].n-a[1].n).slice(0,16).map(([k,v])=>[k,Math.round(v.n),v.c])};},[KEY,S]);
  console.log(JSON.stringify(r.info));for(const t of r.top)console.log(t.join('  '));
 }finally{console.log('errs',JSON.stringify(errs.slice(0,5)));await br.close();}})();
