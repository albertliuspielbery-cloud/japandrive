/* ===== [1.7-RENT] 新玩法 2「租車到還車」全流程（完整版）
   設計：使用者 2026-12-22 核准（/home/claude/out17/des/設計_租車還車.md）＋使用者補充的取車檢查點：車頂、兩側後視鏡（鏡殼、鏡面）、尾門下緣、
   防刮板（門檻踏板、後保險桿上緣）、四角保險桿、輪框、擋風玻璃小裂痕、車門邊緣、側裙。車頂、尾門下緣、防刮板、側裙是容易漏看的「陷阱點」（加分）；
   環繞相機可以抬高看車頂、蹲低看尾門下緣與側裙。
   流程：簡介頁（5 步時間軸、預約內容、スタンプカード）→ ①櫃台（證件、ETC 卡、補償方案）→ ②取車檢查（3D 繞車、點舊傷＝拍照、限時加分、提示 −10 秒、泥巴／反光不扣分）
     → ③車內確認（油量、ETC 卡、座椅、後照鏡；方向燈在右，點左邊那根會開雨刷＝彩蛋）→ ④開一段（出營業所人行道前先停、斑馬線、紅綠燈、左轉）＋左側自助加油站（開 [1.6-SVC] 自助加油畫面）
     → ⑤開進營業所亮起的還車位 → 下車前（拔 ETC 卡）→ 店員照車況確認表檢查（新傷讀 [1.6.1-CRASH] 車損四區；沒有那段時用本段自己的四區累計＋[1.3-DMG] 刮痕數）
     → 模擬結算（虛擬金額：NOC、免責額、補油、延長費）→ 全部做到蓋「完美還車」章，集滿 5 個拿證書。也可以「只練還車」（不蓋章）。
   完整版：關卡 key 'rent17' 不在 IAP_FREE → 關卡列表鎖頭、點了開解鎖頁（原本的 iapLvLocked 就會處理）；對照表多一列「租車到還車」（「暖身與基礎必練」那列不算它）；網頁版、測試頁全開。
   租車公司「道場レンタカー」、加油站「かぜみち石油」（沿用 [1.6-SVC]）都是虛構名稱與配色；金額是遊戲設定，畫面標「虛擬金額」。
   舊傷是本段自己的貼花（掛在玩家車的網格上，純畫面、不碰撞），用射線找車殼表面，所以每台車都貼得到；不改 [1.3-DMG]／[1.6.1-CRASH] 的資料，只讀。
   場景裡新加的實體（營業所、加油站的油槍島與柱子、停著的租車）都在車道外（|d|≥2.6），由 [1.2-N5] 自動掃成碰撞盒＝看得到就撞得到。
   不改原本函式，全部包一層：openBrief／startRun／runFrame／updateCamera／g19Build／gameLotBuild／gameRulesCompile／g19Coach／gProgInfo／finish／show／openMenu／
   impactFx／rebuildPlayerCar／iapRows／svcClose／svcResult。 ===== */
const R17_EN={};const R17T=(zh,en)=>{R17_EN[zh]=en;return zh;};
const r17t=s=>{if(I18N.on&&Object.prototype.hasOwnProperty.call(R17_EN,s))return R17_EN[s];return typeof i18nT==='function'?i18nT(s):s;};   // 自己的譯文優先（同一個中文字串別處可能翻得不一樣）
const r17F=(s,a)=>{let r=r17t(s);(a||[]).forEach((v,i)=>{r=r.split('{'+i+'}').join(String(v));});return r;};
const r17E=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const r17Yen=n=>'¥'+Math.round(n).toLocaleString('en-US');
function r17Log(e,w){if((R17.err=(R17.err||0)+1)<8){try{__elog(e,'r17 '+w);}catch(_){}}}
/* ---------- 數字（遊戲設定） ---------- */
const R17_ST={s0:560,s1:596,ps:578,pd:5.2};   // 加油站（左側）：範圍、油槍旁停車框中心
const R17_SW={s0:10.2,s1:12.6,s:11.4};        // 營業所出口的人行道：車頭要先停在 s0 之前
const R17_T0=16*60+20,R17_DUE=17*60,R17_K=7,R17_FUELMIN=6;   // 遊戲時間：16:20 出發、17:00 前還；1 秒＝7 秒；加油算 6 分鐘（教練約 16:46 到，慢慢開也來得及）
const R17_YEN={noc:20000,ded:50000,fuelL:14,fuelShop:220,fuelSelf:175,late:1650,planFull:1650,planCdw:1100};
const R17_TLIM=90;                             // 繞車檢查的時間（秒）：時間內找齊有加分，時間到也可以繼續找
/* ---------- 關卡 ---------- */
const G17R=Object.assign(g19Common(),{key:'rent17',name:R17T('租車到還車','Car rental: pick-up to return'),tag:R17T('基礎 · 租車還車','Basics · Car rental'),cardN:'',town:true,tod:'day',g19v:34,rulesKeepLeft:true,rulesFirstS:34,
 rulesFirstSay:R17T('右轉出營業所後：開在中央線「左邊」的車道','After turning right out of the rental office, drive on the LEFT side of the center line'),
 short:R17T('櫃台選補償方案、繞車找舊傷拍照（車頂、後視鏡、尾門下緣、防刮板…）、車內確認、開一段加滿油，再還車結算（虛擬金額）。','Choose your cover at the counter, walk around the car and photograph old damage (roof, mirrors, tailgate edge, scuff plates…), check the cabin, drive a stretch, fill up and return the car for a mock bill.'),
 segs:[{len:14},{len:14,r:-14/GQ90},{len:280},{len:9,r:9/GQ90},{len:700}],surf:()=>'dry',startS:4,startD:0,finishS:9999,g19lot:[820,900],slot:{s:852,d:4.3},
 rules:[{k:'exit',s:14},{k:'limit',s:36,v:40},{k:'xwalk',s:140},{k:'signal',s:250},{k:'lturn',s:308},{k:'limit',s:330,v:40}],
 zones:[{s:0,name:R17T('出營業所','Leaving the rental office'),say:R17T('出營業所：車頭到人行道前先停，看左右有沒有行人和腳踏車','Leaving the office: stop before the sidewalk and look both ways for people and bikes')},
  {s:34,name:R17T('市區道路','City streets'),say:R17T('開在中央線左邊，速限 40','Stay left of the center line; the limit is 40')},
  {s:470,name:R17T('加油站','Gas station'),say:R17T('前方左側是加油站：還車前要加滿。慢慢開進去，停在亮起的油槍旁','Gas station ahead on the left: fill up before returning the car. Pull in slowly and stop at the lit pump')},
  {s:740,name:R17T('還車','Return'),say:R17T('前方左側亮起的車位就是還車位：慢慢開進去停好','The lit space ahead on the left is the return bay: pull in slowly and stop')}],
 scene:R17T('第一次在日本租車：在「道場レンタカー」（虛構）櫃台辦手續，和店員一起繞車找出原本就有的舊傷、拍照記在車況確認表上，確認油量、ETC 卡、座椅和後照鏡。出營業所過人行道前先停，開過斑馬線、紅綠燈和左轉路口，在左側的自助加油站加滿，最後開進營業所亮起的還車位。店員會照車況確認表檢查，沒記錄的舊傷可能被當成你撞的。白天、乾燥路面、夏季胎。金額都是遊戲內模擬。',
  'Your first car rental in Japan: check in at the counter of Dojo Rent-a-Car (fictional), walk around the car with the clerk to find and photograph the damage that is already there, then check the fuel, ETC card, seat and mirror. Stop before the sidewalk as you leave, drive through a crosswalk, a traffic light and a left turn, fill up at the self-service station on the left, and pull into the lit return bay. The clerk checks the car against the condition sheet: any old damage you did not record may be treated as yours. Daytime, dry roads, summer tires. All amounts are simulated.'),
 tips:[R17T('繞車：車頂、尾門下緣、防刮板、側裙最容易漏看——抬高、蹲低都看一下。','Walk-around: the roof, tailgate edge, scuff plates and side skirts are the easiest to miss — look from high and low.'),
  R17T('出營業所：車頭到人行道前先停，看左右的行人和腳踏車。','Leaving the office: stop before the sidewalk and check for people and bikes.'),
  R17T('還車前加滿（満タン），收據留著。','Fill up (満タン) before returning, and keep the receipt.'),
  R17T('日本右駕車：方向燈在右邊，左邊那根是雨刷。','Right-hand-drive cars in Japan: the turn signal is on the right; the left stalk is the wipers.')],
 goal:R17T('舊傷全部拍到、沒有新傷、加滿油、準時還車、違規 0 次是 A（蓋「完美還車」章，集滿 5 個拿證書）；1～2 個問題 B；撞到人車就失敗。','A = every old mark photographed, no new damage, full tank, on time and 0 violations (you get a "Perfect return" stamp; collect 5 for a certificate). 1–2 problems = B. Hitting a person or car is a fail.'),
 r17:true});
G17R.lede=G17R.short;
queueMicrotask(()=>{try{if(!LEVELS.some(l=>l.key==='rent17'))LEVELS.push(G17R);}catch(e){r17Log(e,'push');}});
try{G19_GROUP.rent17='basic';for(const O of[G19_ORDER,typeof GGROUP_ORDER!=='undefined'?GGROUP_ORDER:null]){if(O&&O.basic&&!O.basic.includes('rent17'))O.basic.push('rent17');}}catch(e){r17Log(e,'group');}
try{USE.rent17=['油門','煞車','方向盤'];GTOPIC.rent17=R17T('租車還車','Car rental');}catch(e){}
try{Object.assign(G19_EXPL,{r17exit:R17T('出停車場、營業所、店家時，車子要越過人行道前一定要先停（一時停止），看左右的行人和腳踏車。','When leaving a car park, office or shop, always stop before crossing the sidewalk and check for people and bikes.'),
 r17lot:R17T('還車：開進店員指定（亮起）的車位停好，熄火再下車。','Returning: pull into the bay the staff point to (the lit one), stop and turn off the engine before getting out.')});}catch(e){}
/* ---------- 介面文字 ---------- */
const R17_UI={row:R17T('租車到還車','Car rental: pick-up to return'),brand:'道場レンタカー',brandEn:'DOJO RENT-A-CAR',fict:R17T('（虛構）','(fictional)'),office:R17T('空港營業所','Airport office'),
 steps:[R17T('櫃台','Counter'),R17T('取車檢查','Walk-around'),R17T('車內確認','Cabin check'),R17T('開一段＋加滿油','Drive + fill up'),R17T('還車','Return')],
 stepSub:[R17T('證件、ETC 卡、補償方案（點選 3 題）','License, ETC card, cover (3 taps)'),R17T('繞車一圈找舊傷、拍照記錄','Walk around and photograph old damage'),R17T('油量、ETC 卡、座椅、後照鏡','Fuel, ETC card, seat, mirror'),
  R17T('自助加油（沿用自助加油的畫面）','Self-service fuel (same screens as the practice)'),R17T('店員檢查、模擬結算','Staff check, mock bill')],
 newMode:R17T('新玩法・租車到還車','New mode · Car rental'),flow:R17T('取車 → 開一段 → 還車','Pick up → drive → return'),
 resv:R17T('預約內容','Booking'),resvTxt:R17T('1 天・ETC 卡租借・還車 17:00（遊戲時間）','1 day · ETC card · return by 17:00 (game time)'),resvCar:R17T('車款：{0}','Car: {0}'),
 perfect:R17T('全部做好＝蓋「完美還車」章，集滿 5 個拿證書','Do it all right = a "Perfect return" stamp; collect 5 for a certificate'),
 go:R17T('出發去櫃台','Go to the counter'),retOnly:R17T('只練還車','Return only'),pickOnly:R17T('只練取車','Pick-up only'),pickT:R17T('取車檢查結果','Walk-around result'),pickAll:R17T('舊傷全部拍到了，可以安心出發','You recorded every old mark — safe to drive off'),pickMiss:R17T('沒拍到（還車時可能被當成你撞的）：','Not recorded (it may be treated as yours):'),fromDesk:R17T('從櫃台開始','Start from the counter'),again2:R17T('再練一次','Practice again'),viewN:R17T('部位看過 {0}／{1}','{0} of {1} parts checked'),retNote:R17T('只練還車：舊傷由店員幫你記好了，直接開車；不蓋章。','Return only: the clerk has recorded the old damage for you and you drive straight off. No stamp.'),
 stampCard:'スタンプカード',stampN:R17T('已集 {0}／5','{0} of 5 collected'),stNew:R17T('這次蓋到第 {0} 個章！','Stamp no. {0} earned this time!'),stNo:R17T('這次沒有蓋章，差：{0}','No stamp this time. Still needed: {0}'),stOld:R17T('（前面 {0} 個是之前得到的）','(the {0} above were earned earlier)'),lkOld:R17T('{0} 處舊傷沒拍到','photos of {0} more old mark(s)'),lkNew:R17T('有新的損傷','no new damage'),lkFuel:R17T('沒加滿油','a full tank'),lkLate:R17T('還車逾時','an on-time return'),lkViol:R17T('違規 {0} 次','no violations (you had {0})'),lkEtc:R17T('ETC 卡忘了拔','the ETC card taken out'),certBtn:R17T('看證書','View certificate'),
 close:R17T('關閉','Close'),back:R17T('回簡介','Back'),next:R17T('下一題','Next'),toCar:R17T('去停車場取車','Go and get the car'),
 stepOf:R17T('第 {0}/5 步・{1}','Step {0} of 5 · {1}'),ok:R17T('答對','Correct'),bad:R17T('不對','Not quite'),
 walkT:R17T('取車檢查：找出舊傷','Find the old damage'),shot:R17T('已拍照','photos'),drag:R17T('拖曳旋轉・兩指放大・點傷痕拍照','Drag to turn · pinch to zoom · tap damage to photograph'),
 vF:R17T('前','Front'),vL:R17T('左側','Left'),vB:R17T('後','Rear'),vR:R17T('右側','Right'),vHi:R17T('抬高','Higher'),vLo:R17T('蹲低','Lower'),
 sheet:R17T('車況確認表（取車時）','Condition sheet (at pick-up)'),left:R17T('還差 {0} 處','{0} left'),allFound:R17T('全部找到了！','All found!'),
 hint:R17T('提示 −10 秒','Hint −10 s'),done:R17T('檢查完了 → 車內確認','Done → cabin check'),score:R17T('分數 {0}','Score {0}'),
 sureT:R17T('還有沒找到的舊傷','Some old damage is still unrecorded'),sureP:R17T('沒記在車況確認表上的傷，還車時可能被當成你撞的。確定要出發？','Any damage not on the sheet may be treated as yours when you return the car. Leave anyway?'),
 keep:R17T('再找一下','Keep looking'),leave:R17T('就這樣出發','Leave now'),
 front:R17T('前','F'),ok2:R17T('這裡看起來沒問題','Looks fine here'),angle:R17T('好像有東西，但這個角度看不清楚：試試{0}','Something is there, but you can\'t see it from this angle: try {0}'),
 angHi:R17T('抬高一點','looking from higher up'),angLo:R17T('蹲低一點','crouching lower'),trap:R17T('陷阱點！最常漏看的地方','Trap spot! The one people usually miss'),combo:R17T('連續 ×{0}','Combo ×{0}'),
 timeUp:R17T('時間到！店員在等了——還可以繼續找，但沒有時間加分','Time\'s up! The clerk is waiting — you can keep looking, but there is no time bonus'),
 hintSay:R17T('提示：看看{0}','Hint: look at the {0}'),zoneN:[R17T('前面','front'),R17T('後面','rear'),R17T('左側','left side'),R17T('右側','right side'),R17T('車頂','roof')],
 inT:R17T('車內確認','Cabin check'),inSub:R17T('出發前 20 秒：每一項點一下','20 seconds before you leave: tap each item'),
 fuel:R17T('油量','Fuel'),fuelOk:R17T('満タン（F）✓','満タン (full) ✓'),fuelTap:R17T('點一下油錶確認','Tap the gauge to check'),
 etc:R17T('ETC 卡','ETC card'),etcTap:R17T('插入 ETC 卡','Insert the ETC card'),etcOk:R17T('已插入 ✓','Inserted ✓'),etcSay:'ETCカードが挿入されました',etcGl:R17T('（ETC 卡已插入）','(ETC card inserted)'),
 seat:R17T('座椅','Seat'),seatTap:R17T('拖到綠色區：腳踩得到煞車','Drag into the green zone: you can reach the brake'),seatOk:R17T('踩得到煞車 ✓','Brake within reach ✓'),
 mir:R17T('後照鏡','Mirror'),mirTap:R17T('拖動鏡面：看到整個後車窗','Drag the mirror until you see the whole rear window'),mirOk:R17T('看得到後車窗 ✓','Rear window in view ✓'),
 blink:R17T('打一下右轉方向燈','Flick the right turn signal'),blinkSub:R17T('方向盤旁邊有兩根撥桿','Two stalks beside the wheel'),stL:R17T('左撥桿','Left stalk'),stR:R17T('右撥桿','Right stalk'),
 wiper:R17T('唰——雨刷動了！日本右駕車的方向燈在右邊，這是大家都會犯的糗事','Swish — the wipers came on! In right-hand-drive Japanese cars the turn signal is on the right. Everyone does this'),
 blinkOk:R17T('喀噠喀噠——右轉方向燈 ✓','Tick-tock — right turn signal ✓'),egg:R17T('彩蛋：雨刷','Easter egg: wipers'),
 depart:R17T('出發','Drive off'),needAll:R17T('還有 {0} 項沒確認','{0} items left to check'),
 rtT:R17T('到了！下車前','You\'re here! Before getting out'),rtQ:R17T('車停好了，熄火。下車前？','Parked and engine off. Before you get out?'),
 rtA:R17T('拔出 ETC 卡、看一下車內有沒有忘記的東西','Take out the ETC card and check for anything left in the car'),rtB:R17T('直接下車交鑰匙','Just get out and hand over the key'),
 chk:'返却チェック',chkSub:R17T('店員照車況確認表檢查中','The clerk is checking against the condition sheet'),skip:R17T('跳過','Skip'),
 hmm:R17T('這道傷不在車況確認表上……','This mark isn\'t on the condition sheet…'),
 billT:R17T('追加費用（模擬）','Extra charges (simulated)'),virtual:R17T('※ 虛擬金額，不會真的扣款','※ Virtual amounts — nothing is actually charged'),
 thanks:'ご利用ありがとうございました',perfectT:R17T('完美還車！','Perfect return!'),okT:R17T('還車完成','Car returned'),
 stamp:R17T('完美\n還車','PERFECT\nRETURN'),noStampRet:R17T('只練還車不蓋章：從櫃台開始的完整流程才蓋「完美還車」章。','No stamp in return-only mode: only the full run from the counter earns the "Perfect return" stamp.'),
 noStampPr:R17T('從中途練習不蓋章。','No stamp when practising from part-way.'),
 whatT:R17T('沒做到會怎樣（模擬結算）','If you miss something (mock bill)'),
 whatP:R17T('新刮痕／凹痕：NOC（營業損失補償）2 萬円起；沒加免責補償還要付免責額。沒記錄的舊傷可能被當成你撞的。沒加滿：店家依換算補收油錢（比自己加貴）。逾時：延長費，會晚到先打電話。金額各公司不同。','New scratch or dent: NOC (loss-of-use charge) from ¥20,000, plus the deductible if you had no CDW. Unrecorded old damage may count as yours. Not full: the shop charges for fuel at a higher rate than the pump. Late: an extension fee — call ahead if you will be late. Amounts vary by company.'),
 again:R17T('再租一次','Rent again'),other:R17T('換一台車','Another car'),toLv:R17T('回關卡','Back to levels'),
 certT:R17T('完美還車證書','Perfect-return certificate'),certTitle:R17T('星光工作室 日本自駕道場 完美還車證明（非官方證照）','Starlight Studio Japan Drive Dojo · Perfect-return certificate (unofficial)'),
 certRow:R17T('完美還車 #{0}','Perfect return #{0}'),certNew:R17T('集滿 5 個章！可以看證書了','5 stamps collected! Your certificate is ready')};
const R17_STEPN=[R17T('櫃台','Counter'),R17T('取車檢查','Walk-around'),R17T('車內確認','Cabin check'),R17T('開一段＋加滿油','Drive + fill up'),R17T('還車','Return')];
R17T('{2}（限 {3}）{0}/5 {1}','{2} (by {3}) {0}/5 {1}');const R17_HN=[['加油','fuel'],['還車','return'],['開車','drive']],r17Hn=i=>R17_HN[i][I18N.on?1:0];   // 不登記成翻譯鍵：和時間軸的「加油／還車」是同一個中文，會互相蓋掉
/* 櫃台三題：q1、q2 有對錯（錯了說明、再選）；q3 補償方案沒有對錯，會影響結算 */
const R17_DESK=[
 {jp:'いらっしゃいませ。運転免許証を拝見します',gl:R17T('歡迎光臨。請出示駕照','Welcome. May I see your driving license?'),q:R17T('要給店員看哪些證件？','Which documents do you show?'),
  o:[R17T('護照＋台灣駕照正本＋日文譯本','Passport + Taiwanese license + Japanese translation'),R17T('護照＋台灣核發的國際駕照','Passport + Taiwan-issued international permit'),R17T('只帶台灣駕照正本就好','Just the Taiwanese license')],a:0,
  x:R17T('台灣駕照要附「日文譯本」（出國前向監理所站申請，或到日本向 JAF 申請），再加護照。','Your Taiwanese license needs a Japanese translation (from the motor vehicle office before you go, or from JAF in Japan), plus your passport.'),
  xo:{1:R17T('台灣核發的國際駕照在日本不能用：要帶台灣駕照正本＋日文譯本。','An international permit issued in Taiwan is not valid in Japan: bring your Taiwanese license plus a Japanese translation.'),2:R17T('只有駕照不行：要附日文譯本，也要帶護照。','The license alone is not enough: you need the Japanese translation and your passport.')}},
 {jp:'ETCカードはご利用になりますか？',gl:R17T('要租用 ETC 卡嗎？','Would you like an ETC card?'),q:R17T('這趟會走高速公路。','You will use expressways on this trip.'),
  o:[R17T('要：借一張，上車插好確認，還車時歸還','Yes: rent one, insert and check it in the car, return it with the car'),R17T('不用：ETC 車道會自動辨識車牌','No need: ETC lanes read the number plate'),R17T('不用：用台灣的 eTag 就好','No need: my Taiwanese eTag will work')],a:0,
  x:R17T('日本的 ETC 要插卡，柵欄才會打開；沒插卡走 ETC 車道很危險。還車時記得拔出來歸還。','Japanese ETC needs a card in the reader or the barrier won\'t open, which is dangerous in an ETC lane. Remember to take it out and return it.'),
  xo:{1:R17T('日本的 ETC 不認車牌：沒插卡柵欄不會開，倒車非常危險。','Japanese ETC doesn\'t read plates: without a card the barrier stays shut, and reversing out is very dangerous.'),2:R17T('台灣的 eTag 在日本不能用：日本 ETC 要插卡。','A Taiwanese eTag doesn\'t work in Japan: Japanese ETC uses a card.')}},
 {jp:'補償プランはいかがなさいますか？',gl:R17T('補償方案要加哪一種？','Which cover would you like?'),q:R17T('選一個（金額是遊戲設定，各公司不同）。','Pick one (game amounts; real prices vary by company).'),plan:true,
  o:[R17T('免責＋安心補償（免 NOC）＋1,650 円／天','CDW + loss-of-use cover (NOC waived) +¥1,650/day'),R17T('只加免責補償 ＋1,100 円／天','CDW only +¥1,100/day'),R17T('都不加','No cover')],
  px:[R17T('最安心：出了事故，免責額和 NOC（營業損失補償）都不用付（要報警並通知租車公司；輪胎、輪圈蓋、車內髒污通常不賠）。','Peace of mind: after an accident you pay neither the deductible nor the NOC (loss-of-use charge) — as long as you call the police and tell the rental company. Tires, wheel covers and a dirty interior are usually not covered.'),
   R17T('常見的選擇：免責額（例如 5 萬円）不用付，但 NOC 2 萬円起還是要自己付。','A common choice: no deductible (say ¥50,000), but you still pay the NOC from ¥20,000.'),
   R17T('省下補償費，但出了事要自己付免責額（例如 5 萬円）＋NOC。','You save the fee, but after any damage you pay the deductible (say ¥50,000) plus the NOC.')]}];
const R17_PLAN=['full','cdw','none'];
/* 舊傷的位置：id、名稱、種類、群組（同群組只挑一個）、區（0 前 1 後 2 左 3 右 4 頂）、陷阱、視角條件（hi 抬高、up 稍高往下看、lo 蹲低、low 稍低） */
const R17_SPOT=[
 {id:'bFL',n:R17T('左前保險桿角','front-left bumper corner'),g:'bFL',z:0,k:['scr','dent']},{id:'bFR',n:R17T('右前保險桿角','front-right bumper corner'),g:'bFR',z:0,k:['scr','dent']},
 {id:'bRL',n:R17T('左後保險桿角','rear-left bumper corner'),g:'bRL',z:1,k:['scr','dent']},{id:'bRR',n:R17T('右後保險桿角','rear-right bumper corner'),g:'bRR',z:1,k:['scr','dent']},
 {id:'mirL',n:R17T('左後視鏡鏡殼','left mirror housing'),g:'mL',z:2,k:['scr'],trap:1},{id:'mirLg',n:R17T('左後視鏡鏡面','left mirror glass'),g:'mL',z:2,k:['crack'],trap:1,need:'near'},
 {id:'mirR',n:R17T('右後視鏡鏡殼','right mirror housing'),g:'mR',z:3,k:['scr'],trap:1},{id:'mirRg',n:R17T('右後視鏡鏡面','right mirror glass'),g:'mR',z:3,k:['crack'],trap:1,need:'near'},
 {id:'whFL',n:R17T('左前輪框','front-left wheel rim'),g:'wL',z:2,k:['rash'],need:'low'},{id:'whRL',n:R17T('左後輪框','rear-left wheel rim'),g:'wL',z:2,k:['rash'],need:'low'},
 {id:'whFR',n:R17T('右前輪框','front-right wheel rim'),g:'wR',z:3,k:['rash'],need:'low'},{id:'whRR',n:R17T('右後輪框','rear-right wheel rim'),g:'wR',z:3,k:['rash'],need:'low'},
 {id:'wind',n:R17T('擋風玻璃','windshield'),g:'wind',z:0,k:['chip'],trap:1,need:'zoom'},
 {id:'doorL',n:R17T('左前門邊緣','left front door edge'),g:'dL',z:2,k:['ding'],need:'near'},{id:'doorR',n:R17T('右前門邊緣','right front door edge'),g:'dR',z:3,k:['ding'],need:'near'},
 {id:'roof',n:R17T('車頂','roof'),g:'roof',z:4,k:['dent','scr'],trap:1,need:'hi'},
 {id:'scufR',n:R17T('後保險桿上緣（防刮板）','rear bumper top (scuff plate)'),g:'tail2',z:1,k:['scuff'],trap:1,need:'gate'},
 {id:'tailLo',n:R17T('尾門下緣','tailgate lower edge'),g:'tail',z:1,k:['scr'],trap:1,need:'loGate'},
 {id:'sillL',n:R17T('左門檻踏板（防刮板）','left door sill (scuff plate)'),g:'slL',z:2,k:['scuff'],trap:1,need:'door'},{id:'sillR',n:R17T('右門檻踏板（防刮板）','right door sill (scuff plate)'),g:'slR',z:3,k:['scuff'],trap:1,need:'door'},
 {id:'skirtL',n:R17T('左側裙','left side skirt'),g:'skL',z:2,k:['scr'],trap:1,need:'lo'},{id:'skirtR',n:R17T('右側裙','right side skirt'),g:'skR',z:3,k:['scr'],trap:1,need:'lo'}];
