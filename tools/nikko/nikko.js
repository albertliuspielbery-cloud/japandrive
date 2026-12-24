/* ===== [1.5-NIKKO] 新路線「日光いろは坂」兩關：上山（第二いろは坂）＋下山（第一いろは坂）（秋天；熱門路線 group:'trip'，完整版才能玩） =====
   使用者核准方案 B（設計預覽 /home/claude/out15/nikko/）：兩關、48 彎全做（彎與彎之間縮短）、完整版、原創いろは牌、速限 40、第 2 關同一天傍晚。
   照 [1.3-FUJI]／[1.4-KYOTO] 的作法（v19Lv＝ROUTE_COMMON＋visLv:'trip'），key 'nikko'、'nikko2' 不在 IAP_FREE＝完整版。
   第 1 關「いろは坂・上山」（清晨）：馬返 → 第二いろは坂 20 彎「い～ね」（上山專用、兩車道）→ 明智平（停車場排隊）→ 中禪寺湖畔 → 華嚴瀑布停車場。
     事件：觀光巴士在彎道用兩條車道（跟在後面、彎裡不並排）、明智平排隊的車和巴士（從右車道慢慢超過）、濕落葉、背陰處結霜、明智平一帶的霧。
   第 2 關「いろは坂・下山」（傍晚）：中禪寺溫泉（斑馬線）→ 第一いろは坂 28 彎「な～ん」（下山專用、一車道）→ 馬返 → 清滝 → 日光市區（紅燈、斑馬線）→ 停車場。
     事件：長下坡 B 檔、慢慢下山的觀光巴士（一車道不能超車；巴士轉彎用整個路寬）、最急的「し」「ゑ」彎、霧、濕落葉。
   猴子：交給 [1.5-MONKEY]。這裡只在 lv.nk.MK 呼叫 window.__dojo.mk15.route(lv,{s,side})、評分呼叫 mk15.evalPart(st)；沒有那段就跳過。
   幾何（遊戲內壓縮）：髮夾彎＝180° 圓弧（半徑 11～18 m），彎與彎之間 30～90 m 直線，左右交替 → 路一層疊一層。
   地形（v19 地形的「每點往兩側鋪」碰到疊起來的路會互相穿過）→ 日光自己算：整片山坡一個高度函數 Hf（附近路點的高度＋整體坡度×距離，
     距離加權），每一點往兩側鋪到「兩層路中間」或「髮夾彎圓心」，其他方向鋪到 220 m（最後一欄往下拉到谷底，不留懸空的邊）；市區／停車場用 urban 斷面、湖邊用富士的湖岸斷面。
     v19TerrAt 用同一份斷面（樹、標誌、路邊東西的高度一致）。
   效能：いろは牌 48 面一張 atlas（每關 2 個 draw call）、落葉 1 個 InstancedMesh、山坡的楓樹 1 個 InstancedMesh（標準畫質畫六成）、湖 1 個、
     明智平（停車場＋停的車＋車站＋閘門）合成 2 個網格。山路不放路燈。
   載入時建立的 THREE 物件走自己的 rng，不吃遊戲的 Math.random。 */
const NK={err:0,prof:null,ptsRef:null,lvRef:null,atlas:null,leafMat:null,trees:0,treeIM:null,leafIM:null,signN:0,cleared:0};
const NK_KANA='いろはにほへとちりぬるをわかよたれそつねならむうゐのおくやまけふこえてあさきゆめみしゑひもせすん';
const NK_KEYS=new Set(['nikko','nikko2']);
function nkIs(lv){return!!(lv&&NK_KEYS.has(lv.key));}
VIS4_MIX.nikko={con:[[0,.45],[6,.45],[5,.1]],toDec:.45,dec:[[15,.6],[16,.4]],und:[[21,.5],[24,.3],[22,.2]],snow:0};
VIS4_MIX.nikko2=VIS4_MIX.nikko;
F24_REG.nikko={con:[['cedar',.6],['larch',.4]],brd:[['maple',.65],['ginkgo',.1],['broad',.25]]};
{const _r=f24Region;f24Region=function(lv){if(nkIs(lv))return'nikko';return _r(lv);};}
for(const k of NK_KEYS){G20_REGION[k]='日光';GTOPIC[k]='日光';}
USE.nikko=['油門','煞車','方向盤'];USE.nikko2=['B檔','煞車','方向盤'];
/* ---------- 路線產生器：前段＋髮夾彎＋後段 ---------- */
// spec：{pre:[segs], R:[每彎半徑], leg:[每彎後的直線], dir0, kana0, post:[segs]}；回傳 segs 與彎的位置
function nkMake(spec){const segs=spec.pre.slice(),arcs=[];let a=0;for(const sg of segs)a+=sg.len;let dir=spec.dir0;const HP0=a;
 for(let i=0;i<spec.R.length;i++){const L0=Math.round(Math.PI*spec.R[i]),r=L0/Math.PI;segs.push({len:L0,r:dir*r});arcs.push({s0:a,s1:a+L0,i,k:spec.kana0+i,dir,R:r});a+=L0;
  if(i<spec.R.length-1){segs.push({len:spec.leg[i]});a+=spec.leg[i];}dir=-dir;}
 const HPEND=a;for(const sg of spec.post){segs.push(sg);a+=sg.len;}return{segs,arcs,HP0,HPEND,total:a};}
function nkArcAt(lv,s){for(const q of lv.nk.arcs)if(s>=q.s0&&s<=q.s1)return q;return null;}
// 兩個髮夾彎之間的直線短於 26 m：回傳下一個彎（速度照彎道）
function nkShortLeg(lv,s){const A=lv.nk.arcs;for(let i=0;i<A.length-1;i++){if(s>A[i].s1&&s<A[i+1].s0)return A[i+1].s0-A[i].s1<26?A[i+1]:null;}return null;}
function nkNextArc(lv,s){for(const q of lv.nk.arcs)if(q.s0>=s)return q;return null;}
// 路面：髮夾彎多半是濕落葉；第 1 關清晨上段背陰處結霜（白天是濕的）
function nkSurf(lv,s){const E=lv.nk;if(s<E.HP0-8||s>E.HPEND+6)return'dry';const q=nkArcAt(lv,s)||nkArcAt(lv,s+6)||nkArcAt(lv,s-4);if(!q)return'dry';
 if(E.frost&&E.frost.includes(q.i))return fjFrosty()?'frost':'wet';if(E.leafOn)return E.leafOn.includes(q.i)?'leaves':'dry';return E.leafSkip&&E.leafSkip.includes(q.i)?'dry':'leaves';}
/* ---------- 第 1 關：馬返 → 中禪寺湖（第二いろは坂・上山） ---------- */
// [1.5] 使用者決定兩關都縮短到玩家約 5 分鐘：48 彎全留，彎與彎之間的直線、巴士那段、明智平前後、市區段縮短
// 第 1 關上坡的濕落葉只放在 7 個彎（每個彎都有的話一路防滑介入、爬得太慢）
function nkRoute1(){const R=[14,13,14,13,13,14,15,13,14,13,13,14,13,14,13,14,14,13,14,14],
  leg=[18,20,16,22,16,18,44,16,20,16,18,20,16,18,16,20,16,18,20];
 const L0=40,AK=110,C1=40,TU=165,C2=35,ON=180;
 const G=nkMake({pre:[{len:45},{len:40,r:-260},{len:40}],R,leg,dir0:-1,kana0:0,post:[{len:L0},{len:AK},{len:C1,r:240},{len:TU},{len:C2,r:-260},{len:ON}]});
 const E={arcs:G.arcs,HP0:G.HP0,HPEND:G.HPEND,kana0:0,up:true};const P0=G.HPEND,PT=P0+L0+AK+C1;
 E.AKE={Q:P0+L0+30,P0:P0+L0+50,P1:P0+L0+105,GATE:P0+L0+44};   // 明智平：排隊的車停在左車道（Q～Q+14），停車場在左側
 E.TUN=[2*Math.round((PT+12)/2),2*Math.round((PT+12)/2)+146];E.TWO=PT+TU+C2+20;E.LAKE=[E.TWO-10,G.total];E.LOT=[G.total-110,G.total-20];E.SLOT={s:G.total-60,d:6.4};
 E.MK=(G.arcs[6].s1+G.arcs[7].s0)/2;E.BUS=16;E.fog=[G.arcs[15].s0-20,E.AKE.P1+20];E.frost=[14,17];E.leafSkip=[];E.leafOn=[1,4,7,10,12,16,18];E.oneWay=[[0,E.TWO]];E.urban=[];E.urbanL=[[E.TWO-20,E.LOT[0]-6]];
 const gr=s=>{if(s<G.HP0-60)return .02;if(s<G.HP0)return .05;for(const q of G.arcs)if(s>=q.s0&&s<q.s1)return .035;if(s<G.HPEND)return .065;const t=s-G.HPEND;return t<L0?.05:t<L0+AK?.005:t<L0+AK+C1?.01:t<L0+AK+C1+TU?.02:t<L0+AK+C1+TU+C2?0:-.005;};
 const lv=v19Lv({key:'nikko',name:'いろは坂・上山',tag:'路線 · 日光',cardN:'N',region:'nikko',lat:36.74,lng:139.55,season:'autumn',tod:'dawn',weather:'clear',
  short:'秋天清晨的日光：第二いろは坂 20 個髮夾彎（上山專用的兩車道），彎道裡用兩條車道的觀光巴士、濕落葉和背陰處的霜、明智平的霧和排隊車，最後停進華嚴瀑布旁的停車場。',
  segs:G.segs,surf:s=>nkSurf(lv,s),grade:gr,shade:[],crossings:[],nk:E,
  startS:8,finishS:E.SLOT.s+20,parkS:E.LOT[0]-6,slot:E.SLOT,lot:[E.LOT[0]+2,E.LOT[1]-2,9.2,26],tunnel:{s0:E.TUN[0],s1:E.TUN[1]},
  fogZones:[{s0:E.fog[0],s1:E.fog[1],d:.03}],
  v19v:s=>nkV1(lv,s),
  signs:[{s:30,sym:'onewayU',plate:'第二いろは坂',say:'第二いろは坂：上山專用的單行道，兩條車道都往上'},
         mk15Sign(80,'tsuR'),mk15Sign(130,'monkey'),
         {s:E.fog[0]-40,sym:'slip',plate:'凍結注意',say:'路標「凍結注意」：上段背陰處清晨會結霜，路面發白就放慢'}],
  zones:[{s:0,name:'馬返・第二いろは坂入口',say:'第二いろは坂：上山專用的單行道、兩車道。走左側車道，超車才用右側；彎道裡不要換車道'},
         {s:G.HP0-10,name:'第二いろは坂（20 彎）',say:'每個彎都有一面「いろは」牌：彎前的直線就減速到 20 左右，彎裡不踩煞車，眼睛看彎的出口'},
         {s:E.fog[0],name:'上段：背陰處、霧',say:'上段背陰處清晨會結霜，明智平一帶常起霧：放慢，看路邊的白線'},
         {s:E.AKE.Q-80,name:'明智平',say:'明智平停車場（看華嚴瀑布的纜車站）：紅葉季常排隊。不進去就從右車道慢慢超過排隊的車'},
         {s:E.TUN[0]-60,name:'明智平之後（隧道）',say:'過了明智平還是上山專用的單行道：進隧道前開大燈，隧道裡不換車道'},
         {s:E.TWO-30,name:'中禪寺溫泉',say:'第二いろは坂到這裡結束：溫泉街這一小段是雙向道路，靠左行駛。右邊就是中禪寺湖'},
         {s:E.LOT[0]-40,name:'華嚴瀑布停車場',say:'快到了：左側是華嚴瀑布的停車場，慢慢開，停進黃色框的停車格'}],
  rulesKeepLeft:true,rulesFirstS:20,rulesFirstSay:'第二いろは坂：兩條車道都往上，平常走左側車道',
  rules:[{k:'limit',s:20,v:40}],
  scene:'秋天清晨從日光市區開到馬返，接著上第二いろは坂：上山專用的單行道、兩車道，20 個髮夾彎每個都有一面「いろは」牌（い～ね）。前面的觀光巴士轉彎時會用到兩條車道；上段背陰處的濕落葉和霜很滑，明智平一帶常起霧，停車場入口排著等著進去的車。過了明智平還是上山專用的單行道，穿過山裡的隧道，到中禪寺溫泉才看得到中禪寺湖；終點是華嚴瀑布旁的停車場。預設夏季胎。',
  tips:['第二いろは坂是上山專用的單行道：兩條車道都往上，中間的白虛線是車道線，不是中央線。平常走左側，超車才用右側。',
        '髮夾彎：彎前的直線就減速到 20 左右，彎裡不踩煞車、不換車道，眼睛看彎的出口。',
        '大巴士轉髮夾彎要用到兩條車道：在彎前跟在後面等它轉完，不要從旁邊或內側鑽過去。',
        '背陰處的濕落葉和清晨的霜很滑：路面發白、有落葉就提早減速，不急煞、不急打方向。',
        '起霧：開大燈，放慢到 30 左右，看路邊的白線。',
        '明智平停車場滿了就不要停在路上等：不進去就從右車道慢慢超過排隊的車。',
        '日光的猴子不要餵、不要開窗，也不要停在路上拍照。'],
  goal:'安全抵達華嚴瀑布停車場並停進停車格、沒有違規。髮夾彎入彎 ≤25、彎道裡不換車道、不和巴士在彎道並排、經過明智平排隊車 ≤30、濕落葉 ≤25、結霜 ≤20、霧中 ≤35、經過猴子 ≤15 是 A。',
  evalParts:[NKE_hp,NKE_lane,NKE_bus1,NKE_ake,NKE_leaf,NKE_frost,NKE_fog,FJE_slot,V19E.close],
  v19extra(lv){nkBuild(lv);}});
 lv.mk15=[{s:E.MK,side:1,n:4,kind:'mix',rail:{d:4.3,y:.92}}];
 lv.land=(s,side)=>nkLand(lv,s,side);lv.noRail=(s,side)=>nkNoRail(lv,s,side);lv.gpY=nkMinY(lv)-8;lv.gpCol=0x3e3a2a;return lv;}
function nkV1(lv,s){const E=lv.nk;if(s>=E.LOT[0]-10)return 12;if(s>E.TWO-30)return 30;if(s>E.TUN[0]-40&&s<E.TUN[1]+20)return 36;
 if(s>E.AKE.Q-50&&s<E.AKE.Q+40)return 26;if(s>E.HPEND+20)return 36;
 const q=nkArcAt(lv,s)||nkArcAt(lv,s+4)||nkShortLeg(lv,s);if(q)return E.frost.includes(q.i)?17:20;
 if(s>=E.fog[0]&&s<=E.fog[1])return 30;return s<E.HP0-60?36:34;}
