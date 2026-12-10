// [1.4.1-WARM] 路口街廓（TN.hqm）有沒有蓋到路：把場景裡的路面（路線 |d|≤3.85、柏油色平面／MAT.road 網格）跟街廓的平面三角形都畫到 0.5 m 格子，
//   數重疊的格子（依顏色分：人行道、地面、院子、柏油延長）。用法：LV=okinawa,city,rules,kyoto HQS=off,on node tools/fix141/tnroad.js
const {open}=require('../hitch/probe');
(async()=>{let bad=0;for(const HQ of (process.env.HQS||'off,on').split(',')){const {br,pg,errs}=await open();
 try{await pg.evaluate(HQ=>{window.__ev('hqSetLevel')(HQ);},HQ);
  for(const LV of (process.env.LV||'okinawa,city,rules,kyoto').split(',')){const r=await pg.evaluate(async([LV,ALL])=>{const E=window.__ev,D=window.__dojo,THREE=window.THREE;D.manual=true;D.startLevel(D.LEVELS.findIndex(l=>l.key===LV));
   for(let n=0;n<3;n++){D.runFrame(1/60,{thr:0,brk:1,steer:0});E('frame()');}
   const TN=E('TN'),m=TN.hqm,world=E('world'),MAT=E('MAT');if(!m)return{noHqm:true,J:TN.J.length};
   const C=.5,key=(x,z)=>Math.floor(x/C)+','+Math.floor(z/C),road=new Map(),cen=TN.J.map(J=>J.P(J.R,0)),near=(x,z)=>cen.some(c=>(x-c.x)**2+(z-c.z)**2<140*140);
   const tri=(ax,az,bx,bz,cx,cz,f)=>{const x0=Math.min(ax,bx,cx),x1=Math.max(ax,bx,cx),z0=Math.min(az,bz,cz),z1=Math.max(az,bz,cz);if(x1-x0>400||z1-z0>400)return;
    const s=(px,pz,qx,qz,rx,rz)=>(px-rx)*(qz-rz)-(qx-rx)*(pz-rz);
    for(let i=Math.floor(x0/C);i<=Math.floor(x1/C);i++)for(let j=Math.floor(z0/C);j<=Math.floor(z1/C);j++){const px=(i+.5)*C,pz=(j+.5)*C,d1=s(px,pz,ax,az,bx,bz),d2=s(px,pz,bx,bz,cx,cz),d3=s(px,pz,cx,cz,ax,az);
     if(!((d1<0||d2<0||d3<0)&&(d1>0||d2>0||d3>0)))f(i+','+j,px,pz);}};
   // 路面網格：柏油色的平面、MAT.road（路線網格）
   const asph=new Set([0x60656b,0x5d6268]);const v=new THREE.Vector3(),w=new THREE.Vector3(),u=new THREE.Vector3();let nRoadMesh=0;
   world.updateMatrixWorld(true);
   world.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o===m||o===TN.sgn||!o.geometry||!o.geometry.attributes.position)return;const mt=o.material;if(!mt||Array.isArray(mt))return;
    const isR=mt===MAT.road||(mt.color&&asph.has(mt.color.getHex())&&!mt.map);if(!isR)return;nRoadMesh++;const g=o.geometry,P=g.attributes.position,I=g.index;const n=I?I.count:P.count;
    for(let t=0;t<n;t+=3){const a=I?I.getX(t):t,b=I?I.getX(t+1):t+1,c=I?I.getX(t+2):t+2;v.fromBufferAttribute(P,a).applyMatrix4(o.matrixWorld);w.fromBufferAttribute(P,b).applyMatrix4(o.matrixWorld);u.fromBufferAttribute(P,c).applyMatrix4(o.matrixWorld);
     if(!near(v.x,v.z)&&!near(w.x,w.z)&&!near(u.x,u.z))continue;tri(v.x,v.z,w.x,w.z,u.x,u.z,k=>road.set(k,1));}});
   // 街廓：朝上的平面三角形（顏色分類）
   const P=m.geometry.attributes.position.array,Nn=m.geometry.attributes.normal.array,Cc=m.geometry.attributes.color.array,cat=c=>{const r=c[0];return r>.73&&r<.75?'sidewalk':r>.6&&r<.63?'pad/curb':r>.36&&r<.43?'asphalt':r>.4&&r<.45||r>.59&&r<.61?'ground':'other:'+r.toFixed(2);};
   const ov={},hit=[];for(let t=0;t<P.length/9;t++){const q=t*9;if(Nn[q+1]<.9)continue;const k=cat([Cc[q],Cc[q+1],Cc[q+2]]);
    tri(P[q],P[q+2],P[q+3],P[q+5],P[q+6],P[q+8],(kk,px,pz)=>{if(!road.has(kk))return;ov[k]=(ov[k]||0)+1;if(ALL&&k==='sidewalk'){let bj=0,bd=1e18;cen.forEach((c,j)=>{const d=(px-c.x)**2+(pz-c.z)**2;if(d<bd){bd=d;bj=j;}});const J=TN.J[bj],f=E('gFwd')(J.h),l=E('gLeft')(J.h),B=J.B;hit.push([bj,Math.round((px-B.x)*f[0]+(pz-B.z)*f[1]),Math.round((px-B.x)*l[0]+(pz-B.z)*l[1])].join(':'));return;}if(hit.length<6&&!hit.some(h=>h.k===k)){let bj=0,bd=1e18;cen.forEach((c,j)=>{const d=(px-c.x)**2+(pz-c.z)**2;if(d<bd){bd=d;bj=j;}});const J=TN.J[bj],f=E('gFwd')(J.h),l=E('gLeft')(J.h),B=J.B;hit.push({k,J:bj,xi:+((px-B.x)*f[0]+(pz-B.z)*f[1]).toFixed(1),la:+((px-B.x)*l[0]+(pz-B.z)*l[1]).toFixed(1),R:+J.R.toFixed(1)});}});}
   let hb=0,hn=0;for(const d of TN.dbg){if(d[0]!=='house')continue;hn++;const x=d[2],z=d[3],r=Math.min(d[4],d[5])/2-.3;let h=0;for(let i=Math.floor((x-r)/C);i<=Math.floor((x+r)/C);i++)for(let j=Math.floor((z-r)/C);j<=Math.floor((z+r)/C);j++){const px=(i+.5)*C,pz=(j+.5)*C;if((px-x)**2+(pz-z)**2<=r*r&&road.has(i+','+j))h++;}if(h)hb++;}ov.houseOnRoad=hb;ov.houses=hn;
   const hc={};if(ALL){for(const h of hit)hc[h]=(hc[h]||0)+1;}return{lvl:E('hqLevel()'),J:TN.J.length,roadCells:road.size,nRoadMesh,ov,hit:ALL?hc:hit};},[LV,!!process.env.ALL]);
   const n=Object.entries(r.ov||{}).filter(([k])=>k!=='asphalt'&&k!=='houses').reduce((a,[,b])=>a+b,0);/* 'asphalt'＝街廓自己的直走支路延長，接在原本 90 m 柏油後面（刻意重疊 0.3 m），不算蓋到路 */if(n>8)bad++;console.log((n>8?'FAIL':'PASS').padEnd(5),HQ,LV,'overlap m²='+(n*.25),JSON.stringify(r));}
 }finally{console.log('errs',JSON.stringify(errs.slice(0,3)));await br.close();}}console.log('SUMMARY tnroad bad='+bad);})();
