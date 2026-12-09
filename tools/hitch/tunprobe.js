// [1.4.1-TUN] 出隧道白光會卡：出口前後逐幀量 CPU（物理／各段每幀更新／繪製）＋ WebGL shader 編譯、貼圖上傳次數
// 用法（先 node tools/gen_pages.js && python3 app/mkapp.py）：
//   flock /home/claude/wk/chromium.lock node tools/hitch/tunprobe.js [輸出.json]
//   HQS=off,on,ultra（預設；標準／高畫質／極高，每種畫質 × 每關開一個新頁＝第一次出隧道）；LV=gifu,fuji（預設）；KMH=gifu:40,fuji:60（出口外結冰的岐阜開慢一點，不然會滑出去撞車）；
//   PRE=60（出口前幾公尺開始記）；POST=80（出口後記到幾公尺）；APP_HTML 指到 main／1.3 的打包＝改前
// 量法：跟 tools/hitch/probe.js 一樣（manual 模式，每幀先跑 runFrame(1/60, 自動駕駛)＋updateHud，再跑原本的 frame）。
//   從出口前 PRE+100 m 起跑（先在隧道裡開 100 m，讓進隧道的事都過去），出口前 PRE m 到出口後 POST m 的幀才記。
//   「出口」＝ lv.tunnel.s1（白光在鏡頭距出口 7 m 時觸發）。距離用鏡頭位置（車後 5.5 m）。
const {open,install}=require('./probe');const fs=require('fs');
const HQS=(process.env.HQS||'off,on,ultra').split(',');
const LVS=(process.env.LV||'gifu,fuji').split(',');
const KMHS=Object.fromEntries((process.env.KMH||'gifu:40,fuji:60').split(',').map(x=>x.split(':')).map(([k,v])=>v==null?['*',+k]:[k,+v])),kmhOf=lv=>KMHS[lv]||KMHS['*']||50,PRE=+process.env.PRE||60,POST=+process.env.POST||80;
const OUT=process.argv[2]||null;

// 頁內：多包幾個每幀函式（probe.js 的 install 之後）
function installTun(){const E=window.__ev,H=window.__H;if(H.tun)return;H.tun=true;
 const wrap=(name,cat)=>{try{E(`${name}=(function(f){return function(){const a=performance.now();try{return f.apply(this,arguments);}finally{window.__H.add('${cat}',performance.now()-a);}}})(${name})`);return true;}catch(e){return false;}};
 for(const[n,c]of[['visWeatherFrame','wx'],['v19Frame','v19'],['visShadowFrame','shF'],['lbShFrame','lbSh'],['lbShPrefetch','lbShPre'],['lbTreeFrame','lbTree'],['lbTownFrame','lbTown'],['lbRecvInit','lbRecv'],['lbRecvGrid','lbRecv'],
  ['mvTrainFrame','mvTrain'],['mvBkFrame','mvBk'],['mvRickFrame','mvRick'],['mvBlobs','mvBlob'],['p14Frame','ped'],['n5StatBuild','n5stat'],['n5Bodies','n5bod'],['gameTruckSpawn','gtSpawn'],['gameTruckObj','gtObj'],['v22PlowUpgrade','plowUp'],['v22Berm','berm'],['visFrame3','vis3'],['visPrewarm','warm']])H.wrapped[n]=wrap(n,c);
 // DOM：#v19adapt 的 style 寫入次數
 try{const ov=document.getElementById('v19adapt');if(ov){const st=ov.style,d=Object.getOwnPropertyDescriptor(CSSStyleDeclaration.prototype,'opacity');
  if(d&&d.set)Object.defineProperty(st,'opacity',{configurable:true,get(){return d.get.call(st);},set(v){if(H.cur)H.cur.ovW=(H.cur.ovW||0)+1;d.set.call(st,v);}});}}catch(e){}
 // 貼圖子區上傳
 {const gl=E('renderer').getContext(),f=gl.texSubImage2D;gl.texSubImage2D=function(){if(H.cur)H.cur.gl_texSub=(H.cur.gl_texSub||0)+1;return f.apply(this,arguments);};}}

