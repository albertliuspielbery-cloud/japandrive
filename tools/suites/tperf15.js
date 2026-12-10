// [1.5-PERF] 效能回合：省下的 draw call 畫面要一模一樣、標線合併後同位置同畫面、自動畫質兩個調節器不連降
// 用法（App 打包，先 python3 app/mkapp.py）：flock /home/claude/wk/chromium.lock node tools/suites/tperf15.js；ONLY=skip,merge,gov
//   skip：正常畫一幀（開「透明度 0 不畫」），再只把這一幀省掉的物件照原本的材質疊畫上去（不清畫面）→ 像素逐一比對要完全相同（＝它們本來就看不見）；
//         同一幀關掉時 draw call 要多（標準／高畫質／極高 × 車外／車內；踩煞車時煞車燈光暈照畫）
//   merge：一般駕駛關標線：合併後的三角形（世界座標）跟原本的一樣；同鏡頭只畫原本的／只畫合併的，像素完全相同；遊戲畫面 draw call 變少；合併網格沒被碰撞（n5）收進去
//   gov：模擬「解析度 1.5 時一幀 21.5 ms、越低越快」：同一段變慢只降一格（1.25），不會 QL＋V22G 連降到 1.0；關掉 PF15.gov 對照
const {open}=require('../hq/lib');
const res=[];const ok=(id,cond,info)=>{res.push([id,!!cond,info]);console.log((cond?'PASS':'FAIL').padEnd(5),id.padEnd(26),info==null?'':JSON.stringify(info).slice(0,600));};
const ONLY=(process.env.ONLY||'skip,merge,gov').split(',');const want=k=>ONLY.includes(k);
const SET=hq=>JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq,car:'yaris'});
const INIT=hq=>`window.__PF15KEEP=1;window.__seed=s=>{Math.random=function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};window.__seed(777);if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET(hq))});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`;
// 頁面裡：同一個狀態畫兩次（反射不換面），讀像素比對
const CMP=`window.__pfCmp=function(){const E=window.__ev,D=window.__dojo,R=E('renderer'),sc=E('scene'),cam=E('camera'),gl=R.getContext(),P=D.pf15;
 let RC=null;try{RC=E('HQ2.R');}catch(e){}const busy=RC&&RC.busy;if(RC)RC.busy=true;
 const rd=()=>{const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,px=new Uint8Array(w*h*4);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,px);return px;};
 const calls=on=>{P.on=on;R.info.autoReset=false;R.info.reset();R.render(sc,cam);const c=R.info.render.calls;R.info.autoReset=true;return c;};
 try{const cOff=calls(false);P.log=[];const cOn=calls(true);const a=rd();const skipped=P.log.slice();P.log=null;
  // 只畫省掉的那幾個（不清畫面、不畫背景、不更新陰影）
  const set=new Set(skipped),rbd=R.renderBufferDirect,ac=R.autoClear,bg=sc.background,sm=R.shadowMap.autoUpdate,nu=R.shadowMap.needsUpdate;let drawn=0;
  R.renderBufferDirect=function(cm,s2,g,m,o){if(cm===cam&&set.has(o)){drawn++;return rbd.apply(this,arguments);}};
  P.on=false;R.autoClear=false;sc.background=null;R.shadowMap.autoUpdate=false;R.shadowMap.needsUpdate=false;
  try{E('_visRender')(sc,cam);}finally{R.renderBufferDirect=rbd;P.on=true;R.autoClear=ac;sc.background=bg;R.shadowMap.autoUpdate=sm;R.shadowMap.needsUpdate=nu;}
  const b=rd();let diff=0,mx=0;for(let i=0;i<a.length;i++){const d=Math.abs(a[i]-b[i]);if(d){diff++;if(d>mx)mx=d;}}
  return{callsOff:cOff,callsOn:cOn,skipped:skipped.length,drawn,diff,max:mx,kinds:[...new Set(skipped.map(o=>o.type+':'+(o.material&&o.material.type)))]};}
 finally{if(RC)RC.busy=busy;}};`;
