// [1.4.1-SIG] 截圖場景。tp＝把車放到這個 s（數字或遊戲內運算式，車道 LANE），n＝跑幾幀（預設踩煞車不動），target＝目標燈的世界位置（算畫面位置與距離）
const G19T="(()=>{const o=E('G19.sig')[0];const v=new THREE.Vector3();o.L3.y.getWorldPosition(v);return v;})()";
const CRT=x=>`(()=>{const L=E('L'),p=E('posAt')(${x},1.5);return new THREE.Vector3(p.x,p.y+4.6,p.z);})()`;
const NOTR="try{E('trafficHide()');}catch(e){}";
module.exports=[
 // 1 白天：市區路口（橫式號誌＋箭頭），近 ≈40 m（紅）、遠 ≈180 m（綠）
 {id:'day_near',key:'city',tod:'day',pre:NOTR,steps:[{tp:222,n:20}],target:G19T},
 {id:'day_far',key:'city',tod:'day',pre:NOTR,steps:[{tp:82,n:20}],target:G19T},
 // 2 夜間：同一個路口
 {id:'night_near',key:'city',tod:'night',pre:NOTR,steps:[{tp:222,n:20}],target:G19T},
 {id:'night_far',key:'city',tod:'night',pre:NOTR,steps:[{tp:82,n:20}],target:G19T},
 // 3 壞天氣：市區大雪（傍晚、大雪、直式號誌，第一個路口紅燈）近／遠
 {id:'snow_near',key:'citysnow',pre:NOTR,steps:[{tp:'L.X1-30',n:20}],target:CRT('L.X1')},
 {id:'snow_far',key:'citysnow',pre:NOTR,steps:[{tp:'L.X1-140',n:20}],target:CRT('L.X1')},
 // （檢查用，不放對照圖）無限自駕路（夏）g23 號誌：離 60 m
 {id:'g23',key:'endless',preStart:"D.settings.season='other';D.settings.tires='summer';let sd=1;for(;sd<300;sd++){if(D.g23.genSummer23(sd).ev23.some(e=>e.k==='signal'))break;}D.seed(sd);",
  steps:[{tp:"G23.ev.find(e=>e.k==='signal').s-48",n:30}],target:"(()=>{const e=E('G23.ev').find(e=>e.k==='signal');const v=new THREE.Vector3();e.lamps[1].getWorldPosition(v);return v;})()",
  report:"(()=>{const M=E('G23_MAT');return{g:M.green&&M.green.color.getHexString(),r:M.red&&M.red.color.getHexString(),off:M.off&&M.off.color.getHexString(),ph:E('G23.ev').find(e=>e.k==='signal').ph};})()"},
 // 4 ETC：沖繩第一個收費站，讀卡後通過的瞬間（玩家在左道），從右後上方看兩道
 {id:'etc_w',key:'okinawa',pre:NOTR,steps:[{tp:'L.etc[0].s-14',n:70},{tp:'L.etc[0].s-1.8',n:2}],vw:860,vh:640,cam:{p:[-2.2,5.2,-12.5],t:[-2.0,1.5,6],fov:50},
  report:"(()=>{const G=E('L').etc[0];return{bars:G.bars.map(b=>+b.rotation.z.toFixed(2)),st:E('L')._st['etc'+G.s]};})()"},
];
