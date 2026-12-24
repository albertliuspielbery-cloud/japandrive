// [1.5-SNOWGAP] 冬天路邊入口的雪牆開口
// 用法（先 node tools/gen_pages.js && python3 app/mkapp.py）：flock /home/claude/wk/chromium.lock node tools/suites/tsnowgap.js
//   HQS=off,on（預設標準＋高畫質；極高跟高畫質同一套街景）  LV=sapporo,biei（只跑部分關卡；預設所有有雪牆的關卡）  MAXG=每關最多測幾個開口（預設全部）
// 每關每個開口：
//   shape   看得到＝撞得到：開口附近每 0.5 m × 0.25 m 往下打射線量雪的實際高度，高出路面 0.3 m 以上的地方 wallAt 要是雪、低於的地方要能開（高度在 0.24～0.36 之間的不算）
//   in90    車在路中間、車頭朝開口（88°），慢慢開進去到車中心離路中心 6 m（整台車過了路邊）：途中不碰到雪牆、不出事
//   in45    斜著開進去（店家 45°；開口或空檔窄於 6.5 m（民宅車庫、旁邊停著車）用 60°；右側的入口要穿過對向車道）：同上
//   ends    開口裡（離路 6.5 m 與 5 m）沿路前後各開一次（往後用 R 檔）去撞兩端：要碰到雪、第一次碰到時車角那裡看得到雪（≥0.24 m）、車頭（倒車＝車尾）吃進雪裡不超過 0.8 m；
//           先撞到開口裡看得到的東西（柱子、停的車，N5 路邊盒子）也算擋住
//   park    店家：從路中間開進停車場（過了路外 10 m 也不算衝出路面、不記靠左違規）、停好；先停再開出來靠左＝沒有違規、有教練提示、導航 s 不跳；不停就開出來＝記「出停車場沒有先停車」
//   ghost   開口裡車開得到的格子（離路 3.9～12.5 m；店家到停車場深處 24.5 m、地面上 0.6～1.0 m，跟 [1.2-N5] 一樣：更矮的路緣石、輪擋、小雪堆車開得過去）有看得到的東西（任何網格、實例）→ 要有碰撞盒（N5 路邊盒子、[1.3-STREET]、[1.5-SNOWGAP] 補的盒子）或是雪
// 另外：每關 sngCut 沒有錯誤、入口沒有因為「擋住」開不了的（SNG.skip 印出來）、[1.4.1-SIGNPOLE] 拉高的牌子跟改前一樣（BASE=<改前 SGP.up 的 json>，選用）
const {open}=require('../hq/lib');const fs=require('fs'),path=require('path');
const HQS=(process.env.HQS||'off,on').split(','),MAXG=+(process.env.MAXG||99);
const STOPD=6.0;   // 車中心離路中心 6 m＝整台車（車尾）都過了路邊（3.85 m）
const res=[];const ok=(id,cond,info)=>{res.push([id,!!cond]);console.log((cond?'PASS':'FAIL').padEnd(5),id.padEnd(40),info==null?'':JSON.stringify(info).slice(0,600));};
const SET=JSON.stringify({agreed:'2026-10-21.1',region:'tw',holdPref:'portrait',season:'winter',tires:'stud',quality:'high',hq:'off',car:'yaris',tod:'day',weather:'clear'});
const PAGE=`window.__sgT=async function(LV,HQ,MAXG){const D=window.__dojo,E=window.__ev;E('hqSetLevel')(HQ);D.manual=true;
 const idx=D.LEVELS.findIndex(l=>l.key===LV);if(idx<0)return{missing:true};
 const c=D.sim,place=E('placeSim'),wallAt=E('wallAt'),WA=E('WA'),posAt=E('posAt'),locate=E('locate'),S=D.sng.SNG,H=D.sng.H,THREE=window.THREE;
 const start=()=>{const el=document.getElementById('crStuck');if(el)el.hidden=true;if(D.LEVELS[idx].endless)D.seed(4242);D.openBrief(idx);if(D.LEVELS[idx].endless)D.seed(4242);D.startLevel(idx);try{const M=D.emg16;if(M&&D.LEVELS[idx].key==='mtnsnow')M.EMG.ch.done=true;}catch(e){}/* 1.6 整合：山路大雪 s 250 左側的店家開口也是 [1.6-EMG] 的チェーン着脱場，停進去會跳裝雪鏈卡片（踩住煞車）；這裡測的是開進／開出停車場，先當作已裝好 */D.runFrame(1/60,{thr:0,brk:1,steer:0});
  try{for(const t of D.TR.cars){t.active=false;t.obj.visible=false;t.wait=1e9;}}catch(e){}
  try{const st=D.L()._st;if(st&&st.g&&st.g.cars)for(const q of st.g.cars){q.on=false;if(q.obj)q.obj.visible=false;}if(st&&st.npc)for(const n of st.npc)n.hide=true;}catch(e){}
  try{E('if(GT.truck){GT.truck.active=false;if(GT.truck.obj)GT.truck.obj.visible=false;}');}catch(e){}};
 start();const out={hq:E('hqLevel()'),gaps:[],skip:S.skip,ents:S.ents.length,err:S.err,ms:S.ms,bms:S.bms,sgpUp:E('SGP.up?SGP.up.map(x=>x.join(":")).join(","):""')};
 if(!S.gaps.length)return out;
 // 方向盤正負：往 +d 轉要給正還是負
 place(100,0,0,8/3.6);for(let i=0;i<40;i++)D.runFrame(1/60,{thr:0,brk:0,steer:.5});const ssg=c.d>0?1:-1;
 const wrap=a=>((a+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;
 const terr=[];E('world').traverse(o=>{if(o.isMesh&&o.material===E('MAT').terrain&&o.visible)terr.push(o);});const rc=new THREE.Raycaster(),dn=new THREE.Vector3(0,-1,0),org=new THREE.Vector3();
 const visH=(s,d)=>{const p=posAt(s,d);org.set(p.x,p.y+40,p.z);rc.set(org,dn);rc.far=80;const h=rc.intersectObjects(terr,false);return h.length?h[0].point.y-p.y:null;};
 const corners=()=>{const r=E('carCorners')(),lf=r[0],lr=r[1],hw=r[2],dp=wrap(c.psi-c.roadH),sn=Math.sin(dp),cs=Math.cos(dp),o=[];for(let i=0;i<4;i++){const l=i<2?lf:-lr,w=(i&1)?hw:-hw;o.push([c.s+l*cs-w*sn,c.d+l*sn+w*cs]);}return o;};
 // 開到 (st, dt)：純追蹤，時速 ~7
 const drive=(st,dt,maxT,stopD,after,rev)=>{const t00=D.stats().t;let t=0,wall=0,firstWall=null,maxPen=0,crash=null,tw=null;const sd=dt>0?1:-1;
  while(t<maxT&&D.state()==='run'){const dp=wrap(c.psi-c.roadH),want=Math.atan2(dt-c.d,st-c.s),e=wrap(want-dp),v=c.speed*3.6;
   if(rev)c.gear='R';D.runFrame(1/60,{thr:v<(rev?5:7)?(t>1.5&&v<3?.6:.28):0,brk:v>10?.3:0,steer:rev?0:Math.max(-1,Math.min(1,ssg*e*2.2))});t+=1/60;
   if(c.onWall){wall++;if(tw==null)tw=t;if(!firstWall)firstWall={s:+c.s.toFixed(2),d:+c.d.toFixed(2),cs:corners().map(q=>[+q[0].toFixed(2),+q[1].toFixed(2),H(q[0],q[1])==null?null:+H(q[0],q[1]).toFixed(2)])};}
   if(rev!=null){for(const q of corners().slice(rev?2:0,rev?4:2))if(wallAt(q[0],q[1]))maxPen=Math.max(maxPen,WA.p);}else maxPen=Math.max(maxPen,c.wallPen||0);if(c.crashKind&&!crash)crash=c.crashKind;
   if(stopD!=null&&Math.abs(c.d)>=stopD)break;if(after!=null&&tw!=null&&t-tw>after)break;}
  const lh=E('N5').lastHit;return{t:+t.toFixed(2),wall,firstWall,n5:lh&&lh.t>t00?{kind:lh.kind,vn:+lh.vn.toFixed(2)}:null,maxPen:+maxPen.toFixed(2),crash,d:+c.d.toFixed(2),s:+c.s.toFixed(2),state:D.state(),pend:(D.L()._st&&D.L()._st.pend)?D.L()._st.pend.reason:null};};
 // 無限雪路：開到 totalLen−200 就換下一段路（淡出），後面的開口車開不到 → 不測
 //   路線關終點前（totalLen−45 以後）放上去就到終點 → 不測；開不了口、只剷平停車場的（noch）不測
 const gl=S.gaps.filter(g=>!(D.LEVELS[idx].endless&&g.R1>D.totalLen()-210)&&g.R1<D.totalLen()-45&&!g.noch).slice(0,MAXG);out.unreach=S.gaps.length-gl.length;
 for(const g of gl){const sd=g.sd;let cm=(g.c[0]+g.c[1])/2;
  // 開口裡留雪堆的柱子（g.keep）、開口前段（離路 8.5 m 內）有碰撞盒的東西（柱子、停的車）：從最寬的那一段空檔開進去
  {const bl=g.keep.map(k=>[k[0]-1.6,k[0]+1.6]);const N5=E('N5'),ST=E('ST');for(const B of [].concat(...[...(N5.statB||new Map()).values()],S.boxes,ST.boxes||[])){const l=locate(B.x,B.z,Math.round(cm));if(l.d*sd<3.6||l.d*sd>8.5+B.hw||Math.abs(l.s-cm)>15)continue;bl.push([l.s-B.r-.15,l.s+B.r+.15]);}
   bl.sort((a,b)=>a[0]-b[0]);let x=g.c[0],w=-1;for(const[a,b]of bl.concat([[g.c[1],1e9]])){const e=Math.min(a,g.c[1]);if(e-x>w){w=e-x;cm=(x+e)/2;}x=Math.max(x,b);}var freeW=+w.toFixed(1);}
  const G={k:g.k,hq:g.hq,s:+g.s.toFixed(1),sd,c:g.c.map(x=>+x.toFixed(1)),p:g.p.map(x=>+x.toFixed(1)),wall0:+g.wall0.toFixed(2),boxes:g.boxes,free:freeW,cm:+cm.toFixed(2)};
  // shape
  let n=0,bad=[];for(let s=g.R0+.5;s<=g.R1-.5;s+=.5)for(let ad=3.95;ad<=12.5;ad+=.25){const h=visH(s,sd*ad);if(h==null)continue;if(Math.abs(h-S.HC)<.06)continue;n++;const w=wallAt(s,sd*ad);if(w!==(h>=S.HC)&&bad.length<200)bad.push([+s.toFixed(1),ad,+h.toFixed(2),w]);}
  G.shape={n,bad:bad.length,ex:bad.slice(0,6)};
  // in90／in45（無限雪路：開始時會重建世界，同一個種子＝同一條路；找不到同一個開口就記下來）
  const same=()=>S.gaps.some(q=>q.k===g.k&&Math.abs(q.s-g.s)<.5&&q.sd===g.sd);
  start();if(!same()){G.gone=true;out.gaps.push(G);continue;}place(cm,0,sd*88*Math.PI/180,1/3.6);G.in90=drive(cm,sd*9.5,14,${STOPD});
  // 斜著開進去：店家 45°（從自己車道）；民宅車庫的開口窄（約 4.6 m）→ 60°
  const ang=Math.min(g.c[1]-g.c[0],freeW)<6.5?60:45;G.ang=ang;start();{const a=ang*Math.PI/180,t=(3.85+.65)/Math.tan(a)*Math.tan(a),dd=3.85+.65,s0=cm-dd/Math.tan(a),d0=sd*(3.85-dd);place(s0,d0,sd*a,2/3.6);G.in45=drive(cm+3/Math.tan(a),sd*9.5,14,${STOPD});}
  // ends（沿路前後去撞）
  const off=Math.max(0,Math.min(1.2,(g.c[1]-g.c[0])/2-2.2));G.ends=[];for(const ad of[6.5,5])for(const dir of[1,-1]){start();const st0=D.state();place(cm-dir*off,sd*ad,0,dir*2/3.6);if(dir<0){c.gear='R';c.revMoved=true;}const r=drive(cm+dir*30,sd*ad,8,null,.6,dir<0);r.st0=st0;
   const fw=r.firstWall,cs=fw?fw.cs:[],vis=cs.some(q=>q[2]!=null&&q[2]>=S.HC-.06);G.ends.push({ad,dir,hit:!!fw,vis,n5:r.n5,pen:r.maxPen,s:r.s,crash:r.crash,st0:r.st0,t:r.t,fw:fw&&{s:fw.s,d:fw.d,h:cs.map(q=>q[2])}});}
  // park：店家（便利商店、加油站、店家停車場）開進去停在路外 10 m 以後、再開出來（先停→靠左／不停→要記違規）；民宅車庫不測
  if(g.lotD&&!g.noch){const LK=['left','lotstop','lotleft'],vk0=()=>[...E('GRU').v.map(x=>x.k),...S.lot.viol.map(x=>x.k)],vio=()=>vk0().filter(k=>LK.includes(k)).length,kls=()=>{const st=D.L()._st;return st&&st.gKL?1:0;};
   const path=(W,maxT)=>{let t=0,w=0,i=0,stopT=0,maxDs=0,lastS=c.s,lot=false,crash=null;while(t<maxT&&D.state()==='run'&&i<W.length){const P=W[i],dp=wrap(c.psi-c.roadH),want=Math.atan2(P[1]-c.d,P[0]-c.s),e=wrap(want-dp),v=c.speed*3.6,dist=Math.hypot(P[0]-c.s,P[1]-c.d);
     let thr=v<(P[3]||8)?(t>1.5&&v<3?.5:.28):0,brk=v>(P[3]||8)+3?.3:0;if(P[2]&&dist<1.2){thr=0;brk=.8;if(v<.5){stopT+=1/60;if(stopT>.8){i++;stopT=0;}}}else if(!P[2]&&dist<1.5)i++;
     D.runFrame(1/60,{thr,brk,steer:Math.max(-1,Math.min(1,ssg*e*2.2))});t+=1/60;if(c.onWall)w++;if(c.crashKind&&!crash)crash=c.crashKind;maxDs=Math.max(maxDs,Math.abs(c.s-lastS));lastS=c.s;if(Math.abs(c.d)>10)lot=true;}
    return{t:+t.toFixed(1),i,n:W.length,wall:w,crash,maxDs:+maxDs.toFixed(2),lot,d:+c.d.toFixed(2),s:+c.s.toFixed(1),state:D.state(),pend:(D.L()._st&&D.L()._st.pend)?D.L()._st.pend.reason:null};};
   // 停好：找一個離路 10.5 m 以後、看得到的地面（H<0.3）放車、踩煞車 1 秒，不能判衝出路面
   let deep=null;for(let dd=10.6;dd<=14;dd+=.4){let okp=true;for(const ds of[-1.2,0,1.2])for(const d2 of[dd-2.4,dd,dd+2.4]){const h=H(cm+ds,sd*d2);if(h==null||h>=S.HC)okp=false;}if(okp){deep=dd;break;}}
   start();const v0=vio(),k0=kls(),ka0=vk0().length;place(cm,0,sd*88*Math.PI/180,1/3.6);const pin=path([[cm,sd*3],[cm,sd*7],[cm+.3,sd*(deep!=null?deep+1:11.5),1,6]],14);
   let pk=null;if(deep!=null){start();place(cm,sd*deep,sd*Math.PI/2,0);for(let i=0;i<60&&D.state()==='run';i++)D.runFrame(1/60,{thr:0,brk:1,steer:0});pk={d:deep,state:D.state(),pend:(D.L()._st&&D.L()._st.pend)?D.L()._st.pend.reason:null,wall:c.onWall};}
   // 停車場裡車頭轉超過 100° 不算打轉：調頭（車頭跟路反向，停著）、倒車入格（車頭朝路邊轉 130°、倒車 2 秒）
   const pend=()=>(D.L()._st&&D.L()._st.pend)?D.L()._st.pend.reason:null,wr=()=>!!(D.L()._st&&D.L()._st.wreck>0);let ut=null,rv=null;
   if(deep!=null&&pin.state!=='result'){start();place(cm,sd*deep,Math.PI,0);for(let i=0;i<60&&D.state()==='run';i++)D.runFrame(1/60,{thr:0,brk:1,steer:0});ut={state:D.state(),pend:pend(),wreck:wr()};
    start();place(cm-1.5,sd*6.5,-sd*2.3,0);c.gear='R';c.revMoved=true;for(let i=0;i<120&&D.state()==='run';i++)D.runFrame(1/60,{thr:.3,brk:0,steer:0});rv={state:D.state(),pend:pend(),wreck:wr(),d:+c.d.toFixed(2)};}
   // 每關一次：店門口路上打轉照樣失敗；「從失誤前重練」「教練示範」重置停車場狀態（重練在停車場裡＝'in'）
   if(!out.prac&&pin.state!=='result'){const P=out.prac={},lsn=()=>E('GRU').v.filter(x=>x.k==='lotstop').length;
    start();place(cm,sd*1.5,2.0,0);for(let i=0;i<5&&D.state()==='run'&&!wr();i++)D.runFrame(1/60,{thr:0,brk:1,steer:0});P.spin={state:D.state(),wreck:wr()};
    start();place(cm-20,1.5,0,0);D.runFrame(1/60,{thr:0,brk:1,steer:0});E('guide.snap=snapshot();guide.full=false;');Object.assign(S.lot,{ph:'in',minV:99,viol:[{k:'lotstop',txt:'x'}]});const g0=lsn();
    E('startPractice()');for(let i=0;i<20&&D.state()==='run';i++)D.runFrame(1/60,{thr:0,brk:1,steer:0});P.pr1={state:D.state(),ph:S.lot.ph,nv:S.lot.viol.length,dg:lsn()-g0};E('guide.practice=false;guide.snap=null;');
    if(deep!=null){start();place(cm,sd*deep,sd*Math.PI/2,0);D.runFrame(1/60,{thr:0,brk:1,steer:0});E('guide.snap=snapshot();guide.full=false;sngLotReset();startPractice();');P.pr2={ph:S.lot.ph,minV:S.lot.minV};E('guide.practice=false;guide.snap=null;');}
    start();E('guide.start=snapshot();');S.lot.viol.push({k:'lotstop',txt:'x'});E('startDemo(true)');P.demo={demo:E('guide.demo'),nv:S.lot.viol.length};
    E('guide.demo=false;guide.practice=false;$("hud").classList.remove("demo");$("demoBar").hidden=true;');}
   const nIn=vio()-v0,klIn=kls()-k0,kIn=vk0().slice(ka0);
   // 開出來沿路往前（+s）：前面有平交道／停止線等規則點就在它前 8 m 停住，太近（不到 9 m）就不測開出來
   const sp=E('GRU').spots.filter(q=>q.s>cm-2&&q.s<cm+34).map(q=>q.s).sort((a,b)=>a-b)[0],se=sp==null?cm+25:Math.min(cm+25,sp-8);
   // 開出來的出發點：開口中間，不行（腳本轉彎擦到開口端部、卡住）再往上游挪（窄的開口斜著開出去時車尾會掃到下游那一端的雪牆）
   const cand=[cm,cm-1.5,cm-3].filter(s0=>s0-g.c[0]>=1.6&&[8.5,6,4.7].every(dq=>{const h=H(s0,sd*dq);return h!=null&&h<S.HC;}));if(!cand.length)cand.push(cm);
   const okR=r=>r.wall<=20&&!r.crash&&r.state==='run'&&!r.pend&&r.i===r.n;
   if(pin.state==='result'){G.park={pin,skipAll:'這關停車就結算'};}else if(se<cm+9){G.park={pin,pk,ut,rv,nIn,klIn,kIn,skipOut:'規則點太近 s='+sp};}else{
   // 出來：先停再開進左側車道
   const coachSeen=[];const _cs=()=>{const t=E('coachText');if(t&&!coachSeen.includes(t))coachSeen.push(t);};let pA,nA,kA,tip,pB,nB,vk;
   const sty=(sA,W0)=>[[...W0,[sA+7,1.5,0,8],[se,1.5,0,12]],[...W0,[sA+.5,sd*1.2,0,6],[sA+9,1.5,0,8],[se,1.5,0,12]]];   // 斜著開出去／先直直開到路上再轉
   out1:for(const sA of cand)for(const W of sty(sA,[[sA,sd*6],[sA,sd*4.7,1,5]])){start();coachSeen.length=0;const v1=vio();place(sA,sd*8.5,-sd*Math.PI/2,0);pA=path(W,20);_cs();pA.s0=sA;nA=vio()-v1;kA=[...E('GRU').v.slice(-2).map(x=>x.k+':'+x.txt),...S.lot.viol.map(x=>x.k)];tip=coachSeen.concat([E('coachText')]).some(t=>/出停車場/.test(t||''))||S.lot.n>0;if(okR(pA))break out1;}
   out2:for(const sA of cand)for(const W of sty(sA,[[sA,sd*5]])){start();const v2=vio();place(sA,sd*8.5,-sd*Math.PI/2,0);pB=path(W,20);pB.s0=sA;nB=vio()-v2;vk=[...E('GRU').v.slice(-3).map(x=>x.k),...S.lot.viol.map(x=>x.k)];if(okR(pB))break out2;}
   G.park={pin,pk,ut,rv,nIn,klIn,kIn,pA,nA,kA,tip,pB,nB,vk};}}
  out.gaps.push(G);}
 // ghost：開口裡車開得到的格子有東西就要有碰撞
 start();D.runFrame(1/60,{thr:0,brk:1,steer:0});E('world').updateMatrixWorld(true);
 const N5=E('N5'),ST=E('ST'),stOn=E('typeof stOn==="function"?stOn():false'),sngOn=E('sngBoxOn'),MAT=E('MAT');
 const inB=(B,x,z,m)=>{const dx=x-B.x,dz=z-B.z,a=dx*B.fx+dz*B.fz,b=dx*B.lx+dz*B.lz;return Math.abs(a)<=B.hl+m&&Math.abs(b)<=B.hw+m;};
 const covered=(x,z,s)=>{for(let k=Math.floor((s-3)/10);k<=Math.floor((s+3)/10);k++){for(const B of (N5.statB&&N5.statB.get(k))||[])if(inB(B,x,z,.2))return 'n5';for(const B of (ST.bk&&ST.bk.get(k))||[])if(stOn&&inB(B,x,z,.2))return 'st';for(const B of S.bk.get(k)||[])if(sngOn(B)&&inB(B,x,z,.2))return 'sng';}return null;};
 const vis=o=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;return true;};
 const meshes=[];E('world').traverse(o=>{if(!(o.isMesh||o.isInstancedMesh)||!o.geometry||!o.geometry.attributes.position||o.isSprite)return;const m=Array.isArray(o.material)?o.material[0]:o.material;
  if(!m||m===MAT.terrain||m===MAT.road||m===MAT.roadGloss||m===MAT.roadWet||m.depthWrite===false||(m.transparent&&m.opacity<.5)||m.visible===false)return;if(!vis(o))return;if(o===E('VISG').mesh)return;if(o===E('car'))return;meshes.push(o);});
 for(let gi=0;gi<gl.length;gi++){const g=gl[gi],G=out.gaps[gi],sd=g.sd,DMX=g.lotD?g.lotD+2.5:12.5,mid=Math.round((g.R0+g.R1)/2),pc=posAt(mid,sd*8),R=(g.R1-g.R0)/2+10+(g.lotD?12:0),ch=Math.cos(pc.h),sh=Math.sin(pc.h);
  const ns=Math.ceil((g.R1-g.R0)/.25),nd=Math.ceil((12.5-3.9)/.25),solid=new Map();const M=new THREE.Matrix4(),A=new THREE.Vector3(),B2=new THREE.Vector3(),C=new THREE.Vector3();
  let TAG='';const tri=(a,b,c2)=>{for(const v of[a,b,c2]){}const P=[a,b,c2].map(v=>{const l=locate(v.x,v.z,mid);return[l.s,l.d*sd,v.y-l.y];});
   if(Math.max(P[0][1],P[1][1],P[2][1])<3.9||Math.min(P[0][1],P[1][1],P[2][1])>DMX||Math.max(P[0][0],P[1][0],P[2][0])<g.R0||Math.min(P[0][0],P[1][0],P[2][0])>g.R1)return;
   if(Math.max(P[0][2],P[1][2],P[2][2])<.35||Math.min(P[0][2],P[1][2],P[2][2])>1.4)return;
   const e=Math.max(Math.hypot(P[1][0]-P[0][0],P[1][1]-P[0][1],P[1][2]-P[0][2]),Math.hypot(P[2][0]-P[0][0],P[2][1]-P[0][1],P[2][2]-P[0][2]),Math.hypot(P[2][0]-P[1][0],P[2][1]-P[1][1],P[2][2]-P[1][2])),n=Math.min(60,Math.max(1,Math.ceil(e/.1)));
   for(let i=0;i<=n;i++)for(let j=0;j<=n-i;j++){const u=i/n,v=j/n,w=1-u-v,s=P[0][0]*w+P[1][0]*u+P[2][0]*v,d=P[0][1]*w+P[1][1]*u+P[2][1]*v,y=P[0][2]*w+P[1][2]*u+P[2][2]*v;
    if(d<3.9||d>DMX||s<g.R0||s>g.R1)continue;const h=H(s,sd*d);if(h==null||h>=S.HC)continue;if(y<h+.6||y>h+1.0)continue;const k=Math.round((s-g.R0)/.25)*1000+Math.round((d-3.9)/.25);if(!solid.has(k))solid.set(k,[s,d,TAG]);}};
  for(const o of meshes){const geo=o.geometry;if(!geo.boundingSphere)geo.computeBoundingSphere();
   const P=geo.attributes.position,I=geo.index,nt=I?I.count/3:P.count/3;
   // 分層針葉樹（vtp）畫的時候在著色器裡收窄、變形：照畫出來的樣子量（wdShape 跟著色器同一條算式），不是建模的原始形狀
   const TK=geo.attributes.vtk,shp=(v,i,f)=>{if(!f)return v;const q=[v.x,v.y,v.z];f(q,TK?TK.getX(i):0);return v.set(q[0],q[1],q[2]);};
   const doTris=(mw,f)=>{for(let t=0;t<nt;t++){const ia=I?I.getX(t*3):t*3,ib=I?I.getX(t*3+1):t*3+1,ic=I?I.getX(t*3+2):t*3+2;shp(A.fromBufferAttribute(P,ia),ia,f).applyMatrix4(mw);shp(B2.fromBufferAttribute(P,ib),ib,f).applyMatrix4(mw);shp(C.fromBufferAttribute(P,ic),ic,f).applyMatrix4(mw);
     let m=15;for(const v of[A,B2,C]){const dx=v.x-pc.x,dz=v.z-pc.z,dd=(dx*ch-dz*sh)*sd+8,aa=dx*sh+dz*ch;m&=(dd<3.5?1:0)|(dd>DMX+.5?2:0)|(aa<-R?4:0)|(aa>R?8:0);}if(m)continue;tri(A,B2,C);}};
   {let pth='';for(let q=o.parent,k=0;q&&k<3;q=q.parent,k++)pth+='<'+(q.type||'')+(q.userData&&Object.keys(q.userData).length?Object.keys(q.userData).join('.'):'');TAG=pth+' '+(o.isInstancedMesh?'I:':'M:')+(o.material.type||'')+(o.userData&&o.userData.v21s?'/v21s':'')+(o.material===E('visSiteMat')?'/VB':'')+(o.material===E('visAtlasMat')?'/ATL':'')+'/'+P.count;}
   if(o.isInstancedMesh){const n=o.count;for(let i=0;i<n;i++){o.getMatrixAt(i,M);if(M.elements[0]===0&&M.elements[5]===0&&M.elements[10]===0)continue;M.premultiply(o.matrixWorld);const q=new THREE.Vector3().setFromMatrixPosition(M);if((q.x-pc.x)**2+(q.z-pc.z)**2>(R+12)**2)continue;const vt=o.material===E('MAT.tree')&&geo.attributes.vtp;doTris(M,vt&&vt.getX(i)<=4.5?E('wdShape')(vt.getX(i),vt.getZ(i),vt.getW(i)||1):null);}}
   else{const bs=geo.boundingSphere,cc=bs.center.clone().applyMatrix4(o.matrixWorld),rr=bs.radius*o.matrixWorld.getMaxScaleOnAxis();if((cc.x-pc.x)**2+(cc.z-pc.z)**2>(rr+R)**2)continue;doTris(o.matrixWorld);}}
  // 從開口地面連得到的空地（H<0.3，每 0.25 m 一格往外擴）才算車開得到
  const reach=new Set(),st=[],key=(i,j)=>i*1000+j,okc=(i,j)=>{const s=g.R0+i*.25,d=3.9+j*.25;if(s<g.R0||s>g.R1||d>(g.lotD?g.lotD+2.5:12.5))return false;const h=H(s,sd*d);return h!=null&&h<S.HC;};
  for(let i=Math.ceil((g.c[0]-g.R0)/.25);i<=Math.floor((g.c[1]-g.R0)/.25);i++)for(let j=0;j<6;j++)if(okc(i,j)&&!reach.has(key(i,j))){reach.add(key(i,j));st.push([i,j]);}
  while(st.length){const[i,j]=st.pop();for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const i2=i+a,j2=j+b;if(j2<0||reach.has(key(i2,j2))||!okc(i2,j2))continue;reach.add(key(i2,j2));st.push([i2,j2]);}}
  const unc=[];let nre=0;for(const[k,[s,d,tag]]of solid){if(!reach.has(key(Math.round((s-g.R0)/.25),Math.round((d-3.9)/.25))))continue;nre++;const p=posAt(s,sd*d);if(!covered(p.x,p.z,s))unc.push([+s.toFixed(2),+d.toFixed(2),tag]);}
  G.ghost={solid:nre,unc:unc.length,ex:unc.slice(0,8)};}
 return out;};`;
