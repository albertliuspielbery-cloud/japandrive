/* ===== [1.6-REST] 超商休息小任務、夏天無限自駕路店家入口開口、停車場／NPC 輪子合併（效能） =====
   ① 休息小任務（熱門路線、無限路）：開一段時間後（路線 90 秒、無限路 150 秒），前方 150～900 m 有可以停進去的便利商店／店家停車場
      （[1.5-SNOWGAP] 的開口，或下面 ② 的夏天開口），教練建議「進去休息一下」（日本建議長途開車約每 2 小時休息一次），
      停車場裡亮起一格黃框（跟停車場關的發光車位同一套畫法，只有任務進行中才畫、平貼地面、不算碰撞）。
      車停進黃框（車身方向跟車格一致、車頭進或倒車都可以）、停穩 3 秒＝休息完成：教練稱讚、結果講評加一句、第一次完成有「成就」。
      開過頭沒進去：不扣分，下一間再提醒一次（每趟最多提醒 2 間）。出停車場照 [1.5-SNOWGAP] 的規則（路邊先停、看左右、靠左）。
      車格位置自動找：停車場地面（沒有雪、沒有盒子、沒有停著的車）裡最靠店面、靠入口中間的 2.5×5 m。
   ② 夏天的無限自駕路：便利商店、加油站（標準街景 VIS2，所有畫質都用這套）前面的護欄（郊外的 W 型護欄、小鎮的護欄管）在入口處斷開，
      比照 [1.5-SNOWGAP]：入口位置避開柱子、標誌（sngAnchors／sngPlace），開口邊緣對齊護欄一節一節的接縫（看到的斷口＝碰撞的斷口）；
      入口和停車場鋪成柏油（地形頂點改高度、顏色，不加網格），店面整組放到停車場高度；
      碰撞：開口裡可以開；開口外的護欄從停車場那側也撞得到（護欄兩面都算）；停車場裡的店面、加油機、雨棚柱、招牌桿、販賣機補 N5 路邊盒子
      （店家是整排合併的大網格，[1.2-N5] 會略過）；停車場範圍內不算衝出路面，出停車場照 [1.5-SNOWGAP] 的規則。只有郊外／小鎮（路堤、切土坡上的不開）。
   ②b 非冬季的熱門路線（沖繩、九州、富士、京都、日光…：v19 夏秋地形）同一套：標準畫質 VIS2 店家、[HQ] 便利商店／加油站（hqSites）、
      v21s 街景的便利商店（V21P.konbini，例如富士）。另外避開：高速路段（gameHwK）、路線規則點（停止線、號誌、平交道、轉彎路口）、行人穿越道（lv.CW）、
      平交道／路口（lv.crossings）、[1.2.3] 路線事件的斑馬線；地面跟路面差 1 m 以上（坡上）不開。路線的 W 型護欄在建街景之前就畫好了 →
      建世界最後在原網格裡把開口那幾節收掉（頂點壓成一點、柱子實例縮成 0，不加網格）。HQ／v21s 店家：店面整組放到路面高度、
      停車場裡看得到的東西（店面、停的車、灌木、招牌桿、車擋柱…）照三角形量出碰撞盒（每 0.25 m 一格、離地 0.3～2 m）。
   ③ 效能（畫面不變）：
      a. 停車場關（park）建好後，同一個群組裡不會動的小方塊（加油機、雨棚、柱子、精算機、閘門柱…）每 120 m 見方併成一個網格（材質顏色改成頂點色，
         Lambert 算式相同）；同一塊牌子的正反兩面（共用材質）併成一個。原本的物件留在原處（換到相機不畫的圖層 31），
         [1.2-N5] 碰撞盒、[1.4-LOOKB] 地面影子照舊用原本的物件算（合併的網格對這些掃描隱藏），看得到＝撞得到不變。
      b. 標準畫質的 NPC 車（車流、路線、停著的車）四個輪子併成一個網格：轉動改在 shader 裡做（跟高畫質 [1.2.1-HQ2] 的做法一樣），
         輪胎下緣變暗的算法用每個輪子自己的中心與半徑（跟原本逐顆一樣）；玩家車、教練示範車（會轉方向）不動。
         新的 shader 在簡報頁預先編譯（[1.4.1-WARM] 同一招）。
   測試掛勾 window.__dojo.rest16；測試 tools/suites/trest16.js。 */
const R16={on:true,T0r:90,T0e:150,near:150,far:900,hold:3,maxOffer:2,run:null,mesh:null,err:0,stall:null,
 pre:[],gaps:[],boxes:[],w:null,stat:{},merge:{n:0,from:0,list:[]},wh:{n:0,on:true},log:[]};
function r16Log(e,w){if(R16.err++<5){console.warn('[1.6-REST]',w,e);try{__elog(e,'rest16 '+w);}catch(_){}}}

/* ---------- ② 夏天無限自駕路的店家入口 ---------- */
// ②b 非冬季的熱門路線（有 v19 夏秋地形與 lv.land）
function r16gRoute(lv){try{return !!(lv&&lv.route3&&!lv.endless&&!lv.g19&&!lv.quiz&&!lv.pad&&lv.v19&&typeof lv.land==='function'&&v19Sea(lv));}catch(e){return false;}}
function r16gOn(lv){return R16.on&&!!(lv&&!lv.pad&&((lv.endless&&lv._sum23)||r16gRoute(lv)));}
// 路線上不能開口的地方（± 範圍內）：高速路段、規則點（停止線、號誌、平交道、轉彎路口）、行人穿越道、路口、路線事件的斑馬線
function r16gBusy(lv,s){const near=(x,r)=>x!=null&&Math.abs(x-s)<r;if(!r16gRoute(lv))return null;
 for(let x=s-10;x<=s+10;x+=2)if(gameHwK(lv,x)>0)return'hw';
 for(const q of lv.rules||[])if(q.k!=='limit'&&near(q.s,30))return'rule';
 if(near(lv.CW,20)||near(lv.BUS,15)||near(lv.MERGE,60))return'cw';for(const c of lv.crossings||[])if(near(c,25))return'cross';for(const e of lv.etc||[])if(near(e.s,60))return'etc';
 if(lv.tunnel&&s>lv.tunnel.s0-40&&s<lv.tunnel.s1+40)return'tunnel';
 const fin=lv.finishS||totalLen;if(s>Math.min(fin,totalLen)-30)return'finish';   // 終點後面（開不到）
 let ev=[];try{ev=lv._ev23||g23RouteEv(Object.create(lv));}catch(e){}   // Object.create：不改到這一關的 lv.signs（g23RouteEv 會加預告牌）
 for(const e of ev)if((e.k==='xwalk'||e.k==='signal')&&near(e.s,20))return'ev';return null;}
// 地面高度跟路面差太多（坡上、路堤）：前後 p、離路 5 m～停車場深的地形高度
function r16gSlope(lv,p,sd,d1){const y=s=>posAt(s,0).y;for(let s=p[0];s<=p[1]+1e-6;s+=2)for(let d=5;d<=d1;d+=3){const dy=visTerrY(s,sd*d)-y(s);if(Math.abs(dy)>1)return true;}return false;}
// 護欄一節一節的範圍（跟 v19Rails／f24Pipes 的迴圈一模一樣，看到的斷口＝碰撞的斷口）
function r16gSegs(urb){const out=[];if(urb){for(let s=6;s<totalLen-6;s+=2.4)out.push([s,s+2.4]);}else{for(let s=2;s<totalLen-4;s+=2)out.push([s,s+2]);}return out;}
// 店家種類：dc＝店面原點離路中心、box＝店面整組的範圍（本身座標：x＝離路方向（相對 dc）、z＝沿路×側別）、lotD＝車開得到的深度、flatD＝地形放平的深度、bld＝店面／加油島前緣（測試用）
//   vis：標準畫質 VIS2（frame 原點 posAt(s, sd×dc)）；hq／k21：v21sProp 的店（本身 z 朝路 → 離路方向＝−z）
const R16G_KIND={
 'vis:konbini':{dc:10,box:[-3.7,12,-9.4,11.4],lotD:12,bld:12},'vis:gas':{dc:9,box:[-3.2,17,-7.8,7.8],lotD:20,bld:15.5,bs:2.2},
 'hq:konbini':{dc:17,box:[-12.55,4.6,-9.3,9.3],lotD:12.4,flatD:21.6,bld:12.5,solid:[[-4.5,4.5,-6.5,6.5]]},'hq:gas':{dc:17.5,box:[-9.25,8.5,-8.6,8.6],lotD:16,flatD:26,bld:13.6,bs:2.75,solid:[[3.45,8.45,-4.5,2.5],[3.45,8.45,3.2,7.2]]},
 'k21:konbini':{dc:17,box:[-9.15,8.6,-8.6,8.6],lotD:16.4,flatD:25.6,bld:16.5,solid:[[-.5,8.5,-6.5,6.5]]}};   // solid＝店面建物（盒子填實，不只外牆）
// 入口／停車場柏油（跟路面同材質）：[離路最遠, 沿路範圍 'p'＝整個店面前 'c'＝只有入口]；[HQ] 便利商店的停車場自己有柏油、路緣，到路邊為止，不另外鋪
const R16G_ASPH={'vis:konbini':[12,'p'],'vis:gas':[20.4,'p'],'hq:gas':[8.3,'p'],'k21:konbini':[8,'p']};
const R16_CUT=[.03,.045,.05,.05];   // 小鎮入口的切下げ：路緣（3.85）、人行道 4.0／4.5／6.0 m 的高度（離路面；原本 .06／.18／.18／.18）
function r16gPlan(lv,K21){if(!K21){R16.pre=[];R16.preW=world;R16.k21rec=[];R16.k21fin=false;R16.skip=[];R16.keep=[];}const ents=[],rt=r16gRoute(lv);
 const src=K21||(VIS2.hqSites&&VIS2.hqSites.length?VIS2.hqSites.map(x=>[x[0],x[1],x[2],'hq']):(VIS2.siteList||[]).map(x=>[x[0],x[1],x[2],'vis']));
 for(const[k,s,sd,typ,rec]of src){if(k!=='konbini'&&k!=='gas')continue;const r=Math.round(s),kind=lv.land(r,sd);if(kind!=='urban'&&kind!=='field'&&kind!=='grass')continue;  let same=true;for(let x=r-14;x<=r+14;x+=2){const k2=lv.land(x,sd);if((k2==='urban')!==(kind==='urban')||k2==='cut'||k2==='fill'||k2==='coast'||inCrossing(x)||inBridge(x)){same=false;break;}}if(!same)continue;
  const why=rt?r16gBusy(lv,s):null;if(why){R16.skip.push([typ+':'+k,r,sd,why]);continue;}
  ents.push({k,s,sd,hq:typ==='hq',typ,rec,urb:kind==='urban'});}
 if(!ents.length)return;let anc=[[],[]];try{anc=sngAnchors(lv,ents);}catch(e){r16Log(e,'anc');}
 // 號誌路口、斑馬線（[VIS] 無限路事件，建在這之後）：號誌桿 posAt(s+5, 4.4)、停止線到斑馬線 s−0.5～s+4.2 → 入口不要開在這段（兩側）
 for(const e of lv.ev23src||[])if(e.k==='signal'||e.k==='xwalk')for(const A of anc){A.push([e.s-1.5,e.s+6.5,'sign']);A.sort((a,b)=>a[0]-b[0]);}
 const segU=ents.some(e=>e.urb)?r16gSegs(true):null,segR=ents.some(e=>!e.urb)?r16gSegs(false):null;
 for(const e of ents){const sd=e.sd>0?1:-1,X=(a,b)=>sd>0?[e.s+a,e.s+b]:[e.s-b,e.s-a],K=R16G_KIND[e.typ+':'+e.k];
  const sp=e.typ==='k21'?{c:X(-5.5,5.5),p:X(-8.6,8.6),min:6,shift:2}:sngSpec(e),pl=sngPlace(sp,anc[sd>0?0:1],.6);if(!pl){R16.skip.push([e.typ+':'+e.k,Math.round(e.s),sd,'anchor']);continue;}const c=pl[0];
  let o0=1e9,o1=-1e9;for(const[a,b]of e.urb?segU:segR)if(a<c[1]-1e-6&&b>c[0]+1e-6){o0=Math.min(o0,a);o1=Math.max(o1,b);}if(!(o1>o0))continue;
  const dc=K.dc,box=K.box,p=[Math.min(sp.p[0],o0),Math.max(sp.p[1],o1)],fl=X(box[2],box[3]);
  if(rt&&r16gSlope(lv,p,sd,Math.min(K.flatD||K.lotD,16))){R16.skip.push([e.typ+':'+e.k,Math.round(e.s),sd,'slope']);continue;}
  R16.pre.push({k:e.k,typ:e.typ,hq:e.typ==='hq',s:e.s,sd,urb:e.urb,c:[o0,o1],p,fl:[Math.min(fl[0],p[0]),Math.max(fl[1],p[1])],lotD:K.lotD,flatD:K.flatD||K.lotD,bld:K.bld,bs:K.bs||0,solid:K.solid||null,walk:e.urb&&!(e.typ==='hq'&&e.k==='konbini'),asph:R16G_ASPH[e.typ+':'+e.k]?[e.urb&&!(e.typ==='hq'&&e.k==='konbini')?6:3.95,R16G_ASPH[e.typ+':'+e.k][0]]:null,asphS:R16G_ASPH[e.typ+':'+e.k]?R16G_ASPH[e.typ+':'+e.k][1]:null,railD:e.urb?4.2:4.3,dc,box,
   rec:e.typ==='k21'?e.rec.C:null,fy:e.rec&&e.rec.y0!=null?e.rec.y0:visTerrYsafe(e.s,sd*dc),R0:Math.floor(Math.min(p[0],fl[0])-4),R1:Math.ceil(Math.max(p[1],fl[1])+4),noch:false,tab:null,sum16:true,keep:[],boxes:0,wall0:0});}}
{const _v=visBuildRoadside;visBuildRoadside=function(lv){const r=_v.apply(this,arguments);R16.pre=[];R16.gaps=[];R16.preW=null;try{if(r16gOn(lv))r16gPlan(lv);}catch(e){r16Log(e,'plan');}return r;};}
function r16gCut(s,len,side,urb){for(const g of R16.pre)if(g.sd===side&&g.urb===urb&&s<g.c[1]-1e-6&&s+len>g.c[0]+1e-6)return true;return false;}
function r16gPreOk(lv){return R16.pre.length&&r16gOn(lv)&&R16.preW===world;}
// 郊外：W 型護欄那幾節不畫（v19Rails 原本就有 lv.noRail 掛勾）；路線關的護欄在建街景（開口規劃）之前就畫了 → 記下網格，建世界最後再收（r16gRailCut）
{const _r=v19Rails;v19Rails=function(lv){if(r16gRoute(lv)&&R16.on){const n0=world.children.length,r=_r.apply(this,arguments);R16.rail={w:world,objs:world.children.slice(n0)};return r;}
  if(!r16gPreOk(lv))return _r.apply(this,arguments);const nr=lv.noRail;
  lv.noRail=(s,side)=>r16gCut(s,2,side,false)||(typeof nr==='function'&&nr(s,side));try{return _r.apply(this,arguments);}finally{lv.noRail=nr;}};}
