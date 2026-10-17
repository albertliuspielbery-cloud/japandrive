/* ===== [GAME] v24：季節版路線、五條新路線、租車流程（5 章）、三款新車（EV、露營車、高頂輕自動車）、側風 =====
   對外資料介面：
     window.__v24routes   路線資料（給 UI）：[{key,name,region,km,seasons,season,points:[{s,txt}],isNew}]，set(key,season) 切換單條路線的季節
     window.__v24story    租車流程的狀態機：chapters、start(id)、state()、act(type,payload)、result(id)、badges()
     window.__v24cars     新車規格（給視覺）：{ev:{len,wid,height,wheelbase,mass,...},camper:{...},tallkei:{...}}，ev.state()＝電量／續航
     window.__v24wind     目前側風：{v(m/s), gust, dir(+1 從右吹向左), k(此車的敏感度)}
   全部在本區塊裡，包裝既有函式；路線沿用 v19 路線建造器（v19Lv）。 ===== */
const G24={wind:{v:0,gust:0,dir:1,k:1,lat:0},said:{},ev:null,st:null};
function g24Say(k,txt,kind,hold,pri){if(guide.demo&&kind!=='danger')return;if(guide.quiet||G24.said[k])return;G24.said[k]=1;coach(txt,kind||'warn',hold||3.2,pri||4);}

/* ---------- 4. 三款新車：EV、露營車、高頂輕自動車（物理參數不同；外觀先用既有車型縮放，視覺端可依 __v24cars 換模型） ---------- */
const G24_CARS={
 ev:     {n:'電動車（EV）',seats:5,lay:'ff',d:'FF／雙馬達 4WD',m:1760,Iz:2700,a:1.25,b:1.45,h:.52,Fmax:6200,P:150000,grp:[2,5],base:'aqua',len:4.36,wid:1.83,height:1.58,wheelbase:2.70,
  note:'電動車：起步扭力很大（雪地要輕踩）、放開油門會強力回充減速（單踏板），冬天電池冷續航會少 3～4 成。'},
 camper: {n:'露營車（キャンピングカー）',seats:6,lay:'fr',d:'FR／4WD',m:3200,Iz:7600,a:1.55,b:1.75,h:1.12,Fmax:6800,P:110000,grp:[5,8],base:'hiace',len:5.38,wid:2.0,height:3.05,wheelbase:3.30,brakeK:6.3,windK:1.45,
  note:'露營車：車高 3 公尺、重 3 噸、重心高：煞車距離長、彎道要很慢，橋上和空曠處側風會讓車身晃；注意隧道和停車場的限高。'},
 tallkei:{n:'高頂輕自動車',seats:4,lay:'ff',d:'FF／4WD',m:880,Iz:1250,a:1.18,b:1.32,h:.80,Fmax:2700,P:38000,grp:[2],base:'kei',len:3.39,wid:1.475,height:1.96,wheelbase:2.52,windK:1.4,
  note:'高頂輕自動車：窄、高、很輕：側風一吹就偏，上坡馬力不夠（要提早加速、別在坡上超車）。'}};
for(const k in G24_CARS){const C=G24_CARS[k];GCARS[k]=C;CARS[k]={m:C.m,Iz:C.Iz,a:C.a,b:C.b,h:C.h,Fmax:C.Fmax,P:C.P};CAR_DESC[k]=C.n+'：'+C.note;TMASS[k]=C.m;}
GCAR_ORDER.push('tallkei','ev','camper');
try{const s0=JSON.parse(localStorage.getItem('snowdojo.settings')||'null');if(s0&&G24_CARS[s0.car]){settings.car=s0.car;applyCar(settings.car);}}catch(e){}
{const _ap=applyCar;applyCar=function(type){_ap(type);const C=G24_CARS[VEH.type];if(C&&C.brakeK)VEH.brakeF=C.m*C.brakeK;VEH.windK=(C&&C.windK)||1;VEH.ev=VEH.type==='ev';};}
applyCar(settings.car);
// 外觀：沿用相近車型的模型，車身依規格縮放（輪子大小不變、位置跟著軸距移動）
{const _mk=makeCar;makeCar=function(color,parked,type){const C=G24_CARS[type];if(!C)return _mk.apply(this,arguments);
  const V=window.__v24vis;if(V&&V.makeCar){try{const o=V.makeCar(type,color,parked);if(o){o.userData.type=type;return o;}}catch(e){__elog(e,'v24vis makeCar');}}
  const g=_mk(color,parked,C.base),B=CAR_SPECS[C.base];const bl=B.ZF-B.ZR,sx=C.wid/B.wid,sy=C.height/B.ht,sz=C.len/bl,wb=Math.abs(B.axF-B.axR),swb=C.wheelbase/wb;
  const wheels=new Set(g.userData.wheels||[]);for(const ch of g.children){if(wheels.has(ch)){ch.position.x*=sx;ch.position.z*=swb;continue;}if(ch.isSprite){ch.position.x*=sx;ch.position.y*=sy;ch.position.z*=sz;continue;}ch.scale.multiply(new THREE.Vector3(sx,sy,sz));ch.position.set(ch.position.x*sx,ch.position.y*sy,ch.position.z*sz);}
  delete g.userData.dims;g.userData.type=type;g.userData.v24scaled=true;return g;};}
window.__v24cars=Object.assign({},...Object.keys(G24_CARS).map(k=>{const C=G24_CARS[k];return{[k]:{key:k,name:C.n,len:C.len,wid:C.wid,height:C.height,wheelbase:C.wheelbase,mass:C.m,cgH:C.h,seats:C.seats,drive:C.d,base:C.base,note:C.note}};}));

// EV：放開油門回充（單踏板，停住時輕輕握住）、電量與續航（冬天少 3～4 成）
const G24EV={soc:0.9,kwh:62,useWh:0,regenWh:0,cold:false,warn:null,last:null,drive:0,inRegen:false,scale:1};
function g24EvState(){const per=G24EV.drive>50?Math.max(110,(G24EV.useWh-G24EV.regenWh)/(G24EV.drive/1000)):(G24EV.cold?230:160);const rem=G24EV.soc*G24EV.kwh*1000;
 return{soc:+G24EV.soc.toFixed(3),pct:Math.round(G24EV.soc*100),rangeKm:Math.round(rem/per/G24EV.scale),cold:G24EV.cold,regen:G24EV.inRegen,whPerKm:Math.round(per),warn:G24EV.warn};}
window.__v24cars.ev.state=g24EvState;
function g24EvWarn(w){if(G24EV.warn===w)return;G24EV.warn=w;try{window.dispatchEvent(new CustomEvent('v24ev',{detail:g24EvState()}));}catch(e){}}
{const _ps=physStep;physStep=function(dt,inp){const c=sim;let ip=inp;
  if(VEH.ev&&c.gear!=='R'&&!c.hold&&inp){const u=c.u;G24EV.inRegen=false;
   if(inp.thr<0.05){const sp=Math.max(0,u);let rb=0;if(sp>2)rb=0.17*clamp(sp/6,0.4,1);else if(sp>0.25)rb=0.22;else rb=0.24;if(c.snow)rb*=0.55;   // 雪地模式：回充變弱
    if(rb>inp.brk){ip=Object.assign({},inp,{brk:rb,analog:true});G24EV.inRegen=sp>0.5;}}}
  const r=_ps(dt,ip);
  if(VEH.ev&&!guide.quiet){const P=Math.max(0,(c.engF||0)*c.u);const aux=G24EV.cold?2600:500;G24EV.useWh+=(P/0.9+aux)*dt/3600*G24EV.scale;if(G24EV.inRegen)G24EV.regenWh+=0.6*VEH.m*1.6*Math.max(0,c.u)*dt/3600*G24EV.scale;
   G24EV.drive+=Math.max(0,c.u)*dt;G24EV.soc=clamp(G24EV.soc-((P/0.9+aux)*dt/3600*G24EV.scale-(G24EV.inRegen?0.6*VEH.m*1.6*Math.max(0,c.u)*dt/3600*G24EV.scale:0))/(G24EV.kwh*1000),0,1);}
  // 側風：側向力＝½ρ·Cy·側面積·風速²，依車的敏感度；推車身側向速度、也給一點偏航
  const W=G24.wind;if(W.v>0.5&&c.speed>0.5){const C=G24_CARS[VEH.type],len=C?C.len:(car&&car.userData.dims?car.userData.dims.len:4.3),ht=C?C.height:(car&&car.userData.dims?car.userData.dims.height:1.6);
   const F=0.5*1.2*1.1*len*ht*W.v*W.v*W.dir*(VEH.windK||1),aL=F/VEH.m;const rel=wrapA(c.psi-c.roadH);const lat=aL*Math.cos(rel);c.v+=lat*dt;c.r+=F*0.32/VEH.Iz*dt*0.6;W.lat=lat;}
  else W.lat=0;
  return r;};}

/* ---------- 側風區（橋上、空曠處）：每格依車子位置算風速與陣風 ---------- */
function g24WindAt(lv,s){let v=0,dir=1;for(const w of lv&&lv.wind24||[]){if(s<w.s0-20||s>w.s1+20)continue;const k=clamp((s-w.s0+20)/40,0,1)*clamp((w.s1+20-s)/40,0,1);if(w.v*k>v){v=w.v*k;dir=w.dir||1;}}return{v,dir};}
function g24WindTick(dt){const W=G24.wind;if(!L||state!=='run'){W.v=0;return;}const z=g24WindAt(L,sim.s);if(z.v<=0){W.v=0;W.gust=0;return;}
 const t=stats.t;W.t=(W.t||0)+dt;if(W.gustT==null||W.t>W.gustT){W.gustT=W.t+5+((Math.sin(W.t*12.9898)*43758.5453)%1+1)%1*4;W.gEnd=W.t+1.6;}
 const g=W.t<W.gEnd?1.6:1;W.gust=g;W.v=z.v*(0.75+0.25*Math.sin(t*0.8))*g;W.dir=z.dir;W.k=VEH.windK||1;}
window.__v24wind=G24.wind;
const SURF_V24={leaf:{n:'濕落葉',s:0.40,su:0.36,rr:0.015,c:[0.30,0.24,0.16],mark:true},rail:{n:'電車軌道',s:0.34,su:0.40,rr:0.012,c:[0.36,0.36,0.38],mark:true}};
Object.assign(SURF,SURF_V24);
V19_PROF.sea={D:[3.85,4.0,5,8,14,24,40,60,80,100,130,160],H:[-1,-7,-8,-8,-8,-8,-8,-8,-8,-8,-8,-8]};
{const _c=v19Col;v19Col=function(kind,c,sea,n,hRel){if(kind==='sea')return c===0?V19_COL.curb||[.6,.6,.6]:[.12,.3,.32];return _c.apply(this,arguments);};}

