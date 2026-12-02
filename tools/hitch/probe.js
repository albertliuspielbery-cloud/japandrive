// [1.3-HITCH] 撞車瞬間頓一下：逐幀量 CPU 時間（物理／損壞／白煙火花／聲音／震動／DOM／繪製）＋ shader 編譯次數
// 用法（先 node tools/gen_pages.js && python3 app/mkapp.py）：
//   flock /home/claude/wk/chromium.lock node tools/hitch/probe.js [輸出.json]
//   HQS=on,ultra（預設）；SCEN=parked,oncoming,rail,deer（預設，依序；每種撞兩次＝第一次／之後）；APP_HTML 指到 main 的打包＝改前
// 量法：manual 模式，把 frame 包一層：每幀先跑 runFrame(1/60)＋updateHud（和真的遊戲一樣），再跑原本的 frame（畫面更新＋繪製）。
//   各段用 performance.now() 包起來（含在 impactFx 裡的 dmg／n5Fx／聲音／震動／DOM 分開記）；WebGL compileShader／linkProgram 包在 gl 上計數。
//   撞擊幀＝impactCount 變多的那一幀（撞擊在物理裡發生，同一幀就畫出新東西）。
const {chromium}=require('playwright-core');const fs=require('fs'),path=require('path');
const env=require('../lib/env');
const HQS=(process.env.HQS||'on,ultra').split(',');
const SCEN=(process.env.SCEN||'parked,oncoming,rail,deer').split(',');
const OUT=process.argv[2]||null;
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:'off',car:'yaris',tod:'day',weather:'clear',haptics:'on'});
async function open(){
 const src=fs.readFileSync(env.app,'utf8'),HOOK='window.__dojo={';
 if(src.split(HOOK).length!==2)throw new Error('hook');
 const PAGE=path.join(path.dirname(env.app),'__hitch.html');
 fs.writeFileSync(PAGE,src.replace(HOOK,'window.__ev=s=>eval(s);'+HOOK));
 const br=await chromium.launch({executablePath:env.exe,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--force-color-profile=srgb','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']});
 const ctx=await br.newContext({viewport:{width:+process.env.VW||430,height:+process.env.VH||932},deviceScaleFactor:1,isMobile:true,hasTouch:true,locale:process.env.LOC||'zh-TW'});const pg=await ctx.newPage();
 const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error')errs.push('console:'+m.text().slice(0,200));});
 await pg.route('https://fonts.googleapis.com/**',r=>r.fulfill({contentType:'text/css',body:''}));
 await pg.route('https://fonts.gstatic.com/**',r=>r.abort());
 await pg.addInitScript(`window.__POSTN=${+process.env.POSTN||100};window.Capacitor=undefined;try{localStorage.setItem('snowdojo.consent','1')}catch(e){}if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`);
 const t0=Date.now();
 await pg.goto('file://'+PAGE,{timeout:300000,waitUntil:'domcontentloaded'});
 await pg.waitForFunction(()=>window.__dojo&&window.__ev,null,{timeout:300000});
 const loadMs=Date.now()-t0;
 await pg.waitForTimeout(800);
 return {br,pg,errs,loadMs};}

// 頁內：安裝量測（只做一次）
function install(){const E=window.__ev,D=window.__dojo;if(window.__H)return;
 const H=window.__H={on:false,drive:false,inp:null,pre:null,cur:null,rec:[],gl:{compile:0,link:0,tex:0,buf:0}};
 const now=()=>performance.now();
 H.add=(k,v)=>{if(H.cur)H.cur[k]=(H.cur[k]||0)+v;};
 const gl=E('renderer').getContext();
 for(const[fn,k]of[['compileShader','compile'],['linkProgram','link'],['texImage2D','tex'],['bufferData','buf'],['bufferSubData','sub'],['getProgramParameter','pp'],['getActiveUniform','au']]){const f=gl[fn];gl[fn]=function(){H.gl[k]++;const a=now();try{return f.apply(this,arguments);}finally{if(H.cur){H.cur['gl_'+k]=(H.cur['gl_'+k]||0)+1;H.cur['glT_'+k]=(H.cur['glT_'+k]||0)+now()-a;}}};}
 const wrap=(name,cat)=>{try{E(`${name}=(function(f){return function(){const a=performance.now();try{return f.apply(this,arguments);}finally{window.__H.add('${cat}',performance.now()-a);}}})(${name})`);return true;}catch(e){return false;}};
 H.wrapped={};
 for(const[n,c]of[['impactFx','imp'],['v21dDent','dmg'],['dmgNpcHit','dmg'],['dmgPLamps','dmg'],['dmgPFlush','dmg'],['dmgFindNpc','dmg'],
  ['v21dDent','d_v21'],['dmgNpcHit','d_npc'],['dmgPLamps','d_plamp'],['dmgPFlush','d_flush'],['dmgFindNpc','d_find'],['dmgNpcParts','d_nparts'],['dmgDentGeo','d_dentgeo'],
  ['dmgDecalBuild','d_decal'],['v21dParts','d_v21parts'],['dmgLampBreak','d_lbreak'],['dmgShards','d_shards'],['dmgTrPush','d_trpush'],['dmgContact','d_contact'],['dmgRail','d_rail'],['dmgTick','d_tick'],['n5Frame','n5frame'],
  ['f24RailHit','railhit'],['i18nDom','i18nDom'],['i18nText','i18nTxt'],['i18nEl','i18nEl'],['physStep','physStep'],['runTick','runTick'],['guideRecord','guideRec'],['gameRecEv','recEv'],['crStuckTick','crStuck'],['g19Crash','npcCrash'],['gameNpcCrash','npcCrash'],['n5WallTick','n5wall'],['updateFlyers','flyers'],['g23Tick','g23'],['gameCourseTick','course'],
  ['n5Fx','n5'],['n5Spark','n5part'],['v21dDebris','n5part'],['n5Airbag','n5part'],['smkTick','smoke'],['sprayBurst','spray'],
  ['thud','snd'],['n5Snd','snd'],['s13Duck','snd'],['updateAudio','sndUpd'],['n5Haptic','hap'],['gameHaptic','hap'],
  ['n5Flash','dom'],['coach','dom'],['pendFail','dom'],['fail','fail'],['crStuck','dom'],['updateHud','hud'],
  ['visFrame','vis'],['trafficVisual','trv'],['updateCarVisual','carv'],['updateCamera','camu']])H.wrapped[n]=wrap(n,c);
 {const P=window.THREE.BufferGeometry.prototype;for(const[fn,k]of[['clone','g_clone'],['computeBoundingSphere','g_bsph'],['computeVertexNormals','g_cvn']]){const f=P[fn];P[fn]=function(){const a=now();try{return f.apply(this,arguments);}finally{H.add(k,now()-a);}};}}
 {const R=E('renderer'),r=R.render;R.render=function(){const a=now();try{return r.apply(this,arguments);}finally{H.add('render',now()-a);}};}
 // 其他 rAF／setTimeout 回呼（例如 dmgWarm、震動第二下）記在 other
 {const raf=window.requestAnimationFrame.bind(window);H.rafOrig=raf;window.requestAnimationFrame=cb=>raf(t=>{const a=now();H.fr=false;try{cb(t);}finally{if(!H.fr)H.add('other',now()-a);}});
  const st=window.setTimeout.bind(window);window.setTimeout=(cb,ms,...a)=>st(typeof cb==='function'?(...b)=>{const q=now();try{cb(...b);}finally{H.addT=(H.addT||0)+(now()-q);}}:cb,ms,...a);}
 // 包 frame：先物理（和非 manual 時一樣），再原本的 frame
 E(`frame=(function(F){return function(t){const H=window.__H;if(!H.on)return F(t);H.fr=true;
   const pc=H.cur;if(pc){pc.timers=H.addT||0;H.addT=0;pc.totM=pc.tot+(pc.micro||0);H.rec.push(pc);}
   const a=performance.now();const c=H.cur={i:H.rec.length,imp0:impactCount,st:state,t0:a};
   if(state==='run'&&H.drive){if(H.pre)H.pre();const b=performance.now();window.__dojo.runFrame(1/60,H.inp());c.phys=performance.now()-b;if(state==='run'){const h=performance.now();updateHud(t);c.hud=(c.hud||0)+performance.now()-h;}}
   c.imp1=impactCount;const b2=performance.now();try{return F(t);}finally{const e=performance.now();c.vis_frame=e-b2;c.tot=e-a;c.t1=e;queueMicrotask(()=>{c.micro=performance.now()-e;});c.prog=renderer.info.programs.length;}};})(frame)`);
}

function scenario(name,first){/* 頁內執行：回傳 {frames, crashIdx, info} */
 const E=window.__ev,D=window.__dojo,H=window.__H;
 const raf=()=>new Promise(r=>H.rafOrig(r));
 const idx=k=>D.LEVELS.findIndex(l=>l.key===k);
 const c=()=>D.sim,place=E('placeSim');
 return (async()=>{
  const brief=async k=>{E('openBrief')(idx(k));const VIS2=E('VIS2');for(let i=0;i<200;i++){await raf();if(VIS2.warmFor===E('world')&&i>20)break;}return VIS2.warmMs;};
  const hold=[];let tgt=0,steer=0;
  H.pre=()=>{for(const h of hold){h.v=h.vSet||0;h.vBase=h.vSet||0;}};
  H.inp=()=>{const v=c().speed*3.6;return{thr:v<tgt?.6:0,brk:0,steer};};
  let lvl;const info={};
  if(name==='parked'||name==='oncoming'){lvl='free';info.warmMs=await brief(lvl);D.startLevel(idx(lvl));
   for(const t of D.TR.cars){t.active=false;t.obj.visible=false;t.wait=1e9;}
   const T=D.TR.cars[name==='parked'?1:2];T.active=true;T.obj.visible=true;T.wait=0;hold.push(T);
   if(name==='parked'){T.s=330;T.d=1.5;T.vSet=0;place(300,1.5,0,40/3.6);tgt=40;}
   else{T.s=345;T.d=-1.5;T.vSet=8;place(300,-1.5,0,40/3.6);tgt=40;}
   info.npc=T.type;}
  else if(name==='rail'){lvl='bridge';info.warmMs=await brief(lvl);D.startLevel(idx(lvl));
   let sB=null;for(let s=20;s<D.totalLen()-20;s+=2)if(D.wallAt(s,3.82)){sB=s;break;}
   place(sB+8,1.5,0,1);D.runFrame(1/60,{thr:0,brk:0,steer:0});const d0=c().d;D.runFrame(1/60,{thr:0,brk:0,steer:0});const sg=c().d>d0?1:-1;
   D.startLevel(idx(lvl));place(sB+4,1.0,sg*0.35,50/3.6);tgt=50;info.sB=sB;}
  else if(name==='deer'){lvl='abs';info.warmMs=await brief(lvl);D.startLevel(idx(lvl));tgt=55;}
  // 倒數：略過
  try{E('cd=0');}catch(e){}
  info.world=E('world').uuid;
  const HS=E("typeof HITCH!=='undefined'?Object.assign({},HITCH):null");info.hitch0=HS;
  H.rec.length=0;H.cur=null;H.on=true;H.drive=true;
  const progSet=new Set(E('renderer').info.programs.map(p=>p.id));
  const imp0=E('impactCount');let crashAt=-1,n=0;
  for(;n<900;n++){await raf();if(crashAt<0&&E('impactCount')>imp0)crashAt=H.rec.length;if(crashAt>=0&&H.rec.length-crashAt>(+window.__POSTN||100))break;if(name==='parked'&&crashAt<0&&n>600)break;}
  await raf();H.on=false;H.drive=false;if(H.cur){H.cur.timers=H.addT||0;H.addT=0;H.rec.push(H.cur);H.cur=null;}
  const fr=H.rec.slice();const ci=fr.findIndex(f=>f.imp1>f.imp0);
  info.newProg=E('renderer').info.programs.filter(p=>!progSet.has(p.id)).map(p=>p.name+':'+String(p.cacheKey).slice(0,160));
  info.hitch1=E("typeof HITCH!=='undefined'?Object.assign({},HITCH):null");info.lang=document.documentElement.lang;
  info.state=D.state();info.lvl=E('hqLevel()');info.QL=E('QL.lvl');
  return{frames:fr,crash:ci,info};})();}

module.exports={open,install,scenario};
if(require.main===module)(async()=>{const ALL={};
 for(const HQ of HQS){
  const {br,pg,errs,loadMs}=await open();
  try{
   await pg.evaluate(HQ=>{window.__ev('hqSetLevel')(HQ);const st=window.__ev('settings');st.tod='day';st.weather='clear';window.__ev('setTimeOfDay')('day');window.__dojo.manual=true;window.__dojo.camHook=null;},HQ);
   await pg.evaluate(install);
   const out=ALL[HQ]={loadMs,sc:{}};
   for(const S of SCEN)for(let rep=1;rep<=(+process.env.REPS||2);rep++){
    const r=await pg.evaluate(scenario,S);
    const F=r.frames,ci=r.crash;const pick=k=>F[k]?F[k]:null;
    const pre=F.slice(Math.max(0,ci-40),Math.max(0,ci-1)).map(f=>f.tot).sort((a,b)=>a-b);const med=pre.length?pre[pre.length>>1]:null;
    const after=F.slice(ci+1,ci+11);
    const post=F.slice(ci+11);const pmx=post.reduce((m,f)=>f.tot>m.tot?f:m,{tot:0});
    const rnd=o=>{if(!o)return o;const q={};for(const k in o)q[k]=typeof o[k]==='number'&&!Number.isInteger(o[k])?+o[k].toFixed(2):o[k];return q;};
    const key=S+'#'+rep;out.sc[key]={info:r.info,crashIdx:ci,medPre:med&&+med.toFixed(2),before:rnd(pick(ci-1)),crash:rnd(pick(ci)),next:after.map(rnd),
     postMax:rnd(pmx),progPre:ci>0?F[ci-1].prog:null,progPost:F[F.length-1].prog,glCompile:F.slice(ci).reduce((s,f)=>s+(f.gl_compile||0),0)};
    const cr=out.sc[key].crash||{};
    const top=o=>Object.entries(o||{}).filter(([k,v])=>typeof v==='number'&&v>=0.5&&!['i','imp0','imp1','prog'].includes(k)).sort((x,y)=>y[1]-x[1]).map(([k,v])=>k+'='+(+v.toFixed(1))).join(' ');
    console.log(HQ.padEnd(6),key.padEnd(12),'lvl',r.info.lvl,'QL',r.info.QL,'warm',r.info.warmMs&&r.info.warmMs.toFixed(0),'npc',r.info.npc||'','| med',med&&med.toFixed(1),'| next10 max',Math.max(...after.map(f=>f.tot)).toFixed(1),'| post max',pmx.tot&&pmx.tot.toFixed(1),'@',pmx.i-ci,
     '| newProg',JSON.stringify(r.info.newProg),'| prog',out.sc[key].progPre,'->',out.sc[key].progPost,'compile',out.sc[key].glCompile,'st',r.info.state);
    console.log('   crash:',top(cr));console.log('   after1:',top(after[0]));console.log('   postmax:',top(pmx));
   }
   out.errs=errs.slice(0,5);
  }finally{await br.close();}
 }
 if(OUT)fs.writeFileSync(OUT,JSON.stringify(ALL,null,1));
})();
