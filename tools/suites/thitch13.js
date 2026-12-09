// [1.3-HITCH] 撞車瞬間不頓：① 凹痕／貼花／燈罩的快速版本和原本逐點結果完全相同 ② 撞擊那一幀 CPU 時間在預算內 ③ 第一次撞擊不再編譯 shader
// 用法（先 node tools/gen_pages.js && python3 app/mkapp.py）：flock /home/claude/wk/chromium.lock node tools/suites/thitch13.js
//   PART=eq,snd,crash,en,tun（預設都跑）；HQS=on,ultra（crash 用；eq 另外跑 off,on,ultra）；APP_HTML 指到 main 的打包＝改前（判定會 FAIL，只看數字）
// eq：同一個關卡、同樣的撞擊點，HITCH.off＝true（原本的函式）和 false（快速版本）各跑一次，比對玩家車／被撞的車所有零件的頂點、法線、顏色、
//     貼花（位置、法線、uv、淡出、繪製範圍）是不是每個位元都一樣。
// crash：每種畫質開一個新頁面（第一次撞擊才算數），走簡報頁 → 開始，manual 模式每幀跑物理＋原本的 frame（含繪製），
//     追撞停著的車、撞護欄各一次：撞擊那一幀與之後 10 幀 WebGL compileShader 次數＝0；撞擊那一幀繪製以外的 CPU ≤ 平常幀中位數 ×7（至少 15 ms）且 ≤ 35 ms；其中損壞 ≤ 24 ms（桌機無頭、215×466；第一次撞擊每頁只能量一次，雜訊約 ±10 ms，這兩項只擋大退步）。
//     改前（main）：第一次追撞 41–44 ms（約 8 倍）、損壞 25–26 ms、編譯 1 個 shader；改後約 31–36 ms、損壞 14–17 ms、不編譯。
// tun（[1.4.1-TUN] 出隧道白光會卡）：每種畫質（TUNHQ，預設 off,ultra）開新頁＝第一次出隧道，岐阜・白川鄉 40 km/h 自動駕駛，記出口前 60 m～出口後 80 m（tools/hitch/tunprobe.js）：
//     ① 這段 WebGL compileShader／linkProgram＝0（除雪車在簡報頁先建、先編譯）；② 碰撞表沒有整個重掃（n5StatBuild 0 次：雪堆不是碰撞物）；
//     ③ 繪製以外的 CPU 每幀 ≤ 中位數 ×7（至少 20 ms）且 ≤ 35 ms（只擋大退步）；④ 白光有出現、是在 WebGL 裡畫的（#v19adapt 不在畫面上，白光的幀都有多畫那一層）。
//     改前（1.4.0）：出口後 40 m 那兩幀 40–50＋23–44 ms（除雪車第一次建＋編譯 1 個程式、碰撞表重掃 19–31 ms）。
if(!process.env.VW){process.env.VW='215';process.env.VH='466';}   // 小視窗：軟體繪圖的執行緒少搶一點 CPU，量 JS 時間比較穩
const {open,install,scenario}=require('../hitch/probe');
const PART=(process.env.PART||'eq,snd,crash,en,tun').split(',');
const OKW=require('./l10n_ok.json');
const HQS=(process.env.HQS||'on,ultra').split(',');
const res=[];const ok=(id,cond,info)=>{res.push([id,!!cond]);console.log((cond?'PASS':'FAIL').padEnd(5),id.padEnd(30),info==null?'':JSON.stringify(info).slice(0,600));};
function eqRun(HQ){/* 頁內 */const D=window.__dojo,E=window.__ev;
 const raf=()=>new Promise(r=>requestAnimationFrame(r));
 const hash=a=>{if(!a)return 0;const u=new Uint32Array(a.buffer,a.byteOffset,a.byteLength>>2);let h=2166136261;for(let i=0;i<u.length;i++){h^=u[i];h=Math.imul(h,16777619);}return (h>>>0).toString(16)+':'+a.length;};
 const geoH=g=>{const o={};for(const k of['position','normal','color','pm'])if(g.attributes[k])o[k]=hash(g.attributes[k].array);if(g.boundingSphere)o.bs=[g.boundingSphere.center.x,g.boundingSphere.center.y,g.boundingSphere.center.z,g.boundingSphere.radius].map(v=>+v.toFixed(6)).join(',');return o;};
 const decH=m=>{if(!m)return null;const G=m.geometry,n=G.drawRange.count;const o={n,vis:m.visible};for(const k of['position','normal','uv','fa']){const A=G.attributes[k];o[k]=hash(A.array.slice(0,n*A.itemSize));}return o;};
 return (async()=>{const out={};E('hqSetLevel')(HQ);D.manual=true;const idx=k=>D.LEVELS.findIndex(l=>l.key===k);
  for(const off of[true,false]){const H=E('HITCH');H.off=off;
   D.startLevel(idx('free'));D.runFrame(1/60,{thr:0,brk:1,steer:0});for(let i=0;i<4;i++)await raf();
   E('DMG.R=rng(5311);V21D.R=rng(4242);V21D.U=rng(4243)');
   for(const t of D.TR.cars){t.active=false;t.obj.visible=false;t.wait=1e9;}
   const T=D.TR.cars[1];T.s=D.sim.s+6;T.d=1.5;T.v=0;T.active=true;T.obj.visible=true;T.wait=0;E('trafficVisual')(0);
   const c=D.sim,fx=Math.sin(c.psi),fz=Math.cos(c.psi),lx=fz,lz=-fx,dm=D.car().userData.dims,f=dm.front,hw=dm.wid/2;
   const P=(a,b,h)=>[c.x+fx*a+lx*b,c.y+h,c.z+fz*a+lz*b];
   const f0=H.fast,s0=H.slow;
   // 玩家：正面、左前角、右側、車尾（不同速度、種類）
   for(const[a,b,h,vn,k]of[[f+.05,0,.55,8,'car'],[f,-hw+.2,.6,12,'rail'],[0.4,hw+.05,.6,5,'car'],[-dm.rear-.05,.3,.5,3,'deer'],[f+.05,.25,.5,10,'car']]){const[x,y,z]=P(a,b,h);
    E('v21dNR')(()=>E('v21dDent')(x,y,z,vn,k));E('dmgPLamps')(x,y,z,vn,k);}
   // 玩家刮痕（高畫質＝貼花，標準＝頂點）
   E('dmgScr')('rail',hw,0,0,1,-1.2,1.0,.6,.085,1,0,.9);E('dmgScr')('car',-hw,0,0,1,-.4,1.6,.6,.12,-1,0,.7);E('dmgPFlush')(true);
   // 被撞的車：車尾、左後角、側面
   const tp=E('posAt')(T.s,T.d),th=tp.h,tfx=Math.sin(th),tfz=Math.cos(th),tlx=tfz,tlz=-tfx,td=T.obj.userData.dims;
   const S=E('dmgTrPush()');try{for(const[a,b,h,vn]of[[-td.rear-.05,0,.55,9],[-td.rear,td.wid/2-.2,.6,6],[0.2,-td.wid/2-.05,.6,4]]){E('dmgNpcHit')(T.obj,tp.x+tfx*a+tlx*b,c.y+h,tp.z+tfz*a+tlz*b,vn,'car');}}finally{E('dmgTrPop')(S);}
   const V21D=E('V21D'),DMG=E('DMG');const o={fast:H.fast-f0,slow:H.slow-s0};
   o.player=(V21D.parts||[]).map(p=>p.kind+'|'+JSON.stringify(geoH(p.o.geometry)));
   o.pDec=JSON.stringify(decH(DMG.p&&DMG.p.dec));
   const rec=DMG.npc.get(T.obj);o.npc=rec?rec.parts.map(p=>p.kind+'|'+JSON.stringify(geoH(p.o.geometry))):null;o.nDec=JSON.stringify(decH(rec&&rec.dec));
   o.changed=(V21D.parts||[]).filter(p=>hash(p.o.geometry.attributes.position.array)!==hash(p.g0.attributes.position.array)).length+(rec?rec.parts.filter(p=>hash(p.o.geometry.attributes.position.array)!==hash(p.g0.attributes.position.array)).length:0);
   o.br=JSON.stringify([DMG.p&&DMG.p.br,rec&&rec.br]);o.scan=H.scan;out[off?'orig':'fast']=o;}
  E('HITCH').off=false;D.startLevel(idx('free'));return out;})();}

