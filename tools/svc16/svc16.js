/* ===== [1.6-SVC] 情境練習：自助加油（セルフ給油）、投幣停車場（コインパーキング）
   入口：大補帖「停車與加油」那一章標題下的卡片，不用開車，全部用點的（手機單手可玩）。
   免費：一般租車加油、白天投幣停車場；完整版：露營車（柴油＋信用卡）、夜間＋最大料金算錢。
   加油說明只有一份來源 SVC_FUEL：大補帖「停車與加油」的加油條目、「停車場與加油站」關卡的 G19_FUEL 解說、本情境練習都從這裡取。
   加油站「かぜみち石油」、停車場「まちかどパーク」是虛構品牌（配色也是自訂，不像任何真實公司）。
   不改原本函式：gameBookEl 包一層插入卡片；新浮層 #gmSvc。 ===== */
const SVC_EN={};
const svcTxt=x=>Array.isArray(x)?x[0]:x;
// 加油說明唯一來源：[中文, 英文]（前四條就是大補帖原本的文字，英文沿用原本的翻譯）
const SVC_FUEL={
 self:['加油站多數是<b>自助（セルフ）</b>：照機器畫面一步一步選，先選油種。',"Most gas stations are <b>self-service (セルフ)</b>: follow the machine's screen step by step, choosing the fuel type first."],
 color:['油槍顏色：<b>レギュラー（一般汽油）紅色</b>、ハイオク（高級汽油）黃色、<b>軽油（柴油）綠色</b>。租的汽油車加錯成軽油會讓引擎損壞。','Nozzle colors: <b>レギュラー (regular gasoline): red</b>, ハイオク (premium gasoline): yellow, <b>軽油 (diesel): green</b>. Putting 軽油 (diesel) in a gasoline rental car will damage the engine.'],
 static:['加油前先摸一下<b>靜電消除墊</b>；加完把油槍掛回去、油箱蓋關到聽見「喀」一聲。',"Touch the <b>static-discharge pad</b> before refueling; when you're done, hang the nozzle back up and close the fuel cap until it clicks."],
 full:['還車前加滿（満タン）。山區和鄉下的加油站晚上、假日可能不營業，油剩一半就先加。',"Return the car with a full tank — 満タン (full tank). Gas stations in the mountains and countryside may be closed at night and on holidays, so refuel once you're down to half a tank."],
 reg:['レギュラー＝一般汽油（紅色）。','レギュラー = regular gasoline (red).'],
 kei:['軽油是柴油（綠色），「軽」不是「比較輕的油」，汽油車加錯會讓引擎損壞。',"軽油 is diesel (green); 「軽」 doesn't mean \"lighter fuel\", and putting it in a gasoline car damages the engine."],
 lid:['不確定就看油箱蓋內側的標示或問店員。','If unsure, check the label inside the fuel door or ask the staff.'],
 pad:['先摸靜電消除墊，去掉身上的靜電；','Touch the static-discharge pad first to clear static from your body;'],
 eng:['停好就先熄火：加油時引擎要關掉，也不要用手機。',"Turn the engine off as soon as you stop: keep it off while refueling, and don't use your phone."],
 off:['加油時引擎要熄火，也不要用手機。',"keep the engine off while refueling, and don't use your phone."],
 hang:['油槍掛回原位、油箱蓋關緊（聽見喀一聲）。','Hang the nozzle back in place and tighten the fuel cap (until you hear a click).'],
 rule:['還車前加滿（満タン）是一般規定。','Returning the car with a full tank (満タン) is the usual rule.'],
 stop:['自動跳停後不要再補，油會噴出來。',"After the automatic stop, don't top up — fuel can spray out."],
 cash:['現金是先付：先把錢投進去，加完多的會找零。','Cash is paid first: put the money in, and the extra comes back as change after refueling.'],
 card:['信用卡：先插卡，加完才照實際加的量扣款。','Credit card: insert the card first; it is charged for the actual amount after refueling.'],
 change:['現金找零有兩種：機器直接吐零錢；或收據上印條碼，要拿到「精算機」掃描才找零（最常忘）。','Cash change comes two ways: the pump pays it out directly, or the receipt has a barcode you scan at the change machine (精算機) — the one people forget.'],
 wrong:['加錯油：<b>不要發動引擎</b>，馬上告訴店員、叫道路救援；修理費可能要幾萬到幾十萬日圓。','Wrong fuel: <b>do not start the engine</b>; tell the staff right away and call roadside assistance. Repairs can cost tens to hundreds of thousands of yen.'],
 hio:['ハイオク是高級汽油：加了不會壞，只是比較貴；租車照規定加レギュラー就好。',"ハイオク is premium gasoline: it won't hurt the car, it just costs more. For a rental, Regular is what you need."],
 camper:['露營車多半是<b>柴油車</b>，要加<b>軽油（綠色）</b>；看油箱蓋內側的標示，或問租車公司。','Campervans are usually <b>diesel</b>, so they take <b>軽油 (green)</b>. Check the label inside the fuel door or ask the rental company.'],
 gasDsl:['柴油車加成汽油，會傷油泵和噴油嘴，修理比汽油車加錯柴油還貴。','Gasoline in a diesel damages the fuel pump and injectors — an even costlier repair than diesel in a gasoline car.']};
// 把幾條接成一段（中文直接接、英文空一格），順便登記英文
function svcJ(){const ks=[...arguments];const zh=ks.map(k=>SVC_FUEL[k]?SVC_FUEL[k][0]:svcTxt(k)).join(''),en=ks.map(k=>SVC_FUEL[k]?SVC_FUEL[k][1]:(Array.isArray(k)?k[1]:'')).join(' ');if(en)SVC_EN[zh]=en;return zh;}
// 一般字串：[中文, 英文] → 中文（登記英文）
function S_(zh,en){SVC_EN[zh]=en;return zh;}
for(const k in SVC_FUEL)SVC_EN[SVC_FUEL[k][0]]=SVC_FUEL[k][1];
// ---- 大補帖「停車與加油」的加油條目、G19_FUEL 解說改成從 SVC_FUEL 取 ----
try{const P=BOOK.find(c=>c[0]==='停車與加油');if(P){const map=[['self','加油站多數是'],['color','油槍顏色：'],['static','加油前先摸'],['full','還車前加滿（満タン）。山區']];
  P[1]=P[1].map(t=>{for(const[k,pre]of map)if(svcTxt(t).startsWith(pre))return SVC_FUEL[k][0]+(t.includes('gm-tw')?TW:'');return t;});}}catch(e){__elog(e,'svc book');}
