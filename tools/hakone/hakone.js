/* ===== [1.6-HAKONE] 新路線「箱根湯本 → 芦ノ湖」（冬天清晨、無雪；熱門路線 group:'trip'，完整版才能玩） =====
   使用者核准設計預覽（/home/claude/out16/hak/）全部照建議：1 關、冬天清晨無雪（背陰處結冰，不要北海道雪牆）、完整版、原創配色 2 節登山小電車。
   路線（遊戲內壓縮約 2.4 km，玩家自己開約 5 分鐘）：箱根湯本溫泉街（斑馬線、紅燈）→ 塔ノ沢上坡 → 大平台 6 個髮夾彎（國道 1 號是雙向兩車道，
     第 3 個彎有對向登山巴士轉彎壓過中線）→ 宮ノ下（窄、溫泉街）→ 小涌谷平交道（登山小電車；過去就在塞車，對面沒空間不能進）
     → 芦之湯高原（電光看板「すべり止め必要」、清晨背陰處結冰、晨霧）→ 元箱根・芦ノ湖畔（看得到對岸的富士山，「駐停車禁止」）→ 湖畔停車場。
   重用：日光的髮夾彎地形／樹／湖面／教練方向盤（NK_KEYS 加 'hakone'，nkProf、nkTerrain、nkLake、nkCoach…）、富士的富士山天空層（FJ.fuji）與停車格、
     規則關的平交道（rules k:'rail'，警報、柵欄、火車）、v19 的斑馬線行人／紅燈前車、電光看板。猴子不用。
   「無雪的冬天」：內部 season 用 'autumn'（所有非雪季的路面、路肩、護欄、地面顏色），樹改成杉＋常綠闊葉（樟）＋落葉的闊葉；
     選單、地圖顯示「冬」（包 g19SeasonOf）；路面只有清晨背陰處結冰（SURF.frost，只在清晨）。
   日光那邊專屬的東西在箱根關掉：いろは牌、落葉、觀光巴士 nkb1 的事件（nkTick 換成 hkTick；nkCoach 外面再包 hkCoach 加停車點）。
   原型遠處的白色「破綻」：鏡頭 far＝2.3／霧密度（約 270 m），往下看山谷時 270 m 外的地面被裁掉、露出天空層的山 → ① 箱根用冬天清晨乾淨的空氣
     （霧密度 0.0085→0.0053，far 約 430 m；再遠 draw call 會超過富士 +15%）② 地形外側最後一欄改成外輪山（hkRim，約 380 m 外的山坡），往下看是霧裡的山坡。
   車流不互相穿過（使用者回報「車子和車子好像可以穿過去」）：對向車流在巴士事件期間不生在巴士附近、跟在巴士後面至少 14 m；平交道警報時對向車停在柵欄外；
     平交道後的車隊自己保持 9 m 間隔。
   黃色實線中央線（使用者決定）：引擎通用支援 lv.yellowC＝[[s0,s1],…]（沒設的關卡完全不動）：範圍內的白色中央虛線拿掉、改畫一條連續的黃色實線
     （MAT.mark 同一種材質換顏色，1 個網格）；lv.yellowSkip 是不畫的地方（平交道上）。箱根：溫泉街（湯本、宮ノ下）和湖畔維持白虛線，
     湯本出口～宮ノ下（塔ノ沢、大平台髮夾彎）、宮ノ下～芦ノ湖（小涌谷平交道前後、芦之湯高原）是黃色實線（山路彎道多、平交道前 30 m 本來就禁止超車）。
     教練第一次進黃線區講「黃線不能跨越超車」；跨越黃線（車身越過中線 0.4 m 以上）算一次，A 標準要 0 次。
   緊急車輛接點（另一個代理）：lv.emg16＝{s,s0,s1,busy(s)}：s 建議位置、[s0,s1] 可用的雙向直線段、busy(s) 為真時那裡有巴士／平交道事件（不要排在一起）。
   效能：重用日光的地形與樹（同一套 InstancedMesh），電車用 [1.4-MOVE] 同一個網格只換配色，富士山天空層 1 個 draw call；
     空氣比日光／富士清（霧 ×0.62，far 約 430 m）。
   載入時建立的 THREE 物件不吃遊戲的 Math.random。 */
const HK={err:0,fogK:.62,lvRef:null,rim:0};
const HK_KEY='hakone';
function hkIs(lv){return !!(lv&&lv.key===HK_KEY);}
NK_KEYS.add(HK_KEY);
VIS4_MIX.hakone={con:[[0,.55],[6,.45]],toDec:.35,dec:[[15,.6],[16,.4]],und:[[21,.5],[24,.3],[22,.2]],snow:0};
F24_REG.hakone={con:[['cedar',.85],['larch',.15]],brd:[['camphor',.6],['broad',.4]]};
const HK_SP=[['cedar',.5],['camphor',.32],['broad',.18]];
{const _r=f24Region;f24Region=function(lv){if(hkIs(lv))return'hakone';return _r(lv);};}
G20_REGION.hakone='箱根';GTOPIC.hakone='箱根';USE.hakone=['油門','煞車','方向盤'];
// 選單、地圖：冬（內部 season 'autumn' 只是「非雪季」的畫法）
{const _g=g19SeasonOf;g19SeasonOf=function(lv){if(hkIs(lv))return'winter';return _g(lv);};}
// 日光專屬：いろは牌、落葉不放；山坡的樹換箱根的樹種
{const _s=nkSigns;nkSigns=function(lv){if(hkIs(lv)){NK.signs=[];NK.signN=0;return;}return _s(lv);};}
{const _l=nkLeaves;nkLeaves=function(lv){if(hkIs(lv))return;return _l(lv);};}
{const _t=nkTreesAdd;nkTreesAdd=function(lv){if(!hkIs(lv))return _t(lv);const keep=NK_SP.slice();NK_SP.splice(0,NK_SP.length,...HK_SP);try{return _t(lv);}finally{NK_SP.splice(0,NK_SP.length,...keep);}};}
/* ---------- 外輪山：箱根是火山口地形，四周是山。地形外側（沒有夾在兩層路之間、不在彎道內側的那幾列）最後一欄改成遠處的山（約 380 m 外、
   比路線最高點高 50 m），往下看山谷時看到的是霧裡的山坡，不是 far 外被裁掉、露出天空層的白色（原型的白色破綻）。離別段路 40 m 內就不延伸（不蓋到路）。 */