// 小鎮：護欄管那幾節不畫（f24Pipes 只畫 land==='urban' 的地方）；路線關先把 v21s 便利商店（建街景時才知道位置）排進開口
{const _p=f24Pipes;f24Pipes=function(lv){try{if(r16gRoute(lv)&&R16.preW===world)r16gPlanK21(lv);}catch(e){r16Log(e,'k21');}
  if(!r16gPreOk(lv))return _p.apply(this,arguments);const ld=lv.land;
  lv.land=function(s,side){const k=ld.apply(this,arguments);return k==='urban'&&r16gCut(s,2.4,side,true)?'gap16':k;};try{return _p.apply(this,arguments);}finally{lv.land=ld;}};}
function r16gPlanK21(lv){const L0=(R16.k21rec||[]).filter(q=>!q.done);for(const q of L0)q.done=true;if(L0.length)r16gPlan(lv,L0.map(q=>['konbini',q.s,q.sd,'k21',q]));}
// 路線關的 W 型護欄：開口那幾節（每節 2 m＝12 個頂點）壓成一點、柱子（每 4 m）縮成 0；跟 v19Rails 用 noRail 不畫的結果一樣
function r16gRailCut(lv){const rr=R16.rail;if(!rr||rr.w!==world||!R16.pre.some(g=>!g.urb))return;const G=R16.pre.filter(g=>!g.urb).map(g=>{const p=posAt((g.c[0]+g.c[1])/2,g.sd*4.3);return{g,x:p.x,z:p.z,R:(g.c[1]-g.c[0])/2+6};});
 const near=(x,z)=>{for(const q of G)if((x-q.x)**2+(z-q.z)**2<q.R*q.R)return q.g;return null;};let nm=0,np=0;
 for(const o of rr.objs){if(!o.isMesh||!o.geometry||!o.geometry.attributes.position)continue;const A=o.geometry.attributes.position,P=A.array;
  if(!o.isInstancedMesh&&o.material===MAT.railD){for(let v=0;v+12<=A.count;v+=12){const x=P[v*3],z=P[v*3+2],g=near(x,z);if(!g)continue;const l=locate(x,z,Math.round(g.s)),s0=Math.round(l.s),sd=Math.sign(l.d)||1;
     if(!r16gCut(s0,2,sd,false))continue;for(let k=1;k<12;k++){P[(v+k)*3]=P[v*3];P[(v+k)*3+1]=P[v*3+1];P[(v+k)*3+2]=P[v*3+2];}nm++;}if(nm)A.needsUpdate=true;}
  else if(o.isInstancedMesh&&o.material===MAT.pole){const{n,arr}=sngInstArr(o);let ch=false;for(let i=0;i<n;i++){const k=i*16;if(arr[k]===0&&arr[k+5]===0)continue;const x=arr[k+12],z=arr[k+14],g=near(x,z);if(!g)continue;
     const l=locate(x,z,Math.round(g.s)),s0=Math.round(l.s),sd=Math.sign(l.d)||1;if(!r16gCut(s0,2,sd,false))continue;for(let j=0;j<11;j++)arr[k+j]=0;arr[k+15]=1;np++;ch=true;}if(ch){o.instanceMatrix.needsUpdate=true;VIS2.lastWinS=-1e9;}}}
 R16.stat.rail=[nm,np];}
// 路線關的護欄管（f24Pipes 畫在 v21s 合併網格裡）：畫完之後才排進開口的（富士的 v21s 便利商店在 f24Pipes 之後才建）→ 那幾節（柱子＋3 根管）的三角形收掉
//   跟 f24Pipes 不畫那幾節一樣：一節 [s, s+2.4]＝s 的柱子＋到 s+2.4 的管；開口 c 對齊接縫
function r16gPipeCut(){const G=R16.pre.filter(g=>g.urb).map(g=>{const p=posAt((g.c[0]+g.c[1])/2,g.sd*4.2);return{g,x:p.x,z:p.z,R:(g.c[1]-g.c[0])/2+3};});if(!G.length)return;const V=new THREE.Vector3(),W=new THREE.Vector3();let n=0;
 world.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||!o.userData||!o.userData.v21s||!o.geometry||!o.geometry.attributes.position)return;const geo=o.geometry,P=geo.attributes.position,I=geo.index;if(!geo.boundingSphere)geo.computeBoundingSphere();
  const bs=geo.boundingSphere;if(!G.some(q=>(q.x-bs.center.x)**2+(q.z-bs.center.z)**2<(q.R+bs.radius)**2))return;const nt=I?I.count/3:P.count/3;let ch=false;
  for(let t=0;t<nt;t++){const a=I?I.getX(t*3):t*3,b=I?I.getX(t*3+1):t*3+1,c=I?I.getX(t*3+2):t*3+2;W.set(0,0,0);for(const vi of[a,b,c])W.add(V.fromBufferAttribute(P,vi));W.multiplyScalar(1/3);
   for(const q of G){if((W.x-q.x)**2+(W.z-q.z)**2>q.R*q.R)continue;const g=q.g,l=locate(W.x,W.z,Math.round(g.s)),ad=Math.abs(l.d);if(Math.sign(l.d)!==g.sd||ad<4.1||ad>4.3||l.s<g.c[0]-.06||l.s>=g.c[1]-.06)continue;const hy=W.y-pts[clamp(Math.round(l.s),0,pts.length-1)].y;if(hy<.15||hy>1.2)continue;
    if(I){I.setX(t*3+1,a);I.setX(t*3+2,a);}else{for(const v of[b,c])P.setXYZ(v,P.getX(a),P.getY(a),P.getZ(a));}n++;ch=true;break;}}
  if(ch){if(I)I.needsUpdate=true;else P.needsUpdate=true;}});R16.stat.pipe=n;}
// v21s 街景的店（[HQ] 便利商店／加油站、V21P 便利商店）：記下店的座標系（原點、軸、地面高度）
function r16gRec(C){return{x:C.x,z:C.z,y0:C.y0,Xx:C.Xx,Xz:C.Xz,Zx:C.Zx,Zz:C.Zz};}
function r16gRecHq(C,k){try{if(r16gRoute(L)&&R16.preW===world)for(const g of R16.pre)if(g.typ==='hq'&&g.k===k){const p=posAt(g.s,g.sd*g.dc);if((p.x-C.x)**2+(p.z-C.z)**2<.25){g.rec=r16gRec(C);g.fy=C.y0;}}}catch(e){r16Log(e,'rec hq');}}
{const _k=hqKonbini;hqKonbini=function(C){r16gRecHq(C,'konbini');return _k.apply(this,arguments);};}
{const _g=hqGas;hqGas=function(C){r16gRecHq(C,'gas');return _g.apply(this,arguments);};}
{const _k=V21P.konbini;V21P.konbini=function(C){try{if(r16gRoute(L)&&R16.preW===world&&!R16.k21fin){const l=sngLoc(C.x,C.z),sd=Math.sign(l.d)||1;R16.k21rec.push({s:l.s,sd,y0:C.y0,C:r16gRec(C)});
   R16.keep.push([l.s-5.5,l.s+5.5,sd]);}}catch(e){r16Log(e,'rec k21');}return _k.apply(this,arguments);};}   // 入口（路邊到停車場）先佔住，後面的街景小東西不會擺在入口
// 路線關：開口（路邊 3.6～7.6 m）不准擺 v21s／v25 街景（消防栓、腳踏車、電線桿、灌木…）。
//   改包 V21S.ok（不用 V21S.mark：佔地記號會被 [1.4-LOOKB] 當成 2.8 m 高的方塊算地面影子 → 入口一條條暗帶）
{const _vp=v21sPrep;v21sPrep=function(lv){const r=_vp.apply(this,arguments);try{if(r16gRoute(L)&&R16.preW===world&&V21S.ok){const ok0=V21S.ok;R16.keep=R16.pre.map(g=>[g.c[0],g.c[1],g.sd]);
  V21S.ok=function(s,d,rr){const sd=d>=0?1:-1,ad=Math.abs(d),m=rr||0;for(const q of R16.keep)if(q[2]===sd&&s>q[0]-m-.5&&s<q[1]+m+.5&&ad>3.6-m&&ad<7.6+m)return false;return ok0.apply(this,arguments);};}}catch(e){r16Log(e,'keep');}return r;};}
