/* ===== [1.8-NIS] 新路線「新千歲 → 二世谷（走中山峠）」（冬天、下午；熱門路線 group:'trip'，完整版才能玩；使用者 2026-12-23 核准圖） =====
   設計、資料來源、分段表見 tools/niseko18/設計.md；整合時要接的地方見 tools/niseko18/合併注意.md。
   起點不重走「新千歲 → 札幌」：開場一張「快轉」卡（新千歲機場 → 札幌市南區），玩家從定山渓上山的國道 230 號接手。
   分段（公尺）：定山渓 0–340 ｜ 覆道 340–456 ｜ 溪谷大彎橋 508–692 ｜ 上山大雪 700–1480 ｜ 中山峠 1480–1800（左側停車場可以休息）
     ｜ 下山 1800–2060 ｜ 防雪棚 2060–2290（棚內暗、路乾）→ 出口結冰 2290–2350 ｜ 連續下坡 2360–3000（對向大貨車的雪煙）
     ｜ 羊蹄山 3000–3480 ｜ 二世谷聚落 3640–4150（行人、接駁巴士會車、斑馬線 3930、度假村停車格 4082）。
   沿用：v19 路線框架（zones／signs／rules／NPC／B 檔／斑馬線）、雪牆和雪牆開口（[1.5-SNOWGAP]，峠頂停車場的入口）、第三輪大雪的雪花與車轍（改成照位置變化）、
     隧道的明暗適應（V19.tin）、除雪車（lv.trucks）、人形（PPL）。
   新做：照位置變化的天氣（NIS_WX／NIS_SUN／NIS_WARM）、兩側的山坡與溪谷（路邊地形改形＋一張高度網格）、遠處樹林、覆道、防雪棚、峠頂停車場、羊蹄山、聚落、對向大車的雪煙。
   離開關卡：光、霧、天空照原本的還原機制（visWeatherRestore）；羊蹄山關掉；其他物件都在 world 裡，換關時一起釋放。
   載入時建立的 THREE 物件不吃遊戲的 Math.random。每幀不配置新物件。 */
const NIS_KEY='niseko';
const NIS={err:0,mat:null,yo:null,yoU:null,wx:0,wxV:0,sun:0,warm:0,gal:0,tin:0,blast:0,yoK:0,puff:null,skis:null,glow:null,card:null,cardT:0,sc:new THREE.Color(),on:false,win:null,stat:{}};
function nisIs(lv){return !!(lv&&lv.key===NIS_KEY);}
function nisLog(e,w){if(NIS.err++<6){console.warn('[1.8-NIS]',w,e);try{__elog(e,'niseko '+w);}catch(_){}}}
// 折線（節點之間用平滑曲線）
function nisKn(K,s){if(s<=K[0][0])return K[0][1];for(let i=1;i<K.length;i++)if(s<=K[i][0]){const a=K[i-1],b=K[i],t=(s-a[0])/(b[0]-a[0]);return a[1]+(b[1]-a[1])*t*t*(3-2*t);}return K[K.length-1][1];}
const nisIn=(r,s,p)=>s>=r[0]-(p||0)&&s<=r[1]+(p||0);
const NIS_E={GAL:[340,456],BRG:[508,692],TOP:[1480,1800],LOT:1640,SHL:[2060,2290],ICE:[2290,2350],TRK:2900,YOT:[3000,3480],VIL:[3640,4150],CW:3930,SLOT:{s:4082,d:6.7},LOT2:[4052,4110],BUS:3712,STOP:3772,BICE:[575,625]};
const NIS_SEG=[{len:120},{len:90,r:-420},{len:130},{len:116,r:600},{len:44},{len:200,r:140},{len:80},{len:120,r:-170},{len:60},{len:130,r:150},{len:70},{len:110,r:-130},{len:50},{len:120,r:190},{len:40},{len:140,r:-700},{len:180},
 {len:50},{len:110,r:-160},{len:230},{len:100,r:420},{len:70},{len:120,r:-180},{len:60},{len:120,r:160},{len:60},{len:100,r:-210},{len:180},{len:90,r:350},{len:390},{len:120,r:-500},{len:40},{len:150},{len:80,r:300},{len:280}];
