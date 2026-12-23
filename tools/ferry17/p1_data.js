/* ===== [1.7-FERRY] 新玩法 5「汽車渡輪」（完整版）：港口手續 → 待機車道 → 跳板坡道 → 照誘導員手勢開進車輛甲板停好 → 航行（快轉）→ 依序下船 =====
   設計與示意圖：使用者 2026-12-22 核准（/home/claude/out17/des/設計_汽車渡輪.md、5_汽車渡輪_*.png）；原型場景 tools/des17/scene17_page.js 改成正式關卡。
   關卡 key 'ferry17'（不在 IAP_FREE＝完整版；鎖頭、解鎖頁沿用 [1.1-IAP]；對照表多一列；網頁版、測試頁全開）。兩條航線：北海道線、九州線（各自的船名、配色、時段、待機車道、甲板車道）。
   公司「ほしなぎフェリー」、船名「ほしなぎ北斗／ほしなぎ南風」是原創（虛構）；港口只用地名，不代表任何真實業者。
   出處（只有這些當規則／實務寫，其他一律寫成「這一關的目標」）：
     國土交通省「サイドブレーキによる車輌逸走防止」（確實拉手煞車、誘導時再確認）https://www.mlit.go.jp/kaiji/kokunaiRyokyaku/SideBreak/sidebreak.html
     car-me「フェリーにクルマで乗船する時の注意点」（提早 1 小時到港、車檢證、同行者另外上船）https://car-me.jp/articles/13947
   路線（s：沿路公尺；d>0＝左邊）：0–66 待機車道（5 條，3 m 寬）→ 66–84 右轉 35° → 84–116 沿岸壁 → 116–149 左轉 85°（車頭對準船艏）
     → 148–182 坡道 8%（岸上坡道＋船艏跳板；中途照手勢停一次＝坡道起步，沿用 [1.6.1-PHY]）→ 182–286 車輛甲板（104 m）→ 286–320 船艉跳板下坡 → 320–350 到着港 → 350–364 右轉（一時停止）→ 402 結束。
   碰撞＝看得到的：牆、柵欄、停著的車、告示、輪擋旁的車…全部用同一個函式「畫一塊＋登記一個盒子」，盒子就是畫出來的外框（fySolid）；車列是 newCar（[1.2-N5] 自動處理）。
     沒有雪牆、沒有隱形牆（gameWall 一律回 false）。誘導員＝半徑 0.28 m 的圓柱：碰到就失敗（畫面變暗＋說明，不血腥）。
   光：甲板自己的亮度寫在頂點色（不加即時光源）；車子進到船艙時太陽關掉、天空光換成室內燈色，出艙恢復（visWeatherFrame／visWeatherRestore 同一套存回）。不下雪。
   效能：甲板 70 台左右的車——玩家旁邊兩排用 [1.6.1-CAR] 的簡化幾何（約 4k 三角形／台）依材質合併、外側用街景車外形（約 0.6k）合併成一個網格；會動的只有 4 台車列＋最多 5 位誘導員。
   狀態全部放 L._st.fy（純資料，可存可還原：教練示範、從失誤前重練、重播都照舊）；畫面每幀由它推出來。
   不改原本函式，全部包一層：buildWorld／buildPad／openBrief／openMenu／startRun／finish／show／runFrame／n5Frame／n5StatBuild／coachPolicy／updateCamera／visWeatherFrame／visWeatherRestore／
     visShadowFrame／visGroundFill／visFrame／gProgInfo／gameRepObjs／iapRows／pause／updateHud。測試掛勾 window.__dojo.fy17。 ===== */