function hkRim(lv,P){const N=pts.length;let maxY=-1e9;for(const p of pts)maxY=Math.max(maxY,p.y);const rimY=maxY+50,cell=40,G=new Map(),key=(i,j)=>i*100003+j;
 for(let k=0;k<N;k+=3){const q=pts[k],kk=key(Math.floor(q.x/cell),Math.floor(q.z/cell));let a=G.get(kk);if(!a)G.set(kk,a=[]);a.push(k);}
 const near=(x,z,r0)=>{const i=Math.floor(x/cell),j=Math.floor(z/cell);for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){const A=G.get(key(a,b));if(A)for(const k of A){if(Math.abs(k-r0)<70)continue;const q=pts[k];if((q.x-x)**2+(q.z-z)**2<1600)return true;}}return false;};
 const seed=91;let n=0;
 for(let r=0;r<N;r++){const p=pts[r],ch=Math.cos(p.h),sh=Math.sin(p.h);
  for(let si=0;si<2;si++){const side=si?-1:1,F=P[si][r];if(F.kind!=='grass'||F.D[11]<150||p.curv*side>1/600)continue;const nx=side*ch,nz=-side*sh;
   let L=380;for(let d=F.D[11];d<=380;d+=20){if(near(p.x+nx*d,p.z+nz*d,r)){L=d-40;break;}}if(L<F.D[11]+40)continue;
   const hr=rimY-p.y+(vnoise(p.s*.01,si*3,seed)-.5)*40;F.D[11]=L;F.H[11]=Math.max(F.H[10],hr);F.H[10]=Math.max(F.H[10],hr*.35);F.rim=1;n++;}}
 HK.rim=n;}
{const _p=nkProf;nkProf=function(lv){const P=_p(lv);if(hkIs(lv)&&!P.hkRim){P.hkRim=1;try{hkRim(lv,P);}catch(e){HK.err++;__elog(e,'hakone rim');}}return P;};}
/* ---------- 路線 ---------- */
function hkRoute(){const R=[16,18,15,20,17,16],leg=[46,58,40,56,48];
 const PRE=[{len:60},{len:50,r:260},{len:100},{len:40,r:-180},{len:80},{len:90,r:-400},{len:50}];
 const POST=[{len:60},{len:40,r:-200},{len:160},{len:30,r:150},{len:150},{len:170,r:-600},{len:130},{len:60,r:300},{len:230},{len:130}];
 const G=nkMake({pre:PRE,R,leg,dir0:1,kana0:0,post:POST}),P0=G.HPEND,T=G.total;
 const E={arcs:G.arcs,HP0:G.HP0,HPEND:G.HPEND,kana0:0,up:true,hk:1};
 E.TOWN=[0,340];E.CW=200;E.X=196;E.MIYA=[P0+100,P0+260];E.RAIL=P0+330;E.ICE=[P0+430,P0+610];E.fog=[P0+500,P0+680];E.BOARD=P0+380;
 E.LAKE=[T-370,T-120];E.LOT=[T-110,T-20];E.SLOT={s:T-60,d:6.4};E.TWO=T;E.HB=2;E.BUS0=120;E.frost=[];E.leafOn=[];E.leafSkip=[];E.oneWay=[];
 E.urban=[E.TOWN,E.MIYA];E.urbanL=[];E.NOSTOP=[E.LAKE[0],E.LOT[0]-12];
 const gr=s=>{if(s<E.TOWN[1])return .02;if(s<G.HP0)return .06;for(const q of G.arcs)if(s>=q.s0&&s<q.s1)return .035;if(s<G.HPEND)return .07;const t=s-G.HPEND;
  return t<290?.03:t<370?0:t<640?.015:t<800?-.03:0;};
 // 結冰：清晨背陰處（芦之湯一帶）一段一段；白天是濕的（照富士 fjFrosty）
 const surf=s=>{if(s>=E.ICE[0]&&s<=E.ICE[1]&&(Math.floor((s-E.ICE[0])/40)%2===0))return fjFrosty()?'frost':'wet';return'dry';};
 const lv=v19Lv({key:HK_KEY,name:'箱根湯本 → 芦ノ湖',tag:'路線 · 箱根',cardN:'HK',region:'hakone',lat:35.23,lng:139.05,_tire:'stud',season:'autumn',tod:'dawn',weather:'clear',
  short:'冬天清晨的箱根：溫泉街的斑馬線、國道 1 號雙向的髮夾彎（對向登山巴士轉彎會壓過中線）、登山小電車的平交道和塞車、背陰處結冰和晨霧，最後在看得到富士山的芦ノ湖畔停車。',
  segs:G.segs,surf,grade:gr,shade:[],crossings:[E.X],CW:E.CW,obstacle:{s:E.X-5.5,d:LANE,trigger:0,kind:'car'},nk:E,
  startS:8,finishS:E.SLOT.s+20,parkS:E.LOT[0]-6,slot:E.SLOT,lot:[E.LOT[0]+2,E.LOT[1]-2,9.2,26],
  urban:E.urban,cityBlocks:true,blockK:.6,roofCol:0x55504a,
  fogZones:[{s0:E.fog[0],s1:E.fog[1],d:.022}],
  v19v:s=>hkV(lv,s),
  signs:[{s:E.CW-28,sym:'xwalk',plate:'横断歩道',say:'前方斑馬線：溫泉街觀光客多，有人要過就停車'},
         mk15Sign(G.HP0-60,'tsuR'),
         {s:E.RAIL-60,sym:'rail',plate:'踏切あり',say:'路標「踏切あり」：前方有登山電車的平交道，準備在停止線前停車'},
         {s:E.ICE[0]-30,sym:'slip',plate:'凍結注意',say:'路標「凍結注意」：清晨背陰處會結冰，路面發白就放慢'},
         {s:E.NOSTOP[0]+20,sym:'nostop',plate:'駐停車禁止',say:'「駐停車禁止」：湖畔這一段不能停車，想拍富士山請開進停車場'}],
  boards:[{s:E.BOARD,lines:['すべり止め','必要'],say:'電光看板「すべり止め必要」：前方可能結冰，沒有冬季輪胎或雪鏈就不能往前開'}],
  zones:[{s:0,name:'箱根湯本（溫泉街）',say:'箱根湯本：溫泉街速限 30，斑馬線常有觀光客，停著的巴士前後有人會走出來'},
         {s:G.HP0-40,name:'大平台的髮夾彎',say:'大平台：國道 1 號是雙向道，彎裡可能有對向的大車。彎前的直線就減速，靠左、不切彎'},
         {s:E.MIYA[0],name:'宮ノ下',say:'宮ノ下：路窄、旅館前常有行人和臨停的車，放慢到 30 以下'},
         {s:E.RAIL-90,name:'小涌谷平交道',say:'小涌谷平交道：登山電車。停止線前完全停車、開窗聽、看左右'},
         {s:E.ICE[0]-60,name:'芦之湯',say:'芦之湯：標高最高的一段，冬天清晨背陰處結冰，常起霧：放慢，看路邊的白線'},
         {s:E.LAKE[0],name:'元箱根・芦ノ湖',say:'芦ノ湖畔：對岸看得到富士山，但路上不能停車拍照，開進前面的停車場'},
         {s:E.LOT[0]-40,name:'湖畔停車場',say:'快到了：左側是湖畔停車場，慢慢開，停進黃色框的停車格'}],
  rulesKeepLeft:true,rulesFirstS:20,rulesFirstSay:'箱根湯本：日本靠左行駛，開在中央線左邊',
  rules:[{k:'limit',s:20,v:30},{k:'limit',s:E.TOWN[1]+10,v:40},{k:'limit',s:E.MIYA[0]-10,v:30},{k:'limit',s:E.MIYA[1]+10,v:40},{k:'rail',s:E.RAIL,alarm:true}],
  scene:'冬天清晨從箱根湯本出發，走國道 1 號上山到芦ノ湖。湯本溫泉街速限 30，斑馬線常有觀光客；過了塔ノ沢是大平台的連續髮夾彎：國道 1 號是雙向兩車道（日光いろは坂是單行道），對向下山的登山巴士轉彎會壓過中線，要在彎前停住等它轉完。宮ノ下路窄、有行人；小涌谷有登山電車的平交道，過去就在塞車，對面沒空間就不能進。芦之湯一帶清晨背陰處結冰、常起霧，電光看板顯示「すべり止め必要」。最後到元箱根的芦ノ湖畔，對岸看得到富士山，終點是湖畔停車場。這一天沒下雪，但背陰處會結冰，預設雪胎。',
  tips:['國道 1 號是雙向兩車道：髮夾彎裡可能有對向的大車，彎前就減速到 20 左右，靠左、不切彎。',
        '中央線是黃色實線的路段禁止超車：黃線不能跨越（溫泉街、湖畔是白虛線）。',
        '對向的大巴士轉髮夾彎會壓過中線：在彎前停住，等它轉完再走。',
        '溫泉街：速限 30；斑馬線有人就停，停著的巴士前後常有人走出來。',
        '平交道：停止線前完全停車，開窗聽、看左右；警報響了就等。對面塞車、沒有空間就不要進去，不能停在軌道上。',
        '電光看板「すべり止め必要」：沒有冬季輪胎或雪鏈就不能往前開。路面發白就是結冰：用雪胎也要很慢，不急煞、不急打方向。',
        '起霧：開大燈，放慢到 30 左右，看路邊的白線。',
        '看到富士山也不要在路邊停車拍照：湖畔是「駐停車禁止」，開進停車場再看。'],
  goal:'安全抵達湖畔停車場並停進停車格、沒有違規。溫泉街 ≤30、斑馬線有人就停、髮夾彎入彎 ≤20、不跨越黃線、對向巴士轉彎時在彎前等、平交道完全停車且對面沒空間不進去、結冰路面 ≤25、霧中 ≤35、湖畔不臨停是 A。',
  evalParts:[HKE_town,V19E.ped,HKE_hp,HKE_yl,HKE_bus,HKE_rail,HKE_ice,NKE_fog,FJE_stop,FJE_slot,V19E.close],
  v19extra(lv){nkBuild(lv);}});
 lv.land=(s,side)=>nkLand(lv,s,side);lv.noRail=(s,side)=>nkNoRail(lv,s,side);lv.gpY=nkMinY(lv)-8;lv.gpCol=0x3a3a2c;
 lv.yellowC=[[E.TOWN[1],E.MIYA[0]],[E.MIYA[1],E.LAKE[0]]];lv.yellowSkip=[[E.RAIL-3,E.RAIL+11]];
 // 緊急車輛接點（[1.6-EMG] 用）：宮ノ下之後到平交道前的雙向直線
 lv.emg16={s:E.MIYA[1]-40,s0:P0+60,s1:E.RAIL-70,busy:s=>{const q=E.arcs[E.HB];return(s>q.s0-120&&s<q.s1+140)||(s>E.RAIL-120&&s<E.RAIL+40);}};
 return lv;}