function tunRun(a){const [LV,KMH,PRE,POST]=a;const E=window.__ev,D=window.__dojo,H=window.__H;
 const raf=()=>new Promise(r=>H.rafOrig(r));const idx=k=>D.LEVELS.findIndex(l=>l.key===k);
 return (async()=>{const info={};
  E('openBrief')(idx(LV));const VIS2=E('VIS2');for(let i=0;i<200;i++){await raf();if(VIS2.warmFor===E('world')&&i>20)break;}info.warmMs=VIS2.warmMs;info.warmN=VIS2.warmN;
  D.startLevel(idx(LV));try{E('cd=0');}catch(e){}
  const lv=E('L'),T=lv.tunnel;info.T=T;const cam=()=>E('sim.s-(VIEW.cockpit?0:5.5)');
  E('placeSim')(T.s1-PRE-100,E('LANE'),0,KMH/3.6);const ap=E('autopilot');
  H.inp=()=>ap(KMH);H.pre=()=>{const c=H.cur;c.cs=cam();c.ad=E('V19.adapt');c.tin=E('V19.tin');c.v=D.sim.speed*3.6;c.tn=E("typeof TUN!=='undefined'?TUN.n:-1");c.kids=E('world.children.length');};
  const progSet0=new Set(E('renderer').info.programs.map(p=>p.id));
  H.rec.length=0;H.cur=null;H.on=true;H.drive=true;let n=0;
  for(;n<1500;n++){await raf();if(E('state')!=='run')break;if(cam()>T.s1+POST+2)break;}
  await raf();H.on=false;H.drive=false;if(H.cur){H.cur.timers=H.addT||0;H.addT=0;H.rec.push(H.cur);H.cur=null;}
  const fr=H.rec.filter(f=>f.cs!=null&&f.cs>=T.s1-PRE&&f.cs<=T.s1+POST);
  const R=E('renderer'),newP=R.info.programs.filter(p=>!progSet0.has(p.id));info.newProg=newP.map(p=>p.name+':'+String(p.cacheKey).slice(0,200));
  // 新編譯的程式是誰的：場景裡用到它的物件（類型、名字、userData 的鍵、往上 4 層）
  info.progOwner=[];E('scene').traverse(o=>{const ms=Array.isArray(o.material)?o.material:o.material?[o.material]:[];for(const m of ms){const pp=R.properties.get(m),pr=pp.currentProgram||pp.program;if(!pr||!newP.includes(pr))continue;
   const path=[];let q=o;while(q&&path.length<5){path.push((q.type||'')+(q.name?':'+q.name:'')+(q.userData&&Object.keys(q.userData).length?'{'+Object.keys(q.userData).slice(0,5).join(',')+'}':''));q=q.parent;}
   const k=m.type+'|'+(m.customProgramCacheKey?m.customProgramCacheKey():'')+'|'+path.join(' < ');if(!info.progOwner.includes(k))info.progOwner.push(k);}});
  info.statMs=E("typeof N5!=='undefined'?N5.statMs:null");info.statReb=E("typeof N5!=='undefined'?N5.statReb:null");info.truck=E("GT.truck?{kind:GT.truck.kind,s:Math.round(GT.truck.s)}:null");
  info.state=E('state');info.lvl=E('hqLevel()');info.QL=E('QL.lvl');info.imp=E('impactCount');info.n=n;
  return{frames:fr,info};})();}