/* ---------- 第 2 關：中禪寺湖 → 日光（第一いろは坂・下山） ---------- */
function nkRoute2(){const R=[12,12,12,13,12,12,12,12,13,12,12,12,12,12,13,12,12,12,12,12,12,10.5,10.5,12,12,12,13,12],
  leg=[11,10,12,10,10,12,11,10,11,34,10,10,12,11,10,12,11,10,11,10,12,10,11,10,12,10,11];
 const G=nkMake({pre:[{len:80},{len:32,r:-22},{len:60}],R,leg,dir0:1,kana0:20,post:[{len:40},{len:35,r:300},{len:80},{len:35,r:-500},{len:190}]});
 const E={arcs:G.arcs,HP0:G.HP0,HPEND:G.HPEND,kana0:20,up:false};const P0=G.HPEND;
 E.STOP=P0+24;E.TWO=P0+40;E.CITY=[P0+40+35+80,G.total];E.X=E.CITY[0]+60;E.CW=E.CITY[0]+100;E.LOT=[G.total-110,G.total-20];E.SLOT={s:G.total-60,d:6.4};
 E.MK=(G.arcs[9].s1+G.arcs[10].s0)/2;E.BUS=21;E.SHARP=[21,22];E.fog=[G.HP0-30,G.arcs[5].s1];E.frost=[];E.leafSkip=[1,6,13,18,25];
 E.oneWay=[[G.HP0-75,E.TWO]];E.urban=[[0,75],[E.CITY[0],E.LOT[0]-15]];
 const gr=s=>{if(s<G.HP0-90)return -.01;if(s<G.HP0)return -.04;for(const q of G.arcs)if(s>=q.s0&&s<q.s1)return -.05;if(s<G.HPEND)return -.085;const t=s-G.HPEND;return t<40?-.05:t<155?-.03:-.008;};
 const lv=v19Lv({key:'nikko2',name:'いろは坂・下山',tag:'路線 · 日光',cardN:'N',region:'nikko',lat:36.74,lng:139.55,season:'autumn',tod:'dusk',weather:'clear',
  short:'秋天傍晚的日光：第一いろは坂 28 個髮夾彎（下山專用的一車道），長下坡用 B 檔、前面慢慢下山的觀光巴士不能超、最急的「し」「ゑ」彎、霧和濕落葉，最後開進日光市區停車。',
  segs:G.segs,surf:s=>nkSurf(lv,s),grade:gr,shade:[],crossings:[E.X],CW:E.CW,obstacle:{s:E.X-5.5,d:LANE,trigger:0,kind:'car'},nk:E,
  startS:8,finishS:E.SLOT.s+20,parkS:E.LOT[0]-6,slot:E.SLOT,lot:[E.LOT[0]+2,E.LOT[1]-2,9.2,26],
  urban:E.urban,cityBlocks:true,blockK:.5,roofCol:0x4e5156,
  fogZones:[{s0:E.fog[0],s1:E.fog[1],d:.035}],
  v19v:s=>nkV2(lv,s),
  signs:[{s:G.HP0-80,sym:'onewayU',plate:'第一いろは坂',say:'第一いろは坂：下山專用的單行道，只有一條車道，不能超車'},
         {s:G.HP0-60,sym:'down',plate:'下り坂 8%',say:'路標「下り坂 8%」：前方長下坡，現在就換 B 檔，不要一路踩煞車'},
         mk15Sign(G.HP0-40,'tsuL'),mk15Sign(G.HP0-20,'monkey'),
         {s:E.TWO+15,sym:'j_twoway',plate:'二方向交通',say:'路標「二方向交通」：單行道到這裡結束，對向車會從右邊來，靠左開'},
         {s:E.CW-28,sym:'xwalk',plate:'横断歩道',say:'前方斑馬線：觀光客多，有人要過就停車'}],
  zones:[{s:0,name:'中禪寺溫泉',say:'中禪寺溫泉：觀光客多，慢慢開。傍晚天色暗得快，提早開大燈'},
         {s:G.HP0-95,name:'第一いろは坂（28 彎）',say:'第一いろは坂：下山專用的一車道，不能超車。長下坡先換 B 檔，彎前的直線就減速'},
         {s:G.arcs[20].s0-40,name:'最急的「し」「ゑ」',say:'前方是最急的「し」「ゑ」兩個彎：降到 15，彎裡不煞車'},
         {s:P0,name:'馬返',say:'馬返：いろは坂到這裡結束。公車站有巴士停靠，經過時放慢'},
         {s:E.TWO,name:'清滝（雙向道路）',say:'這裡開始是雙向道路：靠左行駛，對向有車'},
         {s:E.CITY[0],name:'日光市區',say:'日光市區：號誌路口、斑馬線的觀光客多，速限 40'},
         {s:E.LOT[0]-40,name:'日光市區停車場',say:'快到了：左側是停車場，慢慢開，停進黃色框的停車格'}],
  rulesKeepLeft:true,rulesFirstS:20,rulesFirstSay:'中禪寺溫泉：日本靠左行駛，開在中央線左邊',
  rules:[{k:'limit',s:20,v:30},{k:'limit',s:G.HP0-100,v:40},{k:'limit',s:E.CITY[0]+10,v:40}],
  scene:'同一天傍晚從華嚴瀑布的停車場出發，經過中禪寺溫泉，從二荒橋前下第一いろは坂：下山專用的一車道，28 個髮夾彎（な～ん），一路下坡要用 B 檔，不然煞車會過熱。前面慢慢下山的觀光巴士不能超，最急的是「し」「ゑ」兩個彎。下到馬返之後是雙向道路，經過清滝進日光市區，終點是市區的停車場。預設夏季胎。',
  tips:['第一いろは坂是下山專用的一車道：不能超車，前面慢就跟著，保持車距。',
        '長下坡：下坡前就換 B 檔（有的車是 S、2 或 L），讓引擎拖住速度；一路踩煞車會過熱失靈。',
        '髮夾彎：彎前的直線就減速，最急的「し」「ゑ」降到 15，彎裡不煞車。',
        '大巴士轉彎要用整個路寬：跟在後面，不要從旁邊鑽。',
        '傍晚起霧：開大燈、放慢到 30 左右，看路邊的白線。濕落葉很滑，彎前就減速。',
        '下到馬返之後是雙向道路：靠左行駛。市區斑馬線有人就停車。'],
  goal:'安全抵達日光市區的停車場並停進停車格、沒有違規。髮夾彎入彎 ≤25、下坡 B 檔六成以上時間、沒有超車、濕落葉 ≤25、霧中 ≤35、經過猴子 ≤15、讓行人是 A。',
  evalParts:[NKE_hp,NKE_bg,NKE_bus2,NKE_leaf,NKE_fog,V19E.ped,FJE_slot,V19E.close],
  v19extra(lv){nkBuild(lv);}});
 lv.mk15=[{s:E.MK,side:1,n:3,kind:'road',rail:{d:4.3,y:.92}}];
 lv.land=(s,side)=>nkLand(lv,s,side);lv.noRail=(s,side)=>nkNoRail(lv,s,side);lv.gpY=nkMinY(lv)-8;lv.gpCol=0x3e3a2a;return lv;}
function nkV2(lv,s){const E=lv.nk;if(s>=E.LOT[0]-10)return 12;if(s<E.HP0-100)return 30;
 if(s>E.CITY[0]-20)return 36;if(s>E.HPEND)return s<E.TWO?28:42;
 const q=nkArcAt(lv,s)||nkArcAt(lv,s+4)||nkShortLeg(lv,s);if(q)return E.SHARP.includes(q.i)?14:19;
 if(s>=E.fog[0]&&s<=E.fog[1])return 28;return 32;}
// 整條路的最低點（建 pts 之前從 segs＋grade 算；地面大平面放在下面 8 m）
function nkMinY(lv){let y=0,m=0,s=0;for(const sg of lv.segs){const n=Math.round(sg.len);for(let i=0;i<n;i++){y+=lv.grade(s+.5);s++;m=Math.min(m,y);}}return m;}
/* ---------- 評分 ---------- */
function NKE_hp(st){if(st.hpMax==null)return null;const m=st.hpMax;return{line:'髮夾彎入彎最高時速 '+m.toFixed(0)+'。'+(m<=25?'每個彎前都有減速，很好。':'太快了：髮夾彎要在彎前的直線就減速到 20 左右，彎裡不踩煞車。'),stat:['入彎最高時速',m.toFixed(0)],a:m<=25,b:m<=32};}
function NKE_lane(st){const n=st.laneArc||0;return{line:n?'在彎道裡換了 '+n+' 次車道：髮夾彎裡看不到旁邊的車，換車道要在直線上。':'彎道裡沒有換車道，很好。',stat:['彎道換車道',n+' 次'],a:!n,b:n<=1};}
function NKE_bus1(st){if(!st.busSeen)return null;const v=!!st.busSide;return{line:v?'巴士在彎道裡用兩條車道轉彎時，你開到它旁邊了：大車轉髮夾彎會壓到隔壁車道，要在彎前跟在後面等它轉完。':'巴士轉彎時一直跟在後面，很好。',stat:['和巴士並排',v?'有':'沒有 ✓'],a:!v};}
function NKE_ake(st){if(st.akeV==null)return null;const m=st.akeV;return{line:'經過明智平排隊車的時速 '+m.toFixed(0)+'。'+(m<=30?'有放慢，很好：排隊的車可能突然切出來。':'太快了：排隊的車和下車的人可能突然出來，經過時放慢到 30 以下。'),stat:['經過排隊車時速',m.toFixed(0)],a:m<=30,b:m<=40};}
function NKE_leaf(st){if(st.leafMax==null)return null;const m=st.leafMax;return{line:'濕落葉路面最高時速 '+m.toFixed(0)+'。'+(m<=25?'有放慢，很好。':'太快了：濕落葉和濕的鐵板一樣滑，彎前就要減速。'),stat:['濕落葉最高時速',m.toFixed(0)],a:m<=25,b:m<=32};}
function NKE_frost(st){if(st.frostMax==null)return null;const m=st.frostMax;return{line:'結霜路面最高時速 '+m.toFixed(0)+'。'+(m<=20?'有放慢，很好。':'太快了：路面發白可能結霜，降到 20 以下，不急煞、不急打方向。'),stat:['結霜最高時速',m.toFixed(0)],a:m<=20,b:m<=28};}
function NKE_fog(st){if(st.fogMax==null)return null;const m=st.fogMax;return{line:'霧中最高時速 '+m.toFixed(0)+'。'+(m<=35?'有放慢，很好。':'霧裡看不到彎道：開大燈，放慢到 30 左右，看路邊的白線。'),stat:['霧中最高時速',m.toFixed(0)],a:m<=35,b:m<=45};}
function NKE_bg(st){if(!(st.dT>4))return null;const r=(st.bT||0)/st.dT;return{line:'下坡時 B 檔使用率 '+Math.round(r*100)+'%。'+(r>=.6?'很好，引擎幫你拖住了車速。':'太低了：長下坡一路踩煞車，煞車會過熱失靈。下坡前就換 B 檔。'),stat:['下坡 B 檔',Math.round(r*100)+'%'],a:r>=.6,b:r>=.3};}
function NKE_bus2(st){if(!st.busSeen)return null;const v=!!st.passBus;return{line:v?'你在一車道的下山路上超過了巴士：第一いろは坂不能超車，前面慢就跟著。':'一直跟在慢慢下山的巴士後面，沒有硬超，很好。',stat:['超車',v?'有':'沒有 ✓'],a:!v,b:true};}   // b:true：違規（nopass）本身已經拿掉 A，不重複扣到 C（同京都 KYE_bus）
/* ---------- 地形：整片山坡一個高度函數（路疊起來也不會互相穿過） ---------- */
function nkInR(rs,s){for(const r of rs)if(s>=r[0]&&s<=r[1])return true;return false;}
function nkProf(lv){if(NK.prof&&NK.ptsRef===pts&&NK.lvRef===lv)return NK.prof;NK.ptsRef=pts;NK.lvRef=lv;const E=lv.nk,N=pts.length,seed=lv.key.length*131+7;
 const cell=10,G=new Map(),key=(i,j)=>i*100003+j;
 for(let k=0;k<N;k++){const q=pts[k],kk=key(Math.floor(q.x/cell),Math.floor(q.z/cell));let a=G.get(kk);if(!a)G.set(kk,a=[]);a.push(k);}
 const near=(x,z,rad,fn)=>{const i0=Math.floor((x-rad)/cell),i1=Math.floor((x+rad)/cell),j0=Math.floor((z-rad)/cell),j1=Math.floor((z+rad)/cell);for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const a=G.get(key(i,j));if(a)for(const k of a)fn(k);}};
 // 整體坡度：髮夾彎段路點的最小平方平面 y＝a·x＋b·z＋c
 let n=0,sx=0,sz=0,sy=0,sxx=0,szz=0,sxz=0,sxy=0,szy=0;for(let k=0;k<N;k+=2){const q=pts[k];if(q.s<E.HP0||q.s>E.HPEND)continue;n++;sx+=q.x;sz+=q.z;sy+=q.y;sxx+=q.x*q.x;szz+=q.z*q.z;sxz+=q.x*q.z;sxy+=q.x*q.y;szy+=q.z*q.y;}
 const mx=sx/n,mz=sz/n,my=sy/n,cxx=sxx/n-mx*mx,czz=szz/n-mz*mz,cxz=sxz/n-mx*mz,cxy=sxy/n-mx*my,czy=szy/n-mz*my,det=cxx*czz-cxz*cxz||1;
 const ga=(cxy*czz-czy*cxz)/det,gb=(czy*cxx-cxy*cxz)/det,gc=my-ga*mx-gb*mz;NK.grad=[ga,gb];
 const W0=1/Math.pow(3600,1.5);let minY=1e9;for(const p of pts)minY=Math.min(minY,p.y);const floor=(lv.gpY??minY-8)+.6;
 const Hf=(x,z)=>{let sw=W0,sh=W0*(ga*x+gb*z+gc);near(x,z,60,k=>{if(k&1)return;const q=pts[k],dx=x-q.x,dz=z-q.z,d2=dx*dx+dz*dz;if(d2>3600)return;const w=1/Math.pow(d2+16,1.5);sw+=w;sh+=w*(q.y+ga*dx+gb*dz);});return Math.max(floor,sh/sw);};
 const other=(x,z,r,rad)=>{let b=1e18;near(x,z,rad,k=>{if(Math.abs(k-r)<25)return;const q=pts[k],d2=(x-q.x)**2+(z-q.z)**2;if(d2<b)b=d2;});return Math.sqrt(b);};
 // 每一點兩側的地形終點；相鄰兩點的終點差 ≤4 m（不然長長的細三角形會像一條線浮在空中）
 const EE=[new Float32Array(N),new Float32Array(N)],MID=[new Uint8Array(N),new Uint8Array(N)],KIND=[[],[]];
 for(let r=0;r<N;r++){const p=pts[r],q=nkArcAt(lv,p.s),ch=Math.cos(p.h),sh=Math.sin(p.h);
  for(let si=0;si<2;si++){const side=si?-1:1,nx=side*ch,nz=-side*sh;let dEnd=220,mid=0,kind='grass';
   if(nkInR(E.urban,p.s)||(side>0&&E.urbanL&&nkInR(E.urbanL,p.s))||(side>0&&p.s>=E.LOT[0]-6&&p.s<=E.LOT[1]+6)||(side>0&&E.AKE&&p.s>=E.AKE.P0-12&&p.s<=E.AKE.P1+12))kind='urban';else if(E.LAKE&&side<0&&p.s>=E.LAKE[0]&&p.s<=E.LAKE[1])kind='coast';
   if(q&&q.dir===side){dEnd=q.R;mid=1;}else if(p.curv*side>1/400){dEnd=Math.min(dEnd,.95/Math.abs(p.curv));mid=1;}
   for(let d=6;d<=dEnd;d+=3){const o=other(p.x+nx*d,p.z+nz*d,r,12);if(o<12){dEnd=Math.max(7,Math.min(dEnd,(d+o)/2+.8,d));mid=1;break;}}
   EE[si][r]=dEnd;MID[si][r]=mid;KIND[si][r]=kind;}}
 for(let si=0;si<2;si++){const e=EE[si];for(let r=1;r<N;r++)e[r]=Math.min(e[r],e[r-1]+4);for(let r=N-2;r>=0;r--)e[r]=Math.min(e[r],e[r+1]+4);}
 const P=[[],[]];
 for(let r=0;r<N;r++){const p=pts[r],ch=Math.cos(p.h),sh=Math.sin(p.h),inX=inCrossing(p.s);
  for(let si=0;si<2;si++){const side=si?-1:1,nx=side*ch,nz=-side*sh,kind=KIND[si][r];
   if(kind==='urban'||kind==='coast'){const B=kind==='urban'?V19_PROF.urban:FJ_PROF,D=B.D.map(d=>Math.min(d,Math.max(5,EE[si][r]))),H=B.H.slice();
    for(let c=0;c<12;c++){if(D[c]<=D[c-1])D[c]=D[c-1]+.05;if(inX&&D[c]<40)H[c]=c===0?.03:0;}P[si].push({D,H,up:false,kind});continue;}
   const dEnd=EE[si][r],mid=MID[si][r],D=[3.85,4.05,4.5],H=[.04,-.12,.05],tz=nkTunZ(E,p.s);
   for(let c=3;c<12;c++){const t=(c-2)/9;let d=4.5+(dEnd-4.5)*Math.pow(t,1.3);if(tz&&c<11)d=Math.min(c===3&&tz.inT?5.02:NK_TCOL[c-3],dEnd-(11-c)*.5);const x=p.x+nx*d,z=p.z+nz*d;let h=Hf(x,z)-p.y;
    h=lerp(.05,h,CM.ss(4.5,9,d));const o=other(x,z,r,10);if(o<10)h-=(10-o)*.12;if(c>=4&&(c<11||!mid))h+=(vnoise(p.s*.035,c*.7+si*9,seed)-.5)*(c>=7?1.4:.5);
    if(c===11&&!mid&&dEnd>150)h=Math.min(h,floor-p.y);   // 往外鋪到底的那一欄拉到谷底（不留懸空的邊）
    if(inX&&d<40)h=0;
    if(tz&&c<11)h=tz.inT&&d<5.25?.2:Math.max(h,nkMtn(d)*tz.w,tz.f*(tz.hill+.12*(d-9)));
    D.push(d);H.push(h);}
   P[si].push({D,H,up:H[6]>.6,kind});}}
 return NK.prof=P;}
