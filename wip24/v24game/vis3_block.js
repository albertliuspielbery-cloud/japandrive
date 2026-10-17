
/* ===== [VIS] 第三輪：天氣（依關卡／晴／小雪／大雪）＋積雪與車轍物理（可關閉）＋新關卡「市區大雪」「山路大雪」＋低成本視覺修正 =====
   物理只在 VISW.acc（選了小雪／大雪，或關卡指定 lv.weather）時生效；設定「依關卡」時既有關卡完全不變（surfAt／physStep 直接透傳）。
   接法：surfAt 外包 weatherSurf、physStep 之後加車轍側向力、coachPolicy／hitCheck 只在新關卡加事件（皆為重新綁定的包裝，不改本體）；
   建世界／開始／簡報的包裝與新關卡 push 放在 microtask，排在遊戲同事的包裝外層、既有關卡 index 不變。 */
const _visMR3=Math.random;Math.random=visR;
if(!['auto','clear','light','heavy'].includes(settings.weather))settings.weather='auto';
const VISW={sel:'auto',key:'light',acc:false,heavy:0,d0:0,rate:0,max:0,carK:0,tipI:0,rutKick:0,rutT:-9,rutOn:true,lastF:0};
const WEATHER_DESC={auto:'依關卡：一般關卡維持原本的細雪（路面不積雪、物理不變）；「市區大雪」「山路大雪」固定是大雪。',clear:'晴：不下雪、視線較好，路面維持關卡原樣。',
 light:'小雪：5 分鐘內積到約 3 公分；乾燥／濕路面變雪泥，冰面上蓋一層雪。',heavy:'大雪：能見度約 100 公尺；3 分鐘積到約 10 公分，只剩兩條車轍、車轍外是鬆雪。開頭燈、降速、車距 5 秒以上。'};
const WEATHER_N={clear:'晴',light:'小雪',heavy:'大雪'};
SURF.deepsnow={n:'深新雪',s:0.27,su:0.13,rr:0.09,c:[0.95,0.96,0.97],rut:true};
function visSetWeather(k,lv){const W=VISW;W.sel=k;W.key=k==='auto'?'light':k;W.acc=k==='light'||k==='heavy';W.heavy=k==='heavy'?1:0;
 W.d0=W.acc&&lv&&lv.snowD0!=null?lv.snowD0:0;W.rate=k==='heavy'?10/180:k==='light'?3/300:0;W.max=k==='heavy'?12:k==='light'?3:0;}
function visResolveWeather(lv){if(lv&&lv.weather)return lv.weather;return settings.weather||'auto';}
// new-snow depth (cm) from run time: identical for the player, the offline coach simulation and demos
function visDepth(){const W=VISW;if(!W.acc)return 0;const t=(state==='run'||state==='pause'||guide.quiet)?(stats.t||0):0;return Math.min(W.max,W.d0+W.rate*t);}
/* surface under falling snow. Travel lane d=+1.5, other lane −1.5; wheel ruts at lane ±0.78 → the axle centre is "in the ruts" within 0.42 m of the lane centre. */
function weatherSurf(s,d,k){if(!VISW.acc||!L||L.pad)return k;const D=visDepth();if(D<1)return k;
 if(Math.abs(d)>EDGE+0.1)return D>=8&&k==='fresh'?'deepsnow':k;
 if(k==='mirror'||k==='plowed')return k;
 const icy=k==='ice'||k==='black'||k==='thinice'||k==='mixed';
 if(D<4){if(k==='dry'||k==='wet'||k==='slush')return 'slush';if(icy)return 'mixed';if(k==='fresh')return k;return 'snow';}
 const lane=d>=0?LANE:-LANE;if(Math.abs(d-lane)<0.42)return icy?'mixed':'snow';return D>=8?'deepsnow':'fresh';}
{const _sa=surfAt;surfAt=function(s,d){return weatherSurf(s,d,_sa(s,d));};}
/* rut troughs (depth ∝ new snow, half-width 0.2 m) under each tyre: lateral force on the body + a tug on the wheel while climbing out */
function visRutForce(dt,D){const c=sim;if(c.speed<0.6||!pts.length)return 0;const dpsi=wrapA(c.psi-c.roadH),sn=Math.sin(dpsi),cs=Math.cos(dpsi);
 const Dr=Math.min(D,10)*0.004,w=0.2,kk=Math.PI/w,kv=clamp(c.speed/6,0,1);let F=0,Sf=0,peak=0;
 for(let ax=0;ax<2;ax++){const l=ax?-VEH.b:VEH.a,dc=c.d+l*sn,s0=c.s+l*cs;if(inCrossing(s0)||inBridge(s0)||Math.abs(dc)>EDGE)continue;
  for(const sd of[-1,1]){const x=dc+sd*0.76*cs,lane=x>=0?LANE:-LANE,r=x>lane?lane+0.78:lane-0.78,del=x-r;if(Math.abs(del)>=w)continue;
   const slope=Dr*(kk/2)*Math.sin(kk*del);F-=VEH.m/4*G*slope*0.6;if(!ax)Sf+=slope;peak=Math.max(peak,Math.abs(slope));}}
 F*=kv;c.u+=F/VEH.m*sn*dt;c.v+=F/VEH.m*cs*dt;c.steer=clamp(c.steer-Sf*3.2*kv*dt,-1,1);
 if(peak>0.12&&!guide.quiet)VISW.rutKick=Math.max(VISW.rutKick,peak);return F;}
{const _ps=physStep;physStep=function(dt,inp){_ps(dt,inp);if(!VISW.acc||!VISW.rutOn||!L||L.pad)return;const D=visDepth();if(D>=3)VISW.lastF=visRutForce(dt,D);};}

/* ---------- [VIS] 新關卡共用：NPC（車、公車、大貨車、行人）狀態放在 L._st.npc（純數字，快照／教練示範可還原） ---------- */
const VIS3={objs:{},sig:{},coverOn:false,builtW:null,tail:null,streak:null,curt:null,beam:null,roof:null,hood:null,hz:0};
function visNpcPose(n){if(n.th!=null){const R=n.R,th=n.th,p=posAt(n.sA+R*Math.sin(th),n.dA+R*(1-Math.cos(th)));return{x:p.x,y:p.y,z:p.z,h:p.h+th};}
 const p=posAt(n.s,n.d);if(n.kind==='ped'||n.cross)return{x:p.x,y:p.y,z:p.z,h:p.h+(n.v<0?-Math.PI/2:Math.PI/2)};return{x:p.x,y:p.y,z:p.z,h:p.h+(n.dir<0?Math.PI:0)};}
function visNpcOBB(n){const P=visNpcPose(n),o=VIS3.objs[n.id];if(n.kind==='ped')return mkOBB(P.x,P.z,P.h,0.3,0.3);
 if(o&&o.userData.dims&&!o.userData.visBig)return carOBB(o,P.x,P.z,P.h);return mkOBB(P.x,P.z,P.h,n.kind==='bus'?5.45:4.5,1.25);}
const VIS_MASS={car:1300,bus:11000,truck:9000,stk:9000,xcar:1300};
function visNpcCollide(lv,st,c){if(st.pend)return;for(const n of st.npc){if(n.hide)continue;const P=visNpcPose(n),dx=P.x-c.x,dz=P.z-c.z;if(dx*dx+dz*dz>256)continue;const B=visNpcOBB(n);
  if(n.kind==='ped'){if(obbHit(playerOBB(),B)){if(guide.quiet){st.vHit=1;return;}n.down=1;c.hitVn=Math.max(c.hitVn,c.speed*0.5);c.hitKind='deer';c.hitX=B.x;c.hitZ=B.z;c.hitY=c.y+0.8;pendFail('撞到行人',visLvFail('ped'));return;}continue;}
  if(guide.quiet){if(obbHit(playerOBB(),B)){st.vHit=1;return;}continue;}
  const fx=Math.sin(P.h),fz=Math.cos(P.h),v=Math.abs(n.v||0);const h=bodyImpulse(B,VIS_MASS[n.kind]||1300,fx*v,fz*v,0.15);
  if(h&&h.vn>0.05){c.hitVn=Math.max(c.hitVn,h.vn);c.hitKind='car';c.hitX=h.px;c.hitZ=h.pz;c.hitY=c.y+0.6;
   const why=n.kind==='xcar'?'和路口來車相撞':n.kind==='bus'?'撞上公車':n.park?'擦撞路邊停車':n.kind==='stk'?'撞上卡在坡上的貨車':n.dir<0?'和對向大車相撞':'追撞前車';pendFail(why,visLvFail(n.park?'park':n.kind));return;}}}
{const _hc=hitCheck;hitCheck=function(){const r=_hc();if(r||!(L&&L.visLv))return r;return L._st&&L._st.vHit?'hit':r;};}
function visLvFail(kind){return({ped:['你撞到了穿越馬路的行人。','雪天行人走得慢、會滑倒，撐傘也看不到你。看到斑馬線附近有人就準備停車；雪地的停車距離是平常的 2～3 倍。'],
 xcar:['你在閃紅燈的路口沒有停好，和左邊來的車撞上了。','閃紅燈＝一定要停車再開。雪堆擋住視線時，停在停止線後，再一點一點往前探頭，確認左右沒有車。'],
 bus:['你撞上了公車。','公車打方向燈要從站牌開出來時，後面的車要讓它先走。大雪時公車的煞車距離也很長，不要貼近。'],
 park:['你擦撞了路邊停的車。','雪把路邊壓窄了。經過停車時放慢、往路中間一點；車輪爬出車轍時握穩方向盤。'],
 car:['你撞上了前車。','大雪路面只剩兩條車轍，煞車距離是乾燥路的 3 倍以上。車距拉到 5 秒以上。'],truck:['你和對向的大車相撞了。','大車在雪路上會壓到中線。看到對向大車，提早減速、靠左（但不要撞上雪牆），讓它先過。'],
 stk:['你撞上了在坡上打滑的貨車。','前方有車卡在坡上時，停在坡下等它上去，不要跟上坡、更不要在坡上停車。']})[kind]||['發生事故。','大雪時降速、拉長車距。'];}
