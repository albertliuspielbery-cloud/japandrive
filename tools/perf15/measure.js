// [1.5-PERF] 效能量測（代理指標，不看 GPU 時間；無頭瀏覽器是 swiftshader，GPU 時間不可信）
// 每關沿路線取幾個點，車外／車內各量：draw call、三角形、程式數、陰影 pass 的 draw call 與投射物數、
//   透明物件數與畫面覆蓋（bbox 投影的上限估計，疊幾層）、每幀 JS（runFrame／frame 其餘／render）、
//   CPU 取樣（哪個函式最久）、每幀配置（取樣堆積分析：哪個函式配置最多）。
// 用法：flock /home/claude/wk/chromium.lock timeout 900 node tools/perf15/measure.js <tag> <off|on|ultra> <關卡,…>
//   環境變數：NP（每關取樣點數，預設 4）、TF（每點計時幀數，預設 24）、SETTLE（瞬移後先跑幾幀，預設 60）、VIEWS（out,in）、PROF=0 關 CPU／配置分析、
//   APP_HTML 指改前的打包＝改前。輸出 tools/work/perf15/<tag>_<hq>.json（同檔合併）
const {open}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const tag=process.argv[2]||'x',HQV=process.argv[3]||'off',LVS=(process.argv[4]||'nikko').split(',');
const NP=+(process.env.NP||4),TF=+(process.env.TF||24),VIEWS=(process.env.VIEWS||'out,in').split(','),PROF=process.env.PROF!=='0';
const OUT=path.join(env.WORK,'perf15');fs.mkdirSync(OUT,{recursive:true});
const SRC=fs.readFileSync(env.app,'utf8');const LINES=SRC.split('\n');
const IDS=[...new Set([...SRC.matchAll(/(?:^|[;{}\n])\s*(?:const|let|var)\s+([A-Z][A-Za-z0-9_$]*)\s*=/g)].map(m=>m[1]))];
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:HQV,car:process.env.CAR||'yaris'});
// CPU 取樣：依函式（名稱＋行）加總 self／total 時間
function profAgg(p){const byId=new Map();for(const n of p.nodes)byId.set(n.id,n);const dt=new Map();const ts=p.timeDeltas||[];
 for(let i=0;i<p.samples.length;i++)dt.set(p.samples[i],(dt.get(p.samples[i])||0)+(ts[i]||0));
 const par=new Map();for(const n of p.nodes)for(const c of n.children||[])par.set(c,n.id);
 const key=n=>{const cf=n.callFrame;if(!/__hq\.html/.test(cf.url))return cf.functionName?('(lib) '+cf.functionName):('(lib) '+cf.url.split('/').pop()+':'+cf.lineNumber);
  return (cf.functionName||'anon')+'@'+(cf.lineNumber+1)+':'+cf.columnNumber;};
 const self=new Map(),tot=new Map();let all=0;
 for(const n of p.nodes){const us=dt.get(n.id)||0;if(!us)continue;all+=us;const k=key(n);self.set(k,(self.get(k)||0)+us);
  const seen=new Set();for(let x=n;x;x=byId.get(par.get(x.id))){const k2=key(x);if(seen.has(k2))continue;seen.add(k2);tot.set(k2,(tot.get(k2)||0)+us);}}
 const top=(m,n,f)=>[...m].filter(([k])=>!f||f(k)).sort((a,b)=>b[1]-a[1]).slice(0,n).map(([k,v])=>[k,Math.round(v/10)/100]);
 const WR=/^(frame|runFrame|renderer\.render|anon|\(lib\) \((root|program|idle)\))@?/;
 return{allMs:Math.round(all/1000),self:top(self,30,k=>!/\((program|idle|root)\)/.test(k)),total:top(tot,40,k=>!WR.test(k))};}
// 配置取樣：依函式加總配置量（含已回收）
function heapAgg(p){const m=new Map();let all=0;const walk=(n)=>{const cf=n.callFrame;const k=(cf.functionName||'anon')+'@'+(cf.lineNumber+1)+(/__hq\.html/.test(cf.url)?'':' (lib)');
  if(n.selfSize){m.set(k,(m.get(k)||0)+n.selfSize);all+=n.selfSize;}for(const c of n.children||[])walk(c);};walk(p.head);
 return{allKB:Math.round(all/1024),top:[...m].sort((a,b)=>b[1]-a[1]).slice(0,20).map(([k,v])=>[k,Math.round(v/1024)])};}
