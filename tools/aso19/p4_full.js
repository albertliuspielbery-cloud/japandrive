/* ---------- 路上的事件：切彎的對向車、稜線上的自行車、從巴士後面走出來過馬路的人 ---------- */
const AS_EV={CUT:[1005,1105],CYC:2092,CYC_END:2640,BUS:2729,PED:2737.4};   // CUT＝左彎的範圍（對向車從外側切進來）
{const k=x=>{AS_NPC[x[0]]=x.slice(1);};k(['asb3','bus',AS_EV.BUS,11.6,0]);}   // 停在場內、跟路平行的觀光巴士：擋住後面的人
visNoRand(()=>{VIS3_GEO.asbk=VIS3_GEO.fjc||fjBikeGeo();});
{const _ni=v19NpcInit;v19NpcInit=function(lv){const o=_ni(lv);if(asIs(lv))o.push({id:'asx1',kind:'car',s:1e5,d:-LANE,dir:-1,v:0,ph:'wait',hide:1},{id:'asbk',kind:'ped',s:1e5,d:2.72,v:0,ph:'wait',hide:1},{id:'pasw',kind:'ped',s:AS_EV.PED,d:11.2,v:0,ph:'wait',hide:1});return o;};}
{const _p=visNpcPose;visNpcPose=function(n){if(!asIs(L))return _p(n);
 if(n.id==='asbk'){const p=posAt(clamp(n.s,0,totalLen),n.d);return{x:p.x,y:p.y,z:p.z,h:p.h};}
 if(n.id==='pasw'){const p=posAt(n.s,n.d);return{x:p.x,y:p.y+(n.d>4?.035:0),z:p.z,h:p.h-Math.PI/2};}
 if(n.id==='asx1'&&n.yw){const p=_p(n);return Object.assign({},p,{h:p.h+n.yw});}return _p(n);};}