/* ---------- [VIS] 新關卡 1：市區大雪（札幌風格、晚上 6 點） ---------- */
const VIS_CITY={key:'citysnow',name:'市區大雪：傍晚的札幌街道',tag:'進階 · 市區大雪',cardN:'S1',group:'advanced',extra:true,visLv:'city',
 short:'晚上 6 點的大雪：鏡面冰路口、行人穿越、公車起步、路邊停車、雪堆擋住路口要慢慢探頭。',
 segs:[{len:360},{len:110,r:700},{len:230},{len:90,r:-600},{len:320}],surf:ranges([[250,301,'mirror'],[878,901,'mirror']],'snow'),grade:()=>0,
 startS:12,startU:20/KMH,finishS:1060,timeLimit:0,crossings:[300,900],shade:[],tod:'night',weather:'heavy',snowD0:4,bankScale:1.5,
 urban:[[40,1050]],X1:300,CW:520,BUS:610,PARK:[742,754],DART:760,X2:900,
 signs:[{s:190,sym:'slip',plate:'交差点 凍結注意',say:'路標：前方路口結冰，有車在等紅燈'},{s:470,sym:'xwalk',plate:'横断歩道',say:'路標：前方斑馬線'},{s:878,sym:'stop',plate:'止まれ',say:'路標：止まれ（停車再開）'}],
 scene:'12 月傍晚 6 點的札幌市區，正在下大雪，能見度約 100 公尺。兩車道的市區道路只剩兩條車轍，車轍外是鬆雪；路口停止線前被磨成鏡面冰。有行人穿越、公車從站牌開出、路邊停著車；最後一個路口是閃紅燈，左邊被除雪堆起的雪山擋住。',
 tips:['大雪：開頭燈（近光）、時速 30 左右，車距 5 秒以上。','車轍路面握穩方向盤，不要急換車道；車輪爬出車轍時方向盤會被「吃」一下。','斑馬線有行人就停車讓他先過：雪天行人會滑，撐傘也看不到你。','公車打方向燈要開出站時，讓它先走。','經過路邊停車時放慢、往路中間一點：後面可能突然走出人。','閃紅燈＝一定要停。雪堆擋住視線時，停在停止線後，再一點一點往前探頭。','雪大到看不到路，就找安全的地方停車、開雙黃燈，注意排氣管不要被雪埋住。'],
 goal:'安全開到終點、不出事故。路口進冰時速 ≤15、讓行人、閃紅燈有停、跟車不過近是 A。',
 tick(lv,st,c,dt){return visLvTick(lv,st,c,dt);},
 evaluate(st,lv){const ii=st.iceIn1??0,ped=st.pedViol||0,cl=st.closeT||0;const g=(ii<=15&&!ped&&st.x2stop&&cl<3)?'A':(!ped&&!st.x2viol)?'B':'C';const lines=[];
  lines.push('第一個路口進入鏡面冰的時速 '+ii.toFixed(0)+'。'+(ii>15?'太快了：大雪蓋住的鏡面冰更難看出來，在還是雪的路段就要降到 15 以下。':'速度在冰前就收好了。'));
  lines.push(ped?'斑馬線上還有行人時你就開過去了（'+ped+' 次）。行人在斑馬線上或正要過，車子一定要停下來讓他先走。':'有行人的時候都停下來讓了，很好。');
  lines.push(st.x2stop?'閃紅燈路口有停車、慢慢探頭；左邊來車就是被雪堆擋住的那台。':st.x2viol?'閃紅燈路口沒有停車就開進去。閃紅燈＝停車再開，雪堆擋住視線更要停。':'閃紅燈路口沒有完全停住。');
  lines.push(cl>3?'跟車過近共 '+cl.toFixed(0)+' 秒。大雪路面煞車距離很長，至少 4～5 秒車距。':'跟車距離保持得不錯。');
  if((st.parkMax||0)>25)lines.push('經過路邊停車時時速 '+st.parkMax.toFixed(0)+'。停車後面突然走出人，雪地根本停不住，要放慢到 20 左右。');
  return{grade:g,title:g==='A'?'市區大雪：安全又守規矩':'市區大雪：抵達',stats:[['路口進冰時速',ii.toFixed(0)],['沒讓行人',ped+' 次'],['閃紅燈停車',st.x2stop?'有':'沒有'],['跟車過近',cl.toFixed(1)+' 秒'],['經過停車時速',(st.parkMax||0).toFixed(0)],['用時',(st.t||0).toFixed(0)+' 秒']],lines};}};
/* ---------- [VIS] 新關卡 2：山路大雪（碓氷一帶、傍晚） ---------- */
const VIS_MTN={key:'mtnsnow',name:'山路大雪：碓氷的傍晚',tag:'進階 · 山路大雪',cardN:'S2',group:'advanced',extra:true,visLv:'mtn',
 short:'傍晚大雪的山路：連續彎、上下坡、背陰結冰、深車轍、對向大車壓中線、前方貨車卡在坡上。',
 segs:[{len:120},{len:100,r:-120},{len:60},{len:110,r:110},{len:70},{len:90,r:-95},{len:160},{len:120,r:140},{len:80},{len:110,r:-110},{len:150},{len:90,r:130},{len:100}],
 surf:ranges([[180,232,'ice'],[930,990,'ice']],'snow'),grade:s=>s<380?0.05:s<550?0:s<700?0.08:s<830?0:s<1170?-0.07:0,
 startS:12,startU:20/KMH,finishS:1330,timeLimit:0,shade:[[180,232],[930,990]],tod:'dusk',weather:'heavy',snowD0:6,bankScale:1.9,noShops:true,
 SLOPE:[550,700],STK:640,
 signs:[{s:100,sym:'curveR',plate:'急カーブ 連続',say:'路標：前方連續彎，背陰處結冰'},{s:470,sym:'slip',plate:'登坂 8%',say:'路標：前方 8% 上坡'},{s:790,sym:'down',plate:'下り坂 7%',say:'路標：前方長下坡，先換 B 檔'}],
 scene:'長野縣碓氷一帶的山路，傍晚、大雪。連續彎與上下坡，背陰的彎道結冰，路面只剩兩條深車轍，路肩的雪牆比車頂還高。對向會有除雪車和大貨車壓著中線開過來；前方 8% 的上坡有一台貨車打滑卡住。',
 tips:['大雪山路：開頭燈、時速 30 以下，彎前的直線就減速。','對向大車壓中線：提早減速、靠左讓它，車輪爬出車轍時握穩方向盤。','前方有車卡在坡上：停在坡下平的地方等它上去，不要跟上坡、更不要在坡上停車。','下坡前先換 B 檔（或 S、L 檔），腳煞車只輕輕補。','雪大到看不到路，就找寬的地方停車、開雙黃燈，排氣管附近的雪要清掉。'],
 goal:'安全開到終點、不出事故。下坡 B 檔使用率 60% 以上、彎道不超速、在坡下等貨車上去是 A。',
 tick(lv,st,c,dt){return visLvTick(lv,st,c,dt);},
 evaluate(st,lv){const br=(st.bT||0)/Math.max(st.dT||0,1),ov=st.overT||0;const g=(br>=0.6&&ov<1.5&&st.waited&&!st.slopeStop)?'A':(st.waited||!st.slopeStop)?'B':'C';const lines=[];
  lines.push('下坡時 B 檔使用率 '+Math.round(br*100)+'%。'+(br>=0.6?'很好，引擎幫你拖住了車速。':'太低了：大雪下坡一路踩腳煞車，車輪很容易鎖死。'));
  lines.push(ov<1.5?'彎道速度控制得好。':'彎道超速共 '+ov.toFixed(1)+' 秒。深車轍加鬆雪，彎裡一推頭就會衝進雪牆。');
  lines.push(st.waited?'看到貨車卡在坡上，你停在坡下等它上去。這是對的。':st.slopeStop?'你跟著上坡、停在坡上。8% 的雪坡停下來就很難再起步，還可能往後滑。':'你沒有在坡下等貨車。');
  lines.push(st.truckClose?'對向大車經過時你沒有放慢靠左。':'對向大車經過時有放慢、靠左。');
  return{grade:g,title:g==='A'?'山路大雪：判斷正確':'山路大雪：抵達',stats:[['B 檔使用率',Math.round(br*100)+'%'],['彎道超速',ov.toFixed(1)+' 秒'],['坡下等待',st.waited?'有':'沒有'],['坡上停車',st.slopeStop?'有':'沒有'],['用時',(st.t||0).toFixed(0)+' 秒']],lines};}};
