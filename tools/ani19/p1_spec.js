/* ---------- 1. 各種動物的動作參數 ----------
   S 走路步幅（m，一個循環前進的距離）、bob 上下、sway 左右、nod 點頭、liftF／liftH 前後腳抬高、kf／kh 掌骨跟著腿擺的程度、fF／fH 離地時彎的角度、toe 蹄往後折、sl 肩胛滑動、plant 1＝整個腳掌著地 */
const ANI_SPEC={
 cow:{S:1.45,bob:.012,sway:.012,yaw:.02,roll:.012,pitch:.03,flex:.05,nod:.05,tail:.10,liftF:.11,liftH:.09,kf:.75,kh:.8,fF:.95,fH:.42,toe:.75,sl:.10},
 deer:{S:1.30,bob:.012,sway:.006,yaw:.02,roll:.01,pitch:.09,flex:.14,nod:.05,tail:.05,liftF:.13,liftH:.11,kf:.75,kh:.8,fF:1.15,fH:.5,toe:.85,sl:.12},
 bear:{S:1.71,bob:.02,sway:.03,yaw:.055,roll:.05,pitch:.06,flex:.10,nod:.06,tail:0,liftF:.10,liftH:.08,kf:.6,kh:.6,fF:.9,fH:.55,toe:.35,sl:.16,plant:1,hF:.25,hH:.55},
 monkey:{S:.84,bob:.010,sway:.010,yaw:.05,roll:.04,pitch:.06,flex:.12,nod:.04,tail:.1,liftF:.05,liftH:.05,kf:.6,kh:.6,fF:.7,fH:.55,toe:.3,sl:.16,plant:1,hF:.3,hH:.55}};
