// [1.9-REF] 拍照地點：cam＝[鏡頭 x,y,z, 看的點 x,y,z, 視角]，相對玩家車（x 左、y 上、z 前）；沒有 cam＝遊戲原本的車外視角
const SHOTS={
 side:{lv:'city',s:120,kmh:35,tod:'day',cam:[-5.2,1.35,-4.6, 0,.55,-.2,38]},
 side2:{lv:'city',s:120,kmh:35,tod:'day',cam:[5.0,1.3,3.2, 0,.6,-.2,40]},
 chase:{lv:'city',s:120,kmh:35,tod:'day'},
 rain:{lv:'rain',s:250,kmh:40,tod:'night'},
 dusk:{lv:'city',s:120,kmh:35,tod:'dusk',cam:[-5.2,1.35,-4.6, 0,.55,-.2,38]},
};
for(const s of[60,200,330,420,560,680])SHOTS['c'+s]={lv:'city',s,kmh:35,tod:'day',cam:[-4.3,1.15,-3.9, 0,.7,-.1,36]};
for(const s of[70,110,140,330,640,720,790,900])SHOTS['r'+s]={lv:'rain',s,kmh:40,tod:'night'};
for(const s of[70,640,720])SHOTS['i'+s]={lv:'rain',s,kmh:40,tod:'night',ck:1};
SHOTS.nside={lv:'rain',s:640,kmh:40,tod:'night',cam:[-4.6,1.5,-4.6, 0,.7,.2,40]};
SHOTS.rday={lv:'rain',s:640,kmh:40,tod:'day'};SHOTS.rdusk={lv:'rain',s:640,kmh:40,tod:'dusk'};SHOTS.tun={lv:'rain',s:480,kmh:40,tod:'night'};
// 給使用者看的車身圖：斜後方、斜前方，車子拍大一點
for(const s of[200,330,680])for(const[t,n]of[['day',''],['dusk','d']]){SHOTS['k'+s+n]={lv:'city',s,kmh:35,tod:t,cam:[-4.0,1.25,-4.5, .1,.68,-.15,37]};SHOTS['f'+s+n]={lv:'city',s,kmh:35,tod:t,cam:[-4.1,1.2,4.3, .1,.66,.1,37]};}
// 只有測試用：把市區關改成下雨、濕路，看號誌倒影和斑馬線、停止線（遊戲裡沒有這一關）
const WET="{const l=window.__dojo.LEVELS.find(x=>x.key==='city');l.surf=()=>'wet';l.g19rain=true;}";
SHOTS.wcity={lv:'city',s:385,kmh:12,tod:'night',pre:WET};SHOTS.wcityd={lv:'city',s:385,kmh:12,tod:'day',pre:WET};SHOTS.wcity2={lv:'city',s:225,kmh:25,tod:'night',pre:WET};
// 無限自駕路（夏天、夜裡、陣雨）裡有號誌的小鎮：sd＝路線種子、號誌在 sg（真的關卡，只是固定同一條路線）
for(const[sd,sg]of[[39,2995],[70,2599],[73,2637],[131,3146],[133,1222],[181,1481],[285,1927],[314,3370],[401,1473],[482,2050]])for(const[t,b]of[['',48],['n',26]])SHOTS['x'+sd+t]={lv:'endless',s:sg-b,kmh:18,tod:'night',pre:'endlessSeedNext='+sd,warm:50};
// 雨夜路口：把一台對向車、一台前車擺到路口前（遊戲自己的車流），兩個版本擺的一樣
const CARS=(o,l)=>`{const a=TR.cars.find(t=>t.dir<0),b=TR.cars.find(t=>t.dir>0);for(const[t,d,v]of[[a,${o},7],[b,${l},5]])if(t){t.active=true;t.obj.visible=true;t.s=sim.s+d;t.v=v;if(t.vBase)t.vBase=v;}}`;
for(const[sd,sg]of[[70,2599],[133,1222],[314,3370]]){SHOTS['j'+sd]={lv:'endless',s:sg-40,kmh:18,tod:'night',pre:'endlessSeedNext='+sd,warm:50,mid:CARS(24,46)};SHOTS['jj'+sd]={lv:'endless',s:sg-70,kmh:18,tod:'night',pre:'endlessSeedNext='+sd,warm:50,mid:CARS(20,42)};}
for(const[n,b]of[['a',46],['b',52],['c',58]])SHOTS['k70'+n]={lv:'endless',s:2599-b,kmh:18,tod:'night',pre:'endlessSeedNext=70',warm:50,mid:CARS(22,44)};SHOTS.k70a.n=1;
// 每一關各兩張（斜後方近看、遊戲視角）：L_<關>[_時段]；snow＝雪季
const LV={start:[60,1],abs:[120,1],down:[400,1],cross:[150,1],under:[200,1],over:[250,1],bridge:[250,1],white:[400,1],free:[600,1],endless:[600,1],pad:[60,1],karuizawa:[2600,1],sapporo:[2500,1],citysnow:[500,1],mtnsnow:[700,1],okinawa:[1500],biei:[1500,1],gifu:[1800,1],kyushu:[1900],hwy:[900],city:[420],park:[150],rain:[640],school17:[500],fuji:[2600],kyoto:[1200],nikko:[900],nikko2:[900],hakone:[1200],ferry17:[200],niseko:[2100,1],hakkoda:[2200,1],rent17:[400],icmiss17:[1500],jnav17:[700],right18:[420],rules:[500]};
const CAMK=[-4.0,1.25,-4.5,.1,.68,-.15,37];for(const k in LV)for(const[t,x]of[['day',''],['dusk','_dusk'],['night','_night'],['dawn','_dawn']]){SHOTS['L_'+k+x]={lv:k,s:LV[k][0],snow:LV[k][1],kmh:30,tod:t,warm:30,cam:CAMK};SHOTS['G_'+k+x]={lv:k,s:LV[k][0],snow:LV[k][1],kmh:30,tod:t,warm:30};}
SHOTS.L_tun={lv:'fuji',s:1350,kmh:40,tod:'day',warm:30,cam:CAMK};SHOTS.G_tun={lv:'fuji',s:1350,kmh:40,tod:'day',warm:30};SHOTS.G_tunout={lv:'fuji',s:1540,kmh:40,tod:'day',warm:30};
SHOTS.L_okirain={lv:'okinawa',s:2900,kmh:35,tod:'day',warm:60,cam:CAMK};SHOTS.G_okirain={lv:'okinawa',s:2900,kmh:35,tod:'day',warm:60};SHOTS.G_okiedge={lv:'okinawa',s:2595,kmh:35,tod:'day',warm:30};SHOTS.G_okirainn={lv:'okinawa',s:2900,kmh:35,tod:'night',warm:60};
SHOTS.L_corr={lv:'hakkoda',s:2300,snow:1,kmh:30,tod:'day',warm:30,cam:CAMK};SHOTS.S_heavy={lv:'mtnsnow',s:700,snow:1,wx:'heavy',kmh:25,tod:'day',warm:40,cam:CAMK};SHOTS.S_heavyn={lv:'citysnow',s:500,snow:1,wx:'heavy',kmh:25,tod:'night',warm:40,cam:CAMK};
// 濕路：無限自駕路陣雨四個時段、九州背陰的濕路、乾濕交界
for(const t of['day','dusk','dawn','night'])SHOTS['W_endless_'+t]={lv:'endless',s:2541,kmh:18,tod:t,pre:'endlessSeedNext=70',warm:50,mid:CARS(22,44)};
SHOTS.W_kyushu={lv:'kyushu',s:1845,kmh:30,tod:'day',warm:30};SHOTS.W_kyushun={lv:'kyushu',s:1845,kmh:30,tod:'night',warm:30};SHOTS.W_edge={lv:'endless',s:2362,kmh:30,tod:'night',pre:'endlessSeedNext=70',warm:20};SHOTS.W_nikko={lv:'nikko',s:200,kmh:30,tod:'day',warm:30};
SHOTS.L_rain_night_g={lv:'rain',s:640,kmh:40,tod:'night',warm:30};
module.exports={SHOTS};
