// [1.6.1-PPL] 改前／改後對照截圖（同一群人、同一個鏡頭）：A 斑馬線過馬路近景（高畫質）、B 街道中景（標準畫質）、C 店家前＋工作人員（高畫質）
// 用法：node cmp.js <tag>（APP_HTML 指改前打包＝改前；改前沒有上班族／學生／工作人員模型 → 用一般大人、同樣的衣服顏色代替）→ tools/work/ppl161/cmp_<tag>_<場景>.png
const {open,frames}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const TAG=process.argv[2]||'a',ONLY=(process.env.SC||'A,B,C').split(',');const OUT=path.join(env.WORK,'ppl161');fs.mkdirSync(OUT,{recursive:true});
const SC={
 A:{hq:'on',cross:1,s0:98,cam:[106.6,-.6,1.3],look:[114,.4,1.05],fov:50,ppl:[
   ['office',113.0,-3.6,'w',1],['student',113.9,-1.2,'w',1],['adult',112.9,.6,'w',-1],['kid',114.1,1.8,'w',-1],['elder',113.4,3.4,'w',-1],['adult',114.4,-4.6,'w',1],
   ['coat',112.2,5.4,'s',-1.4],['down',113.4,5.7,'s',-1.9],['student',115.0,5.5,'s',-1.6],['adult',113.0,-5.6,'s',1.6]]},
 B:{hq:'off',s0:104,cam:[110.5,-.8,1.9],look:[123.5,6.0,.95],fov:30,ppl:[
   ['adult',118,5.4,'w',1],['coat',119.7,5.55,'s',0],['office',121.4,5.7,'w',-1],['adult',123.1,5.4,'w',1],['kid',124.8,5.55,'s',0],['student',126.5,5.7,'w',-1],['adult',128.2,5.4,'w',1],['down',129.9,5.55,'s',0],
   ['elder',118.8,6.6,'w',-1],['adult',120.5,6.75,'s',0],['office',122.2,6.9,'w',1],['adult',123.9,6.6,'w',-1],['student',125.6,6.75,'s',0],['adult',127.3,6.9,'w',1],['coat',129,6.6,'w',-1],['kid',130.7,6.75,'w',1]]},
 C:{hq:'on',s0:104,cam:[116.4,2.2,1.55],look:[121.2,5.6,1.05],fov:46,ppl:[
   ['worker',119.4,4.5,'s',-2.75],['worker',122.6,4.6,'s',-2.95],['adult',120.8,6.4,'s',2.0],['coat',121.5,6.7,'s',-2.4],['student',123.6,6.0,'w',-1],['office',124.9,6.5,'w',1],['elder',126.2,5.9,'s',2.6],['down',127.0,6.5,'s',-2.2]]}};
(async()=>{for(const k of ONLY){const S=SC[k];const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'landscape',season:'other',tires:'summer',quality:'high',hq:S.hq,car:'yaris'});
 const {br,pg,errs}=await open(900,540,1.2,{init:`window.__seed=s=>{Math.random=function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};window.__seed(777);if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{await pg.waitForTimeout(1500);
  const r=await pg.evaluate(async S=>{const D=window.__dojo,E=window.__ev,THREE=window.THREE;E('renderer').debug.checkShaderErrors=true;const st=E('settings');st.weather='clear';st.tod='day';D.manual=true;D.camHook=null;E('visSetView')(false);
   const i=D.LEVELS.findIndex(l=>l.key==='city'),lv=D.LEVELS[i];window.__seed(1000+i);D.startLevel(i);for(let n=0;n<20;n++)D.runFrame(1/60,D.coachPolicy());D.teleport(S.s0,0);for(let n=0;n<30;n++)D.runFrame(1/60,{thr:0,brk:1,steer:0});
   E('coachEl').hidden=true;const posAt=E('posAt'),isNew=!!D.ppl;
   const objs=[];E('world').traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&o.geometry&&o.geometry.attributes.position&&o.visible)objs.push(o);});const rc=new THREE.Raycaster();rc.camera=E('camera');
   const gy=p=>{rc.set(new THREE.Vector3(p.x,p.y+3,p.z),new THREE.Vector3(0,-1,0));const h=rc.intersectObjects(objs,false).find(h=>h.face&&h.face.normal.y>.5&&h.point.y<p.y+.45);return h?h.point.y:p.y;};
   // 改前沒有的型別：用一般大人、同樣顏色（上班族深色西裝、學生深藍、工作人員深藍工作服）
   const OLD={office:['adult',0x24262b,0x24262b],student:['adult',0x1f2638,0x5c5f66],worker:['adult',0x2b3a55,0x2b3a55]};
   const L=S.ppl.map((q,j)=>{const[t,s,d,a,dir]=q,p=posAt(s,d);let type=t,c1,c2;if(!isNew&&OLD[t]){[type,c1,c2]=OLD[t];}else if(isNew&&OLD[t]&&t!=='worker'){c1=OLD[t][1];c2=OLD[t][2];}
    const walk=a==='w';const h=walk?(S.cross?p.h+(dir>0?Math.PI/2:-Math.PI/2):p.h+(dir>0?0:Math.PI)):p.h+(dir||0);
    return{id:700+j*3,type,x:p.x,z:p.z,y:gy(p),heading:h,anim:walk?'walk':'stand',speed:walk?(t==='elder'?.8:t==='kid'?1.1:1.25):0,coat:c1,pants:c2};});
   window.__v23ped=L;const rf=n=>new Promise(r=>{let k=0;const f=()=>{if(++k>=n)r();else requestAnimationFrame(f);};requestAnimationFrame(f);});
   const a=posAt(S.cam[0],S.cam[1]),b=posAt(S.look[0],S.look[1]),cp=new THREE.Vector3(a.x,a.y+S.cam[2],a.z),tp=new THREE.Vector3(b.x,b.y+S.look[2],b.z);
   D.camHook=cam=>{cam.position.copy(cp);cam.up.set(0,1,0);cam.lookAt(tp);cam.fov=S.fov;cam.updateProjectionMatrix();};
   let s2=document.getElementById('__hqhide');if(!s2){s2=document.createElement('style');s2.id='__hqhide';document.head.appendChild(s2);}s2.textContent='*{visibility:hidden!important}canvas{visibility:visible!important}';
   E('renderer').shadowMap.needsUpdate=true;await rf(16);const R=E('renderer');R.info.autoReset=false;R.info.reset();await rf(1);const calls=R.info.render.calls,tris=R.info.render.triangles;R.info.autoReset=true;
   return{calls,tris,isNew,lvl:E('hqLevel()')};},S);
  await frames(pg,2);await pg.screenshot({path:path.join(OUT,`cmp_${TAG}_${k}.png`)});console.log(k,JSON.stringify(r));
 }finally{console.log('errs',JSON.stringify(errs.slice(0,6)));await br.close();}}})();