function nkLand(lv,s,side){if(!pts.length)return'grass';const P=nkProf(lv);return P[side>0?0:1][clamp(Math.round(s),0,pts.length-1)].kind;}
function nkUp(lv,s,side){if(!pts.length)return false;const P=nkProf(lv),F=P[side>0?0:1][clamp(Math.round(s),0,pts.length-1)];return F.up||F.kind==='urban';}
// 秋天的林床：落葉（咖啡、橘）、苔綠；路邊 1 格是草
const NK_FLOOR=[[.22,.16,.1],[.17,.12,.08],[.16,.19,.1],[.29,.18,.09],[.2,.2,.12]];
// 隧道穿過的山（第 1 關明智平之後）：洞口前 42 m 起兩側切土坡慢慢變高，洞身上方的山頂中間再隆起；
//   這段地形改用靠路較密的欄（第 3 欄起 5.3／6.5／9／13／19／28／42／65 m，第 5 欄固定 9 m＝山頂蓋板 nkTunHill 接上的地方）
const NK_TCOL=[5.3,6.5,9,13,19,28,42,65];
const NK_MTN=[[5.25,0],[5.3,1.2],[6.5,4.5],[9,10.6],[13,14],[19,19.5],[28,26],[42,33],[65,38],[100,32],[160,15],[240,0]];
function nkMtn(d){const A=NK_MTN;if(d<=A[0][0])return 0;for(let i=1;i<A.length;i++)if(d<=A[i][0])return lerp(A[i-1][1],A[i][1],(d-A[i-1][0])/(A[i][0]-A[i-1][0]));return 0;}
// w＝洞口外切土坡的高低（洞口前 42 m 起變高）；洞身上方：f＝離洞口 18 m 內從切土的 V 形填平成山坡，hill＝山頂高（洞口 14 m、中間 36 m）
function nkTunZ(E,s){const T=E.TUN;if(!T||s<T[0]-45||s>T[1]+42)return null;const inT=s>T[0]-1&&s<T[1]+1;
 return{w:CM.ss(T[0]-42,T[0]-2,s)*(1-CM.ss(T[1]+2,T[1]+36,s)),inT,f:inT?CM.ss(T[0],T[0]+18,s)*CM.ss(T[1],T[1]-18,s):0,hill:14+22*CM.ss(T[0],T[0]+55,s)*CM.ss(T[1],T[1]-55,s)};}
// 地形每 2 m 一列（原本 1 m）：髮夾彎疊好幾層，整片山坡同時在畫面裡；最急的彎內側半徑約 7 m，2 m 一段的弦高只有 7 cm
function nkTerrain(lv){v19RmTerrain();const N=pts.length,sea=v19SeaN(lv),seed=lv.key.length*131+7,P=nkProf(lv),NR=Math.ceil((N-1)/2)+1;
 for(const side of[1,-1]){const si=side>0?0:1;
  world.add(splitGrid(NR,12,(r2,c)=>{const r=Math.min(r2*2,N-1),p=pts[r],F=P[si][r],d=F.D[c],h=F.H[c],n2=vnoise(p.s*.12,c*1.3+si*5,seed+3),n3=vnoise(p.s*.05+c*.4,si*7+c,seed+9),k=.94+.08*n2;
   let col;if(F.kind!=='grass')col=v19Col(F.kind,c,sea,n2,h);else if(c<=2)col=v19Col('grass',c,sea,n2,0);else if(c<=3)col=mixC([.42,.42,.27],NK_FLOOR[0],.35);
   else{const a=NK_FLOOR[(n3*NK_FLOOR.length)|0],b=NK_FLOOR[(n2*NK_FLOOR.length)|0];col=mixC(a,b,.5);}
   return{x:p.x+side*d*Math.cos(p.h),y:p.y+h,z:p.z-side*d*Math.sin(p.h),c:col.map(v=>v*k),u:c/3,v:p.s/3};},MAT.terrain,80));}}
// 車燈照地面（VISG.terr）、地形高度（VISD.sides、visTerrY）：原本照「地形一列＝路線一個點」讀頂點；日光地形每 2 m 一列，
//   所以另外做一份每個路線點一列的頂點（偶數列照抄網格、奇數列取前後兩列中點＝網格欄線上的點），給這些功能讀；
//   geo 是不加進場景的替身（雪牆凹痕之類會寫頂點的功能只改到替身，日光秋天也用不到）
{const _vf=visTerrainFind;visTerrainFind=function(lv){const r=_vf.apply(this,arguments);try{if(nkIs(lv)&&!lv.pad&&!VISD.sides[0]&&!VISD.sides[1])nkVisTerr(lv);}catch(e){NK.err++;__elog(e,'nikko visTerr');}return r;};}
function nkVisTerr(lv){const N=pts.length,cols=12,sideD=[3.85,3.95,4.15,4.5,5.0,5.6,6.5,10,18,32,55];
 const grps=world.children.filter(g=>g.isGroup&&g.children[0]&&g.children[0].material===MAT.terrain);
 grps.slice(0,2).forEach((g,gi)=>{const sd=gi===0?1:-1,G0=g.children[0].geometry,SP=G0.attributes.position.array,SC=G0.attributes.color.array,NR=SP.length/3/cols;if(NR!==Math.round(NR))return;
  const pos=new Float32Array(N*cols*3),col=new Float32Array(N*cols*3);
  for(let r=0;r<N;r++){const a=Math.min(r>>1,NR-1),b=Math.min(a+1,NR-1),ia=Math.min(2*a,N-1),ib=Math.min(2*b,N-1),t=ib>ia?(r-ia)/(ib-ia):0;
   for(let k=0;k<cols*3;k++){const qa=a*cols*3+k,qb=b*cols*3+k;pos[r*cols*3+k]=SP[qa]+(SP[qb]-SP[qa])*t;col[r*cols*3+k]=SC[qa]+(SC[qb]-SC[qa])*t;}}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('color',new THREE.BufferAttribute(col,3));
  let minR=1e9;for(const p of pts)if(p.curv*sd>0)minR=Math.min(minR,1/Math.abs(p.curv));const cl=sideD.filter(d=>d<=Math.min(55,minR*.75)),useCols=Math.max(1,Math.min(cl.length,7));
  const o={side:sd,geo,pos,cols,useCols,orig:pos.slice(),ocol:col.slice(),D:new Float32Array(N),dirty0:1e9,dirty1:-1,nk:1};VISD.sides[gi]=o;VISG.terr[gi]=o;});}
{const _t=v19Terrain;v19Terrain=function(lv){if(!nkIs(lv))return _t(lv);try{return nkTerrain(lv);}catch(e){NK.err++;__elog(e,'nikko terrain');return _t(lv);}};}
// 地形網格只有偶數列：高度在前後兩個偶數列之間內插（樹、路邊的東西才貼得到網格）
{const _t=v19TerrAt;const row=(P,r,d)=>{const F=P[d>=0?0:1][r],ad=Math.abs(d);let pd=0,ph=0;for(let c=0;c<12;c++){if(F.D[c]>=ad)return pts[r].y+(c===0?F.H[0]:lerp(ph,F.H[c],(ad-pd)/Math.max(F.D[c]-pd,1e-3)));pd=F.D[c];ph=F.H[c];}return pts[r].y+ph;};
 v19TerrAt=function(lv,s,d){if(!nkIs(lv)||!pts.length)return _t(lv,s,d);const P=nkProf(lv),N=pts.length,r0=clamp(Math.floor(s/2)*2,0,N-1),r1=Math.min(r0+2,N-1),t=r1>r0?clamp((s-r0)/(r1-r0),0,1):0;
  return lerp(row(P,r0,d),row(P,r1,d),t);};}
// 山路沒有路燈（[VIS] 路燈每 45 m 一支是市區／幹道的樣子；市區段很短，也不放）
{const _b=visBuildLamps;visBuildLamps=function(lv){if(nkIs(lv)){VISL.list.length=0;VISL.im=null;VISL.glow=null;return;}return _b.apply(this,arguments);};}
// 車流：不出前車（巴士是 NPC）；對向車只在雙向的路段（第 1 關湖畔、第 2 關溫泉街與馬返以後）
function nkOneWay(lv,s){return nkInR(lv.nk.oneWay,s);}
{const _s=spawnLead;spawnLead=function(t,c){if(nkIs(L))return false;return _s(t,c);};}
{const _s=spawnOncoming;spawnOncoming=function(t,c){if(!nkIs(L))return _s(t,c);const lv=L,other=TR.cars.find(o=>o!==t&&o.dir<0&&o.active);const s=c.s+rnd(220,320);
 if(s>totalLen-5)return false;if(other&&Math.abs(other.s-s)<50)return false;
 for(let x=c.s;x<=s;x+=10)if(nkOneWay(lv,x))return false;   // 中間經過單行道就不生
 t.s=s;t.vBase=rnd(30,38)/KMH;t.v=aiSpeedCap(s,-1,t.vBase);t.active=true;t.obj.visible=true;return true;};}
// 靠左行駛：單行道（兩條車道都同方向／一車道）不檢查「沒有靠左」
{const _k=g23KlExempt;g23KlExempt=function(){const r=_k();if(r||!nkIs(L))return r;const lv=L,E=lv.nk;return nkOneWay(lv,sim.s)||(E.AKE&&sim.s>E.AKE.Q-60&&sim.s<E.AKE.Q+50)||(E.STOP&&Math.abs(sim.s-E.STOP)<20);};}
// 國家公園的山路：不放 F24 小聚落（只留市區／溫泉街）；[1.3-STREET] 不放郵筒、公車站牌、販賣機（反射鏡、路面修補照放）
{const _s=f24Settle;f24Settle=function(lv){if(!nkIs(lv))return _s(lv);return _s(Object.assign(Object.create(lv),{land:(s,side)=>lv.land(s,side)==='urban'?'urban':'forest'}));};}
{const _p=stPlan;stPlan=function(lv){const P=_p(lv);if(nkIs(lv)){P.mail=false;P.bus=false;P.vend=false;}return P;};}
// 一般關卡的隨機事件（動物、路人…）不放在日光：猴子由 [1.5-MONKEY] 接
{const _g=g23RouteEv;g23RouteEv=function(lv){const ev=_g(lv);if(nkIs(lv))return[];return ev;};}
// 停車場：規則判定不算（照京都）；停車場那一段左側的牆退到 8.7 m
{const _rc=gameRulesCompile;gameRulesCompile=function(lv){const out=_rc(lv);if(nkIs(lv)){GX.r.push([lv.nk.LOT[0],lv.nk.LOT[1]]);GX.n=GX.r.length;}return out;};}
{const _w=v19Wall;v19Wall=function(s,d){const lv=L;if(nkIs(lv)&&s>=lv.nk.LOT[0]&&s<=lv.nk.LOT[1]){if(d>8.7){WA.ax=0;WA.sgn=1;WA.p=d-8.7;WA.kind='rail';return true;}if(d>0)return false;}return _w(s,d);};}
/* ---------- 標誌：いろは牌（48 面一張 atlas）、つづら折りあり、二方向交通 ---------- */
const NK_ATL={cw:128,ch:160,cols:8};
function nkAtlas(){if(NK.atlas)return NK.atlas;const{cw,ch,cols}=NK_ATL;
 NK.atlas=canvasTex(cw*cols,1024,(g)=>{const JP='"Hiragino Mincho ProN","Noto Serif CJK JP","Noto Sans CJK JP","Noto Sans TC",serif';
  for(let i=0;i<48;i++){const x=(i%cols)*cw,y=Math.floor(i/cols)*ch;g.save();g.translate(x,y);g.scale(.5,.5);
   g.fillStyle='#4a3424';g.fillRect(0,0,256,320);g.fillStyle='#f3ecdc';g.fillRect(12,12,232,296);g.strokeStyle='#4a3424';g.lineWidth=3;g.strokeRect(20,20,216,280);
   g.strokeStyle='#c4432b';g.lineWidth=10;g.beginPath();g.arc(128,122,82,0,Math.PI*2);g.stroke();
   g.fillStyle='#1c1814';g.textAlign='center';g.textBaseline='middle';g.font='700 122px '+JP;g.fillText(NK_KANA[i],128,128);
   g.fillStyle='#4a3424';g.fillRect(44,222,168,3);g.font='700 44px "Noto Sans CJK JP","Noto Sans TC",sans-serif';g.fillText((i+1)+' / 48',128,264);g.restore();}});
 NK.atlas.anisotropy=8;return NK.atlas;}
KYS.shape.j_twoway='dia';
// いろは牌：每個髮夾彎外側、彎道 35% 處、護欄外，面向進彎的車。桿＋背板一個網格、牌面一個網格（atlas）
function nkSigns(lv){const E=lv.nk,b=new CM.Buf(),R0=CM.raw,POLE=R0(0x6b5a48),BK=R0(0x3a2c20),P=[],U=[],idx=[];const{cw,ch,cols}=NK_ATL,AW=cw*cols,AH=1024;NK.signs=[];
 for(const q of E.arcs){const s=q.s0+(q.s1-q.s0)*.35,d=-q.dir*5.2,p=posAt(s,d),v=posAt(Math.max(0,q.s0-12),LANE),y=v19TerrAt(lv,s,d),ry=Math.atan2(v.x-p.x,v.z-p.z);
  b.geo(CM.T(new THREE.CylinderGeometry(.05,.055,2.75,8),p.x-Math.sin(ry)*.09,y+1.375,p.z-Math.cos(ry)*.09),POLE);b.geo(CM.T(new THREE.BoxGeometry(.96,1.18,.05),p.x-Math.sin(ry)*.035,y+2.2,p.z-Math.cos(ry)*.035,0,ry,0),BK);
  const cs=Math.cos(ry),sn=Math.sin(ry),k=q.k,u0=(k%cols)*cw/AW,u1=u0+cw/AW,v1=1-Math.floor(k/cols)*ch/AH,v0=v1-ch/AH,o=P.length/3,fx=p.x+sn*.002,fz=p.z+cs*.002;
  for(const[lx,ly,uu,vv]of[[-.45,1.6375,u0,v0],[.45,1.6375,u1,v0],[.45,2.7625,u1,v1],[-.45,2.7625,u0,v1]]){P.push(fx+lx*cs,y+ly,fz-lx*sn);U.push(uu,vv);}idx.push(o,o+1,o+2,o,o+2,o+3);NK.signs.push({i:q.i,k:q.k,s,x:p.x,y,z:p.z});}
 const gb=b.build(),mb=new THREE.Mesh(gb,new THREE.MeshLambertMaterial({vertexColors:true}));mb.userData.nkSign=1;world.add(mb);
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(idx);g.computeVertexNormals();
 const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:nkAtlas()}));m.userData.nkSign=2;world.add(m);NK.signN=E.arcs.length;}