const FY_EN={};const FYT=(zh,en)=>{FY_EN[zh]=en;return zh;};
const fyT=s=>typeof i18nT==='function'?i18nT(s):s;
const fyF=(s,a)=>{let r=fyT(s);(a||[]).forEach((v,i)=>{r=r.split('{'+i+'}').join(String(v));});return r;};
const fyZ=(s,a)=>{let r=s;(a||[]).forEach((v,i)=>{r=r.split('{'+i+'}').join(String(v));});return r;};   // 只代入、不翻譯（交給 coach 的英文層）
const fyE=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const FY={building:false,line:'hok',desk:null,ov:'',err:0,store:{line:'hok',best:{},ach:0},cine:0,cineOn:false,dim:0,lastHit:null,off:{}};
function fyLog(e,w){if(FY.err++<8){console.warn('[1.7-FERRY]',w,e);try{__elog(e,'fy17 '+w);}catch(_){}}}
try{const o=JSON.parse(localStorage.getItem('snowdojo.ferry17')||'{}');if(o&&typeof o==='object'){if(o.line==='kyu')FY.store.line='kyu';if(o.best&&typeof o.best==='object')for(const k of['hok','kyu'])if('ABC'.includes(o.best[k]||'?'))FY.store.best[k]=o.best[k];FY.store.ach=o.ach?1:0;}}catch(e){}
FY.line=FY.store.line;
function fySave(){try{localStorage.setItem('snowdojo.ferry17',JSON.stringify(FY.store));}catch(e){}}
/* ---------- 航線 ---------- */
const FY_CO={jp:'ほしなぎフェリー',en:'HOSHINAGI FERRY'};
const FY_LINES={
 hok:{k:'hok',n:FYT('北海道線','Hokkaido line'),rt:FYT('本州 → 苫小牧（夜行）','Honshu → Tomakomai (overnight)'),ship:'ほしなぎ北斗',rom:'HOSHINAGI HOKUTO',port:'苫小牧港',portN:FYT('苫小牧港','Tomakomai Port'),lane:4,ld:0,L:-2.7,tod:'day',c:'#2c6db4',c2:'#1f3a68',c3:'#1d3354',t0:'19:00',t1:'11:00'},
 kyu:{k:'kyu',n:FYT('九州線','Kyushu line'),rt:FYT('大阪 → 別府（夜行）','Osaka → Beppu (overnight)'),ship:'ほしなぎ南風',rom:'HOSHINAGI MINAMIKAZE',port:'別府港',portN:FYT('別府港','Beppu Port'),lane:3,ld:3,L:2.7,tod:'dusk',c:'#c8562b',c2:'#5a2a1c',c3:'#3a2422',t0:'19:05',t1:'06:55'}};
