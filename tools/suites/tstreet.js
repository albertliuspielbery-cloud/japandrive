// [1.3-STREET] 街景小物件與路面細節的回歸測試（App 打包 app/www/index.html；先 python3 app/mkapp.py）
// 檢查：
//  1 每關 × 高畫質：新物件有建出來（路邊物件區塊或路面貼花）；標準畫質：完全沒有（群組不在場景、沒有碰撞盒）
//  2 draw call 預算：同一個位置，新群組開／關的 draw call 差 ≤ 8（高畫質）
//  3 看得到＝撞得到：玩家 60 m 內每個可撞物件的碰撞盒，都有一塊「在場景裡、可見、沒被視窗剔除」的網格在同一個位置畫出來（頂點離盒子中心 ≤ 0.6 m）
//  4 可撞物件真的撞得到：找一個車開得到的物件，從 6 m 前慢慢開過去 → 被擋住（不穿過）；
//    中途切到標準畫質（物件隱藏）→ 碰撞也一起拿掉（同一個位置開得過去）
//  5 沒有頁面錯誤
// 用法：CHROMIUM=… flock /home/claude/wk/chromium.lock node tools/suites/tstreet.js   （LV=city,biei 只跑部分；HQS=on,ultra 預設 on，另跑 ultra 兩關）
const {open}=require('../hq/lib');
const res=[];const ok=(id,cond,info)=>{res.push([id,!!cond]);console.log((cond?'PASS':'FAIL').padEnd(5),id.padEnd(34),info==null?'':JSON.stringify(info).slice(0,600));};
const SET=JSON.stringify({agreed:'2026-10-21.1',region:'tw',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:'on',car:'yaris'});
const HELP=`window.__st={
 start(key,hq,keep){const E=window.__ev,D=window.__dojo;D.manual=true;E("settings.hq='"+hq+"';HQL.drop=0;hqRefresh()");const i=D.LEVELS.findIndex(l=>l.key===key);D.openBrief(i);if(!keep)E('disposeWorld()');D.startLevel(i);   // 每次重建世界（＝下一關開始）
  for(let n=0;n<4;n++)D.runFrame(1/60,{thr:0,brk:1,steer:0});return E('hqLevel()');},
 frame(){const E=window.__ev;E('visFrame&&0');E('stFrame2()');},
 // 每個路邊物件（ST.dbg：[種類,s,d]）與碰撞盒對應的網格（找頂點最接近物件位置的那塊）
 map(){const E=window.__ev,ST=E('ST');const L=[];for(const[k,s,d]of ST.dbg){const p=E('posAt('+s+','+d+')');L.push({st:k,x:p.x,z:p.z,s});}
  for(const B of ST.boxes)L.push({st:'box:'+B.st,x:B.x,z:B.z,s:B.s0});
  for(const o of L){let best=null,bd=1e9;for(const m of ST.chunks){const P=m.geometry.attributes.position.array;for(let i=0;i<P.length;i+=3){const d=Math.hypot(P[i]-o.x,P[i+2]-o.z);if(d<bd){bd=d;best=m;}}}o.m=best;o.d=bd;}
  window.__stM=L;return L.length;},
 near(R){const E=window.__ev,sim=E('sim'),scene=E('scene');const out=[];let n=0;
  for(const o of window.__stM){if(Math.hypot(o.x-sim.x,o.z-sim.z)>R)continue;n++;if(!o.m){out.push(o.st+':noMesh');continue;}
   if(o.d>0.6)out.push(o.st+':drawnAt+'+o.d.toFixed(2));let p=o.m,ok=true;while(p&&p!==scene){if(!p.visible)ok=false;p=p.parent;}if(p!==scene)out.push(o.st+':notInScene');else if(!ok)out.push(o.st+':hidden@s'+Math.round(o.s)+'/car'+Math.round(sim.s));}
  return{n,bad:out};},
 // 會撞到的物件：車開得到（同 N5 reach）就一定要有碰撞盒；開不到就不用
 reach(){const E=window.__ev,ST=E('ST');const bad=[];let reachN=0,n=0;
  for(const[k,s,d]of ST.dbg){if(!['pole','mirror','mail','bus','vend'].includes(k))continue;n++;const p=E('posAt('+s+','+d+')');let r=false;
   const rr={pole:.2,mirror:.06,mail:.28,bus:.3,vend:1.0}[k];for(const[a,b]of[[0,0],[rr,0],[-rr,0],[0,rr],[0,-rr]]){const ok=E('(()=>{const l=locate('+(p.x+a)+','+(p.z+b)+','+s+');if(Math.abs(l.d)>OPEN_D+3)return false;let w=wallAt(l.s,l.d);if(w&&WA.kind==="snow"&&WA.p<0.45)w=false;return !w;})()');if(ok)r=true;}
   if(!r)continue;reachN++;if(!ST.boxes.some(B=>Math.hypot(B.x-p.x,B.z-p.z)<(k==='vend'?3:0.8)))bad.push(k+'@'+s);}
  return{n,reachN,bad};},
 // 這一幀新網格畫了幾次（onBeforeRender 計數，不受其他動態物件影響）＋三角形
 calls(){const E=window.__ev,R=E('renderer'),scene=E('scene'),camera=E('camera'),ST=E('ST');E('updateCamera(1/60,false)');camera.updateMatrixWorld(true);
  const ms=[...ST.chunks,ST.dec,ST.glow].filter(Boolean);let n=0,t=0;for(const m of ms)m.onBeforeRender=function(){n++;const g=this.geometry,c=g.drawRange.count===Infinity?g.attributes.position.count:Math.min(g.drawRange.count,g.attributes.position.count);t+=c/3;};
  R.info.autoReset=false;R.info.reset();R.render(scene,camera);const tot=R.info.render.calls,tt=R.info.render.triangles;R.info.autoReset=true;for(const m of ms)m.onBeforeRender=function(){};
  return{dc:n,dt:Math.round(t),on:[tot,tt]};}};`;
