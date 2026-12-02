// [1.3-STUCK] 路邊護欄改前／改後截圖：node tools/stuck_shots.js <tag> <out資料夾> <關卡:s:側(1左/-1右)[:cam]>…（APP_HTML 指到 main 打包＝改前）
// 車子以時速 8、角度 8° 慢慢靠向路邊，貼住碰撞線後停住，追車視角（車後上方、偏路中央）拍下車和護欄。
const {open,frames}=require('./hq/lib');const fs=require('fs'),path=require('path');
const tag=process.argv[2],OUT=process.argv[3],SPECS=process.argv.slice(4);fs.mkdirSync(OUT,{recursive:true});
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:process.env.HQ||'on',car:'yaris',carColor:'red',tod:'day',weather:'clear'});
(async()=>{const {br,pg,errs}=await open(+(process.env.VW||540),+(process.env.VH||380),2,{init:`(s=>{Math.random=function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};})(777);if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{for(const sp of SPECS){const [lv,s0,sd,cm]=sp.split(':');
  const r=await pg.evaluate(async([lv,s0,sd,cm,HQ])=>{const D=window.__dojo,E=window.__ev,THREE=window.THREE;E('hqSetLevel')(HQ);const st=E('settings');st.weather='clear';st.carColor='red';st.tod='day';
   D.manual=true;D.camHook=null;try{E('visSetView')(false);}catch(e){}
   const idx=k=>D.LEVELS.findIndex(l=>l.key===k),c=()=>D.sim,place=E('placeSim'),posAt=E('posAt'),wallAt=E('wallAt'),WA=E('WA'),CRX=E('CRX');
   D.openBrief(idx(lv));D.startLevel(idx(lv));E('setTimeOfDay')('day');D.runFrame(1/60,{thr:0,brk:1,steer:0});try{for(const t of D.TR.cars){t.active=false;t.obj.visible=false;t.wait=1e9;}}catch(e){}
   try{const g=D.L()._st.g;if(g&&g.cars)for(const q of g.cars){q.on=false;if(q.obj)q.obj.visible=false;}}catch(e){}
   const s=+s0,side=+sd;place(s,1.5*side,0,3);D.runFrame(1/60,{thr:0,brk:0,steer:0});place(s,1.5*side,0.3,3);const d0=c().d;for(let i=0;i<6;i++)D.runFrame(1/60,{thr:0,brk:0,steer:0});
   const toward=(c().d>d0?1:-1)*side;let lim=null;for(let x=2.5;x<8;x+=0.01)if(wallAt(s,side*x)){lim=+x.toFixed(2);break;}
   CRX.mute=1e9;place(s-14,side*Math.max(1.5,(lim||3.85)-1.9),toward*0.14,8/3.6);let t=0,hit=null;
   while(t<6&&D.state()==='run'){D.runFrame(1/60,{thr:c().speed*3.6<8?0.25:0,brk:0,steer:0});t+=1/60;if(c().onWall&&hit==null)hit=t;if(hit!=null&&t-hit>0.5)break;}
   let tb=0;while(tb<2&&c().speed>0.05){D.runFrame(1/60,{thr:0,brk:1,steer:0});tb+=1/60;}
   const car=D.car(),V=new THREE.Vector3(),W=new THREE.Vector3();
   const cs=cm==='top'?[side*0.1,4.6,-4.2,side*1.05,0.1,0.9,42]:cm==='side'?[-side*2.6,1.7,-2.2,side*0.9,0.35,1.2,50]:[-side*1.3,2.3,-6.2,side*1.1,0.55,2.5,46];
   D.camHook=cam=>{car.updateMatrixWorld(true);V.set(cs[0],cs[1],cs[2]);car.localToWorld(V);W.set(cs[3],cs[4],cs[5]);car.localToWorld(W);cam.position.copy(V);cam.up.set(0,1,0);cam.lookAt(W);cam.fov=cs[6];cam.updateProjectionMatrix();};
   try{const LK=E('LOOK');LK.drag=null;LK.yaw=LK.pitch=LK.ty=LK.tp=0;}catch(e){}
   {let el=document.getElementById('__hqhide');if(!el){el=document.createElement('style');el.id='__hqhide';document.head.appendChild(el);}el.textContent='*{visibility:hidden!important}canvas{visibility:visible!important}';}
   await new Promise(r=>{let n=0;const f=()=>{if(++n>=16)r();else requestAnimationFrame(f);};requestAnimationFrame(f);});
   /* 車身外側到碰撞線、到護欄的距離 */
   return{lim,hit:hit!=null,d:+c().d.toFixed(2),dpsi:+(c().psi-c().roadH).toFixed(3),onWall:c().onWall,pen:+c().wallPen.toFixed(3),state:D.state(),hq:E('hqLevel()'),side:side,toward};},[lv,s0,sd,cm||'',process.env.HQ||'on']);
  await frames(pg,3);const f=path.join(OUT,`${tag}_${lv}_${s0}_${sd}${cm?'_'+cm:''}.png`);await pg.screenshot({path:f});console.log(f,JSON.stringify(r));}
 }finally{console.log('errs',JSON.stringify(errs.slice(0,5)));await br.close();}})();