// 建世界最後（[1.5-SNOWGAP] 開口之後）：鋪柏油、店面放到停車場高度、登記開口、收掉停車場裡的小東西
function r16gFinal(lv){R16.gaps=[];R16.boxes=[];R16.w=null;if(!r16gOn(lv)||!world)return;const t0=performance.now();
 if(r16gRoute(lv)){if(R16.preW!==world)return;R16.k21fin=true;try{r16gPlanK21(lv);}catch(e){r16Log(e,'k21f');}
  R16.pre=R16.pre.filter(g=>g.typ==='vis'||g.rec);try{r16gRailCut(lv);}catch(e){r16Log(e,'rail');}try{r16gPipeCut();}catch(e){r16Log(e,'pipe');}}
 if(!R16.pre.length)return;
 // 地形網格（每側一個，12 欄）：一般每個路線點一列；日光（nkTerrain）每 2 m 一列
 const NP=pts.length,T=[];for(const o of world.children){if(!o.isGroup||!o.children[0]||o.children[0].material!==MAT.terrain)continue;const cnt=o.children[0].geometry.attributes.position.count;if(cnt%12)continue;const NR=cnt/12;
  const st=NR===NP?1:NR===Math.ceil((NP-1)/2)+1?2:0;if(!st)continue;const P=o.children[0].geometry.attributes.position.array,r2=Math.min(NR-1,5),p=pts[Math.min(NP-1,r2*st)],k=(r2*12+6)*3;
  T.push({o,st,NR,sd:Math.sign((P[k]-p.x)*Math.cos(p.h)-(P[k+2]-p.z)*Math.sin(p.h))||1});}
 const LOT=V19_COL.lot;R16.deco={as:[],B:[],E:[],meshes:[]};
 for(const g of R16.pre){const tt=T.find(q=>q.sd===g.sd);if(!tt)continue;const grp=tt.o,st=tt.st,geo=grp.children[0].geometry,P=geo.attributes.position.array,N=geo.attributes.normal&&geo.attributes.normal.array,C=geo.attributes.color&&geo.attributes.color.array;
  const r0=Math.max(1,Math.floor(g.fl[0]-1.5)),r1=Math.min(pts.length-2,Math.ceil(g.fl[1]+1.5)),FD=g.flatD||g.lotD;
  for(let r2=Math.floor(r0/st);r2<=Math.ceil(r1/st)&&r2<tt.NR;r2++){const r=Math.min(NP-1,r2*st);const p=pts[r],w=sngEase(Math.min(1,Math.min(r-(g.fl[0]-1.5),(g.fl[1]+1.5)-r)/1.5)),ch=Math.cos(p.h),sh=Math.sin(p.h);if(w<=0)continue;
   const oc=r<g.c[0]?g.c[0]-r:r>g.c[1]?r-g.c[1]:0,wc=sngEase(Math.min(1,Math.max(0,1-oc/1.2)));   // 開口裡＝1，兩端 1.2 m 擦り付け
   let past=false;for(let c=0;c<12;c++){const k=(r2*12+c)*3,ad=Math.abs((P[k]-p.x)*ch-(P[k+2]-p.z)*sh);if(ad>FD+.6){if(past||ad>FD+6.6)break;past=true;}   // 停車場最裡面那一欄之後再一欄（在店面底下）也放平，停車場地面到店面前都是平的
    if(g.walk&&ad<6.05){const tg=p.y+(R16_CUT[c]!=null?R16_CUT[c]:.05);P[k+1]+=(tg-P[k+1])*w*wc;continue;}   // 小鎮：路緣、人行道照舊（顏色也不動），入口才切下げ（低緣石＋緩坡）
    const fy0=g.asph&&ad>=g.asph[0]-.3&&ad<=g.asph[1]+.3?.01:.03;P[k+1]+=(p.y+fy0-P[k+1])*w;if(N){N[k]+=(0-N[k])*w;N[k+1]+=(1-N[k+1])*w;N[k+2]+=(0-N[k+2])*w;const l=Math.hypot(N[k],N[k+1],N[k+2])||1;N[k]/=l;N[k+1]/=l;N[k+2]/=l;}
    if(C){const q=.97+.03*Math.sin(r*1.7+c),wk=g.walk&&ad<8.5&&c>0?(1-wc):0;for(let j=0;j<3;j++){const t=LOT[j]*q*(1-wk)+C[k-3+j]*wk;C[k+j]+=(t-C[k+j])*w;}}}}   // 小鎮入口以外：人行道內緣到停車場的坡也用人行道的顏色
  geo.attributes.position.needsUpdate=true;if(N)geo.attributes.normal.needsUpdate=true;if(C)geo.attributes.color.needsUpdate=true;
  try{r16gDeco(g);}catch(e){r16Log(e,'deco');}
  // 店面整組（標準街景合併網格裡這家店的範圍）放到停車場高度
  try{r16gShift(g,g.fy-(posAt(g.s,0).y+.03));}catch(e){r16Log(e,'shift');}
  g.R0=Math.max(0,g.R0);g.R1=Math.min(pts.length-1,g.R1);R16.gaps.push(g);}
 try{r16gDecoMesh();}catch(e){r16Log(e,'decoMesh');}
 // 登記到 [1.5-SNOWGAP] 的開口表：停車場可以停進去（openOff 不算衝出路面、出停車場先停＋靠左、場內調頭不算打轉、[1.3-STREET] 不擺東西在開口）
 for(const g of R16.gaps){SNG.gaps.push(g);for(let k=Math.floor(g.R0/16);k<=Math.floor(g.R1/16);k++){let a=SNG.gb.get(k);if(!a)SNG.gb.set(k,a=[]);a.push(g);}}
 try{r16gInst();}catch(e){r16Log(e,'inst');}
 try{r16gV21s();}catch(e){r16Log(e,'v21s');}
 try{r16gBoxes();}catch(e){r16Log(e,'boxes');}
 R16.w=world;R16.stat.gms=+(performance.now()-t0).toFixed(1);}
{const _r=sgpRaise;sgpRaise=function(lv){const r=_r.apply(this,arguments);try{r16gFinal(lv);}catch(e){r16Log(e,'final');}return r;};}
// 外觀（使用者回報「有點假」）：入口＋停車場鋪跟路面同材質的柏油（一關一個網格）、白色停車格線、車止め、のぼり旗、立て看板（V21S 頂點色材質，一關一個網格）
//   標準畫質：柏油、格線、のぼり 2 支；高畫質以上：再加車止め、立て看板、第 3 支のぼり。のぼり桿、看板補 N5 盒子；格線、車止め（≤0.15 m）車可以壓過
function r16gDeco(g){const D=R16.deco,sd=g.sd,hq=(typeof hqLevel==='function'?hqLevel():0)>=1,RY=s=>posAt(s,0).y;
 if(g.asph){const S=g.asphS==='p'?[Math.min(g.p[0],g.fl[0]+.4),Math.max(g.p[1],g.fl[1]-.4)]:g.c,a0=g.asph[0],a1=g.asph[1],rows=[];for(let x=S[0];x<S[1]+.5;x+=1)rows.push(Math.min(x,S[1]));
  for(const s of rows){const k=L.surf(Math.round(s)),SF=SURF[k]||SURF.dry,mi=SF.gloss?1:(k==='wet'||k==='ice')?2:0,A=D.as[mi]||(D.as[mi]={P:[],C:[],U:[],I:[],n:0,rows:0}),y=RY(s)+.035;
   const b0=g.walk&&(s<g.c[0]-.6||s>g.c[1]+.6)?7.9:a0;   // 小鎮：入口以外從人行道後面（坡腳）開始鋪
   for(const ad of[b0,a1]){const q=posAt(s,sd*ad),f=.8*(.95+.04*Math.sin(s*1.3+ad));A.P.push(q.x,y,q.z);A.C.push(SF.c[0]*f,SF.c[1]*f,SF.c[2]*f);A.U.push(sd*ad/4,s/4);}
   if(s!==rows[0]){const b=A.n-2;A.I.push(b,b+2,b+1,b+1,b+2,b+3);}A.n+=2;}}
 const C={T:a=>{const q=posAt(a[0],sd*a[2]);return[q.x,RY(a[0])+a[1],q.z];}},B=D.B,col=v21sCol,box=(s,ad,hl,hw,h,kind)=>{const q=posAt(s,sd*ad),Bx=mkOBB(q.x,q.z,q.h,hl,hw),l=locate(q.x,q.z,Math.round(g.s));Bx.kind=kind;Bx.r=Math.hypot(hl,hw);Bx.s0=l.s-Bx.r;Bx.s1=l.s+Bx.r;Bx.h=h;Bx.rs16=g.k;(g.decoBoxes||(g.decoBoxes=[])).push(Bx);};
 // 停車格（標準便利商店：店面前 4 格，沿路 2.5 m、離路 7～11.5 m，車頭朝店）
 if(g.typ==='vis'&&g.k==='konbini'){const W=col('#f7f7f2'),K=col('#d9d5cb');g.stalls=[];
  for(let i=0;i<=4;i++){const s=g.s+sd*(-5+i*2.5);v21sFlat(C,B,s-.08,7.0,s+.08,11.5,.05,W);}v21sFlat(C,B,g.s-5.08,11.35,g.s+5.08,11.5,.05,W);
  for(let i=0;i<4;i++){const s=g.s+sd*(-3.75+i*2.5);g.stalls.push({sc:s,dc:9.1});v21sBox(C,B,s-.75,.03,10.75,s+.75,.15,10.95,K,col('#ebe7de'));}}
 // のぼり旗（入口兩側、店面前；原創配色、不寫字）
 const ad0=g.walk?6.45:5.2,spots=[g.c[0]-.9,g.c[1]+.9,g.c[1]+2.4];
 const PO=col('#c9ccd0'),CL=[col('#d23b34'),col('#2f7fc0'),col('#d23b34')],TB=col('#f2c230');
 spots.forEach((s,i)=>{if(s<g.p[0]-1||s>g.p[1]+1)return;const sg=s<g.c[0]?-1:1;v21sBox(C,B,s-.03,.03,ad0-.03,s+.03,2.95,ad0+.03,PO,PO);
  const a=s+sg*.06,b=s+sg*.56;v21sQuad(B,C.T([a,1.05,ad0]),C.T([b,1.05,ad0]),C.T([b,2.55,ad0]),C.T([a,2.55,ad0]),CL[i%3],null);v21sQuad(B,C.T([a,2.55,ad0]),C.T([b,2.55,ad0]),C.T([b,2.82,ad0]),C.T([a,2.82,ad0]),TB,null);
  v21sBox(C,B,Math.min(s,b),2.82,ad0-.015,Math.max(s,b),2.85,ad0+.015,PO,PO);box(s,ad0,.08,.08,2.9,'pole');});
 // 立て看板（便利商店門口旁；白底＋色帶、不寫字）
 const sgAd=g.typ==='vis'&&g.k==='konbini'?11.15:g.typ==='k21'?15.7:null;
 if(sgAd){const s=g.s+sd*5.6;v21sBox(C,B,s-.36,.03,sgAd-.22,s+.36,1.25,sgAd+.22,col('#f6f4ec'),col('#c8323c'));v21sBox(C,B,s-.37,.95,sgAd-.23,s+.37,1.22,sgAd+.23,col('#c8323c'));v21sBox(C,B,s-.37,.55,sgAd-.235,s+.37,.62,sgAd+.235,col('#2b7a5e'));box(s,sgAd,.4,.26,1.3,'big');}
 // 小鎮入口：低緣石（一般路緣 18 cm → 入口 5 cm，顏色淺一點看得出來）
 if(g.walk)v21sBox(C,B,g.c[0],.0,3.86,g.c[1],.06,4.02,col('#d4d3cd'),col('#e2e1dc'));
 // 停車場照明（店面範圍兩端，柱＋燈箱；燈箱用 V21S 不受光材質）
 if(g.typ!=='hq'){const lad=g.walk?7.2:5.6,E=D.E;for(const s of g.typ==='vis'&&g.k==='konbini'?[g.s+sd*10.6]:[g.fl[0]+.6,g.fl[1]-.6]){   // 標準便利商店另一側本來就有一支燈
   v21sBox(C,B,s-.07,.03,lad-.07,s+.07,4.6,lad+.07,PO,PO);v21sBox(C,B,s-.05,4.45,lad,s+.05,4.55,lad+1.1,PO,PO);
   const H=C.T([s-.22,4.38,lad+.85]),I=C.T([s+.22,4.38,lad+.85]),J=C.T([s+.22,4.38,lad+1.35]),K2=C.T([s-.22,4.38,lad+1.35]);v21sQuad(E,H,I,J,K2,col('#fff4d6'),null);v21sQuad(E,H,K2,J,I,col('#fff4d6'),null);v21sBox(C,B,s-.24,4.39,lad+.83,s+.24,4.5,lad+1.37,PO,PO);box(s,lad,.1,.1,4.6,'pole');}}}
// 一關的柏油（每種路面材質一個網格）＋小物件（一個網格）
function r16gDecoMesh(){const D=R16.deco;D.meshes=[];const mats=[MAT.road,MAT.roadGloss,MAT.roadWet];
 D.as.forEach((A,mi)=>{if(!A||!A.I.length)return;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(A.P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(A.C,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(A.U,2));g.setIndex(A.I);g.computeVertexNormals();g.computeBoundingSphere();const m=new THREE.Mesh(g,mats[mi]);m.receiveShadow=true;m.userData.rs16a=1;world.add(m);D.meshes.push(m);});
 if(D.B.length&&V21S.mat){const m=v21sMesh([D.B,[],[]],V21S.mat,'L');if(m){delete m.userData.v21s;m.userData.rs16d=1;m.userData.lbNo=1;world.add(m);D.meshes.push(m);
   if(SNG.w!==world){SNG.w=world;SNG.mine=new Set();}SNG.mine.add(m);}}
 if(D.E.length&&V21S.lit){const m=v21sMesh([D.E,[],[]],V21S.lit,'E');if(m){delete m.userData.v21s;m.userData.rs16d=1;m.userData.lbNo=1;world.add(m);D.meshes.push(m);SNG.mine.add(m);}}   // N5 不要把整個網格當一個盒子（桿子、看板另外補盒子）
 R16.stat.deco=D.meshes.length;}
// 店面上下挪（正負都可以；[1.5-SNOWGAP] sngShiftStd 只往下）
function r16gShift(g,dl){if(Math.abs(dl)<.015)return;const inF=r16gInF(g),vis=g.typ==='vis';
 const ms=vis?world.children.filter(m=>m.isMesh&&(m.material===visSiteMat||m.material===visAtlasMat)):r16gMeshes(g,false);
 for(const m of ms){const A=m.geometry.attributes.position;let n=0;
  for(let i=0;i<A.count;i++)if(inF(A.getX(i),A.getZ(i))){A.setY(i,A.getY(i)-dl);n++;}if(n){A.needsUpdate=true;m.geometry.computeBoundingSphere();m.geometry.computeBoundingBox();}}
 if(vis)for(const l of VIS2.lights||[])if(l.shop&&inF(l.x,l.z))l.y-=dl;g.shift=+dl.toFixed(2);}
// 店面範圍（本身座標）→ 判斷函式；lat＝離路方向（相對 dc）、al＝沿路×側別
function r16gFrame(g){const P0=posAt(g.s,g.sd*g.dc),h=P0.h,sd=g.sd;return{P0,h,Xx:Math.cos(h)*sd,Xz:-Math.sin(h)*sd,Zx:Math.sin(h)*sd,Zz:Math.cos(h)*sd};}
function r16gInF(g,m){const F=r16gFrame(g),B=g.box,e=m||0;return(x,z)=>{const dx=x-F.P0.x,dz=z-F.P0.z,lx=dx*F.Xx+dz*F.Xz,lz=dx*F.Zx+dz*F.Zz;return lx>=B[0]-e&&lx<=B[1]+e&&lz>=B[2]-e&&lz<=B[3]+e;};}
// 店面範圍附近、世界座標的合併網格（v21s／v25 街景、HQ 店家）：不含地形、路面、護欄、反光／透明、黃框；vis＝只要看得到的
function r16gMeshes(g,vis,Bb){const F=r16gFrame(g),b=Bb||g.box,R=Math.hypot(b[1]-b[0],b[3]-b[2])/2+1,cx=F.P0.x+F.Xx*(b[0]+b[1])/2+F.Zx*(b[2]+b[3])/2,cz=F.P0.z+F.Xz*(b[0]+b[1])/2+F.Zz*(b[2]+b[3])/2,out=[];
 const seen=o=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;return true;};world.updateMatrixWorld(true);
 world.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.isSprite||!o.geometry||!o.geometry.attributes.position)return;const m=Array.isArray(o.material)?o.material[0]:o.material;
  if(!m||m===MAT.terrain||m===MAT.road||m===MAT.roadGloss||m===MAT.roadWet||m===MAT.railD||m===visSiteMat||m===visAtlasMat||m.depthWrite===false||(m.transparent&&m.opacity<.5))return;if(o.userData&&(o.userData.rs16||o.userData.lbNo))return;
  if(typeof VISG!=='undefined'&&o===VISG.mesh)return;const E=o.matrixWorld.elements;if(Math.abs(E[0]-1)>1e-6||Math.abs(E[5]-1)>1e-6||Math.abs(E[10]-1)>1e-6||Math.abs(E[12])>1e-6||Math.abs(E[13])>1e-6||Math.abs(E[14])>1e-6)return;   // 頂點就是世界座標的才動
  if(vis&&(!seen(o)||o.layers.mask!==1))return;const gm=o.geometry;if(!gm.boundingSphere)gm.computeBoundingSphere();const bs=gm.boundingSphere;if((bs.center.x-cx)**2+(bs.center.z-cz)**2>(bs.radius+R)**2)return;out.push(o);});return out;}
