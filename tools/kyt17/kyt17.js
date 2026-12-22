/* ===== [1.7-KYT] 新玩法「危險預知訓練（KYT）」：畫面停住，限時 8 秒點出「可能會出事」的地方（免費） =====
   使用者 2026-12-22 核准設計（/home/claude/out17/des/設計_KYT危險預知.md、4_KYT_*.png）。日本駕訓班常用的「危険予測／KYT」，介面與題目原創。
   模式：今日の KYT（每天 3 題，依日期挑題，連續天數；連續 5 天＝成就「危險雷達」）、分類練習（全部 10 題或單一分類）、通學路專題（和「通學路」同一個街區）、
     開車中突擊（設定開關，預設關：開「通學路」時在預設點停住考一題，答完繼續開）。
   一題的節奏：3、2、1（場景照腳本動 3 秒）→ 停格 → 限時 8 秒點（滴答聲越來越快）→ 揭曉（找到＝綠、漏掉＝紅圈閃）→「看會發生什麼」播 2 秒、播完倒回 → 下一題。
   計分：點中 +100，越快多加（最多 +50），連續點中倍率 ×1.2／×1.5／×2；點錯 −20，一題最多點「危險數＋2」次；評等＝（找到－點錯的一半）÷ 總數；漏掉的不扣分但揭曉時標出來。
   場景＝遊戲自己的 3D 世界（通學路街區、市區路口、雨天夜間），擺設用遊戲本身的車模型、1.6.1 人形、[1.4-MOVE] 腳踏車。
   點擊判定：每次都從物件「實際的位置」投影到畫面算（看得到＝點得到；判定半徑至少 26 px，物件大就照投影大小）。
   停格／慢動作：KYT 裡不跑物理（車子照腳本擺在路上，placeSim 一致地設好位置與速度）；開車中突擊用 [1.7-SCH] 的停格（runFrame 整個跳過），物理狀態完全不動。
   題目資料：{w 世界關卡, cat 分類, car 車的關鍵格, props 擺設（關鍵格：[τ, s, d, 動作]；路口用 fr 局部座標）, hz 危險（anchor 指到擺設）, tip 說明}；τ＜0 是倒數時的動作，τ＞0 是「會發生什麼」。
   不改原本函式：openBrief／startRun／updateCamera／visFrame／g19RainTick／mvBkGather 包一層。 */
