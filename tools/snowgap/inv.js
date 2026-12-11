// [1.5-SNOWGAP] 盤點：有雪牆的關卡裡，路邊「車開得進去的入口」（便利商店、加油站、店家停車場、民宅車庫…）被雪牆擋住多少
// 用法：flock /home/claude/wk/chromium.lock node tools/snowgap/inv.js [off|on] [關卡,…]  → 印 JSON 一行一關，存 tools/work/snowgap/inv_<hq>.json
// APP_HTML 指到改前的打包＝改前
const {open}=require('../hq/lib');const fs=require('fs'),path=require('path'),env=require('../lib/env');
const HQ=process.argv[2]||'off',ONLY=(process.argv[3]||'').split(',').filter(Boolean);
const PROBE=`window.__sgInv=function(){const out={key:L.key,name:L.name,hq:hqLevel(),ents:[]};if(!v22wLevelOk(L)||!VISD.sides[0])return out;
 const posAtF=posAt,N=pts.length;
 const wallTop=(s,sd)=>{const o=VISD.sides[sd>0?0:1];if(!o)return 0;const r=Math.max(0,Math.min(N-1,Math.round(s))),py=pts[r].y;let t=0;for(let c=1;c<Math.min(o.cols,7);c++)t=Math.max(t,o.pos[(r*o.cols+c)*3+1]-py);return t;};
 const ents=[];
 for(const[k,s,sd]of VIS2.siteList||[])if(k==='konbini'||k==='gas')ents.push({k,src:(VIS2.hqSites||[]).length?'hq':'std',s,sd});
 for(const e of V25.dbg||[]){const[k,s,x]=e;if(k==='store')ents.push({k,src:HQ_.on?'hq':'v25',s,sd:x});else if(k==='hok'||k==='villa'||k==='minka'||k==='arc')ents.push({k,src:'v25',s,sd:Math.sign(x),dc:Math.abs(x)});}
 // 實體：合併網格的頂點（|d| 3.9–12.5、比地形高 0.3 m 以上）、InstancedMesh 的位置
 const meshes=[];world.updateMatrixWorld(true);world.traverse(o=>{if(!o.visible)return;if(!(o.isMesh||o.isInstancedMesh)||!o.geometry||!o.geometry.attributes.position)return;const m=Array.isArray(o.material)?o.material[0]:o.material;
  if(m===MAT.terrain||m===MAT.road||m===MAT.roadGloss||m===MAT.roadWet)return;if(o.geometry.type==='PlaneGeometry'&&o.geometry.parameters.width>100)return;meshes.push(o);});
 const V=new THREE.Vector3(),M=new THREE.Matrix4();
 for(const e of ents){const half=e.k==='konbini'?7:e.k==='gas'?6.5:e.k==='store'?8:4.5;e.s0=e.s-half;e.s1=e.s+half;
  let wmax=0,wsum=0,n=0,blk=0;for(let s=Math.ceil(e.s0);s<=e.s1;s++){const t=wallTop(s,e.sd);wmax=Math.max(wmax,t);wsum+=t;n++;if(wallAt(s,e.sd*5))blk++;}
  e.wallMax=+wmax.toFixed(2);e.wallAvg=+(wsum/n).toFixed(2);e.blocked=Math.round(blk/n*100);e.cross=CR.some(c=>c>e.s0-12&&c<e.s1+2);e.bridge=BR.some(b=>b[0]<e.s1&&b[1]>e.s0);
  const p0=pts[Math.round(e.s)],ch=Math.cos(p0.h),sh=Math.sin(p0.h);const cells=new Map();
  for(const o of meshes){const g=o.geometry;if(!g.boundingSphere)g.computeBoundingSphere();const bs=g.boundingSphere;V.copy(bs.center).applyMatrix4(o.matrixWorld);
   const rr=bs.radius*o.matrixWorld.getMaxScaleOnAxis()+30;if(!o.isInstancedMesh&&(V.x-p0.x)**2+(V.z-p0.z)**2>rr*rr)continue;
   const add=(x,y,z,tag)=>{const dx=x-p0.x,dz=z-p0.z,d=dx*ch-dz*sh,ds=dx*sh+dz*ch;if(d*e.sd<3.9||d*e.sd>12.5||Math.abs(ds)>half+3)return;const hy=y-p0.y;if(hy<.3)return;
    const key=tag+':'+Math.round(ds)+':'+Math.round(d*e.sd);const c=cells.get(key);if(!c||c<hy)cells.set(key,+hy.toFixed(2));};
   const nm=(o.material&&o.material.type||'')+(o.userData&&o.userData.v21s?'/v21s':'')+(o.userData&&o.userData.v25?'/v25':'')+(o.isInstancedMesh?'/inst':'')+(o.name?'/'+o.name:'');
   if(o.isInstancedMesh){const n=o.count;for(let i=0;i<n;i++){o.getMatrixAt(i,M);M.premultiply(o.matrixWorld);V.setFromMatrixPosition(M);add(V.x,V.y+.31,V.z,nm);}continue;}
   const P=g.attributes.position;if(P.count>400000)continue;for(let i=0;i<P.count;i++){V.fromBufferAttribute(P,i).applyMatrix4(o.matrixWorld);add(V.x,V.y,V.z,nm);}}
  const objs={};for(const[k,v]of cells){const[t,ds,d]=k.split(':');const a=objs[t]||(objs[t]={n:0,dMin:99,hMax:0,ds:[99,-99]});a.n++;a.dMin=Math.min(a.dMin,+d);a.hMax=Math.max(a.hMax,v);a.ds[0]=Math.min(a.ds[0],+ds);a.ds[1]=Math.max(a.ds[1],+ds);}
  e.objs=objs;e.s=+e.s.toFixed(1);e.s0=+e.s0.toFixed(1);e.s1=+e.s1.toFixed(1);out.ents.push(e);}
 return out;};`;
(async()=>{const {br,pg,errs}=await open(390,844,1);await pg.evaluate(c=>window.__ev(c),PROBE);
 const keys=await pg.evaluate(()=>window.__dojo.LEVELS.map(l=>l.key));const all=[];
 for(const key of keys){if(ONLY.length&&!ONLY.includes(key))continue;
  const r=await pg.evaluate(([key,hq])=>{const E=window.__ev,D=window.__dojo;D.manual=true;E(`settings.hq='${hq}';HQL.drop=0;hqRefresh()`);const idx=D.LEVELS.findIndex(l=>l.key===key);
   try{D.openBrief(idx);D.startLevel(idx);D.runFrame(1/30,{thr:0,brk:1,steer:0});}catch(e){return{key,err:String(e)};}return E('__sgInv()');},[key,HQ]);
  if(!r.ents||!r.ents.length){if(r.err)console.log(JSON.stringify(r));continue;}all.push(r);console.log(JSON.stringify(r));}
 fs.mkdirSync(path.join(env.WORK,'snowgap'),{recursive:true});fs.writeFileSync(path.join(env.WORK,'snowgap',`inv_${HQ}${process.env.TAG||''}.json`),JSON.stringify(all,null,1));
 console.log('errs',errs.slice(0,3));await br.close();})();
