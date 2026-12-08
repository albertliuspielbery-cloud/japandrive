// [1.4-LOOK] 單一物件成本（鹿、熊、作業車、規則關腳踏車高畫質版、人形一個人、柔影）：三種畫質各量一次
const {open}=require('../hq/lib');const HQV=process.argv[2]||'on';
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:HQV,car:'yaris'});
(async()=>{const {br,pg,errs}=await open(430,932,1,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{const r=await pg.evaluate(()=>{const D=window.__dojo,E=window.__ev;D.manual=true;const i=D.LEVELS.findIndex(l=>l.key==='sapporo');D.startLevel(i);for(let n=0;n<5;n++)D.runFrame(1/60,D.coachPolicy());
   const sh=E('shadowGeo');const cnt=(o,filter)=>{let ms=0,tr=0,blob=0,cast=0;o.traverse(m=>{if(!(m.isMesh))return;if(filter&&!filter(m))return;if(m.geometry===sh){blob++;return;}let p=m,v=true;while(p&&p!==o){if(!p.visible)v=false;p=p.parent;}if(!v&&!filter)return;ms++;const g=m.geometry;tr+=(g.index?g.index.count:g.attributes.position.count)/3*(m.isInstancedMesh?m.count:1);if(m.castShadow)cast++;});return{calls:ms,tris:Math.round(tr),blob,cast};};
   const out={hq:E('hqLevel()')};
   try{E('if(!DEER){DEER=makeDeer();scene.add(DEER);}');out.deer=cnt(E('DEER'));out.deerInShadowList=true;}catch(e){out.deer=e.message;}
   try{out.higuma=cnt(E('makeBear')('higuma'));out.tsuki=cnt(E('makeBear')('tsuki'));}catch(e){out.bear=e.message;}
   try{out.plow=cnt(E('gameTruckObj')('plow'));out.salt=cnt(E('gameTruckObj')('salt'));}catch(e){out.gt=e.message;}
   try{const bk=E('GN.bike');if(E('hqLevel()')>=1){E('n4NR')(()=>E('n4BikeBuild')(bk),12061);const n=bk.userData.n4b;const mine=new Set([n.st,n.w0,n.w1,n.cr,...n.legs.flatMap(l=>[l.t,l.sh])]);out.bikeHQ=cnt(bk,m=>mine.has(m));}out.bikeStd=cnt(bk,m=>!bk.userData.n4b||![bk.userData.n4b.st,bk.userData.n4b.w0,bk.userData.n4b.w1,bk.userData.n4b.cr].includes(m)&&!bk.userData.n4b.legs.some(l=>l.t===m||l.sh===m));}catch(e){out.bike=e.message;}
   try{const T=E('V23C.types');out.ped={};for(const k in T){const g=T[k].near.geometry,gf=T[k].far.geometry;out.ped[k]=[Math.round((g.index?g.index.count:g.attributes.position.count)/3),Math.round((gf.index?gf.index.count:gf.attributes.position.count)/3)];}}catch(e){out.ped=e.message;}
   try{out.train=cnt(E('GN.train'));out.trainCars=2;}catch(e){}
   try{const t=E('VIS3_GEO');out.geo={};for(const k in t){const g=t[k];if(g&&g.attributes)out.geo[k]=Math.round((g.index?g.index.count:g.attributes.position.count)/3);}}catch(e){}
   return out;});
  console.log(JSON.stringify(r));
 }finally{if(errs.length)console.log('errs',JSON.stringify(errs.slice(0,5)));await br.close();}})();
