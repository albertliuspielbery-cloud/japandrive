// [1.6.1-CRASH] 改前／改後截圖：node tools/crash161/shots.js <tag> [on|ultra|off]（APP_HTML 指到改前打包＝改前）
// 場景（ONLY=car,rail,snow,heavy,deer,result；另有 heavyR＝右前重撞近照）：撞車（中度）、撞護欄、撞雪牆、多次撞擊後的重損外觀＋車損圖示、撞到鹿（不血腥的處理）、結果頁
// 輸出 tools/work/crash161/raw/<tag>_<場景>.png（430×932 @2x）
const {open,frames}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const tag=process.argv[2]||'after',HQV=process.argv[3]||'on',ONLY=(process.env.ONLY||'car,rail,snow,heavy,deer,result').split(',');
const OUT=path.join(env.WORK,'crash161','raw');fs.mkdirSync(OUT,{recursive:true});
const SET=JSON.stringify({agreed:'2026-10-21.1',region:'tw',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:HQV,car:'yaris',carColor:'red',tod:'day',weather:'clear'});
(async()=>{const {br,pg,errs}=await open(430,932,2,{init:`localStorage.setItem('snowdojo.lang','zh');localStorage.setItem('snowdojo.lpTip','1');(s=>{Math.random=function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};})(777);if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{for(const sc of ONLY){
  const r=await pg.evaluate(async([sc,HQV])=>{const D=window.__dojo,E=window.__ev,THREE=window.THREE;E('hqSetLevel')(HQV);const st=E('settings');st.weather='clear';st.carColor='red';st.tod='day';
   D.manual=true;D.camHook=null;try{E('visSetView')(false);}catch(e){}
   const idx=k=>D.LEVELS.findIndex(l=>l.key===k),c=()=>D.sim,place=E('placeSim'),tv=E('trafficVisual'),TRo=E('TR'),hold=[],N5=E('N5');
   const start=k=>{hold.length=0;D.startLevel(idx(k));E('setTimeOfDay')('day');D.runFrame(1/60,{thr:0,brk:1,steer:0});for(const t of D.TR.cars){t.active=false;t.obj.visible=false;t.wait=1e9;}E('show')('hud');};
   const run=(sec,inp,stop)=>{let t=0;while(t<sec&&D.state()==='run'){for(const h of hold){h.v=0;h.vBase=0;}D.runFrame(1/60,typeof inp==="function"?inp():inp);if(TRo.on)tv(1/60);vis();t+=1/60;if(stop&&stop())break;}return +t.toFixed(2);};
   // 每幀也讓碎片、粒子照時間飛散（不然拍到的是停在撞擊點的碎片）；和遊戲一樣在 visR 底下、鏡頭頓一下畫完還原
   const vis=()=>{try{E('visNoRand')(()=>{E('v21dFrame')(1/60);if(D.C161){E('c161Frame')();E('c161JoltRestore')();}});}catch(e){}};   // 只跑碎片／粒子（整個 visFrame 不畫就重複呼叫會讓天氣光線累加）
   const hits=()=>N5.cnt[1]+N5.cnt[2]+N5.cnt[3];
   const parked=(s,d)=>{const T=D.TR.cars[0];const f=E("hqLevel()>=1&&typeof hqTrafficCar==='function'?hqTrafficCar:newCar"),o=f(0xaeb3b8,false,'prius');o.rotation.order='YXZ';E('scene').add(o);try{E('n5Reg')(o);}catch(e){}
    T.obj.visible=false;T.obj=o;T.type='prius';T.half=o.userData.dims.len/2;if(o.userData.tl)T.tlBase=o.userData.tl.color.getHex();T.s=s;T.d=d;T.v=0;T.active=true;T.obj.visible=true;T.wait=0;hold.push(T);return T;};
   const car=()=>D.car(),V=new THREE.Vector3(),W=new THREE.Vector3();
   const local=(o,x,y,z,tx,ty,tz,fov)=>cam=>{o.updateMatrixWorld(true);V.set(x,y,z);o.localToWorld(V);W.set(tx,ty,tz);o.localToWorld(W);cam.position.copy(V);cam.up.set(0,1,0);cam.lookAt(W);cam.fov=fov;};
   const frozen=(o,x,y,z,tx,ty,tz,fov)=>{const s=c(),cp=Math.cos(s.psi),sp=Math.sin(s.psi),W2=(a,b,h)=>new THREE.Vector3(s.x+a*cp+b*sp,s.y+h,s.z-a*sp+b*cp);const P=W2(x,z,y),T=W2(tx,tz,ty);return cam=>{cam.position.copy(P);cam.up.set(0,1,0);cam.lookAt(T);cam.fov=fov;};};   // 用 sim 算（手動 runFrame 時車的模型還沒更新）
   const after=(sec,inp)=>{const h0=hits();let tH=null;run(4,inp,()=>{if(tH==null&&hits()>h0)tH=D.stats().t;return tH!=null&&D.stats().t-tH>=sec;});return tH;};
   let info={};
   if(sc==='car'){start('free');const Tp=parked(318,1.5);place(300,1.5,0,19/3.6);const tH=after(0.3,()=>{const p=D.L()._st&&D.L()._st.pend;if(p)p.t0=D.stats().t;return{thr:.05,brk:0,steer:0};});info.tH=tH;   // 截圖安排：延後結算，拍撞擊後 0.3 秒
    Tp.obj.visible=false;   // 拍車頭：撞完 0.3 秒把前車藏起來（碎片還在空中）
    D.camHook=frozen(car(),2.5,1.75,3.9,.3,.42,1.1,44);}   // 左前 3/4：正中撞擊的損壞算在左前（C161.fs＝+1）
   else if(sc==='rail'){start('bridge');let sB=null;for(let s=20;s<D.totalLen()-20;s+=2)if(D.wallAt(s,3.82)){sB=s;break;}
    place(sB+8,2.5,0.3,3);D.runFrame(1/60,{thr:0,brk:0,steer:0});const d0=c().d;D.runFrame(1/60,{thr:0,brk:0,steer:0});const sg=c().d>d0?1:-1;
    start('bridge');place(sB+8,2.6,sg*0.30,44/3.6);const tH=after(0.25,{thr:.15,brk:0,steer:0});info={tH,sg};
    D.camHook=frozen(car(),-sg*0.4,1.9,7.5,sg*1.3,.55,-0.5,48);}   // 車前方往回看：護欄沿著車的一側
   else if(sc==='snow'){start('free');let sS=null,dS=null;for(let s=120;s<700&&sS==null;s+=4)for(const d of[3.6,4.2,4.8,5.4]){if(D.wallAt(s,d)&&E('WA').kind==='snow'){sS=s;dS=d;break;}}
    place(sS-14,1.5,0.42,38/3.6);const tH=after(0.25,{thr:.12,brk:0,steer:0});info={sS,dS,tH};
    D.camHook=frozen(car(),1.0,3.2,-7.0,1.6,.4,2.0,50);}
   else if(sc==='heavy'||sc==='heavyR'||sc==='mid'||sc==='result'){const sg=sc==='heavyR'?-1:1;start('free');let T=parked(318,1.5);const kmh=sc==='mid'?22:34;
    // 截圖安排（撞完停 5.5 秒，白色蒸汽、碎片散掉再拍）：一次偏左正面追撞（真的玩就是事故 → 結果頁）。heavy 為了拍車子，撞完把「等結算」拿掉讓車停在路上
    place(300,1.5-0.45*sg,0,kmh/3.6);after(0.25,{thr:.1,brk:0,steer:0});
    if(sc!=='result'){const s0=D.L()._st;if(s0)s0.pend=null;c().crashKind='';T.obj.visible=false;T.active=false;hold.length=0;run(5.5,{thr:0,brk:1,steer:0});D.camHook=sg>0?local(car(),2.5,1.75,3.9,.3,.42,1.1,44):local(car(),-2.35,1.45,4.55,-.38,.62,1.3,40);}   // heavyR＝右前近照；左前 3/4：前車在左邊 0.45 m，撞到的是左前角
    else{for(let i=0;i<200&&D.state()==='run';i++)run(.05,{thr:0,brk:1,steer:0});await new Promise(r=>setTimeout(r,1500));}}
   else if(sc==='deer'){start('abs');const L=D.L();run(30,{thr:.45,brk:0,steer:0},()=>L._st&&L._st.deerHit);
    run(.7,()=>{const p=L._st&&L._st.pend;if(p)p.t0=D.stats().t;return{thr:0,brk:0,steer:0};});info.hit=!!(L._st&&L._st.deerHit);D.camHook=frozen(car(),-1.4,3.4,-7.5,0,.6,14,54);}   // 截圖安排：撞到後 0.7 秒（延後結算才拍得到那一刻）
   {let el=document.getElementById('__c161hide');if(!el){el=document.createElement('style');el.id='__c161hide';document.head.appendChild(el);}el.textContent='#count{display:none!important}';}
   // 拍車頭的四張（改前改後都一樣處理）：飄雪、白煙的軟點藏掉（移到相機看不到的圖層），才看得到撞擊區；這次加的碎片粒子在 car／rail 留著
   {const FT=E('flakeTex'),near=['car','rail','heavy','heavyR','mid'].includes(sc),keep=sc==='car'||sc==='rail'?(D.C161&&D.C161.pts&&D.C161.pts.o):null;let nh=0;
    E('scene').traverse(o=>{if(!o.isPoints||!o.material)return;const m=o.material,t=m.map||(m.uniforms&&m.uniforms.map&&m.uniforms.map.value);if(t!==FT)return;const h=near&&o!==keep;o.layers.set(h?31:0);if(h)nh++;});info.hidden=nh;}
   const LK=E('LOOK');LK.drag=null;LK.yaw=LK.pitch=LK.ty=LK.tp=0;
   await new Promise(r=>setTimeout(r,700));
   await new Promise(r=>{let n=0;const f=()=>{if(++n>=10)r();else requestAnimationFrame(f);};requestAnimationFrame(f);});
   const C=D.C161;info.c161=C?{z:C.z.map(v=>+v.toFixed(2)),lvl:C.lvl,sub:C.subAdded,scuff:C.scuffN,ret:C.retF,err:C.err||0,hs:C.hs,log:C.log.slice(-6).map(l=>[l.t,l.kmh,l.zone,l.mat].join('/')),lamps:(C.lamps||[]).map(q=>[q.k,q.p.kind,q.c.x0,q.c.x1,q.c.z0,q.c.z1].map(v=>typeof v==='number'?+v.toFixed(2):v).concat(q.m.material===C.lmat2?'缺角':'裂紋').join('/'))}:null;info.state=D.state();info.n5=N5.cnt.slice();return info;},[sc,HQV]);
  await frames(pg,3);await pg.screenshot({path:path.join(OUT,tag+'_'+sc+'.png')});console.log(tag,sc,JSON.stringify(r));}
 }finally{console.log('errs',JSON.stringify(errs.slice(0,5)));await br.close();}})();
