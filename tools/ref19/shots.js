// [1.9-REF] 拍照地點：cam＝[鏡頭 x,y,z, 看的點 x,y,z, 視角]，相對玩家車（x 左、y 上、z 前）；沒有 cam＝遊戲原本的車外視角
const SHOTS={
 side:{lv:'city',s:120,kmh:35,tod:'day',cam:[-5.2,1.35,-4.6, 0,.55,-.2,38]},
 side2:{lv:'city',s:120,kmh:35,tod:'day',cam:[5.0,1.3,3.2, 0,.6,-.2,40]},
 chase:{lv:'city',s:120,kmh:35,tod:'day'},
 rain:{lv:'rain',s:250,kmh:40,tod:'night'},
 dusk:{lv:'city',s:120,kmh:35,tod:'dusk',cam:[-5.2,1.35,-4.6, 0,.55,-.2,38]},
};
module.exports={SHOTS};
for(const s of[70,110,140,330,640,720,790,900])SHOTS['r'+s]={lv:'rain',s,kmh:40,tod:'night'};