/* ---------- 路上的濕落葉、山坡的楓樹 ---------- */
function nkLeaves(lv){const E=lv.nk,R=rng(15071+lv.key.length),list=[];const add=(s,d)=>list.push([s,d,R()*6.28,.55+R()*.5,R()]);
 for(const q of E.arcs){const den=(E.leafOn?!E.leafOn.includes(q.i):E.leafSkip.includes(q.i))?.25:E.frost.includes(q.i)?.35:1;for(let s=q.s0-8;s<q.s1+6;s+=.24){if(R()>den*.75)continue;add(s+R()*.2,R()<.7?q.dir*(1.4+R()*2.4):(R()-.5)*5.6);}}
 for(let s=E.HP0-60;s<E.HPEND+40;s+=.8)if(R()<.5)add(s,(R()<.5?1:-1)*(3.0+R()*.8));
 const geo=new THREE.PlaneGeometry(.6,.6);geo.rotateX(-Math.PI/2);if(!NK.leafMat){NK.leafMat=new THREE.MeshLambertMaterial({map:FJ_LEAF_TEX,alphaTest:.5,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});NK.leafMat.userData.shared=true;}
 for(let i=list.length-1;i>0;i--){const j=Math.floor(R()*(i+1)),t=list[i];list[i]=list[j];list[j]=t;}
 const im=new THREE.InstancedMesh(geo,NK.leafMat,list.length),M=new THREE.Matrix4(),Q=new THREE.Quaternion(),Eu=new THREE.Euler(),S=new THREE.Vector3(),V=new THREE.Vector3(),C=new THREE.Color();
 const cols=[[.85,.16,.06],[.95,.42,.08],[.95,.7,.15],[.55,.3,.14],[.75,.22,.1]];
 list.forEach(([s,d,rot,sc,k],i)=>{const p=posAt(s,d);Eu.set((R()-.5)*.2,rot,(R()-.5)*.2);Q.setFromEuler(Eu);S.set(sc,1,sc);V.set(p.x,p.y+.035,p.z);M.compose(V,Q,S);im.setMatrixAt(i,M);const c=cols[(k*cols.length)|0];im.setColorAt(i,C.setRGB(c[0],c[1],c[2]));});
 im.frustumCulled=false;im.userData.full=list.length;im.userData.nkLeaf=1;world.add(im);NK.leafIM=im;}
// 山坡的樹：用 F24 的樹種（楓、杉、落葉松、銀杏、闊葉）＋F24 每 150 m 一組的視錐剔除與遠近兩種精細度（f24TreeFrame）
//   在 f24TreeSwap（換掉原本的樹）之後才加（buildWorld 包裝裡），所以不會被當成「原本的樹」再換一次。每 NK_CELL（110 m）見方 × 樹種一組（照位置分：路疊在一起，照里程分會有很多組同時在畫面裡；分小一點，視錐外的整組不畫）。
const NK_CELL=110,NK_TREE_NEAR=20,NK_TREE_FAR=240;
const NK_SP=[['maple',.62],['cedar',.18],['larch',.12],['broad',.08]];
function nkTrees(lv){const E=lv.nk,R=rng(15091+lv.key.length),P=nkProf(lv),mp=[];
 const G=new Map(),key=(x,z)=>Math.floor(x/8)+','+Math.floor(z/8);for(let k=0;k<pts.length;k+=2){const q=pts[k],kk=key(q.x,q.z);let a=G.get(kk);if(!a)G.set(kk,a=[]);a.push(q);}
 const far=(x,z)=>{const i=Math.floor(x/8),j=Math.floor(z/8);for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){const A=G.get(a+','+b);if(A)for(const q of A)if((q.x-x)**2+(q.z-z)**2<90)return false;}return true;};   // 樹冠下緣半徑可到 4 m：離任何一層路中心 ≥9.5 m，車開不到（N5 碰撞盒才不會伸到路肩）
 const pick=()=>{let r=R(),a=0;for(const[k,w]of NK_SP){a+=w;if(r<a)return k;}return'maple';};
 for(let s=10;s<totalLen-4;s+=4+R()*4)for(const sd of[1,-1]){const r=clamp(Math.round(s),0,pts.length-1),F=P[sd>0?0:1][r];if(F.kind!=='grass')continue;const dm=Math.min(F.D[11]-1,45);if(dm<11)continue;
  // 隧道前後：切土坡、洞口、山頂蓋板上不種（離路中心 12 m 以上才種）
  for(let n=0;n<2;n++){const d=sd*(9.5+R()*(dm-9.5)),pp=posAt(s,d);if(!far(pp.x,pp.z))continue;if(E.TUN&&s>E.TUN[0]-46&&s<E.TUN[1]+43&&Math.abs(d)<12)continue;
   mp.push({x:pp.x,y:v19TerrAt(lv,s,d)-.12,z:pp.z,s,sc:.85+R()*.35,sp:pick()});}}
 NK.trees=mp.length;return mp;}
function nkTreesAdd(lv){if(!world)return;
 // 原本沿路種的樹（給一般兩車道的路，路疊起來時又多又擠）：F24 換好的那幾組整組拿掉，山坡只用下面這一套
 for(const im of F24.trees.ims.splice(0)){const i=treeIMs.indexOf(im);if(i>=0)treeIMs.splice(i,1);if(im.parent)im.parent.remove(im);im.dispose();}
 const mp=nkTrees(lv),R=rng(15111+lv.key.length),groups=new Map();
 for(const t of mp){const ck=Math.floor(t.x/NK_CELL)+','+Math.floor(t.z/NK_CELL)+':'+t.sp;let a=groups.get(ck);if(!a)groups.set(ck,a=[]);a.push(t);}
 const mat=f24TreeMat(),M=new THREE.Matrix4(),P=new THREE.Vector3(),Q=new THREE.Quaternion(),S=new THREE.Vector3(),Eu=new THREE.Euler(),C=new THREE.Color();NK.treeIMs=[];
 for(const[ck,a]of groups){for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]];}   // 打散：count 少畫時拿掉的樹平均分布，不會整段山坡空掉
  const sp=ck.split(':')[1],Gt=f24TreeGeo(sp),im=new THREE.InstancedMesh(Gt.hi,mat,a.length),box=new THREE.Box3();let ms=1;
  a.forEach((t,i)=>{Eu.set((R()-.5)*.06,R()*6.28,(R()-.5)*.06);Q.setFromEuler(Eu);P.set(t.x,t.y,t.z);S.setScalar(t.sc);M.compose(P,Q,S);im.setMatrixAt(i,M);
   const v=.86+R()*.28,w=(R()-.5)*.12;im.setColorAt(i,C.setRGB(v*(1+w),v,v*(1-w*.5)));box.expandByPoint(P);ms=Math.max(ms,t.sc);});
  const sph=box.getBoundingSphere(new THREE.Sphere());sph.radius+=7*ms;
  im.frustumCulled=false;im.userData.full=a.length;im.userData.f24={hi:Gt.hi,lo:Gt.lo,sph};im.userData.nkTree=1;im.userData.g8=true;world.add(im);F24.trees.ims.push(im);NK.treeIMs.push(im);}
 nkQuality();}
// 樹畫 55%（標準）／80%（高畫質、極高），落葉標準畫質畫六成（樹照 F24 的 QL.trees 再乘上去；打散過，少畫的平均分布）
function nkQuality(){const k=hqLevel()>=1?1:.6,kt=hqLevel()>=1?.8:.55;NK.kt=kt;if(NK.leafIM&&NK.leafIM.parent)NK.leafIM.count=Math.round(NK.leafIM.userData.full*k);
 for(const im of NK.treeIMs||[])if(im.parent)im.count=Math.round(im.userData.full*kt*(QL.trees??1));}
// 遠處的樹畫少一點：整組離鏡頭 NK_TREE_D0 內照畫，之後越遠越少，到 NK_TREE_FAR 剩 NK_TREE_KF（霧裡的遠山坡；近的山坡不變）
const NK_TREE_D0=60,NK_TREE_KF=.4;
function nkTreeK(d){return d<=NK_TREE_D0?1:Math.max(NK_TREE_KF,1-(1-NK_TREE_KF)*(d-NK_TREE_D0)/(NK_TREE_FAR-NK_TREE_D0));}
// 山坡的樹在髮夾彎裡同時看得到很多層：高面數只用在 NK_TREE_NEAR 內（F24 的門檻是 75／110 m），其餘用低面數；整組離鏡頭超過 NK_TREE_FAR 不畫（霧裡也看不清楚）
{const _f=f24TreeFrame;f24TreeFrame=function(){const r=_f.apply(this,arguments);try{if(nkIs(L)&&NK.treeIMs&&NK.treeIMs.length){const c=camera.position;
 const kt=(NK.kt??.8)*(QL.trees??1);
 for(const im of NK.treeIMs){if(!im.visible)continue;const u=im.userData.f24,bs=u.sph,d=Math.hypot(bs.center.x-c.x,bs.center.z-c.z)-bs.radius;if(d>NK_TREE_FAR){im.visible=false;continue;}if(d+bs.radius*.4>NK_TREE_NEAR&&im.geometry!==u.lo)im.geometry=u.lo;
  im.count=Math.max(1,Math.round(im.userData.full*kt*nkTreeK(d)));}}}catch(e){}return r;};}
/* ---------- 湖（第 1 關終點右側的中禪寺湖） ---------- */
function nkLake(lv){const E=lv.nk;if(!E.LAKE)return;const K={s0:E.LAKE[0],s1:E.LAKE[1]},rows=[];for(let s=K.s0;s<=K.s1;s+=10)rows.push(s);
 const DD=[0,25,70,160,330,650],P=[],C=[],U=[],idx=[],y=posAt((K.s0+K.s1)/2,0).y-1.25;
 for(const s of rows){const p=posAt(s,0),ch=Math.cos(p.h),sh=Math.sin(p.h),e=CM.ss(K.s0,K.s0+80,s);
  for(const dd of DD){const d=-(6.9+dd*(.4+.6*e));P.push(p.x+d*ch,y,p.z-d*sh);U.push(d/30,s/30);const t=CM.ss(0,240,dd);C.push(lerp(.13,.05,t),lerp(.27,.15,t),lerp(.27,.27,t));}}
 const nc=DD.length;for(let r=0;r<rows.length-1;r++)for(let c=0;c<nc-1;c++){const a=r*nc+c,b=a+1,e=a+nc,f=e+1;idx.push(a,b,e,b,f,e);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(idx);g.computeVertexNormals();
 const m=new THREE.Mesh(g,V19_SEA_MAT);m.frustumCulled=false;m.receiveShadow=false;m.userData.nkLake=1;world.add(m);}
/* ---------- 明智平：停車場、停的車、纜車站（無品牌）、入口閘門＋「満車」 ---------- */
const NK_FULL_TEX=canvasTex(256,96,(g)=>{g.fillStyle='#1d2a44';g.fillRect(0,0,256,96);g.strokeStyle='#fff';g.lineWidth=4;g.strokeRect(6,6,244,84);
 g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.font='900 44px "Noto Sans CJK JP","Noto Sans TC",sans-serif';g.fillText('P',44,50);g.fillStyle='#ff5040';g.fillText('満車',160,50);});
function nkAkechi(lv){const A=lv.nk.AKE;if(!A)return;const b=new CM.Buf(),R0=CM.raw,LOT=R0(0x4a4b4d),LINE=R0(0xd8d8d2),WALL=R0(0xb9b3a6),ROOF=R0(0x5b5048),GLS=R0(0x3a4a58),BAR=R0(0xe8e8e8),RED=R0(0xc8322f),R=rng(4471);
 const at=(s,d)=>{const p=posAt(s,d);return[p.x,v19TerrAt(lv,s,d),p.z,p.h];};
 // 停車場：左側 9～40 m，表面每 10 m 一片
 for(let s=A.P0;s<A.P1;s+=10){const[x,y,z,h]=at(s+5,24.5);b.geo(CM.T(new THREE.BoxGeometry(31,.2,10.2),x,y+.02,z,0,h,0),LOT);
  for(const d of[14,20,26,32]){const[x2,y2,z2]=at(s+5,d);b.geo(CM.T(new THREE.BoxGeometry(.12,.04,5),x2,y+.13,z2,0,h,0),LINE);}}
 // 停的車（盒子：車身＋車窗）
 const CC=[0xf2f2f0,0x2a4f8f,0xb9bec4,0x8a1f24,0x1c1d20,0x6b7a3a];for(let s=A.P0+4;s<A.P1-4;s+=5.2){for(const d of[17,23,29]){if(R()<.18)continue;const[x,y,z,h]=at(s,d),col=R0(CC[R()*CC.length|0]);
  b.geo(CM.T(new THREE.BoxGeometry(1.75,.75,4.3),x,y+.55,z,0,h+Math.PI/2,0),col);b.geo(CM.T(new THREE.BoxGeometry(1.6,.55,2.3),x,y+1.15,z,0,h+Math.PI/2,0),GLS);}}
 // 纜車站（白牆、深色屋頂，無招牌）
 {const s=A.P1-18,[x,y,z,h]=at(s,40);b.geo(CM.T(new THREE.BoxGeometry(22,6,12),x,y+3,z,0,h,0),WALL);b.geo(CM.T(new THREE.BoxGeometry(23,.6,13),x,y+6.3,z,0,h,0),ROOF);
  b.geo(CM.T(new THREE.BoxGeometry(14,1.4,.2),x+Math.cos(h)*-6.1,y+2.2,z-Math.sin(h)*-6.1,0,h,0),GLS);}
 // 入口閘門（路緣 4.0 m 一支柱子＋橫桿橫過入口）：入口關著＝車開不進去（跟路緣的牆一致）
 {const[x,y,z,h]=at(A.GATE,4.3);b.geo(CM.T(new THREE.BoxGeometry(.3,1.1,.3),x,y+.55,z,0,h,0),R0(0x707478));
  for(let i=0;i<6;i++){const[x2,,z2]=at(A.GATE+1.2+i*1.2,4.3);b.geo(CM.T(new THREE.BoxGeometry(.08,.1,1.2),x2,y+.95,z2,0,h,0),i%2?RED:BAR);}}
 const g=b.build(),m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true}));m.userData.nkAke=1;world.add(m);
 // 「P 満車」看板（入口前，面向來車）
 const[x,y,z,h]=at(A.GATE-6,5.2),bd=new THREE.Mesh(new THREE.PlaneGeometry(1.6,.6),new THREE.MeshBasicMaterial({map:NK_FULL_TEX}));bd.position.set(x,y+2.3,z);bd.rotation.y=h+Math.PI;bd.userData.nkAke=2;world.add(bd);}
// 明智平入口：那 10 m 不畫路邊護欄（閘門擋著）
function nkNoRail(lv,s,side){const A=lv.nk.AKE;if(A&&side>0&&s>A.GATE-1&&s<A.GATE+8.5)return true;return nkUp(lv,s,side);}
/* ---------- 建世界 ---------- */
function nkBuild(lv){try{nkSigns(lv);}catch(e){NK.err++;__elog(e,'nikko signs');}try{nkLeaves(lv);}catch(e){NK.err++;__elog(e,'nikko leaves');}
try{nkLake(lv);}catch(e){NK.err++;__elog(e,'nikko lake');}try{nkAkechi(lv);}catch(e){NK.err++;__elog(e,'nikko akechi');}
 try{fjSlotBuild(lv);}catch(e){NK.err++;__elog(e,'nikko slot');}nkQuality();}
// 世界建好後：第 2 關一車道的那段拿掉中央線（車道標線網格裡，落在範圍內、靠近路中心的三角形縮成一點）
// 猴子群：坐在有護欄的那一側（v19Rails：d 4.3、梁頂 0.92 m）；兩側都沒有護欄就坐路肩外的地上（d 3.6、y 0）。禁止餵猴告示：上山明智平停車場前、下山中禪寺溫泉出口
function nkMonkeys(lv){const D=lv.mk15;if(!D||!pts.length)return;const rail=(s,side)=>{for(let x=s-8;x<=s+8;x+=2){const k=lv.land(x,side);if(k==='urban'||k==='coast'||nkNoRail(lv,x,side))return false;}return true;};
 for(const e of D){const sd=rail(e.s,1)?1:rail(e.s,-1)?-1:0;e.side=sd||1;e.railD=sd?4.3:3.6;e.railY=sd?.92:0;}
 const E=lv.nk;if(typeof mk15PutBoard==='function'){if(E.up&&E.AKE)mk15PutBoard(E.AKE.P0+6,4.8,1);else if(!E.up)mk15PutBoard(118,4.8,1);NK.boards=1;}}