try{if(typeof G19_FUEL!=='undefined'){G19_FUEL[0].e=svcJ('reg','kei','lid');G19_FUEL[1].e=svcJ('pad','off');G19_FUEL[2].e=svcJ('hang','rule');}}catch(e){__elog(e,'svc g19');}

// ---- 情境資料 ----
// 步驟欄位：st 加油機階段（0 停車 1 支払い 2 油種 3 給油量 4 静電気 5 給油 6 精算）；fl 擋板（down／up）；jp 機器畫面日文；gl 中文說明；
// q 題目；o 選項（字串，或 {n 日文, g 說明, c 顏色 r/h/d}）；a 正解；x 解說（答對答錯都顯示）；xo 某個錯誤選項的專屬解說；fx 錯誤選項的效果（scrape＝壓到擋板）；pad 數字鍵正解；sign 顯示價目板
const FU=(n,g,c)=>({n,g,c});
const SVC_FUELBTN=[FU('レギュラー',S_('一般汽油','Regular gasoline'),'r'),FU('ハイオク',S_('高級汽油','Premium gasoline'),'h'),FU('軽油',S_('柴油','Diesel'),'d')];
const SVC_NOZ=[FU('',S_('紅色油槍','Red nozzle'),'r'),FU('',S_('黃色油槍','Yellow nozzle'),'h'),FU('',S_('綠色油槍','Green nozzle'),'d')];
const SVC_JP={
 stop:['エンジンを止めてください',S_('請將引擎熄火','Please turn off the engine')],
 pay:['お支払い方法を選んでください',S_('請選擇付款方式','Choose how to pay')],
 fuel:['油種を選んでください',S_('請選擇油種','Choose the fuel type')],
 amt:['給油量を選んでください',S_('請選擇加油量','Choose how much fuel')],
 sta:['静電気除去シートに触れてください',S_('請觸摸靜電消除墊','Touch the static-discharge pad')],
 noz:['ノズルを取って給油してください',S_('請拿起油槍加油','Lift the nozzle and refuel')],
 done:['満タンになりました',S_('已經加滿','The tank is full')],
 rcpt:['レシートをお取りください',S_('請取收據','Please take your receipt')],
 vac:['空',S_('有空位','Spaces available')],
 lock:['ロック板が上がります',S_('擋板即將升起','The lock plate is rising')],
 num:['駐車番号を入力してください',S_('請輸入車位號碼','Enter your space number')],
 fee:['料金をお支払いください',S_('請付款','Please pay the fee')],
 ryo:['領収書が必要な方はボタンを押してください',S_('需要收據請按按鈕','Press the button if you need a receipt')],
 down:['ロック板が下がりました',S_('擋板已放下','The lock plate is down')],
 sign:['料金のご案内',S_('收費說明','Parking rates')]};