const fyL=()=>FY_LINES[FY.line]||FY_LINES.hok;
/* ---------- 路線常數 ---------- */
const FYS={stop:64.3,b1:66,b1e:84,b2:116,b2e:149,rf:148,rj:166,door:182,stern:286,trans:288,rj2:304,rb:320,line:344,turn:350,turnE:364,fin:402,tot:430,G:.08,W:9.6,Z:104,H:4.9,HB:4.35,dw:3.6,dh:4.6};
const fySS=(a,b,x)=>{const t=x<=a?0:x>=b?1:(x-a)/(b-a);return t*t*(3-2*t);};
const fyGrade=s=>FYS.G*(fySS(148,152,s)*(1-fySS(178,182,s))-fySS(286,290,s)*(1-fySS(316,320,s)));
// 車列、玩家在各段的橫向位置（待機車道 ld → 0 → 甲板車道 L → 0）
function fyLat(s){const A=fyL();if(s<120)return A.ld*(1-fySS(65,80,s));if(s<240)return A.L*fySS(186,199,s);return A.L*(1-fySS(264,281,s));}
const FY_SLOT=45,FY_GAP=.9;   // 前車車尾停在甲板 z＝45 m；目標車距 0.9 m（遊戲設定）
/* ---------- 關卡 ---------- */
const FY_KEY='ferry17';
const G17F=Object.assign(g19Common(),{key:FY_KEY,fy17:true,name:FYT('汽車渡輪','Car ferry'),tag:FYT('情境玩法 · 汽車渡輪','Situations · Car ferry'),cardN:'',tod:'day',g19v:15,
 short:FYT('照誘導員的手勢把車開上船：排隊、上跳板、停進擠滿車的甲板，睡一晚再開下船。','Follow the deck crew\'s hand signals to drive aboard: queue, climb the ramp, park on a packed car deck, sleep overnight, then drive off.'),
 segs:[{len:66},{len:18,r:-29.5},{len:32},{len:33,r:22.24},{len:201},{len:14,r:-14/GQ90},{len:66}],surf:()=>'dry',grade:fyGrade,startS:20,startD:0,finishS:9999,
 scene:FYT('開車上渡輪、下渡輪。在港口辦手續、排進指定的待機車道，前車動了、誘導員揮手才跟上。坡道上會叫停一次，再慢慢開進車輛甲板：看手勢左右移、慢下來、停在前車後面。拉好手煞車、熄火下車，船開一晚，隔天依序開下船。船公司和船名都是虛構的。',
  'Drive on and off a car ferry. Check in at the port, line up in your assigned lane, and move only when the car ahead moves and the crew waves you on. You are stopped once on the ramp, then ease onto the car deck: follow the signals left and right, slow down, and stop behind the car ahead. Set the parking brake, switch off, and the ship sails overnight; next morning you drive off in turn. The company and ship names are fictional.'),
 tips:[FYT('先看手勢，再動車：誘導員卡片會寫日文和意思。','Watch the signal first, then move: the crew card shows the Japanese and what it means.'),
  FYT('甲板上油門只要輕輕點一下，車距嗶嗶聲越急就越近。','On the deck, just touch the throttle; the faster the beeping, the closer you are.'),
  FYT('坡道上起步：先踩住煞車，油門跟上再放。','Starting on the ramp: hold the brake, bring in the throttle, then release.'),
  FYT('實際搭船：出港前至少 1 小時到港（各公司不同，有的要 90 分鐘以上）；同行的人多半從旅客入口另外上船；租車能不能上渡輪，先問租車公司。','In real life: arrive at least 1 hour before departure (it varies; some companies ask for 90 minutes or more); passengers usually board on foot separately; ask the rental company first whether the car may go on a ferry.')],
 goal:FYT('照手勢停進甲板，再開下船。手勢都照做、停車誤差 0.5 公尺以內、沒有擦到車、甲板不超過時速 10 是 A；1～2 個問題 B；碰到誘導員就失敗。','Follow the signals onto the deck and drive off again. A = every signal followed, parked within 0.5 m, nothing touched, and never over 10 km/h on deck. 1–2 problems = B. Touching a crew member is a fail.'),
 tick(lv,st,c,dt){return fyTick(lv,st,c,dt);},evaluate(st){return fyEval(this,st);}});
G17F.lede=G17F.short;
// 結果頁「想拿 A：」只取目標的後半句 → 另外登記英文
FYT('手勢都照做、停車誤差 0.5 公尺以內、沒有擦到車、甲板不超過時速 10 是 A；1～2 個問題 B；碰到誘導員就失敗。','every signal followed, parked within 0.5 m, nothing touched, and never over 10 km/h on deck. 1–2 problems = B. Touching a crew member is a fail.');
FYT('手勢都照做、停車誤差 0.5 公尺以內、沒有擦到車、甲板不超過時速 10 是 A；1～2 個問題 B','every signal followed, parked within 0.5 m, nothing touched, never over 10 km/h on deck. 1–2 problems = B');
// 建世界的時候當成 pad（其他段落都不會加街景、雪牆、電線桿…），開車時不是
Object.defineProperty(G17F,'pad',{enumerable:true,configurable:true,get(){return FY.building;},set(){}});
G17F.gameWall=()=>false;
function fyApplyLine(k){FY.line=FY_LINES[k]?k:'hok';FY.store.line=FY.line;fySave();const A=fyL();G17F.tod=A.tod;G17F.startD=A.ld;}
fyApplyLine(FY.line);
queueMicrotask(()=>{try{
 if(typeof fkRegLevel==='function')fkRegLevel(G17F,5);   // [1.7-FORK] 有「情境玩法」分組就放那裡；沒有就跟租車還車一樣放基礎
 else{if(!LEVELS.some(l=>l.key===FY_KEY))LEVELS.push(G17F);G19_GROUP[FY_KEY]='basic';for(const O of[G19_ORDER,typeof GGROUP_ORDER!=='undefined'?GGROUP_ORDER:null])if(O&&O.basic&&!O.basic.includes(FY_KEY))O.basic.push(FY_KEY);}
}catch(e){fyLog(e,'push');}});
try{USE[FY_KEY]=['油門','煞車','方向盤'];GTOPIC[FY_KEY]=FYT('渡輪','Ferry');}catch(e){}
/* ---------- 手勢 ---------- */
const FY_G={
 come:{jp:'オーライ',zh:FYT('往前開','Come forward'),c:'g'},right:{jp:'右へ',zh:FYT('往右靠','Move right'),c:'y'},left:{jp:'左へ',zh:FYT('往左靠','Move left'),c:'y'},
 slow:{jp:'ゆっくり',zh:FYT('慢慢來','Slow down'),c:'y'},stop:{jp:'ストップ！',zh:FYT('雙手交叉＋長哨：停','Arms crossed + long whistle: stop'),c:'r'},ok:{jp:'OK！',zh:FYT('停得很好','Nicely parked'),c:'g'}};
