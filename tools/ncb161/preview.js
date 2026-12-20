// [1.6.1-NCB] 快速預覽（不用瀏覽器、不用拿鎖）：從 index.html 取出車身建模程式（CM、CARX、buildCarGen），再從 ncb.js 取出 ncbSpec＋NCB_P 在 Node 建模，
// 輸出三角形給 preview.py 平面著色。改比例用；正式圖用 render.js。用法：node tools/ncb161/preview.js [車,…] && python3 tools/ncb161/preview.py
const fs=require('fs'),path=require('path'),vm=require('vm');
const ROOT=path.resolve(__dirname,'..','..');const src=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');
const cut=(s,a,b,inc)=>{const i=s.indexOf(a);const j=s.indexOf(b,i+1);if(i<0||j<0)throw new Error('找不到 '+a+' / '+b);return s.slice(i,inc?j+b.length:j);};
const code=['const clamp=(x,a,b)=>x<a?a:x>b?b:x;const lerp=(a,b,t)=>a+(b-a)*t;',cut(src,'function rng(seed)','\n'),cut(src,'const CM={','/* ---------- wheel:'),
 cut(src,'function carPlates','let CAR_SH=null'),cut(src,'const CAR_LAMP_LENS','// door handle'),cut(src,'function carHandle','// cabin silhouettes'),
 cut(src,'/* ---------- generic parametric body','/* ---------- makeCar')].join('\n');
const ncb=fs.readFileSync(path.join(__dirname,'ncb.js'),'utf8');const models=cut(ncb,'const {ss,cl}=CM;','for(const k in SPECS)CAR_SPECS[k]=SPECS[k];',true);
const ctx={console,Math,Float32Array,Int32Array,Object,Array,Set,Map,JSON,window:{}};ctx.self=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(ROOT,'app','vendor','three.min.js'),'utf8'),ctx);
const types=(process.argv[2]||'sed16,suv16,cpe16').split(',');const OUT=path.join(ROOT,'tools','work','ncb161','prev');fs.mkdirSync(OUT,{recursive:true});
vm.runInContext(code+'\n'+models+`
;this.__build=(t)=>{const S=CAR_SPECS[t];const P=buildCarGen(S);if(S.sculpt){const f=[0,0,0];for(const k of['body','glass','lamp','head']){const p=P[k].attributes.position;for(let i=0;i<p.count;i++){S.sculpt(p.getX(i),p.getY(i),p.getZ(i),f);p.setXYZ(i,p.getX(i)+f[0],p.getY(i)+f[1],p.getZ(i)+f[2]);}}}const out=[];
 const push=(g,kind)=>{const p=g.attributes.position,c=g.attributes.color,pm=g.attributes.pm,gw=g.attributes.gw;for(let i=0;i<p.count;i++){out.push(p.getX(i),p.getY(i),p.getZ(i),c?c.getX(i):.5,c?c.getY(i):.5,c?c.getZ(i):.5,kind===0?(pm&&pm.getX(i)?1:0):kind===1?(gw&&gw.getX(i)?3:2):kind);}};
 push(P.body,0);push(P.glass,1);push(P.lamp,4);push(P.head,5);push(P.plate,6);
 for(const[x,z]of[[P.trk,P.axF],[-P.trk,P.axF],[P.trk,P.axR],[-P.trk,P.axR]]){const t=new THREE.CylinderGeometry(P.rW,P.rW,P.tw,24,1);t.rotateZ(Math.PI/2);t.translate(x,P.rW,z);const g=t.toNonIndexed();
  const p=g.attributes.position;for(let i=0;i<p.count;i++){const ax=Math.abs(p.getX(i)-x)>P.tw*.49;out.push(p.getX(i),p.getY(i),p.getZ(i),.03,.03,.035,ax&&Math.sign(p.getX(i)-x)===Math.sign(x)?7:8);}}
 return {tri:out.length/21,data:out,dims:P.dims};};`,ctx);
for(const t of types){const r=ctx.__build(t);fs.writeFileSync(path.join(OUT,'tris_'+t+'.bin'),Buffer.from(new Float32Array(r.data).buffer));console.log(t,'tris',r.tri,JSON.stringify(r.dims));}
