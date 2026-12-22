// [1.7] 完成圖：每個玩法「開始（簡報頁）」「遊玩中」「講評」實際遊戲畫面，直式繁中（390×844 × DPR 2.27 ≈ 885×1916）
// 用法：flock /home/claude/wk/chromium.lock node tools/p17c/final.js <輸出資料夾> [nav,exit]
const T=require('./tlib');const fs=require('fs'),path=require('path');
const OUT=process.argv[2]||'/home/claude/out17/c';const WHICH=(process.argv[3]||'nav,exit').split(',');fs.mkdirSync(OUT,{recursive:true});
const DPR=+(process.env.DPR||2.27);
// 拍照前後記光的三個值（太陽、環境光、霧）：整批要一致。不能直接叫 visFrame——它和 renderer.render 裡的還原成對（先存基準值再乘 1.25），單獨叫會把乘過的值存成新的基準、越拍越白
const LIGHT=[];const light=pg=>pg.evaluate(()=>{const Ev=window.__ev;return[Ev('sun.intensity'),Ev('hemi.intensity'),Ev('scene.fog.density')].map(v=>+v.toFixed(6));});
const snap=async(pg,name,hideCount)=>{if(/_開始$/.test(name))await pg.waitForFunction(()=>!/準備中/.test(document.getElementById('brGo').textContent),null,{timeout:20000}).catch(()=>{});const a=await light(pg);await pg.evaluate(async h=>{const Ev=window.__ev;if(Ev('state')==='run'){Ev('updateHud')(performance.now());Ev('fkTopLayout')();Ev('fkTopLayout')();}   // 測試自己推進時主迴圈不更新 HUD（車速、路面會停在舊值）
  let s=document.getElementById('__hide');if(!s){s=document.createElement('style');s.id='__hide';document.head.appendChild(s);}s.textContent=h?'#count{display:none!important}':'';
  await new Promise(r=>{let n=0;const f=()=>{if(++n>=10)r();else requestAnimationFrame(f);};requestAnimationFrame(f);});},hideCount!==false);await pg.screenshot({path:path.join(OUT,name+'.png')});const b=await light(pg);LIGHT.push([name,a,b]);console.log('shot',name,'light before',JSON.stringify(a),'after',JSON.stringify(b));};
