// 診斷：關卡建好後的警告、分支上殘留的東西
const T=require('./tlib');
(async()=>{const {pg,errs,ctx}=await T.page({hq:process.env.HQ||'on'});const warns=[];pg.on('console',m=>{if(m.type()==='warning'||m.type()==='warn')warns.push(m.text().slice(0,300));});
 for(const key of['jnav17','icmiss17']){const r=await pg.evaluate(key=>{const Ev=window.__ev,D=window.__dojo,THREE=window.THREE;D.manual=true;const i=D.LEVELS.findIndex(l=>l.key===key);D.startLevel(i);for(let n=0;n<4;n++)D.runFrame(1/60,{thr:0,brk:0,steer:0});
   const F=Ev('FK'),fkInB=Ev('fkInB'),fkLoc=Ev('fkLoc'),world=Ev('world'),M=new THREE.Matrix4(),P=new THREE.Vector3(),bad={};world.updateMatrixWorld(true);
   world.traverse(o=>{let p=o;while(p){if(p.userData&&(p.userData.fk17||p.userData.dims))return;p=p.parent;}if(!o.isInstancedMesh||!o.visible)return;for(let k=0;k<o.count;k++){o.getMatrixAt(k,M);if(M.elements[0]===0&&M.elements[5]===0&&M.elements[10]===0)continue;P.setFromMatrixPosition(M).applyMatrix4(o.matrixWorld);
     const b=F.B.find(b=>b.kind!=='box'&&fkInB(b,P.x,P.z));if(!b)continue;const l=fkLoc(P.x,P.z,b.kind==='sd'?(b.sp.s0+b.sp.s1)/2:b.X,400);if(Math.abs(l.d)<=Ev('BANK')+0.3)continue;
     const key=(o.name||'')+'|'+o.geometry.type+'|'+(o.material.type)+'|'+(o.material.color?o.material.color.getHexString():'')+'|'+(o.parent&&o.parent!==world?(o.parent.name||o.parent.type):'world')+'|'+o.count;bad[key]=bad[key]||[];if(bad[key].length<3)bad[key].push([b.id,+l.s.toFixed(1),+l.d.toFixed(1),+P.y.toFixed(2)]);}});
   return{err:Ev('FK.err'),nverr:Ev('NV.err'),exerr:Ev('EX.err'),bad};},key);console.log(key,JSON.stringify(r));}
 console.log('warns',JSON.stringify(warns.slice(0,12)));console.log('errs',JSON.stringify(errs.slice(0,5)));await ctx.close();await T.close();})();