function hkV(lv,s){const E=lv.nk;if(s>=E.LOT[0]-10)return 12;if(s<E.TOWN[1])return 27;if(s<E.HP0-30)return 32;
 if(s<E.HPEND+10){const q=nkArcAt(lv,s)||nkArcAt(lv,s+5)||nkShortLeg(lv,s);return q?17:28;}
 if(s<E.MIYA[1])return 26;if(s>=E.ICE[0]-15&&s<=E.ICE[1])return 19;if(s>=E.fog[0]&&s<=E.fog[1])return 30;return s>=E.LAKE[0]?30:33;}
/* ---------- 評分 ---------- */
function HKE_town(st){const m=st.townMax||0;return{line:'溫泉街（湯本、宮ノ下）最高時速 '+m.toFixed(0)+'。'+(m<=31?'有守速限 30，很好。':'太快了：溫泉街速限 30，行人多、路窄。'),stat:['溫泉街最高時速',m.toFixed(0)],a:m<=31,b:m<=40};}
function HKE_hp(st){if(st.hpMax==null)return null;const m=st.hpMax;return{line:'髮夾彎入彎最高時速 '+m.toFixed(0)+'。'+(m<=21?'每個彎前都有減速，很好。':'太快了：髮夾彎要在彎前的直線就減速到 20 左右，彎裡不踩煞車。'),stat:['入彎最高時速',m.toFixed(0)],a:m<=21,b:m<=30};}
function HKE_yl(st){const n=st.yCross||0;return{line:n?'跨越黃線 '+n+' 次：黃色實線＝禁止超車，車身不能越到對向車道。':'沒有跨越黃線，很好。',stat:['跨越黃線',n+' 次'],a:!n,b:n<=1};}
function HKE_bus(st){if(!st.busSeen)return null;const bad=!!st.busArc;return{line:bad?'對向巴士在轉彎時你開進了彎道：大車轉髮夾彎會壓過中線，要在彎前停住等它轉完。':(st.busWait?'對向巴士轉彎時在彎前停住等它，很好。':'和對向巴士錯車時沒有擠在彎道裡，很好。'),stat:['對向巴士',bad?'彎裡會車':'讓 ✓'],a:!bad,b:true};}
function HKE_rail(st){const bad=!!st.railBox;return{line:bad?'平交道的對面還在塞車時你就開進去了：對面沒有空間時要在停止線前等，不然會被困在軌道上。':'平交道對面塞車時，在停止線前等到有空間才過，很好。',stat:['平交道對面',bad?'沒空間就進去':'等 ✓'],a:!bad,b:true};}
function HKE_ice(st){if(st.frostMax==null)return null;const m=st.frostMax;return{line:'結冰路面最高時速 '+m.toFixed(0)+'。'+(m<=25?'有放慢，很好。':'太快了：路面發白可能是結冰，用雪胎也會滑：要很慢，不急煞、不急打方向。'),stat:['結冰路面最高時速',m.toFixed(0)],a:m<=25,b:m<=35};}
/* ---------- NPC：對向登山巴士、平交道後的車隊 ---------- */
{const _ni=v19NpcInit;v19NpcInit=function(lv){const o=_ni(lv);if(!hkIs(lv))return o;const E=lv.nk;
 o.push({id:'hkb',kind:'bus',s:1e5,d:-LANE,dir:-1,v:0,ph:'wait',hide:1});
 o.push({id:'hkq1',kind:'car',s:E.RAIL+15,d:LANE,dir:1,v:0,ph:'q',hide:1},{id:'hkq2',kind:'car',s:E.RAIL+23,d:LANE,dir:1,v:0,ph:'q',hide:1});
 return o;};}
function hkRail(){for(const sp of GRU.spots)if(sp.k==='rail')return sp;return null;}
// 巴士在彎道裡的橫向位置：彎的兩端在自己車道（-1.5），彎中間壓過中線到 -0.15（車身左緣 +1.1）
function hkBusD(q,s){if(s<=q.s0||s>=q.s1)return-LANE;const k=Math.sin(Math.PI*(s-q.s0)/(q.s1-q.s0));return-LANE+(LANE-.15)*k;}
function hkBus(lv,st,c,dt,npc,front,rear){const E=lv.nk,b=npc.hkb;if(!b)return;const q=E.arcs[E.HB];
 if(b.ph==='wait'&&front>q.s0-230){if(front>q.s0-25){b.ph='gone';return;}
  const s0=q.s1+E.BUS0,p=posAt(s0,-LANE);const clear=!TR.cars.some(t=>t.active&&t.dir<0&&Math.abs(t.s-s0)<30);
  if(clear&&(Math.hypot(p.x-c.x,p.z-c.z)>110||front>q.s0-150)){b.ph='go';b.hide=0;b.s=s0;b.d=-LANE;b.v=20/KMH;st.busSeen=1;}}
 if(b.ph!=='go')return;
 const inA=nkArcAt(lv,b.s);let vt=(inA?15:22)/KMH;
 // 跟玩家對時間：巴士在玩家到彎前約 40 m 時開進彎道（玩家慢就等、快就要在彎前等它）
 if(b.s>q.s1+4&&front<q.s0-40){const tP=(q.s0-40-front)/Math.max(c.speed,4);vt=clamp((b.s-q.s1)/Math.max(tP,1),2.5,7);}
 // 前面有玩家擋在巴士要走的地方就停（不穿過玩家）
 const ah=b.s-front;if(ah>-2&&ah<16&&(c.d-.95)<(b.d+1.3)&&(c.d+.95)>(b.d-1.3))vt=0;
 b.v+=clamp(vt-b.v,-2.5*dt,1*dt);if(b.v<0)b.v=0;b.s-=b.v*dt;b.d+=(hkBusD(q,b.s)-b.d)*Math.min(1,dt*3);
 if(!st.busSaid&&front>q.s0-90&&b.s<q.s1+70){st.busSaid=1;coach('對向有登山巴士下來：大車轉髮夾彎會開過中線，在彎前停住等它轉完','warn',3.4,4);}
 const busIn=b.s>q.s0-6&&b.s<q.s1+8;
 if(busIn&&front>q.s0+1&&c.s<q.s1-1&&!st.busArc){st.busArc=1;coach('對向巴士正在轉彎：停下來，讓它先過！','danger',3,5);}
 if(busIn&&c.speed*KMH<2&&front>q.s0-32&&front<q.s0+1&&!st.busWait){st.busWait=1;coach('很好：在彎前等巴士轉完','info',2.4,3);}
 if(b.s<c.s-60||b.s<20){const p=posAt(Math.max(b.s,0),b.d);if(b.s<20||Math.hypot(p.x-c.x,p.z-c.z)>55){b.ph='gone';b.hide=1;b.v=0;}}}