const SVC_SCRAPE=S_('「ガリッ」！擋板還立著：會刮傷車底、弄壞設備，業者有監視器拍的車牌紀錄，會照車牌求償。先繳費、看擋板放下再開。','"Scrrrape!" The lock plate is still up: you scratch the underbody and break the equipment, and the operator has the plate on camera and will bill you. Pay first and wait for the plate to drop.');
const SVC_BILL=S_('有的精算機不收五千、一萬円紙鈔：先準備千円紙鈔和硬幣。','Some pay machines take no ¥5,000 or ¥10,000 bills: have ¥1,000 bills and coins ready.');
const SVC_PADX=S_('車位號碼輸錯，等於幫別人付錢，通常不退，自己的擋板也不會放下。','Enter the wrong number and you pay for someone else — usually no refund — and your own plate stays up.');
const SVC_OUT=S_('繳費後要在幾分鐘內開出車位；拖太久擋板會再升起、重新計費。','After paying, leave the space within a few minutes; wait too long and the plate rises again and the meter restarts.');
const SVC_SC={
 fuel:{free:true,kind:'pump',title:S_('自助加油：一般租車','Self-service fuel: regular rental car'),sub:S_('現金付款・レギュラー・加滿還車','Cash · Regular · return full'),
  tip:S_('台灣人最常錯：把「軽油」當成比較輕的汽油。軽油是柴油。','The most common mistake: thinking 軽油 is a "light" gasoline. 軽油 is diesel.'),steps:[
  {st:0,jp:'stop',q:S_('開到油槍旁停好了。第一件事？','You have pulled up at the pump. First thing?'),o:[S_('引擎熄火','Turn off the engine'),S_('開著引擎吹冷氣，比較舒服','Keep the engine running for the AC'),S_('先下車拿油槍','Get out and grab the nozzle')],a:0,x:svcJ('eng')},
  {st:1,jp:'pay',q:S_('選了「現金」。接下來？','You chose cash (現金). Next?'),o:[S_('先把錢投進去（例如 5,000 円）','Put the money in first (e.g. ¥5,000)'),S_('先加油，加完再投錢','Refuel first, pay afterwards'),S_('把錢交給店員','Hand the money to the staff')],a:0,x:svcJ('cash')},
  {st:2,jp:'fuel',q:S_('這台租車是一般汽油車，油箱蓋內側寫「レギュラー」。選哪個？','This rental is a gasoline car; the label inside the fuel door says Regular (レギュラー). Which one?'),o:SVC_FUELBTN,a:0,x:svcJ('reg','kei','lid'),xo:{1:svcJ('hio'),2:svcJ('kei','wrong')}},
  {st:3,jp:'amt',q:S_('明天要還車。選哪個？','You return the car tomorrow. Which one?'),o:[{n:'満タン',g:S_('加滿','Full tank')},{n:'金額指定',g:S_('指定金額 1,000 円','Set amount: ¥1,000')},{n:'数量指定',g:S_('指定數量 10 L','Set volume: 10 L')}],a:0,x:svcJ('full')},
  {st:4,jp:'sta',q:S_('拿油槍、開油箱蓋之前？','Before lifting the nozzle and opening the fuel cap?'),o:[S_('摸一下靜電消除墊','Touch the static-discharge pad'),S_('直接開油箱蓋','Just open the fuel cap'),S_('先滑手機查路線','Check the route on your phone')],a:0,x:svcJ('pad','off')},
  {st:5,jp:'noz',q:S_('要拿哪一支油槍？','Which nozzle?'),o:SVC_NOZ,a:0,x:svcJ('color'),xo:{2:svcJ('kei','wrong')}},
  {st:5,jp:'done',q:S_('「喀」一聲，自動跳停了。接下來？','Click — the pump stopped automatically. Next?'),o:[S_('油槍掛回去、油箱蓋關到「喀」一聲','Hang up the nozzle and close the cap until it clicks'),S_('再多補一點，加到最滿','Top up a little more'),S_('油箱蓋先放在機器上，等一下再關','Leave the cap on the pump and close it later')],a:0,x:svcJ('stop','hang')},
  {st:6,jp:'rcpt',q:S_('收據上印著條碼，零錢沒有出來。怎麼辦？','The receipt has a barcode and no change came out. What now?'),o:[S_('拿收據到「精算機」掃條碼領零錢','Scan the receipt barcode at the change machine (精算機)'),S_('零錢應該不會找了，直接走','The change is gone; just leave'),S_('到下一個加油站再領','Collect it at the next station')],a:0,x:svcJ('change'),xo:{1:svcJ(['這樣會少拿 355 円。','You would lose ¥355.'],'change'),2:svcJ(['這樣會少拿 355 円。','You would lose ¥355.'],'change')}}]},
 park:{free:true,kind:'park',title:S_('投幣停車場：白天','Coin parking: daytime'),sub:S_('車位擋板・精算機・領收書','Lock plate · pay machine · receipt'),
  tip:S_('最常錯：沒繳費就開走、車位號碼輸錯。','The most common mistakes: driving off without paying, and entering the wrong space number.'),steps:[
  {fl:'down',sign:1,jp:'vac',q:S_('要停哪一格？','Which space?'),o:[S_('擋板平躺、格子空著的那格','The empty one with the plate lying flat'),S_('擋板立起來的那格（看起來沒車）','The one with the plate up (looks empty)'),S_('用三角錐圍起來的那格','The one blocked with cones')],a:0,x:S_('擋板立起來、圍著三角錐或設備變形的格子不要停；選擋板平躺的空格，慢慢倒車進去。','Skip spaces with the plate up, cones, or damaged equipment; pick an empty one with the plate flat and back in slowly.')},
  {fl:'up',jp:'lock',q:S_('倒車停進 5 號了。接下來？','You backed into space 5. Next?'),o:[S_('車停住不要再動，等擋板升起','Stay put and let the plate rise'),S_('擋板升起前，再前後調整位置','Shuffle back and forth before it rises'),S_('先停一半，車頭轉出去','Park halfway with the nose out')],a:0,x:S_('停好後幾分鐘內，車底下的擋板會自動升起；之後都不要再移動車子。','Within a few minutes the plate under the car rises by itself; after that, don\'t move the car.')},
  {fl:'up',jp:'lock',q:S_('逛完街回來，停了 1.5 小時。要開走了，先？','Back after 1.5 hours of shopping. Before leaving?'),o:[S_('走到精算機繳費','Walk to the pay machine and pay'),S_('直接開走，擋板會自己倒下','Just drive off; the plate will fold down'),S_('倒車退出去，就壓不到擋板','Reverse out so you miss the plate')],a:0,x:S_('先到精算機繳費，看擋板放下再開。','Pay at the machine first, and drive only after the plate drops.'),xo:{1:SVC_SCRAPE,2:SVC_SCRAPE},fx:{1:'scrape',2:'scrape'}},
  {fl:'up',jp:'num',q:S_('輸入你的車位號碼，再按「確認」。','Enter your space number, then press Confirm.'),pad:'5',x:SVC_PADX},
  {fl:'up',sign:1,jp:'fee',q:S_('白天 30 分 200 円，停 1.5 小時＝600 円。怎麼付？','Daytime is ¥200 per 30 min, so 1.5 hours = ¥600. How do you pay?'),o:[S_('投 1,000 円紙鈔（找 400 円）','Insert a ¥1,000 bill (¥400 change)'),S_('投 10,000 円紙鈔','Insert a ¥10,000 bill'),S_('先不付，下次再付','Skip it and pay next time')],a:0,x:SVC_BILL,xo:{2:SVC_SCRAPE}},
  {fl:'down',jp:'ryo',q:S_('要拿收據報帳。','You need a receipt.'),o:[S_('繳完後按「領収書」按鈕','Press 領収書 (receipt) after paying'),S_('繳費前先按「領収書」','Press 領収書 before paying'),S_('停車場不給收據','Parking lots don\'t give receipts')],a:0,x:S_('領収書要繳費完成後再按；沒出來就看看出口裡面。','Press 領収書 after the payment is done; if nothing appears, look inside the slot.')},
  {fl:'down',jp:'down',q:S_('擋板放下了。','The plate is down.'),o:[S_('幾分鐘內把車開出車位','Drive out of the space within a few minutes'),S_('先去便利商店買個東西再回來','Pop into the convenience store first'),S_('坐在車上滑手機，慢慢來','Sit in the car on your phone for a while')],a:0,x:SVC_OUT}]},
 camper:{free:false,kind:'pump',camper:true,title:S_('自助加油：露營車（柴油）','Self-service fuel: campervan (diesel)'),sub:S_('信用卡・軽油・加滿還車','Credit card · 軽油 · return full'),
  tip:S_('露營車多半是柴油：加「軽油」（綠色），不要加レギュラー。','Campervans are usually diesel: use 軽油 (green), not Regular.'),steps:[
  {st:0,jp:'stop',q:S_('露營車開到油槍旁停好了。第一件事？','You have pulled the campervan up at the pump. First thing?'),o:[S_('引擎熄火','Turn off the engine'),S_('開著引擎，車上冰箱才不會停','Keep the engine on for the fridge'),S_('先下車拿油槍','Get out and grab the nozzle')],a:0,x:svcJ('eng')},
  {st:1,jp:'pay',q:S_('這次用信用卡（クレジットカード）。','This time you pay by credit card (クレジットカード).'),o:[S_('先插卡，加完才照實際加的量扣款','Insert the card first; it is charged for the actual amount'),S_('加完油再去店裡付現金','Refuel, then pay cash in the shop'),S_('先投現金再插卡','Insert cash, then the card')],a:0,x:svcJ('card')},
  {st:2,jp:'fuel',q:S_('這台是露營車，油箱蓋內側寫「軽油」。選哪個？','This is a campervan; the label inside the fuel door says 軽油. Which one?'),o:SVC_FUELBTN,a:2,x:svcJ('camper'),xo:{0:svcJ('gasDsl','wrong'),1:svcJ('gasDsl','wrong')}},
  {st:3,jp:'amt',q:S_('明天要還車。選哪個？','You return the car tomorrow. Which one?'),o:[{n:'満タン',g:S_('加滿','Full tank')},{n:'金額指定',g:S_('指定金額 1,000 円','Set amount: ¥1,000')},{n:'数量指定',g:S_('指定數量 10 L','Set volume: 10 L')}],a:0,x:svcJ('full')},
  {st:4,jp:'sta',q:S_('拿油槍、開油箱蓋之前？','Before lifting the nozzle and opening the fuel cap?'),o:[S_('摸一下靜電消除墊','Touch the static-discharge pad'),S_('直接開油箱蓋','Just open the fuel cap'),S_('先滑手機查路線','Check the route on your phone')],a:0,x:svcJ('pad','off')},
  {st:5,jp:'noz',q:S_('要拿哪一支油槍？','Which nozzle?'),o:SVC_NOZ,a:2,x:svcJ('color','camper'),xo:{0:svcJ('gasDsl','wrong'),1:svcJ('gasDsl','wrong')}},
  {st:5,jp:'done',q:S_('「喀」一聲，自動跳停了。接下來？','Click — the pump stopped automatically. Next?'),o:[S_('油槍掛回去、油箱蓋關到「喀」一聲','Hang up the nozzle and close the cap until it clicks'),S_('再多補一點，加到最滿','Top up a little more'),S_('油箱蓋先放在機器上，等一下再關','Leave the cap on the pump and close it later')],a:0,x:svcJ('stop','hang')},
  {st:6,jp:'rcpt',q:S_('加完了，機器吐出收據。','Done — the pump prints a receipt.'),o:[S_('拿回信用卡和收據，收據留著','Take back your card and the receipt, and keep it'),S_('卡片留在機器裡，下一個人會拿','Leave the card; the next person will take it'),S_('收據不用拿','Leave the receipt')],a:0,x:S_('信用卡記得拔回來；收據留著，還車時可以證明加滿了。','Remember to take your card; keep the receipt as proof that you filled up when you return the car.')}]},
 night:{free:false,kind:'park',title:S_('投幣停車場：夜間與最大料金','Coin parking: night rates and daily caps'),sub:S_('算算看要付多少','Work out what you pay'),
  tip:S_('最常錯：最大料金寫「1回限り」只算一次，超過後照一般費率加。','The most common mistake: a cap marked 1回限り applies only once; after that the normal rate adds up.'),steps:[
  {fl:'up',sign:1,jp:'sign',q:S_('晚上 20:30 停進來，隔天 7:30 開走（11 小時，全在夜間）。要付多少？','In at 20:30, out at 7:30 next morning (11 hours, all at night). How much?'),o:[S_('400 円','¥400'),S_('1,100 円','¥1,100'),S_('1,200 円','¥1,200')],a:0,x:S_('夜間 60 分 100 円 × 11 小時＝1,100 円，但有「夜間最大 400 円」，所以付 400 円。','Night rate ¥100 per hour × 11 = ¥1,100, but the night cap (夜間最大) is ¥400, so you pay ¥400.')},
  {fl:'up',sign:1,jp:'sign',q:S_('早上 7:30 停到晚上 19:30（12 小時，全在白天）。要付多少？','In at 7:30, out at 19:30 (12 hours, all daytime). How much?'),o:[S_('1,200 円','¥1,200'),S_('4,800 円','¥4,800'),S_('400 円','¥400')],a:0,x:S_('白天 30 分 200 円 × 24＝4,800 円；有「入庫後24時間 最大 1,200 円」，所以付 1,200 円。','Daytime ¥200 per 30 min × 24 = ¥4,800, but the 24-hour cap is ¥1,200, so you pay ¥1,200.')},
  {fl:'up',jp:'sign',q:S_('另一家的看板寫「最大 1,200 円（入庫後24時間・1回限り）」。停 2 天會怎樣？','Another lot says "max ¥1,200 (24 h after entry, 1回限り)". What if you stay 2 days?'),o:[S_('第 1 天 1,200 円，第 2 天起照一般費率加，可能好幾千円','¥1,200 for day 1, then the normal rate — possibly several thousand yen'),S_('每天 1,200 円，2 天 2,400 円','¥1,200 a day, ¥2,400 for 2 days'),S_('2 天總共 1,200 円','¥1,200 in total')],a:0,x:S_('「1回限り」只算一次，超過後照一般費率加；寫「繰り返し」才是每 24 小時再算一次最大料金。停之前先看看板上的小字。','1回限り means the cap applies once, then the normal rate adds up; only 繰り返し (repeating) caps again every 24 hours. Read the small print before you park.')},
  {fl:'up',jp:'num',q:S_('回來要開走。輸入車位號碼，再按「確認」。','Time to leave. Enter your space number, then press Confirm.'),pad:'5',x:SVC_PADX},
  {fl:'up',jp:'fee',q:S_('畫面顯示 400 円。怎麼付？','The screen shows ¥400. How do you pay?'),o:[S_('投 100 円硬幣 4 枚，或千円紙鈔','Four ¥100 coins, or a ¥1,000 bill'),S_('投 5,000 円紙鈔','A ¥5,000 bill'),S_('晚上不用付','No need to pay at night')],a:0,x:SVC_BILL,xo:{2:SVC_SCRAPE}},
  {fl:'down',jp:'down',q:S_('擋板放下了。','The plate is down.'),o:[S_('幾分鐘內把車開出車位','Drive out of the space within a few minutes'),S_('先去便利商店買個東西再回來','Pop into the convenience store first'),S_('坐在車上滑手機，慢慢來','Sit in the car on your phone for a while')],a:0,x:SVC_OUT}]}};
