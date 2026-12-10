// [1.4.1-RSIDE] 浮空的樹（scan.js）：車停在旁邊，往右邊直看
const H={free:[[148,-40],[418,-39],[671,-41]],karuizawa:[[936,-60],[973,-60]],biei:[[1940,-52],[2531,-50]]};
const out={};for(const k in H)for(const[s,d]of H[k])out['f_'+k+s]={lv:k,tod:'day',s:s-8,u:0,t:.1,cam:[0.3,3,0,d,0,8,60]};
module.exports=out;