// 樹種組合：新地區＋季節（夏秋的路線樹上沒有雪）
{const M=VIS4_MIX,cp=(o,snow)=>Object.assign({},o,{snow});Object.assign(M,{biei_s:cp(M.biei,0),gifu_s:cp(M.gifu,0),kz_s:cp(M.kz,0),fuji:cp(M.gifu,0),fuji_w:cp(M.gifu,.55),hakone:cp(M.kyushu,0),aso:cp(M.biei,0),hakodate:cp(M.sap,.58),hakodate_s:cp(M.sap,0)});}
{const _r=visTreeRegion;visTreeRegion=function(lv){let r=_r.apply(this,arguments);try{if(lv&&lv.key==='hakodate')r='hakodate';if(lv&&lv.key==='aso')r='aso';if(lv&&v19Sea(lv)){if(VIS4_MIX[r+'_s'])r=r+'_s';}else if(lv&&VIS4_MIX[r+'_w'])r=r+'_w';if(!VIS4_MIX[r])r=v19Sea(lv)?'kyushu':'sap';}catch(e){}return r;};}
/* ---------- 2. 五條新路線（v19 路線建造器）：富士五湖、箱根・伊豆、阿蘇・黑川、宮古島、函館 ---------- */
function g24SegLen(segs){return segs.reduce((a,g)=>a+Math.round(g.len),0);}
function g24Routes(){const R=[];
 // 1) 富士五湖・河口湖：湖畔道路、看得到富士山、週末塞車、冬天背陰處結冰
 R.push(v19Lv({key:'fuji',name:'河口湖 IC → 富士五湖・河口湖',tag:'路線 · 山梨',cardN:'F',region:'fuji',season:'autumn',tod:'day',weather:'clear',v24:true,
  seasons24:['autumn','spring','summer','winter'],
  short:'河口湖 IC 下來的小鎮路口、湖畔道路（正前方是富士山）、週末湖邊停車場前的塞車、背陰的林道（冬天結冰）、觀光客過馬路。',
  segs:[{len:300},{len:150,r:-400},{len:250},{len:200,r:500},{len:400},{len:220,r:-350},{len:300},{len:180,r:420},{len:450},{len:200,r:-300},{len:350},{len:150,r:450},{len:350}],
  surf:ranges([],'dry'),grade:s=>(s>=2350&&s<2700)?0.03:(s>=2700&&s<2950)?-0.035:0,shade:[[2350,2500],[2800,2950]],
  startS:8,finishS:3380,parkS:3360,urban:[[0,480],[3150,3420]],CW:2700,lot:[3330,3400,8,34],
  sea:{s0:600,y:-1.8,near:s=>s<700?lerp(200,24,CM.ss(600,700,s)):s>2250?lerp(24,300,CM.ss(2250,2350,s)):24},
  land:(s,side)=>s<480||s>=3150?'urban':side>0&&s>600&&s<2300?'coast':s>2350&&s<2950?(side>0?'cut':'fill'):(side>0?'grass':'field'),
  v19v:s=>s<480?36:s<2350?46:s<3150?40:28,fujiView:[500,2400],
  signs:[{s:1050,sym:'slow',plate:'渋滞注意',say:'前方湖畔停車場前常塞車：提早減速、車距拉開，不要突然換車道'},{s:2280,sym:'slip',plate:'凍結注意',say:'前方林道背陰處：冬天常結冰'},{s:2600,sym:'xwalk',plate:'横断歩道',say:'前方斑馬線，觀光客多'}],
  zones:[{s:0,name:'河口湖 IC → 小鎮',say:'下交流道進小鎮：靠左行駛，速限 40；路口和行人都要注意'},{s:500,name:'湖畔道路（富士山正前方）',say:'湖畔道路：富士山就在正前方，開車時別一直看風景；路邊常有臨停拍照的車'},
   {s:1100,name:'週末塞車（湖畔停車場前）',say:'假日湖邊停車場前大排長龍：跟著車流走走停停，車距至少一台車長，不要硬切車道'},{s:2350,name:'背陰的林道',say:'林道背陰處：冬天這裡會結冰，進樹蔭前就減速'},
   {s:2650,name:'大石公園',say:'觀光區：觀光客常邊走邊拍照，斑馬線有人就停'},{s:3300,name:'抵達停車場',say:'前方左側停車場：慢慢開進去'}],
  rulesKeepLeft:true,rulesFirstS:12,rulesFirstSay:'下交流道了：靠左行駛（中央線左邊）',rules:[{k:'limit',s:20,v:40},{k:'limit',s:500,v:50},{k:'limit',s:2330,v:40},{k:'limit',s:3150,v:30}],
  ev24:[{k:'jam',s0:1150,s1:1650}],
  scene:'從河口湖 IC 下來，沿著河口湖北岸開到大石公園一帶：湖畔道路正前方就是富士山，週末湖邊停車場前常大排長龍；後段是背陰的林道（冬天會結冰），最後是觀光客多的公園和停車場。',
  tips:['湖畔道路：富士山很美，但開車時看前面；要拍照就開進停車場。','塞車時走走停停：車距至少一台車長，前車一動不要馬上衝；不要硬切車道。','冬天背陰處（樹蔭、山邊）常結冰：進陰影前就減速，不要在冰上煞車或轉彎。','觀光區斑馬線有人就停車，速限 30。'],
  goal:'安全抵達停車場、沒有違規。塞車時不追撞、車距保持得好，（冬天）冰上 ≤30，讓行人是 A。',evalParts:[]}));
 // 2) 箱根・伊豆：連續急彎、長下坡（B 檔）、對向公車
 R.push(v19Lv({key:'hakone',name:'小田原 → 箱根・蘆之湖 → 伊豆',tag:'路線 · 神奈川',cardN:'HK',region:'hakone',season:'summer',tod:'day',weather:'clear',v24:true,
  seasons24:['summer','spring','autumn'],
  short:'小田原出發，連續急彎的山路上坡、蘆之湖畔、往伊豆的長下坡（換 B 檔）、彎道裡會遇到對向的觀光巴士。',
  segs:[{len:260},{len:55,r:-42},{len:45},{len:65,r:48},{len:40},{len:55,r:-40},{len:55},{len:70,r:46},{len:45},{len:60,r:-50},{len:60},{len:62,r:42},{len:120},{len:100,r:-300},{len:300},{len:120,r:350},{len:120},
   {len:58,r:44},{len:45},{len:70,r:-48},{len:45},{len:58,r:40},{len:50},{len:68,r:-46},{len:50},{len:62,r:50},{len:50},{len:66,r:-42},{len:120},{len:120,r:300},{len:870}],
  surf:ranges([],'dry'),grade:s=>(s>=250&&s<1240)?0.07:(s>=1830&&s<3040)?-0.08:0,startS:8,parkS:3290,finishS:3310,urban:[[0,240],[3060,3360]],lot:[3270,3340,8,34],
  land:(s,side)=>s<240||s>=3060?'urban':s<1250?(side>0?'cut':'fill'):s<1800?(side>0?'coast':'grass'):(side>0?'fill':'cut'),
  sea:{s0:1300,y:-1.5,near:s=>s<1350?lerp(300,30,CM.ss(1300,1350,s)):s>1750?lerp(30,300,CM.ss(1750,1800,s)):30},
  v19v:s=>s<240?36:s<1250?36:s<1800?46:s<3060?36:28,
  signs:[{s:200,sym:'curveL',plate:'急カーブ 連続',say:'前方連續急彎上坡：彎前減速、彎裡不煞車，靠左'},{s:1820,sym:'down',plate:'下り坂 8%',say:'前方長下坡：換 B 檔，讓引擎幫你減速，煞車才不會過熱'},{s:1850,sym:'curveR',plate:'急カーブ 連続',say:'下坡連續急彎：觀光巴士常在彎裡切到中線'}],
  zones:[{s:0,name:'小田原市區',say:'從小田原出發：靠左行駛，市區速限 40'},{s:250,name:'箱根新道：連續急彎上坡',say:'連續急彎：彎前直線減速、彎裡穩定油門；大彎裡對向巴士常切到中線，靠左一點'},
   {s:1250,name:'蘆之湖畔',say:'蘆之湖：看得到湖和富士山，路邊有觀光客，放慢'},{s:1800,name:'往伊豆的長下坡',say:'長下坡＋急彎：換 B 檔，不要一路踩煞車（煞車會過熱失靈）'},{s:3060,name:'伊豆・溫泉街',say:'溫泉街：速限 30，行人多'}],
  rulesKeepLeft:true,rulesFirstS:12,rulesFirstSay:'日本靠左：山路彎道更要開在中央線左邊',rules:[{k:'limit',s:20,v:40},{k:'limit',s:1250,v:50},{k:'limit',s:1800,v:40},{k:'limit',s:3060,v:30}],
  ev24:[{k:'bus',s:700},{k:'bus',s:2350}],
  scene:'從小田原租車上箱根：連續急彎的上坡山路、蘆之湖畔，再翻過山往伊豆方向的長下坡和急彎，最後到溫泉街。彎道裡常遇到對向的觀光巴士切到中線。',
  tips:['急彎：彎前的直線就減速，彎裡穩定油門、不煞車。','長下坡：換 B 檔（低檔）讓引擎煞車，煞車只用來微調；一路踩煞車會過熱失靈（ベーパーロック）。','對向巴士在彎裡會切到中線：靠左、放慢，必要時停下來讓它過。','溫泉街行人多，速限 30。'],
  goal:'安全抵達、沒有違規。彎道不超速、下坡 B 檔 50% 以上、會車時靠左減速是 A。',evalParts:[]}));
 // 3) 阿蘇・黑川溫泉：草原牧場道路、路上的牛、突然起霧、側風
 R.push(v19Lv({key:'aso',name:'阿蘇・草千里 → 黑川溫泉',tag:'路線 · 熊本',cardN:'AS',region:'aso',season:'spring',tod:'day',weather:'clear',v24:true,fogOpt:false,
  seasons24:['spring','summer','autumn'],
  short:'阿蘇火山口旁的大草原牧場道路（路上有牛）、草原上的側風、突然起的濃霧，最後是黑川溫泉的小路與行人。',
  segs:[{len:300},{len:200,r:600},{len:400},{len:150,r:-300},{len:350},{len:200,r:400},{len:500},{len:150,r:-250},{len:300},{len:200,r:300},{len:400},{len:100,r:-150},{len:420}],
  surf:ranges([],'dry'),grade:s=>(s>=200&&s<700)?0.03:(s>=2600&&s<3000)?-0.05:0,startS:8,finishS:3500,parkS:3480,urban:[[3080,3560]],CW:3300,lot:[3450,3520,8,34],
  land:(s,side)=>s>=3080?'urban':s>2600?(side>0?'cut':'fill'):'field',
  v19v:s=>s<2600?50:s<3080?40:28,fogZones:[{s0:1700,s1:2250,d:0.05}],_fog:true,
  wind24:[{s0:500,s1:1600,v:9,dir:-1}],
  signs:[{s:1000,sym:'a23_cow',plate:'牛注意',say:'路標「牛注意」：放牧的牛會走到路上，看到就減速、停下來等'},{s:1640,sym:'slip',plate:'霧注意',say:'前方常突然起霧：開近光燈、時速 40 以下'},{s:2560,sym:'down',plate:'下り坂 5%',say:'前方下坡：換 B 檔'}],
  zones:[{s:0,name:'阿蘇・草千里（大草原）',say:'火山口旁的大草原牧場：路很空曠、側風大，雙手握好方向盤'},{s:1100,name:'放牧區：路上的牛',say:'放牧的牛會走到路上：慢慢停下來等牠走開，不要按喇叭嚇牠'},
   {s:1700,name:'突然起霧',say:'山上的霧來得很快：開近光燈（不要遠光）、時速 40 以下，看路邊的白線'},{s:2600,name:'往黑川溫泉的下坡',say:'下坡山路：換 B 檔'},{s:3080,name:'黑川溫泉',say:'溫泉街小路：浴衣的觀光客很多，速限 30，斑馬線有人就停'}],
  rulesKeepLeft:true,rulesFirstS:12,rulesFirstSay:'靠左行駛：開在中央線左邊',rules:[{k:'limit',s:20,v:50},{k:'limit',s:2600,v:40},{k:'limit',s:3080,v:30}],
  ev23x:[{k:'animal',s:1300,type:'cow'},{k:'animal',s:1500,type:'cow'}],
  scene:'熊本・阿蘇：火山口旁的草千里大草原，牧場道路上有放牧的牛；草原上側風強，山上常突然起濃霧；最後下坡到黑川溫泉的小路（穿浴衣的觀光客很多）。',
  tips:['草原上側風強：雙手握好方向盤，陣風來時微調、不要猛打。','路上有牛：慢慢停下來等牠走開；牛很重，撞到會出大事。','突然起霧：開近光燈、時速 40 以下，看路邊白線；遠光燈會反白看不清楚。','溫泉街小路：行人多，速限 30。'],
  goal:'安全抵達、沒有違規。霧中 ≤40、牛在路上時停車等、側風中不偏出車道、讓行人是 A。',evalParts:[]}));
 // 4) 宮古島：伊良部大橋（長海橋、側風）、島上道路、慢慢開的觀光客、雞和貓
 R.push(v19Lv({key:'miyako',name:'宮古空港 → 伊良部大橋 → 下地島',tag:'路線 · 沖繩離島',cardN:'MY',region:'okinawa',season:'summer',tod:'day',weather:'clear',v24:true,
  seasons24:['summer'],
  short:'宮古島的甘蔗田道路、跟在慢慢開的觀光租車後面、約 1.5 公里長的海上大橋（強側風、不能超車）、下地島的雞和貓。',
  segs:[{len:400},{len:200,r:-500},{len:300},{len:250,r:800},{len:1500,r:-6000},{len:200,r:600},{len:400},{len:150,r:-300},{len:420}],
  bridges:[[1150,2650]],surf:ranges([],'dry'),grade:s=>(s>=1150&&s<1500)?0.03:(s>=2300&&s<2650)?-0.03:0,startS:8,finishS:3760,parkS:3740,urban:[[0,300],[3450,3820]],lot:[3710,3780,8,34],
  sea:{s0:1000,y:-1.6,near:s=>s<1150?lerp(200,8,CM.ss(1050,1150,s)):s>2650?lerp(8,250,CM.ss(2650,2750,s)):8},
  land:(s,side)=>s<300||s>=3450?'urban':s>=1150&&s<2650?'sea':s>1000&&s<2800&&side>0?'coast':'field',
  v19v:s=>s<300?36:s<1150?46:s<2650?46:s<3450?46:28,seaR:[1150,2650],
  wind24:[{s0:1150,s1:2650,v:13,dir:1},{s0:2700,s1:3400,v:6,dir:1}],
  signs:[{s:1080,sym:'slip',plate:'横風注意',say:'路標「横風注意」：海上大橋側風很強，降到 40 左右、雙手握好方向盤'},{s:3150,sym:'a23_chicken',plate:'ニワトリ注意',say:'島上的雞和貓會走到路上：放慢'}],
  zones:[{s:0,name:'宮古空港 → 甘蔗田',say:'離島的道路：靠左、速限 40～50。觀光租車很多，有的開得很慢'},{s:1150,name:'伊良部大橋（海上大橋）',say:'海上大橋：側風很強、陣風會把車推偏；不能超車（黃線），降到 40 左右、雙手握好方向盤'},
   {s:2700,name:'下地島',say:'下地島：路邊常有雞和貓，放慢'},{s:3450,name:'抵達觀光停車場',say:'前方左側停車場'}],
  rulesKeepLeft:true,rulesFirstS:12,rulesFirstSay:'離島一樣靠左行駛',rules:[{k:'limit',s:20,v:40},{k:'limit',s:300,v:50},{k:'limit',s:3450,v:30}],
  ev24:[{k:'slow',s0:350,s1:1100,v:30}],ev23x:[{k:'animal',s:3150,type:'chicken'},{k:'animal',s:3330,type:'cat'}],
  scene:'宮古島：從機場經過甘蔗田，跟在慢慢開的觀光租車後面，接著是約 1.5 公里長、側風很強的海上大橋（實際的伊良部大橋約 3.5 公里，這裡壓縮），到下地島後路邊常有雞和貓。',
  tips:['跟在慢的觀光車後面：保持 3 秒車距，不要在黃線（禁止超車）的地方超車。','海上大橋側風強：時速 40 左右、雙手握好方向盤；陣風來時微調方向，不要急煞或猛打。','高的車（露營車、高頂輕自動車、廂型車）被風吹得最明顯。','島上的雞、貓會突然走到路上：放慢、看路邊。'],
  goal:'安全抵達、沒有違規。跟車 2 秒以上、不在禁止超車處超車、橋上側風中不偏出車道、不撞到動物是 A。',evalParts:[]}));
 // 5) 函館：港邊、陡坡（坡道起步）、路面電車軌道（斜向穿越、濕的時候很滑）、冬天結冰
 R.push(v19Lv({key:'hakodate',name:'函館：港區 → 八幡坂 → 電車通',tag:'路線 · 北海道',cardN:'HD',region:'biei',season:'winter',tod:'day',weather:'clear',v24:true,
  seasons24:['winter','summer'],
  short:'函館港區、坡度 10% 以上的八幡坂（坡中停車再起步）、和路面電車共用的道路（軌道斜著穿過，濕的時候很滑）、冬天的冰坡。',
  segs:[{len:350},{len:90,r:-60},{len:280},{len:120},{len:80,r:55},{len:320},{len:100,r:-70},{len:450},{len:110,r:80},{len:500},{len:200,r:-350},{len:500}],
  surf:ranges([[700,780,'snow'],[860,1170,'snow']],'wet'),grade:s=>0.11*CM.ss(440,480,s)*(1-CM.ss(700,740,s))-0.09*CM.ss(860,900,s)*(1-CM.ss(1140,1180,s)),startS:8,finishS:2980,parkS:2960,urban:[[0,3050]],cityBlocks:true,lot:[2930,3000,8,34],
  sea:{s0:0,y:-1.5,near:s=>s<380?18:lerp(18,400,CM.ss(380,440,s))},
  land:(s,side)=>side>0&&s<400?'coast':'urban',v19v:s=>s<440?36:s<1200?28:36,
  tram24:{s0:1270,s1:1720,x:1500},
  signs:[{s:400,sym:'down',plate:'上り坂 11%',say:'前方陡坡：坡中有停止線，要做坡道起步'},{s:1230,sym:'slip',plate:'路面電車',say:'前方和路面電車共用道路：軌道濕的時候很滑，不要在軌道上急煞或急轉'}],
  zones:[{s:0,name:'函館港區（倉庫群）',say:'港邊的倉庫群：觀光客多，速限 40'},{s:440,name:'八幡坂：陡坡',say:'坡度 11% 的陡坡（冬天有路面加熱，上坡路面是濕的）：坡中的停止線要停好，起步時先踩煞車、換腳到油門再放，不要往後溜'},
   {s:870,name:'下坡',say:'陡下坡：換 B 檔、慢慢下；冬天這裡是冰坡'},{s:1250,name:'電車通（路面電車）',say:'路面電車軌道：濕的時候比路面滑很多；斜著穿過軌道時放慢、不要在軌道上煞車或轉方向盤'},{s:2850,name:'抵達停車場',say:'前方左側停車場'}],
  rulesKeepLeft:true,rulesFirstS:12,rulesFirstSay:'靠左行駛',rules:[{k:'limit',s:20,v:40},{k:'stop',s:600},{k:'limit',s:1250,v:40}],
  ev24:[{k:'hill',s:600},{k:'tram',s:1500}],
  scene:'函館：從港邊的倉庫群出發，爬上坡度 11% 的八幡坂（坡中有「止まれ」要做坡道起步），下坡後進入路面電車行駛的電車通，軌道會斜著穿過車道；冬天坡道和軌道都結冰。',
  tips:['坡道起步：先踩住煞車、換腳到油門的同時放開煞車；不要往後溜（後面就是車）。','下陡坡：換 B 檔，慢慢下。','路面電車軌道濕的時候很滑：放慢，不要在軌道上急煞、急轉；斜著穿過時讓輪子和軌道的角度大一點。','冬天坡道結冰：坡底前就減速，停車時留更長的距離。'],
  goal:'安全抵達、沒有違規。坡道起步不往後溜（<0.5 m）、軌道上不急煞且時速 ≤30、（冬天）冰上 ≤30 是 A。',evalParts:[]}));
 return R;}