const lightSame=tag=>{const v=LIGHT.filter(x=>x[0].startsWith(tag)&&!/_開始$/.test(x[0])).flatMap(x=>[x[1],x[2]]);const ok=v.every(x=>x.every((q,k)=>Math.abs(q-v[0][k])<=1e-4*Math.max(1e-6,Math.abs(v[0][k]))));console.log((ok?'PASS':'FAIL')+' light identical across all in-level shots of '+tag+' ('+v.length+' readings) '+JSON.stringify(v[0]));};
(async()=>{
 if(WHICH.includes('nav')){const {pg,errs,ctx}=await T.page({hq:'on',dpr:DPR});
  // 開始：簡報頁（只有關鍵字）
  await pg.evaluate(async()=>{const Ev=window.__ev,D=window.__dojo;localStorage.setItem('jdojo.nav17lv','kw');Ev('NV').lvl='kw';const i=D.LEVELS.findIndex(l=>l.key==='jnav17');Ev('openBrief')(i);await new Promise(r=>setTimeout(r,400));
   const b=document.getElementById('nvBrief');if(b)b.scrollIntoView({block:'start'});const sh=document.querySelector('#brief .sheet');if(sh)sh.scrollTop=Math.max(0,b.offsetTop-90);});
  await snap(pg,'1_日文導航_開始',false);
  // 遊玩中：開到第一個路口前（字幕「まもなく、信号を左方向です」）
  await pg.evaluate(async()=>{const Ev=window.__ev,D=window.__dojo;D.manual=true;const i=D.LEVELS.findIndex(l=>l.key==='jnav17');D.startLevel(i);Ev('cd=0');
   Ev(`window.__nplan=function(o){o=o||{};return{dAt(s){if(s>NV_X.ow0+18&&s<NV_X.lf+120)return -LANE;return LANE;},vAt(s,c){const S=NV_SIG.j2,fb=s+gameFront();if(S&&S.st==='R'&&fb<S.stop+0.2&&fb>S.stop-40){return Math.max(0,(S.stop-1.0-fb)*1.6);}
     for(const[a,b,v]of[[NV_X.j1-30,NV_X.j1+22,13],[NV_X.b2-12,NV_X.b2+52,24],[NV_X.j3-28,NV_X.j3+22,13],[NV_X.j4-24,NV_X.j4+18,12],[NV_X.y6-15,NV_X.y6+62,22]])if(s>a&&s<b)return v;return 34;}};};`);
   const P=window.__nplan();await window.__drv({dAt:P.dAt,vAt:P.vAt,T:60,stop:c=>c.s>window.__ev('NV_X').j1-58});});
  await snap(pg,'1_日文導航_遊玩中');
  // 轉錯：直直開過路口 → リルート畫面
  await pg.evaluate(async()=>{const Ev=window.__ev,D=window.__dojo;const P=window.__nplan();await window.__drv({dAt:P.dAt,vAt:P.vAt,T:20,stop:c=>c.s>window.__ev('NV_X').j1-30});const h0=Ev('sim.psi');
   await window.__drv({pt:c=>({x:c.x+Math.sin(h0)*30,z:c.z+Math.cos(h0)*30}),vAt:()=>20,T:20,stop:()=>!!Ev('FK.frz')});for(let n=0;n<70;n++)D.runFrame(1/60,{thr:0,brk:0,steer:0});await new Promise(r=>setTimeout(r,700));});
  await snap(pg,'1_日文導航_轉錯リルート');
  // 開完：講評
  await pg.evaluate(async()=>{const Ev=window.__ev,D=window.__dojo;for(let n=0;n<300&&Ev('FK.frz');n++)D.runFrame(1/60,{thr:0,brk:0,steer:0});const P=window.__nplan();await window.__drv({dAt:P.dAt,vAt:P.vAt,T:330});await new Promise(r=>setTimeout(r,2600));
   const s=document.querySelector('#result .sheet');if(s)s.scrollTop=0;});
  await snap(pg,'1_日文導航_講評',false);
  await pg.evaluate(()=>{const e=document.querySelector('#nvRes ul');if(e)e.lastElementChild.scrollIntoView({block:'center'});});await snap(pg,'1_日文導航_講評_每一句',false);
  lightSame('1_');console.log('nav errs',JSON.stringify(errs.slice(0,5)));await ctx.close();}
 if(WHICH.includes('exit')){const {pg,errs,ctx}=await T.page({hq:'on',dpr:DPR});
  await pg.evaluate(async()=>{const Ev=window.__ev,D=window.__dojo;localStorage.setItem('jdojo.ex17mode','miss');Ev('EX').mode='miss';const i=D.LEVELS.findIndex(l=>l.key==='icmiss17');Ev('openBrief')(i);await new Promise(r=>setTimeout(r,400));
   const b=document.getElementById('exBrief'),sh=document.querySelector('#brief .sheet');if(sh&&b)sh.scrollTop=Math.max(0,b.offsetTop-90);});
  await snap(pg,'6_錯過交流道_開始',false);
  await pg.evaluate(async()=>{const Ev=window.__ev,D=window.__dojo;D.manual=true;const i=D.LEVELS.findIndex(l=>l.key==='icmiss17');D.startLevel(i);Ev('cd=0');
   Ev(`window.__plan=function(o){const IC=EX_IC,g0=IC[0].g,g1=IC[1].g;return{dAt(s,c){const E=L._st.ex||{};const g=E.ret||E.ic===0?g0:g1;const exitNow=o.mode==='normal'||E.ic===1||E.ret;
     if(!exitNow||s<g.sA-1400)return o.stayRight&&!E.ret?-LANE:(s<g.sA-1600?-LANE:LANE);if(s<g.sA+30)return LANE;if(s<g.sA+80)return LANE+(s-g.sA-30)/50*3.25;if(s<g.sW0+20)return g.laneIn(s)+1.75;return lerp(g.dc,g.lane[o.lane||'M'],clamp((s-g.sW0-20)/40,0,1));},
     vAt(s,c){const E=L._st.ex||{};const g=E.ret||E.ic===0?g0:g1;if(c.d<3.9)return 82;if(s<g.sR)return 60;if(s<g.sW1-10)return 40;if(s<g.boothS-14)return 18;const ln=E.lane||'M';const st=ln==='L'||(ln==='M'&&!E.etc);if(st&&!E.ph2&&!E.talk)return s>g.boothS-1.5?0:8;return 15;}};};`);
   const P=window.__plan({mode:'miss',stayRight:true,lane:'L'});await window.__drv({dAt:P.dAt,vAt:P.vAt,T:140,stop:c=>c.s>Ev('EX_IC')[0].g.sN-34});});
  // 模擬跑得比真的時間快：這裡離上一句導航（出口前 490 m）已經開了 30 秒，真的玩的時候導航卡早就收掉了 → 等它收掉再拍
  await pg.waitForFunction(()=>{const e=document.getElementById('fkSub');return !e||e.hidden||(e.classList.contains('old')&&getComputedStyle(e).opacity<0.05);},null,{timeout:20000});
  await snap(pg,'6_錯過交流道_遊玩中_出口前');
  await pg.evaluate(async()=>{const Ev=window.__ev;const P=window.__plan({mode:'miss',stayRight:true,lane:'L'});await window.__drv({dAt:P.dAt,vAt:P.vAt,T:20,stop:c=>Ev('L._st.ex.ic')===1&&c.s>Ev('EX_IC')[0].g.sN+25});});
  await snap(pg,'6_錯過交流道_遊玩中_錯過了');
  await pg.evaluate(async()=>{const Ev=window.__ev;const P=window.__plan({mode:'miss',stayRight:true,lane:'L'});await window.__drv({dAt:P.dAt,vAt:P.vAt,T:120,stop:c=>c.s>Ev('EX_IC')[1].sA-450});document.getElementById('exEtc').click();
   await window.__drv({dAt:P.dAt,vAt:P.vAt,T:120,stop:()=>!!Ev('L._st.ex.talk')});await new Promise(r=>setTimeout(r,500));});
  await snap(pg,'6_錯過交流道_遊玩中_收費站對話');
  await pg.evaluate(async()=>{const Ev=window.__ev,D=window.__dojo,w=ms=>new Promise(r=>setTimeout(r,ms));document.querySelector('#exTalk .ex-op[data-i="0"]').click();await w(400);});
  await snap(pg,'6_錯過交流道_遊玩中_收費員回答');
  await pg.evaluate(async()=>{const Ev=window.__ev,D=window.__dojo,w=ms=>new Promise(r=>setTimeout(r,ms));document.querySelector('#exTalk .ex-go').click();for(let n=0;n<300&&Ev('FK.frz');n++)D.runFrame(1/60,{thr:0,brk:0,steer:0});
   const P=window.__plan({mode:'miss',lane:'L'});await window.__drv({dAt:P.dAt,vAt:P.vAt,T:150,stop:()=>!!Ev('L._st.ex.talk')});const op=document.querySelector('#exTalk .ex-op[data-i="0"]');if(op){op.click();await w(30);}const go=document.querySelector('#exTalk .ex-go');if(go){go.click();await w(30);}
   await window.__drv({dAt:P.dAt,vAt:()=>15,T:30});await w(2600);const s=document.querySelector('#result .sheet');if(s)s.scrollTop=0;});
  await snap(pg,'6_錯過交流道_講評',false);
  lightSame('6_');console.log('exit errs',JSON.stringify(errs.slice(0,5)));await ctx.close();}
 await T.close();})().catch(async e=>{console.log('ERR',e.message);await T.close();});