function visLvInit(lv){if(lv.visLv==='city')return[{id:'w1',kind:'car',s:lv.X1-6.3,d:LANE,dir:1,v:0,ph:'wait'},{id:'bus',kind:'bus',s:lv.BUS,d:1.9,dir:1,v:0,ph:'stop',pt:0},
   {id:'p1',kind:'ped',s:lv.CW+1.4,d:-5.2,v:0,vw:1.25,ph:'wait',to:5.4,delay:0},{id:'p2',kind:'ped',s:lv.CW+2.7,d:5.6,v:0,vw:1.05,ph:'wait',to:-5.4,delay:2.2},
   {id:'pk1',kind:'car',s:lv.PARK[0],d:2.65,dir:1,v:0,park:1},{id:'pk2',kind:'car',s:lv.PARK[1],d:2.65,dir:1,v:0,park:1},
   {id:'p3',kind:'ped',s:lv.DART,d:3.9,v:0,vw:1.5,ph:'wait',to:-4.6},{id:'xc',kind:'xcar',cross:1,s:lv.X2+8.5,d:44,v:0,ph:'wait'}];
 return[{id:'t1',kind:'truck',plow:1,s:0,d:-1.05,dir:-1,v:0,ph:'wait',at:240,hide:1},{id:'t2',kind:'truck',s:0,d:-0.95,dir:-1,v:0,ph:'wait',at:860,hide:1},{id:'stk',kind:'stk',s:lv.STK,d:LANE,dir:1,v:0,ph:'stuck'}];}
function visLvTick(lv,st,c,dt){if(!st.npc)st.npc=visLvInit(lv);if(!st.sig1)st.sig1='red';
 const npc={};for(const n of st.npc)npc[n.id]=n;const[lf,lr]=carCorners(),front=c.s+lf,T=stats.t;
 // following distance (nearest vehicle ahead in our lane)
 let lead=null;for(const n of st.npc){if(n.hide||n.kind==='ped'||n.cross||n.th!=null||n.park||n.dir<0)continue;const gap=n.s-(n.kind==='bus'?5.5:4.6)-front;if(gap>0&&gap<90&&Math.abs(n.d-c.d)<2.2&&(lead==null||gap<lead))lead=gap;}
 if(lead!=null&&c.speed*KMH>10&&lead/Math.max(c.speed,0.1)<4)st.closeT=(st.closeT||0)+dt;
 if(lv.visLv==='city'){
  if(st.iceIn1==null&&front>=lv.X1-50)st.iceIn1=c.speed*KMH;
  const w1=npc.w1;if(st.sig1==='red'&&((c.speed<0.3&&front>lv.X1-30)||T>70)){st.sigT=(st.sigT||0)+dt;if(st.sigT>1.5)st.sig1='green';}
  if(st.sig1==='green'&&w1.ph==='wait')w1.ph='go';
  if(w1.ph==='go'){w1.v=Math.min(30/KMH,w1.v+1.2*dt);w1.s+=w1.v*dt;if(w1.s-c.s>110||w1.s>lv.BUS-20){w1.hide=1;w1.ph='gone';}}
  for(const id of['p1','p2']){const p=npc[id];if(p.ph==='wait'&&front>lv.CW-75){p.ph='walk';p.t0=T;}
   if(p.ph==='walk'&&T-p.t0>=(p.delay||0)){const dir=Math.sign(p.to-p.d);p.v=p.vw*dir;p.d+=p.v*dt;if((p.to-p.d)*dir<=0){p.d=p.to;p.v=0;p.ph='done';}}}
  const onCw=['p1','p2'].some(id=>{const p=npc[id];return p.ph==='walk'&&Math.abs(p.d)<3.9;});
  if(onCw&&front>lv.CW-0.5&&c.s-lr<lv.CW+4.5&&c.speed>0.5&&!st.pedNow){st.pedNow=1;st.pedViol=(st.pedViol||0)+1;coach('斑馬線上有行人：要停下來讓行人先過！','danger',2,5);}
  if(!onCw)st.pedNow=0;
  // bus: signals, pulls out, follows the street, stops at the blinking red and turns left into the cross street
  const b=npc.bus;if(b.ph==='stop'&&front>lv.BUS-70){b.ph='signal';b.pt=T;coach('公車打方向燈要開出站：讓公車先走','warn',2.6,3);}
  if(b.ph==='signal'&&T-b.pt>3)b.ph='go';
  if(b.ph==='go'){const sStop=lv.X2-6.9,D=sStop-b.s,vmax=Math.min(30/KMH,Math.sqrt(2*0.9*Math.max(D,0)));b.v=Math.min(vmax,b.v+0.8*dt);b.s+=b.v*dt;
   const tgt=(b.s>lv.PARK[0]-18&&b.s<lv.PARK[1]+12)?0.45:LANE;b.d+=(tgt-b.d)*clamp(dt*.8,0,1);if(D<0.3){b.ph='xstop';b.v=0;b.pt=T;}}
  if(b.ph==='xstop'&&T-b.pt>2){b.ph='xturn';b.sA=b.s;b.dA=b.d;b.R=9;b.th=0;b.v=2.5;}
  if(b.ph==='xturn'){b.v=Math.min(4,b.v+0.6*dt);b.th+=b.v/b.R*dt;if(b.th>=Math.PI/2){b.cross=1;b.s=b.sA+b.R;b.d=b.dA+b.R;b.th=null;b.ph='xgo';}}
  if(b.ph==='xgo'){b.v=Math.min(9,b.v+0.8*dt);b.d+=b.v*dt;if(b.d>48){b.ph='gone';b.hide=1;}}
  if(c.s>lv.PARK[0]-25&&c.s<lv.PARK[1]+6)st.parkMax=Math.max(st.parkMax||0,c.speed*KMH);
  const p3=npc.p3;if(p3.ph==='wait'&&front>lv.DART-36&&(b.ph==='gone'||b.ph==='xgo'||b.ph==='xturn'||b.ph==='xstop'||b.s>lv.DART+30)){p3.ph='walk';coach('停著的車後面走出人來了！','danger',1.8,5);}
  if(p3.ph==='walk'){p3.v=-p3.vw;p3.d+=p3.v*dt;if(p3.d<=p3.to){p3.ph='done';p3.v=0;}}
  const xc=npc.xc;if(xc.ph==='wait'&&front>lv.X2-55&&(b.ph==='gone'||(b.ph==='xgo'&&b.d>16))){xc.ph='go';xc.v=-8.3;}
  if(xc.ph==='go'){xc.d+=xc.v*dt;if(xc.d<-46){xc.ph='gone';xc.hide=1;}}
  if(front>lv.X2-8&&front<lv.X2-0.2&&c.speed<0.3){st.x2T=(st.x2T||0)+dt;if(st.x2T>0.8&&!st.x2stop){st.x2stop=true;coach('停好了：現在一點一點往前探頭，看左邊雪堆後面有沒有車','info',2.5,3);}}
  if(!st.x2stop&&!st.x2viol&&front>lv.X2+0.5){st.x2viol=true;coach('閃紅燈要先停車！','danger',2,5);}}
 else{
  for(const id of['t1','t2']){const t=npc[id];if(t.ph==='wait'&&c.s>t.at-150){t.ph='go';t.hide=0;t.s=Math.min(totalLen-5,c.s+150);t.v=24/KMH;if(t.plow)coach('對向來了除雪車：放慢、靠左讓它過','warn',2.5,3);}
   if(t.ph==='go'){t.s-=t.v*dt;const ds=t.s-c.s;if(ds<40&&ds>-4&&c.speed*KMH>26&&c.d<1.75)st.truckClose=1;if(t.s<c.s-40||t.s<3){t.ph='gone';t.hide=1;}}}
  const k=npc.stk,s0=lv.SLOPE[0],s1=lv.SLOPE[1];
  if(k.ph==='stuck'){if(c.speed<0.3&&c.s>s0-60&&c.s<s0+2){st.waitT=(st.waitT||0)+dt;if(st.waitT>4){k.ph='free';st.waited=true;coach('貨車開始往上爬了。等它爬過坡頂再走','info',2.5,3);}}
   if(c.s>s0+8&&c.speed<0.3){st.slopeT=(st.slopeT||0)+dt;if(st.slopeT>0.6&&!st.slopeStop){st.slopeStop=true;coach('不要停在坡上：雪坡停下來很難再起步','danger',2,5);}}
   if((st.slopeT||0)>8)k.ph='free';}
  else if(c.s>s0+8&&c.s<s1&&c.speed<0.3){st.slopeT=(st.slopeT||0)+dt;if(st.slopeT>2&&!st.slopeStop){st.slopeStop=true;coach('不要停在坡上：雪坡停下來很難再起步','danger',2,5);}}
  if(k.ph==='free'){k.v=Math.min((k.s>s1?30:16)/KMH,k.v+0.5*dt);k.s+=k.v*dt;if(k.s>s1+120&&k.s-c.s>80){k.ph='gone';k.hide=1;}}
  const gr=lv.grade(c.s);if(gr<-0.03&&c.speed>2){st.dT=(st.dT||0)+dt;if(c.gear==='B')st.bT=(st.bT||0)+dt;}
  const cv=Math.abs(pts[clamp(Math.round(c.s),0,pts.length-1)].curv);if(cv>0&&c.speed*KMH>28&&c.speed>Math.sqrt(0.42*0.3*G/cv)+0.6)st.overT=(st.overT||0)+dt;}
 visNpcCollide(lv,st,c);return null;}
