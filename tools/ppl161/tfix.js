// [1.6.1-PPL] 交叉審查修正的測試＋對照截圖
//   node tools/ppl161/tfix.js test        （PART=pre,gnd,many,bike,rider、LV=關卡:行人id,…；- ＝第一個 p* 行人）→ pre（換季節／畫質後預建看目前那組）、gnd（VIS3 行人腳貼路面、被撞倒坐在地上、還是同一個人；教學關 gf1＋市區 p*）、many（全部型別坐姿貼地）、bike（騎士）、rider（新騎士出錯時清掉半套）
//   node tools/ppl161/tfix.js shot <tag>  → 教學關行人（岐阜 gf1）走路／被撞倒 兩張 → tools/work/ppl161/gnd_<tag>_walk.png、gnd_<tag>_down.png（APP_HTML 指改前打包＝改前）
const {open,frames}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const MODE=process.argv[2]||'test',TAG=process.argv[3]||'a';const OUT=path.join(env.WORK,'ppl161');fs.mkdirSync(OUT,{recursive:true});
const res=[];const ok=(id,c,info)=>{res.push([id,!!c]);console.log((c?'PASS':'FAIL').padEnd(5),id.padEnd(16),String(JSON.stringify(info)).slice(0,900));};
const PART=(process.env.PART||'pre,gnd,many,bike,rider').split(','),LVS=(process.env.LV||'gifu:gf1,kyushu:ky2,citysnow:-').split(',').map(x=>{const[a,b]=x.split(':');return[a,b==='-'?null:b];});
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'landscape',season:'other',tires:'summer',quality:'high',hq:'off',car:'yaris'});
const INIT=`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}
 if(window.requestIdleCallback){const ric=window.requestIdleCallback.bind(window);window.requestIdleCallback=(cb,o)=>ric(cb,Object.assign({timeout:1000},o||{}));}`;   // 無頭軟體繪圖常常沒有閒置（同 t37）