const KYT={err:0,on:false,sess:null,q:null,qi:-1,ph:'',tau:0,props:[],pool:{},ui:null,lastT:0,tick:0,live:null,stat:{},key:'kyt17'};
function kytLog(e,w){if(KYT.err++<6){console.warn('[1.7-KYT]',w,e);try{__elog(e,'kyt17 '+w);}catch(_){}}}
const KYT_EN={};const KS=(zh,en)=>{KYT_EN[zh]=en;I18N_EN[zh]=en;return zh;};
const KYT_CAT={tobi:KS('飛び出し','Darting out'),blind:KS('死角','Blind spots'),turn:KS('右左折','Turning'),ped:KS('行人','Pedestrians'),night:KS('夜・雨','Night & rain')};
const KYT_CATS=['tobi','blind','turn','ped','night'];
const KYT_TAP_EXTRA=2,KYT_TIME=8,KYT_CD=3;
/* ---------- 題庫（12 題） ---------- */
// 擺設關鍵格 k:[[τ,s,d,anim,ds,dd],…]（ds/dd＝朝向，省略＝照移動方向）；fr:基準 s → s/d 改成路口局部座標（xi 往前、la 往左）
const KQ=[
 {id:'s1',w:'school17',cat:'tobi',car:[[-3,135,.9],[0,152,.9],[2,158,.85]],kmh:20,
  props:[{k:'car',ty:'sienta',col:0xb9bec4,park:1,k0:[[-3,162,2.3]]},
   {k:'ped',ty:'kid',k0:[[-3,164.9,2.42,'stand',0,-1],[0,164.9,2.42,'stand',0,-1],[.5,165,1.6,'run'],[1.1,165,1.05,'run'],[2,165,.9,'stand',-1,0]]},
   {k:'ped',ty:'kid',k0:[[-3,181,-2.62,'walk',-1,0],[2,176,-2.62,'walk',-1,0]]},{k:'ped',ty:'kid',k0:[[-3,182.4,-2.8,'walk',-1,0],[2,177.4,-2.8,'walk',-1,0]]},
   {k:'bike',k0:[[-3,198,-1.3],[0,188,-1.3],[2,181,-.7]]}],
  hz:[{a:0,ax:2.4,ay:.9,big:1.1,n:KS('停著的車後面','Behind the parked car'),e:KS('停著的車擋住視線：後面可能有小孩衝出來。經過前先放慢、往右留空間。','The parked car blocks your view: a child could dart out from behind it. Slow down and leave space on the right before passing.')},
   {a:2,ay:.8,n:KS('對面走來的小學生','Kids walking toward you'),e:KS('小學生成群走：有人會突然回頭或跑到路上。','Groups of kids may suddenly turn back or run into the road.')},
   {a:4,ay:1,n:KS('對向腳踏車','Oncoming bicycle'),e:KS('窄路上的腳踏車：經過停著的車時會往路中間靠過來。','Bikes on narrow lanes swing toward the middle when passing parked cars.')}],
  tip:KS('經過停著的車：先想「後面有沒有人」。時速 20 以下，往右拉開。','Passing a parked car: first think "is anyone behind it?" Below 20, keep your distance.')},
 {id:'s2',w:'school17',cat:'blind',car:[[-3,270,.9],[0,286,.9],[2,292,.9]],kmh:16,
  props:[{k:'bike',k0:[[-3,352,-.45],[0,334,-.45],[2,318,-.5]]},{k:'ped',ty:'elder',k0:[[-3,299,-2.95,'stand',0,1],[0,299,-2.95,'stand',0,1],[2,299,-1.7,'walk']]}],
  hz:[{mir:0,n:KS('カーブミラー','The curve mirror'),e:KS('鏡子裡有腳踏車正騎過來：轉角前停下來等它過。','A bike is coming in the mirror: stop before the corner and let it pass.')},
   {pt:[306,3.6,1.2],big:1.6,n:KS('轉角後面','Around the corner'),e:KS('轉角後面看不到：可能有人、車、腳踏車。用「停得住的速度」進彎。','You can\'t see around the corner: people, cars or bikes could be there. Enter at a speed you can stop from.')},
   {a:1,ay:1,n:KS('轉角的高齡者','The elderly person at the corner'),e:KS('站在轉角的人可能要過馬路，而且走得慢。','Someone standing at the corner may cross, and slowly.')}],
  tip:KS('轉角：先看カーブミラー，再看轉角後面，時速 10 左右。','Corners: check the curve mirror, then look around the corner, at about 10 km/h.')},
 {id:'s3',w:'school17',cat:'ped',car:[[-3,544,.9],[0,558,.9],[2,563,.9]],kmh:18,
  props:[{k:'ped',ty:'guard',k0:[[-3,574.6,3.4,'stand',0,-1],[0,574.6,3.4,'stand',0,-1],[1.3,574.6,1.2,'walk'],[2,574.6,1.2,'stand',-1,0]],flag:[[0,0],[1.3,1]]},
   ...[0,1,2,3,4].map(i=>({k:'ped',ty:'kid',k0:[[-3,576+(i%3)*1.0,-3.9-Math.floor(i/3)*.7,'stand',0,1],[1.2,576+(i%3)*1.0,-3.9-Math.floor(i/3)*.7,'stand',0,1],[2,576+(i%3)*1.0,-3.0-Math.floor(i/3)*.7,'walk']]})),
   {k:'ped',ty:'kid',k0:[[-3,602,-4.6,'run',-1,0],[0,588,-4.2,'run'],[1.1,583,-3.3,'run'],[2,580,-1.4,'run']]}],
  hz:[{a:1,ay:.8,big:1.2,n:KS('斑馬線旁等的小學生','Kids waiting at the crosswalk'),e:KS('斑馬線旁有人要過＝停在停止線前讓他們先過（道交法 38 條）。','People waiting at a crosswalk = stop at the line and let them cross (Road Traffic Act Art. 38).')},
   {a:0,ay:1.1,n:KS('導護志工','The crossing guard'),e:KS('旗子舉起來＝有小朋友要過，停在停止線前（有人要過就一定要停：38 條）。','Flag up = children are about to cross: stop at the stop line (you must stop whenever someone is crossing: Art. 38).')},
   {a:6,ay:.8,n:KS('跑過來的小孩','The child running over'),e:KS('趕著過馬路的小孩會直接衝過去，不看車。','A child rushing to cross will dash straight over without looking.')}],
  tip:KS('學校附近：斑馬線前一定能停的速度；放學時段人一定很多。','Near schools, approach crosswalks at a speed you can always stop from; after school it\'s always crowded.')},
 {id:'s4',w:'school17',cat:'tobi',car:[[-3,791,.9],[0,808,.9],[2,814,.85]],kmh:20,
  props:[{k:'ball',k0:[[-3,824.6,3.1],[-1.2,824.6,3.1],[0,824.7,.35],[2,824.8,-2.3]]},{k:'car',ty:'kei',col:0x7a2b2b,park:1,k0:[[-3,821.5,2.3]]},
   {k:'ped',ty:'kid',k0:[[-3,823.9,2.42,'stand',0,-1],[0,823.9,2.42,'stand',0,-1],[.4,824.2,1.8,'run'],[1.2,824.3,.9,'run'],[2,824.3,.6,'stand',-1,0]]},
   {k:'ped',ty:'elder',k0:[[-3,838,-2.62,'walk',-1,0],[2,835,-2.62,'walk',-1,0]]}],
  hz:[{a:0,ay:.2,big:.5,n:KS('滾出來的球','The rolling ball'),e:KS('球滾到路上，後面幾乎一定有小孩追出來。馬上鬆油門、準備停。','A ball in the road almost always has a child chasing it. Ease off and get ready to stop.')},
   {a:1,ax:1.7,ay:.9,big:1.1,n:KS('停著的車','The parked car'),e:KS('球是從停著的車前面滾出來的：車子後面就是小孩躲著的地方。','The ball came from in front of the parked car: the child is right behind it.')},
   {a:3,ay:1,n:KS('右邊的高齡者','The elderly person on the right'),e:KS('高齡者可能突然過馬路，而且走得慢。','Elderly pedestrians may suddenly cross, and slowly.')}],
  tip:KS('「球＝小孩」：看到球就是預兆，不要等看到人才煞車。','"Ball = child": the ball is the warning; don\'t wait until you see the child.')},
 {id:'s5',w:'school17',cat:'ped',car:[[-3,714,.9],[0,730,.9],[2,736,.9]],kmh:18,
  props:[{k:'bike',k0:[[-3,768,-1.4],[0,756,-1.3],[1,752,-.6],[2,748,-.2]]},{k:'ped',ty:'kid',k0:[[-3,734,2.62,'walk',1,0],[2,739,2.62,'walk',1,0]]},{k:'ped',ty:'kid',k0:[[-3,736.6,2.95,'walk',1,0],[0,739.6,2.95,'walk',1,0],[.6,739.6,2.95,'stand',-1,-.3],[2,739.2,2.1,'walk']]},
   {k:'ped',ty:'elder',k0:[[-3,748,-2.7,'walk',-1,0],[0,746,-2.7,'walk',-1,0],[2,745.4,-1.6,'walk']]}],
  hz:[{a:0,ay:1,n:KS('對面的腳踏車','The oncoming bike'),e:KS('腳踏車騎得搖搖晃晃，會往路中間靠過來。放慢、靠左。','The wobbling bike will drift toward the middle. Slow down and keep left.')},
   {a:2,ay:.8,big:1.2,n:KS('左邊的小學生','Kids on the left'),e:KS('小朋友旁邊要慢行或停下（71 條）：目標 1.5 m 以上或時速 10 以下；有人可能回頭。','Next to children, slow down or stop (Art. 71): aim for 1.5 m or more, or 10 km/h or less; one may turn around.')},
   {a:3,ay:1,n:KS('右邊的高齡者','The elderly person on the right'),e:KS('腳踏車會閃開走路的人：高齡者和腳踏車在同一側，就會往路中間擠。','Bikes swing out around walkers: with the elderly person on the same side, the bike gets pushed toward the middle.')}],
  tip:KS('兩邊都有人：選一邊拉開距離不夠時，就慢到 10 以下慢慢過。','People on both sides: if you can\'t give enough room, creep past below 10.')},
 {id:'s6',w:'school17',cat:'blind',car:[[-3,216,.9],[0,232,.8],[2,238,.4]],kmh:20,
  props:[{k:'car',ty:'hiace',col:0xf2f2ef,park:1,k0:[[-3,246,2.35]]},{k:'ped',ty:'worker',k0:[[-3,249,2.6,'stand',0,-1],[0,249,2.6,'stand',0,-1],[.5,249.2,2.0,'walk'],[2,249.4,.6,'walk']]},
   {k:'car',ty:'noah',col:0x1e1f22,rev:1,k0:[[-3,282,-1.0],[0,264,-1.0],[2,253,-1.0]]},
   {k:'ped',ty:'kid',k0:[[-3,253,-2.75,'walk',-1,0],[0,250,-2.75,'walk',-1,0],[2,248,-2.7,'walk',-1,0]]}],
  hz:[{a:0,ax:2.3,ay:1,big:1.3,n:KS('宅配車的前面','In front of the delivery van'),e:KS('宅配車停著：司機常常從車頭前面走出來，看不到。','Delivery drivers often step out from in front of the van, out of sight.')},
   {a:2,ay:1,big:1.1,n:KS('對向車','The oncoming car'),e:KS('經過臨停車時要借用對向的空間：對向有車就在後面等。','Passing the van means using the other side: if a car is coming, wait behind.')},
   {a:3,ay:.8,n:KS('右邊的小學生','The child on the right'),e:KS('往右繞過宅配車時，就會靠近右邊路肩的小朋友：時速 10 以下慢慢過。','Swinging right around the van brings you close to the child on the right-hand strip: creep past below 10.')}],
  tip:KS('臨停車＝「人會出來」＋「要和對向會車」兩個危險。','A stopped van = two hazards: someone stepping out, and meeting oncoming traffic.')},
 {id:'c1',w:'city',cat:'turn',car:[[-3,382,1.2],[0,397,.9],[2,401,.7]],kmh:12,
  props:[{k:'car',ty:'alphard',col:0xe8e8e4,rev:1,fr:400,k0:[[-3,11.5,-.15,-.3]]},{k:'car',ty:'kei',col:0x2a4f8f,rev:1,fr:400,k0:[[-3,40,-2.35],[0,20.5,-2.35],[2,6,-2.2]]},
   {k:'ped',ty:'adult',fr:400,k0:[[-3,17,-4.7,'stand',-1,0],[0,15.6,-4.7,'walk',-1,0],[2,13.2,-4.7,'walk',-1,0]]}],
  hz:[{a:0,ay:1.2,big:1.4,n:KS('對向的右轉車','The oncoming car turning right'),e:KS('對向在等右轉的大車擋住視線，看不到它後面直行的車或機車。','The big oncoming car waiting to turn blocks your view of anything going straight behind it.')},
   {a:1,al:-.7,ay:1,big:.7,n:KS('後面直行的車','The car going straight behind it'),e:KS('右轉要等對向直行車全部過完；被擋住看不到的時候，一點一點往前看清楚。','When turning right, wait until all oncoming traffic has passed; if your view is blocked, creep forward until you can see.')},
   {a:2,ay:1,n:KS('轉過去的行人','The pedestrian where you\'re turning'),e:KS('轉進去的路口有人要過：右轉到一半一定要能停。','Someone is crossing the road you\'re turning into: be able to stop halfway through the turn.')}],
  tip:KS('右轉：對向直行優先；被擋住看不到時，一點一點往前看清楚。','Turning right: oncoming straight traffic first; if your view is blocked, creep forward until you can see.')},
 {id:'c2',w:'city',cat:'turn',car:[[-3,566,1.5],[0,579,1.5],[2,585,1.7]],kmh:12,
  props:[{k:'bike',fr:584,k0:[[-3,-12.5,2.75],[0,1,2.75],[2,10,2.75]]},{k:'ped',ty:'adult',k0:[[-3,590,3.45,'stand',0,-1],[0,590,3.45,'stand',0,-1],[2,590,2.4,'walk']]},
   {k:'car',ty:'aqua',col:0x7a2b2b,rev:1,fr:584,k0:[[-3,15,-1.6,0],[0,11.5,-1.3,-.25],[2,8.5,.4,-1.0]]}],
  hz:[{a:0,ay:1,n:KS('左邊直行的腳踏車','The bike going straight on your left'),e:KS('左轉時，左邊直行的腳踏車會被捲進來（巻き込み）：先看左後照鏡、轉頭，讓它先過。','When turning left, a bike going straight on your left can be caught (巻き込み): check the left mirror, look over your shoulder, let it pass.')},
   {a:1,ay:1,n:KS('轉角的行人','The pedestrian at the corner'),e:KS('轉角的人要過你轉進去的那條路。','The person at the corner is about to cross the road you\'re turning into.')},
   {a:2,ay:.9,big:1,n:KS('對向的右轉車','The oncoming car turning right'),e:KS('左轉車優先，但對向的右轉車可能搶先轉進同一條路：看清楚它有沒有停。','Left-turning traffic has priority, but an oncoming car turning right may cut into the same road first: make sure it has stopped.')}],
  tip:KS('左轉前：左後照鏡＋轉頭看，慢慢靠左。','Before turning left: left mirror plus a shoulder check, and ease to the left.')},
 {id:'c3',w:'city',cat:'ped',car:[[-3,128,1.5],[0,150,1.5],[2,160,1.5]],kmh:26,
  props:[{k:'bus',rev:1,k0:[[-3,172,-1.9]]},{k:'ped',ty:'adult',k0:[[-3,165.2,-2.6,'stand',0,1],[0,165.2,-2.5,'walk',0,1],[2,165.2,-.1,'walk']]},
   {k:'bike',k0:[[-3,168,2.6],[0,177,2.6],[2,183,2.2]]},{k:'car',ty:'fit',col:0xc8cdd2,rev:1,k0:[[-3,190,-1.3],[0,184.5,-.5,.1],[2,176,.5,.06]]}],
  hz:[{a:0,ax:-5.6,ay:1.5,big:1.6,n:KS('公車的前面','In front of the bus'),e:KS('剛下公車的人常常從公車前面走出來過馬路，被公車擋住看不到。','People getting off a bus often cross in front of it, hidden by the bus.')},
   {a:2,ay:1,n:KS('前面的腳踏車','The bike ahead'),e:KS('同方向的腳踏車可能突然往路中間閃（閃水溝蓋、停著的車）。','A bike going your way may swerve toward the middle (around drain covers or parked cars).')},
   {a:3,ay:.9,big:1,n:KS('公車後面的車','The car behind the bus'),e:KS('後面的車會超過停著的公車，直接開到你的車道上。','The car behind may pull out to pass the stopped bus, straight into your lane.')}],
  tip:KS('看到停著的公車：放慢，留意車頭前面。','When you see a stopped bus, slow down and watch the space in front of it.')},
 {id:'c4',w:'city',cat:'ped',car:[[-3,76,1.5],[0,100,1.5],[2,107,1.5]],kmh:28,
  props:[{k:'car',ty:'freed',col:0x6e7076,rev:1,k0:[[-3,119.5,-1.5]]},{k:'ped',ty:'adult',k0:[[-3,113.6,-4.4,'walk',0,1],[0,113.6,-2.5,'walk',0,1],[2,113.6,.2,'walk']]},
   {k:'ped',ty:'kid',k0:[[-3,116,4.6,'stand',0,-1],[0,116,4.6,'stand',0,-1],[2,116,4.0,'walk']]}],
  hz:[{a:0,ay:1.2,big:1.2,n:KS('停住的對向車','The stopped oncoming car'),e:KS('對向車停在斑馬線前＝有人在過。被它擋住的人會從車頭前面走出來。','An oncoming car stopped at the crosswalk means someone is crossing, hidden by it.')},
   {a:1,ay:1,n:KS('被擋住的行人','The hidden pedestrian'),e:KS('斑馬線上有人：一定要停在停止線前（道交法 38 條）。','Someone on the crosswalk: you must stop at the line (Road Traffic Act Art. 38).')},
   {a:2,ay:.8,n:KS('左邊要過的小孩','The child about to cross from the left'),e:KS('斑馬線旁等的人也要讓：停車讓他先過。','People waiting beside the crosswalk also get priority: stop and let them cross.')}],
  tip:KS('對向車停在斑馬線前時，你也要準備停：前面一定有人。','When an oncoming car stops at a crosswalk, get ready to stop too: someone is there.')},
 {id:'r1',w:'rain',cat:'night',car:[[-3,104,1.5],[0,134,1.5],[2,145,1.5]],kmh:36,
  props:[{k:'ped',ty:'dark',k0:[[-3,149,3.1,'walk',1,0],[0,152.3,3.1,'walk',1,0],[.8,153,2.4,'walk'],[2,154.2,2.2,'walk',1,0]]},{k:'car',ty:'serena',col:0xe8e8e4,rev:1,k0:[[-3,215,-1.5],[0,182,-1.5],[2,160,-1.5]]},{k:'bike',k0:[[-3,166,-2.75],[0,156.5,-2.75],[2,150,-2.3]]}],
  hz:[{a:0,ay:1,big:.9,n:KS('穿深色衣服的行人','The pedestrian in dark clothes'),e:KS('晚上穿深色衣服的人，車燈照到才看得見：時速放慢、往右拉開。','At night, people in dark clothes only appear in your headlights: slow down and move away from them.')},
   {a:1,ay:1,big:1.2,n:KS('對向車的大燈','The oncoming headlights'),e:KS('對向車燈很亮的時候，路邊的人會「消失」（眩光）：眼睛看左前方的路邊。','When oncoming headlights are bright, people at the roadside "disappear" (glare): look at the left edge of the road.')},
   {a:2,ay:1,n:KS('沒開燈的腳踏車','The bike without a light'),e:KS('晚上有些腳踏車沒開燈：只有車燈掃到才看得到，會突然出現。','Some bikes ride without lights at night: you only see them when your headlights catch them.')}],
  tip:KS('晚上要比白天慢：看得到的範圍＝車燈照到的地方。','Drive slower at night: you can only see as far as your headlights reach.')},
 {id:'r2',w:'rain',cat:'night',car:[[-3,307,1.5],[0,334,1.5],[2,343,1.5]],kmh:32,
  props:[{k:'ped',ty:'umbrella',k0:[[-3,350,-4.6,'stand',0,1],[0,350,-3.6,'walk',0,1],[2,350,-1.0,'walk']]},{k:'bike',k0:[[-3,335,2.8],[0,347,2.8],[1,351.5,2.3],[2,356.5,1.2]]},{k:'car',ty:'freed',col:0x6e7076,park:1,k0:[[-3,365,2.1]]}],
  hz:[{a:0,ay:1.3,big:.9,n:KS('撐傘的行人','The person with an umbrella'),e:KS('撐傘的人視線被擋、雨聲又大：看不到也聽不到車子。','A person with an umbrella can\'t see well and the rain drowns out your car.')},
   {a:1,ay:1,n:KS('雨天的腳踏車','The bike in the rain'),e:KS('雨天的腳踏車會閃水坑、打滑：多留側向距離。','Bikes in the rain dodge puddles and can slip: give extra room.')},
   {a:2,al:-.5,ay:.9,big:1,n:KS('路邊停著的車','The car stopped at the side'),e:KS('雨天常有接送的車臨停：腳踏車會繞出來，車門也可能突然打開。','Cars often stop to pick people up in the rain: the bike will swing out around it, and a door may open.')}],
  tip:KS('雨天：煞車距離變長，行人也比較不注意：提早慢下來。','In the rain stopping distances grow and pedestrians pay less attention: slow down early.')}];
