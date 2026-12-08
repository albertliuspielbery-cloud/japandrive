// [1.4-LOOKB] 探針：某關某位置附近（s±R，|d| 在 D0～D1）有哪些網格（材質、userData、頂點數、是否 instanced）
// 用法：node tools/look/probe.js <關卡> <off|on|ultra> <s> [R] [D0] [D1] [season]
const {open}=require('../hq/lib');
const [LV,HQV,S0,RR,D0,D1,SEA]=[process.argv[2],process.argv[3]||'on',+process.argv[4],+(process.argv[5]||15),+(process.argv[6]||4),+(process.argv[7]||40),process.argv[8]||'winter'];
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:SEA,tires:'stud',quality:'high',hq:HQV,car:'yaris'});
(async()=>{const {br,pg,errs}=await open(430,932,1,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{const r=await pg.evaluate(([LV,S0,RR,D0,D1])=>{const D=window.__dojo,E=window.__ev,THREE=window.THREE;D.manual=true;const i=D.LEVELS.findIndex(l=>l.key===LV);D.startLevel(i);for(let n=0;n<5;n++)D.runFrame(1/60,D.coachPolicy());D.teleport(S0-20,3);for(let n=0;n<10;n++)D.runFrame(1/60,D.coachPolicy());
   const loc=E('locate');E('scene').updateMatrixWorld(true);const out=[],v=new THREE.Vector3(),M=new THREE.Matrix4();
   E('scene').traverse(o=>{if(!o.geometry||!o.geometry.attributes.position)return;let vis=true;for(let q=o;q;q=q.parent)if(!q.visible)vis=false;const P=o.geometry.attributes.position;let hit=0,ex=null;
    const test=(x,z)=>{const l=loc(x,z,0);return Math.abs(l.s-S0)<RR&&Math.abs(l.d)>=D0&&Math.abs(l.d)<=D1?l:null;};
    if(o.isInstancedMesh){for(let k=0;k<o.count;k++){o.getMatrixAt(k,M);v.setFromMatrixPosition(M).applyMatrix4(o.matrixWorld);const l=test(v.x,v.z);if(l){hit++;ex=ex||[Math.round(l.s),Math.round(l.d)];}}}
    else{const st=Math.max(1,Math.floor(P.count/4000));for(let k=0;k<P.count;k+=st){v.fromBufferAttribute(P,k).applyMatrix4(o.matrixWorld);const l=test(v.x,v.z);if(l){hit++;ex=ex||[Math.round(l.s),Math.round(l.d)];if(hit>40)break;}}}
    if(hit){const m=Array.isArray(o.material)?o.material[0]:o.material;let par=[];for(let q=o.parent;q&&par.length<3;q=q.parent)par.push(Object.keys(q.userData||{}).join('|')||q.type);
     out.push({gid:o.geometry.uuid.slice(0,6),vis,t:o.type,n:P.count,cnt:o.count,hit,ex,mat:m&&(m.type+' '+(m.color?m.color.getHexString():'')+(m.map?' map':'')+(m.vertexColors?' vc':'')),ud:JSON.stringify(o.userData).slice(0,70),par:par.join('<'),geo:o.geometry.type,name:o.name});}});
   const g={};for(const x of out){const k=x.gid+x.mat;if(g[k]){g[k].dup++;continue;}x.dup=1;g[k]=x;}return Object.values(g);},[LV,S0,RR,D0,D1]);for(const x of r)console.log(JSON.stringify(x));
 }finally{if(errs.length)console.log('errs',JSON.stringify(errs.slice(0,5)));await br.close();}})();