function hkQueue(lv,st,c,dt,npc,front,rear){const E=lv.nk,q1=npc.hkq1,q2=npc.hkq2;if(!q1||!q2)return;const X=E.RAIL,sp=hkRail();
 for(const q of[q1,q2])if(q.ph==='q')q.hide=Math.abs(q.s-c.s)>230?1:0;
 if(q1.ph==='q'){if(sp&&sp.st&&sp.st.alarmDone&&sp.st.ph==='idle'&&c.s>X-140){st.qT=(st.qT||0)+dt;if(st.qT>3){q1.ph='go';q2.ph='go';}}
  if(!st.qSaid&&front>X-90){st.qSaid=1;coach('平交道過去就在塞車：對面沒有空間就不要進平交道，在停止線前等','warn',3.4,4);}
  if(front>X-.3&&rear<X+10&&!st.railBox){st.railBox=1;coach('平交道的對面沒有空間：不要開進去，會被困在軌道上','danger',3,5);}}
 // 車隊：q2 在前（平交道 +23 m）、q1 在後（+15 m，緊接平交道）；q1 跟 q2 保持 9 m 以上
 for(const q of[q2,q1]){if(q.ph!=='go')continue;let vt=26/KMH;if(q===q1&&q2.ph==='go'){const gap=q2.s-q1.s-9;if(gap<12)vt=Math.min(vt,Math.max(0,gap*.8));}
  q.v+=clamp(vt-q.v,-3*dt,1.3*dt);if(q.v<0)q.v=0;q.s+=q.v*dt;if(q.s>c.s+170||q.s>E.LOT[0]-30){q.ph='gone';q.hide=1;q.v=0;}}}