/* ---------- 1. 季節版：美瑛・富良野（夏）、白川鄉（秋）、輕井澤（春）＋新路線的季節；首頁季節＋每條路線的季節小標籤 ---------- */
const G24_SEAS_N={winter:'冬',spring:'春',summer:'夏',autumn:'秋'};
if(!settings.rseason||typeof settings.rseason!=='object')settings.rseason={};
function g24V19Common(){return{v19:true,visLv:'trip',route3:true,tick(L0,st,c,dt){gameRouteTick(L0,st,c,dt);return visLvTick(L0,st,c,dt);},evaluate(st){return v19Eval(this,st,this.evalParts||[]);}};}
const G24_VAR={
 biei:{seasons:['winter','summer'],other:'summer',summer:{season:'summer',tod:'day',blizz:false,arrows:false,fences:[],trucks:[],fogZones:[],shade:[],obstacle:{s:3044.5,d:LANE,trigger:0,kind:'car'},
   surf:ranges([[1900,2300,'wet']],'dry'),rainAt:s=>clamp((s-1900)/60,0,1)*clamp((2300-s)/60,0,1)*0.6,v19v:s=>s<2850?56:36,
   land:(s,side)=>s>=2860?'urban':(s>1100&&s<1500&&side>0)?'cut':'field',flowers:[[500,1100],[1500,1900]],
   short:'夏天的美瑛：花田與拼布之丘、長直線下坡、路邊突然停車拍照的觀光租車、自行車騎士，還可能遇到午後陣雨。',
   signs:[{s:680,sym:'deer',plate:'動物注意',say:'路標「動物注意」：夏天也常有エゾシカ'},{s:820,sym:'slow',plate:'駐停車注意',say:'花田旁常有觀光車突然停車拍照：放慢、車距拉開'},{s:1080,sym:'down',plate:'下り坂 6%',say:'前方長直線下坡：看得很遠容易越開越快，換 B 檔'},{s:1450,sym:'slow',plate:'自転車注意',say:'前方有自行車騎士：超越時側向距離 1.5 公尺以上，對向有車就跟在後面'}],
   zones:[{s:0,name:'旭川 → 國道 237 號',say:'夏天的北海道國道：路很直、看得很遠，速限 50～60，別越開越快'},{s:500,name:'美瑛：花田與拼布之丘',say:'花田旁常有觀光車突然停車拍照（有的停在車道上）：放慢、看前車的煞車燈'},
    {s:1150,name:'長直線下坡',say:'長直線下坡：換 B 檔，看得很遠也不要越開越快'},{s:1450,name:'自行車道路段',say:'自行車騎士很多：超越時側向距離 1.5 公尺以上，對向有車就跟在後面'},
    {s:1900,name:'午後陣雨',say:'午後陣雨：開頭燈、雨刷，時速放慢、車距 3 秒'},{s:2850,name:'富良野市區',say:'市區路口：前方有車在等紅燈，提早、輕輕地煞'},{s:3300,name:'抵達停車場',say:'前方左側停車場，慢慢開進去'}],
   scene:'夏天從旭川往美瑛・富良野：花田與拼布之丘、看得很遠的長直線下坡、自行車騎士很多的路段，花田旁常有觀光租車突然停下來拍照；午後可能有陣雨。乾燥柏油、夏季胎。',
   tips:['花田旁的前車可能突然停車拍照：車距拉開，看前車的煞車燈和方向燈。','超越自行車：側向距離至少 1.5 公尺（2026 年起是法律義務），對向有車就跟在後面慢慢等。','長直線下坡：換 B 檔，不要越開越快。','陣雨：時速放慢、車距 3 秒以上。'],
   goal:'安全抵達、沒有違規。拍照臨停車前減速不追撞、超越自行車留 1.5 m（或跟在後面）、陣雨中放慢、跟車 2 秒以上是 A。',
   ev24:[{k:'photo',s:900},{k:'cyc',s0:1450,s1:1850}],parts:['photo','cyc','rain24','bgear','close']}},
 gifu:{seasons:['winter','autumn'],other:'autumn',autumn:{season:'autumn',tod:'dawn',trucks:[],boards:[{s:300,lines:['大型車注意','白川郷'],say:'電光看板：觀光巴士多，下山路段注意對向大型車'}],
   surf:ranges([[1500,1560,'leaf'],[2300,2380,'leaf'],[2440,2500,'leaf'],[2560,2620,'leaf']],'dry'),fogZones:[{s0:2250,s1:2750,d:0.045}],_fog:true,v19v:s=>s<2200?70:s<2800?36:28,
   land:(s,side)=>s>=2950?'urban':s<2240?(side>0?'cut':'grass'):(side>0?'cut':'fill'),
   short:'秋天的白川鄉：紅葉的東海北陸道與長隧道、早上山區的霧、山路背陰處濕滑的落葉、觀光巴士多的合掌造聚落。',
   signs:[{s:700,sym:'slip',plate:'トンネル',say:'前方長隧道：開頭燈，出口光線會突然變亮'},{s:2230,sym:'down',plate:'下り坂 5%',say:'路標：前方下坡，先換 B 檔'},{s:2280,sym:'slip',plate:'落葉注意',say:'背陰處落葉濕滑：彎前就減速，彎裡不煞車'},{s:3000,sym:'xwalk',plate:'横断歩道',say:'觀光客多，斑馬線有人就停'}],
   zones:[{s:0,name:'東海北陸道（秋）',say:'秋天的東海北陸道：山上一片紅葉，看風景的同時保持車距'},{s:760,name:'長隧道',say:'進長隧道：開頭燈、不變換車道；出口光線會突然變亮'},{s:1500,name:'隧道出口',say:'出隧道：眼睛要適應亮光，出口背陰處有落葉，不要急煞'},
    {s:2050,name:'白川郷 IC',say:'下交流道：ETC 柵欄 20 以下'},{s:2250,name:'早上的山區霧＋落葉',say:'早上山區起霧、背陰處落葉濕滑：開近光燈、時速 40 以下，彎裡不煞車；對向觀光巴士常切到中線'},{s:2800,name:'合掌造聚落',say:'觀光巴士和觀光客很多：斑馬線有人就停，停著的巴士旁邊可能有人走出來'}],
   scene:'秋天從名古屋往白川鄉：紅葉的東海北陸道與長隧道（出口突然變亮），早上山路常起霧，背陰處濕滑的落葉很像薄冰；最後是觀光巴士和觀光客很多的合掌造聚落。乾燥柏油、夏季胎。',
   tips:['隧道出口：光線突然變亮，出口前就放慢。','濕落葉很滑（像薄冰）：背陰處、彎道前就減速，彎裡不煞車。','早上山區起霧：近光燈、時速 40 以下。','觀光巴士：山路上常切到中線，靠左、放慢；停著的巴士旁邊可能有人走出來。'],
   goal:'安全抵達觀光停車場、沒有違規。出隧道不急、落葉上不超速、霧中 ≤40、下坡 B 檔、讓行人和會車時靠左是 A。',
   ev24:[{k:'bus',s:2560}],parts:['tun24','etc','leaf','fog','bgear','ped','bus','close']}},
 karuizawa:{seasons:['winter','spring'],other:'spring',spring:{season:'spring',tod:'day',trucks:[],shade:[],obstacle:{s:2914.5,d:LANE,trigger:0,kind:'car'},boards:[{s:150,lines:['関越道','100 km/h'],say:'高速公路速限 100：走左側車道，車距 2 秒以上（下雨 3 秒）'}],
   surf:ranges([[250,700,'wet'],[1400,1800,'wet']],'dry'),rainAt:s=>(s>=200&&s<750||s>=1350&&s<1850)?0.45:0,v19v:s=>s<2330?80:s<2860?40:36,
   land:(s,side)=>s>=2860?'urban':s<2330?(side>0?'grass':'field'):(side>0?'cut':'fill'),sakura:[[2400,3300]],
   short:'春天的輕井澤：關越道／上信越道的毛毛雨、碓氷的上坡彎道、櫻花季的輕井澤市區，假日高爾夫球場和別墅區的車流（前車突然減速轉彎）。',
   signs:[{s:1300,sym:'curveL',plate:'急カーブ',say:'前方長上坡、連續彎道'},{s:2200,sym:'curveR',plate:'碓氷軽井沢 IC',say:'前方下交流道，匝道右彎先減速'},{s:2560,sym:'slow',plate:'ゴルフ場入口',say:'前方高爾夫球場入口：前車可能突然減速左轉'}],
   zones:[{s:0,name:'關越道／上信越道（春雨）',say:'春天的高速公路：毛毛雨、路面濕，車距 3 秒以上'},{s:1400,name:'碓氷：上坡彎道',say:'長上坡＋連續彎：彎前直線減速'},{s:2360,name:'輕井澤：櫻花與別墅區',say:'櫻花季的輕井澤：假日車多，高爾夫球場和別墅區入口前車常突然減速轉彎，車距拉開'},
    {s:3250,name:'抵達停車場',say:'前方左側停車場：慢慢開進去'}],
   scene:'春天從成田開到輕井澤：高速公路上的毛毛雨、碓氷的上坡彎道，下交流道後是櫻花盛開的輕井澤市區與別墅區；假日高爾夫球場、別墅區的車多，前車常突然減速轉進去。乾燥或濕的柏油、夏季胎。',
   tips:['春雨：路面濕，車距 3 秒以上、時速放慢。','假日的別墅區、高爾夫球場入口：前車會突然減速轉彎，看方向燈、車距拉開。','櫻花很美，但開車時看前面；要拍照就停進停車場。','市區路口：前方有車在等紅燈，提早、輕輕地煞。'],
   goal:'安全抵達停車場、沒有違規。雨中放慢、前車減速轉彎時不追撞、跟車 2 秒以上是 A。',
   ev24:[{k:'turnin',s:2600}],parts:['rain24','turnin','close']}}};
