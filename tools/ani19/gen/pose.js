// [1.9-ANI] 在 node 裡算姿勢（給 Python 預覽用）：node pose.js 骨架.json 姿勢.json 輸出.json
const fs=require('fs'),vm=require('vm'),path=require('path');const D=path.join(__dirname,'..');
const src=fs.readFileSync(path.join(D,'p2_rig.js'),'utf8')+'\n'+fs.readFileSync(path.join(D,'p1_spec.js'),'utf8')+'\nthis.R={aniRigInit,aniPose,ANI_SPEC};';const c={Math,Float32Array,Float64Array,console};vm.runInNewContext(src,c);const{aniRigInit,aniPose,ANI_SPEC}=c.R;
const A=JSON.parse(fs.readFileSync(process.argv[2])),Q=JSON.parse(fs.readFileSync(process.argv[3]));const K=aniRigInit({names:A.names,J:A.J,P:A.P,leg:A.names.map(s=>/^[fh][abcd][LR]$/.test(s)),c:ANI_SPEC[A.spec]});
const out=Q.map(q=>{const o=new Float32Array(K.n*12);aniPose(K,q,o,0);return Array.from(o);});fs.writeFileSync(process.argv[4],JSON.stringify(out));