(async()=>{const errs=[];
 // ---- skip ----
 if(want('skip'))for(const hq of['off','on','ultra']){const P=await open(430,932,1,{init:INIT(hq)+CMP});errs.push(...P.errs);
  try{const r=await P.pg.evaluate(async()=>{const D=window.__dojo,E=window.__ev;D.manual=true;E('QL.sample=function(){}');const raf=()=>new Promise(r=>requestAnimationFrame(r));const out={};
   for(const[lv,s]of[['fuji',2000],['city',234]]){const i=D.LEVELS.findIndex(l=>l.key===lv);window.__seed(1000+i);D.startLevel(i);for(let n=0;n<20;n++)D.runFrame(1/60,D.coachPolicy());
    for(const v of['out','in']){E('visSetView')(v==='in');D.teleport(s,40/3.6);for(let n=0;n<20;n++){D.runFrame(1/60,D.coachPolicy());await raf();}
     out[lv+'_'+v]=window.__pfCmp();}}
   // 踩煞車：煞車燈光暈要畫（透明度 > 0 照畫）
   E('visSetView')(false);D.teleport(234,0);for(let n=0;n<6;n++){D.runFrame(1/60,{thr:0,brk:1,steer:0});await raf();}
   const bg=E('brakeGlow');for(const sp of bg)sp.material.opacity=0;out.noBrake=window.__pfCmp();
   for(const sp of bg)sp.material.opacity=.85;out.brake=window.__pfCmp();for(const sp of bg)sp.material.opacity=0;
   out.hq=E('hqLevel()');return out;});
   for(const k of['fuji_out','fuji_in','city_out','city_in'])ok(`skip-${hq}-${k}`,r[k].diff===0&&r[k].drawn===r[k].skipped&&r[k].callsOn===r[k].callsOff-r[k].skipped&&(k.endsWith('_in')?true:r[k].skipped>=6)&&(r[k].skipped>0||k.endsWith('_in')),r[k]);
   ok(`skip-${hq}-brakeDrawn`,r.brake.diff===0&&r.noBrake.diff===0&&r.brake.skipped===r.noBrake.skipped-2,{brake:r.brake,noBrake:r.noBrake});
  }finally{await P.br.close();}}
 // ---- merge ----
 if(want('merge')){const P=await open(430,932,1,{init:INIT('on')});errs.push(...P.errs);
  try{const r=await P.pg.evaluate(async()=>{const D=window.__dojo,E=window.__ev,THREE=window.THREE;D.manual=true;E('QL.sample=function(){}');const raf=()=>new Promise(r=>requestAnimationFrame(r));const out={};
   const R=E('renderer'),gl=R.getContext(),VR=E('_visRender');const rd=()=>{const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,px=new Uint8Array(w*h*4);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,px);return px;};
   const tri=(g,M)=>{const p=g.attributes.position,ix=g.index,v=new THREE.Vector3(),o=[];const n=ix?ix.count:p.count;for(let i=0;i<n;i++){v.fromBufferAttribute(p,ix?ix.getX(i):i).applyMatrix4(M);o.push([v.x,v.y,v.z]);}return o;};
   const srt=a=>a.sort((p,q)=>Math.round(p[0]*20)-Math.round(q[0]*20)||Math.round(p[2]*20)-Math.round(q[2]*20)||Math.round(p[1]*20)-Math.round(q[1]*20));
   for(const lv of D.LEVELS.filter(l=>l.g19&&!l.quiz).map(l=>l.key)){const i=D.LEVELS.findIndex(l=>l.key===lv);window.__seed(1000+i);D.startLevel(i);for(let n=0;n<10;n++)D.runFrame(1/60,D.coachPolicy());
    const M=D.pf15.mg,keep=(M.keep||[]).slice(),groups=keep.filter(x=>x.merged),orig=keep.filter(x=>!x.merged);const o={groups:groups.length,from:M.from,orig:orig.length};out[lv]=o;if(!groups.length)continue;
    const grp=groups[0].merged.parent;grp.updateMatrixWorld(true);
    // 1. 三角形（世界座標）一樣
    const A=[],B=[];for(const m of orig){m.updateMatrix();A.push(...tri(m.geometry,new THREE.Matrix4().multiplyMatrices(grp.matrixWorld,m.matrix)));}
    for(const g of groups)B.push(...tri(g.merged.geometry,g.merged.matrixWorld));srt(A);srt(B);let md=0;if(A.length===B.length)for(let k=0;k<A.length;k++)md=Math.max(md,Math.abs(A[k][0]-B[k][0]),Math.abs(A[k][1]-B[k][1]),Math.abs(A[k][2]-B[k][2]));o.triMaxDiff=+md.toExponential(2);o.triSame=A.length===B.length&&md<0.002;o.verts=A.length;
    o.mat=groups.every(g=>orig.some(m=>m.material===g.merged.material));o.maxH=Math.max(...groups.map(g=>{g.merged.geometry.computeBoundingBox();const b=g.merged.geometry.boundingBox;return b.max.y-b.min.y;}));
    // 2. 同鏡頭只畫原本的／只畫合併的（最大那一群正上方 35 m 往下看）
    const big=groups.slice().sort((a,b)=>b.n-a.n)[0];const c=big.merged.geometry.boundingSphere.center.clone().applyMatrix4(big.merged.matrixWorld);
    const cam=new THREE.PerspectiveCamera(50,gl.drawingBufferWidth/gl.drawingBufferHeight,.5,500);cam.position.set(c.x,c.y+35,c.z+.01);cam.lookAt(c);cam.updateMatrixWorld(true);
    const tmp=new THREE.Scene();tmp.background=new THREE.Color(0x203040);const hold=new THREE.Group();hold.matrixAutoUpdate=false;hold.matrix.copy(grp.matrixWorld);tmp.add(hold);
    for(const m of orig)hold.add(m);tmp.updateMatrixWorld(true);VR(tmp,cam);const pa=rd();for(const m of orig)hold.remove(m);
    const mm=groups.map(g=>{const x=new THREE.Mesh(g.merged.geometry,g.merged.material);x.matrixAutoUpdate=false;x.matrix.copy(g.merged.matrix);hold.add(x);return x;});tmp.updateMatrixWorld(true);VR(tmp,cam);const pb=rd();
    let diff=0,lit=0;for(let k=0;k<pa.length;k+=4){if(pa[k]!==pb[k]||pa[k+1]!==pb[k+1]||pa[k+2]!==pb[k+2])diff++;if(pa[k]>200)lit++;}o.isoDiff=diff;o.isoLit=lit;
    // 3. 遊戲畫面 draw call：合併的 vs 原本的
    E('visSetView')(false);let best=0,bd=1e18;const pts=E('pts');for(let k=0;k<pts.length;k+=2){const d=(pts[k].x-c.x)**2+(pts[k].z-c.z)**2;if(d<bd){bd=d;best=k;}}
    D.teleport(Math.max(5,best-20),0);for(let n=0;n<8;n++){D.runFrame(1/60,{thr:0,brk:1,steer:0});await raf();}
    const sc=E('scene'),gc=E('camera'),calls=()=>{R.info.autoReset=false;R.info.reset();R.render(sc,gc);const k=R.info.render.calls;R.info.autoReset=true;return k;};
    o.callsMerged=calls();for(const g of groups)g.merged.visible=false;for(const m of orig)grp.add(m);o.callsOrig=calls();for(const m of orig)grp.remove(m);for(const g of groups)g.merged.visible=true;}
   return out;});
   let any=0;for(const k in r){const o=r[k];if(!o.groups){continue;}any++;
    ok('merge-'+k,o.triSame&&o.mat&&o.isoDiff<=Math.max(4,o.isoLit*0.002)&&o.isoLit>50&&o.callsMerged<o.callsOrig,o);   /* 邊緣差 1 個像素以內（浮點誤差 <2 mm） */
    ok('merge-'+k+'-flat',o.maxH<0.8,{maxH:o.maxH});}
   ok('merge-any',any>=2,Object.fromEntries(Object.entries(r).map(([k,o])=>[k,o.groups+'/'+o.from])));
  }finally{await P.br.close();}}
 // ---- gov ----
 if(want('gov')){const P=await open(430,932,1,{init:INIT('on')});errs.push(...P.errs);
  try{const r=await P.pg.evaluate(async()=>{const D=window.__dojo,E=window.__ev,QL=E('QL'),V=E('V22G'),R=E('renderer');const i=D.LEVELS.findIndex(l=>l.key==='free');D.manual=true;D.startLevel(i);D.runFrame(1/60,{thr:0,brk:1,steer:0});
   const PR0=QL.tiers.map(t=>t.pr);const sim=(gov,base,secs,ph=0)=>{D.pf15.gov=gov;D.settings.quality='auto';[1.5,1.25,1,.8,.65].forEach((v,k)=>QL.tiers[k].pr=v);   // 跟 iPhone（DPR 3）一樣的分級
    QL.floor=0;QL.apply(0);V.prCap=9;V.ext=2;V.hold=0;V.hiT=V.loT=0;V.last=0;V.acc=V.n=0;V.upT=-1e9;QL.apply(0);
    QL.warm=new Array(90).fill(1/60);QL.target=1/60;QL.bad=QL.good=QL.n=QL.sum=0;QL.cool=0;QL.spike=0;QL.lastUp=-1e9;const G=E('G24P');G.vs=1000/60;G.vsOK=true;G.costN=0;
    let t=performance.now()+1000;const t00=t;const tr=[];let minPr=9,ch=0,last=R.getPixelRatio();D.manual=false;
    try{while(t<performance.now()+1000+secs*1000){const pr=R.getPixelRatio(),ms=Math.max(1000/60,base*(pr/1.5)**2);   // 畫素越少越快；最快一個 vsync
      t+=ms;QL.sample(ms/1000);if(t>t00+ph*1000)E('v22Gov')(t);const p2=R.getPixelRatio();if(Math.abs(p2-last)>.01){ch++;tr.push([Math.round((t-performance.now()-1000)/100)/10,+p2.toFixed(2)]);last=p2;}minPr=Math.min(minPr,p2);}}
    finally{D.manual=true;}return{minPr:+minPr.toFixed(2),endPr:+R.getPixelRatio().toFixed(2),ch,tr:tr.slice(0,12),ql:QL.lvl,cap:V.prCap,ext:V.ext};};
   const o={on:[],off:[]};for(const ph of[0,.1,.2,.3,.4,.6,.8]){o.on.push(sim(true,24,30,ph));o.off.push(sim(false,24,30,ph));}o.heavyOn=sim(true,60,40);o.lightOn=sim(true,15,20);D.pf15.gov=true;PR0.forEach((v,k)=>QL.tiers[k].pr=v);QL.apply(0);V.prCap=9;V.ext=2;return o;});
   ok('gov-oneStep',r.on.every(x=>x.minPr>=1.24),r.on.map(x=>x.minPr+'/'+x.endPr+' '+JSON.stringify(x.tr.slice(0,4))));
   ok('gov-offForComparison',true,r.off.map(x=>x.minPr+'/'+x.endPr+' '+JSON.stringify(x.tr.slice(0,4))));
   ok('gov-heavyStillDrops',r.heavyOn.minPr<=0.81,r.heavyOn);
   ok('gov-lightNoDrop',r.lightOn.ch===0&&r.lightOn.endPr===1.5,r.lightOn);
  }finally{await P.br.close();}}
 ok('noPageErrors',errs.length===0,errs.slice(0,5));
 const pass=res.filter(x=>x[1]).length;console.log('SUMMARY',pass+'/'+res.length,'pass',res.filter(x=>!x[1]).map(x=>x[0]).join(','));})();
