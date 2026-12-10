// [1.4.1-RSIDE] 逐關盤點：路兩側的物件跟地形的關係（左側當基準），找出右側地形看得到之後才露出來的問題
//   flock … node tools/rside/scan.js <off|on|ultra> [關卡,…] [輸出.json]
//   1 物件（每個 InstancedMesh 的每一個、30 m 以內的網格）：中心點地形高度 vs 物件底部 → 埋住（地形高過物件一半以上且 >0.5 m）／浮空（整個底面離地形 >0.35 m）
//   2 合併的大網格（房子、街廓…）：取樣頂點，在地形下 >0.6 m 的頂點數（每 20 m 一格記位置）
//   3 地形蓋住平面（水面、對向車道、支路、人行道、停車場…）：地形頂點在某個水平三角形的正上方 0.08～10 m
const {open}=require('../hq/lib');const fs=require('fs');const env=require('../lib/env');
const HQV=process.argv[2]||'off',OUTF=process.argv[4];
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'other',tires:'summer',quality:'high',hq:HQV,car:'yaris'});
(async()=>{const {br,pg,errs}=await open(360,640,1,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.lang','zh');localStorage.setItem('snowdojo.tabhint','1');}`});
 const all={};
 try{const keys=await pg.evaluate(()=>window.__dojo.LEVELS.map(l=>l.key).filter(k=>k!=='pad'));const ONLY=(process.argv[3]||keys.join(',')).split(',');
  for(const k of ONLY){const t0=Date.now();const r=await pg.evaluate(([k,HQV,process_env_BUR])=>{const D=window.__dojo,E=window.__ev,THREE=window.THREE;if(E('settings').hq!==HQV)E('hqSetLevel')(HQV);D.manual=true;
    const i=D.LEVELS.findIndex(l=>l.key===k);window.__seed&&window.__seed(1000+i);D.startLevel(i);for(let n=0;n<5;n++)D.runFrame(1/60,D.coachPolicy());
    const MAT=E('MAT'),world=E('world'),scene=E('scene'),pts=E('pts'),N=pts.length,locate=E('locate'),car=E('car');scene.updateMatrixWorld(true);
    // 地形（左右各一片；分隔路段右側是 gameRouteBuild 那一片）
    const TS={};for(const g of world.children){const m0=g.isGroup?g.children[0]:null;if(!m0||m0.material!==MAT.terrain)continue;const P=m0.geometry.attributes.position.array,cols=P.length/3/N;if(cols!==Math.round(cols))continue;
     const LD=new Float32Array(N*cols);for(let r=0;r<N;r++){const p=pts[r],ch=Math.cos(p.h),sh=Math.sin(p.h);for(let c=0;c<cols;c++){const q=(r*cols+c)*3;LD[r*cols+c]=(P[q]-p.x)*ch-(P[q+2]-p.z)*sh;}}
     let sd=0;for(let r=0;r<N;r+=20)sd+=LD[r*cols+cols-1];TS[sd>0?1:-1]={g,P,cols,LD};}
    const rowY=(T,r,d)=>{const{P,cols,LD}=T;let y=null;for(let c=0;c<cols-1;c++){const a=LD[r*cols+c],b=LD[r*cols+c+1];if((d-a)*(d-b)<=0&&a!==b){const t=(d-a)/(b-a),v=P[(r*cols+c)*3+1]*(1-t)+P[(r*cols+c+1)*3+1]*t;if(y===null||v>y)y=v;}}return y;};
    // 全域最近點（格子）→ locate
    const G=new Map(),GK=(x,z)=>Math.floor(x/32)+','+Math.floor(z/32);pts.forEach((p,i)=>{if(i%4)return;const kk=GK(p.x,p.z);let a=G.get(kk);if(!a)G.set(kk,a=[]);a.push(i);});
    const near=(x,z)=>{const cx=Math.floor(x/32),cz=Math.floor(z/32);let bi=-1,bd=1e18;for(let R=0;R<=6&&bi<0;R++){for(let i=-R;i<=R;i++)for(let j=-R;j<=R;j++){if(Math.max(Math.abs(i),Math.abs(j))!==R)continue;const a=G.get((cx+i)+','+(cz+j));if(!a)continue;for(const q of a){const p=pts[q],d=(p.x-x)**2+(p.z-z)**2;if(d<bd){bd=d;bi=q;}}}if(bi>=0&&R<6){/*再多看一圈*/}}return bi;};
    const terr=(x,z)=>{const h=near(x,z);if(h<0)return null;const l=locate(x,z,h);const T=TS[l.d>=0?1:-1];if(!T)return null;const r=Math.min(N-2,l.i),t=Math.max(0,Math.min(1,l.s-pts[r].s));
     const y0=rowY(T,r,l.d),y1=rowY(T,r+1,l.d);if(y0===null&&y1===null)return null;const y=y0===null?y1:y1===null?y0:y0*(1-t)+y1*t;return{y,s:l.s,d:l.d,side:l.d>=0?'L':'R'};};
    const keyOf=(o,m)=>{const M=Array.isArray(m)?m[0]:m;let c='';try{if(M&&M.color)c=M.color.getHexString();}catch(e){}const g=o.geometry,n=g&&g.attributes&&g.attributes.position?g.attributes.position.count:0;
     const ud=Object.keys(o.userData||{}).concat(Object.keys((M&&M.userData)||{})).filter(x=>x!=='shared').slice(0,3).join('.');let sh='';if(M&&M.isShaderMaterial){const vs=M.vertexShader||'';const mm=vs.match(/attribute\s+\w+\s+(\w+)/g);sh=mm?mm.slice(0,3).map(x=>x.split(/\s+/).pop()).join('.'):'';}
     return (o.name?o.name+':':'')+(M?(M.name||M.type):'?')+'#'+c+(M&&M.map?'+tex':'')+'/v'+n+(o.isInstancedMesh?'/I':'')+(ud?'/u:'+ud:'')+(sh?'/a:'+sh:'')+(o.renderOrder?'/ro'+o.renderOrder:'');};
    const PART={L:{n:0,p:0,full:0,S:[]},R:{n:0,p:0,full:0,S:[]}};const st={};const add=(key,side,kind,s,d,dy)=>{const e=st[key]||(st[key]={L:{n:0},R:{n:0}});const q=e[side];q.n++;q[kind]=(q[kind]||0)+1;const sk=kind+'S';if(!q[sk])q[sk]=[];if(q[sk].length<6)q[sk].push([Math.round(s),+d.toFixed(1),+dy.toFixed(2)]);};
    const skipSet=new Set();car&&car.traverse(o=>skipSet.add(o));
    const box=new THREE.Box3(),M4=new THREE.Matrix4(),V=new THREE.Vector3();
    const item=(key,b)=>{if(!isFinite(b.min.x))return;const cx=(b.min.x+b.max.x)/2,cz=(b.min.z+b.max.z)/2,T=terr(cx,cz);if(!T||Math.abs(T.d)<4.1)return;
     const hgt=b.max.y-b.min.y;let tmax=T.y,tmin=T.y;const fx=(b.max.x-b.min.x)*.3,fz=(b.max.z-b.min.z)*.3;
     for(const[dx,dz]of[[-fx,-fz],[fx,-fz],[-fx,fz],[fx,fz]]){const q=terr(cx+dx,cz+dz);if(q){tmax=Math.max(tmax,q.y);tmin=Math.min(tmin,q.y);}}
     const e=st[key]||(st[key]={L:{n:0},R:{n:0}});e[T.side].n++;
     const bur=T.y-b.min.y;if(bur>Math.max(.5,hgt*.5))add(key,T.side,'bur',T.s,T.d,bur);
     else if(b.min.y-tmax>.35&&hgt<25)add(key,T.side,'flt',T.s,T.d,b.min.y-tmax);};
    const merged=(key,o)=>{const A=o.geometry.attributes.position,n=A.count,step=Math.max(1,Math.floor(n/30000));let cnt={L:0,R:0},bad={L:0,R:0};const hot={};
     for(let i=0;i<n;i+=step){V.fromBufferAttribute(A,i).applyMatrix4(o.matrixWorld);const T=terr(V.x,V.z);if(!T||Math.abs(T.d)<4.1)continue;cnt[T.side]++;if(T.y-V.y>(+process_env_BUR||.6)){bad[T.side]++;const hk=T.side+Math.round(T.s/20)*20;const h=hot[hk]||(hot[hk]=[0,0,0]);h[0]++;h[1]+=T.d;h[2]=Math.max(h[2],T.y-V.y);}}
     // 物件群（6 m 一格）：埋住的比例 25～95％＝露出一半的東西（全埋＝看不到，地基裙邊只有幾個頂點）
     {const CLm=new Map();for(let i=0;i<n;i++){V.fromBufferAttribute(A,i).applyMatrix4(o.matrixWorld);const T=terr(V.x,V.z);if(!T||Math.abs(T.d)<4.1)continue;const ck=T.side+Math.round(T.s/6)+','+Math.round(T.d/6);let c=CLm.get(ck);if(!c)CLm.set(ck,c={n:0,b:0,s:T.s,d:T.d,dep:0,side:T.side,lo:1e9});c.n++;const dd=T.y-V.y;if(-dd<c.lo)c.lo=-dd;if(dd>.3){c.b++;c.dep=Math.max(c.dep,dd);}}
      for(const c of CLm.values()){if(c.n<12)continue;const f=c.b/c.n;const e=PART[c.side];e.n++;if(f>.25&&f<.95){e.p++;if(e.S.length<12)e.S.push([key.slice(0,40),Math.round(c.s),Math.round(c.d),+f.toFixed(2),+c.dep.toFixed(1),c.n]);}else if(f>=.95)e.full++;if(c.lo>.4){e.fl=(e.fl||0)+1;if(!e.FS)e.FS=[];if(e.FS.length<10)e.FS.push([key.slice(0,40),Math.round(c.s),Math.round(c.d),+c.lo.toFixed(2),c.n]);}}}
     if(cnt.L+cnt.R){const e=st['M:'+key]||(st['M:'+key]={L:{n:0},R:{n:0}});e.L.n+=cnt.L;e.R.n+=cnt.R;e.L.bur=(e.L.bur||0)+bad.L;e.R.bur=(e.R.bur||0)+bad.R;
      const hs=Object.entries(hot).sort((a,b)=>b[1][0]-a[1][0]).slice(0,6).map(([k,h])=>[k,h[0],+(h[1]/h[0]).toFixed(1),+h[2].toFixed(2)]);e.hot=(e.hot||[]).concat(hs).slice(0,8);}};
    const surf=[];
    scene.traverse(o=>{if(skipSet.has(o))return;if(!(o.isMesh)||o.isPoints||o.isSprite||o.isLine)return;const m=o.material;if(m===MAT.terrain)return;
     const g=o.geometry;if(!g||!g.attributes||!g.attributes.position)return;if(g.type==='PlaneGeometry'&&g.parameters&&g.parameters.width>=200)return;
     const key=keyOf(o,m);if(!g.boundingBox)g.computeBoundingBox();
     if(o.isInstancedMesh){for(let i=0;i<o.count;i++){o.getMatrixAt(i,M4);M4.premultiply(o.matrixWorld);box.copy(g.boundingBox).applyMatrix4(M4);item(key,box);}return;}
     box.copy(g.boundingBox).applyMatrix4(o.matrixWorld);const diag=box.min.distanceTo(box.max);
     if(m!==MAT.road&&m!==MAT.roadGloss&&m!==MAT.roadWet){if(diag<30)item(key,box);else merged(key,o);}
     surf.push([o,key]);});
    // 3 地形蓋住平面
    const cell=new Map(),CK=(x,z)=>Math.floor(x/2)+','+Math.floor(z/2);
    for(const sd of[1,-1]){const T=TS[sd];if(!T)continue;const{P,cols}=T;for(let r=0;r<N;r++)for(let c=1;c<cols;c++){const q=(r*cols+c)*3,kk=CK(P[q],P[q+2]);let a=cell.get(kk);if(!a)cell.set(kk,a=[]);a.push([P[q],P[q+1],P[q+2],sd,r]);}}
    const cov={};const A3=new THREE.Vector3(),B3=new THREE.Vector3(),C3=new THREE.Vector3();
    for(const[o,key]of surf){const g=o.geometry,A=g.attributes.position,I=g.index?g.index.array:null,nt=I?I.length/3:A.count/3;if(nt>400000)continue;const isRoadMain=(o.material===MAT.road||o.material===MAT.roadGloss||o.material===MAT.roadWet)&&o.parent&&o.parent.isGroup&&o.parent.children[0].geometry&&o.parent.children[0].geometry.attributes.position.count===N*17;if(isRoadMain)continue;
     const seen=new Set();
     for(let t=0;t<nt;t++){const ia=I?I[t*3]:t*3,ib=I?I[t*3+1]:t*3+1,ic=I?I[t*3+2]:t*3+2;A3.fromBufferAttribute(A,ia).applyMatrix4(o.matrixWorld);B3.fromBufferAttribute(A,ib).applyMatrix4(o.matrixWorld);C3.fromBufferAttribute(A,ic).applyMatrix4(o.matrixWorld);
      const ux=B3.x-A3.x,uy=B3.y-A3.y,uz=B3.z-A3.z,vx=C3.x-A3.x,vy=C3.y-A3.y,vz=C3.z-A3.z,nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,nl=Math.hypot(nx,ny,nz);if(nl<1e-6||Math.abs(ny)/nl<.95)continue;
      const x0=Math.floor(Math.min(A3.x,B3.x,C3.x)/2),x1=Math.floor(Math.max(A3.x,B3.x,C3.x)/2),z0=Math.floor(Math.min(A3.z,B3.z,C3.z)/2),z1=Math.floor(Math.max(A3.z,B3.z,C3.z)/2);if((x1-x0+1)*(z1-z0+1)>400000)continue;
      const den=(B3.z-C3.z)*(A3.x-C3.x)+(C3.x-B3.x)*(A3.z-C3.z);if(Math.abs(den)<1e-9)continue;
      for(let cx=x0;cx<=x1;cx++)for(let cz=z0;cz<=z1;cz++){const a=cell.get(cx+','+cz);if(!a)continue;
       for(const v of a){const w1=((B3.z-C3.z)*(v[0]-C3.x)+(C3.x-B3.x)*(v[2]-C3.z))/den,w2=((C3.z-A3.z)*(v[0]-C3.x)+(A3.x-C3.x)*(v[2]-C3.z))/den,w3=1-w1-w2;if(w1<0||w2<0||w3<0)continue;
        const ys=w1*A3.y+w2*B3.y+w3*C3.y,dy=v[1]-ys;if(dy>.08&&dy<10){const id=v[0]+','+v[2];if(seen.has(id))continue;seen.add(id);const side=v[3]>0?'L':'R';const e=cov[key]||(cov[key]={L:0,R:0,S:{L:[],R:[]},mx:{L:0,R:0}});e[side]++;e.mx[side]=Math.max(e.mx[side],+dy.toFixed(2));if(e.S[side].length<6)e.S[side].push([pts[v[4]].s|0,+dy.toFixed(2)]);}}}}}
    // 只留左右不一樣、或右側有問題的
    const rep={};for(const key in st){const e=st[key],L=e.L,R=e.R;const rb=(R.bur||0)+(R.flt||0),lb=(L.bur||0)+(L.flt||0);if(!rb)continue;const rr=R.n?rb/R.n:0,lr=L.n?lb/L.n:0;if(key.startsWith('M:')?(R.bur||0)>(L.bur||0)*1.5+20:rr>lr*1.5+.02)rep[key]=e;}
    return{k,lv:E('hqLevel()'),obj:rep,cov,part:PART};},[k,HQV,process.env.BUR||'']);
   all[k]=r;console.log(k,((Date.now()-t0)/1000|0)+'s',JSON.stringify(r).slice(0,3000));}
 }finally{if(OUTF)fs.writeFileSync(OUTF,JSON.stringify(all,null,1));console.log('errs',JSON.stringify(errs.slice(0,10)));await br.close();}})();
