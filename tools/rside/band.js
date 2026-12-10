// [1.4.1-RSIDE] 分隔路段頭尾（gameOff 由 0 變 8.6 m 的地方）俯視：右側地形、雪壁唇口、對向車道接起來沒有縫或洞
const B={karuizawa:2369,sapporo:1189,gifu:2279,okinawa:521,hwy:1539,fuji:2389};
const out={};for(const k in B)out['b_'+k]={lv:k,tod:'day',s:B[k]-60,u:0,t:.1,top:[B[k],-9,42]};
module.exports=out;
