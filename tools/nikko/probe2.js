// [1.5-NIKKO] 原型探針：在兩層路中間往下打射線，看打到的第一個東西是什麼（找白色地面的來源）
// 用法：flock /home/claude/wk/chromium.lock timeout 900 node tools/nikko/probe2.js [hq]
const {open}=require('../hq/lib');
(async()=>{const {br,pg,errs}=await open(390,844,1,{init:`window.__nikProto=1;localStorage.setItem('snowdojo.settings',JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'other',tires:'summer',quality:'high',hq:'${process.argv[2]||'on'}',car:'yaris'}));localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.lang','zh');`});
 try{const r=await pg.evaluate(()=>{const D=window.__dojo,E=window.__ev,THREE=window.THREE;const i=D.LEVELS.findIndex(l=>l.key==='nikko');D.manual=true;D.startLevel(i);for(let n=0;n<10;n++)D.runFrame(1/60,D.coachPolicy());
  const w=E('world'),pa=E('posAt'),MATT=E('MAT.terrain'),rc=new THREE.Raycaster(),dn=new THREE.Vector3(0,-1,0),o=new THREE.Vector3(),out=[];w.updateMatrixWorld(true);
  const desc=x=>{const m=x.object.material;let p=x.object,path=[];while(p&&p!==w){path.push(p.type+(p.name?':'+p.name:'')+(p.userData&&Object.keys(p.userData).length?'{'+Object.keys(p.userData).join(',')+'}':''));p=p.parent;}
   return{y:+x.point.y.toFixed(2),col:m&&m.color?m.color.getHexString():'',mt:m&&m.type,terr:m===MATT,vc:!!(m&&m.vertexColors),map:!!(m&&m.map),nv:x.object.geometry.attributes.position.count,path:path.join('<')};};
  for(const[s,d]of[[250,-20],[250,-12],[400,15],[560,-20],[700,10],[250,-30]]){const p=pa(s,d);o.set(p.x,p.y+200,p.z);rc.set(o,dn);rc.far=600;const h=rc.intersectObject(w,true).filter(x=>x.object.visible).slice(0,3);out.push({s,d,roadY:+p.y.toFixed(1),hits:h.map(desc)});}
  return out;});
  for(const x of r)console.log(JSON.stringify(x));
 }finally{console.log('errs',JSON.stringify(errs.slice(0,5)));await br.close();}})();