module.exports={installTun,tunRun};
if(require.main===module)(async()=>{const ALL={};
 for(const HQ of HQS)for(const LV of LVS){
  const {br,pg,errs,loadMs}=await open();
  try{
   await pg.evaluate(HQ=>{window.__ev('hqSetLevel')(HQ);const st=window.__ev('settings');st.tod='day';st.weather='clear';window.__ev('setTimeOfDay')('day');window.__dojo.manual=true;window.__dojo.camHook=null;},HQ);
   await pg.evaluate(install);await pg.evaluate(installTun);
   const r=await pg.evaluate(tunRun,[LV,kmhOf(LV),PRE,POST]);const F=r.frames,T=r.info.T;
   const iw=F.findIndex(f=>f.ad>0&&f.cs>T.s1-20);   // 白光開始的那一幀
   const srt=F.map(f=>f.tot).sort((a,b)=>a-b),med=srt[srt.length>>1]||0;
   const top=o=>Object.entries(o||{}).filter(([k,v])=>typeof v==='number'&&v>=0.5&&!['i','imp0','imp1','prog','t0','t1','cs','v','ad','tin','tn','kids'].includes(k)).sort((x,y)=>y[1]-x[1]).slice(0,12).map(([k,v])=>k+'='+(+v.toFixed(1))).join(' ');
   const mx=F.reduce((m,f)=>f.tot>m.tot?f:m,{tot:0});
   const comp=F.reduce((s,f)=>s+(f.gl_compile||0),0),link=F.reduce((s,f)=>s+(f.gl_link||0),0),tex=F.reduce((s,f)=>s+(f.gl_tex||0),0),texSub=F.reduce((s,f)=>s+(f.gl_texSub||0),0);
   const cpu=f=>(f.tot||0)-(f.render||0);const cmx=F.reduce((m,f)=>cpu(f)>cpu(m)?f:m,{tot:0});
   const csrt=F.map(cpu).sort((a,b)=>a-b),cmed=csrt[csrt.length>>1]||0;
   const win=iw>=0?F.slice(Math.max(0,iw-3),iw+12):[];
   const key=HQ+'/'+LV;ALL[key]={loadMs,info:r.info,n:F.length,med:+med.toFixed(2),cpuMed:+cmed.toFixed(2),max:+mx.tot.toFixed(2),maxAt:mx.cs&&+(mx.cs-T.s1).toFixed(1),cpuMax:+cpu(cmx).toFixed(2),cpuMaxAt:cmx.cs&&+(cmx.cs-T.s1).toFixed(1),
    comp,link,tex,texSub,flashIdx:iw,flashAt:iw>=0?+(F[iw].cs-T.s1).toFixed(1):null,
    frames:F.map(f=>{const q={};for(const k in f)q[k]=typeof f[k]==='number'&&!Number.isInteger(f[k])?+f[k].toFixed(3):f[k];return q;}),errs:errs.slice(0,5)};
   const A=ALL[key];
   console.log(HQ.padEnd(6),LV.padEnd(5),'load',loadMs,'warm',r.info.warmMs&&+r.info.warmMs.toFixed(0),'lvl',r.info.lvl,'QL',r.info.QL,'frames',F.length,'st',r.info.state,'imp',r.info.imp,'| med',A.med,'cpuMed',A.cpuMed,'| max',A.max,'@',A.maxAt,'m | cpuMax',A.cpuMax,'@',A.cpuMaxAt,'m | compile',comp,'link',link,'tex',tex,'texSub',texSub,'| flash@',A.flashAt,'| newProg',r.info.newProg.length);
   if(r.info.newProg.length)console.log('   newProg:',JSON.stringify(r.info.newProg).slice(0,300));
   if(r.info.progOwner&&r.info.progOwner.length)console.log('   progOwner:',JSON.stringify(r.info.progOwner).slice(0,700));
   console.log('   truck',JSON.stringify(r.info.truck),'statMs',r.info.statMs,'statReb',r.info.statReb);
   console.log('   max:',top(mx));console.log('   cpuMax:',top(cmx));
   for(const f of win)console.log('   ',(f.cs-T.s1).toFixed(1).padStart(6),'tot',(f.tot||0).toFixed(1).padStart(5),'cpu',cpu(f).toFixed(1).padStart(5),'ad',(f.ad||0).toFixed(2),'|',top(f));
   console.log('    spikes(>2×med):',F.filter(f=>f.tot>2*med&&f.tot>8).map(f=>(f.cs-T.s1).toFixed(0)+'m:'+f.tot.toFixed(0)+'('+top(f).split(' ').slice(0,3).join(',')+')').join(' | '));
   for(const f of F)if((f.gl_compile||0)+(f.gl_link||0)+(f.gl_tex||0)>0)console.log('    GL @',(f.cs-T.s1).toFixed(1),'compile',f.gl_compile||0,'link',f.gl_link||0,'tex',f.gl_tex||0,'tot',f.tot.toFixed(1),'|',top(f));
   if(errs.length)console.log('   errs',errs.slice(0,3));
  }finally{await br.close();}}
 if(OUT)fs.writeFileSync(OUT,JSON.stringify(ALL));
})();