/* ---------- 每幀：事件、評分數字（取代日光的 nkTick；日光兩關照舊） ---------- */
function hkTick(lv,st,c,dt){const E=lv.nk,npc=nkNpcMap(st),[lf,lr]=carCorners(),front=c.s+lf,rear=c.s-lr,kmh=c.speed*KMH;
 hkTrainSync(lv);
 if(c.speed>1&&nkInR(E.urban,c.s))st.townMax=Math.max(st.townMax||0,kmh);
 const nq=nkArcAt(lv,front);if(nq&&st.hpLast!==nq.i){st.hpLast=nq.i;st.hpMax=Math.max(st.hpMax||0,kmh);st.hpN=(st.hpN||0)+1;
  if(kmh>27)coach('入彎太快（'+Math.round(kmh)+'）：髮夾彎要在直線上就減速到 20 左右','warn',2.4,4);}
 if(!st.hpSaid&&front>E.arcs[0].s0-70){st.hpSaid=1;coach('第一個髮夾彎：雙向道，彎裡可能有對向的車。直線上就減速到 20，靠左、不切彎','info',3.4,4);}
 // 黃色實線：第一次進黃線區提醒；車身越過中線 0.4 m 以上 0.3 秒＝跨越一次
 const inY=nkInR(lv.yellowC,c.s)&&!nkInR(lv.yellowSkip,c.s);
 if(inY&&!st.ySaid){st.ySaid=1;coach('中央線是黃色實線：禁止超車，黃線不能跨越','info',3.4,4);}
 if(inY&&c.speed>1&&c.d<.45){st.yT=(st.yT||0)+dt;if(st.yT>.3&&!st.yOn){st.yOn=1;st.yCross=(st.yCross||0)+1;coach('黃線不能跨越：開回自己的車道，黃線區不能超車','danger',2.8,5);}}
 else if(c.d>.8||!inY){st.yT=0;st.yOn=0;}
 hkBus(lv,st,c,dt,npc,front,rear);hkQueue(lv,st,c,dt,npc,front,rear);
 const sf=L.surf(c.s);if(sf==='frost'&&c.speed>1)st.frostMax=Math.max(st.frostMax||0,kmh);
 if(sf==='frost'&&!st.frostSaid){st.frostSaid=1;coach('路面發白＝結冰：放慢到 20 左右，不急煞、不急打方向','warn',3,4);}
 if(gameFogAt(lv,c.s)>.012){st.fogMax=Math.max(st.fogMax||0,kmh);if(!st.fogSaid){st.fogSaid=1;coach('起霧了：開大燈、放慢到 30 左右，看路邊的白線','warn',3.2,4);}}
 // 湖畔「駐停車禁止」：在路上停超過 2 秒（前面沒有擋路的車）＝違規停車（照富士 FJE_stop）
 if(c.s>E.NOSTOP[0]&&c.s<E.NOSTOP[1]&&c.speed<.3){st.stopT=(st.stopT||0)+dt;if(st.stopT>2&&!st.stopCnt){st.stopCnt=1;st.badStop=(st.badStop||0)+1;coach('湖畔「駐停車禁止」：看到富士山也不能停在路上拍照，開進停車場','danger',3.2,5);}}
 else if(c.speed>1){st.stopT=0;st.stopCnt=0;}
 if(!st.fujiSaid&&c.s>E.LAKE[0]+30){st.fujiSaid=1;coach('對岸是富士山：看一眼就好，眼睛回到路上','info',3,3);}
 // 終點：停進停車格（照日光）
 const S=lv.slot;if(!st.slotSaid&&front>S.s-90){st.slotSaid=1;coach('湖畔停車場：慢慢開進左側，停進黃色框的停車格','info',3.5,4);}
 const inS=Math.abs(c.s-S.s)<1.6&&Math.abs(c.d-S.d)<.8&&Math.abs(wrapA(c.psi-c.roadH))<.35;
 if(inS&&kmh<.5){st.inT=(st.inT||0)+dt;if(st.inT>1){st.parked=1;st.nkDone=1;return true;}}else st.inT=0;
 if(c.s>S.s+16){st.parkMiss=1;st.nkDone=1;return true;}
 return false;}
{const _nt=nkTick;nkTick=function(lv,st,c,dt){if(hkIs(lv)){try{return hkTick(lv,st,c,dt);}catch(e){if(HK.err++<3)__elog(e,'hakone tick');return false;}}return _nt(lv,st,c,dt);};}
/* ---------- 教練（示範）：日光的 nkCoach（方向盤、停車格）外面再加兩個停車點 ---------- */
function hkCoach(r,lv){const c=sim,st=lv._st||{},E=lv.nk,[lf]=carCorners(),front=c.s+lf,npc=nkNpcMap(st),mu=Math.max(.05,Math.min(muOf(surfAt(c.s,LANE)),c.muR||1));
 let cap=1e9,why=null;const stopAt=(s,w)=>{const D=s-front;const v=D<=.15?0:Math.sqrt(2*.4*mu*G*Math.max(D-.3,0));if(v<cap){cap=v;why=w;}};
 const b=npc.hkb,q=E.arcs[E.HB];
 if(b&&b.ph==='go'&&!b.hide&&front<q.s0-1&&b.s>q.s0-10&&b.s<q.s1+70)stopAt(q.s0-10,'對向巴士在轉彎：在彎前停住，等它過');
 const q1=npc.hkq1;if(q1&&q1.ph==='q'&&front<E.RAIL-1&&front>E.RAIL-120)stopAt(E.RAIL-3,'平交道對面在塞車：在停止線前等，有空間再過');
 // 黃線區：髮夾彎裡日光的方向盤會往內側（中線）偏到 d≈0.45 → 箱根是雙向道，目標線往左移到 1.9 m（車身離黃線 1 m）
 if(nkInR(lv.yellowC,c.s)&&!nkInR(lv.yellowSkip,c.s)){const ln=1.9,look=Math.min(3.5+Math.max(c.u,0)*.35,9),a=posAt(Math.min(c.s+look,totalLen-1),ln),ang=wrapA(Math.atan2(a.x-c.x,a.z-c.z)-c.psi),
   kp=nkCurvAvg(c.s+1,2+Math.max(c.u,0)*.6),kl=kp/Math.max(.3,1-ln*kp),ff=Math.atan(VEH.L*kl)/.6;r.steer=clamp(ff+ang*1.8+(c.speed>4?c.beta*2:0),-1,1);}
 if(cap<1e8){const err=c.speed-cap;if(err>.3){r.thr=0;r.brk=Math.max(r.brk,clamp(err*.3,.08,.85));}else if(err>-.3)r.thr=Math.min(r.thr,.04);
  if(cap<.05&&c.speed<.5){r.thr=0;r.brk=Math.max(r.brk,.25);}if(why&&cap<c.speed+.5)guide.say=why;}
 // 原本紅燈前車的提示講「冰面」：箱根是乾的柏油路
 if(guide.say==='前方有車停著：冰面前就先減速，停在後面留 3 公尺')guide.say='前方有車停著：提早減速，停在後面留 3 公尺';
 return r;}
{const _nc=nkCoach;nkCoach=function(r,lv){const o=_nc(r,lv);if(!hkIs(lv))return o;try{return hkCoach(o,lv);}catch(e){if(HK.err++<3)__elog(e,'hakone coach');return o;}};}
const HK_FAIL={car:['你撞上了前面的車。','平交道前後、溫泉街常有停著或塞車的車：跟車至少 2 秒，對面沒空間就不要進平交道。'],
 bus:['你撞上了對向的登山巴士。','雙向的髮夾彎：對向大車轉彎會壓過中線，要在彎前停住等它轉完，不要擠進彎裡。']};
{const _f=v19Fail;v19Fail=function(kind){if(hkIs(L)&&HK_FAIL[kind])return HK_FAIL[kind];return _f(kind);};}
{const _f=visLvFail;visLvFail=function(kind){if(hkIs(L)&&HK_FAIL[kind])return HK_FAIL[kind];return _f(kind);};}
/* ---------- 車流不互相穿過：對向車避開巴士、平交道警報時停在柵欄外 ---------- */
const E_HKB=170;   // 巴士還沒出來時，巴士會走的那一段（彎到彎後 170 m）不生對向車（免得巴士出來時壓在車上）
function hkHoldN(){const lv=L,st=lv&&lv._st;if(!hkIs(lv)||!st||!st.npc)return null;const H=[];const b=nkNpcMap(st).hkb;if(b&&b.ph==='go'&&!b.hide)H.push(b.s+14);
 const sp=hkRail();if(sp&&sp.st&&sp.st.ph!=='idle')H.push(lv.nk.RAIL+12);return H;}
{const _a=aiSpeedCap;aiSpeedCap=function(s,dir,vmax){let cap=_a(s,dir,vmax);if(dir<0&&hkIs(L)){const H=hkHoldN();if(H)for(const h of H){if(s>=h-1&&s<h+160)cap=Math.min(cap,Math.sqrt(2*2.2*Math.max(0,s-h)));}}return cap;};}
{const _s=spawnOncoming;spawnOncoming=function(t,c){const r=_s(t,c);if(!r||!hkIs(L))return r;const st=L._st,b=st&&st.npc&&nkNpcMap(st).hkb,sp=hkRail(),X=L.nk.RAIL;
  const bad=(b&&b.ph==='go'&&!b.hide&&t.s>b.s-25&&t.s<b.s+40)||(b&&b.ph==='wait'&&t.s>L.nk.arcs[L.nk.HB].s0-40&&t.s<L.nk.arcs[L.nk.HB].s1+E_HKB)||(sp&&sp.st&&sp.st.ph!=='idle'&&t.s>X-6&&t.s<X+16);
  if(bad){t.active=false;if(t.obj)t.obj.visible=false;return false;}return r;};}
/* ---------- 世界建好後：冬天清晨乾淨的空氣（far 變遠，修遠處白色破綻）、富士山、登山小電車 ---------- */
// 登山小電車：平交道電車的畫法是 [1.4-MOVE]（mvTrainGeo，2 節 emu，每節 19.5 m，碰撞不變）；箱根只換配色（原創：深綠車身、象牙白腰帶、金色細線），
//   幾何另外快取一份（MV.trGhk），進出箱根時讓 mvTrainSetup 重建（MV.tr.kind 清掉）
const HK_TR_COL={body:'#2e5b4e',bodyD:'#264b40',front:'#2e5b4e',teal:'#e8dfc4',coral:'#c9a24a'};
{const _s=mvEmuSpec;mvEmuSpec=function(){const o=_s.apply(this,arguments);if(hkIs(L)&&o&&o.C)for(const k in HK_TR_COL)if(o.C[k]&&o.C[k].copy)o.C[k].copy(MVL(HK_TR_COL[k]));return o;};}
{const _g=mvTrainGeo;mvTrainGeo=function(kind,q){if(!hkIs(L)||kind!=='emu')return _g(kind,q);const k0=MV.trG;MV.trG=MV.trGhk||(MV.trGhk={});try{return _g(kind,q);}finally{MV.trGhk=MV.trG;MV.trG=k0;}};}
function hkTrainSync(lv){if(typeof MV==='undefined'||!MV.tr)return;const h=hkIs(lv);if(MV.tr.hkK!==h){MV.tr.kind=null;MV.tr.hkK=h;}}
/* ---------- 黃色實線中央線（通用：lv.yellowC） ---------- */
let YL_MAT=null;
function ylBuild(lv){const R=lv&&lv.yellowC;if(!R||!R.length||!world)return;const skip=lv.yellowSkip||[];
 // ① 範圍內的白色中央虛線拿掉（車道標線網格裡，落在範圍內、靠近路中心的三角形縮成一點；照日光一車道段的做法）
 let n=0,yo=null;
 for(const o of world.children){if(!o.isMesh||o.material!==MAT.mark||o.userData.ylDone)continue;const A=o.geometry.attributes.position;if(A.count<600)continue;let hint=0,ch=0;
  for(let i=0;i<A.count;i+=3){const x=(A.getX(i)+A.getX(i+1)+A.getX(i+2))/3,z=(A.getZ(i)+A.getZ(i+1)+A.getZ(i+2))/3,lc=locate(x,z,hint);hint=lc.i;
   if(Math.abs(lc.d)<.3&&nkInR(R,lc.s)){if(yo==null)yo=(A.getY(i)+A.getY(i+1)+A.getY(i+2))/3-posAt(lc.s,0).y;for(const k of[1,2])A.setXYZ(i+k,A.getX(i),A.getY(i),A.getZ(i));ch++;}}
  if(ch){A.needsUpdate=true;o.userData.ylDone=1;n+=ch;}}
 // ② 黃色實線：每 1 m 一節、寬 15 cm，跟白線同高
 const P=[],idx=[];const off=yo==null?.02:clamp(yo,.005,.05);
 for(const r of R){let prev=-1;for(let s=r[0];s<=r[1];s+=1){if(nkInR(skip,s)){prev=-1;continue;}const a=posAt(s,.075),b=posAt(s,-.075),k=P.length/3;P.push(a.x,a.y+off,a.z,b.x,b.y+off,b.z);if(prev>=0)idx.push(prev,prev+1,k,prev+1,k+1,k);prev=k;}}
 if(!idx.length)return;if(!YL_MAT){YL_MAT=MAT.mark.clone();YL_MAT.color.setHex(0xf2b01e);YL_MAT.userData.shared=true;}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(idx);g.computeVertexNormals();
 const m=new THREE.Mesh(g,YL_MAT);m.userData.ylLine=1;world.add(m);HK.yl={cleared:n,seg:idx.length/6,off:+off.toFixed(3)};}
