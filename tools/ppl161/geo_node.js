// [1.6.1-PPL] 不開瀏覽器：在 node 裡建人形幾何（檢查錯誤、三角形數、尺寸）。用法：node geo_node.js
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..','..');
const src=fs.readFileSync(path.join(R,'index.html'),'utf8');const me=fs.readFileSync(path.join(__dirname,'ppl161.js'),'utf8');
const ctx={console,Math,Float32Array,Uint16Array,Uint32Array,Array,Object,Set,Map,window:{},self:{}};ctx.globalThis=ctx;vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(R,'app','vendor','three.min.js'),'utf8'),ctx);
const cut=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i);if(i<0||j<0)throw new Error('cut '+a);return src.slice(i,j);};
let code='var THREE=this.THREE||window.THREE;\n'+cut('function rng(seed)','\n',)+'\n'+cut('const CM={','/* ---------- wheel')+
 cut('function V23B(){','// humans: ~7.5')+'\nfunction n4NR(fn,seed){const mr=Math.random;Math.random=rng(seed||12005);try{return fn();}finally{Math.random=mr;}}\nconst V23_HUMS=new Set(),V23_ANIM_SPEC={},V23_COATS=[],V23_PANTS=[];\n'+
 'function p14Pal(){return "";}\n';
code+=cut('function MvB(){','\n')+'\n'+cut('MvB.prototype={','\n// ')+'\nconst MVL=h=>CM.lin(h);\n';
const a=me.indexOf("const PPL={"),b=me.indexOf("/* ---------- 3. 著色器");code+=me.slice(a,b).replace(/^for\(const k of\['office'.*$/m,'');
{const i=src.indexOf('function mvRiderGeo('),j=src.indexOf('function mvBikeFrameGeo');code+=src.slice(i,j)+'\n';}
{const i=me.indexOf('function pplRider'),j=me.indexOf('/* ---------- 6.');code+=me.slice(i,j)+'\n';}
code+=`\nconst out={};for(const v of['adult','down','coat','kid','umbrella','elder','office','student','worker'])for(const s of['W','M','S'])for(const q of[0,1,2]){const g=pplBuild(v,s,q);g.computeBoundingBox();const bb=g.boundingBox;
 if(s==='M'||v==='kid'&&s==='S')out[v+s+q]=[g.attributes.position.count/3|0,+bb.min.y.toFixed(3),+bb.max.y.toFixed(3),+(bb.max.x-bb.min.x).toFixed(3)];
 for(const k of['position','normal','color','aSlot','aKind','aLimb','aPP'])if(!g.attributes[k])throw new Error('missing '+k+' '+v+s+q);
 const P=g.attributes.position.array;for(let i=0;i<P.length;i++)if(!isFinite(P[i]))throw new Error('NaN '+v+s+q);}
out.oldRider=[0,1].map(q=>{const b=new MvB();mvRiderGeo(b,q);return b.build().attributes.position.count/3;});out.rider=[0,1].map(q=>{const b=new MvB();pplRider(b,q);const g=b.build();return g.attributes.position.count/3;});out.br={};for(const q of[0,1,2]){const g=pplBuild("adult","M",q),S=g.attributes.aSlot,K=g.attributes.aKind;const m={};for(let i=0;i<S.count;i+=3){const k="s"+S.getX(i)+"k"+K.getX(i);m[k]=(m[k]||0)+1;}out.br[q]=m;}
out;`;
try{const o=vm.runInContext(code,ctx);console.log(o);}catch(e){console.log('ERR',e.stack.split('\n').slice(0,4).join('\n'));}
