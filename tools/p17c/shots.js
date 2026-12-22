// [1.7] 截圖：node tools/p17c/shots.js <key> <hq> <out資料夾> <場景JSON陣列>
// 場景：{n:名稱, s, d, u(km/h), ck:0/1, cam:[x,y,z,tx,ty,tz,fov]（車身座標）, t:秒, pre:'頁內式子', ui:1, run:秒（教練開）}
const {open,frames}=require('../hq/lib');const fs=require('fs'),path=require('path');
const [key,hq,out,sj]=process.argv.slice(2);const SC=JSON.parse(sj);const VW=+(process.env.VW||390),VH=+(process.env.VH||844),DPR=+(process.env.DPR||2);
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'other',tires:'summer',quality:'high',hq:hq||'on',car:process.env.CAR||'yaris'});
fs.mkdirSync(out,{recursive:true});
(async()=>{const {br,pg,errs}=await open(VW,VH,DPR,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.lang',${JSON.stringify(process.env.LANG2||'zh')});localStorage.setItem('snowdojo.tabhint','1');${process.env.INIT||''}}`});
 try{for(const S of SC){const r=await pg.evaluate(async([key,hq,S])=>{const D=window.__dojo,Ev=window.__ev;const st=Ev('settings');if(st.hq!==hq)Ev('hqSetLevel')(hq);
   D.manual=true;D.camHook=null;const i=D.LEVELS.findIndex(l=>l.key===key);if(!S.keep){D.startLevel(i);for(let n=0;n<10;n++)D.runFrame(1/60,{thr:0,brk:0,steer:0});}
   Ev('visSetView')(!!S.ck);if(S.s!=null){D.teleport(S.s,(S.u||0)/3.6);const c=Ev('sim');if(S.d!=null){Ev('placeSim')(S.s,S.d,S.dpsi||0,(S.u||0)/3.6);Ev('cam').init=false;}}
   if(S.pre)Ev(S.pre);
   for(let n=0;n<(S.t||0.5)*60;n++)D.runFrame(1/60,S.inp||{thr:(S.u||0)>0?0.15:0,brk:0,steer:0});
   const car=Ev('car'),THREE=window.THREE,V=new THREE.Vector3(),T=new THREE.Vector3(),c=S.cam;
   if(c){D.camHook=cam=>{car.updateMatrixWorld(true);V.set(c[0],c[1],c[2]);car.localToWorld(V);T.set(c[3],c[4],c[5]);car.localToWorld(T);cam.position.copy(V);cam.up.set(0,1,0);cam.lookAt(T);cam.fov=c[6]||60;cam.updateProjectionMatrix();};}
   if(S.post)Ev(S.post);
   await new Promise(r=>{let n=0;const f=()=>{if(++n>=12)r();else requestAnimationFrame(f);};requestAnimationFrame(f);});
   let s2=document.getElementById('__hide');if(!s2){s2=document.createElement('style');s2.id='__hide';document.head.appendChild(s2);}s2.textContent=S.ui?'#count{display:none!important}':'*{visibility:hidden!important}canvas{visibility:visible!important}';
   return{s:+Ev('sim.s').toFixed(1),d:+Ev('sim.d').toFixed(2),dc:Ev('renderer.info.render.calls'),tri:Ev('renderer.info.render.triangles')};},[key,hq,S]);
  await frames(pg,3);await pg.screenshot({path:path.join(out,S.n+'.png')});await pg.evaluate(()=>{const h=document.getElementById('__hide');if(h)h.textContent='';window.__dojo.camHook=null;});console.log(S.n,JSON.stringify(r));}
 }catch(e){console.log('ERR',e.message);}finally{console.log('errs',JSON.stringify(errs.slice(0,8)));await br.close();}})();