function hkPost(lv){
 // 登山小電車配色：進出箱根時讓 [1.4-MOVE] 重建電車網格
 hkTrainSync(lv);
 try{ylBuild(lv);}catch(e){HK.err++;__elog(e,'yellow line');}
 if(!hkIs(lv)||!world)return;HK.lvRef=lv;const E=lv.nk;
 // 空氣：霧密度 0.0085→0.0053（鏡頭 far＝2.3／密度 → 約 430 m，往下看山谷看得到地面）
 const k=HK.fogK;if(scene.fog&&fogBase>.004){fogBase*=k;scene.fog.density*=k;}
 // 富士山：湖的對岸（湖在右側），湖畔最後一段直路方向往右 0.32 rad
 if(FJ.fuji){const h=posAt(E.LAKE[1]-40,0).h;FJ.fuji.position.set(Math.sin(h-.32)*560,0,Math.cos(h-.32)*560);FJ.fuji.visible=true;}}
queueMicrotask(()=>{const _bw=buildWorld;buildWorld=function(lv){const r=_bw.apply(this,arguments);try{hkPost(lv);}catch(e){HK.err++;__elog(e,'hakone post');}return r;};});
// 簡報頁：輪胎說明
const HK_TIRE='冬天的箱根：12 月到 3 月，清晨背陰處常結冰，電光看板會顯示「すべり止め必要」。日本（沖繩除外）規定：積雪、結冰的路要用雪胎，或裝雪鏈。所以這條路線預設雪胎。';
{const _b=v19BriefExtra;v19BriefExtra=function(lv){const r=_b(lv);try{if(hkIs(lv)){const p=document.querySelector('#v19Opt p.fine');if(p)p.textContent=HK_TIRE;}}catch(e){}return r;};}
/* ---------- 導航 ---------- */
N1NAV_DB.hakone={dest:['芦ノ湖 湖畔駐車場','Lake Ashi lakeside parking'],roads:[[0,1e5,'nat',['国道1号','Route 1'],'1']],pts:[],fac:[]};
function hkNav(lv){const E=lv.nk,D=N1NAV_DB.hakone;
 D.roads=[[0,E.TOWN[1],'nat',['国道1号（箱根湯本）','Route 1 (Hakone-Yumoto)'],'1'],[E.TOWN[1],E.HPEND+60,'nat',['国道1号（大平台）','Route 1 (Ohiradai)'],'1'],[E.HPEND+60,1e5,'nat',['国道1号','Route 1'],'1']];
 D.fac=[{s:E.HP0,n:['大平台','Ohiradai']},{s:E.MIYA[0]+40,n:['宮ノ下','Miyanoshita']},{s:E.RAIL,n:['小涌谷 踏切','Kowakudani crossing']},{s:E.ICE[0],n:['芦之湯','Ashinoyu']},{s:E.LAKE[0]+60,n:['元箱根','Moto-Hakone']}];}
/* ---------- 加進 LEVELS（排在日光之後）；地圖圖釘 ---------- */
queueMicrotask(()=>{if(LEVELS.some(l=>l.key===HK_KEY))return;const A=hkRoute();LEVELS.push(A);hkNav(A);
 if(window.__dojo)Object.assign(window.__dojo,{HK,hkHAKONE:A,hkTick,hkCoach});
 try{if(state==='menu'&&typeof renderLevels==='function')renderLevels();}catch(e){}});
U13_REG.splice(Math.max(0,U13_REG.findIndex(r=>r.k==='tyo')),0,{k:'hakone',n:'箱根',ssn:'冬',pin:[145.2,32.95],at:[139.05,35.23],dir:'',keys:['hakone']});
U13_ROUTE.push(['hakone',[[139.1,35.23],[139.02,35.2]]]);
/* ---------- 大補帖 ---------- */
{const add=(title,txt)=>{const c=BOOK.find(b=>b[0]===title);if(c&&!c[1].includes(txt))c[1].push(txt);};
 add('速限與超車','<b>雙向的山路髮夾彎</b>（例：箱根的國道 1 號）：對向的大巴士轉彎會壓過中線。看到對向大車要轉彎，就在<b>彎前停住</b>等它轉完，自己也靠左、不切彎。');
 add('止まれ與平交道','平交道<b>對面在塞車、沒有空間</b>時不要開進去：在停止線前等到對面有一台車的空間才過，<b>不能停在軌道上</b>。');
 add('冬季規制','電光看板顯示<b>「すべり止め必要」</b>（例：箱根）＝要冬季輪胎或雪鏈。山區清晨的背陰處常結冰（天亮前到早上最多），路面發白就放慢。');
 add('停車與違停','觀光地看得到美景（例：芦ノ湖畔的富士山）也<b>不要在路邊停車拍照</b>：「駐停車禁止」連臨時停一下都不行，開進停車場再看。');}