/* 車款差異：車尾那片的叫法、沒有的部位、電動車（沒寫的＝有尾門的一般車） */
const R17_REAR={sed16:'trunk',cpe16:'trunk',rs15:'trunk',ryusei:'trunk',keitr:'drop',camper:'wall'},R17_NO={keitr:['skirtL','skirtR','scufR']},R17_EV={ev15:1,ryusei:1,hokushin:1};
const R17_RN={trunk:{lo:R17T('行李廂蓋下緣','trunk lid lower edge'),open:R17T('開行李廂蓋','Open trunk'),on:R17T('行李廂蓋打開（示意）：從上往下看防刮板','Trunk open (simplified): look down at the scuff plate')},
 drop:{lo:R17T('後擋板下緣','drop gate lower edge')},wall:{lo:R17T('後牆下緣','rear wall lower edge')}};
const R17_CN={keitr:{bRL:R17T('貨斗左後角','rear-left cargo bed corner'),bRR:R17T('貨斗右後角','rear-right cargo bed corner'),p2:R17T('貨斗後角','cargo bed rear corners')},camper:{scufR:R17T('後保險桿上緣','rear bumper top edge'),p10:'後保險桿上緣'}};
const R17_NONE=R17T('沒有此部位','not on this car');
function r17Type(){return(car&&car.userData&&car.userData.type)||settings.car;}
function r17Rear(){return R17_REAR[r17Type()]||'gate';}
function r17HasGate(){const k=r17Rear();return k==='gate'||k==='trunk';}
function r17Ev(){return !!R17_EV[r17Type()];}
function r17SN(sp){const c=R17_CN[r17Type()],n=R17_RN[r17Rear()];return(c&&c[sp.id])||(sp.id==='tailLo'&&n?n.lo:sp.n);}
function r17PT(P){const c=R17_CN[r17Type()],n=R17_RN[r17Rear()];return(c&&c['p'+P.n])||(P.n===9&&n?n.lo:P.t);}
function r17NeedOf(sp){return !sp?undefined:sp.id==='scufR'&&!r17HasGate()?undefined:sp.need;}   // 沒有尾門可以開的車：後保險桿上緣直接看得到
const R17_KIND={scr:R17T('刮痕','scratch'),dent:R17T('凹痕','dent'),crack:R17T('裂痕','crack'),rash:R17T('刮傷','curb rash'),chip:R17T('小裂痕','chip'),ding:R17T('掉漆','paint chip'),scuff:R17T('擦痕','scuff')};
const R17_MARK={scr:R17T('傷','S'),rash:R17T('傷','S'),ding:R17T('傷','S'),scuff:R17T('擦','Sc'),dent:R17T('凹','D'),crack:R17T('裂','C'),chip:R17T('裂','C')};
const R17_SIZE={scr:.42,dent:.3,crack:.15,rash:.27,chip:.15,ding:.14,scuff:.32,mud:.34,shine:.5};
const R17_DECOY={mud:R17T('這是泥巴，不是刮痕（不扣分）','That\'s mud, not a scratch (no penalty)'),shine:R17T('這是反光，不是刮痕（不扣分）','That\'s a reflection, not a scratch (no penalty)')};
const R17_ZONE=[R17T('前方','Front'),R17T('後方','Rear'),R17T('左側','Left side'),R17T('右側','Right side'),R17T('車頂','Roof')];
/* 返却チェック與結算的文字 */
const R17_EVC={fuel:R17T('電量','Battery'),tap:R17T('點一下電量表確認','Tap the gauge to check'),ok:R17T('電量足夠 ✓','Battery charged ✓'),deal:R17T('照約定','As agreed'),step:R17T('開一段（不用加油）','Drive (no refuel)'),sub:R17T('電動車：還車電量照約定','EV: return charge as agreed'),sub3:R17T('電量、ETC 卡、座椅、後照鏡','Battery, ETC card, seat, mirror'),
 t:R17T('電動車：不用加油','Electric car: no refueling'),q:R17T('還車時要剩多少電？','How much charge must be left when you return it?'),
 o:[R17T('取車時先問店員','Ask the clerk at pick-up'),R17T('一定要充到 100%','Always 100%'),R17T('剩多少都沒關係','Any amount is fine')],
 x:R17T('各家約定不同（有的公司寫明不用充滿再還）。還車要剩多少電、充電費誰付，取車時一起問。','Each company has its own rule (some state you need not return it fully charged). At pick-up, ask how much charge to leave and who pays for charging.'),
 pass:R17T('加油站：電動車不用加油，直接開去還車','Gas station: no fuel needed for an electric car, just drive on to the return'),
 goal:R17T('舊傷全部拍到、沒有新傷、準時還車、違規 0 次是 A（蓋「完美還車」章，集滿 5 個拿證書）；1～2 個問題 B；撞到人車就失敗。電動車不用加油，電量照約定。','A = every old mark photographed, no new damage, on time and 0 violations (you get a "Perfect return" stamp; collect 5 for a certificate). 1–2 problems = B. Hitting a person or car is a fail. Electric car: no fuel, return charge as agreed.'),
 tip:R17T('電動車：還車要剩多少電，取車時先問。','Electric car: ask at pick-up how much charge to leave.')};
const R17_RC={old:R17T('取車時的舊傷','Old damage at pick-up'),oldOk:R17T('{0}／{1} 已拍照記錄','{0} of {1} photographed'),oldMiss:R17T('{0} 處沒記錄','{0} not recorded'),
 neu:R17T('新的刮痕／凹痕','New scratches or dents'),none:R17T('沒有','None'),fuel:R17T('油量','Fuel'),full:R17T('満タン（附加油收據）','満タン (receipt kept)'),notFull:R17T('沒加滿','Not full'),
 etc:R17T('ETC 卡','ETC card'),etcOut:R17T('已拔出歸還','Taken out and returned'),etcIn:R17T('還插在車上','Still in the car'),time:R17T('還車時間','Return time'),late:R17T('逾時','late'),viol:R17T('違規','Violations'),
 noc:R17T('NOC（營業損失補償・可自行駕駛）','NOC (loss-of-use charge, drivable)'),nocFree:R17T('NOC：安心補償已免除','NOC: waived by your loss-of-use cover'),ded:R17T('車輛免責額（沒加免責補償）','Vehicle deductible (no CDW)'),
 fuelFee:R17T('補油（店家換算 {0} L × {1} 円，自己加約 {2} 円／L）','Fuel top-up (shop rate {0} L × ¥{1}; the pump is about ¥{2}/L)'),lateFee:R17T('延長料金（1 小時以內）','Extension fee (up to 1 hour)'),
 missLine:R17T('{0}：取車時沒記錄 → 被當成這次的損傷','{0}: not recorded at pick-up, so it is treated as new damage'),
 newLine:R17T('{0}：新的損傷（{1}）','{0}: new damage ({1})'),fuelMis:R17T('自助加油時做錯 {0} 次（真的加錯油要叫道路救援）','Mistakes at the pump: {0} (really putting in the wrong fuel means calling roadside assistance)'),
 deskMis:R17T('櫃台答錯 {0} 次','Wrong answers at the counter: {0}'),scr:R17T('側面刮痕','side scrape'),egg:R17T('找到彩蛋：左撥桿是雨刷','Easter egg found: the left stalk is the wipers'),
 trapN:R17T('陷阱點找到 {0} 個','Trap spots found: {0}'),scoreL:R17T('取車檢查 {0} 分','Walk-around score {0}'),planL:R17T('補償方案：{0}','Cover: {0}'),
 plan:{full:R17T('免責補償＋安心補償','CDW + loss-of-use cover'),cdw:R17T('只加免責補償','CDW only'),none:R17T('沒加補償','No cover')}};
const R17_LV=[R17T('輕微','minor'),R17T('中度','moderate'),R17T('嚴重','severe')];
/* 開車中的提示 */
const R17_SAY={ped:R17T('人行道有人經過：等他走過再出去','Someone is on the sidewalk: wait until they have passed'),
 exitV:R17T('出營業所沒有在人行道前停車','Did not stop before the sidewalk leaving the office'),exitSay:R17T('過人行道前要先停！看左右有沒有行人和腳踏車','Stop before the sidewalk! Look both ways for people and bikes'),
 stop:R17T('停在油槍旁了：熄火，開始自助加油','At the pump: engine off, start the self-service fill-up'),
 nofuel:R17T('還沒加油就要還車了？店家會用比較貴的價格補收油錢','Returning without filling up? The shop will charge you more for the fuel'),
 fueled:R17T('加滿了！收據收好，開到前面的營業所還車','Full! Keep the receipt and drive on to the office to return the car'),
 lotV:R17T('沒有停進還車位','Did not stop in the return bay'),lotSay:R17T('還車位在左側亮起的那一格：慢慢開進去停好','The return bay is the lit space on the left: pull in slowly and stop'),
 parked:R17T('停好了：熄火，準備下車','Parked: engine off, ready to get out'),demoFuel:R17T('自助加油（示範時略過）','Self-service fuel (skipped in the demo)'),
 late:R17T('快 17:00 了！來不及就要付延長費','It\'s nearly 17:00! Late returns pay an extension fee'),
 stWant:R17T('開進加油站，停在亮起的油槍旁','Pull into the station and stop at the lit pump'),lotWant:R17T('慢慢開進亮起的還車位','Pull slowly into the lit return bay'),pedWant:R17T('人行道前先停','Stop before the sidewalk')};
// 英文登記（已經有的翻譯不蓋掉）
function r17RegEn(){try{for(const k in R17_EN)if(!(k in I18N_EN))I18N_EN[k]=R17_EN[k];}catch(e){r17Log(e,'i18n');}}
/* ---------- 狀態 ---------- */
const R17={phase:null,mode:'full',ready:false,seed:null,seedNext:null,spots:[],decoys:[],decals:[],found:{},photos:{},tapped:{},score:0,combo:0,lastFind:-9,traps:0,
 tLeft:R17_TLIM,tRun:false,hintN:0,hintId:null,desk:{i:0,mis:0,plan:'cdw',ans:false},inner:{},egg:false,cam:{on:false,az:.8,azT:.8,y:1.55,yT:1.55,dist:6,distT:6,vo:false,look:null},
 fuelOpen:false,fuelMis:0,z:[0,0,0,0],sum:null,ret:{etc:true},store:{stamps:[],best:0,eggs:0},err:0,lastRun:null,ui:{}};
try{const o=JSON.parse(localStorage.getItem('jdojo.rent17')||'null');if(o&&typeof o==='object')R17.store=Object.assign(R17.store,o);if(!Array.isArray(R17.store.stamps))R17.store.stamps=[];}catch(e){}
function r17Save(){try{localStorage.setItem('jdojo.rent17',JSON.stringify(R17.store));}catch(e){}}
function r17Lv(){return L&&L.key==='rent17';}
function r17Rng(seed){return typeof rng==='function'?rng(seed):(()=>{let s=seed>>>0;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};})();}
/* ---------- 音效（WebAudio 合成，加進 FX17 的表） ---------- */
try{Object.assign(FX_SFX,{
 shutter:(c,d,t)=>[fxNoise(c,d,t,{type:'highpass',f:2500,dur:.05,a:.16,att:.002}),fxNoise(c,d,t+.07,{type:'bandpass',f:1800,Q:2,dur:.06,a:.12,att:.002})],
 stamp:(c,d,t)=>[fxTone(c,d,t,{type:'sine',f0:140,f1:60,dur:.22,a:.3,att:.004}),fxNoise(c,d,t,{type:'lowpass',f:900,dur:.12,a:.16,att:.002})],
 cash:(c,d,t)=>[fxTone(c,d,t,{type:'triangle',f0:1568,dur:.18,a:.1}),fxTone(c,d,t,{type:'triangle',f0:2093,dur:.4,a:.1,dly:.09}),fxNoise(c,d,t+.02,{type:'highpass',f:5000,dur:.25,a:.04,att:.01})],
 wiper:(c,d,t)=>[fxNoise(c,d,t,{type:'bandpass',f:700,f1:1300,Q:1.2,dur:.45,a:.1,att:.08}),fxNoise(c,d,t+.5,{type:'bandpass',f:1300,f1:700,Q:1.2,dur:.45,a:.1,att:.08})],
 blink:(c,d,t)=>[fxTone(c,d,t,{type:'square',f0:2200,dur:.02,a:.05,att:.001}),fxTone(c,d,t+.36,{type:'square',f0:1600,dur:.02,a:.05,att:.001}),fxTone(c,d,t+.72,{type:'square',f0:2200,dur:.02,a:.05,att:.001}),fxTone(c,d,t+1.08,{type:'square',f0:1600,dur:.02,a:.05,att:.001})],
 find:(c,d,t)=>[fxTone(c,d,t,{type:'sine',f0:1319,dur:.12,a:.1}),fxTone(c,d,t,{type:'sine',f0:1760,dur:.2,a:.09,dly:.06})],
 trap:(c,d,t)=>{const o=[];[1047,1319,1568,2093].forEach((f,i)=>o.push(fxTone(c,d,t,{type:'triangle',f0:f,dur:.22,a:.09,dly:i*.06})));return o;}});}catch(e){r17Log(e,'sfx');}
function r17Sfx(n){try{gameSfx(n);}catch(e){}}
function r17Hap(k){try{gameHaptic(k);}catch(e){}}
/* ---------- 場景：營業所（起點）、加油站、還車位 ---------- */
function r17Sign(txt,sub,bg,fg,w,h){return new THREE.MeshBasicMaterial({map:canvasTex(512,Math.round(512*h/w),(g,W,H)=>{g.fillStyle=bg;g.fillRect(0,0,W,H);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';
 g.font='900 '+Math.floor(H*(sub?0.42:0.62))+'px '+GSIGN_FONT;g.fillText(txt,W/2,H*(sub?0.38:0.53));if(sub){g.font='800 '+Math.floor(H*0.2)+'px '+GSIGN_FONT;g.globalAlpha=.85;g.fillText(sub,W/2,H*0.8);g.globalAlpha=1;}})});}
function r17OfficeBuild(grp,lv,sp,B,h,asph,markM){const lot=gAt(B,h,-8.5,0);grp.add(gPlane(lot.x,lot.z,B.y+0.04,h,27,30,asph));
 for(let k=0;k<5;k++){const q=gAt(B,h,-14,-4-k*2.6);grp.add(gPlane(q.x,q.z,B.y+0.05,h,5.2,0.12,markM));}
 const bc=gAt(B,h,-9,15),bld=new THREE.Group();bld.position.set(bc.x,B.y,bc.z);bld.rotation.y=h;
 const L_=(c,e)=>new THREE.MeshLambertMaterial({color:c,emissive:e||0});
 const add=(geo,mat,x,y,z,ry)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);if(ry)m.rotation.y=ry;bld.add(m);return m;};
 add(new THREE.BoxGeometry(9,4.2,14),L_(0xf3f0e8),0,2.1,0);add(new THREE.BoxGeometry(9.06,0.7,14.06),L_(0x1f5f5b),0,3.3,0);add(new THREE.BoxGeometry(9.07,0.2,14.07),L_(0xff7a59),0,2.88,0);
 add(new THREE.BoxGeometry(9.2,0.25,14.2),L_(0xf7f9fb),0,4.33,0);add(new THREE.PlaneGeometry(10,2.2),L_(0x8fb3c9,0x2a3a44),-4.52,1.25,0,-Math.PI/2);
 add(new THREE.PlaneGeometry(7,0.68),r17Sign('道場レンタカー','DOJO RENT-A-CAR','#1f5f5b','#ffffff',7,0.68),-4.56,3.3,0,-Math.PI/2);
 add(new THREE.PlaneGeometry(2.4,0.5),r17Sign('貸出・返却','RENTAL','#ff7a59','#ffffff',2.4,0.5),-4.56,2.62,-4.6,-Math.PI/2);
 grp.add(bld);
 // 待租的車（停在右邊的格子裡，離車道 ≥7 m；newCar 的車由 N5 自動當成碰撞體）
 const fleet=[[0xf2f2f0,'yaris'],[0x9aa3ab,'sienta']];fleet.forEach(([col,t],k)=>{try{const o=newCar(col,true,t);const q=gAt(B,h,-14,-(4+2.6*(k+2)+1.3));o.position.set(q.x,B.y,q.z);o.rotation.y=h;grp.add(o);}catch(e){r17Log(e,'fleet');}});}
{const _lb=gameLotBuild;gameLotBuild=function(grp,lv,sp,B,h,asph,markM){if(!lv||lv.key!=='rent17')return _lb.apply(this,arguments);try{r17OfficeBuild(grp,lv,sp,B,h,asph,markM);}catch(e){r17Log(e,'office');}};}
// 加油站、還車位附近：沒有路邊雪牆／路緣（像路口、停車場一樣），房子也不蓋在這裡
{const _rc=gameRulesCompile;gameRulesCompile=function(lv){const out=_rc.apply(this,arguments);try{if(lv&&lv.key==='rent17'){GX.r.push([R17_ST.s0-14,R17_ST.s1+8]);GX.n=GX.r.length;}}catch(e){r17Log(e,'gx');}return out;};}
const R17W={glowSt:[],glowLot:[],grp:null};
function r17Box(grp,w,h,l,mat,s,d,y,yaw){const p=posAt(s,d),m=new THREE.Mesh(new THREE.BoxGeometry(w,h,l),mat);m.position.set(p.x,p.y+y,p.z);m.rotation.y=p.h+(yaw||0);grp.add(m);return m;}
// face：'road'＝朝車道（右）、'up'＝朝來車（後方）、'dn'＝朝前
function r17Panel(grp,mat,w,h,s,d,y,face){const p=posAt(s,d),m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat);m.position.set(p.x,p.y+y,p.z);m.rotation.y=p.h+(face==='road'?-Math.PI/2:face==='up'?Math.PI:0);grp.add(m);return m;}
function r17Glow(grp,s,d,ls,ld,arr){const gm=new THREE.MeshBasicMaterial({color:0xffd100,transparent:true,opacity:.9,depthWrite:false});const e=(s0,s1,d0,d1)=>arr.push(g19Stripe(grp,s0,s1,d0,d1,0.064,gm));
 e(s-ls,s+ls,d+ld-.16,d+ld);e(s-ls,s+ls,d-ld,d-ld+.16);e(s-ls,s-ls+.16,d-ld,d+ld);e(s+ls-.16,s+ls,d-ld,d+ld);}
function r17Dress(lv){if(!world)return;const grp=new THREE.Group();grp.userData.g8=true;world.add(grp);R17W.grp=grp;R17W.glowSt=[];R17W.glowLot=[];
 const M=(c,e)=>new THREE.MeshLambertMaterial({color:c,emissive:e||0}),white=M(0xf3f4f2),teal=M(0x0e6e6a),gold=M(0xe0b43c),grey=M(0x8a9097),apr=M(0x666b71);
 const S=R17_ST,ps=S.ps;
 // 加油站「かぜみち石油」（虛構，配色同 [1.6-SVC] 的加油機畫面）：地坪、油槍島、兩台加油機、雨棚與柱子（都在 d≥7.1，車停在 d≈5.2）
 {const C=posAt((S.s0+S.s1)/2-1,8.7);grp.add(gPlane(C.x,C.z,C.y+0.035,C.h,S.s1-S.s0+16,10.6,apr));
  r17Box(grp,1.1,0.2,6.2,M(0xd5d8db),ps,7.7,0.1);for(const ds of[-1.5,1.5]){r17Box(grp,0.62,1.65,0.95,white,ps+ds,7.7,1.02);r17Box(grp,0.64,0.32,0.97,teal,ps+ds,7.7,1.75);
   [0xd62a20,0xf2c200,0x1f9a48].forEach((col,k)=>r17Box(grp,0.1,0.34,0.12,M(col),ps+ds-0.3+k*0.3,7.37,1.12));}
  for(const ds of[-3.4,3.4])r17Box(grp,0.28,5,0.28,grey,ps+ds,7.7,2.5);for(const ds of[-6.5,6.5])r17Box(grp,0.3,5,0.3,grey,ps+ds,11.2,2.5);
  r17Box(grp,7.8,0.5,15,white,ps,8.4,5.25);r17Box(grp,7.86,0.28,15.06,teal,ps,8.4,4.95);
  const sg=r17Sign('セルフ','SELF','#0e6e6a','#ffffff',2.6,0.62);r17Panel(grp,sg,2.6,0.62,ps,4.44,5.28,'road');r17Panel(grp,sg,2.6,0.62,ps-7.55,8.4,5.28,'up');
  // 價格招牌：立在加油站入口前方的路邊（朝來車），柱子離車道 5 m
  const pm=r17Sign('かぜみち石油','KAZEMICHI','#0e6e6a','#ffffff',2.8,1.0),pr=r17Sign('レギュラー 175','ハイオク 186  軽油 158','#f4f7f8','#17212b',2.8,1.05);
  r17Box(grp,0.24,6.4,0.24,grey,S.s0-12,6.6,3.2);r17Box(grp,2.9,2.2,0.16,teal,S.s0-12,6.6,5.3);
  r17Panel(grp,pm,2.8,1.0,S.s0-12.1,6.6,5.85,'up');r17Panel(grp,pr,2.8,1.05,S.s0-12.1,6.6,4.8,'up');r17Panel(grp,pm,2.8,1.0,S.s0-11.9,6.6,5.85,'dn');
  r17Glow(grp,ps,S.pd,2.7,1.25,R17W.glowSt);}
 // 還車位：亮起的框、隔壁停著的租車、營業所的返却處（建築在 d≥9）
 {const T=lv.slot;r17Glow(grp,T.s,T.d,3.25,1.46,R17W.glowLot);
  // 隔壁的車停在還車位前方（開進來的路上沒有東西擋），車位線補兩格
  const wl=new THREE.MeshBasicMaterial({color:0xf0f2f4});for(const ds of[14,21]){const c=T.s+ds;g19Stripe(grp,c-3.2,c+3.2,T.d+1.3,T.d+1.42,0.05,wl);g19Stripe(grp,c-3.2,c+3.2,T.d-1.42,T.d-1.3,0.05,wl);g19Stripe(grp,c-3.3,c-3.18,T.d-1.4,T.d+1.4,0.05,wl);}
  for(const ds of[14,21]){try{const o=newCar(ds===14?0xf2f2f0:0x30353a,true,ds===14?'prius':'kei');const p=posAt(T.s+ds,T.d);o.position.set(p.x,p.y,p.z);o.rotation.y=p.h+Math.PI;grp.add(o);}catch(e){r17Log(e,'lot car');}}
  r17Box(grp,6.4,3.6,10,M(0xf3f0e8),T.s+18,12.4,1.8);r17Box(grp,6.46,0.6,10.06,M(0x1f5f5b),T.s+18,12.4,2.9);
  const sg=r17Sign('道場レンタカー','返却 RETURN','#1f5f5b','#ffffff',6,1.1);r17Panel(grp,sg,6,1.1,T.s+18,9.12,2.55,'road');
  const rs=r17Sign('道場レンタカー','返却 RETURN','#1f5f5b','#ffffff',3.2,1.3);r17Box(grp,0.2,4.6,0.2,grey,T.s-26,7.2,2.3);r17Box(grp,3.3,1.4,0.14,M(0xff7a59),T.s-26,7.2,4.0);r17Panel(grp,rs,3.2,1.3,T.s-26.1,7.2,4.0,'up');
  g19Text(grp,'返却',T.s-1.6,T.d,0.058,1.5,0.85);}
 r17Glows();}
{const _gb=g19Build;g19Build=function(lv){const r=_gb.apply(this,arguments);try{if(lv&&lv.key==='rent17')r17Dress(lv);}catch(e){r17Log(e,'dress');}return r;};}
function r17Glows(){const g=r17Lv()&&L._st&&L._st.g,Q=g&&g.r17;const ev=r17Ev(),st=!ev&&(!Q||Q.fu<2),lot=!!Q&&(Q.fu===2||ev||sim.s>R17_ST.s1+6);const k=0.55+0.45*Math.sin(performance.now()*0.005);
 for(const m of R17W.glowSt){m.visible=st;m.material.opacity=k;}for(const m of R17W.glowLot){m.visible=lot||state!=='run';m.material.opacity=k;}}