// 停車場的人穿亮一點的夏天衣服：柏油很深，深色衣服在那裡不容易看到（過馬路的人穿黃色）
const AS_WEAR={w:[0xf0c02c,0x3f5f8a],1:[0xe8e6de,0x4a6a92],2:[0x4f9ed0,0xb9b2a0],3:[0xe07a4c,0x5b6b7c],4:[0x8cc06a,0x56606e],5:[0xf2f0ea,0x9a8f78]};
{const _p=pplGather;pplGather=function(out){const r=_p.apply(this,arguments);if(asIs(L))for(const a of out){const k=a.key;if(typeof k==='string'&&k.startsWith('v3pas')){const w=AS_WEAR[k[5]];if(w){a.c1=w[0];a.c2=w[1];}}}return r;};}
// 對向近處有沒有車（要不要超自行車）
function asOnc(c,dist){for(const t of TR.cars)if(t.active&&t.dir<0&&t.s-c.s>-10&&t.s-c.s<dist)return true;const n=nkNpcMap(L._st||{});for(const k of['asx1','aso1']){const o=n[k];if(o&&o.ph==='go'&&o.s-c.s>-10&&o.s-c.s<dist)return true;}return false;}
const asCutD=s=>{const[a,b]=AS_EV.CUT;return-LANE+.98*asSS(a-6,a+26,s)*(1-asSS(b-24,b+8,s));};
function asEvents(lv,st,c,dt,npc,front,rear,kmh){const E=AS_EV,[lf,lr,hw]=carCorners();
 // 1 切彎的對向車：左彎時它在外側，會壓過中線切進來
 {const o=npc.asx1;if(o){if(o.ph==='wait'&&front>950){if(front>1040)o.ph='gone';else if(!TR.cars.some(t=>t.active&&t.dir<0&&t.s>front-20)){o.ph='go';o.hide=0;o.s=front+165;o.d=-LANE;o.v=32/KMH;}}
  if(o.ph==='go'){const rel=o.s-2.2-front;let vt=32/KMH,d1=asCutD(o.s);if(rel>-4&&rel<16&&c.d-hw<d1+1.05)d1=Math.max(-LANE,Math.min(d1,c.d-hw-1.05));   // 你佔住了，它會讓回去；還是太擠就停
    if(rel>-1&&rel<9&&c.d-hw<o.d+.95)vt=0;o.v+=clamp(vt-o.v,-5*dt,1*dt);if(o.v<0)o.v=0;const d0=o.d;o.d+=clamp(d1-o.d,-1.1*dt,.9*dt);o.yw=o.v>1?-Math.atan2((o.d-d0)/Math.max(dt,1e-3),o.v):0;o.s-=o.v*dt;
    if(!st.cutSaid&&o.s-c.s<95){st.cutSaid=1;coach(as19T('對向的車切進來了：靠左，放慢到 30','Oncoming car cutting the bend: keep left and slow to 30'),'warn',2.8,5);}
    if(rel<10&&o.s>rear-2){st.cutV=Math.max(st.cutV||0,kmh);if(c.d-hw<.12)st.cutOver=(st.cutOver||0)+dt;}
    if(o.s<rear-60){o.ph='gone';o.hide=1;o.v=0;o.s=1e5;}}}}
 // 2 自行車：時速 15，靠左騎；一直騎到離你 60 公尺以上才收（跟富士那關一樣），你跟在後面它就一直在
 {const k=npc.asbk;if(k){if(k.ph==='wait'&&front>1900&&front<1990){k.ph='ride';k.hide=0;k.s=E.CYC;}
  if(k.ph==='ride'){const gp=rear-(k.s+.9),inL=c.s>k.s+1&&Math.abs(c.d-k.d)<hw+.5,w=npc.pasw;let kv=inL?(gp<1.5?0:gp<8?Math.min(4.2,(gp-1.5)*.7):4.2):4.2;
    if(w&&w.ph==='walk'&&w.d<4.1&&w.d>1.2&&w.s-k.s>.8&&w.s-k.s<5)kv=0;if(k.s>totalLen-8)kv=0;   // 過馬路的人已經走到車道上：自行車等他；路的盡頭停住
    k.kv=kv;k.s+=kv*dt;const rel=k.s-c.s;if(rel<60)st.cycSeen=1;
    if(!st.cySaid&&rel<58&&front>AS_FOG[1]+10){st.cySaid=1;coach(as19T('前方有自行車：留 1 公尺以上再超，對向有車就先跟在後面','Cyclist ahead: leave at least 1 m to pass, and wait behind if something is coming'),'warn',3,4);}
    if(Math.abs(rel)<(lf+lr)/2+.9&&c.d<k.d){const g=(k.d-.32)-(c.d+hw);if(g<2.6)st.cycGap=Math.min(st.cycGap??9,Math.max(0,g));}
    if(Math.abs(rel)<9){const p=posAt(clamp(k.s,0,totalLen),k.d);if(obbHit(playerOBB(),mkOBB(p.x,p.z,p.h,.9,.32))){if(guide.quiet){st.vHit=1;return true;}c.hitVn=Math.max(c.hitVn,c.speed*.5);c.hitKind='deer';c.hitX=p.x;c.hitZ=p.z;c.hitY=c.y+.8;pendFail('撞到自行車',visLvFail('cyc'));return true;}}
    if(rel<-60||k.s>E.CYC_END&&rel>60){k.ph='gone';k.hide=1;k.s=1e5;}}}}
 // 3 停車場：從巴士後面走出來、過馬路去看風景的人
 {const p=npc.pasw;if(p){if(p.ph==='wait'&&front>E.PED-36&&c.s<E.PED+2)p.ph='walk';
  if(p.ph==='walk'){const ahead=p.d-(c.d+hw),near=front>p.s-.7&&rear<p.s+.7&&ahead>0&&ahead<1.2,k=npc.asbk,bk=k&&k.ph==='ride'&&k.kv>.5&&p.d>4.1&&p.d<4.5&&p.s-k.s>-1.6&&p.s-k.s<17;const v=near||bk?0:1.25;p.v=-v;p.d-=v*dt;   // 車已經擋在前面、自行車快到了：等它過（自行車被車擋住停下來時不等，不然人、車、自行車互等）
    if(!st.pedSaid&&p.d<9.6){st.pedSaid=1;coach(as19T('巴士後面有人走出來：停下來讓他先過','Someone is stepping out from behind the bus: stop and let them cross'),'danger',2.6,5);}
    if(p.d<=-4.15){p.d=-4.15;p.v=0;p.ph='done';}}
  const on=p.ph==='walk'&&p.d<c.d+hw+2.2&&p.d>c.d-hw-.6;if(on&&front>p.s-1.2&&rear<p.s+.5&&c.speed>.6&&!st.bpNow){st.bpNow=1;st.pedViol=(st.pedViol||0)+1;coach(as19T('前面有人：要停下來讓他先過！','Someone is crossing: stop and let them go first!'),'danger',2,5);}if(!on)st.bpNow=0;
  if(!st.pedAt&&front>p.s)st.pedAt=p.ph==='done'||p.d<c.d-hw-.6?'first':p.d>c.d+hw?'later':'on';   // 車頭到他面前那一刻：他先過了、還沒走出來、正在路上
  if(c.s>E.BUS-14&&c.s<E.PED+3)st.lotV=Math.max(st.lotV||0,kmh);}}
 // 入彎速度
 if(!st.ce)st.ce=[];asCurves().forEach((q,i)=>{if(st.ce[i]==null&&front>=q){st.ce[i]=kmh;st.curveMax=Math.max(st.curveMax||0,kmh);}});
 return false;}
