// [1.5-CARS] 快速預覽（複製自 tools/cars13/preview.js，改讀 cars15/models.js）（不用瀏覽器）：從 index.html 取出車身建模程式（CM、CARX、buildCarGen…），在 Node 裡建模，
// 輸出三角形給 preview.py 用簡單的平面著色畫出來。用來改造型時快速看比例；正式圖用 render.js。
// 用法：node tools/cars13/preview.js [車,車…] → tools/work/cars13/prev/tris_<車>.bin，再 python3 tools/cars13/preview.py
const fs=require('fs'),path=require('path'),vm=require('vm');
const ROOT=path.resolve(__dirname,'..','..');
const src=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');
const cut=(a,b)=>{const i=src.indexOf(a);const j=src.indexOf(b,i+1);if(i<0||j<0)throw new Error('找不到 '+a+' / '+b);return src.slice(i,j);};
const code=[
 'const clamp=(x,a,b)=>x<a?a:x>b?b:x;const lerp=(a,b,t)=>a+(b-a)*t;',
 cut('function rng(seed)','\n'),
 cut('const CM={','/* ---------- wheel:'),
 cut('function carPlates','let CAR_SH=null'),
 cut('const CAR_LAMP_LENS','// door handle'),
 cut('function carHandle','// cabin silhouettes'),
 cut('const CAR_INT=','// bake ambient'),
 cut('/* ---------- generic parametric body','/* ---------- makeCar'),
].join('\n');
const ctx={console,Math,Float32Array,Int32Array,Object,Array,Set,Map,JSON,window:{}};ctx.self=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(ROOT,'app','vendor','three.min.js'),'utf8'),ctx);
const stubs='var CAR_SPECS_X;const F24_CARFAM={},F24_CARX={},HQ_STYLE={},GCARS={},CARS={},CAR_DESC={},CAR_COLORS=[];function hqWheelDraw(){}function hqBuildParts(){}function hqCockpitSync(){}function hqCockpitUpdate(){}function carBake(){}function hqSpecMirror(){}function hqWheelMat(){}function makeCar(){}const CK14_SPEC={},TMASS={},HQC={};function ck14Cluster(){}';
const models=fs.readFileSync(process.env.MODELS||path.join(__dirname,'models.js'),'utf8');
const types=(process.argv[2]||'ev15,rs15,rs15o,yaris,hiace').split(',');
const OUT=path.join(ROOT,'tools','work','cars15','prev');fs.mkdirSync(OUT,{recursive:true});
vm.runInContext(code+'\n'+stubs+'\n'+models+`
;this.__build=(t)=>{const S=CAR_SPECS[t]||CAR_SPECS.forester;const P=buildCarGen(S);if(S.sculpt){const f=[0,0,0];for(const k of['body','glass','lamp','head']){const p=P[k].attributes.position;for(let i=0;i<p.count;i++){S.sculpt(p.getX(i),p.getY(i),p.getZ(i),f);p.setXYZ(i,p.getX(i)+f[0],p.getY(i)+f[1],p.getZ(i)+f[2]);}}}const out=[];
 const push=(g,kind)=>{const p=g.attributes.position,c=g.attributes.color,pm=g.attributes.pm,gw=g.attributes.gw;for(let i=0;i<p.count;i++){out.push(p.getX(i),p.getY(i),p.getZ(i),c?c.getX(i):.5,c?c.getY(i):.5,c?c.getZ(i):.5,kind===0?(pm&&pm.getX(i)?1:0):kind===1?(gw&&gw.getX(i)?3:2):kind);}};
 push(P.body,0);push(P.glass,1);push(P.lamp,4);push(P.head,5);push(P.plate,6);
 for(const[x,z]of[[P.trk,P.axF],[-P.trk,P.axF],[P.trk,P.axR],[-P.trk,P.axR]]){const t=new THREE.CylinderGeometry(P.rW,P.rW,P.tw,24,1);t.rotateZ(Math.PI/2);t.translate(x,P.rW,z);const g=t.toNonIndexed();
  const p=g.attributes.position;for(let i=0;i<p.count;i++){const ax=Math.abs(p.getX(i)-x)>P.tw*.49,r=Math.hypot(p.getY(i)-P.rW,p.getZ(i)-z);out.push(p.getX(i),p.getY(i),p.getZ(i),.03,.03,.035,ax&&Math.sign(p.getX(i)-x)===Math.sign(x)?7:8);}}
 return {tri:out.length/21,data:out,dims:P.dims};};`,ctx);
for(const t of types){const r=ctx.__build(t);fs.writeFileSync(path.join(OUT,'tris_'+t+'.bin'),Buffer.from(new Float32Array(r.data).buffer));console.log(t,'tris',r.tri,JSON.stringify(r.dims));}