const KQ_BY={};for(const q of KQ)KQ_BY[q.id]=q;
const KYT_WORLD_ORDER={school17:0,city:1,rain:2};

/* ---------- 紀錄（只存在這台裝置） ---------- */
function kytRec(){let r=null;try{r=JSON.parse(localStorage.getItem('snowdojo.kyt17')||'null');}catch(e){}if(!r||typeof r!=='object')r={};r.best=r.best||{};r.cat=r.cat||{};r.streak=r.streak||{last:'',n:0};r.miss=r.miss||[];return r;}
function kytSave(r){try{localStorage.setItem('snowdojo.kyt17',JSON.stringify(r));}catch(e){}}
function kytDay(d){d=d||new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function kytLiveOn(){try{return localStorage.getItem('snowdojo.kyt17live')==='on';}catch(e){return false;}}
function kytPickToday(){const day=kytDay();let h=2166136261;for(let i=0;i<day.length;i++){h^=day.charCodeAt(i);h=Math.imul(h,16777619);}const R=rng(h>>>0),ids=KQ.map(q=>q.id);
 for(let i=ids.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]];}return kytSortW(ids.slice(0,3));}
function kytSortW(ids){return ids.slice().sort((a,b)=>(KYT_WORLD_ORDER[KQ_BY[a].w]-KYT_WORLD_ORDER[KQ_BY[b].w]));}
function kytPick(mode,cat){if(mode==='today')return kytPickToday();if(mode==='school')return KQ.filter(q=>q.w==='school17').map(q=>q.id);
 if(mode==='cat'&&cat&&KYT_CAT[cat])return kytSortW(KQ.filter(q=>q.cat===cat).map(q=>q.id));
 if(mode==='miss'){const r=kytRec();const m=(KYT.lastMiss||r.miss||[]).filter(id=>KQ_BY[id]);if(m.length)return kytSortW(m);}
 const ids=KQ.map(q=>q.id);for(let i=ids.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]];}return kytSortW(ids.slice(0,10));}
/* ---------- 關卡（題庫分頁）：點了直接打開 KYT（不走簡報頁）；免費 ---------- */
function kytLevel(){return{key:KYT.key,name:KS('危險預知訓練（KYT）','Hazard Prediction Training (KYT)'),tag:KS('題庫 · 危險預知','Quiz · Hazard prediction'),cardN:'',quiz:true,kyt17:true,extra:true,
 short:KS('畫面停住，限時點出「可能會出事」的地方：每天 3 題、分類練習、通學路專題。','The picture freezes; tap the spots where something could go wrong before time runs out: 3 a day, by category, or the school-zone set.'),
 segs:[{len:300}],surf:()=>'dry',grade:()=>0,startS:30,startU:0,finishS:9999,timeLimit:0,signs:[],
 scene:KS('日本駕訓班的經典練習：畫面停住，限時點出可能出事的地方。','A classic exercise from Japanese driving schools: the picture freezes and you tap where trouble could come from.'),
 tips:[KS('越快點中分數越高；點錯扣 20 分、評等也會降，不要亂點。','The faster you tap, the more points; a wrong tap costs 20 and lowers your grade, so don\'t tap at random.')],goal:KS('（找到的危險－點錯的一半）8 成以上是 A，6 成以上是 B。','Hazards found minus half your wrong taps: 80% or more is an A, 60% a B.')};}
queueMicrotask(()=>{try{if(LEVELS.some(l=>l.key===KYT.key))return;const lv=kytLevel();const ji=LEVELS.findIndex(l=>l.key==='judge3');LEVELS.splice(ji>=0?ji+1:LEVELS.length,0,lv);
 G19_GROUP[KYT.key]='quiz';const o=G19_ORDER.quiz;if(!o.includes(KYT.key))o.splice(Math.max(0,o.indexOf('judge3')+1),0,KYT.key);if(GGROUP_ORDER.quiz&&GGROUP_ORDER.quiz!==o&&!GGROUP_ORDER.quiz.includes(KYT.key))GGROUP_ORDER.quiz.splice(1,0,KYT.key);
 IAP_FREE.add(KYT.key);USE[KYT.key]=[];GTOPIC[KYT.key]=KS('危險預知','Hazard prediction');schI18nReset();}catch(e){kytLog(e,'level');}});
{const _ob=openBrief;openBrief=function(i){const lv=LEVELS[i];if(lv&&lv.kyt17&&!KYT.inWorld){levelIdx=i;kytOpen();return;}return _ob.apply(this,arguments);};}
{const _sr=startRun;startRun=function(){const lv=LEVELS[levelIdx];if(lv&&lv.kyt17&&!tut){kytOpen();return;}return _sr.apply(this,arguments);};}
window.__kyt17Open=m=>kytOpen(m);

/* ---------- 擺設：車（遊戲的車模型）、人（1.6.1 人形代理）、腳踏車（[1.4-MOVE] 代理）、球、公車 ---------- */
function kytWorldLv(w){return LEVELS.find(l=>l.key===w);}
function kytPoolObj(kind,ty,col){const key=kind+'|'+ty+'|'+(col||0)+'|'+(KYT.pool._n=(KYT.pool._n||0));let o=null;
 if(kind==='car'){o=gameNoRand(()=>newCar(col||0xb9bec4,false,ty));o.rotation.order='YXZ';}
 else if(kind==='ped'){o=window.__v23vis.makePed(ty);o.rotation.order='YXZ';o.userData.v23k='kyt'+(KYT.pool._n++);}
 else if(kind==='bike'){o=new THREE.Object3D();o.userData.kytBike='kyt17b'+((KYT.pool._b=(KYT.pool._b||0)+1)%3);}
 else if(kind==='ball'){o=new THREE.Mesh(new THREE.SphereGeometry(.11,12,8),new THREE.MeshLambertMaterial({color:0xe23a2a}));const st=new THREE.Mesh(new THREE.TorusGeometry(.112,.018,4,16),new THREE.MeshLambertMaterial({color:0xf4f4f0}));st.rotation.x=Math.PI/2;o.add(st);}
 else if(kind==='bus'){o=new THREE.Group();try{o.add(new THREE.Mesh(VIS3_GEO.bus||(VIS3_GEO.bus=visBusGeo()),VIS3_MAT.body));o.userData.visBig=true;o.userData.dims={len:10.9,wid:2.5};}catch(e){kytLog(e,'bus');}}
 return o;}
function kytClearProps(){for(const P of KYT.props){const o=P.o;if(o&&o.parent)o.parent.remove(o);if(o&&o.userData&&o.userData.v23p)try{V23C.prox.delete(o);}catch(e){}if(P.flag&&P.flag.parent)P.flag.parent.remove(P.flag);
  // 釋放這題自己建的幾何／材質（公車用遊戲共用的幾何，不釋放）
  try{if(o&&(P.pr.k==='car'||P.pr.k==='ball'))disposeObj(o);if(P.flag)disposeObj(P.flag);}catch(e){}}KYT.props=[];}
function kytProps(q){kytClearProps();for(const pr of q.props){const o=kytPoolObj(pr.k,pr.ty,pr.col);if(!o)continue;world.add(o);const P={pr,o};
  if(pr.flag){const f=new THREE.Group(),fp=new THREE.Mesh(new THREE.CylinderGeometry(.014,.014,1.05,6),MAT.pole);fp.position.y=.52;f.add(fp);const fc=new THREE.Mesh(new THREE.PlaneGeometry(.5,.36),new THREE.MeshBasicMaterial({map:schFlagTex(),side:THREE.DoubleSide}));fc.position.set(-.26,.82,0);f.add(fc);P.flag=f;P.cloth=fc;o.add(f);f.position.set(-.2,.84,.06);}
  KYT.props.push(P);}}
// 關鍵格內插：[τ, s, d, anim, ds, dd]
function kytKey(K,t){if(t<=K[0][0])return[K[0],K[0],0];for(let i=1;i<K.length;i++)if(t<=K[i][0]){const a=K[i-1],b=K[i];return[a,b,(t-a[0])/Math.max(1e-6,b[0]-a[0])];}const z=K[K.length-1];return[z,z,0];}
function kytWorldPos(pr,s,d){if(pr.fr==null){const p=posAt(clamp(s,0,totalLen-1),d);return p;}const B=posAt(pr.fr,0),h=B.h,q=gAt(B,h,s,d);return{x:q.x,y:B.y,z:q.z,h};}
function kytApply(t){for(const P of KYT.props){const pr=P.pr,o=P.o,[a,b,k]=kytKey(pr.k0,t),s=lerp(a[1],b[1],k),d=lerp(a[2],b[2],k),p=kytWorldPos(pr,s,d);P.s=s;P.d=d;
  if(pr.k==='car'||pr.k==='bus'){o.position.set(p.x,p.y,p.z);o.rotation.y=p.h+(pr.rev?Math.PI:0)+(a[3]||0)*(1-k)+(b[3]||0)*k;o.visible=true;continue;}
  if(pr.k==='ball'){o.position.set(p.x,p.y+.11,p.z);o.rotation.z=-(s*3+d*9);o.visible=true;continue;}
  // 人、腳踏車：朝向＝移動方向（停著時用關鍵格的 ds/dd）
  let ds=b[1]-a[1],dd=b[2]-a[2];const moving=Math.hypot(ds,dd)>.02&&b!==a;if(!moving||(pr.k==='ped'&&(a[3]==='stand'||a[3]==='stare')&&b[3]===a[3])){if(a[4]!=null){ds=a[4];dd=a[5];}else if(pr.k==='bike'){const K2=pr.k0;ds=K2[K2.length-1][1]-K2[0][1];dd=K2[K2.length-1][2]-K2[0][2];}}
  let hh;if(pr.fr==null)hh=schFace(s,ds,dd);else{const B=posAt(pr.fr,0),fx=Math.sin(B.h),fz=Math.cos(B.h),lx=Math.cos(B.h),lz=-Math.sin(B.h);hh=Math.atan2(fx*ds+lx*dd,fz*ds+lz*dd);}
  o.position.set(p.x,p.y,p.z);o.rotation.y=hh;o.visible=true;if(pr.k==='ped'){try{window.__v23vis.animate(o,(k<.5?a[3]:b[3])||'stand');}catch(e){}}
  if(P.flag){const F=pr.flag;let fv=0;for(let i=0;i<F.length;i++){if(t>=F[i][0])fv=F[i][1];if(i>0&&t<F[i][0]&&t>F[i-1][0]){fv=lerp(F[i-1][1],F[i][1],(t-F[i-1][0])/(F[i][0]-F[i-1][0]));break;}}P.flag.rotation.set(0,0,fv*Math.PI/2*.98-.12*(1-fv));P.cloth.rotation.z=-P.flag.rotation.z;}}}