// 停車場裡（柏油範圍、離路 4.6 m 以外）的實例：矮的（草叢、灌木、樹）收起來；高的柱子（路燈、電線桿）留著接到新的地面（N5 會登記碰撞）
function r16gInst(){R16.stat.hid=0;R16.stat.seat=0;world.traverse(o=>{if(!o.isInstancedMesh)return;const{n,arr}=sngInstArr(o);const gb=o.geometry.boundingBox||(o.geometry.computeBoundingBox(),o.geometry.boundingBox);
  const tree=treeIMs.includes(o)||o.material===MAT.tree||!!(o.userData&&(o.userData.lbTree||o.userData.hqTree||o.userData.v19)),tall=!tree&&gb.max.y-gb.min.y>=2,flat=gb.max.y-gb.min.y<.05;let ch=false;
  for(let i=0;i<n;i++){const k=i*16;if(arr[k]===0&&arr[k+5]===0&&arr[k+10]===0)continue;const x=arr[k+12],z=arr[k+14];
   for(const g of R16.gaps){const P=posAt(g.s,g.sd*12);if((x-P.x)**2+(z-P.z)**2>40*40)continue;const l=locate(x,z,Math.round(g.s)),ad=Math.abs(l.d);if(Math.sign(l.d)!==g.sd||l.s<g.fl[0]-.5||l.s>g.fl[1]+.5||ad>g.lotD+.5)continue;
    const inC=l.s>=g.c[0]&&l.s<=g.c[1];if(ad<(inC?3.9:g.railD+.6))break;   // 路肩、護欄帶上的（護欄柱、反光柱…）照舊；開口裡從路邊起都算
    const fy=posAt(l.s,0).y+.03;if(tall){const sy=Math.hypot(arr[k+4],arr[k+5],arr[k+6]),yb=arr[k+13]+sy*gb.min.y;if(Math.abs(yb-fy)>.03){arr[k+13]+=fy-yb;R16.stat.seat++;ch=true;}break;}
    if(flat)break;for(let j=0;j<11;j++)arr[k+j]=0;arr[k+15]=1;R16.stat.hid++;ch=true;break;}}
  if(ch)o.instanceMatrix.needsUpdate=true;});VIS2.lastWinS=-1e9;}
// 停車場柏油範圍裡 [VIS] v24 近路邊的灌木、高草（合併在 v21s 區塊網格裡，沒有碰撞）：那幾個三角形收掉（三角形中心在範圍裡、離地 2 m 內）
function r16gV21s(){R16.stat.tri=0;const V=new THREE.Vector3();const C=R16.gaps.map(g=>{const P=posAt(g.s,g.sd*10);return{g,x:P.x,z:P.z,R:(g.fl[1]-g.fl[0])/2+g.lotD+4,inF:g.typ==='vis'?null:r16gInF(g)};});   // hq／k21：店面範圍裡的（店本身）不收
 world.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||!o.userData||!o.userData.v21s||!o.geometry||!o.geometry.attributes.position)return;const geo=o.geometry,P=geo.attributes.position,I=geo.index;
  if(!geo.boundingSphere)geo.computeBoundingSphere();o.updateMatrixWorld(true);const bc=geo.boundingSphere.center.clone().applyMatrix4(o.matrixWorld),br=geo.boundingSphere.radius;
  const cs=C.filter(q=>(q.x-bc.x)**2+(q.z-bc.z)**2<(q.R+br)**2);if(!cs.length)return;const nt=I?I.count/3:P.count/3;let ch=false;
  const W=new THREE.Vector3(),inLot=(q,a,b,c)=>{W.set(0,0,0);for(const vi of[a,b,c])W.add(V.fromBufferAttribute(P,vi).applyMatrix4(o.matrixWorld));W.multiplyScalar(1/3);if((W.x-q.x)**2+(W.z-q.z)**2>q.R*q.R)return false;
   const g=q.g,l=locate(W.x,W.z,Math.round(g.s)),ad=Math.abs(l.d);return Math.sign(l.d)===g.sd&&l.s>=g.p[0]-1.2&&l.s<=g.p[1]+1.2&&ad>=g.railD+.3&&ad<=g.lotD+.5&&W.y-l.y<2&&!(q.inF&&q.inF(W.x,W.z));};   // 三角形中心在停車場（前後多 1.2 m，邊上的灌木整叢收掉）
  for(let t=0;t<nt;t++){const a=I?I.getX(t*3):t*3,b=I?I.getX(t*3+1):t*3+1,c=I?I.getX(t*3+2):t*3+2;
   for(const q of cs){if(!inLot(q,a,b,c))continue;if(I){I.setX(t*3+1,a);I.setX(t*3+2,a);}else{for(const v of[b,c])P.setXYZ(v,P.getX(a),P.getY(a),P.getZ(a));}R16.stat.tri++;ch=true;break;}}
  if(ch){if(I)I.needsUpdate=true;else P.needsUpdate=true;}});}
// 店家（VIS2 合併網格）車開得到的部分：照 visBuildRoadside 的尺寸補 N5 盒子（本身座標：x＝離路方向、z＝沿路×側別；原點 posAt(s, sd×dc)）
const R16G_PARTS={konbini:[[2,11,-7,7,4.6,'big'],[.96,1.44,6.16,6.64,1.1,'pole'],[-3.13,-2.87,-8.63,-8.37,6.4,'pole'],[1.7,2.5,8.08,11.12,1.9,'big'],[-2.1,-.3,-7.4,-5.6,.5,'big'],[-2.1,-.3,5.9,7.7,.5,'big']],
 gas:[[4.33,4.67,-3.97,-3.63,4.4,'pole'],[4.33,4.67,3.63,3.97,4.4,'pole'],[9.33,9.67,-3.97,-3.63,4.4,'pole'],[9.33,9.67,3.63,3.97,4.4,'pole'],[6.5,7.5,-3.8,-.6,1.75,'big'],[6.5,7.5,.6,3.8,1.75,'big'],
  [11.5,16.5,-7.5,-.5,3.4,'big'],[-2.6,-2.4,6.1,6.3,3.6,'pole']]};
function r16gBoxes(){R16.boxes=[];for(const g of R16.gaps){for(const B of g.decoBoxes||[]){R16.boxes.push(B);g.boxes++;}if(g.typ!=='vis'){try{r16gRaster(g);}catch(e){r16Log(e,'raster');}continue;}const P0=posAt(g.s,g.sd*g.dc),h=P0.h,sd=g.sd,X=[Math.cos(h)*sd,-Math.sin(h)*sd],Z=[Math.sin(h)*sd,Math.cos(h)*sd];
  for(const[x0,x1,z0,z1,ht,kind]of R16G_PARTS[g.k]||[]){const cx=(x0+x1)/2,cz=(z0+z1)/2,wx=P0.x+X[0]*cx+Z[0]*cz,wz=P0.z+X[1]*cx+Z[1]*cz,hl=Math.max(.08,(z1-z0)/2),hw=Math.max(.08,(x1-x0)/2);
   const B=mkOBB(wx,wz,h,hl,hw),l=locate(wx,wz,Math.round(g.s));B.kind=kind;B.r=Math.hypot(hl,hw);B.s0=l.s-B.r;B.s1=l.s+B.r;B.h=ht;B.rs16=g.k;R16.boxes.push(B);g.boxes++;}}}
// hq／k21：店面範圍（沿路前後再多 4.5 m：車在停車場開得到的範圍）裡看得到的合併網格三角形，離地 0.3～2 m 的部分每 0.25 m 一格標記，再併成長方形盒子（看得到＝撞得到、盒子不超出看得到的東西 0.25 m）
//   v21s 合併網格依畫質只畫前段（setDrawRange：prio 0 一定畫、1、2 依畫質）→ 每格記「最常畫的」prio，同 prio 的格子併在一起，
//   盒子放進 [1.5-SNOWGAP] 的盒子表（SNG.bk，src＝那個 prio 的一個三角形 → sngBoxOn 照現在畫不畫決定撞不撞，跟著畫質分級）
function r16gRaster(g,list){const F=r16gFrame(g),B=g.typ==='vis'?g.box.slice():[g.box[0],g.box[1],g.box[2]-4.5,g.box[3]+4.5],CS=.25,nx=Math.ceil((B[1]-B[0])/CS),nz=Math.ceil((B[3]-B[2])/CS),rk=new Uint8Array(nx*nz).fill(9),top=new Float32Array(nx*nz),y0=posAt(g.s,0).y+.03;
 const V=[new THREE.Vector3(),new THREE.Vector3(),new THREE.Vector3()],L=[[0,0,0],[0,0,0],[0,0,0]],rep=[null,null,null];let ns=0;
 if(SNG.w!==world){SNG.w=world;SNG.mine=new Set();}
 const BB=new THREE.Box3(),inR=(x,z)=>{const dx=x-F.P0.x,dz=z-F.P0.z,lx=dx*F.Xx+dz*F.Xz,lz=dx*F.Zx+dz*F.Zz;return lx>=B[0]&&lx<=B[1]&&lz>=B[2]&&lz<=B[3];};
 for(const o of list||r16gMeshes(g,true,B)){
  // 30 m 以內的小網格：[1.2-N5] 會把整個網格當一個盒子（停車場變成看不見的牆）→ 跟 [1.5-SNOWGAP] 一樣在 N5 掃描時藏起來，改用這裡照三角形量的盒子
  {const gm=o.geometry;if(!gm.boundingBox)gm.computeBoundingBox();BB.copy(gm.boundingBox).applyMatrix4(o.matrixWorld);if(BB.max.x-BB.min.x<=30&&BB.max.z-BB.min.z<=30&&inR((BB.min.x+BB.max.x)/2,(BB.min.z+BB.max.z)/2))SNG.mine.add(o);}const P=o.geometry.attributes.position,I=o.geometry.index,nt=I?I.count/3:P.count/3,cut=o.userData&&o.userData.v21s&&o.userData.v21s.cut;
  for(let t=0;t<nt;t++){for(let j=0;j<3;j++){const vi=I?I.getX(t*3+j):t*3+j;V[j].fromBufferAttribute(P,vi);const dx=V[j].x-F.P0.x,dz=V[j].z-F.P0.z;L[j][0]=dx*F.Xx+dz*F.Xz;L[j][1]=dx*F.Zx+dz*F.Zz;L[j][2]=V[j].y-y0;}
   if(Math.max(L[0][0],L[1][0],L[2][0])<B[0]||Math.min(L[0][0],L[1][0],L[2][0])>B[1]||Math.max(L[0][1],L[1][1],L[2][1])<B[2]||Math.min(L[0][1],L[1][1],L[2][1])>B[3])continue;
   if(Math.max(L[0][2],L[1][2],L[2][2])<.3||Math.min(L[0][2],L[1][2],L[2][2])>2)continue;
   const pr=cut&&!I?(t*3<cut[0]?0:t*3<cut[1]?1:2):0;if(!rep[pr])rep[pr]=[o,I?-1:t*3];
   const e=Math.max(Math.hypot(L[1][0]-L[0][0],L[1][1]-L[0][1],(L[1][2]-L[0][2])*1.5),Math.hypot(L[2][0]-L[0][0],L[2][1]-L[0][1],(L[2][2]-L[0][2])*1.5),Math.hypot(L[2][0]-L[1][0],L[2][1]-L[1][1],(L[2][2]-L[1][2])*1.5)),n=Math.min(100,Math.max(1,Math.ceil(e/.15)));
   for(let i=0;i<=n;i++)for(let j=0;j<=n-i;j++){const u=i/n,v=j/n,w=1-u-v,x=L[0][0]*w+L[1][0]*u+L[2][0]*v,z=L[0][1]*w+L[1][1]*u+L[2][1]*v,y=L[0][2]*w+L[1][2]*u+L[2][2]*v;if(y<.3||y>2)continue;
    const ix=Math.floor((x-B[0])/CS),iz=Math.floor((z-B[2])/CS);if(ix<0||iz<0||ix>=nx||iz>=nz)continue;const q=ix*nz+iz;if(pr<rk[q])rk[q]=pr;ns++;const yt=Math.max(L[0][2],L[1][2],L[2][2]);if(yt>top[q])top[q]=yt;}}}
 // 建物填實：範圍裡有標記的格子 → 整塊都標（取裡面最常畫的 prio）
 for(const q of list?[]:g.solid||[]){const i0=Math.max(0,Math.floor((q[0]-B[0])/CS)),i1=Math.min(nx-1,Math.ceil((q[1]-B[0])/CS)-1),j0=Math.max(0,Math.floor((q[2]-B[2])/CS)),j1=Math.min(nz-1,Math.ceil((q[3]-B[2])/CS)-1);let m=9,ht=0;
  for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){m=Math.min(m,rk[i*nz+j]);ht=Math.max(ht,top[i*nz+j]);}if(m>2)continue;for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){rk[i*nz+j]=Math.min(rk[i*nz+j],m);top[i*nz+j]=Math.max(top[i*nz+j],ht);}}
 for(let pr=0;pr<3;pr++){if(!rep[pr])continue;
  // 併成長方形：每一列（離路方向 ix）找沿路的連續段，跟上一列一樣的段就延長
  const open=new Map(),rects=[];for(let ix=0;ix<=nx;ix++){const runs=new Set();if(ix<nx){let iz=0;while(iz<nz){if(rk[ix*nz+iz]!==pr){iz++;continue;}const a=iz;while(iz<nz&&rk[ix*nz+iz]===pr)iz++;runs.add(a+','+(iz-1));}}
   for(const[k,r]of open)if(!runs.has(k)){rects.push(r);open.delete(k);}for(const k of runs){if(!open.has(k)){const[a,b]=k.split(',').map(Number);open.set(k,{x0:ix,x1:ix,z0:a,z1:b});}else open.get(k).x1=ix;}}
  for(const r of rects){let ht=0;for(let ix=r.x0;ix<=r.x1;ix++)for(let iz=r.z0;iz<=r.z1;iz++)ht=Math.max(ht,top[ix*nz+iz]);
   const lx0=B[0]+r.x0*CS,lx1=B[0]+(r.x1+1)*CS,lz0=B[2]+r.z0*CS,lz1=B[2]+(r.z1+1)*CS,cx=(lx0+lx1)/2,cz=(lz0+lz1)/2,wx=F.P0.x+F.Xx*cx+F.Zx*cz,wz=F.P0.z+F.Xz*cx+F.Zz*cz,hl=(lz1-lz0)/2,hw=(lx1-lx0)/2;
   const Bx=mkOBB(wx,wz,F.h,hl,hw),l=locate(wx,wz,Math.round(g.s));Bx.kind=Math.max(hl,hw)<=.6?'pole':'big';Bx.r=Math.hypot(hl,hw);Bx.s0=l.s-Bx.r;Bx.s1=l.s+Bx.r;Bx.h=+Math.max(.5,ht).toFixed(1);Bx.rs16=g.k;Bx.sng=1;Bx.src=[rep[pr]];
   SNG.boxes.push(Bx);for(let q=Math.floor((Bx.s0-2)/10);q<=Math.floor((Bx.s1+2)/10);q++){let a=SNG.bk.get(q);if(!a)SNG.bk.set(q,a=[]);a.push(Bx);}g.boxes++;}}
 g.rast=ns;}
