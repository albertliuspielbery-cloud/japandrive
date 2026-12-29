// [1.9-ANI] 檢查走路會不會滑步（node，不用瀏覽器）：身體前進時，著地那隻腳的蹄（腳掌）在地面上移動多少、有沒有插進地下
// 用法：node tools/ani19/slip.js
const fs=require('fs'),vm=require('vm'),path=require('path');const src=['p0_data.js','p1_spec.js','p2_rig.js'].map(f=>fs.readFileSync(path.join(__dirname,f),'utf8')).join('\n')+'\nthis.R={ANI_DATA,ANI_SPEC,aniRigInit,aniPose};';const c={Math,Float64Array,Float32Array};vm.runInNewContext(src,c);const{ANI_DATA,ANI_SPEC,aniRigInit,aniPose}=c.R;let bad=0;
const T=[['akaushi',0,1.12,{nk:-.08,hd:.2}],['holstein',0,1.12,{nk:-.08,hd:.2}],['deer',0,1.12,{nk:-.26,hd:.2}],['deer',2,1.75,{nk:-.14,hd:.2}],['deer',1,1.40,{nk:-.26,hd:.2}],['higuma',0,1.90*.6,{nk:.16,hd:.1}],['tsuki',0,1.40*.6,{nk:.16,hd:.1}],['macaque',0,.60,{nk:-.1,hd:.06}],['fox',0,.54,{}],['fox',2,1.0,{}],['cat',0,.34,{}],['cat',2,.66,{}]];
for(const[k,g,S,q0]of T){const D=ANI_DATA[k],names=D.names.split(' '),K=aniRigInit({names,J:D.J,P:D.P,leg:names.map(s=>/^[fh][abcd][LR]$/.test(s)),c:ANI_SPEC[D.sp]}),o=new Float32Array(K.n*12);let slip=0,lo=0,mx=0;const N=240;
 // 每隻腳追蹤「球節（掌根）」這個關節點：著地期間在世界裡應該不動
 const pt=(b)=>{const i=b*12,x=K.J[b*3],y=K.J[b*3+1],z=K.J[b*3+2];return[o[i+4]*x+o[i+5]*y+o[i+6]*z+o[i+7],o[i+8]*x+o[i+9]*y+o[i+10]*z+o[i+11]];};
 for(const L of K.L){let w=null;for(let n=0;n<=N;n++){const ph=n/N;aniPose(K,Object.assign({ph,am:1,g,S},q0),o,0);const[y,z]=pt(L.d),wz=z+ph*S,G=[{o:[0,.25,.5,.75],d:.64},{o:[0,.5,.5,0],d:.46},{o:[0,.42,.10,.54],d:.32}][g];let p=ph+G.o[L.i];p-=Math.floor(p);lo=Math.min(lo,y-L.y);mx=Math.max(mx,y-L.y);if(p<G.d*.98&&p>.01){if(w!=null)slip=Math.max(slip,Math.abs(wz-w));else w=wz;}else w=null;}}
 const ok=slip<.012&&lo>-.012;if(!ok)bad++;console.log(ok?'OK  ':'FAIL',k,['走','小跑','跑'][g],'步幅',S.toFixed(2),'著地時最多滑',(slip*100).toFixed(1)+' cm','最低',(lo*100).toFixed(1)+' cm','最高抬',(mx*100).toFixed(1)+' cm');}
console.log('SUMMARY',bad?'FAIL '+bad:'PASS '+T.length);