const SVC_ORDER=['fuel','park','camper','night'];
const SVC_UI={box:S_('情境練習','Practice scenarios'),boxSub:S_('不用開車，一步一步點，約 2 分鐘','No driving — tap through step by step, about 2 minutes'),free:S_('免費','Free'),full:S_('完整版','Full version'),best:S_('最佳 {0}','Best {0}'),
 step:S_('第 {0}／{1} 步','Step {0} of {1}'),ok:S_('答對','Correct'),bad:S_('不對','Not quite'),next:S_('下一步','Next'),fin:S_('看結果','See result'),
 again:S_('再練一次','Try again'),back:S_('回大補帖','Back to the guide'),close:S_('關閉','Close'),mis:S_('做錯 {0} 次','{0} mistakes'),mis0:S_('全部一次答對','All correct on the first try'),
 rA:S_('很好，到日本照這樣做就對了。','Well done — do exactly this in Japan.'),rB:S_('差一點，看一下下面的重點再練一次。','Almost — check the point below and try again.'),rC:S_('再練一次，記住每一步的順序。','Try again and learn the order of the steps.'),
 tip:S_('重點','Key point'),cancel:S_('取消','Clear'),confirm:S_('確認','Confirm'),lane:'セルフ 3番',
 stg:['支払い','油種','給油量','静電気','給油','精算'],sp:S_('5 號車位','Space 5'),flapUp:S_('擋板升起','Plate up'),flapDown:S_('擋板平躺','Plate flat')};