let AS_CV=null;function asCurves(){if(AS_CV)return AS_CV;AS_CV=[];let s=0;for(const g of AS_SEG){if(g.r&&Math.abs(g.r)<=125&&s>=AS_P.C&&s<AS_P.D)AS_CV.push(s);s+=g.len;}return AS_CV;}
/* ---------- 教練（示範）：接在日光那套方向盤後面 ---------- */
function asCoach(r,lv){const c=sim,st=lv._st||{},npc=nkNpcMap(st),[lf,lr]=carCorners(),front=c.s+lf;if(/^車尾滑出/.test(guide.say||''))return r;let ln=null,cap=1e9,say=null;const aB=1.8,at=(D,v,w)=>{const a=Math.sqrt(v*v+2*aB*Math.max(D,0));if(a<cap){cap=a;say=w;}};
 const o=npc.asx1;if(o&&o.ph==='go'){const rel=o.s-c.s;if(rel>-7&&rel<110){ln=2.02;at(rel-50,26/KMH,as19T('對向的車切進來：靠左、放慢','Oncoming car cutting in: keep left, slow down'));}}
 const k=npc.asbk;if(k&&k.ph==='ride'){const rel=k.s-c.s;if(rel>-8&&rel<62&&c.s>AS_FOG[1]+6){if(!st._cyPass&&rel<30&&c.s<AS_P.F-70&&!asOnc(c,125))st._cyPass=1;
   if(st._cyPass){ln=.22;at(rel-9,32/KMH,as19T('超越自行車：往右一點，留 1 公尺以上','Passing the cyclist: move right and leave at least 1 m'));}/* 近於 10 公尺就比它慢一點：下坡時不會越跟越近 */else at(rel-10,Math.max(0,Math.min(4.2,k.kv??4.2)+Math.min(0,(rel-10)*.4)),as19T('對向有車：先跟在自行車後面','Something is coming: stay behind the cyclist'));}else st._cyPass=0;}
 const p=npc.pasw;if(p&&c.s<p.s&&front>p.s-40&&(p.ph==='wait'||p.ph==='walk'&&p.d>c.d-1.9))at(p.s-3.6-front,p.ph==='wait'?9/KMH:0,as19T('巴士後面有人走出來：停下來等他過','Someone stepping out from behind the bus: stop and wait'));
 if(ln!=null&&c.s<lv.slot.s-55){const look=Math.min(3.5+Math.max(c.u,0)*.45,11),a=posAt(Math.min(c.s+look,totalLen-1),ln),ang=wrapA(Math.atan2(a.x-c.x,a.z-c.z)-c.psi),kp=nkCurvAvg(c.s+1,2+Math.max(c.u,0)*.6),kl=kp/Math.max(.3,1-ln*kp),ff=Math.atan(VEH.L*kl)/.6;r.steer=clamp(ff+ang*1.5+(c.speed>4?c.beta*2:0),-1,1);}
 if(cap<1e8){const e=c.speed-cap;if(e>.25){r.thr=0;r.brk=Math.max(r.brk,clamp(e*.32,.08,.8));if(!guide.quiet)guide.say=say;}else if(e>-.3)r.thr=Math.min(r.thr,.05);if(cap<.4&&c.speed<.6){r.thr=0;r.brk=Math.max(r.brk,.28);if(!guide.quiet)guide.say=say;}}
 return r;}
{const _c=nkCoach;nkCoach=function(r,lv){const o=_c(r,lv);if(!asIs(lv))return o;try{return asCoach(o,lv);}catch(e){asLog(e,'coach');return o;}};}
/* ---------- 評分（w＝沒拿 A 時「想拿 A：」要講的那一句；只講這次真的扣分的） ---------- */
function ASE_curve(st){if(st.curveMax==null)return null;const m=st.curveMax,a=m<=42;return{line:a?as19T('上坡彎道都在彎前先放慢，很好（A：入彎 40 以下）。','You slowed down before each uphill bend. Good (A: enter at 40 or less).'):as19T('入彎太快了：彎前的直線就先放慢，彎裡不踩煞車（A：入彎 40 以下）。','Too fast into the bends: slow down on the straight, not in the bend (A: enter at 40 or less).'),stat:[as19T('入彎最高時速','Top speed into bends'),m.toFixed(0)],a,b:m<=50,w:['上坡入彎 40 以下','40 or less into the uphill bends']};}   // 速限就是 40：照速限開要算過，多 2 是誤差
function ASE_cut(st){if(st.cutV==null)return null;const m=st.cutV,o=(st.cutOver||0)>.15;return{line:o?as19T('會車時你壓到中線了：山路彎道對向的車常常切進來，要靠左走。','You were over the center line when you met the oncoming car. Cars often cut mountain bends, so keep left.'):m<=32?as19T('對向的車切進來時，有靠左放慢，很好（A：32 以下）。','You kept left and slowed down for the car cutting in. Good (A: 32 or less).'):as19T('對向的車切進來時太快了：看到它就先靠左、放到 32 以下。','Too fast when the oncoming car cut in: keep left and drop to 32 or less as soon as you see it.'),stat:[as19T('彎道會車時速','Speed meeting it in the bend'),m.toFixed(0)],a:!o&&m<=32,b:m<=42,w:o?['對向的車切進來時靠左，不壓中線','keep left of the center line when the oncoming car cuts in']:['對向的車切進來時 32 以下','32 or less when the oncoming car cuts in']};}
function ASE_fog(st){if(st.fogMax==null)return null;const m=st.fogMax;return{line:m<=35?as19T('霧裡有放慢，很好（A：35 以下）。','You slowed down in the fog. Good (A: 35 or less).'):as19T('霧裡太快了：只看得到前車的尾燈時，放到 30 左右，看中線和護欄走（A：35 以下）。','Too fast in the fog: when tail lights are all you can see, drop to about 30 and follow the center line and guardrail (A: 35 or less).'),stat:[as19T('霧中最高時速','Top speed in fog'),m.toFixed(0)],a:m<=35,b:m<=45,w:['霧裡 35 以下','35 or less in the fog']};}
function ASE_light(st){if(st.fogT==null||st.fogT<4)return null;const d=st.fogDark||0,h=st.fogHi||0,ok=d<4&&h<4;return{line:ok?as19T('霧裡有開近光燈和霧燈，很好。','You used low beams and fog lights in the fog. Good.'):d>=h?as19T('霧裡沒開燈：別的車看不到你。進霧前就按「燈」，打開近光燈和霧燈。','No lights in the fog, so nobody could see you. Tap the light button before you go in.'):as19T('霧裡用了遠光：光照在霧上只會一片白，切回近光燈和霧燈。','You used high beams in the fog. They just light it up: use low beams and fog lights.'),stat:[as19T('霧裡的燈','Lights in fog'),ok?as19T('有開 ✓','On ✓'):d>=h?as19T('沒開','Off'):as19T('遠光','High')],a:ok,b:d<12,w:['霧裡開近光燈和霧燈','low beams and fog lights on in the fog']};}
function ASE_cyc(st){if(!st.cycSeen)return null;const g=st.cycGap;if(g==null)return{line:as19T('一直跟在自行車後面，沒有硬超，很好。','You stayed behind the cyclist and didn\'t squeeze past. Good.'),stat:[as19T('超越自行車的間隔','Gap passing the cyclist'),'—'],a:true};
 return{line:g>=1?as19T('超越自行車有留 1 公尺以上，很好。','You left at least 1 m when passing the cyclist. Good.'):as19T('離自行車太近了：至少留 1 公尺；對向有車就先跟在後面。','Too close to the cyclist: leave at least 1 m, and wait behind if something is coming.'),stat:[as19T('超越自行車的間隔','Gap passing the cyclist'),g.toFixed(1)+' m'],a:g>=1,b:g>=.6,w:['超越自行車留 1 公尺','leave 1 m when passing the cyclist']};}
