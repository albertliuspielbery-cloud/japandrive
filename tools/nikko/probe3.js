// [1.5-NIKKO] 探針：某關某幾個位置附近的 N5 路邊碰撞盒，以及盒子中心附近的物件是誰
// 用法：flock /home/claude/wk/chromium.lock timeout 600 node tools/nikko/probe3.js <關卡> <s,s,…> [hq]
const {open}=require('../hq/lib');const KEY=process.argv[2]||'nikko2',SS=(process.argv[3]||'2149').split(',').map(Number),HQ=process.argv[4]||'on';
(async()=>{const {br,pg,errs}=await open(390,844,1,{init:`localStorage.setItem('snowdojo.settings',JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'other',tires:'summer',quality:'high',hq:'${HQ}',car:'yaris'}));localStorage.setItem('snowdojo.lang','zh');`});
 try{const r=await pg.evaluate(([KEY,SS])=>{const D=window.__dojo,E=window.__ev,THREE=window.THREE;const i=D.LEVELS.findIndex(l=>l.key===KEY);D.manual=true;D.startLevel(i);for(let n=0;n<5;n++)D.runFrame(1/60,{thr:0,brk:1,steer:0});
  const st=E('N5.stat')||[],out=[],B3=new THREE.Box3(),C=new THREE.Vector3();const meshes=[];E('scene').traverse(o=>{if(o.isMesh&&!o.isInstancedMesh){B3.setFromObject(o);B3.getCenter(C);meshes.push([o,C.clone(),B3.max.x-B3.min.x,B3.max.z-B3.min.z]);}});
  for(const s of SS)for(const B of st){if(B.s1<s-12||B.s0>s+12)continue;const near=meshes.filter(m=>Math.hypot(m[1].x-B.x,m[1].z-B.z)<4).slice(0,4).map(m=>{const o=m[0];let p=o,path=[];while(p&&p.parent){path.push((p.name||p.type)+(p.userData&&Object.keys(p.userData).length?'{'+Object.keys(p.userData).slice(0,4).join(',')+'}':''));p=p.parent;}return path.join('<')+' '+(o.material&&o.material.type)+' w'+m[2].toFixed(1)+'x'+m[3].toFixed(1);});
   out.push({s,kind:B.kind,s0:+B.s0.toFixed(1),s1:+B.s1.toFixed(1),hl:+B.hl.toFixed(2),hw:+B.hw.toFixed(2),h:B.h,near});}
  return out;},[KEY,SS]);for(const x of r)console.log(JSON.stringify(x));
 }finally{console.log('errs',JSON.stringify(errs.slice(0,5)));await br.close();}})();
