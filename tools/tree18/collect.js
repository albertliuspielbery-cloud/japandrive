// [1.8-TREE] 頁面裡收集「針葉樹」：每一套種樹的系統 → [{sys,sp,x,z,H 樹高 m,R 樹冠半徑 m,r 樹幹半徑 m,d 離路中心 m,s}]。測試（ttree18）和盤點（census.js）共用
// 用法：await pg.evaluate(COLLECT)（裝 window.__trees）；之後 window.__trees()＝目前這一關
module.exports=function(){const E=window.__ev;E(`(()=>{
 const SP=['杉','檜','赤松','椴松','蝦夷松'],top=new Map(),box=g=>{let b=top.get(g.attributes.position);if(b)return b;const P=g.attributes.position,tk=g.attributes.vtk;let y=0,r=0,rt=0;for(let i=0;i<P.count;i++){const q=Math.hypot(P.getX(i),P.getZ(i));y=Math.max(y,P.getY(i));if(!(tk&&tk.getX(i)>.5))r=Math.max(r,q);if(P.getY(i)<.35)rt=Math.max(rt,q);}b=[y,r,rt];top.set(g.attributes.position,b);return b;};
 // VIS4 shader 的樹形（寬、頂高）：0 杉 1 檜 2 赤松 3 椴松 4 蝦夷松
 const W4=[.8,1.0,1.6,.62,.82];
 window.__trees=()=>{if(!world)return[];const out=[],M=new THREE.Matrix4(),P=new THREE.Vector3(),Q=new THREE.Quaternion(),S=new THREE.Vector3();
  const co=[];for(let i=0;i<pts.length;i+=6)co.push(i);const loc=(x,z)=>{if(L.pad)return[0,0];let b=0,bd=1e18;for(const i of co){const q=pts[i],dd=(q.x-x)**2+(q.z-z)**2;if(dd<bd){bd=dd;b=i;}}const l=locate(x,z,b);return[l.s,l.d];};
  const add=(sys,sp,geo,im,i,o)=>{o=o||{};const gb=box(geo),hv=o.hv||1,wv=o.wv||1;const[s,d]=loc(P.x,P.z);out.push({sys,sp,x:P.x,y:P.y,z:P.z,H:(o.top||gb[0])*S.y*hv,R:gb[1]*S.x*(o.w||1)*wv,sx:S.x,sy:S.y,sz:S.z,s,d,i,yaw:Q.y,on:!im||i<(im.userData.nkTree?Math.round(im.userData.full*(NK.kt??.8)*(QL.trees??1)):im.userData.full?Math.round(im.userData.full*QL.trees):im.count)});};
  const each=(im,n,f,arr)=>{for(let i=0;i<n;i++){if(arr)M.fromArray(arr,i*16);else im.getMatrixAt(i,M);const e=M.elements;if(Math.abs(e[0])+Math.abs(e[5])+Math.abs(e[10])<1e-5)continue;M.decompose(P,Q,S);f(i);}};
  const lent=LB.tree&&LB.tree.w===world?LB.tree.lent:[],back=[];for(const o of lent){back.push([o.im,o.i,o.im.instanceMatrix.array.slice(o.i*16,o.i*16+16)]);o.im.instanceMatrix.array.set(o.m,o.i*16);}   // 近景借走的樹先當作還在原處
  const seen=new Set(),s2on=S2.swOn;
  world.traverse(im=>{if(!im.isInstancedMesh||seen.has(im)||im.userData.lbTree)return;seen.add(im);const u=im.userData,g=u.visHi||im.geometry,vtp=g.attributes.vtp;
   if(im.material===MAT.tree&&vtp){if(!im.visible&&u.v19&&s2on)return;each(im,u.full||im.instanceMatrix.count,i=>{const sp=vtp.getX(i);if(sp>4.5)return;const z=vtp.getZ(i);add(u.v19?'v19':'分層樹',SP[Math.round(sp)],TREE_GEO,im,i,{hv:vtp.getW(i),wv:z<1?1:Math.floor(z)/100,w:W4[Math.round(sp)],top:sp>1.5&&sp<2.5?7.4:0});});}
   else if(u.f24){let sp='';const G=F24.trees.geo;for(const k in G)if(G[k].hi===u.f24.hi)sp=k;if(!/^(cedar|larch|hdfir)$/.test(sp))return;each(im,u.full,i=>add(u.nkTree?'山坡樹':'F24',sp,u.f24.hi,im,i));}
   else if(u.hq&&u.hq.hi){let sp='';for(const k in HQ_.geo)if(HQ_.geo[k].hi===u.hq.hi)sp=k;if(/^(cedar|larch|hinoki)$/.test(sp))each(im,im.instanceMatrix.count,i=>add('街景樹',sp,u.hq.hi,im,i));}
   else if(u.s2t&&/^(cedar|hinoki|larch)$/.test(u.s2t.sp))each(im,u.s2t.full,i=>add('葉片卡樹',u.s2t.sp,u.s2t.hi,im,i));
   else if(u.nis==='forest'){const n=im.geometry.attributes.position.count;const gb=box(im.geometry);if(n!==NIS_BARE_N())each(im,im.instanceMatrix.count,i=>add('二世谷林',gb[1]>2&&n>100?'針葉近':'針葉遠',im.geometry,im,i));}
  });
  for(const q of R2.on||R2.tims.length?R2.tims:[])if(/^(cedar|larch|hinoki)$/.test(q.sp)&&q.hi.parent)each(null,q.N,i=>add('街景樹',q.sp,q.hi.geometry,null,i),q.mx);
  for(const c of typeof WD18!=='undefined'&&WD18.bk||[]){const[s,d]=loc(c[0],c[2]);out.push({sys:'烤進地形的杉林',sp:'cedar',x:c[0],y:c[1],z:c[2],H:c[4],H0:c[3],R0:c[6],R:c[6]*c[5],sx:c[5],sy:c[4]/c[3],sz:c[5],s,d,i:0});}
  for(const b of back)b[0].instanceMatrix.array.set(b[2],b[1]*16);
  return out;};
 let bareN=0;window.NIS_BARE_N=()=>bareN||(bareN=nisTreeGeo(2).attributes.position.count);
})()`);};