function ASE_ped(st){if(st.lotV==null)return null;const p=st.pedViol||0,v=st.lotV,ok=v<=20,first=st.pedAt==='first';return{line:p?as19T('有人從巴士後面走出來，你沒有停。停車場裡慢慢開，經過巴士要當作後面有人。','Someone stepped out from behind the bus and you didn\'t stop. Go slowly in car parks and assume there is someone behind every bus.')
  :ok?first?as19T('經過巴士有放慢，也讓人先過，很好。','You slowed down by the bus and let the person cross. Good.'):as19T('經過巴士有放慢，很好（A：20 以下）。','You slowed down by the bus. Good (A: 20 or less).')
  :first?as19T('有讓人先過，但經過巴士太快了：放到 20 以下。','You let the person cross, but you were too fast by the bus: 20 or less.'):as19T('經過巴士太快了：巴士後面隨時會有人走出來，放到 20 以下。','Too fast past the bus: someone may step out from behind it at any moment, so 20 or less.'),
  stat:[as19T('經過巴士的時速','Speed past the bus'),v.toFixed(0)],a:!p&&ok,b:!p,w:p?['看到有人從巴士後面走出來就停','stop when someone steps out from behind the bus']:['經過巴士 20 以下','20 or less past the bus']};}
// 結果頁「想拿 A：」：原本固定接目標的後半句 → 這一關改成這次真的扣分的那幾項（沒有就照目標）
function asWhy(lv,st){const Z=[],E=[],add=w=>{Z.push(w[0]);E.push(w[1]);};if(GRU.v.length)add(['照速限、號誌和標線開','follow the limits, signals and road markings']);for(const f of lv.evalParts){const r=f(st);if(!r||r.a!==false)continue;add(r.w||(f===FJE_slot?['停進黃色框','stop inside the yellow box']:['跟前車留 2 秒以上','stay at least 2 seconds behind the car ahead']));}
 if(!Z.length)return null;const e=E.join('; ');return as19T(Z.join('、')+'。',e[0].toUpperCase()+e.slice(1)+'.');}
{const _f=finish;finish=function(res){const lv=LEVELS[levelIdx];if(!asIs(lv)||!res||!/^[BC]$/.test(res.grade))return _f.apply(this,arguments);const g=lv.goal;try{const w=asWhy(lv,lv._st||{});if(w)lv.goal=g.replace(/。[^]*$/,'。')+w;}catch(e){asLog(e,'why');}try{return _f.apply(this,arguments);}finally{lv.goal=g;}};}
/* ---------- 失敗說明 ---------- */
const AS_FAIL={cyc:[as19T('你撞到了自行車。','You hit a cyclist.'),as19T('超越自行車至少留 1 公尺；對向有車，就先跟在後面。','Leave at least 1 m when passing. If something is coming, wait behind.')],
 ped:[as19T('你撞到了停車場裡的人。','You hit someone in the car park.'),as19T('巴士旁邊隨時會有人走出來：放到 20 以下，看到人就停。','People step out from beside buses all the time: 20 or less, and stop when you see someone.')],
 bus:[as19T('你撞上了停著的觀光巴士。','You hit a parked tour bus.'),as19T('停車場裡慢慢開，離停著的車遠一點。','Go slowly in the car park and give parked vehicles some room.')],
 car:[as19T('你撞上了別的車。','You hit another car.'),as19T('霧裡看得到前車的尾燈就好，不要跟太近；彎道裡靠左走。','In fog, just keep the tail lights in sight and don\'t get close. Keep left in bends.')],
 fence:[as19T('你撞上了牧場的圍籬。','You hit the pasture fence.'),as19T('稜線上風景很好，但眼睛要看路：想看就等停車場。撞壞圍籬要聯絡警察和租車公司。','The view is great, but watch the road and save it for the car park. If you damage a fence, call the police and the rental company.')]};
