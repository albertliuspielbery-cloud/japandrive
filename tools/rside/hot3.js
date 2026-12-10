// [1.4.1-RSIDE] 地形蓋住平面的地方（scan.js 的 C）：斜上方往下看
const H={karuizawa:2594,biei:2893,gifu:2983,citysnow:255,free:214,free2:331,fuji:1090,fuji2:2524,kyushu:3190,kyoto:400};
const out={};for(const k in H){const lv=k.replace(/2$/,'');out['c_'+k]={lv,tod:'day',s:H[k]-22,u:0,t:.1,cam:[2,9,-4,-14,0,22,62]};}
module.exports=out;