// 新路線的季節差異
const G24_NEWVAR={
 fuji:{winter:{season:'winter',surf:ranges([[2350,2500,'ice'],[2800,2950,'ice'],[0,2350,'wet']],'wet'),tod:'day',parts:['jam','ice','ped','close'],short:'冬天的河口湖：湖畔道路、週末塞車、背陰的林道結冰（黑冰）。'},
  other:{parts:['jam','ped','close']}},
 hakone:{autumn:{season:'autumn',surf:ranges([[400,520,'leaf'],[2100,2250,'leaf'],[2600,2700,'leaf']],'dry'),parts:['curve24','bgear','bus','leaf','close']},other:{parts:['curve24','bgear','bus','close']}},
 aso:{other:{parts:['fog','cattle','wind','ped','close']}},
 miyako:{other:{parts:['slow','wind','animals','close']}},
 hakodate:{summer:{season:'summer',surf:ranges([[1270,1720,'wet']],'dry'),rainAt:s=>s>=1250&&s<1750?0.5:0,parts:['hill','tram','rain24','close']},other:{parts:['hill','tram','ice','close']}}};
function g24SeasonsOf(lv){const V=G24_VAR[lv.key];if(V)return V.seasons;if(lv.seasons24)return lv.seasons24;return[lv._v24base?lv._v24base.season||'winter':lv.season||'winter'];}
function g24SeasonFor(lv){const S=g24SeasonsOf(lv),o=settings.rseason&&settings.rseason[lv.key];if(o&&S.includes(o))return o;
 if(settings.season==='winter')return S.includes('winter')?'winter':S[0];if(settings.season==='other'){const V=G24_VAR[lv.key];if(V)return V.other;return S.find(x=>x!=='winter')||S[0];}
 const V=G24_VAR[lv.key];return V?'winter':S[0];}
function g24ApplySeason(lv){if(!lv||!(G24_VAR[lv.key]||lv.v24))return false;const want=g24SeasonFor(lv);if(lv._v24season===want)return false;
 if(!lv._v24base){lv._v24base={};lv._v24keys=new Set();}
 const B=lv._v24base,restore=()=>{for(const k of lv._v24keys){if(k in B)lv[k]=B[k];else delete lv[k];}};restore();
 let O=null;const V=G24_VAR[lv.key];
 if(V){if(want!=='winter'){O=Object.assign({},V[want]);if(lv.key==='karuizawa')Object.assign(O,g24V19Common());}}
 else{const N=G24_NEWVAR[lv.key]||{};O=Object.assign({},N[want]||N.other||{});if(!N[want]&&N.other)O.season=want;}
 if(O){const parts=O.parts;delete O.parts;if(parts)O.evalParts=parts.map(p=>G24_PARTS[p]||V19E[p]).filter(Boolean);
  for(const k of Object.keys(O)){if(!lv._v24keys.has(k)){lv._v24keys.add(k);if(k in lv)B[k]=lv[k];}lv[k]=O[k];}
  if(O.short)lv.lede=O.short;if(O.scene&&lv.v19)lv.scene=O.scene+V19_NOTE;}
 lv._v24season=want;lv._ev24=null;return true;}
// 開簡報、建世界前都套用目前的季節；季節換了就重建世界
{const _ob=openBrief;openBrief=function(i){const lv=LEVELS[i];try{if(g24ApplySeason(lv)&&L===lv&&world){disposeWorld();world=null;}}catch(e){__elog(e,'g24 season');}return _ob.apply(this,arguments);};}
{const _bw=buildWorld;buildWorld=function(lv){try{g24ApplySeason(lv);}catch(e){__elog(e,'g24 season bw');}lv._v24built=lv._v24season;return _bw.apply(this,arguments);};}
{const _sr=startRun;startRun=function(){const lv=LEVELS[levelIdx];try{if(lv&&g24ApplySeason(lv)&&world&&L===lv){disposeWorld();world=null;}}catch(e){}return _sr.apply(this,arguments);};}
function g24SetRouteSeason(key,s){const lv=LEVELS.find(l=>l.key===key);if(!lv)return false;const S=g24SeasonsOf(lv);if(s!=null&&!S.includes(s))return false;if(s==null)delete settings.rseason[key];else settings.rseason[key]=s;persist();g24ApplySeason(lv);if(L===lv&&world&&lv._v24built!==lv._v24season&&state!=='run'){disposeWorld();world=null;}try{if(state==='menu'&&typeof renderLevels==='function')renderLevels();}catch(e){}return true;}
{const _ss=g19SeasonSet;g19SeasonSet=function(v){const r=_ss.apply(this,arguments);try{for(const lv of LEVELS)g24ApplySeason(lv);}catch(e){}return r;};}

/* ---------- 路線事件（lv.ev24）：塞車、對向巴士、慢車、拍照臨停、自行車、前車減速轉彎、坡道起步、電車軌道 ---------- */
function g24Ev(lv){return lv&&lv.ev24||[];}
{const _ni=v19NpcInit;v19NpcInit=function(lv){const o=_ni(lv);try{g24Ev(lv).forEach((e,i)=>{const id='v24_'+e.k+i;
  if(e.k==='jam')for(let j=0;j<3;j++)o.push({id:id+'_'+j,kind:'car',s:e.s0+15+j*8,d:LANE,dir:1,v:0,ph:'wait',hide:1,g24:e,j});
  else if(e.k==='bus')o.push({id,kind:'bus',s:e.s+100,d:-1.0,dir:-1,v:0,ph:'wait',hide:1,g24:e});
  else if(e.k==='slow'||e.k==='photo'||e.k==='turnin')o.push({id,kind:'car',s:e.s0||e.s,d:LANE,dir:1,v:0,ph:'wait',hide:1,g24:e});
  else if(e.k==='cyc')o.push({id,kind:'cyc',s:e.s0,d:2.7,dir:0,v:0,ph:'wait',hide:1,g24:e});});}catch(err){__elog(err,'g24 npc');}return o;};}