/* coach in the two levels: same driver everywhere (r from coachPolicy), plus speed caps / stops / lateral offsets for the NPC events */
function visCoachLv(r,lv){const c=sim,st=lv._st||{};if(!st.npc||c.t<(guide.noBrk||0))return r;const npc={};for(const n of st.npc)npc[n.id]=n;const[lf]=carCorners(),front=c.s+lf;
 let cap=(lv.visLv==='city'?32:28)/KMH,laneD=LANE,say=null;const muNow=Math.max(0.1,Math.min(c.muR||0.3,0.3));
 const stopAt=(sStop,why)=>{const D=sStop-front;const v=D<=0.15?0:Math.sqrt(2*0.4*muNow*G*Math.max(D-0.3,0));if(v<cap){cap=v;say=why;}};
 for(const n of st.npc){if(n.hide||n.kind==='ped'||n.cross||n.th!=null||n.dir<0||n.park)continue;if(Math.abs(n.d-LANE)>1.6)continue;const back=n.s-(n.kind==='bus'?5.5:4.6);if(back<=c.s||back-front>120)continue;
  stopAt(back-3,n.v>0.3?'跟著前車：大雪車距 5 秒以上':'前車停著：提早、輕輕地煞，停在後面留 3 公尺');
  if(n.v>0.3){const fol=Math.max(0,(back-front-6)/5);if(fol<cap){cap=fol;say='跟著前車：大雪車距 5 秒以上';}}}
 if(lv.visLv==='city'){const anyPed=['p1','p2'].some(id=>{const p=npc[id];return p.ph!=='done'&&(p.ph==='walk'||front>lv.CW-80);});
  if(anyPed&&front<lv.CW+0.2)stopAt(lv.CW-2.6,'斑馬線有行人：停在線前讓行人先過');
  const b=npc.bus;if((b.ph==='signal'||b.ph==='stop')&&front>lv.BUS-90&&front<lv.BUS-5)stopAt(lv.BUS-5.5-4,'公車要開出站：停下來讓它先走');
  if(c.s>lv.PARK[0]-40&&c.s<lv.PARK[1]+10){laneD=0.5;if(20/KMH<cap){cap=20/KMH;say='路邊停車：放慢、往路中間一點，後面可能有人走出來';}}
  const p3=npc.p3;if(p3.ph==='walk'&&p3.d>-2.6)stopAt(lv.DART-3,'有人走出來：停車讓他過');
  if(!st.x2stop){if(front<lv.X2)stopAt(lv.X2-1.3,'閃紅燈：停在停止線後');}
  else if(front<lv.X2+14){const xc=npc.xc,bus=npc.bus;const danger=xc.ph==='wait'||(xc.ph==='go'&&xc.d>-4)||(bus.ph!=='gone'&&!(bus.ph==='xgo'&&bus.d>14));
   if(danger){const creep=lv.X2-0.6;if(front<creep-0.25){if(1.3<cap){cap=1.3;say='慢慢往前探頭，看左邊的雪堆後面';}}else stopAt(creep,'左邊有車來：等它過去');}}}
 else{const k=npc.stk,s0=lv.SLOPE[0];if((k.ph==='stuck'||(k.ph==='free'&&k.s<lv.SLOPE[1]+25))&&c.s<s0+4)stopAt(s0-2,k.ph==='stuck'?'前方貨車卡在坡上：停在坡下等它上去':'等貨車爬過坡頂再走');
  for(const id of['t1','t2']){const t=npc[id];if(t.ph==='go'){const ds=t.s-c.s;if(ds>-10&&ds<80){laneD=2.0;if(18/KMH<cap){cap=18/KMH;say='對向大車壓到中線：放慢、靠左讓它過';}}}}}
 let steer=r.steer;if(laneD!==LANE){const look=7+Math.max(c.u,0)*0.7,a=posAt(Math.min(c.s+look,totalLen-1),laneD),ang=wrapA(Math.atan2(a.x-c.x,a.z-c.z)-c.psi);steer=clamp(ang*2.2+(c.speed>4?c.beta*2.5:0),-1,1);}
 let thr=r.thr,brk=r.brk;const err=c.speed-cap;
 if(err>0.25){thr=0;brk=Math.max(brk,clamp(err*0.3,0.08,0.85));}else if(err>-0.3)thr=Math.min(thr,0.04);
 if(cap<0.05&&c.speed<0.5){thr=0;brk=Math.max(brk,0.35);}
 if(say&&(brk>0||cap<c.speed+0.5))guide.say=say;
 return Object.assign({},r,{thr,brk,steer});}
{const _cp=coachPolicy;coachPolicy=function(){const r=_cp();try{if(L&&L.visLv)return visCoachLv(r,L);
  if(VISW.heavy&&!(L&&L.pad)&&sim.speed>38/KMH&&r&&!r.brk)return Object.assign({},r,{thr:0,brk:0.12});}catch(e){if(VIS.err++<3)console.error('[VIS] coach',e);}return r;};}

/* ---------- [VIS] 新關卡的模型：公車、大貨車／除雪車、行人、斑馬線、公車站牌、雪山（每個物件 1 個 mesh） ---------- */
const VIS3_TEX=canvasTex(256,128,(g)=>{const JP='"Hiragino Sans","Noto Sans JP","Noto Sans TC",sans-serif';g.textAlign='center';g.textBaseline='middle';
 g.fillStyle='#fff';g.beginPath();g.arc(64,64,58,0,7);g.fill();g.strokeStyle='#1d8a4a';g.lineWidth=10;g.beginPath();g.arc(64,64,52,0,7);g.stroke();g.fillStyle='#1d8a4a';g.font='900 34px '+JP;g.fillText('バス',64,52);g.font='700 18px '+JP;g.fillText('雪町',64,84);
 g.fillStyle='#111';g.fillRect(132,40,120,48);g.fillStyle='#ffb02e';g.font='800 26px '+JP;g.fillText('雪町 行',192,65);});
const VIS3_MAT={sign:new THREE.MeshBasicMaterial({map:VIS3_TEX,transparent:true,alphaTest:.5,side:THREE.DoubleSide}),body:new THREE.MeshLambertMaterial({vertexColors:true}),
 zebra:new THREE.MeshLambertMaterial({color:0xdfe4ea,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-6})};
for(const k in VIS3_MAT)VIS3_MAT[k].userData.shared=true;
function visBusGeo(){const b=new CM.Buf(),R0=CM.raw,BODY=R0(0xc4c9ce),STR=R0(0x2f8a5a),GL=R0(0x26303a),DK=R0(0x24272b),SN=R0(0xf0f3f6),LT=R0(0xfff0c0),TL=R0(0x8a1a12);
 b.geo(CM.T(new THREE.BoxGeometry(2.45,2.6,10.8),0,1.75,0),BODY);b.geo(CM.T(new THREE.BoxGeometry(2.47,.3,10.82),0,1.05,0),STR);
 b.geo(CM.T(new THREE.BoxGeometry(2.5,1.0,9.6),0,2.25,-.3),GL);b.geo(CM.T(new THREE.BoxGeometry(2.3,1.3,.06),0,2.0,5.41),GL);b.geo(CM.T(new THREE.BoxGeometry(2.4,.25,10.6),0,3.18,0),SN);
 for(const z of[3.6,-3.4])for(const x of[-1.12,1.12])b.geo(CM.T(new THREE.CylinderGeometry(.5,.5,.35,12),x,.5,z,0,0,Math.PI/2),DK);
 for(const x of[-.9,.9]){b.geo(CM.T(new THREE.BoxGeometry(.3,.18,.04),x,.85,5.42),LT);b.geo(CM.T(new THREE.BoxGeometry(.25,.4,.04),x,1.3,-5.42),TL);}
 const g=b.build();g.userData.shared=true;return g;}