// 玩家車：照腳本擺（不跑物理；placeSim 一致地設好位置、方向、速度）
function kytCarAt(q,t){const [a,b,k]=kytKey(q.car,t),s=lerp(a[1],b[1],k),d=lerp(a[2],b[2],k),v=b!==a?(b[1]-a[1])/Math.max(1e-6,b[0]-a[0]):0;placeSim(s,d,0,Math.max(0,v));sim.gear='D';return s;}
{const _bg=mvBkGather;mvBkGather=function(out){const r=_bg.apply(this,arguments);try{if(KYT.props.length)for(const P of KYT.props)if(P.pr.k==='bike'&&P.o.visible&&P.o.parent&&out.length<8)out.push(mvBkEnt(P.o,true,P.o.userData.kytBike));}catch(e){}return r;};}
Object.assign(MV_BK_VAR,{kyt17b0:[1,.3],kyt17b1:[0,.66],kyt17b2:[2,.12]});
// 雨天夜間的雨：KYT 畫面也下雨（g19 的雨只在開車／簡報／結果時下）
{const _g=g19RainTick;g19RainTick=function(dt){if(state==='kyt'&&KYT.on){const s0=state;state='brief';try{return _g.apply(this,arguments);}finally{state=s0;}}return _g.apply(this,arguments);};}

/* ---------- 世界：用 openBrief 建（時段、天氣、輪胎都照關卡），建好馬上切到 KYT 畫面 ---------- */
function kytEnsureWorld(w){const lv=kytWorldLv(w);if(!lv)return false;const i=LEVELS.indexOf(lv);let last=null;try{last=localStorage.getItem('snowdojo.last');}catch(e){}
 if(L!==lv||!world){KYT.inWorld=true;try{openBrief(i);}finally{KYT.inWorld=false;}try{if(last==null)localStorage.removeItem('snowdojo.last');else localStorage.setItem('snowdojo.last',last);}catch(e){}}
 lv._st={};if(typeof SCH!=='undefined'){SCH.frz=null;}state='kyt';show('kyt');try{const pr=QL.pr;if(Math.abs(renderer.getPixelRatio()-pr)>.01)renderer.setPixelRatio(pr);}catch(e){}
 trafficHide();try{deerHide();}catch(e){}try{g19Hide();}catch(e){}return true;}
// 相機：車後上方（跟遊戲的追車視角差不多），看得到前方的路
{const _uc=updateCamera;updateCamera=function(dt,attract){const r=_uc.apply(this,arguments);try{if(KYT.on&&state==='kyt'&&car)kytCam();else kytVoClear();}catch(e){kytLog(e,'cam');}return r;};}
function kytVoClear(){if(KYT.vo){KYT.vo=0;camera.clearViewOffset();}}
function kytCam(){const c=sim,fx=Math.sin(c.psi),fz=Math.cos(c.psi);camera.position.set(c.x-fx*6.4,c.y+2.55,c.z-fz*6.4);camera.up.set(0,1,0);camera.lookAt(c.x+fx*9,c.y+1.0,c.z+fz*9);camera.fov=renderer.domElement.clientWidth>renderer.domElement.clientHeight?42:58;camera.far=Math.min(900,2.3/scene.fog.density);
 // 橫拿揭曉時：說明卡在右邊 → 畫面中心往左移（危險的圈不會被卡片蓋住；判定用同一個投影，跟著移）
 const W=renderer.domElement.clientWidth,H=renderer.domElement.clientHeight,off=W>H&&(KYT.ph==='reveal'||KYT.ph==='what');if(off){camera.setViewOffset(W,H,W*.2,0,W,H);KYT.vo=1;}else kytVoClear();camera.updateProjectionMatrix();sky.position.copy(camera.position);}

/* ---------- 一場（多題）的流程 ---------- */
function kytOpen(mode){try{kytUi();KYT.on=true;KYT.sess=null;kytEnsureWorld('school17');kytPreviewScene();kytModeShow(mode);}catch(e){kytLog(e,'open');openMenu();}}
function kytClose(){KYT.on=false;KYT.sess=null;KYT.q=null;KYT.ph='';kytClearProps();kytHudHide();const m=$('gmKyt');if(m)m.hidden=true;const r=$('kytRes');if(r)r.hidden=true;if(KYT.live)kytLiveEnd(true);openMenu();}
function kytPreviewScene(){const q=KQ_BY.s1;kytProps(q);kytApply(0);kytCarAt(q,0);cam.init=false;}
function kytStart(mode,cat){const ids=kytPick(mode,cat);if(!ids.length)return;kytUi();KYT.on=true;KYT.sess={mode,pick:cat||null,ids,i:-1,score:0,found:0,total:0,combo:0,comboMax:0,cat:{},miss:[],qs:[]};$('gmKyt').hidden=true;const r=$('kytRes');if(r)r.hidden=true;kytNext();}
function kytNext(){const S=KYT.sess;if(!S)return;S.i++;if(S.i>=S.ids.length){kytFinish();return;}const q=KQ_BY[S.ids[S.i]];KYT.q=q;
 if(!kytEnsureWorld(q.w)){kytNext();return;}kytProps(q);KYT.found={};KYT.taps=0;KYT.qScore=0;KYT.ph='cd';KYT.tau=-KYT_CD;KYT.tLeft=KYT_TIME;KYT.tickN=0;KYT.marks=[];kytApply(KYT.tau);kytCarAt(q,KYT.tau);cam.init=false;kytHudShow(q);}
// カーブミラー：題目有鏡子的危險時，照腳踏車的實際位置畫鏡子（標準＝簡化圖、高畫質＝即時反射）
function kytMirror(q){if(!q||!q.hz.some(h=>h.mir!=null)||typeof SCH==='undefined'||!SCH.obj)return;const M=SCH.obj.mir[0];if(!M)return;const B=KYT.props.find(P=>P.pr.k==='bike');
 try{if(hqLevel()>=1){if(KYT.mirN==null||VIS.frameN-KYT.mirN>=4||VIS.frameN<KYT.mirN||KYT.mirQ!==q){KYT.mirN=VIS.frameN;KYT.mirQ=q;schMirRT(M,null,0);}}else schMirCv(M,{K:{v:B?1:0,s:B?B.s:0}},0);}catch(e){kytLog(e,'mirror');}}
function kytFrame(dt){if(!KYT.on||!KYT.q)return;const q=KYT.q;kytMirror(q);
 if(KYT.ph==='cd'){KYT.tau=Math.min(0,KYT.tau+dt);kytApply(KYT.tau);kytCarAt(q,KYT.tau);kytCdUi(Math.ceil(-KYT.tau));if(KYT.tau>=0){KYT.ph='tap';KYT.tLeft=KYT_TIME;KYT.tickN=0;kytTapUi();}}
 else if(KYT.ph==='tap'){KYT.tLeft-=dt;const el=KYT_TIME-KYT.tLeft,iv=KYT.tLeft>3?1:KYT.tLeft>1.5?.5:.25,n=Math.floor(el/iv);if(n>KYT.tickN){KYT.tickN=n;kytTick(KYT.tLeft<3);}
  kytTimerUi();if(KYT.tLeft<=0)kytReveal();}
 else if(KYT.ph==='what'){KYT.tau+=dt;kytApply(KYT.tau);kytCarAt(q,Math.min(KYT.tau,2));if(KYT.tau>=2.2){KYT.tau=0;kytApply(0);kytCarAt(q,0);KYT.ph='reveal';kytRevealUi(true);}}
 kytRingsUi();}
{const _vf=visFrame;visFrame=function(){const r=_vf.apply(this,arguments);try{const now=performance.now(),dt=clamp((now-(KYT.lastT||now))/1000,0,.1);KYT.lastT=now;if(KYT.manual)return r;if(KYT.on&&state==='kyt')kytFrame(dt);else if(KYT.live)kytLiveFrame(dt);}catch(e){kytLog(e,'frame');}return r;};}
function kytTick(fast){try{const ctx=fxCtx(true);if(!ctx)return;const B=fxLevels(ctx);fxVoice(ctx,B.sfx,t=>[fxTone(ctx,B.sfx,t,{type:'square',f0:fast?1760:1320,dur:.035,a:.05,att:.002})]);}catch(e){}}

/* ---------- 點擊判定：每次都從物件「實際的位置」投影（看得到＝點得到） ---------- */
const _kV=new THREE.Vector3(),_kV2=new THREE.Vector3();
function kytAnchorW(h,out){out=out||_kV;if(h.mir!=null){const O=typeof SCH!=='undefined'&&SCH.obj;const M=O&&O.mir[h.mir];if(!M)return null;M.head.getWorldPosition(out);return out;}
 if(h.pt){const p=posAt(clamp(h.pt[0],0,totalLen-1),h.pt[1]);return out.set(p.x,p.y+(h.pt[2]||1),p.z);}
 const P=KYT.props[h.a];if(!P||!P.o||!P.o.visible)return null;P.o.updateWorldMatrix(true,false);P.o.getWorldPosition(out);
 if(h.ax){const fx=Math.sin(P.o.rotation.y),fz=Math.cos(P.o.rotation.y);out.x+=fx*h.ax*(P.pr.rev?-1:1)*(P.pr.k==='car'||P.pr.k==='bus'?1:0);out.z+=fz*h.ax*(P.pr.rev?-1:1)*(P.pr.k==='car'||P.pr.k==='bus'?1:0);}
 if(h.al){const p=posAt(clamp(sim.s,0,totalLen-1),0);out.x+=Math.cos(p.h)*h.al;out.z-=Math.sin(p.h)*h.al;}   // 側向（往左＝正）：被擋住一部分的車，圈在露出來的那邊
 out.y+=h.ay||1;return out;}
// 判定區：畫面座標（CSS px）與半徑（至少 26 px；物件大就照投影的大小）
function kytZones(hzs){if(KYT.on&&state==='kyt'&&car)kytCam();const cv=renderer.domElement,W=cv.clientWidth,H=cv.clientHeight,Z=[],f=(H/2)/Math.tan(camera.fov*Math.PI/360);camera.updateMatrixWorld();
 hzs.forEach((h,i)=>{const v=kytAnchorW(h,_kV2);if(!v)return;const dist=v.distanceTo(camera.position);v.project(camera);if(v.z>1||v.z<-1)return;const x=(v.x*.5+.5)*W,y=(-v.y*.5+.5)*H;
  Z.push({i,x,y,r:Math.max(26,(h.big||.55)*f/Math.max(dist,1)),dist});});return Z;}
function kytTapMax(q){return(q||KYT.q).hz.length+KYT_TAP_EXTRA;}
function kytTap(cx,cy){if(KYT.ph!=='tap'||!KYT.q||(KYT.live&&state!=='run'))return null;const q=KYT.q,cv=renderer.domElement.getBoundingClientRect(),x=cx-cv.left,y=cy-cv.top;
 const Z=kytZones(q.hz).filter(z=>!KYT.found[z.i]);let best=null,bd=1e9;for(const z of Z){const d=Math.hypot(z.x-x,z.y-y);if(d<=z.r&&d<bd){bd=d;best=z;}}
 const S=KYT.sess;KYT.taps++;let res;
 if(best){KYT.found[best.i]=1;const tUsed=KYT_TIME-KYT.tLeft,bonus=Math.round(50*clamp(1-tUsed/KYT_TIME,0,1));const live=!S;const st=live?KYT.live:S;st.combo=(st.combo||0)+1;st.comboMax=Math.max(st.comboMax||0,st.combo);
  const mult=st.combo>=4?2:st.combo===3?1.5:st.combo===2?1.2:1,pts=Math.round((100+bonus)*mult);KYT.qScore+=pts;if(S)S.score+=pts;res={hit:best.i,pts,mult};gameSfx(st.combo>1?'star':'ok');gameHaptic('tap');
  KYT.marks.push({x,y,t:performance.now(),txt:'+'+pts+(mult>1?' '+i18nT(KS('連擊×{0}','Combo ×{0}'),{0:mult}):''),ok:1});}
 else{const st=S||KYT.live;st.combo=0;KYT.qScore-=20;if(S){S.score-=20;S.wrong=(S.wrong||0)+1;}res={miss:1,pts:-20};gameSfx('fail');KYT.marks.push({x,y,t:performance.now(),txt:'×  −20',ok:0});}
 kytTapUi();const fd=KYT.found;if(Object.keys(fd).length>=q.hz.length||KYT.taps>=kytTapMax(q))setTimeout(()=>{if(KYT.ph==='tap'&&KYT.found===fd)kytReveal();},450);return res;}