(async()=>{const {br,pg,errs}=await open(430,932,1,{init:`if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');localStorage.setItem('snowdojo.settings',${JSON.stringify(SET)});localStorage.setItem('snowdojo.tut','1');localStorage.setItem('snowdojo.tabhint','1');}`});
 try{await pg.evaluate(c=>window.__ev(c),PAGE);
  const has=await pg.evaluate(()=>!!(window.__dojo&&window.__dojo.sng));ok('sng-present',has);if(!has)throw new Error('no sng');
  const keys=await pg.evaluate(()=>window.__dojo.LEVELS.filter(l=>window.__ev('v22wLevelOk')(l)&&!l.pad).map(l=>l.key));
  const LVS=(process.env.LV||keys.join(',')).split(',').filter(k=>keys.includes(k));const save={};
  for(const HQ of HQS)for(const LV of LVS){const r=await pg.evaluate(([LV,HQ,M])=>window.__sgT(LV,HQ,M),[LV,HQ,MAXG]);save[HQ+':'+LV]=r;
   const tag=`${LV}@${HQ}`;ok(`${tag} build`,!r.err,{ents:r.ents,gaps:r.gaps.length,skip:r.skip,ms:r.ms,bms:r.bms});
   if(r.prac){const P=r.prac;ok(`${tag} spin-road`,P.spin.state!=='run'||P.spin.wreck,P.spin);
    ok(`${tag} practice-reset`,P.pr1.state==='run'&&P.pr1.ph==='out'&&P.pr1.nv===0&&P.pr1.dg===0&&(!P.pr2||P.pr2.ph==='in'),{pr1:P.pr1,pr2:P.pr2});
    ok(`${tag} demo-reset`,P.demo.nv===0,P.demo);}
   for(const G of r.gaps||[]){const t=`${tag} ${G.k}${G.hq?'(HQ)':''} ${G.s}${G.sd>0?'L':'R'}`;if(G.gone){ok(t+' world',false,'開口不見了（世界重建後不一樣）');continue;}
    ok(t+' shape',G.shape.bad===0&&G.shape.n>100,G.shape);
    ok(t+' in90',G.in90.wall===0&&!G.in90.crash&&Math.abs(G.in90.d)>=STOPD&&G.in90.state==='run'&&!G.in90.pend,G.in90);
    ok(t+' in'+G.ang,G.in45.wall===0&&!G.in45.crash&&Math.abs(G.in45.d)>=STOPD&&G.in45.state==='run'&&!G.in45.pend,G.in45);
    ok(t+' ends',G.ends.every(e=>(e.hit&&e.vis&&e.pen<=.8)||(!e.hit&&e.n5&&e.n5.kind==='static')),G.ends.map(e=>[e.ad,e.dir,e.hit,e.vis,e.pen,e.s,e.crash,e.n5&&e.n5.kind,e.t]));
    ok(t+' ghost',G.ghost&&G.ghost.unc===0,G.ghost);
    if(G.park&&G.park.skipAll){ok(t+' park(skip)',true,G.park.skipAll);}else if(G.park){const P=G.park,good=r=>r.wall===0&&!r.crash&&r.state==='run'&&!r.pend,goodOut=r=>r.wall<=20&&!r.crash&&r.state==='run'&&!r.pend;   // 開出來只看違規判定：腳本轉彎擦到開口端部的軟雪 ≤1/3 秒不算
     const runOk=q=>!q||(q.state==='run'&&!q.pend&&!q.wreck);ok(t+' park-turn',runOk(P.ut)&&runOk(P.rv),{uturn:P.ut,rev:P.rv});
     ok(t+' park-in',good(P.pin)&&P.nIn===0&&P.klIn===0&&(!P.pk||(P.pk.state==='run'&&!P.pk.pend)),{in:P.pin,park:P.pk,viol:P.nIn,kl:P.klIn,k:P.kIn});
     if(P.skipOut){ok(t+' park-out(skip)',true,P.skipOut);}else{
     ok(t+' park-out-stop',goodOut(P.pA)&&P.pA.i===P.pA.n&&P.nA===0&&P.pA.maxDs<.6&&P.tip,{r:P.pA,viol:P.nA,k:P.kA,tip:P.tip});
     ok(t+' park-out-nostop',P.pB.state==='run'&&!P.pB.pend&&P.nB>=1&&P.vk.includes('lotstop'),{r:P.pB,viol:P.nB,k:P.vk});}}}}
  ok('no page errors',!errs.length,errs.slice(0,5));
  if(process.env.JSON)fs.writeFileSync(path.resolve(__dirname,'..','..',process.env.JSON),JSON.stringify(save,null,1));
 }catch(e){ok('run',false,String(e&&e.stack||e));}
 const nf=res.filter(r=>!r[1]).length;console.log(`tsnowgap: ${res.length-nf}/${res.length} PASS  SUMMARY`);await br.close();process.exit(nf?1:0);})();
