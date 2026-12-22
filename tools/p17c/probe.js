// 診斷：匝道外側邊界內 0.2 m 往下打到什麼
const T=require('./tlib');
(async()=>{const {pg,ctx}=await T.page({hq:'on'});const r=await pg.evaluate(()=>{const Ev=window.__ev,D=window.__dojo,THREE=window.THREE;D.manual=true;const i=D.LEVELS.findIndex(l=>l.key==='icmiss17');D.startLevel(i);for(let n=0;n<4;n++)D.runFrame(1/60,{thr:0,brk:0,steer:0});
 const world=Ev('world'),posAt=Ev('posAt'),g=Ev('EX_IC')[0].g,ms=[];world.traverse(o=>{if(o.isMesh&&o.visible)ms.push(o);});world.updateMatrixWorld(true);const ray=new THREE.Raycaster(),dn=new THREE.Vector3(0,-1,0),out=[];
 for(let s=2550;s<2580;s+=1.5){const p=posAt(s,g.wallOut(s)-0.2);ray.set(new THREE.Vector3(p.x,p.y+0.5,p.z),dn);ray.far=2;const h=ray.intersectObjects(ms,false).slice(0,3).map(h=>[(h.object.name||h.object.geometry.type)+'/'+(h.object.material.color?h.object.material.color.getHexString():'')+'/'+Object.keys(h.object.userData).join('+')+'/'+(h.object.isInstancedMesh?'I':''),+(h.point.y-p.y).toFixed(3)]);out.push([s,+g.wallOut(s).toFixed(2),h]);}return out;});
 for(const x of r)console.log(JSON.stringify(x));await ctx.close();await T.close();})();