// 頁面裡的量測工具：inst＝用位置找實例；ident＝GPU 算出來的樣子編號＋型別＋造型碼＋顏色；sil＝同一個實例單獨畫側面剪影，量最高／最低／臀部離地
const TOOLS=()=>{const E=window.__ev,THREE=window.THREE,D=window.__dojo;const X=window.__tfx={};X.rf=()=>new Promise(r=>requestAnimationFrame(()=>r()));
 X.inst=(x,z)=>{const T=E('V23C.types');for(const k in T)for(const j of['near','far']){const im=T[k][j];if(!im.userData.ppl)continue;const e=im.instanceMatrix.array;for(let i=0;i<im.count;i++)if(Math.abs(e[i*16+12]-x)<1e-3&&Math.abs(e[i*16+14]-z)<1e-3){const A=im.geometry.attributes;
   return{im,type:k.split('@')[0],lod:j,y:e[i*16+13],m:e.slice(i*16,i*16+16),iA:A.iA.array.slice(i*4,i*4+4),c1:A.iC1.array.slice(i*3,i*3+3),c2:A.iC2.array.slice(i*3,i*3+3)};}}return null;};
 const R=E('renderer'),W=256,rt=new THREE.WebGLRenderTarget(W,W,{type:THREE.FloatType,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter}),buf=new Float32Array(W*W*4),sc=new THREE.Scene();sc.add(new THREE.AmbientLight(0xffffff,1));
 const draw=(obj,cam)=>{sc.add(obj);const o=R.getRenderTarget(),c=new THREE.Color(),a=R.getClearAlpha();R.getClearColor(c);const sh=R.shadowMap.autoUpdate;R.shadowMap.autoUpdate=false;R.setRenderTarget(rt);R.setClearColor(0,0);R.clear();R.render(sc,cam);R.readRenderTargetPixels(rt,0,0,W,W,buf);R.setRenderTarget(o);R.setClearColor(c,a);R.shadowMap.autoUpdate=sh;sc.remove(obj);return buf;};
 const one=(I,mat)=>{const g=new THREE.InstancedBufferGeometry(),A=I.im.geometry.attributes;for(const k in A)if(!A[k].isInstancedBufferAttribute)g.setAttribute(k,A[k]);
  g.setAttribute('iA',new THREE.InstancedBufferAttribute(Float32Array.from(I.iA),4));g.setAttribute('iC1',new THREE.InstancedBufferAttribute(Float32Array.from(I.c1),3));g.setAttribute('iC2',new THREE.InstancedBufferAttribute(Float32Array.from(I.c2),3));
  const im=new THREE.InstancedMesh(g,mat,1);im.instanceMatrix.array.set(I.m);im.frustumCulled=false;return im;};
 // 樣子編號：同一支角色 shader，最後把每個人的雜湊當顏色輸出
 let HM=null;const hashMat=()=>{if(HM)return HM;const cm=E('v23CharMat()');HM=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});HM.onBeforeCompile=(sh,r)=>{cm.onBeforeCompile.call(HM,sh,r);sh.vertexShader='varying vec2 vTf;\n'+sh.vertexShader.replace('#include <project_vertex>','vTf=vec2(ppHh,p14h);\n#include <project_vertex>');
   sh.fragmentShader='varying vec2 vTf;\n'+sh.fragmentShader.replace(/}\s*$/,'gl_FragColor=vec4(vTf,1.,1.);}');};HM.customProgramCacheKey=()=>'tfixhash';return HM;};
 const ortho=(I,dir,h,y0)=>{const c=new THREE.OrthographicCamera(-h/2,h/2,h,0,.1,20),hd=Math.atan2(I.m[8],I.m[10])+dir,x=I.m[12],y=I.m[13]+y0,z=I.m[14];c.position.set(x+Math.sin(hd)*6,y,z+Math.cos(hd)*6);c.up.set(0,1,0);c.lookAt(x,y,z);c.updateMatrixWorld(true);return c;};
 X.hash=I=>{const b=draw(one(I,hashMat()),ortho(I,0,2.6,-.1));for(let i=0;i<W*W;i++)if(b[i*4+3]>.5)return[+b[i*4].toFixed(5),+b[i*4+1].toFixed(5)];return null;};
 X.ident=I=>I&&{type:I.type,hash:X.hash(I),code:Math.floor(I.iA[3]+.01),c1:[...I.c1].map(v=>+v.toFixed(4)),c2:[...I.c2].map(v=>+v.toFixed(4))};
 // 側面剪影（從人的 +x 看過去；畫面左右＝人的前後）
 const scan=(b,h,y0,zc)=>{let lo=1e9,hi=-1e9,hip=1e9;for(let y=0;y<W;y++)for(let x=0;x<W;x++)if(b[(y*W+x)*4+3]>.5){const Y=(y+.0)/W*h+y0,Z=-((x+.5)/W-.5)*h-zc;if(Y<lo)lo=Y;if(Y>hi)hi=Y;if(Math.abs(Z)<.07&&Y<hip)hip=Y;}return{min:+lo.toFixed(4),top:+(hi+h/W).toFixed(3),hip:+hip.toFixed(4)};};
 X.sil=I=>{const m=E('v23CharMat()'),a=scan(draw(one(I,m),ortho(I,Math.PI/2,2.6,-.05)),2.6,-.05,0),c=scan(draw(one(I,m),ortho(I,Math.PI/2,.5,-.03)),.5,-.03,0);return{top:a.top,min:Math.min(a.min<-.02?a.min:9,c.min),hip:c.hip};};
 X.many=()=>{const types=['adult','down','coat','kid','umbrella','elder','office','student','worker'],out={n:0,diff:0,uniq:0,hip:0,min:9,low:0,worst:''},H=new Set();const M=new THREE.Matrix4(),P=new THREE.Vector3(),Q=new THREE.Quaternion(),S=new THREE.Vector3(),Y=new THREE.Vector3(0,1,0);let r=7;const rnd=()=>(r=(r*16807)%2147483647)/2147483647;
  for(const v of types)for(const sea of['W','S'])for(const q of[2,1,0]){const g=D.ppl.geo(v,sea,q);const im={geometry:g,instanceMatrix:{array:new Float32Array(16)}};
   for(let k=0;k<3;k++){const ks=v==='kid'?.66:1,sy=ks*(.93+.13*rnd()),sw=ks*(.9+.22*rnd()),sz=sw*(.94+.1*rnd()),code=1+(rnd()*4|0),x=rnd()*400-200,z=rnd()*400-200;const mk=(h,w)=>{M.compose(P.set(x,3,z),Q.setFromAxisAngle(Y,h),S.set(sw,sy,sz));E('pplSnapIM').call(im,0,M);return{im,type:v,m:im.instanceMatrix.array.slice(),iA:[1,0,0,w],c1:[.2,.2,.3],c2:[.1,.1,.1]};};
    const h0=rnd()*6.28,a=JSON.stringify(X.hash(mk(h0,code)));let bad=0;for(const dh of[.3,1.7,Math.PI,4.4])if(JSON.stringify(X.hash(mk(h0+dh,code+.45)))!==a)bad=1;out.n++;out.diff+=bad;H.add(a);
    const s=X.sil(mk(h0,code+.45));if(s.hip/ks>out.hip){out.hip=+(s.hip/ks).toFixed(4);out.worst=v+sea+q;}out.min=Math.min(out.min,s.min);out.low=Math.max(out.low,s.min);}}
  out.uniq=H.size;return out;};
 const bikeOne=(e)=>{const S=E('MV.bk'),A=E('mvBikeInst()'),g=new THREE.InstancedBufferGeometry(),G=S.im.geometry.attributes;for(const k in G)if(!G[k].isInstancedBufferAttribute)g.setAttribute(k,G[k]);g.setAttribute('iBk',new THREE.InstancedBufferAttribute(A.iBk.array.slice(e.i*4,e.i*4+4),4));g.setAttribute('iBk2',new THREE.InstancedBufferAttribute(A.iBk2.array.slice(e.i*4,e.i*4+4),4));
  const im=new THREE.InstancedMesh(g,S.im.material,1);im.instanceMatrix.array.set(S.im.instanceMatrix.array.subarray(e.i*16,e.i*16+16));im.frustumCulled=false;return im;};
 X.bikeStart=async(ds,dd)=>{const i=D.LEVELS.findIndex(l=>l.key==='kyoto');D.manual=true;D.startLevel(i);const lv=D.LEVELS[i],st=lv._st;for(let k=0;k<3;k++){D.runFrame(1/60,{thr:0,brk:1,steer:0});await X.rf();}
  const n=st.npc.find(q=>q.id==='kyc1'),s0=760;D.teleport(s0-ds,0);const hold=()=>{n.hide=0;n.ph='hold';n.s=s0;n.d=dd;};X.hold=hold;for(let k=0;k<4;k++){hold();D.runFrame(1/60,{thr:0,brk:1,steer:0});await X.rf();}
  return{lv,st,n,s0,e:()=>(E('MV.bk.drawn')||[]).find(q=>q.key==='kyc1')};};
 X.bikeHit=async(B,n)=>{const e=B.e();const c=D.sim;c.hitX=e.x;c.hitZ=e.z;E('pendFail')('撞到腳踏車',['測試']);for(let k=0;k<n;k++){B.st.pend.t0=E('stats.t');B.n.s+=.05;await X.rf();}return B.e();};
 X.bike=async()=>{const B=await X.bikeStart(4.1,1.6);let e=B.e();if(!e)return{err:'no bike'};const A=E('mvBikeInst()'),seed=[...A.iBk.array.slice(e.i*4+2,e.i*4+4)],x0=e.x,z0=e.z;
  e=await X.bikeHit(B,50);const F=E('PPL.fall');if(!F||!e)return{err:'no fall',k:-1};const seed2=[...A.iBk.array.slice(e.i*4+2,e.i*4+4)];
  // 騎士側面剪影：鏡頭對準騎士坐的位置
  const hd=F.h,I={m:[0,0,0,0,0,0,0,0,Math.sin(hd),0,Math.cos(hd),0,F.px,F.y,F.pz,1]};const a=scan(draw(bikeOne(e),ortho(I,Math.PI/2,2.6,-.05)),2.6,-.05,0),c=scan(draw(bikeOne(e),ortho(I,Math.PI/2,.5,-.03)),.5,-.03,0);
  const cc=E('carCorners()'),s=D.sim,dx=F.px-s.x,dz=F.pz-s.z,lz=dx*Math.sin(s.psi)+dz*Math.cos(s.psi)-(cc[0]-cc[1])/2,lx=dx*Math.cos(s.psi)-dz*Math.sin(s.psi),gap=Math.max(Math.abs(lz)-(cc[0]+cc[1])/2,Math.abs(lx)-cc[2])-.5;
  const out={k:F.k,off:F.off,side:F.side,sameSeed:seed+''===seed2+'',move:+Math.hypot(e.x-x0,e.z-z0).toFixed(3),top:a.top,min:Math.min(a.min<-.02?a.min:9,c.min),hip:c.hip,gap:+gap.toFixed(2)};
  const B2=await X.bikeStart(30,1.6),e2=B2.e();out.after=A.iBk2.array[e2.i*4+1];out.riding=!E('PPL.fall');return out;};};