(async()=>{const {br,pg,errs}=await open(390,844,1,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
 await pg.evaluate(h=>window.__ev(h),HELP);
 const only=(process.env.LV||'').split(',').filter(Boolean);
 const keys=(await pg.evaluate(()=>window.__dojo.LEVELS.filter(l=>!l.quiz&&!l.quizBank&&!l.pad).map(l=>l.key))).filter(k=>!only.length||only.includes(k));
 for(const key of keys)for(const hq of (key==='citysnow'||key==='city'?['on','ultra']:['on'])){
  const r=await pg.evaluate(([key,hq])=>{const E=window.__ev,S=window.__st;const lvl=S.start(key,hq);const st=E('ST.stats');if(!st)return{lvl,none:1};
   S.map();const TL=E('totalLen');const spots=[];const bad={};let maxDc=0,maxDt=0,nearN=0;
   for(const f of[.08,.3,.5,.7,.9]){const s=Math.max(5,TL*f);E('placeSim('+s+',1.5,0,0)');E('stFrame2()');for(let n=0;n<30;n++)E('updateCamera(1/60,false)');const c=S.calls();maxDc=Math.max(maxDc,c.dc);maxDt=Math.max(maxDt,c.dt);spots.push([Math.round(s),c.dc,c.dt,c.on[0],c.on[1]]);
    const q=S.near(60);nearN+=q.n;for(const x of q.bad)bad[x]=(bad[x]||0)+1;}
   const rc=S.reach();
   return{lvl,cnt:st.cnt,chunks:st.chunks,dec:st.dec,glow:st.glow,boxes:st.boxes,tris:st.tris,ms:st.ms,maxDc,maxDt,nearN,bad,spots,rc};},[key,hq]);
  const built=r.none?false:(r.chunks+r.dec)>0;
  ok(`${key} ${hq} built`,built&&r.lvl>=1,{lvl:r.lvl,cnt:r.cnt,chunks:r.chunks,dec:r.dec,glow:r.glow,boxes:r.boxes,tris:r.tris,ms:r.ms});
  if(!built)continue;
  ok(`${key} ${hq} drawcalls<=8`,r.maxDc<=8,{maxDc:r.maxDc,maxDt:r.maxDt,spots:r.spots});
  ok(`${key} ${hq} near visible`,!Object.keys(r.bad).length,{nearN:r.nearN,bad:r.bad});
  ok(`${key} ${hq} reachable→collide`,!r.rc.bad.length,r.rc);
  // 標準畫質：沒有
  if(hq==='on'){const o=await pg.evaluate(key=>{const E=window.__ev,S=window.__st;const lvl=S.start(key,'off');return{lvl,grp:!!E('ST.grp'),inWorld:!!(E('ST.grp')&&E('ST.grp').parent),boxes:E('ST.boxes.length'),on:E('stOn()')};},key);
   ok(`${key} off nothing`,o.lvl===0&&!o.inWorld&&!o.boxes&&!o.on,o);}}
 // 4 碰撞的接法：在路肩放一個測試盒（走 ST.boxes／ST.bk，和真的物件同一條路），開過去要被擋住；中途切到標準畫質 → 物件隱藏、碰撞也拿掉
 for(const key of ['city','biei','karuizawa'].filter(k=>keys.includes(k))){const r=await pg.evaluate(key=>{const E=window.__ev,S=window.__st,D=window.__dojo;
   const inject=s=>E(`(()=>{const s=${s},p=posAt(s,2.8);const B=mkOBB(p.x,p.z,p.h,.2,.2);B.kind='pole';B.r=.29;B.s0=s-.3;B.s1=s+.3;B.h=10;B.st='test';ST.boxes.push(B);
     for(let k=Math.floor((B.s0-2)/10);k<=Math.floor((B.s1+2)/10);k++){let a=ST.bk.get(k);if(!a)ST.bk.set(k,a=[]);a.push(B);}return 1;})()`);
   const drive=s=>{E('placeSim('+(s-7)+',2.8,0,'+(9/3.6)+')');E('N5.lastHit=null');let pass=false,maxS=-1;
    for(let i=0;i<320&&D.state()==='run';i++){D.runFrame(1/60,{thr:.15,brk:0,steer:0});E('stFrame2()');const c=E('sim');maxS=Math.max(maxS,c.s);if(c.s>s+0.6)pass=true;}
    return{pass,maxS:+maxS.toFixed(2),hit:E('N5.lastHit?N5.lastHit.kind:null'),state:D.state()};};
   S.start(key,'on');const s=Math.round(E('totalLen')*0.45);let free=true;for(let x=s-10;x<s+3;x++)if(E('inCrossing('+x+')||inBridge('+x+')'))free=false;
   inject(s);const a=drive(s);
   S.start(key,'on',true);inject(s);E("hqSetLevel('off')");D.runFrame(1/60,{thr:0,brk:1,steer:0});E('stFrame2()');const vis=E('ST.grp?ST.grp.visible:false'),on=E('stOn()');const b=drive(s);
   return{s,free,a,vis,on,b};},key);
  ok(`${key} collide on`,r.a&&!r.a.pass&&r.a.hit==='static',r);
  ok(`${key} off→no collide`,!r.vis&&!r.on&&r.b&&r.b.pass,{vis:r.vis,on:r.on,b:r.b});}
 ok('no page errors',!errs.length,errs.slice(0,5));
 const f=res.filter(x=>!x[1]);console.log('SUMMARY',res.length-f.length+'/'+res.length,f.map(x=>x[0]).join(' | '));
 await br.close();})();