/* ---------- 文字 ---------- */
const FY_UI={
 newMode:FYT('新玩法・汽車渡輪','New mode · Car ferry'),flow:FYT('開車上船、下船','Drive on, drive off'),fict:FYT('（虛構）','(fictional)'),hero:FYT('船艏開口・待機車道（遊戲畫面）','Bow door and waiting lanes (in-game)'),
 shipN:FYT('船名：','Ship: '),
 steps:[[FYT('乘船手續（乗船手続き）','Check-in (乗船手続き)'),FYT('出示預約、確認車長（有的公司會要看車檢證）','Show your booking and confirm the car length (some companies ask for the vehicle papers)')],[FYT('排隊','Line up'),FYT('開到指定的待機車道，熄火等','Drive to your lane and wait with the engine off')],
  [FYT('上船','Board'),FYT('照手勢，慢慢開上坡道與跳板','Follow the signals up the ramp')],[FYT('停好','Park'),FYT('熄火、手煞車、P 檔，再收後照鏡','Engine off, parking brake, P, then fold the mirrors')],
  [FYT('航行','Sail'),FYT('快轉，可以跳過','Fast-forward; can be skipped')],[FYT('下船','Drive off'),FYT('照順序開下船，出港先靠左','In turn; keep left as you leave the port')]],
 real:FYT('真實提醒','In real life'),realT:FYT('同行的人多半從旅客入口另外上船；租車要不要、能不能上渡輪，出發前先問租車公司。','Passengers usually board separately on foot. If it\'s a rental car, ask the company before you go whether it may travel by ferry.'),
 sigs:FYT('誘導員手勢','Crew signals'),sigT:FYT('看手勢開；聽到長哨＝馬上停','Drive by the signals; a long whistle means stop now'),
 go:FYT('到港口（辦乘船手續）','Go to the port (check in)'),quick:FYT('跳過手續，直接排隊','Skip check-in and line up'),
 deskT:FYT('乘船手續','Check-in'),of:FYT('第 {0}／3 步','Step {0} of 3'),next:FYT('下一步','Next'),toLane:FYT('開到待機車道','Drive to the waiting lane'),back:FYT('回簡介','Back'),ok:FYT('答對','Correct'),bad:FYT('不對','Not quite'),
 slip:FYT('乘船券','Boarding slip'),slipLane:FYT('待機車道','Waiting lane'),slipLen:FYT('車長','Car length'),slipM:FYT('{0} m','{0} m'),slipN:FYT('{0} 號','No. {0}'),
 crew:FYT('誘導員','Crew'),ahead:FYT('前車','Car ahead'),near:FYT('太近','Too close'),good:FYT('剛好！','Just right!'),
 pkT:FYT('停好了！下車前全部做完','Parked! Do all of these before you leave'),pkS:FYT('船會搖：先熄火、拉手煞車、打 P 檔（不分先後），再收後照鏡、下車','The ship will roll: engine off, parking brake and P first (any order), then fold the mirrors and get out'),
 pk:{p:FYT('P 檔','Shift to P'),hb:FYT('拉手煞車','Set the parking brake'),en:FYT('熄火','Engine off'),mi:FYT('收後照鏡','Fold the mirrors'),ba:FYT('帶貴重物品下車','Take your valuables and get out')},
 pkX:{p:FYT('還沒打到 P 檔','Not in P yet'),hb:FYT('手煞車還沒拉：船搖起來車子會滑動','Parking brake first: the car can slide when the ship rolls'),en:FYT('還沒熄火：甲板是室內，引擎不要開著','The engine is still on: the deck is enclosed, so switch it off'),mi:FYT('旁邊的車很近，先收後照鏡','The next car is close: fold the mirrors first')},
 pkDone:FYT('都固定好了，去客艙吧','All secured. Off to the cabins'),
 chock:FYT('工作人員放好輪擋了','The crew has set the wheel chocks'),
 sail:FYT('航行中','Sailing'),skip:FYT('跳過','Skip'),sailT:FYT('{0} → {1}','{0} → {1}'),sailJp:'航海中は、車両甲板への立ち入りはできません。',sailZh:FYT('航行中不能進入車輛甲板。','The car deck is off limits while sailing.'),
 wkT:FYT('快到了！回到車上','Almost there! Back to your car'),wkJp:'まもなく{0}に到着します。お車でご乗船のお客様は、車両甲板へお越しください。',wkZh:FYT('即將抵達{0}。開車的旅客請到車輛甲板。','We will arrive at {0} shortly. Drivers, please go to the car deck.'),
 wkS:FYT('輪擋已經收走。前車動了、誘導員揮手再走','The chocks are gone. Move only when the car ahead has moved and the crew waves'),wkGo:FYT('發動引擎、放開手煞車','Start the engine and release the brake'),
 again:FYT('再上一次','Sail again'),sw:FYT('換{0}','Try the {0}'),each:FYT('每一步','Step by step'),stamps:FYT('船章','Ship stamps'),stampT:FYT('收集兩條航線的船章 → 成就「海上自駕」','Collect both stamps → achievement "Driving by Sea"'),ach:FYT('成就解鎖：「海上自駕」！兩條航線都搭過了','Achievement unlocked: "Driving by Sea"! You have sailed both lines'),stp:FYT('船','SHIP')};
