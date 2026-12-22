// [1.7-RENT] 不開瀏覽器、不用拿鎖：在 Node 裡用遊戲的車身建模程式建出每台車，跑 rent17.js 的部位射線，核對「名稱＝實際位置」，輸出三角形給 offline.py 畫
// 用法：node tools/rent17/offline.js [車,…] && python3 tools/rent17/offline.py（輪子用圓柱代替；正式核對仍是 trent17 的 cars）
const fs=require('fs'),path=require('path'),vm=require('vm');const ROOT=path.resolve(__dirname,'..','..'),src=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');
const cut=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i+1);if(i<0||j<0)throw new Error('找不到 '+a+' / '+b);return s.slice(i,j);};
const base=['const clamp=(x,a,b)=>x<a?a:x>b?b:x;const lerp=(a,b,t)=>a+(b-a)*t;',cut(src,'function rng(seed)','\n'),cut(src,'const CM={','/* ---------- wheel:'),cut(src,'function buildRefSUV','/* ---------- ').replace(/^/,''),cut(src,'function carPlates','let CAR_SH=null'),
 cut(src,'const CAR_LAMP_LENS','// door handle'),cut(src,'function carHandle','// cabin silhouettes'),cut(src,'const CAR_INT=','// bake ambient'),cut(src,'/* ---------- generic parametric body','/* ---------- makeCar')].join('\n');
const stubs='const F24_CARFAM={},F24_CARX={},HQ_STYLE={},GCARS={},CARS={},CAR_DESC={},CAR_COLORS=[];function hqWheelDraw(){}function hqBuildParts(){}function hqCockpitSync(){}function hqCockpitUpdate(){}function carBake(){}function hqSpecMirror(){}function hqWheelMat(){}function makeCar(){}const CK14_SPEC={},TMASS={},HQC={};function ck14Cluster(){}';
const T=f=>fs.readFileSync(path.join(ROOT,'tools',f),'utf8');
const sets={base:['','yaris,prius,sienta,alphard,kei,aqua,fit,forester,freed,noah,serena,hiace'],
 c13:[(()=>{const i=src.indexOf('/* ===== [1.3-CARS]'),a=src.indexOf('const {ss,cl}=CM;',i),e='for(const k in SPECS)CAR_SPECS[k]=SPECS[k];',b=src.indexOf(e,a);return src.slice(a,b)+e;})(),'ryusei,hokushin'],c15:[T('cars15/models.js'),'ev15,rs15'],camp:[T('cars15/camper.js'),'camper'],
 ncb:[cut(T('ncb161/ncb.js'),'const {ss,cl}=CM;','for(const k in SPECS)CAR_SPECS[k]=SPECS[k];')+'for(const k in SPECS)CAR_SPECS[k]=SPECS[k];','sed16,suv16,cpe16'],
 nck:[cut(T('nck161/nck161.js'),'const {ss,cl}=CM;','function nckSpecs()')+'for(const k in NCK_P)CAR_SPECS[k]=nckSpec(k,0);','keiht,keitr']};
