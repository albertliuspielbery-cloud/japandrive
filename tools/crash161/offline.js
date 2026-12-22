// [1.6.1-CRASH] 不開瀏覽器、不用拿鎖：在 Node 裡用遊戲的車身建模程式建出每台車，跑 crash161.js 真的撞擊流程（c161PreSwap＋c161Hit＋c161Shape），檢查車殼幾何
// 用法：node --expose-gc tools/crash161/offline.js [車,…]
//   GEO＝資料夾（<車>.json：[{kind,pos,nor}] base64，從瀏覽器倒出來的真的車殼，含高畫質零件）→ 用那份，不自己建
//   ROOT＝車款來源（要有 index.html、tools/cars15、ncb161、nck161；預設整合版 M161）；SRC＝要測的 crash161.js（預設本分支）；REF＝另一份 crash161.js，逐頂點比「前方單側撞擊」有沒有變
// 檢查：前後左右四個角撞到底的翻面面積（單一角 ≤50 cm²；兩個角都撞爛 ≤200 cm² 而且沒有一片超過 25 cm²）、縮進量在撞的那一側比較大、先撞一側再撞另一側兩邊都保留、換畫質重套一樣、拖回再撞＝第一次、換車後記憶體
const fs=require('fs'),path=require('path'),vm=require('vm');
const HERE=path.join(__dirname,'..','..'),ROOT=process.env.ROOT||(fs.existsSync(path.join(HERE,'tools','nck161','nck161.js'))?HERE:'/home/claude/wk/M161'),SRC=process.env.SRC||path.join(__dirname,'crash161.js'),REF=process.env.REF||'';
const src=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');
const cut=(s,a,b,from)=>{const i=s.indexOf(a,from||0),j=s.indexOf(b,i+1);if(i<0||j<0)throw new Error('找不到 '+a+' / '+b);return s.slice(i,j);};
const T=f=>fs.readFileSync(path.join(ROOT,'tools',f),'utf8'),END='for(const k in SPECS)CAR_SPECS[k]=SPECS[k];';
const base=['const clamp=(x,a,b)=>x<a?a:x>b?b:x;const lerp=(a,b,t)=>a+(b-a)*t;',cut(src,'function rng(seed)','\n'),cut(src,'const CM={','/* ---------- wheel:'),cut(src,'function buildRefSUV','/* ---------- '),cut(src,'function carPlates','let CAR_SH=null'),
 cut(src,'const CAR_LAMP_LENS','// door handle'),cut(src,'function carHandle','// cabin silhouettes'),cut(src,'const CAR_INT=','// bake ambient'),cut(src,'/* ---------- generic parametric body','/* ---------- makeCar')].join('\n');
const stubs='const F24_CARFAM={},F24_CARX={},HQ_STYLE={},GCARS={},CARS={},CAR_DESC={},CAR_COLORS=[];function hqWheelDraw(){}function hqBuildParts(){}function hqCockpitSync(){}function hqCockpitUpdate(){}function carBake(){}function hqSpecMirror(){}function hqWheelMat(){}function makeCar(){}const CK14_SPEC={},TMASS={},HQC={};function ck14Cluster(){}';
const sets={base:['','yaris,prius,sienta,alphard,kei,aqua,fit,forester,freed,noah,serena,hiace'],
 c13:[()=>{const i=src.indexOf('/* ===== [1.3-CARS]'),a=src.indexOf('const {ss,cl}=CM;',i),b=src.indexOf(END,a);return src.slice(a,b)+END;},'ryusei,hokushin'],c15:[()=>T('cars15/models.js'),'ev15,rs15'],camp:[()=>T('cars15/camper.js'),'camper'],
 ncb:[()=>cut(T('ncb161/ncb.js'),'const {ss,cl}=CM;',END)+END,'sed16,suv16,cpe16'],nck:[()=>cut(T('nck161/nck161.js'),'const {ss,cl}=CM;','function nckSpecs()')+'for(const k in NCK_P)CAR_SPECS[k]=nckSpec(k,0);','keiht,keitr']};
