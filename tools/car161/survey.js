// [1.6.1-CAR] 遊戲中的車：教練開一段，找最近的 NPC 車，鏡頭放在它斜前方拍；另拍追車視角
// 用法：flock … node tools/car161/survey.js <tag> <off|on|ultra> <lv:s0:sec[:season]>,…   APP_HTML 可指到改前打包
const {open,frames}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const TAG=process.argv[2]||'x',HQV=process.argv[3]||'off',LIST=(process.argv[4]||'endless:400:20:other').split(',');
const W=+(process.env.SW||540),H=+(process.env.SH||760);const OUT=path.join(env.WORK,'car161','sv');fs.mkdirSync(OUT,{recursive:true});
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'other',tires:'summer',quality:'high',hq:HQV,car:process.env.CAR||'yaris',tod:'day',weather:'clear'});
(async()=>{const {br,pg,errs}=await open(W,H,1,{init:`window.__seed=s=>{Math.random=function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};window.__seed(777);if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');localStorage.setItem('snowdojo.lang','zh');}`});
 try{await pg.waitForTimeout(1500);
  for(const it of LIST){const [lv,s0,sec,sea,mode,dist,tx,tz]=it.split(':');
   const r=await pg.evaluate(async([lv,s0,sec,sea,HQV,mode,dist,tx,tz])=>{const D=window.__dojo,E=window.__ev;D.manual=true;D.camHook=null;try{E('visSetView')(false);}catch(e){}const st=E('settings');st.weather='clear';if(st.hq!==HQV)E('hqSetLevel')(HQV);
    const i=D.LEVELS.findIndex(l=>l.key===lv);st.season=sea||'other';try{E('g19SeasonSet')(sea||'other');}catch(e){}E('QL.sample=function(){}');window.__seed(1000+i);
    if(lv==='endless')E('endlessSeedNext=3434');D.openBrief(i);if(lv==='endless')E('endlessSeedNext=3434');D.startLevel(i);
    D.teleport(+s0,30/3.6);const NF=(+sec)*60;for(let f=0;f<NF;f++){if(D.state()!=='run')break;D.runFrame(1/60,D.coachPolicy());if(f%30===0)await new Promise(r=>requestAnimationFrame(r));}
    const N5=E('N5'),n5Root=E('n5Root'),car=E('car'),THREE=window.THREE;const cp=car.position;let best=null,bd=1e9;
    for(const w of N5.cars){const o=w.deref();if(!o||o===car||!n5Root(o)||!o.visible)continue;let v=true;for(let p=o;p;p=p.parent)if(p.visible===false)v=false;if(!v)continue;const p=new THREE.Vector3();o.getWorldPosition(p);const d=p.distanceTo(cp);if(d>3&&d<bd){bd=d;best={o,p};}}
    let info={state:D.state(),s:Math.round(D.sim.s),bd:Math.round(bd),c161:window.__dojo.car161?JSON.stringify(window.__dojo.car161.CAR161.stat):null};
    if(mode==='taxi'){let o2=null,bd3=1e9;const objs=E('VIS3.objs')||{};const L2=Object.values(objs).concat(E('GN.cars')||[]);for(const o of L2){if(!o||!o.userData||!o.userData.v21taxi||!o.visible||!o.parent)continue;const p=new THREE.Vector3();o.getWorldPosition(p);const d=p.distanceTo(cp);if(d<bd3){bd3=d;o2=o;}}
     if(!o2){const t=L2.find(o=>o&&o.userData&&o.userData.v21taxi);if(t){const q=D.posAt(D.sim.s+16,1.5);(t.parent||E('scene').add(t));t.position.set(q.x,q.y,q.z);t.rotation.y=q.h;t.visible=true;t.updateMatrixWorld(true);o2=t;info.staged=1;bd3=16;}}
     if(o2){const p=new THREE.Vector3();o2.getWorldPosition(p);let l=null;try{l=E('locate')(p.x,p.z,D.sim.s);}catch(e){}if(l&&!info.staged){D.teleport(Math.max(5,l.s-25),0);for(let n=0;n<20;n++)D.runFrame(1/60,{thr:0,brk:1,steer:0});}
      o2.getWorldPosition(p);const h=Math.atan2(o2.matrixWorld.elements[8],o2.matrixWorld.elements[10]),f=new THREE.Vector3(Math.sin(h),0,Math.cos(h)),rt=new THREE.Vector3(Math.cos(h),0,-Math.sin(h)),dd=+(dist||6.5);
      const eye=p.clone().addScaledVector(f,dd*.7).addScaledVector(rt,dd*.7);eye.y+=1.9;const tg=p.clone();tg.y+=.9;car.visible=false;D.camHook=cam=>{cam.position.copy(eye);cam.up.set(0,1,0);cam.lookAt(tg);cam.fov=45;cam.updateProjectionMatrix();};info.taxi=Math.round(bd3);}
     else info.taxi=null;}
    else if(mode==='cab'){D.camHook=null;E('visSetView')(true);info.cab=E('car').userData.type;}
    else if(mode==='player'){const h=car.rotation.y,f=new THREE.Vector3(Math.sin(h),0,Math.cos(h)),rt=new THREE.Vector3(Math.cos(h),0,-Math.sin(h)),p=car.position.clone(),dd=+(dist||5.5);
     const eye=p.clone().addScaledVector(f,-dd*.8).addScaledVector(rt,dd*.55);eye.y+=1.6;const tg=p.clone();tg.y+=.7;D.camHook=cam=>{cam.position.copy(eye);cam.up.set(0,1,0);cam.lookAt(tg);cam.fov=45;cam.updateProjectionMatrix();};info.player=E('car').userData.type;}
    else if(mode==='scene'){let P=null;if(tx!=null&&tx!=='')P=[+tx,0,+tz];else{const L=(window.__dojo.car161&&window.__dojo.car161.CAR161.scList)||[];let bd2=1e9;for(const q of L){let l=null;try{l=E('locate')(q[0],q[2],D.sim.s);}catch(e){}if(!l||Math.abs(l.d)>24)continue;const d=Math.abs(l.s-D.sim.s);if(d<bd2){bd2=d;P=q;}}}
     if(P){try{const l=E('locate')(P[0],P[2],D.sim.s);if(l&&isFinite(l.s)){D.teleport(Math.max(5,l.s-12),0);for(let n=0;n<40;n++)D.runFrame(1/60,{thr:0,brk:1,steer:0});info.locS=Math.round(l.s);info.locD=+l.d.toFixed(1);}}catch(e){info.locErr=String(e);}
      let y=P[1];{const rc=new THREE.Raycaster(new THREE.Vector3(P[0],400,P[2]),new THREE.Vector3(0,-1,0));rc.camera=E('camera');try{const h=rc.intersectObject(E("world"),true).filter(q=>q.object.isMesh&&!q.object.isSprite&&q.object.visible&&q.face&&q.face.normal.y>.7).pop();if(h&&(tx!=null&&tx!==''))y=h.point.y;}catch(e){}}let best2=null;const w=E('world');for(let k=0;k<8;k++){const a=k/8*Math.PI*2+.6,dd0=parseFloat(dist||7);const e2=new THREE.Vector3(P[0]+Math.cos(a)*dd0,y+2.2,P[2]+Math.sin(a)*dd0),t2=new THREE.Vector3(P[0],y+.7,P[2]);
       const dir=e2.clone().sub(t2),L2=dir.length();dir.normalize();const rc2=new THREE.Raycaster(t2.clone().addScaledVector(dir,2.6),dir,0,L2-2.6);rc2.camera=E('camera');let hit=false;try{hit=rc2.intersectObject(w,true).some(q=>q.object.isMesh&&!q.object.isSprite&&q.object.visible);}catch(e){}if(!hit){best2=a;break;}}
      if(best2!=null)P.ang=best2;if(String(dist||'').includes('@'))P.ang=+String(dist).split('@')[1];info.ang=P.ang!=null?+P.ang.toFixed(3):null;
      const dd=parseFloat(dist||7),aa=P.ang!=null?P.ang:.6,eye=new THREE.Vector3(P[0]+Math.cos(aa)*dd,y+2.2,P[2]+Math.sin(aa)*dd),tg=new THREE.Vector3(P[0],y+.7,P[2]);car.visible=false;D.camHook=cam=>{cam.position.copy(eye);cam.up.set(0,1,0);cam.lookAt(tg);cam.fov=45;cam.updateProjectionMatrix();};info.scene=[+P[0].toFixed(2),+P[2].toFixed(2),P[4]||''];}
     else info.scene=null;}
    else if(mode==='chase'||!best){D.camHook=null;}else{const o=best.o,h=o.rotation.y+(o.parent&&o.parent!==E('scene')?o.parent.rotation.y:0),Dm=o.userData.dims,dd=+(dist||7.5);
     const f=new THREE.Vector3(Math.sin(h),0,Math.cos(h)),rt=new THREE.Vector3(Math.cos(h),0,-Math.sin(h));const eye=best.p.clone().addScaledVector(f,dd*.75).addScaledVector(rt,dd*.6);eye.y+=1.7;const tg=best.p.clone();tg.y+=.8;
     car.visible=false;D.camHook=cam=>{cam.position.copy(eye);cam.up.set(0,1,0);cam.lookAt(tg);cam.fov=45;cam.updateProjectionMatrix();};info.type=o.userData.hqType||o.userData.type;info.dims=Dm;}
    await new Promise(r=>{let n=0;const f=()=>{if(++n>=8)r();else requestAnimationFrame(f);};requestAnimationFrame(f);});
    let s2=document.getElementById('__hqhide');if(!s2){s2=document.createElement('style');s2.id='__hqhide';document.head.appendChild(s2);}s2.textContent='*{visibility:hidden!important}canvas{visibility:visible!important}';
    return info;},[lv,s0,sec,sea,HQV,mode,dist,tx,tz]);
   await frames(pg,3);const f=path.join(OUT,`${TAG}_${HQV}_${lv}_${s0}_${mode||'near'}.png`);await pg.screenshot({path:f,timeout:240000});
   await pg.evaluate(()=>{const h=document.getElementById('__hqhide');if(h)h.textContent='';window.__dojo.camHook=null;window.__ev('car').visible=true;});console.log(f,JSON.stringify(r));}
 }finally{console.log('errs',JSON.stringify(errs.slice(0,6)));await br.close();}})();