const rent=fs.readFileSync(path.join(__dirname,'rent17.js'),'utf8');
const r17=[cut(rent,"const R17_EN={}","const r17t="),"const r17t=s=>s;function r17Log(e,w){console.log('ERR',w,e.message);}const I18N={on:false};",cut(rent,'const R17_SPOT=[','/* 返却チェック與結算的文字 */'),'const R17={};function r17Rng(s){return rng(s);}',
 cut(rent,'const R17MAT={};','function r17ClearDecals')].join('\n').replace(/function r17Mat\(kind\)\{[^\n]*\n[^\n]*\n/,'function r17Mat(k){return new THREE.MeshBasicMaterial();}\n');
const want=(process.argv[2]||'').split(',').filter(Boolean),OUT=path.join(ROOT,'tools','work','rent17','off');fs.mkdirSync(OUT,{recursive:true});let bad=0;
for(const k in sets){const list=sets[k][1].split(',').filter(c=>!want.length||want.includes(c));if(!list.length)continue;
 const ctx={console,Math,Float32Array,Int32Array,Object,Array,Set,Map,JSON,window:{}};ctx.self=ctx;ctx.globalThis=ctx;vm.createContext(ctx);vm.runInContext(fs.readFileSync(path.join(ROOT,'app','vendor','three.min.js'),'utf8'),ctx);
 try{vm.runInContext(base+'\n'+stubs+'\n'+sets[k][0]+'\nlet car=null,shadowGeo=null;let CAR_SH={glass:new THREE.MeshBasicMaterial({transparent:true,opacity:.6})};\n'+r17+`
;this.__run=type=>{const S0=CAR_SPECS[type],P=type==='yaris'?buildRefSUV():buildCarGen(S0);
 if(S0&&S0.sculpt){const f=[0,0,0];for(const n of['body','glass','lamp','head']){const p=P[n].attributes.position;for(let i=0;i<p.count;i++){S0.sculpt(p.getX(i),p.getY(i),p.getZ(i),f);p.setXYZ(i,p.getX(i)+f[0],p.getY(i)+f[1],p.getZ(i)+f[2]);}}}
 car=new THREE.Group();car.userData.type=type;const mesh=(g,m)=>{const o=new THREE.Mesh(g,m||new THREE.MeshBasicMaterial());car.add(o);return o;};mesh(P.body);mesh(P.glass,CAR_SH.glass);for(const n of['lamp','head','plate'])if(P[n])mesh(P[n]);
 car.userData.wheels=[[P.trk,P.axF],[-P.trk,P.axF],[P.trk,P.axR],[-P.trk,P.axR]].map(([x,z])=>{const w=new THREE.Group(),i=new THREE.Group();const g=new THREE.CylinderGeometry(P.rW,P.rW,P.tw,24,1);g.rotateZ(Math.PI/2);i.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial()));w.add(i);w.position.set(x,P.rW,z);car.add(w);return w;});
 const M=r17Meshes(),W=r17WheelSet(),S=r17Shape(M,W),out={type,edge:0,how:'',darkR:S0&&S0.darkR,miss:[],off:[],pos:{}},tri=[],dec=[];
 for(const sp of R17_SPOT){const raw=(()=>{try{return r17PlaceRaw(sp.id,M,S,W);}catch(e){return null;}})();const h=r17PlaceGood(sp.id,M,S,W);if(!h){out.miss.push(sp.id+(raw?'!box '+raw.pl.toArray().map(v=>v.toFixed(2)):''));continue;}
  const m=r17Decal(sp.k[0],h,r17Size({id:sp.id,kind:sp.k[0],h}),0,M,sp.id),A=m.geometry.attributes.position,I=m.geometry.index;m.updateWorldMatrix(true,false);const c=new THREE.Vector3(),v=new THREE.Vector3();let y0=1e9,y1=-1e9;
  for(let q=0;q<I.count;q++){v.fromBufferAttribute(A,I.getX(q)).applyMatrix4(m.matrixWorld);c.add(v);y0=Math.min(y0,v.y);y1=Math.max(y1,v.y);dec.push(v.x,v.y,v.z,sp.trap?1:0);}c.multiplyScalar(1/Math.max(1,I.count));m.parent.remove(m);
  out.pos[sp.id]=[c.x,c.y,c.z].map(n=>+n.toFixed(2)).concat(I.count/3);if(!r17InBox(r17PartBox(sp.id,S),c,0.03))out.off.push(sp.id);if(sp.id==='tailLo')out.gapT=+(y0-S.edge).toFixed(3);if(sp.id==='scufR')out.gapS=+(y1-S.edge).toFixed(3);}
 {R17.shape=S;R17.decals=[];r17Seam(M);const m=R17.decals[0];if(m){const v=new THREE.Vector3(),A=m.geometry.attributes.position,I=m.geometry.index;m.updateWorldMatrix(true,false);for(let q=0;q<I.count;q++){v.fromBufferAttribute(A,I.getX(q)).applyMatrix4(m.matrixWorld);dec.push(v.x,v.y,v.z,0);}out.seam=I.count/3;m.parent.remove(m);}}
 out.edge=+S.edge.toFixed(3);out.how=S.edgeHow;const v=new THREE.Vector3();car.updateMatrixWorld(true);
 for(const o of M){const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry,p=g.attributes.position,cc=g.attributes.color,pm=g.attributes.pm,k=r17IsGlass(o)?2:W.has(o)?3:pm?0:4;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);tri.push(v.x,v.y,v.z,cc?cc.getX(i):.5,cc?cc.getY(i):.5,cc?cc.getZ(i):.5,k===0?(pm.getX(i)>0.5?1:0):k);}}
 return{out,tri,dec};};`,ctx);}catch(e){console.log('SET',k,e.message);bad++;continue;}
 for(const t of list){let r;try{r=ctx.__run(t);}catch(e){console.log('FAIL',t,e.stack.split('\n').slice(0,3).join(' | '));bad++;continue;}const o=r.out;fs.writeFileSync(path.join(OUT,t+'.tri'),Buffer.from(new Float32Array(r.tri).buffer));fs.writeFileSync(path.join(OUT,t+'.dec'),Buffer.from(new Float32Array(r.dec).buffer));
  const ok=!o.off.length&&o.gapT!=null&&o.gapT>=-0.02&&o.gapT<=0.05;if(!ok)bad++;console.log((ok?'ok   ':'BAD  ')+t.padEnd(9),'edge',o.edge,o.how,'darkR',o.darkR,'尾門下緣離邊',o.gapT,'防刮板',o.gapS,'seam',o.seam||'-','miss',o.miss.join(' ')||'-','off',o.off.join()||'-','low',Object.entries(o.pos).filter(([i,p])=>p[3]<26&&!/^wh/.test(i)).map(([i,p])=>i+':'+p[3]).join()||'-');}}
console.log(bad?'有問題 '+bad:'全部車款 OK');
