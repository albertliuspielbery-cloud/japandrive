// [1.3-SHADOW] 開車時影子晃動的回歸測試（使用者回報：iPhone 1.3，札幌路線，流星車，「影子一直晃，很暈，所有車都一樣」）
// 每種設定（畫質 標準／高畫質／極高 × 效能等級 QL.lvl 0／1／2）在札幌開直線＋左右轉向，逐幀量：
//  static  靜態物件的影子：固定世界點投影到陰影圖的「texel 小數位置」每幀變化（只以整數 texel 跳＝0；不是 0 就是影子邊緣在爬動、閃）
//  car     玩家車影跟車身差多少：車身現在的位置 − 陰影圖上次畫車時的位置（m）；跟著車走的地面暗影則量它中心離「應該在的位置」多遠
//  npc     路上其他車同上（m）
//  flip    車在「真陰影／地面暗影」之間切換的次數（邊界來回跳會閃）
//  shPass  每幀陰影 pass 次數、陰影 pass 的 draw call、整幀 draw call（不能比 main 多）
// 亂數固定（路上車款每次一樣），改前改後 draw call 才能比。
// 用法：node tools/suites/tshadow13.js（用 App 打包 app/www/index.html；先 python3 app/mkapp.py）
//   APP_HTML=<main 的打包> BASE=1 只量不判定（改前數字）；HQS=off,on,ultra LVLS=0,1,2 LV=sapporo DT=60（每秒幀數）OUT=<json>
const fs=require('fs'),path=require('path');process.chdir(__dirname+'/../work');
const {open}=require('../hq/lib');
const HQS=(process.env.HQS||'off,on,ultra').split(','),LVLS=(process.env.LVLS||'0,1,2').split(',').map(Number),LV=process.env.LV||'sapporo',FPS=+(process.env.DT||60),BASE=!!process.env.BASE;
const OUT=/\.json$/.test(process.env.OUT||'')?process.env.OUT:path.join(__dirname,'../work/tshadow13'+(BASE?'_base':'')+'.json');
const res=[];const ok=(id,cond,info)=>{res.push([id,!!cond]);console.log((cond?'PASS':'FAIL').padEnd(5),id.padEnd(26),info==null?'':JSON.stringify(info).slice(0,600));};
const SET=JSON.stringify({agreed:'2026-10-21.1',region:'tw',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:'off',car:'ryusei',weather:'clear',tod:'day'});
const PROBE=`window.__shp=function(){if(window.__SH)return;const SM=renderer.shadowMap,orig=SM.render;const S=window.__SH={n:0,calls:0,objs:[]};
 SM.render=function(l,s,c){if(!(SM.enabled&&(SM.autoUpdate||SM.needsUpdate)&&l.length&&l.some(x=>x.castShadow)))return orig.apply(this,arguments);
  const c0=renderer.info.render.calls;for(const o of S.objs){if(!o)continue;o.updateMatrixWorld(true);(o.userData.__shP||(o.userData.__shP=new THREE.Vector3())).setFromMatrixPosition(o.matrixWorld);}
  const r=orig.apply(this,arguments);S.n++;S.calls+=renderer.info.render.calls-c0;return r;};};
window.__shm=function(W){const S=window.__SH,sh=sun.shadow,M=sh.matrix,ms=sh.mapSize.x,v=new THREE.Vector3(),out={ph:[],car:null,npc:0,ms};
 for(const w of W){v.set(w[0],w[1],w[2]).applyMatrix4(M);out.ph.push([v.x*ms,v.y*ms]);}
 const real=o=>{const ci=o&&o.userData.visCast;return !!ci&&(ci.m13!=null?ci.m13==='real':ci.on);},sun13=o=>typeof shd13Err==='function'?shd13Err(o):null;
 // 真陰影：車身現在位置 − 陰影圖上次畫這台車時的位置；地面暗影（[1.3-SHADOW]）：暗影跟車身的世界矩陣差多少；圓形暗影是車的子物件，不算
 const lag=o=>{if(real(o)){if(!o.userData.__shP)return null;const p=new THREE.Vector3().setFromMatrixPosition(o.matrixWorld);return Math.hypot(p.x-o.userData.__shP.x,p.z-o.userData.__shP.z);}return sun13(o);};
 out.car=lag(car);for(const t of TR.cars){if(!t.active)continue;const l=lag(t.obj);if(l!=null)out.npc=Math.max(out.npc,l);}
 out.carOn=real(car);out.carBlob=sun13(car)!=null;return out;};`;
