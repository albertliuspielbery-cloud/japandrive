// [1.9-ANI] 頁面內的量尺：把畫出來的動物真的頂點（骨頭算過的）放回世界座標，跟腳下的地面比 → 有沒有浮空、有沒有插進地下（單位 m）
//   window.__aniLow('monkey'|'deer'|'bear') → {low 最低點離地, a 前半身最低, b 後半身最低, top 最高點, e 倒了多少}；沒有被撞的就回 null
exports.src=`window.__aniLow=kind=>{const E=window.__ev,T=window.__dojo.ani19;if(!T)return null;const ANI=T.ANI,M=new THREE.Matrix4(),v=new THREE.Vector3();let A,o=0,e=0;
 if(kind==='monkey'){A=ANI.mk&&ANI.mk.Q;const st=E('L._st.mk15');if(!A||!st)return null;let m=null;for(const g of st.G)if(g)for(const q of g.m)if(q.st===4)m=q;if(!m||m.ix<0||!A.im.visible)return null;A.im.updateMatrixWorld();M.fromArray(A.im.instanceMatrix.array,m.ix*16).premultiply(A.im.matrixWorld);o=m.ix*A.B.st;e=A.ly?A.ly[m.ix]:0;}
 else{A=ANI.one.find(a=>a.g.visible&&a.g.parent&&(kind==='deer'?a.k==='deer':a.k!=='deer')&&a.lay>0);if(!A)return null;A.g.updateMatrixWorld(true);M.copy(A.mesh.matrixWorld);e=A.lay;}
 const G=T.aniModel(A.k),P=G.at.position.array,SK=G.at.aSk.array,SW=G.at.aSw.array,B=A.B.a,n=P.length/3,c=new THREE.Vector3().setFromMatrixPosition(M),l=E('locate')(c.x,c.z,Math.round(E('sim.s'))),q=E('posAt')(l.s,l.d),S=Math.sin(q.h),C=Math.cos(q.h),F=[[],[]];
 for(let i=0;i<n;i++){const x=P[i*3],y=P[i*3+1],z=P[i*3+2];let a=0,b=0,d=0,W=0;for(let j=0;j<4;j++){const w=SW[i*4+j]/255;if(!w)continue;const k=o+SK[i*4+j]*12;W+=w;a+=w*(B[k]*x+B[k+1]*y+B[k+2]*z+B[k+3]);b+=w*(B[k+4]*x+B[k+5]*y+B[k+6]*z+B[k+7]);d+=w*(B[k+8]*x+B[k+9]*y+B[k+10]*z+B[k+11]);}
  v.set(a/W,b/W,d/W).applyMatrix4(M);const dx=v.x-q.x,dz=v.z-q.z,s=l.s+dx*S+dz*C,t=l.d+dx*C-dz*S;F[z>0?0:1].push(v.y-E('aniGndY')(s,t)-.02);}
 for(const f of F)f.sort((x,y)=>x-y);const r=x=>+x.toFixed(3),k=f=>r(f[Math.floor(f.length*.003)]);return{low:Math.min(k(F[0]),k(F[1])),a:k(F[0]),b:k(F[1]),top:r(Math.max(F[0][F[0].length-1],F[1][F[1].length-1])),e:+e.toFixed(2)};};`;
exports.ok=r=>!!r&&r.e>.99&&r.low>-.05&&r.low<.03&&r.a<.08&&r.b<.08;   // 倒好了；最低點貼地（±幾公分）；前後兩頭都有碰到地
