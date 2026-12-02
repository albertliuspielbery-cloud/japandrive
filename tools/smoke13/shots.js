// [1.3-SMOKE] 改前／改後連拍：撞後 0.5、1.5、3、5 秒（追車、車內），並在頁內量「畫面中央被煙蓋到的像素比例」（同一幀畫有煙／沒煙兩次比較）
// 用法：flock /home/claude/wk/chromium.lock node tools/smoke13/shots.js <tag> [hq=on]；改前：APP_HTML=<改前打包>/index.html
// 輸出 tools/work/smoke13/<tag>/：<情境>_<視角>_<秒>.png ＋ meta.json
// 情境：light＝輕撞（15 km/h）後繼續以時速 20 開；heavy＝重撞（40 km/h）撞上停著的車後停下（撞擊效果用 n5Fx 直接觸發，時間可重現）
const {open}=require('../hq/lib');const fs=require('fs'),path=require('path');
const TAG=process.argv[2]||'after',HQ=process.argv[3]||'on';
const OUT=path.join(__dirname,'..','work','smoke13',TAG);fs.mkdirSync(OUT,{recursive:true});
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:'off',car:'yaris',tod:'day',weather:'clear'});
(async()=>{const {br,pg,errs}=await open(430,932,2,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}window.__LANG='zh';{let s=20261202;Math.random=()=>{s=(s*16807)%2147483647;return (s-1)/2147483646;};}`});   // 固定亂數：改前／改後同樣的車流車款、同樣的粒子
 const meta={tag:TAG,hq:HQ,shots:[]};
 const raf=n=>pg.evaluate(n=>new Promise(r=>{let k=0;const f=()=>{if(++k>=n)r();else requestAnimationFrame(f);};requestAnimationFrame(f);}),n);
 try{
 await pg.evaluate(HQ=>{const D=window.__dojo,E=window.__ev;E('hqSetLevel')(HQ);const st=E('settings');st.tod='day';st.weather='clear';st.ghost='off';E('setTimeOfDay')('day');D.manual=true;D.camHook=null;
  window.__S={D,E,c:()=>D.sim,N5:E('N5'),cam:E('camera'),R:E('renderer'),sc:E('scene'),ucv:E('updateCarVisual'),ucam:E('updateCamera'),idx:k=>D.LEVELS.findIndex(l=>l.key===k)};},HQ);
 for(const sc of['light','heavy'])for(const ck of[false,true]){const V=ck?'ck':'chase';
  await pg.evaluate(([sc,ck])=>{const S=window.__S,{D,E}=S;E('visSetView')(ck);D.startLevel(S.idx('free'));D.runFrame(1/60,{thr:0,brk:1,steer:0});
   for(const t of D.TR.cars){t.active=false;t.obj.visible=false;t.wait=1e9;}
   const step=inp=>{D.runFrame(1/60,inp);S.ucv(1/60,performance.now());S.ucam(1/60,D.state()!=='run');};S.step=step;
   const HOLD={thr:0,brk:1,steer:0},CR=()=>({thr:S.c().speed*3.6<20?.35:0,brk:0,steer:0});S.inp=sc==='light'?CR:()=>HOLD;
   E('placeSim')(300,E('LANE'),0,sc==='light'?20/3.6:0);for(let i=0;i<90;i++)step(S.inp());
   if(sc==='heavy'){const T=D.TR.cars[1];const C=S.c(),f=D.car().userData.dims.front;T.s=C.s+f+T.half+0.15;T.d=C.d;T.v=0;T.active=true;T.obj.visible=true;T.wait=0;S.T=T;}else S.T=null;
   for(let i=0;i<30;i++){if(S.T){S.T.v=0;S.T.vBase=0;}step(S.inp());if(E('TR').on)E('trafficVisual')(1/60);}
   const C=S.c(),fx=Math.sin(C.psi),fz=Math.cos(C.psi),f=D.car().userData.dims.front;E('n5Fx')((sc==='light'?15:40)/3.6,'car',C.x+fx*(f+.1),C.y+.5,C.z+fz*(f+.1));S.t=0;
   // 閃白、鏡頭晃動不影響量測
   const fl=document.getElementById('n5Flash');if(fl)fl.style.display='none';const cd=document.getElementById('count');if(cd)cd.style.visibility='hidden';},[sc,ck]);
  for(const T of[0.5,1.5,3,5]){
   const m=await pg.evaluate(T=>{const S=window.__S,{D,E}=S;while(S.t<T-1e-6){if(S.T){S.T.v=0;S.T.vBase=0;}S.step(S.inp());if(E('TR').on)E('trafficVisual')(1/60);S.t+=1/60;}
    E('cam').shake=0;
    // 同一個鏡頭畫兩次（有煙／把煙藏起來），比較中央區（寬 25–75%、高 25–60%）的像素
    const objs=[];const N5=S.N5;if(N5.stm&&N5.stm.o.visible)objs.push(N5.stm.o);const K=E("typeof SMK!=='undefined'?SMK:null");if(K&&K.pts&&K.pts.visible)objs.push(K.pts);
    const cv=S.R.domElement,W=cv.width,H=cv.height,x0=Math.floor(W*.25),y0=Math.floor(H*.25),w=Math.floor(W*.5),h=Math.floor(H*.35);
    const g=(window.__c2||(window.__c2=document.createElement('canvas')));g.width=w;g.height=h;const x=g.getContext('2d',{willReadFrequently:true});
    const grab=()=>{S.R.render(S.sc,S.cam);x.clearRect(0,0,w,h);x.drawImage(cv,x0,y0,w,h,0,0,w,h);return x.getImageData(0,0,w,h).data;};
    const a=grab();for(const o of objs)o.visible=false;const b=grab();for(const o of objs)o.visible=true;
    let n=0,sum=0;for(let i=0;i<a.length;i+=4){const d=(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2]))/3;sum+=d;if(d>=6)n++;}
    let live=0;if(N5.stm)for(let i=0;i<N5.stm.N;i++)if(N5.stm.L[i]>0)live++;if(K)live+=K.list.filter(p=>p.ea>0.003).length;
    return{t:T,cover:+(n/(a.length/4)).toFixed(4),meanDiff:+(sum/(a.length/4)).toFixed(2),live,state:D.state(),stmT:+N5.stmT.toFixed(2)};},T);
   await raf(2);await pg.evaluate(()=>{window.__S.E('cam').shake=0;});await raf(1);
   const f=`${sc}_${V}_${T}.png`;await pg.screenshot({path:path.join(OUT,f)});meta.shots.push(Object.assign({sc,view:V,file:f},m));console.log(TAG,sc,V,JSON.stringify(m));}}
 }finally{meta.errs=errs;fs.writeFileSync(path.join(OUT,'meta.json'),JSON.stringify(meta,null,1));console.log('errs',errs.slice(0,3));await br.close();}})();
