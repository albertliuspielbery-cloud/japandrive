// [1.4.1-SIGNPOLE] 路邊標誌牌面有沒有被擋住（支柱、門架橫樑、旁邊的東西）：從駕駛座看過去，用射線檢查牌面中間的點
// 用法（先 cd tools && node gen_pages.js && cd .. && python3 app/mkapp.py）：
//   flock /home/claude/wk/chromium.lock node tools/signpole/probe.js [輸出.json]
//   LV=fuji,kyoto（預設全部有路的關卡）；HQ=off（或 on／ultra）；APP_HTML 指到改前的打包＝改前
// 牌面＝有貼圖、4 個頂點一組的平面（含合併成一個 mesh 的看板、InstancedMesh），離地 0.9 m 以上、在路邊 12 m 內、正面朝來車。
// 眼睛＝自己車道（LANE）牌面前 25 m、12 m，離地 1.2 m；每個牌面中間 60%（5×5 點）打射線，先打到別的東西＝被擋。
const OUT=process.argv[2]?require('path').resolve(process.argv[2]):null;const {open}=require('../hq/lib');const fs=require('fs');
const HQ=process.env.HQ||'off';
(async()=>{const {br,pg,errs}=await open(400,700,1,{init:`try{localStorage.setItem('snowdojo.settings',JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:'${HQ}',car:'yaris',tod:'day',weather:'clear'}));localStorage.setItem('snowdojo.tut','1');}catch(e){}`});
 const res={};
 try{const keys=await pg.evaluate(()=>window.__dojo.LEVELS.filter(l=>!l.quiz&&!l.pad).map(l=>l.key));
  const LV=process.env.LV?process.env.LV.split(','):keys;
  for(const key of LV){const r=await pg.evaluate(async(key)=>{const E=window.__ev,D=window.__dojo;const i=D.LEVELS.findIndex(l=>l.key===key);if(i<0)return{err:'no level'};
    D.manual=true;D.startLevel(i);for(let n=0;n<3;n++){D.runFrame(1/30,{thr:0,brk:0,steer:0});E('frame()');}
    const THREE=E('THREE'),world=E('world'),posAt=E('posAt'),pts=E('pts'),car=E('car'),LANE=E('LANE');world.updateMatrixWorld(true);
    const vis=o=>{for(let q=o;q;q=q.parent){if(!q.visible)return false;if(q===world)return true;}return false;};
    const inCar=o=>{for(let q=o;q;q=q.parent)if(q===car)return true;return false;};
    const near=(x,z)=>{let b=0,bd=1e18;for(let k=0;k<pts.length;k+=1){const p=pts[k],d=(p.x-x)**2+(p.z-z)**2;if(d<bd){bd=d;b=k;}}return b;};
    const faces=[],A=new THREE.Vector3(),B=new THREE.Vector3(),C=new THREE.Vector3(),Dv=new THREE.Vector3(),M=new THREE.Matrix4(),MI=new THREE.Matrix4();
    const quad=(o,P,k,Mw)=>{A.fromBufferAttribute(P,k).applyMatrix4(Mw);B.fromBufferAttribute(P,k+1).applyMatrix4(Mw);C.fromBufferAttribute(P,k+2).applyMatrix4(Mw);
     const w=A.distanceTo(B),h=A.distanceTo(C);if(w<.25||h<.2||w>8||h>4)return;const ctr=new THREE.Vector3().addVectors(B,C).multiplyScalar(.5);
     const n=new THREE.Vector3().subVectors(C,A).cross(new THREE.Vector3().subVectors(B,A)).normalize();if(Math.abs(n.y)>.5)return;
     const ix=near(ctr.x,ctr.z),p=pts[ix],fx=Math.sin(p.h),fz=Math.cos(p.h),lat=(ctr.x-p.x)*Math.cos(p.h)-(ctr.z-p.z)*Math.sin(p.h);
     if(Math.abs(lat)>12||ctr.y-p.y<.9)return;const facing=-(n.x*fx+n.z*fz);const dbl=o.material.side===THREE.DoubleSide;if(facing<.6&&!(dbl&&facing<-.6))return;
     faces.push({o,a:A.clone(),u:new THREE.Vector3().subVectors(B,A),v:new THREE.Vector3().subVectors(C,A),ctr,s:ix,lat:+lat.toFixed(2),w:+w.toFixed(2),h:+h.toFixed(2),y:+(ctr.y-p.y).toFixed(2)});};
    world.traverse(o=>{if(!o.isMesh||!vis(o)||inCar(o))return;const m=o.material;if(!m||Array.isArray(m)||!m.map)return;const P=o.geometry&&o.geometry.attributes.position;if(!P||P.count>64||P.count%4)return;
     if(o.isInstancedMesh){if(P.count!==4)return;for(let j=0;j<o.count;j++){o.getMatrixAt(j,M);MI.multiplyMatrices(o.matrixWorld,M);quad(o,P,0,MI);}}else for(let k=0;k<P.count;k+=4)quad(o,P,k,o.matrixWorld);});
    // 擋住的候選：所有看得到的 mesh（不含玩家車、天空、太大的網格）
    const cands=[];world.traverse(o=>{if(!o.isMesh||!vis(o)||inCar(o))return;const g=o.geometry;if(!g||!g.attributes.position)return;const tri=(g.index?g.index.count:g.attributes.position.count)/3;if(tri>80000)return;if(!g.boundingSphere)g.computeBoundingSphere();cands.push(o);});
    const rc=new THREE.Raycaster(),S=new THREE.Sphere(),seg=new THREE.Line3(),cp=new THREE.Vector3(),out=[];
    const MN=new Map();try{const MAT=E('MAT');for(const k in MAT)MN.set(MAT[k],k);}catch(e){}
    const desc=(o,iid)=>{const m=o.material,g=o.geometry,gp=g.parameters||{};let ip='';if(o.isInstancedMesh&&iid!=null){o.getMatrixAt(iid,M);const q=new THREE.Vector3().setFromMatrixPosition(M).applyMatrix4(o.matrixWorld);const j=near(q.x,q.z),pp=pts[j];ip='[s'+j+' d'+((q.x-pp.x)*Math.cos(pp.h)-(q.z-pp.z)*Math.sin(pp.h)).toFixed(1)+']';}return (MN.has(m)?'MAT.'+MN.get(m)+' ':'')+ip+(o.isInstancedMesh?'I:':'')+g.type+(gp.radiusTop!=null?'(r'+(+gp.radiusTop).toFixed(3)+',h'+(+gp.height).toFixed(2)+')':gp.width!=null?'('+(+gp.width).toFixed(2)+'x'+(+gp.height).toFixed(2)+(gp.depth!=null?'x'+(+gp.depth).toFixed(2):'')+')':'')+'/'+(m&&m.type||'?')+(m&&m.color?'#'+m.color.getHexString():'')+(m&&m.map?'+map':'');};
    for(const F of faces){const row={s:F.s,lat:F.lat,y:F.y,w:F.w,h:F.h,face:desc(F.o),eyes:[]};
     for(const back of[25,12]){const sE=F.s-back;if(sE<1)continue;const e=posAt(sE,LANE),eye=new THREE.Vector3(e.x,e.y+1.2,e.z);
      seg.set(eye,F.ctr);const L=[];for(const o of cands){if(o===F.o)continue;const g=o.geometry;
       if(o.isInstancedMesh){let hit=false;const r0=g.boundingSphere.radius;for(let j=0;j<o.count&&!hit;j++){o.getMatrixAt(j,M);MI.multiplyMatrices(o.matrixWorld,M);S.center.copy(g.boundingSphere.center).applyMatrix4(MI);seg.closestPointToPoint(S.center,true,cp);if(cp.distanceTo(S.center)<r0*MI.getMaxScaleOnAxis()+1.5)hit=true;}if(hit)L.push(o);continue;}
       S.copy(g.boundingSphere).applyMatrix4(o.matrixWorld);seg.closestPointToPoint(S.center,true,cp);if(cp.distanceTo(S.center)<S.radius+1.5)L.push(o);}
      let blk=0,n=0;const who={};
      for(const fu of[.2,.35,.5,.65,.8])for(const fv of[.2,.35,.5,.65,.8]){const P=F.a.clone().addScaledVector(F.u,fu).addScaledVector(F.v,fv),dir=P.clone().sub(eye),dist=dir.length();dir.normalize();
       rc.set(eye,dir);rc.far=dist-.015;const hs=rc.intersectObjects(L,false);n++;if(hs.length){blk++;const h0=hs[0],k=desc(h0.object)+' @'+(dist-h0.distance).toFixed(2)+'m';who[k]=(who[k]||0)+1;}}
      row.eyes.push({back,blk,n,who});}
     if(row.eyes.some(e=>e.blk))out.push(row);}
    let up=null;try{up=E('SGP.up');}catch(e){}return{faces:faces.length,blocked:out.length,list:out,up};},key);
   res[key]=r;console.log(key,'faces',r.faces,'blocked',r.blocked,r.err||'',r.up&&r.up.length?'raised '+JSON.stringify(r.up):'');for(const b of (r.list||[]))console.log('  s',b.s,'lat',b.lat,'y',b.y,b.w+'x'+b.h,b.face,JSON.stringify(b.eyes.map(e=>[e.back,e.blk+'/'+e.n,e.who])));}
 }finally{console.log('errs',JSON.stringify(errs.slice(0,5)));if(OUT)fs.writeFileSync(OUT,JSON.stringify(res,null,1));await br.close();}})();