// 自行車：碰撞框（行人外形的大小），自己判斷
{const _ob=visNpcOBB;visNpcOBB=function(n){if(n.kind==='cyc'){const P=visNpcPose(n);return mkOBB(P.x+1e5,P.z+1e5,P.h,0.1,0.1);}return _ob.apply(this,arguments);};}
function g24Onc(c,range){if(TR.on)for(const t of TR.cars)if(t.active&&t.dir<0&&t.s>c.s-10&&t.s-c.s<range)return true;const st=L._st;if(st&&st.npc)for(const n of st.npc)if(!n.hide&&n.dir<0&&n.s>c.s-10&&n.s-c.s<range)return true;return false;}
function g24Npc(st,k){return(st.npc||[]).filter(n=>n.g24&&n.g24.k===k);}
function g24RouteTick(lv,st,c,dt){const kmh=c.speed*KMH,[lf]=carCorners(),front=c.s+lf,T=stats.t;
 for(const n of st.npc||[]){const e=n.g24;if(!e)continue;
  if(e.k==='jam'){if(n.ph==='wait'&&c.s>e.s0-170){n.ph='go';n.hide=0;n.s=Math.max(e.s0+10,c.s+75)+n.j*8;n.v=0;}
   if(n.ph!=='go')continue;const lead=n.j===0?null:g24Npc(st,'jam').find(q=>q.j===n.j-1&&q.g24===e&&q.ph==='go');
   if(!lead){const cyc=(T%9);let vt=n.s>e.s1?12:(cyc<3?0:4.2);n.v+=clamp(vt-n.v,-3*dt,1.6*dt);}
   else{const gap=lead.s-n.s-4.6;let vt=clamp(lead.v+(gap-3)*0.8,0,lead.s>e.s1?12:6);if(gap<2.6)vt=0;n.v+=clamp(vt-n.v,-4*dt,1.6*dt);}
   n.s+=n.v*dt;if(n.s>c.s+300||n.s>Math.min(totalLen-40,(lv.finishS||9999)-60)){n.ph='gone';n.hide=1;}
   if(n.j===2){const gap=n.s-4.6-front;if(c.speed>0.5&&gap<30){st.jamMin=Math.min(st.jamMin??99,gap);if(gap<1.5)st.jamClose=(st.jamClose||0)+dt;}st.jamSeen=1;}
   if(n.j===0&&!st.jamSaid&&c.s>e.s0-140){st.jamSaid=1;if(!guide.demo)coach('前方塞車：走走停停，車距至少一台車長；前車一動不要馬上衝','warn',3.2,4);}}
  else if(e.k==='bus'){if(n.ph==='wait'&&c.s>e.s-230){n.ph='go';n.hide=0;n.s=Math.max(e.s+40,c.s+120);n.v=8;if(!guide.demo)coach('彎道前方有對向觀光巴士：靠左、放慢，巴士在彎裡會切到中線','warn',3,4);}
   if(n.ph!=='go')continue;n.s-=n.v*dt;const rel=n.s-c.s;
   if(Math.abs(rel)<6){const k='bus'+e.s;st[k]=st[k]||{kmh:0,d:9};st[k].kmh=Math.max(st[k].kmh,kmh);st[k].d=Math.min(st[k].d,c.d);}
   if(rel<-70){n.ph='gone';n.hide=1;const r=st['bus'+e.s];if(r){st.busN=(st.busN||0)+1;if(r.kmh<=32&&r.d>=1.25)st.busOk=(st.busOk||0)+1;}}}
  else if(e.k==='slow'){if(n.ph==='wait'&&c.s>e.s0-60){n.ph='go';n.hide=0;n.s=c.s+50;n.v=e.v/KMH;if(!guide.demo)coach('前面是開得很慢的觀光租車：保持車距，不要在黃線路段超車','info',3,3);}
   if(n.ph!=='go')continue;n.v+=clamp((n.s>e.s1?14:e.v/KMH)-n.v,-2*dt,1.2*dt);n.s+=n.v*dt;
   if(n.s>e.s1+150||n.s>totalLen-40){n.ph='gone';n.hide=1;}
   if(!st.passV&&c.s>n.s+2&&n.ph==='go'){st.passV=1;const br=(lv.bridges||[]).some(b=>c.s>b[0]-50&&c.s<b[1]+50);if(br||c.s<e.s1)gameViol('pass24','禁止超車（黃線）的路段超車','黃色中央線＝禁止超車（はみ出し禁止）：跟在後面，等到白色虛線的路段再超')}}
  else if(e.k==='photo'){if(n.ph==='wait'&&c.s>e.s-260){n.ph='go';n.hide=0;n.s=c.s+65;n.v=45/KMH;}
   if(n.ph==='go'){n.v+=clamp(45/KMH-n.v,-2*dt,1*dt);n.s+=n.v*dt;if(n.s>=e.s){n.ph='brake';st.photoT0=T;st.photoGap=(n.s-4.6-front)/Math.max(c.speed,1);if(!guide.demo)coach('前車突然停車拍照！煞車、車距拉開','danger',2.6,5);}}
   else if(n.ph==='brake'){n.v=Math.max(0,n.v-5.5*dt);n.s+=n.v*dt;n.d+=clamp(2.4-n.d,-1.2*dt,1.2*dt);if(n.v<=0&&n.d>2.35){n.ph='stop';n.t0=T;}}
   else if(n.ph==='stop'){if(T-n.t0>25&&c.s>n.s+15){n.ph='leave';}const rel=n.s-c.s;if(Math.abs(rel)<5){st.photoPassK=Math.max(st.photoPassK||0,kmh);st.photoD=Math.min(st.photoD??9,c.d);}}
   else if(n.ph==='leave'){n.d+=clamp(LANE-n.d,-1*dt,1*dt);n.v=Math.min(10,n.v+1.5*dt);n.s+=n.v*dt;if(n.s>c.s+200){n.ph='gone';n.hide=1;}}}
  else if(e.k==='cyc'){if(n.ph==='wait'&&c.s>e.s0-140){n.ph='go';n.hide=0;n.s=Math.max(e.s0,c.s+90);n.v=5;}
   if(n.ph!=='go')continue;n.s+=n.v*dt;if(n.s>e.s1){n.ph='gone';n.hide=1;}
   const rel=n.s-c.s,half=(car&&car.userData.dims?car.userData.dims.wid/2:0.9);if(Math.abs(rel)<3.2){const clr=(n.d-0.3)-(c.d+half);st.cycClr=Math.min(st.cycClr??9,clr);st.cycK=Math.max(st.cycK||0,kmh);
    if(clr<0.05&&!st.cycHit&&state==='run'&&!guide.quiet){st.cycHit=1;c.hitVn=Math.max(c.hitVn,1);c.hitKind='deer';pendFail('撞到自行車',['你撞到了自行車騎士。','超越自行車要留 1.5 公尺以上的側向距離；對向有車、空間不夠時，就跟在後面慢慢等。']);}}
   if(!st.cycSaid&&rel<70&&rel>0){st.cycSaid=1;if(!guide.demo)coach('前方有自行車：超越時側向距離 1.5 公尺以上，對向有車就跟在後面','warn',3,4);}}
  else if(e.k==='turnin'){if(n.ph==='wait'&&c.s>e.s-320){n.ph='go';n.hide=0;n.s=c.s+55;n.v=50/KMH;}
   if(n.ph==='go'){n.v+=clamp(50/KMH-n.v,-2*dt,1*dt);n.s+=n.v*dt;if(n.s>e.s-60){n.ph='slow';n.blink=1;if(!guide.demo)coach('前車打方向燈、突然減速：要轉進高爾夫球場，車距拉開','warn',2.6,4);}}
   else if(n.ph==='slow'){n.v=Math.max(10/KMH,n.v-4*dt);n.s+=n.v*dt;if(n.s>=e.s){n.ph='turn';}const gp=(n.s-4.6-front)/Math.max(c.speed,1);if(c.speed>1)st.turnGap=Math.min(st.turnGap??99,gp);}
   else if(n.ph==='turn'){n.s+=n.v*dt;n.d+=2.2*dt;if(n.d>5.5){n.ph='gone';n.hide=1;}}}}
 // 坡道起步（函館）：停止線前停好，起步時不能往後溜
 for(const e of g24Ev(lv)){
  if(e.k==='hill'){const X=e.s;if(c.s>X-12&&c.s<X+2&&c.speed<0.15&&st.hillS==null){st.hillS=c.s;}if(st.hillS!=null&&st.hillDone==null){st.hillMin=Math.min(st.hillMin??st.hillS,c.s);if(c.s>X+4){st.hillDone=1;st.hillBack=+(st.hillS-st.hillMin).toFixed(2);if(!guide.demo)coach(st.hillBack<0.5?'坡道起步：沒有往後溜 ✓':'坡道起步往後溜了 '+st.hillBack.toFixed(1)+' 公尺：先踩煞車、換腳到油門的同時放開','info',2.4,3);}}}
  else if(e.k==='tram'){const T24=lv.tram24,X=T24.x;if(Math.abs(c.s-X)<4){st.tramK=Math.max(st.tramK||0,kmh);st.tramB=Math.max(st.tramB||0,c.brk||0);}
   if(!st.tramSaid&&c.s>X-90&&c.s<X-20){st.tramSaid=1;if(!guide.demo)coach('前方電車軌道斜著穿過車道：放慢，軌道上不要煞車、不要轉方向盤','warn',3,4);}}}
 // 陣雨、落葉、急彎、側風（共用統計）
 if(lv.rainAt){const rk=lv.rainAt(c.s);if(rk>.3){st.rainMax=Math.max(st.rainMax||0,kmh);const gp=v19Lead(lv,c);if(gp!=null&&kmh>20&&gp<3)st.rainClose=(st.rainClose||0)+dt;}}
 if(c.keyF==='leaf'){st.leafMax=Math.max(st.leafMax||0,kmh);if(kmh>42)st.leafOver=(st.leafOver||0)+dt;if(!st.leafSaid){st.leafSaid=1;if(!guide.demo)coach('濕落葉很滑（像薄冰）：不要在上面煞車或急轉','warn',2.6,4);}}
 const cv=Math.abs(pts[clamp(Math.round(c.s),0,pts.length-1)].curv);if(cv>1/80&&kmh>40)st.curveOver=(st.curveOver||0)+dt;
 const W=G24.wind;if(W.v>4){st.windT=(st.windT||0)+dt;st.windMax=Math.max(st.windMax||0,W.v);const dev=Math.abs(c.d-LANE);st.windDev=Math.max(st.windDev||0,dev);if(c.d<0.25||c.d>2.95)st.windOut=(st.windOut||0)+dt;
  if(!st.windSaid){st.windSaid=1;if(!guide.demo)coach('側風很強：雙手握好方向盤、放慢；陣風來時微調方向，不要急煞、猛打'+((VEH.windK||1)>1.2?'（這台車很高，被風吹得特別明顯）':''),'warn',3.6,4);}}
 if(lv.fogZones&&lv._fog&&gameFogAt(lv,c.s)>.02&&lv.key!=='kyushu'){st.fogMax=Math.max(st.fogMax||0,kmh);if(!st.fogSaid24){st.fogSaid24=1;if(!guide.demo)coach('突然起霧了：開近光燈、時速 40 以下，看路邊的白線','warn',3.2,4);}}}
{const _t=v19Tick;v19Tick=function(lv,st,c,dt){const r=_t.apply(this,arguments);try{if(state==='run'&&!guide.quiet&&(lv.ev24||lv.v24||lv._v24keys))g24RouteTick(lv,st,c,dt);}catch(e){__elog(e,'g24 route tick');}return r;};}
// 教練：跟車、會車靠左、超越自行車、拍照臨停車、坡道起步、電車軌道
function g24RouteCoach(r,lv){const c=sim,st=lv._st||{},[lf]=carCorners(),front=c.s+lf;let cap=1e9,laneD=null,say=null,pass=false;const muNow=Math.max(.05,Math.min(muOf(surfAt(c.s,LANE)),c.muR||1)),aB=Math.max(.3,.38*muNow*G+G*Math.min(0,lv.grade(c.s)));
 const capAt=(dist,v,why)=>{const a=Math.sqrt(v*v+2*aB*Math.max(dist,0));if(a<cap){cap=a;say=why;}};
 const follow=(n,tgap,why)=>{const gap=n.s-4.6-front-2.5,v=Math.max(0,n.v);const vSafe=Math.max(0,Math.min(Math.sqrt(Math.max(0,v*v+2*aB*gap)),gap/Math.max(tgap,0.1)));if(vSafe<cap){cap=vSafe;say=why;}};
 for(const n of st.npc||[]){const e=n.g24;if(!e||n.hide)continue;
  if((e.k==='jam'||e.k==='slow'||e.k==='turnin'||(e.k==='photo'&&n.ph!=='stop'))&&n.s>c.s&&n.s-c.s<150&&Math.abs(n.d-c.d)<2.2)follow(n,2.6,e.k==='jam'?'塞車：跟著前車走走停停，車距一台車長':'跟車：保持 2～3 秒車距');
  if(e.k==='photo'&&n.ph==='stop'&&n.s>c.s-6&&n.s-c.s<90){const free=!g24Onc(c,220);if((free||c.d<0.6)&&c.s>n.s-40){laneD=-0.35;pass=true;capAt(n.s-front-12,20/KMH,'對向沒車：放慢、往右拉開距離經過拍照的車');}else if(!free)capAt(n.s-4.6-front-3,0,'對向有車：在拍照的車後面停下來等');}
  if(e.k==='bus'&&n.s-c.s<110&&n.s>c.s-12){laneD=Math.max(laneD??-9,2.05);capAt(n.s-c.s-25,24/KMH,'對向巴士切到中線：靠左、放慢');}
  if(e.k==='cyc'&&n.s>c.s-8&&n.s-c.s<70){const free=!g24Onc(c,260);if(free||c.d<0.6){if(n.s-c.s<45){laneD=-0.15;pass=true;}capAt(n.s-c.s-12,32/KMH,'超越自行車：往右拉開 1.5 公尺，慢慢超過');}else follow(Object.assign({},n,{s:n.s+1.5}),2,'對向有車：跟在自行車後面');}}
 for(const e of g24Ev(lv)){if(e.k==='tram'){const X=lv.tram24.x;capAt(X-6-front,24/KMH,'電車軌道：放慢，軌道上不煞車、不轉方向盤');}}
 if(lv.storyCh&&G24S.state){const S=G24S.state,stp=g24StepId();
  if(lv.storyCh===4&&(stp==='pump'||stp==='fuel'||stp==='full')){const X=lv.pump24;if(c.s>X-45&&c.s<X+4)laneD=2.55;capAt(X+1.5-front-0.2,stp==='pump'?0:0,'加油站：開到加油機旁停好');if(stp!=='pump'){capAt(-1,0,'加油中');}}
  if(lv.storyCh===5&&S.bump){if(!c.haz&&stp==='haz')capAt(-1,0,'先開雙黃燈');else if(stp==='safe'){laneD=2.6;capAt(lv.bump24+22-front,0,'移到前方路邊安全的地方停好');}else if(stp)capAt(-1,0,'停在路邊處理');}}
 if(lv.v24||lv.storyCh){for(let d=0;d<=90;d+=4){const q=pts[Math.min(pts.length-1,Math.floor(c.s+d))];const cv=Math.abs(q.curv||0);if(cv>1/95){const vc=Math.min(32,Math.sqrt(.32*muNow*G/cv)*KMH);capAt(d-6,vc/KMH,'前方急彎：彎前直線就減速到 '+Math.round(vc)+'，彎裡穩定油門');break;}}}
 const W=G24.wind;if(W.v>4)capAt(0,((VEH.windK||1)>1.2?38:46)/KMH,'側風強：放慢、雙手握好方向盤');
 if(lv.v24||lv._v24keys){for(let d=0;d<=60;d+=6)if(c.keyF==='leaf'||surfAt(c.s+d,LANE)==='leaf'){capAt(d-6,36/KMH,'濕落葉很滑：先減速，在上面不要煞車');break;}}
 const tight=(lv.v24||lv.storyCh)&&Math.abs(pts[clamp(Math.round(c.s+4),0,pts.length-1)].curv||0)>1/160;
 if(cap>=1e8&&laneD==null&&!tight)return r;let thr=r.thr,brk=r.brk,steer=r.steer;
 if(cap<1e8){const err=c.speed-cap;if(err>.25){thr=0;brk=Math.max(brk,clamp(err*.3,.06,.85));}else if(err>-.3)thr=Math.min(thr,.04);if(cap<.05&&c.speed<.5){thr=0;brk=Math.max(brk,.25);}if(c.speed*KMH<1.2&&c.gear!=='R')brk=Math.min(brk,.28);if(pass&&c.speed<cap-.5){thr=Math.max(thr,.22);brk=0;}}
 if(laneD!=null||tight){const tD=laneD!=null?laneD:LANE,look=tight?3.5+Math.max(c.u,0)*.3:6+Math.max(c.u,0)*.55,a=posAt(Math.min(c.s+look,totalLen-1),tD),ang=wrapA(Math.atan2(a.x-c.x,a.z-c.z)-c.psi);
  const kmh=c.speed*KMH,spdFac=kmh<30?lerp(1,0.7,kmh/30):kmh<60?lerp(0.7,0.45,(kmh-30)/30):lerp(0.45,0.3,clamp((kmh-60)/30,0,1));
  const cv=(pts[clamp(Math.round(c.s+3),0,pts.length-1)].curv||0),ff=(VEH.a+VEH.b)*cv*1.15/(0.6*spdFac);
  steer=clamp((tight?ff*0.5:0)+ang*2.2+(c.speed>4?c.beta*2.5:0),-1,1);G24.dbgSteer=[ff,ang,tight];}
 if(say&&(brk>0||laneD!=null))guide.say=say;return Object.assign({},r,{thr,brk,steer});}
{const _c=v19Coach;v19Coach=function(r,lv){const o=_c.apply(this,arguments);try{if(lv.v24||lv.ev24||lv._v24keys||lv.storyCh)return g24RouteCoach(o,lv);}catch(e){__elog(e,'g24 coach');}return o;};}

