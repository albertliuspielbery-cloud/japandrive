// [1.2-N5] 撞擊前後對照：每 0.1 秒一張，排成一列
// 用法：flock /home/claude/wk/chromium.lock timeout 900 node tools/n5/shots.js <tag> [場景,…]   （APP_HTML=… 指到 main 的打包拍「改前」）
// 輸出 tools/work/N5/raw/<tag>_<場景>_<k>.png
const {open,frames}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const TAG=process.argv[2]||'after';const OUT=path.join(env.WORK,'N5','raw');fs.mkdirSync(OUT,{recursive:true});
const SCN=JSON.parse(fs.readFileSync(path.join(__dirname,'scenes.json'),'utf8'));
const ONLY=(process.argv[3]||Object.keys(SCN).join(',')).split(',');
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'landscape',season:'winter',tires:'stud',quality:'high',hq:'on',car:'yaris',weather:'clear',tod:'day'});
(async()=>{const {br,pg,errs}=await open(640,360,1.5,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{for(const k of ONLY){const S=SCN[k];if(!S)continue;
  const info=await pg.evaluate(async S=>{const D=window.__dojo,E=window.__ev,THREE=window.THREE;const st=E('settings');st.weather='clear';st.tod=S.tod||'day';
   if(E("typeof hqSetLevel")==='function')E('hqSetLevel')(S.hq||'on');D.manual=true;D.camHook=null;E('visSetView')(!!S.ck);
   const i=D.LEVELS.findIndex(l=>l.key===S.lv);D.LEVELS[i].tod=S.tod||'day';D.openBrief(i);D.startLevel(i);for(let n=0;n<10;n++)D.runFrame(1/60,{thr:0,brk:1,steer:0});
   for(const t of D.TR.cars){t.active=false;t.obj.visible=false;t.wait=1e9;}
   const sim=E('sim');let tgt=null;
   if(S.npc){const T=D.TR.cars[0];T.s=S.npc[0];T.d=S.npc[1];T.v=0;T.slowUntil=1e9;T.slowV=0;T.nextSlow=1e9;T.active=true;T.obj.visible=true;T.wait=0;D.runFrame(1/60,{thr:0,brk:1,steer:0});const q=D.posAt(T.s,T.d);T.obj.position.set(q.x,q.y,q.z);T.obj.rotation.y=q.h;tgt={x:q.x,z:q.z};}
   if(S.pool){E('g19Pool')();const nc=E('G19.npc[1]');const q=D.posAt(S.pool[0],S.pool[1]);nc.visible=true;nc.position.set(q.x,q.y,q.z);nc.rotation.set(0,q.h,0);tgt={x:q.x,z:q.z};S.s0=S.pool[0];}
   if(S.at){const p=D.posAt(S.at[0],S.at[1]);tgt={x:p.x,z:p.z};}
   if(S.xz)tgt={x:S.xz[0],z:S.xz[1]};
   if(S.rail){let sB=null;for(let s=20;s<D.totalLen()-20;s+=2)if(D.g22.wallAt(s,3.82)){sB=s;break;}const p=D.posAt(sB+S.rail,3.9);tgt={x:p.x,z:p.z};S.s0=sB+S.rail;}
   if(S.ped){E('g19Pool')();const pd=E('G19.ped[0]');const p=D.posAt(S.ped[0],S.ped[1]);pd.visible=true;pd.position.set(p.x,p.y,p.z);pd.rotation.set(0,p.h+Math.PI/2,0);tgt={x:p.x,z:p.z};window.__n5ped={x:p.x,z:p.z,h:p.h,hit:false};}
   // 起點：目標往回 back m（方向：dir＝路的方向＋yaw，或從路中間朝目標）
   let fx,fz;if(S.fromRoad){const loc=E('locate')(tgt.x,tgt.z,E('locate')(tgt.x,tgt.z,Math.round(S.fromRoad)).i);const r0=D.posAt(loc.s,Math.sign(loc.d)*0.5);fx=tgt.x-r0.x;fz=tgt.z-r0.z;const l=Math.hypot(fx,fz);fx/=l;fz/=l;}
   else{const loc=E('locate')(tgt.x,tgt.z,E('locate')(tgt.x,tgt.z,Math.round(S.s0||S.at&&S.at[0]||S.npc&&S.npc[0]||0)).i);const h=loc.h+(S.yaw||0);fx=Math.sin(h);fz=Math.cos(h);}
   const back=S.back||14,x0=tgt.x-fx*back,z0=tgt.z-fz*back,l0=E('locate')(x0,z0,E('locate')(x0,z0,Math.round(S.s0||0)).i);
   Object.assign(sim,{x:x0,z:z0,psi:Math.atan2(fx,fz),u:S.kmh/3.6,v:0,r:0,speed:S.kmh/3.6,steer:0,i:l0.i,s:l0.s,d:l0.d,y:l0.y,roadH:l0.h,crashKind:'',hitVn:0});E('cam').init=false;
   // 相機：固定在世界座標（側面看撞擊點），或追車／車內
   const car=E('car');const V=new THREE.Vector3();
   if(S.side){const sx=-fz,sz=fx,sd=S.side[0],h=S.side[1],up=S.side[2]||0,cx=tgt.x+sx*sd-fx*up,cz=tgt.z+sz*sd-fz*up,y=sim.y;D.camHook=cam=>{cam.position.set(cx,y+h,cz);cam.up.set(0,1,0);cam.lookAt(tgt.x-fx*(S.look||1.5),y+0.8,tgt.z-fz*(S.look||1.5));cam.fov=S.fov||50;cam.updateProjectionMatrix();};}
   const v0=S.kmh/3.6,inp=()=>{const P=window.__n5ped;if(P&&!P.hit&&D.state()==='run'){if(E('obbHit')(E('playerOBB()'),E('mkOBB')(P.x,P.z,P.h,0.3,0.3))){P.hit=true;D.g19Crash('撞到行人',{position:{x:P.x,z:P.z}},Math.max(1.5,sim.speed));}}return{thr:sim.speed<v0?0.5:0,brk:0,steer:0};};window.__n5ped=window.__n5ped&&S.ped?window.__n5ped:null;
   // 撞上前 S.pre 秒開始拍
   const pre=S.pre||0.3,dist=Math.max(0,back-(S.gap||3)-v0*pre);let t=0;while(t<dist/v0&&D.state()==='run'){D.runFrame(1/60,inp());t+=1/60;}
   window.__n5inp=inp;return{t:+t.toFixed(2),s:+sim.s.toFixed(1),d:+sim.d.toFixed(2)};},S);
  if(!S.ui){await pg.evaluate(()=>{let s2=document.getElementById('__hqhide');if(!s2){s2=document.createElement('style');s2.id='__hqhide';document.head.appendChild(s2);}s2.textContent='*{visibility:hidden!important}canvas,#n5Flash{visibility:visible!important}';});}
  const N=S.n||10;const log=[];
  for(let f=0;f<N;f++){const r=await pg.evaluate(()=>{const D=window.__dojo,E=window.__ev;for(let n=0;n<6&&D.state()==='run';n++)D.runFrame(1/60,window.__n5inp());const s=E('sim');return{kmh:+(s.speed*3.6).toFixed(0),s:+s.s.toFixed(1),d:+s.d.toFixed(2),st:D.state()};});
   await frames(pg,2);await pg.screenshot({path:path.join(OUT,`${TAG}_${k}_${f}.png`)});log.push(r.kmh+'/'+r.st);}
  await pg.evaluate(()=>{const h=document.getElementById('__hqhide');if(h)h.textContent='';window.__dojo.camHook=null;window.__ev('visSetView')(false);});
  console.log(k,JSON.stringify(info),log.join(' '));}
 }finally{console.log('errs',JSON.stringify(errs.slice(0,10)));await br.close();}})();
