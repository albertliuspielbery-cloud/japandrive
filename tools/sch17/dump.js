// [1.7-SCH] 開發用：把通學路的靜態街景網格（房子、樹、植栽、路面…）與路線倒出來，離線分析三角形（不必一直排瀏覽器）。
// 用法：flock … node tools/sch17/dump.js [off,on] → tools/work/sch17/dump/<off|on>/{meta.json,<i>.bin}（bin＝每三角形 9 個 float 世界座標＋3 個 float 法線）
const {open}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const HQS=(process.argv[2]||'off,on').split(',');
(async()=>{for(const hq of HQS){const OUT=path.join(env.WORK,'sch17','dump',hq);fs.rmSync(OUT,{recursive:true,force:true});fs.mkdirSync(OUT,{recursive:true});
 const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'other',tires:'summer',quality:'high',hq,car:'yaris',tod:'day',weather:'clear'});
 const {br,pg,errs}=await open(390,844,1,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.lang','zh');}`});
 try{await pg.waitForTimeout(1500);const meta=await pg.evaluate(async hq=>{const D=window.__dojo,E=window.__ev,T=window.THREE;if(E('settings').hq!==hq)E('hqSetLevel')(hq);D.manual=true;D.sch17.SCH.noCull=1;D.sch17.seed(12345);const i=D.LEVELS.findIndex(l=>l.key==='school17');D.openBrief(i);D.startLevel(i);for(let n=0;n<30;n++)D.runFrame(1/60,{thr:0,brk:1,steer:0});await new Promise(r=>setTimeout(r,2500));
   const out=[];window.__M=[];const nm=new Map(),MAT=E('MAT');for(const k in MAT)nm.set(MAT[k],k);const world=E('world');world.updateMatrixWorld(true);
   world.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||!o.geometry.attributes.position)return;let p=o,dyn=false;const ch=[];while(p&&p!==world){if(p.userData.dims)dyn=true;ch.push(Object.keys(p.userData).slice(0,5).join('+')+(p.name?':'+p.name:''));p=p.parent;}if(dyn)return;const g=o.geometry,ix=g.index,n=(ix?ix.count:g.attributes.position.count)/3;if(n<400)return;
     const m=Array.isArray(o.material)?o.material[0]:o.material;window.__M.push(o);out.push({n,vis:o.visible,mat:nm.get(m)||m.type,map:!!m.map,side:m.side,alphaTest:m.alphaTest,transparent:m.transparent,ud:ch.join(' < '),dr:[g.drawRange.start,g.drawRange.count===Infinity?-1:g.drawRange.count]});});
   const inst=[];const add=o=>{if(o.isInstancedMesh)inst.push({n:o.count,t:(o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count)/3,mat:o.material.type,ud:Object.keys(o.userData).join('+'),name:o.name});};world.traverse(add);E('scene').children.forEach(c=>{if(c!==world)c.traverse(add);});
   const st=(E('V23C').stat||[]).reduce((a,q)=>{a[q.type]=(a[q.type]||0)+1;return a;},{});
   return{mesh:out,inst,st,pts:E('pts').map(p=>[+p.x.toFixed(3),+p.y.toFixed(3),+p.z.toFixed(3),+(p.h||0).toFixed(5)]),fog:E('scene').fog.density,cam:[E('camera').fov,E('camera').far]};},hq);
  fs.writeFileSync(path.join(OUT,'meta.json'),JSON.stringify(meta));
  for(let i=0;i<meta.mesh.length;i++){const b=await pg.evaluate(i=>{const o=window.__M[i],g=o.geometry,P=g.attributes.position,N=g.attributes.normal,ix=g.index,n=(ix?ix.count:P.count)/3,F=new Float32Array(n*12),v=new window.THREE.Vector3(),M=o.matrixWorld,nm=new window.THREE.Matrix3().getNormalMatrix(M);
     for(let t=0;t<n;t++){for(let k=0;k<3;k++){const j=ix?ix.getX(t*3+k):t*3+k;v.fromBufferAttribute(P,j).applyMatrix4(M);F[t*12+k*3]=v.x;F[t*12+k*3+1]=v.y;F[t*12+k*3+2]=v.z;}if(N){v.fromBufferAttribute(N,ix?ix.getX(t*3):t*3).applyMatrix3(nm).normalize();F[t*12+9]=v.x;F[t*12+10]=v.y;F[t*12+11]=v.z;}}
     const u=new Uint8Array(F.buffer);let s='';for(let q=0;q<u.length;q+=32768)s+=String.fromCharCode.apply(null,u.subarray(q,q+32768));return btoa(s);},i);fs.writeFileSync(path.join(OUT,i+'.bin'),Buffer.from(b,'base64'));}
  console.log(hq,meta.mesh.length,'meshes',meta.mesh.reduce((a,m)=>a+m.n,0),'tris');
 }catch(e){console.log('ERR',e);}console.log('errs',JSON.stringify(errs.slice(0,5)));await br.close();}})();