// [1.3-STREET2] 的葉片卡網格（S2：HQ 的灌木、樹籬、庭木的葉團改畫在這裡）在建世界的最外層才建（比開口晚）→ 建好後再補：
//   停車場範圍（店本身以外）的葉團收掉；hq／k21 店本身的部分跟著店面上下挪；店面範圍裡剩下的照三角形補盒子（跟著 S2 每段的可見性）
function r16gS2(){if(!R16.gaps.length||R16.w!==world||typeof S2==='undefined'||!S2.meshes||!S2.meshes.length||S2.world!==world)return;const V=new THREE.Vector3(),W=new THREE.Vector3();let nh=0;
 for(const g of R16.gaps){const inF=g.typ==='vis'?null:r16gInF(g),F=r16gFrame(g),R=(g.fl[1]-g.fl[0])/2+g.flatD+6,list=[];
  for(const o of S2.meshes){const geo=o.geometry,P=geo.attributes.position;if(!geo.boundingSphere)geo.computeBoundingSphere();const bs=geo.boundingSphere;if((bs.center.x-F.P0.x)**2+(bs.center.z-F.P0.z)**2>(bs.radius+R)**2)continue;list.push(o);
   const I=geo.index,nt=I?I.count/3:P.count/3;let ch=false;
   for(let t=0;t<nt;t++){const a=I?I.getX(t*3):t*3,b=I?I.getX(t*3+1):t*3+1,c=I?I.getX(t*3+2):t*3+2;W.set(0,0,0);for(const vi of[a,b,c])W.add(V.fromBufferAttribute(P,vi));W.multiplyScalar(1/3);
    if(inF&&inF(W.x,W.z))continue;const l=locate(W.x,W.z,Math.round(g.s)),ad=Math.abs(l.d);if(Math.sign(l.d)!==g.sd||l.s<g.p[0]-1.2||l.s>g.p[1]+1.2||ad<g.railD+.3||ad>g.lotD+.5||W.y-l.y>2.5)continue;
    if(I){I.setX(t*3+1,a);I.setX(t*3+2,a);}else{for(const v of[b,c])P.setXYZ(v,P.getX(a),P.getY(a),P.getZ(a));}nh++;ch=true;}
   if(inF&&g.shift){let n=0;for(let i=0;i<P.count;i++)if(inF(P.getX(i),P.getZ(i))){P.setY(i,P.getY(i)-g.shift);n++;}if(n)ch=true;}
   if(ch){if(I)I.needsUpdate=true;P.needsUpdate=true;geo.computeBoundingSphere();}}
  if(list.length)try{r16gRaster(g,list);}catch(e){r16Log(e,'s2 raster');}}
 R16.stat.s2=nh;}
{const _e=s2End;s2End=function(lv){const r=_e.apply(this,arguments);try{r16gS2();}catch(e){r16Log(e,'s2');}return r;};}
{const _sb=n5StatBuild;n5StatBuild=function(){const r=_sb.apply(this,arguments);try{if(R16.w===world&&R16.boxes.length&&N5.stat)for(const B of R16.boxes){N5.stat.push(B);for(let k=Math.floor((B.s0-2)/10);k<=Math.floor((B.s1+2)/10);k++){let a=N5.statB.get(k);if(!a)N5.statB.set(k,a=[]);a.push(B);}}N5.statN=N5.stat?N5.stat.length:0;}catch(e){r16Log(e,'n5');}return r;};}
function r16gAt(s,d){if(!R16.gaps.length||R16.w!==world)return null;const sd=d>0?1:-1;for(const g of R16.gaps)if(g.sd===sd&&s>=g.R0&&s<=g.R1)return g;return null;}
// 碰撞：開口裡可以開；開口外的護欄帶（|d| 3.85～護欄＋0.45）兩面都撞得到：車在路上照原本（往路推），車在停車場那側往外推；護欄端點往開口推
function r16gWall(g,s,d){const ad=Math.abs(d),sg=d>0?1:-1,back=g.railD+.45;
 if(s>=g.c[0]&&s<=g.c[1])return null;                   // 開口：不是牆
 if(ad>=back)return null;                                 // 護欄後面（停車場、草地）：不是牆（建物有 N5 盒子；離路 10 m 照舊算衝出路面）
 const behind=Math.abs(sim.d)>g.railD&&Math.sign(sim.d)===sg;let best=1e9,ax=0,sn=sg;
 if(!behind){best=ad-BANK;ax=0;sn=sg;}else{best=back-ad;ax=0;sn=-sg;}
 const da=s<g.c[0]?g.c[0]-s:s-g.c[1];if(da<1.2&&da<best){best=da;ax=1;sn=s<g.c[0]?-1:1;}
 WA.ax=ax;WA.sgn=sn;WA.p=Math.max(1e-4,best);WA.kind='rail';return true;}
{const _w=wallAt;wallAt=function(s,d){const r=_w(s,d);if(!r||WA.kind!=='rail'||!R16.gaps.length)return r;const g=r16gAt(s,d);if(!g)return r;const x=r16gWall(g,s,d);if(x==null){WA.p=0;return false;}return x;};}

/* ---------- ① 休息小任務 ---------- */
function r16OnLv(lv){return R16.on&&!!(lv&&!lv.pad&&!lv.quiz&&lv.key!=='free'&&(lv.endless||lv.route3));}   // 熱門路線（ROUTE_COMMON 也有 free:true）、無限路；自由練習不算
function r16Reset(){if(R16.mesh){if(R16.mesh.parent)R16.mesh.parent.remove(R16.mesh);try{R16.mesh.geometry.dispose();}catch(e){}R16.mesh=null;}
 R16.run={offers:0,tgt:null,done:false,hold:0,said:{},next:0,lv:L,doneT:null,ach:false};R16.stall=null;R16.say=null;}
r16Reset();
const R16_KIND={konbini:'便利商店',store:'店家停車場'};
// 點有沒有在碰撞盒（N5 路邊盒子、[1.5-SNOWGAP] 補的盒子、停著的車）裡（外擴 m）
function r16Hit(x,z,s,m){const inB=B=>{const dx=x-B.x,dz=z-B.z;return Math.abs(dx*B.fx+dz*B.fz)<B.hl+m&&Math.abs(dx*B.lx+dz*B.lz)<B.hw+m;};
 for(let k=Math.floor((s-12)/10);k<=Math.floor((s+12)/10);k++){const a=N5.statB&&N5.statB.get(k);if(a)for(const B of a)if(inB(B))return true;const b=SNG.bk&&SNG.bk.get(k);if(b)for(const B of b)if(sngBoxOn(B)&&inB(B))return true;}
 for(const w of N5.cars){const o=w.deref();if(!o||o===car||!o.userData||!o.userData.dims||!n5Root(o))continue;const p=n5Pos(o);if((p.x-x)**2+(p.z-z)**2>15*15)continue;if(inB(n5CarOBB(o,p.x,p.z,o.rotation.y)))return true;}
 return false;}
// 車格地面高度：往下打射線找最上面的地面（[HQ]／店家停車場的鋪面網格比地形高幾公分）；找不到用地形
const R16_RC=new THREE.Raycaster();
function r16Floor(g,s,ad){const p=posAt(s,ad*g.sd),y0=posAt(s,0).y,base=y0+(g.tab?Math.max(0,sngH(g,s,ad)):.03);
 try{R16_RC.set(new THREE.Vector3(p.x,y0+2.5,p.z),new THREE.Vector3(0,-1,0));R16_RC.far=4;R16_RC.camera=camera;for(const h of R16_RC.intersectObjects(world.children,true)){const o=h.object,m=Array.isArray(o.material)?o.material[0]:o.material;
   if(!o.visible||o.isSprite||o.isPoints||o.isLine||(o.userData&&o.userData.rs16)||!m||m.transparent||m.depthWrite===false||o.layers.mask!==1)continue;let car=false;for(let q=o;q;q=q.parent)if(q.userData&&q.userData.dims){car=true;break;}if(car)continue;
   const y=h.point.y;if(y<=y0+.6&&y>=y0-.6)return Math.max(base,y);}}catch(e){}return base;}
// 車格：2.5 m（沿路）× 5 m（離路方向），車頭朝店；整格（外擴 0.3 m）在停車場地面上、沒有盒子
function r16StallFind(g){const HW=1.25,HL=2.5,M=.3,cm=(g.c[0]+g.c[1])/2,dMax=Math.min(g.lotD,18)-HL-M;let best=null,bs=-1e9;
 if(g.stalls)var pre=g.stalls.slice().sort((a,b)=>Math.abs(a.sc-cm)-Math.abs(b.sc-cm));
 const ok=(sc,dc)=>{for(let a=-1;a<=1.0001;a+=.25)for(let b=-1;b<=1.0001;b+=.25){const s=sc+a*(HW+M),ad=dc+b*(HL+M);if(ad<5.2)return false;
   if(g.tab){if(s<g.R0||s>g.R1||sngH(g,s,ad)>=SNG.HC-.08)return false;}else if(s<g.p[0]+.2||s>g.p[1]-.2||ad>g.lotD-.1)return false;
   const P=posAt(s,ad*g.sd);if(r16Hit(P.x,P.z,s,0))return false;}return true;};
 if(pre)for(const q of pre)if(ok(q.sc,q.dc))return{sc:q.sc,dc:q.dc};   // 畫好的停車格優先（靠入口中間）
 for(let sc=Math.ceil((g.p[0]+HW)*2)/2;sc<=g.p[1]-HW;sc+=.5)for(let dc=dMax;dc>=5.2+HL+M;dc-=.25){const sco=dc*2-Math.abs(sc-cm)*.5;if(sco<=bs)continue;if(ok(sc,dc)){best={sc,dc};bs=sco;break;}}
 return best;}
// 黃框（4 條，平貼地面、合成一個網格；不算碰撞）
function r16Frame(g,st){const HW=1.25,HL=2.5,w=.2,sd=g.sd,P=[],add=(s0,s1,a0,a1)=>{const q=[[s0,a0],[s1,a0],[s1,a1],[s0,a1]].map(([s,ad])=>{const p=posAt(s,ad*sd);return[p.x,r16Floor(g,s,ad)+.04,p.z];});for(const i of[0,1,2,0,2,3])P.push(...q[i]);};
 const s0=st.sc-HW,s1=st.sc+HW,a0=st.dc-HL,a1=st.dc+HL;add(s0,s1,a0,a0+w);add(s0,s1,a1-w,a1);add(s0,s0+w,a0,a1);add(s1-w,s1,a0,a1);
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.computeVertexNormals();geo.computeBoundingSphere();
 const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:0xffd100,transparent:true,opacity:.9,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-4}));
 m.renderOrder=2;m.userData.lbNo=1;m.userData.lbNoRecv=1;m.userData.rs16=1;world.add(m);return m;}
// 找前方的停車場（左側優先；便利商店優先於店家停車場）
function r16Pick(){const c=sim,cand=[];for(const g of SNG.gaps){if(!g.lotD||g.noch||(g.k!=='konbini'&&g.k!=='store'))continue;const m=(g.c[0]+g.c[1])/2,ds=m-c.s;if(ds<R16.near||ds>R16.far)continue;if(L.endless&&g.p[1]>totalLen-215)continue;/* 無限路最後 200 m 會換下一段路 */cand.push({g,ds});}
 cand.sort((a,b)=>(a.g.sd>0?0:1)-(b.g.sd>0?0:1)||(a.g.k==='konbini'?0:1)-(b.g.k==='konbini'?0:1)||a.ds-b.ds);
 for(const x of cand){if(R16.run.tried&&R16.run.tried.has(x.g))continue;(R16.run.tried||(R16.run.tried=new Set())).add(x.g);const st=r16StallFind(x.g);if(st)return{g:x.g,st};}return null;}