/* ---------- 舊傷貼花：貼圖、射線找車殼表面 ---------- */
const R17TEX={};
function r17Tex(kind){if(R17TEX[kind])return R17TEX[kind];const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),R=r17Rng(1700+kind.length*31);g.lineCap='round';
 const line=(x0,y0,x1,y1,w,col)=>{g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();};
 const blob=(x,y,rx,ry,col,rot)=>{g.fillStyle=col;g.beginPath();g.ellipse(x,y,rx,ry,rot||0,0,Math.PI*2);g.fill();};
 // 舊傷要「真的看得到」：亮的刮痕＋深色邊，任何車色都看得出來
 if(kind==='scr'){const gr=g.createRadialGradient(64,64,6,64,64,60);gr.addColorStop(0,'rgba(225,225,218,.55)');gr.addColorStop(1,'rgba(225,225,218,0)');g.fillStyle=gr;g.beginPath();g.ellipse(64,64,60,30,0,0,Math.PI*2);g.fill();
  for(let i=0;i<11;i++){const y=40+R()*48,x0=6+R()*24,x1=96+R()*28,dy=(R()-.5)*16;line(x0,y+2,x1,y+dy+2,3.4,'rgba(10,10,10,.7)');line(x0,y,x1,y+dy,2+R()*1.4,'rgba(255,255,252,1)');}}
 else if(kind==='rash'){g.fillStyle='rgba(190,190,186,.85)';g.beginPath();g.ellipse(64,64,62,22,0,0,Math.PI*2);g.fill();for(let i=0;i<22;i++){const y=48+R()*32,x0=4+R()*30,x1=90+R()*34;line(x0,y+1.6,x1,y+1.6+(R()-.5)*6,2.6,'rgba(20,20,20,.75)');line(x0,y,x1,y+(R()-.5)*6,1.6,'rgba(255,255,255,1)');}}
 else if(kind==='dent'){const gr=g.createRadialGradient(54,52,4,62,62,58);gr.addColorStop(0,'rgba(0,0,0,.8)');gr.addColorStop(.6,'rgba(0,0,0,.4)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.beginPath();g.ellipse(62,62,58,44,0,0,Math.PI*2);g.fill();
  const h=g.createRadialGradient(80,80,2,80,80,32);h.addColorStop(0,'rgba(255,255,255,.9)');h.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=h;g.beginPath();g.ellipse(80,80,32,18,-.4,0,Math.PI*2);g.fill();
  line(26,66,98,58,3,'rgba(10,10,10,.6)');line(26,64,98,56,2,'rgba(255,255,255,.9)');}
 else if(kind==='crack'||kind==='chip'){const cx=64,cy=64;blob(cx,cy,kind==='chip'?11:6,kind==='chip'?11:6,'rgba(255,255,255,.95)');
  for(let i=0;i<(kind==='chip'?8:10);i++){const a=i/(kind==='chip'?8:10)*Math.PI*2+R()*.5,r=(kind==='chip'?40:52)+R()*10;line(cx+1.5,cy+1.5,cx+Math.cos(a)*r+1.5,cy+Math.sin(a)*r+1.5,3,'rgba(0,0,0,.55)');line(cx,cy,cx+Math.cos(a)*r,cy+Math.sin(a)*r,2.2,'rgba(255,255,255,1)');}
  g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=2;g.beginPath();g.arc(cx,cy,kind==='chip'?20:30,0,Math.PI*1.6);g.stroke();}
 else if(kind==='ding'){blob(64,64,44,34,'rgba(0,0,0,.45)',.3);blob(63,62,34,25,'rgba(20,20,20,.85)',.3);blob(62,61,29,20,'rgba(245,245,240,1)',.3);blob(58,58,13,8,'rgba(140,140,136,1)',.3);
  for(let i=0;i<5;i++){const a=R()*6.28;line(62+Math.cos(a)*30,61+Math.sin(a)*22,62+Math.cos(a)*56,61+Math.sin(a)*42,2,'rgba(255,255,255,.9)');}}
 else if(kind==='scuff'){for(let i=0;i<60;i++){const x=12+R()*104,y=32+R()*64;blob(x,y,6+R()*14,2+R()*4,'rgba(235,235,230,'+(.4+R()*.5)+')',(R()-.5)*.5);}
  for(let i=0;i<12;i++){const y=38+R()*52;line(10+R()*20,y,98+R()*20,y+(R()-.5)*8,2,'rgba(15,15,15,.7)');}}
 else if(kind==='seam'){g.fillStyle='rgba(12,12,14,.92)';g.fillRect(0,0,128,128);}
 else if(kind==='mud'){for(let i=0;i<30;i++){const x=20+R()*88,y=28+R()*76,r=3+R()*15;blob(x,y,r,r*(.6+R()*.5),'rgba('+(86+R()*20|0)+','+(64+R()*12|0)+',40,'+(.65+R()*.3)+')',R()*3);}}
 else if(kind==='shine'){const gr=g.createLinearGradient(0,0,128,0);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.5,'rgba(255,255,255,.9)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.beginPath();g.ellipse(64,64,62,9,-.08,0,Math.PI*2);g.fill();}
 const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return R17TEX[kind]=t;}
const R17MAT={};
function r17Mat(kind){if(R17MAT[kind])return R17MAT[kind];const o={map:r17Tex(kind),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6};
 const m=kind==='shine'?new THREE.MeshBasicMaterial(Object.assign(o,{opacity:.55})):new THREE.MeshLambertMaterial(Object.assign(o,{emissive:0x3a3a3a,emissiveMap:o.map}));m.userData.shared=true;return R17MAT[kind]=m;}
function r17Vis(o){let p=o;while(p&&p!==car){if(!p.visible)return false;p=p.parent;}return !!p;}
function r17WheelSet(){const s=new Set();for(const w of(car&&car.userData.wheels)||[])w.traverse(o=>s.add(o));return s;}
function r17Meshes(){const out=[];if(!car)return out;car.updateMatrixWorld(true);car.traverse(o=>{if(!o.isMesh||o.isSprite||!o.geometry||o.geometry===shadowGeo||(o.userData&&o.userData.r17))return;
  const m=Array.isArray(o.material)?o.material[0]:o.material;if(!m||m.visible===false||m.blending===THREE.AdditiveBlending||(m.transparent&&m.opacity<0.2))return;if(!r17Vis(o))return;out.push(o);});return out;}
function r17Ray(M,a,b){const A=car.localToWorld(new THREE.Vector3(a[0],a[1],a[2])),B=car.localToWorld(new THREE.Vector3(b[0],b[1],b[2])),dir=B.clone().sub(A),len=dir.length();if(len<1e-4)return null;dir.normalize();
 const rc=new THREE.Raycaster(A,dir,0,len+0.8);const hits=rc.intersectObjects(M,false);const h=hits[0];if(!h||!h.face)return null;
 const n=h.face.normal.clone().transformDirection(h.object.matrixWorld);if(n.dot(dir)>0)n.negate();return{o:h.object,f:h.face,p:h.point.clone(),n,pl:car.worldToLocal(h.point.clone()),nl:n.clone().transformDirection(new THREE.Matrix4().copy(car.matrixWorld).invert())};}
function r17IsGlass(o){const m=Array.isArray(o.material)?o.material[0]:o.material;if(!m)return false;try{if(typeof CAR_SH!=='undefined'&&CAR_SH&&m===CAR_SH.glass)return true;if(typeof HQC!=='undefined'&&HQC&&m===HQC.glass)return true;if(typeof HQ2!=='undefined'&&HQ2&&m===HQ2.glassP)return true;}catch(e){}return !!m.transparent;}
// 車的外形：取樣頂點（車的座標），算車寬、車高、後視鏡、車頂、後保險桿上緣
function r17Shape(M,W){const inv=new THREE.Matrix4().copy(car.matrixWorld).invert(),m=new THREE.Matrix4(),v=new THREE.Vector3();const S={x0:1e9,x1:-1e9,y1:-1e9,z0:1e9,z1:-1e9,wb:0};const P=[];
 for(const o of M){if(W.has(o))continue;const A=o.geometry.attributes.position;if(!A)continue;m.multiplyMatrices(inv,o.matrixWorld);const st=Math.max(1,Math.floor(A.count/5000));
  for(let i=0;i<A.count;i+=st){v.fromBufferAttribute(A,i).applyMatrix4(m);P.push(v.x,v.y,v.z);if(v.x<S.x0)S.x0=v.x;if(v.x>S.x1)S.x1=v.x;if(v.y>S.y1)S.y1=v.y;if(v.z<S.z0)S.z0=v.z;if(v.z>S.z1)S.z1=v.z;}}
 const H=S.y1;let rf=[0,0];for(let i=0;i<P.length;i+=3){const y=P[i+1];if(y>0.22*H&&y<0.55*H)S.wb=Math.max(S.wb,Math.abs(P[i]));if(y>H-0.09){rf[0]+=P[i+2];rf[1]++;}}
 if(H>2.4||!S.wb){S.wb=0;for(let i=0;i<P.length;i+=3)if(P[i+1]>0.4&&P[i+1]<1.0)S.wb=Math.max(S.wb,Math.abs(P[i]));}
 const mir=sd=>{for(const F of[(y,z)=>y>0.35*H,(y,z)=>y>0.9&&y<1.65&&z>S.z1-1.8,(y,z)=>y>1.0&&y<1.6&&z>S.z1-1.6,(y,z)=>y>1.1&&y<1.6&&z>S.z1-1.9]){let mx=-1e9;for(let i=0;i<P.length;i+=3)if(F(P[i+1],P[i+2]))mx=Math.max(mx,P[i]*sd);
   let n=0,x=0,y=0,z=0,za=1e9,zb=-1e9,ya=1e9,yb=-1e9;for(let i=0;i<P.length;i+=3)if(P[i]*sd>mx-0.06&&F(P[i+1],P[i+2])){n++;x+=P[i];y+=P[i+1];z+=P[i+2];za=Math.min(za,P[i+2]);zb=Math.max(zb,P[i+2]);ya=Math.min(ya,P[i+1]);yb=Math.max(yb,P[i+1]);}
   if(n>=3&&zb-za<0.36&&yb-ya<0.45)return[x/n,y/n,z/n];}return null;};
 // 保險桿半寬：輪拱擋泥板伸到車頭、車尾的車（北辰），靠近邊的寬度是擋泥板，再往裡一點才是車身 → 用車身的
 {const w=f=>{let a=0,b=0;for(let i=0;i<P.length;i+=3){if(P[i+1]<0.2||P[i+1]>0.75)continue;const d=f(P[i+2]),x=Math.abs(P[i]);if(d>0.05&&d<0.25)a=Math.max(a,x);else if(d>0.35&&d<0.7)b=Math.max(b,x);}return b&&b<a-0.12?b:S.wb;};S.wF=w(z=>S.z1-z);S.wR=w(z=>z-S.z0);}
 S.mL=mir(1);S.mR=mir(-1);S.zr=rf[1]?rf[0]/rf[1]:(S.z0+S.z1)/2;S.zm=(S.z0+S.z1)/2;{let c=null;try{const sp=CAR_SPECS[car.userData.type];c=sp&&sp.doorZ&&sp.doorZ[1];}catch(e){}S.zd=typeof c==='number'?c:car.userData.type==='yaris'?-0.08:S.zm;}   // 前門後緣的接縫
 S.wheels=((car.userData.wheels)||[]).map(w=>{const c=car.worldToLocal(w.getWorldPosition(new THREE.Vector3())),bb=new THREE.Box3().setFromObject(w);return{x:c.x,y:c.y,z:c.z,r:Math.max(0.2,(bb.max.y-bb.min.y)/2)};});
 {const z=S.wheels.map(q=>q.z),zf=z.length?Math.max(...z):1.3,zr=z.length?Math.min(...z):-1.3;S.zSill=Math.min(S.zd+0.5,zf-0.62);S.zSkirt=Math.max(S.zd-0.45,zr+0.62);if(S.zSill-S.zSkirt<0.42)S.zSkirt=Math.max(zr+0.55,S.zSill-0.42);}   // 門檻在前門下、側裙在後面一點，都要在前後輪中間
 if(!S.wb)S.wb=(S.x1-S.x0)/2*0.92;return S;}
// 打到的面是不是烤漆（車身頂點的 pm 遮罩）；沒有遮罩的網格（車燈、車牌、玻璃）回傳 null
function r17Paint(h){const P=h&&h.o.geometry.attributes.pm;if(!P||!h.f)return null;return(P.getX(h.f.a)+P.getX(h.f.b)+P.getX(h.f.c))/3>0.5;}
// 打到的那一點的烤漆程度（0＝深色保險桿、1＝烤漆；用三個頂點內插，漸層也量得準）
const R17_TRI=[new THREE.Vector3(),new THREE.Vector3(),new THREE.Vector3(),new THREE.Vector3(),new THREE.Vector3()];
function r17PaintAt(h){const G=h&&h.o.geometry.attributes,P=G&&G.pm;if(!P||!h.f)return null;const[a,b,c,q,w]=R17_TRI;a.fromBufferAttribute(G.position,h.f.a);b.fromBufferAttribute(G.position,h.f.b);c.fromBufferAttribute(G.position,h.f.c);h.o.worldToLocal(q.copy(h.p));THREE.Triangle.getBarycoord(q,a,b,c,w);return P.getX(h.f.a)*w.x+P.getX(h.f.b)*w.y+P.getX(h.f.c)*w.z;}
// 尾門最下面那條邊＝從後面看，烤漆往下變成保險桿（深色）的高度；車身下半都是烤漆的車用車款規格 darkR
// 三廂車、跑車的保險桿也是烤漆（看不到交界）：車牌裝在保險桿上，行李廂蓋的下緣就在車牌上方 → 用車牌上緣，並畫一條接縫線（r17Seam）
function r17Edge(M,S){if(S.edge!==undefined)return S.edge;let best=null,dk=null;const H=S.y1;try{const sp=CAR_SPECS[car.userData.type];if(sp&&typeof sp.darkR==='number')dk=sp.darkR;}catch(e){}
 // 從上往下找「烤漆→深色」：取規格 darkR 附近（−5～+16 cm）最高的那個；細的燈條、保險桿下面的飾板不算
 for(const x of[0.42,-0.42,0.3,-0.3,0.55]){let run=0,cand=null,dn=0;for(let y=dk!=null?Math.min(1.15,dk+0.3):1.15;y>0.16;y-=0.012){const h=r17Ray(M,[x,y,S.z0-1.2],[x,y,S.z1]);if(!h||h.pl.z>S.z0+0.6)continue;const p=r17PaintAt(h);if(p==null)continue;   // 紅到黑有漸層的車：取真的變黑的高度，不取漸層中間
   if(p>0.12){if(p>0.5||run)run++;dn=0;cand=null;}else if(run>=3){if(cand==null)cand=y+0.006;if(++dn>=3&&cand<0.95&&(dk==null||cand<dk+0.16&&cand>dk-0.05)){best=cand;break;}}}if(best!=null)break;}
 S.edgeHow=best!=null?'ray':'spec';if(best==null)best=dk!=null?dk:clamp(0.3*H,0.4,0.56);
 if(H<1.5&&best<0.44){let a=null,b=null;for(let y=0.9;y>best;y-=0.01){const h=r17Ray(M,[0,y,S.z0-1.2],[0,y,S.z1]);if(h&&h.pl.z<S.z0+0.6&&r17Paint(h)==null&&!r17IsGlass(h.o)){if(b==null||b-y<0.03){if(a==null)a=y;b=y;}else{a=y;b=y;}}}   // a：最下面那塊（車牌）的上緣
  if(a!=null&&a<0.75){best=a+0.045;S.edgeHow='plate';}}return S.edge=best;}
// 這一段寬度裡都是車身（不是車牌、車燈、玻璃）
function r17Span(M,S,x,y,w){for(const k of[-0.5,-0.25,0,0.25,0.5]){const h=r17Ray(M,[x+k*w,y,S.z0-1.2],[x+k*w,y,S.z1]);if(!h||h.pl.z>S.z0+0.6||r17Paint(h)==null)return false;}return true;}
// 部位框（車的座標）：名稱對應的實際範圍；放舊傷時不在框裡就不用，測試也用它核對每台車
function r17PartBox(id,S){const H=S.y1,wb=S.wb,sd=/L$|Lg$/.test(id)?1:-1,X=(a,b)=>sd>0?[a*wb,b*wb]:[-b*wb,-a*wb],W=S.wheels||[];const w=(fr)=>W.filter(q=>Math.sign(q.x)===sd).sort((a,b)=>fr?b.z-a.z:a.z-b.z)[0];const b=(x,y,z)=>({x,y,z});
 const f=w(true)||{z:1.3,r:0.32},r=w(false)||{z:-1.3,r:0.32},mid=[r.z+r.r*0.95,f.z-f.r*0.95],e=S.edge;
 switch(id){case'bFL':case'bFR':{const q=(S.wF||wb)/wb;return b(X(0.45*q,1.12*q),[0.18,0.8],[S.z1-0.5,S.z1+0.05]);}case'bRL':case'bRR':{const q=(S.wR||wb)/wb;return b(X(0.45*q,1.12*q),[Math.max(0.15,(e||0.5)-0.32),(e||0.5)+0.27],[S.z0-0.05,S.z0+0.5]);}
  case'mirL':case'mirLg':case'mirR':case'mirRg':{const m=sd>0?S.mL:S.mR;return m&&b([m[0]-0.17,m[0]+0.17],[m[1]-0.17,m[1]+0.17],[m[2]-0.17,m[2]+0.17]);}
  case'whFL':case'whFR':return b([Math.min(f.x-sd*0.1,f.x+sd*0.35),Math.max(f.x-sd*0.1,f.x+sd*0.35)],[f.y-f.r*0.85,f.y+f.r*0.85],[f.z-f.r*0.85,f.z+f.r*0.85]);
  case'whRL':case'whRR':return b([Math.min(r.x-sd*0.1,r.x+sd*0.35),Math.max(r.x-sd*0.1,r.x+sd*0.35)],[r.y-r.r*0.85,r.y+r.r*0.85],[r.z-r.r*0.85,r.z+r.r*0.85]);
  case'wind':return b([-wb,wb],[0.4*H,H],[S.zm-0.7,S.z1]);case'doorL':case'doorR':return b(X(0.5,1.15),[0.38,1.2],[S.zd-0.04,S.zd+0.6]);
  case'roof':return b([-0.75*wb,0.75*wb],[H-0.3,H+0.02],[S.z0,S.z1]);
  case'tailLo':return e==null?null:b([-wb,wb],[e,e+0.17],[S.z0-0.05,S.z0+0.6]);case'scufR':return e==null?null:b([-wb,wb],[e-0.17,e+0.05],[S.z0-0.05,S.z0+0.6]);
  case'sillL':case'sillR':return b(X(0.5,1.12),[0.12,0.62],[Math.max(mid[0]+0.3,Math.min(S.zd-0.1,mid[1]-0.3)),mid[1]]);case'skirtL':case'skirtR':return b(X(0.5,1.12),[0.12,0.62],mid);}return null;}
function r17InBox(b,p,t){t=t||0;return !!b&&p.x>=b.x[0]-t&&p.x<=b.x[1]+t&&p.y>=b.y[0]-t&&p.y<=b.y[1]+t&&p.z>=b.z[0]-t&&p.z<=b.z[1]+t;}
// 每個位置的射線：回傳 {o,p,n,pl,nl}（世界／車座標的點、法線）或 null
// 車側的位置（那個前後位置的車門面，離中線多遠）
function r17SideX(M,S,W,sd,z){const K=S.sx||(S.sx={}),k=sd+':'+z.toFixed(2);if(K[k]==null){let x=0;for(const y of[0.62,0.7,0.8]){const h=r17Ray(M,[sd*(S.wb+1.3),y,z],[0,y,z]);if(h&&!W.has(h.o)&&!r17IsGlass(h.o))x=Math.max(x,Math.abs(h.pl.x));}K[k]=x||S.wb;}return K[k];}
function r17Place(id,M,S,W){if((R17_NO[r17Type()]||[]).includes(id))return null;const dy=S.dy||0,dz=S.dz||0,wF=S.wF||S.wb,wR=S.wR||S.wb,H=S.y1,wb=S.wb,Z0=S.z0,Z1=S.z1,zm=S.zm,sd=/L$|Lg$/.test(id)?1:-1,yB=clamp(0.3*H,0.38,0.62),yR=/^bR/.test(id)?clamp(r17Edge(M,S)-(S.edgeHow==='plate'?0.16:0.03),0.38,0.64):0,okSide=h=>h&&!W.has(h.o)&&Math.sign(h.pl.x)===sd&&Math.abs(h.pl.x)>wb*0.55,okB=(h,w)=>h&&Math.min(Math.abs(h.pl.z-Z0),Math.abs(h.pl.z-Z1))<0.38&&!W.has(h.o)&&!r17IsGlass(h.o)&&Math.sign(h.pl.x)===sd&&Math.abs(h.pl.x)>w*0.5?h:null,okLow=(h,z)=>h&&!W.has(h.o)&&!r17IsGlass(h.o)&&Math.sign(h.pl.x)===sd&&Math.abs(h.pl.x)>r17SideX(M,S,W,sd,z)*0.8;   // okLow：側裙、門檻要打到車側，不能是車底的大梁
 const wheel=k=>{const ws=(car.userData.wheels||[]).map(w=>{const c=car.worldToLocal(w.getWorldPosition(new THREE.Vector3()));return{w,c};});const want=ws.filter(q=>Math.sign(q.c.x)===sd).sort((a,b)=>k==='F'?b.c.z-a.c.z:a.c.z-b.c.z)[0];
  if(!want)return null;const bb=new THREE.Box3().setFromObject(want.w),r=Math.max(0.2,(bb.max.y-bb.min.y)/2);const c=want.c;const y=c.y-0.44*r,z=c.z+0.26*r;
  const h=r17Ray(M,[c.x+sd*1.2,y,z],[c.x-sd*0.15,y,z]);if(!h||!W.has(h.o))return null;h.wheel=want.w;h.r=r;return h;};
 switch(id){
  case'bFL':case'bFR':return okB(dz===2?r17Ray(M,[sd*(wF-0.26),yB+dy,Z1+1.6],[sd*(wF-0.26),yB+dy,Z1-0.6]):dz?r17Ray(M,[sd*(wF+0.35),yB+dy,Z1+1.6],[sd*wF*0.62,yB+dy,Z1-0.4]):r17Ray(M,[sd*(wF+1.2),yB+dy,Z1+1.2],[sd*wF*0.45,yB+dy,Z1-0.5]),wF);   // dz：偏正面一點的角度
  case'bRL':case'bRR':return okB(dz===2?r17Ray(M,[sd*(wR-0.26),yR+dy,Z0-1.6],[sd*(wR-0.26),yR+dy,Z0+0.6]):dz?r17Ray(M,[sd*(wR+0.35),yR+dy,Z0-1.6],[sd*wR*0.62,yR+dy,Z0+0.4]):r17Ray(M,[sd*(wR+1.2),yR+dy,Z0-1.2],[sd*wR*0.45,yR+dy,Z0+0.5]),wR);
  case'mirL':case'mirR':{const C=sd>0?S.mL:S.mR;if(!C)return null;const h=r17Ray(M,[C[0]+sd*0.45,C[1]+0.25,C[2]+0.55],[C[0]-sd*0.05,C[1],C[2]-0.02]);return h&&h.pl.distanceTo(new THREE.Vector3(...C))<0.22?h:null;}
  case'mirLg':case'mirRg':{const C=sd>0?S.mL:S.mR;if(!C)return null;const h=r17Ray(M,[C[0]+sd*0.02,C[1]+0.01,C[2]-1.1],[C[0]+sd*0.02,C[1]+0.01,C[2]+0.15]);return h&&h.pl.distanceTo(new THREE.Vector3(...C))<0.2&&h.nl.z<-0.3?h:null;}
  case'whFL':case'whFR':return wheel('F');case'whRL':case'whRR':return wheel('R');
  case'wind':{for(const k of[0.8,0.86,0.74,0.68,0.92,0.6,0.54,0.48,0.43]){const h=r17Ray(M,[0.32,H*k,Z1+1.5],[0.32,H*k,Z0]);if(h&&r17IsGlass(h.o)&&h.pl.z>zm-0.6)return h;}return null;}
  case'doorL':case'doorR':return(h=>okSide(h)&&!r17IsGlass(h.o)?h:null)(r17Ray(M,[sd*(wb+1.5),Math.min(0.47*H,0.95)+dy,S.zd+0.05+dz],[0,Math.min(0.47*H,0.95)+dy,S.zd+0.05+dz]));
  case'roof':{const h=r17Ray(M,[0.22,H+1.5,S.zr],[0.22,0,S.zr]);return h&&h.pl.y>H-0.28&&h.nl.y>0.5?h:null;}
  case'scufR':{const e=r17Edge(M,S);if(e==null)return null;const fit=r17Fitter(id,M);for(const x of S.edgeHow==='plate'?[-0.42,-0.5,0.42,0.5,-0.34]:[-0.1,-0.4,0.1,-0.5,0.4,-0.28,0.28,0.5]){for(const d of[0.055,0.085,0.035]){const y=e-d,h=r17Ray(M,[x,y,Z0-1.2],[x,y,Z1]),u=r17Ray(M,[x,e+0.05,Z0-1.2],[x,e+0.05,Z1]);if(!h||!r17Span(M,S,x,y,0.3))continue;
    if(u&&u.pl.z-h.pl.z>0.05){const zt=(u.pl.z+h.pl.z)/2,t=r17Ray(M,[x,e+0.2,zt],[x,0,zt]);if(t&&t.nl.y>0.5&&Math.abs(t.pl.y-e)<0.09&&fit(t))return t;}   // 保險桿有突出來的平台：貼在平台上
    if(fit(h))return h;}}return null;}
  case'tailLo':{const e=r17Edge(M,S);if(e==null)return null;const fit=r17Fitter(id,M);for(const sc of[1,0.66])for(const x of[0.42,-0.42,0.34,0.5,-0.34,0.24,-0.24,0.58,-0.58]){for(const d of sc<1?[0.03,0.024,0.045]:[0.037,0.05,0.075,0.024]){const h=r17Ray(M,[x,e+d,Z0-1.2],[x,e+d,Z1]);if(h&&h.pl.z<Z0+0.6&&h.nl.z<-0.3&&!r17IsGlass(h.o)&&r17Span(M,S,x,e+d,0.34*sc)){if(sc<1)h.sc=sc;if(fit(h))return h;}}}return null;}
  case'sillL':case'sillR':{const z=S.zSill;for(const y0 of[0.34,0.4,0.46,0.52]){const y=y0+dy,h=r17Ray(M,[sd*(wb+1.3),y,z],[0,y,z]);if(okLow(h,z))return h;}return null;}
  case'skirtL':case'skirtR':{const z=S.zSkirt;for(const y0 of[0.27,0.32,0.38,0.44,0.5,0.55]){const y=y0+dy,h=r17Ray(M,[sd*(wb+1.3),y,z],[0,y,z]);if(okLow(h,z))return h;}return null;}
  case'mudL':case'mudR':{const ws=(car.userData.wheels||[]).map(w=>car.worldToLocal(w.getWorldPosition(new THREE.Vector3()))).filter(c=>Math.sign(c.x)===sd).sort((a,b)=>b.z-a.z)[0];if(!ws)return null;
   return(h=>okSide(h)&&h.nl.x*sd>0.5?h:null)(r17Ray(M,[sd*(wb+1.3),0.55,ws.z-0.78],[0,0.55,ws.z-0.78]));}
  case'shineL':case'shineR':return(h=>okSide(h)&&!r17IsGlass(h.o)?h:null)(r17Ray(M,[sd*(wb+1.5),0.52*H,zm-0.45],[0,0.52*H,zm-0.45]));}
 return null;}
// 貼到什麼（r17Decal 順便記）：paint 烤漆、dark 深色飾件、lamp 車燈／車牌、glass 玻璃、wheel 輪子。保險桿角、門檻、側裙不能碰到輪子、車燈、車牌、玻璃；車門邊要在烤漆上
function r17FitOk(id,m){const o=m.userData.own;if(!o)return true;const n=o.paint+o.dark+o.lamp+o.glass+o.wheel;if(!n)return false;if(o.wheel)return false;if(/^wind|^mir.*g$/.test(id))return true;if(o.lamp+o.glass>0)return false;return /^door/.test(id)?o.paint/n>=0.95:true;}
// 試貼一片看看貼到什麼，再拿掉
function r17Fitter(id,M){const sp=R17_SPOT.find(x=>x.id===id);return h=>sp.k.every(k=>{const m=r17Decal(k,h,r17Size({id,kind:k,h}),0,M,id),ok=r17FitOk(id,m);m.parent.remove(m);m.geometry.dispose();return ok;});}
// 高度、角度試幾種：先要貼對東西，再挑貼得最滿的（各車款的飾條高度不同）
function r17PlaceGood(id,M,S,W){const h=r17PlaceRaw(id,M,S,W);return h&&r17InBox(r17PartBox(id,S),h.pl,0.02)?h:null;}
// 試的順序：正常大小、角落 45 度或偏正面 → 小一號 → 高一點 → 整片貼在正面
function r17Cands(id,S){const nar=S&&(/^bF/.test(id)?S.wF:S.wR)<S.wb;   // 擋泥板比保險桿寬：從側面會被擋住，先貼在偏正面
 const Z=nar?[2,1]:[0,1];const V=[],add=(D,Z,k)=>{for(const z of Z)for(const d of D)V.push([d,z,k]);};
 if(/^bR/.test(id)){add([0,0.06,-0.07,0.12],Z,1);add([0,0.06,-0.07,0.12],Z,0.66);add([0.19,0.25],Z,1);add([0,0.06,0.12,0.19],[2],1);add([0,0.06,0.12,0.19],[2],0.66);}
 else if(/^bF/.test(id)){add([0,0.1,-0.08,0.18],Z,1);add([0,0.1,-0.08,0.18],Z,0.66);add([0,0.1,-0.08,0.18],[2],1);add([0,0.1,-0.08],[2],0.66);}
 else if(/^(sill|skirt)/.test(id))add([0,0.05,0.1,-0.05,0.16],[0],1);else if(/^door/.test(id))add([0],[0,0.1,0.2,0.32,0.45,0.55],1);return V;}
function r17PlaceRaw(id,M,S,W){const V=r17Cands(id,S);S.dy=S.dz=0;if(!V.length)return r17Place(id,M,S,W);let best=null,bt=-1e9,bk=1;const sp=R17_SPOT.find(x=>x.id===id);
 for(const[dy,dz,sc]of V){if(best&&sc<bk)break;S.dy=dy;S.dz=dz;const h=r17Place(id,M,S,W);if(!h||!r17InBox(r17PartBox(id,S),h.pl,0.02))continue;if(sc!==1)h.sc=sc;let t=0,ok=true;for(const k of sp.k){const m=r17Decal(k,h,r17Size({id,kind:k,h}),0,M,id);t+=m.userData.tri/sp.k.length;if(!r17FitOk(id,m)||m.userData.tri<26)ok=false;m.parent.remove(m);m.geometry.dispose();if(!ok)break;}
  if(!ok)continue;if(t>bt){bt=t;best=h;bk=sc;}if(t>=70)break;}S.dy=S.dz=0;return best;}
// 貼一片：照車殼的面投影成小網格（格點往車身打射線，打不到或差太多的不畫）→ 不會浮在半空、不會超出車身；輪框是平面，直接貼一片
const R17_VS=new THREE.Vector3();
function r17Decal(kind,h,size,roll,M,id){const n=h.n,up=Math.abs(n.y)>0.9?new THREE.Vector3(0,0,1).transformDirection(car.matrixWorld):new THREE.Vector3(0,1,0);const u=new THREE.Vector3().crossVectors(up,n).normalize(),v=new THREE.Vector3().crossVectors(n,u).normalize();
 {const c=Math.cos(roll||0),q=Math.sin(roll||0),u0=u.clone();u.multiplyScalar(c).addScaledVector(v,q);v.multiplyScalar(c).addScaledVector(u0,-q);}
 const wd=size,hd=id==='seam'?0.014:size*(id==='tailLo'?0.14:id==='scufR'?0.36:/^(sill|skirt)/.test(id||'')?0.36:kind==='shine'?0.35:kind==='scr'||kind==='rash'||kind==='scuff'?0.6:1),flat=!!h.wheel,NX=flat?1:id==='seam'?24:9,NY=flat||id==='seam'?1:6,lim=id==='seam'?0.4:Math.max(0.05,size*0.3),v0=id==='tailLo'?0.344:0,v1=id==='tailLo'?0.719:1;   // 尾門下緣：只用貼圖裡真的有刮痕線的那一段，線才會緊貼下緣
 const par=h.wheel?(h.wheel.children[0]||h.wheel):h.o;par.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(par.matrixWorld).invert(),p0=h.p.clone().applyMatrix4(inv);
 const own={paint:0,dark:0,lamp:0,glass:0,wheel:0},WS=flat?null:r17WheelSet();const L=(M||r17Meshes()).filter(o=>o===h.o||!r17IsGlass(o)),pos=[],nor=[],uv=[],idx=[],okV=[],rc=new THREE.Raycaster(),dn=n.clone().negate(),w=new THREE.Vector3(),nn=new THREE.Vector3();
 for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++){const a=(i/NX-.5)*wd,b=(j/NY-.5)*hd;w.copy(h.p).addScaledVector(u,a).addScaledVector(v,b);let ok=true;nn.copy(n);
  if(!flat){rc.set(R17_VS.copy(w).addScaledVector(n,lim+0.02),dn);rc.near=0;rc.far=2*lim+0.04;const t=rc.intersectObjects(L,false)[0];if(t&&t.face){nn.copy(t.face.normal).transformDirection(t.object.matrixWorld);if(nn.dot(n)<0)nn.negate();ok=nn.dot(n)>0.25;w.copy(t.point);if(ok){const A=t.object.geometry.attributes.pm;own[WS.has(t.object)?'wheel':r17IsGlass(t.object)?'glass':!A?'lamp':(A.getX(t.face.a)+A.getX(t.face.b)+A.getX(t.face.c))/3>0.5?'paint':'dark']++;}}else ok=false;}
  w.addScaledVector(nn,flat?0.008:0.005).applyMatrix4(inv).sub(p0);pos.push(w.x,w.y,w.z);nn.transformDirection(inv);nor.push(nn.x,nn.y,nn.z);uv.push(i/NX,v0+(v1-v0)*j/NY);okV.push(ok);}
 for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const a=j*(NX+1)+i,b=a+1,c=a+NX+1,d=c+1;if(okV[a]&&okV[b]&&okV[d])idx.push(a,b,d);if(okV[a]&&okV[d]&&okV[c])idx.push(a,d,c);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);
 const m=new THREE.Mesh(g,r17Mat(kind));m.userData.r17=1;m.userData.tri=idx.length/3;if(!flat)m.userData.own=own;m.renderOrder=3;m.frustumCulled=false;m.position.copy(p0);par.add(m);return m;}