function kytReveal(){const q=KYT.q,S=KYT.sess;if(!q||KYT.ph!=='tap')return;KYT.ph='reveal';const n=Object.keys(KYT.found).length;
 if(S){S.found+=n;S.total+=q.hz.length;const r=S.cat[q.cat]||(S.cat[q.cat]=[0,0]);r[0]+=n;r[1]+=q.hz.length;if(n<q.hz.length)S.miss.push(q.id);S.qs.push({id:q.id,n,N:q.hz.length,pts:KYT.qScore});}
 kytRevealUi(false);}
function kytWhat(){if(KYT.ph!=='reveal')return;KYT.ph='what';KYT.tau=0;kytRevealUi(false,true);}
function kytFinish(){const S=KYT.sess;KYT.ph='done';kytClearProps();kytHudHide();const R=kytRec(),ratio=S.total?Math.max(0,S.found-.5*(S.wrong||0))/S.total:0,grade=ratio>=.8?'A':ratio>=.6?'B':'C';
 for(const k in S.cat){const a=R.cat[k]||(R.cat[k]=[0,0]);a[0]+=S.cat[k][0];a[1]+=S.cat[k][1];}
 const mk=S.mode+(S.pick||''),again=S.mode==='miss',rec=!again&&S.score>(R.best[mk]||0);if(rec)R.best[mk]=S.score;   // 「重看漏掉的」不算最佳成績
 let ach=false;if(S.mode==='today'&&S.found>0){const day=kytDay(),y=kytDay(new Date(Date.now()-864e5));if(R.streak.last!==day){R.streak.n=R.streak.last===y?R.streak.n+1:1;R.streak.last=day;}if(R.streak.n>=5&&!R.ach){R.ach=1;ach=true;}}
 R.miss=S.miss.slice(0,10);KYT.lastMiss=S.miss.slice();kytSave(R);
 try{const prev=best[KYT.key];if(!again&&(!prev||grade<prev)){best[KYT.key]=grade;persist();}}catch(e){}
 KYT.res={grade,ratio,rec,ach,S};kytResShow();try{gameSfx(rec?'record':grade==='A'?'ok':'tap');}catch(e){}}
/* ---------- 介面：開始畫面（模式）、題目頂欄＋倒數圈、點擊回饋、揭曉卡、結果（雷達圖） ---------- */
function kytUi(){if(KYT.ui)return KYT.ui;const app=$('app');
 const m=gameEl('div','overlay kyt-mode',null,app);m.id='gmKyt';m.hidden=true;
 m.innerHTML='<div class="sheet kyt-sheet"><div class="kyt-top"><div><div class="eyebrow"></div><h2 class="title"></h2></div><button type="button" class="btn kyt-x"></button></div><p class="lede kyt-lede"></p>'+
  '<div class="kyt-ex"><img alt=""><em></em></div><div class="kyt-modes"></div><div class="kyt-cats" hidden></div><p class="kyt-note"></p><div class="actions"><button type="button" class="btn primary kyt-go"></button></div></div>';
 const h=gameEl('div','kyt-hud',null,app);h.id='kytHud';h.hidden=true;
 h.innerHTML='<div class="kyt-bar"><div class="kyt-bt"><small></small><b></b><span></span></div><div class="kyt-ring"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="19" class="kyt-rbg"/><circle cx="22" cy="22" r="19" class="kyt-rfg"/></svg><b></b><small></small></div></div>'+
  '<div class="kyt-tapl"></div><div class="kyt-cd"></div><div class="kyt-marks"></div><div class="kyt-rings"></div>'+
  '<div class="kyt-foot"><div class="kyt-found"><b></b><span class="kyt-dots"></span></div><p class="kyt-hint"></p><div class="kyt-card" hidden><h3></h3><p class="kyt-ce"></p><p class="kyt-ct"></p><div class="kyt-cb"><button type="button" class="btn kyt-what"></button><button type="button" class="btn primary kyt-next"></button></div></div></div>';
 const r=gameEl('div','overlay kyt-res',null,app);r.id='kytRes';r.hidden=true;
 r.innerHTML='<div class="sheet kyt-sheet"><div class="kyt-top"><div><div class="eyebrow"></div></div><button type="button" class="btn kyt-x"></button></div><div class="kyt-rh"><div class="grade"></div><div><b class="kyt-rs"></b><small></small><em class="kyt-new" hidden></em></div></div>'+
  '<section class="kyt-radar"><h3></h3><canvas width="520" height="400"></canvas></section><section class="kyt-weak" hidden><b></b><p></p><div class="kyt-wb"><button type="button" class="btn kyt-rmiss"></button><button type="button" class="btn primary kyt-rcat"></button></div></section>'+
  '<section class="kyt-jp"><b></b><p></p></section><section class="kyt-ach" hidden></section><div class="actions kyt-ra"><button type="button" class="btn primary kyt-again"></button><button type="button" class="btn kyt-cats2"></button><button type="button" class="btn kyt-back"></button></div></div>';
 m.querySelector('.kyt-x').addEventListener('click',kytClose);r.querySelector('.kyt-x').addEventListener('click',kytClose);
 m.querySelector('.kyt-go').addEventListener('click',()=>kytStart('today'));
 const tl=h.querySelector('.kyt-tapl');tl.addEventListener('pointerdown',e=>{if(KYT.ph!=='tap')return;e.preventDefault();kytTap(e.clientX,e.clientY);});
 h.querySelector('.kyt-what').addEventListener('click',kytWhat);h.querySelector('.kyt-next').addEventListener('click',()=>{if(KYT.live){kytLiveEnd(false);return;}kytNext();});
 r.querySelector('.kyt-again').addEventListener('click',()=>{const S=KYT.res&&KYT.res.S;kytStart(S&&S.mode==='today'?'all':(S?S.mode:'all'),S&&S.pick);});
 r.querySelector('.kyt-cats2').addEventListener('click',()=>{r.hidden=true;kytEnsureWorld('school17');kytPreviewScene();kytModeShow('cat');});r.querySelector('.kyt-back').addEventListener('click',kytClose);
 r.querySelector('.kyt-rmiss').addEventListener('click',()=>kytStart('miss'));
 return KYT.ui={m,h,r};}
function kytModeShow(mode){const U=kytUi(),m=U.m,R=kytRec();m.querySelector('.eyebrow').textContent=i18nT(KS('新玩法 · KYT','New · KYT'));m.querySelector('.title').textContent=i18nT(KS('危險預知訓練','Hazard Prediction Training'));
 m.querySelector('.kyt-x').textContent='× '+i18nT(KS('關閉','Close'));m.querySelector('.kyt-lede').textContent=i18nT(KS('日本駕訓班的經典練習：畫面停住，限時點出「可能會出事」的地方。','A classic from Japanese driving schools: the picture freezes and you tap where something could go wrong before time runs out.'));
 const ex=m.querySelector('.kyt-ex');ex.querySelector('em').textContent=i18nT(KS('例題','Example'));kytSnap(ex.querySelector('img'));
 const streak=R.streak&&(R.streak.last===kytDay()||R.streak.last===kytDay(new Date(Date.now()-864e5)))?R.streak.n:0;
 const box=m.querySelector('.kyt-modes');box.textContent='';const card=(cls,t,sub,fn,badge)=>{const b=gameEl('button','kyt-mc '+(cls||''),'<b></b><small></small>',box);b.type='button';b.children[0].textContent=i18nT(t);b.children[1].textContent=sub;if(badge){const e=gameEl('em','',null,b);e.textContent=badge;}if(fn)b.addEventListener('click',fn);return b;};
 card('primary',KS('今日の KYT','Today\'s KYT'),i18nT(KS('每天 3 題・約 1 分鐘','3 a day · about 1 minute')),()=>kytStart('today'),streak?i18nT(KS('連續 {0} 天','{0}-day streak'),{0:streak}):'');
 card('',KS('分類練習 10 題','Practice by category (10)'),KYT_CATS.map(k=>i18nT(KYT_CAT[k])).join('・'),()=>kytCatsShow());
 card('',KS('通學路專題','School-zone set'),i18nT(KS('和「通學路」同一個街區（{0} 題）','Same streets as the School Zone level ({0})'),{0:KQ.filter(q=>q.w==='school17').length}),()=>kytStart('school'));
 const lv=gameEl('div','kyt-mc kyt-live','<span><b></b><small></small></span><button type="button" class="kyt-sw" role="switch"></button>',box);lv.querySelector('b').textContent=i18nT(KS('開車中突擊','Pop quiz while driving'));
 lv.querySelector('small').textContent=i18nT(KS('開「通學路」時偶爾停住考一題（預設關）','Occasionally freezes the School Zone level for one question (off by default)'));const sw=lv.querySelector('.kyt-sw');const sync=()=>{const on=kytLiveOn();sw.setAttribute('aria-checked',String(on));sw.classList.toggle('on',on);sw.setAttribute('aria-label',i18nT(KS('開車中突擊','Pop quiz while driving')));};sync();
 sw.addEventListener('click',()=>{try{localStorage.setItem('snowdojo.kyt17live',kytLiveOn()?'off':'on');}catch(e){}sync();gameSfx('tap');});
 m.querySelector('.kyt-cats').hidden=true;m.querySelector('.kyt-note').textContent=i18nT(KS('每題限時 8 秒・點錯扣小分・連擊加倍','8 seconds per question · small penalty for wrong taps · streaks multiply'));
 m.querySelector('.kyt-go').textContent=i18nT(KS('開始今日の KYT','Start today\'s KYT'));m.hidden=false;if(mode==='cat')kytCatsShow();else if(mode==='school'){/* 從通學路結果頁來：直接開始通學路專題 */kytStart('school');}}
function kytCatsShow(){const m=kytUi().m,c=m.querySelector('.kyt-cats');c.textContent='';c.hidden=false;const b0=gameEl('button','btn primary','',c);b0.type='button';b0.textContent=i18nT(KS('全部（隨機 10 題）','All (10 random)'));b0.addEventListener('click',()=>kytStart('all'));
 for(const k of KYT_CATS){const n=KQ.filter(q=>q.cat===k).length,b=gameEl('button','btn','',c);b.type='button';b.textContent=i18nT(KYT_CAT[k])+(I18N.on?' ('+n+')':'（'+n+'）');b.addEventListener('click',()=>kytStart('cat',k));}try{c.scrollIntoView({block:'nearest'});}catch(e){}}
// 例題圖：畫一張目前 3D 場景（通學路第 1 題）的縮圖
function kytSnap(img){try{const now=performance.now();if(KYT.snapURL&&now-KYT.snapT<6e4){img.src=KYT.snapURL;return;}kytCam();renderer.render(scene,camera);const cv=renderer.domElement,W=480,H=Math.round(480*cv.height/cv.width*.62);const c2=document.createElement('canvas');c2.width=W;c2.height=H;
 const g=c2.getContext('2d'),sh=cv.width*H/W;g.drawImage(cv,0,Math.max(0,(cv.height-sh)*.45),cv.width,sh,0,0,W,H);KYT.snapURL=c2.toDataURL('image/jpeg',.82);KYT.snapT=now;img.src=KYT.snapURL;}catch(e){kytLog(e,'snap');}}