// 遊戲其他段落的替身（只有撞擊流程會碰到的）；V21D 的拆件／還原用原本的程式
const line=(s,a)=>{const i=s.indexOf(a);if(i<0)throw new Error('找不到 '+a);return s.slice(i,s.indexOf('\n',i));};
const env=`
const KMH=3.6;var state='run',guide={},tut=null,L={_st:{pend:{reason:''}}},stats={t:0},sim={x:0,y:0,z:0,psi:0,speed:0},car=null,shadowGeo=null,VIEW={cockpit:false},settings={},world=null,TOLD=[];
var GR={on:false,t:0,buf:[]},N5={fid:0,lastHit:null},N5_SOFT=/行人|鹿/,FLY=[],DMG={p:null,lc:new Map()},HSND_N=null;const V21D={parts:null,live:[],R:rng(5)},_hitchBox=new WeakMap(),flakeTex=new THREE.Texture(),scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(),performance={now:()=>Date.now()};
const n5Tier=()=>3,n5Bus=()=>null,n5Hq=()=>0,playerVW=()=>[0,0],coach=t=>TOLD.push(t),$=()=>null,hitchBoxBuild=()=>null,__elog=(e,w)=>console.log('  ERR',w,e&&e.message),f24Sum=()=>false,n5StatNear=()=>{},carColorHex=()=>0,carPaint=()=>({userData:{paintC:{r:.8,g:.1,b:.1}}});
const _nop=new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>0:_nop,apply:()=>_nop,set:()=>true}),document={createElement:()=>({getContext:()=>_nop,style:{}}),querySelector:()=>null,head:_nop},renderer={domElement:{height:900}};
const CAR_SH={glass:new THREE.MeshBasicMaterial(),hl:new THREE.MeshBasicMaterial(),plateW:new THREE.MeshBasicMaterial(),plateK:new THREE.MeshBasicMaterial()};
function dmgPReset(){}var dmgLampBreak=()=>{},dmgTex=()=>null,dmgPLamps=()=>{};function hitchCloneP(g0){const g=g0.clone();g.userData={};return g;}const HITCH={off:false};
`+cut(src,'function v21dParts()','function v21dReset()')+cut(src,'function v21dReset()','const _v21dV')+line(src,'function hitchPPartsInit()')+'\n';
const cr=f=>{const s=fs.readFileSync(f,'utf8');return cut(s,'const C161={','/* ---------- 掛勾');};
const run=`

;this.__carG=(type,L)=>{const paint=new THREE.MeshBasicMaterial();paint.userData.paintC=1;const tl=new THREE.MeshBasicMaterial(),mats={body:paint,glass:CAR_SH.glass,lamp:tl,head:CAR_SH.hl,plate:CAR_SH.plateW};
 const G=L.map(p=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(p.pos),3));if(p.nor)g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(p.nor),3));return[p.kind,g];}),B=G.find(q=>q[0]==='body')[1];B.computeBoundingBox();const bb=B.boundingBox;
 const mk=()=>{const c=new THREE.Group(),b=new THREE.Group();c.add(b);for(const[k,g]of G)b.add(new THREE.Mesh(g,mats[k]));c.userData={body:b,tl,type,dims:{front:bb.max.z,rear:-bb.min.z,wid:bb.max.x-bb.min.x},wheels:[]};return c;};mk.g0=B;return mk;};
this.__car=type=>{const S0=CAR_SPECS[type],P=type==='yaris'?buildRefSUV():buildCarGen(S0);
 if(S0&&S0.sculpt){const f=[0,0,0];for(const n of['body','glass','lamp','head']){const p=P[n].attributes.position;for(let i=0;i<p.count;i++){S0.sculpt(p.getX(i),p.getY(i),p.getZ(i),f);p.setXYZ(i,p.getX(i)+f[0],p.getY(i)+f[1],p.getZ(i)+f[2]);}}}
 const G={};for(const n of['body','glass','lamp','head'])if(P[n]){let g=P[n];if(g.index)g=g.toNonIndexed();if(!g.attributes.normal)g.computeVertexNormals();G[n]=g;}
 const paint=new THREE.MeshBasicMaterial();paint.userData.paintC=1;const tl=new THREE.MeshBasicMaterial(),mats={body:paint,glass:CAR_SH.glass,lamp:tl,head:CAR_SH.hl};G.body.computeBoundingBox();const bb=G.body.boundingBox;
 const mk=()=>{const c=new THREE.Group(),b=new THREE.Group();c.add(b);for(const n in G)b.add(new THREE.Mesh(G[n],mats[n]));c.userData={body:b,tl,type,dims:{front:bb.max.z,rear:-bb.min.z,wid:bb.max.x-bb.min.x},wheels:[]};return c;};mk.g0=G.body;return mk;};   // 遊戲裡車款的原始幾何一直留著（車款表）→ 這裡也留著，才量得到換車後沒放掉的快取
const _cr3=(P,o)=>{const ax=P[o+3]-P[o],ay=P[o+4]-P[o+1],az=P[o+5]-P[o+2],bx=P[o+6]-P[o],by=P[o+7]-P[o+1],bz=P[o+8]-P[o+2];return[ay*bz-az*by,az*bx-ax*bz,ax*by-ay*bx];};
const _body=()=>c161Parts().find(p=>p.kind==='body'),_rest=p=>{const g=p.o.geometry,u=g.userData&&g.userData.c161rest;return u?u.pos:p.g0.attributes.position.array;};
this.__geo=()=>{const p=_body(),R=_rest(p),a=p.o.geometry.attributes.position.array,A0=p.g0.attributes.position.count,bb=p.g0.boundingBox,W=(bb.max.x-bb.min.x)/2;let nan=0,n=0,ar=0,st=0;const loc=[],q={fl:0,fr:0,rl:0,rr:0};
 for(let i=0;i<a.length;i+=3){if(!isFinite(a[i]+a[i+1]+a[i+2]))nan++;const x=R[i],d=a[i+2]-R[i+2],s=x>.7*W?'l':x<-.7*W?'r':'';if(!s)continue;if(R[i+2]>0)q['f'+s]=Math.max(q['f'+s],-d);else q['r'+s]=Math.max(q['r'+s],d);}
 for(let t=0;t<a.length/9;t++){const p0=_cr3(R,t*9),p1=_cr3(a,t*9),la=Math.hypot(...p0),lc=Math.hypot(...p1);if(la<1e-9)continue;if(p0[0]*p1[0]+p0[1]*p1[1]+p0[2]*p1[2]<0){n++;ar+=lc*5e3;const o=t*9;loc.push([(R[o]+R[o+3]+R[o+6])/3,(R[o+1]+R[o+4]+R[o+7])/3,(R[o+2]+R[o+5]+R[o+8])/3,p0[0]/la,p0[1]/la,p0[2]/la,lc*5e3,t]);}if(lc>la*6&&lc*5e3>5)st++;}
 // 露在外面嗎：從三角形中心往外（變形前的法線方向）射線，1.5 m 內沒再打到車身＝外側
 let ext=0;const top=[];if(loc.length&&loc.length<400){const m=new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(new Float32Array(R),3)),new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));m.updateMatrixWorld();const rc=new THREE.Raycaster();for(const l of loc){const nr=new THREE.Vector3(l[3],l[4],l[5]);rc.set(new THREE.Vector3(l[0],l[1],l[2]).addScaledVector(nr,.004),nr);rc.far=1.5;if(!rc.intersectObject(m).length&&l[4]>-.7){ext+=l[6];top.push(l);}}}
 top.sort((x,y)=>y[6]-x[6]);loc.sort((x,y)=>y[6]-x[6]);const cm=o=>{for(const k in o)o[k]=+(o[k]*100).toFixed(1);return o;};
 return{cm2:+ar.toFixed(1),ext:+ext.toFixed(1),flip:n,st,nan,add:(a.length/3-A0)/3,back:cm(q),loc:loc.slice(0,12).map(l=>l.map(v=>+v.toFixed(3)))};};
// 後車牌有沒有被車殼蓋住：車牌上 9×5 點，車殼在同一個 (x,y) 比車牌更外面的點數（沒有車牌＝null）
this.__plate=()=>{const P=c161Parts(),p=P.find(q=>q.kind==='plate');if(!p||p.o.geometry===p.g0)return null;const R0=p.g0.attributes.position.array,A=p.o.geometry.attributes.position.array,D=_body().o.geometry.attributes.position.array,V=[];for(let i=0;i<R0.length;i+=3)if(R0[i+2]<0)V.push(i);if(!V.length)return null;
 let x0=9,x1=-9,y0=9,y1=-9;for(const i of V){x0=Math.min(x0,A[i]);x1=Math.max(x1,A[i]);y0=Math.min(y0,A[i+1]);y1=Math.max(y1,A[i+1]);}const at=(x,y,T,n)=>{let m=-9;for(let t=0;t<n;t+=9){const ax=T[t],ay=T[t+1],bx=T[t+3]-ax,by=T[t+4]-ay,cx=T[t+6]-ax,cy=T[t+7]-ay,d=bx*cy-by*cx;if(Math.abs(d)<1e-9)continue;const px=x-ax,py=y-ay,s=(px*cy-py*cx)/d,u=(bx*py-by*px)/d;if(s<0||u<0||s+u>1)continue;m=Math.max(m,-(T[t+2]*(1-s-u)+T[t+5]*s+T[t+8]*u));}return m;};
 const Q=[];for(let i=0;i<A.length;i+=9)if(R0[i+2]<0)Q.push(...A.slice(i,i+9));let n=0,w=0;for(let u=0;u<9;u++)for(let v=0;v<5;v++){const x=x0+(x1-x0)*(u+.5)/9,y=y0+(y1-y0)*(v+.5)/5,zp=at(x,y,Q,Q.length),zb=at(x,y,D,D.length);if(zp<-8)continue;if(zb>zp+.001){n++;w=Math.max(w,zb-zp);}}return{hid:n,cm:+(w*100).toFixed(1)};};
this.__pos=()=>c161Parts().map(p=>[p.kind,p.o.geometry.attributes.position.array.slice(),p.o.geometry.attributes.normal?p.o.geometry.attributes.normal.array.slice():null]);
this.__hit=(lx,lz,kmh)=>{stats.t+=1;sim.speed=kmh/3.6;if(!C161.off){c161PreSwap(kmh/3.6,'car',lx,lz);c161Hit(kmh/3.6,'car',lx,.6,lz);}};
this.__set=mk=>{v21dReset();c161Reset('t');car=mk();const D=car.userData.dims;c161Prep();if(!V21D.parts)hitchPPartsInit();return D;};
this.__rebuild=mk=>{c161GeoReset();v21dReset();car=mk();if(C161.act)c161Shape();};
this.__tow=()=>c161Reset('tow');this.__held=L=>L.filter(m=>C161.plans&&C161.plans.has(m.g0)).length;this.__C=C161;this.__told=TOLD;
`;
const mkctx=(k,file)=>{const ctx={console,Math,Date,Float32Array,Int32Array,Uint8Array,Object,Array,Set,Map,WeakMap,JSON,Proxy,Symbol,requestAnimationFrame:()=>0,setTimeout:()=>0,window:{}};ctx.self=ctx;ctx.globalThis=ctx;vm.createContext(ctx);vm.runInContext(fs.readFileSync(path.join(ROOT,'app','vendor','three.min.js'),'utf8'),ctx);
 const sp=sets[k][0];vm.runInContext(base+'\n'+stubs+'\n'+(sp?sp():'')+'\n'+env+cr(file)+run,ctx);return ctx;};