(async()=>{const {br,pg,errs}=await open(390,844,1,{init:`window.__seed=s=>{Math.random=function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};window.__seed(777);if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
 await pg.evaluate(c=>window.__ev(c),PROBE);const all={};
 for(const hq of HQS)for(const lvl of LVLS){
  const r=await pg.evaluate(([hq,lvl,LV,FPS])=>{const E=window.__ev,D=window.__dojo;D.manual=true;const st=E('settings');st.weather='clear';st.tod='day';
   E(`settings.hq='${hq}';HQL.drop=0;hqRefresh()`);try{E('gameSelectCar')('ryusei');}catch(e){}
   const idx=D.LEVELS.findIndex(l=>l.key===LV);E('QL.apply(0);QL.floor=0');D.openBrief(idx);D.startLevel(idx);E(`QL.apply(${lvl});QL.cool=1e9`);window.__shp();
   const S=window.__SH,R=E('renderer'),dt=1/FPS;D.g22.placeSim(260,1.6,45/3.6,0);E('cam.init=false');
   const step=inp=>{D.runFrame(dt,inp);S.objs=[E('car'),...E('TR.cars').map(t=>t.obj)];E(`updateCarVisual(${dt},performance.now());if(TR.on)trafficVisual(${dt});updateCamera(${dt},false)`);
    R.info.autoReset=false;R.info.reset();const n0=S.n,c0=S.calls;E('renderer.render(scene,camera)');R.info.autoReset=true;return{calls:R.info.render.calls,shN:S.n-n0,shC:S.calls-c0};};
   // 路上一定有車：一台前車（同車道前方 16 m）、一台對向車（前方 60 m 迎面而來）
   E(`buildTraffic();TR.on=true;for(const t of TR.cars){t.active=false;t.obj.visible=false;t.wait=1e9;}
    {const a=TR.cars.find(t=>t.dir>0),b=TR.cars.find(t=>t.dir<0);a.s=sim.s+16;a.v=45/KMH;a.active=true;a.obj.visible=true;a.nextSlow=1e9;b.s=sim.s+60;b.vBase=b.v=40/KMH;b.active=true;b.obj.visible=true;}`);
   E("if(typeof HQ2!=='undefined'&&HQ2.R){HQ2.R.tick=0;HQ2.R.face=0;}");   // 極高即時反射每幀畫哪一面固定（draw call 才能比）
   for(let i=0;i<20;i++)step({thr:.2,brk:0,steer:0});   // 暖機
   const p0=E('[sim.x,sim.y,sim.z]'),W=[[p0[0]+6,p0[1],p0[2]+4],[p0[0]-9,p0[1],p0[2]+15],[p0[0]+20,p0[1],p0[2]-11]];
   const fr=[];let t=0,flip=0,prevOn=null;const N=Math.round(FPS*3.2);
   for(let i=0;i<N&&D.state()==='run';i++){t+=dt;let inp;try{inp=E('coachPolicy()');}catch(e){inp={thr:.2,brk:0,steer:0};}
    const gap=E('(()=>{const a=TR.cars.find(t=>t.dir>0&&t.active);return a?a.s-sim.s-a.half-playerHalf():99;})()');
    inp=Object.assign({},inp,{thr:E('sim.speed')*3.6<45&&gap>10?.35:0,brk:gap<7?.4:0});if(t>1.4)inp.steer=(inp.steer||0)+.18*Math.sin((t-1.4)*2.6);   // 前段直線，後段左右轉
    const s=step(inp),m=window.__shm(W);if(prevOn!=null&&m.carOn!==prevOn)flip++;prevOn=m.carOn;fr.push(Object.assign(m,s,{kmh:E('sim.speed')*3.6,psi:E('sim.psi')}));}
   const ph=[];for(let i=1;i<fr.length;i++){let mx=0;for(let k=0;k<W.length;k++)for(let a=0;a<2;a++){const d=fr[i].ph[k][a]-fr[i-1].ph[k][a];const f=Math.abs(d-Math.round(d));mx=Math.max(mx,f);}ph.push(mx);}
   const cl=fr.map(f=>f.car).filter(x=>x!=null),jit=[];for(let i=1;i<cl.length;i++)jit.push(Math.abs(cl[i]-cl[i-1]));
   const av=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0,mx=a=>a.length?Math.max(...a):0,r3=x=>Math.round(x*1000)/1000;
   return{frames:fr.length,state:D.state(),ql:E('QL.lvl'),hqL:E('hqLevel()'),ms:fr.length?fr[fr.length-1].ms:0,shAct:E('VIS2.shAct'),
    staticJumpMax:r3(mx(ph)),staticJumpFrames:ph.filter(x=>x>.01).length,carLagMax:r3(mx(cl)),carLagMean:r3(av(cl)),carJitter:r3(av(jit)),npcLagMax:r3(mx(fr.map(f=>f.npc))),
    carReal:fr.filter(f=>f.carOn).length,carBlob:fr.filter(f=>f.carBlob).length,flip,shPassPerFrame:r3(av(fr.map(f=>f.shN))),shCallsPerFrame:r3(av(fr.map(f=>f.shC))),callsPerFrame:r3(av(fr.map(f=>f.calls))),
    kmh:[Math.round(mx(fr.map(f=>f.kmh))),Math.round(Math.min(...fr.map(f=>f.kmh)))],trace:fr.filter((f,i)=>i%24===0).map(f=>Math.round(f.kmh)+'/'+(f.npc||0).toFixed(2))};},[hq,lvl,LV,FPS]);
  const id=`${hq} ql${lvl}`;all[id]=r;
  if(BASE)console.log('BASE ',id.padEnd(12),JSON.stringify(r));
  else{const b=(()=>{try{return JSON.parse(fs.readFileSync(path.join(path.dirname(OUT),'tshadow13_base.json'),'utf8'))[id];}catch(e){return null;}})();
   ok('static '+id,!r.shAct||r.staticJumpMax<.01,{jump:r.staticJumpMax,n:r.staticJumpFrames,base:b&&b.staticJumpMax});
   ok('car '+id,(r.ql<2||r.carBlob===r.frames)&&r.carLagMax<.02&&r.flip===0&&r.frames>=FPS*3&&r.state==='run',{lagMax:r.carLagMax,jit:r.carJitter,real:r.carReal,blob:r.carBlob,flip:r.flip,base:b&&[b.carLagMax,b.carJitter],kmh:r.kmh});
   ok('npc '+id,r.npcLagMax<.02,{lag:r.npcLagMax,base:b&&b.npcLagMax});
   ok('cost '+id,!b||(r.shPassPerFrame<=b.shPassPerFrame+.01&&r.shCallsPerFrame<=b.shCallsPerFrame+.5&&r.callsPerFrame<=b.callsPerFrame+2),{pass:r.shPassPerFrame,shCalls:r.shCallsPerFrame,calls:r.callsPerFrame,base:b&&[b.shPassPerFrame,b.shCallsPerFrame,b.callsPerFrame]});}}
 {let prev={};try{prev=JSON.parse(fs.readFileSync(OUT,'utf8'));}catch(e){}fs.writeFileSync(OUT,JSON.stringify(Object.assign(prev,all),null,1));}   // 分次跑（HQS／LVLS）時合併
 if(!BASE)ok('no page errors',!errs.length,errs.slice(0,5));else console.log('errs',JSON.stringify(errs.slice(0,5)));
 const nf=res.filter(r=>!r[1]).length;console.log(`tshadow13: ${res.length-nf}/${res.length} PASS → ${OUT}`);await br.close();process.exit(nf?1:0);})();
