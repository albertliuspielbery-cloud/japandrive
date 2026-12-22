// 除錯：車內視角某個像素往外打射線，列出很接近的兩個面（z-fighting）
const {open,frames}=require('./lib');
const HQV=process.argv[2]||'ultra',PX=(process.argv[3]||'130,330;200,420;250,500;150,600').split(';').map(s=>s.split(',').map(Number));
const SET=JSON.stringify({agreed:'2026-10-21.1',region:'tw',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:HQV});
(async()=>{const {br,pg,errs}=await open(430,932,1,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
try{const r=await pg.evaluate(async PX=>{const D=window.__dojo,E=window.__ev;const st=E('settings');st.weather='clear';st.tod='day';st.car='yaris';
 D.manual=true;D.camHook=null;E('visSetView')(true);const i=D.LEVELS.findIndex(l=>l.key==='city');D.startLevel(i);for(let n=0;n<180;n++)D.runFrame(1/60,D.coachPolicy());
 const LK=E('LOOK');LK.drag={};LK.ty=LK.yaw=.25;LK.tp=LK.pitch=-.12;
 await new Promise(r=>{let n=0;const f=()=>{if(++n>=14)r();else requestAnimationFrame(f);};requestAnimationFrame(f);});
 const THREE=window.THREE,cam=E('camera'),sc=E('scene');const rc=new THREE.Raycaster();const out=[];
 for(const[x,y]of PX){rc.setFromCamera(new THREE.Vector2(x/430*2-1,-(y/932*2-1)),cam);const hs=rc.intersectObjects(sc.children,true).filter(h=>h.object.visible&&!h.object.isPoints&&!h.object.isLine);
  const L=[];for(const h of hs.slice(0,6)){let o=h.object,path=[];while(o&&o!==sc){path.push((o.name||o.type)+(o.isInstancedMesh?'[IM]':''));o=o.parent;}
   const m=h.object.material;L.push({d:+h.distance.toFixed(3),path:path.join('<'),mat:(Array.isArray(m)?'arr':m.type)+(m.polygonOffset?' po'+m.polygonOffsetFactor:''),fn:h.face?[h.face.normal.x,h.face.normal.y,h.face.normal.z].map(v=>+v.toFixed(2)):null,
    vc:h.object.geometry.attributes.position.count,ud:Object.keys(h.object.userData||{}).join(','),uuid:h.object.uuid.slice(0,6),fi:h.faceIndex,inst:h.instanceId,vis:h.object.visible,fac:h.object.material.map===E('gameFacadeTex()'),col:h.object.material.color&&h.object.material.color.getHexString(),pv:h.object.parent&&h.object.parent.visible});}
  out.push({x,y,L});}
 return out;},PX);
 for(const q of r){console.log('px',q.x,q.y);for(const h of q.L)console.log('  ',JSON.stringify(h));}
}finally{console.log('errs',JSON.stringify(errs.slice(0,5)));await br.close();}})();