function nkPost(lv){if(!nkIs(lv)||!world)return;try{nkMonkeys(lv);}catch(e){NK.err++;__elog(e,'nikko monkeys');}if(lv.nk.up)return;const E=lv.nk,a=E.HP0-75,b=E.TWO;let n=0;
 for(const o of world.children){if(!o.isMesh||o.material!==MAT.mark||o.userData.nkDone)continue;const A=o.geometry.attributes.position;if(A.count<6000)continue;let hint=0,ch=0;
  for(let i=0;i<A.count;i+=3){const x=(A.getX(i)+A.getX(i+1)+A.getX(i+2))/3,z=(A.getZ(i)+A.getZ(i+1)+A.getZ(i+2))/3,lc=locate(x,z,hint);hint=lc.i;
   if(lc.s>a&&lc.s<b&&Math.abs(lc.d)<.3){for(const k of[1,2])A.setXYZ(i+k,A.getX(i),A.getY(i),A.getZ(i));ch++;}}
  if(ch){A.needsUpdate=true;o.userData.nkDone=1;n+=ch;}}NK.cleared=n;}
queueMicrotask(()=>{const _bw=buildWorld;buildWorld=function(lv){const r=_bw.apply(this,arguments);try{nkPost(lv);}catch(e){NK.err++;__elog(e,'nikko post');}try{if(nkIs(lv))f24NR(()=>nkTreesAdd(lv));}catch(e){NK.err++;__elog(e,'nikko trees');}return r;};});
{const _f=v19Frame;v19Frame=function(P){const r=_f(P);try{if(nkIs(L)&&world)nkQuality();}catch(e){}return r;};}
/* ---------- NPC：巴士、明智平排隊的車 ---------- */
{const _ni=v19NpcInit;v19NpcInit=function(lv){const o=_ni(lv);if(!nkIs(lv))return o;const E=lv.nk;
 o.push({id:'nkb1',kind:'bus',s:1e5,d:LANE,dir:1,v:0,ph:'wait',hide:1});
 if(E.AKE)for(let i=0;i<3;i++)o.push({id:'nkq'+(i+1),kind:'car',s:E.AKE.Q+i*7,d:LANE,dir:1,v:0,park:1,hide:1});
 return o;};}
function nkNpcMap(st){const a=st.npc;if(!a)return NK_NONE;if(NK.nmA!==a){const m={};for(const n of a)m[n.id]=n;NK.nmA=a;NK.nm=m;}return NK.nm;}
const NK_NONE={};
const NK_BUSH=5.45;
/* ---------- 每幀：事件、評分數字 ---------- */
function nkTick(lv,st,c,dt){const E=lv.nk,npc=nkNpcMap(st),[lf,lr]=carCorners(),front=c.s+lf,rear=c.s-lr,kmh=c.speed*KMH,q=nkArcAt(lv,c.s);
 // ① 髮夾彎：入彎時速、彎道裡換車道（第 1 關兩車道）、第一個彎／最急的彎提醒
 const nq=nkArcAt(lv,front);if(nq&&st.hpLast!==nq.i){   // 車頭進到還沒記過的彎就記（掉幀也不會漏）
 st.hpLast=nq.i;st.hpMax=Math.max(st.hpMax||0,kmh);st.hpN=(st.hpN||0)+1;st.laneIn=c.d>0?'L':'R';st.laneBad=0;
  if(kmh>30)coach('入彎太快（'+Math.round(kmh)+'）：髮夾彎要在直線上就減速到 20 左右','warn',2.4,4);}
 if(!st.hpSaid&&E.arcs[0]&&front>E.arcs[0].s0-70){st.hpSaid=1;coach('第一個髮夾彎「'+NK_KANA[E.kana0]+'」：直線上就減速到 20，彎裡不踩煞車，眼睛看彎的出口','info',3.4,4);}
 if(E.SHARP&&!st.shSaid&&front>E.arcs[E.SHARP[0]].s0-60){st.shSaid=1;coach('前方是最急的「し」「ゑ」兩個彎：降到 15','warn',3,4);}
 if(E.up&&q&&st.laneIn&&!st.laneBad){const ln=c.d>.9?'L':c.d<-.9?'R':null;if(ln&&ln!==st.laneIn){st.laneBad=1;st.laneArc=(st.laneArc||0)+1;coach('彎道裡不要換車道：髮夾彎看不到旁邊的車','danger',2.6,5);}}
 // ② 路面：濕落葉、結霜；霧
 const sf=L.surf(c.s);if(sf==='leaves'&&c.speed>1)st.leafMax=Math.max(st.leafMax||0,kmh);if(sf==='frost'&&c.speed>1)st.frostMax=Math.max(st.frostMax||0,kmh);
 if(sf==='leaves'&&!st.leafSaid){st.leafSaid=1;coach('濕落葉很滑：彎前就減速，不急煞、不急打方向','warn',2.8,4);}
 if(sf==='frost'&&!st.frostSaid){st.frostSaid=1;coach('路面發白＝結霜：放慢到 20 以下，不急煞','warn',3,4);}
 if(gameFogAt(lv,c.s)>.015){st.fogMax=Math.max(st.fogMax||0,kmh);if(!st.fogSaid){st.fogSaid=1;coach('起霧了：開大燈、放慢到 30 左右，看路邊的白線','warn',3.2,4);}}
 // ③ 觀光巴士
 const bus=npc.nkb1;if(bus){const A=E.arcs,i0=E.BUS;
  if(bus.ph==='wait'&&A[i0]&&front>A[i0].s0-40&&front>A[i0+1].s0-25){bus.ph='gone';}   // 已經開過巴士該出現的位置（例如重來時跳到後面）：不出
  if(bus.ph==='wait'&&A[i0]&&front>A[i0].s0-40){bus.ph='go';bus.hide=0;bus.s=A[i0+1].s0+(E.up?22:18);bus.v=(E.up?20:18)/KMH;bus.d=LANE;st.busSeen=1;
   coach(E.up?'前面有觀光巴士：大車轉髮夾彎會用到兩條車道，跟在後面，不要在彎道裡並排':'前面有慢慢下山的觀光巴士：一車道不能超車，跟在後面、保持車距','warn',3.4,4);}
  if(bus.ph==='go'){const bq=nkArcAt(lv,bus.s+2);let vt=(bq?(E.up?16:15):(E.up?28:26))/KMH;
   if(E.up&&E.AKE){const tail=E.AKE.Q-11;if(bus.s>tail-40)vt=Math.min(vt,Math.sqrt(Math.max(0,2*.9*(tail-bus.s))));if(bus.s>=tail-.3){bus.s=tail;bus.v=0;bus.ph='queue';}}
   if(!E.up&&bus.s>E.STOP-60){const sv=Math.sqrt(Math.max(0,2*.9*(E.STOP-bus.s)));vt=Math.min(vt,sv);if(bus.s>=E.STOP-.3){bus.s=E.STOP;bus.v=0;bus.ph='stop';}}
   if(bus.ph==='go'){bus.v+=clamp(vt-bus.v,-1.2*dt,.9*dt);bus.s+=bus.v*dt;const dd=bq?(E.up?-.1:0):LANE;bus.d+=(dd-bus.d)*Math.min(1,dt*1.2);}}
  if(bus.ph==='stop'){bus.d+=(3.3-bus.d)*Math.min(1,dt*.8);}
  if((bus.ph==='queue'||bus.ph==='stop')&&c.s>bus.s+160){bus.ph='gone';bus.hide=1;}
  if(bus.ph==='go'&&!bus.hide){const side=front>bus.s-NK_BUSH&&rear<bus.s+NK_BUSH;
   if(E.up&&side&&nkArcAt(lv,bus.s)&&!st.busSide){st.busSide=1;coach('巴士轉彎時會壓到隔壁車道：不要開到它旁邊，退回後面等它轉完','danger',3,5);}
   if(!E.up&&rear>bus.s+NK_BUSH&&!st.passBus&&c.s<E.TWO){st.passBus=1;gameViol('nopass','一車道超車','第一いろは坂是一車道：不能超車，前面慢就跟著！');}}}
 // ④ 明智平：排隊的車（左車道）＋巴士，從右車道慢慢超過
 if(E.AKE){const A=E.AKE;for(let i=1;i<=3;i++){const n=npc['nkq'+i];if(n)n.hide=Math.abs(n.s-c.s)>200?1:0;}
  if(front>A.Q-60&&rear<A.Q+20&&c.speed>.3)st.akeV=Math.max(st.akeV||0,kmh);
  if(!st.akeSaid&&front>A.Q-110){st.akeSaid=1;coach('明智平停車場排隊中：不進去就打方向燈、從右車道慢慢超過排隊的車','warn',3.4,4);}}
 if(E.TUN&&!st.tunSaid&&front>E.TUN[0]-80){st.tunSaid=1;coach('前方隧道：開大燈，隧道裡不換車道、保持車距','info',3,4);}
 // ⑥ 終點：停進停車格（照富士、京都）
 const S=lv.slot;if(!st.slotSaid&&front>S.s-90){st.slotSaid=1;coach(E.up?'華嚴瀑布停車場：慢慢開進左側，停進黃色框的停車格':'日光市區停車場：慢慢開進左側，停進黃色框的停車格','info',3.5,4);}
 const inS=Math.abs(c.s-S.s)<1.6&&Math.abs(c.d-S.d)<.8&&Math.abs(wrapA(c.psi-c.roadH))<.35;
 if(inS&&kmh<.5){st.inT=(st.inT||0)+dt;if(st.inT>1){st.parked=1;st.nkDone=1;return true;}}else st.inT=0;
 if(c.s>S.s+16){st.parkMiss=1;st.nkDone=1;return true;}
 return false;}
{const _t=v19Tick;v19Tick=function(lv,st,c,dt){if(!nkIs(lv))return _t(lv,st,c,dt);if(!st.npc)st.npc=v19NpcInit(lv);
 let stop=false;try{stop=nkTick(lv,st,c,dt);}catch(e){if(NK.err++<3)__elog(e,'nikko tick');}
 if(st.nkDone)return{done:true};if(stop||st.pend)return null;const T=lv.tunnel;lv.tunnel=null;try{return _t(lv,st,c,dt);}finally{lv.tunnel=T;}};}
/* ---------- 教練（示範） ---------- */
const NKC={cap:1e9,say:null,front:0,aB:0,mu:0};
function nkCurvAvg(s0,len){let k=0,n=0;for(let s=s0;s<=s0+len;s+=1){k+=pts[clamp(Math.round(s),0,pts.length-1)].curv;n++;}return k/n;}
function nkCapAt(dist,v,why){const a=Math.sqrt(v*v+2*NKC.aB*Math.max(dist,0));if(a<NKC.cap){NKC.cap=a;NKC.say=why;}}
function nkStopAt(sStop,why){const D=sStop-NKC.front;const v=D<=.15?0:Math.sqrt(2*.4*NKC.mu*G*Math.max(D-.3,0));if(v<NKC.cap){NKC.cap=v;NKC.say=why;}}
function nkCoach(r,lv){const c=sim,st=lv._st||{},E=lv.nk,[lf]=carCorners(),front=c.s+lf,npc=nkNpcMap(st);
 // 低速過半徑 11～16 m 的髮夾彎時，車身側滑角本來就會超過原本「車尾滑出」的門檻 0.09 rad（幾何上的側滑角＝atan(b/L·tan δ)）→ 教練誤判、油門放掉、一直慢到 6 km/h。
 //   跟幾何側滑角差不多（差 <0.06）、時速 30 以下、沒有真的甩尾（c.over）就不算滑出，照常開
 let mis=false;if(/^車尾滑出/.test(guide.say||'')){const bK=Math.atan(VEH.b/VEH.L*Math.tan(Math.abs(c.steer)*.6));if(!c.over&&c.speed*KMH<30&&Math.abs(Math.abs(c.beta)-bK)<.06){guide.say='';guide.noBrk=0;mis=true;}else return r;}
 let laneD=null;
 NKC.cap=1e9;NKC.say=null;NKC.front=front;NKC.mu=Math.max(.05,Math.min(muOf(surfAt(c.s,LANE)),c.muR||1));NKC.aB=Math.max(.35,.42*NKC.mu*G+G*Math.min(0,lv.grade(c.s)));
 // 巴士：跟在後面（車距 ≥ 2.6 秒、至少 12 m）；第 1 關明智平排隊時改走右車道超過去
 const bus=npc.nkb1;
 if(E.AKE&&c.s>E.AKE.Q-65&&c.s<E.AKE.Q+40){const k=clamp((c.s-(E.AKE.Q-65))/18,0,1)*clamp((E.AKE.Q+40-c.s)/16,0,1);laneD=lerp(LANE,-LANE,k);nkCapAt(E.AKE.Q-60-front,24/KMH,'明智平排隊的車：打方向燈，從右車道慢慢超過');}
 else if(bus&&bus.ph==='go'&&!bus.hide){const gap=bus.s-NK_BUSH-front,want=Math.max(12,bus.v*2.8);if(gap>-2&&gap<90)nkCapAt(gap-want,bus.v*clamp(gap/want,.4,1),E.up?'跟在巴士後面：大車轉彎會用到兩條車道':'跟在巴士後面：一車道不能超車');}
 if(!E.up&&bus&&bus.ph==='stop'&&!bus.hide){const rel=bus.s-c.s;if(rel>-8&&rel<40){nkCapAt(rel-14,20/KMH,'公車停靠：放慢，往右讓一點');if(rel<22)laneD=Math.min(laneD??9,.6);}}
 // 停車格
 const S=lv.slot;if(c.s>S.s-55){const k=clamp((c.s-(S.s-48))/24,0,1);laneD=lerp(LANE,S.d,k);nkCapAt(S.s-48-front,12/KMH,'停進黃色框的停車格');nkStopAt(S.s+lf-.1,'停進停車格：踩住煞車');}
 const cap=NKC.cap,say=NKC.say;let thr=r.thr,brk=r.brk,steer=r.steer;
 if(mis){const kp=Math.abs(nkCurvAvg(c.s,6));let tg=lv.v19v(c.s)/KMH;if(kp>1e-3)tg=Math.min(tg,Math.sqrt(.45*NKC.mu*G/kp));const e=c.speed-tg;thr=e<-.3?clamp(-e*.16,.04,.38):0;brk=e>.5?clamp(e*.28,.06,.6):0;}
 if(cap<1e8){const err=c.speed-cap;if(err>.3){thr=0;brk=Math.max(brk,clamp(err*.3,.08,.85));}else if(err>-.3)thr=Math.min(thr,.04);}
 if(cap<.05&&c.speed<.5){thr=0;brk=Math.max(brk,.25);}if(c.speed*KMH<1.2&&c.gear!=='R')brk=Math.min(brk,.28);
 // 方向盤：髮夾彎半徑只有 11～18 m，原本的追蹤（看前方 7 m 以上）會甩到外側 → 短的前視點＋依彎道曲率先打方向（前饋）
 {const ln=laneD??LANE,look=Math.min(3.5+Math.max(c.u,0)*.35,9),a=posAt(Math.min(c.s+look,totalLen-1),ln),ang=wrapA(Math.atan2(a.x-c.x,a.z-c.z)-c.psi),
   kp=nkCurvAvg(c.s+1,2+Math.max(c.u,0)*.6),kl=kp/Math.max(.3,1-ln*kp),ff=Math.atan(VEH.L*kl)/.6;
  steer=clamp(ff+ang*1.8+(c.speed>4?c.beta*2:0),-1,1);}
 if(say&&(brk>0||cap<c.speed+.5))guide.say=say;
 if(guide.say&&/保持時速 \d+/.test(guide.say))guide.say=guide.say.replace(/保持時速 (\d+)/,(m,n)=>'保持時速 '+Math.min(+n,Math.round(lv.v19v(c.s))));
 r.thr=thr;r.brk=brk;r.steer=steer;return r;}
{const _c=v19Coach;v19Coach=function(r,lv){if(!nkIs(lv))return _c(r,lv);const T=lv.tunnel;lv.tunnel=null;let o;try{o=_c(r,lv);}finally{lv.tunnel=T;}try{return nkCoach(o,lv);}catch(e){if(NK.err++<3)__elog(e,'nikko coach');return o;}};}
const NK_FAIL={car:['你撞上了前面的車。','髮夾彎前後常有慢車和排隊的車：跟車至少 2 秒，彎前就減速。'],bus:['你撞上了觀光巴士。','大巴士轉髮夾彎會用到整個路寬：跟在後面保持車距，等它轉完，不要從旁邊鑽過去。']};
{const _f=v19Fail;v19Fail=function(kind){if(nkIs(L)&&NK_FAIL[kind])return NK_FAIL[kind];return _f(kind);};}
{const _f=visLvFail;visLvFail=function(kind){if(nkIs(L)&&NK_FAIL[kind])return NK_FAIL[kind];return _f(kind);};}
// 隧道（第 1 關明智平之後）：LED 看板改「トンネル内 点灯」、洞口與山頂的雪改成秋天山色（照富士）；v19 原本的出口提示講結冰 → 不用，自己提醒開燈
const NK_TUN_TEX=canvasTex(512,128,(g)=>{const JP='"Hiragino Sans","Noto Sans JP","Noto Sans CJK JP","Noto Sans TC",sans-serif';g.fillStyle='#0b0d0f';g.fillRect(0,0,512,128);g.fillStyle='#ffb02e';g.textAlign='center';g.textBaseline='middle';
 g.font='700 46px '+JP;g.fillText('トンネル内 点灯',256,44);g.font='700 32px '+JP;g.fillText('車線変更禁止',256,98);});
