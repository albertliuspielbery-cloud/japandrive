// [1.6.1-MIR] 探針：車外後照鏡（臂根、鏡頭）在車內視角鏡頭座標的位置；車內 F24／HQ 的 A 柱、門板位置
const {open,frames}=require('../hq/lib');const HQV=process.argv[2]||'off',CARS=(process.argv[3]||'ryusei,hokushin,rs15').split(',');
(async()=>{const {br,pg,errs}=await open(932,430,1,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',JSON.stringify({agreed:'2026-10-21.1',holdPref:'landscape',season:'winter',tires:'stud',quality:'high',hq:'${HQV}'}));localStorage.setItem('snowdojo.tut','1');}`});
 try{for(const car of CARS){const r=await pg.evaluate(async([car,HQV])=>{const D=window.__dojo,E=window.__ev;const st=E('settings');st.car=car;D.setCar(car);if(st.hq!==HQV)E('hqSetLevel')(HQV);D.manual=true;E('visSetView')(true);
   const i=D.LEVELS.findIndex(l=>l.key==='kyushu');D.startLevel(i);for(let n=0;n<10;n++)D.runFrame(1/60,D.coachPolicy());D.teleport(1200,0);for(let n=0;n<30;n++)D.runFrame(1/60,D.coachPolicy());
   await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
   return E(`(()=>{const S=CAR_SPECS[${JSON.stringify(car)}];let body=car.userData.body;car.traverse(o=>{if(o.isMesh&&o.geometry===CAR_PARTS[${JSON.stringify(car)}].body)body=o;});const g=VCK.grp;g.updateMatrixWorld(true);body.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(g.matrixWorld).invert();
    const rn=(d,L,D)=>{if(d>=L)return 0;const q=1-d/L;return D*(1-Math.sqrt(1-q*q));},zz=S.mir,m={z:zz,yb:S.belt(zz)+(S.mirY||0),xm:S.H0-rn(zz-S.ZR,S.cR[0],S.cR[1])-rn(S.ZF-zz,S.cF[0],S.cF[1])};const f=(x,y,z)=>{const v=new THREE.Vector3(x,y,z).applyMatrix4(body.matrixWorld).applyMatrix4(inv);return[+v.x.toFixed(3),+v.y.toFixed(3),+v.z.toFixed(3)];};
    const H=hqSpecMirror(${JSON.stringify(car)});
    return{noMir:!!S.noMirHQ,mir:S.mir,belt:+S.belt(S.mir).toFixed(3),xm:+m.xm.toFixed(3),rootL:f(m.xm-.02,m.yb+.045,m.z),headL:f(m.xm+.1,m.yb+.07,m.z-.02),rootR:f(-(m.xm-.02),m.yb+.045,m.z),
     eyeBody:(()=>{const v=new THREE.Vector3().applyMatrix4(g.matrixWorld).applyMatrix4(new THREE.Matrix4().copy(body.matrixWorld).invert());return[+v.x.toFixed(3),+v.y.toFixed(3),+v.z.toFixed(3)];})(),
     f24:F24.ck?{type:F24.ck.type,fam:F24.ck.fk,pil:F24.ck.F.pil,gB:F24.ck.F.gB,gV:F24.ck.F.gV,eye:F24.ck.F.eye}:null,hq:hqOn(),ck14:HQC.ck?HQC.ck.k14type:null,ck14vis:HQC.ck?HQC.ck.grp.visible:null,
     ch:VCK.grp.children.map(o=>(o.type+':'+(o.visible?1:0)+':'+(o.geometry?o.geometry.attributes.position.count:o.children.length))).join(' ')};})()`);},[car,HQV]);
  console.log(car,JSON.stringify(r));}}finally{console.log('errs',JSON.stringify(errs.slice(0,5)));await br.close();}})();
