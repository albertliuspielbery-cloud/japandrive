// [1.3-STUCK] 撞到雪牆／路邊（水溝那一側的護欄碰撞線）後開得出來（使用者回報「基本上撞到雪牆或水溝都出不來」）
// 用法（先 node tools/gen_pages.js && python3 app/mkapp.py）：flock /home/claude/wk/chromium.lock node tools/suites/tstuck13.js
//   HQS=on,ultra（預設高畫質＋極高；路邊小物件只在高畫質以上有）  LV=free,okinawa（只跑部分關卡）
// 每關找一段 70 m 都有牆的路，以時速 20／40／60、角度 10°／30° 擦進去（另加時速 20、80° 正面）：
//   ・撞擊沒判事故時：R 檔踩油門（方向盤回正）、D 檔方向盤打到底往外＋油門，都要 5 秒內回到路上（車角離開牆、離牆 ≥0.9 m），
//     過程中不出「卡住了」卡（卡片判斷照常開著），車角吃進牆的深度不比停下來時深 0.1 m 以上（牆照樣擋住，不會穿過）。
//   ・直直往牆裡踩（D 檔、方向盤回正）：照舊被擋住、不穿過；雪牆 2 秒內出「卡住了」卡（護欄會沿著擦過去，只檢查不穿過）。
//   ・護欄：R 檔倒車時車尾碰到護欄停住、還踩著油門 → 不自動跳回 D。
//   ・對齊（ONLY=align；標準畫質）：沖繩、九州、富士、輕井澤每 8 m 兩側，碰撞線（wallAt 第一個 d，雪牆除外）和看得到的實體內側面
//     （離路面 0.12／0.3／0.7 m 的水平射線打到的第一個網格）差 ≤0.05 m；比碰撞線還近的東西要本身有碰撞（N5 路邊盒子）。
//   ONLY=escape,align（預設兩個都跑）
const {open}=require('../hq/lib');
const HQS=(process.env.HQS||'on,ultra').split(',');
const ONLY=(process.env.ONLY||'escape,align').split(',');const ALV=(process.env.ALV||'okinawa,kyushu,fuji,karuizawa').split(',');
const LVS=(process.env.LV||'free,sapporo,biei,karuizawa,gifu,hwy,city,okinawa,kyushu,fuji').split(',');
const res=[];const ok=(id,cond,info)=>{res.push([id,!!cond]);console.log((cond?'PASS':'FAIL').padEnd(5),id.padEnd(34),info==null?'':JSON.stringify(info).slice(0,400));};
const SET=JSON.stringify({agreed:'2026-10-21.1',region:'tw',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:'off',car:'yaris',tod:'day',weather:'clear'});
(async()=>{const {br,pg,errs}=await open(430,932,1,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{
 const has=await pg.evaluate(()=>!!(window.__dojo&&window.__dojo.STK));if(ONLY.includes('escape')){ok('stk-present',has);if(!has)throw new Error('no STK');}
 if(ONLY.includes('escape'))for(const HQ of HQS)for(const LV of LVS){
  const r=await pg.evaluate(async([LV,HQ])=>{const D=window.__dojo,E=window.__ev;E('hqSetLevel')(HQ);
   const idx=k=>D.LEVELS.findIndex(l=>l.key===k);if(idx(LV)<0)return{missing:true};
   const c=()=>D.sim,place=E('placeSim'),CRX=E('CRX'),wallAt=E('wallAt'),WA=E('WA');D.manual=true;
   const card=()=>{const e=document.getElementById('crStuck');return !!(e&&!e.hidden);};
   const start=()=>{const el=document.getElementById('crStuck');if(el)el.hidden=true;D.openBrief(idx(LV));D.startLevel(idx(LV));D.runFrame(1/60,{thr:0,brk:1,steer:0});
    try{for(const t of D.TR.cars){t.active=false;t.obj.visible=false;t.wait=1e9;}}catch(e){}
    try{const st=D.L()._st;if(st&&st.g&&st.g.cars)for(const q of st.g.cars){q.on=false;if(q.obj)q.obj.visible=false;}}catch(e){}};
   const pend=()=>{const s=D.L()._st;return s&&s.pend?s.pend.reason:null;};
   const lim=(s,sd)=>{for(let x=0.5;x<12;x+=0.05)if(wallAt(s,sd*x))return{d:x,kind:WA.kind};return null;};
   const wrap=a=>((a+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;
   start();const TL=D.totalLen(),out={hq:E('hqLevel()'),sides:{}};
   for(const sd of[1,-1]){
    let s0=null;for(let s=Math.max(150,(D.L().startS||0)+80);s<TL-150;s+=7){const l0=lim(s,sd);if(!l0||l0.d>5)continue;let g=true;for(let k=-30;k<=40;k+=5){const l=lim(s+k,sd);if(!l||Math.abs(l.d-l0.d)>0.15||l.kind!==l0.kind){g=false;break;}}if(g){s0=s;break;}}
    if(s0==null){out.sides[sd]={none:true};continue;}
    const W=lim(s0,sd);place(s0,1.5*sd,0,3);D.runFrame(1/60,{thr:0,brk:0,steer:0});place(s0,1.5*sd,0.3,3);const d0=c().d;for(let i=0;i<6;i++)D.runFrame(1/60,{thr:0,brk:0,steer:0});
    const toward=(c().d>d0?1:-1)*sd,away=-toward;const S={s0,wall:W,toward,runs:[]};
    // 撞進去、煞停；回傳停下時的狀態（事故＝關卡判失敗，不測脫困）
    const hitStop=(kmh,ang)=>{start();const a=ang*Math.PI/180;const head=ang>=60;place(s0-(head?0:20),(head?Math.max(0.3,W.d-2.6):1.5)*sd,toward*a,kmh/3.6);
     let t=0,hit=null;while(t<4&&D.state()==='run'){D.runFrame(1/60,{thr:c().speed*3.6<kmh?0.35:0,brk:0,steer:0});t+=1/60;if(c().onWall&&hit==null)hit=t;if(hit!=null&&t-hit>0.4)break;}
     if(hit==null)return{nohit:true};
     let tb=0;while(tb<3&&D.state()==='run'&&!pend()&&!(c().speed*3.6<0.5&&tb>0.3)){D.runFrame(1/60,{thr:0,brk:1,steer:0});tb+=1/60;}
     return{crash:!!pend()||D.state()!=='run',pen:+c().wallPen.toFixed(2),d:+c().d.toFixed(2),spd:+(c().speed*3.6).toFixed(2),dpsi:+wrap(c().psi-c().roadH).toFixed(2),onWall:c().onWall};};
    for(const[kmh,ang]of[[20,10],[40,10],[60,10],[20,30],[40,30],[60,30],[20,80]])for(const how of['rev','away','push']){
     const h=hitStop(kmh,ang);const R={kmh,ang,how,stop:h};S.runs.push(R);if(h.nohit||h.crash)continue;
     if(!h.onWall&&Math.abs(h.d)<W.d-0.9){R.bounced=true;continue;}   // 撞完已經彈開、不在牆上
     if(how==='rev'){D.toggleRev();R.gearR=c().gear;}
     const inp=how==='rev'?{thr:0.6,brk:0,steer:0}:how==='away'?{thr:0.6,brk:0,steer:away}:{thr:0.6,brk:0,steer:0};
     let t=0,f0=null,freeT=null,maxPen=h.pen,maxAd=Math.abs(c().d),cardT=null,gears=new Set();
     while(t<(how==='push'?3:6)){if(D.state()!=='run'){if(card()&&cardT==null)cardT=+t.toFixed(2);break;}
      D.runFrame(1/60,inp);t+=1/60;maxPen=Math.max(maxPen,c().wallPen);maxAd=Math.max(maxAd,Math.abs(c().d));gears.add(c().gear);
      if(card()&&cardT==null)cardT=+t.toFixed(2);
      const off=!c().onWall&&Math.abs(c().d)<W.d-0.9;if(off){if(f0==null)f0=t;if(t-f0>0.3){freeT=+f0.toFixed(2);break;}}else f0=null;}
     Object.assign(R,{freeT,maxPen:+maxPen.toFixed(2),maxAd:+maxAd.toFixed(2),cardT,gears:[...gears].join(''),pend:pend()});
     const el=document.getElementById('crStuck');if(el)el.hidden=true;}
    // 護欄：R 檔倒車、方向盤往牆（車尾壓向護欄）、一直踩油門 → 不跳 D
    if(W.kind==='rail'){const h=hitStop(20,10);if(!h.nohit&&!h.crash){D.toggleRev();let t=0,g=new Set(),wall=false;while(t<3&&D.state()==='run'){D.runFrame(1/60,{thr:0.6,brk:0,steer:toward});t+=1/60;g.add(c().gear);if(c().onWall)wall=true;}S.revTail={gears:[...g].join(''),wall,maxAd:+Math.abs(c().d).toFixed(2)};}}
    out.sides[sd]=S;}
   try{CRX.mute=-9;}catch(e){}D.openMenu();return out;},[LV,HQ]);
  const tag=HQ+'/'+LV;if(r.missing){ok(tag+' level',false,'missing');continue;}
  ok(tag+' hq',HQ==='ultra'?r.hq===2:HQ==='on'?r.hq===1:r.hq===0,r.hq);
  for(const sd of['1','-1']){const S=r.sides[sd];if(!S||S.none){if(sd==='1')ok(tag+' wall-found',false,S);continue;}
   const k=S.wall.kind,pre=`${tag}${sd==='1'?'L':'R'}-${k}`;let nEsc=0;
   for(const R of S.runs){if(R.stop.nohit||R.stop.crash||R.bounced)continue;const id=`${pre} ${R.kmh}@${R.ang} ${R.how}`;
    const noGhost=R.maxAd<=S.wall.d+0.9&&R.maxPen<=Math.max(R.stop.pen+0.1,k==='rail'?0.15:0);
    if(R.how==='push'){ok(id,k==='snow'?noGhost&&R.freeT==null&&R.cardT!=null&&R.cardT<=2.0:noGhost,R);continue;}   // 護欄：直直踩會沿著護欄擦過去，只檢查不穿過
    if(R.how==='away'&&R.ang>=60){ok(id+' (正面：只檢查不穿過)',noGhost,R);continue;}   // 車頭頂著牆 80°，往前打方向盤本來就轉不出來（要倒車）
    nEsc++;const gearOk=R.how!=='rev'||(R.gearR==='R'&&R.gears==='R');
    ok(id,R.freeT!=null&&R.freeT<=5&&R.cardT==null&&noGhost&&gearOk&&!R.pend,R);}
   ok(pre+' escape-cases>0',nEsc>0,nEsc);
   if(S.revTail)ok(pre+' rev-tail-stays-R',S.revTail.gears==='R'&&S.revTail.maxAd<=S.wall.d+0.9,S.revTail);}
 }

 if(ONLY.includes('align'))for(const LV of ALV){
  const r=await pg.evaluate(async([LV])=>{const D=window.__dojo,E=window.__ev;E('hqSetLevel')('off');const i=D.LEVELS.findIndex(l=>l.key===LV);if(i<0)return{missing:true};
   D.manual=true;D.openBrief(i);D.startLevel(i);D.runFrame(1/60,{thr:0,brk:1,steer:0});try{for(const t of D.TR.cars){t.active=false;t.obj.visible=false;}}catch(e){}
   const scene=E('scene'),car=E('car'),posAt=E('posAt'),wallAt=E('wallAt'),WA=E('WA'),inX=E('inCrossing'),N5=E('N5'),TL=D.totalLen();car.visible=false;
   try{for(const m of E('V21S').chunks)if(m.material!==E('V21S').win)m.visible=true;}catch(e){}   /* 遠處的路邊網格平常依鏡頭距離隱藏，這裡全部打開 */
   scene.updateMatrixWorld(true);const objs=[],sides=new Map();
   scene.traverse(o=>{if(!(o.isMesh||o.isInstancedMesh)||o.isSprite)return;let p=o,v=true;while(p){if(!p.visible){v=false;break;}p=p.parent;}if(!v)return;
    for(const m of[].concat(o.material||[])){if(m.transparent&&m.opacity<0.5||m.depthWrite===false)return;}for(const m of[].concat(o.material||[])){if(!sides.has(m))sides.set(m,m.side);m.side=THREE.DoubleSide;}objs.push(o);});
   const rc=new THREE.Raycaster(),out={n:0,bad:[],kinds:{}};
   const n5Near=(x,z)=>(N5.stat||[]).some(b=>Math.hypot(b.x-x,b.z-z)<Math.max(b.hw||0,b.hl||0)+0.35);
   for(let s=20;s<TL-20;s+=8)for(const sd of[1,-1]){if(inX(s)||inX(s-3)||inX(s+3))continue;
    let cd=null,ck='';for(let x=2.5;x<14;x+=0.01)if(wallAt(s,sd*x)){cd=+(x-0.005).toFixed(3);ck=WA.kind;break;}   /* 0.01 m 一格，取格子中間 */
    if(cd==null||ck==='snow')continue;out.n++;out.kinds[ck]=(out.kinds[ck]||0)+1;
    const p0=posAt(s,sd*1.0),p1=posAt(s,sd*2.0),dir=new THREE.Vector3(p1.x-p0.x,0,p1.z-p0.z).normalize();let vis=null,hitP=null;
    for(const h of[0.12,0.3,0.7]){rc.set(new THREE.Vector3(p0.x,p0.y+h,p0.z),dir);rc.far=14;const H=rc.intersectObjects(objs,false).find(x=>x.distance>0.3);if(H&&(vis==null||1+H.distance<vis)){vis=1+H.distance;hitP=H.point;}}
    const ok=vis!=null&&(Math.abs(vis-cd)<=0.05||(vis<cd&&n5Near(hitP.x,hitP.z)));
    if(!ok&&out.bad.length<400)out.bad.push([s,sd,cd,vis==null?null:+vis.toFixed(2)]);}
   for(const[m,sd]of sides)m.side=sd;car.visible=true;D.openMenu();return out;},[LV]);
  if(r.missing){ok('align '+LV,false,'missing');continue;}
  for(const sd of[1,-1]){const b=r.bad.filter(q=>q[1]===sd);ok(`align ${LV}${sd>0?'L':'R'} 碰撞線＝看得到的面`,b.length===0,{checked:r.n,kinds:r.kinds,bad:b.length,ex:b.slice(0,8)});}
 }
 ok('no-page-errors',errs.length===0,errs.slice(0,5));
 }catch(e){console.error(e);ok('exception',false,String(e));}
 const nf=res.filter(r=>!r[1]).length;console.log('SUMMARY',res.length-nf+'/'+res.length,nf?'FAIL':'PASS');await br.close();process.exit(nf?1:0);})();