// 價目板（日文照實際看板寫法；數字是遊戲設定）
const SVC_SIGN=[['8:00–20:00','30分 200円'],['20:00–8:00','60分 100円'],['入庫後24時間 最大','1,200円（繰り返し）'],['夜間最大','400円']];
// 英文登記（已經有的翻譯不蓋掉）
try{for(const k in SVC_EN)if(!(k in I18N_EN))I18N_EN[k]=SVC_EN[k];}catch(e){__elog(e,'svc i18n');}

// ---- 狀態、成績 ----
const SVC={k:null,i:0,mis:0,stepMis:0,answered:false,pad:'',best:{}};
try{SVC.best=JSON.parse(localStorage.getItem('snowdojo.svc16')||'{}')||{};}catch(e){SVC.best={};}
function svcLocked(k){const c=SVC_SC[k];return !!(c&&!c.free&&typeof IAP!=='undefined'&&IAP.active&&!IAP.owned);}
function svcGrade(m){return m===0?'A':m<=2?'B':'C';}
const svcE=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const svcF=(s,a)=>{let r=typeof i18nT==='function'?i18nT(s):s;(a||[]).forEach((v,i)=>{r=r.replace('{'+i+'}',v);});return r;};   // 有參數的字串：先翻譯再代入

// ---- 大補帖卡片 ----
function svcCardsHtml(){return '<div class="svc-bt"><b>'+SVC_UI.box+'</b><span>'+SVC_UI.boxSub+'</span></div><div class="svc-cards">'+SVC_ORDER.map(k=>{const c=SVC_SC[k],lk=svcLocked(k),b=SVC.best[k];
  return '<button type="button" class="svc-card'+(lk?' svc-lk':'')+'" data-k="'+k+'"><span class="svc-ic svc-ic-'+(c.kind)+'"></span><span class="svc-ct"><b>'+c.title+'</b><small>'+c.sub+'</small></span><span class="svc-bd'+(c.free?' f':'')+'">'+(c.free?SVC_UI.free:SVC_UI.full)+(lk?'<span class="iap-lk" aria-hidden="true"></span>':'')+'</span>'+(b?'<span class="svc-best">'+svcE(svcF(SVC_UI.best,[b]))+'</span>':'')+'</button>';}).join('')+'</div>';}
function svcCards(el){try{const i=BOOK.findIndex(c=>c[0]==='停車與加油'),s=i>=0&&el.querySelector('#gmB'+i);if(!s)return;let box=s.querySelector('.svc-box');if(!box){box=gameEl('div','svc-box',null,null);const h=s.querySelector('h2');if(h)h.after(box);else s.prepend(box);}
  box.innerHTML=svcCardsHtml();box.querySelectorAll('.svc-card').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();try{gameSfx('tap');}catch(_){}const k=b.dataset.k;if(svcLocked(k)){iapOpen();return;}svcOpen(k);}));}catch(e){__elog(e,'svc cards');}}
{const _be=gameBookEl;gameBookEl=function(){const had=!!$('gmBook');const el=_be.apply(this,arguments);if(!had)svcCards(el);return el;};}

// ---- 浮層 ----
function svcEl(){let el=$('gmSvc');if(el)return el;el=gameEl('div','overlay gm-book svc16',null,$('app'));el.id='gmSvc';el.hidden=true;el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');
 el.innerHTML='<div class="sheet"><div class="gm-bhead"><div><div class="eyebrow">'+SVC_UI.box+'</div><h2 class="title" id="svcTitle"></h2></div><button class="btn" id="svcX" type="button">'+SVC_UI.close+'</button></div><div id="svcBody"></div></div>';
 $('svcX').addEventListener('click',svcClose);el.addEventListener('pointerdown',e=>e.stopPropagation());return el;}
function svcOpen(k){if(!SVC_SC[k])return false;if(svcLocked(k)){iapOpen();return false;}const el=svcEl();for(const o of['gmBook','gmSigns','menu','brief','result','pause','demoEnd']){const x=$(o);if(x)x.hidden=true;}
 Object.assign(SVC,{k,i:0,mis:0,stepMis:0,answered:false,pad:''});$('svcTitle').textContent=SVC_SC[k].title;el.hidden=false;svcShow();setTimeout(()=>$('svcX')?.focus?.(),30);return true;}
function svcClose(){const el=$('gmSvc');if(el)el.hidden=true;SVC.k=null;const bk=$('gmBook');if(bk)bk.remove();gameBookOpen();   // 重建大補帖，卡片上的「最佳」才會更新
 setTimeout(()=>{try{const i=BOOK.findIndex(c=>c[0]==='停車與加油'),s=$('gmB'+i),b=$('gmBook');if(s&&b)b.scrollTop=s.offsetTop-12;}catch(e){}},40);}
