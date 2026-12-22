// [1.3-SMOKE] 撞車後白煙：持續時間、最大不透明度、擋不擋畫面中央、鏡頭與車之間的煙、連撞上限、重來／換關／重播／重練／放回車道清除
// 用法（先 node tools/gen_pages.js && python3 app/mkapp.py）：flock /home/claude/wk/chromium.lock node tools/suites/tsmoke13.js
//   HQS=off,on,ultra（預設三種）；APP_HTML 指到改前的打包＝量改前（改前沒有 SMK，判定會 FAIL，只看數字）；JSON=<檔案> 另存數字
// 量法：用 n5Fx 在車頭前方直接觸發「輕撞」（15 km/h）、「重撞」（40 km/h），每 1/60 秒走一幀（物理＋車子畫面＋鏡頭），
//   列出看得到的煙粒子（改前：N5.stm 的 PointsMaterial；改後：SMK 每顆自己的透明度），
//   用和 shader 相同的公式（點大小＝size×(畫面高/2)/深度、貼圖 flakeTex 的徑向透明度）在 8 px 格子上疊出遮蓋率：
//   中央區（寬 25–75%、高 25–60%）平均遮蓋、遮蓋 >15% 的格子比例；鏡頭與車之間（比車中心近 1 m 以上）的粒子數。
const {open}=require('../hq/lib');const fs=require('fs');
const HQS=(process.env.HQS||'off,on,ultra').split(',');
const res=[];const ok=(id,cond,info)=>{res.push([id,!!cond]);console.log((cond?'PASS':'FAIL').padEnd(5),id.padEnd(34),info==null?'':JSON.stringify(info).slice(0,500));};
const SET=JSON.stringify({agreed:'2026-10-21.1',region:'tw',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:'off',car:'yaris',tod:'day',weather:'clear'});
(async()=>{const {br,pg,errs}=await open(430,932,1,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
 const ALL={};
 try{
 for(const HQ of HQS){
  const r=await pg.evaluate(async(HQ)=>{const D=window.__dojo,E=window.__ev,THREE=window.THREE,o={};
   E('hqSetLevel')(HQ);const st=E('settings');st.tod='day';st.weather='clear';E('setTimeOfDay')('day');D.manual=true;D.camHook=null;st.ghost='off';
   o.lvl=E('hqLevel()');o.hasSMK=E("typeof SMK!=='undefined'");
   const idx=k=>D.LEVELS.findIndex(l=>l.key===k),c=()=>D.sim,N5=E('N5'),cam=E('camera'),ucv=E('updateCarVisual'),ucam=E('updateCamera');
   const start=k=>{D.startLevel(idx(k));D.runFrame(1/60,{thr:0,brk:1,steer:0});for(const t of D.TR.cars){t.active=false;t.obj.visible=false;t.wait=1e9;}};
   const step=inp=>{D.runFrame(1/60,inp);ucv(1/60,performance.now());ucam(1/60,D.state()!=='run');cam.updateMatrixWorld();cam.matrixWorldInverse.copy(cam.matrixWorld).invert();};
   // 看得到的煙粒子：{x,y,z,a（有效不透明度）,sz（點大小，世界單位）}
   const parts=()=>{const out=[];const S=N5.stm;
    if(S&&S.o.visible)for(let i=0;i<S.N;i++)if(S.L[i]>0&&S.P[i*3+1]>-900)out.push({x:S.P[i*3],y:S.P[i*3+1],z:S.P[i*3+2],a:S.o.material.opacity,sz:S.o.material.size});
    const K=o.hasSMK?E('SMK'):null;if(K&&K.pts&&K.pts.visible)for(const p of K.list)if(p.ea>0)out.push({x:p.x,y:p.y,z:p.z,a:p.ea,sz:p.es});return out;};
   const VW=E('VIEW'),W=innerWidth,H=innerHeight,G=8,GW=Math.ceil(W/G),GH=Math.ceil(H/G),V=new THREE.Vector3();
   const tex=d=>d<.5?1-.8*d:Math.max(0,1.2*(1-d));   // flakeTex：中心 1、半徑一半 0.6、邊緣 0
   const measure=()=>{const P=parts(),T=new Float32Array(GW*GH).fill(1);let between=0,maxA=0;
    V.set(c().x,c().y+.6,c().z).applyMatrix4(cam.matrixWorldInverse);const dc=-V.z;
    for(const p of P){maxA=Math.max(maxA,p.a);V.set(p.x,p.y,p.z).applyMatrix4(cam.matrixWorldInverse);const dep=-V.z;if(dep<=.1)continue;
     V.set(p.x,p.y,p.z).project(cam);if(Math.abs(V.x)>1.2||Math.abs(V.y)>1.2)continue;
     if(!VW.cockpit&&dep<dc-1&&p.a>.01)between++;
     const sx=(V.x+1)/2*W,sy=(1-V.y)/2*H,rad=p.sz*(H/2)/dep/2;if(rad<.5)continue;
     for(let gy=Math.max(0,Math.floor((sy-rad)/G));gy<=Math.min(GH-1,Math.floor((sy+rad)/G));gy++)for(let gx=Math.max(0,Math.floor((sx-rad)/G));gx<=Math.min(GW-1,Math.floor((sx+rad)/G));gx++){
      const d=Math.hypot((gx+.5)*G-sx,(gy+.5)*G-sy)/rad;if(d>=1)continue;T[gy*GW+gx]*=1-p.a*tex(d);}}
    let sum=0,n=0,cov=0,mx=0;for(let gy=Math.floor(GH*.25);gy<Math.floor(GH*.6);gy++)for(let gx=Math.floor(GW*.25);gx<Math.floor(GW*.75);gx++){const v=1-T[gy*GW+gx];sum+=v;n++;if(v>.15)cov++;if(v>mx)mx=v;}
    return{n:P.length,maxA,mean:sum/n,cov:cov/n,mx,between};};
   const hitAt=vn=>{const C=c(),fx=Math.sin(C.psi),fz=Math.cos(C.psi),f=D.car().userData.dims.front||2;E('n5Fx')(vn,'car',C.x+fx*(f+.1),C.y+.5,C.z+fz*(f+.1));};
   const HOLD={thr:0,brk:1,steer:0},CRUISE=()=>({thr:c().speed*3.6<20?.35:0,brk:0,steer:0});
   // 一段：撞一下後跑 sec 秒，每幀量；hits＝額外撞擊的時間點（連撞）
   const trace=(vn,sec,inp,hits)=>{const R={dur:0,maxA:0,mean:0,cov:0,mx:0,between:0,peakN:0,emitT:0,at:{}},T0=D.stats().t;let k=0,cmean=0,cn=0;hitAt(vn);
    for(let t=0;t<sec;t+=1/60){if(hits)for(const h of hits)if(Math.abs(t-h)<1/120)hitAt(vn);step(typeof inp==='function'?inp():inp);k++;const m=measure(),tt=+(D.stats().t-T0).toFixed(3);
     if(N5.stmT>0)R.emitT=tt;if(m.n&&m.maxA>.005)R.dur=tt;R.maxA=Math.max(R.maxA,m.maxA);R.mx=Math.max(R.mx,m.mx);R.cov=Math.max(R.cov,m.cov);R.between=Math.max(R.between,m.between);R.peakN=Math.max(R.peakN,m.n);
     if(tt<=3){cmean+=m.mean;cn++;}R.mean=Math.max(R.mean,m.mean);for(const s of[.5,1.5,3,5])if(Math.abs(tt-s)<1/120)R.at[s]={n:m.n,maxA:+m.maxA.toFixed(3),mean:+m.mean.toFixed(4),between:m.between};}
    R.mean3=+(cmean/Math.max(1,cn)).toFixed(4);for(const k2 of['maxA','mean','cov','mx'])R[k2]=+R[k2].toFixed(4);return R;};
   for(const ck of[false,true]){const V0=ck?'ck':'chase';E('visSetView')(ck);o[V0]={};
    start('free');step(HOLD);o[V0].light=trace(15/3.6,9,HOLD);
    start('free');step(HOLD);o[V0].heavy=trace(40/3.6,11,HOLD);
    start('free');D.sim.u=D.sim.speed=20/3.6;for(let i=0;i<30;i++)step(CRUISE());o[V0].lightDrive=trace(15/3.6,9,CRUISE);
    start('free');D.sim.u=D.sim.speed=20/3.6;for(let i=0;i<30;i++)step(CRUISE());o[V0].heavyDrive=trace(40/3.6,11,CRUISE);
    // 連撞：每 0.4 秒輕撞一下，持續 8 秒（貼著別台車磨）
    start('free');step(HOLD);o[V0].repeat=trace(15/3.6,14,HOLD,Array.from({length:20},(_,i)=>+(0.4*(i+1)).toFixed(2)));}
   E('visSetView')(false);
   // 清除：撞後 0.5 秒做各種動作，下一幀還看得到幾顆煙
   const clr=o.clear={};const smoke=()=>{const P=parts();return{n:P.length,stmT:+N5.stmT.toFixed(2)};};
   const pre=()=>{start('free');for(let i=0;i<120;i++)step(CRUISE());hitAt(40/3.6);for(let i=0;i<30;i++)step(HOLD);return smoke().n;};
   clr.retry={pre:pre()};D.startLevel(idx('free'));step(HOLD);Object.assign(clr.retry,smoke());
   clr.level={pre:pre()};D.startLevel(idx('start'));step(HOLD);Object.assign(clr.level,smoke());
   clr.practice={pre:pre()};E('restoreSnap')(E('snapshot')(),true);step(HOLD);Object.assign(clr.practice,smoke());
   clr.toRoad={pre:pre()};E('crToRoad')();step(HOLD);Object.assign(clr.toRoad,smoke());
   clr.respawn={pre:pre()};E('endlessRespawn')(D.L()._st);step(HOLD);Object.assign(clr.respawn,smoke());
   clr.replay={pre:pre()};const rok=D.gameRepOpen('result');for(let i=0;i<20;i++){ucv(1/60,performance.now());ucam(1/60,true);}Object.assign(clr.replay,smoke(),{opened:rok,state:D.state()});if(D.GR.on)D.gameRepClose();
   clr.menu={pre:pre()};E('openMenu')();ucv(1/60,performance.now());Object.assign(clr.menu,smoke());
   // 暫停：煙停住不跑時間，繼續後照樣結束（不會卡住）
   clr.pause={pre:pre()};E('pause')();const p1=smoke();E('resume')();let tt=0;while(parts().length&&tt<12){step(HOLD);tt+=1/60;}clr.pause.paused=p1.n;clr.pause.endAfter=+tt.toFixed(2);
   // 真的撞：自由練習停著的車，時速 15（輕）／45（重）；撞了就結算（結果頁），煙在結果頁要照樣淡出結束
   const real=kmh=>{start('free');const T=D.TR.cars[1];T.s=318;T.d=1.5;T.v=0;T.active=true;T.obj.visible=true;T.wait=0;E('placeSim')(300,1.5,0,kmh/3.6);
    let hitT=null,mx=0,last=0;const c0=N5.cnt.slice();let tier=0,ep0=o.hasSMK?E('SMK').cnt.ep:0;for(let t=0;t<12;t+=1/60){T.v=0;T.vBase=0;const inp=hitT==null?{thr:.3,brk:0,steer:0}:HOLD;step(inp);if(E('TR').on)E('trafficVisual')(1/60);
     const n=parts().length;for(let q=1;q<4;q++)if(N5.cnt[q]>c0[q])tier=Math.max(tier,q);if(hitT==null&&tier)hitT=D.stats().t;if(n){mx=Math.max(mx,n);last=D.stats().t;};}
    return{ep:o.hasSMK?E('SMK').cnt.ep-ep0:null,hit:hitT!=null,tier,peakN:mx,dur:hitT==null?0:+(last-hitT).toFixed(2),state:D.state()};};
   o.real={light:real(15),heavy:real(45)};
   o.perf={pts:o.hasSMK&&E('SMK').pts?1:0};
   o.errlog=window.__errlog.buf.filter(e=>/smoke|n5/.test(e.where)).map(e=>e.where+': '+e.msg);
   start('free');return o;},HQ);
  ALL[HQ]=r;const t=HQ+' ';
  console.log(t,'lvl',r.lvl,'SMK',r.hasSMK);
  for(const v of['chase','ck'])for(const k of['light','heavy','lightDrive','heavyDrive','repeat']){const x=r[v][k];console.log(t,v.padEnd(5),k.padEnd(10),JSON.stringify({dur:x.dur,emit:x.emitT,maxA:x.maxA,peakN:x.peakN,mean3:x.mean3,meanMax:x.mean,cov15:x.cov,between:x.between,at:x.at}));}
  console.log(t,'clear',JSON.stringify(r.clear));console.log(t,'real',JSON.stringify(r.real));
  if(r.lvl<1){ok(t+'std-no-smoke',['chase','ck'].every(v=>['light','heavy','lightDrive','heavyDrive','repeat'].every(k=>r[v][k].peakN===0)),r.chase.heavy);}
  else{
   const L=r.chase.light,Hv=r.chase.heavy;
   ok(t+'light-duration',L.dur>=1.2&&L.dur<=1.6,{dur:L.dur,emit:L.emitT});
   ok(t+'heavy-duration',Hv.dur>=2.6&&Hv.dur<=3.1,{dur:Hv.dur,emit:Hv.emitT});
   ok(t+'drive-duration',r.chase.lightDrive.dur<=1.6&&r.chase.heavyDrive.dur<=3.1,{l:r.chase.lightDrive.dur,h:r.chase.heavyDrive.dur});
   ok(t+'fade-out',L.at[1.5]&&L.at[1.5].maxA<=.02&&Hv.at[3]&&Hv.at[3].maxA<=.02&&Hv.at[5].n===0,{l:L.at,h:Hv.at});
   ok(t+'max-opacity',Hv.maxA<=.17&&r.ck.heavy.maxA<=.09,{chase:Hv.maxA,ck:r.ck.heavy.maxA});
   ok(t+'chase-between-cam',['light','heavy','lightDrive','heavyDrive'].every(k=>r.chase[k].between===0),['light','heavy','lightDrive','heavyDrive'].map(k=>r.chase[k].between));
   // 第二輪整合：mx 是整段最濃的單一 8 px 格子，粒子位置亂數，同一份程式重跑在 0.23～0.31 之間（極高畫質偶爾超過 0.3）；主要判定是 cov（>15% 的格子比例 ≤2%），mx 門檻放寬到 0.35
   ok(t+'chase-center',['heavy','heavyDrive'].every(k=>r.chase[k].mx<=.35&&r.chase[k].cov<=.02),['heavy','heavyDrive'].map(k=>[r.chase[k].mx,r.chase[k].cov]));
   ok(t+'cockpit-center',['heavy','heavyDrive'].every(k=>r.ck[k].mx<=.1&&r.ck[k].cov<=.02),['heavy','heavyDrive'].map(k=>[r.ck[k].mx,r.ck[k].cov]));
   ok(t+'cockpit-fewer',r.ck.heavy.peakN<r.chase.heavy.peakN,{ck:r.ck.heavy.peakN,chase:r.chase.heavy.peakN});
   ok(t+'repeat-capped',r.chase.repeat.emitT<=3.1&&r.ck.repeat.emitT<=3.1,{chase:[r.chase.repeat.emitT,r.chase.repeat.dur],ck:[r.ck.repeat.emitT,r.ck.repeat.dur]});
   ok(t+'real-crash-smoke',r.real.light.hit&&r.real.heavy.hit&&r.real.heavy.peakN>0&&r.real.heavy.dur<=3.2&&r.real.light.dur<=1.7,r.real);
   const C=r.clear;ok(t+'clear-all',Object.entries(C).filter(([k])=>k!=='pause').every(([k,v])=>v.pre>0&&v.n===0),C);
   ok(t+'pause-ends',C.pause.pre>0&&C.pause.paused>0&&C.pause.endAfter<3.2,C.pause);
  }
  ok(t+'no-errors',r.errlog.length===0,r.errlog);
 }
 ok('page-errors',errs.length===0,errs.slice(0,5));
 if(process.env.JSON)fs.writeFileSync(process.env.JSON,JSON.stringify(ALL,null,1));
 }finally{const f=res.filter(x=>!x[1]);console.log('SUMMARY',res.length-f.length+'/'+res.length,f.length?'FAIL '+f.map(x=>x[0]).join(', '):'ALL PASS');await br.close();}})();