/* ---------- 英文 ---------- */
Object.assign(I18N_EN,{
'箱根湯本 → 芦ノ湖':'Hakone-Yumoto → Lake Ashi','路線 · 箱根':'Route · Hakone','箱根':'Hakone',
'冬天清晨的箱根：溫泉街的斑馬線、國道 1 號雙向的髮夾彎（對向登山巴士轉彎會壓過中線）、登山小電車的平交道和塞車、背陰處結冰和晨霧，最後在看得到富士山的芦ノ湖畔停車。':'Hakone on a winter morning: crosswalks in the hot-spring town, two-way hairpins on Route 1 (an oncoming mountain bus crosses the center line in the bend), the mountain railway crossing with a traffic jam beyond it, ice in the shade and morning fog, then park by Lake Ashi with Mt. Fuji in view.',
'冬天清晨從箱根湯本出發，走國道 1 號上山到芦ノ湖。湯本溫泉街速限 30，斑馬線常有觀光客；過了塔ノ沢是大平台的連續髮夾彎：國道 1 號是雙向兩車道（日光いろは坂是單行道），對向下山的登山巴士轉彎會壓過中線，要在彎前停住等它轉完。宮ノ下路窄、有行人；小涌谷有登山電車的平交道，過去就在塞車，對面沒空間就不能進。芦之湯一帶清晨背陰處結冰、常起霧，電光看板顯示「すべり止め必要」。最後到元箱根的芦ノ湖畔，對岸看得到富士山，終點是湖畔停車場。這一天沒下雪，但背陰處會結冰，預設雪胎。':'A winter morning drive from Hakone-Yumoto up Route 1 to Lake Ashi. The hot-spring town has a 30 limit and crosswalks busy with tourists. Past Tonosawa come the Ohiradai hairpins: Route 1 is a two-way, two-lane road (unlike the one-way Irohazaka in Nikko), and a mountain bus coming down crosses the center line in the bends, so stop before the bend and let it through. Miyanoshita is narrow with pedestrians; at Kowakudani the mountain railway crosses the road and traffic is jammed just beyond it, so don\'t enter without space on the other side. Around Ashinoyu the shaded spots are icy in the early morning, fog is common, and an electronic board shows "すべり止め必要" (traction devices required). The finish is a lakeside car park at Moto-Hakone, with Mt. Fuji across Lake Ashi. No snow today, but shaded spots are icy, so snow tires are the default.',
'前方斑馬線：溫泉街觀光客多，有人要過就停車':'Crosswalk ahead: lots of tourists in the hot-spring town. Stop if anyone is crossing',
'踏切あり':'踏切あり (Railroad Crossing)','路標「踏切あり」：前方有登山電車的平交道，準備在停止線前停車':'Sign "踏切あり" (railroad crossing): the mountain railway crosses ahead. Get ready to stop at the stop line',
'路標「凍結注意」：清晨背陰處會結冰，路面發白就放慢':'Sign "凍結注意" (icy road): shaded spots freeze in the early morning. Slow down if the road looks white',
'駐停車禁止':'駐停車禁止 (No stopping or parking)','「駐停車禁止」：湖畔這一段不能停車，想拍富士山請開進停車場':'"駐停車禁止" (no stopping): you can\'t stop along this lakeside stretch. Use the car park if you want a photo of Mt. Fuji',
'すべり止め':'すべり止め (Traction)','必要':'必要 (required)',
'電光看板「すべり止め必要」：前方可能結冰，沒有冬季輪胎或雪鏈就不能往前開':'Electronic board "すべり止め必要" (traction devices required): ice possible ahead. Do not go on without winter tires or chains',
'箱根湯本（溫泉街）':'Hakone-Yumoto (hot-spring town)','箱根湯本：溫泉街速限 30，斑馬線常有觀光客，停著的巴士前後有人會走出來':'Hakone-Yumoto: 30 limit in the hot-spring town. Tourists use the crosswalks, and people step out around parked buses',
'大平台的髮夾彎':'Ohiradai hairpins','大平台：國道 1 號是雙向道，彎裡可能有對向的大車。彎前的直線就減速，靠左、不切彎':'Ohiradai: Route 1 is two-way, so big vehicles may come the other way in the bends. Slow down on the straight before each bend, keep left, don\'t cut the corner',
'宮ノ下':'Miyanoshita','宮ノ下：路窄、旅館前常有行人和臨停的車，放慢到 30 以下':'Miyanoshita: a narrow road with pedestrians and cars stopping outside the inns. Keep below 30',
'小涌谷平交道':'Kowakudani crossing','小涌谷平交道：登山電車。停止線前完全停車、開窗聽、看左右':'Kowakudani crossing: the mountain railway. Stop fully at the stop line, open the window to listen, look both ways',
'芦之湯':'Ashinoyu','芦之湯：標高最高的一段，冬天清晨背陰處結冰，常起霧：放慢，看路邊的白線':'Ashinoyu: the highest section. Shaded spots freeze on winter mornings and fog is common: slow down and follow the white edge line',
'元箱根・芦ノ湖':'Moto-Hakone / Lake Ashi','芦ノ湖畔：對岸看得到富士山，但路上不能停車拍照，開進前面的停車場':'Lake Ashi: Mt. Fuji is visible across the lake, but you can\'t stop on the road for photos. Use the car park ahead',
'湖畔停車場':'Lakeside car park','快到了：左側是湖畔停車場，慢慢開，停進黃色框的停車格':'Almost there: the lakeside car park is on the left. Go slowly and park in the yellow box',
'箱根湯本：日本靠左行駛，開在中央線左邊':'Hakone-Yumoto: Japan drives on the left, stay left of the center line',
'國道 1 號是雙向兩車道：髮夾彎裡可能有對向的大車，彎前就減速到 20 左右，靠左、不切彎。':'Route 1 is a two-way, two-lane road: big vehicles may come the other way in the hairpins. Slow to about 20 before each bend, keep left, don\'t cut the corner.',
'對向的大巴士轉髮夾彎會壓過中線：在彎前停住，等它轉完再走。':'An oncoming bus crosses the center line to turn a hairpin: stop before the bend and wait until it\'s through.',
'溫泉街：速限 30；斑馬線有人就停，停著的巴士前後常有人走出來。':'Hot-spring towns: limit 30. Stop for anyone at a crosswalk; people often step out around parked buses.',
'平交道：停止線前完全停車，開窗聽、看左右；警報響了就等。對面塞車、沒有空間就不要進去，不能停在軌道上。':'Railroad crossings: stop fully at the stop line, open the window to listen and look both ways; wait while the alarm rings. If traffic is jammed on the other side with no space, don\'t go in. Never stop on the tracks.',
'電光看板「すべり止め必要」：沒有冬季輪胎或雪鏈就不能往前開。路面發白就是結冰：用雪胎也要很慢，不急煞、不急打方向。':'Electronic board "すべり止め必要": no going on without winter tires or chains. A white road surface is ice: go very slowly even on snow tires, with no sudden braking or steering.',
'起霧：開大燈，放慢到 30 左右，看路邊的白線。':'Fog: headlights on, slow to about 30, follow the white edge line.',
'看到富士山也不要在路邊停車拍照：湖畔是「駐停車禁止」，開進停車場再看。':'Even with Mt. Fuji in view, don\'t stop by the road for photos: the lakeside is "駐停車禁止" (no stopping). Enjoy the view from the car park.',
'安全抵達湖畔停車場並停進停車格、沒有違規。溫泉街 ≤30、斑馬線有人就停、髮夾彎入彎 ≤20、不跨越黃線、對向巴士轉彎時在彎前等、平交道完全停車且對面沒空間不進去、結冰路面 ≤25、霧中 ≤35、湖畔不臨停是 A。':'Reach the lakeside car park safely, park in the box, no violations. For an A: ≤30 in the hot-spring towns, stop for pedestrians at crosswalks, hairpin entry ≤20, never cross the yellow center line, wait before the bend while the oncoming bus turns, full stop at the crossing and don\'t enter without space beyond, ≤25 on ice, ≤35 in fog, and no stopping by the lake.',
'溫泉街（湯本、宮ノ下）最高時速 {0}。有守速限 30，很好。':'Top speed in the hot-spring towns (Yumoto, Miyanoshita): {0} km/h. Good, you kept to the 30 limit.','溫泉街（湯本、宮ノ下）最高時速 {0}。太快了：溫泉街速限 30，行人多、路窄。':'Top speed in the hot-spring towns (Yumoto, Miyanoshita): {0} km/h. Too fast: the limit there is 30, with narrow roads and many pedestrians.',
'溫泉街最高時速':'Top speed, hot-spring towns','入彎最高時速':'Top hairpin entry speed',
'對向巴士在轉彎時你開進了彎道：大車轉髮夾彎會壓過中線，要在彎前停住等它轉完。':'You drove into the bend while the oncoming bus was turning: big vehicles cross the center line in hairpins. Stop before the bend and wait until it\'s through.',
'對向巴士轉彎時在彎前停住等它，很好。':'You stopped before the bend while the oncoming bus turned. Good.','和對向巴士錯車時沒有擠在彎道裡，很好。':'You didn\'t squeeze past the oncoming bus in the bend. Good.',
'對向巴士':'Oncoming bus','中央線是黃色實線：禁止超車，黃線不能跨越':'The center line is solid yellow: no overtaking, never cross the yellow line','黃線不能跨越：開回自己的車道，黃線區不能超車':'Don\'t cross the yellow line: get back into your lane. No overtaking where the line is yellow',
'跨越黃線 {0} 次：黃色實線＝禁止超車，車身不能越到對向車道。':'Crossed the yellow line {0} times: a solid yellow line means no overtaking; your car must not cross into the oncoming lane.','沒有跨越黃線，很好。':'You never crossed the yellow line. Good.','跨越黃線':'Yellow line crossed',
'中央線是黃色實線的路段禁止超車：黃線不能跨越（溫泉街、湖畔是白虛線）。':'Where the center line is solid yellow, overtaking is prohibited: never cross it (the hot-spring towns and the lakeside have a white dashed line).','彎裡會車':'Met in the bend','讓 ✓':'Gave way ✓',
'平交道的對面還在塞車時你就開進去了：對面沒有空間時要在停止線前等，不然會被困在軌道上。':'You entered the crossing while traffic was still jammed beyond it: with no space on the other side, wait at the stop line or you could get trapped on the tracks.',
'平交道對面塞車時，在停止線前等到有空間才過，很好。':'With traffic jammed beyond the crossing, you waited at the stop line until there was space. Good.',
'平交道對面':'Beyond the crossing','沒空間就進去':'Entered without space','等 ✓':'Waited ✓',
'結冰路面最高時速 {0}。有放慢，很好。':'Top speed on ice: {0} km/h. Good, you slowed down.','結冰路面最高時速 {0}。太快了：路面發白可能是結冰，用雪胎也會滑：要很慢，不急煞、不急打方向。':'Top speed on ice: {0} km/h. Too fast: a white-looking road may be icy. Even snow tires slip there: go very slowly, no sudden braking or steering.','結冰路面最高時速':'Top speed on ice',
'對向有登山巴士下來：大車轉髮夾彎會開過中線，在彎前停住等它轉完':'A mountain bus is coming down: big vehicles cross the center line in hairpins. Stop before the bend and wait until it\'s through',
'對向巴士正在轉彎：停下來，讓它先過！':'The oncoming bus is turning: stop and let it through!','很好：在彎前等巴士轉完':'Good: waiting before the bend for the bus',
'平交道過去就在塞車：對面沒有空間就不要進平交道，在停止線前等':'Traffic is jammed just past the crossing: don\'t enter without space on the other side, wait at the stop line',
'平交道的對面沒有空間：不要開進去，會被困在軌道上':'No space beyond the crossing: don\'t go in, you could get trapped on the tracks',
'入彎太快（':'Too fast into the bend (','）：髮夾彎要在直線上就減速到 20 左右':'): slow to about 20 on the straight before a hairpin',
'第一個髮夾彎：雙向道，彎裡可能有對向的車。直線上就減速到 20，靠左、不切彎':'First hairpin: it\'s two-way, so traffic may come the other way in the bend. Slow to 20 on the straight, keep left, don\'t cut the corner',
'彎道裡開到對向車道了：雙向的髮夾彎要靠左，不切彎':'You drifted into the oncoming lane in the bend: keep left in two-way hairpins, don\'t cut the corner',
'路面發白＝結冰：放慢到 20 左右，不急煞、不急打方向':'White road surface = ice: slow to about 20, no sudden braking or steering',
'起霧了：開大燈、放慢到 30 左右，看路邊的白線':'Fog: headlights on, slow to about 30, follow the white edge line',
'湖畔「駐停車禁止」：看到富士山也不能停在路上拍照，開進停車場':'Lakeside "駐停車禁止" (no stopping): don\'t stop on the road to photograph Mt. Fuji. Use the car park',
'對岸是富士山：看一眼就好，眼睛回到路上':'That\'s Mt. Fuji across the lake: a quick look, then eyes back on the road',
'湖畔停車場：慢慢開進左側，停進黃色框的停車格':'Lakeside car park: go slowly into the left side and park in the yellow box',
'對向巴士在轉彎：在彎前停住，等它過':'Oncoming bus turning: stop before the bend and let it pass',
'平交道對面在塞車：在停止線前等，有空間再過':'Traffic jammed beyond the crossing: wait at the stop line until there\'s space','前方有車停著：提早減速，停在後面留 3 公尺':'Car stopped ahead: slow down early and stop 3 m behind it',
'你撞上了對向的登山巴士。':'You hit the oncoming mountain bus.','雙向的髮夾彎：對向大車轉彎會壓過中線，要在彎前停住等它轉完，不要擠進彎裡。':'Two-way hairpins: oncoming big vehicles cross the center line to turn. Stop before the bend and wait until it\'s through; don\'t squeeze into the bend.',
'平交道前後、溫泉街常有停著或塞車的車：跟車至少 2 秒，對面沒空間就不要進平交道。':'Around crossings and in hot-spring towns, cars are often stopped or queuing: keep at least 2 seconds behind, and don\'t enter a crossing without space beyond.',
'冬天的箱根：12 月到 3 月，清晨背陰處常結冰，電光看板會顯示「すべり止め必要」。日本（沖繩除外）規定：積雪、結冰的路要用雪胎，或裝雪鏈。所以這條路線預設雪胎。':'Hakone in winter: from December to March shaded spots are often icy in the early morning. Electronic boards then show "すべり止め必要". Everywhere in Japan except Okinawa, snowy or icy roads require snow tires or chains, so this route starts on snow tires.',
'<b>雙向的山路髮夾彎</b>（例：箱根的國道 1 號）：對向的大巴士轉彎會壓過中線。看到對向大車要轉彎，就在<b>彎前停住</b>等它轉完，自己也靠左、不切彎。':'<b>Two-way mountain hairpins</b> (e.g. Route 1 in Hakone): an oncoming bus crosses the center line to turn. When you see one turning, <b>stop before the bend</b> and wait until it\'s through; keep left yourself and don\'t cut the corner.',
'平交道<b>對面在塞車、沒有空間</b>時不要開進去：在停止線前等到對面有一台車的空間才過，<b>不能停在軌道上</b>。':'If traffic is <b>jammed beyond a railroad crossing with no space</b>, don\'t go in: wait at the stop line until there\'s room for your car on the other side. <b>Never stop on the tracks</b>.',
'電光看板顯示<b>「すべり止め必要」</b>（例：箱根）＝要冬季輪胎或雪鏈。山區清晨的背陰處常結冰（天亮前到早上最多），路面發白就放慢。':'An electronic board showing <b>"すべり止め必要"</b> (e.g. in Hakone) = winter tires or chains required. Shaded mountain roads often freeze early in the morning (most often from before dawn to morning); slow down if the road looks white.',
'觀光地看得到美景（例：芦ノ湖畔的富士山）也<b>不要在路邊停車拍照</b>：「駐停車禁止」連臨時停一下都不行，開進停車場再看。':'Even with a great view at a tourist spot (e.g. Mt. Fuji from Lake Ashi), <b>don\'t stop by the road for photos</b>: "駐停車禁止" means not even a brief stop. Enjoy it from a car park.'});
/* ===== [1.6-HAKONE] end ===== */
