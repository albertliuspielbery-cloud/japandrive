// [1.9-RAIL] 不開瀏覽器：把 rail.js 抓出來用假的場景跑（審查 D 寫的，搬過來）。給 tools/rail19/off.js 用
const fs=require('fs'),vm=require('vm'),path=require('path');const src=fs.readFileSync(path.join(__dirname,'rail.js'),'utf8');
module.exports=function(o){o=o||{};const mod={exports:{}};const tsrc=fs.readFileSync(path.join(__dirname,'../../app/vendor/three.min.js'),'utf8');new Function('module','exports','define',tsrc).call(globalThis,mod,mod.exports,undefined);const THREE=mod.exports;
 const G={window:{},THREE,console,performance,Math,Float32Array,Int8Array,Uint8Array,Uint16Array,Map,Set,Object,Array,queueMicrotask:()=>{},__elog:(e,w)=>console.log('elog',w,e&&e.stack||e),
  rng:a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;},clamp:(x,a,b)=>Math.max(a,Math.min(b,x)),lerp:(a,b,k)=>a+(b-a)*k,
  TOD:{key:o.tod||'day',P:{}},scene:new THREE.Scene(),world:new THREE.Group(),L:{key:'x'},pts:[],totalLen:1000,state:'run',camera:new THREE.PerspectiveCamera(62,o.aspect||393/852,.1,900),hqLevel:()=>o.hq==null?1:o.hq,
  renderer:{domElement:{width:590,height:o.h||1278},capabilities:{getMaxAnisotropy:()=>8},getDrawingBufferSize:v=>v.set(590,1278),renderBufferDirect(){}},hemi:{color:new THREE.Color(1,1,1),groundColor:new THREE.Color(.5,.5,.5),intensity:1},sun:new THREE.DirectionalLight(),visHL:Object.assign(new THREE.SpotLight(),{visible:true,intensity:o.hl||0}),
  MAT:{},G23_MAT:{},F24:{rail:{n:0}},R16:{pre:[]},V22:{},VIS2:{win:[]},f24RailHit(e){G.F24.rail.n++;},f24RailReset(){},f24Scrape(){},f24Pipes(){},fkRail(){},stPlan(){return{};},stQuad(){},ST_RG:{},n5StatBuild(){},disposeWorld(){},buildWorld(){},sim:{s:0},G24R:{list:[]},g24RailReset(){G.G24R.list.length=0;}};
 vm.createContext(G);vm.runInContext('Object.assign(Math,{});'+src+';globalThis.X={RL19,RL19_B,RL19_W,rl19Fill,rl19Frame, rl19Mesh,rl19Done,rl19Chain,rl19Push,rl19Posts,rl19Thin,rl19Free,hit:e=>f24RailHit(e),reset:()=>f24RailReset(),get nv(){return rl9v},get ni(){return rl9i}};',G);
 G.X.RL19.tex=new THREE.Texture();G.THREE=THREE;return G;};
// 直線假路：護欄在左 4.3 m
module.exports.straight=function(G,t,k,n,src,kap){const X=G.X;G.pts=[];let x=0,z=0,h=0;for(let i=0;i<=n;i++){G.pts.push({x,y:0,z,h,s:i});x+=Math.sin(h);z+=Math.cos(h);h+=kap||0;}G.totalLen=n;
 G.posAt=(s,d)=>{const i=Math.max(0,Math.min(n-1,Math.floor(s))),f=s-i,p=G.pts[i],q=G.pts[i+1],hh=p.h+(q.h-p.h)*f;return{x:p.x+(q.x-p.x)*f+d*Math.cos(hh),y:0,z:p.z+(q.z-p.z)*f-d*Math.sin(hh),h:hh};};
 const out=[];for(const sd of[1,-1]){const c=X.rl19Chain(src||'v19',t,k,false);c.side=sd;for(let s=2;s<n-4;s+=2){const p=G.posAt(s,sd*4.3);X.rl19Push(c,p.x,0,p.z,s);}X.rl19Done(c,out);}for(const c of out)X.rl19Posts(c,G.L);X.RL19.ch=out;X.RL19.dl=[];X.RL19.w=G.world;X.rl19Mesh();return out;};
