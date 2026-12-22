// [1.6-REST] NPC 車子彼此不能穿過去（使用者回報：路上的車子會互相穿過）
// 用法（App 打包，先 python3 app/mkapp.py）：flock /home/claude/wk/chromium.lock node tools/suites/tnpc16.js
//   LV=關卡,…（預設下面那串）、SEC=每關秒數（預設 70）、HQ=off、OFF=1 關掉 [1.6-REST] 的車距修正（量改前）
// 做法：每關從幾個位置開始，教練自動駕駛開 SEC 秒（每幀 1/60 s），每幀收集所有看得到、會動的 NPC 車的碰撞框：
//   newCar 建的車（車流、路線車、路口來車、停著的車…）用 [1.3-DMG]/N5 的 n5CarOBB（中心盒與車身盒的交集、內縮 3 cm）、
//   大車（公車、貨車、除雪車）用遊戲判定用的盒子（visNpcOBB／GT 的 4.4×1.25 m）。
//   任兩台（至少一台這幀有動）碰撞框重疊深度 > 0.15 m 就算穿過去（0.15 m：碰撞框是外形的近似，車頭／車尾圓角、後照鏡外的空隙）。
//   無限路兩關另外插一台從後方鳴笛接近的救護車（開 40 秒；救護車／消防車／警車也算進碰撞框，它前面的車要讓到路邊、後面的排隊）。
//   有路口的關卡（市區、交通規則練習、路口鏡面冰、市區大雪、無限路小鎮的號誌）從每個路口前 70 m 開始。
//   每個起點前 60% 時間教練自動駕駛、後 40% 停在路上（後面的車要排隊、對向超車要讓）。同時量 runFrame 平均時間（ms）與車距整理本身的時間。
const {open}=require('../hq/lib');
const res=[];const ok=(id,cond,info)=>{res.push([id,!!cond]);console.log((cond?'PASS':'FAIL').padEnd(5),id.padEnd(30),info==null?'':JSON.stringify(info).slice(0,700));};
const LVS=(process.env.LV||'endless,endless_s,karuizawa,sapporo,biei,gifu,fuji,kyoto,okinawa,kyushu,nikko,city,hwy,rain,citysnow,rules,cross,park').split(','),SEC=+(process.env.SEC||70),HQ=process.env.HQ||'off',TOL=.15;
const SET=JSON.stringify({agreed:'2026-10-21.1',region:'tw',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:'off',car:'yaris',tod:'day',weather:'clear'});
(async()=>{const {br,pg,errs}=await open(430,932,1,{init:`window.__seed=s=>{Math.random=function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};window.__seed(777);if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');localStorage.setItem('snowdojo.lang','zh');}`});
 try{await pg.waitForTimeout(1500);await pg.evaluate(([hq,off,process_nodg])=>{const E=window.__ev;E('hqSetLevel')(hq);if(off&&window.__dojo.rest16)window.__dojo.rest16.R16.npcOn=false;if(process_nodg&&window.__dojo.rest16)window.__dojo.rest16.R16.dodgeOn=false;},[HQ,!!process.env.OFF,!!process.env.NODODGE]);
  for(const key0 of LVS){const r=await pg.evaluate(async([key0,SEC,TOL,process_dbg])=>{const D=window.__dojo,E=window.__ev;D.manual=true;const sum=key0==='endless_s',key=sum?'endless':key0;
    const i=D.LEVELS.findIndex(l=>l.key===key);if(i<0)return{missing:true};E('settings').season=sum?'other':'winter';try{E('g19SeasonSet')(sum?'other':'winter');}catch(e){}
    E('QL.sample=function(){}');window.__seed(1000+i);if(key==='endless')E('endlessSeedNext='+(sum?3434:4242));D.openBrief(i);if(key==='endless')E('endlessSeedNext='+(sum?3434:4242));D.startLevel(i);
    const N5=E('N5'),n5Root=E('n5Root'),n5Pos=E('n5Pos'),n5CarOBB=E('n5CarOBB'),obbHit=E('obbHit'),mkOBB=E('mkOBB'),posAt=E('posAt'),car=E('car'),GG=E('GG'),GT=E('GT'),VIS3=E('VIS3'),visNpcOBB=E('visNpcOBB');
    const last=new Map(),bad=new Map();let ambF=0,frames=0,maxD=0,rf=0,nveh=0;const raf=()=>new Promise(r=>requestAnimationFrame(r));
    const kindOf=o=>{const st=D.L()._st;if(E('TR').cars.some(t=>t.obj===o))return'TR';if(st&&st.npc){for(const n of st.npc)if(VIS3.objs[n.id]===o)return'V3:'+n.kind+(n.dir<0?'-':'+')+(n.park?'P':'')+(n.cross?'X':'');}try{if(E('G19').npc.includes(o))return'G19';}catch(e){}return'car';};
    const collect=()=>{const out=[];const st=D.L()._st;
     for(let k=N5.cars.length-1;k>=0;k--){const o=N5.cars[k].deref();if(!o||o===car||o===GG.objB||o===GG.objR||!o.userData.dims||!n5Root(o))continue;const p=n5Pos(o);out.push({o,B:n5CarOBB(o,p.x,p.z,o.rotation.y),x:p.x,z:p.z});}
     if(st&&st.npc)for(const n of st.npc){if(n.hide||!(n.kind==='bus'||n.kind==='truck'||n.kind==='stk'))continue;const o=VIS3.objs[n.id];if(!o||(o.userData.dims&&!o.userData.visBig)||!n5Root(o))continue;const B=visNpcOBB(n);out.push({o,B,x:B.x,z:B.z,big:'V3:'+n.kind});}
     try{const PL=E('g23Pool')();for(const k of['amb','fire','pol']){const o=PL&&PL[k];if(o&&o.isObject3D&&n5Root(o))ambF++;if(o&&o.isObject3D&&n5Root(o)&&!out.some(v=>v.o===o)){const p=n5Pos(o),D=o.userData&&o.userData.dims;out.push({o,B:D&&D.len?n5CarOBB(o,p.x,p.z,o.rotation.y):mkOBB(p.x,p.z,o.rotation.y,2.75,.92),x:p.x,z:p.z,big:'EMG:'+k});}}}catch(e){}
     const T=GT.truck;if(T&&T.active&&T.obj&&T.obj.visible){const p=posAt(T.s,T.d);out.push({o:T.obj,B:mkOBB(p.x,p.z,p.h,T.half,T.hw),x:p.x,z:p.z,big:'GT:'+T.kind});}
     return out;};
    // 有路口（號誌、止まれ、右轉、路口來車）的關卡：從每個路口前 70 m 開始（最多 4 個），其餘照路線長度取 3 點
    const total=E('totalLen'),GRU=E('GRU'),lv=D.L();let sp=(GRU.spots||[]).filter(q=>/^(stop|signal|rturn|lturn|cross)$/.test(q.k)).map(q=>q.s);
    for(const k of['X1','X2','X','CW','BUS'])if(typeof lv[k]==='number')sp.push(lv[k]);try{for(const e of E('G23').ev||[])if(e.k==='signal'||e.k==='xwalk')sp.push(e.s);}catch(e){}
    sp=[...new Set(sp.map(x=>Math.round(x)))].filter(x=>x>80&&x<total-60).sort((a,b)=>a-b);if(sp.length>4)sp=[sp[0],sp[Math.floor(sp.length/3)],sp[Math.floor(sp.length*2/3)],sp[sp.length-1]];
    const starts=sp.length?sp.map(x=>x-70):[.08,.35,.62].map(f=>Math.round(total*f));
    const runs=starts.map(s0=>({s0}));if(key==='endless')runs.push({s0:Math.round(total*.45),amb:1});
    for(const R0 of runs){const s0=R0.s0;if(D.state()!=='run'){D.startLevel(i);}D.teleport(s0,30/3.6);for(let n=0;n<30;n++)D.runFrame(1/60,D.coachPolicy());last.clear();if(R0.amb){try{E('G23').ev.push({k:'amb',s:D.sim.s+3,fire:false});}catch(e){}}
     const NF=R0.amb?40*60:SEC*60/starts.length;for(let f=0;f<NF;f++){if(D.state()!=='run')break;const a=performance.now();D.runFrame(1/60,f<NF*.6?D.coachPolicy():{thr:0,brk:1,steer:0});rf+=performance.now()-a;frames++;if(f%20===0)await raf();
      const V=collect();nveh=Math.max(nveh,V.length);for(const v of V){const L0=last.get(v.o);v.mv=!L0||Math.hypot(L0[0]-v.x,L0[1]-v.z)>1e-4;}last.clear();for(const v of V)last.set(v.o,[v.x,v.z]);
      for(let a2=0;a2<V.length;a2++)for(let b=a2+1;b<V.length;b++){const A=V[a2],B=V[b];if(!A.mv&&!B.mv)continue;if((A.x-B.x)**2+(A.z-B.z)**2>14*14)continue;const h=obbHit(A.B,B.B);if(!h||h.depth<=TOL)continue;
       maxD=Math.max(maxD,h.depth);const ka=A.big||kindOf(A.o),kb=B.big||kindOf(B.o),key=[ka,kb].sort().join('×');const q=bad.get(key)||{n:0,d:0,s:null};q.n++;if(h.depth>q.d){q.d=+h.depth.toFixed(2);q.s=Math.round(D.sim.s);if(process_dbg){const inf=o=>{const t=E('TR').cars.find(t=>t.obj===o);return t?[+t.s.toFixed(1),t.d==null?null:+t.d.toFixed(2),t.dir,+t.v.toFixed(1),!!t.g24otk,t.active,o.visible]:null;};q.dbg=[inf(A.o),inf(B.o),f];}}bad.set(key,q);}}}
    const NS=D.rest16&&D.rest16.R16.npc;return{starts,ambF,frames,rf:+(rf/Math.max(1,frames)).toFixed(3),sep:NS?{push:NS.push,cap:NS.cap,shift:NS.shift,yield:NS.yield||0,xy:NS.xy,xr:NS.xr,ms:+(NS.ms/Math.max(1,NS.frames)).toFixed(3)}:null,maxD:+maxD.toFixed(2),nveh,bad:[...bad].map(([k,q])=>[k,q.n,q.d,q.s,q.dbg]),state:D.state()};},[key0,SEC,TOL,!!process.env.DBG]);
   if(r.missing){console.log('skip',key0);continue;}
   ok('npc '+key0,r.bad.length===0&&(!/^endless/.test(key0)||r.ambF>60),r);}
 }finally{console.log('errs',JSON.stringify([...new Set(errs)].slice(0,6)));await br.close();}
 const f=res.filter(x=>!x[1]);console.log('SUMMARY',res.length-f.length+'/'+res.length,'FAIL',f.map(x=>x[0]).join(', '));})();
