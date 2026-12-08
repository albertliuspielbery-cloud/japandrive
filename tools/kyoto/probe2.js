// [1.4-KYOTO] 探針：找出某個 (s,d) 附近有哪些物件（名稱、材質、頂點數、userData）
const {open}=require('../hq/lib');
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'other',tires:'summer',quality:'high',hq:'on',car:'yaris'});
const S=+(process.argv[2]||2075),D=+(process.argv[3]||3.9);
(async()=>{const {br,pg,errs}=await open(390,844,1,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{const r=await pg.evaluate(([S,D,Y0,Y1])=>{const D0=window.__dojo,E=window.__ev;D0.manual=true;const i=D0.LEVELS.findIndex(l=>l.key==='kyoto');D0.startLevel(i);for(let n=0;n<10;n++)D0.runFrame(1/60,D0.coachPolicy());D0.teleport(S-12,3);for(let n=0;n<20;n++)D0.runFrame(1/60,D0.coachPolicy());
   const THREE=window.THREE,out=[];const tgt=[E('posAt')(S,D),E('posAt')(S,-D)],v=new THREE.Vector3(),M=new THREE.Matrix4();
   E('scene').updateMatrixWorld(true);
   E('scene').traverse(o=>{if(!o.geometry)return;let pv=true;for(let q=o;q;q=q.parent)if(!q.visible)pv=false;const g=o.geometry,P=g.attributes.position;if(!P)return;let hit=0;
    const test=(x,y,z)=>{for(const t of tgt)if(Math.abs(x-t.x)<1.3&&Math.abs(z-t.z)<1.3&&y>t.y+Y0&&y<t.y+Y1)return true;return false;};
    if(o.isInstancedMesh){for(let k=0;k<o.count;k++){o.getMatrixAt(k,M);v.setFromMatrixPosition(M);v.applyMatrix4(o.matrixWorld);if(test(v.x,v.y+.5,v.z)){hit++;}}}
    else{for(let k=0;k<P.count;k+=1){v.fromBufferAttribute(P,k).applyMatrix4(o.matrixWorld);if(test(v.x,v.y,v.z)){hit++;if(hit>3)break;}}}
    if(hit)out.push({vis:pv,type:o.type,geo:g.type,n:P.count,cnt:o.count,mat:o.material&&(o.material.type+' '+(o.material.color?o.material.color.getHexString():'')),ud:JSON.stringify(o.userData).slice(0,80),par:o.parent&&o.parent.type,pud:o.parent&&JSON.stringify(o.parent.userData).slice(0,60),gp:JSON.stringify(g.parameters||{}).slice(0,80)});});
   return out;},[S,D,+(process.env.Y0||-.2),+(process.env.Y1||2)]);console.log(JSON.stringify(r,null,0).replace(/\},\{/g,'},\n{'));
 }finally{console.log('errs',JSON.stringify(errs.slice(0,10)));await br.close();}})();