function visTruckGeo(plow){const b=new CM.Buf(),R0=CM.raw,CAB=R0(plow?0xf0b000:0x2f5fa8),BOX=R0(plow?0xe0a000:0xe6e8ea),DK=R0(0x24272b),GL=R0(0x3a4a5a),SN=R0(0xf3f6f9),BL=R0(0x8c9196),TL=R0(0x8a1a12);
 b.geo(CM.T(new THREE.BoxGeometry(2.45,.45,8.8),0,.75,0),DK);b.geo(CM.T(new THREE.BoxGeometry(2.45,2.2,2.1),0,2.0,3.2),CAB);b.geo(CM.T(new THREE.BoxGeometry(2.3,.9,.06),0,2.55,4.26),GL);
 b.geo(CM.T(new THREE.BoxGeometry(2.5,2.6,6.0),0,2.3,-1.2),BOX);b.geo(CM.T(new THREE.BoxGeometry(2.55,.22,6.05),0,3.7,-1.2),SN);b.geo(CM.T(new THREE.BoxGeometry(2.5,.15,2.15),0,3.15,3.2),SN);
 if(plow)b.geo(CM.T(new THREE.BoxGeometry(3.3,1.1,.22),0,.75,4.9,0,.3,0),BL);for(const x of[-.95,.95])b.geo(CM.T(new THREE.BoxGeometry(.25,.35,.04),x,1.1,-4.22),TL);
 for(const z of[3.2,-.8,-2.6])for(const x of[-1.12,1.12])b.geo(CM.T(new THREE.CylinderGeometry(.52,.52,.42,12),x,.52,z,0,0,Math.PI/2),DK);
 const g=b.build();g.userData.shared=true;return g;}
function visPedGeo(coat,umb){const b=new CM.Buf(),R0=CM.raw,SK=R0(0xd9b28c),DK=R0(0x24262a),HAT=R0(0x3a3d42);
 for(const x of[-.09,.09])b.geo(CM.T(new THREE.CylinderGeometry(.065,.07,.8,6),x,.4,0),DK);b.geo(CM.T(new THREE.CylinderGeometry(.2,.24,.75,8),0,1.15,0),R0(coat));
 b.geo(CM.T(new THREE.SphereGeometry(.12,8,6),0,1.66,0),SK);b.geo(CM.T(new THREE.CylinderGeometry(.12,.13,.1,8),0,1.76,0),HAT);
 if(umb){b.geo(CM.cyl([.18,1.2,0],[.18,2.05,0],.012,.012,5),DK);b.geo(CM.T(new THREE.ConeGeometry(.55,.28,10,1,true),.18,2.12,0),R0(umb));b.geo(CM.T(new THREE.ConeGeometry(.5,.08,10,1,true),.18,2.25,0),R0(0xf3f6f9));}
 const g=b.build();g.userData.shared=true;return g;}
const VIS3_GEO={};
function visBlink(col,sc,x,y,z){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:lightTex,color:col,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));sp.scale.set(sc,sc,1);sp.position.set(x,y,z);sp.visible=false;return sp;}
function visLvBuild(lv){VIS3.objs={};VIS3.sig={};
 for(const n of visLvInit(lv)){let o;
  if(n.kind==='car'||n.kind==='xcar'){o=newCar(n.park?0xe8eaec:n.kind==='xcar'?0x2a4f8f:0x5b6672,!!n.park,n.park?'freed':n.kind==='xcar'?'aqua':'yaris');if(n.park&&o.userData.tl)o.userData.tl.color.setHex(0x3a0808);}
  else if(n.kind==='bus'){o=new THREE.Group();o.add(new THREE.Mesh(VIS3_GEO.bus||(VIS3_GEO.bus=visBusGeo()),VIS3_MAT.body));o.userData.visBig=true;
   o.userData.blinks=[visBlink(0xffa21a,.9,1.25,1.0,5.3),visBlink(0xffa21a,.9,1.25,1.3,-5.3)];o.userData.blinks.forEach(s=>o.add(s));
   const dest=new THREE.Mesh(new THREE.PlaneGeometry(1.6,.6),new THREE.MeshBasicMaterial({map:VIS3_TEX}));const uv=dest.geometry.attributes.uv;uv.setXY(0,132/256,1-40/128);uv.setXY(1,252/256,1-40/128);uv.setXY(2,132/256,1-88/128);uv.setXY(3,252/256,1-88/128);dest.position.set(0,2.85,5.43);o.add(dest);}
  else if(n.kind==='truck'||n.kind==='stk'){const pl=!!n.plow;o=new THREE.Group();o.add(new THREE.Mesh(pl?(VIS3_GEO.plow||(VIS3_GEO.plow=visTruckGeo(true))):(VIS3_GEO.truck||(VIS3_GEO.truck=visTruckGeo(false))),VIS3_MAT.body));o.userData.visBig=true;
   o.userData.blinks=pl?[visBlink(0xffa21a,1.8,0,3.5,3.2)]:[visBlink(0xffa21a,.8,-1.15,1.2,-4.25),visBlink(0xffa21a,.8,1.15,1.2,-4.25)];o.userData.blinks.forEach(s=>o.add(s));}
  else{const C=n.id==='p1'?[0x1f2f4f,0xc8202a]:n.id==='p2'?[0xb83a3a,0]:[0x6b5a46,0x2a5a9a];o=new THREE.Mesh(VIS3_GEO[n.id]||(VIS3_GEO[n.id]=visPedGeo(C[0],C[1])),VIS3_MAT.body);}
  o.rotation.order='YXZ';VIS3.objs[n.id]=o;world.add(o);}
 if(lv.visLv==='city'){const bs=lv.bankScale??1;
  // crosswalk stripes (one mesh) + bus stop sign + snow pile hiding the left side of the blinking-red crossing
  const Z=[];for(let d=-3.25;d<3.3;d+=0.9){const a=posAt(lv.CW,d),b=posAt(lv.CW,d+.45),c=posAt(lv.CW+4,d),e=posAt(lv.CW+4,d+.45);for(const q of[a,c,b,b,c,e])Z.push(q.x,q.y+.04,q.z);}
  const zg=new THREE.BufferGeometry();zg.setAttribute('position',new THREE.Float32BufferAttribute(Z,3));zg.computeVertexNormals();const zm=new THREE.Mesh(zg,VIS3_MAT.zebra);zm.renderOrder=3;world.add(zm);
  const sp=posAt(lv.BUS+7,4.2),pole=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,2.4,6),MAT.pole);pole.position.set(sp.x,sp.y+bs+1.2,sp.z);world.add(pole);
  const sg=new THREE.Mesh(new THREE.PlaneGeometry(.75,.75),VIS3_MAT.sign);const suv=sg.geometry.attributes.uv;suv.setXY(0,6/256,1-6/128);suv.setXY(1,122/256,1-6/128);suv.setXY(2,6/256,1-122/128);suv.setXY(3,122/256,1-122/128);sg.position.set(sp.x,sp.y+bs+2.5,sp.z);sg.rotation.y=sp.h+Math.PI;world.add(sg);
  const pile=new THREE.Mesh(new THREE.SphereGeometry(1,14,8,0,Math.PI*2,0,Math.PI/2),MAT.snowcap);const pp=posAt(lv.X2-7,7.2);pile.position.set(pp.x,pp.y-.2,pp.z);pile.rotation.y=pp.h;pile.scale.set(3.6,3.0,6.5);world.add(pile);}
 // traffic-light heads (per-crossing materials) → switch red / green / blinking red
 world.updateMatrixWorld(true);
 const nearX=(o)=>{o.getWorldPosition(_vr);const lc=locate(_vr.x,_vr.z,0);let best=null;for(const X of lv.crossings||[])if(Math.abs(lc.s-X)<16&&Math.abs(lc.d)<9)best=X;return best;};
 world.traverse(o=>{if(o.isMesh&&o.geometry&&o.geometry.type==='CircleGeometry'&&o.material&&o.material.color){const hx=o.material.color.getHex();if(hx!==0x2c7a4b&&hx!==0x6d5a1e&&hx!==0xff3b2e)return;const X=nearX(o);if(X==null)return;const S=VIS3.sig[X]||(VIS3.sig[X]={});S[hx===0x2c7a4b?'g':hx===0x6d5a1e?'y':'r']=o.material;}
  else if(o.isSprite&&o.material.color&&o.material.color.getHex()===0xff4433){const X=nearX(o);if(X!=null)(VIS3.sig[X]||(VIS3.sig[X]={})).glow=o;}});}