// snd：撞擊音效（n5Snd 重撞／中撞／輕撞／雪／軟），用備好的節點（改後）和當下才建的節點（原本）各跑一次：
//   ① 記下全部 Web Audio 呼叫（節點種類、參數預設值、type／buffer／value 設定、排程、連線、start／stop，Math.random 固定）要完全一樣；
//   ② 在 OfflineAudioContext 錄音，只有雜訊的情況（輕撞、雪、軟）每個取樣點要一樣。有振盪器的情況 Chrome 離線錄音本身兩次就不一樣（原本對原本也不同），只比①。
function sndRun(){const E=window.__ev,D=window.__dojo;
 return (async()=>{const A=E('audio'),N5=E('N5'),H=E('HITCH'),HS=E('HSND');D.manual=true;if(!A.buf)return{err:'no buf'};
  const seed=()=>{let s=12345;Math.random=function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};
  const ctx0=A.ctx,sg0=N5.sg,on0=A.on,mr=Math.random,out={};
  // 呼叫紀錄
  let T=null;const ids=new Map(),pown=new Map();
  const id=n=>{if(n==null)return null;if(n===A.buf)return'BUF';if(n instanceof AudioDestinationNode)return'DEST';if(!(n instanceof AudioNode||n instanceof AudioParam))return String(n);
   if(n instanceof AudioParam)return pown.get(n)||'P?';let i=ids.get(n);if(i==null){i='N'+ids.size;ids.set(n,i);const ps=[];for(const k of['gain','frequency','Q','detune','playbackRate','loopStart']){const q=n[k];if(q instanceof AudioParam){pown.set(q,i+'.'+k);ps.push(k+'='+q.value);}}
    T&&T.push(['new',i,n.constructor.name,ps.join(','),n.type||'',n.channelCount]);}return i;};
  const W=[];const wrapM=(P,m)=>{const f=P[m];P[m]=function(...a){if(T)T.push([m,id(this),...a.map(x=>typeof x==='number'?x:id(x))]);return f.apply(this,a);};W.push(()=>{P[m]=f;});};
  const wrapS=(P,k)=>{const d=Object.getOwnPropertyDescriptor(P,k);Object.defineProperty(P,k,{configurable:true,get:d.get,set(v){if(T)T.push(['set',id(this),k,typeof v==='number'||typeof v==='string'?v:id(v)]);d.set.call(this,v);}});W.push(()=>Object.defineProperty(P,k,d));};
  wrapM(AudioNode.prototype,'connect');wrapM(AudioNode.prototype,'disconnect');wrapM(AudioScheduledSourceNode.prototype,'start');wrapM(AudioScheduledSourceNode.prototype,'stop');wrapM(AudioBufferSourceNode.prototype,'start');
  for(const m of['setValueAtTime','exponentialRampToValueAtTime','linearRampToValueAtTime','setTargetAtTime','cancelScheduledValues'])wrapM(AudioParam.prototype,m);
  wrapS(AudioParam.prototype,'value');wrapS(BiquadFilterNode.prototype,'type');wrapS(OscillatorNode.prototype,'type');wrapS(AudioBufferSourceNode.prototype,'buffer');wrapS(AudioBufferSourceNode.prototype,'loop');
  const rec=async(off,args)=>{const ctx=new OfflineAudioContext(1,Math.round(44100*1.6),44100);A.ctx=ctx;A.on=true;N5.sg=null;H.off=off;const t0=HS.take;
   if(!off)E('hsndFill')(200);ids.clear();T=[];seed();try{E('n5Snd')(...args);}finally{Math.random=mr;A.ctx=ctx0;A.on=on0;N5.sg=sg0;H.off=false;}const tr=JSON.stringify(T);T=null;
   const take=HS.take-t0;const b=await ctx.startRendering();return{d:b.getChannelData(0),take,tr};};   /* 排好就把 audio.ctx 換回來（錄音時遊戲每幀的 updateAudio 不能排進這個 context） */
  const L=[[3,'car',45],[2,'rail',25],[2,'static',20],[1,'static',12],[2,'snow',20],[3,'soft',30]],noTone=k=>k[0]===1||k[1]==='snow'||k[1]==='soft';
  try{for(const args of L)await rec(true,args);   // 第一次錄音和之後不一樣（瀏覽器第一次建波表等），先丟掉一輪
   for(const args of L){const a=await rec(true,args),b=await rec(false,args);let diff=0,peak=0;
    for(let i=0;i<a.d.length;i++){if(a.d[i]!==b.d[i])diff++;peak=Math.max(peak,Math.abs(a.d[i]));}
    out[args.join('_')]={trace:a.tr===b.tr,calls:JSON.parse(a.tr).length,diff,peak:+peak.toFixed(4),pcm:noTone(args),take:b.take,takeOff:a.take,ex:a.tr===b.tr?undefined:[a.tr.slice(0,200),b.tr.slice(0,200)]};}}
  finally{for(const u of W)u();A.ctx=ctx0;N5.sg=sg0;A.on=on0;H.off=false;Math.random=mr;}return out;})();}