// 洞口與山：v19 原本的洞口（兩塊方柱＋橫梁＋頂上一條雪）和山頂蓋板是給岐阜／富士那種每 1 m 一列、近路欄位密的地形用的；
//   日光的地形另外算（nkProf 在隧道前後鋪山、nkTunZ），所以拿掉那一塊，改成 nkTunHill：混凝土洞門（拱形開口、頂上壓頂）＋
//   洞身上方的山頂蓋板（跟兩側地形第 5 欄同一個頂點接起來，沒有縫）。碰撞照舊（v19Wall：洞口前後 2 m 內 |d|＞3.85 就是牆）。
{const _m=v19Mountain;v19Mountain=function(lv){if(nkIs(lv))return;return _m.apply(this,arguments);};}
{const _tb=v19TunnelBuild;v19TunnelBuild=function(lv){const n0=world.children.length;const r=_tb(lv);if(nkIs(lv)){for(const o of world.children.slice(n0)){if(!o.isMesh||!o.material)continue;
   if(o.material.map===V19_TUN_TEX){o.material.map=NK_TUN_TEX;o.material.needsUpdate=true;}else if(o.material.isMeshLambertMaterial&&o.material.vertexColors&&o.geometry.attributes.color&&!o.material.map){world.remove(o);o.geometry.dispose();o.material.dispose();}}
  try{nkTunHill(lv);}catch(e){NK.err++;__elog(e,'nikko tunnel hill');}}return r;};}
function nkTunHill(lv){const T=lv.tunnel,P=nkProf(lv),N=pts.length,seed=lv.key.length*131+7,t0=clamp(Math.round(T.s0),0,N-1),t1=clamp(Math.round(T.s1),0,N-1);NK.tunHill=[];
 const W=s=>3.85+gameOff(lv,s)+1.15,colOf=(r,si)=>{const p=pts[r],c=5,n2=vnoise(p.s*.12,c*1.3+si*5,seed+3),n3=vnoise(p.s*.05+c*.4,si*7+c,seed+9),k=.94+.08*n2;
  return mixC(NK_FLOOR[(n3*NK_FLOOR.length)|0],NK_FLOOR[(n2*NK_FLOOR.length)|0],.5).map(v=>v*k);};
 // ① 山頂蓋板：每 2 m 一列（跟地形同一列），從右側第 5 欄橫過路面接到左側第 5 欄
 const rows=[];for(let r=t0;r<=t1;r+=2)rows.push(r);if(rows[rows.length-1]!==t1)rows.push(t1);const NC=7;
 const cap=gridMesh(rows.length,NC,(i,k)=>{const r=rows[i],p=pts[r],L0=P[0][r],R0=P[1][r],dl=L0.D[5],dr=R0.D[5],f=k/(NC-1),d=lerp(-dr,dl,f),y=lerp(R0.H[5],L0.H[5],f)+Math.sin(Math.PI*f)*1.2*CM.ss(t0,t0+20,r)*CM.ss(t1,t1-20,r);
  const cR=colOf(r,1),cL=colOf(r,0),m=(k===0||k===NC-1)?1:.93+.12*vnoise(p.s*.1,k*1.7,seed+21);
  return{x:p.x+d*Math.cos(p.h),y:p.y+y,z:p.z-d*Math.sin(p.h),c:mixC(cR,cL,f).map(v=>v*m),u:5/3+(1-Math.abs(2*f-1))*2,v:p.s/3};},MAT.terrain);
 cap.userData.nkHill=1;world.add(cap);NK.tunHill.push(cap);
 // ② 洞門：正面（拱形開口）、開口內側、頂上壓頂、背面上緣；一個 visSiteMat 網格（兩個洞口一起）
 const b=new CM.Buf(),R0=CM.raw,CON=R0(0x8f9392),CDK=R0(0x6d7174),CTP=R0(0xa6a9a8),CBD=R0(0x7a7e7f);
 for(const[r,dir]of[[t0,-1],[t1,1]]){const p=pts[r],ch=Math.cos(p.h),sh=Math.sin(p.h),w=W(p.s),dl=P[0][r].D[5]+.6,dr=P[1][r].D[5]+.6,hl=P[0][r].H[5]+.35,hr=P[1][r].H[5]+.35;
  const V=(d,y,z)=>[p.x+d*ch+z*sh,p.y+y,p.z-d*sh+z*ch],top=d=>lerp(hr,hl,(d+dr)/(dl+dr)),zf=dir*.7,zb=-dir*.4,fw=[dir*sh,0,dir*ch];
  const B=[[5,-.4],[5,4.2]];for(let k=1;k<=9;k++){const t=k/10,d=5-t*(5+w),cx=(5-w)/2,hw=(5+w)/2,e=(d-cx)/hw;B.push([d,4.2+3.2*Math.sqrt(Math.max(0,1-e*e))]);}B.push([-w,4.2],[-w,-.4]);
  const O=B.map(([d,y],i)=>i===0?[dl,-.4]:i===B.length-1?[-dr,-.4]:i===1?[dl,top(dl)]:i===B.length-2?[-dr,top(-dr)]:[d,top(d)]);
  const Ob=O.map(([d,y],i)=>i===0||i===O.length-1?[d,y]:[d,y-.6]),zc=zf+dir*.15;
  for(let i=1;i<O.length-2;i++){b.quad(V(Ob[i][0],Ob[i][1],zc),V(Ob[i+1][0],Ob[i+1][1],zc),V(O[i][0],O[i][1],zc),V(O[i+1][0],O[i+1][1],zc),CBD,fw);   // 壓頂帶（正面上緣）
   b.quad(V(Ob[i][0],Ob[i][1],zf),V(Ob[i+1][0],Ob[i+1][1],zf),V(Ob[i][0],Ob[i][1],zc),V(Ob[i+1][0],Ob[i+1][1],zc),CDK,[0,-1,0]);   // 壓頂帶底面
   b.quad(V(O[i][0],O[i][1],zc),V(O[i+1][0],O[i+1][1],zc),V(O[i][0],O[i][1],zf),V(O[i+1][0],O[i+1][1],zf),CTP,[0,1,0]);}
  for(let i=0;i<B.length-1;i++){b.quad(V(B[i][0],B[i][1],zf),V(B[i+1][0],B[i+1][1],zf),V(Ob[i][0],Ob[i][1],zf),V(Ob[i+1][0],Ob[i+1][1],zf),CON,fw);   // 正面
   const mx=(B[i][0]+B[i+1][0])/2,my=(B[i][1]+B[i+1][1])/2,ix=-mx,iy=3.4-my,il=Math.hypot(ix,iy)||1;
   b.quad(V(B[i][0],B[i][1],0),V(B[i+1][0],B[i+1][1],0),V(B[i][0],B[i][1],zf),V(B[i+1][0],B[i+1][1],zf),CDK,[ix/il*ch,iy/il,-ix/il*sh]);}   // 開口內側（洞門厚度）
  for(let i=1;i<O.length-2;i++){b.quad(V(O[i][0],O[i][1],zf),V(O[i+1][0],O[i+1][1],zf),V(O[i][0],O[i][1],zb),V(O[i+1][0],O[i+1][1],zb),CTP,[0,1,0]);   // 壓頂
   b.quad(V(O[i][0],O[i][1],zb),V(O[i+1][0],O[i+1][1],zb),V(O[i][0],O[i][1]-.8,zb),V(O[i+1][0],O[i+1][1]-.8,zb),CON,[-fw[0],0,-fw[2]]);}   // 背面上緣（山頂上往回看）
  for(const[e,sg]of[[dl,1],[-dr,-1]])b.quad(V(e,-.4,zf),V(e,top(e),zf),V(e,-.4,zb),V(e,top(e),zb),CON,[sg*ch,0,-sg*sh]);}   // 兩端
 const pm=new THREE.Mesh(b.build(),visSiteMat);pm.userData.nkPortal=1;world.add(pm);NK.tunHill.push(pm);}
// 結果頁標題跟著最後的等第（通用修正）：路線關卡的標題在算成績時就寫成「關名：安全又守規矩」，之後外層包裝（猴子「經過 >15 不給 A」、
//   [1.3] CRX「擦撞／放回車道最高 B」）把 A 降成 B 時標題沒改 → 標題改成看當下的等第（不是 A 就用「關名：抵達」，跟原本非 A 的寫法一樣）。
//   這一層包在最外面、最先執行，所以只是把 title 換成跟著 grade 的 getter；之後有人直接改 title 就照改的。
{const _fi=finish;finish=function(res){try{if(res&&res.grade==='A'&&typeof res.title==='string'&&res.title.endsWith('：安全又守規矩')){const t=res.title,base=t.slice(0,-7);
  Object.defineProperty(res,'title',{configurable:true,enumerable:true,get(){return this.grade==='A'?t:base+'：抵達';},set(v){Object.defineProperty(this,'title',{value:v,writable:true,configurable:true,enumerable:true});}});}}catch(e){__elog(e,'nikko title');}
 return _fi.apply(this,arguments);};}
// 簡報頁：輪胎說明換成日光的（原本是九州的文字）
const NK_TIRE='秋天的日光：10 月下旬起，清晨いろは坂上段的背陰處可能結霜：路面發白就放慢；已經積雪或結冰，要雪胎或雪鏈才能開。11 月下旬到 3 月要冬季輪胎（雪胎或雪鏈），一般輪胎不能上いろは坂。';
{const _b=v19BriefExtra;v19BriefExtra=function(lv){const r=_b(lv);try{if(nkIs(lv)){const p=document.querySelector('#v19Opt p.fine');if(p)p.textContent=NK_TIRE;}}catch(e){}return r;};}
/* ---------- 導航 ---------- */
N1NAV_DB.nikko={dest:['華厳の滝 駐車場','Kegon Falls parking'],
 roads:[[0,1e5,'nat',['国道120号（第二いろは坂）','Route 120 (2nd Irohazaka)'],'120']],
 pts:[],fac:[{s:2600,n:['明智平','Akechidaira']},{s:3000,n:['中禅寺湖','Lake Chuzenji']}]};
N1NAV_DB.nikko2={dest:['日光市街 駐車場','Nikko town parking'],
 roads:[[0,1e5,'nat',['国道120号（第一いろは坂）','Route 120 (1st Irohazaka)'],'120']],
 pts:[],fac:[{s:3100,n:['馬返','Umagaeshi']}]};
function nkNav(lv){const E=lv.nk,D=N1NAV_DB[lv.key];if(!D||D._done===lv)return;D._done=lv;
 if(E.up){D.roads=[[0,E.HP0-10,'nat',['国道120号','Route 120'],'120'],[E.HP0-10,E.TWO,'nat',['第二いろは坂','2nd Irohazaka'],'120'],[E.TWO,1e5,'nat',['中禅寺温泉','Chuzenji Onsen'],'120']];
  D.fac=[{s:E.AKE.Q,n:['明智平','Akechidaira']},{s:E.TUN[0],n:['トンネル','Tunnel']},{s:E.TWO,n:['中禅寺湖','Lake Chuzenji']},{s:E.SLOT.s,n:['華厳の滝','Kegon Falls']}];}
 else{D.roads=[[0,E.HP0-75,'nat',['国道120号','Route 120'],'120'],[E.HP0-75,E.HPEND,'nat',['第一いろは坂','1st Irohazaka'],'120'],[E.HPEND,1e5,'nat',['国道120号','Route 120'],'120']];
  D.fac=[{s:E.HPEND,n:['馬返','Umagaeshi']},{s:E.CITY[0],n:['日光市街','Nikko town']}];}}
/* ---------- 加進 LEVELS（排在京都之後）；關卡地圖：日光圖釘（兩關） ---------- */
queueMicrotask(()=>{if(LEVELS.some(l=>l.key==='nikko'))return;const A=nkRoute1(),B=nkRoute2();LEVELS.push(A,B);nkNav(A);nkNav(B);
 if(window.__dojo)Object.assign(window.__dojo,{NK,nkNIKKO:A,nkNIKKO2:B,nkTick,nkCoach,nkProf});
 try{if(state==='menu'&&typeof renderLevels==='function')renderLevels();}catch(e){}});
// 地圖地名排版（[1.3-MAPFIX] u13MapFit）：加了日光變 9 個圖釘後，英文橫拿 874×402（地圖約 272×302 px）在節點上限 20000 內找不到
//   全部不重疊的組合，退回「逐一挑最不糟」→ 北海道×沖繩、輕井澤×白川鄉、東京×富士山的地名重疊。只有「第一次找不到完整解」時才放寬到
//   30 萬個節點再找一次（實測約 5.5 萬個節點、40 ms 內找到）；第一次就找到的（中文、直拿、其他尺寸）結果完全不變。
// 圖釘互疊（橫拿時地圖只剩約 272 px 寬、圖釘 44 px）：排地名之前先把重疊的圖釘推開一點（只動有重疊的，最小推開量），
//   進度角標（A×n）也算在圖釘的範圍內（不被別的圖釘蓋住）。推過的圖釘：有 at 的引線終點跟著移、沒有 at 的補一條引線＋小圓點指回原位置。
//   日光的圖釘本身放在東邊海上（at 引線指回日光），直拿各尺寸不用推；橫拿時白川鄉、嵐山、富士山三個原本就互相壓到的才會推開。
//   地圖很小（橫拿，寬 ＜330 px）時圖釘「看起來」縮成 36 px（數字 13 px），地名才排得下；點擊範圍（.c）仍是 44×44 px（Apple 建議的最小點擊範圍），
//   圓圈改用 ::before 畫在中間，外圈 4 px 透明。直拿（寬 ≥330）不變。
{const st=document.createElement('style');st.id='nkPinCss';const P='#u13Map .u13-stage.nk-sm .u13-pin';
 st.textContent=P+' .c{border-color:transparent!important;background:transparent!important;box-shadow:none!important;font-size:13px;isolation:isolate}'+
  P+' .c::before{content:"";position:absolute;inset:4px;border-radius:50%;box-sizing:border-box;border:2px solid #6f8396;background:#13202c;z-index:-1}'+
  P+'.lit .c::before{border-color:var(--u-y,#ffd100);background:#2a2610;box-shadow:0 0 0 4px rgba(255,209,0,.18),0 0 16px rgba(255,209,0,.5)}'+
  P+'.next .c::before{border-color:var(--u-y,#ffd100);background:var(--u-y,#ffd100);box-shadow:0 0 0 6px rgba(255,209,0,.25)}'+
  P+' .a{right:-8px;top:-5px;min-width:22px;height:20px;font-size:13px;line-height:16px;padding:0 4px}';document.head.appendChild(st);}