AS_FAIL.park=AS_FAIL.bus;as19T('牛奶之路・大觀峰','Milk Road & Daikanbo');as19T('熊本機場','Kumamoto Airport');as19T('撞上牧場圍籬','Hit the pasture fence');as19T('高速擦撞牧場圍籬','Scraped the pasture fence at speed');as19T('撞斷牧場圍籬衝出去','Broke through the pasture fence');
{const _f=v19Fail;v19Fail=function(k){return asIs(L)&&AS_FAIL[k]?AS_FAIL[k]:_f(k);};}
{const _f=visLvFail;visLvFail=function(k){return asIs(L)&&AS_FAIL[k]?AS_FAIL[k]:_f(k);};}
const asAtFence=c=>asIs(L)&&c&&c.crashKind==='rail'&&asFence(c.s,c.d>0?1:-1);
{const _c=crashReason;crashReason=function(c){const r=_c.apply(this,arguments);return asAtFence(c)&&/護欄/.test(r)?(c.railBreak?'撞斷牧場圍籬衝出去':c.crashScrape?'高速擦撞牧場圍籬':'撞上牧場圍籬'):r;};}
{const _f=failLines;failLines=function(k){return k==='crash'&&asAtFence(sim)?AS_FAIL.fence.slice():_f.apply(this,arguments);};}
{const _p=pendFail;pendFail=function(why,lines){if(asIs(L)&&why==='和對向大車相撞')why='和對向車相撞';return _p.call(this,why,lines);};}
/* ---------- 重播：自己的車、人、自行車也要錄；重播時照錄到的位置 ---------- */
{const _g=gameRepObjs;gameRepObjs=function(){const a=_g.apply(this,arguments);if(asIs(L)&&typeof VIS3!=='undefined')for(const k of['asl1','aso1','asx1','asbk','pasw',...Object.keys(AS_NPC)]){const o=VIS3.objs[k];if(o&&!a.includes(o))a.push(o);}return a;};}
{const _p=visLvPose;visLvPose=function(){if(GR.on&&asIs(L))return;return _p.apply(this,arguments);};}
/* ---------- 說明頁：固定白天、輪胎、出發前查火山 ---------- */
{const _b=gameBriefExtras;gameBriefExtras=function(lv){const r=_b(lv);const td=$('gmTod');if(td&&asIs(lv)){{const n=$('brNote');if(n)n.textContent=as19T('早上：陽光強、路面乾燥；山上會突然起霧。','Morning: strong sun and dry roads, with sudden fog higher up.');}td.hidden=false;td.innerHTML='<h2>'+as19T('出發前先查','Check before you go')+'</h2><p class="fine" style="margin-top:4px">'+as19T('火山：到氣象廳網站看阿蘇山的「噴火警戒等級」（噴火警戒レベル）。等級變高時，先確認火口附近能不能去。','Volcano: look up the Volcanic Alert Level for Mt. Aso (噴火警戒レベル) on the Japan Meteorological Agency site. If it has been raised, check whether the crater area is open.')+'</p><p class="fine">'+as19T('封路：2～3 月的週末有野燒，牛奶之路會封閉幾個小時；冬天會結冰積雪，要用雪胎。','Closures: on some weekends in February and March the grass is burned and the Milk Road closes for a few hours. In winter it freezes and snows, so you need snow tires.')+'</p><p class="fine">'+as19T('這一關固定是初夏的早上。','This route is always an early-summer morning.')+'</p>';}return r;};}
{const _b=v19BriefExtra;v19BriefExtra=function(lv){const r=_b(lv);try{if(asIs(lv)){const p=document.querySelector('#v19Opt p.fine');if(p)p.textContent=as19T('初夏用夏季胎就可以。冬天去阿蘇要換雪胎：山上會結冰、積雪。','Summer tires are fine in early summer. For Aso in winter you need snow tires: the hills freeze and get snow.');}}catch(e){}return r;};}
{const _c=hqCkCluster;hqCkCluster=function(g,w,h,o){if(asIs(L)&&o&&o.temp)o.temp='外気 '+Math.round(lerp(23,17,asSS(AS_P.C,AS_P.E,sim.s)))+'°C';return _c.apply(this,arguments);};}   // 儀表的外氣溫度：山上比較涼
/* ---------- 導航：日文語音（[1.7-FORK] 那一套：提示音＋日文＋字幕）、地圖、路名 ---------- */
const AS_VOICE=[[486,'この先、<em>信号</em>を<em>直進</em>です。',as19T('前面的紅綠燈直走。','Go straight at the lights ahead.'),['直進（ちょくしん）']],
 [742,'この先、<em>急カーブ</em>が続きます。',as19T('前面有連續急彎。','Sharp bends ahead.'),['急カーブ']],
 [2590,'まもなく、<em>目的地</em>周辺です。<em>左側</em>です。',as19T('快到目的地了，在左邊。','You are almost there. It is on the left.'),['目的地','左側（ひだりがわ）']]];