/* ---------- 評分項目（每條路線組合使用） ---------- */
const G24_PARTS={
 jam:st=>{if(!st.jamSeen)return null;const m=st.jamMin??99,c=st.jamClose||0;return{line:'塞車中和前車最近 '+(m>50?'—':m.toFixed(1)+' 公尺')+'。'+(c<1?'走走停停時車距保持得好。':'太貼近前車了：塞車時至少留一台車長，前車一動不要馬上衝。'),stat:['塞車最近車距',m>50?'—':m.toFixed(1)+' m'],a:c<1,b:c<4};},
 bus:st=>{if(!st.busN)return null;const ok=st.busOk||0;return{line:'和對向巴士會車 '+st.busN+' 次，靠左減速 '+ok+' 次。'+(ok===st.busN?'很好：大車在彎裡會切到中線，靠左放慢最安全。':'會車時要靠左、時速 30 以下，必要時停下來讓巴士先過。'),stat:['巴士會車',ok+'／'+st.busN],a:ok===st.busN};},
 slow:st=>{const v=GRU.v.some(x=>x.k==='pass24');return{line:v?'在黃線（禁止超車）路段超車了。':'跟在慢車後面沒有硬超車，很好。',stat:['黃線超車',v?'有':'沒有'],a:!v};},
 photo:st=>{if(st.photoT0==null)return null;const k=st.photoPassK||0,g=st.photoGap??9;return{line:'前車突然停車拍照時你的車距 '+g.toFixed(1)+' 秒，經過時速 '+k.toFixed(0)+'。'+(g>=1.5&&k<=26?'有拉開車距、慢慢經過，很好。':'花田旁的前車隨時會停：車距 2 秒以上，經過停著的車時放慢到 20 左右、往右拉開。'),stat:['臨停車距',g.toFixed(1)+' 秒'],a:g>=1.5&&k<=26,b:g>=0.8};},
 cyc:st=>{if(st.cycClr==null)return{line:'跟在自行車後面沒有勉強超越，很好。',stat:['超越自行車','跟在後面'],a:true};const c=st.cycClr;return{line:'超越自行車時側向距離 '+c.toFixed(1)+' 公尺。'+(c>=1.4?'有留 1.5 公尺左右，很好。':'太近了：要留 1.5 公尺以上（法律義務），對向有車就跟在後面。'),stat:['自行車側距',c.toFixed(1)+' m'],a:c>=1.4,b:c>=0.9};},
 turnin:st=>{const g=st.turnGap??9;return{line:'前車減速轉彎時你的車距最短 '+(g>20?'—':g.toFixed(1)+' 秒')+'。'+(g>=1.2?'車距夠，很好。':'太近了：假日別墅區、高爾夫球場前的車常突然減速轉彎，車距 2 秒以上。'),stat:['轉彎前車車距',g>20?'—':g.toFixed(1)+' 秒'],a:g>=1.2};},
 hill:st=>{if(st.hillBack==null)return null;const b=st.hillBack;return{line:'坡道起步往後溜 '+b.toFixed(1)+' 公尺。'+(b<0.5?'很好。':'太多了：先踩住煞車，換腳到油門的同時放開煞車；後面的車可能很近。'),stat:['坡道起步後溜',b.toFixed(1)+' m'],a:b<0.5,b:b<1.5};},
 tram:st=>{if(st.tramK==null)return null;const k=st.tramK,b=st.tramB||0;return{line:'穿過電車軌道時時速 '+k.toFixed(0)+(b>0.45?'、在軌道上重踩煞車':'')+'。'+(k<=30&&b<=0.45?'很好：軌道上不煞車、不急轉。':'軌道（尤其濕的時候）很滑：軌道前就放慢，軌道上不要煞車或轉方向盤。'),stat:['軌道時速',k.toFixed(0)],a:k<=30&&b<=0.45};},
 rain24:st=>{if(st.rainMax==null)return null;const m=st.rainMax||0,c=st.rainClose||0;return{line:'下雨時最高時速 '+m.toFixed(0)+'，車距不足 3 秒共 '+c.toFixed(1)+' 秒。'+(m<=56&&c<2?'下雨有放慢、拉長車距。':'下雨路面變滑：放慢、車距 3 秒以上、開頭燈。'),stat:['雨中最高時速',m.toFixed(0)],a:c<2};},
 tun24:st=>{const m=st.tunV??0;return{line:'出隧道時速 '+m.toFixed(0)+'。'+(m<=60?'出口前有放慢，很好。':'出口光線會突然變亮、眼睛看不清楚：出口前就放慢。'),stat:['出隧道時速',m.toFixed(0)],a:m<=60};},
 leaf:st=>{if(st.leafMax==null)return null;const o=st.leafOver||0;return{line:'濕落葉上最高時速 '+st.leafMax.toFixed(0)+'。'+(o<1?'有先減速，很好。':'濕落葉像薄冰一樣滑：背陰處、彎前就減速，在上面不要煞車。'),stat:['落葉上最高時速',st.leafMax.toFixed(0)],a:o<1};},
 curve24:st=>{const o=st.curveOver||0;return{line:o<1.5?'急彎速度控制得好。':'急彎裡時速超過 40 共 '+o.toFixed(1)+' 秒：彎前直線就減速，彎裡穩定油門。',stat:['急彎超速',o.toFixed(1)+' 秒'],a:o<1.5,b:o<5};},
 cattle:st=>{const S=G23.stats;if(!S)return null;const h=S.aniHit.filter(t=>t==='cow').length;return{line:h?'撞到了路上的牛。牛很重，看到就停車等牠走開。':'路上的牛都有停車等，很好。',stat:['牛',h?'撞到':'讓了'],a:!h};},
 animals:st=>{const S=G23.stats;if(!S)return null;const h=S.aniHit.length;return{line:h?'撞到動物 '+h+' 次：看到「動物注意」就放慢。':'沒有撞到動物。',stat:['動物',h?'撞到 '+h:'0'],a:!h};},
 wind:st=>{if(!st.windT)return null;const o=st.windOut||0;return{line:'側風中偏離車道中心最多 '+(st.windDev||0).toFixed(1)+' 公尺'+(o>0.2?'，偏出車道 '+o.toFixed(1)+' 秒':'')+'。'+(o<0.5?'方向盤握得穩。':'陣風把車推出車道了：放慢、雙手握好，陣風來時提前微調。'),stat:['側風偏移',(st.windDev||0).toFixed(1)+' m'],a:o<0.5,b:o<2};}};

/* ---------- 電車軌道：路面（濕的時候很滑）＋外觀 ---------- */
function g24TramSurf(lv,s,d,k){const T=lv.tram24;if(!T||s<T.s0-5||s>T.s1+5)return k;const wet=k==='wet'||k==='snow'||k==='ice'||k==='fresh';
 if(Math.abs(s-T.x)<3.2)return'rail';return k;}
{const _sa=surfAt;surfAt=function(s,d){const k=_sa(s,d);try{if(L&&L.tram24)return g24TramSurf(L,s,d,k);}catch(e){}return k;};}
SURF.rail.su=0.42;SURF.rail.s=0.32;   // 斜向穿越的軌道：乾燥時也只剩柏油的一半
function g24BuildTram(lv){const T=lv.tram24;if(!T)return;const Z=[],mat=g24TramMat();
 const strip=(a0,a1,d0,d1)=>{const A=posAt(a0,d0),B=posAt(a0,d1),C=posAt(a1,d0),D=posAt(a1,d1);for(const q of[A,C,B,B,C,D])Z.push(q.x,q.y+0.04,q.z);};
 for(let s=T.s0;s<T.s1;s+=2)for(const dd of[0.22,1.28,-0.22,-1.28])strip(s,s+2,dd-0.04,dd+0.04);
 for(const off of[-1.8,-0.6,0.6,1.8]){for(let d=-3.6;d<3.6;d+=0.3){const s=T.x+off+d*0.62;strip(s,s+0.2,d,d+0.3);}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(Z,3));g.computeVertexNormals();const m=new THREE.Mesh(g,mat);m.renderOrder=3;world.add(m);
 try{const V=window.__v24vis;if(V&&V.tram)V.tram(lv,world,{posAt});}catch(e){}}