function kytHudShow(q){const h=kytUi().h,S=KYT.sess;h.hidden=false;h.classList.remove('rev');const bt=h.querySelector('.kyt-bt');
 bt.querySelector('small').textContent=i18nT(KS('KYT 危險預知','KYT hazard prediction'))+' · '+i18nT(KYT_CAT[q.cat]);bt.querySelector('b').textContent=i18nT(KS('危險在哪裡？點出來','Where\'s the danger? Tap it'));
 bt.querySelector('span').textContent=S?i18nT(KS('第 {0}／{1} 題　分數 {2}','Question {0}/{1}   Score {2}'),{0:S.i+1,1:S.ids.length,2:S.score.toLocaleString()}):i18nT(KS('開車中突擊','Pop quiz while driving'));
 h.querySelector('.kyt-card').hidden=true;h.querySelector('.kyt-hint').hidden=false;h.querySelector('.kyt-hint').textContent=i18nT(KS('點錯扣 20 分、評等也會降；最多點 {0} 次。越快點中分數越高，連續點中有連擊。','Wrong taps cost 20 and lower your grade; up to {0} taps. Faster finds score more, and consecutive finds build a combo.'),{0:kytTapMax(q)});
 h.querySelector('.kyt-marks').textContent='';h.querySelector('.kyt-rings').textContent='';KYT.ringEl={};kytTapUi();kytTimerUi(true);}
function kytHudHide(){const U=KYT.ui;if(!U)return;U.h.hidden=true;U.h.querySelector('.kyt-cd').textContent='';}
function kytCdUi(n){const el=kytUi().h.querySelector('.kyt-cd');const t=n>0?String(n):'';if(el.textContent!==t){el.textContent=t;el.classList.remove('pulse');void el.offsetWidth;el.classList.add('pulse');}}
function kytTimerUi(reset){const h=kytUi().h,r=h.querySelector('.kyt-ring'),left=reset?KYT_TIME:Math.max(0,KYT.tLeft);const v=Math.ceil(left);const b=r.querySelector('b');if(b.textContent!==String(v))b.textContent=v;r.querySelector('small').textContent=i18nT(KS('秒','s'));
 const C=2*Math.PI*19;r.querySelector('.kyt-rfg').style.strokeDasharray=(C*left/KYT_TIME).toFixed(1)+' '+C.toFixed(1);r.classList.toggle('hot',left<3&&KYT.ph==='tap');}
function kytTapUi(){const h=kytUi().h,q=KYT.q;if(!q)return;const n=Object.keys(KYT.found||{}).length;h.querySelector('.kyt-found b').textContent=i18nT(KS('已找到 {0}／{1}','Found {0}/{1}'),{0:n,1:q.hz.length});
 const d=h.querySelector('.kyt-dots');let s='';const mx=kytTapMax(q);for(let i=0;i<mx;i++)s+='<i class="'+(i<mx-KYT.taps?'on':'')+'"></i>';d.innerHTML=s;d.setAttribute('aria-label',i18nT(KS('還可以點 {0} 次','{0} taps left'),{0:mx-KYT.taps}));
 const S=KYT.sess,sp=h.querySelector('.kyt-bt span');if(S)sp.textContent=i18nT(KS('第 {0}／{1} 題　分數 {2}','Question {0}/{1}   Score {2}'),{0:S.i+1,1:S.ids.length,2:S.score.toLocaleString()});
 h.querySelector('.kyt-tapl').classList.toggle('on',KYT.ph==='tap');h.querySelector('.kyt-cd').hidden=KYT.ph!=='cd';}
// 圈與點擊回饋：每幀照物件實際位置畫
function kytRingsUi(){const U=KYT.ui;if(!U||U.h.hidden)return;const q=KYT.q;if(!q)return;const box=U.h.querySelector('.kyt-rings'),E=KYT.ringEl||(KYT.ringEl={});
 const show=KYT.ph==='reveal'||KYT.ph==='what'||KYT.ph==='tap',Z=show?kytZones(q.hz).sort((a,b)=>a.dist-b.dist):[],keep={},placed=[];
 for(const z of Z){const found=!!KYT.found[z.i];if(KYT.ph==='tap'&&!found)continue;keep[z.i]=1;let e=E[z.i];if(!e){e=E[z.i]=gameEl('div','kyt-hz',null,box);e.innerHTML='<i></i><span></span>';e._s='';}
  const st=found?'ok':'miss';if(e._s!==st+KYT.ph){e._s=st+KYT.ph;e.className='kyt-hz '+st;const h=q.hz[z.i];e.lastChild.textContent=KYT.ph==='tap'?'✓':(found?'✓ ':i18nT(KS('漏掉：','Missed: ')))+i18nT(h.n);}
  const sz=Math.max(44,z.r*2);e.style.left=(z.x|0)+'px';e.style.top=(z.y|0)+'px';e.firstChild.style.width=e.firstChild.style.height=(sz|0)+'px';
  // 標籤不要疊在一起、也不要蓋住別的圈：上、下、再上、再下…挑第一個空的位置（選好就盡量不換，免得跳來跳去）
  const lb=e.lastChild,lw=e._lw!=null&&e._lt===lb.textContent?e._lw:(e._lt=lb.textContent,e._lw=lb.offsetWidth||80),Wd=renderer.domElement.clientWidth,lx=clamp(z.x,lw/2+6,Math.max(lw/2+6,Wd-lw/2-6)),g=sz/2+17;
  const cost=c=>{const y=z.y+c;let v=y<70?200:0;for(const b of placed)if(Math.abs(b.x-lx)<(b.w+lw)/2+4&&Math.abs(b.y-y)<30)v+=1000;for(const o of Z)if(o.i!==z.i&&Math.abs(o.x-lx)<lw/2+8&&Math.abs(o.y-y)<20)v+=100;return v;};
  const C=[-g,g,-g-31,g+31,-g-62,g+62];let ci=e._ci!=null&&cost(C[e._ci])<100?e._ci:-1;if(ci<0){let bc=1e9;C.forEach((c,n)=>{const v=cost(c)+n;if(v<bc){bc=v;ci=n;}});e._ci=ci;}
  const sx=Math.round(lx-z.x),sy=Math.round(C[ci]);if(e._sx!==sx||e._sy!==sy){e._sx=sx;e._sy=sy;lb.style.transform='translate(-50%,-50%) translate('+sx+'px,'+sy+'px)';}
  placed.push({x:lx,y:z.y+C[ci],w:lw});}
 for(const k in E)if(!keep[k]){E[k].remove();delete E[k];}
 const mk=U.h.querySelector('.kyt-marks'),now=performance.now();for(const m of KYT.marks||[]){if(!m.el){m.el=gameEl('div','kyt-mk '+(m.ok?'ok':'ng'),null,mk);m.el.textContent=m.txt;m.el.style.transform='translate('+(m.x|0)+'px,'+(m.y|0)+'px)';}if(now-m.t>1400&&m.el.parentNode){m.el.parentNode.removeChild(m.el);}}
 if(KYT.marks&&KYT.marks.length>12)KYT.marks=KYT.marks.filter(m=>m.el&&m.el.parentNode);}
function kytRevealUi(back,playing){const h=kytUi().h,q=KYT.q,n=Object.keys(KYT.found).length,N=q.hz.length;h.classList.add('rev');kytTapUi();kytTimerUi();
 const bt=h.querySelector('.kyt-bt');bt.querySelector('small').textContent=i18nT(KS('KYT 危險預知 · 揭曉','KYT hazard prediction · Reveal'));bt.querySelector('b').textContent=n>=N?i18nT(KS('全部找到！','Found them all!')):i18nT(KS('你漏掉了 {0} 個','You missed {0}'),{0:N-n});
 const r=h.querySelector('.kyt-ring');r.classList.remove('hot');r.querySelector('b').textContent=n+'/'+N;r.querySelector('small').textContent=(KYT.qScore>=0?'+':'')+KYT.qScore;
 h.querySelector('.kyt-hint').hidden=true;const c=h.querySelector('.kyt-card');c.hidden=false;const miss=q.hz.map((z,i)=>i).filter(i=>!KYT.found[i]);const fi=miss.length?miss[0]:0;
 c.querySelector('h3').textContent=(miss.length?'● ':'✓ ')+i18nT(q.hz[fi].n);c.querySelector('h3').className=miss.length?'miss':'ok';c.querySelector('.kyt-ce').textContent=i18nT(q.hz[fi].e);c.querySelector('.kyt-ct').textContent=i18nT(q.tip);
 const w=h.querySelector('.kyt-what');w.textContent=playing?i18nT(KS('播放中…','Playing…')):'▶ '+i18nT(KS('看會發生什麼','See what happens'));w.disabled=!!playing;
 const nx=h.querySelector('.kyt-next');nx.textContent=KYT.live?i18nT(KS('繼續開','Keep driving')):(KYT.sess&&KYT.sess.i+1>=KYT.sess.ids.length?i18nT(KS('看結果','See results')):i18nT(KS('下一題','Next question')));
 if(!back&&!playing)setTimeout(()=>{try{nx.focus();}catch(e){}},50);}
function kytResShow(){const U=kytUi(),r=U.r,R=KYT.res,S=R.S,rec=kytRec();
 r.querySelector('.eyebrow').textContent=i18nT(KS('KYT 危險預知','KYT hazard prediction'))+' · '+(S.mode==='today'?i18nT(KS('今日の KYT','Today\'s KYT')):S.mode==='school'?i18nT(KS('通學路專題','School-zone set')):S.mode==='cat'&&S.pick?i18nT(KYT_CAT[S.pick]):S.mode==='miss'?i18nT(KS('重看漏掉的題目','Missed questions again')):i18nT(KS('分類練習 10 題','Practice by category (10)')));
 r.querySelector('.kyt-x').textContent='× '+i18nT(KS('關閉','Close'));const g=r.querySelector('.grade');g.textContent=R.grade;g.className='grade '+R.grade;
 r.querySelector('.kyt-rs').textContent=i18nT(KS('{0} 分','{0} pts'),{0:S.score.toLocaleString()});r.querySelector('.kyt-rh small').textContent=i18nT(KS('找到 {0}／{1}・點錯 {3}・最高連擊 ×{2}','Found {0}/{1} · {3} wrong · best combo ×{2}'),{0:S.found,1:S.total,2:S.comboMax,3:S.wrong||0});
 const nw=r.querySelector('.kyt-new');nw.hidden=!R.rec;nw.textContent=i18nT(KS('新紀錄！','New record!'));
 r.querySelector('.kyt-radar h3').textContent=i18nT(KS('危險敏感度','Hazard sensitivity'));kytRadar(r.querySelector('canvas'),rec.cat);
 // 最常漏掉的分類（累計，至少看過 2 個危險）
 let weak=null,wr=2;for(const k of KYT_CATS){const a=rec.cat[k];if(!a||a[1]<2)continue;const v=a[0]/a[1];if(v<wr){wr=v;weak=k;}}
 const wk=r.querySelector('.kyt-weak');wk.hidden=!weak||wr>=.95;if(weak){wk.querySelector('b').textContent='● '+i18nT(KS('最常漏掉：','Missed most: '))+i18nT(KYT_CAT[weak]);
  wk.querySelector('p').textContent=i18nT(KYT_WEAK[weak])+' '+i18nT(KS('這類題目你找到 {0}%。','You found {0}% in this category.'),{0:Math.round(wr*100)});
  const nm=(KYT.lastMiss||[]).length;const bm=wk.querySelector('.kyt-rmiss');bm.hidden=!nm;bm.textContent='▶ '+i18nT(KS('重看漏掉的 {0} 題','Retry the {0} missed'),{0:nm});
  const bc=wk.querySelector('.kyt-rcat');const n=KQ.filter(q=>q.cat===weak).length;bc.textContent=i18nT(KS('練「{0}」{1} 題','Practice "{0}" ({1})'),{0:i18nT(KYT_CAT[weak]),1:n});bc.onclick=()=>kytStart('cat',weak);}
 r.querySelector('.kyt-jp b').textContent=i18nT(KS('日本駕訓班也這樣練','Japanese driving schools train this way too'));r.querySelector('.kyt-jp p').textContent=i18nT(KS('考駕照的學科有「危險予測」：看一張圖，想「接下來可能會怎樣」。這裡把它做成限時找找看。','The Japanese licence course includes 危険予測: look at a picture and think about what could happen next. Here it\'s a timed search.'));
 const ach=r.querySelector('.kyt-ach');const st=rec.streak||{n:0};ach.hidden=!(S.mode==='today');ach.textContent=R.ach?i18nT(KS('成就解鎖：「危險雷達」（今日の KYT 連續 5 天）','Achievement unlocked: "Hazard Radar" (Today\'s KYT 5 days in a row)')):i18nT(KS('今日の KYT 連續 {0} 天：連續 5 天 → 成就「危險雷達」','Today\'s KYT streak: {0} days. 5 in a row → "Hazard Radar" achievement'),{0:st.n||1});ach.classList.toggle('got',!!R.ach);
 r.querySelector('.kyt-again').textContent=i18nT(KS('再來 10 題','10 more'));r.querySelector('.kyt-cats2').textContent=i18nT(KS('分類選擇','Choose category'));r.querySelector('.kyt-back').textContent=i18nT(KS('回關卡','Back to levels'));
 r.hidden=false;try{r.querySelector('.sheet').scrollTop=0;}catch(e){}}
