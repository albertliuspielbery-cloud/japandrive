// [1.2-N2] 修正前後對照的鏡頭
const CH=[0,2.7,-7.6,0,1.1,14,55],CHN=[0,3.6,-10,0,.2,24,55];
module.exports={
 oki:{lv:'okinawa',tod:'day',s:420,t:2,cam:CH},
 okitop:{lv:'okinawa',tod:'day',s:420,t:2,cam:[0,9,-16,0,0,2,55]},
 tunA:{lv:'rain',tod:'night',s:330,t:1,cam:CHN,hl:2,stop:1},
 tunC:{lv:'rain',tod:'day',s:620,t:1,cam:[-10,7,8,0,4,-38,55],stop:1},
 tunD:{lv:'rain',tod:'day',s:345,t:1,cam:[0,3.2,-9,0,3,40,55],stop:1},
 gnear:{lv:'gifu',tod:'day',wx:'heavy',s:300,t:4,cam:[-2.9,3.3,-4.8,0,.95,.1,44],snowT:150},
 gside:{lv:'gifu',tod:'day',wx:'heavy',s:300,t:4,cam:[3.6,1.15,4.4,.1,.72,.75,34],snowT:150},
 kzA:{lv:'karuizawa',tod:'day',wx:'light',s:2490,t:2,cam:CH},
 kzB:{lv:'karuizawa',tod:'day',wx:'light',s:2575,t:2,cam:[0,2.4,-2,14,2.5,14,62]},
 kzC:{lv:'karuizawa',tod:'day',wx:'light',s:2530,t:2,cam:[0,2.4,-2,-14,2.5,14,62]},
 rainck:{lv:'rain',tod:'night',s:300,t:6,ck:1,hl:1},
 raindck:{lv:'rain',tod:'day',s:300,t:6,ck:1},
};