(async()=>{const {br,pg,errs}=await open(430,932,1,{init:`window.__seed=s=>{Math.random=function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};window.__seed(777);if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
 const cdp=await pg.context().newCDPSession(pg);await cdp.send('Profiler.enable');await cdp.send('HeapProfiler.enable');await cdp.send('Profiler.setSamplingInterval',{interval:200});
 const f=path.join(OUT,`${tag}_${HQV}.json`);let res={};try{res=JSON.parse(fs.readFileSync(f,'utf8'));}catch(e){}
 // 頁面裡的工具：名稱表、分類、量一幀
 await pg.evaluate((IDS)=>{const D=window.__dojo,E=window.__ev,THREE=window.THREE;const g=s=>{try{return E(s);}catch(e){return null;}};
  const P=window.__pf={};
  P.names=()=>{const matN=new Map(),geoN=new Map(),objN=new Map();
   const reg=(v,nm)=>{if(!v||typeof v!=='object')return;if(v.isMaterial){if(!matN.has(v))matN.set(v,nm);}else if(v.isBufferGeometry){if(!geoN.has(v))geoN.set(v,nm);}else if(v.isObject3D){if(!objN.has(v))objN.set(v,nm);}};
   for(const id of IDS){let v;try{v=E(id);}catch(e){continue;}if(!v||typeof v!=='object')continue;if(v.isMaterial||v.isBufferGeometry||v.isObject3D){reg(v,id);continue;}
    let ks;try{ks=Object.keys(v).slice(0,400);}catch(e){continue;}
    for(const k of ks){let x;try{x=v[k];}catch(e){continue;}if(!x||typeof x!=='object')continue;if(Array.isArray(x)){for(const y of x.slice(0,300))reg(y,id+'.'+k+'[]');}else if(x.isMaterial||x.isBufferGeometry||x.isObject3D)reg(x,id+'.'+k);
     else if(!x.isTexture&&!(x instanceof Map)&&!(x instanceof Set)){let k2;try{k2=Object.keys(x).slice(0,60);}catch(e){continue;}for(const kk of k2){let y;try{y=x[kk];}catch(e){continue;}if(y&&typeof y==='object'&&(y.isMaterial||y.isBufferGeometry||y.isObject3D))reg(y,id+'.'+k+'.'+kk);}}}}
   const roots=new Map();const add=(o,c)=>{if(o&&o.isObject3D&&!roots.has(o))roots.set(o,c);};
   add(g('car'),'玩家車');for(const t of (g('TR.cars')||[]))add(t.obj,'NPC車(車流)');
   const objs=g('VIS3.objs')||{};for(const id in objs)add(objs[id],'路線NPC');
   add(g('VCK.grp'),'車內');add(g('sky'),'天空');
   P.N={matN,geoN,objN,roots,memo:new WeakMap(),BIG:new Set([g('world'),g('scene')].filter(Boolean))};};
  P.cat=o=>{const N=P.N;if(N.memo.has(o))return N.memo.get(o);let c=null;
   for(let p=o;p&&!c;p=p.parent){if(N.roots.has(p))c=N.roots.get(p);}
   if(!c){for(let p=o;p&&!c;p=p.parent){const u=p.userData||{};
     if(u.v21s)c='街景v21:'+u.v21s.kind;else if(u.s2t)c='樹(STREET2)';else if(u.tn)c='直角路口(TURN)';else if(u.kyLat)c='京都格子';else if(u.v22)c='接觸陰影';
     else if(u.f24)c='街景f24';else if(u.v25)c='街景v25';else if(u.hqst||u.hqs)c='高畫質街景';}}
   if(!c&&N.objN.has(o))c='物件:'+N.objN.get(o);
   if(!c){const m=Array.isArray(o.material)?o.material[0]:o.material;if(m&&N.matN.has(m))c='材質:'+N.matN.get(m);}
   if(!c&&o.geometry&&N.geoN.has(o.geometry))c='幾何:'+N.geoN.get(o.geometry);
   if(!c){for(let p=o.parent;p&&!c;p=p.parent)if(!N.BIG.has(p)&&N.objN.has(p))c='群組:'+N.objN.get(p);}
   if(!c){const m=Array.isArray(o.material)?o.material[0]:o.material;const u=Object.keys(o.userData||{}).slice(0,3).join('|');c='其他:'+o.type+':'+(m&&m.type)+(m&&m.color?':'+m.color.getHexString():'')+(m&&m.map?'+map':'')+(u?':'+u:'');}
   N.memo.set(o,c);return c;};
  const tri=(o,g2)=>{g2=g2||o.geometry;if(!g2||o.isPoints||o.isLine||o.isLineSegments)return 0;const ic=o.isInstancedMesh?o.count:(g2.isInstancedBufferGeometry?(g2.instanceCount===Infinity?1:g2.instanceCount):1);
   const idx=g2.index,pc=g2.attributes.position?g2.attributes.position.count:0;const n=idx?Math.min(idx.count,g2.drawRange.count):Math.min(pc,g2.drawRange.count);return n/3*ic;};
  // bbox 投影覆蓋率（上限估計；鏡頭在 bbox 裡＝1）
  const _b=new THREE.Box3(),_v=new THREE.Vector3(),_m=new THREE.Matrix4(),_m2=new THREE.Matrix4();
  const cover=(o,cam,W,H)=>{const g2=o.geometry;if(!g2)return 0;if(!g2.boundingBox)g2.computeBoundingBox();if(!g2.boundingBox||g2.boundingBox.isEmpty())return 0;
   if(o.isPoints){const n=Math.min(g2.drawRange.count,g2.attributes.position.count);const m=o.material;const sz=(m.size||1);
    // 粒子：用平均距離 8 m 估每顆的像素大小（sizeAttenuation），上限 1 層
    const px=m.sizeAttenuation===false?sz:sz*H/2/Math.tan(cam.fov*Math.PI/360)/8;return Math.min(1.5,n*px*px/(W*H));}
   const one=(mw)=>{_b.copy(g2.boundingBox).applyMatrix4(mw);if(_b.containsPoint(cam.position))return 1;
    // 盒子 8 角 → 鏡頭座標，邊跨過近平面就切開，投影後取凸包、再切到畫面內算面積（比單純外接矩形準）
    const n0=-(cam.near||.1),C=[];for(let i=0;i<8;i++)C.push(new THREE.Vector3(i&1?_b.max.x:_b.min.x,i&2?_b.max.y:_b.min.y,i&4?_b.max.z:_b.min.z).applyMatrix4(cam.matrixWorldInverse));
    const P=[];const prj=v=>{const q=v.clone().applyMatrix4(cam.projectionMatrix);P.push([q.x,q.y]);};
    for(const v of C)if(v.z<n0)prj(v);
    for(let i=0;i<8;i++)for(const b of[1,2,4]){const j=i|b;if(j===i)continue;const a=C[i],c=C[j];if((a.z<n0)!==(c.z<n0)){const t=(n0-a.z)/(c.z-a.z);prj(a.clone().lerp(c,t).setZ(n0));}}
    if(P.length<3)return 0;P.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);
    const lo=[],up=[];for(const p of P){while(lo.length>=2&&cr(lo[lo.length-2],lo[lo.length-1],p)<=0)lo.pop();lo.push(p);}
    for(let i=P.length-1;i>=0;i--){const p=P[i];while(up.length>=2&&cr(up[up.length-2],up[up.length-1],p)<=0)up.pop();up.push(p);}
    let poly=lo.slice(0,-1).concat(up.slice(0,-1));
    for(const[ax,sg]of[[0,1],[0,-1],[1,1],[1,-1]]){const inn=p=>sg*p[ax]<=1;const out=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length];const ia=inn(a),ib=inn(b);
      if(ia)out.push(a);if(ia!==ib){const t=(sg-a[ax])/(b[ax]-a[ax]);out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);}}poly=out;if(poly.length<3)return 0;}
    let A=0;for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length];A+=a[0]*b[1]-b[0]*a[1];}return Math.min(1,Math.abs(A)/2/4);};
   if(o.isInstancedMesh){let s=0;const n=Math.min(o.count,4000);for(let i=0;i<n;i++){o.getMatrixAt(i,_m);_m2.multiplyMatrices(o.matrixWorld,_m);s+=one(_m2);}return s;}
   return one(o.matrixWorld);};
  P.measure=async()=>{const R=E('renderer'),cam=E('camera'),sun=E('sun'),sc=E('scene');const raf=()=>new Promise(r=>requestAnimationFrame(r));
   const acc={},tr={},hooked=[];let shCalls=0,mCalls=0;const W=R.domElement.width,H=R.domElement.height;
   const fn=function(rr,scn,cm,g2,mat,grp){const pass=cm===cam?'m':(sun&&cm===sun.shadow.camera)?'s':'o';const c=P.cat(this);
    const a=acc[c]||(acc[c]={m:0,mt:0,s:0,st:0,o:0});if(pass==='s'){if(this.__lk)this.__lk.apply(this,arguments);return;}a[pass]++;const t=Math.round(tri(this,g2));a[pass+'t']=(a[pass+'t']||0)+t;
    if(pass==='m'){mCalls++;const m=mat||this.material;if(m&&(m.transparent||m.blending===THREE.AdditiveBlending)){const cv=cover(this,cam,W,H);const k=c;const x=tr[k]||(tr[k]={n:0,cov:0});x.n++;x.cov+=cv;}}
    if(this.__lk)this.__lk.apply(this,arguments);};
   sc.traverse(o=>{if(o.isMesh||o.isPoints||o.isLine||o.isSprite){o.__lk=o.onBeforeRender;o.onBeforeRender=fn;hooked.push(o);}});
   // 陰影 pass（r128 不呼叫 onBeforeRender）：包 renderBufferDirect，依鏡頭分
   const rbd=R.renderBufferDirect;let oCalls=0;R.renderBufferDirect=function(cm,scn,g2,mat,obj,grp){if(sun&&cm===sun.shadow.camera){shCalls++;const c=P.cat(obj);const a=acc[c]||(acc[c]={m:0,mt:0,s:0,st:0,o:0});a.s++;a.st+=Math.round(tri(obj,g2));}else if(cm!==cam)oCalls++;return rbd.apply(this,arguments);};
   const shAuto=R.shadowMap.autoUpdate,shNeed=R.shadowMap.needsUpdate;R.info.autoReset=false;R.info.reset();await raf();R.renderBufferDirect=rbd;
   const info={calls:R.info.render.calls,tris:R.info.render.triangles,prog:(R.info.programs||[]).length,geo:R.info.memory.geometries,tex:R.info.memory.textures};
   R.info.autoReset=true;for(const o of hooked){o.onBeforeRender=o.__lk||function(){};delete o.__lk;}
   let casters=0,casterTris=0;const vis=o=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;return true;};
   sc.traverse(o=>{if(!(o.isMesh||o.isPoints)||!o.castShadow||!vis(o))return;casters++;casterTris+=tri(o);});
   let trN=0,trCov=0;for(const k in tr){trN+=tr[k].n;trCov+=tr[k].cov;}
   const top=(m,f,n)=>Object.entries(m).sort((a,b)=>f(b[1])-f(a[1])).slice(0,n).map(([k,v])=>[k,v]);
   return{info,oCalls,shOn:!!(R.shadowMap.enabled&&sun.castShadow),shAuto,shNeed,shSize:sun.shadow.mapSize.x,shCalls,mCalls,casters,casterTris:Math.round(casterTris),
    trN,trCov:Math.round(trCov*100)/100,pr:R.getPixelRatio(),W,H,ql:E('QL.lvl'),
    topCalls:top(acc,a=>a.m,10).map(([k,a])=>[k,a.m,a.mt]),topTris:top(acc,a=>a.mt,8).map(([k,a])=>[k,a.m,a.mt]),topSh:top(acc,a=>a.s,8).map(([k,a])=>[k,a.s,a.st]),
    topTr:top(tr,a=>a.cov,8).map(([k,a])=>[k,a.n,Math.round(a.cov*100)/100])};};
  // 計時：每幀 runFrame、frame（不含 render）、render
  P.time=async(n)=>{const R=E('renderer');const raf=()=>new Promise(r=>requestAnimationFrame(r));const rr=R.render;let rT=0;
   R.render=function(){const a=performance.now();try{return rr.apply(this,arguments);}finally{rT+=performance.now()-a;}};
   const fr0=E('frame');let fT=0;E('frame=function(now){const a=performance.now();try{return window.__pf._fr0.apply(this,arguments);}finally{window.__pf._fT+=performance.now()-a;}}');P._fr0=fr0;P._fT=0;await raf();await raf();
   const run=[],frm=[],rnd=[];
   for(let i=0;i<n;i++){const a=performance.now();D.runFrame(1/60,D.coachPolicy());const b=performance.now();rT=0;P._fT=0;await raf();run.push(b-a);rnd.push(rT);frm.push(P._fT-rT);if(E('state')!=='run')break;}
   R.render=rr;E('frame=window.__pf._fr0');
   const st=a=>{const s=a.slice().sort((x,y)=>x-y);return{avg:Math.round(s.reduce((x,y)=>x+y,0)/Math.max(1,s.length)*100)/100,p90:Math.round((s[Math.floor(s.length*.9)]||0)*100)/100};};
   return{n:run.length,run:st(run),frame:st(frm),render:st(rnd)};};
 },IDS);
 await pg.evaluate(v=>{window.__SETTLE=v;},+(process.env.SETTLE||60));
 try{
  const keys=await pg.evaluate(()=>window.__dojo.LEVELS.map(l=>l.key));
  for(const LV of LVS){if(!keys.includes(LV)){console.log('no level',LV);continue;}const t0=Date.now();
   const lvR={views:{}};
   const base=await pg.evaluate(async([LV])=>{const D=window.__dojo,E=window.__ev;const st=E('settings');st.weather='clear';st.tod='day';
    D.manual=true;D.camHook=null;try{E('QL.sample=function(){}');E('endlessSeedNext=424242');}catch(e){}
    try{E('visSetView')(false);}catch(e){}
    const i=D.LEVELS.findIndex(l=>l.key===LV);window.__seed(1000+i);D.startLevel(i);
    for(let n=0;n<30;n++)D.runFrame(1/60,D.coachPolicy());window.__pf.names();
    return{hq:E("typeof hqLevel==='function'?hqLevel():-1"),len:E('totalLen'),ql:E('QL.lvl'),pr:E('renderer').getPixelRatio()};},[LV]);
   lvR.base=base;const pts=[];for(let k=0;k<NP;k++)pts.push(Math.round(60+(base.len-160)*(k+.5)/NP));
   for(const V of VIEWS){const vr=lvR.views[V]={pts:[]};
    for(const s of pts){
     const r=await pg.evaluate(async([s,V,TF])=>{const D=window.__dojo,E=window.__ev;if(E('state')!=='run'){return{s,skip:E('state')};}
      try{E('visSetView')(V==='in');}catch(e){}D.teleport(s,40/3.6);const raf=()=>new Promise(r=>requestAnimationFrame(r));
      for(let n=0;n<+(window.__SETTLE||60);n++){D.runFrame(1/60,D.coachPolicy());await raf();}
      const m=await window.__pf.measure();return Object.assign({s},m);},[s,V,TF]);
     if(PROF){await cdp.send('Profiler.start');await cdp.send('HeapProfiler.startSampling',{samplingInterval:512,includeObjectsCollectedByMajorGC:true,includeObjectsCollectedByMinorGC:true});}
     const tm=await pg.evaluate(async(TF)=>window.__pf.time(TF),TF);
     if(PROF){const hp=await cdp.send('HeapProfiler.stopSampling');const cp=await cdp.send('Profiler.stop');tm.prof=profAgg(cp.profile);tm.heap=heapAgg(hp.profile);tm.heap.perFrameKB=Math.round(tm.heap.allKB/Math.max(1,tm.n)*10)/10;}
     r.time=tm;vr.pts.push(r);
     console.log(tag,HQV,LV,V,'s',s,'calls',r.info&&r.info.calls,'tris',r.info&&r.info.tris,'sh',r.shCalls,'tr',r.trN,r.trCov,'run',tm.run.avg,'frm',tm.frame.avg,'rnd',tm.render.avg,PROF?('alloc/f '+tm.heap.perFrameKB+'KB'):'');}
   }
   res[LV]=lvR;fs.writeFileSync(f,JSON.stringify(res,null,1));console.log(LV,((Date.now()-t0)/1000|0)+'s');}
 }finally{console.log('errs',JSON.stringify(errs.slice(0,10)));await br.close();}})();