const FY_DESK=[
 {jp:'ご予約の確認と、お車の車検証をお願いします。',gl:FYT('請給我預約資料和車檢證。','May I see your booking and the vehicle inspection certificate (車検証)?'),q:FYT('要拿出什麼？','What do you hand over?'),o:[FYT('預約資料＋車上的車檢證','The booking and the 車検証 from the car'),FYT('只要駕照就好','Just my driving licence'),FYT('行李條','A luggage tag')],a:0,
  x:FYT('車檢證（車検証）放在車上，多半在副駕駛座前的置物箱；有的公司會要看。','The 車検証 is kept in the car, usually in the glove box; some companies ask to see it.')},
 {jp:'お車の長さを確認します。',gl:FYT('確認一下車子的長度。','Let me check the length of your car.'),q:FYT('你的車長 {0} m。票要選哪一種？','Your car is {0} m long. Which fare?'),len:true,x:FYT('汽車的票價看車長分級，買票前先查好車子的長度。','Car fares go by length, so look up your car\'s length before you book.')},
 {jp:'同乗の方は、旅客入口からご乗船ください。',gl:FYT('同行的人請從旅客入口上船。','Passengers, please board through the passenger entrance.'),q:FYT('朋友坐在副駕駛座。怎麼上船？','Your friend is in the passenger seat. How do you board?'),o:[FYT('我開車上船，朋友下車走旅客入口','I drive aboard; my friend gets out and walks through the passenger entrance'),FYT('一起坐車上去比較快','We both stay in the car, it\'s faster'),FYT('朋友開，我走路','My friend drives and I walk')],a:0,
  x:FYT('多半只有駕駛開車上船，同行的人另外從旅客入口上船；當天照工作人員的說明。','Usually only the driver takes the car aboard and passengers board separately; follow the staff on the day.')}];