function asVoice(st,front){if(guide.quiet||guide.demo||typeof fkSayJa!=='function')return;AS_VOICE.forEach((q,i)=>{const k='jv'+i;if(st[k]||front<q[0])return;st[k]=1;if(front>q[0]+40)return;const est=fkSayJa(q[1].replace(/<[^>]+>/g,''));fkSub({jp:q[1],zh:q[2],kw:q[3],sec:Math.max(5,est+2)});});}
{const _t=nkTick;nkTick=function(lv,st,c,dt){const r=_t(lv,st,c,dt);if(asIs(lv))try{asVoice(st,c.s+carCorners()[0]);}catch(e){asLog(e,'voice');}return r;};}
// 導航地圖的地景：草原段 lv.land 回 'coast'（給街景系統跳過用），導航會畫成海 → 建導航時改回草地
{const _b=n1Build0;n1Build0=function(lv,C){if(!asIs(lv))return _b(lv,C);const l=lv.land;lv.land=(s,d)=>l(s,d)==='urban'?'urban':'grass';try{return _b(lv,C);}finally{lv.land=l;}};}
N1NAV_DB[AS_KEY]={dest:['大観峰 駐車場','Daikanbo parking'],roads:[[0,AS_X,'gen',['熊本空港 周辺','Near Kumamoto Airport']],[AS_X,1e5,'gen',['ミルクロード','Milk Road']]],
 pts:[{s:AS_X,at:['国道57号 交差点','Route 57 junction'],to:['ミルクロード・大観峰','Milk Road / Daikanbo']}],fac:[{s:AS_X,n:['国道57号','Route 57']},{s:AS_LOT[0],n:['大観峰','Daikanbo']}]};
// 地圖：跟由布院・別府同一個「九州」圖釘（跟新千歲→二世谷併在北海道一樣）。自己一個圖釘試過 60 多個位置，英文橫拿一定會有地名疊在一起
{const r=U13_REG.find(r=>r.k==='kyu');if(r){r.keys.push(AS_KEY);r.n=as19T('九州','Kyushu');r.ssn='';}}
U13_ROUTE.push([AS_KEY,[[130.86,32.84],[130.95,32.9],[131.06,32.99]]]);
/* ===== [1.9-ASO] end ===== */