const R17_SZ={tailLo:.4,scufR:.32,mirL:.17,mirR:.17,mirLg:.13,mirRg:.13,sillL:.36,sillR:.36,skirtL:.38,skirtR:.38};
function r17Size(s){let z=R17_SZ[s.id]||R17_SIZE[s.kind]||.2;if(s.h&&s.h.r)z=Math.min(z,s.h.r*0.85);return z*(s.h&&s.h.sc||1);}
// 行李廂蓋下緣的接縫線（只給保險桿也是烤漆的車；這關才畫，純貼花）
function r17Seam(M){const S=R17.shape;if(!S||S.edgeHow!=='plate')return;const h=r17Ray(M,[0.0,S.edge,S.z0-1.2],[0.0,S.edge,S.z1]);if(!h||h.pl.z>S.z0+0.6)return;const m=r17Decal('seam',h,S.wb*1.5,0,M,'seam');R17.decals.push(m);}
function r17ClearDecals(){for(const m of R17.decals){if(m.parent)m.parent.remove(m);m.geometry.dispose();}R17.decals.length=0;for(const s of R17.spots)s.mesh=null;for(const s of R17.decoys)s.mesh=null;}
// 產生這次的舊傷：4～5 處（至少 1 個陷阱點、最多 2 個），加 2 個「不是傷」的（泥巴、反光）
function r17Gen(seed){R17.seed=seed;const R=r17Rng(seed);const M=r17Meshes(),W=r17WheelSet(),S=r17Shape(M,W);R17.shape=S;r17ClearDecals();
 const cands=[];R17.cand={};for(const sp of R17_SPOT){let h=null;try{h=r17PlaceGood(sp.id,M,S,W);}catch(e){r17Log(e,'place '+sp.id);}if(h){cands.push({sp,h});R17.cand[sp.id]=h;}}
 const sh=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
 const traps=sh(cands.filter(c=>c.sp.trap)),norm=sh(cands.filter(c=>!c.sp.trap));const dif=r17Diff();const N=dif==='easy'?(R()<0.5?3:4):(R()<0.5?4:5),nT=Math.min(traps.length,dif==='easy'?1:dif==='real'?(R()<0.5?2:3):(R()<0.5?1:2));const pick=[],used=new Set();
 // 舊傷一定要看得到：貼不滿（太靠邊、縫太多）的位置不選
 const good=c=>{c.kind=c.sp.k[Math.floor(R()*c.sp.k.length)];c.roll=(R()-.5)*(/^(sill|skirt|tail|scuf)/.test(c.sp.id)?0.08:0.5);try{const m=r17Decal(c.kind,c.h,r17Size({id:c.sp.id,kind:c.kind,h:c.h}),c.roll,M,c.sp.id),n=m.userData.tri,fit=c.h.wheel||r17FitOk(c.sp.id,m);m.parent.remove(m);m.geometry.dispose();return fit&&n>=(c.h.wheel?2:26);}catch(e){return false;}};
 const far=c=>pick.every(q=>q.h.pl.distanceTo(c.h.pl)>0.32);   // 短的車：後保險桿角和尾門下緣可能疊在一起，太近的不同時選
 for(const c of traps){if(pick.length>=nT)break;if(used.has(c.sp.g)||!far(c)||!good(c))continue;used.add(c.sp.g);pick.push(c);}
 for(const c of norm){if(pick.length>=N)break;if(used.has(c.sp.g)||!far(c)||!good(c))continue;used.add(c.sp.g);pick.push(c);}
 R17.spots=pick.map(c=>({id:c.sp.id,sp:c.sp,kind:c.kind,roll:c.roll,h:c.h,mesh:null}));
 const sdM=R()<0.5?'L':'R';R17.decoys=[];for(const[k,id]of[['mud','mud'+sdM],['shine','shine'+(sdM==='L'?'R':'L')]]){let h=null;try{h=r17Place(id,M,S,W);}catch(e){}if(h)R17.decoys.push({id,kind:k,h,mesh:null});}
 r17ApplyDecals();return R17.spots.length;}
function r17ApplyDecals(){r17ClearDecals();if(!car)return;const M=r17Meshes();for(const s of R17.spots){if(s.lost)continue;try{s.mesh=r17Decal(s.kind,s.h,r17Size(s),s.roll,M,s.id);R17.decals.push(s.mesh);}catch(e){r17Log(e,'decal');}}
 try{r17Seam(M);}catch(e){r17Log(e,'seam');}
 for(const d of R17.decoys){if(d.lost)continue;try{d.mesh=r17Decal(d.kind,d.h,R17_SIZE[d.kind],0,M);R17.decals.push(d.mesh);}catch(e){}}}
// 換車殼（畫質改變等）後：同一組位置重新找表面再貼
function r17Reapply(){if(!R17.spots.length||!car)return;const M=r17Meshes(),W=r17WheelSet(),S=r17Shape(M,W);R17.shape=S;
 R17.cand={};for(const sp of R17_SPOT){const h=r17PlaceGood(sp.id,M,S,W);if(h)R17.cand[sp.id]=h;}for(const s of R17.spots){const h=R17.cand[s.id];s.lost=!h;if(h)s.h=h;}for(const d of R17.decoys){const h=r17Place(d.id,M,S,W);d.lost=!h;if(h)d.h=h;}   // 找不到新的表面就不貼，不留浮在半空的舊貼花
 r17ApplyDecals();}
{const _rb=rebuildPlayerCar;rebuildPlayerCar=function(){const had=R17.decals.length>0;if(had)r17ClearDecals();const r=_rb.apply(this,arguments);try{if(had&&r17Lv())r17Reapply();}catch(e){r17Log(e,'reapply');}return r;};}
/* ---------- 浮層（櫃台、繞車、車內、還車、結算共用一個 #r17） ---------- */
function r17El(){let el=$('r17');if(el)return el;el=gameEl('div','r17',null,$('app'));el.id='r17';el.hidden=true;el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');
 el.innerHTML='<div class="r17-top" id="r17Top"></div><div class="r17-stage" id="r17Stage"><div class="r17-lbls" id="r17Lbls"></div><div class="r17-toasts" id="r17Toasts" aria-live="polite"></div><div class="r17-shud" id="r17SHud"></div></div><div class="r17-bot" id="r17Bot"></div><div class="r17-sheetw" id="r17Sheet"></div><div class="r17-flash" id="r17Flash"></div>';
 el.addEventListener('pointerdown',e=>e.stopPropagation());r17StageInput($('r17Stage'));return el;}
function r17Mode(m){const el=r17El();el.className='r17 r17-'+m;el.hidden=false;for(const o of['menu','brief','result','pause','demoEnd'])if($(o))$(o).hidden=true;$('hud').hidden=true;
 const st=m==='walk'||m==='check';R17.cam.on=st;$('r17Stage').hidden=!st;$('r17Top').hidden=!st;$('r17Bot').hidden=!st;$('r17Sheet').hidden=st;
 try{const pr=st?Math.min(QL.pr,2):Math.min(QL.pr,1);if(Math.abs(renderer.getPixelRatio()-pr)>0.01)renderer.setPixelRatio(pr);}catch(e){}
 if(!st)r17CamOff();}
function r17Hide(){const el=$('r17');if(el)el.hidden=true;R17.cam.on=false;r17CamOff();R17.tRun=false;}
function r17Sheet(html){r17Mode('sheet');const s=$('r17Sheet');s.innerHTML='<div class="r17-sh">'+html+'</div>';s.scrollTop=0;return s;}
function r17Toast(t,cls,ms){const box=$('r17Toasts');if(!box)return;const d=gameEl('div','r17-toast '+(cls||''),null,box);d.textContent=t;while(box.children.length>3)box.firstChild.remove();setTimeout(()=>d.classList.add('out'),ms||1900);setTimeout(()=>d.remove(),(ms||1900)+450);}
function r17Head(i){return '<div class="r17-eb">'+r17E(r17F(R17_UI.stepOf,[i+1,r17t(R17_STEPN[i])]))+'</div>';}
function r17Brand(sub){return '<div class="r17-brand"><span class="r17-logo" aria-hidden="true"></span><span><b data-noi18n lang="ja">'+R17_UI.brand+'</b><small>'+R17_UI.brandEn+' '+r17E(r17t(R17_UI.fict))+'</small>'+(sub?'<small>'+r17E(r17t(sub))+'</small>':'')+'</span></div>';}
/* ---------- 簡介頁：5 步時間軸、預約內容、スタンプカード、「出發去櫃台」「只練還車」 ---------- */
const R17_STC=R17T('完','✓');
function r17Stamps(n,big,neu){let h='<div class="r17-stamps'+(big?' big':'')+'">';for(let i=0;i<5;i++)h+='<span class="'+(i<n?(big&&!(neu&&i===n-1)?'on old':'on'):'')+'">'+(i<n?'<i>'+r17E(r17t(R17_STC))+'</i>':(i+1))+'</span>';return h+'</div>';}
function r17CarName(k){k=k||settings.car;try{const G=GCARS[k];return G&&G.n?r17t(G.n):k;}catch(e){return k;}}
function r17BriefDeco(){const sh=$('brief')&&$('brief').querySelector('.sheet');if(!sh)return;let box=$('r17Brief');const on=r17Lv()&&state==='brief';const go=$('brGo');
 if(!on){if(box)box.remove();const b2=$('r17Go');if(b2)b2.parentNode.remove();if(go)go.style.display='';return;}
 if(!box){box=gameEl('div','r17-brief',null,null);box.id='r17Brief';const g=$('brGoal');(g||sh.firstChild).after(box);}
 const n=Math.min(5,R17.store.stamps.length);
 box.innerHTML='<div class="r17-bcar">'+r17Brand(R17_UI.office)+'<div class="r17-resv"><b>'+r17E(r17t(R17_UI.resv))+'</b><span>'+r17E(r17t(R17_UI.resvTxt))+'</span><span>'+r17E(r17F(R17_UI.resvCar,[r17CarName()]))+'</span></div></div>'+
  '<ol class="r17-tl">'+R17_UI.steps.map((t,i)=>{const ev=i===3&&R17_EV[settings.car];return'<li><i>'+(i+1)+'</i><b>'+r17E(r17t(ev?R17_EVC.step:t))+'</b><small>'+r17E(r17t(ev?R17_EVC.sub:i===2&&R17_EV[settings.car]?R17_EVC.sub3:R17_UI.stepSub[i]))+'</small></li>';}).join('')+'</ol>'+
  '<div class="r17-perf">'+r17E(r17t(R17_UI.perfect))+'</div><div class="r17-scard"><b data-noi18n lang="ja">'+R17_UI.stampCard+'</b>'+r17Stamps(n)+'<small>'+r17E(r17F(R17_UI.stampN,[n]))+'</small>'+(n>=5?'<button type="button" class="btn" id="r17CertB">'+r17E(r17t(R17_UI.certBtn))+'</button>':'')+'</div>';
 const cb=$('r17CertB');if(cb)cb.addEventListener('click',e=>{e.stopPropagation();r17CertOpen('brief');});
 if(go){go.style.display='none';let row=$('r17Go');if(!row){const w=gameEl('div','r17-goact',null,null);w.innerHTML='<button type="button" class="btn primary" id="r17Go"></button><button type="button" class="btn" id="r17Pick"></button><button type="button" class="btn" id="r17Ret"></button>';go.parentNode.appendChild(w);
   $('r17Go').addEventListener('click',e=>{e.stopPropagation();r17Begin('full');});$('r17Ret').addEventListener('click',e=>{e.stopPropagation();r17Begin('ret');});$('r17Pick').addEventListener('click',e=>{e.stopPropagation();r17Begin('pick');});}
  $('r17Go').textContent=r17t(R17_UI.go);$('r17Ret').textContent=r17t(R17_UI.retOnly);$('r17Pick').textContent=r17t(R17_UI.pickOnly);}}
// 電動車：加油相關的說明換成電動車的；換車後回到簡介也更新
const R17_BASE={short:G17R.short,scene:G17R.scene,goal:G17R.goal,tip:G17R.tips[2],say:G17R.zones[2].say};
{const E=(a,z1,z2,e1,e2)=>R17T(a.replace(z1,z2),R17_EN[a].replace(e1,e2));R17_EVC.short=E(G17R.short,'開一段加滿油，','開一段路（電動車不用加油），','drive a stretch, fill up and return','drive a stretch (no fuel for an electric car) and return');R17_EVC.scene=E(G17R.scene,'在左側的自助加油站加滿，','經過左側的加油站（電動車不用加油），','fill up at the self-service station on the left,','pass the gas station on the left (no fuel for an electric car),');}
function r17EvTexts(){const ev=!!R17_EV[settings.car];G17R.short=G17R.lede=ev?R17_EVC.short:R17_BASE.short;G17R.scene=ev?R17_EVC.scene:R17_BASE.scene;G17R.goal=ev?R17_EVC.goal:R17_BASE.goal;G17R.tips[2]=ev?R17_EVC.tip:R17_BASE.tip;G17R.zones[2].say=ev?R17_EVC.pass:R17_BASE.say;R17.briefCar=settings.car;}
{const _cc=gameCarPickClose;gameCarPickClose=function(){const r=_cc.apply(this,arguments);try{if(state==='brief'&&r17Lv()&&!R17.phase&&R17.briefCar!==settings.car)openBrief(levelIdx);}catch(e){r17Log(e,'car pick');}return r;};}
{const _ob=openBrief;openBrief=function(i){const lv=LEVELS[i];if(lv&&lv.key==='rent17'){r17Reset();r17EvTexts();}else if(R17.phase){r17Reset();}const r=_ob.apply(this,arguments);try{r17BriefDeco();}catch(e){r17Log(e,'brief');}return r;};}
{const _om=openMenu;openMenu=function(){try{r17Reset();}catch(e){}const r=_om.apply(this,arguments);try{r17BriefDeco();}catch(e){}return r;};}
function r17Reset(){r17Hide();r17ClearDecals();R17.spots=[];R17.decoys=[];R17.phase=null;R17.ready=false;R17.fuelOpen=false;r17StaffOff();}
/* ---------- 開始：①櫃台 ---------- */
function r17Begin(mode){if(!r17Lv())return;if(typeof iapLvLocked==='function'&&iapLvLocked(levelIdx)){iapOpen(levelIdx);return;}try{initAudio();}catch(e){}
 R17.mode=mode==='ret'||mode==='pick'?mode:'full';Object.assign(R17,{found:{},photos:{},tapped:{},score:0,combo:0,lastFind:-9,traps:0,tLeft:R17_TLIM,tRun:false,hintN:0,hintId:null,egg:false,fuelMis:0,sum:null,ret:{etc:true},z:[0,0,0,0]});
 R17.desk={i:0,mis:0,plan:'cdw',ans:false};R17.inner={};
 // 上一場撞凹的車殼先還原（店裡的車是修好的），再找舊傷的位置
 try{if(typeof v21dReset==='function')v21dReset();}catch(e){r17Log(e,'dmg reset');}try{if(typeof c161Reset==='function')c161Reset('rent');}catch(e){r17Log(e,'crash reset');}try{resetSim();}catch(e){}
 const seed=R17.seedNext!=null?R17.seedNext:(Date.now()%100000)+1;R17.seedNext=null;try{r17Gen(seed);}catch(e){r17Log(e,'gen');}
 if(R17.mode==='ret'){for(const s of R17.spots)R17.found[s.id]=1;r17Go();return;}
 if(R17.mode==='pick'){r17WalkOpen();return;}
 R17.phase='desk';r17DeskShow();}
function r17DeskShow(){const D=R17.desk,Q=R17_DESK[D.i];D.ans=false;
 const opts=Q.o.map((o,i)=>'<button type="button" class="btn svc-opt" data-i="'+i+'">'+r17E(r17t(o))+'</button>').join('');
 r17Sheet(r17Head(0)+'<div class="r17-desk">'+r17Brand(R17_UI.office)+'<div class="r17-staff"><span class="r17-av" aria-hidden="true"></span><div class="svc-scr"><div class="svc-jp" data-noi18n lang="ja">'+Q.jp+'</div><div class="svc-gl">'+r17E(r17t(Q.gl))+'</div></div></div>'+
  '<div class="r17-prog"><span style="width:'+Math.round(100*D.i/3)+'%"></span></div><h3 class="svc-q">'+r17E(r17t(Q.q))+'</h3><div class="svc-opts">'+opts+'</div><div class="svc-x" id="r17X" hidden></div>'+
  '<div class="actions"><button type="button" class="btn primary" id="r17Next" hidden>'+r17E(r17t(D.i<2?R17_UI.next:R17_UI.toCar))+'</button><button type="button" class="btn" id="r17Back">'+r17E(r17t(R17_UI.back))+'</button></div></div>');
 document.querySelectorAll('#r17Sheet .svc-opt').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();r17DeskPick(+b.dataset.i);}));
 $('r17Next').addEventListener('click',e=>{e.stopPropagation();r17DeskNext();});$('r17Back').addEventListener('click',e=>{e.stopPropagation();r17Cancel();});}
function r17DeskPick(i){const D=R17.desk,Q=R17_DESK[D.i];if(D.ans)return false;const b=document.querySelector('#r17Sheet .svc-opt[data-i="'+i+'"]'),x=$('r17X');
 if(Q.plan){D.plan=R17_PLAN[i];D.ans=true;r17Sfx('ok');x.hidden=false;x.className='svc-x ok';x.innerHTML='<div class="svc-xt">'+r17E(r17t(Q.px[i]))+'</div>';document.querySelectorAll('#r17Sheet .svc-opt').forEach(o=>{o.disabled=true;});if(b)b.classList.add('good');$('r17Next').hidden=false;return true;}
 if(i!==Q.a){D.mis++;r17Sfx('bad');if(b){b.classList.add('bad');b.disabled=true;}x.hidden=false;x.className='svc-x bad';x.innerHTML='<div class="svc-v">'+r17E(r17t(R17_UI.bad))+'</div><div class="svc-xt">'+r17E(r17t((Q.xo&&Q.xo[i])||Q.x))+'</div>';return false;}
 D.ans=true;r17Sfx('ok');if(b)b.classList.add('good');x.hidden=false;x.className='svc-x ok';x.innerHTML='<div class="svc-v">'+r17E(r17t(R17_UI.ok))+'</div><div class="svc-xt">'+r17E(r17t(Q.x))+'</div>';
 document.querySelectorAll('#r17Sheet .svc-opt').forEach(o=>{o.disabled=true;});$('r17Next').hidden=false;return true;}
function r17DeskNext(){const D=R17.desk;if(!D.ans)return;D.i++;if(D.i<R17_DESK.length){r17DeskShow();return;}r17WalkOpen();}
function r17Cancel(){r17Hide();R17.phase=null;r17ClearDecals();try{openBrief(levelIdx);}catch(e){r17Log(e,'cancel');}}
/* ---------- ②取車檢查：3D 繞車（設計更新版：11 個部位要「看過」、蹲低／抬高／開門／放大、難度三段、車況確認表簽名） ---------- */
// 部位：編號、名稱、陷阱、代表點（＝舊傷可能出現的位置，用同一組射線算）
const R17_PART=[{n:1,t:R17T('前保險桿四角','Front bumper corners'),pts:['bFL','bFR']},{n:2,t:R17T('後保險桿四角','Rear bumper corners'),pts:['bRL','bRR']},
 {n:3,t:R17T('輪框','Wheel rims'),pts:['whFL','whFR','whRL','whRR']},{n:4,t:R17T('車門邊緣','Door edges'),pts:['doorL','doorR']},
 {n:5,t:R17T('側裙','Side skirts'),trap:1,pts:['skirtL','skirtR']},{n:6,t:R17T('後視鏡','Mirrors'),trap:1,pts:['mirL','mirR']},{n:7,t:R17T('車頂','Roof'),trap:1,pts:['roof']},
 {n:8,t:R17T('擋風玻璃小裂痕','Windshield chips'),trap:1,pts:['wind']},{n:9,t:R17T('尾門下緣','Tailgate lower edge'),trap:1,pts:['tailLo']},
 {n:10,t:R17T('後保險桿上緣防刮板','Rear bumper scuff plate'),trap:1,pts:['scufR']},{n:11,t:R17T('門檻踏板','Door sill plates'),trap:1,pts:['sillL','sillR']}];
const R17_W={viewed:R17T('部位看過','parts checked'),found:R17T('舊傷已拍','old marks shot'),door:R17T('開門','Open door'),gate:R17T('開尾門','Open tailgate'),zoom:R17T('放大','Zoom'),
 doorOn:R17T('車門打開（示意）：看門檻踏板','Door open (simplified): check the sill plate'),gateOn:R17T('尾門打開（示意）：從上往下看防刮板','Tailgate open (simplified): look down at the scuff plate'),
 seeing:R17T('看中','checking'),old:R17T('舊傷','damage'),trapKey:R17T('★＝陷阱點','★ = trap spot'),shots:R17T('已拍 {0} 張','{0} photos'),
 allViewedN:R17T('全部部位都看過 +{0}','All parts checked +{0}'),
 done:R17T('檢查完了 → 簽名','Done → sign'),signT:R17T('在車況確認表上簽名','Sign the condition sheet'),signP:R17T('店員和你一起確認表上記的舊傷，沒問題就簽名（用手指寫）。','You and the clerk confirm the marks on the sheet. If it\'s right, sign with your finger.'),
 signHere:R17T('在這裡簽名','Sign here'),signOk:R17T('簽好了 → 車內確認','Signed → cabin check'),redo:R17T('重寫','Clear'),staffAsk:'こちらにご署名をお願いします',askGl:R17T('麻煩在這裡簽名','Please sign here'),staffOk:'確認しました。いってらっしゃいませ',staffGl:R17T('確認好了，路上小心','All confirmed. Have a safe trip'),
 noMark:R17T('沒有記錄舊傷','No marks recorded'),timeB:R17T('時間加分 +{0}','Time bonus +{0}'),diff:R17T('難度：{0}','Difficulty: {0}'),diffN:{easy:R17T('新手（顯示部位）','Beginner (parts shown)'),std:R17T('標準','Standard'),real:R17T('真實（不提示）','Realistic (no hints)')}};