function nkPinSpread(){const st=document.querySelector('#u13Map .u13-stage');if(!st)return;let S=st.getBoundingClientRect();if(S.width<40||S.height<40)return;st.classList.toggle('nk-sm',S.width<330);S=st.getBoundingClientRect();const SW=S.width,SH=S.height;
 const sv=st.querySelector('svg'),vb=sv&&sv.viewBox&&sv.viewBox.baseVal;if(!vb||!vb.width)return;const kx=SW/vb.width,ky=SH/vb.height,NS='http://www.w3.org/2000/svg';
 for(const e of st.querySelectorAll('.nk-pinlead'))e.remove();
 for(const L of sv.querySelectorAll(':scope>line'))if(L.dataset.x2!=null){L.setAttribute('x2',L.dataset.x2);L.setAttribute('y2',L.dataset.y2);}
 const P=[...st.querySelectorAll('.u13-pin')].map(p=>{if(p.dataset.l0==null){p.dataset.l0=p.style.left;p.dataset.t0=p.style.top;}else{p.style.left=p.dataset.l0;p.style.top=p.dataset.t0;}
  const c=p.querySelector('.c'),a=c&&c.querySelector('.a'),cr=c.getBoundingClientRect(),x=parseFloat(p.dataset.l0)/100*SW,y=parseFloat(p.dataset.t0)/100*SH,r=cr.width/2,ox=cr.left+r-S.left-x,oy=cr.top+r-S.top-y;
  let A=null;if(a){const ar=a.getBoundingClientRect();A={l:ar.left-S.left-x,t:ar.top-S.top-y,r:ar.right-S.left-x,b:ar.bottom-S.top-y};}
  return{p,x0:x,y0:y,x,y,r,ox,oy,A};});
 const G=2,cx=q=>q.x+q.ox,cy=q=>q.y+q.oy,bx=q=>q.A&&{l:q.x+q.A.l,t:q.y+q.A.t,r:q.x+q.A.r,b:q.y+q.A.b};
 const push=(q,dx,dy)=>{q.x+=dx;q.y+=dy;};let it=0,bad=1;
 for(;it<300&&bad;it++){bad=0;
  for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){const a=P[i],b=P[j];let dx=cx(b)-cx(a),dy=cy(b)-cy(a),d=Math.hypot(dx,dy);if(d<1e-3){dx=1;dy=0;d=1;}
   const need=a.r+b.r+G-d;if(need>0){bad=1;const k=(need/2+.05)/d;push(a,-dx*k,-dy*k);push(b,dx*k,dy*k);}
   for(const[q,o]of[[a,b],[b,a]]){const B=bx(q);if(!B)continue;const X=cx(o),Y=cy(o),px=Math.min(Math.max(X,B.l),B.r),py=Math.min(Math.max(Y,B.t),B.b);let ex=X-px,ey=Y-py,e=Math.hypot(ex,ey);
    if(e<o.r+G){bad=1;if(e<1e-3){ex=X-cx(q);ey=Y-cy(q);e=Math.hypot(ex,ey)||1;}const k=((o.r+G-e)/2+.05)/e;push(o,ex*k,ey*k);push(q,-ex*k,-ey*k);}}
   const Ba=bx(a),Bb=bx(b);if(Ba&&Bb&&Ba.l<Bb.r+G&&Bb.l<Ba.r+G&&Ba.t<Bb.b+G&&Bb.t<Ba.b+G){bad=1;const k=(Math.min(Ba.r,Bb.r)-Math.max(Ba.l,Bb.l)<Math.min(Ba.b,Bb.b)-Math.max(Ba.t,Bb.t))?0:1;
    const ov=k?(Math.min(Ba.b,Bb.b)-Math.max(Ba.t,Bb.t)+G):(Math.min(Ba.r,Bb.r)-Math.max(Ba.l,Bb.l)+G),sg=k?Math.sign(cy(b)-cy(a)||1):Math.sign(cx(b)-cx(a)||1);
    if(k){push(a,0,-sg*(ov/2+.05));push(b,0,sg*(ov/2+.05));}else{push(a,-sg*(ov/2+.05),0);push(b,sg*(ov/2+.05),0);}}}
  for(const q of P){const l=Math.max(q.r,q.A?-q.A.l:0)+2-q.ox,rr=Math.max(q.r,q.A?q.A.r:0)+2+q.ox,t=Math.max(q.r,q.A?-q.A.t:0)+2-q.oy,bb=q.r+2+q.oy;
   q.x=Math.min(Math.max(q.x,l),SW-rr);q.y=Math.min(Math.max(q.y,t),SH-bb);}}
 let n=0;for(const q of P){if(Math.hypot(q.x-q.x0,q.y-q.y0)<.25)continue;n++;q.p.style.left=(q.x/SW*100).toFixed(3)+'%';q.p.style.top=(q.y/SH*100).toFixed(3)+'%';
  const reg=U13_REG.find(r=>r.k===q.p.dataset.r);if(!reg||reg.inset)continue;const X0=q.x0/kx,Y0=q.y0/ky,X1=q.x/kx,Y1=q.y/ky;let hit=false;
  if(reg.at)for(const L of sv.querySelectorAll(':scope>line')){const x2=L.dataset.x2!=null?+L.dataset.x2:L.x2.baseVal.value,y2=L.dataset.y2!=null?+L.dataset.y2:L.y2.baseVal.value;
   if(Math.hypot(x2-X0,y2-Y0)<.6){if(L.dataset.x2==null){L.dataset.x2=x2;L.dataset.y2=y2;}L.setAttribute('x2',X1.toFixed(1));L.setAttribute('y2',Y1.toFixed(1));hit=true;break;}}
  if(!hit&&Math.hypot(q.x-q.x0,q.y-q.y0)>2){const L=document.createElementNS(NS,'line');L.setAttribute('class','nk-pinlead');for(const[k,v]of[['x1',X0],['y1',Y0],['x2',X1],['y2',Y1]])L.setAttribute(k,v.toFixed(1));L.setAttribute('stroke','rgba(220,235,245,.5)');L.setAttribute('stroke-width','1.5');sv.appendChild(L);
   const C=document.createElementNS(NS,'circle');C.setAttribute('class','nk-pinlead');C.setAttribute('cx',X0.toFixed(1));C.setAttribute('cy',Y0.toFixed(1));C.setAttribute('r','3.5');C.setAttribute('fill','#dfe7ee');sv.appendChild(C);}}
 NK.pinSpread={n,it,W:Math.round(SW)};}
// 英文、地圖很小（橫拿）時，放寬節點上限還是排不下 → 再試一次把長地名縮短（只換地圖上的字；aria-label、地區清單仍是全名）
const NK_MAP_SHORT={'輕井澤・碓氷':'Karuizawa','東京・出發前':'Tokyo','本部・美麗海':'Motobu','由布院・別府':'Yufuin'};
{const _l=u13FLabel;u13FLabel=function(n,reg){if(NK.mapShort&&reg&&NK_MAP_SHORT[reg.n])reg=Object.assign({},reg,{n:NK_MAP_SHORT[reg.n]});return _l.call(this,n,reg);};}
{const _f=u13MapFit;u13MapFit=function(){try{nkPinSpread();}catch(e){__elog(e,'nikko pins');}NK.mapShort=false;let r=_f.apply(this,arguments);
  try{if(r&&!Number.isFinite(r.cost)&&!U13F.nmax){U13F.nmax=300000;try{r=_f.apply(this,arguments);
     if(r&&!Number.isFinite(r.cost)&&I18N.on){NK.mapShort=true;r=_f.apply(this,arguments);}}finally{U13F.nmax=0;}}}catch(e){__elog(e,'nikko mapfit');}
  // 路線起點名稱（成田、名古屋）彼此碰到：橫拿（地圖寬 ＜360）時藏後面那個（[1.3-MAPFIX] 的規則：直拿一定顯示、橫拿太擠可藏）
  try{const st=document.querySelector('#u13Map .u13-stage'),sv=st&&st.querySelector('svg');if(sv&&st.getBoundingClientRect().width<360){const T=[...sv.querySelectorAll('text')].filter(t=>t.style.display!=='none');
   for(let i=0;i<T.length;i++)for(let j=i+1;j<T.length;j++){if(T[j].style.display==='none'||T[i].style.display==='none')continue;const a=T[i].getBoundingClientRect(),b=T[j].getBoundingClientRect();if(a.left<b.right+2&&b.left<a.right+2&&a.top<b.bottom&&b.top<a.bottom)T[j].style.display='none';}}}catch(e){__elog(e,'nikko mapfit txt');}
  return r;};
 try{if(window.__dojo)window.__dojo.u13MapFit=u13MapFit;}catch(e){}}
U13_REG.splice(Math.max(0,U13_REG.findIndex(r=>r.k==='gifu')),0,{k:'nikko',n:'日光',ssn:'秋',pin:[144.0,38.9],at:[139.55,36.74],dir:'',keys:['nikko','nikko2']});
U13_ROUTE.push(['nikko',[[139.6,36.74],[139.5,36.74]]],['nikko2',[[139.5,36.74],[139.6,36.75]]]);
/* ---------- 大補帖：單行道兩車道、長下坡 B 檔、猴子 ---------- */
{const add=(title,txt)=>{const c=BOOK.find(b=>b[0]===title);if(c&&!c[1].includes(txt))c[1].push(txt);};
 add('速限與超車','<b>單行道有兩條車道</b>時（例：日光的第二いろは坂），兩條都往同一方向，中間的白虛線是車道線：平常走左側，超車才用右側；<b>彎道裡不要換車道</b>。');
 add('速限與超車','<b>長下坡</b>（山路、いろは坂）：下坡前換 <b>B 檔</b>（有的車是 S、2 或 L）用引擎煞車，不要一路踩煞車，煞車會過熱失靈。');
 add('文化差異','日光等觀光地的<b>猴子不要餵</b>：日光市有禁止餵猴的條例。猴子靠近時不要開窗、不要停在路上拍照。');}