// 教練提示：別的（警告、規則）正在講就等一下再講（最多等 6 秒）
function r16Say(txt,kind,hold,pri){let sh=null;try{sh=gameShortTable(txt);}catch(e){}R16.lastSay=txt;R16.say={txt,sh,kind:kind||'info',hold:hold||4.5,pri:pri||2,until:stats.t+6};r16SayTry();}
function r16SayTry(){const q=R16.say;if(!q)return;if(coachText===q.txt||(q.sh&&coachText===q.sh)||stats.t>q.until){R16.say=null;return;}coach(q.txt,q.kind,q.hold,q.pri);if(coachText===q.txt||(q.sh&&coachText===q.sh))R16.say=null;}
function r16Tick(dt){const lv=L;if(!r16OnLv(lv)||state!=='run'||guide.demo||guide.quiet||!lv._st||lv._st.pend)return;const R=R16.run,c=sim;if(!R||R.lv!==lv){r16Reset();return;}
 r16SayTry();
 if(R.tgt&&(R.tgt.w!==world||!SNG.gaps.includes(R.tgt.g))){if(R16.mesh&&R16.mesh.parent)R16.mesh.parent.remove(R16.mesh);R16.mesh=null;R.tgt=null;}   // 無限路換了一段路
 if(R.done){if(R.doneT!=null&&stats.t-R.doneT>1.5&&R16.mesh){R16.mesh.parent&&R16.mesh.parent.remove(R16.mesh);R16.mesh=null;}return;}
 const T0=lv.endless?R16.T0e:R16.T0r;
 if(!R.tgt){if(R.offers>=R16.maxOffer||stats.t<T0||stats.t<R.next)return;R.next=stats.t+2;const pk=r16Pick();if(!pk)return;
  const g=pk.g,dist=Math.max(50,Math.round(((g.c[0]+g.c[1])/2-c.s)/50)*50);R.tgt={g,st:pk.st,w:world,t:stats.t,in:false,near:false};R.offers++;R16.stall=pk.st;
  try{R16.mesh=r16Frame(g,pk.st);}catch(e){r16Log(e,'frame');}
  const sideT=g.sd>0?'左側':'右側',kn=R16_KIND[g.k]||'便利商店';
  r16Say(R.offers===1?('開了一段時間了：前方'+sideT+' '+dist+' m 有'+kn+'，進去休息一下吧（日本建議長途開車約每 2 小時休息一次）'):('前方'+sideT+' '+dist+' m 還有一間'+kn+'，可以在這裡休息'),'info',5.5,2);
  try{gameRecEv('rule','建議休息：前方'+kn);}catch(e){}return;}
 const T=R.tgt,g=T.g,st=T.st,ad=Math.abs(c.d),inLot=Math.sign(c.d)===g.sd&&ad>EDGE+.9&&c.s>g.p[0]-1&&c.s<g.p[1]+1;
 if(R16.mesh){const k=.75+.2*Math.sin(stats.t*5);R16.mesh.material.opacity=k;}
 if(!T.near&&(g.c[0]-c.s)<70&&!inLot){T.near=true;r16Say(g.sd>0?'左邊就是休息的停車場：減速，從入口開進去，停進亮起的黃框':'右邊就是休息的停車場：等對向沒車再右轉進去，停進亮起的黃框','info',4,2);}
 if(inLot&&!T.in){T.in=true;r16Say('停進黃框（車頭進或倒車都可以），停穩 3 秒就算休息','info',4,2);}
 // 在黃框裡：車中心在格子內、車身跟車格同方向（±30°）、時速 1 以下
 const dS=c.s-st.sc,dD=ad-st.dc,al=Math.abs(Math.sin(wrapA(c.psi-c.roadH))),inside=Math.sign(c.d)===g.sd&&Math.abs(dS)<=.75&&Math.abs(dD)<=1.3&&al>=.866;
 if(inside&&c.speed*KMH<1){R.hold+=dt;if(R.hold>=R16.hold){R.done=true;R.doneT=stats.t;r16Done(lv);}}else R.hold=Math.max(0,R.hold-dt*2);
 // 開過頭：不扣分，下一間再提醒
 if(!inLot&&c.s>g.p[1]+25){if(R16.mesh){R16.mesh.parent&&R16.mesh.parent.remove(R16.mesh);R16.mesh=null;}R.tgt=null;R.next=stats.t+(lv.endless?30:8);
  if(R.offers<R16.maxOffer)r16Say('沒關係，休息不會扣分；前面有店再提醒你','info',3,1);}}
function r16Done(lv){let n=0;try{n=(+localStorage.getItem('snowdojo.rest16')||0)+1;localStorage.setItem('snowdojo.rest16',String(n));}catch(e){}R16.run.n=n;R16.run.ach=n===1;
 if(R16.mesh){R16.mesh.material.color.setHex(0x37c86a);R16.mesh.material.opacity=.95;}
 r16Say(n===1?'休息完成！解鎖成就「懂得休息的駕駛」。開出去時：路邊先停、看左右、靠左':'休息完成！上個廁所、伸展一下、喝點東西再出發。開出去時：路邊先停、看左右、靠左','info',6,3);
 try{gameRecEv('rule','休息完成');}catch(e){}}
// 每幀（開車中、不在示範）：接在 gameGhostStep 後面（跟 [1.5-SNOWGAP] 同一個掛勾）
{const _g=gameGhostStep;gameGhostStep=function(dt){const r=_g.apply(this,arguments);try{r16Tick(dt);}catch(e){r16Log(e,'tick');}return r;};}
{const _s=startRun;startRun=function(){r16Reset();return _s.apply(this,arguments);};}
{const _p=startPractice;startPractice=function(){const keep=R16.run&&R16.run.done;r16Reset();const r=_p.apply(this,arguments);if(keep&&R16.run)R16.run.done=true;return r;};}
{const _d=startDemo;startDemo=function(){r16Reset();const r=_d.apply(this,arguments);r16Reset();return r;};}
// 結果講評：有休息加一句（第一次另外寫成就）；沒休息不扣分、不提
queueMicrotask(()=>{for(const lv of LEVELS){if(!lv||typeof lv.evaluate!=='function'||!r16OnLv(lv))continue;const _e=lv.evaluate;lv.evaluate=function(){const r=_e.apply(this,arguments);
  try{const R=R16.run;if(r&&R&&R.done&&R.lv===lv&&Array.isArray(r.lines)){r.lines.push('中途進停車場休息了：日本建議長途開車約每 2 小時休息一次（上廁所、伸展、喝點東西），很好。');if(R.ach)r.lines.push('成就解鎖：「懂得休息的駕駛」（第一次在路上停車休息）');}}catch(e){r16Log(e,'eval');}return r;};}});
try{GSHORT.push([/^開了一段時間了：前方/,'前方有店：進去休息一下吧'],[/^前方(左|右)側 \d+ m 還有一間/,'前方還有一間店，可以休息'],[/^(左|右)邊就是休息的停車場/,'停車場到了：減速開進去'],[/^停進黃框/,'停進黃框，停穩 3 秒'],[/^休息完成/,'休息完成！出去時路邊先停、靠左'],[/^沒關係，休息不會扣分/,'休息不扣分，前面再提醒']);}catch(e){}
try{Object.assign(I18N_EN,{
 '開了一段時間了：前方左側 {0} m 有便利商店，進去休息一下吧（日本建議長途開車約每 2 小時休息一次）':"You've been driving a while: convenience store on the left in {0} m. Pull in for a break (in Japan, rest about every 2 hours on long drives)",
 '開了一段時間了：前方右側 {0} m 有便利商店，進去休息一下吧（日本建議長途開車約每 2 小時休息一次）':"You've been driving a while: convenience store on the right in {0} m. Pull in for a break (in Japan, rest about every 2 hours on long drives)",
 '開了一段時間了：前方左側 {0} m 有店家停車場，進去休息一下吧（日本建議長途開車約每 2 小時休息一次）':"You've been driving a while: shop parking on the left in {0} m. Pull in for a break (in Japan, rest about every 2 hours on long drives)",
 '開了一段時間了：前方右側 {0} m 有店家停車場，進去休息一下吧（日本建議長途開車約每 2 小時休息一次）':"You've been driving a while: shop parking on the right in {0} m. Pull in for a break (in Japan, rest about every 2 hours on long drives)",
 '前方左側 {0} m 還有一間便利商店，可以在這裡休息':'Another convenience store on the left in {0} m: you can take your break there',
 '前方右側 {0} m 還有一間便利商店，可以在這裡休息':'Another convenience store on the right in {0} m: you can take your break there',
 '前方左側 {0} m 還有一間店家停車場，可以在這裡休息':'Another shop parking lot on the left in {0} m: you can take your break there',
 '前方右側 {0} m 還有一間店家停車場，可以在這裡休息':'Another shop parking lot on the right in {0} m: you can take your break there',
 '左邊就是休息的停車場：減速，從入口開進去，停進亮起的黃框':'The rest stop is on your left: slow down, turn in at the entrance and park in the yellow box',
 '右邊就是休息的停車場：等對向沒車再右轉進去，停進亮起的黃框':'The rest stop is on your right: wait for a gap in oncoming traffic, turn right and park in the yellow box',
 '停進黃框（車頭進或倒車都可以），停穩 3 秒就算休息':'Park in the yellow box (nose in or reversing both count) and stay stopped for 3 seconds',
 '休息完成！解鎖成就「懂得休息的駕駛」。開出去時：路邊先停、看左右、靠左':'Break done! Achievement unlocked: "Knows When to Rest". When leaving: stop at the road edge, look both ways, keep left',
 '休息完成！上個廁所、伸展一下、喝點東西再出發。開出去時：路邊先停、看左右、靠左':'Break done! Use the restroom, stretch, grab a drink, then go. When leaving: stop at the road edge, look both ways, keep left',
 '沒關係，休息不會扣分；前面有店再提醒你':"No problem, skipping a break costs no points. I'll remind you at the next shop",
 '前方有店：進去休息一下吧':'Shop ahead: pull in for a break','前方還有一間店，可以休息':'Another shop ahead for a break','停車場到了：減速開進去':'Rest stop here: slow down and turn in',
 '停進黃框，停穩 3 秒':'Park in the yellow box, stop 3 s','休息完成！出去時路邊先停、靠左':'Break done! Stop at the edge, keep left when leaving','休息不扣分，前面再提醒':'No penalty; next shop reminder',
 '中途進停車場休息了：日本建議長途開車約每 2 小時休息一次（上廁所、伸展、喝點東西），很好。':'You stopped for a break on the way: in Japan, rest about every 2 hours on long drives (restroom, stretch, a drink). Well done.',
 '成就解鎖：「懂得休息的駕駛」（第一次在路上停車休息）':'Achievement unlocked: "Knows When to Rest" (first break on the road)',
 '建議休息：前方便利商店':'Break suggested: convenience store ahead','建議休息：前方店家停車場':'Break suggested: shop parking ahead','休息完成':'Break done'});}catch(e){r16Log(e,'i18n');}

/* ---------- ③a 停車場關：不會動的小方塊、牌子正反面合併 ---------- */
function r16MergePark(){const O=G22P.objs;if(!O||!O.grp)return 0;const grp=O.grp,skip=new Set([...(O.glow||[]),...(O.chev||[])]),OB=THREE.Object3D.prototype.onBeforeRender;
 const ok=o=>o.isMesh&&!o.isInstancedMesh&&!o.children.length&&!skip.has(o)&&o.visible&&!o.renderOrder&&o.onBeforeRender===OB&&o.material&&!Array.isArray(o.material)&&!o.material.transparent&&o.geometry&&!o.geometry.morphAttributes.position;
 const boxes=new Map(),signs=new Map();grp.updateMatrixWorld(true);
 for(const o of grp.children){if(!ok(o))continue;const m=o.material,gt=o.geometry.type;
  if(m.type==='MeshLambertMaterial'&&!m.map&&!m.vertexColors&&!m.emissiveMap&&m.emissive.getHex()===0&&m.opacity===1&&m.side===THREE.FrontSide&&/^Box(Buffer)?Geometry$/.test(gt)){const k=o.castShadow+'|'+o.receiveShadow+'|'+Math.floor(o.position.x/120)+','+Math.floor(o.position.z/120);let a=boxes.get(k);if(!a)boxes.set(k,a=[]);a.push(o);}
  else if(m.type==='MeshBasicMaterial'&&m.map&&/^Plane(Buffer)?Geometry$/.test(gt)){const k=m.uuid+'|'+o.castShadow+'|'+o.receiveShadow;let a=signs.get(k);if(!a)signs.set(k,a=[]);a.push(o);}}
 let n=0;const mk=(list,mat,col)=>{if(list.length<2)return;const C0=list[0].position.clone(),gs=list.map(o=>{let g=o.geometry.clone();if(g.index)g=g.toNonIndexed();g.applyMatrix4(o.matrix);g.translate(-C0.x,-C0.y,-C0.z);
   if(col){const c=o.material.color,a=new Float32Array(g.attributes.position.count*3);for(let i=0;i<a.length;i+=3){a[i]=c.r;a[i+1]=c.g;a[i+2]=c.b;}g.setAttribute('color',new THREE.BufferAttribute(a,3));}return g;});
  const mg=mergeGeo(gs);for(const g of gs)g.dispose();mg.computeBoundingSphere();mg.computeBoundingBox();const mm=new THREE.Mesh(mg,mat);mm.position.copy(C0);mm.castShadow=list[0].castShadow;mm.receiveShadow=list[0].receiveShadow;
  mm.userData.rs16m=list.length;mm.userData.lbNo=1;mm.userData.lbNoRecv=1;grp.add(mm);for(const o of list)o.layers.set(31);R16.merge.list.push({mm,list});R16.merge.from+=list.length;n++;};
 for(const list of boxes.values())mk(list,new THREE.MeshLambertMaterial({vertexColors:true}),true);
 for(const list of signs.values())mk(list,list[0].material,false);
 R16.merge.n+=n;return n;}
queueMicrotask(()=>{const _bw=buildWorld;buildWorld=function(lv){R16.merge={n:0,from:0,list:[]};return _bw.apply(this,arguments);};});
{const _gb=g19Build;g19Build=function(lv){R16.merge={n:0,from:0,list:[]};const r=_gb.apply(this,arguments);try{if(R16.on&&lv&&lv.key==='park')r16MergePark();}catch(e){r16Log(e,'park merge');}return r;};}
// 碰撞盒（N5）、地面影子（LOOKB 來源／接收面）、[1.5-SNOWGAP] 盒子掃描：看原本的物件（圖層 31 照樣 visible），合併的網格藏起來
function r16MergeHide(fn,self,args){const hid=[];for(const x of R16.merge.list)if(x.mm.visible&&x.mm.parent){x.mm.visible=false;hid.push(x.mm);}try{return fn.apply(self,args);}finally{for(const m of hid)m.visible=true;}}
{const _sb=n5StatBuild;n5StatBuild=function(){return R16.merge.list.length?r16MergeHide(_sb,this,arguments):_sb.apply(this,arguments);};}
{const _s=lbShSources;lbShSources=function(){return R16.merge.list.length?r16MergeHide(_s,this,arguments):_s.apply(this,arguments);};}
{const _s=lbRecvInit;lbRecvInit=function(){return R16.merge.list.length?r16MergeHide(_s,this,arguments):_s.apply(this,arguments);};}