const R17_X={how:R17T('{0}：按「{1}」看','{0}: press “{1}” to check'),turn:R17T('{0}：轉到看得到的那一側','{0}: turn to the side where you can see it'),mirG:R17T('站到車門旁往前看鏡面','standing by the door and looking forward at the mirror'),other:R17T('換個方向看','another angle'),closer:R17T('靠近一點','closer'),unseen:R17T('還有部位沒看過','Some parts haven\'t been checked'),fuelGo:R17T('拿收據，開去還車','Take the receipt and drive to the return')};
const R17_PARTOF={};R17_PART.forEach(p=>p.pts.forEach(id=>{R17_PARTOF[id]=p.n;}));R17_PARTOF.mirLg=6;R17_PARTOF.mirRg=6;
function r17Diff(){const d=settings&&settings.diff;return d==='easy'||d==='real'?d:'std';}
function r17WalkOpen(){R17.phase='walk';R17.hintZ=null;R17.timeBonus=0;r17Mode('walk');const C=R17.cam;const d0=r17Dist0();Object.assign(C,{az:0.75,azT:0.75,y:1.55,yT:1.55,dist:d0,distT:d0,zoom:false,open:null,focus:null,fc:null});
 R17.view={};R17.dwell={};R17.howSaid={};R17.idleT=0;R17.partOk={};for(const P of R17_PART)if(!P.pts.some(id=>r17PL(id)))R17.partOk[P.n]='na';R17.allViewBonus=false;R17.vT=0;const D=r17Diff();
 $('r17Top').innerHTML='<div class="r17-tl2"><div class="r17-eb2"><b data-noi18n lang="ja">'+R17_UI.brand+'</b> '+r17E(r17t(R17_UI.office))+' '+r17E(r17t(R17_UI.fict))+'</div><h2>'+r17E(r17t(R17_UI.walkT))+'</h2></div>'+
  (D==='real'?'':'<div class="r17-cnt"><b id="r17VCnt"></b><small>'+r17E(r17t(R17_W.viewed))+'</small></div>')+'<div class="r17-cnt g"><b id="r17Cnt"></b><small>'+r17E(r17t(R17_W.found))+'</small></div>';
 $('r17SHud').innerHTML='<span class="r17-drag">'+r17E(r17t(R17_UI.drag))+'</span><span class="r17-time" id="r17Time"></span><span class="r17-mode" id="r17ModeL" hidden></span>';
 $('r17Bot').innerHTML='<div class="r17-views"><button type="button" class="btn r17-v" data-v="D" aria-pressed="false">'+r17E(r17t(R17_UI.vLo))+'</button><button type="button" class="btn r17-v" data-v="H" aria-pressed="false">'+r17E(r17t(R17_UI.vHi))+'</button>'+
  '<button type="button" class="btn r17-v" data-v="O" aria-pressed="false" id="r17OpenB">'+r17E(r17t(R17_W.door))+'</button><button type="button" class="btn r17-v" data-v="Z" aria-pressed="false">'+r17E(r17t(R17_W.zoom))+'</button></div>'+
  '<div class="r17-sheetc"><div class="r17-ct"><b>'+r17E(r17t(R17_UI.sheet))+'</b><small>'+(D==='real'?r17E(r17F(R17_W.diff,[r17t(R17_W.diffN.real)])):r17E(r17t(R17_W.trapKey)))+'</small></div><div class="r17-parts" id="r17Parts"'+(D==='real'?' hidden':'')+'></div></div>'+
  '<div class="r17-photos"><span id="r17ShotN"></span><div id="r17Photos"></div></div>'+
  '<div class="r17-act"><button type="button" class="btn" id="r17Hint">'+r17E(r17t(R17_UI.hint))+'</button><button type="button" class="btn primary" id="r17Done">'+r17E(r17t(R17_W.done))+'</button></div>';
 $('r17Bot').querySelectorAll('.r17-v').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();r17View(b.dataset.v);}));
 $('r17Parts').addEventListener('click',e=>{const d=e.target.closest&&e.target.closest('.r17-pt');if(!d)return;e.stopPropagation();const P=R17_PART.find(x=>String(x.n)===d.querySelector('i').textContent);if(P&&R17.partOk[P.n]!=='na'&&R17.partOk[P.n]!==true){r17Toast(r17HowTo(P),'info',2400);r17Sfx('tap');}});
 $('r17Hint').addEventListener('click',e=>{e.stopPropagation();r17Hint();});$('r17Done').addEventListener('click',e=>{e.stopPropagation();r17WalkDone(false);});
 R17.tRun=true;R17.tLast=performance.now();r17WalkSync();}
function r17H(){return(R17.shape&&R17.shape.y1)||1.5;}
function r17Dist0(){const S=R17.shape||{z0:-2.1,z1:2.1};const len=(S.z1||2.1)-(S.z0||-2.1);return clamp(len*(camera.aspect<0.9?1.62:1.35),5.2,8.6);}
function r17PL(id){const s=R17.spots.find(x=>x.id===id);if(s)return s.h;return R17.cand&&R17.cand[id];}
const r17HiOn=()=>{const C=R17.cam;return!C.open&&C.yT>Math.max(r17H()+0.3,1.8);};
const R17_ZD=3.6,R17_HD=5,R17_LD=6.2;   // 放大：真的靠近到車身中心 3.6 m（到車門約 2.7 m）；抬高：最遠 5 m，車頂才看得清楚
function r17BaseD(){return R17.cam.zoom?R17_ZD:r17Dist0();}
function r17View(v){const C=R17.cam,H=r17H();
 if(v==='H'){const on=!r17HiOn();if(C.open)C.focus=null;C.open=null;C.yT=on?H+2.1:1.55;C.distT=on?Math.min(r17BaseD(),R17_HD):r17BaseD();}
 else if(v==='D'){const was=C.open;if(C.open)C.focus=null;C.open=null;C.yT=C.yT<0.8&&!was?1.55:0.42;C.distT=C.yT<0.8?Math.min(r17BaseD(),R17_LD):r17BaseD();}
 else if(v==='Z'){C.zoom=!C.zoom;if(!C.open&&!C.focus)C.distT=C.zoom?R17_ZD:r17HiOn()?Math.min(r17Dist0(),R17_HD):r17Dist0();}
 else if(v==='O'){if(C.open){C.open=null;C.focus=null;C.yT=1.55;C.distT=r17BaseD();}else{const rear=r17HasGate()&&Math.abs(wrapA(C.az-Math.PI))<0.9;const id=rear?'scufR':(Math.sin(C.az)>=0?'sillL':'sillR');const h=r17PL(id)||r17PL(rear?'tailLo':(id==='sillL'?'skirtL':'skirtR'));
   C.open=rear?'gate':'door';C.openSide=Math.sin(C.az)>=0?1:-1;if(h){C.focus=h.pl.clone();const zc=((R17.shape.z0||-2)+(R17.shape.z1||2))/2;C.azT=C.az+wrapA((rear?Math.PI:C.openSide*Math.PI/2+(h.pl.z>zc?0.35*C.openSide:-0.35*C.openSide))-C.az);}
   C.yT=rear?H+0.7:0.5;C.distT=rear?2.6:2.1;}}
 r17Sfx('tap');r17HBtn();}
function r17HBtn(){const C=R17.cam,H=r17H();const st={D:C.yT<0.8&&!C.open,H:r17HiOn(),O:!!C.open,Z:!!C.zoom};document.querySelectorAll('#r17Bot .r17-v').forEach(b=>{const on=!!st[b.dataset.v];b.setAttribute('aria-pressed',String(on));b.classList.toggle('on',on);});
 const ob=$('r17OpenB');if(ob){const rear=C.open?C.open==='gate':r17HasGate()&&Math.abs(wrapA(C.az-Math.PI))<0.9;const t=r17t(rear?r17GateT():R17_W.door);if(ob.textContent!==t)ob.textContent=t;}
 const ml=$('r17ModeL');if(ml){ml.hidden=!C.open;if(C.open)ml.textContent=r17t(C.open==='gate'?(R17_RN[r17Rear()]||{}).on||R17_W.gateOn:R17_W.doorOn);}const stg=$('r17Stage');if(stg)stg.classList.toggle('r17-open',!!C.open);}
// 相機：圍著車轉（az 從車頭往左轉為正）、高度 y（車的座標）、距離；舞台中心對準車（setViewOffset 把畫面中心移到可見區）
function r17CamOff(){const C=R17.cam;if(C.vo){try{camera.clearViewOffset();camera.updateProjectionMatrix();}catch(e){}C.vo=false;}}
// 鏡頭不能進到車裡：轉著看整台車時，離中心至少「半車長×|cos|＋半車寬×|sin|＋0.7 m」；對準某一點時，從那一點往外走到離開車身外框＋0.7 m；開尾門多留 0.8 m。升到車頂以上就不用
function r17MinD(S,C,f,az){const hl=((S.z1||2)-(S.z0||-2))/2,hw=S.wb||0.85,m=0.7,sx=Math.sin(az),cz=Math.cos(az),zc=((S.z0||-2)+(S.z1||2))/2;
 const tx=Math.abs(sx)>1e-3?(hw+m-f.x*Math.sign(sx))/Math.abs(sx):1e9,tz=Math.abs(cz)>1e-3?(cz>0?(S.z1||2)+m-f.z:f.z-(S.z0||-2)+m+(C.open==='gate'?0.8:0))/Math.abs(cz):1e9;
 return{hard:Math.max(0,Math.min(tx,tz)),soft:C.focus?0:hl*Math.abs(cz)+hw*Math.abs(sx)+m};}
function r17CamStep(dt){const C=R17.cam,S=R17.shape||{y1:1.5,z0:-2,z1:2},H=S.y1||1.5,k=clamp(dt*5,0,1);
 C.yT=clamp(C.yT,0.36,H+2.6);const hi=C.yT>H+0.45;if(hi&&!C.focus&&!C.open)C.distT=Math.min(C.distT,R17_HD);C.distT=clamp(C.distT,1.6,10);C.az+=wrapA(C.azT-C.az)*k;C.y+=(C.yT-C.y)*k;
 const zc=((S.z0||-2)+(S.z1||2))/2,sl=((S.z1||2)-(S.z0||-2))/2*(C.zoom?0.55:C.yT<0.8?0.45:0);const tg=C.focus?C.focus:new THREE.Vector3(0,clamp(C.y<0.9?0.5:C.y>H+0.4?H*0.75:H*(0.45+(C.zoom?0.22*Math.pow(Math.max(0,Math.cos(C.az)),3):0)),0.3,H),zc+sl*Math.cos(C.az));if(!C.fc)C.fc=tg.clone();C.fc.lerp(tg,k);   // 放大從車頭看：對準擋風玻璃的高度
 const mn=r17MinD(S,C,C.fc,C.az);if(!hi)C.distT=Math.max(C.distT,mn.soft-sl*Math.cos(C.az)*Math.cos(C.az));C.dist+=(C.distT-C.dist)*k;const up=clamp((C.y-H-0.3)/0.6,0,1);C.dist=Math.max(C.dist,mn.hard*(1-up));
 return new THREE.Vector3(C.fc.x+Math.sin(C.az)*C.dist,C.y,C.fc.z+Math.cos(C.az)*C.dist);}
function r17Fov(){const p=camera.aspect<0.9;return R17.cam.zoom?(p?44:34):(p?64:48);}
function r17CamFrame(dt){const C=R17.cam;if(!C.on||!car){r17CamOff();return;}const lp=r17CamStep(dt);
 car.updateMatrixWorld(true);camera.position.copy(car.localToWorld(lp));camera.lookAt(car.localToWorld(C.fc.clone()));camera.fov=r17Fov();
 const st=$('r17Stage'),cv=renderer.domElement;if(st&&cv){const a=cv.getBoundingClientRect(),b=st.getBoundingClientRect();if(a.width>0&&b.height>0){const x=a.width/2-((b.left+b.right)/2-a.left),y=a.height/2-((b.top+b.bottom)/2-a.top);camera.setViewOffset(a.width,a.height,x,y,a.width,a.height);C.vo=true;}}
 camera.updateProjectionMatrix();camera.updateMatrixWorld();try{sky.position.copy(camera.position);}catch(e){}
 if(R17.phase==='walk'){if(R17.tRun){const now=performance.now(),d=Math.min(0.25,(now-R17.tLast)/1000);R17.tLast=now;const was=R17.tLeft;R17.tLeft=Math.max(0,R17.tLeft-d);if(was>0&&R17.tLeft<=0)r17Toast(r17t(R17_UI.timeUp),'warn',3200);}
  R17.vT+=dt;if(R17.vT>0.1){r17ViewTick(R17.vT);R17.vT=0;}r17Labels();r17TimeSync();}
 else if(R17.phase==='check')r17CheckFrame(dt);}
{const _uc=updateCamera;updateCamera=function(dt,attract){const r=_uc.apply(this,arguments);try{if(R17.cam.on)r17CamFrame(dt);else if(R17.cam.vo)r17CamOff();}catch(e){r17Log(e,'cam');}return r;};}
function r17TimeSync(){const t=$('r17Time');if(!t)return;const s=Math.ceil(R17.tLeft),txt=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');if(t.textContent!==txt)t.textContent=txt;t.classList.toggle('low',s<=15);}
// 觸控：單指拖曳＝轉、上下拖＝高低、兩指＝遠近、點一下＝拍照；拖曳會離開開門／開尾門
function r17StageInput(st){const P=new Map();let tap=null,pd=0;
 st.addEventListener('pointerdown',e=>{if(!R17.cam.on)return;e.preventDefault();try{st.setPointerCapture(e.pointerId);}catch(_){}P.set(e.pointerId,{x:e.clientX,y:e.clientY});if(P.size===1)tap={x:e.clientX,y:e.clientY,t:performance.now(),mv:0};else{tap=null;const a=[...P.values()];pd=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);}});
 st.addEventListener('pointermove',e=>{const p=P.get(e.pointerId);if(!p||!R17.cam.on||R17.phase!=='walk')return;const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;const C=R17.cam;
  if(P.size===1){if(tap)tap.mv+=Math.abs(dx)+Math.abs(dy);if(tap&&tap.mv<10)return;if(C.open||C.focus){C.open=null;C.focus=null;C.distT=C.zoom?R17_ZD:Math.max(C.distT,r17Dist0()*0.8);}C.azT-=dx*0.0085;C.yT+=dy*0.011;C.az=C.azT-wrapA(C.azT-C.az);r17HBtn();}
  else if(P.size===2){const a=[...P.values()],d=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);if(pd>0)C.distT*=pd/Math.max(20,d);pd=d;}});
 const up=e=>{if(!P.has(e.pointerId))return;P.delete(e.pointerId);if(tap&&P.size===0&&tap.mv<10&&performance.now()-tap.t<500&&R17.phase==='walk')r17Tap(e.clientX,e.clientY);if(P.size===0)tap=null;};
 st.addEventListener('pointerup',up);st.addEventListener('pointercancel',e=>{P.delete(e.pointerId);tap=null;});
 st.addEventListener('wheel',e=>{if(!R17.cam.on)return;e.preventDefault();R17.cam.distT*=e.deltaY>0?1.1:0.9;},{passive:false});}
function r17CamLocal(){return car.worldToLocal(camera.position.clone());}
// 視角條件：hi 抬高、lo 蹲低、low 稍低、near 靠近、zoom 靠近或放大、door 開門、gate 開尾門（尾門下緣：蹲低或開尾門）
function r17Need(sp,cl,dist){const H=r17H(),C=R17.cam;const nd=r17NeedOf(sp);if(!nd)return true;switch(nd){case'hi':return cl.y>H+0.45;case'lo':return cl.y<0.85;case'low':return cl.y<1.05;case'near':return dist<4.4;
 case'zoom':return C.zoom||dist<3.2;case'door':return C.open==='door';case'gate':return C.open==='gate';case'loGate':return cl.y<0.85||C.open==='gate';}return true;}
function r17WP(h){return car.localToWorld(h.pl.clone());}
function r17WN(h){return h.nl.clone().transformDirection(car.matrixWorld);}
function r17Occ(h,wp,M,sp){const nq=r17NeedOf(sp);if(sp&&((nq==='door'&&R17.cam.open==='door')||(nq==='gate'&&R17.cam.open==='gate')))return false;const cp=camera.position,dist=cp.distanceTo(wp);const rc=new THREE.Raycaster(cp,wp.clone().sub(cp).normalize(),0,dist+0.05);const hit=rc.intersectObjects(M,false)[0];
 if(!hit)return false;if(hit.distance>=dist-0.1)return false;if(hit.object===h.o)return hit.distance<dist-0.25;if(h.wheel){let p=hit.object;while(p&&p!==car){if(p===h.wheel)return false;p=p.parent;}}return true;}
function r17Scr(wp){const v=wp.clone().project(camera),a=renderer.domElement.getBoundingClientRect();return{x:a.left+(v.x+1)/2*a.width,y:a.top+(1-v.y)/2*a.height,z:v.z};}
// 「看過」：代表點在舞台中間 70%、夠近、面向相機、沒被擋住、視角條件成立，停 0.5 秒
// 回傳 true、false，或 'need'（在畫面裡，但要換個看法：蹲低、抬高、放大、開門）
function r17ViewOk(id,h,M,cl,stR){if(!h)return false;const wp=r17WP(h),dist=camera.position.distanceTo(wp);const sp=R17_SPOT.find(s=>s.id===id);
 const p=r17Scr(wp);if(p.z>1)return false;const mx=(stR.right-stR.left)*0.15,my=(stR.bottom-stR.top)*0.15;if(p.x<stR.left+mx||p.x>stR.right-mx||p.y<stR.top+my||p.y>stR.bottom-my)return false;
 const n=r17WN(h),to=camera.position.clone().sub(wp).normalize();if(n.dot(to)<0.12)return false;if(!r17Need(sp,cl,dist))return 'need';if(dist>(r17NeedOf(sp)==='near'?4.4:6.8))return false;return !r17Occ(h,wp,M,sp);}
// 卡住 8 秒沒有新進度，才提示這個部位要怎麼看（每個部位只說一次；真實難度不提示）；點清單的部位也會說
const r17GateT=()=>{const n=R17_RN[r17Rear()];return n&&n.open||R17_W.gate;};
function r17HowTo(P){const id=P.pts.find(q=>r17PL(q)&&!R17.view[q])||P.pts.find(q=>r17PL(q));const nd=r17NeedOf(R17_SPOT.find(x=>x.id===id));const b=nd==='hi'?R17_UI.vHi:nd==='lo'||nd==='low'||nd==='loGate'?R17_UI.vLo:nd==='near'||nd==='zoom'?R17_W.zoom:nd==='door'?R17_W.door:nd==='gate'?r17GateT():null;
 return b?r17F(R17_X.how,[r17Cap(r17t(r17PT(P))),r17t(b)]):r17F(R17_X.turn,[r17Cap(r17t(r17PT(P)))]);}
function r17ViewTick(dt){if(!car)return;const M=r17Meshes(),cl=r17CamLocal(),stR=$('r17Stage').getBoundingClientRect();R17.seeing={};let ch=false,hw=null;
 for(const P of R17_PART)for(const id of P.pts){if(R17.view[id])continue;const h=r17PL(id);if(!h){continue;}const vk=r17ViewOk(id,h,M,cl,stR);if(vk==='need'){R17.dwell[id]=0;hw=hw||(R17.howSaid[P.n]?null:P);}else if(vk){R17.seeing[P.n]=1;R17.dwell[id]=(R17.dwell[id]||0)+dt;if(R17.dwell[id]>=0.5){R17.view[id]=1;ch=true;}}else R17.dwell[id]=0;}
 for(const P of R17_PART){const need=P.pts.filter(id=>r17PL(id));if(!need.length){R17.partOk[P.n]='na';continue;}const ok=need.every(id=>R17.view[id]);if(ok&&R17.partOk[P.n]!==true){R17.partOk[P.n]=true;ch=true;if(r17Diff()!=='real'){r17Sfx('tap');}}}
 if(ch)R17.idleT=0;else R17.idleT=(R17.idleT||0)+dt;if(hw&&R17.idleT>8&&r17Diff()!=='real'){R17.idleT=2;R17.howSaid[hw.n]=1;r17Toast(r17HowTo(hw),'info',2800);}
 const all=R17_PART.every(P=>R17.partOk[P.n]===true||R17.partOk[P.n]==='na');if(all&&!R17.allViewBonus){R17.allViewBonus=true;R17.score+=300;if(r17Diff()!=='real')r17Toast(r17F(R17_W.allViewedN,[300]),'trap',2400);r17Sfx('star');ch=true;}
 r17WalkSync();}
function r17Tap(cx,cy){if(R17.phase!=='walk'||!car)return null;const M=r17Meshes(),cl=r17CamLocal();let best=null;
 const items=R17.spots.filter(s=>!R17.found[s.id]).map(s=>({t:'spot',it:s})).concat(R17.decoys.map(d=>({t:'decoy',it:d})));
 for(const q of items){const m=q.it.mesh;if(!m)continue;const wp=m.getWorldPosition(new THREE.Vector3()),p=r17Scr(wp);if(p.z>1)continue;const dpx=Math.hypot(p.x-cx,p.y-cy);
  const sz=R17_SIZE[q.it.kind]||.2,ppm=Math.abs(r17Scr(wp.clone().add(camera.up.clone().multiplyScalar(sz))).y-p.y);const tol=Math.max(40,ppm*0.7);if(dpx>tol)continue;
  if(!best||dpx<best.d)best={q,d:dpx,wp};}
 if(best){const q=best.q,h=q.it.h,wp=best.wp,dist=camera.position.distanceTo(wp),n=r17WN(h),face=n.dot(camera.position.clone().sub(wp).normalize())>0.08,occ=r17Occ(h,r17WP(h),M,q.t==='spot'?q.it.sp:null);
  if(q.t==='spot'){const okN=r17Need(q.it.sp,cl,dist);if(!okN||!face||occ){if(occ&&okN&&face)return null;const nd=r17NeedOf(q.it.sp);
    const dir=!okN?(nd==='hi'?R17_UI.angHi:nd==='door'?R17_W.door:nd==='gate'?r17GateT():nd==='zoom'?R17_W.zoom:nd==='near'?R17_W.zoom:R17_UI.angLo):!face?(/g$/.test(q.it.id)?R17_X.mirG:R17_X.other):(cl.y>r17H()?R17_UI.angLo:R17_UI.angHi);
    r17Toast(r17F(R17_UI.angle,[r17t(dir)]),'warn',2200);r17Sfx('tap');return 'angle';}
   r17Found(q.it,wp);return 'found';}
  else if(face&&!occ){R17.tapped[q.it.id]=1;r17Toast(r17t(R17_DECOY[q.it.kind]),'info',2200);r17Sfx('tap');return 'decoy';}}
 const a=renderer.domElement.getBoundingClientRect(),nd=new THREE.Vector2((cx-a.left)/a.width*2-1,-((cy-a.top)/a.height*2-1));const rc=new THREE.Raycaster();rc.setFromCamera(nd,camera);
 if(rc.intersectObjects(M,false).length){r17Toast(r17t(R17_UI.ok2),'mute',1100);r17Sfx('tap');return 'clean';}return null;}
function r17Found(s,wp){const now=performance.now()/1000;R17.found[s.id]=now;const trap=!!s.sp.trap;let pts=trap?200:100;
 if(now-R17.lastFind<8){R17.combo++;pts+=50*Math.min(3,R17.combo);r17Toast(r17F(R17_UI.combo,[R17.combo+1]),'combo',1400);}else R17.combo=0;R17.lastFind=now;if(trap)R17.traps++;R17.score+=pts;
 {const n=R17_PARTOF[s.id];const P=R17_PART.find(x=>x.n===n);if(P){for(const id of P.pts)R17.view[id]=1;R17.partOk[n]=true;}}try{R17.photos[s.id]=r17Snap(s);}catch(e){R17.photos[s.id]=null;}
 const fl=$('r17Flash');if(fl){fl.classList.remove('on');void fl.offsetWidth;fl.classList.add('on');}r17Sfx('shutter');setTimeout(()=>r17Sfx(trap?'trap':'find'),120);r17Hap(trap?'pass':'tap');
 r17Toast((trap?r17t(R17_UI.trap)+' ':'')+'✓ '+r17SpotName(s)+' +'+pts,trap?'trap':'good',trap?2600:1700);if(R17.hintId===s.id)R17.hintId=null;
 r17WalkSync();if(R17.spots.every(x=>R17.found[x.id])&&r17Diff()==='easy'){setTimeout(()=>{r17Toast(r17t(R17_UI.allFound),'trap',2400);r17Sfx('star');},700);}}
const r17Cap=t=>t.charAt(0).toUpperCase()+t.slice(1);
function r17SpotName(s){return I18N.on?r17Cap(r17t(r17SN(s.sp)))+' — '+r17t(R17_KIND[s.kind]).toLowerCase():r17t(r17SN(s.sp))+r17t(R17_KIND[s.kind]);}
// 拍照：用遊戲畫面裁出傷的那一塊（依傷在畫面上的大小決定裁多大，傷在照片中間、看得到）
function r17Snap(s){const cv=renderer.domElement;try{renderer.render(scene,camera);}catch(e){}const m=s.mesh;const wp=m.getWorldPosition(new THREE.Vector3());const p=wp.clone().project(camera);const px=(p.x+1)/2*cv.width,py=(1-p.y)/2*cv.height;
 const e=wp.clone().add(new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld,0).multiplyScalar(r17Size(s)*0.5)).project(camera);const half=Math.hypot((e.x-p.x)/2*cv.width,(e.y-p.y)/2*cv.height);
 const sz=clamp(half*3.1,46*(cv.width/Math.max(1,cv.getBoundingClientRect().width)),Math.min(cv.width,cv.height)*0.5);
 const o=document.createElement('canvas');o.width=200;o.height=150;const g=o.getContext('2d');g.fillStyle='#223';g.fillRect(0,0,200,150);g.drawImage(cv,px-sz*0.667,py-sz*0.5,sz*1.333,sz,0,0,200,150);return o.toDataURL('image/jpeg',0.78);}
// 畫面上的標記：找到的傷（綠圈＋名稱）、提示（黃圈）、新手難度的部位編號圈
function r17Labels(){const box=$('r17Lbls');if(!box||!car)return;const st=$('r17Stage').getBoundingClientRect(),D=r17Diff();const want=[];
 for(const s of R17.spots)if(R17.found[s.id]||R17.hintId===s.id)want.push({k:'s',s,h:s.h});
 if(D==='easy')for(const P of R17_PART)for(const id of P.pts){if(R17.spots.some(s=>s.id===id&&R17.found[s.id]))continue;const h=r17PL(id);if(h)want.push({k:'p',P,id,h});}
 while(box.children.length<want.length)gameEl('div','r17-lb',null,box);while(box.children.length>want.length)box.lastChild.remove();let M=null;
 want.forEach((w,i)=>{const el=box.children[i];const wp=w.k==='s'&&w.s.mesh?w.s.mesh.getWorldPosition(new THREE.Vector3()):r17WP(w.h),p=r17Scr(wp);let ok=p.z<1&&p.x>st.left-10&&p.x<st.right+10&&p.y>st.top-10&&p.y<st.bottom+10;
  if(ok){const n=r17WN(w.h);ok=n.dot(camera.position.clone().sub(wp).normalize())>0.05;if(ok){const key=(w.k==='s'?w.s.id:w.id),now=performance.now(),cc=R17.occC||(R17.occC={});const o=cc[key];if(o&&now-o.t<150)ok=o.v;else{const v=!r17Occ(w.h,r17WP(w.h),M||(M=r17Meshes()),w.k==='s'?w.s.sp:R17_SPOT.find(x=>x.id===w.id));cc[key]={t:now,v};ok=v;}}}el.hidden=!ok;if(!ok)return;
  el.style.transform='translate('+(p.x-st.left).toFixed(0)+'px,'+(p.y-st.top).toFixed(0)+'px)';let cls,t;
  if(w.k==='s'){const hint=!R17.found[w.s.id];cls='r17-lb'+(hint?' hint':w.s.sp.trap?' trap':'');t=hint?'?':'✓ '+r17SpotName(w.s);}
  else{const v=R17.view[w.id];cls='r17-lb num'+(w.P.trap?' tp':'')+(v?' seen':R17.seeing&&R17.seeing[w.P.n]?' cur':'');t=String(w.P.n);}
  if(el.className!==cls)el.className=cls;if(el.dataset.t!==t){el.dataset.t=t;el.innerHTML='<i>'+(w.k==='p'?r17E(t)+(R17.view[w.id]?'<em>✓</em>':''):'')+'</i>'+(w.k==='s'?'<span>'+r17E(t)+'</span>':'');}});}
