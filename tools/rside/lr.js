// [1.4.1-RSIDE] 同一個位置往左、往右看（左右兩側的地形顏色、夜間變暗、陰影是否一致）
const R=[0.3,2.4,-3,-24,-.6,15,70],L=[-0.3,2.4,-3,24,-.6,15,70];
const S={citysnow:[288,'night'],sapporo:[600,'day'],mtnsnow:[600,'dusk'],okinawa:[700,'night'],start:[120,'day']};
const out={};for(const k in S){out['lr_'+k+'_R']={lv:k,tod:S[k][1],s:S[k][0],u:0,t:.3,cam:R};out['lr_'+k+'_L']={lv:k,tod:S[k][1],s:S[k][0],u:0,t:.3,cam:L};}
out.lr_endless_R={lv:'endless',tod:'day',s:600,u:0,t:.3,cam:R};out.lr_endless_R2={lv:'endless',tod:'day',s:600,u:0,t:.3,cam:R};
module.exports=out;
