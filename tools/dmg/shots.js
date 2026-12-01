// [1.3-DMG] 改前／改後截圖：node tools/dmg/shots.js <tag> [on|ultra|off]（APP_HTML 指到 main 打包＝改前）
// 場景：scrape（側面擦過停著的車）、rear（追撞前車：對方車尾凹＋燈破）、night（夜間追撞後：車燈破）
// 輸出 tools/work/dmg/raw/<tag>_<場景>.png
const {open,frames}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const tag=process.argv[2]||'after',HQV=process.argv[3]||'on',ONLY=(process.env.ONLY||'scrape,rear,night').split(',');
const OUT=path.join(env.WORK,'dmg','raw');fs.mkdirSync(OUT,{recursive:true});
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:HQV,car:'yaris',carColor:'red',tod:'day',weather:'clear'});
(async()=>{const {br,pg,errs}=await open(430,620,2,{init:`(s=>{Math.random=function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};})(777);window.__DBG=${process.env.DBG||(tag==='dbg'?1:0)};if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{for(const sc of ONLY){
  const r=await pg.evaluate(async([sc,HQV])=>{const D=window.__dojo,E=window.__ev,THREE=window.THREE;E('hqSetLevel')(HQV);const st=E('settings');st.weather='clear';st.carColor='red';
   const night=sc==='night';st.tod=night?'night':'day';D.manual=true;D.camHook=null;try{E('visSetView')(false);}catch(e){}
   const idx=k=>D.LEVELS.findIndex(l=>l.key===k),c=()=>D.sim,place=E('placeSim'),posAt=E('posAt');
   D.startLevel(idx('free'));E('setTimeOfDay')(night?'night':'day');D.runFrame(1/60,{thr:0,brk:1,steer:0});for(const t of D.TR.cars){t.active=false;t.obj.visible=false;t.wait=1e9;}
   let T=null;const tv=E('trafficVisual');const run=(sec,inp,stop)=>{let t=0;while(t<sec&&D.state()==='run'){if(T){T.v=0;T.vBase=0;}D.runFrame(1/60,inp);tv(1/60);t+=1/60;if(stop&&stop())break;}};
   T=D.TR.cars[0];{const f=E("hqLevel()>=1&&typeof hqTrafficCar==='function'?hqTrafficCar:newCar"),o=f(0xaeb3b8,false,'prius');o.rotation.order='YXZ';E('scene').add(o);try{E('n5Reg')(o);}catch(e){}
    T.obj.visible=false;T.obj=o;T.type='prius';T.half=o.userData.dims.len/2;if(o.userData.tl)T.tlBase=o.userData.tl.color.getHex();} /* 兩版同一台銀色轎車（車流車種是亂數） */T.s=318;T.d=1.5;T.v=0;T.active=true;T.obj.visible=true;T.wait=0;
   const car=D.car(),V=new THREE.Vector3(),W=new THREE.Vector3();
   const local=(o,x,y,z,tx,ty,tz,fov)=>cam=>{o.updateMatrixWorld(true);V.set(x,y,z);o.localToWorld(V);W.set(tx,ty,tz);o.localToWorld(W);cam.position.copy(V);cam.up.set(0,1,0);cam.lookAt(W);cam.fov=fov;};
   let side=1;
   if(sc==='scrape'){T.s=306;const half=(car.userData.dims.wid+T.obj.userData.dims.wid)/2;place(303.5,1.5-half+.04,0,15/3.6);
    const a=posAt(300,0),b=posAt(300,1),h=c().psi;side=Math.sign((b.x-a.x)*Math.cos(h)-(b.z-a.z)*Math.sin(h))||1;
    run(1.6,{thr:.1,brk:0,steer:0});run(.6,{thr:0,brk:1,steer:0});T.obj.visible=false;T.active=false;place(c().s,c().d,0,0);run(.05,{thr:0,brk:1,steer:0});
    D.camHook=local(car,side*3.9,.95,.5,side*.2,.62,-.25,48);}
   else{place(300,1.5,0,26/3.6);let tH=null;run(3,{thr:.3,brk:0,steer:0},()=>{const s=D.L()._st;if(tH==null&&c().speed<5)tH=D.stats().t;return tH!=null&&D.stats().t-tH>1.0;});
    const s0=c().s;place(s0-(night?2.6:1.4),c().d,0,0);run(.05,{thr:0,brk:1,steer:0});
    if(sc==='rear')D.camHook=local(T.obj,2.6,1.25,-5.4,-.1,.7,-1.6,44);
    else D.camHook=local(car,2.9,3.0,.6,-.1,.45,3.4,56);}
   const LK=E('LOOK');LK.drag=null;LK.yaw=LK.pitch=LK.ty=LK.tp=0;
   {let el=document.getElementById('__hqhide');if(!el){el=document.createElement('style');el.id='__hqhide';document.head.appendChild(el);}el.textContent='*{visibility:hidden!important}canvas{visibility:visible!important}';}
   await new Promise(r=>{let n=0;const f=()=>{if(++n>=14)r();else requestAnimationFrame(f);};requestAnimationFrame(f);});
   let dbg=null;if(window.__DBG&&D.DMG){dbg=[];const sc=E('scene'),o=T.obj,Dm=o.userData.dims;o.updateMatrixWorld(true);const Wp=[-1,1].map(sd=>new THREE.Vector3(sd*Dm.tailX,Dm.tailY,-(Dm.rear+.08)).applyMatrix4(o.matrixWorld));
    sc.traverse(q=>{if(!q.visible)return;let p=q,v=true;while(p){if(!p.visible)v=false;p=p.parent;}if(!v)return;
     if(q.isSprite){const w=new THREE.Vector3();q.getWorldPosition(w);for(const W of Wp)if(w.distanceTo(W)<.8)dbg.push(['sprite',q.material.color.getHexString(),+w.distanceTo(W).toFixed(2),q.parent===o]);}
     else if((q.isPoints||q.isMesh)&&q.geometry&&q.geometry.attributes.position&&q.frustumCulled===false&&!q.isInstancedMesh){const P=q.geometry.attributes.position,n=Math.min(P.count,q.geometry.drawRange.count);const A=q.geometry.attributes.sz||q.geometry.attributes.a;
      for(let i=0;i<n&&i<400;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i);for(const W of Wp)if(Math.hypot(x-W.x,z-W.z)<.9&&(!A||A.getX(i)>0))dbg.push([q.type,q.renderOrder,i,A?+A.getX(i).toFixed(2):null,+Math.hypot(x-W.x,y-W.y,z-W.z).toFixed(2),Object.keys(q.geometry.attributes).join('/')]);}}});
    const hu=E("typeof HQN!=='undefined'&&HQN.gmat?HQN.gmat.uniforms:null");if(hu)dbg.push(['ct',hu.ct.value.map(v=>[+v.x.toFixed(1),+v.z.toFixed(1),v.w]).filter(v=>v[2]),'cf',hu.cf.value.map(v=>+v.w.toFixed(2))]);dbg=dbg.slice(0,60);}
   const DM=D.DMG;return{dbg,side,lvl:E('hqLevel()'),dmg:DM?{scr:DM.p&&DM.p.st.length,npc:DM.npc.size,lampN:DM.lampN,log:DM.log.slice(-2)}:null,state:D.state()};},[sc,HQV]);
  await frames(pg,3);await pg.screenshot({path:path.join(OUT,tag+'_'+sc+'.png')});console.log(tag,sc,JSON.stringify(r));}
 }finally{console.log('errs',JSON.stringify(errs.slice(0,5)));await br.close();}})();