(async()=>{const {br,pg,errs}=await open(720,1080,1,{init:INIT});
 try{await pg.waitForTimeout(1500);
  if(MODE==='test'){
   // ---- pre：選單裡換季節（冬 → 夏）、換畫質（標準 → 高）之後，閒置預建要建「目前季節＋畫質」那組 ----
   if(PART.includes('pre')){const pre=await pg.evaluate(async()=>{const D=window.__dojo,E=window.__ev;const sl=ms=>new Promise(r=>setTimeout(r,ms));
    const PL=E('PERF2_V23').filter(t=>E('PPL_TYPES').has(t));const idx=k=>D.LEVELS.findIndex(l=>l.key===k);
    const cur=()=>(E('hqLevel()')>=1?2:1)+E('n4Season()');const have=()=>{const T=E('V23C.types'),c=cur();return PL.filter(t=>T[t+'@pp'+c]).length;};
    const step=async(hq,key)=>{E(`hqSetLevel('${hq}')`);D.openMenu();D.openBrief(idx(key));for(let k=0;k<80&&have()<PL.length;k++)await sl(250);return{ck:cur(),have:have(),n:PL.length,st:D.state()};};
    const out={w1:await step('off','citysnow'),s1:await step('off','okinawa'),s2:await step('on','okinawa'),w2:await step('on','citysnow')};D.openMenu();E("hqSetLevel('off')");return out;});
   for(const k in pre)ok('pre-'+k,pre[k].have===pre[k].n&&pre[k].st==='brief',pre[k]);
   ok('pre-seasons',pre.w1.ck==='1W'&&pre.s1.ck==='1S'&&pre.s2.ck==='2S'&&pre.w2.ck==='2W',[pre.w1.ck,pre.s1.ck,pre.s2.ck,pre.w2.ck]);}
   // ---- gnd：VIS3 行人走路時原物件上下跳（0～5 cm）→ 人形腳貼路面；被撞倒 → 坐在地上（臀部、鞋底、撐地的手貼地） ----
   // ---- same：同一個人站著／坐著／轉個方向，GPU 算出來的樣子編號（ppHh、p14h）、型別、造型碼、衣服顏色都一樣 ----
   await pg.evaluate(TOOLS);
   if(PART.includes('gnd'))for(const [key,id] of LVS){
    const g=await pg.evaluate(async([key,id])=>{const D=window.__dojo,E=window.__ev,X=window.__tfx;const rf=X.rf;
     const i=D.LEVELS.findIndex(l=>l.key===key);D.manual=true;D.startLevel(i);const lv=D.LEVELS[i];for(let k=0;k<5;k++){D.runFrame(1/60,{thr:0,brk:1,steer:0});await rf();}
     const npc=lv._st.npc||[];const n=id?npc.find(q=>q.id===id):npc.find(q=>q.kind==='ped'&&q.id.charCodeAt(0)===112);if(!n)return{err:'no npc',ids:npc.map(q=>q.id)};
     const s0=n.s,d0=n.d;D.teleport(Math.max(5,s0-22),0);const gy=(x,z)=>E('locate')(x,z,Math.round(s0)).y;
     const run=async(down,N,v)=>{let lift=0,err=0,seen=0,last=null;
      for(let k=0;k<N;k++){n.hide=0;n.ph='walk';n.s=s0;n.v=v;n.d=d0+(down?0:((k%40)-20)*.02);n.down=down?1:0;D.runFrame(1/60,{thr:0,brk:1,steer:0});await rf();
       const o=E('VIS3.objs')[n.id];const a=E('V23C.out').find(r=>r.key==='v3'+n.id);if(!o||!a)continue;const I=X.inst(a.x,a.z);if(!I)continue;seen++;
       const g=gy(a.x,a.z);lift=Math.max(lift,o.position.y-g);err=Math.max(err,Math.abs(I.y-g));last=I;}
      return{seen,lift:+lift.toFixed(3),err:+err.toFixed(3),I:last};};
     const A=await run(false,60,1),idA=X.ident(A.I),B=await run(false,4,-1),idB=X.ident(B.I),C=await run(true,40,1),idC=X.ident(C.I),sil=X.sil(C.I),sil0=X.sil(A.I),stat=E('PPL.stat.down');n.down=0;const Z=await run(false,4,1),idZ=X.ident(Z.I);
     const t=q=>({seen:q.seen,lift:q.lift,err:q.err});return{id:n.id,walk:t(A),down:t(C),idA,idB,idC,idZ,sil,sil0,stat};},[key,id]);
    if(g.err){ok('gnd-'+key,false,g);continue;}
    ok('gnd-walk-'+key,g.walk.seen>40&&g.walk.lift>.02&&g.walk.err<.015,g.walk);
    // 坐姿：頭頂 0.75～1.2 m（站著 1.5 m 以上；小孩等比例）、臀部離地 ≤2.5 cm、最低點貼地（≤1.5 cm）、沒有東西在地面以下
    ok('gnd-down-'+key,g.down.seen>10&&g.down.err<.015&&g.stat===1&&g.sil.hip<.025&&g.sil.min<.015&&g.sil.min>-.004&&g.sil.top<g.sil0.top*.72&&g.sil.top>g.sil0.top*.45,{down:g.down,sit:g.sil,stand:g.sil0});
    const S=x=>JSON.stringify(x);ok('same-'+key,S(g.idA)===S(g.idC)&&S(g.idA)===S(g.idB)&&S(g.idA)===S(g.idZ),{stand:g.idA,turned:S(g.idA)===S(g.idB)?'same':g.idB,down:S(g.idA)===S(g.idC)?'same':g.idC,up:S(g.idA)===S(g.idZ)?'same':g.idZ});}
   // ---- many：每一型 × 冬夏 × 近遠（標準／高畫質）× 不同身材的人都坐一次：臀部貼地、不沉下去、樣子編號不變（含轉方向）、不同的人大多不同（雜湊在 float32 只有約 256 級，162 人預期約 120 種） ----
   if(PART.includes('many')){const m=await pg.evaluate(()=>window.__tfx.many());
    ok('many-hip',m.hip<.03&&m.min>-.004&&m.low<.02,m);ok('many-same',m.diff===0&&m.uniq>m.n*.6,{n:m.n,diff:m.diff,uniq:m.uniq});}
   // ---- bike：京都迎面的腳踏車被撞 → 騎士（同一個模型、配色）坐在地上、車子側倒、停在原地、不碰到玩家車；重新開始就復原 ----
   if(PART.includes('bike')){const b=await pg.evaluate(()=>window.__tfx.bike(true));
    ok('bike-fall',b.k===1&&b.sameSeed&&b.move<.01&&b.hip<.03&&b.min>-.004&&b.top<1.15&&b.top>.7,b);ok('bike-clear',b.gap>.05,{gap:b.gap,off:b.off});ok('bike-reset',b.after===0&&b.riding,{after:b.after,riding:b.riding});}
   // ---- rider：新騎士建到一半出錯（模擬：頭髮那步丟錯誤）→ 跟原本的騎士一模一樣（沒有多半套） ----
   if(PART.includes('rider')){const rd=await pg.evaluate(()=>window.__ev(`(()=>{const b0=new MvB();PPL.on=false;try{mvRiderGeo(b0,1);}finally{PPL.on=true;}
     const o=pplHairCap;let b1;pplHairCap=function(){throw new Error('tfix-sim');};try{b1=new MvB();mvRiderGeo(b1,1);}finally{pplHairCap=o;}
     const b2=new MvB();mvRiderGeo(b2,1);return{n0:b0.b.P.length,a0:b0.A.length,c0:b0.b.C.length,n1:b1.b.P.length,a1:b1.A.length,c1:b1.b.C.length,n2:b2.b.P.length,undo:PPL.stat.riderUndo,g:b1.build().attributes.position.count};})()`));
   ok('rider-undo',rd.n1===rd.n0&&rd.a1===rd.a0&&rd.c1===rd.c0&&rd.n2!==rd.n0&&rd.undo>=1&&rd.g*3===rd.n0,rd);}
  }else{
   // ---- shot：岐阜斑馬線的行人 gf1（同一個人）：stand 走路中（原物件跳最高時）、down 被撞倒；hit 車子真的停在旁邊（檢查不重疊）；bike／bikedown 京都的騎士 ----
   await pg.evaluate(TOOLS);const PH=(process.env.PH||'stand,down').split(',');
   for(const ph of PH){
    const r=await pg.evaluate(async ph=>{const D=window.__dojo,E=window.__ev,THREE=window.THREE,X=window.__tfx,rf=X.rf;const st=E('settings');st.weather='clear';st.tod='day';D.camHook=null;E('visSetView')(false);
     let s2=document.getElementById('__hqhide');if(!s2){s2=document.createElement('style');s2.id='__hqhide';document.head.appendChild(s2);}s2.textContent='*{visibility:hidden!important}canvas{visibility:visible!important}';
     const look=(s,d,h,s1,d1,h1,fov)=>{const a=E('posAt')(s,d),b=E('posAt')(s1,d1),cp=new THREE.Vector3(a.x,a.y+h,a.z),tp=new THREE.Vector3(b.x,b.y+h1,b.z);D.camHook=cam=>{cam.position.copy(cp);cam.up.set(0,1,0);cam.lookAt(tp);cam.fov=fov;cam.updateProjectionMatrix();};};
     if(ph.startsWith('bike')){const B=await X.bikeStart(ph==='bikedown2'?4.1:9,1.6);look(B.s0-2.6,-1.6,1.3,B.s0+(ph==='bike'?0:.5),1.7,.55,54);let info={};
      if(ph==='bike')for(let k=0;k<20;k++){X.hold();D.runFrame(1/60,{thr:0,brk:1,steer:0});await rf();}else{const e=await X.bikeHit(B,60),F=E('typeof PPL!=="undefined"&&PPL.fall');info={k:F&&F.k,off:F&&F.off,i:e&&e.i};}
      window.requestAnimationFrame=()=>0;await new Promise(r=>setTimeout(r,120));return info;}
     const i=D.LEVELS.findIndex(l=>l.key==='gifu');D.manual=true;D.startLevel(i);const lv=D.LEVELS[i];for(let k=0;k<5;k++){D.runFrame(1/60,{thr:0,brk:1,steer:0});await rf();}
     const n=lv._st.npc.find(q=>q.id==='gf1');const s0=n.s,d0=ph==='hit'?1.2:-2.0;D.teleport(s0-(ph==='hit'?2.55:9),0);E('coachEl').hidden=true;
     if(ph==='hit')look(s0+3.4,-2.6,1.7,s0-.3,1.2,.4,56);else look(s0+1.5,d0+3.2,.95,s0+.05,d0,.72,46);
     const set=()=>{n.hide=0;n.ph='walk';n.s=s0;n.d=d0;n.v=1;n.down=ph==='down'||ph==='hit'?1:0;};
     const o=()=>E('VIS3.objs')[n.id],g=()=>o().position.y-E('locate')(o().position.x,o().position.z,Math.round(s0)).y;let lift=0;
     for(let k=0;k<300;k++){set();D.runFrame(1/60,{thr:0,brk:1,steer:0});await rf();lift=g();if(k>50&&(ph!=='stand'||lift>.045))break;}
     const raf=window.requestAnimationFrame;window.requestAnimationFrame=()=>0;await new Promise(r=>setTimeout(r,120));lift=g();return{lift:+lift.toFixed(3),down:E('typeof PPL!=="undefined"?PPL.stat.down:null')};},ph);
    await pg.screenshot({path:path.join(OUT,`gnd_${TAG}_${ph}.png`)});console.log(ph,JSON.stringify(r));
    if(ph!==PH[PH.length-1]){await pg.evaluate(()=>location.reload());await pg.waitForFunction(()=>window.__dojo&&window.__ev,null,{timeout:300000});await pg.waitForTimeout(1200);await pg.evaluate(TOOLS);}}
  }
 }catch(e){console.log('ERR',e.stack);ok('no-exception',false,String(e));}
 finally{const pe=errs.filter(e=>!/tfix-sim|ppl161 rider|\[1\.6\.1-PPL\] rider/.test(e));if(MODE==='test')ok('page-errors',!pe.length,pe.slice(0,6));
  const f=res.filter(r=>!r[1]).length;console.log('SUMMARY',res.length-f+'/'+res.length,f?'FAIL '+res.filter(r=>!r[1]).map(r=>r[0]).join(','):'');await br.close();}})();
