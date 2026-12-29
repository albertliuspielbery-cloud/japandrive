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
module.exports={SHOTS};