/* ---------- ③b 標準畫質 NPC 車：四個輪子一個網格（shader 轉動） ---------- */
const R16W={geo:new Map(),noMerge:0};
function r16WheelMat(base,dummy,rw){const m=base.clone();m.userData={rs16w:1};
 m.onBeforeCompile=function(sh){carWheelHook(sh);sh.uniforms.uAng={get value(){return dummy.rotation.x;}};sh.uniforms.uRw={value:rw};
  sh.vertexShader='attribute vec2 wc;uniform float uAng,uRw;\n'+sh.vertexShader
   .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n\tfloat wca=cos(uAng),wsa=sin(uAng);objectNormal.yz=vec2(wca*objectNormal.y-wsa*objectNormal.z,wsa*objectNormal.y+wca*objectNormal.z);')
   .replace('#include <begin_vertex>','#include <begin_vertex>\n\t{vec2 wq=vec2(transformed.y,transformed.z-wc.y);transformed.yz=vec2(wca*wq.x-wsa*wq.y,wsa*wq.x+wca*wq.y+wc.y);}')
   .replace('modelMatrix*vec4(position,1.)','modelMatrix*vec4(transformed,1.)')
   .replace('(wwp.y-modelMatrix[3].y)/max(length(modelMatrix[1].xyz)*.34,.01)','(wwp.y-(modelMatrix*vec4(wc.x,0.,wc.y,1.)).y)/max(length(modelMatrix[1].xyz)*uRw,.01)');};   // 下緣變暗：每個輪子自己的中心、半徑（原本逐顆的 modelMatrix）
 m.customProgramCacheKey=()=>'carwheelRS16';return m;}
{const _mk=makeCar;makeCar=function(color,parked,type){const g=_mk.apply(this,arguments);if(!R16.on||!R16W.on0||hqOn()||HQC.player||R16W.noMerge)return g;
 try{const W=g.userData.wheels,SH=carShared();if(!W||W.length!==4)return g;const ms=W.map(p=>p.children[0]);if(ms.some(m=>!m||!m.isMesh||m.material!==SH.wheel||m.rotation.x!==0||m.position.lengthSq()>0))return g;
  const y0=W[0].position.y;if(W.some(p=>Math.abs(p.position.y-y0)>1e-6||p.rotation.y!==0||p.rotation.x!==0||p.rotation.z!==0||p.scale.x!==1||p.scale.y!==1||p.scale.z!==1)||ms.some(m=>Math.abs(m.scale.y-ms[0].scale.y)>1e-6||Math.abs(m.scale.y-m.scale.z)>1e-6))return g;
  const key=W.map((p,i)=>ms[i].geometry.uuid+':'+p.position.x.toFixed(4)+','+p.position.z.toFixed(4)+':'+ms[i].scale.x.toFixed(4)+','+ms[i].scale.y.toFixed(4)).join('|');
  let mg=R16W.geo.get(key);if(!mg){const parts=W.map((p,i)=>{let q=ms[i].geometry.clone();if(q.index)q=q.toNonIndexed();q.scale(ms[i].scale.x,ms[i].scale.y,ms[i].scale.z);q.translate(p.position.x,0,p.position.z);
     const a=new Float32Array(q.attributes.position.count*2);for(let k=0;k<a.length;k+=2){a[k]=p.position.x;a[k+1]=p.position.z;}q.setAttribute('wc',new THREE.BufferAttribute(a,2));return q;});
   mg=mergeGeo(parts);mg.setAttribute('wc',new THREE.BufferAttribute(new Float32Array([].concat(...parts.map(q=>Array.from(q.attributes.wc.array)))),2));for(const q of parts)q.dispose();
   mg.computeBoundingSphere();mg.computeBoundingBox();mg.userData.shared=true;R16W.geo.set(key,mg);}
  const dummy=new THREE.Object3D(),cs=ms[0].castShadow,rs=ms[0].receiveShadow;for(const p of W){p.remove(p.children[0]);p.add(p===W[0]?dummy:new THREE.Object3D());}
  const wm=new THREE.Mesh(mg,r16WheelMat(SH.wheel,dummy,ms[0].scale.y*.34));wm.position.y=y0;wm.castShadow=cs;wm.receiveShadow=rs;wm.userData.rs16w=1;g.add(wm);R16.wh.n++;if(window.__R16KEEP)g.userData.r16w={wm,ms,W,dummy};}catch(e){r16Log(e,'wheels');}
 return g;};}
R16W.on0=true;
// 教練示範車／重播車（前輪會轉方向）不合併
{const _go=gameGhostObj;gameGhostObj=function(){R16W.noMerge++;try{return _go.apply(this,arguments);}finally{R16W.noMerge--;}};}
// 簡報頁預先編譯（標準畫質：高畫質已經有 [1.4.1-FIX] 9 的隱形車）
{const _p=visPrewarm;visPrewarm=function(){const w=VIS2.warmFor;let c=null;
 try{if(R16.on&&w!==world&&world&&(state==='menu'||state==='brief')&&performance.now()-(VIS2.warmAt||0)>=600&&!hqOn()){if(!R16.warm)R16.warm=fxNR(16016,()=>newCar(0xb9bec4,false,'yaris'));R16.warm.visible=false;scene.add(R16.warm);c=R16.warm;}}catch(e){r16Log(e,'warm');}
 try{return _p.apply(this,arguments);}finally{if(c&&c.parent)c.parent.remove(c);}};}

/* ---------- ④ NPC 車彼此不穿過去（使用者回報：路上的車子會互相穿過去） ----------
   原因：各車流系統各算各的，同一個系統裡也只「跟前車同速」不看距離（對向車流完全不跟車，快的會從慢的身上穿過去）；
   不同系統（車流、路線 NPC、一般駕駛關、除雪車、救護車）之間沒有互相看。
   做法：每幀在所有車流系統（含 [GAME] v24 跟車防護）之後做一次「車距整理」，所有會動的 NPC 車＋停著的車（路邊停車）一起看：
   ① 同向、橫向重疊的前後車：從最前面那台往後排，後車保持車距（車尾到車頭 ≥0.8 m）；接近時把速度限制在 √(前車速度²＋2×3 m/s²×（距離−0.8 m））（3 m/s² 平順減速），
      所以會平順地停在前車後面（紅燈、平交道、猴子、讓救護車都會排隊）；已經太近就往後放到 0.8 m（不會重疊）。
   ② 對向、橫向重疊（巴士壓線、超車借道）：在自己車道裡的那台往路肩讓（最多讓到車身外緣離路中心 3.6 m，平順 1 m/s），
      讓不開就兩台都在 0.8 m 外停住；壓線的那台先等。
   ③ 改過位置的車當幀重新擺（不會看到一幀重疊）。路口橫向來車、轉彎中、行人、自行車不在這裡（它們有自己的號誌／讓行規則）。
   ④ 緊急車輛（救護車、消防車、警車）是優先的障礙物：不會被推；同向的在它後面排隊；它前方會碰到的車讓到路邊（見 ⑥）。
   R16.npcOn=false 關掉（量改前）；R16.npc 統計。 */
R16.npcOn=true;R16.npc={push:0,cap:0,shift:0,n:0,ms:0,frames:0};
const R16N={pool:[],list:[],MIN:.8};
function r16NpcList(){const out=R16N.list;out.length=0;let k=0;const P=R16N.pool;
 const add=(o,sys,s_,v,d,dir,hl,hw,fix)=>{const F=P[k]||(P[k]={});k++;F.o=o;F.sys=sys;F.s=s_;F.v=v;F.d=d;F.dir=dir;F.hl=hl;F.hw=hw;F.fix=fix;F.mod=0;F.done=0;F.pri=0;F.yA=0;F.dmod=0;out.push(F);};
 try{if(TR.on)for(const t of TR.cars){if(!t.active)continue;const D=t.obj.userData.dims;add(t,'tr',t.s,t.v,t.d==null?(t.dir>0?LANE:-LANE):t.d,t.dir,t.half,D?D.wid/2:.85,false);}
  const st=L&&L._st;
  if(st&&st.g&&st.g.cars)for(const q of st.g.cars){if(!q.on||q.role==='cross')continue;const o=G19.npc[q.i];if(!o||!o.visible)continue;const D=o.userData.dims,fix=!!(q.parked||q.park);
   add(q,'g19',q.s,Math.abs(q.v||0),q.d,fix?1:(q.v<0?-1:q.v>0?1:(q.d<0?-1:1)),D?D.len/2:2.2,D?D.wid/2:.85,fix);}
  if(st&&st.npc)for(const n of st.npc){if(n.hide||n.kind==='ped'||n.kind==='cyc'||n.cross||n.th!=null)continue;const o=VIS3.objs[n.id],D=o&&o.userData.dims&&!o.userData.visBig?o.userData.dims:null;
   if(!n.park&&!n.dir)continue;add(n,'npc',n.s,Math.max(0,n.v||0),n.d,n.park?1:n.dir,D?D.len/2:(n.kind==='bus'?5.45:4.5),D?D.wid/2:1.25,!!n.park);}
  const T=GT.truck;if(T&&T.active&&T.lv===L&&T.obj&&T.obj.visible)add(T,'gt',T.s,T.v,T.d,1,T.half,T.hw,false);
  // 緊急車輛（v23 救護車／消防車；[1.6-EMG] 加警車、對向接近、路口）：優先、不被推，其他車把它當障礙物（同向排隊、讓到路邊）
  if(typeof G23!=='undefined'){const ems=[];if(G23.amb&&!G23.amb._proxy&&G23.amb.ph==='come')ems.push(G23.amb);for(const e of G23.ev||[])if(e.k==='amb'&&e.ph==='come'&&!e._proxy&&!ems.includes(e))ems.push(e);
   const PL=G23.pool;for(const e of ems){if(typeof e.as!=='number')continue;const ob=PL&&(PL[e.v]||(e.fire?PL.fire:PL.amb));if(ob&&!ob.visible)continue;const D=ob&&ob.userData.dims;
    add(e,'amb',e.as,Math.max(0,e.av||0),e.ad,e.dir==='onc'?-1:1,D?D.len/2:2.8,D?D.wid/2:.95,false);out[out.length-1].pri=1;}}
 }catch(e){r16Log(e,'npc list');}return out;}
function r16NpcWrite(F){const o=F.o;
 if(F.sys==='tr'){o.s=F.s;o.v=F.v;if(F.dmod)o.d=F.d;if(F.mod){const p=posAt(clamp(o.s,0,totalLen),o.d==null?(o.dir>0?LANE:-LANE):o.d);o.obj.position.set(p.x,p.y,p.z);o.obj.rotation.y=p.h+(o.dir<0?Math.PI:0);}}
 else if(F.sys==='g19'){o.s=F.s;o.v=F.dir*F.v;if(F.dmod)o.d=F.d;try{g19CarPose(o,0);}catch(e){}}
 else if(F.sys==='npc'){o.s=F.s;o.v=F.v;if(F.dmod)o.d=F.d;const ob=VIS3.objs[o.id];if(ob){const P=visNpcPose(o);ob.position.set(P.x,P.y,P.z);ob.rotation.set(0,P.h,0);}}
 else if(F.sys==='gt'){o.s=F.s;o.v=F.v;if(F.dmod)o.d=F.d;const p=posAt(o.s,o.d);o.obj.position.set(p.x,p.y,p.z);o.obj.rotation.set(0,p.h,0);}
 else if(F.sys==='amb'){o.as=F.s;o.av=F.v;}}