function r17WalkSync(){const nf=R17.spots.filter(s=>R17.found[s.id]).length,N=R17.spots.length,D=r17Diff();const c=$('r17Cnt');if(c)c.textContent=D==='easy'?nf+'／'+N:String(nf);
 const nv=R17_PART.filter(P=>R17.partOk[P.n]===true).length,NV=R17_PART.filter(P=>R17.partOk[P.n]!=='na').length;const vc=$('r17VCnt');if(vc)vc.textContent=nv+'／'+NV;
 const pl=$('r17Parts');if(pl&&!pl.hidden){const html=R17_PART.map(P=>{const na=R17.partOk[P.n]==='na',ok=R17.partOk[P.n]===true,dm=R17.spots.some(s=>R17.found[s.id]&&R17_PARTOF[s.id]===P.n),cur=!ok&&R17.seeing&&R17.seeing[P.n];
   return '<div class="r17-pt'+(P.trap?' tp':'')+(ok?' ok':'')+(na?' na':'')+'"><i>'+P.n+'</i><span>'+(P.trap&&!na?'★':'')+r17E(r17Cap(r17t(r17PT(P))))+'</span><b>'+(na?'<em class="n">'+r17E(r17t(R17_NONE))+'</em>':'')+(dm?'<em class="d">'+r17E(r17t(R17_W.old))+'</em>':'')+(ok?'✓':cur?'<em class="c">'+r17E(r17t(R17_W.seeing))+'</em>':'')+'</b></div>';}).join('');
  if(pl.dataset.h!==html){pl.dataset.h=html;pl.innerHTML=html;}}
 const sn=$('r17ShotN');if(sn)sn.textContent=r17F(R17_W.shots,[nf]);
 const ph=$('r17Photos');if(ph){const fs=R17.spots.filter(s=>R17.found[s.id]).sort((a,b)=>R17.found[a.id]-R17.found[b.id]);const html=fs.map(s=>'<div class="r17-ph on">'+(R17.photos[s.id]?'<img alt="" src="'+R17.photos[s.id]+'">':'<b>✓</b>')+'<i>'+r17E(r17t(R17_KIND[s.kind]))+'</i></div>').join('')+'<div class="r17-ph"><b>?</b></div>';if(ph.dataset.h!==html){ph.dataset.h=html;ph.innerHTML=html;}}}
// 車況確認表：俯視車形＋記號（位置用貼花在車上的座標換算）
function r17ChartSvg(showAll,marks){const S=R17.shape||{x0:-.9,x1:.9,z0:-2.1,z1:2.1,wb:.85};const wb=S.wb||.85,z0=S.z0,z1=S.z1;const X=x=>50-x/(wb*1.15)*34,Y=z=>14+(z1-z)/(z1-z0)*122;
 let h='<rect x="'+(X(wb)).toFixed(1)+'" y="14" width="'+(X(-wb)-X(wb)).toFixed(1)+'" height="122" rx="16" fill="#fff" stroke="#273340" stroke-width="2.4"/><rect x="'+(X(wb*0.72)).toFixed(1)+'" y="40" width="'+(X(-wb*0.72)-X(wb*0.72)).toFixed(1)+'" height="22" rx="4" fill="none" stroke="#273340" stroke-width="1.6"/>'+
  '<text x="50" y="10" text-anchor="middle" font-size="8" fill="#4a5866">'+r17E(r17t(R17_UI.front))+'</text>';
 for(const[x,z]of[[wb,z1-0.75],[-wb,z1-0.75],[wb,z0+0.75],[-wb,z0+0.75]])h+='<rect x="'+(X(x)-(x>0?5:1)).toFixed(1)+'" y="'+(Y(z)-8).toFixed(1)+'" width="6" height="16" rx="2" fill="#273340"/>';
 const list=marks||R17.spots.filter(s=>showAll||R17.found[s.id]).map(s=>({s,col:'#d8322b'}));
 for(const q of list){const s=q.s,p=s.h&&s.h.pl;if(!p)continue;const x=clamp(X(p.x),8,92),y=clamp(Y(p.z),16,140);h+='<g><circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="7" fill="'+q.col+'"/><text x="'+x.toFixed(1)+'" y="'+(y+3).toFixed(1)+'" text-anchor="middle" font-size="'+(I18N.on?6.5:8)+'" font-weight="900" fill="#fff">'+r17E(r17t(R17_MARK[s.kind]||'傷'))+'</text></g>';}
 return h;}
function r17Hint(){if(R17.phase!=='walk')return;const left=R17.spots.filter(s=>!R17.found[s.id]);if(!left.length){r17Toast(r17t(R17_UI.allFound),'info',1600);return;}const s=left[R17.hintN%left.length];R17.hintN++;R17.hintId=s.id;R17.hintZ=s.sp.z;
 R17.tLeft=Math.max(0,R17.tLeft-10);const C=R17.cam,H=r17H();C.open=null;C.focus=s.h.pl.clone();C.azT=C.az+wrapA(r17SpotAz(s)-C.az);
 const nd=r17NeedOf(s.sp);if(nd==='door'||nd==='gate'){C.azT=C.az+wrapA(r17SpotAz(s)-C.az);C.az=C.azT;setTimeout(()=>{if(R17.phase==='walk')r17View('O');},350);}
 else if(nd==='hi')C.yT=H+2.1;else if(nd==='lo'||nd==='low'||nd==='loGate')C.yT=0.42;else C.yT=1.3;C.distT=nd==='zoom'||nd==='near'?2.6:3.2;r17HBtn();
 r17Toast(r17F(R17_UI.hintSay,[r17t(r17SN(s.sp))]),'info',2400);r17Sfx('tap');r17WalkSync();}
function r17WalkDone(force){if(R17.phase!=='walk')return;const left=R17.spots.filter(s=>!R17.found[s.id]).length,unseen=R17_PART.filter(P=>R17.partOk[P.n]!==true&&R17.partOk[P.n]!=='na').length;
 if((left&&r17Diff()==='easy'||unseen)&&!force){const d=gameEl('div','r17-conf',null,$('r17'));d.innerHTML='<div class="r17-confb"><h3>'+r17E(r17t(left&&r17Diff()==='easy'?R17_UI.sureT:R17_X.unseen))+'</h3><p>'+r17E(r17t(R17_UI.sureP))+'</p><div class="actions"><button type="button" class="btn primary" id="r17Keep">'+r17E(r17t(R17_UI.keep))+'</button><button type="button" class="btn" id="r17Leave">'+r17E(r17t(R17_UI.leave))+'</button></div></div>';
  $('r17Keep').addEventListener('click',e=>{e.stopPropagation();d.remove();});$('r17Leave').addEventListener('click',e=>{e.stopPropagation();d.remove();r17WalkDone(true);});return;}
 R17.tRun=false;if(!left&&R17.tLeft>0){const b=Math.round(R17.tLeft)*5;R17.score+=b;R17.timeBonus=b;}R17.store.best=Math.max(R17.store.best||0,R17.score);r17Save();r17SignOpen();}
// 簽名：車況確認表（記號）＋用手指簽名
function r17SignOpen(){R17.phase='sign';const marks=R17.spots.filter(s=>R17.found[s.id]);
 r17Sheet(r17Head(1)+'<h2 class="r17-h2">'+r17E(r17t(R17_W.signT))+'</h2><p class="r17-sub">'+r17E(r17t(R17_W.signP))+'</p>'+
  '<div class="r17-signc"><div class="r17-sct"><b>'+r17E(r17t(R17_UI.sheet))+'</b><small data-noi18n lang="ja">'+R17_UI.brand+'</small></div><div class="r17-sgrid"><svg viewBox="0 0 100 150" aria-hidden="true">'+r17ChartSvg(false)+'</svg><ul>'+(marks.length?marks.map(s=>'<li>'+r17E(r17SpotName(s))+'</li>').join(''):'<li>'+r17E(r17t(R17_W.noMark))+'</li>')+'</ul></div>'+
  (R17.timeBonus?'<p class="r17-tb">'+r17E(r17F(R17_W.timeB,[R17.timeBonus]))+'</p>':'')+'<div class="r17-pad"><canvas id="r17Pad" width="600" height="180"></canvas><span id="r17PadL">'+r17E(r17t(R17_W.signHere))+'</span></div></div>'+
  '<div class="r17-staff"><span class="r17-av" aria-hidden="true"></span><div class="svc-scr"><div class="svc-jp" data-noi18n lang="ja" id="r17SgJ">'+R17_W.staffAsk+'</div><div class="svc-gl" id="r17SgG">'+r17E(r17t(R17_W.askGl))+'</div></div></div>'+
  '<div class="actions"><button type="button" class="btn primary" id="r17Signed" disabled>'+r17E(r17t(R17_W.signOk))+'</button><button type="button" class="btn" id="r17Redo">'+r17E(r17t(R17_W.redo))+'</button></div>');
 const cv=$('r17Pad'),g=cv.getContext('2d');let len=0,last=null;g.lineWidth=5;g.lineCap='round';g.lineJoin='round';g.strokeStyle='#1d2f6b';
 const pt=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*cv.width,(e.clientY-r.top)/r.height*cv.height];};
 cv.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();try{cv.setPointerCapture(e.pointerId);}catch(_){}last=pt(e);$('r17PadL').hidden=true;});
 cv.addEventListener('pointermove',e=>{if(!last)return;const p=pt(e);g.beginPath();g.moveTo(last[0],last[1]);g.lineTo(p[0],p[1]);g.stroke();len+=Math.hypot(p[0]-last[0],p[1]-last[1]);last=p;if(len>140&&$('r17Signed').disabled){$('r17Signed').disabled=false;$('r17SgJ').textContent=R17_W.staffOk;$('r17SgG').textContent=r17t(R17_W.staffGl);}});
 const up=()=>{last=null;};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
 $('r17Redo').addEventListener('click',e=>{e.stopPropagation();g.clearRect(0,0,cv.width,cv.height);len=0;$('r17Signed').disabled=true;$('r17SgJ').textContent=R17_W.staffAsk;$('r17SgG').textContent=r17t(R17_W.askGl);$('r17PadL').hidden=false;});
 $('r17Signed').addEventListener('click',e=>{e.stopPropagation();r17Sfx('ok');if(R17.mode==='pick')r17PickResult();else r17InnerOpen();});R17.signLen=()=>len;}
// 只練取車：簽完名馬上看結果（漏拍的列出來）
function r17PickResult(){R17.phase='pickres';const miss=R17.spots.filter(s=>!R17.found[s.id]),n=R17.spots.length-miss.length,nv=R17_PART.filter(P=>R17.partOk[P.n]===true).length,NV=R17_PART.filter(P=>R17.partOk[P.n]!=='na').length;
 r17Sheet('<div class="r17-eb">'+r17E(r17t(R17_UI.pickOnly))+'</div><h2 class="r17-h2">'+r17E(r17t(R17_UI.pickT))+'</h2><div class="r17-signc"><div class="r17-sgrid"><svg viewBox="0 0 100 150" aria-hidden="true">'+r17ChartSvg(true,R17.spots.map(s=>({s,col:R17.found[s.id]?'#1fae62':'#d8322b'})))+'</svg><ul><li><b>'+r17E(r17F(R17_RC.oldOk,[n,R17.spots.length]))+'</b></li><li>'+r17E(r17F(R17_UI.viewN,[nv,NV]))+'</li><li>'+r17E(r17F(R17_RC.scoreL,[R17.score]))+'</li>'+(R17.traps?'<li>'+r17E(r17F(R17_RC.trapN,[R17.traps]))+'</li>':'')+'</ul></div></div>'+
  (miss.length?'<div class="r17-notes"><b>'+r17E(r17t(R17_UI.pickMiss))+'</b><br>'+miss.map(s=>r17E(r17SpotName(s))).join('<br>')+'</div>':'<div class="r17-perf">'+r17E(r17t(R17_UI.pickAll))+'</div>')+
  '<div class="actions r17-fin"><button type="button" class="btn primary" id="r17P1">'+r17E(r17t(R17_UI.fromDesk))+'</button><button type="button" class="btn" id="r17P2">'+r17E(r17t(R17_UI.again2))+'</button><button type="button" class="btn" id="r17P3">'+r17E(r17t(R17_UI.toLv))+'</button></div>');
 r17Sfx(miss.length?'bad':'star');$('r17P1').addEventListener('click',e=>{e.stopPropagation();r17Begin('full');});$('r17P2').addEventListener('click',e=>{e.stopPropagation();r17Begin('pick');});
 $('r17P3').addEventListener('click',e=>{e.stopPropagation();r17Reset();openMenu();try{gameMenuTab('levels');}catch(_){}});}
/* ---------- ③車內確認 ---------- */
function r17InnerOpen(){R17.phase='inner';const I=R17.inner,ev=r17Ev();Object.assign(I,{fuel:false,etc:false,seat:false,mir:false,blink:false,seatV:0.15,mx:-26,my:18});
 r17Sheet(r17Head(2)+'<h2 class="r17-h2">'+r17E(r17t(R17_UI.inT))+'</h2><p class="r17-sub">'+r17E(r17t(R17_UI.inSub))+'</p><div class="r17-in">'+
  '<button type="button" class="r17-card" id="r17cFuel"><b>'+r17E(r17t(ev?R17_EVC.fuel:R17_UI.fuel))+'</b><svg viewBox="0 0 120 70" aria-hidden="true"><path d="M14 62 A48 48 0 0 1 106 62" fill="none" stroke="#9fb0bc" stroke-width="6"/><text x="12" y="70" font-size="11" fill="#cfd8de">'+(ev?'0':'E')+'</text><text x="'+(ev?88:100)+'" y="70" font-size="11" fill="#cfd8de">'+(ev?'100%':'F')+'</text><line id="r17Ndl" x1="60" y1="62" x2="102" y2="40" stroke="#ff5a4a" stroke-width="4" stroke-linecap="round"/><circle cx="60" cy="62" r="6" fill="#fff"/></svg><small id="r17tFuel">'+r17E(r17t(ev?R17_EVC.tap:R17_UI.fuelTap))+'</small></button>'+
  '<button type="button" class="r17-card" id="r17cEtc"><b>'+r17E(r17t(R17_UI.etc))+'</b><div class="r17-etc"><span class="r17-led"></span><span class="r17-slot"><i id="r17Card"></i></span><span class="r17-etcs" data-noi18n lang="ja" id="r17EtcS">ETC</span></div><small id="r17tEtc">'+r17E(r17t(R17_UI.etcTap))+'</small></button>'+
  '<div class="r17-card" id="r17cSeat"><b>'+r17E(r17t(R17_UI.seat))+'</b><div class="r17-seat"><span class="r17-zone"></span><input type="range" min="0" max="100" value="15" id="r17Seat" aria-label="'+r17E(r17t(R17_UI.seat))+'"></div><small id="r17tSeat">'+r17E(r17t(R17_UI.seatTap))+'</small></div>'+
  '<div class="r17-card" id="r17cMir"><b>'+r17E(r17t(R17_UI.mir))+'</b><div class="r17-mir" id="r17Mir"><div class="r17-mirv" id="r17MirV"><span class="r17-rw"></span></div></div><small id="r17tMir">'+r17E(r17t(R17_UI.mirTap))+'</small></div>'+
  '</div><div class="r17-blink"><b>'+r17E(r17t(R17_UI.blink))+'</b><small>'+r17E(r17t(R17_UI.blinkSub))+'</small><div class="r17-wheel"><button type="button" class="btn r17-stk" id="r17StL">'+r17E(r17t(R17_UI.stL))+'</button><span class="r17-sw" aria-hidden="true"></span><button type="button" class="btn r17-stk" id="r17StR">'+r17E(r17t(R17_UI.stR))+'</button></div><div class="r17-wipe" id="r17Wipe" aria-hidden="true"><i></i></div><p class="r17-bmsg" id="r17BMsg" aria-live="polite"></p></div>'+
  '<div class="actions"><button type="button" class="btn primary" id="r17Depart" disabled>'+r17E(r17t(R17_UI.depart))+'</button><button type="button" class="btn" id="r17Back2">'+r17E(r17t(R17_UI.back))+'</button></div><p class="fine r17-need" id="r17Need"></p>');
 const tick=(id,t)=>{const c=$(id);if(c)c.classList.add('done');const s=$('r17t'+id.slice(4));if(s&&t)s.textContent=r17t(t);r17InnerSync();};
 $('r17cFuel').addEventListener('click',e=>{e.stopPropagation();if(I.fuel)return;I.fuel=true;r17Sfx('ok');tick('r17cFuel',ev?R17_EVC.ok:R17_UI.fuelOk);});
 $('r17cEtc').addEventListener('click',e=>{e.stopPropagation();if(I.etc)return;I.etc=true;$('r17Card').classList.add('in');const s=$('r17EtcS');if(s)s.textContent=R17_UI.etcSay;r17Sfx('ok');r17Say(R17_UI.etcSay);tick('r17cEtc',R17_UI.etcOk);});
 const seat=$('r17Seat');seat.addEventListener('input',e=>{I.seatV=seat.value/100;if(!I.seat&&I.seatV>=0.55&&I.seatV<=0.8){I.seat=true;r17Sfx('ok');tick('r17cSeat',R17_UI.seatOk);}});
 seat.addEventListener('pointerdown',e=>e.stopPropagation());
 r17MirInput($('r17Mir'),()=>{if(I.mir)return;I.mir=true;r17Sfx('ok');tick('r17cMir',R17_UI.mirOk);});
 $('r17StL').addEventListener('click',e=>{e.stopPropagation();R17.egg=true;const w=$('r17Wipe');w.classList.remove('on');void w.offsetWidth;w.classList.add('on');r17Sfx('wiper');$('r17BMsg').textContent=r17t(R17_UI.wiper);$('r17BMsg').className='r17-bmsg egg';if(!R17.store.eggs){R17.store.eggs=1;r17Save();}});
 $('r17StR').addEventListener('click',e=>{e.stopPropagation();I.blink=true;r17Sfx('blink');$('r17BMsg').textContent=r17t(R17_UI.blinkOk);$('r17BMsg').className='r17-bmsg ok';$('r17StR').classList.add('done');r17InnerSync();});
 $('r17Depart').addEventListener('click',e=>{e.stopPropagation();if(r17InnerLeft()>0)return;if(r17Ev())r17EvOpen();else r17Go();});$('r17Back2').addEventListener('click',e=>{e.stopPropagation();r17Cancel();});r17InnerSync();}
function r17InnerLeft(){const I=R17.inner;return['fuel','etc','seat','mir','blink'].filter(k=>!I[k]).length;}
function r17InnerSync(){const n=r17InnerLeft(),b=$('r17Depart');if(b)b.disabled=n>0;const p=$('r17Need');if(p)p.textContent=n?r17F(R17_UI.needAll,[n]):'';}
function r17MirInput(box,done){let on=false,x0=0,y0=0;const v=$('r17MirV'),I=R17.inner;const sync=()=>{v.style.transform='translate('+I.mx.toFixed(0)+'px,'+I.my.toFixed(0)+'px)';if(Math.hypot(I.mx,I.my)<7)done();};sync();
 box.addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();on=true;x0=e.clientX;y0=e.clientY;try{box.setPointerCapture(e.pointerId);}catch(_){}});
 box.addEventListener('pointermove',e=>{if(!on)return;I.mx=clamp(I.mx+(e.clientX-x0),-40,40);I.my=clamp(I.my+(e.clientY-y0),-30,30);x0=e.clientX;y0=e.clientY;sync();});
 const up=()=>{on=false;};box.addEventListener('pointerup',up);box.addEventListener('pointercancel',up);}
function r17Say(t){try{if(!window.speechSynthesis||!audio||audio.on===false)return;const u=new SpeechSynthesisUtterance(t);u.lang='ja-JP';u.rate=1;u.volume=Math.min(1,fxVol('volSfx'));speechSynthesis.cancel();speechSynthesis.speak(u);}catch(e){}}
/* ---------- ④開一段：開始駕駛 ---------- */
// 電動車：加油步驟換成一張短卡（一題小選擇，不扣分）
function r17EvOpen(){R17.phase='ev';const E=R17_EVC;r17Sheet('<div class="r17-eb">'+r17E(r17F(R17_UI.stepOf,[4,r17t(E.step)]))+'</div><h2 class="r17-h2">'+r17E(r17t(E.t))+'</h2><h3 class="svc-q">'+r17E(r17t(E.q))+'</h3><div class="svc-opts">'+E.o.map((o,i)=>'<button type="button" class="btn svc-opt" data-i="'+i+'">'+r17E(r17t(o))+'</button>').join('')+'</div><div class="svc-x" id="r17EvX" hidden></div><div class="actions"><button type="button" class="btn primary" id="r17EvGo" hidden>'+r17E(r17t(R17_UI.depart))+'</button></div>');
 document.querySelectorAll('#r17Sheet .svc-opt').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();const i=+b.dataset.i,x=$('r17EvX');x.hidden=false;x.className='svc-x '+(i?'bad':'ok');x.innerHTML='<div class="svc-v">'+r17E(r17t(i?R17_UI.bad:R17_UI.ok))+'</div><div class="svc-xt">'+r17E(r17t(E.x))+'</div>';b.classList.add(i?'bad':'good');b.disabled=true;r17Sfx(i?'bad':'ok');
  if(!i){document.querySelectorAll('#r17Sheet .svc-opt').forEach(o=>{o.disabled=true;});$('r17EvGo').hidden=false;}}));
 $('r17EvGo').addEventListener('click',e=>{e.stopPropagation();r17Go();});}
function r17Go(){R17.ready=true;R17.phase='drive';r17Hide();try{startRun();}catch(e){r17Log(e,'go');}}
{const _sr=startRun;startRun=function(){const lv=LEVELS[levelIdx];
  if(lv&&lv.key==='rent17'&&!tut&&!(typeof iapLvLocked==='function'&&iapLvLocked(levelIdx))){if(R17.phase&&R17.phase!=='drive'&&R17.phase!=='done')return;if(!R17.ready){r17Begin('full');return;}}
  else if(R17.phase){r17Reset();}
  const r=_sr.apply(this,arguments);try{if(r17Lv()&&state==='run'){R17.phase='drive';R17.fuelOpen=false;r17Hide();r17StaffOff();R17.z=[0,0,0,0];if(!R17.decals.length&&R17.spots.length)r17ApplyDecals();r17Glows();}}catch(e){r17Log(e,'start');}return r;};}
// 每幀：出營業所人行道、加油站、還車位、時間
function r17Q(g){return g.r17||(g.r17={ped:-1,exStop:0,exOk:false,exV:false,fu:0,stT:0,frz:0,pk:false,inT:0,said:{}});}
function r17Clock(g){const Q=g&&g.r17;const m=R17_T0+((stats.t-(Q?Q.frz:0))*R17_K)/60+(Q&&Q.fu===2?R17_FUELMIN:0);return m;}
const r17HmR=S=>r17Hm(S.late?Math.ceil(S.m):S.m);   // 逾時不到 1 分鐘也要看得出來：進位
function r17Hm(m){m=Math.floor(m);return Math.floor(m/60)+':'+String(m%60).padStart(2,'0');}
G19_LV.rent17=function(lv,g,c,dt,kmh,fb){const Q=r17Q(g),S=R17_ST,T=lv.slot;
 // 人行道：一位行人沿人行道走過出口（從右往左）；車頭到人行道前要先停
 if(Q.ped<0&&stats.t>0.15){Q.ped=g.peds.length;g.peds.push({i:0,s:R17_SW.s,d:-6.5,vd:1.15,on:true});}
 const q=Q.ped>=0?g.peds[Q.ped]:null;if(q&&q.on){q.d+=q.vd*dt;if(q.d>7)q.on=false;else g19PedHit(q);}
 if(!Q.exOk){if(fb>R17_SW.s0-3.2&&fb<R17_SW.s0+0.25&&kmh<1){Q.exStop+=dt;if(Q.exStop>0.35)Q.exOk=true;}
  if(!Q.exOk&&fb>R17_SW.s0+0.25&&!Q.exV){Q.exV=true;Q.exOk=true;g19V(g,'r17exit',R17_SAY.exitV,R17_SAY.exitSay);}}
 if(Q.exOk&&!Q.said.ped&&q&&q.on&&Math.abs(q.d)<3&&fb<R17_SW.s0+0.3&&!guide.demo){Q.said.ped=1;coach(R17_SAY.ped,'warn',2.6,4);}
 // 加油站
 if(R17.fuelOpen)Q.frz+=dt;
 if(r17Ev()){if(c.s>S.s0-50&&!Q.said.ev){Q.said.ev=1;if(!guide.demo)coach(R17_EVC.pass,'info',3,4);}}
 else if(Q.fu===0){const box=Math.abs(c.s-S.ps)<2.5&&Math.abs(c.d-S.pd)<1.05,inB=box&&kmh<0.5;if(!box)Q.quit=false;Q.stT=inB&&!Q.quit?Q.stT+dt:0;
  if(Q.stT>0.6){if(guide.demo||guide.quiet||window.__dojo.r17NoSvc){Q.fu=1;Q.fuT=stats.t;if(guide.demo)coach(R17_SAY.demoFuel,'info',1.4,4);}else{Q.fu=1;Q.fuT=stats.t;if(!r17FuelOpen())Q.fu=0;}}
  if(c.s>S.s1+8&&!Q.said.nofuel){Q.said.nofuel=1;if(!guide.demo)coach(R17_SAY.nofuel,'warn',3.6,4);}}
 else if(Q.fu===1&&(guide.demo||guide.quiet||window.__dojo.r17NoSvc)&&stats.t-Q.fuT>1.2){Q.fu=2;}
 // 時間
 const m=r17Clock(g);if(m>R17_DUE-4&&!Q.said.late&&!guide.demo){Q.said.late=1;coach(R17_SAY.late,'warn',3,3);}
 // 還車位：在框裡、車頭朝前或朝後、停住 1 秒
 if(!g.done){const a=Math.abs(wrapA(c.psi-c.roadH)),al=a<0.32||a>Math.PI-0.32;const inS=Math.abs(c.s-T.s)<1.7&&Math.abs(c.d-T.d)<0.8&&al;
  if(inS&&kmh<0.4){Q.inT+=dt;if(Q.inT>1.0){Q.pk=true;g.parked=true;g.done=true;if(!guide.demo)coach(R17_SAY.parked,'info',2.4,5);}}else Q.inT=0;
  if(c.s>lv.g19lot[1]-6&&!g.done){g19V(g,'r17lot',R17_SAY.lotV,R17_SAY.lotSay);g.done=true;}}
 r17Glows();};