const GEO=process.env.GEO||'',f32=b=>{const u=Buffer.from(b,'base64');return Array.from(new Float32Array(u.buffer.slice(u.byteOffset,u.byteOffset+u.length)));};
const mkcar=(X,t)=>{const f=GEO&&path.join(GEO,t+'.json');return f&&fs.existsSync(f)?X.__carG(t,JSON.parse(fs.readFileSync(f,'utf8')).map(p=>({kind:p.kind,pos:f32(p.pos),nor:p.nor&&f32(p.nor)}))):X.__car(t);};
module.exports={mkctx,sets,mkcar};
if(require.main!==module)return;
const want=(process.argv[2]||'').split(',').filter(Boolean),bad=[],ck=(t,id,ok,info)=>{if(!ok){bad.push(t+':'+id);console.log('   FAIL',t,id,JSON.stringify(info));}};
const dif=(A,B)=>{let m=0;if(A.length!==B.length)return 9;for(let i=0;i<A.length;i++){const a=A[i][1],b=B[i][1];if(a.length!==b.length)return 8;for(let j=0;j<a.length;j++)m=Math.max(m,Math.abs(a[j]-b[j]));}return m;};
const same=(A,B)=>A.length===B.length&&A.every((p,i)=>[1,2].every(c=>!p[c]&&!B[i][c]||p[c].length===B[i][c].length&&p[c].every((v,j)=>v===B[i][c][j])));
const mb=()=>{if(global.gc){global.gc();global.gc();}return process.memoryUsage().arrayBuffers/1048576;};
console.log('車款 | 翻面 cm²（括號＝露在外面看得到的）：前左 前右 後左 後右 | 先前左再後右 | 先前左再前右 | 新增三角形 前左/後左');const mem=[];let N=0;
for(const k in sets){const list=sets[k][1].split(',').filter(c=>!want.length||want.includes(c));if(!list.length)continue;const X=mkctx(k,SRC),Y=REF?mkctx(k,REF):null,m0=mb(),KEEP=[];
 for(const t of list){N++;const mk=mkcar(X,t);KEEP.push(mk);let D=X.__set(mk);const F=D.front-.05,R=-D.rear+.05,xs=D.wid/2*.6,C={fl:[xs,F],fr:[-xs,F],rl:[xs,R],rr:[-xs,R]},r={};
  for(const c in C){X.__set(mk);X.__hit(...C[c],60);r[c]=X.__geo();const g=r[c],b=g.back,pl=c[0]==='r'?X.__plate():null;if(pl)ck(t,c+' 後車牌沒被蓋住',pl.hid===0,pl);const o={fl:'fr',fr:'fl',rl:'rr',rr:'rl'}[c];ck(t,c+' 翻面',g.cm2<=50&&!g.nan,{cm2:g.cm2,ext:g.ext,st:g.st,loc:g.loc.slice(0,3)});ck(t,c+' 撞的那側縮比較多',b[c]>b[o]+5,b);
   if(Y&&c[0]==='f'){const mk2=mkcar(Y,t);Y.__set(mk2);Y.__hit(...C[c],60);const A=X.__pos(),B=Y.__pos();ck(t,c+' 前方和 REF 逐位元相同',c==='fl'?same(A,B):same(A.filter(p=>p[0]==='body'),B.filter(p=>p[0]==='body')),{dif:dif(A,B)});if(c==='fr')r.lampDif=dif(A,B);
    Y.__set(mk2);Y.__hit(...C[c],26);X.__set(mk);X.__hit(...C[c],26);ck(t,c+' 前方中度和 REF 相同',c==='fl'?same(X.__pos(),Y.__pos()):dif(X.__pos().filter(p=>p[0]==='body'),Y.__pos().filter(p=>p[0]==='body'))===0,0);}}
  // 中度（26 km/h）後方
  for(const c of['rl','rr']){X.__set(mk);X.__hit(...C[c],26);const g=X.__geo();ck(t,c+' 中度翻面',g.cm2<=50,{cm2:g.cm2});}
  const two=(a,b)=>{X.__set(mk);X.__hit(...C[a],60);const g1=X.__geo();X.__hit(...C[b],60);const g2=X.__geo(),p1=X.__pos();ck(t,a+'→'+b+' 兩邊都在',g2.back[a]>=g1.back[a]-1&&g2.back[b]>=r[b].back[b]*.7,{first:g1.back,both:g2.back,single:r[b].back});ck(t,a+'→'+b+' 翻面',g2.cm2<=200&&!g2.nan&&!(g2.loc[0]&&g2.loc[0][6]>25),{cm2:g2.cm2,ext:g2.ext,loc:g2.loc.slice(0,2)});
   X.__rebuild(mk);const p2=X.__pos();ck(t,a+'→'+b+' 換畫質重套',dif(p1,p2)<.008,{dif:dif(p1,p2),b:X.__geo().back});return g2;};
  const w1=two('fl','rr'),pl2=(X.__set(mk),X.__hit(...C.fl,60),X.__hit(...C.rr,60),X.__plate());if(pl2)ck(t,'先撞車頭再撞車尾：後車牌沒被蓋住',pl2.hid===0,pl2);const w2=two('fl','fr'),w3=two('rl','rr'),w4=two('rr','fl');
  // 拖回再撞＝第一次
  X.__set(mk);X.__hit(...C.fl,50);const h1=X.__pos();let hd=0;for(let i=0;i<3;i++){X.__tow();X.__hit(...C.fl,50);hd=Math.max(hd,dif(h1,X.__pos()));}ck(t,'拖回再撞＝第一次',hd===0,{dif:hd,b:X.__geo().back});
  const f=g=>g.cm2+'('+g.ext+')';console.log(t.padEnd(9),[r.fl,r.fr,r.rl,r.rr].map(f).join(' '),'|',f(w1),'|',f(w2),'|',f(w3),'|',f(w4),'|',r.fl.add+'/'+r.rl.add,'| 後左撞',JSON.stringify(r.rl.back),Y?'| 右前燈罩差 '+(r.lampDif*100).toFixed(1)+' cm':'');X.__set(mk);}
 const held=X.__held(KEEP);mem.push([k,list.length,+(mb()-m0).toFixed(1),held]);ck(k,'換車後只留現在這台的快取',held<=1,{held,cars:list.length});}
console.log('換車後的記憶體 [組,車款數,MB（含車款原始幾何）,還留著快取的車數]',JSON.stringify(mem),global.gc?'':'（沒加 --expose-gc，MB 不準）');
console.log('SUMMARY',N,'台',bad.length?'FAIL '+bad.length+'： '+bad.slice(0,60).join(', '):'全部通過');process.exitCode=bad.length?1:0;