addEventListener('keydown',e=>{if(e.key!=='Escape')return;const el=$('gmSvc');if(el&&!el.hidden){e.stopImmediatePropagation();svcClose();}},true);
// 機器畫面
function svcMachine(c,S){const jp=SVC_JP[S.jp]||['',''];const scr='<div class="svc-scr"><div class="svc-jp" data-noi18n lang="ja">'+jp[0]+'</div><div class="svc-gl">'+jp[1]+'</div></div>';
 if(c.kind==='pump'){const st=SVC_UI.stg.map((t,i)=>'<span class="'+(i+1<S.st?'d':i+1===S.st?'c':'')+'">'+t+'</span>').join('');
  return '<div class="svc-pump"><div class="svc-mh"><span class="svc-lg"></span><span class="svc-bn"><b data-noi18n lang="ja">かぜみち石油</b><small>KAZEMICHI</small></span><span class="svc-ln" data-noi18n lang="ja">'+SVC_UI.lane+'</span></div><div class="svc-stg" data-noi18n lang="ja">'+st+'</div>'+scr+'</div>';}
 const up=S.fl==='up';const flap='<svg class="svc-flap" viewBox="0 0 220 90" aria-hidden="true"><rect x="4" y="80" width="212" height="6" fill="#7d8790"/><rect x="34" y="34" width="152" height="38" rx="12" fill="#4a7fc1"/><rect x="62" y="16" width="88" height="26" rx="9" fill="#6d9ad3"/><circle cx="62" cy="72" r="13" fill="#1b1f24"/><circle cx="158" cy="72" r="13" fill="#1b1f24"/>'+
  (up?'<polygon points="92,80 128,80 121,58 99,58" fill="#f2c200" stroke="#7a6000" stroke-width="2"/>':'<rect x="94" y="75" width="32" height="5" fill="#f2c200"/>')+'</svg>';
 const sign=S.sign?'<div class="svc-sign"><div class="svc-mh"><span class="svc-pm">P</span><span class="svc-bn"><b data-noi18n lang="ja">まちかどパーク</b><small>MACHIKADO PARK</small></span></div><div class="svc-fee" data-noi18n lang="ja">'+SVC_SIGN.map(r=>'<div>'+r[0]+'<b>'+r[1]+'</b></div>').join('')+'</div></div>':'';
 return sign+'<div class="svc-park"><div class="svc-fl">'+flap+'<span>'+SVC_UI.sp+' · '+(up?SVC_UI.flapUp:SVC_UI.flapDown)+'</span></div>'+scr+'</div>';}
function svcOptHtml(o,i,c){if(typeof o==='string')return '<button type="button" class="btn svc-opt" data-i="'+i+'">'+o+'</button>';
 return '<button type="button" class="btn svc-opt svc-fo'+(o.c?' svc-c'+o.c:'')+'" data-i="'+i+'">'+(o.n?'<b data-noi18n lang="ja">'+o.n+'</b>':'<i class="svc-noz"></i>')+'<small>'+o.g+'</small></button>';}
function svcShow(){const c=SVC_SC[SVC.k];if(!c)return;const S=c.steps[SVC.i],body=$('svcBody');SVC.answered=false;SVC.stepMis=0;SVC.pad='';
 let opts;if(S.pad){opts='<div class="svc-pad"><div class="svc-lcd" data-noi18n lang="ja">番号 <b id="svcPadV">--</b></div><div class="svc-keys">'+['1','2','3','4','5','6','7','8','9','C','0','OK'].map(t=>'<button type="button" class="btn svc-key'+(t==='OK'?' ok':'')+'" data-v="'+t+'">'+(t==='C'?SVC_UI.cancel:t==='OK'?SVC_UI.confirm:t)+'</button>').join('')+'</div></div>';}
 else opts='<div class="svc-opts'+(S.o.some(o=>typeof o!=='string')?' svc-row':'')+'">'+S.o.map((o,i)=>svcOptHtml(o,i,c)).join('')+'</div>';
 body.innerHTML='<div class="svc-prog"><span>'+svcE(svcF(SVC_UI.step,[SVC.i+1,c.steps.length]))+'</span><i style="width:'+Math.round(100*(SVC.i)/c.steps.length)+'%"></i></div>'+svcMachine(c,S)+'<h3 class="svc-q">'+S.q+'</h3>'+opts+'<div class="svc-x" id="svcX2" hidden></div><div class="actions svc-act"><button type="button" class="btn primary" id="svcNext" hidden>'+(SVC.i+1<c.steps.length?SVC_UI.next:SVC_UI.fin)+'</button></div>';
 body.querySelectorAll('.svc-opt').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();svcPick(+b.dataset.i);}));
 body.querySelectorAll('.svc-key').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();svcKey(b.dataset.v);}));
 $('svcNext').addEventListener('click',e=>{e.stopPropagation();svcNext();});const sh=$('gmSvc');if(sh)sh.scrollTop=0;}
function svcExplain(ok,html){const x=$('svcX2');if(!x)return;x.hidden=false;x.className='svc-x '+(ok?'ok':'bad');x.innerHTML='<div class="svc-v">'+(ok?SVC_UI.ok:SVC_UI.bad)+'</div><div class="svc-xt">'+html+'</div>';}
function svcWrong(S,i){SVC.mis++;SVC.stepMis++;try{gameSfx('bad');}catch(e){}const fx=S.fx&&S.fx[i];
 if(fx==='scrape'){const m=document.querySelector('#gmSvc .sheet');if(m){m.classList.remove('svc-shake');void m.offsetWidth;m.classList.add('svc-shake');}try{if(navigator.vibrate)navigator.vibrate([60,40,90]);}catch(e){}}
 svcExplain(false,(S.xo&&S.xo[i])||S.x);}
function svcRight(S){SVC.answered=true;try{gameSfx('ok');}catch(e){}svcExplain(true,S.x);document.querySelectorAll('#svcBody .svc-opt,#svcBody .svc-key').forEach(b=>{b.disabled=true;});const n=$('svcNext');if(n){n.hidden=false;setTimeout(()=>{try{n.scrollIntoView({block:'nearest',behavior:'smooth'});}catch(e){}},30);}}
function svcPick(i){const c=SVC_SC[SVC.k];if(!c||SVC.answered)return false;const S=c.steps[SVC.i];if(S.pad)return false;const b=document.querySelector('#svcBody .svc-opt[data-i="'+i+'"]');
 if(i!==S.a){if(b){b.classList.add('bad');b.disabled=true;}svcWrong(S,i);return false;}if(b)b.classList.add('good');svcRight(S);return true;}