// en：英文頁撞擊（追撞停著的車）：撞擊幀＋之後的微任務（MutationObserver 的 i18n 翻譯）時間、i18n 花多少；撞擊後的教練提示、結果卡片沒有中文
(async()=>{
 try{
  if(PART.includes('eq')){const {br,pg,errs}=await open();
   try{for(const HQ of['off','on','ultra']){const r=await pg.evaluate(eqRun,HQ);const a=r.orig,b=r.fast;
    const diff=[];for(const k of['player','npc'])(a[k]||[]).forEach((v,i)=>{if(!b[k]||v!==b[k][i])diff.push(k+i+':'+v.slice(0,60)+' vs '+String(b[k]&&b[k][i]).slice(0,60));});
    for(const k of['pDec','nDec','br'])if(a[k]!==b[k])diff.push(k);
    ok(HQ+' eq-identical',diff.length===0&&a.player.length>0&&a.npc&&a.npc.length>0,{diff:diff.slice(0,4),nP:a.player.length,nN:a.npc&&a.npc.length,pDec:b.pDec.slice(0,80)});
    ok(HQ+' eq-fastpath',b.fast>0&&b.slow===0&&a.fast===0&&b.changed>=2,{orig:[a.fast,a.slow],fast:[b.fast,b.slow],changed:b.changed,scan:b.scan});}
    ok('eq page-errors',errs.length===0,errs.slice(0,3));}finally{await br.close();}}

  if(PART.includes('snd')){const {br,pg,errs}=await open();
   try{await pg.evaluate(()=>{const D=window.__dojo;D.startLevel(D.LEVELS.findIndex(l=>l.key==='free'));});await pg.waitForTimeout(500);
    const r=await pg.evaluate(sndRun);const bad=Object.entries(r).filter(([k,v])=>!v||!v.trace||v.calls<10||!(v.peak>0)||(v.pcm&&v.diff!==0));
    ok('snd identical',!r.err&&bad.length===0&&Object.keys(r).length===6,r);
    ok('snd pooled',!r.err&&r['3_car_45']&&r['3_car_45'].take>=40&&r['3_car_45'].takeOff===0,r['3_car_45']);
    ok('snd page-errors',errs.length===0,errs.slice(0,3));}finally{await br.close();}}
  if(PART.includes('en')){process.env.LOC='en-US';const {br,pg,errs}=await open();delete process.env.LOC;
   try{await pg.evaluate(()=>{window.__ev('hqSetLevel')('on');const st=window.__ev('settings');st.tod='day';st.weather='clear';window.__ev('setTimeOfDay')('day');window.__dojo.manual=true;window.__dojo.camHook=null;});
    await pg.evaluate(()=>{window.__POSTN=110;});await pg.evaluate(install);
    await pg.evaluate(()=>{const H=window.__H,E=window.__ev,el=E('coachEl');H.coach=[];new MutationObserver(()=>{const t=el.textContent;if(!el.hidden&&t&&H.coach[H.coach.length-1]!==t)H.coach.push(t);}).observe(el,{subtree:true,childList:true,characterData:true,attributes:true});});
    const r=await pg.evaluate(scenario,'parked');const F=r.frames,ci=r.crash;
    const pre=F.slice(Math.max(0,ci-40),Math.max(0,ci-1)).map(f=>f.totM||f.tot).sort((a,b)=>a-b),med=pre.length?pre[pre.length>>1]:0;
    const win=F.slice(ci,ci+11),cr=F[ci]||{},i18n=win.reduce((s,f)=>s+(f.i18nDom||0)+(f.i18nTxt||0)+(f.i18nEl||0),0),micro=Math.max(...win.map(f=>f.micro||0));
    const txt=await pg.evaluate(()=>{const H=window.__H,r=document.getElementById('result');return{lang:document.documentElement.lang,state:window.__dojo.state(),coach:H.coach.slice(-6),result:r&&!r.hidden?r.innerText:''};});
    const han=t=>{let x=t;for(const w of OKW)x=x.split(w).join('');return /[㐀-鿿]/.test(x);};
    const info={lang:txt.lang,med:+med.toFixed(1),crash:+((cr.totM||cr.tot||0)).toFixed(1),micro:+micro.toFixed(2),i18n:+i18n.toFixed(2),comp:win.reduce((s,f)=>s+(f.gl_compile||0),0)};
    ok('en crashed',ci>0&&txt.lang==='en',{ci,lang:txt.lang});
    info.cpu=+((cr.totM||cr.tot||0)-(cr.render||0)).toFixed(1);ok('en crash-frame-budget',ci>0&&info.comp===0&&info.cpu<=Math.min(35,Math.max(7*med,15))&&micro<=3&&i18n<=3,info);
    ok('en coach-english',txt.coach.length>0&&!txt.coach.some(han),txt.coach);
    ok('en result-english',txt.state==='result'&&txt.result.length>20&&!han(txt.result),{state:txt.state,result:txt.result.slice(0,160)});
    ok('en page-errors',errs.length===0,errs.slice(0,3));}finally{await br.close();}}
  if(PART.includes('tun')){const {installTun,tunRun}=require('../hitch/tunprobe');
   for(const HQ of (process.env.TUNHQ||'off,ultra').split(',')){const {br,pg,errs}=await open();
    try{await pg.evaluate(HQ=>{window.__ev('hqSetLevel')(HQ);const st=window.__ev('settings');st.tod='day';st.weather='clear';window.__ev('setTimeOfDay')('day');window.__dojo.manual=true;window.__dojo.camHook=null;},HQ);
     await pg.evaluate(install);await pg.evaluate(installTun);
     const r=await pg.evaluate(tunRun,['gifu',40,60,80]);const F=r.frames,T=r.info.T||{};
     const cpu=f=>(f.tot||0)-(f.render||0),cs=F.map(cpu).sort((a,b)=>a-b),med=cs[cs.length>>1]||0,mx=F.reduce((m,f)=>cpu(f)>cpu(m)?f:m,{tot:0});
     const sum=k=>F.reduce((a,f)=>a+(f[k]||0),0),fl=F.filter(f=>f.ad>0&&f.cs>T.s1-20),tn=F.length?F[F.length-1].tn-F[0].tn:0;
     const st=await pg.evaluate(()=>{const t=window.__dojo.tun;return{dom:!!document.getElementById('v19adapt'),warmObj:t?t.TUN.warmObj:null,warmN:t?t.TUN.warmN:null,bermSkip:t?t.TUN.bermSkip:null,truck:window.__ev('GT.truck?GT.truck.kind:null')};});
     const info={frames:F.length,state:r.info.state,imp:r.info.imp,comp:sum('gl_compile'),link:sum('gl_link'),stat:+sum('n5stat').toFixed(1),cpuMed:+med.toFixed(1),cpuMax:+cpu(mx).toFixed(1),at:mx.cs!=null?+(mx.cs-T.s1).toFixed(1):null,flash:fl.length,drawn:tn,newProg:r.info.newProg.length,owner:(r.info.progOwner||[]).slice(0,3),...st};
     ok(HQ+' tun drove-through',F.length>150&&r.info.state==='run'&&!r.info.imp&&st.truck==='plow',info);
     ok(HQ+' tun no-shader-compile',F.length>150&&info.comp===0&&info.link===0,info);
     ok(HQ+' tun no-collider-rescan',F.length>150&&info.stat===0&&st.bermSkip>=1&&st.warmObj>=1,info);
     ok(HQ+' tun frame-budget',F.length>150&&info.cpuMax<=Math.min(35,Math.max(7*med,20)),info);
     ok(HQ+' tun webgl-flash',fl.length>=8&&!st.dom&&tn>=fl.length*.8&&st.warmN!=null,info);
     ok(HQ+' tun page-errors',errs.length===0,errs.slice(0,3));}finally{await br.close();}}}
  if(PART.includes('crash'))for(const HQ of HQS){const {br,pg,errs,loadMs}=await open();
   try{await pg.evaluate(HQ=>{window.__ev('hqSetLevel')(HQ);const st=window.__ev('settings');st.tod='day';st.weather='clear';window.__ev('setTimeOfDay')('day');window.__dojo.manual=true;window.__dojo.camHook=null;},HQ);
    await pg.evaluate(()=>{window.__POSTN=12;});await pg.evaluate(install);
    for(const S of['parked','rail']){const r=await pg.evaluate(scenario,S);const F=r.frames,ci=r.crash;
     const pre=F.slice(Math.max(0,ci-40),Math.max(0,ci-1)).map(f=>f.tot).sort((a,b)=>a-b),med=pre.length?pre[pre.length>>1]:0;
     const cr=F[ci]||{},win=F.slice(ci,ci+11),comp=win.reduce((s,f)=>s+(f.gl_compile||0),0),link=win.reduce((s,f)=>s+(f.gl_link||0),0);
     const info={med:+med.toFixed(1),crash:+(cr.tot||0).toFixed(1),ratio:+((cr.tot||0)/Math.max(med,.1)).toFixed(1),next10:+Math.max(...F.slice(ci+1,ci+11).map(f=>f.tot)).toFixed(1),dmg:+(cr.dmg||0).toFixed(1),render:+(cr.render||0).toFixed(1),comp,link,newProg:r.info.newProg.length,lvl:r.info.lvl,warmMs:r.info.warmMs&&+r.info.warmMs.toFixed(0),loadMs};
     ok(HQ+' '+S+' crashed',ci>0,{ci,state:r.info.state});
     ok(HQ+' '+S+' no-shader-compile',ci>0&&comp===0&&link===0,info);
     info.cpu=+((cr.tot||0)-(cr.render||0)).toFixed(1);   /* 繪製（軟體 GPU 在同一台機器上搶 CPU，一幀可差 10 ms 以上）另外看；shader 編譯由上面那項把關 */
     ok(HQ+' '+S+' crash-frame-budget',ci>0&&info.cpu<=Math.min(35,Math.max(7*med,15)),info);
     ok(HQ+' '+S+' damage-budget',ci>0&&(cr.dmg||0)<=24,info);}
    const H=await pg.evaluate(()=>window.__ev('HITCH'));ok(HQ+' warm-objs',H.warmN>=(HQ==='off'?1:3)&&H.slow===0,H);
    ok(HQ+' page-errors',errs.length===0,errs.slice(0,3));}finally{await br.close();}}
 }finally{const f=res.filter(x=>!x[1]);console.log('SUMMARY',res.length-f.length+'/'+res.length,f.length?'FAIL '+f.map(x=>x[0]).join(', '):'ALL PASS');}})();
