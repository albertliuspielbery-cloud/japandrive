// [1.4.1-RSIDE] 每關一格「往右前方看」的改前／改後截圖場景（給 tools/fix141/shots.js 的 SCFILE）
//   車身座標：+z 往前、-x 是右邊。分隔道路的關卡停在分隔路段頭尾附近（看接縫）；京都停在渡月橋北詰前（看河面）；市區大雪用夜晚（雪地夜裡）。
const CAM=[0.3,2.4,-3,-24,-.6,15,70];
const L={start:120,abs:200,down:640,cross:212,under:200,over:200,bridge:238,white:300,free:318,endless:2318,karuizawa:2300,sapporo:1128,judge:30,judge2:30,
 rules:400,citysnow:288,mtnsnow:600,okinawa:545,biei:1500,gifu:2222,kyushu:1672,hwy:312,city:300,park:150,rain:300,judge3:30,fuji:2333,kyoto:1992};
const out={};for(const k in L)out['r_'+k]={lv:k,tod:k==='citysnow'?'night':'day',s:L[k],u:0,t:.3,cam:k==='kyoto'?[0.3,2.4,-3,-24,-1.8,12,70]:CAM,pre:k==='endless'?"E('endlessSeedNext=424242')":undefined};   // 無限雪路固定種子（改前／改後同一條路）
module.exports=out;