// 加油畫面開著：車子踩住煞車不動
{const _rf=runFrame;runFrame=function(dt,inp){if(R17.fuelOpen&&r17Lv()&&state==='run')inp={thr:0,brk:0.7,steer:0,analog:true,steerAnalog:true};return _rf.call(this,dt,inp);};}
// HUD 進度：第 4／5 步＋遊戲時間
{const _pi=gProgInfo;gProgInfo=function(){try{if(r17Lv()&&(state==='run'||state==='pause')){const g=L._st&&L._st.g,Q=g&&g.r17,n=Q&&(Q.fu===2||r17Ev()&&sim.s>R17_ST.s1)?5:4;
   return{frac:clamp((sim.s-4)/(L.slot.s-4),0,1),txt:r17F('{2}（限 {3}）{0}/5 {1}',[n,r17Hn(n===4&&r17Ev()?2:n-4),r17Hm(r17Clock(g)),r17Hm(R17_DUE)])};}}catch(e){}return _pi.apply(this,arguments);};}
// 教練（示範／測試）：人行道前停、開進加油站停在油槍旁、開進還車位
{const _gc=g19Coach;g19Coach=function(f){const r=_gc.apply(this,arguments);try{if(!r17Lv())return r;const g=L._st&&L._st.g;if(!g)return r;const Q=r17Q(g),c=sim,fb=c.s+gameFront(),S=R17_ST,T=L.slot;
  const spd=(vt)=>{const err=c.speed-vt;f.thr=err<-0.25?clamp(-err*0.2,0.05,0.4):0;f.brk=err>0.25?clamp(err*0.3,0.05,0.8):0;};
  if(fb<R17_SW.s0+0.3){const q=Q.ped>=0?g.peds[Q.ped]:null,busy=q&&q.on&&q.d>-3.4&&q.d<3.4;if(!Q.exOk||busy){spd(8/KMH);g19Want(f,Math.max(0,R17_SW.s0-0.5-fb),R17_SAY.pedWant);return r;}}
  if((Q.fu===0||Q.fu===1)&&!Q.quit&&!r17Ev()&&c.s>S.s0-45&&c.s<S.ps+2.3){if(Q.fu===1||R17.fuelOpen){f.thr=0;f.brk=0.6;return r;}const dT=lerp(LANE,S.pd,clamp((c.s-(S.s0-6))/20,0,1));spd(clamp((S.ps-c.s)*0.25+2,1.2,11/KMH));g19SteerTo(f,dT);g19Want(f,Math.max(0,S.ps-c.s),R17_SAY.stWant);return r;}
  if(c.s>=S.ps-3&&c.s<S.s1+14&&c.d>LANE+0.3){g19SteerTo(f,lerp(S.pd,LANE,clamp((c.s-S.ps)/18,0,1)));spd(16/KMH);return r;}
  if(c.s>T.s-60){const dT=lerp(LANE,T.d,clamp((c.s-(T.s-32))/16,0,1));spd(clamp((T.s-c.s)*0.2+1.2,1.0,c.s>T.s-30?9/KMH:14/KMH));g19SteerTo(f,dT);g19Want(f,Math.max(0,T.s-c.s),R17_SAY.lotWant);}
 }catch(e){r17Log(e,'coach');}return r;};}
/* ---------- 自助加油：開 [1.6-SVC] 的畫面（租車模式：結果頁改成「拿收據，出發」） ---------- */
function r17FuelOpen(){if(typeof svcOpen!=='function')return false;const k=settings.car==='camper'?'camper':'fuel';R17.fuelOpen=true;R17.fuelK=k;
 let ok=false;try{ok=svcOpen(k);}catch(e){r17Log(e,'svc open');}if(!ok){R17.fuelOpen=false;return false;}$('hud').hidden=false;try{coach(R17_SAY.stop,'info',2.4,4);}catch(e){}return true;}
function r17FuelDone(ok){const el=$('gmSvc');if(el)el.hidden=true;try{SVC.k=null;}catch(e){}R17.fuelOpen=false;const g=L&&L._st&&L._st.g,Q=g&&g.r17;
 if(Q){if(ok){Q.fu=2;R17.fuelMis=R17.lastSvcMis||0;coach(R17_SAY.fueled,'info',3,5);}else{Q.fu=0;Q.stT=0;Q.quit=true;}}show('hud');cd=Math.max(cd,0);}
{const _sc=svcClose;svcClose=function(){if(R17.fuelOpen){r17FuelDone(false);return;}return _sc.apply(this,arguments);};}
{const _sr=svcResult;svcResult=function(){const r=_sr.apply(this,arguments);try{if(R17.fuelOpen){R17.lastSvcMis=SVC.mis;const a=document.querySelector('#svcBody .actions');if(a){a.innerHTML='<button type="button" class="btn primary" id="r17FuelGo">'+r17E(r17t(R17_X.fuelGo))+'</button>';
   $('r17FuelGo').addEventListener('click',e=>{e.stopPropagation();r17FuelDone(true);});}}}catch(e){r17Log(e,'svc result');}return r;};}
/* ---------- 新傷：[1.6.1-CRASH] 四區（有就讀它），沒有時自己累計；[1.3-DMG] 側面刮痕數 ---------- */
{const _fx=impactFx;impactFx=function(){try{const c=sim;if(r17Lv()&&state==='run'&&!guide.demo&&!guide.quiet&&c.hitVn>=1.0&&car){const D=car.userData.dims||{front:2,rear:2.2,wid:1.7},dx=c.hitX-c.x,dz=c.hitZ-c.z,cp=Math.cos(c.psi),sp=Math.sin(c.psi),lx=dx*cp-dz*sp,lz=dx*sp+dz*cp;
   const fz=lz>=0?lz/Math.max(.5,D.front):-lz/Math.max(.5,D.rear),fx=Math.abs(lx)/Math.max(.4,D.wid/2),zone=fz>=fx*0.85?(lz>=0?0:1):(lx>0?2:3);const kmh=c.hitVn*KMH;R17.z[zone]=Math.min(1,R17.z[zone]+Math.max(0.04,Math.pow(clamp((kmh-3)/40,0,1),1.1)));}}catch(e){r17Log(e,'impact');}
  return _fx.apply(this,arguments);};}
function r17NewDmg(){const C=window.__dojo&&window.__dojo.C161,z=(C&&Array.isArray(C.z))?C.z.map((v,i)=>Math.max(v,R17.z[i]||0)):R17.z.slice();let scr=0;try{const P=DMG.p;if(P&&P.car===car)scr=(P.st||[]).length;}catch(e){}
 const zones=[];z.forEach((v,i)=>{if(v>=0.03)zones.push({i,lv:v<0.3?0:v<0.62?1:2});});return{zones,scr,any:zones.length>0||scr>0};}
/* ---------- 結算（純計算，測試也用） ---------- */
function r17Bill(o){const items=[];const dmg=o.missed>0||o.newAny;
 if(dmg){if(o.plan==='full')items.push({k:'noc',t:R17_RC.nocFree,y:0});else items.push({k:'noc',t:R17_RC.noc,y:R17_YEN.noc});if(o.plan==='none')items.push({k:'ded',t:R17_RC.ded,y:R17_YEN.ded});}
 if(!o.fueled)items.push({k:'fuel',t:R17_RC.fuelFee,a:[R17_YEN.fuelL,R17_YEN.fuelShop,R17_YEN.fuelSelf],y:R17_YEN.fuelL*R17_YEN.fuelShop});
 if(o.late)items.push({k:'late',t:R17_RC.lateFee,y:R17_YEN.late});
 return{items,total:items.reduce((a,b)=>a+b.y,0)};}
const r17FuelK=S=>S.ev?R17_EVC.fuel:R17_RC.fuel,r17FuelV=S=>r17t(S.ev?R17_EVC.deal:S.fueled?R17_RC.full:R17_RC.notFull);
function r17Summary(st){const g=st.g||{},Q=g.r17||{};const missed=R17.spots.filter(s=>!R17.found[s.id]);const nd=r17NewDmg();const ev=r17Ev(),fueled=ev||Q.fu===2;const m=r17Clock(g),late=m>R17_DUE;
 const viol=GRU.v.slice();const etcOut=true;
 const bill=r17Bill({plan:R17.desk.plan,missed:missed.length,newAny:nd.any,fueled,late});
 const probs=missed.length+(nd.any?1:0)+(fueled?0:1)+(late?1:0)+viol.length;
 return{missed,nd,ev,fueled,late,m,viol,bill,probs,grade:probs===0?'A':probs<=2?'B':'C',mode:R17.mode,plan:R17.desk.plan,found:R17.spots.length-missed.length,N:R17.spots.length,parked:!!Q.pk,practice:!!guide.practice};}
G17R.evaluate=function(st){const r=g19Eval(this,st);try{const S=r17Summary(st);R17.sum=S;r.grade=S.grade;r.title=S.grade==='A'?r17t(R17_UI.perfectT):r17t(R17_UI.okT);
  r.stats=[[R17_RC.old,r17F(R17_RC.oldOk,[S.found,S.N])],[R17_RC.neu,S.nd.any?S.nd.zones.map(z=>r17t(R17_ZONE[z.i])).join(I18N.on?', ':'、')||r17t(R17_RC.scr):r17t(R17_RC.none)],[r17FuelK(S),r17FuelV(S)],[R17_RC.time,r17HmR(S)],[R17_RC.viol,S.viol.length+''],[R17_UI.billT,r17Yen(S.bill.total)]];
  r.lines=S.missed.map(s=>r17F(R17_RC.missLine,[r17SpotName(s)])).concat(r.lines||[]);}catch(e){r17Log(e,'eval');}return r;};
/* ---------- ⑤還車：下車前 → 店員檢查 → 結算 ---------- */
{const _f=finish;finish=function(res){const rent=r17Lv()&&!guide.demo&&res&&res.grade!=='X'&&state!=='result';if(rent)try{R17.recB=best.rent17||null;R17.recR=JSON.stringify(gameRecs().rent17||null);R17.noCel=performance.now();}catch(e){}
  const r=_f.apply(this,arguments);
  try{if(rent){R17.phase='ret';R17.retRes=res;R17.retPend=true;}else if(r17Lv()&&res&&res.grade==='X'){R17.phase='drive';}}catch(e){r17Log(e,'finish');}return r;};}
{const _sh=show;show=function(id){if(id==='result'&&R17.retPend&&r17Lv()){R17.retPend=false;const r=_sh.call(this,'r17');try{r17RetOpen();}catch(e){r17Log(e,'ret');R17.phase='drive';r17Hide();_sh.call(this,'result');}return r;}return _sh.apply(this,arguments);};}
function r17RetOpen(){const S=R17.sum;if(!S)throw new Error('no summary');
 r17Sheet(r17Head(4)+'<h2 class="r17-h2">'+r17E(r17t(R17_UI.rtT))+'</h2>'+r17Brand(R17_UI.office)+'<h3 class="svc-q">'+r17E(r17t(R17_UI.rtQ))+'</h3><div class="svc-opts"><button type="button" class="btn svc-opt" id="r17RtA">'+r17E(r17t(R17_UI.rtA))+'</button><button type="button" class="btn svc-opt" id="r17RtB">'+r17E(r17t(R17_UI.rtB))+'</button></div>');
 const go=etc=>{R17.ret.etc=etc;r17Sfx('tap');if(!etc){S.probs++;const g0=S.grade;S.grade=S.probs===0?'A':S.probs<=2?'B':'C';if(g0!==S.grade)r17Regrade(S.grade);}r17CheckOpen();};
 $('r17RtA').addEventListener('click',e=>{e.stopPropagation();go(true);});$('r17RtB').addEventListener('click',e=>{e.stopPropagation();go(false);});}
function r17Regrade(g){if(guide.practice)return;try{const o=JSON.parse(R17.recR||'null'),up=(a,b)=>!a||GGR[b]>GGR[a]?b:a;best.rent17=up(R17.recB,g);const n=Object.assign({n:0},o||{});n.n=(n.n||0)+1;if(n.g==null||GGR[g]>GGR[n.g])n.g=g;if(n.s==null||GGR[g]>n.s)n.s=GGR[g];gameRecs().rent17=n;persist();}catch(e){r17Log(e,'regrade');}}
try{const _cl=FX17.celebrate;FX17.celebrate=function(){if(R17.noCel&&performance.now()-R17.noCel<2500&&(R17.phase==='ret'||R17.phase==='check'))return null;return _cl.apply(this,arguments);};}catch(e){r17Log(e,'celebrate');}
// 店員檢查：相機慢慢繞車，清單一項一項出來；沒記錄的舊傷會被找出來（相機轉過去、紅圈）
function r17CheckOpen(){const S=R17.sum;try{if(S.nd.any||(typeof V21D!=='undefined'&&V21D.dmg>0))r17Reapply();}catch(e){r17Log(e,'reapply ret');}   // 車殼撞凹了：舊傷照新的表面重貼
 R17.phase='check';r17Mode('check');const C=R17.cam;Object.assign(C,{az:C.az||0.8,azT:(C.az||0.8)+0.4,y:1.6,yT:1.6,dist:r17Dist0(),distT:r17Dist0(),zoom:false,open:null,focus:null,fc:null});
 $('r17Top').innerHTML='<div class="r17-tl2"><div class="r17-eb2"><b data-noi18n lang="ja">'+R17_UI.brand+'</b> '+r17E(r17t(R17_UI.office))+'</div><h2><span data-noi18n lang="ja">'+R17_UI.chk+'</span></h2><small class="r17-chs">'+r17E(r17t(R17_UI.chkSub))+'</small></div>';
 $('r17SHud').innerHTML='';$('r17Bot').innerHTML='<ul class="r17-chk" id="r17Chk"></ul><div class="r17-act"><button type="button" class="btn" id="r17Skip">'+r17E(r17t(R17_UI.skip))+'</button></div>';
 $('r17Skip').addEventListener('click',e=>{e.stopPropagation();r17SettleOpen();});
 const steps=[];const add=(t,v,ok,az,spot)=>steps.push({t,v,ok,az,spot});
 add(R17_RC.old,S.missed.length?r17F(R17_RC.oldMiss,[S.missed.length]):r17F(R17_RC.oldOk,[S.found,S.N]),!S.missed.length,0.6);
 for(const s of S.missed)add(R17_UI.hmm,r17SpotName(s),false,r17SpotAz(s),s);
 add(R17_RC.neu,S.nd.any?(S.nd.zones.map(z=>r17t(R17_ZONE[z.i])+' '+r17t(R17_LV[z.lv])).join(I18N.on?', ':'、')||r17t(R17_RC.scr)):r17t(R17_RC.none),!S.nd.any,S.nd.zones.length?[0,Math.PI,Math.PI/2,-Math.PI/2][S.nd.zones[0].i]:2.2);
 add(r17FuelK(S),r17FuelV(S),S.fueled,3.0);add(R17_RC.etc,R17.ret.etc?r17t(R17_RC.etcOut):r17t(R17_RC.etcIn),R17.ret.etc,3.6);
 add(R17_RC.time,r17HmR(S)+' ('+r17Hm(R17_DUE)+')',!S.late,4.2);add(R17_RC.viol,String(S.viol.length),!S.viol.length,4.8);
 R17.chk={steps,i:0,t:0};r17StaffOn();}
function r17SpotAz(s){const p=s.h&&s.h.pl;if(!p)return 0.6;const S=R17.shape||{z0:-2,z1:2};const zc=((S.z0||-2)+(S.z1||2))/2;return Math.atan2(p.x,p.z-zc);}
function r17CheckFrame(dt){const K=R17.chk;if(!K)return;{const now=performance.now();K.t+=Math.min(0.4,(now-(K.pt||now))/1000);K.pt=now;}   // 真實時間：畫面慢的機器也不會拖
 const C=R17.cam;const cur=K.steps[K.i];if(cur&&cur.az!=null)C.azT=C.az+wrapA(cur.az-C.az);
 if(cur&&cur.spot){const nd=r17NeedOf(cur.spot.sp);const H=(R17.shape&&R17.shape.y1)||1.5;C.yT=nd==='hi'?H+2.1:nd==='gate'?H+0.9:nd==='lo'||nd==='low'||nd==='loGate'||nd==='door'?0.5:1.3;C.distT=3.0;C.focus=cur.spot.h.pl.clone();if(/g$/.test(cur.spot.id))C.azT=C.az+wrapA(Math.sign(cur.spot.h.pl.x)*Math.PI*0.8-C.az);}else{C.yT=1.6;C.distT=r17Dist0();C.focus=null;}
 r17StaffFrame(dt);r17CheckMark(cur);
 const dur=cur&&cur.spot?1.7:0.85;if(K.t>dur){K.t=0;if(cur){const ul=$('r17Chk');if(ul){const li=gameEl('li',cur.ok?'ok':'bad',null,ul);li.innerHTML='<span>'+r17E(r17t(cur.t))+'</span><b>'+r17E(r17t(cur.v))+' '+(cur.ok?'✓':'✗')+'</b>';ul.scrollTop=ul.scrollHeight;}r17Sfx(cur.ok?'tap':'bad');if(cur.spot)r17Hap('warn');}
  K.i++;if(K.i>K.steps.length){R17.chk=null;setTimeout(()=>{if(R17.phase==='check')r17SettleOpen();},500);}}}
function r17CheckMark(cur){const box=$('r17Lbls');if(!box)return;if(!cur||!cur.spot||!cur.spot.mesh){box.innerHTML='';return;}if(!box.firstChild||!box.firstChild.classList.contains('miss')){box.innerHTML='';gameEl('div','r17-lb miss',null,box).innerHTML='<i></i><span></span>';}
 const el=box.firstChild,st=$('r17Stage').getBoundingClientRect(),p=r17Scr(cur.spot.mesh.getWorldPosition(new THREE.Vector3()));el.style.transform='translate('+(p.x-st.left).toFixed(0)+'px,'+(p.y-st.top).toFixed(0)+'px)';el.lastChild.textContent=r17SpotName(cur.spot);}
// 店員（1.6.1 人形 office 型別）：還車檢查時繞著車走；只在結算畫面出現（不是駕駛中）
const R17P={o:null,t:0};
function r17StaffOn(){try{const V=window.__v23vis;if(!V||!V.makePed||!car)return;if(!R17P.o){R17P.o=V.makePed('office');scene.add(R17P.o);}R17P.o.visible=true;R17P.t=0;V.animate(R17P.o,'walk');}catch(e){r17Log(e,'staff');}}
function r17StaffFrame(dt){const o=R17P.o;if(!o||!o.visible||!car)return;R17P.t+=dt;const S=R17.shape||{z0:-2.2,z1:2.2,wb:.85},a=R17P.t*0.55,rx=(S.wb||.85)+0.9,rz=((S.z1||2.2)-(S.z0||-2.2))/2+0.9,zc=((S.z1||2.2)+(S.z0||-2.2))/2;
 const lp=new THREE.Vector3(Math.sin(a)*rx,0,zc+Math.cos(a)*rz);const wp=car.localToWorld(lp);o.position.set(wp.x,car.position.y,wp.z);const tg=new THREE.Vector3(Math.cos(a)*rx,0,-Math.sin(a)*rz).applyQuaternion(car.quaternion);o.rotation.y=Math.atan2(tg.x,tg.z);}
function r17StaffOff(){if(R17P.o)R17P.o.visible=false;}
// 結算單＋章＋スタンプカード
function r17SettleOpen(){R17.phase='done';R17.chk=null;r17StaffOff();const S=R17.sum;const perfect=S.grade==='A'&&R17.mode==='full'&&!S.practice;let stamped=false,cert=false;
 if(perfect){R17.store.stamps.push({d:new Date().toISOString().slice(0,10),car:settings.car});stamped=true;cert=R17.store.stamps.length===5;r17Save();}
 const n=Math.min(5,R17.store.stamps.length),rows=[];const row=(k,v,ok)=>rows.push('<div class="r17-rr'+(ok?'':' bad')+'"><span>'+r17E(r17t(k))+'</span><b>'+r17E(v)+' '+(ok?'✓':'✗')+'</b></div>');
 row(R17_RC.old,S.missed.length?r17F(R17_RC.oldMiss,[S.missed.length]):r17F(R17_RC.oldOk,[S.found,S.N]),!S.missed.length);
 row(R17_RC.neu,S.nd.any?(S.nd.zones.map(z=>r17t(R17_ZONE[z.i])+' '+r17t(R17_LV[z.lv])).join(I18N.on?', ':'、')||r17t(R17_RC.scr)):r17t(R17_RC.none),!S.nd.any);
 row(r17FuelK(S),r17FuelV(S),S.fueled);row(R17_RC.etc,R17.ret.etc?r17t(R17_RC.etcOut):r17t(R17_RC.etcIn),R17.ret.etc);
 row(R17_RC.time,r17HmR(S)+' ('+r17Hm(R17_DUE)+')',!S.late);row(R17_RC.viol,String(S.viol.length),!S.viol.length);
 const bill=S.bill.items.map(it=>'<div class="r17-bi"><span>'+r17E(it.a?r17F(it.t,it.a):r17t(it.t))+'</span><b>'+r17Yen(it.y)+'</b></div>').join('');
 const notes=[];S.missed.forEach(s=>notes.push(r17F(R17_RC.missLine,[r17SpotName(s)])));S.nd.zones.forEach(z=>notes.push(r17F(R17_RC.newLine,[r17t(R17_ZONE[z.i]),r17t(R17_LV[z.lv])])));
 S.viol.forEach(v=>notes.push(r17t(v.txt)));const extra=[];if(R17.fuelMis)extra.push(r17F(R17_RC.fuelMis,[R17.fuelMis]));if(R17.desk.mis&&R17.mode==='full')extra.push(r17F(R17_RC.deskMis,[R17.desk.mis]));if(R17.mode==='full'){extra.push(r17F(R17_RC.scoreL,[R17.score]));if(R17.traps)extra.push(r17F(R17_RC.trapN,[R17.traps]));}extra.push(r17F(R17_RC.planL,[r17t(R17_RC.plan[R17.desk.plan])]));if(R17.egg)extra.push(r17t(R17_RC.egg));
 const lack=[];if(S.missed.length)lack.push(r17F(R17_UI.lkOld,[S.missed.length]));if(S.nd.any)lack.push(r17t(R17_UI.lkNew));if(!S.fueled)lack.push(r17t(R17_UI.lkFuel));if(!R17.ret.etc)lack.push(r17t(R17_UI.lkEtc));if(S.late)lack.push(r17t(R17_UI.lkLate));if(S.viol.length)lack.push(r17F(R17_UI.lkViol,[S.viol.length]));R17.lack=lack;
 const g=S.grade,noSt=R17.mode==='ret'?R17_UI.noStampRet:S.practice?R17_UI.noStampPr:null,showSt=g==='A'&&R17.mode==='full'&&!S.practice;
 r17Sheet('<div class="r17-eb">'+r17E(r17t(R17_UI.row))+' · <span data-noi18n lang="ja">'+R17_UI.chk+'</span></div>'+
  '<div class="r17-res"><div class="r17-grade g'+g+'">'+g+'</div><div><h2>'+r17E(r17t(g==='A'?R17_UI.perfectT:R17_UI.okT))+'</h2><small data-noi18n lang="ja">'+R17_UI.thanks+'</small></div></div>'+
  '<div class="r17-rcpt"><div class="r17-rct"><span data-noi18n lang="ja">'+R17_UI.chk+'</span></div>'+rows.join('')+
   '<div class="r17-bill"><div class="r17-bt"><b>'+r17E(r17t(R17_UI.billT))+'</b><b class="r17-total'+(S.bill.total>0?' bad':'')+'" id="r17Total">¥0</b></div>'+bill+'<small>'+r17E(r17t(R17_UI.virtual))+'</small></div>'+
   (showSt?'<div class="r17-stamp" id="r17Stamp">'+r17E(r17t(R17_UI.stamp)).replace('\n','<br>')+'</div>':'')+'</div>'+
  (notes.length?'<ul class="r17-notes">'+notes.map(t=>'<li>'+r17E(t)+'</li>').join('')+'</ul>':'')+
  '<div class="r17-scard2"><b data-noi18n lang="ja">'+R17_UI.stampCard+'</b>'+r17Stamps(n,true,stamped)+'<small>'+r17E(r17F(R17_UI.stampN,[n]))+'</small>'+(stamped?'<small class="r17-nost new">'+r17E(r17F(R17_UI.stNew,[n]))+'</small>':!noSt&&lack.length?'<small class="r17-nost no">'+r17E(r17F(R17_UI.stNo,[lack.join(I18N.on?'; ':'、')]))+(n?' '+r17E(r17F(R17_UI.stOld,[n])):'')+'</small>':'')+(noSt?'<small class="r17-nost">'+r17E(r17t(noSt))+'</small>':'')+(n>=5?'<button type="button" class="btn" id="r17CertB2">'+r17E(r17t(R17_UI.certBtn))+'</button>':'')+'</div>'+
  '<p class="r17-extra">'+extra.map(r17E).join(' · ')+'</p>'+
  '<section class="r17-what"><b>'+r17E(r17t(R17_UI.whatT))+'</b><p>'+r17E(r17t(R17_UI.whatP))+'</p></section>'+
  '<div class="actions r17-fin"><button type="button" class="btn primary" id="r17Again">'+r17E(r17t(R17_UI.again))+'</button><button type="button" class="btn" id="r17Other">'+r17E(r17t(R17_UI.other))+'</button><button type="button" class="btn" id="r17ToLv">'+r17E(r17t(R17_UI.toLv))+'</button></div>');
 $('r17Again').addEventListener('click',e=>{e.stopPropagation();r17Reset();openBrief(levelIdx);});
 $('r17Other').addEventListener('click',e=>{e.stopPropagation();r17Reset();openBrief(levelIdx);try{gameCarPickOpen();}catch(_){}});
 $('r17ToLv').addEventListener('click',e=>{e.stopPropagation();r17Reset();openMenu();try{gameMenuTab('levels');}catch(_){}});
 const cb=$('r17CertB2');if(cb)cb.addEventListener('click',e=>{e.stopPropagation();r17CertOpen('settle');});
 // 金額跳動、蓋章
 const tot=$('r17Total'),T=S.bill.total,t0=performance.now();const run=()=>{const k=Math.min(1,(performance.now()-t0)/900);if(tot)tot.textContent=r17Yen(T*k*k);if(k<1&&$('r17Total')===tot)requestAnimationFrame(run);else if(T>0)r17Sfx('cash');};if(T>0)setTimeout(run,250);else if(tot)tot.textContent=r17Yen(0);
 const stp=$('r17Stamp');if(stp)setTimeout(()=>{stp.classList.add('on');r17Sfx('stamp');r17Hap('pass');try{const F=gFX();if(F&&F.celebrate)F.celebrate('A',cert);}catch(e){}},T>0?1300:500);
 if(cert)setTimeout(()=>{try{iapToast(r17t(R17_UI.certNew));}catch(e){}},1900);
 R17.lastRun={grade:g,stamped,cert,total:T,missed:S.missed.map(s=>s.id),fueled:S.fueled,late:S.late,nd:S.nd,items:S.bill.items.map(i=>i.k)};}
