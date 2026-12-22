// [1.6.1-PPL] 交叉審查修正的測試＋對照截圖
//   node tools/ppl161/tfix.js test        （PART=pre,gnd,rider、LV=關卡:行人id,…；- ＝第一個 p* 行人）→ pre（換季節／畫質後預建看目前那組）、gnd（VIS3 行人腳貼路面、被撞倒側躺；教學關 gf1＋市區 p*）、rider（新騎士出錯時清掉半套）
//   node tools/ppl161/tfix.js shot <tag>  → 教學關行人（岐阜 gf1）走路／被撞倒 兩張 → tools/work/ppl161/gnd_<tag>_walk.png、gnd_<tag>_down.png（APP_HTML 指改前打包＝改前）
const {open,frames}=require('../hq/lib');const fs=require('fs'),path=require('path');const env=require('../lib/env');
const MODE=process.argv[2]||'test',TAG=process.argv[3]||'a';const OUT=path.join(env.WORK,'ppl161');fs.mkdirSync(OUT,{recursive:true});
const res=[];const ok=(id,c,info)=>{res.push([id,!!c]);console.log((c?'PASS':'FAIL').padEnd(5),id.padEnd(16),String(JSON.stringify(info)).slice(0,900));};
const PART=(process.env.PART||'pre,gnd,rider').split(','),LVS=(process.env.LV||'gifu:gf1,kyushu:ky2,citysnow:-').split(',').map(x=>{const[a,b]=x.split(':');return[a,b==='-'?null:b];});
const SET=JSON.stringify({agreed:'2026-10-21.1',holdPref:'landscape',season:'other',tires:'summer',quality:'high',hq:'off',car:'yaris'});
const INIT=`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}
 if(window.requestIdleCallback){const ric=window.requestIdleCallback.bind(window);window.requestIdleCallback=(cb,o)=>ric(cb,Object.assign({timeout:1000},o||{}));}`;   // 無頭軟體繪圖常常沒有閒置（同 t37）
