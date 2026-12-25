// [1.8.1-FLICK] 頁面裡的量測函式（cap.js＝本機 Chromium、simrun.js＝iPhone 模擬器共用；不進正式版）。需要 window.__ev（在遊戲裡 eval）
window.__FL={
 // 開一關、瞬移到定點、跑 warm 格讓鏡頭和街景穩定。idx＝場景序號（虛擬時間的起點，固定值，跟前面跑過什麼無關）
 async setup(S,o){o=o||{};const D=window.__dojo,E=window.__ev,RF=E('runFrame'),VT=window.__VT;VT.stop();const st=E('settings');
  st.season=S.snow?'winter':'other';st.tires=S.snow?'stud':'summer';st.weather=S.wx||'clear';st.tod=S.tod||'day';D.manual=true;D.camHook=null;E('visSetView')(!!S.ck);
  try{D.b14.force({on:false});}catch(e){}VT.start(5e6+(o.idx||0)*1e6);await new Promise(r=>VT.raf(()=>VT.raf(r)));   // 讓遊戲的迴圈換到虛擬時鐘的佇列（不然 warm 那幾格只有物理、沒有畫）
  try{const M=E('flkMem')();for(const q of['q0','q1','q2'])M[q]={i:0,no:0};}catch(e){}   // 新版：每次都從最高解析度開始量
  window.__seed(777);const i=D.LEVELS.findIndex(l=>l.key===S.lv);if(i<0)throw new Error('level '+S.lv);
  if(S.tod)D.LEVELS[i].tod=S.tod;window.__seed(1000+i);D.startLevel(i);if(S.tod)E('setTimeOfDay')(S.tod);
  for(let n=0;n<20;n++)RF(1/60,D.coachPolicy());D.teleport(S.s,S.d||0);const sm=E('sim');sm.speed=sm.u=S.kmh/3.6;E('cam').init=false;
const R=E('renderer'),Q=E('QL'),pr=o.pr||Q.pr;if(o.pr){E('QL.tiers').forEach(t=>t.pr=o.pr);Q.pr=o.pr;E('V22G').prCap=9;if(E('HQP').pr0!=null)E('HQP').pr0=o.pr;}
  if(o.near){const c=E('camera');Object.defineProperty(c,'near',{configurable:true,get:()=>o.near,set:()=>{}});}
  const LK=E('LOOK');LK.drag=null;LK.yaw=LK.pitch=LK.ty=LK.tp=0;const w=o.warm==null?40:o.warm;R.setPixelRatio(.3);for(let n=0;n<w-4;n++)this.step();R.setPixelRatio(pr);for(let n=0;n<4;n++)this.step();return this.info();},   // 前面幾格只是讓鏡頭、街景跟上：用小圖畫，省時間
 step(){const D=window.__dojo;if(D.state()==='run')window.__ev('runFrame')(1/60,D.coachPolicy());window.__VT.pump(1000/60);},
 info(){const E=window.__ev,R=E('renderer'),gl=R.getContext(),I=E('VIS').info||{},m=E('camera').matrixWorld.elements,g=k=>gl.getParameter(gl[k]);let F=null;try{F=window.__flick&&window.__flick.stat?window.__flick.stat():null;}catch(e){}
  return{s:+E('sim.s').toFixed(3),kmh:+(E('sim.speed')*3.6).toFixed(1),st:window.__dojo.state(),hq:E('hqLevel()'),ql:E('QL').lvl,pr:R.getPixelRatio(),w:R.domElement.width,h:R.domElement.height,dpr:devicePixelRatio,css:innerWidth+'x'+innerHeight,
   aa:gl.getContextAttributes().antialias,samples:g('SAMPLES'),maxSamples:gl.MAX_SAMPLES?g('MAX_SAMPLES'):0,depthBits:g('DEPTH_BITS'),near:E('camera').near,far:Math.round(E('camera').far),
   post:E('HQP.on')?{ms:E('HQP.ms'),w:E('HQP.w'),h:E('HQP.h')}:null,flick:F,calls:I.calls,tris:I.triangles,cam:[m[12],m[13],m[14]],sm:E('sun.shadow.mapSize.x')};},
};