const KYT_WEAK={tobi:KS('停著的車、球、轉角：看到「可能有人衝出來」的地方就先放慢。','Parked cars, balls, corners: slow down wherever someone could dart out.'),
 blind:KS('彎道後面、路口轉角、停著的大車後面——看不到的地方要當作「有東西」。','Behind bends, around corners, behind big parked vehicles — treat what you can\'t see as "something is there".'),
 turn:KS('右轉看對向直行與它後面的車，左轉看左後方的腳踏車，轉過去還有斑馬線。','Turning right: oncoming traffic and what\'s behind it; turning left: bikes on your left rear; and the crosswalk after the turn.'),
 ped:KS('斑馬線旁、公車前、停著的車前面：行人會從看不到的地方走出來。','Beside crosswalks, in front of buses and parked cars: pedestrians appear from where you can\'t see.'),
 night:KS('晚上和下雨天：行人看不到你、你也看不到他們，速度要更慢。','At night and in the rain, pedestrians can\'t see you and you can\'t see them: go slower.')};
// 雷達圖（5 類，累計找到的比例）
function kytRadar(cv,cat){const g=cv.getContext('2d'),W=cv.width,H=cv.height,cx=W/2,cy=H/2+12,R=Math.min(W,H)*.34;g.clearRect(0,0,W,H);const n=KYT_CATS.length,ang=i=>-Math.PI/2+i*2*Math.PI/n;
 g.strokeStyle='rgba(255,255,255,.18)';g.lineWidth=1.5;for(let k=1;k<=4;k++){g.beginPath();for(let i=0;i<=n;i++){const a=ang(i%n),r=R*k/4;const x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r;i?g.lineTo(x,y):g.moveTo(x,y);}g.stroke();}
 for(let i=0;i<n;i++){g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(ang(i))*R,cy+Math.sin(ang(i))*R);g.stroke();}
 const v=KYT_CATS.map(k=>{const a=cat[k];return a&&a[1]?a[0]/a[1]:null;});g.beginPath();v.forEach((x,i)=>{const r=R*(x==null?0:x),px=cx+Math.cos(ang(i))*r,py=cy+Math.sin(ang(i))*r;i?g.lineTo(px,py):g.moveTo(px,py);});g.closePath();g.fillStyle='rgba(255,209,0,.55)';g.fill();g.strokeStyle='#ffd100';g.lineWidth=3;g.stroke();
 g.textAlign='center';g.textBaseline='middle';KYT_CATS.forEach((k,i)=>{const a=ang(i),x=cx+Math.cos(a)*(R+46),y=cy+Math.sin(a)*(R+30);g.fillStyle='#fff';g.font='700 22px '+GSIGN_FONT;g.fillText(i18nT(KYT_CAT[k]),x,y-11);g.fillStyle='#9aa7b4';g.font='600 19px '+GSIGN_FONT;g.fillText(v[i]==null?'—':Math.round(v[i]*100)+'%',x,y+13);});}
/* ---------- 開車中突擊（設定開關，預設關）：開「通學路」時在兩個預設點停格考一題（用 [1.7-SCH] 的停格：物理完全不動），答完繼續開 ---------- */
function kytLiveQ(kind,S){const at=(s,d,y)=>out=>{const p=posAt(clamp(s,0,totalLen-1),d);return out.set(p.x,p.y+(y||1),p.z);};const P=S.P;const hz=[];
 if(kind==='p1'){const C=S.C.p1;hz.push({fn:at(C.s+2.0,C.d-.2,.9),big:1.1,n:KS('停著的車後面','Behind the parked car'),e:KS('停著的車擋住視線：後面可能有小孩衝出來。經過前先放慢、往右留空間。','The parked car blocks your view: a child could dart out from behind it. Slow down and leave space on the right before passing.')});
  const k=P.a1k0;if(k&&k.s-sim.s<70&&k.s-sim.s>0)hz.push({fn:out=>{const q=P.a1k0;const p=posAt(clamp(q.s,0,totalLen-1),q.d);return out.set(p.x,p.y+.8,p.z);},big:.9,n:KS('對面走來的小學生','Kids walking toward you'),e:KS('小學生成群走：有人會突然回頭或跑到路上。','Groups of kids may suddenly turn back or run into the road.')});
  const V=S.C.van;if(V&&V.s-sim.s<85)hz.push({fn:at(V.s+2.6,V.d-.3,1.1),big:1.3,n:KS('臨停的宅配車','The stopped delivery van'),e:KS('宅配車的司機常從車頭前面走出來；經過時要借對向的空間。','Delivery drivers often step out in front of the van; passing it means using the other side of the road.')});
  return{id:'live1',cat:'tobi',hz,tip:KS('經過停著的車：先想「後面有沒有人」。時速 20 以下，往右拉開。','Passing a parked car: first think "is anyone behind it?" Below 20, keep your distance.')};}
 hz.push({fn:out=>{const g=P.h7g,p=posAt(g.s,g.d);return out.set(p.x,p.y+1.1,p.z);},n:KS('導護志工','The crossing guard'),e:KS('旗子舉起來＝有小朋友要過，停在停止線前（有人要過就一定要停：38 條）。','Flag up = children are about to cross: stop at the stop line (you must stop whenever someone is crossing: Art. 38).')});
 hz.push({fn:out=>{const g=P.h7k1,p=posAt(g.s,g.d);return out.set(p.x,p.y+.8,p.z);},big:1.2,n:KS('斑馬線旁等的小學生','Kids waiting at the crosswalk'),e:KS('斑馬線旁有人要過＝停在停止線前讓他們先過（道交法 38 條）。','People waiting at a crosswalk = stop at the line and let them cross (Road Traffic Act Art. 38).')});
 return{id:'live2',cat:'ped',hz,tip:KS('學校附近：斑馬線前一定能停的速度；放學時段人一定很多。','Near schools, approach crosswalks at a speed you can always stop from; after school it\'s always crowded.')};}
function kytLiveStart(kind,S){if(KYT.live||KYT.on)return;const q=kytLiveQ(kind,S);if(!q.hz.length)return;schFrzStart('live');if(!SCH.frz)return;kytUi();KYT.live={combo:0,comboMax:0,kind};KYT.q=q;KYT.found={};KYT.taps=0;KYT.qScore=0;KYT.marks=[];KYT.ph='tap';KYT.tLeft=KYT_TIME;KYT.tickN=0;
 kytHudShow(q);const h=KYT.ui.h;h.classList.add('live');h.querySelector('.kyt-what').hidden=true;kytTapUi();coach(KS('開車中突擊：畫面停住了，點出危險在哪裡！','Pop quiz: the picture is frozen — tap where the danger is!'),'info',2.5,6);}
function kytLivePause(id){if(!KYT.live||!KYT.ui)return;const h=KYT.ui.h,off=id!=null?id!=='hud':state!=='run';if(h.hidden!==off)h.hidden=off;}
{const _s=show;show=function(id){const r=_s.apply(this,arguments);try{kytLivePause(id);}catch(e){}return r;};}
function kytLiveFrame(dt){if(!KYT.live||!KYT.q)return;if(typeof SCH!=='undefined'&&!SCH.frz){kytLiveEnd(true);return;}kytLivePause();if(state!=='run')return;if(state==='run'&&KYT.ph==='tap'){KYT.tLeft-=dt;const el=KYT_TIME-KYT.tLeft,iv=KYT.tLeft>3?1:KYT.tLeft>1.5?.5:.25,n=Math.floor(el/iv);if(n>KYT.tickN){KYT.tickN=n;kytTick(KYT.tLeft<3);}kytTimerUi();if(KYT.tLeft<=0)kytReveal();}kytRingsUi();}
function kytLiveEnd(silent){const h=KYT.ui&&KYT.ui.h;if(h){h.classList.remove('live');h.querySelector('.kyt-what').hidden=false;}KYT.live=null;KYT.q=null;KYT.ph='';kytHudHide();if(typeof schFrzEnd==='function')schFrzEnd(!!silent);}
if(typeof SCH!=='undefined')SCH.liveHook=(S,c,fb)=>{if(!kytLiveOn()||guide.demo||guide.quiet||tut||window.__dojo.sch17auto||KYT.live)return;
 if(!S.lv1&&fb>=S.L.h2-42&&fb<S.L.h2-34){S.lv1=1;kytLiveStart('p1',S);}else if(!S.lv2&&fb>=SCH_XW-52&&fb<SCH_XW-47){S.lv2=1;kytLiveStart('xw',S);}};
// 判定的錨點可以是函式（開車中突擊：通學路的實際物件）
{const _a=kytAnchorW;kytAnchorW=function(h,out){if(h&&h.fn){out=out||_kV;try{return h.fn(out);}catch(e){return null;}}return _a.apply(this,arguments);};}
// 換關、回選單：清掉 KYT 的擺設、介面
{const _om=openMenu;openMenu=function(){if(KYT.on&&!KYT.closing){KYT.on=false;KYT.q=null;KYT.ph='';kytClearProps();kytHudHide();const m=$('gmKyt');if(m)m.hidden=true;const r=$('kytRes');if(r)r.hidden=true;}if(KYT.live)kytLiveEnd(true);return _om.apply(this,arguments);};}
{const _sr=startRun;startRun=function(){if(KYT.live)kytLiveEnd(true);if(KYT.on&&state==='kyt'){KYT.on=false;kytClearProps();kytHudHide();}return _sr.apply(this,arguments);};}
// Esc：揭曉時＝下一題；開始畫面＝關閉
document.addEventListener('keydown',e=>{if(!KYT.on&&!KYT.live)return;if(e.key==='Escape'){const m=$('gmKyt'),r=$('kytRes');if((m&&!m.hidden)||(r&&!r.hidden)){e.preventDefault();kytClose();}}},true);