const FY_LEN=[FYT('4 m 未滿','Under 4 m'),FYT('5 m 未滿','Under 5 m'),FYT('6 m 未滿','Under 6 m')];
const FY_SAY={
 q0:FYT('開到 {0} 號待機車道，停在前車後面','Drive to lane {0} and stop behind the car ahead'),q1:FYT('停好了。熄火，等上船','Good. Engine off, wait for boarding'),q2:FYT('上船開始！前車動了、誘導員揮手再走','Boarding! Wait until the car ahead moves and the crew waves'),q3:FYT('換你了，跟上去','Your turn. Follow on'),
 early:FYT('還沒輪到你：前車動了、誘導員揮手才走','Not yet: move only after the car ahead moves and the crew waves'),far:FYT('離前車太遠，再往前一點','Too far back. Close up a little'),
 road:FYT('跟著柵欄開，前面右轉再左轉，對準船艏','Follow the fences: right, then left, and line up with the bow door'),
 ramp:FYT('坡道：慢慢上，看誘導員','Ramp ahead: go slowly and watch the crew'),rStop:FYT('ストップ！停在坡上，踩住煞車','Stop! Hold the brake on the slope'),rHold:FYT('踩住煞車，不要往後滑','Hold the brake, don\'t roll back'),rGo:FYT('可以走了：油門跟上再放煞車','Go: bring in the throttle, then release the brake'),rMiss:FYT('剛剛是「ストップ」：看到雙手交叉要馬上停','That was "stop": arms crossed means stop right away'),
 rNice:FYT('坡道起步很穩！','Smooth hill start!'),
 deckR:FYT('進甲板了：往右靠到旁邊的車道','On the deck: move right to the next lane'),deckL:FYT('進甲板了：往左靠到旁邊的車道','On the deck: move left to the next lane'),deckGo:FYT('對準了，直直往前','Lined up. Straight ahead'),deckSlow:FYT('慢下來，準備停','Slow down, get ready to stop'),
 fast:FYT('甲板上慢一點：旁邊的車只隔一點點','Slower on the deck: the next car is very close'),more:FYT('再往前一點點','A little further'),close:FYT('太近了，停！','Too close, stop!'),
 perfect:FYT('完美！差 {0} 公分','Perfect! {0} cm off'),fine:FYT('停好了，差 {0} 公分','Parked, {0} cm off'),side:FYT('剛剛是「{0}」：要先往旁邊靠，再往前','That was {0}: move over to the side first, then go forward'),nice:FYT('反應 {0} 秒','Reacted in {0} s'),
 off0:FYT('等前車開走、誘導員揮手','Wait for the car ahead to leave and the crew to wave'),offC:FYT('往中間靠，對準出口','Move to the middle and line up with the exit'),down:FYT('下坡道：慢慢下','Down the ramp, slowly'),out:FYT('到了！前面「止まれ」：停止線前完全停住，再右轉','You\'re here! 止まれ ahead: stop completely at the line, then turn right'),
 left:FYT('出港第一個路口：右轉後開在左邊車道','First junction out of the port: after turning right, keep to the left lane'),lineV:FYT('「止まれ」沒有完全停住','You didn\'t stop completely at 止まれ'),leftOk:FYT('靠左行駛，很好！','Keeping left. Well done!'),
 bumpCar:FYT('擦到旁邊的車了！','You touched another car!'),bumpWall:FYT('擦到了！慢一點','You scraped something! Slow down')};
const FY_FAIL={crew:FYT('碰到誘導員了','You touched a crew member'),crewL:[FYT('誘導員就站在車子前面和旁邊：看不到他，或看不懂手勢，就先停車。','The crew stand right in front of and beside your car. If you can\'t see them or don\'t understand the signal, stop first.'),FYT('甲板上速度放到走路那麼慢，才停得下來。','On the deck, go at walking pace so you can always stop.')],
 bumpC:FYT('擦到旁邊的車','Brushed the car next to you'),bumpW:FYT('擦到牆或設備','Brushed a wall or fixture'),hard:FYT('撞上了','You crashed'),hardL:[FYT('撞得很大力，車子不能上船了。','That was a hard hit. The car can\'t go aboard.'),FYT('港口和甲板上都慢慢開，看誘導員的手勢。','Drive slowly in the port and on the deck, and watch the crew.')]};