/* ---------- 英文 ---------- */
Object.assign(I18N_EN,{
'いろは坂・上山':'Irohazaka uphill','いろは坂・下山':'Irohazaka downhill','路線 · 日光':'Route · Nikko','日光':'Nikko',
'秋天清晨的日光：第二いろは坂 20 個髮夾彎（上山專用的兩車道），彎道裡用兩條車道的觀光巴士、濕落葉和背陰處的霜、明智平的霧和排隊車，最後停進華嚴瀑布旁的停車場。':'Nikko on an autumn morning: the 20 hairpins of the 2nd Irohazaka (two lanes, uphill only), a tour bus using both lanes in the bends, wet leaves and frost in the shade, fog and a queue at Akechidaira, then park next to Kegon Falls.',
'秋天傍晚的日光：第一いろは坂 28 個髮夾彎（下山專用的一車道），長下坡用 B 檔、前面慢慢下山的觀光巴士不能超、最急的「し」「ゑ」彎、霧和濕落葉，最後開進日光市區停車。':'Nikko on an autumn evening: the 28 hairpins of the 1st Irohazaka (one lane, downhill only). Use B on the long descent, no overtaking the slow tour bus ahead, the tightest bends し and ゑ, fog and wet leaves, then park in Nikko town.',
'秋天清晨從日光市區開到馬返，接著上第二いろは坂：上山專用的單行道、兩車道，20 個髮夾彎每個都有一面「いろは」牌（い～ね）。前面的觀光巴士轉彎時會用到兩條車道；上段背陰處的濕落葉和霜很滑，明智平一帶常起霧，停車場入口排著等著進去的車。過了明智平還是上山專用的單行道，穿過山裡的隧道，到中禪寺溫泉才看得到中禪寺湖；終點是華嚴瀑布旁的停車場。預設夏季胎。':'An autumn morning drive from Nikko town to Umagaeshi, then up the 2nd Irohazaka: a one-way, two-lane uphill road with 20 hairpins, each with an Iroha sign (い to ね). The tour bus ahead uses both lanes in the bends; wet leaves and frost in the shaded upper section are slippery, fog is common around Akechidaira, and cars queue at its car park entrance. Past Akechidaira the road is still one-way uphill and runs through a tunnel in the mountain; Lake Chuzenji only comes into view at Chuzenji Onsen. The finish is the car park next to Kegon Falls. Summer tires by default.',
'同一天傍晚從華嚴瀑布的停車場出發，經過中禪寺溫泉，從二荒橋前下第一いろは坂：下山專用的一車道，28 個髮夾彎（な～ん），一路下坡要用 B 檔，不然煞車會過熱。前面慢慢下山的觀光巴士不能超，最急的是「し」「ゑ」兩個彎。下到馬返之後是雙向道路，經過清滝進日光市區，終點是市區的停車場。預設夏季胎。':'The same evening, leave the Kegon Falls car park, pass Chuzenji Onsen and head down the 1st Irohazaka at Futarabashi-mae: a one-way, one-lane downhill road with 28 hairpins (な to ん). Use B all the way down or the brakes overheat. No overtaking the tour bus crawling down ahead; the tightest bends are し and ゑ. After Umagaeshi the road is two-way again, through Kiyotaki into Nikko town, finishing at a town car park. Summer tires by default.',
'第二いろは坂':'2nd Irohazaka','前方隧道：開大燈，隧道裡不換車道、保持車距':'Tunnel ahead: lights on, no lane changes inside, keep your distance','第一いろは坂':'1st Irohazaka','いろは坂':'Irohazaka','サル注意':'サル注意 (Monkeys)','二方向交通':'二方向交通 (Two-way traffic)','下り坂 8%':'下り坂 8% (Downhill 8%)','凍結注意':'凍結注意 (Icy road)','横断歩道':'横断歩道 (Crosswalk)',
'第二いろは坂：上山專用的單行道，兩條車道都往上':'2nd Irohazaka: one-way uphill; both lanes go up',
'路標「つづら折りあり」：前方連續髮夾彎，彎前的直線就減速':'Sign "つづら折りあり" (winding road): hairpins ahead, slow down on the straight before each bend',
'路標「サル注意」：日光的猴子常坐在路邊，不要停車、不要餵':'Sign "サル注意" (monkeys): monkeys often sit by the road in Nikko. Don\'t stop, don\'t feed them',
'路標「凍結注意」：上段背陰處清晨會結霜，路面發白就放慢':'Sign "凍結注意" (icy road): shaded spots up high frost over in the morning. Slow down if the road looks white',
'第一いろは坂：下山專用的單行道，只有一條車道，不能超車':'1st Irohazaka: one-way downhill, one lane only, no overtaking',
'路標「下り坂 8%」：前方長下坡，現在就換 B 檔，不要一路踩煞車':'Sign "下り坂 8%" (downhill): long descent ahead. Shift to B now, don\'t ride the brakes',
'路標「二方向交通」：單行道到這裡結束，對向車會從右邊來，靠左開':'Sign "二方向交通" (two-way traffic): the one-way section ends here. Oncoming cars come on your right, keep left',
'前方斑馬線：觀光客多，有人要過就停車':'Crosswalk ahead: lots of tourists. Stop if anyone is crossing',
'馬返・第二いろは坂入口':'Umagaeshi: 2nd Irohazaka entrance','第二いろは坂（20 彎）':'2nd Irohazaka (20 hairpins)','上段：背陰處、霧':'Upper section: shade and fog','明智平':'Akechidaira','華嚴瀑布停車場':'Kegon Falls car park',
'中禪寺溫泉':'Chuzenji Onsen','第一いろは坂（28 彎）':'1st Irohazaka (28 hairpins)','最急的「し」「ゑ」':'The tightest bends: し and ゑ','馬返':'Umagaeshi','清滝（雙向道路）':'Kiyotaki (two-way road)','日光市區':'Nikko town','日光市區停車場':'Nikko town car park',
'第二いろは坂：上山專用的單行道、兩車道。走左側車道，超車才用右側；彎道裡不要換車道':'2nd Irohazaka: one-way uphill with two lanes. Use the left lane, the right lane only to overtake, and don\'t change lanes in a bend',
'每個彎都有一面「いろは」牌：彎前的直線就減速到 20 左右，彎裡不踩煞車，眼睛看彎的出口':'Every hairpin has an Iroha sign: slow to about 20 on the straight before it, don\'t brake in the bend, look to the exit',
'上段背陰處清晨會結霜，明智平一帶常起霧：放慢，看路邊的白線':'Shaded spots up high frost over in the morning, and fog is common around Akechidaira: slow down and follow the white edge line',
'明智平停車場（看華嚴瀑布的纜車站）：紅葉季常排隊。不進去就從右車道慢慢超過排隊的車':'Akechidaira car park (ropeway to view Kegon Falls): there\'s often a queue in autumn. If you\'re not going in, pass the queue slowly in the right lane',
'明智平之後（隧道）':'After Akechidaira (tunnel)','過了明智平還是上山專用的單行道：進隧道前開大燈，隧道裡不換車道':'Past Akechidaira the road is still one-way uphill: lights on before the tunnel, no lane changes inside',
'中禪寺溫泉':'Chuzenji Onsen','第二いろは坂到這裡結束：溫泉街這一小段是雙向道路，靠左行駛。右邊就是中禪寺湖':'The 2nd Irohazaka ends here: this short stretch through the hot-spring town is two-way, keep left. Lake Chuzenji is on your right',
'快到了：左側是華嚴瀑布的停車場，慢慢開，停進黃色框的停車格':'Almost there: the Kegon Falls car park is on the left. Go slowly and park in the yellow box',
'中禪寺溫泉：觀光客多，慢慢開。傍晚天色暗得快，提早開大燈':'Chuzenji Onsen: lots of tourists, drive slowly. It gets dark fast in the evening, turn your lights on early',
'第一いろは坂：下山專用的一車道，不能超車。長下坡先換 B 檔，彎前的直線就減速':'1st Irohazaka: one lane, downhill only, no overtaking. Shift to B for the long descent and slow down on the straight before each bend',
'前方是最急的「し」「ゑ」兩個彎：降到 15，彎裡不煞車':'Next are the tightest bends, し and ゑ: slow to 15, don\'t brake in the bend',
'馬返：いろは坂到這裡結束。公車站有巴士停靠，經過時放慢':'Umagaeshi: the end of the Irohazaka. A bus stops at the bus stop here, slow down as you pass',
'這裡開始是雙向道路：靠左行駛，對向有車':'Two-way road from here: keep left, there is oncoming traffic',
'日光市區：號誌路口、斑馬線的觀光客多，速限 40':'Nikko town: traffic lights and crosswalks busy with tourists, limit 40',
'快到了：左側是停車場，慢慢開，停進黃色框的停車格':'Almost there: the car park is on the left. Go slowly and park in the yellow box',
'第二いろは坂：兩條車道都往上，平常走左側車道':'2nd Irohazaka: both lanes go up, normally use the left lane',
'中禪寺溫泉：日本靠左行駛，開在中央線左邊':'Chuzenji Onsen: Japan drives on the left, stay left of the center line',
'第二いろは坂是上山專用的單行道：兩條車道都往上，中間的白虛線是車道線，不是中央線。平常走左側，超車才用右側。':'The 2nd Irohazaka is one-way uphill: both lanes go up, and the white dashed line between them is a lane line, not a center line. Use the left lane; the right one is for overtaking.',
'髮夾彎：彎前的直線就減速到 20 左右，彎裡不踩煞車、不換車道，眼睛看彎的出口。':'Hairpins: slow to about 20 on the straight before the bend. Don\'t brake or change lanes in the bend, look to the exit.',
'大巴士轉髮夾彎要用到兩條車道：在彎前跟在後面等它轉完，不要從旁邊或內側鑽過去。':'Big buses need both lanes to turn a hairpin: wait behind until it\'s through, don\'t squeeze past beside or inside it.',
'背陰處的濕落葉和清晨的霜很滑：路面發白、有落葉就提早減速，不急煞、不急打方向。':'Wet leaves and morning frost in the shade are slippery: slow down early on white or leaf-covered road, no hard braking or sharp steering.',
'起霧：開大燈，放慢到 30 左右，看路邊的白線。':'Fog: lights on, slow to about 30, follow the white edge line.',
'明智平停車場滿了就不要停在路上等：不進去就從右車道慢慢超過排隊的車。':'If the Akechidaira car park is full, don\'t wait on the road: pass the queue slowly in the right lane.',
'日光的猴子不要餵、不要開窗，也不要停在路上拍照。':'Don\'t feed Nikko\'s monkeys, don\'t open the window, and don\'t stop on the road for photos.',
'第一いろは坂是下山專用的一車道：不能超車，前面慢就跟著，保持車距。':'The 1st Irohazaka is a one-lane, downhill-only road: no overtaking. If the car ahead is slow, follow at a safe distance.',
'長下坡：下坡前就換 B 檔（有的車是 S、2 或 L），讓引擎拖住速度；一路踩煞車會過熱失靈。':'Long descents: shift to B (S, 2 or L on some cars) before going down and let the engine hold your speed. Riding the brakes makes them overheat and fail.',
'髮夾彎：彎前的直線就減速，最急的「し」「ゑ」降到 15，彎裡不煞車。':'Hairpins: slow down on the straight before the bend, to 15 for the tightest ones (し and ゑ). Don\'t brake in the bend.',
'大巴士轉彎要用整個路寬：跟在後面，不要從旁邊鑽。':'Big buses use the whole road to turn: stay behind, don\'t squeeze past.',
'傍晚起霧：開大燈、放慢到 30 左右，看路邊的白線。濕落葉很滑，彎前就減速。':'Evening fog: lights on, slow to about 30 and follow the white edge line. Wet leaves are slippery, slow down before the bend.',
'下到馬返之後是雙向道路：靠左行駛。市區斑馬線有人就停車。':'After Umagaeshi the road is two-way: keep left. In town, stop for anyone at a crosswalk.',
'安全抵達華嚴瀑布停車場並停進停車格、沒有違規。髮夾彎入彎 ≤25、彎道裡不換車道、不和巴士在彎道並排、經過明智平排隊車 ≤30、濕落葉 ≤25、結霜 ≤20、霧中 ≤35、經過猴子 ≤15 是 A。':'Reach the Kegon Falls car park safely, park in the bay, no violations. Grade A: hairpin entry ≤25, no lane changes in bends, never beside the bus in a bend, ≤30 past the Akechidaira queue, ≤25 on wet leaves, ≤20 on frost, ≤35 in fog, ≤15 past monkeys.',
'安全抵達日光市區的停車場並停進停車格、沒有違規。髮夾彎入彎 ≤25、下坡 B 檔六成以上時間、沒有超車、濕落葉 ≤25、霧中 ≤35、經過猴子 ≤15、讓行人是 A。':'Reach the Nikko town car park safely, park in the bay, no violations. Grade A: hairpin entry ≤25, B gear for at least 60% of the descent, no overtaking, ≤25 on wet leaves, ≤35 in fog, ≤15 past monkeys, yield to pedestrians.',
'髮夾彎入彎最高時速 {0}。每個彎前都有減速，很好。':'Top hairpin entry speed: {0} km/h. Good, you slowed before every bend.',
'髮夾彎入彎最高時速 {0}。太快了：髮夾彎要在彎前的直線就減速到 20 左右，彎裡不踩煞車。':'Top hairpin entry speed: {0} km/h. Too fast: slow to about 20 on the straight before a hairpin and don\'t brake in it.',
'入彎最高時速':'Top hairpin entry speed','在彎道裡換了 {0} 次車道：髮夾彎裡看不到旁邊的車，換車道要在直線上。':'Changed lanes in a bend {0} times: you can\'t see cars beside you in a hairpin. Change lanes on straights.',
'彎道裡沒有換車道，很好。':'No lane changes in bends. Good.','彎道換車道':'Lane changes in bends',
'巴士在彎道裡用兩條車道轉彎時，你開到它旁邊了：大車轉髮夾彎會壓到隔壁車道，要在彎前跟在後面等它轉完。':'You drove beside the bus while it used both lanes in a bend: big vehicles cut across the other lane in hairpins. Wait behind it until it\'s through.',
'巴士轉彎時一直跟在後面，很好。':'You stayed behind the bus through the bends. Good.','和巴士並排':'Beside the bus','有':'Yes','沒有 ✓':'No ✓',
'經過明智平排隊車的時速 {0}。有放慢，很好：排隊的車可能突然切出來。':'Speed past the Akechidaira queue: {0} km/h. Good, you slowed down: queuing cars may pull out suddenly.',
'經過明智平排隊車的時速 {0}。太快了：排隊的車和下車的人可能突然出來，經過時放慢到 30 以下。':'Speed past the Akechidaira queue: {0} km/h. Too fast: queuing cars and people getting out can appear suddenly. Pass at 30 or less.',
'經過排隊車時速':'Speed past the queue',
'濕落葉路面最高時速 {0}。有放慢，很好。':'Top speed on wet leaves: {0} km/h. Good, you slowed down.','濕落葉路面最高時速 {0}。太快了：濕落葉和濕的鐵板一樣滑，彎前就要減速。':'Top speed on wet leaves: {0} km/h. Too fast: wet leaves are as slippery as a wet steel plate. Slow down before the bend.','濕落葉最高時速':'Top speed on wet leaves',
'結霜路面最高時速 {0}。有放慢，很好。':'Top speed on frost: {0} km/h. Good, you slowed down.','結霜路面最高時速 {0}。太快了：路面發白可能結霜，降到 20 以下，不急煞、不急打方向。':'Top speed on frost: {0} km/h. Too fast: a white road may be frosted. Slow to under 20, no hard braking or sharp steering.','結霜最高時速':'Top speed on frost',
'霧中最高時速 {0}。有放慢，很好。':'Top speed in fog: {0} km/h. Good, you slowed down.','霧中最高時速 {0}。霧裡看不到彎道：開大燈，放慢到 30 左右，看路邊的白線。':'Top speed in fog: {0} km/h. You can\'t see the bends in fog: lights on, slow to about 30, follow the white edge line.','霧中最高時速':'Top speed in fog',
'下坡時 B 檔使用率 {0}%。很好，引擎幫你拖住了車速。':'B gear on the descent: {0}% of the time. Good, the engine held your speed.','下坡時 B 檔使用率 {0}%。太低了：長下坡一路踩煞車，煞車會過熱失靈。下坡前就換 B 檔。':'B gear on the descent: {0}% of the time. Too low: riding the brakes down a long hill makes them overheat and fail. Shift to B before the descent.','下坡 B 檔':'B gear on descent',
'你在一車道的下山路上超過了巴士：第一いろは坂不能超車，前面慢就跟著。':'You overtook the bus on the one-lane descent: no overtaking on the 1st Irohazaka. If it\'s slow, follow it.',
'一直跟在慢慢下山的巴士後面，沒有硬超，很好。':'You stayed behind the slow bus all the way down. Good.','超車':'Overtaking',
'入彎太快（{0}）：髮夾彎要在直線上就減速到 20 左右':'Too fast into the bend ({0}): slow to about 20 on the straight before a hairpin',
'第一個髮夾彎「{0}」：直線上就減速到 20，彎裡不踩煞車，眼睛看彎的出口':'First hairpin, "{0}": slow to 20 on the straight, don\'t brake in the bend, look to the exit',
'前方是最急的「し」「ゑ」兩個彎：降到 15':'Next are the tightest bends, し and ゑ: slow to 15',
'彎道裡不要換車道：髮夾彎看不到旁邊的車':'Don\'t change lanes in a bend: you can\'t see cars beside you in a hairpin',
'濕落葉很滑：彎前就減速，不急煞、不急打方向':'Wet leaves are slippery: slow down before the bend, no hard braking or sharp steering',
'路面發白＝結霜：放慢到 20 以下，不急煞':'White road = frost: slow to under 20, no hard braking',
'起霧了：開大燈、放慢到 30 左右，看路邊的白線':'Fog: lights on, slow to about 30, follow the white edge line',
'前面有觀光巴士：大車轉髮夾彎會用到兩條車道，跟在後面，不要在彎道裡並排':'Tour bus ahead: big vehicles need both lanes in a hairpin. Stay behind, never beside it in a bend',
'前面有慢慢下山的觀光巴士：一車道不能超車，跟在後面、保持車距':'A tour bus is crawling down ahead: no overtaking on one lane. Stay behind at a safe distance',
'巴士轉彎時會壓到隔壁車道：不要開到它旁邊，退回後面等它轉完':'The bus cuts across the other lane as it turns: don\'t pull alongside, drop back and wait until it\'s through',
'一車道超車':'Overtaking on one lane','第一いろは坂是一車道：不能超車，前面慢就跟著！':'The 1st Irohazaka has one lane: no overtaking! If it\'s slow, follow it!',
'明智平停車場排隊中：不進去就打方向燈、從右車道慢慢超過排隊的車':'Queue at the Akechidaira car park: if you\'re not going in, signal and pass the queue slowly in the right lane',
'華嚴瀑布停車場：慢慢開進左側，停進黃色框的停車格':'Kegon Falls car park: turn in slowly on the left and park in the yellow box',
'日光市區停車場：慢慢開進左側，停進黃色框的停車格':'Nikko town car park: turn in slowly on the left and park in the yellow box',
'明智平排隊的車：打方向燈，從右車道慢慢超過':'Akechidaira queue: signal and pass slowly in the right lane',
'跟在巴士後面：大車轉彎會用到兩條車道':'Stay behind the bus: it needs both lanes to turn','跟在巴士後面：一車道不能超車':'Stay behind the bus: no overtaking on one lane',
'公車停靠：放慢，往右讓一點':'Bus at the stop: slow down and move right a little',
'你撞上了前面的車。':'You hit the car in front.','髮夾彎前後常有慢車和排隊的車：跟車至少 2 秒，彎前就減速。':'There are often slow and queuing cars around hairpins: keep at least 2 seconds behind and slow down before the bend.',
'你撞上了觀光巴士。':'You hit the tour bus.','大巴士轉髮夾彎會用到整個路寬：跟在後面保持車距，等它轉完，不要從旁邊鑽過去。':'Big buses use the whole road to turn a hairpin: stay behind at a distance and wait until it\'s through. Don\'t squeeze past.',
'国道120号（第二いろは坂）':'Route 120 (2nd Irohazaka)',
'秋天的日光：10 月下旬起，清晨いろは坂上段的背陰處可能結霜：路面發白就放慢；已經積雪或結冰，要雪胎或雪鏈才能開。11 月下旬到 3 月要冬季輪胎（雪胎或雪鏈），一般輪胎不能上いろは坂。':'Nikko in autumn: from late October, shaded spots on the upper Irohazaka can frost over in the early morning: slow down where the road looks white, and once there is snow or ice you need snow tires or chains. From late November to March you need winter tires (or chains); normal tires are not allowed on the Irohazaka.','国道120号（第一いろは坂）':'Route 120 (1st Irohazaka)',
'<b>單行道有兩條車道</b>時（例：日光的第二いろは坂），兩條都往同一方向，中間的白虛線是車道線：平常走左側，超車才用右側；<b>彎道裡不要換車道</b>。':'On a <b>one-way road with two lanes</b> (e.g. Nikko\'s 2nd Irohazaka), both lanes go the same way and the white dashed line between them is a lane line: use the left lane and the right one only to overtake; <b>don\'t change lanes in bends</b>.',
'<b>長下坡</b>（山路、いろは坂）：下坡前換 <b>B 檔</b>（有的車是 S、2 或 L）用引擎煞車，不要一路踩煞車，煞車會過熱失靈。':'<b>Long descents</b> (mountain roads, the Irohazaka): shift to <b>B</b> (S, 2 or L on some cars) before going down and let the engine brake. Riding the brakes makes them overheat and fail.',
'日光等觀光地的<b>猴子不要餵</b>：日光市有禁止餵猴的條例。猴子靠近時不要開窗、不要停在路上拍照。':'<b>Don\'t feed the monkeys</b> at tourist spots such as Nikko: Nikko has an ordinance against it. If monkeys come close, keep the windows shut and don\'t stop on the road for photos.'});
/* ===== [1.5-NIKKO] end ===== */