function visLvPose(npcs,lv){const t=VIS.t;for(const n of npcs){const o=VIS3.objs[n.id];if(!o)continue;o.visible=!n.hide;if(n.hide)continue;const P=visNpcPose(n);o.position.set(P.x,P.y,P.z);o.rotation.set(0,P.h,0);
 if(n.kind==='ped'){const walk=n.ph==='walk';o.position.y+=walk?Math.abs(Math.sin(t*7.5+n.s))*0.05:0;o.rotation.z=walk?Math.sin(t*7.5+n.s)*0.05:0;if(n.down){o.rotation.x=-1.45;o.position.y+=0.2;}}
 else if(!n.cross&&n.th==null){const g=lv.grade(n.s)*(n.dir||1);o.rotation.x=-Math.atan(g);if(n.kind==='stk'&&n.ph==='stuck')o.rotation.z=Math.sin(t*19)*0.012;}
 const bl=Math.floor(t*2.4)%2===0;if(o.userData.blinks)for(const b of o.userData.blinks)b.visible=n.kind==='bus'?((n.ph==='signal'||n.ph==='xstop'||n.ph==='xturn')&&bl):n.plow?Math.floor(t*3.5)%2===0:n.kind==='stk'?(n.ph==='stuck'&&bl):false;
 if(o.userData.tl&&!n.park)o.userData.tl.color.setHex(n.v<0.3?0xff2a1a:0x5a0c0c);
 for(const w of o.userData.wheels||[])if(w.children[0])w.children[0].rotation.x+=Math.abs(n.v||0)/0.33*(VIS.dt||0);}
 if(lv.visLv==='city'){const st=lv._st&&lv._st.npc?lv._st:null;const set=(S,r,g)=>{if(!S)return;if(S.r)S.r.color.setHex(r?0xff3b2e:0x3a1310);if(S.y)S.y.color.setHex(0x3a3012);if(S.g)S.g.color.setHex(g?0x3cf08a:0x10301e);if(S.glow)S.glow.visible=r;};
  set(VIS3.sig[lv.X1],!(st&&st.sig1==='green'),!!(st&&st.sig1==='green'));const bl=Math.floor(VIS.t*1.4)%2===0;set(VIS3.sig[lv.X2],bl,false);}}

/* ---------- [VIS] 大雪畫面：近景雪花拖影（1 draw call，全在 vertex shader 動）、畫面空間雪幕、頭燈光柱、車頂／引擎蓋積雪、遠方尾燈光暈 ---------- */
const VIS_STK_N=1400,VIS_STK_TIER=[1400,1100,200,100,0];   // + the existing flakes (1600/1200/800/450/250) → ≈3000 at tier 0, ≈1000 at tier 2
{const n=VIS_STK_N,seed=new Float32Array(n*6*3),cor=new Float32Array(n*6*2),R=rng(9191),C=[[-1,0],[1,0],[1,1],[-1,0],[1,1],[-1,1]];
 for(let i=0;i<n;i++){const a=R(),b=R(),c=R();for(let k=0;k<6;k++){seed.set([a,b,c],(i*6+k)*3);cor.set(C[k],(i*6+k)*2);}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(seed,3));g.setAttribute('cor',new THREE.BufferAttribute(cor,2));
 const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,
  uniforms:{cam:{value:new THREE.Vector3()},box:{value:24},t:{value:0},vel:{value:new THREE.Vector3(1,-2.4,0)},carV:{value:new THREE.Vector3()},sT:{value:.05},w:{value:.02},bright:{value:1},fogC:{value:new THREE.Color()},fogD:{value:.01},hlP:VIS_SPK.hlP,hlD:VIS_SPK.hlD,hlK:VIS_SPK.hlK},
  vertexShader:`attribute vec2 cor;uniform vec3 cam,vel,carV,hlP,hlD;uniform float box,t,sT,w,bright,fogD,hlK;varying float vA,vB,vF;varying vec2 vC;
void main(){vec3 p=position*box+vel*t+vec3(0.,sin(position.x*40.+t)*.3,0.);p=cam+mod(p-cam+box*.5,box)-box*.5;vec3 rv=vel-carV;vec3 ax=rv*sT;if(length(ax)<w*2.5)ax=normalize(ax+vec3(0.,-1e-3,0.))*w*2.5;vec3 tail=p-ax;
 vec3 V=normalize(cameraPosition-p);vec3 side=normalize(cross(ax,V))*w;vec3 q=tail+ax*cor.y+side*cor.x;vec4 mv=viewMatrix*vec4(q,1.);gl_Position=projectionMatrix*mv;
 float d=-mv.z;vA=(1.-smoothstep(box*.3,box*.5,length(p-cam)))*smoothstep(.4,1.2,d);vC=cor;vF=1.-exp(-fogD*fogD*d*d);
 vec3 hv=p-hlP;float hd=length(hv);vB=bright+hlK*2.4*smoothstep(.8,.95,dot(hv/max(hd,.01),hlD))*(1.-smoothstep(3.,40.,hd));}`,
  fragmentShader:`uniform vec3 fogC;varying float vA,vB,vF;varying vec2 vC;void main(){float a=(1.-abs(vC.x))*(.35+.65*vC.y)*vA;if(a<.01)discard;gl_FragColor=linearToOutputTexel(vec4(mix(vec3(.93,.95,.98)*min(vB,2.2),fogC,vF*.7),a*.8));}`});
 VIS3.streak=new THREE.Mesh(g,m);VIS3.streak.frustumCulled=false;VIS3.streak.renderOrder=4;VIS3.streak.visible=false;scene.add(VIS3.streak);}
{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
 const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,depthTest:false,uniforms:{t:{value:0},res:{value:new THREE.Vector2(1,1)},k:{value:0},wind:{value:.35},spd:{value:0},bright:{value:1}},
  vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`uniform float t,k,wind,spd,bright;uniform vec2 res;float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float lay(vec2 uv,float sc,float sp,float sz){vec2 q=uv*sc+vec2(t*wind*sp,t*sp*(1.+spd*.05));vec2 id=floor(q),f=fract(q)-.5;float h=h1(id);vec2 o=vec2(h1(id+3.1),h1(id+7.7))-.5;return step(.5,h)*(1.-smoothstep(sz*.25,sz,length(f-o*.7)));}
void main(){vec2 uv=gl_FragCoord.xy/res.y;float a=lay(uv,7.,1.1,.09)*.8+lay(uv+.37,13.,.8,.085)*.55+lay(uv+.71,22.,.55,.08)*.4;if(a<.004)discard;gl_FragColor=linearToOutputTexel(vec4(vec3(.94,.96,.99)*bright,a*k));}`});
 VIS3.curt=new THREE.Mesh(g,m);VIS3.curt.frustumCulled=false;VIS3.curt.renderOrder=9998;VIS3.curt.visible=false;scene.add(VIS3.curt);}
{const g=new THREE.ConeGeometry(4.2,26,18,1,true);g.translate(0,-13,0);g.rotateX(-Math.PI/2+0.06);   // apex at the lamp, opening forward and slightly down
 const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{k:{value:0},t:{value:0}},
  vertexShader:'varying float vT;varying vec3 vN,vV,vP;void main(){vT=clamp(position.z/26.,0.,1.);vP=position;vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
  fragmentShader:'uniform float k,t;varying float vT;varying vec3 vN,vV,vP;void main(){float e=pow(abs(dot(vN,vV)),1.5);float n=.75+.25*sin(vP.z*1.7-t*9.+vP.x*3.);float a=k*e*n*smoothstep(0.,.08,vT)*pow(1.-vT,1.7);gl_FragColor=vec4(vec3(1.,.97,.9)*a,1.);}'});
 VIS3.beam=new THREE.Mesh(g,m);VIS3.beam.frustumCulled=false;VIS3.beam.renderOrder=5;VIS3.beam.visible=false;}
// tail lamps of the cars ahead (normal blending so they show against bright fog too; they reach further through the fog than the car body)
{const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{map:{value:lightTex},px:{value:400},fogD:{value:.009}},
  vertexShader:'attribute float sz;attribute vec3 col;varying vec3 vCol;varying float vK;uniform float px,fogD;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;float d=max(-mv.z,.1);float f=fogD*fogD*d*d;vK=exp(-f*.22);vCol=col;gl_PointSize=sz>0.?clamp(sz*(1.+1.6*(1.-exp(-f)))*px/d,1.5,120.):0.;}',
  fragmentShader:'uniform sampler2D map;varying vec3 vCol;varying float vK;void main(){float a=texture2D(map,gl_PointCoord).a;gl_FragColor=linearToOutputTexel(vec4(vCol,a*vK));}'});
 VIS3.tail=visPoints(24,m);VIS3.tail.renderOrder=3;VIS3.tail.visible=false;scene.add(VIS3.tail);}
