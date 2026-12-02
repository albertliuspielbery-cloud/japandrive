// [1.3-HITCH] 撞車瞬間不頓：① 凹痕／貼花／燈罩的快速版本和原本逐點結果完全相同 ② 撞擊那一幀 CPU 時間在預算內 ③ 第一次撞擊不再編譯 shader
// 用法（先 node tools/gen_pages.js && python3 app/mkapp.py）：flock /home/claude/wk/chromium.lock node tools/suites/thitch13.js
//   PART=eq,crash（預設都跑）；HQS=on,ultra（crash 用；eq 另外跑 off,on,ultra）；APP_HTML 指到 main 的打包＝改前（判定會 FAIL，只看數字）
// eq：同一個關卡、同樣的撞擊點，HITCH.off＝true（原本的函式）和 false（快速版本）各跑一次，比對玩家車／被撞的車所有零件的頂點、法線、顏色、
//     貼花（位置、法線、uv、淡出、繪製範圍）是不是每個位元都一樣。
// crash：每種畫質開一個新頁面（第一次撞擊才算數），走簡報頁 → 開始，manual 模式每幀跑物理＋原本的 frame（含繪製），
//     追撞停著的車、撞護欄各一次：撞擊那一幀與之後 10 幀 WebGL compileShader 次數＝0；撞擊那一幀 CPU ≤ 預算（平常幀中位數 ×7（至少 15 ms）且 ≤ 40 ms；其中損壞 ≤ 20 ms；桌機無頭、215×466）。
//     改前（main）：第一次追撞 41–44 ms（約 8 倍）、損壞 25–26 ms、編譯 1 個 shader；改後約 31–36 ms、損壞 14–17 ms、不編譯。
if(!process.env.VW){process.env.VW='215';process.env.VH='466';}   // 小視窗：軟體繪圖的執行緒少搶一點 CPU，量 JS 時間比較穩
const {open,install,scenario}=require('../hitch/probe');
const PART=(process.env.PART||'eq,crash').split(',');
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
(async()=>{
 try{
  if(PART.includes('eq')){const {br,pg,errs}=await open();
   try{for(const HQ of['off','on','ultra']){const r=await pg.evaluate(eqRun,HQ);const a=r.orig,b=r.fast;
    const diff=[];for(const k of['player','npc'])(a[k]||[]).forEach((v,i)=>{if(!b[k]||v!==b[k][i])diff.push(k+i+':'+v.slice(0,60)+' vs '+String(b[k]&&b[k][i]).slice(0,60));});
    for(const k of['pDec','nDec','br'])if(a[k]!==b[k])diff.push(k);
    ok(HQ+' eq-identical',diff.length===0&&a.player.length>0&&a.npc&&a.npc.length>0,{diff:diff.slice(0,4),nP:a.player.length,nN:a.npc&&a.npc.length,pDec:b.pDec.slice(0,80)});
    ok(HQ+' eq-fastpath',b.fast>0&&b.slow===0&&a.fast===0&&b.changed>=2,{orig:[a.fast,a.slow],fast:[b.fast,b.slow],changed:b.changed,scan:b.scan});}
    ok('eq page-errors',errs.length===0,errs.slice(0,3));}finally{await br.close();}}
  if(PART.includes('crash'))for(const HQ of HQS){const {br,pg,errs,loadMs}=await open();
   try{await pg.evaluate(HQ=>{window.__ev('hqSetLevel')(HQ);const st=window.__ev('settings');st.tod='day';st.weather='clear';window.__ev('setTimeOfDay')('day');window.__dojo.manual=true;window.__dojo.camHook=null;},HQ);
    await pg.evaluate(()=>{window.__POSTN=12;});await pg.evaluate(install);
    for(const S of['parked','rail']){const r=await pg.evaluate(scenario,S);const F=r.frames,ci=r.crash;
     const pre=F.slice(Math.max(0,ci-40),Math.max(0,ci-1)).map(f=>f.tot).sort((a,b)=>a-b),med=pre.length?pre[pre.length>>1]:0;
     const cr=F[ci]||{},win=F.slice(ci,ci+11),comp=win.reduce((s,f)=>s+(f.gl_compile||0),0),link=win.reduce((s,f)=>s+(f.gl_link||0),0);
     const info={med:+med.toFixed(1),crash:+(cr.tot||0).toFixed(1),ratio:+((cr.tot||0)/Math.max(med,.1)).toFixed(1),next10:+Math.max(...F.slice(ci+1,ci+11).map(f=>f.tot)).toFixed(1),dmg:+(cr.dmg||0).toFixed(1),render:+(cr.render||0).toFixed(1),comp,link,newProg:r.info.newProg.length,lvl:r.info.lvl,warmMs:r.info.warmMs&&+r.info.warmMs.toFixed(0),loadMs};
     ok(HQ+' '+S+' crashed',ci>0,{ci,state:r.info.state});
     ok(HQ+' '+S+' no-shader-compile',ci>0&&comp===0&&link===0,info);
     ok(HQ+' '+S+' crash-frame-budget',ci>0&&cr.tot<=Math.min(40,Math.max(7*med,15)),info);
     ok(HQ+' '+S+' damage-budget',ci>0&&(cr.dmg||0)<=20,info);}
    const H=await pg.evaluate(()=>window.__ev('HITCH'));ok(HQ+' warm-objs',H.warmN>=(HQ==='off'?1:3)&&H.slow===0,H);
    ok(HQ+' page-errors',errs.length===0,errs.slice(0,3));}finally{await br.close();}}
 }finally{const f=res.filter(x=>!x[1]);console.log('SUMMARY',res.length-f.length+'/'+res.length,f.length?'FAIL '+f.map(x=>x[0]).join(', '):'ALL PASS');}})();