function svcKey(v){const c=SVC_SC[SVC.k];if(!c||SVC.answered)return false;const S=c.steps[SVC.i];if(!S.pad)return false;try{gameSfx('tap');}catch(e){}
 if(v==='C')SVC.pad='';else if(v==='OK'){if(!SVC.pad)return false;if(SVC.pad===S.pad){svcRight(S);return true;}svcWrong(S,-1);SVC.pad='';}else if(SVC.pad.length<3)SVC.pad+=v;
 const d=$('svcPadV');if(d)d.textContent=SVC.pad?SVC.pad.padStart(2,'0'):'--';return false;}
function svcNext(){const c=SVC_SC[SVC.k];if(!c||!SVC.answered)return;SVC.i++;if(SVC.i<c.steps.length){svcShow();return;}svcResult();}
function svcResult(){const c=SVC_SC[SVC.k],g=svcGrade(SVC.mis),body=$('svcBody');const old=SVC.best[SVC.k];if(!old||g<old){SVC.best[SVC.k]=g;try{localStorage.setItem('snowdojo.svc16',JSON.stringify(SVC.best));}catch(e){}}
 try{gameSfx(g==='A'?'star':'ok');}catch(e){}
 body.innerHTML='<div class="svc-res"><div class="svc-grade g'+g+'">'+g+'</div><p class="svc-rl">'+(g==='A'?SVC_UI.rA:g==='B'?SVC_UI.rB:SVC_UI.rC)+'</p><p class="svc-rm">'+(SVC.mis?svcE(svcF(SVC_UI.mis,[SVC.mis])):SVC_UI.mis0)+'</p></div>'+
  '<section class="panel svc-tip"><h2>'+SVC_UI.tip+'</h2><p>'+c.tip+'</p></section><div class="actions"><button type="button" class="btn primary" id="svcAgain">'+SVC_UI.again+'</button><button type="button" class="btn" id="svcBack">'+SVC_UI.back+'</button></div>';
 $('svcAgain').addEventListener('click',e=>{e.stopPropagation();svcOpen(SVC.k);});$('svcBack').addEventListener('click',e=>{e.stopPropagation();svcClose();});const sh=$('gmSvc');if(sh)sh.scrollTop=0;}