function r16NpcSep(dt){const A=r16NpcList();if(A.length<2)return;const MIN=R16N.MIN,ST=R16.npc;
 // 對向讓路的橫向偏移：系統自己沒改 d 的話，上一幀的偏移還在 d 裡 → 先扣掉
 for(const F of A){const o=F.o;F.base=F.d;F.need=0;if(F.fix||F.pri)continue;if(o.r16off||o.r16dg){if(o.r16dw===F.d)F.d-=(o.r16off||0)+(o.r16dg||0);else{o.r16off=0;o.r16dg=0;}}F.base=F.d;}
 const intr=F=>F.dir*F.base<.35;   // 壓線／借道（車身中心不在自己的車道）
 // ⑥ 讓緊急車輛：它前方（行進方向 70 m＋2 秒內）、橫向會碰到的車往遠離它的一側讓到「車身間隔 0.12 m」（最多到車身外緣 3.6 m）。
 //    [GAME] g22 每幀把車拉回車道、[1.6-EMG]／v23 也會推車：取「讓得比較多的那個」（不會把它們推得更遠的拉回來，也不讓 g22 抵銷讓行）。
 const EM=A.filter(F=>F.pri);
 for(const F of A){if(F.fix||F.pri)continue;const o=F.o;let tgt=null;
  for(const E of EM){const ds=(F.s-E.s)*E.dir;if(ds<-(E.hl+F.hl+2)||ds>E.hl+F.hl+70+E.v*2)continue;const need=E.hw+F.hw+.12;if(Math.abs(F.base-E.d)>=need&&o.r16yl==null)continue;
   const side=F.base<E.d?-1:1,t=E.d+side*need,lim=(3.6-F.hw)*side,tt=side<0?Math.max(t,lim):Math.min(t,lim);if(tgt==null||(side<0?tt<tgt:tt>tgt))tgt=tt;}
  if(tgt==null){if(o.r16yl!=null){o.r16yl=null;}continue;}
  const from=o.r16yl!=null?o.r16yl:F.base,app=from+clamp(tgt-from,-1.5*dt,1.5*dt),fin=tgt<F.base?Math.min(F.base,app):Math.max(F.base,app);
  o.r16yl=app;o.r16off=0;F.base=fin;F.d=fin;F.dmod=1;F.mod=1;F.yA=1;ST.yield=(ST.yield||0)+1;}
 // ② 對向：在自己車道的那台往路肩讓
 for(const B of A){if(B.fix||B.pri||B.yA||intr(B))continue;for(const X of A){if(X===B||X.fix||X.pri||X.dir===B.dir)continue;const along=B.dir*(X.s-B.s),gap=along-X.hl-B.hl;if(along<0&&gap<-1)continue;if(gap>25+(B.v+X.v)*2)continue;
   const ov=(X.hw+B.hw)-Math.abs(X.d-B.d)+.15;if(ov>0)B.need=Math.max(B.need,ov);}}
 for(const F of A){if(F.fix||F.pri||F.yA)continue;const o=F.o,cur=o.r16off||0,room=Math.max(0,3.6-(Math.abs(F.base)+F.hw)),want=Math.min(F.need,room)*Math.sign(F.base||F.dir);
  let nv=cur;if(want!==0&&Math.abs(want)>Math.abs(cur))nv=cur+Math.sign(want)*Math.min(Math.abs(want-cur),1.0*dt+(Math.abs(want)-Math.abs(cur)>.5?.02:0));else if(!F.need)nv=cur-Math.sign(cur)*Math.min(Math.abs(cur),.6*dt);else nv=cur;
  if(Math.abs(nv)<1e-4)nv=0;if(nv||cur){F.d=F.base+nv;F.dmod=1;F.mod=1;if(nv)ST.shift++;}o.r16off=nv;}
 // ⑦ 路邊停車只壓到車道一點點（橫向重疊 ≤0.9 m）：往路中間閃過去，不在它後面排隊（整合回報：沖繩 s≈2498 路邊停車 d 2.95，車流車停住不走、教練跟著等）
 //    對向 50 m＋3 秒內有車、或閃了會碰到對向就不閃（照舊在後面等；各系統自己的「等太久就繞過」照舊）；過了停車再慢慢回車道
 if(R16.dodgeOn!==false)for(const B of A){if(B.fix||B.pri||B.yA)continue;const o=B.o;let need=0,sg=0;
  for(const X of A){if(!X.fix||X===B)continue;const along=B.dir*(X.s-B.s),gap=along-X.hl-B.hl;if(along<=-(X.hl+B.hl)||gap>22+B.v*2.5)continue;
   const ov=(X.hw+B.hw)-Math.abs(X.d-B.base);if(ov<=.05||ov>.9)continue;const g=Math.sign(B.base-X.d)||-B.dir;if(ov+.25>need){need=ov+.25;sg=g;}}
  const cur=o.r16dg||0;let tgt=need*sg;
  if(tgt){const nd=B.base+tgt;for(const X of A){if(X===B||X.fix||X.dir===B.dir)continue;const along=B.dir*(X.s-B.s);if(along<-(X.hl+B.hl+2)||along>50+(B.v+X.v)*3)continue;if(Math.abs(X.d-nd)<X.hw+B.hw+.3){tgt=0;break;}}}
  if(!tgt&&Math.abs(cur)>1e-4&&need)tgt=cur;   // 閃到一半對向來車：停在原地（不往回切）
  let nv=cur+clamp(tgt-cur,-(tgt?1.2:.7)*dt,(tgt?1.2:.7)*dt);if(Math.abs(nv)<1e-4)nv=0;o.r16dg=nv;
  if(nv||cur){B.d=B.base+(o.r16off||0)+nv;B.dmod=1;B.mod=1;if(nv)ST.dodge=(ST.dodge||0)+1;}}
 // ① 同向前後＋對向讓不開：從最前面往後
 const mv=A.filter(F=>!F.fix).sort((a,b)=>b.dir*b.s-a.dir*a.s);
 for(const B of mv){if(B.pri){B.done=1;continue;}for(const X of A){if(X===B||(!X.fix&&!X.done&&X.dir===B.dir))continue;const ov=(X.hw+B.hw)-Math.abs(X.d-B.d);if(ov<=.05)continue;const along=B.dir*(X.s-B.s);if(along<=0)continue;const gap=along-X.hl-B.hl;
   const opp=!X.fix&&X.dir!==B.dir;if(opp&&intr(X)&&!intr(B)&&gap>MIN+2)continue;   // 對向壓線的車會等，自己車道的先不停（太近才停）
   const vX=X.fix||opp?0:X.v;if(gap<MIN){B.s=X.s-B.dir*(X.hl+B.hl+MIN);if(B.v>vX)B.v=vX;B.mod=1;ST.push++;}
   else{const cap=Math.sqrt(vX*vX+2*3*(gap-MIN));if(B.v>cap){B.v=cap;B.mod=1;ST.cap++;}}}   /* 3 m/s² 平順接近，剛好停在 0.8 m */
  B.done=1;}
 // 車流車剛重新生成的那一幀，車身還在回收前的位置（原本就會閃一幀）：位置差超過 1.5 m 就照 s 重擺
 for(const F of A)if(F.sys==='tr'&&!F.mod){const o=F.o,p=posAt(clamp(o.s,0,totalLen),o.d==null?(o.dir>0?LANE:-LANE):o.d),P=o.obj.position;if((P.x-p.x)**2+(P.z-p.z)**2>2.25)F.mod=1;}
 for(const F of A)if(F.mod||F.dmod){r16NpcWrite(F);if(F.dmod)F.o.r16dw=F.o.d!=null?F.o.d:F.d;}}

/* ---------- ⑤ 路口橫向來車、轉彎中的車也不穿過去（主控決定：涵蓋路口） ----------
   路口來車（[GAME] 止まれ路口的橫向車、右轉時的對向車、一般駕駛關號誌路口的橫向車、市區大雪的路口來車、公車轉彎）是照劇本走的，
   不在 ④ 的「同一條路前後車」裡。這裡每幀用畫出來的位置（車身盒）做平面檢查：
   每台車沿著自己這一幀實際走的方向，往前看「1.5 m＋1.5 秒的距離」；跟另一台車（含路邊停車）的車身或前方路徑重疊就有衝突，
   ・自己前方路徑壓到對方車身（對方已經在路口裡／停在那裡）→ 自己讓；兩邊路徑交叉 → 晚到的讓（到交叉點的時間比較長的那台）；
   ・讓的車：車道上的車（車流、路線車、一般駕駛關車、除雪車）在對方前面平順煞停（3 m/s²），很近才當場停住；
     照劇本走的路口車停在原地等（這一幀的移動撤回、劇本計時也停）。號誌照原本：紅燈的車本來就停在停止線。
   ・逾時讓行：等超過 6 秒而對方也停著（例如對方在等紅燈）就換對方讓，不會兩台都卡住。
   只看至少一台是路口車／轉彎中的組合（同一條路前後、對向交給 ④）。 */
const R16X={snap:new Map(),units:[],pool:[],n:0,EXT:1.5};R16.npc.xy=0;R16.npc.xr=0;
function r16Prims(o){const out={};for(const k in o){const v=o[k];if(v===null||typeof v==='number'||typeof v==='string'||typeof v==='boolean')out[k]=v;}return out;}
function r16XUnits(){const U=[];const add=(st,obj,cls,sys,hl,hw,F)=>{if(!obj||!st)return;U.push({st,obj,cls,sys,hl,hw,F:F||null});};
 try{for(const F of r16NpcList()){if(F.sys==='amb')continue;const o=F.sys==='tr'?F.o.obj:F.sys==='g19'?G19.npc[F.o.i]:F.sys==='npc'?VIS3.objs[F.o.id]:F.sys==='gt'?F.o.obj:null;
   const big=F.sys==='gt'||(F.sys==='npc'&&!(o&&o.userData.dims&&!o.userData.visBig));add(F.o,o,F.fix?'fix':'lane',F.sys,big?F.hl:0,big?F.hw:0,{...F});}
  const st=L&&L._st;
  if(st&&st.g&&st.g.cars)for(const q of st.g.cars)if(q.on&&q.role==='cross')add(q,G19.npc[q.i],'x','g19x',0,0);
  if(st&&st.npc)for(const n of st.npc){if(n.hide||n.kind==='ped'||n.kind==='cyc'||!(n.cross||n.th!=null))continue;const o=VIS3.objs[n.id],big=!(o&&o.userData.dims&&!o.userData.visBig);add(n,o,'x','npcx',big?(n.kind==='bus'?5.45:4.5):0,big?1.25:0);}
  if(typeof GRU!=='undefined'&&GN&&GN.cars)for(const sp of GRU.spots||[]){const S=sp.st;if(!S)continue;if(S.cc&&!S.cc.done)add(S.cc,GN.cars[0],'x','gn',0,0);if(Array.isArray(S.cars))for(const q of S.cars)if(!q.gone&&q.obj)add(q,q.obj,'x','gn',0,0);}
 }catch(e){r16Log(e,'x units');}return U;}
function r16XSnap(){const M=R16X.snap;M.clear();if(!R16.npcOn)return;for(const u of r16XUnits()){if(u.cls==='fix')continue;const o=u.obj;M.set(u.st,{p:r16Prims(u.st),x:o.position.x,y:o.position.y,z:o.position.z,rx:o.rotation.x,ry:o.rotation.y,rz:o.rotation.z,vis:o.visible});}}
function r16XBox(u){const o=u.obj,p=n5Pos(o),h=o.rotation.y;if(u.hl)return mkOBB(p.x,p.z,h,u.hl,u.hw);if(o.userData.dims)return n5CarOBB(o,p.x,p.z,h);return mkOBB(p.x,p.z,h,2.2,.85);}
function r16XRestore(u,S){const st=u.st;for(const k in S.p)st[k]=S.p[k];if(u.cls==='lane'&&typeof st.v==='number')st.v=0;const o=u.obj;o.position.set(S.x,S.y,S.z);o.rotation.set(S.rx,S.ry,S.rz);o.visible=S.vis;}
function r16XResolve(dt){const U=r16XUnits();if(U.length<2||!U.some(u=>u.cls==='x'))return;const M=R16X.snap,ST=R16.npc;
 for(const u of U){u.vis=n5Root(u.obj);if(!u.vis)continue;u.B=r16XBox(u);const S=M.get(u.st);u.S=S;let dx=0,dz=0;if(S&&u.cls!=='fix'){const P0=u.obj.parent;const w0=new THREE.Vector3(S.x,S.y,S.z);if(P0&&P0!==scene)w0.applyMatrix4(P0.matrixWorld);dx=u.B.x-w0.x;dz=u.B.z-w0.z;}
  const m=Math.hypot(dx,dz);u.sp=m/Math.max(dt,1e-3);u.mv=m>1e-4;const fx=u.B.fx,fz=u.B.fz,sg=u.mv&&(dx*fx+dz*fz)<0?-1:1;u.dx=fx*sg;u.dz=fz*sg;
  const ext=u.mv||u.st.r16xw?R16X.EXT+Math.min(22,u.sp*1.5):0;u.L=ext>0?Object.assign({},u.B,{x:u.B.x+u.dx*ext/2,z:u.B.z+u.dz*ext/2,hl:u.B.hl+ext/2}):u.B;}
 const yld=new Set();
 for(let i=0;i<U.length;i++)for(let j=i+1;j<U.length;j++){const A=U[i],B=U[j];if(!A.vis||!B.vis||(A.cls!=='x'&&B.cls!=='x'))continue;if(A.cls==='fix'&&B.cls==='fix')continue;
  if((A.B.x-B.B.x)**2+(A.B.z-B.B.z)**2>45*45)continue;
  const hA=A.cls!=='fix'&&!!obbHit(A.L,B.B),hB=B.cls!=='fix'&&!!obbHit(B.L,A.B);let y=null;
  if(hA&&!hB)y=A;else if(hB&&!hA)y=B;else if(hA&&hB||(A.cls!=='fix'&&B.cls!=='fix'&&obbHit(A.L,B.L))){
   const tt=(P,Q)=>{const a=(Q.B.x-P.B.x)*P.dx+(Q.B.z-P.B.z)*P.dz;return Math.max(0,a)/Math.max(P.sp,.5);};y=tt(A,B)>=tt(B,A)?A:B;}
  if(!y)continue;const o=y===A?B:A;
  if(o.cls!=='fix'&&(y.st.r16xt||0)>6&&!o.mv&&!(o.st.r16xt>(y.st.r16xt||0))){y.st.r16xt=0;y=o;}   // 逾時讓行
  if(y.cls==='fix')continue;yld.add(y);y.other=y===A?B:A;}
 for(const u of U){if(!u.vis||u.cls==='fix')continue;const st=u.st;if(!yld.has(u)){if(st.r16xw){st.r16xw=0;st.r16xt=0;}continue;}
  const xt=(st.r16xt||0)+dt;st.r16xw=1;st.r16xt=xt;ST.xy++;const S=u.S;if(!S)continue;
  // 車道上的車：離對方還遠就平順煞（3 m/s²），近了才當場停
  if(u.cls==='lane'&&u.F&&/^(tr|g19|npc|gt)$/.test(u.sys)&&typeof S.p.s==='number'){const Ob=u.other.B,a=(Ob.x-u.B.x)*u.dx+(Ob.z-u.B.z)*u.dz-u.B.hl-Math.min(Ob.hl,Ob.hw)-1.0;
   if(a>.6){const F=u.F,v0=Math.abs(S.p.v||0),cap=Math.min(v0,Math.sqrt(2*3*Math.max(0,a-.6)));if(cap<F.v){F.v=cap;F.s=S.p.s+F.dir*cap*dt;F.mod=1;r16NpcWrite(F);ST.xr++;}continue;}}
  r16XRestore(u,S);st.r16xw=1;st.r16xt=xt;ST.xr++;}}   /* 還原會把等待計時也還原：還原後再寫回 */
{const _rt=runTick;runTick=function(dt){const on=R16.npcOn&&state==='run'&&L&&!L.pad&&!L.quiz;const t1=performance.now();try{if(on)r16XSnap();}catch(e){r16Log(e,'x snap');}R16.npc.ms+=performance.now()-t1;const r=_rt.apply(this,arguments);try{if(R16.npcOn&&state==='run'&&L&&!L.pad&&!L.quiz){const t0=performance.now();try{r16XResolve(dt);}catch(e){r16Log(e,'x resolve');}r16NpcSep(dt);R16.npc.ms+=performance.now()-t0;R16.npc.frames++;}}catch(e){r16Log(e,'npc sep');}return r;};}

try{if(window.__dojo)window.__dojo.rest16={R16,R16W,pick:()=>r16Pick(),stall:g=>r16StallFind(g),reset:r16Reset,wall:(s,d)=>{const g=r16gAt(s,d);return g?r16gWall(g,s,d):undefined;}};}catch(e){}
/* ===== [1.6-REST] end ===== */