const FY_RES={
 t:{A:FYT('上船・下船成功！','On and off the ship, perfect!'),B:FYT('順利下船，還差一點','Made it, almost perfect'),C:FYT('下船了，再練一次會更順','You made it. One more try will be smoother')},arr:FYT('{0}到了','Arrived at {0}'),
 s:[FYT('停車誤差','Parking error'),FYT('手勢反應','Reaction'),FYT('甲板最高','Top speed on deck'),FYT('擦撞','Bumps')],sec:FYT('{0} 秒','{0} s'),m:FYT('{0} m','{0} m'),n:FYT('{0} 次','{0}'),
 st:[FYT('乘船手續','Check-in'),FYT('排隊跟車','Queue and follow'),FYT('坡道起步','Hill start'),FYT('照手勢停車','Park by the signals'),FYT('停好之後','After parking'),FYT('下船','Drive off'),FYT('出港第一個路口','First junction'),FYT('左右靠的手勢','Left / right signals')],
 deskOk:FYT('預約、車檢證、車長都準備好了','Booking, papers and car length ready'),deskSkip:FYT('這次跳過手續','Check-in skipped this time'),deskBad:FYT('答錯 {0} 題','{0} wrong'),
 qOk:FYT('前車動了才跟上','Moved only after the car ahead'),qBad:FYT('太早起步 {0} 次','Moved too early {0} time(s)'),rOk:FYT('停在坡上再起步，後滑 {0} 公分','Stopped on the slope; rolled back {0} cm'),rBad:FYT('坡道上沒有照手勢停下','Didn\'t stop on the ramp when signalled'),
 gOk:FYT('{0} 次手勢都照做，差 {1} 公分','{0} signals followed, {1} cm off'),gBad:FYT('差 {0} 公分','{0} cm off'),gFast:FYT('甲板最高時速 {0}（目標 10 以下）','Reached {0} km/h on deck (target: under 10)'),
 sOk:FYT('「右へ／左へ」都跟著靠，停好時偏 {0} 公分','Moved over at every 右へ / 左へ (right / left); {0} cm off centre when parked'),sBad:FYT('「右へ／左へ」有 {0} 次沒跟著靠過去','Didn\'t move over at 右へ / 左へ (right / left) {0} time(s)'),sOff:FYT('停好時偏了 {0} 公分（目標 45 以內）','{0} cm off centre when parked (target: within 45)'),
 pOk:FYT('熄火、手煞車、P 檔都做好，才收後照鏡、下車','Engine off, parking brake and P all done before the mirrors and getting out'),pBad:FYT('車子還沒固定好就要收後照鏡或下車 {0} 次','Tried to fold the mirrors or get out before the car was secured {0} time(s)'),dOk:FYT('等前車動了才起步','Waited for the car ahead'),
 jOk:FYT('先停住，再靠左行駛','Stopped, then kept left'),jStop:FYT('「止まれ」沒有完全停住','Didn\'t stop completely at 止まれ'),jLeft:FYT('右轉後跑到右邊車道','Drifted to the right side after turning'),
 lA:FYT('誘導員一定很喜歡你：手勢看得懂、停得準。','The crew must love you: you read every signal and parked right on the mark.'),
 lSide:FYT('誘導員比「右へ／左へ」：先慢慢往那邊靠，車身正了再往前。','When the crew signals 右へ / 左へ (right / left): ease over to that side first, straighten up, then go forward.'),
 lReal:FYT('實際搭船時也一樣：確實拉好手煞車，照當天工作人員的指示。','It\'s the same on a real ferry: set the parking brake firmly and follow the staff on the day.'),
 lBump:FYT('擦到車 {0} 次：真的發生時，馬上告訴工作人員和對方車主，也要聯絡租車公司。','{0} bump(s): if it really happens, tell the crew and the other owner at once, and call your rental company.'),
 lErr:FYT('停車誤差 {0} 公尺：看到「ゆっくり」就先收油，「ストップ」再輕踩煞車。','{0} m off: lift off the throttle at ゆっくり (slow), then brake gently at ストップ (stop).')};
const FY_JP={board:'ただいまより、お車の乗船を開始します。係員の誘導に従って、ゆっくりお進みください。',brake:'サイドブレーキを、確実にお引きください。',off:'前のお車に続いて、ゆっくりお進みください。'};