let G24_TRAM_MAT=null;function g24TramMat(){if(!G24_TRAM_MAT){G24_TRAM_MAT=new THREE.MeshLambertMaterial({color:0x8d9399,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-6});G24_TRAM_MAT.userData.shared=true;}return G24_TRAM_MAT;}
// 宮古島的海上大橋：右側也是海
function g24SeaRight(lv){const R=lv.seaR,S=lv.sea;if(!R||!S)return;const rows=[];for(let s=R[0]-200;s<=R[1]+200;s+=10)rows.push(clamp(s,0,totalLen));const DD=[0,18,50,120,280,800],P=[],C=[],U=[],idx=[];
 for(const s of rows){const p=posAt(s,0),dn=-(s>R[0]&&s<R[1]?8:60);for(const dd of DD){const d=dn-dd,x=p.x+d*Math.cos(p.h),z=p.z-d*Math.sin(p.h);P.push(x,S.y,z);U.push(d/30,s/30);const t=CM.ss(0,260,dd);C.push(lerp(.1,.03,t),lerp(.55,.2,t),lerp(.56,.4,t));}}
 const nc=DD.length;for(let r=0;r<rows.length-1;r++)for(let c=0;c<nc-1;c++){const a=r*nc+c,b=a+1,e=a+nc,f=e+1;idx.push(a,b,e,b,f,e);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(idx);g.computeVertexNormals();
 const m=new THREE.Mesh(g,V19_SEA_MAT);m.frustumCulled=false;world.add(m);}
{const _bw=buildWorld;buildWorld=function(lv){const r=_bw.apply(this,arguments);try{if(lv.tram24)g24BuildTram(lv);if(lv.seaR)g24SeaRight(lv);if(lv.hlim24)g24BuildHlim(lv);}catch(e){__elog(e,'g24 build');}return r;};}

/* ---------- 牛（阿蘇）：沿用 v23 的動物系統（站在路上，停車等牠走開） ---------- */
G23_ANI.cow={n:'牛',len:2.3,wid:0.75,h:1.45,big:true,v:0.7,plate:'牛注意'};if(!G23_ANI_T.includes('cow'))G23_ANI_T.push('cow');
{const _a=g23Animal;g23Animal=function(e,c,dt,fb){if(e.type==='cow'&&!e.init){e.init=true;e.side=1;e.ph='wait';e.t=0;e.as=e.s;e.d=e.s%200<100?1.4:0.4;e.n=0;e.cow=1;}
  if(e.type==='cow'){const near=e.s-fb;if(e.ph==='wait'&&near<120&&near>-5){e.ph='stand';e.t=0;e.id=g23Spawn('animal','cow',{});e.kmh0=g23Kmh();G23.stats.aniKmh.push(Math.round(e.kmh0));if(!guide.demo)coach('路上有牛！慢慢停下來等牠走開，不要按喇叭','danger',2.6,5);gameRecEv('trig','牛在路上');}
   if(e.id==null)return;e.t+=dt;let anim='idle';if(e.ph==='stand'){if(c.speed<0.5&&near<40)e.stopT=(e.stopT||0)+dt;if((e.stopT||0)>2||e.t>30)e.ph='leave';}
   else if(e.ph==='leave'){anim='walk';e.d+=0.9*dt;if(e.d>5.4)e.ph='gone';}
   const p=posAt(e.as,e.d),hd=e.ph==='leave'?p.h+Math.PI/2:p.h+Math.PI*0.6;g23Upd(e.id,{x:p.x,y:p.y,z:p.z,h:hd,anim,dt});e.inLane=Math.abs(e.d)<3.2;
   if(!e.hit&&e.ph!=='gone'&&state==='run'&&!guide.quiet&&gameNpcHit(null,1.15,0.38,p.x,p.z,hd)){e.hit=true;G23.stats.aniHit.push('cow');sim.hitVn=Math.max(sim.hitVn,2);gameNpcCrash('撞到牛',{position:{x:p.x,z:p.z}},sim.speed);}
   if(e.ph==='gone'){g23Rm(e.id);e.id=null;if(!e.hit)G23.stats.ok.animal=(G23.stats.ok.animal||0)+1;G23.stats.n.animal=(G23.stats.n.animal||0)+1;}return;}
  return _a.apply(this,arguments);};}
{const _ef=g23EvFor;g23EvFor=function(lv){const r=_ef.apply(this,arguments);try{if(lv&&lv.ev23x)return r.concat(lv.ev23x.map(e=>Object.assign({},e)));}catch(e){}return r;};}

/* ---------- 新路線登錄、路線資料 API（window.__v24routes） ---------- */
const G24_NEWKEYS=['fuji','hakone','aso','miyako','hakodate'];
Object.assign(G20_REGION,{fuji:'山梨',hakone:'神奈川・靜岡',aso:'熊本',miyako:'沖繩・宮古島',hakodate:'北海道・函館'});
queueMicrotask(()=>{if(LEVELS.some(l=>l.key==='fuji'))return;try{const R=g24Routes();for(const lv of R){lv.evalParts=[];LEVELS.push(lv);g24ApplySeason(lv);}
  USE.fuji=['油門','煞車','方向盤'];USE.hakone=['油門','煞車','方向盤','B檔'];USE.aso=['油門','煞車','方向盤','B檔'];USE.miyako=['油門','煞車','方向盤'];USE.hakodate=['油門','煞車','方向盤','B檔'];
  for(const k of G24_NEWKEYS)if(!G19_ORDER.trip.includes(k))G19_ORDER.trip.push(k);try{g19Regroup();gameRenumber();}catch(e){}
  for(const lv of LEVELS)g24ApplySeason(lv);}catch(e){__elog(e,'g24 routes');console.error(e);}});
function g24RouteInfo(lv){const zs=(lv.zones||[]).map(z=>({s:z.s,txt:z.name}));return{key:lv.key,name:lv.name,region:G20_REGION[lv.key]||lv.region||'',km:+((lv.finishS||totalLen)/1000).toFixed(1),seasons:g24SeasonsOf(lv).map(s=>({k:s,n:G24_SEAS_N[s]||s})),season:g24SeasonFor(lv),
 seasonN:G24_SEAS_N[g24SeasonFor(lv)],points:zs,isNew:G24_NEWKEYS.includes(lv.key),short:lv.short||'',chosen:(settings.rseason||{})[lv.key]||null};}
window.__v24routes={list(){return LEVELS.filter(l=>gameGroupOf(l)==='trip').map(g24RouteInfo);},get(k){const lv=LEVELS.find(l=>l.key===k);return lv?g24RouteInfo(lv):null;},
 set:(k,s)=>g24SetRouteSeason(k,s),seasons:G24_SEAS_N,newKeys:G24_NEWKEYS};

/* ---------- 露營車：限高（隧道、停車場入口）；靠近時提醒，車太高開進去算違規 ---------- */
function g24CarH(){const C=G24_CARS[VEH.type];return C?C.height:(car&&car.userData.dims?car.userData.dims.height:1.6);}
function g24Hlims(lv){const o=[...(lv.hlim24||[])];if(lv.tunnel)o.push({s:lv.tunnel.s0,h:4.5,kind:'tunnel'});for(const sp of GRU.spots||[])if(sp.k==='tunnel')o.push({s:sp.s,h:4.5,kind:'tunnel'});return o;}
function g24HlimTick(dt){if(!L||state!=='run'||guide.quiet)return;const c=sim,H=g24CarH(),st=L._st||{};
 for(const h of g24Hlims(L)){const ds=h.s-c.s;const k='hl'+h.s;if(ds<160&&ds>20&&!st[k+'s']){st[k+'s']=1;if(H>2.4||h.h<H+0.5){coach(H>h.h?'前方'+(h.kind==='tunnel'?'隧道':'停車場')+'限高 '+h.h+' m，你的車高 '+H.toFixed(1)+' m：進不去！找別的路或平面停車場':'前方限高 '+h.h+' m（你的車高 '+H.toFixed(1)+' m）：可以過，靠車道中間慢慢開',H>h.h?'danger':'info',3.4,5);}}
  if(ds<1&&ds>-2&&!st[k+'v']&&H>h.h){st[k+'v']=1;gameViol('height24','車高超過限高（'+h.h+' m）還開進去','露營車、廂型車要先確認自己的車高：限高標誌、立體停車場入口的限高桿都要看');c.hitVn=Math.max(c.hitVn,0.6);}}}
function g24BuildHlim(lv){for(const h of lv.hlim24||[]){const grp=new THREE.Group(),p=posAt(h.s,0);grp.position.set(p.x,p.y,p.z);grp.rotation.y=p.h;
  const bar=new THREE.Mesh(new THREE.BoxGeometry(7.6,0.18,0.18),new THREE.MeshLambertMaterial({color:0xffc21a}));bar.position.set(0,h.h+0.09,0);grp.add(bar);
  for(const x of[-3.9,3.9]){const po=new THREE.Mesh(new THREE.BoxGeometry(0.15,h.h+0.2,0.15),new THREE.MeshLambertMaterial({color:0x5a5f66}));po.position.set(x,(h.h+0.2)/2,0);grp.add(po);}world.add(grp);}}
queueMicrotask(()=>{try{const P=LEVELS.find(l=>l.key==='park');if(P&&!P.hlim24)P.hlim24=[{s:(typeof G22P!=='undefined'?G22P.gIn:204)-10,h:2.3,kind:'parking'}];}catch(e){}});

/* ---------- EV：冬天續航提醒、無限自駕路的充電站（電量低時要停下來充電） ---------- */
function g24EvStart(lv){G24EV.useWh=0;G24EV.regenWh=0;G24EV.drive=0;G24EV.warn=null;G24EV.scale=1;G24.charge=null;
 let winter=false;try{winter=!!(lv&&!lv._sum23&&!lv.quiz&&!gDryLv(lv));}catch(e){}G24EV.cold=winter;
 if(lv&&lv.endless&&lv._sum23){G24EV.soc=0.32;G24EV.scale=60;}else G24EV.soc=0.9;
 if(!VEH.ev)return;if(G24EV.cold){g24EvWarn('cold');g24Say('evcold','EV 冬天提醒：電池冷、暖氣耗電，續航約少 3～4 成；先找好充電站，雪地起步油門要很輕','warn',4.5,3);}
 else g24Say('evhi','EV：放開油門就會回充減速（單踏板），到停車前輕輕調整就好','info',3.5,2);}
function g24ChargeTick(dt){const lv=L;if(!VEH.ev||!lv||!lv.endless||!lv._sum23||state!=='run'||guide.quiet)return;const c=sim;
 const st=g24EvState();if(st.pct<=20&&G24EV.warn!=='low'&&G24EV.warn!=='empty'){g24EvWarn('low');coach('電量剩 '+st.pct+'%：前方有充電站，開進去充電','warn',3.6,5);}
 let ch=G24.charge;if(!ch||ch.route!==lv.route){const s=Math.min(totalLen-260,Math.max(c.s+380,700));ch=G24.charge={route:lv.route,s:Math.round(s),ph:'idle',t:0,obj:null};g24ChargeBuild(ch);}
 const ds=ch.s-c.s;if(ch.ph==='idle'&&ds<220&&ds>0){ch.ph='near';if(G24EV.soc<0.5)coach('前方左側 EV 充電站：減速、開進去停好充電','info',3,4);}
 if(ch.ph!=='done'&&Math.abs(c.s-ch.s)<7&&c.d>2.2&&c.speed<0.4){ch.t+=dt;if(ch.t>3){ch.ph='done';G24EV.soc=Math.max(G24EV.soc,0.8);g24EvWarn('ok');coach('充好電了（80%）：確認後方、打方向燈再開出去','info',3,4);ch.charged=(ch.charged||0)+1;G24.chargeN=(G24.chargeN||0)+1;}}
 if(G24EV.soc<=0.002){if(G24EV.warn!=='empty'){g24EvWarn('empty');coach('電量用完了！車子只能慢慢滑行，請道路救援','danger',3,6);endlessAccident('電量耗盡');G24EV.soc=0.15;}}}
function g24ChargeBuild(ch){try{const p=posAt(ch.s,4.6),g=new THREE.Group();g.position.set(p.x,p.y,p.z);g.rotation.y=p.h;
 const box=new THREE.Mesh(new THREE.BoxGeometry(0.6,1.6,0.4),new THREE.MeshLambertMaterial({color:0x2a8a5a}));box.position.y=0.8;g.add(box);
 const roof=new THREE.Mesh(new THREE.BoxGeometry(3,0.12,6),new THREE.MeshLambertMaterial({color:0xe6e9ec}));roof.position.set(-0.6,3.0,0);g.add(roof);
 for(const z of[-2.6,2.6]){const po=new THREE.Mesh(new THREE.BoxGeometry(0.12,3,0.12),new THREE.MeshLambertMaterial({color:0x8a9096}));po.position.set(0.6,1.5,z);g.add(po);}
 world.add(g);ch.obj=g;const V=window.__v24vis;if(V&&V.charger)V.charger(g,ch);}catch(e){__elog(e,'g24 charger');}}

/* ---------- 每格、開始時的掛勾 ---------- */
{const _rf=runFrame;runFrame=function(dt,inp){g24WindTick(dt);const r=_rf.apply(this,arguments);try{if(state==='run'&&!guide.quiet){g24HlimTick(dt);g24ChargeTick(dt);g24StoryTick(dt);}}catch(e){__elog(e,'g24 tick');}return r;};}
{const _sr=startRun;startRun=function(){const r=_sr.apply(this,arguments);try{G24.said={};G24.wind.v=0;g24EvStart(LEVELS[levelIdx]);g24StoryRunStart();}catch(e){__elog(e,'g24 start');}return r;};}

/* ---------- 3. 租車流程（5 章）：狀態機 window.__v24story（畫面由 UI 區塊做） ---------- */
// 互動章節：① 取車檢查（點車身刮痕、油種、ETC 卡槽）② 插 ETC 卡、設定導航；開車章節：③ 開出租車營業所 ④ 還車前加滿油 ⑤ 小擦撞後的正確處理
function g24FuelOf(){const t=settings.car;return t==='ev'?'ev':(t==='camper'||t==='hiace')?'diesel':'regular';}
const G24_FUEL_N={regular:'レギュラー（一般汽油・紅色油槍）',premium:'ハイオク（高級汽油・黃色油槍）',diesel:'軽油（柴油・綠色油槍）',ev:'EV 急速充電（CHAdeMO）'};
const G24_SCR=[{id:'s1',x:0.22,y:0.18,real:true,n:'左前保險桿刮痕'},{id:'s2',x:0.80,y:0.55,real:true,n:'右後車門凹痕'},{id:'s3',x:0.30,y:0.86,real:true,n:'左後保險桿擦傷'},{id:'s4',x:0.62,y:0.08,real:false,n:'（反光，不是刮痕）'}];
const G24_STORY=[
 {id:1,key:'pickup',title:'① 取車檢查',type:'ui',goal:'找出車身所有的刮痕並拍照記錄、確認油種和 ETC 卡槽。',
  steps:[{id:'scratch',txt:'繞車一圈：在車身圖上點出所有刮痕、凹痕（店員會記在確認單上）'},{id:'fuel',txt:'這台車要加什麼油？（油箱蓋內側、車檢證上都有寫）'},{id:'etc',txt:'ETC 車載器在哪裡？確認卡片插槽'},{id:'sign',txt:'和店員一起確認、拍照後簽名'}]},
 {id:2,key:'setup',title:'② 插 ETC 卡、設定導航',type:'ui',goal:'正確插入 ETC 卡、用電話號碼或 Mapcode 設定導航、選擇路線。',
  steps:[{id:'etcIn',txt:'把 ETC 卡插進車載器（IC 晶片朝哪邊？箭頭朝裡）'},{id:'beep',txt:'聽到「ETC カードを確認しました」才算插好'},{id:'nav',txt:'設定導航目的地：輸入飯店的電話號碼或 Mapcode'},{id:'route',txt:'選擇路線：要走高速公路（有料優先）'}],
  nav:{dest:'河口湖のホテル',tel:'0555-72-1234',mapcode:'161 337 285*12'}},
 {id:3,key:'story3',title:'③ 開出租車營業所',type:'drive',goal:'從營業所右轉出去後靠左行駛、遇到止まれ完全停車，平安開到第一個路口。'},
 {id:4,key:'story4',title:'④ 還車前加滿油',type:'drive',goal:'還車前在附近的加油站停好、選對油種加滿，再開回營業所。',steps:[{id:'pump',txt:'開到加油機旁停好'},{id:'fuel',txt:'選油種（和取車時確認的一樣）'},{id:'full',txt:'選「滿タン」加滿、付款'},{id:'return',txt:'開回租車營業所'}]},
 {id:5,key:'story5',title:'⑤ 發生小擦撞時',type:'drive',goal:'小擦撞後：開雙黃燈、移到安全的地方、打 110 報警、通知租車公司，不要私下和解。',
  steps:[{id:'haz',txt:'先開雙黃燈（按 H 或「⚠」）'},{id:'safe',txt:'把車移到路邊安全的地方停好'},{id:'call110',txt:'打 110 報警（就算只是小擦撞也一定要報警，不然保險不理賠）'},{id:'rental',txt:'打電話通知租車公司'},{id:'settle',txt:'對方說「私下和解就好」怎麼辦？'}]}];
const G24S={cur:null,state:{},res:{},auto:false};
try{G24S.res=JSON.parse(localStorage.getItem('snowdojo.story')||'{}')||{};}catch(e){G24S.res={};}
function g24StorySave(){try{localStorage.setItem('snowdojo.story',JSON.stringify(G24S.res));}catch(e){}}
function g24ChNew(ch){const s={id:ch.id,step:0,mistakes:[],done:false,grade:null,t0:Date.now(),log:[]};if(ch.key==='pickup'){s.found=[];s.wrong=0;s.spots=G24_SCR.map(x=>({id:x.id,x:x.x,y:x.y}));}return s;}
function g24StoryCh(id){return G24_STORY.find(c=>c.id===id||c.key===id);}
function g24StepId(){const ch=g24StoryCh(G24S.cur),s=G24S.state;if(!ch||!ch.steps)return null;return(ch.steps[s.step]||{}).id||null;}
function g24Next(){const ch=g24StoryCh(G24S.cur),s=G24S.state;s.step++;if(ch.steps&&s.step>=ch.steps.length&&ch.type==='ui')g24StoryFinish();}
function g24Miss(txt){G24S.state.mistakes.push(txt);G24S.state.log.push('✗ '+txt);}
function g24StoryFinish(res){const ch=g24StoryCh(G24S.cur),s=G24S.state;if(s.done)return;s.done=true;const m=s.mistakes.length;
 let g=res&&res.grade?res.grade:m===0?'A':m<=2?'B':'C';if(res&&res.grade&&'ABC'.includes(res.grade)&&m)g=m<=2&&res.grade==='A'?'B':res.grade==='A'?'C':res.grade;if(res&&res.grade==='X')g='X';
 s.grade=g;const prev=G24S.res[ch.key];const rank={A:3,B:2,C:1,X:0};if(!prev||rank[g]>rank[prev.grade])G24S.res[ch.key]={grade:g,at:Date.now()};g24StorySave();
 try{window.dispatchEvent(new CustomEvent('v24story',{detail:{chapter:ch.id,grade:g,mistakes:s.mistakes.slice()}}));}catch(e){}return g;}
function g24StoryAct(type,p){p=p||{};const ch=g24StoryCh(G24S.cur),s=G24S.state;if(!ch||s.done)return{ok:false,why:'no-chapter'};const step=g24StepId();s.log.push(type+':'+JSON.stringify(p));
 if(ch.key==='pickup'){
  if(type==='tap'&&step==='scratch'){let hit=G24_SCR.find(x=>x.id===p.id);if(!hit&&p.x!=null)hit=G24_SCR.find(x=>Math.hypot(x.x-p.x,x.y-p.y)<0.07);
   if(!hit||!hit.real){s.wrong++;if(s.wrong>1)g24Miss('點到不是刮痕的地方');return{ok:false,hit:hit?hit.id:null,real:false};}
   if(!s.found.includes(hit.id))s.found.push(hit.id);return{ok:true,hit:hit.id,found:s.found.length,total:G24_SCR.filter(x=>x.real).length};}
  if(type==='scratchDone'&&step==='scratch'){const n=G24_SCR.filter(x=>x.real).length;if(s.found.length<n)g24Miss('漏掉 '+(n-s.found.length)+' 處刮痕（還車時可能被算在你頭上）');g24Next();return{ok:s.found.length===n};}
  if(type==='fuel'&&step==='fuel'){const ok=p.type===g24FuelOf();if(!ok)g24Miss('油種選錯（這台要加 '+G24_FUEL_N[g24FuelOf()]+'）');g24Next();return{ok,answer:g24FuelOf()};}
  if(type==='etc'&&step==='etc'){const ok=p.where==='dash'||p.ok===true;if(!ok)g24Miss('沒有找到 ETC 卡槽');g24Next();return{ok};}
  if(type==='sign'&&step==='sign'){const ok=p.photo!==false;if(!ok)g24Miss('沒有拍照留存');g24Next();return{ok};}}
 if(ch.key==='setup'){
  if(type==='etcIn'&&step==='etcIn'){const ok=p.chip==='up'&&p.arrow==='in';if(!ok){g24Miss('ETC 卡方向插錯（晶片朝上、箭頭朝裡）');return{ok:false};}g24Next();return{ok:true};}
  if(type==='beep'&&step==='beep'){g24Next();return{ok:true};}
  if(type==='nav'&&step==='nav'){const N=ch.nav;const ok=(p.method==='tel'&&String(p.value).replace(/\D/g,'')===N.tel.replace(/\D/g,''))||(p.method==='mapcode'&&String(p.value).replace(/\s/g,'')===N.mapcode.replace(/\s/g,''));if(!ok)g24Miss('導航目的地設錯');else g24Next();return{ok};}
  if(type==='route'&&step==='route'){const ok=p.pref==='toll';if(!ok)g24Miss('選了一般道優先（會走很久、ETC 也用不到）');g24Next();return{ok};}}
 if(ch.key==='story4'){
  if(type==='fuel'&&step==='fuel'){const ok=p.type===g24FuelOf();if(!ok)g24Miss('油種選錯');else{g24Next();}return{ok,answer:g24FuelOf()};}
  if(type==='full'&&step==='full'){const ok=p.amount==='full';if(!ok)g24Miss('沒有加滿（還車時會被收差額加手續費）');g24Next();s.fuelDone=true;return{ok};}}
 if(ch.key==='story5'){
  const order=['haz','safe','call110','rental','settle'];
  if(type==='call'){const who=p.to;if(who==='119'){g24Miss('沒有人受傷，不用叫救護車（受傷時才打 119）');return{ok:false};}
   if(who==='110'){if(step!=='call110'){g24Miss('順序：先開雙黃燈、移到安全的地方，再打 110');}if(!s.called110){s.called110=true;if(step==='call110')g24Next();}return{ok:true};}
   if(who==='rental'){if(!s.called110){g24Miss('要先報警（110），再通知租車公司');}if(step==='rental')g24Next();s.calledRental=true;return{ok:true};}}
  if(type==='settle'){const ok=p.accept===false;if(!ok)g24Miss('私下和解了：沒有警察的事故證明，保險和租車的補償都不能用');if(step==='settle')g24Next();return{ok};}}
 return{ok:false,why:'wrong-step',step};}
// 開車章節的關卡
function g24StoryLevels(){const base=(o)=>v19Lv(Object.assign({tag:'租車流程',cardN:'R'+o.n,region:'fuji',season:'summer',tod:'day',weather:'clear',storyCh:o.n,group:'story',surf:ranges([],'dry'),grade:()=>0,
  startS:4,startD:0,urban:[[0,800]],cityBlocks:true,land:()=>'urban',v19v:()=>36,rulesKeepLeft:true,rulesFirstS:34,
  tips:[],goal:'',evalParts:[V19E.close]},o));
 const L3=base({n:3,key:'story3',name:'租車流程 ③ 開出營業所',segs:[{len:14},{len:14,r:-14/V19_Q},{len:260},{len:120,r:400},{len:300}],finishS:640,parkS:630,lot:[600,660,8,30],
  rulesFirstSay:'開出營業所右轉了：日本靠左，開在中央線「左邊」',rules:[{k:'exit',s:14},{k:'limit',s:36,v:40},{k:'stop',s:420}],
  zones:[{s:0,name:'租車營業所',say:'右轉出營業所：先看右邊（近的車道）再看左邊；出去後開在中央線左邊'},{s:300,name:'第一個路口',say:'前方「止まれ」：停止線前輪胎完全停住，左右確認再走'}],
  scene:'在營業所辦好手續、檢查完車子，第一次開上日本的道路：右轉出營業所後要開在中央線左邊（台灣習慣會想開到右邊），接著是有「止まれ」的路口。',
  tips:['右轉出營業所：右轉後是「左側」車道。','「止まれ」：停止線前完全停住約 1 秒。'],goal:'靠左、止まれ停好，沒有違規是 A。'});
 const L4=base({n:4,key:'story4',name:'租車流程 ④ 還車前加滿油',segs:[{len:200},{len:150,r:500},{len:400},{len:120,r:-400},{len:300}],finishS:1100,parkS:1090,lot:[1060,1120,8,30],
  startD:LANE,startS:8,pump24:520,rulesFirstS:12,rulesFirstSay:'還車前要把油加滿：前方左側有加油站',rules:[{k:'limit',s:20,v:40}],
  zones:[{s:0,name:'往營業所的路上',say:'還車前要加滿油（滿タン返し）：營業所附近的加油站，開進去停在加油機旁'},{s:600,name:'回營業所',say:'加滿了：開回租車營業所'}],
  scene:'旅程結束要還車：日本租車大多是「滿タン返し」（加滿再還），沒加滿會被收差額加手續費。在營業所附近的加油站停好、選對油種加滿，再把車開回去。',
  tips:['加油機旁停好：油箱在哪一側看儀表板的油箱箭頭。','油種要和取車時確認的一樣；選錯會讓引擎損壞。','選「滿タン」（加滿），收據留著還車時給店員看。'],goal:'在加油機旁停好、選對油種、加滿再還車，沒有違規是 A。'});
 const L5=base({n:5,key:'story5',name:'租車流程 ⑤ 發生小擦撞時',segs:[{len:300},{len:150,r:-500},{len:500}],finishS:9999,
  startD:LANE,startS:8,bump24:260,rulesFirstS:12,rulesFirstSay:'靠左行駛',rules:[{k:'limit',s:20,v:30}],
  zones:[{s:0,name:'觀光區的小路',say:'觀光區的小路：路邊停車場常有車突然倒車或開出來'}],
  scene:'觀光區的小路上，路邊停車場的車突然倒出來，輕輕擦撞到你的車。人都沒事，這一章練的是之後該怎麼做：雙黃燈、移到安全的地方、報警、通知租車公司，不要私下和解。',
  tips:['先開雙黃燈，把車移到不妨礙交通的地方。','就算只是小擦撞，也一定要打 110 報警：沒有「交通事故證明」，保險和租車公司的補償都不能用。','接著打電話給租車公司（緊急聯絡電話在合約書或車上的貼紙）。','不要私下和解、不要在現場收錢或簽文件。'],goal:'步驟和順序都對是 A。'});
 return[L3,L4,L5];}
if(!GGROUP_T.some(g=>g[0]==='story'))GGROUP_T.push(['story','租車流程','取車檢查 → 插 ETC 卡、設定導航 → 開出營業所 → 還車前加滿油 → 發生小擦撞時：一章一章練，完成拿徽章']);GLABEL.story='租車';GGNAME.story='租車流程';
queueMicrotask(()=>{if(LEVELS.some(l=>l.key==='story3'))return;try{for(const lv of g24StoryLevels()){G19_GROUP[lv.key]='story';LEVELS.push(lv);USE[lv.key]=['油門','煞車','方向盤'];}
  try{g19Regroup();}catch(e){}}catch(e){__elog(e,'g24 story lv');console.error(e);}});
function g24StoryStart(id,opt){const ch=g24StoryCh(id);if(!ch)return null;G24S.cur=ch.id;G24S.state=g24ChNew(ch);opt=opt||{};
 if(ch.type==='drive'){const i=LEVELS.findIndex(l=>l.key===ch.key);if(i<0)return null;openBrief(i);if(opt.go){startRun();}return{type:'drive',level:ch.key,index:i};}
 return{type:'ui',steps:ch.steps,spots:G24S.state.spots,fuels:Object.keys(G24_FUEL_N).map(k=>({k,n:G24_FUEL_N[k]})),nav:ch.nav||null};}
function g24StoryRunStart(){const lv=LEVELS[levelIdx];if(!lv||!lv.storyCh)return;if(G24S.cur!==lv.storyCh||G24S.state.done){G24S.cur=lv.storyCh;G24S.state=g24ChNew(g24StoryCh(lv.storyCh));}const s=G24S.state;s.bump=false;s.pumpStop=false;s.stepT=0;s.step=0;s.mistakes=[];s.done=false;s.log=[];}
// 開車章節每格：④ 在加油機停好 → 等 UI 選油種、加滿；⑤ 擦撞 → 雙黃燈 → 移到安全處 → 打電話 → 不和解
function g24StoryTick(dt){const lv=L;if(!lv||!lv.storyCh||state!=='run')return;const s=G24S.state,c=sim,ch=g24StoryCh(lv.storyCh);if(!s||s.done&&ch.type!=='drive')return;const step=g24StepId(),auto=guide.demo||G24S.auto;
 if(ch.key==='story4'){const X=lv.pump24;
  if(step==='pump'&&Math.abs(c.s-X)<6&&c.d>2.0&&c.speed<0.3){s.stepT+=dt;if(s.stepT>0.8){g24Next();coach('停好了：選油種（和取車時一樣），再選「滿タン」','info',3,4);}}
  if(step==='pump'&&c.s>X+15&&!s.missPump){s.missPump=true;g24Miss('沒有停進加油站（沒加滿就還車）');s.step=3;}
  if(auto&&step==='fuel'&&s.stepT>1.5)g24StoryAct('fuel',{type:g24FuelOf()});if(auto&&step==='full')g24StoryAct('full',{amount:'full'});
  if(step==='fuel'||step==='full')s.stepT+=dt;
  if(step==='return'&&c.s>=lv.finishS-30&&!s.returned){s.returned=true;}}
 if(ch.key==='story5'){const X=lv.bump24,st=lv._st;
  if(!s.bump&&c.s>X-2){s.bump=true;c.hitVn=Math.max(c.hitVn,0.4);c.hitKind='car';gameRecEv('hit','路邊倒出來的車擦到你');try{gameHaptic('impact');}catch(e){}coach('碰！路邊倒車出來的車擦到你了。人沒事——接下來的步驟很重要','danger',4,6);s.bumpT=stats.t;}
  if(s.bump){if(step==='haz'&&c.haz){g24Next();coach('雙黃燈開了：把車慢慢移到前方路邊安全的地方停好','info',3,4);}
   if(step!=='haz'&&step==='safe'&&!c.haz){}
   if(step==='safe'){if(c.d>2.3&&c.speed<0.2&&c.s>X+5){g24Next();coach('停好了：先打 110 報警','info',3,4);}}
   if(step==='haz'&&c.speed>3&&!s.hazMiss){s.hazMiss=true;g24Miss('沒開雙黃燈就繼續開');}
   if(auto){if(step==='haz')c.haz=true;if(step==='call110')g24StoryAct('call',{to:'110'});if(step==='rental')g24StoryAct('call',{to:'rental'});if(step==='settle')g24StoryAct('settle',{accept:false});}
   if(g24StepId()==null&&!s.endT){s.endT=stats.t;}
   if(s.endT&&stats.t-s.endT>1.2&&state==='run'){finish(g24StoryEval(lv));}}}}
function g24StoryEval(lv){const s=G24S.state,m=s.mistakes.length,g=m===0?'A':m<=2?'B':'C';return{grade:g,title:lv.name+(g==='A'?'：處理得很好':'：完成'),stats:[['步驟',(s.step)+'／'+(g24StoryCh(lv.storyCh).steps||[]).length],['錯誤',m+' 次']],lines:s.mistakes.length?s.mistakes.map(x=>'✗ '+x):['每一步都做對了：雙黃燈 → 安全的地方 → 110 → 租車公司 → 不私下和解。']};}
// 開車章節結束：④ 要加過油；記錄成績
{const _fi=finish;finish=function(res){try{const lv=L;if(lv&&lv.storyCh&&res&&!guide.demo&&!guide.quiet){const s=G24S.state;
  if(lv.storyCh===4&&!s.fuelDone){g24Miss('沒有加滿油就還車');}const g=g24StoryFinish(res);res.grade=g;res.storyBadge=g!=='X';if(s.mistakes.length)res.lines=(res.lines||[]).concat(s.mistakes.map(x=>'✗ '+x));}
  else if(lv&&lv.storyCh&&res&&guide.demo){const s=G24S.state;s.demoGrade=s.mistakes.length?'B':res.grade;}}catch(e){__elog(e,'g24 story finish');}return _fi.apply(this,arguments);};}
window.__v24story={chapters:G24_STORY.map(c=>({id:c.id,key:c.key,title:c.title,type:c.type,goal:c.goal,steps:c.steps||null})),scratches:G24_SCR,fuels:G24_FUEL_N,
 start:g24StoryStart,act:g24StoryAct,state(){const ch=g24StoryCh(G24S.cur);return ch?Object.assign({chapter:ch.id,key:ch.key,stepId:g24StepId(),answerFuel:g24FuelOf()},JSON.parse(JSON.stringify(G24S.state))):null;},
 result:id=>{const ch=g24StoryCh(id);return ch?G24S.res[ch.key]||null:null;},badges(){const r=G24_STORY.map(c=>({id:c.id,title:c.title,grade:(G24S.res[c.key]||{}).grade||null,badge:!!G24S.res[c.key]&&G24S.res[c.key].grade!=='X'}));return{chapters:r,all:r.every(x=>x.badge)};},
 reset(){G24S.res={};g24StorySave();},set auto(v){G24S.auto=!!v;},get auto(){return G24S.auto;}};

/* ---------- 測試掛勾 ---------- */
{const _gb=gameBoot;gameBoot=function(){const r=_gb.apply(this,arguments);try{window.__dojo.g24={G24,G24EV,G24S,G24_CARS,G24_VAR,G24_PARTS,g24ApplySeason,g24SeasonFor,g24WindAt,g24EvState,g24FuelOf,
  carH:()=>g24CarH(),VEH:()=>VEH,placeSim:(s,d,u,dpsi)=>placeSim(s,d,dpsi||0,u||0),surfAt:(s,d)=>surfAt(s,d),st:()=>L&&L._st,G23:()=>G23,lv:()=>L,setCar:k=>{settings.car=k;ensurePlayerCar();resetSim();},
  wall:(s,d)=>{const r=wallAt(s,d);return r?WA.kind:null;},finish:r=>finish(r)};}catch(e){__elog(e,'g24 hooks');}return r;};}
