// [1.5-NIKKO] 原型探針：列出世界裡又長又細、而且離路面很高的物件（找浮在空中的東西）
// 用法：flock /home/claude/wk/chromium.lock timeout 900 node tools/nikko/probe.js [hq]
const {open}=require('../hq/lib');
(async()=>{const {br,pg,errs}=await open(390,844,1,{init:`window.__nikProto=1;localStorage.setItem('snowdojo.settings',JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'other',tires:'summer',quality:'high',hq:'${process.argv[2]||'on'}',car:'yaris'}));localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.lang','zh');`});
 try{const r=await pg.evaluate(()=>{const D=window.__dojo,E=window.__ev,THREE=window.THREE;const i=D.LEVELS.findIndex(l=>l.key==='nikko');D.manual=true;D.startLevel(i);for(let n=0;n<10;n++)D.runFrame(1/60,D.coachPolicy());
  const w=E('world'),out=[],B=new THREE.Box3(),S=new THREE.Vector3();const pts=E('pts');
  w.traverse(o=>{if(!o.isMesh&&!o.isLineSegments&&!o.isLine)return;if(o.isInstancedMesh)return;B.setFromObject(o);B.getSize(S);const L=Math.max(S.x,S.z);
   const m=o.material,c=m&&m.color?m.color.getHexString():'';out.push({t:o.type,n:o.name||'',c,mat:m&&m.type,L:Math.round(L),H:+S.y.toFixed(1),y0:+B.min.y.toFixed(1),y1:+B.max.y.toFixed(1),v:o.geometry&&o.geometry.attributes.position?o.geometry.attributes.position.count:0,par:o.parent&&o.parent!==w?(o.parent.type+(o.parent.name||'')):''});});
  out.sort((a,b)=>b.L-a.L);return{n:out.length,top:out.slice(0,40),ymax:Math.max(...pts.map(p=>p.y))};});
  console.log(JSON.stringify(r.top.map(o=>[o.t,o.c,o.mat,o.L,o.H,o.y0,o.y1,o.v,o.par].join(' ')),null,0).replace(/","/g,'"\n"'));console.log('ymax',r.ymax);
 }finally{console.log('errs',JSON.stringify(errs.slice(0,5)));await br.close();}})();
