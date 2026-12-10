// [1.4.1-RSIDE] 盤點（scan.js）找到的右側可疑位置：車停在熱點前 25 m，往右前方看（給 tools/fix141/shots.js 的 SCFILE）
const CAM=[0.3,2.6,-3,-30,-1,22,72];
const H={karuizawa:[2593,2100],biei:[2892,1940,2531],gifu:[2982,800,1500],citysnow:[254],free:[213,331],kyoto:[400,1280,1500,1700,1900],okinawa:[1020,3340],
 fuji:[1090,3300,3450,3780,3840],kyushu:[480,2280,3190],hwy:[940,1300],endless:[2040,2380,2700],sapporo:[2100,2540,3340]};
const out={};for(const k in H)for(const s of H[k])out['h_'+k+s]={lv:k,tod:'day',s:Math.max(5,s-25),u:0,t:.2,cam:CAM};
module.exports=out;
