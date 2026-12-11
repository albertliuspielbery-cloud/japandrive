// [1.5-PERF] 極高兩項（④ 反射只畫 80 m 內、⑤ AO 取樣數）同一頁、同一幀切換開關截圖＋量成本
// 用法：flock /home/claude/wk/chromium.lock timeout 600 node tools/perf15/hqshots.js <refl|ao> <關卡:s:tod:鏡頭,…> [值,…]
//   refl：值＝reflD（0＝原本），例 0,80,60；ao：值＝取樣數，例 10,8,6
//   鏡頭：chase（遊戲車外）、side（車身左前 3/4 近看）、bld（往右前方看路邊建築）
//   輸出 tools/work/perf15/hq/<模式>_<關卡>_<s>_<鏡頭>_<值>.png（AO 另存 _dbg＝只看 AO）＋ <模式>.json（draw call／三角形／像素差）
const {open}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const MODE=process.argv[2]||'refl',SC=(process.argv[3]||'city:234:day:side').split(','),VALS=(process.argv[4]||(MODE==='refl'?'0,80':'10,6')).split(',').map(Number);
const OUT=path.join(env.WORK,'perf15','hq');fs.mkdirSync(OUT,{recursive:true});
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:'ultra',car:'yaris'});
(async()=>{const {br,pg,errs}=await open(430,932,2,{init:`window.__seed=s=>{Math.random=function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};window.__seed(777);if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
 const jf=path.join(OUT,MODE+'.json');let J={};try{J=JSON.parse(fs.readFileSync(jf,'utf8'));}catch(e){}
 try{for(const sc of SC){const [LV,S,TOD,CAM,WX]=sc.split(':');
  const r=await pg.evaluate(async([MODE,LV,S,TOD,CAM,WX,VALS])=>{const D=window.__dojo,E=window.__ev,THREE=window.THREE;const st=E('settings');st.weather=WX||'clear';st.tod=TOD||'day';
   D.manual=true;D.camHook=null;try{E('QL.sample=function(){}');}catch(e){}const P=D.pf15;
   const i=D.LEVELS.findIndex(l=>l.key===LV);window.__seed(1000+i);D.startLevel(i);for(let n=0;n<20;n++)D.runFrame(1/60,D.coachPolicy());
   E('visSetView')(false);D.teleport(+S,0);const raf=()=>new Promise(r=>requestAnimationFrame(r));
   for(let n=0;n<40;n++){D.runFrame(1/60,{thr:0,brk:1,steer:0});await raf();}
   const R=E('renderer'),sc=E('scene'),cam=E('camera'),gl=R.getContext(),car=E('car'),RC=E('HQ2.R');
   const pn=performance.now,T0=pn.call(performance);performance.now=()=>T0;
   const setCam=()=>{car.updateMatrixWorld(true);const L=(x,y,z)=>car.localToWorld(new THREE.Vector3(x,y,z));
    if(CAM==='side'){cam.position.copy(L(-2.6,1.25,3.6));cam.lookAt(L(0,.75,-.2));cam.fov=40;}
    else if(CAM==='bld'){cam.position.copy(L(0,1.6,-1));cam.lookAt(L(-14,4,22));cam.fov=55;}
    else{cam.position.copy(L(0,2.4,-6.2));cam.lookAt(L(0,1.1,4));cam.fov=60;}cam.updateProjectionMatrix();cam.updateMatrixWorld(true);};
   const shot=()=>{const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,px=new Uint8Array(w*h*4);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,px);
    const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),im=g.createImageData(w,h);for(let y=0;y<h;y++)im.data.set(px.subarray((h-1-y)*w*4,(h-y)*w*4),y*w*4);g.putImageData(im,0,0);return{url:c.toDataURL('image/png'),px};};
   const hide=['hud','coach','hqToast'];const out={lv:LV,s:+S,cam:CAM,vals:{}};
   try{for(const v of VALS){const o={};
     if(MODE==='refl'){P.reflD=v;RC.busy=false;let calls=0,tris=0;const s0=P.reflSkip;
      for(let k=0;k<12;k++){R.info.reset();E('hq2ReflFace')();if(R.info.render.calls){calls+=R.info.render.calls;tris+=R.info.render.triangles;}}   // 6 面都重畫（每 2 次畫 1 面）
      RC.busy=true;o.reflCalls=Math.round(calls/6);o.reflTris=Math.round(tris/6);o.skipPerFace=Math.round((P.reflSkip-s0)/6);}
     else{P.aoSet(v);RC.busy=true;}
     setCam();R.info.autoReset=false;R.info.reset();R.render(sc,cam);o.mainCalls=R.info.render.calls;o.mainTris=R.info.render.triangles;R.info.autoReset=true;   // 第一次可能編譯
     setCam();R.render(sc,cam);const a=shot();o.png=a.url;
     if(MODE==='ao'){const cm=E('HQP.cM');cm.uniforms.dbg.value=1;setCam();R.render(sc,cam);const b=shot();o.dbg=b.url;cm.uniforms.dbg.value=0;
      let sum=0,n=0;for(let k=0;k<b.px.length;k+=4){sum+=b.px[k];n++;}o.aoMean=+(sum/n).toFixed(2);o._dbg=Array.from(b.px.filter((x,k)=>k%4===0));}
     o._px=Array.from(a.px.filter((x,k)=>k%4!==3));out.vals[v]=o;}}
   finally{performance.now=pn;RC.busy=false;P.reflD=80;P.aoSet(6);}
   // 像素差：跟第一個值（原本）比
   const base=out.vals[VALS[0]];for(const v of VALS.slice(1)){const o=out.vals[v];let d=0,d8=0,mx=0;for(let k=0;k<o._px.length;k++){const x=Math.abs(o._px[k]-base._px[k]);if(x){d++;if(x>8)d8++;if(x>mx)mx=x;}}o.diffPx=d;o.diff8=d8;o.diffMax=mx;
    if(o._dbg){let s2=0,s8=0;for(let k=0;k<o._dbg.length;k++){const x=Math.abs(o._dbg[k]-base._dbg[k]);s2+=x;if(x>8)s8++;}o.aoAbsMean=+(s2/o._dbg.length).toFixed(3);o.ao8=+(s8/o._dbg.length*100).toFixed(2);}}
   for(const v of VALS){delete out.vals[v]._px;delete out.vals[v]._dbg;}out.w=gl.drawingBufferWidth;out.h=gl.drawingBufferHeight;return out;},[MODE,LV,S,TOD,CAM,WX||'',VALS]);
  const key=`${LV}_${S}_${CAM}`;const meta={};
  for(const v of VALS){const o=r.vals[v];fs.writeFileSync(path.join(OUT,`${MODE}_${key}_${v}.png`),Buffer.from(o.png.split(',')[1],'base64'));delete o.png;
   if(o.dbg){fs.writeFileSync(path.join(OUT,`${MODE}_${key}_${v}_dbg.png`),Buffer.from(o.dbg.split(',')[1],'base64'));delete o.dbg;}meta[v]=o;}
  J[key]={w:r.w,h:r.h,tod:TOD,vals:meta};console.log(MODE,key,JSON.stringify(meta));}
  fs.writeFileSync(jf,JSON.stringify(J,null,1));
 }finally{if(errs.length)console.log('errs',JSON.stringify(errs.slice(0,5)));await br.close();}})();