gameCss('.overlay.svc16{background:rgba(9,14,19,.97)}.svc-box{margin:4px 0 14px;padding:12px;border-radius:16px;background:rgba(255,209,0,.08);border:1px solid rgba(255,209,0,.35)}.svc-bt{display:flex;flex-direction:column;gap:2px;margin-bottom:10px}.svc-bt b{font-size:17px;color:#ffe17a}.svc-bt span{font-size:13px;opacity:.8}'+
 '.svc-cards{display:grid;grid-template-columns:1fr;gap:8px}.svc-card{position:relative;display:flex;align-items:center;gap:12px;min-height:60px;padding:10px 12px;border-radius:14px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.06);color:inherit;text-align:left;font:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}'+
 '.svc-card:active{transform:scale(.98)}.svc-ct{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.svc-ct b{font-size:15px;line-height:1.3}.svc-ct small{font-size:12.5px;opacity:.75;line-height:1.3}'+
 '.svc-bd{flex:none;font-size:12px;font-weight:700;padding:3px 8px;border-radius:999px;background:rgba(255,255,255,.14)}.svc-bd.f{background:#1f9a4a;color:#fff}.svc-lk .svc-bd{background:#ffd100;color:#222}'+
 '.svc-best{position:absolute;right:12px;bottom:4px;font-size:11px;opacity:.75}.svc-ic{flex:none;width:38px;height:38px;border-radius:10px;position:relative}.svc-ic-pump{background:#0e6e6a;box-shadow:inset 0 0 0 3px #e0b43c}.svc-ic-pump:after{content:"";position:absolute;left:12px;top:9px;width:14px;height:20px;border-radius:3px;background:#fff}'+
 '.svc-ic-park{background:#5a3fa3;box-shadow:inset 0 0 0 3px #3cbfa2}.svc-ic-park:after{content:"P";position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#fff;font:900 22px/1 sans-serif}'+
 '.svc16 .svc-prog{position:relative;height:26px;border-radius:999px;background:rgba(255,255,255,.08);margin:2px 0 12px;overflow:hidden}.svc16 .svc-prog span{position:relative;z-index:1;display:block;text-align:center;font-size:13px;line-height:26px;font-weight:700}.svc16 .svc-prog i{position:absolute;left:0;top:0;bottom:0;background:rgba(60,191,162,.45)}'+
 '.svc-pump{background:#1d2a33;border-radius:18px;padding:12px;color:#fff;border:1px solid rgba(255,255,255,.12)}.svc-mh{display:flex;align-items:center;gap:10px;margin-bottom:10px}.svc-lg{flex:none;width:34px;height:34px;border-radius:50%;background:#0e6e6a;border:3px solid #e0b43c;position:relative}.svc-lg:after{content:"";position:absolute;left:7px;top:12px;width:14px;height:5px;border-radius:3px;background:#e0b43c;box-shadow:0 -6px 0 -1px #fff}'+
 '.svc-bn{flex:1;min-width:0;display:flex;flex-direction:column}.svc-bn b{font-size:16px}.svc-bn small{font-size:11px;opacity:.7}.svc-ln{flex:none;background:#e0b43c;color:#1d2a33;font-weight:900;font-size:13px;padding:3px 9px;border-radius:8px}'+
 '.svc-stg{display:flex;gap:3px;margin-bottom:10px}.svc-stg span{flex:1;text-align:center;font-size:11px;font-weight:700;padding:5px 0;border-radius:6px;background:#2e3d48;color:#9fb0bc;white-space:nowrap;overflow:hidden}.svc-stg span.d{background:#2f5f5b;color:#cfeee9}.svc-stg span.c{background:#0e6e6a;color:#fff;box-shadow:0 0 0 2px #e0b43c inset}'+
 '.svc-scr{background:#f4f7f8;color:#17212b;border-radius:12px;padding:10px 12px}.svc-jp{font-size:18px;font-weight:900;line-height:1.35}.svc-gl{font-size:13px;color:#4f5b66;margin-top:2px}'+
 '.svc-sign{background:#5a3fa3;color:#fff;border-radius:16px;padding:12px;margin-bottom:10px}.svc-pm{flex:none;width:34px;height:34px;border-radius:9px;background:#fff;color:#5a3fa3;font:900 24px/28px sans-serif;text-align:center;border:3px solid #3cbfa2}'+
 '.svc-fee{display:grid;grid-template-columns:1fr 1fr;gap:6px}.svc-fee div{background:rgba(255,255,255,.14);border-radius:9px;padding:6px 8px;font-size:12px;line-height:1.3}.svc-fee b{display:block;font-size:15px;color:#c9fff1}'+
 '.svc-park{display:flex;flex-direction:column;gap:8px;background:#1f2430;border-radius:16px;padding:10px;border:1px solid rgba(255,255,255,.12)}.svc-fl{display:flex;align-items:center;gap:10px;background:#fff;border-radius:12px;padding:6px 10px;color:#17212b;font-size:13px;font-weight:700}.svc-flap{width:120px;height:50px;flex:none}'+
 '.svc-q{font-size:18px;line-height:1.45;margin:14px 0 10px}.svc-opts{display:flex;flex-direction:column;gap:8px}.svc-opt{width:100%;min-height:48px;text-align:left;justify-content:flex-start;font-size:15px;line-height:1.35;padding:10px 14px;white-space:normal}'+
 '.svc-row{flex-direction:row}.svc-row .svc-opt{flex:1;min-width:0;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:3px;padding:10px 4px;min-height:76px;display:flex}.svc-fo b{font-size:15px;white-space:nowrap;letter-spacing:-.02em}.svc-fo small{font-size:12px;opacity:.9}'+
 '.svc-cr{background:#d8322b!important;color:#fff!important;border-color:#d8322b!important}.svc-ch{background:#f2c200!important;color:#2c2300!important;border-color:#f2c200!important}.svc-cd{background:#1f9a4a!important;color:#fff!important;border-color:#1f9a4a!important}'+
 '.svc-noz{display:block;width:16px;height:30px;border-radius:5px 5px 3px 3px;background:rgba(0,0,0,.28);box-shadow:inset 0 0 0 2px rgba(255,255,255,.6)}'+
 '.svc-opt.bad{opacity:.55;outline:3px solid #ff6b5e;outline-offset:-3px}.svc-opt.good{outline:3px solid #3cbfa2;outline-offset:-3px}.svc-opt:disabled{cursor:default}'+
 '.svc-x{margin-top:12px;border-radius:14px;padding:10px 12px;font-size:14.5px;line-height:1.55;border:2px solid}.svc-x.ok{border-color:#3cbfa2;background:rgba(60,191,162,.12)}.svc-x.bad{border-color:#ff6b5e;background:rgba(255,107,94,.12)}.svc-v{font-weight:900;font-size:15px;margin-bottom:2px}.svc-x.ok .svc-v{color:#5fe0c1}.svc-x.bad .svc-v{color:#ff8a7f}'+
 '.svc-pad{display:flex;flex-direction:column;gap:8px}.svc-lcd{background:#cfe9dc;color:#123;border-radius:12px;padding:8px 12px;font-size:16px}.svc-lcd b{font-size:28px;margin-left:6px}.svc-keys{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.svc-key{min-height:48px;font-size:20px;font-weight:900;justify-content:center}.svc-key.ok{background:#3cbfa2;color:#08261f;border-color:#3cbfa2}'+
 '.svc-act{margin-top:12px}.svc-res{text-align:center;padding:8px 0 4px}.svc-grade{display:inline-flex;width:92px;height:92px;border-radius:50%;align-items:center;justify-content:center;font:900 52px/1 var(--display,sans-serif);color:#17212b;background:#ffd100}.svc-grade.gB{background:#9fd3ff}.svc-grade.gC{background:#ffb3a8}.svc-rl{font-size:17px;font-weight:700;margin:10px 0 4px}.svc-rm{font-size:14px;opacity:.8}.svc-tip p{font-size:15px;line-height:1.55}'+
 '@keyframes svcShake{0%,100%{transform:translateX(0)}15%{transform:translateX(-10px)}30%{transform:translateX(9px)}45%{transform:translateX(-7px)}60%{transform:translateX(5px)}80%{transform:translateX(-2px)}}.svc-shake{animation:svcShake .45s ease}'+
 '@media (prefers-reduced-motion:reduce){.svc-shake{animation:none}}');
// 「免費版和完整版差在哪」對照表：大補帖後面加一列「情境練習」（免費欄列出免費的兩個）
const SVC_SHORT={fuel:S_('一般租車加油','Rental car refueling'),park:S_('白天停車場','Daytime parking'),camper:S_('露營車加油','Campervan refueling'),night:S_('夜間停車與最大料金','Night parking & caps')};
try{for(const k in SVC_EN)if(!(k in I18N_EN))I18N_EN[k]=SVC_EN[k];}catch(e){}
if(typeof iapRows==='function'){const _ir=iapRows;iapRows=function(){const R=_ir.apply(this,arguments);try{const fr=SVC_ORDER.filter(k=>SVC_SC[k].free);
  const row=[SVC_UI.box,fr.length,SVC_ORDER.length,'項',fr.map(k=>SVC_SHORT[k])];const i=R.findIndex(r=>r[0]==='大補帖');R.splice(i>=0?i+1:R.length,0,row);}catch(e){__elog(e,'svc iap rows');}return R;};}
try{if(window.__dojo)window.__dojo.svc16={SVC,SVC_SC,SVC_FUEL,SVC_EN,svcOpen,svcClose,svcPick,svcKey,svcNext,svcLocked,svcJ,iapOpen:typeof iapOpen==='function'?iapOpen:null,G19_FUEL:typeof G19_FUEL!=="undefined"?G19_FUEL:null};}catch(e){}
/* ===== [1.6-SVC] end ===== */