function visCarSnowSetup(){if(!car||!car.userData.body)return;const B=car.userData.body,D=car.userData.dims;
 car.updateMatrixWorld(true);const meshes=[];B.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&o.geometry!==shadowGeo)meshes.push(o);});const rc=new THREE.Raycaster(),down=new THREE.Vector3();
 const hitY=(z)=>{const o=new THREE.Vector3(0,D.height+2,z);car.localToWorld(o);down.set(0,-1,0).transformDirection(car.matrixWorld);rc.set(o,down);const h=rc.intersectObjects(meshes,false)[0];return h?car.worldToLocal(h.point.clone()).y:null;};
 const zr=(D.front-D.rear)/2-0.3,zh=D.front-0.7,yr=hitY(zr),yh=hitY(zh),yh2=hitY(zh-0.45);
 const mk=(y,z,sx,sz,pitch)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(1,14,4,0,Math.PI*2,0,Math.PI/2),MAT.snowcap);m.position.set(0,y-0.5,z);m.scale.set(sx,0.001,sz);m.rotation.x=pitch||0;m.visible=false;B.add(m);return m;};
 VIS3.roof=yr!=null&&yr>D.height*.7?mk(yr-0.02,zr,D.wid*0.37,Math.min(.95,D.len*0.19)):null;VIS3.hood=yh!=null&&yh2!=null?mk(yh-0.015,zh,D.wid*0.36,0.42,Math.atan2(yh2-yh,0.45)):null;
 VIS3.beam.position.set(0,D.height*0.45-0.5,D.front+0.05);B.add(VIS3.beam);}

/* ---------- [VIS] 世界建好後：新關卡物件、大雪時雪牆加高 35%／電線積雪 ---------- */
function visWorld3(lv){const mr=Math.random;Math.random=visR;try{VIS3.builtW=VISW.key;
  if(lv.visLv)visLvBuild(lv);
  if(VISW.heavy&&!lv.pad){for(const o of VISD.sides){if(!o)continue;const N=pts.length,P=o.pos,O=o.orig;for(let r=0;r<N;r++){if(inBridge(r)||inCrossing(r))continue;const py=pts[r].y;for(let c=1;c<Math.min(o.cols,7);c++){const q=(r*o.cols+c)*3+1;P[q]=py+(P[q]-py)*1.35;O[q]=py+(O[q]-py)*1.35;}}
    o.dirty0=1;o.dirty1=N-2;visDentApply(o);const a=o.geo.attributes.position;a.updateRange.count=-1;a.needsUpdate=true;o.geo.computeBoundingSphere();}
   world.traverse(o=>{if(o.isLineSegments&&o.material&&o.material.color&&!o.material.userData.shared)o.material.color.lerp(new THREE.Color(0xe8edf2),.45);});}
 }catch(e){console.warn('[VIS] world3',e);}finally{Math.random=mr;}VISG.dirty=true;}

/* ---------- [VIS] 每幀 (1)：天氣的霧、光、遠景（在 visTodFrame 之後；render 完還原，不累積） ---------- */
const VIS3_SAVE={on:false,fd:0,fc:new THREE.Color(),bg:new THREE.Color(),sun:0,hemi:0,far:0,haze:0,cloud:true,top:new THREE.Color(),flk:true};
const _c3b=new THREE.Color();
function visWeatherFrame(P){const W=VISW,S=VIS3_SAVE,mu=sky.userData.mtnMat.uniforms,tu=visDome.material.uniforms.top.value;
 S.fd=scene.fog.density;S.fc.copy(scene.fog.color);S.bg.copy(scene.background);S.sun=sun.intensity;S.hemi=hemi.intensity;S.far=camera.far;S.haze=mu.haze.value;S.cloud=visCloud.visible;S.top.copy(tu);S.flk=flakes.visible;S.on=true;
 const white=L&&L.whiteout;
 if(W.key==='clear'&&!white){scene.fog.density*=0.75;sun.intensity*=1.25;flakes.visible=false;}
 if(W.heavy){scene.fog.density=Math.max(scene.fog.density,0.0152*QL.fogMul);const fc=P.fog==null?_c3b.set(0xcfd6dd):_c3b.copy(P.fogWC).lerp(P.fogC,.3);scene.fog.color.lerp(fc,.85);scene.background.copy(scene.fog.color);
  sun.intensity*=0.35;hemi.intensity*=1.03;}
 // heavy fog (heavy snow, whiteout, the game's fog zones): far sky / mountains / clouds fade into the fog, far plane follows the fog
 const effD=scene.fog.density,hz=clamp((effD-0.0105)/0.0075,0,1);VIS3.hz=hz;
 if(hz>0){mu.haze.value=Math.max(mu.haze.value,.45+.55*hz);visCloud.visible=visCloud.visible&&hz<.5;tu.lerp(scene.fog.color,hz*.9);
  const f=Math.max(30,2.8/effD);if(camera.far>f){camera.far=f;camera.updateProjectionMatrix();}}}
function visWeatherRestore(){const S=VIS3_SAVE;if(!S.on)return;S.on=false;scene.fog.density=S.fd;scene.fog.color.copy(S.fc);scene.background.copy(S.bg);sun.intensity=S.sun;hemi.intensity=S.hemi;
 sky.userData.mtnMat.uniforms.haze.value=S.haze;visCloud.visible=S.cloud;visDome.material.uniforms.top.value.copy(S.top);flakes.visible=S.flk;if(camera.far!==S.far){camera.far=S.far;camera.updateProjectionMatrix();}}
{const _r=renderer.render;renderer.render=function(sc,cm){try{return _r.call(this,sc,cm);}finally{if(sc===scene)visWeatherRestore();}};}
/* ---------- [VIS] 每幀 (2)：雪花層、光柱、車上積雪、NPC、路面積雪、尾燈、提示 ---------- */
const _v3=new THREE.Vector3();
function visFrame3(dt,P){const W=VISW,heavy=W.heavy,snowing=W.key!=='clear',D=visDepth(),run=state==='run'||state==='pause';VIS.dt=dt;VIS3.domeT.value=VIS.t;
 const nS=heavy?VIS_STK_TIER[Math.min(QL.lvl,4)]:0;VIS3.streak.visible=nS>0;
 if(nS>0){const u=VIS3.streak.material.uniforms;u.cam.value.copy(camera.position);u.t.value=VIS.t;const rh=sim.roadH||0;u.vel.value.set(Math.cos(rh)*2.2,-2.6,-Math.sin(rh)*2.2);
  const[vx,vz]=state==='menu'?[0,0]:playerVW();u.carV.value.set(vx,0,vz);u.bright.value=Math.max(P.flake,.28);u.fogD.value=scene.fog.density;u.fogC.value.copy(scene.fog.color);VIS3.streak.geometry.setDrawRange(0,nS*6);}
 VIS3.curt.visible=heavy>0&&QL.lvl<3;if(VIS3.curt.visible){const u=VIS3.curt.material.uniforms;u.t.value=VIS.t;u.res.value.set(renderer.domElement.width,renderer.domElement.height);u.k.value=VIEW.cockpit?.18:.3;u.spd.value=sim.speed||0;u.bright.value=Math.max(P.flake,.3);}
 VIS3.beam.visible=snowing&&P.head>0&&!VIEW.cockpit&&state!=='menu'&&!!VIS3.beam.parent;VIS3.beam.material.uniforms.k.value=(heavy?.085:.03)*(P.key==='night'?1:.6);VIS3.beam.material.uniforms.t.value=VIS.t;
 const sp=sim.speed||0;if(run&&W.acc)W.carK=clamp(W.carK+dt*((heavy?1/150:1/500)-Math.max(0,sp-14)*0.0012),0,1);else if(!run)W.carK=W.acc&&L&&L.snowD0?.35:0;
 for(const k of['roof','hood']){const m=VIS3[k];if(!m)continue;m.visible=W.carK>0.03&&!(VIEW.cockpit&&k==='roof');m.scale.y=Math.max(0.001,W.carK*(k==='roof'?0.1:0.06));}
 if(L&&L.visLv)visLvPose(L._st&&L._st.npc?L._st.npc:visLvInit(L),L);
 // road snow cover with two darker ruts per lane (ground layer); markings disappear under it
 const u=visGroundMat.uniforms;u.cov.value=W.acc&&!(L&&L.pad)?clamp((D-0.5)/3.5,0,1):0;u.rutK.value=u.cov.value>0?clamp((D-1.5)/3,0,1):0;
 u.covC.value.setRGB(.9,.92,.95).multiplyScalar(P.key==='night'?.16:P.key==='day'?.93:P.key==='dusk'?.42:.6);VIS3.coverOn=u.cov.value>0.01;
 // tail lamps ahead: NPCs always; the free-roam traffic in daylight while it is snowing (at night the existing glow does it)
 const A=VIS3.tail.geometry.attributes;let n=0;const lamp=(o,x,y,z,brake)=>{if(n>=24)return;_v3.set(x,y,z);o.localToWorld(_v3);if(_v3.distanceToSquared(camera.position)<36)return;A.position.setXYZ(n,_v3.x,_v3.y,_v3.z);A.sz.setX(n,brake?.75:.5);const b=brake?1:.62;A.col.setXYZ(n,b,b*.1,b*.06);n++;};
 if(L&&L.visLv&&L._st&&L._st.npc)for(const q of L._st.npc){if(q.hide||q.kind==='ped'||q.park||q.dir<0||q.cross||q.th!=null)continue;const o=VIS3.objs[q.id];if(!o)continue;const Dm=o.userData.visBig?null:o.userData.dims;
  for(const sd of[-1,1]){if(Dm)lamp(o,sd*Dm.tailX,Dm.tailY,-(Dm.rear+.1),q.v<0.3);else lamp(o,sd*.95,q.kind==='bus'?1.3:1.1,q.kind==='bus'?-5.47:-4.27,q.v<0.3);}}
 if(TR.on&&snowing&&!(P.head>0||P.key==='night'))for(const t of TR.cars){if(!t.active||!t.obj.visible||t.dir<0)continue;const Dm=t.obj.userData.dims;for(const sd of[-1,1])lamp(t.obj,sd*Dm.tailX,Dm.tailY,-(Dm.rear+.1),t.brake);}
 for(let i=n;i<24;i++)A.sz.setX(i,0);A.position.needsUpdate=A.sz.needsUpdate=A.col.needsUpdate=true;VIS3.tail.visible=n>0;
 VIS3.tail.material.uniforms.px.value=renderer.domElement.height*.5;VIS3.tail.material.uniforms.fogD.value=scene.fog.density;
 // coach lines while it snows hard (once each per run) + rut tug
 if(state==='run'&&heavy&&!guide.demo){const T=[[2,'大雪：開頭燈（近光）、降速，車距拉到 5 秒以上'],[30,'車轍路面：握穩方向盤，不要急換車道'],[75,'雪大到看不到路時，找安全的地方停車、開雙黃燈，注意排氣管不要被雪埋住']];
  if(W.tipI<T.length&&stats.t>T[W.tipI][0]){coach(T[W.tipI][1],'info',4,2);W.tipI++;}}
 if(W.rutKick>0&&state==='run'&&stats.t-W.rutT>8){W.rutT=stats.t;coach('車轍：方向盤被吃住了，握穩、慢慢帶，不要急換車道','info',2.2,2);}W.rutKick=0;
 if(heavy)VIS_WIND.vwK.value=Math.max(VIS_WIND.vwK.value,.55);}