(async()=>{const {br,pg,errs}=await open(720,1080,1,{init:INIT});
 try{await pg.waitForTimeout(1500);
  if(MODE==='test'){
   // ---- pre：選單裡換季節（冬 → 夏）、換畫質（標準 → 高）之後，閒置預建要建「目前季節＋畫質」那組 ----
   if(PART.includes('pre')){const pre=await pg.evaluate(async()=>{const D=window.__dojo,E=window.__ev;const sl=ms=>new Promise(r=>setTimeout(r,ms));
    const PL=E('PERF2_V23').filter(t=>E('PPL_TYPES').has(t));const idx=k=>D.LEVELS.findIndex(l=>l.key===k);
    const cur=()=>(E('hqLevel()')>=1?2:1)+E('n4Season()');const have=()=>{const T=E('V23C.types'),c=cur();return PL.filter(t=>T[t+'@pp'+c]).length;};
    const step=async(hq,key)=>{E(`hqSetLevel('${hq}')`);D.openMenu();D.openBrief(idx(key));for(let k=0;k<80&&have()<PL.length;k++)await sl(250);return{ck:cur(),have:have(),n:PL.length,st:D.state()};};
    const out={w1:await step('off','citysnow'),s1:await step('off','okinawa'),s2:await step('on','okinawa'),w2:await step('on','citysnow')};D.openMenu();E("hqSetLevel('off')");return out;});
   for(const k in pre)ok('pre-'+k,pre[k].have===pre[k].n&&pre[k].st==='brief',pre[k]);
   ok('pre-seasons',pre.w1.ck==='1W'&&pre.s1.ck==='1S'&&pre.s2.ck==='2S'&&pre.w2.ck==='2W',[pre.w1.ck,pre.s1.ck,pre.s2.ck,pre.w2.ck]);}
   // ---- gnd：VIS3 行人走路時原物件上下跳（0～5 cm）→ 人形腳貼路面；被撞倒 → 側躺在地上（不是站著浮 20 cm） ----
   if(PART.includes('gnd'))for(const [key,id] of LVS){
    const g=await pg.evaluate(async([key,id])=>{const D=window.__dojo,E=window.__ev;const rf=()=>new Promise(r=>requestAnimationFrame(()=>r()));
     const i=D.LEVELS.findIndex(l=>l.key===key);D.manual=true;D.startLevel(i);const lv=D.LEVELS[i];for(let k=0;k<5;k++){D.runFrame(1/60,{thr:0,brk:1,steer:0});await rf();}
     const npc=lv._st.npc||[];const n=id?npc.find(q=>q.id===id):npc.find(q=>q.kind==='ped'&&q.id.charCodeAt(0)===112);if(!n)return{err:'no npc',ids:npc.map(q=>q.id)};
     const s0=n.s,d0=n.d;D.teleport(Math.max(5,s0-22),0);
     const inst=(x,z)=>{const T=E('V23C.types');for(const k in T)for(const im of[T[k].near,T[k].far]){if(!im.userData.ppl)continue;const e=im.instanceMatrix.array;
       for(let j=0;j<im.count;j++){const b=j*16;if(Math.abs(e[b+12]-x)<1e-3&&Math.abs(e[b+14]-z)<1e-3){const L=Math.hypot(e[b+4],e[b+5],e[b+6]);return{y:e[b+13],upY:e[b+5]/L};}}}return null;};
     const gy=(x,z)=>E('locate')(x,z,Math.round(s0)).y;
     const run=async(down,N)=>{let lift=0,err=0,seen=0,upY=null,dy=null;
      for(let k=0;k<N;k++){n.hide=0;n.ph='walk';n.s=s0;n.d=d0+((k%40)-20)*.02;n.down=down?1:0;D.runFrame(1/60,{thr:0,brk:1,steer:0});await rf();
       const o=E('VIS3.objs')[n.id];const a=E('V23C.out').find(r=>r.key==='v3'+n.id);if(!o||!a)continue;const I=inst(a.x,a.z);if(!I)continue;seen++;
       const g=gy(a.x,a.z);lift=Math.max(lift,o.position.y-g);if(!down)err=Math.max(err,Math.abs(I.y-g));else{upY=I.upY;dy=I.y-g;}}
      return{seen,lift:+lift.toFixed(3),err:+err.toFixed(3),upY:upY==null?null:+upY.toFixed(2),dy:dy==null?null:+dy.toFixed(3)};};
     const walk=await run(false,60),down=await run(true,20);n.down=0;return{id:n.id,walk,down,nDown:E('PPL.stat.down')};},[key,id]);
    ok('gnd-walk-'+key,g.walk&&g.walk.seen>40&&g.walk.lift>.02&&g.walk.err<.015,g);
    ok('gnd-down-'+key,g.down&&g.down.seen>10&&Math.abs(g.down.upY)<.2&&g.down.dy>.12&&g.down.dy<.4,g.down);}
   // ---- rider：新騎士建到一半出錯（模擬：頭髮那步丟錯誤）→ 跟原本的騎士一模一樣（沒有多半套） ----
   if(PART.includes('rider')){const rd=await pg.evaluate(()=>window.__ev(`(()=>{const b0=new MvB();PPL.on=false;try{mvRiderGeo(b0,1);}finally{PPL.on=true;}
     const o=pplHairCap;let b1;pplHairCap=function(){throw new Error('tfix-sim');};try{b1=new MvB();mvRiderGeo(b1,1);}finally{pplHairCap=o;}
     const b2=new MvB();mvRiderGeo(b2,1);return{n0:b0.b.P.length,a0:b0.A.length,c0:b0.b.C.length,n1:b1.b.P.length,a1:b1.A.length,c1:b1.b.C.length,n2:b2.b.P.length,undo:PPL.stat.riderUndo,g:b1.build().attributes.position.count};})()`));
   ok('rider-undo',rd.n1===rd.n0&&rd.a1===rd.a0&&rd.c1===rd.c0&&rd.n2!==rd.n0&&rd.undo>=1&&rd.g*3===rd.n0,rd);}
  }else{
   // ---- shot：岐阜斑馬線的行人 gf1，側面低機位；走路（原物件跳最高時）、被撞倒 ----
   for(const ph of['walk','down']){
    const r=await pg.evaluate(async ph=>{const D=window.__dojo,E=window.__ev,THREE=window.THREE;const rf=()=>new Promise(r=>requestAnimationFrame(()=>r()));
     const st=E('settings');st.weather='clear';st.tod='day';const i=D.LEVELS.findIndex(l=>l.key==='gifu');D.manual=true;D.camHook=null;E('visSetView')(false);D.startLevel(i);const lv=D.LEVELS[i];
     for(let k=0;k<5;k++){D.runFrame(1/60,{thr:0,brk:1,steer:0});await rf();}
     const n=lv._st.npc.find(q=>q.id==='gf1');const s0=n.s,d0=-2.2;D.teleport(s0-7,0);E('coachEl').hidden=true;
     const posAt=E('posAt'),a=posAt(s0+.85,d0-3.6),b=posAt(s0+.85,d0),cp=new THREE.Vector3(a.x,a.y+.8,a.z),tp=new THREE.Vector3(b.x,b.y+.7,b.z);   // 鏡頭再遠就進到路邊雪牆裡
     D.camHook=cam=>{cam.position.copy(cp);cam.up.set(0,1,0);cam.lookAt(tp);cam.fov=56;cam.updateProjectionMatrix();};
     let s2=document.getElementById('__hqhide');if(!s2){s2=document.createElement('style');s2.id='__hqhide';document.head.appendChild(s2);}s2.textContent='*{visibility:hidden!important}canvas{visibility:visible!important}';
     const set=()=>{n.hide=0;n.ph='walk';n.s=s0;n.d=d0;n.v=0;n.down=ph==='down'?1:0;};
     for(let k=0;k<20;k++){set();D.runFrame(1/60,{thr:0,brk:1,steer:0});await rf();}
     const o=E('VIS3.objs')[n.id],g=()=>o.position.y-E('locate')(o.position.x,o.position.z,Math.round(s0)).y;
     // 走路：等原物件跳到最高（≥4.5 cm）才停畫面；倒地：停在 +20 cm
     const raf=window.requestAnimationFrame;let lift=0;
     for(let k=0;k<240;k++){set();D.runFrame(1/60,{thr:0,brk:1,steer:0});await rf();lift=g();if(ph==='down'||lift>.045)break;}
     window.requestAnimationFrame=()=>0;await new Promise(r=>setTimeout(r,120));lift=g();
     return{lift:+lift.toFixed(3),isFix:!!E('typeof pplLift==="function"'),raf:!!raf};},ph);
    await pg.screenshot({path:path.join(OUT,`gnd_${TAG}_${ph}.png`)});console.log(ph,JSON.stringify(r));
    await pg.evaluate(()=>location.reload());await pg.waitForFunction(()=>window.__dojo&&window.__ev,null,{timeout:300000});await pg.waitForTimeout(1200);}
  }
 }catch(e){console.log('ERR',e.stack);ok('no-exception',false,String(e));}
 finally{const pe=errs.filter(e=>!/tfix-sim|ppl161 rider|\[1\.6\.1-PPL\] rider/.test(e));if(MODE==='test')ok('page-errors',!pe.length,pe.slice(0,6));
  const f=res.filter(r=>!r[1]).length;console.log('SUMMARY',res.length-f+'/'+res.length,f?'FAIL '+res.filter(r=>!r[1]).map(r=>r[0]).join(','):'');await br.close();}})();