/* ---------- 樣式 ---------- */
(function(){const st=document.createElement('style');st.textContent=
 '#app .kyt-mode,#app .kyt-res{background:rgba(9,14,20,.94)}.kyt-sheet{max-width:560px}.kyt-top{display:flex;justify-content:space-between;align-items:flex-start;gap:10px}.kyt-top .eyebrow{color:#ffd100}.kyt-x{min-height:42px;border-radius:999px;padding:0 16px}'+
 '.kyt-lede{margin:6px 0 10px}.kyt-ex{position:relative;border-radius:12px;overflow:hidden;background:#0d141b;aspect-ratio:16/10}.kyt-ex img{width:100%;height:100%;object-fit:cover;display:block}.kyt-ex em{position:absolute;left:10px;top:10px;font-style:normal;font-size:12px;font-weight:800;padding:3px 8px;border-radius:6px;background:#fff;color:#111}'+
 '.kyt-modes{display:grid;gap:10px;margin:12px 0 8px}.kyt-mc{display:grid;gap:3px;text-align:left;padding:12px 14px;border-radius:12px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.05);color:inherit;font:inherit;position:relative;min-height:56px}'+
 '.kyt-mc b{font-size:17px}.kyt-mc small{font-size:13px;color:var(--muted,#9aa)}.kyt-mc.primary{background:#ffd100;color:#111;border-color:#ffd100}.kyt-mc.primary small{color:rgba(0,0,0,.65)}.kyt-mc em{position:absolute;right:12px;top:12px;font-style:normal;font-size:12px;font-weight:800;padding:3px 9px;border-radius:7px;background:#111;color:#ffd100}'+
 '.kyt-live{display:flex;align-items:center;justify-content:space-between;gap:10px}.kyt-live span{display:grid;gap:3px}.kyt-sw{flex:none;width:54px;height:32px;border-radius:999px;border:0;background:#4a5562;position:relative;cursor:pointer}.kyt-sw::after{content:"";position:absolute;left:4px;top:4px;width:24px;height:24px;border-radius:50%;background:#fff;transition:left .15s}.kyt-sw.on{background:#2fa04f}.kyt-sw.on::after{left:26px}'+
 '.kyt-cats{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:4px 0 8px}.kyt-cats .btn{min-height:46px}.kyt-cats .btn.primary{grid-column:1/-1}.kyt-note{margin:4px 0;padding:8px 12px;border-radius:10px;border:1px solid #8a6d10;background:rgba(201,162,26,.12);font-size:13px;font-weight:700;color:#ffd100}'+
 '.kyt-hud{position:absolute;inset:0;z-index:30;pointer-events:none;color:#fff}.kyt-hud[hidden]{display:none}'+
 '.kyt-bar{position:absolute;left:0;right:0;top:0;padding:calc(env(safe-area-inset-top,0px) + 12px) 16px 18px;background:linear-gradient(#0e151c 70%,rgba(14,21,28,0));display:flex;justify-content:space-between;align-items:flex-start;gap:10px}'+
 '.kyt-bt{display:grid;gap:3px}.kyt-bt small{color:#ffd100;font-weight:800;font-size:12.5px}.kyt-bt b{font-size:22px;line-height:1.25}.kyt-bt span{font-size:13px;color:#b8c3ce;white-space:pre}'+
 '.kyt-ring{position:relative;width:64px;height:64px;flex:none;display:grid;place-items:center;background:#0b1117;border-radius:50%}.kyt-ring svg{position:absolute;inset:0;transform:rotate(-90deg)}.kyt-rbg{fill:none;stroke:rgba(255,255,255,.15);stroke-width:4}.kyt-rfg{fill:none;stroke:#ffd100;stroke-width:4;stroke-linecap:round;transition:stroke-dasharray .12s linear}'+
 '.kyt-ring b{font-size:22px;line-height:1;margin-top:-6px}.kyt-ring small{position:absolute;bottom:9px;font-size:10.5px;color:#b8c3ce}.kyt-ring.hot .kyt-rfg{stroke:#ff5b4f}.kyt-hud.rev .kyt-ring{width:auto;min-width:86px;height:58px;border-radius:12px;background:#1f5e37;padding:0 10px}.kyt-hud.rev .kyt-ring svg{display:none}.kyt-hud.rev .kyt-ring b{margin:0 0 12px}'+
 '.kyt-tapl{position:absolute;left:0;right:0;top:0;bottom:0}.kyt-tapl.on{pointer-events:auto;cursor:crosshair}.kyt-cd{position:absolute;left:50%;top:42%;transform:translate(-50%,-50%);font:900 96px/1 var(--display,system-ui);color:#ffd100;text-shadow:0 4px 18px rgba(0,0,0,.55)}.kyt-cd.pulse{animation:kytPulse .8s}'+
 '@keyframes kytPulse{0%{transform:translate(-50%,-50%) scale(1.4);opacity:.3}30%{opacity:1}100%{transform:translate(-50%,-50%) scale(1)}}'+
 '.kyt-rings,.kyt-marks{position:absolute;inset:0;pointer-events:none;overflow:hidden}.kyt-hz{position:absolute;left:0;top:0}.kyt-hz i{position:absolute;transform:translate(-50%,-50%);border-radius:50%;border:4px solid #3fbf6f;box-shadow:0 0 0 2px rgba(0,0,0,.3)}'+
 '.kyt-hz span{position:absolute;z-index:2;transform:translate(-50%,-50%);white-space:nowrap;padding:4px 9px;border-radius:8px;background:#2fa04f;color:#fff;font-size:13px;font-weight:800}.kyt-hz.miss i{border-color:#ff6a3d;animation:kytBlink .7s infinite alternate}.kyt-hz.miss span{background:#ff6a3d}'+
 '@keyframes kytBlink{from{opacity:1;transform:translate(-50%,-50%) scale(1)}to{opacity:.55;transform:translate(-50%,-50%) scale(1.12)}}'+
 '.kyt-mk{position:absolute;left:0;top:0;transform-origin:0 0;white-space:nowrap;font-weight:900;font-size:17px;padding:3px 10px;border-radius:8px;margin:-48px 0 0 -30px;animation:kytMk 1.4s forwards}.kyt-mk.ok{background:#ffd100;color:#111}.kyt-mk.ng{background:#d6453b;color:#fff}'+
 '@keyframes kytMk{0%{opacity:0}10%{opacity:1}80%{opacity:1}100%{opacity:0;margin-top:-70px}}'+
 '.kyt-foot{position:absolute;left:0;right:0;bottom:0;padding:22px 16px calc(env(safe-area-inset-bottom,0px) + 14px);background:linear-gradient(rgba(14,21,28,0),#0e151c 26%);pointer-events:auto}'+
 '.kyt-found{display:flex;align-items:center;justify-content:space-between;gap:10px}.kyt-found b{font-size:20px}.kyt-dots{display:flex;gap:9px}.kyt-dots i{width:13px;height:13px;border-radius:50%;background:rgba(255,255,255,.25)}.kyt-dots i.on{background:#ffd100}'+
 '.kyt-hint{margin:8px 0 0;font-size:13px;color:#b8c3ce}.kyt-card{margin-top:4px;border-radius:14px;border:1.5px solid #d6453b;background:#151d26;padding:12px 14px}.kyt-card h3{margin:0 0 6px;font-size:16px}.kyt-card h3.miss{color:#ff8a70}.kyt-card h3.ok{color:#7fe0a3}'+
 '.kyt-ce,.kyt-ct{margin:0 0 8px;font-size:14px;line-height:1.6}.kyt-ct{color:#b8c3ce}.kyt-cb{display:grid;grid-template-columns:1fr 1fr;gap:10px}.kyt-cb .btn{min-height:50px;font-weight:800}.kyt-hud.live .kyt-cb{grid-template-columns:1fr}'+
 '.kyt-hud.rev .kyt-found,.kyt-hud.rev .kyt-hint{display:none}'+
 '.kyt-rh{display:flex;gap:14px;align-items:center;margin:8px 0}.kyt-rh .grade{width:86px;height:86px;flex:none;display:grid;place-items:center;font-size:48px;font-weight:900;border-radius:16px}.kyt-rh b{display:block;font-size:28px}.kyt-rh small{display:block;color:var(--muted,#9aa);font-size:14px}'+
 '.kyt-new{display:inline-block;margin-top:6px;font-style:normal;font-weight:800;font-size:13px;padding:3px 10px;border-radius:7px;background:#1f5e37;color:#d9ffe6}'+
 '.kyt-radar{border-radius:14px;border:1px solid rgba(255,255,255,.14);padding:10px 12px}.kyt-radar h3{margin:0;color:#ffd100;font-size:15px}.kyt-radar canvas{width:100%;height:auto;display:block}'+
 '.kyt-weak{margin-top:10px;border-radius:14px;border:1.5px solid #d6453b;background:rgba(214,69,59,.08);padding:12px 14px}.kyt-weak b{color:#ff8a70}.kyt-weak p{margin:6px 0 10px;font-size:14px;line-height:1.6}.kyt-wb{display:grid;grid-template-columns:1fr 1fr;gap:10px}.kyt-wb .btn{min-height:46px}'+
 '.kyt-jp{margin-top:10px}.kyt-jp p{margin:4px 0;font-size:13.5px;color:var(--muted,#9aa);line-height:1.6}.kyt-ach{margin-top:10px;padding:12px 14px;border-radius:14px;border:1px solid #2fa04f;background:rgba(47,160,79,.12);font-weight:800;font-size:14px}.kyt-ach.got{background:#1f5e37;color:#d9ffe6}'+
 '.kyt-ra{display:grid!important;grid-template-columns:1.2fr 1fr 1fr;gap:8px}.kyt-ra .btn{min-height:50px}'+
 // 橫拿：頂欄、底欄收窄，揭曉卡靠右（左邊還看得到場景）
 '@media (orientation:landscape) and (max-height:560px){.kyt-bar{padding:calc(env(safe-area-inset-top,0px) + 6px) max(16px,env(safe-area-inset-right,0px)) 10px max(16px,env(safe-area-inset-left,0px))}.kyt-bt b{font-size:17px}.kyt-bt small,.kyt-bt span{font-size:12px}.kyt-ring{width:50px;height:50px}.kyt-ring b{font-size:18px}.kyt-ring small{bottom:6px;font-size:9.5px}'+
 '.kyt-ex{aspect-ratio:auto;height:150px}.kyt-foot{padding:14px max(16px,env(safe-area-inset-right,0px)) calc(env(safe-area-inset-bottom,0px) + 8px) max(16px,env(safe-area-inset-left,0px))}.kyt-found b{font-size:17px}.kyt-hint{display:none}.kyt-hud.rev .kyt-foot{left:auto;width:min(380px,46%);background:none;padding-left:0}.kyt-card{padding:10px 12px}.kyt-ce,.kyt-ct{font-size:13px;line-height:1.45;margin-bottom:6px}.kyt-cb .btn{min-height:44px}.kyt-cd{font-size:72px}}';
 document.head.appendChild(st);})();

/* ---------- 英文 ---------- */
Object.assign(I18N_EN,KYT_EN);try{if(typeof I18N!=='undefined'&&I18N){I18N.pats=null;if(I18N.memo)I18N.memo.clear();}}catch(e){}
try{if(window.__dojo)window.__dojo.kyt17={KYT,KQ,KQ_BY,KYT_CATS,open:kytOpen,start:kytStart,next:kytNext,tap:kytTap,reveal:kytReveal,what:kytWhat,zones:()=>KYT.q?kytZones(KYT.q.hz):[],close:kytClose,rec:kytRec,
 frame:dt=>{if(KYT.live)kytLiveFrame(dt);else kytFrame(dt);},liveStart:kytLiveStart,manual:v=>{KYT.manual=!!v;},liveEnd:kytLiveEnd,pick:kytPick};}catch(e){}
/* ===== [1.7-KYT] end ===== */
