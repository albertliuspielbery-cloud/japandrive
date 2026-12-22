// [1.6.1-MIR] 探針：車內視角時 VCK.grp 底下每個看得到的網格，在室內鏡附近（x -.6～-.28、y>.18、z -.65～-.35）有幾個三角形、什麼顏色
const {open}=require('../hq/lib');const HQV=process.argv[2]||'on',CARS=(process.argv[3]||'rs15').split(',');
(async()=>{const {br,pg,errs}=await open(932,430,1,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',JSON.stringify({agreed:'2026-10-21.1',holdPref:'landscape',season:'winter',tires:'stud',quality:'high',hq:'${HQV}'}));localStorage.setItem('snowdojo.tut','1');}`});
 try{for(const car of CARS){const r=await pg.evaluate(async([car,HQV])=>{const D=window.__dojo,E=window.__ev;const st=E('settings');st.car=car;D.setCar(car);if(st.hq!==HQV)E('hqSetLevel')(HQV);D.manual=true;E('visSetView')(true);
   const i=D.LEVELS.findIndex(l=>l.key==='kyushu');D.startLevel(i);for(let n=0;n<10;n++)D.runFrame(1/60,D.coachPolicy());D.teleport(1200,0);for(let n=0;n<30;n++)D.runFrame(1/60,D.coachPolicy());
   await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
   return E(`(()=>{const out=[];VCK.grp.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(VCK.grp.matrixWorld).invert(),v=new THREE.Vector3();
    VCK.grp.traverseVisible(o=>{if(!o.isMesh||!o.geometry||!o.geometry.attributes.position)return;const p=o.geometry.attributes.position,c=o.geometry.attributes.color;const M=new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld);let n=0;const cols={};
     const idx=o.geometry.index;const cnt=idx?idx.count:p.count;for(let t=0;t+2<cnt;t+=3){let x=0,y=0,z=0;for(let k=0;k<3;k++){const j=idx?idx.getX(t+k):t+k;v.fromBufferAttribute(p,j).applyMatrix4(M);x+=v.x/3;y+=v.y/3;z+=v.z/3;}
      if(x>-.6&&x<-.28&&y>.18&&y<.4&&z>-.65&&z<-.35){n++;if(c){const j=idx?idx.getX(t):t;const k=[c.getX(j),c.getY(j),c.getZ(j)].map(a=>a.toFixed(3)).join(',');cols[k]=(cols[k]||0)+1;}}}
     if(n)out.push({ro:o.renderOrder,mat:o.material.type,map:!!o.material.map,col:o.material.color?o.material.color.getHexString():'',n,cols,par:o.parent===VCK.grp?'vck':(o.parent&&o.parent.parent===VCK.grp?'grp':'deep')});});
    return out;})()`);},[car,HQV]);
  console.log(car,HQV,JSON.stringify(r));}}finally{console.log('errs',JSON.stringify(errs.slice(0,5)));await br.close();}})();
