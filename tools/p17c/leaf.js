// 診斷：鼻端後面那一塊（s sN～sN+30、d 3.4～12、離地 0.3～4 m）還有哪些三角形
const T=require('./tlib');
(async()=>{const {pg,ctx}=await T.page({hq:'on'});const r=await pg.evaluate(()=>{const Ev=window.__ev,D=window.__dojo,THREE=window.THREE;D.manual=true;const i=D.LEVELS.findIndex(l=>l.key==='icmiss17');D.startLevel(i);Ev('placeSim(2425,6.2,0,11)');for(let n=0;n<30;n++)D.runFrame(1/60,{thr:0.1,brk:0,steer:0});
 const sc=Ev('scene'),g=Ev('EX_IC')[0].g,p=Ev('posAt')(g.sN,0),f=Ev('gFwd')(p.h),l=Ev('gLeft')(p.h),V=new THREE.Vector3(),M=new THREE.Matrix4(),out={};sc.updateMatrixWorld(true);
 const test=(x,y,z)=>{const dx=x-p.x,dz=z-p.z,s=dx*f[0]+dz*f[1],d=dx*l[0]+dz*l[1],h=y-p.y;return s>2&&s<40&&d>3.4&&d<12&&h>0.3&&h<4?[+s.toFixed(1),+d.toFixed(2),+h.toFixed(2)]:null;};
 sc.traverse(o=>{if(!o.visible||!o.geometry||!o.geometry.attributes||!o.geometry.attributes.position)return;let q=o;const ch=[];while(q){if(!q.visible)return;ch.push((q.name||q.type)+':'+Object.keys(q.userData||{}).join('+'));q=q.parent;}if(ch.some(c=>/fk17/.test(c)))return;
  const A=o.geometry.attributes.position,N=o.isInstancedMesh?o.count:1;let c=0,ex=[];const step=o.isInstancedMesh?Math.max(1,Math.floor(A.count/12)):1;
  for(let k=0;k<N;k++){if(o.isInstancedMesh){o.getMatrixAt(k,M);if(M.elements[0]===0&&M.elements[5]===0&&M.elements[10]===0)continue;M.premultiply(o.matrixWorld);}else M.copy(o.matrixWorld);
   for(let v=0;v<A.count;v+=step){V.fromBufferAttribute(A,v).applyMatrix4(M);const t=test(V.x,V.y,V.z);if(t){c++;if(ex.length<4)ex.push(t);}}}
  if(c){const m=Array.isArray(o.material)?o.material[0]:o.material;out[ch.slice(0,3).join(' < ')+' | '+o.geometry.type+' '+A.count+(o.isInstancedMesh?' I'+N:'')+(o.isPoints?' PTS':'')+' | '+m.type+' '+(m.color?m.color.getHexString():'')+(m.alphaTest?' a'+m.alphaTest:'')+' idx'+(o.geometry.index?1:0)]={c,ex};}});return out;});
 for(const k in r)console.log(k,JSON.stringify(r[k]));await ctx.close();await T.close();})().catch(e=>{console.log('ERR',e.message);process.exit(1);});
