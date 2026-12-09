// [1.4.1-FIX] 對照圖場景（tools/fix141/shots.js 的 SCFILE）
const CH=[0,2.7,-7.6,0,1.1,14,58],REP="(()=>{try{const F=window.__dojo.fx;return F?F.FX.stat:null;}catch(e){return 'x';}})()";
module.exports={
 // 1 夜雨煞車（稽核同一個鏡頭：沖繩市區 s=420，自動駕駛停在右轉路口前，煞車中）
 rb:{lv:'okinawa',tod:'night',rain:.7,s:420,u:40,t:2,cam:CH,rep:REP},
 // 2 富士隧道出口前（稽核同一個鏡頭）
 tu:{lv:'fuji',tod:'day',s:1492,u:70,t:.8,cam:CH,rep:REP},
 tuR:{lv:'fuji',tod:'day',s:1300,u:60,t:1,cam:[0,2.4,-4,-14,1,14,66],rep:REP},
 // 3 沖繩市區（稽核同一個鏡頭）
 ok:{lv:'okinawa',tod:'day',s:420,u:40,t:2,cam:CH,rep:REP},
 ok2:{lv:'okinawa',tod:'day',s:250,u:40,t:1,cam:CH,rep:REP},
 // 4 中距離的樹（稽核：高速公路白天）
 tr:{lv:'hwy',tod:'day',s:900,u:80,t:2,cam:CH,rep:REP},
 // 7 星星：岐阜夜晚小雪（鏡頭朝天空）、京都夜雨
 st:{lv:'gifu',tod:'night',wx:'light',s:300,u:35,t:2,cam:[0,1.6,-2,0,9,30,62],season:'winter',rep:REP},
 st2:{lv:'kyoto',tod:'night',rain:.7,s:205,u:25,t:1,cam:[0,2,-3,0,12,30,62],rep:REP},
 // 8 對向車道（往右看）
 opH:{lv:'hwy',tod:'day',s:900,u:70,t:1,cam:[0,2.6,-5,-14,0,12,66],rep:REP},
 opO:{lv:'okinawa',tod:'day',s:1240,u:70,t:1,cam:[0,2.6,-5,-14,0,12,66],rep:REP},
 opK:{lv:'karuizawa',tod:'day',s:500,u:70,t:1,cam:[0,2.6,-5,-14,0,12,66],rep:REP},
 opT:{lv:'hwy',tod:'day',s:900,u:80,t:1,top:[920,-6,60],rep:REP},
 // 10 自由練習：路口（s=330）前 180 m／60 m
 sgF:{lv:'free',tod:'day',s:150,u:30,t:.5,cam:[0,2.2,-5,0,3,40,50],rep:"(()=>{const R=window.__ev('SIG.reg').filter(e=>e.cr);return R.map(e=>e.k+':'+e.m.material.color.getHexString()).join(',')+' sig='+JSON.stringify(window.__ev('VIS_C.sig'));})()"},
 sgF2:{lv:'free',tod:'night',s:270,u:30,t:.5,cam:[0,2.2,-5,0,3,40,50],rep:"(()=>{const R=window.__ev('SIG.reg').filter(e=>e.cr);return R.map(e=>e.k+':'+e.m.material.color.getHexString()).join(',');})()"},
};
