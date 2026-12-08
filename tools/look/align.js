// [1.4-LOOKB] 看得到的面 vs 碰撞面（照 tstuck13 align 的想法）：N5 的靜態碰撞盒，車開得到的每一面，
//   從面外 1.5 m、離地 0.4／0.9／1.4 m 往盒子射水平射線，打到的第一個「看得到」的網格離碰撞面多遠。
//   射線起點落在別的碰撞盒裡（車到不了）就不算。
//   正＝看得到的面在碰撞面裡面（撞到看不到的牆）；負＝看得到的東西凸出碰撞面（看得到撞不到）。|差| ≤ 0.3 m 才算過。
// 用法：node tools/look/align.js <off|on|ultra> <關卡,…>   （規則關＝房子；hwy＝ETC 收費亭、緩衝筒、PA）
const {open}=require('../hq/lib');const HQV=process.argv[2]||'on',LVS=(process.argv[3]||'rules,hwy').split(',');
(async()=>{let fails=0;for(const LV of LVS){const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:LV==='hwy'?'other':'winter',tires:'stud',quality:'high',hq:HQV,car:'yaris'});
 const {br,pg,errs}=await open(390,414,1,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{const r=await pg.evaluate(async(LV)=>{const D=window.__dojo,E=window.__ev,THREE=window.THREE;D.manual=true;const i=D.LEVELS.findIndex(l=>l.key===LV);D.startLevel(i);for(let n=0;n<10;n++)D.runFrame(1/60,D.coachPolicy());
   const raf=()=>new Promise(r=>requestAnimationFrame(r));for(let k=0;k<6;k++)await raf();E('n5StatBuild')();
   const st=E('N5.stat'),loc=E('locate'),wallAt=E('wallAt'),OPEN=E('OPEN_D'),scene=E('scene'),car=E('car');scene.updateMatrixWorld(true);
   const sel=B=>{const l=loc(B.x,B.z,0);if(LV==='rules')return Math.abs(l.d)>4.6&&B.kind!=='pole';if(LV==='hwy')return (l.s>40&&l.s<80)||(l.s>1680&&l.s<1820&&Math.abs(l.d)>12);return false;};
   const vis=o=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;return true;};
   const ok=h=>{const o=h.object,m=Array.isArray(o.material)?o.material[0]:o.material;if(!m||m.visible===false||m.depthWrite===false||(m.transparent&&m.opacity<.5))return false;if(o.userData&&o.userData.lbSh)return false;
     for(let p=o;p;p=p.parent)if(p===car)return false;return vis(o);};
   const rc=new THREE.Raycaster();rc.camera=E('camera');const cands=[];scene.traverse(o=>{if((o.isMesh||o.isInstancedMesh)&&!o.isSprite&&o.geometry&&ok({object:o}))cands.push(o);});const out={boxes:0,faces:0,rays:0,max:-9,min:9,bad:[],cats:{}};
   for(const B of st){if(!sel(B))continue;out.boxes++;const l0=loc(B.x,B.z,0);
    for(const[nx,nz,half,depth]of[[B.fx,B.fz,B.hw,B.hl],[-B.fx,-B.fz,B.hw,B.hl],[B.lx,B.lz,B.hl,B.hw],[-B.lx,-B.lz,B.hl,B.hw]]){
     if(half*2<0.3)continue;/* 薄板的側邊（寬 < 0.3 m）：平行射線打不到平面，量不出來，本來就在容許範圍內 */const tx=-nz,tz=nx;let faceN=0;
     for(const t of[-.35,0,.35]){const fx=B.x+nx*depth+tx*half*t*2,fz=B.z+nz*depth+tz*half*t*2,px=fx+nx*1.5,pz=fz+nz*1.5;const l=loc(px,pz,l0.i);
      if(Math.abs(l.d)>OPEN+3||l.s<0)continue;if(st.some(B2=>B2!==B&&Math.abs((px-B2.x)*B2.fx+(pz-B2.z)*B2.fz)<B2.hl&&Math.abs((px-B2.x)*B2.lx+(pz-B2.z)*B2.lz)<B2.hw))continue;/* 起點在別的碰撞盒裡＝車到不了這一面（例：貼在房子正面的平面招牌，背面在房子裡） */let w=wallAt(l.s,l.d);const WA=E('WA');if(w&&WA.kind==='snow'&&WA.p<.45)w=false;if(w)continue;
      for(const hy of[.4,.9,1.4].filter(h=>h<(B.h||9)-.08)){rc.set(new THREE.Vector3(px,l.y+hy,pz),new THREE.Vector3(-nx,0,-nz));rc.far=6;const hs=rc.intersectObjects(cands,false);
       const dh=hs.length?hs[0].distance:99,diff=+(dh-1.5).toFixed(2);out.rays++;faceN++;out.max=Math.max(out.max,diff);out.min=Math.min(out.min,diff);
       const cat=B.kind+(B.h?'_h'+Math.round(B.h):'');const c=out.cats[cat]||(out.cats[cat]={rays:0,max:-9,min:9});c.rays++;c.max=Math.max(c.max,diff);c.min=Math.min(c.min,diff);
       if(Math.abs(diff)>.3&&out.bad.length<12)out.bad.push({s:Math.round(l.s),d:+l.d.toFixed(1),y:hy,diff,kind:B.kind,box:[Math.round(l0.s),+l0.d.toFixed(1),+B.hl.toFixed(2),+B.hw.toFixed(2),B.h],hit:hs[0]&&(hs[0].object.userData&&Object.keys(hs[0].object.userData).join('|')||hs[0].object.type)});}}
     if(faceN)out.faces++;}}
   out.nBad=out.bad.length;return out;},LV);
  const pass=r.rays===0||(r.max<=.3&&r.min>=-.3);if(!pass)fails++;
  console.log((pass?'PASS':'FAIL').padEnd(5),LV,HQV,JSON.stringify({boxes:r.boxes,faces:r.faces,rays:r.rays,max:r.max,min:r.min,cats:r.cats}));if(r.bad.length)console.log('  bad',JSON.stringify(r.bad));
 }catch(e){fails++;console.log('ERR',LV,e.message.slice(0,300));}finally{if(errs.length)console.log('errs',JSON.stringify(errs.slice(0,5)));await br.close();}}
 console.log('align fails',fails);})();
