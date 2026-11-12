// [1.2-N5] 盤點：每關玩家車能碰到（不被牆擋住）的「實體」模型（高度在保險桿範圍、貼地），用 bounding box 粗估
const {open}=require('../hq/lib.js');const fs=require('fs');
(async()=>{const {br,pg,errs}=await open(900,560,1);
const keys=(process.env.KEYS||'').split(',').filter(Boolean);
const R=await pg.evaluate(async(keys)=>{const E=window.__ev,D=window.__dojo;const out={};
 const all=keys.length?keys:D.LEVELS.filter(l=>!l.quiz).map(l=>l.key);
 for(const k of all){const i=D.LEVELS.findIndex(l=>l.key===k);if(i<0)continue;D.manual=true;try{D.startLevel(i);D.runFrame(1/60,{thr:0,brk:1,steer:0});}catch(e){out[k]={err:String(e)};continue;}
  const r=E(`(()=>{const res={n:0,cats:{},ex:[],big:[]};const P=pts;const N=P.length;
   // grid of road points for global nearest
   const G=new Map(),K=(x,z)=>Math.floor(x/10)+','+Math.floor(z/10);for(let i=0;i<N;i++){const p=P[i],kk=K(p.x,p.z);let a=G.get(kk);if(!a)G.set(kk,a=[]);a.push(i);}
   const near=(x,z)=>{let b=-1,bd=1e18;const cx=Math.floor(x/10),cz=Math.floor(z/10);for(let r=0;r<=3&&b<0;r++)for(let a=-r;a<=r;a++)for(let c=-r;c<=r;c++){const L2=G.get((cx+a)+','+(cz+c));if(!L2)continue;for(const i of L2){const p=P[i],d=(p.x-x)**2+(p.z-z)**2;if(d<bd){bd=d;b=i;}}}return b;};
   const sd=(x,z)=>{const i=near(x,z);if(i<0)return null;const l=locate(x,z,i);return[l.s,l.d,l.y];};
   const drive=(s,d)=>{if(s<-5||s>totalLen+5)return false;for(let e=-1.1;e<=1.1;e+=0.275){const dd=d+e;let w=wallAt(s,dd);if(w&&WA.kind==='snow'&&WA.p<0.6)w=false;if(!w&&Math.abs(dd)<OPEN_D+2)return true;}return false;};
   const bb=new THREE.Box3(),m=new THREE.Matrix4(),v=new THREE.Vector3();
   const test=(b,tag,o)=>{const w=b.max.x-b.min.x,dp=b.max.z-b.min.z,h=b.max.y-b.min.y;if(h<0.35)return;
    const cx=(b.min.x+b.max.x)/2,cz=(b.min.z+b.max.z)/2;const c=sd(cx,cz);if(!c)return;const[s,d,y]=c;
    if(b.min.y>y+1.0||b.max.y<y+0.35)return;   // 不在保險桿高度
    if(Math.max(w,dp)>40){if(Math.abs(d)<15)res.big.push([tag,Math.round(s),+d.toFixed(1),+w.toFixed(0),+dp.toFixed(0)]);return;}
    let hit=false;for(const fx of[0,.5,1])for(const fz of[0,.5,1]){const q=sd(b.min.x+w*fx,b.min.z+dp*fz);if(q&&Math.abs(q[0]-s)<30&&drive(q[0],q[1])){hit=true;}}
    if(!hit)return;const cat=(w<0.9&&dp<0.9)?(h>2?'pole':'small'):(Math.max(w,dp)<7&&h<2.6)?'carlike':'large';
    res.n++;res.cats[cat]=(res.cats[cat]||0)+1;if(res.ex.length<60)res.ex.push([cat,tag,Math.round(s),+d.toFixed(1),+w.toFixed(1),+dp.toFixed(1),+h.toFixed(1)]);};
   scene.updateMatrixWorld(true);
   scene.traverse(o=>{if(!(o.isMesh||o.isInstancedMesh))return;let p=o,vis=true;while(p){if(!p.visible){vis=false;break;}p=p.parent;}if(!vis)return;
    if(o===car||(function(){let q=o;while(q){if(q===car)return true;q=q.parent;}return false;})())return;
    if(o.material===MAT.terrain)return;const g=o.geometry;if(!g)return;if(!g.boundingBox)g.computeBoundingBox();
    let q=o,tag='';while(q&&!tag){if(q.userData&&q.userData.dims)tag='CAR';q=q.parent;}tag=tag||(o.isInstancedMesh?'inst':'mesh')+':'+(g.type||'')+':'+(o.name||'')+':'+(o.parent&&o.parent.name||'');
    if(o.isInstancedMesh){for(let k=0;k<o.count;k++){o.getMatrixAt(k,m);m.premultiply(o.matrixWorld);bb.copy(g.boundingBox).applyMatrix4(m);test(bb,tag,o);}}
    else{bb.copy(g.boundingBox).applyMatrix4(o.matrixWorld);test(bb,tag,o);}});
   return res;})()`);
  out[k]=r;}
 return out;},keys);
fs.writeFileSync(process.env.OUT||'/tmp/claude-0/-home-claude/d72bc013-a48b-59ba-be81-a72577b3ba1a/scratchpad/probe.json',JSON.stringify(R,null,0));
for(const k in R){const r=R[k];if(r.err){console.log(k,'ERR',r.err);continue;}console.log(k.padEnd(10),r.n,JSON.stringify(r.cats),'big',r.big.length);}
console.log('errs',errs.slice(0,5));await br.close();})();