const NIS_GR=[[0,.02],[300,.03],[480,.045],[700,.05],[800,.06],[1420,.06],[1520,0],[1800,0],[1860,-.05],[2290,-.045],[2380,-.06],[2940,-.06],[3060,-.02],[3250,-.004],[4200,0]];
// 天氣照位置：雪量 0～1、放晴、傍晚的暖光
const NIS_WX=[[0,.12],[450,.25],[900,.6],[1250,1],[1470,1],[1590,.8],[1720,.8],[1840,1],[2060,.75],[2290,.1],[2450,.04],[2620,0]];
const NIS_SUN=[[2230,0],[2300,.65],[2600,.8],[3000,1]];
const NIS_WARM=[[2950,0],[3400,.45],[3900,1]];
const NIS_DEPTH=[[0,0],[600,0],[900,3],[1300,8],[1900,8],[2055,6],[2061,0]];   // 新雪深度（cm）：車轍、鬆雪的物理和畫面都看它
// 教練（示範）和其他車的速度
const NIS_V=[[0,48],[300,48],[345,44],[480,44],[520,35],[700,35],[760,46],[1480,46],[1540,47],[1800,45],[1870,40],[2060,40],[2200,32],[2355,28],[2420,40],[2960,40],[3040,52],[3460,52],[3600,44],[3660,29],[4020,29],[4060,20]];
function nisSurf(s){const E=NIS_E;if(nisIn(E.GAL,s,-3))return'dry';if(nisIn(E.BICE,s))return'ice';if(nisIn(E.SHL,s,-3))return'dry';if(s>=E.SHL[1]-3&&s<=E.ICE[1])return'ice';if(s>=3010&&s<=3500)return'wet';return'snow';}
VIS4_MIX.niseko={con:[[3,.5],[4,.35],[0,.15]],toDec:.34,dec:[[10,.78],[11,.22]],und:[[21,.5],[22,.3],[20,.2]],snow:.8};
G20_REGION.niseko='北海道';GTOPIC.niseko='北海道';USE.niseko=['油門','煞車','方向盤','B檔'];
{const _h=hqRegion;hqRegion=function(lv){return nisIs(lv)?'hok':_h(lv);};}
{const _d=visDepth;visDepth=function(){return nisIs(L)?nisKn(NIS_DEPTH,sim.s):_d();};}
{const _a=surfAdjust;surfAdjust=function(k,s,d,lv){return nisIs(lv||L)?k:_a(k,s,d,lv);};}   // 山上整天零下：路面不隨時段融成雪泥
{const _w=weatherSurf;weatherSurf=function(s,d,k){if(nisIs(L)&&(k==='dry'||k==='wet'||k==='ice'&&s>1000||inBridge(s)||k==='fresh'&&d>EDGE&&(nisIn([1600,1680],s)||nisIn([4040,4125],s))))return k;return _w(s,d,k);};}   // 棚內、覆道、橋上沒有新雪
/* ---------- 評分 ---------- */
function NSE_exit(st){if(st.shV==null)return null;const m=st.shV;return{line:'防雪棚出口時速 '+m.toFixed(0)+'。'+(m<=30?'出口前就慢下來了，很好。':'太快了：棚裡路是乾的，出口一出來就是冰，要在棚裡先減到 30 以下。'),stat:['防雪棚出口時速',m.toFixed(0)],a:m<=30,b:m<=40};}
function NSE_blast(st){if(st.blV==null)return null;const m=st.blV,x=!!st.blX;return{line:x?'對向大車的雪煙裡，你的車壓到中線了：看不見的時候方向盤保持不動。':m<=36?'對向大車的雪煙裡有放慢、開得很直，很好。':'對向大車的雪煙裡時速 '+m.toFixed(0)+'：看到大車就先鬆油門，不要等看不見才煞。',stat:['雪煙裡時速',m.toFixed(0)],a:!x&&m<=36,b:!x};}
function NSE_vil(st){const m=st.vilMax;if(m==null)return null;const n=st.wkNear||0;return{line:'聚落最高時速 '+m.toFixed(0)+'。'+(n?'經過走在路邊的滑雪客時太近或太快：放慢到 20，往中線讓一點。':m<=30?'經過行人都有放慢、讓開，很好。':'太快了：雪牆把路邊佔掉了，人只能走在車道上，放慢到 30 以下。'),stat:['聚落最高時速',m.toFixed(0)],a:m<=30&&!n,b:m<=40};}
function NSE_rest(st){return st.rest?{line:'在中山峠休息過：車上的雪清掉了，下山時雪也小了。',stat:['峠頂休息','有']}:null;}
function NSE_bus(st){if(!st.bmN)return null;const b=!!st.bmBad;return{line:b?'接駁巴士會車時你沒有等：路窄又有人走，先跟在人後面，等巴士過了再繞。':'接駁巴士來的時候有等它先過，很好。',stat:['接駁巴士',b?'硬擠':'等 ✓'],a:!b,b:true};}
function NSE_slot(st){const ok=!!st.parked;return{line:ok?'停進度假村的停車格，到了。':'沒有停進度假村的停車格：左邊黃框，開進去停住就算到。',stat:['停車',ok?'停好 ✓':'沒停'],a:ok,b:ok};}
function NSE_how(st){return{line:'這一關拿 A：防雪棚出口 30 以下、下坡一半以上用 B 檔、雪煙裡不壓中線、聚落 30 以下、讓行人和巴士、停進停車格。'};}
/* ---------- 關卡 ---------- */
function nisRoute(){const E=NIS_E;
 const lv=v19Lv({key:NIS_KEY,name:'新千歲 → 二世谷（中山峠）',tag:'路線 · 北海道',cardN:'N',region:'niseko',lat:42.83,lng:140.95,season:'winter',tod:'day',weather:'light',todDay:false,noShops:true,nis:E,
  short:'越往上雪越大的國道 230 號、中山峠休息、防雪棚出口的冰、連續下坡，放晴後羊蹄山就在正前方。',
  segs:NIS_SEG,surf:nisSurf,grade:s=>nisKn(NIS_GR,s),shade:[],bridges:[[E.BRG[0],E.BRG[1]]],crossings:[],tunnel:{s0:E.SHL[0],s1:E.SHL[1]},CW:E.CW,
  startS:8,finishS:4141,slot:E.SLOT,gpY:-16,v19v:s=>nisKn(NIS_V,s),
  trucks:[{s:1270,kind:'plow'}],
  signs:[{s:470,sym:'slip',plate:'橋 凍結注意',say:'前面是橋：橋上比較容易結冰'},{s:1828,sym:'down',plate:'下り坂 5%',say:'開始下山：先換 B 檔'},{s:E.SHL[0]-58,sym:'slip',plate:'出口 凍結注意',say:'防雪棚：棚裡是乾的，出口會結冰'},
         {s:2392,sym:'down',plate:'下り坂 6%',say:'長下坡：B 檔拖住車速'},{s:E.CW-45,sym:'xwalk',plate:'横断歩道',say:'前面有斑馬線'}],
  boards:[{s:1010,lines:['吹雪','走行注意'],say:'電光看板「吹雪 走行注意」：前面雪更大，放慢、拉長車距'}],
  zones:[{s:0,name:'定山渓：國道 230 號',say:'從定山渓上山，目標中山峠。先慢慢開，熟悉一下雪路'},
         {s:E.BRG[1]+20,name:'上山：雪越來越大',say:'雪越下越大：開近光燈，看路邊上方的紅白箭頭'},
         {s:E.TOP[0]+20,name:'中山峠',say:'快到中山峠了：左邊停車場可以休息，不停也行'},
         {s:E.TOP[1]+20,name:'下山與防雪棚',say:'開始下山：換 B 檔'},
         {s:E.ICE[1]+20,name:'連續下坡',say:'雪停了，路還很滑：B 檔慢慢下'},
         {s:E.YOT[0]+10,name:'羊蹄山',say:'放晴了，正前方是羊蹄山'},
         {s:E.VIL[0]-40,name:'二世谷聚落',say:'進聚落了：路邊有人走，放慢到 30 以下'},
         {s:E.LOT2[0]-60,name:'度假村停車場',say:'到了：左邊是度假村停車場，黃框就是你的停車格'}],
  rulesKeepLeft:true,rulesFirstS:12,rulesFirstSay:'靠左開：開在中央線左邊',
  rules:[{k:'limit',s:1850,v:50}],
  scene:'新千歲機場取車後，往札幌市南區這一段先快轉，你從定山渓接手：沿國道 230 號上中山峠（標高 835 公尺），越往上雪越大；峠頂可以停下來休息。下山先經過防雪棚，再來是連續下坡，過了雪雲就放晴，羊蹄山在正前方，最後開進二世谷的聚落，停進度假村的停車格。',
  tips:['上山雪越來越大：開近光燈（遠光會被雪反光，更看不到），跟著路邊上方的紅白箭頭（矢羽根）開。','中山峠左邊的停車場可以停：休息完車上的雪清掉了，下山時雪也會小一點。','防雪棚裡是乾的，出口外面是冰：在棚裡就把速度降到 30 以下。','連續下坡：換 B 檔拖住車速，煞車只輕輕補。','對向來大貨車：先鬆油門、靠左、方向盤握直，它後面的雪煙會讓你一兩秒看不到路。','聚落裡雪牆佔掉路邊，人會走在車道上：放慢到 20，隔開一點再過；對向有巴士就先跟在人後面等。','終點是度假村停車場：左邊黃框，開進去停住就好，不用倒車。'],
  goal:'翻過中山峠，平安開到二世谷。出防雪棚前先放慢。',
  evalParts:[NSE_exit,V19E.bgear,NSE_blast,NSE_bus,NSE_vil,V19E.ped,NSE_slot,V19E.ice,NSE_rest,V19E.close,NSE_how],
  v19extra(lv){nisBuild(lv);}});
 return lv;}
