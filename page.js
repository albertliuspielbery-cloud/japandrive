// [1.8.1-FLICK] 頁面裡的量測函式（cap.js＝本機 Chromium、simrun.js＝iPhone 模擬器共用；不進正式版）。需要 window.__ev（在遊戲裡 eval）
window.__FL={
 // 開一關、瞬移到定點、跑 warm 格讓鏡頭和街景穩定。idx＝場景序號（虛擬時間的起點，固定值，跟前面跑過什麼無關）
 async setup(S,o){o=o||{};const D=window.__dojo,E=window.__ev,RF=E('runFrame'),VT=window.__VT;VT.stop();const st=E('settings');
  st.season=S.snow?'winter':'other';st.tires=S.snow?'stud':'summer';st.weather=S.wx||'clear';st.tod=S.tod||'day';D.manual=true;D.camHook=null;E('visSetView')(!!S.ck);
  try{D.b14.force({on:false});}catch(e){}VT.start(5e6+(o.idx||0)*1e6);await new Promise(r=>VT.raf(()=>VT.raf(r)));   // 讓遊戲的迴圈換到虛擬時鐘的佇列（不然 warm 那幾格只有物理、沒有畫）
  try{const M=E('flkMem')();for(const q in M)delete M[q];const G=E('FLK_G');G.ses={};G.hk='';}catch(e){}   // 新版：忘掉上一趟的解析度，都從起點（標準、高畫質 1.5 倍、極高 2 倍）開始
  window.__seed(777);const i=D.LEVELS.findIndex(l=>l.key===S.lv);if(i<0)throw new Error('level '+S.lv);
  if(S.tod)D.LEVELS[i].tod=S.tod;window.__seed(1000+i);D.startLevel(i);if(S.tod)E('setTimeOfDay')(S.tod);
  for(let n=0;n<20;n++)RF(1/60,D.coachPolicy());D.teleport(S.s,S.d||0);const sm=E('sim');sm.speed=sm.u=S.kmh/3.6;E('cam').init=false;
const R=E('renderer'),Q=E('QL'),pr=o.pr||Q.pr;if(o.pr){E('QL.tiers').forEach(t=>t.pr=o.pr);Q.pr=o.pr;E('V22G').prCap=9;if(E('HQP').pr0!=null)E('HQP').pr0=o.pr;}
  if(o.near){const c=E('camera');Object.defineProperty(c,'near',{configurable:true,get:()=>o.near,set:()=>{}});}
  const LK=E('LOOK');LK.drag=null;LK.yaw=LK.pitch=LK.ty=LK.tp=0;const w=o.warm==null?40:o.warm;R.setPixelRatio(.3);for(let n=0;n<w-4;n++)this.step();try{E('flkShWork')(true);}catch(e){}R.setPixelRatio(pr);for(let n=0;n<4;n++)this.step();return this.info();},   // 前面幾格只是讓鏡頭、街景跟上：用小圖畫，省時間
 step(){const D=window.__dojo;if(D.state()==='run')window.__ev('runFrame')(1/60,D.coachPolicy());window.__VT.pump(1000/60);},
 info(){const E=window.__ev,R=E('renderer'),gl=R.getContext(),I=E('VIS').info||{},m=E('camera').matrixWorld.elements,g=k=>gl.getParameter(gl[k]);let F=null;try{F=window.__flick&&window.__flick.stat?window.__flick.stat():null;}catch(e){}
  return{s:+E('sim.s').toFixed(3),kmh:+(E('sim.speed')*3.6).toFixed(1),st:window.__dojo.state(),hq:E('hqLevel()'),ql:E('QL').lvl,pr:R.getPixelRatio(),w:R.domElement.width,h:R.domElement.height,dpr:devicePixelRatio,css:innerWidth+'x'+innerHeight,
   aa:gl.getContextAttributes().antialias,samples:g('SAMPLES'),maxSamples:gl.MAX_SAMPLES?g('MAX_SAMPLES'):0,depthBits:g('DEPTH_BITS'),near:E('camera').near,far:Math.round(E('camera').far),
   post:E('HQP.on')?{ms:E('HQP.ms'),w:E('HQP.w'),h:E('HQP.h')}:null,flick:F,calls:I.calls,tris:I.triangles,cam:[m[12],m[13],m[14]],sm:E('sun.shadow.mapSize.x')};},
 // 每一種東西花多少時間：同一格重畫很多次，每次等 GPU 做完；把一種東西藏起來（或把一個功能關掉），看少掉多少。畫 3 倍解析度讓像素的部分放大
 cost(n){n=n||16;const E=window.__ev,VT=window.__VT,g=s=>{try{return E(s);}catch(e){return null;}},R=E('renderer'),gl=R.getContext(),px=new Uint8Array(4),sc=E('scene'),cm=E('camera'),M=E('MAT');
  const once=()=>{const t=VT.pn();R.render(sc,cm);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);return VT.pn()-t;},run=k=>{const a=[];for(let i=0;i<k;i++)a.push(once());a.sort((x,y)=>x-y);const m=a.slice(0,Math.ceil(k*.6));return m.reduce((x,y)=>x+y,0)/m.length;};
  const mats=l=>o=>{const m=Array.isArray(o.material)?o.material[0]:o.material;return l.includes(m);},under=r=>o=>{for(let p=o;p;p=p.parent)if(p===r)return true;return false;},F=g('FLK'),C=g('FLK_C');
  const hide={天空:under(g('sky')),地面影子:o=>o===g('LB.sh'),地面光飄雪層:o=>o===g('VISG.mesh'),路面:mats([M.road,M.roadGloss,M.roadWet]),地形:mats([M.terrain]),街景:o=>{const u=o.userData;return !!(u.v21s||u.v25||u.s2||u.r2||u.f24||u.st13);},樹:o=>!!(o.userData.s2t||o.isInstancedMesh&&mats([M.tree,M.birch,M.twig])(o)),玩家車:under(g('car')),全部:()=>true};
  once();once();const out={全部都畫:+run(n).toFixed(2)};for(const k in hide){const L=[];sc.traverse(o=>{if((o.isMesh||o.isPoints||o.isSprite||o.isLine)&&hide[k](o)){L.push([o,o.layers.mask]);o.layers.mask=0;}});if(!L.length)continue;once();const a=run(n);for(const[o,m]of L)o.layers.mask=m;once();const b=run(Math.ceil(n/2));out['藏 '+k]=+(b-a).toFixed(2);}
  if(F&&F.on&&F.aa){F.aa=false;once();const a=run(n);F.aa=true;once();out['4x MSAA']=+(run(Math.ceil(n/2))-a).toFixed(2);}if(C){C.on=false;once();const a=run(n);C.on=true;once();out['剔除省下']=+(a-run(Math.ceil(n/2))).toFixed(2);}
  return out;},
};