// 證書（集滿 5 個章）：用 FX17 的證書圖
function r17CertOpen(from){let el=$('r17Cert');if(!el){el=gameEl('div','overlay gm-book r17-cert',null,$('app'));el.id='r17Cert';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');}
 el.innerHTML='<div class="sheet"><div class="gm-bhead"><div><div class="eyebrow">'+r17E(r17t(R17_UI.row))+'</div><h2 class="title">'+r17E(r17t(R17_UI.certT))+'</h2></div><button class="btn" type="button" id="r17CertX">'+r17E(r17t(R17_UI.close))+'</button></div><div id="r17CertOut"></div></div>';
 el.hidden=false;el.style.zIndex='40';$('r17CertX').addEventListener('click',e=>{e.stopPropagation();el.hidden=true;});
 try{const F=gFX();const st=R17.store.stamps.slice(0,5);const cv=F&&F.certificateCanvas?F.certificateCanvas({name:'',date:(st[4]||st[st.length-1]||{}).d||new Date().toISOString().slice(0,10),title:r17t(R17_UI.certTitle),kind:'trip',
  levels:st.map((s,i)=>({label:r17F(R17_UI.certRow,[i+1])+' · '+r17CarName(s.car)+' · '+s.d,grade:'A',stars:3})),total:st.length+'/5',version:'v'+GAME_VERSION}):null;
  if(cv){cv.classList.add('gm-certcv');cv.setAttribute('role','img');cv.setAttribute('aria-label',r17t(R17_UI.certT));$('r17CertOut').appendChild(cv);}}catch(e){r17Log(e,'cert');}}
/* ---------- 對照表多一列、Esc／Enter、其他 ---------- */
{const _ir=iapRows;iapRows=function(){const R=_ir.apply(this,arguments);try{const has=LEVELS.some(l=>l.key==='rent17'&&gameGroupOf(l)==='basic');const b=R.find(r=>r[0]==='暖身與基礎必練');
  if(b&&has){b[2]=Math.max(0,b[2]-1);if(b[1]>=b[2])b[4]=[];}const i=R.findIndex(r=>r[0]==='大補帖');R.splice(i<0?R.length:i,0,[R17_UI.row,0,1,null,[]]);}catch(e){r17Log(e,'iap rows');}return R;};}
addEventListener('keydown',e=>{const el=$('r17');if(!el||el.hidden)return;const cert=$('r17Cert');if(cert&&!cert.hidden){if(e.key==='Escape'){e.stopImmediatePropagation();cert.hidden=true;}return;}
 if(e.key==='Escape'){e.stopImmediatePropagation();e.preventDefault();if(R17.phase==='desk'||R17.phase==='walk'||R17.phase==='sign'||R17.phase==='inner'||R17.phase==='ev'||R17.phase==='pickres')r17Cancel();else if(R17.phase==='check')r17SettleOpen();else if(R17.phase==='done'){r17Reset();openBrief(levelIdx);}return;}
 if((e.key==='Enter'||e.key===' ')&&!(e.target&&e.target.closest&&e.target.closest('button,input,a')))e.stopImmediatePropagation();},true);
{const _p=pause;pause=function(){if(R17.fuelOpen)return;return _p.apply(this,arguments);};}
/* ---------- 樣式 ---------- */
gameCss('.r17{position:absolute;inset:0;z-index:30;display:flex;flex-direction:column;color:#eef3f6;-webkit-user-select:none;user-select:none;font-family:var(--body,system-ui,sans-serif)}.r17[hidden]{display:none!important}'+
 '.r17-walk,.r17-check{pointer-events:none}.r17-walk>*,.r17-check>*{pointer-events:auto}.r17 [hidden]{display:none!important}'+
 '.r17-top{flex:none;display:flex;gap:8px;align-items:center;padding:calc(env(safe-area-inset-top,0px) + 8px) 12px 8px;background:rgba(14,21,28,.93);border-bottom:1px solid rgba(255,255,255,.08)}'+
 '.r17-tl2{flex:1;min-width:0}.r17-eb2{font-size:11.5px;font-weight:800;color:#ffd166;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.r17-eb2 b{font-weight:900}.r17-tl2 h2{margin:2px 0 0;font-size:19px;line-height:1.2;font-weight:900}.r17-chs{font-size:12px;opacity:.8}'+
 '.r17-cnt{flex:none;min-width:58px;text-align:center;background:#1e2b36;border:1px solid rgba(255,255,255,.14);border-radius:12px;padding:5px 8px}.r17-cnt b{display:block;font:900 20px/1.1 var(--display,sans-serif);color:#fff}.r17-cnt.g b{color:#5fe0a1}.r17-cnt small{display:block;font-size:10.5px;opacity:.75;white-space:nowrap}'+
 '.r17-stage{flex:1;position:relative;min-height:140px;touch-action:none;overflow:hidden}.r17-stage.r17-open{box-shadow:inset 0 0 0 4px rgba(255,209,0,.75)}'+
 '.r17-lbls{position:absolute;inset:0;pointer-events:none}.r17-lb{position:absolute;left:0;top:0;width:0;height:0;z-index:2}.r17-lb.num{z-index:1}.r17-lb i{position:absolute;left:-17px;top:-17px;width:34px;height:34px;border-radius:50%;border:3px solid #3cd58a;box-shadow:0 0 0 2px rgba(0,0,0,.35)}'+
 '.r17-lb span{position:absolute;left:20px;top:-30px;white-space:nowrap;background:#1f8f57;color:#fff;font-size:12.5px;font-weight:800;padding:3px 8px;border-radius:8px;box-shadow:0 2px 6px rgba(0,0,0,.35)}'+
 '.r17-lb.trap i{border-color:#ffd100}.r17-lb.trap span{background:#a8790a}.r17-lb.hint i{border-color:#ffd100;animation:r17p 1s infinite}.r17-lb.hint span{background:#7a5c00}.r17-lb.miss i{border-color:#ff5a4a;width:46px;height:46px;left:-23px;top:-23px;animation:r17p 1s infinite}.r17-lb.miss span{background:#c0392b}'+
 '.r17-lb.num i{width:24px;height:24px;left:-32px;top:-32px;border:0;background:#2f6fd6;color:#fff;font:900 13px/24px var(--display,sans-serif);text-align:center;font-style:normal;box-shadow:0 0 0 2px #fff,0 2px 5px rgba(0,0,0,.4)}.r17-lb.num.cur i{background:#ffd100;color:#222;animation:r17p .8s infinite}'+
 '.r17-lb.num.tp i{background:#ff8a1f}.r17-lb.num:after{content:"";position:absolute;left:-13px;top:-13px;width:12px;height:2px;background:#fff;transform:rotate(45deg);transform-origin:0 0;box-shadow:0 0 2px rgba(0,0,0,.6)}.r17-lb.num.seen i{opacity:.92}.r17-lb.num em{position:absolute;right:-9px;top:-9px;width:16px;height:16px;border-radius:50%;background:#1fae62;color:#fff;font:900 11px/16px sans-serif;font-style:normal;box-shadow:0 0 0 1.5px #fff}'+
 '@keyframes r17p{0%,100%{transform:scale(1)}50%{transform:scale(1.18)}}'+
 '.r17-toasts{position:absolute;left:8px;right:8px;top:8px;display:flex;flex-direction:column;align-items:center;gap:6px;pointer-events:none}.r17-toast{max-width:94%;background:rgba(16,24,32,.9);border:1px solid rgba(255,255,255,.16);color:#fff;font-size:14px;font-weight:700;padding:7px 12px;border-radius:12px;text-align:center;transition:opacity .4s,transform .4s}'+
 '.r17-toast.out{opacity:0;transform:translateY(-6px)}.r17-toast.good{border-color:#3cd58a;background:rgba(18,80,52,.94)}.r17-toast.trap{border-color:#ffd100;background:rgba(110,80,0,.95);font-size:15px}.r17-toast.warn{border-color:#ffb02e}.r17-toast.combo{background:#ff7a59;border-color:#ffb3a0;font-size:15px}.r17-toast.mute{opacity:.85;font-size:12.5px}'+
 '.r17-shud{position:absolute;left:8px;right:8px;bottom:8px;display:flex;align-items:flex-end;justify-content:space-between;gap:8px;pointer-events:none}.r17-drag{background:rgba(16,24,32,.78);font-size:12px;font-weight:700;padding:4px 9px;border-radius:8px}.r17-time{font:900 20px/1 var(--display,sans-serif);background:rgba(16,24,32,.78);padding:4px 9px;border-radius:8px}.r17-time.low{color:#ff8a7f}'+
 '.r17-mode{position:absolute;left:50%;transform:translateX(-50%);bottom:36px;background:#ffd100;color:#222;font-size:13px;font-weight:900;padding:5px 10px;border-radius:10px;white-space:nowrap}'+
 '.r17-bot{flex:none;background:rgba(14,21,28,.95);padding:8px 10px calc(env(safe-area-inset-bottom,0px) + 8px);display:flex;flex-direction:column;gap:7px;max-height:56vh;overflow-y:auto;border-top:1px solid rgba(255,255,255,.08)}'+
 '.r17-views{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.r17-v{min-height:44px;font-size:15px;line-height:1.15;white-space:normal;overflow-wrap:normal;font-weight:900;justify-content:center;padding:6px 4px}.r17-v.on{background:#ffd100;color:#1b1b1b;border-color:#ffd100}'+
 '.r17-sheetc{background:#f4f6f8;color:#17212b;border-radius:12px;padding:7px 10px}.r17-ct{display:flex;justify-content:space-between;align-items:baseline;gap:6px;margin-bottom:4px}.r17-ct b{font-size:13.5px}.r17-ct small{font-size:11px;color:#a8670a;font-weight:800}'+
 '.r17-parts{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:2px 10px}.r17-pt{display:flex;align-items:center;gap:5px;font-size:12.5px;line-height:1.25;min-height:21px}.r17-pt i{flex:none;width:17px;height:17px;border-radius:50%;background:#2f6fd6;color:#fff;font:900 10.5px/17px sans-serif;text-align:center;font-style:normal}.r17-pt.tp i{background:#ff8a1f}'+
 '.r17-pt span{flex:1;min-width:0;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.r17-pt b{flex:none;color:#1a9a55;font-weight:900}.r17-pt em{font-style:normal;font-size:11px;font-weight:900;margin-right:3px}.r17-pt em.d{color:#d8322b}.r17-pt em.c{color:#b07a00}.r17-pt.ok i,.r17-pt.tp.ok i{background:#1fae62}.r17-pt.na{opacity:.62}.r17-pt.na i{background:#8b98a3!important}.r17-pt em.n{color:#5b6873;font-weight:700}'+
 '.r17-photos{display:flex;align-items:center;gap:6px}.r17-photos>span{flex:none;font-size:12px;font-weight:800;opacity:.85;width:52px}.r17-photos>div{flex:1;display:flex;gap:6px;overflow-x:auto}.r17-ph{position:relative;flex:none;width:72px;height:54px;border-radius:8px;background:#26323d;border:1px dashed rgba(255,255,255,.3);display:flex;align-items:center;justify-content:center;overflow:hidden}'+
 '.r17-ph.on{border:2px solid #fff}.r17-ph img{width:100%;height:100%;object-fit:cover}.r17-ph b{font-size:18px;opacity:.6}.r17-ph i{position:absolute;left:2px;bottom:2px;background:#d8322b;color:#fff;font-size:10px;font-weight:800;font-style:normal;padding:0 4px;border-radius:4px}'+
 '.r17-act{display:grid;grid-template-columns:1fr 1.8fr;gap:8px}.r17-act .btn{min-height:48px;font-size:15px;font-weight:900;justify-content:center;white-space:nowrap;padding-inline:8px}'+
 '.r17-flash{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none}.r17-flash.on{animation:r17f .35s ease-out}@keyframes r17f{0%{opacity:.85}100%{opacity:0}}'+
 '.r17-conf{position:absolute;inset:0;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:20px;z-index:2}.r17-confb{background:#1d2a33;border:1px solid rgba(255,255,255,.18);border-radius:16px;padding:16px;max-width:420px}.r17-confb h3{margin:0 0 6px;font-size:18px}.r17-confb p{font-size:14.5px;line-height:1.5;opacity:.9}'+
 '.r17-sheetw{position:absolute;inset:0;overflow-y:auto;overscroll-behavior:contain;background:linear-gradient(180deg,rgba(8,15,22,.84),rgba(8,15,22,.95));padding:0 16px}.r17-sh{max-width:640px;margin:0 auto;padding:calc(env(safe-area-inset-top,0px) + 18px) 0 calc(env(safe-area-inset-bottom,0px) + 30px);display:grid;gap:12px}'+
 '.r17-eb{font-size:13px;font-weight:900;color:#ffd166}.r17-h2{margin:0;font-size:22px;font-weight:900}.r17-sub{margin:-4px 0 0;font-size:14px;opacity:.8}'+
 '.r17-brand{display:flex;align-items:center;gap:10px}.r17-brand b{display:block;font-size:17px;font-weight:900}.r17-brand small{display:block;font-size:11px;opacity:.75}.r17-logo{flex:none;width:34px;height:34px;border-radius:9px;background:#1f5f5b;box-shadow:inset 0 0 0 3px #ff7a59;position:relative}.r17-logo:after{content:"";position:absolute;left:9px;top:8px;width:16px;height:18px;border-radius:3px 3px 8px 8px;border:3px solid #fff;border-top-width:5px;box-sizing:border-box}'+
 '.r17-desk{display:grid;gap:12px}.r17-staff{display:flex;gap:10px;align-items:center}.r17-staff .svc-scr{flex:1}.r17-av{flex:none;width:46px;height:46px;border-radius:50%;background:radial-gradient(circle at 50% 38%,#f1cfae 0 30%,transparent 31%),radial-gradient(circle at 50% 100%,#1f5f5b 0 55%,transparent 56%) #cfe0e4;box-shadow:0 0 0 3px #ff7a59}'+
 '.r17-prog{height:6px;border-radius:4px;background:rgba(255,255,255,.12);overflow:hidden}.r17-prog span{display:block;height:100%;background:#3cbfa2}'+
 '.r17-in{display:grid;grid-template-columns:1fr 1fr;gap:10px}.r17-card{position:relative;display:flex;flex-direction:column;align-items:stretch;gap:6px;padding:10px;border-radius:14px;border:2px solid rgba(255,255,255,.16);background:#1d2a33;color:inherit;font:inherit;text-align:center;min-height:132px}'+
 '.r17-card b{font-size:15px}.r17-card small{font-size:12px;opacity:.85;line-height:1.3}.r17-card.done{border-color:#3cd58a;background:#163a2c}.r17-card.done small{color:#8ff0bd;opacity:1;font-weight:800}.r17-card svg{width:100%;height:56px}'+
 '.r17-etc{display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px;justify-content:center;background:#10171d;border-radius:10px;padding:6px;min-height:56px}.r17-led{width:10px;height:10px;border-radius:50%;background:#555}.r17-card.done .r17-led{background:#3cd58a;box-shadow:0 0 8px #3cd58a}'+
 '.r17-slot{position:relative;width:64px;height:26px;overflow:hidden;border-bottom:4px solid #000}.r17-slot i{position:absolute;left:8px;top:2px;width:48px;height:30px;border-radius:4px;background:linear-gradient(135deg,#2c7be5,#7fb8ff);transition:top .4s}.r17-slot i.in{top:17px}.r17-etcs{flex-basis:100%;font-size:10.5px;color:#8ff0bd;line-height:1.2}'+
 '.r17-seat{position:relative;padding:14px 4px 4px}.r17-zone{position:absolute;left:57%;width:22%;top:6px;bottom:0;background:rgba(60,213,138,.25);border-radius:6px}.r17-seat input{position:relative;width:100%;accent-color:#ffd100;min-height:32px}'+
 '.r17-mir{height:60px;border-radius:30px;background:#0d1318;overflow:hidden;position:relative;touch-action:none;border:3px solid #444;cursor:grab}.r17-mir:after{content:"";position:absolute;left:50%;top:50%;width:46px;height:28px;margin:-14px 0 0 -23px;border:2px dashed rgba(255,209,0,.6);border-radius:6px}.r17-mirv{position:absolute;left:-20%;top:-30%;width:140%;height:160%;background:linear-gradient(180deg,#8fb6d6 0 45%,#5e6a74 45%)}'+
 '.r17-rw{position:absolute;left:50%;top:50%;width:44px;height:26px;margin:-13px 0 0 -22px;border:5px solid #2b2f33;border-radius:6px;background:rgba(150,190,220,.6)}'+
 '.r17-blink{background:#1d2a33;border:1px solid rgba(255,255,255,.14);border-radius:14px;padding:10px;text-align:center;display:grid;gap:6px}.r17-blink small{font-size:12.5px;opacity:.8}.r17-wheel{display:flex;align-items:center;justify-content:center;gap:10px}.r17-sw{width:74px;height:74px;border-radius:50%;border:9px solid #2b2f33;box-shadow:inset 0 0 0 3px #555}'+
 '.r17-stk{min-height:48px;min-width:96px;font-weight:800}.r17-stk.done{background:#3cd58a;color:#08261f;border-color:#3cd58a}.r17-wipe{height:0;overflow:hidden;position:relative}.r17-wipe.on{height:40px;animation:r17wh 1.1s forwards}.r17-wipe i{position:absolute;left:50%;bottom:0;width:5px;height:38px;border-radius:3px;background:#dfe6ea;transform-origin:50% 100%}.r17-wipe.on i{animation:r17w .55s 2 alternate}'+
 '@keyframes r17w{0%{transform:rotate(-70deg)}100%{transform:rotate(70deg)}}@keyframes r17wh{0%,90%{height:40px}100%{height:0}}.r17-bmsg{margin:0;font-size:14px;font-weight:700;min-height:1.2em}.r17-bmsg.egg{color:#ffd166}.r17-bmsg.ok{color:#8ff0bd}.r17-need{text-align:center;margin:0}.r17 .btn:disabled{opacity:.42}.r17 .svc-opt.good:disabled{opacity:1}'+
 '.r17-signc{background:#f6f4ee;color:#17212b;border-radius:14px;padding:12px;display:grid;gap:8px}.r17-sct{display:flex;justify-content:space-between;align-items:center;gap:8px}.r17-sct b{font-size:15px;white-space:nowrap}.r17-sct small{font-size:12px;font-weight:800;color:#1f5f5b}.r17-sgrid{display:grid;grid-template-columns:110px 1fr;gap:10px;align-items:start}.r17-sgrid svg{width:110px;height:165px}.r17-sgrid ul{margin:0;padding-left:18px;font-size:14px;line-height:1.5}'+
 '.r17-pad{position:relative;background:#fff;border:2px dashed #9aa7b3;border-radius:10px;height:110px;touch-action:none}.r17-pad canvas{width:100%;height:100%;display:block;touch-action:none}.r17-pad span{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#9aa7b3;font-size:16px;font-weight:800;pointer-events:none}.r17-tb{margin:0;font-weight:900;color:#a8670a}'+
 '.r17-brief{display:grid;gap:12px}.r17-bcar{display:grid;gap:8px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.12);border-radius:14px;padding:10px 12px}.r17-resv{display:flex;flex-direction:column;gap:2px;font-size:13.5px}.r17-resv b{color:#ffd166;font-size:12.5px}'+
 '.r17-tl{list-style:none;margin:0;padding:0;display:grid;gap:8px}.r17-tl li{display:grid;grid-template-columns:30px 1fr;column-gap:10px;align-items:center}.r17-tl i{grid-row:1/3;width:28px;height:28px;border-radius:50%;background:#2a3a46;border:2px solid #9fb0bc;display:flex;align-items:center;justify-content:center;font:900 14px/1 var(--display,sans-serif);font-style:normal}'+
 '.r17-tl li:first-child i{background:#ffd100;color:#222;border-color:#ffd100}.r17-tl b{font-size:15px}.r17-tl small{font-size:12.5px;opacity:.75}.r17-perf{background:rgba(255,209,0,.1);border:1px solid rgba(255,209,0,.4);color:#ffe17a;border-radius:10px;padding:8px 10px;font-size:13.5px;font-weight:700}'+
 '.r17-scard,.r17-scard2{display:flex;align-items:center;flex-wrap:wrap;gap:8px 12px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.12);border-radius:14px;padding:10px 12px}.r17-scard b,.r17-scard2 b{font-size:14px;color:#ffd166}.r17-scard small,.r17-scard2 small{font-size:12.5px;opacity:.8}.r17-nost{flex-basis:100%}.r17-scard2 .r17-nost.new{color:#8ff0bd;opacity:1;font-weight:800;font-size:14px}.r17-scard2 .r17-nost.no{color:#ffb3a8;opacity:1;font-weight:800;font-size:14px;line-height:1.45}.r17-stamps span.on.old{background:#5d3432;color:#e7b9b4;box-shadow:0 0 0 2px #8d5450 inset}'+
 '.r17-stamps{display:flex;gap:7px}.r17-stamps span{width:30px;height:30px;border-radius:50%;background:#2a3a46;display:flex;align-items:center;justify-content:center;font:800 13px/1 sans-serif;color:#9fb0bc}.r17-stamps span.on{background:#d8322b;color:#fff;box-shadow:0 0 0 2px #ff8a7f inset}.r17-stamps i{font-style:normal;font-weight:900}.r17-stamps.big span{width:38px;height:38px;font-size:15px}'+
 '.r17-goact{grid-template-columns:1fr 1fr!important;display:grid!important;gap:8px}.r17-goact .btn{min-height:48px;font-size:15.5px;font-weight:900;justify-content:center;width:100%}.r17-goact .btn.primary{grid-column:1/3;min-height:54px;font-size:17.5px}'+
 '.r17-res{display:flex;align-items:center;gap:14px}.r17-grade{flex:none;width:84px;height:84px;border-radius:18px;display:flex;align-items:center;justify-content:center;font:900 50px/1 var(--display,sans-serif);color:#fff;background:#1f9a5a}.r17-grade.gB{background:#2c6fb8}.r17-grade.gC{background:#b8562c}.r17-res h2{margin:0;font-size:24px}.r17-res small{font-size:13px;opacity:.8}'+
 '.r17-rcpt{position:relative;background:#f6f4ee;color:#17212b;border-radius:14px;padding:12px 14px;display:grid;gap:2px;overflow:hidden}.r17-rct{font-weight:900;font-size:15px;margin-bottom:4px}.r17-rr{display:flex;justify-content:space-between;gap:10px;font-size:14px;padding:6px 0;border-bottom:1px solid #e3dfd3}.r17-rr b{color:#1a8a4a;text-align:right}.r17-rr.bad b{color:#c0392b}'+
 '.r17-bill{display:grid;gap:4px;padding-top:8px}.r17-bt{display:flex;justify-content:space-between;align-items:baseline}.r17-bt b{font-size:15px}.r17-total{font:900 28px/1 var(--display,sans-serif)!important;color:#1a7a44}.r17-total.bad{color:#c0392b}.r17-bi{display:flex;justify-content:space-between;gap:10px;font-size:13px;color:#7a2a1f}.r17-bill small{font-size:11.5px;color:#6a7480}'+
 '.r17-stamp{position:absolute;left:41%;bottom:62px;width:88px;height:88px;border-radius:50%;border:5px solid #d8322b;color:#d8322b;display:flex;align-items:center;justify-content:center;text-align:center;font:900 17px/1.15 var(--display,sans-serif);transform:rotate(-14deg) scale(2.4);opacity:0;box-shadow:inset 0 0 0 3px rgba(216,50,43,.35)}'+
 '.r17-stamp.on{animation:r17s .32s cubic-bezier(.2,1.4,.5,1) forwards}@keyframes r17s{0%{opacity:0;transform:rotate(-14deg) scale(2.4)}100%{opacity:.92;transform:rotate(-14deg) scale(1)}}'+
 '.r17-notes{margin:0;padding:10px 12px 10px 28px;background:rgba(255,107,94,.1);border:1px solid rgba(255,107,94,.4);border-radius:12px;font-size:13.5px;line-height:1.5}.r17-extra{margin:0;font-size:13px;opacity:.8;text-align:center}'+
 '.r17-what{background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.12);border-radius:12px;padding:10px 12px}.r17-what b{font-size:14px;color:#ff9f8f}.r17-what p{margin:4px 0 0;font-size:13px;line-height:1.5;opacity:.85}'+
 '.r17-fin{display:grid!important;grid-template-columns:1.2fr 1fr 1fr;gap:8px;position:sticky;bottom:0;z-index:3;margin:0 -16px;padding:10px 16px calc(env(safe-area-inset-bottom,0px) + 12px);background:#0e161d;border-top:1px solid rgba(255,255,255,.14)}.r17-sh:has(.r17-fin){padding-bottom:0}.r17-fin .btn{min-height:50px;justify-content:center;font-weight:900;font-size:15px;white-space:nowrap;padding-inline:4px}'+
 '.r17-chk{list-style:none;margin:0;padding:0;display:grid;gap:4px;max-height:34vh;overflow-y:auto}.r17-chk li{display:flex;justify-content:space-between;gap:10px;background:#f6f4ee;color:#17212b;border-radius:8px;padding:7px 10px;font-size:14px;animation:r17in .3s ease-out}.r17-chk li b{color:#1a8a4a;text-align:right}.r17-chk li.bad b{color:#c0392b}.r17-chk li.bad{background:#ffe9e5}'+
 '@keyframes r17in{0%{opacity:0;transform:translateY(8px)}100%{opacity:1;transform:none}}.r17-check .r17-act{grid-template-columns:1fr}'+
 '@media (orientation:landscape) and (max-height:560px){.r17-walk,.r17-check{display:grid;grid-template-columns:1fr minmax(300px,42%);grid-template-rows:auto 1fr}.r17-top{grid-column:1/3}.r17-stage{grid-column:1;grid-row:2}.r17-bot{grid-column:2;grid-row:2;max-height:none}.r17-walk .r17-act{position:sticky;bottom:0;background:#0e151c;padding-top:6px}.r17-in{grid-template-columns:repeat(4,1fr)}}'+
 '@media (prefers-reduced-motion:reduce){.r17-stamp.on,.r17-flash.on,.r17-lb i,.r17-wipe.on i{animation:none!important}.r17-stamp.on{opacity:.92;transform:rotate(-14deg)}}');
/* ---------- 英文、測試掛勾 ---------- */

r17RegEn();
try{if(window.__dojo){const _sl=window.__dojo.startLevel;window.__dojo.startLevel=i=>{const lv=LEVELS[i];if(lv&&lv.key==='rent17'){levelIdx=i;if(L!==lv||!world)buildWorld(lv);r17Begin('ret');return;}return _sl(i);};}}catch(e){}
try{if(window.__dojo)window.__dojo.r17={R17,G17R,R17_SPOT,R17_PART,R17_ST,R17_YEN,R17_EN,r17Begin,r17Gen,r17Tap,r17Found,r17View,r17WalkDone,r17SignOpen,r17InnerOpen,r17Go,r17DeskPick,r17DeskNext,r17FuelOpen,r17FuelDone,r17Bill,r17Summary,r17NewDmg,r17ViewTick,r17Clock,R17_DESK,r17PartBox,r17InBox,r17Edge,r17Decal,r17Size,r17Scr,r17PL,r17Ray,r17Mat,r17Meshes,r17Shape,r17Place,r17WheelSet,r17SettleOpen,r17CertOpen,r17Reset,r17EvOpen,r17Ev,r17SN,r17PT,r17HasGate,r17NeedOf,r17MinD,r17CamStep,r17CamFrame,r17CheckOpen,r17InnerOpen,r17HowTo,R17_NO,R17_EV,r17FitOk,r17Reapply,r17PaintAt,r17Dist0,r17HmR,r17Diff,r17ApplyDecals,r17Hint,r17SpotName,r17PickResult,
 seed:v=>{R17.seedNext=v;},openBrief:i=>openBrief(i),idx:()=>LEVELS.findIndex(l=>l.key==='rent17'),clearStore:()=>{R17.store={stamps:[],best:0,eggs:0};r17Save();}};}catch(e){}
/* ===== [1.7-RENT] end ===== */