// cockpit: no flakes on the glass in clear weather, ×2.6 in heavy snow (wipers then run continuously and faster)
function visCkSnow(){return VISW.key==='clear'?0:VISW.heavy?2.6:1;}

/* ---------- [VIS] 低成本：天空極慢的明暗流動（每像素 2 個 sin）、雪面微細噪聲（地形＋路面 2 次貼圖取樣）、路面積雪層 ---------- */
{const dm=visDome.material;dm.uniforms.vT={value:0};VIS3.domeT=dm.uniforms.vT;dm.fragmentShader=dm.fragmentShader.replace('uniform float stars,hglow;','uniform float stars,hglow,vT;')
  .replace('gl_FragColor=linearToOutputTexel(vec4(c,1.));}','c*=1.+.03*sin(d.x*2.3+d.z*1.7+vT*.05)*sin(d.z*1.1-d.x*.7+vT*.031)*smoothstep(.0,.5,d.y);gl_FragColor=linearToOutputTexel(vec4(c,1.));}');dm.needsUpdate=true;}
VIS_SPK.vsNz={value:visStreakTex};
{const _sh=visSparkHook;const hook=function(sh){_sh(sh);sh.uniforms.vsNz=VIS_SPK.vsNz;sh.fragmentShader='uniform sampler2D vsNz;\n'+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n\tdiffuseColor.rgb*=.95+.08*texture2D(vsNz,vSpW.xz*.11).a+.03*texture2D(vsNz,vSpW.zx*.37).a;');};
 MAT.terrain.onBeforeCompile=hook;MAT.road.onBeforeCompile=hook;MAT.terrain.needsUpdate=true;MAT.road.needsUpdate=true;}
{const u=visGroundMat.uniforms;u.cov={value:0};u.rutK={value:0};u.covC={value:new THREE.Color(.9,.92,.95)};
 visGroundMat.vertexShader=visGroundMat.vertexShader.replace('attribute float alb,gls;varying float vAlb,vGls,vFog;','attribute float alb,gls,ld;varying float vAlb,vGls,vFog,vLd;').replace('vAlb=alb;','vAlb=alb;vLd=ld;');
 visGroundMat.fragmentShader=visGroundMat.fragmentShader.replace('varying float vAlb,vGls,vFog;','varying float vAlb,vGls,vFog,vLd;uniform float cov,rutK;uniform vec3 covC;')
  .replace(' gl_FragColor=vec4(linearToOutputTexel(vec4(sc,1.)).rgb*a+L,a);}',
`	vec3 oc=linearToOutputTexel(vec4(sc,1.)).rgb*a;float oa=a;
	if(cov>0.&&abs(vLd)<3.6){float ad=abs(vLd),rc=min(abs(ad-.72),abs(ad-2.28));float rm=(1.-smoothstep(.1,.3,rc))*rutK;
	 float nz=texture2D(stk,vW.xz*vec2(.31,.07)).a,nz2=texture2D(stk,vW.xz*.9).a;float ca=cov*(.92-.6*rm*(.75+.5*nz))*(.88+.12*nz2)*(1.-smoothstep(3.,3.6,ad)*.5);
	 vec3 cc=mix(covC*(.97+.06*nz2),covC*vec3(.5,.52,.56),rm);oc=linearToOutputTexel(vec4(cc,1.)).rgb*ca*(1.-oa)+oc;oa=oa+ca*(1.-oa);}
	gl_FragColor=vec4(oc+L*(1.-.5*cov),oa);}`);
 visGroundMat.needsUpdate=true;}
function visLdFill(){const g=VISG.mesh&&VISG.mesh.geometry;if(!g)return;if(!g.attributes.ld)g.setAttribute('ld',new THREE.BufferAttribute(new Float32Array(VISG.rows*VISG.cols),1));const A=g.attributes.ld.array;A.fill(99);
 if(!VISG.flat){const nl=VISG.terr[1]?VISG.terr[1].useCols:0;for(let r=0;r<VISG.rows;r++){const k=r*VISG.cols+nl;for(let j=0;j<VIS_RC.length;j++)A[k+j]=VIS_RC[j];}}g.attributes.ld.needsUpdate=true;}
{const _ga=visGroundAlloc;visGroundAlloc=function(rows,cols){_ga(rows,cols);visLdFill();};const _gf=visGroundFill;visGroundFill=function(){_gf();if(VISG.mesh&&!VISG.mesh.geometry.attributes.ld)visLdFill();};
 if(VISG.mesh)visLdFill();}
// player car: snow caps + beam follow car changes
{const _rb=rebuildPlayerCar;rebuildPlayerCar=function(type){_rb(type);visNoRand(visCarSnowSetup);};visNoRand(visCarSnowSetup);}

/* ---------- [VIS] 選單「天氣」（在「時段」下）＋ 流程包裝（microtask：在遊戲同事的包裝外層）＋ 新關卡 ---------- */
{const sec=$('todPanel');sec.insertAdjacentHTML('beforeend','<h2 style="margin-top:14px">天氣</h2><div class="set"><div class="seg" data-set="weather" role="group" aria-label="天氣"><button data-v="auto">依關卡</button><button data-v="clear">晴</button><button data-v="light">小雪</button><button data-v="heavy">大雪</button></div><p id="wxDesc" class="fine" style="margin-top:8px"></p></div>');
 $('wxDesc').textContent=WEATHER_DESC[settings.weather];
 sec.querySelector('[data-set="weather"]').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const v=b.dataset.v;$('wxDesc').textContent=WEATHER_DESC[v];settings.weather=v;
  if(state==='menu'){const lv=byKey('free');const k=visResolveWeather(lv);if((k==='auto'?'light':k)!==VIS3.builtW){buildWorld(lv);resetSim();cam.init=false;}}});}
function visWeatherBefore(lv){const k=visResolveWeather(lv),key=k==='auto'?'light':k;if(world&&L===lv&&VIS3.builtW!==key)disposeWorld();visSetWeather(k,lv);}
queueMicrotask(()=>{
 if(!LEVELS.some(l=>l.key==='citysnow'))LEVELS.push(VIS_CITY,VIS_MTN);
 const _bw=buildWorld;buildWorld=function(lv){visSetWeather(visResolveWeather(lv),lv);_bw(lv);visWorld3(lv);};
 const _sr=startRun;startRun=function(){const lv=LEVELS[levelIdx];visWeatherBefore(lv);VISW.tipI=0;VISW.rutT=-9;_sr();
  if(VISW.sel!=='auto'||lv.weather){const el=$('hTag');if(el&&!/大雪|小雪|晴$/.test(el.textContent))el.textContent+=' · '+WEATHER_N[VISW.key];}};
 const _ob=openBrief;openBrief=function(i){visWeatherBefore(LEVELS[i]);_ob(i);const lv=LEVELS[i];if(VISW.sel!=='auto'||lv.weather){const el=$('brTag');if(el)el.textContent+=' · '+WEATHER_N[VISW.key];}};
 if(state==='menu'&&typeof renderLevels==='function')renderLevels();});
window.__vis.VIS3={VISW,VIS3,VIS_CITY,VIS_MTN,weatherSurf,visDepth,visSetWeather,visRutForce,visLvInit,visCkSnow,WEATHER_DESC};
Math.random=_visMR3;
