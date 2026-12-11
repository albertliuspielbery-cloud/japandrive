// [1.5-SNOWGAP] 開發用：某點（s,d）附近離地 0.3～1.3 m 有哪些網格（名稱、材質、是否在 SNG.mine、是否在 ST 等群組）
const {open}=require('../hq/lib');
(async()=>{const {br,pg,errs}=await open(390,844,1);const [HQ,LV,S,Dd]=process.argv.slice(2);
 const r=await pg.evaluate(([HQ,LV,S,Dd])=>{const E=window.__ev,D=window.__dojo;D.manual=true;E(`settings.hq='${HQ}';HQL.drop=0;hqRefresh()`);const idx=D.LEVELS.findIndex(l=>l.key===LV);D.openBrief(idx);D.startLevel(idx);D.runFrame(1/30,{thr:0,brk:1,steer:0});
  return E(`(()=>{const p=posAt(${S},${Dd}),out=[],V=new THREE.Vector3(),M=new THREE.Matrix4(),y0=p.y;world.updateMatrixWorld(true);
   const path=o=>{const a=[];for(let q=o;q&&q!==scene;q=q.parent)a.push((q.name||q.type)+(q.userData&&Object.keys(q.userData).length?JSON.stringify(q.userData).slice(0,40):''));return a.slice(0,4).join('<');};
   scene.traverse(o=>{if(!(o.isMesh||o.isInstancedMesh)||!o.geometry||!o.geometry.attributes.position||o.material===MAT.terrain)return;let vis=true;for(let q=o;q;q=q.parent)if(!q.visible)vis=false;const P=o.geometry.attributes.position;
    const chk=(mw,tag)=>{let n=0,a=1e9,b=-1e9;for(let i=0;i<P.count;i++){V.fromBufferAttribute(P,i).applyMatrix4(mw);if(Math.hypot(V.x-p.x,V.z-p.z)<0.7&&V.y-y0>0.2&&V.y-y0<1.6){n++;a=Math.min(a,V.y-y0);b=Math.max(b,V.y-y0);}}if(n)out.push([tag,path(o),vis,SNG.mine.has(o),n,+a.toFixed(2),+b.toFixed(2),P.count]);};
    if(o.isInstancedMesh){for(let i=0;i<o.count;i++){o.getMatrixAt(i,M);M.premultiply(o.matrixWorld);V.setFromMatrixPosition(M);if(Math.hypot(V.x-p.x,V.z-p.z)<3)chk(M.clone(),'inst#'+i);}}else chk(o.matrixWorld,'mesh');});
   const B=[];for(const b of SNG.boxes){const l=locate(b.x,b.z,${S}|0);if(Math.abs(l.s-${S})<6)B.push([+l.s.toFixed(2),+l.d.toFixed(2),+b.hl.toFixed(2),+b.hw.toFixed(2),b.h,sngBoxOn(b)]);}
   const N=[];for(const[k,a]of N5.statB||[])for(const b of a){const l=locate(b.x,b.z,${S}|0);if(Math.abs(l.s-${S})<6&&Math.abs(l.d)>3)N.push([+l.s.toFixed(2),+l.d.toFixed(2),+b.hl.toFixed(2),+b.hw.toFixed(2),b.kind]);}
   return {H:window.__dojo.sng.H(${S},${Dd}),out,sngBoxes:B,n5:N,st:typeof ST!=='undefined'&&ST.grp?ST.boxes.filter(b=>{const l=locate(b.x,b.z,${S}|0);return Math.abs(l.s-${S})<6;}).map(b=>[b.st,b.h]):null};})()`);},[HQ,LV,S,Dd]);
 console.log(JSON.stringify(r,null,0));console.log('errs',errs.slice(0,3));await br.close();})();
