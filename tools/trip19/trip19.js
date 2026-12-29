/* ===== [1.9-TRIP] 幫我排練習：選目的地和月份 → 排 3～5 關（使用者 2026-12-29 定案） =====
   放在「學習」的行前清單最上面，不多一頁、首頁不動。兩下排好：① 點目的地 ② 點月份。
   規則都在 TP19_D（目的地 × 月份 → 路況 → 技術關、路線關、一句理由），來源寫在 tools/trip19/規則與來源.md。
   ・第一次在日本開車（「日本交通規則練習」「紅綠燈右轉」還沒都練過）→ 一定有這兩關；開過的人可以按「換掉基本關」。
   ・月份決定技術關：結冰→黑冰、雪坡起步；梅雨、颱風→雨天與夜間；其他→高速公路。月份不對的路線關（例如 7 月的雪景）不排。
   ・沒買完整版：清單裡至少 2 關免費；完整版只標示，不催。App 裡沒有的關（例如還沒併進來的阿蘇）自動跳過。
   ・下面的「上路前」跟著換：會結冰、積雪的月份＝雪地版，其他＝一般版。只換顯示（tp19Sea），不動設定裡的季節和輪胎；兩版的打勾各記各的（snowdojo.check 的 w／o）。重選、清除練習紀錄＝照設定裡的季節。
   ・可以收合成一行：點標題那一列收起／打開，會記住；全部練完、看過鼓勵以後自動收合；已經玩過 5 關以上、還沒排過的人一開始就是一行。
   ・練過就打勾（示範、從中途練習、沒過不算）；選擇和打勾只存在手機裡（snowdojo.trip19）。
   原始碼 tools/trip19/trip19.js，python3 tools/trip19/inject.py。測試 tools/suites/ttrip19.js。 */
const TP19={key:'snowdojo.trip19',p:null,step:0,d:'',run:false,want:null,box:null,max:5,err:0,z:null,cheer:false,lv:null};
const TP19_MON=['January','February','March','April','May','June','July','August','September','October','November','December'];
const TP19_BASE=[['rules','第一次在日本開車先練：靠左、停車再開、平交道','First time in Japan? Keep left, stop signs, rail crossings'],
 ['right18','右轉最容易搞錯：有箭頭燈、沒箭頭燈都練一次','Right turns are easy to get wrong: try them with and without the arrow']];
// 免費的補位關（沒買完整版、免費不到 2 關時用）
const TP19_FREE=[['hwy','機場到景點常走高速公路，練匯入和收費站（ETC）','Airport to sights often means expressways: practice merging and ETC'],['rain','天黑和下雨都練一次：開燈、拉長車距','Practice dark and rain: lights on, longer gaps'],
 ['city','市區先練斑馬線停讓、右轉讓直行','In town: stop at crossings and give way when turning right'],['park','自助加油、倒車停車先練一次','Try self-service gas and reverse parking once']];
const TP19_START=['start','雪地停下來再起步會打滑，練輕踩油門','Setting off on snow, the tires spin: practice light throttle'];
const TP19_WET=['rain','{m} 月是梅雨季，練雨天煞車和開燈','{M} is the rainy season: practice wet braking and lights'],TP19_TY=['rain','{m} 月可能遇到颱風大雨，練雨天煞車和開燈','{M} can bring typhoon rain: practice wet braking and lights'],
 TP19_DARK=['rain','山路和鄉間晚上很暗，練遠近光燈','Rural roads are very dark at night: practice high and low beams'],TP19_PARK=TP19_FREE[3];
// 每個目的地：n 名字、s 地方、mon 12 個月的路況、c 路況 → {l 一句話, t 技術關, r 路線關, n 補充}
const TP19_D={
 hokkaido:{n:['北海道','Hokkaido'],s:['札幌・二世谷・美瑛','Sapporo, Niseko, Biei'],mon:['ice','ice','ice','thaw','ok','ok','ok','ok','ok','deer','first','ice'],c:{
  ice:{l:['市區和山路都會積雪結冰，租車要雪胎','Snow and ice in town and in the mountains. Rent a car with winter tires.'],t:[['bridge','{m} 月北海道路面會結冰，先練黑冰','Roads freeze in Hokkaido in {M}: practice on black ice before you go'],TP19_START,['cross','路口常被車輪磨成鏡面冰，練提早煞車','Junctions get polished into mirror ice: practice braking early'],['white','颳風時會一片白茫茫，練跟著路邊箭頭開','Wind can cause a whiteout: practice following the roadside arrows'],['abs','雪地煞車距離很長，練一腳踩到底','Braking takes much longer on snow: practice pressing hard and holding']],
   r:[['sapporo','下飛機第一段路：新千歲開進札幌','Your first drive after landing: New Chitose into Sapporo'],['niseko','去二世谷要翻過的山路，越往上雪越大','The mountain road to Niseko, snowier as you climb'],['biei','美瑛、富良野的雪原，要在天黑前開完','Snowfields of Biei and Furano: plan to finish before dark']]},
  thaw:{l:['市區多半化雪了，山路早晚還會結冰','Mostly melted in town, but mountain roads still freeze at night'],t:[['bridge','4 月早晚還會結冰，橋上最要小心','It still freezes at night in April, bridges first'],['hwy','北海道景點離得遠，先練高速公路和收費站（ETC）','Sights are far apart in Hokkaido: practice expressways and ETC'],TP19_START],r:[],n:1},
  ok:{l:['路上沒有雪；景點離得遠，一天要開很久','No snow. Sights are far apart, so expect long drives.'],t:[['hwy','北海道景點離得遠，先練高速公路和收費站（ETC）','Sights are far apart in Hokkaido: practice expressways and ETC'],TP19_DARK,TP19_PARK],r:[],n:1},
  deer:{l:['鹿最常衝出來的季節，山上可能下雪','Peak season for deer on the road. Snow is possible in the mountains.'],t:[['abs','10、11 月鹿最常衝出來，練緊急煞車','Deer run out most in October and November: practice emergency braking'],['hwy','北海道景點離得遠，先練高速公路和收費站（ETC）','Sights are far apart in Hokkaido: practice expressways and ETC'],TP19_DARK],r:[],n:1},
  first:{l:['開始下雪，橋上和山路最先結冰','First snow. Bridges and mountain roads freeze first.'],t:[['bridge','11 月橋面先結冰，看起來只是濕的','In November bridges freeze first, and they only look wet'],['abs','10、11 月鹿最常衝出來，練緊急煞車','Deer run out most in October and November: practice emergency braking'],TP19_START],r:[],n:1}},
  no:['北海道的路線關都是雪景，這個月先練基本功','The Hokkaido routes are all winter scenes, so practice the basics for this month']},
 tohoku:{n:['東北','Tohoku'],s:['八甲田・青森','Hakkoda, Aomori'],mon:['ice','ice','ice','wall','wall5','rain','rain','ok','ok','ok','first','ice'],c:{
  ice:{l:['青森一帶和山路會積雪結冰，租車要雪胎','Snow and ice around Aomori and in the mountains. Rent a car with winter tires.'],t:[['bridge','{m} 月東北路面會結冰，先練黑冰','Roads freeze in Tohoku in {M}: practice on black ice before you go'],TP19_START,['mtnsnow','山路大雪時的上坡、下坡和會車','Climbing, descending and passing in heavy mountain snow'],['down','山路下坡長，練引擎煞車（B 檔）','Long mountain descents: practice engine braking (B)']],r:[],n:1},
  wall:{l:['平地是春天，八甲田山上還有雪牆','Spring down below, snow walls still up on Hakkoda'],t:[['bridge','山上有陰影的路還會結冰，先練黑冰','Shaded mountain roads still freeze: practice on black ice before you go'],['hwy','東北範圍大，先練高速公路和收費站（ETC）','Tohoku is big: practice expressways and ETC']],r:[['hakkoda','每年 4 月開通的雪之迴廊，兩邊都是雪牆','The Snow Corridor, open from April, with snow walls on both sides']]},
  wall5:{l:['平地沒有雪，八甲田山上還看得到雪牆','No snow below, but snow walls can still be seen on Hakkoda'],t:[['hwy','東北範圍大，先練高速公路和收費站（ETC）','Tohoku is big: practice expressways and ETC'],TP19_DARK],r:[['hakkoda','雪之迴廊，雪牆通常看得到 5 月初','The Snow Corridor: walls usually last into early May']]},
  rain:{l:['梅雨季，常常下雨','Rainy season'],t:[TP19_WET,['hwy','東北範圍大，先練高速公路和收費站（ETC）','Tohoku is big: practice expressways and ETC'],TP19_PARK],r:[],n:1},
  ok:{l:['路上沒有雪；山路多，天黑前到比較好','No snow. Lots of mountain roads, so try to arrive before dark.'],t:[['hwy','東北範圍大，先練高速公路和收費站（ETC）','Tohoku is big: practice expressways and ETC'],TP19_DARK,TP19_PARK],r:[],n:1},
  first:{l:['山上開始下雪，早晚會結冰','Snow starts in the mountains, with ice at night'],t:[['bridge','11 月山路早晚會結冰，先練黑冰','Mountain roads freeze at night in November: practice on black ice before you go'],['hwy','東北範圍大，先練高速公路和收費站（ETC）','Tohoku is big: practice expressways and ETC'],TP19_START],r:[],n:1}},
  no:['八甲田的雪之迴廊 4 月才開，這個月先練基本功','The Hakkoda Snow Corridor opens in April, so practice the basics for this month']},
 tokyo:{n:['東京近郊','Around Tokyo'],s:['富士・箱根・日光','Fuji, Hakone, Nikko'],mon:['ice','ice','ice','ok','ok','rain','rain','ty','ty','leaf','leaf','ice'],c:{
  ice:{l:['市區很少下雪，箱根、日光的山路會結冰','Snow is rare in the city, but Hakone and Nikko roads freeze'],t:[['bridge','{m} 月箱根、日光的山路會結冰，先練黑冰','Hakone and Nikko roads freeze in {M}: practice on black ice before you go'],['hwy','出東京就上高速公路，先練匯入和收費站（ETC）','You leave Tokyo by expressway: practice merging and ETC'],TP19_START],r:[['hakone','冬天清晨的箱根，背陰處會結冰','Hakone on a winter morning, icy in the shade'],['fuji','從東京開到河口湖，首都高、長隧道都有','Tokyo to Lake Kawaguchi: Shuto Expressway and long tunnels']]},
  ok:{l:['路上沒有雪，第一次自駕也合適','No snow: a good season for a first drive'],t:[['hwy','出東京就上高速公路，先練匯入和收費站（ETC）','You leave Tokyo by expressway: practice merging and ETC'],['city','市區行人和腳踏車多，練停讓','Lots of people and bikes in town: practice giving way'],TP19_PARK],r:[['fuji','從東京開到河口湖，首都高、長隧道都有','Tokyo to Lake Kawaguchi: Shuto Expressway and long tunnels'],['nikko','日光的山路，20 個髮夾彎上山','Nikko mountain road: 20 hairpins up'],['nikko2','日光下山 28 個彎，練引擎煞車（B 檔）','28 bends down from Nikko: practice engine braking (B)']]},
  rain:{l:['梅雨季，常常下雨','Rainy season'],t:[TP19_WET,['hwy','出東京就上高速公路，先練匯入和收費站（ETC）','You leave Tokyo by expressway: practice merging and ETC'],TP19_PARK],r:[['fuji','從東京開到河口湖，首都高、長隧道都有','Tokyo to Lake Kawaguchi: Shuto Expressway and long tunnels'],['nikko','日光的山路，20 個髮夾彎上山','Nikko mountain road: 20 hairpins up']]},
  ty:{l:['颱風季，可能遇到大雨','Typhoon season: heavy rain is possible'],t:[TP19_TY,['hwy','出東京就上高速公路，先練匯入和收費站（ETC）','You leave Tokyo by expressway: practice merging and ETC'],TP19_PARK],r:[['fuji','從東京開到河口湖，首都高、長隧道都有','Tokyo to Lake Kawaguchi: Shuto Expressway and long tunnels'],['nikko','日光的山路，20 個髮夾彎上山','Nikko mountain road: 20 hairpins up']]},
  leaf:{l:['紅葉季，山路車多，濕落葉會滑','Autumn leaves: busy mountain roads, slippery wet leaves'],t:[['hwy','出東京就上高速公路，先練匯入和收費站（ETC）','You leave Tokyo by expressway: practice merging and ETC'],TP19_DARK,TP19_PARK],r:[['nikko','日光紅葉季的山路，20 個髮夾彎上山','Nikko in autumn: 20 hairpins up'],['nikko2','日光下山 28 個彎，練引擎煞車（B 檔）','28 bends down from Nikko: practice engine braking (B)'],['fuji','從東京開到河口湖，首都高、長隧道都有','Tokyo to Lake Kawaguchi: Shuto Expressway and long tunnels']]}}},
 chubu:{n:['中部','Chubu'],s:['白川鄉・輕井澤','Shirakawa-go, Karuizawa'],mon:['ice','ice','ice','cold','ok','rain','rain','ok','ty','ok','cold','ice'],c:{
  ice:{l:['白川鄉、輕井澤會積雪結冰，租車要雪胎','Snow and ice in Shirakawa-go and Karuizawa. Rent a car with winter tires.'],t:[['bridge','{m} 月白川鄉、輕井澤會結冰，先練黑冰','Shirakawa-go and Karuizawa freeze in {M}: practice on black ice before you go'],TP19_START,['down','山路下坡長，練引擎煞車（B 檔）','Long mountain descents: practice engine braking (B)'],['mtnsnow','山路大雪時的上坡、下坡和會車','Climbing, descending and passing in heavy mountain snow']],r:[['gifu','名古屋開到白川鄉，出隧道就是雪','Nagoya to Shirakawa-go: snow at the tunnel exits'],['karuizawa','成田開到輕井澤，最後是雪地上坡','Narita to Karuizawa, ending with a snowy climb']]},
  cold:{l:['路上多半沒雪，高原早晚可能結冰','Mostly no snow, but the highlands can freeze at night'],t:[['bridge','{m} 月高原早晚可能結冰，先練黑冰','The highlands can freeze at night in {M}: practice on black ice before you go'],['hwy','去白川鄉、輕井澤都走高速公路，先練收費站（ETC）','Expressways take you to both: practice ETC first'],TP19_PARK],r:[],n:1},
  ok:{l:['路上沒有雪，山路彎多','No snow, but plenty of mountain bends'],t:[['hwy','去白川鄉、輕井澤都走高速公路，先練收費站（ETC）','Expressways take you to both: practice ETC first'],TP19_DARK,TP19_PARK],r:[],n:1},
  rain:{l:['梅雨季，常常下雨','Rainy season'],t:[TP19_WET,['hwy','去白川鄉、輕井澤都走高速公路，先練收費站（ETC）','Expressways take you to both: practice ETC first'],TP19_PARK],r:[],n:1},
  ty:{l:['颱風季，可能遇到大雨','Typhoon season: heavy rain is possible'],t:[TP19_TY,['hwy','去白川鄉、輕井澤都走高速公路，先練收費站（ETC）','Expressways take you to both: practice ETC first'],TP19_PARK],r:[],n:1}},
  no:['中部的路線關都是雪景，這個月先練基本功','The Chubu routes are all winter scenes, so practice the basics for this month']},
 kansai:{n:['關西','Kansai'],s:['京都・嵐山','Kyoto, Arashiyama'],mon:['ice','ice','ok','ok','ok','rain','rain','ty','ty','ok','ok','ice'],c:{
  ice:{l:['市區偶爾積雪，北邊山區會結冰','Occasional snow in the city; the northern hills freeze'],t:[['bridge','{m} 月京都北邊的山路會結冰，先練黑冰','Hill roads north of Kyoto freeze in {M}: practice on black ice before you go'],['city','京都行人和腳踏車多，練停讓','Kyoto has lots of people and bikes: practice giving way'],TP19_START],r:[['kyoto','京都市區的窄巷、公車和人潮','Narrow lanes, buses and crowds in Kyoto']]},
  ok:{l:['路上沒有雪；京都市區人多路窄','No snow. Kyoto streets are narrow and crowded.'],t:[['city','京都行人和腳踏車多，練停讓','Kyoto has lots of people and bikes: practice giving way'],['school17','窄巷裡會有放學的小學生，練提早放慢','School children on narrow lanes: practice slowing early'],TP19_PARK],r:[['kyoto','京都市區的窄巷、公車和人潮','Narrow lanes, buses and crowds in Kyoto']]},
  rain:{l:['梅雨季，常常下雨','Rainy season'],t:[TP19_WET,['city','京都行人和腳踏車多，練停讓','Kyoto has lots of people and bikes: practice giving way'],TP19_PARK],r:[['kyoto','京都市區的窄巷、公車和人潮','Narrow lanes, buses and crowds in Kyoto']]},
  ty:{l:['颱風季，可能遇到大雨','Typhoon season: heavy rain is possible'],t:[TP19_TY,['city','京都行人和腳踏車多，練停讓','Kyoto has lots of people and bikes: practice giving way'],TP19_PARK],r:[['kyoto','京都市區的窄巷、公車和人潮','Narrow lanes, buses and crowds in Kyoto']]}}},
 kyushu:{n:['九州','Kyushu'],s:['由布院・別府・阿蘇','Yufuin, Beppu, Aso'],mon:['ice','ice','ice','ok','ok','rain','rain','ty','ty','ok','ok','ice'],c:{
  ice:{l:['平地很少積雪，阿蘇、由布院的山路可能結冰','Snow rarely settles down below, but Aso and Yufuin roads can freeze'],t:[['bridge','{m} 月阿蘇、由布院可能結冰，先練黑冰','Aso and Yufuin can freeze in {M}: practice on black ice before you go'],['hwy','福岡到由布院走高速公路，先練收費站（ETC）','Fukuoka to Yufuin is by expressway: practice ETC'],TP19_START],r:[['kyushu','福岡開到由布院、別府，最後是長下坡','Fukuoka to Yufuin and Beppu, ending in a long descent'],['aso','熊本機場開到大觀峰，冬天要先查路況','Kumamoto Airport to Daikanbo: check road conditions first in winter']]},
  ok:{l:['路上沒有雪；山路多，彎多','No snow. Expect mountain roads with many bends.'],t:[['hwy','福岡到由布院走高速公路，先練收費站（ETC）','Fukuoka to Yufuin is by expressway: practice ETC'],TP19_DARK,TP19_PARK],r:'R'},
  rain:{l:['梅雨季，常常下大雨','Rainy season, often heavy'],t:[TP19_WET,['hwy','福岡到由布院走高速公路，先練收費站（ETC）','Fukuoka to Yufuin is by expressway: practice ETC'],TP19_PARK],r:'R'},
  ty:{l:['颱風季，可能遇到大雨','Typhoon season: heavy rain is possible'],t:[TP19_TY,['hwy','福岡到由布院走高速公路，先練收費站（ETC）','Fukuoka to Yufuin is by expressway: practice ETC'],TP19_PARK],r:'R'}},
  // 阿蘇（key 'aso'，熊本機場 → 牛奶之路・大觀峰，初夏的景）是 1.9 的新關：還沒併進來時自動跳過；結冰的月份由布院排前面
  R:[['aso','熊本機場開到大觀峰，山上會突然起霧','Kumamoto Airport to Daikanbo, with sudden fog near the top'],['kyushu','福岡開到由布院、別府，最後是長下坡','Fukuoka to Yufuin and Beppu, ending in a long descent']]},
 okinawa:{n:['沖繩','Okinawa'],s:['那霸・美麗海','Naha, Churaumi'],mon:['ok','ok','ok','ok','rain','rain','ty','ty','ty','ty','ok','ok'],c:{
  ok:{l:['冬天也不會積雪，不用雪胎','No snow on the roads even in winter, so no winter tires'],t:[['hwy','那霸往北走高速公路，先練收費站（ETC）','You head north from Naha by expressway: practice ETC'],['city','那霸市區行人多，練停讓','Naha is busy with people on foot: practice giving way'],TP19_PARK],r:'R'},
  rain:{l:['梅雨季，常常下雨；不用雪胎','Rainy season. No winter tires needed.'],t:[['rain','{m} 月是沖繩的梅雨季，練雨天煞車和開燈','{M} is the rainy season in Okinawa: practice wet braking and lights'],['hwy','那霸往北走高速公路，先練收費站（ETC）','You head north from Naha by expressway: practice ETC'],TP19_PARK],r:'R'},
  ty:{l:['颱風多，出發前看天氣；不用雪胎','Typhoons are common: check the forecast. No winter tires needed.'],t:[['rain','{m} 月颱風多，練大雨天煞車和開燈','Typhoons are common in {M}: practice wet braking and lights'],['hwy','那霸往北走高速公路，先練收費站（ETC）','You head north from Naha by expressway: practice ETC'],TP19_PARK],r:'R'}},
  R:[['okinawa','那霸機場開到美麗海，海邊公路','Naha Airport to Churaumi along the coast']]}};
const TP19_ORD=['hokkaido','tohoku','tokyo','chubu','kansai','kyushu','okinawa'];
/* ---------- 規則（只看傳進來的東西，測試可以注入） ---------- */
const tp19Lv=k=>LEVELS.find(l=>l.key===k);
function tp19Clim(d,m){const D=TP19_D[d];return D&&D.c[D.mon[m-1]]||null;}
function tp19Routes(d,m){const C=tp19Clim(d,m);return C?C.r==='R'?TP19_D[d].R:C.r:[];}
// 排關：o＝{first 第一次在日本開車, done(k), paid(k) 這個人現在開不了, has(k)}
function tp19Plan(d,m,o){const C=tp19Clim(d,m);if(!C)return[];const uniq=a=>a.filter((k,i)=>o.has(k)&&a.indexOf(k)===i);
 const base=o.first?uniq(TP19_BASE.map(x=>x[0])):[],T=uniq(C.t.map(x=>x[0])),R=uniq(tp19Routes(d,m).map(x=>x[0]));
 const fresh=a=>a.filter(k=>!o.done(k)).concat(a.filter(k=>o.done(k)));   // 還沒練過的先
 const nr=Math.min(R.length,o.first?1:2),nt=Math.min(TP19.max-base.length-nr,3);
 const tech=T.slice(0,1).concat(fresh(T.slice(1))).slice(0,nt),route=fresh(R).slice(0,nr);   // 這個月最要緊的那一關一定在
 tech.sort((a,b)=>(o.paid(a)?1:0)-(o.paid(b)?1:0));   // 現在就能開的排前面（買了的人照原本順序）
 let L0=base.concat(tech,route);const free=()=>L0.filter(k=>!o.paid(k)).length;
 for(const[k]of[...C.t,...TP19_FREE]){if(free()>=2)break;if(!o.has(k)||o.paid(k)||L0.includes(k))continue;if(L0.length>=TP19.max){const i=[...L0.keys()].reverse().find(i=>i>base.length&&o.paid(L0[i])&&T.includes(L0[i]))??[...L0.keys()].reverse().find(i=>o.paid(L0[i]));L0.splice(i,1);}
  let at=L0.findIndex(x=>R.includes(x));if(at<0)at=L0.length;L0.splice(at,0,k);}
 for(const[k]of TP19_FREE){if(L0.length>=3)break;if(o.has(k)&&!L0.includes(k))L0.push(k);}
 return L0;}
// 一句理由（中、英）；順便登記翻譯
function tp19Why(d,m,k){const C=tp19Clim(d,m)||{t:[]};const x=TP19_BASE.find(x=>x[0]===k)||C.t.find(x=>x[0]===k)||tp19Routes(d,m).find(x=>x[0]===k)||TP19_FREE.find(x=>x[0]===k);return x?tp19S(x[1],x[2],m):'';}
function tp19S(zh,en,m){const z=zh.replace('{m}',m),e=en.replace('{M}',TP19_MON[(m||1)-1]);i18n17('TRIP',z,e);return z;}
// 這個地方、這個月會不會遇到雪和結冰：看排的第一個技術關是不是黑冰
const tp19Snow=(d,m)=>{const C=tp19Clim(d,m);return !!C&&C.t[0][0]==='bridge';};
// 「上路前」要用哪一版（g20Check 會問）：排好了就看目的地和月份，沒排就照設定的季節。g20Check 比這一段早跑時 TP19 還沒好，照設定
function tp19Sea(){try{if(TP19.p)return tp19Snow(TP19.p.d,TP19.p.m)?'winter':'other';}catch(e){}return settings.season;}
/* ---------- 存檔 ---------- */
function tp19Save(){try{if(TP19.p||TP19.z!=null)localStorage.setItem(TP19.key,JSON.stringify(Object.assign({},TP19.p,TP19.z!=null?{z:TP19.z}:{})));else localStorage.removeItem(TP19.key);}catch(e){}}
function tp19Load(){let o=null;try{o=JSON.parse(localStorage.getItem(TP19.key)||'null');}catch(e){}TP19.z=o&&(o.z===0||o.z===1)?o.z:null;TP19.p=o&&TP19_D[o.d]&&o.m>=1&&o.m<=12&&Array.isArray(o.k)?{d:o.d,m:o.m|0,f:!!o.f,k:o.k.filter(k=>typeof k==='string'),done:o.done&&typeof o.done==='object'?o.done:{}}:null;}
const tp19Done=k=>{const l=tp19Lv(k);return !!(l&&(TP19.p&&TP19.p.done[k]||gameIsDone(l.key)));};
const tp19Lock=k=>{const l=tp19Lv(k);return !!l&&iapLocked(l.key);};
const tp19First=()=>!(gameIsDone('rules')&&gameIsDone('right18'));
function tp19Make(d,m,f){const first=f==null?tp19First():f;const k=tp19Plan(d,m,{first,done:tp19Done,paid:tp19Lock,has:k=>!!tp19Lv(k)});TP19.p={d,m,f:first,k,done:{}};for(const x of k)if(gameIsDone(tp19Lv(x).key))TP19.p.done[x]=1;tp19Save();}
const tp19Keys=()=>TP19.p?TP19.p.k.filter(k=>tp19Lv(k)):[];
const tp19Next=()=>tp19Keys().find(k=>!tp19Done(k)&&!tp19Lock(k))||null;
// 收合：自己點過就照那個；沒點過＝還沒排、但已經玩很多的人先收成一行
const tp19AllDone=()=>{const K=tp19Keys();return K.length>0&&K.every(tp19Done);};
function tp19Folded(){if(TP19.step===1)return false;if(TP19.z!=null)return TP19.z===1;return !TP19.p&&tp19Vet();}
const tp19Vet=()=>LEVELS.filter(l=>gameIsDone(l.key)).length>=5;
function tp19Fold(v){TP19.z=v?1:0;tp19Save();tp19Render();tp19Keep();}
// 看過「都練完了」以後，離開這一頁就收成一行
function tp19Leave(){if(TP19.cheer&&TP19.p&&tp19AllDone()){TP19.z=1;tp19Save();}TP19.cheer=false;}
function tp19Log(e,w){if(TP19.err++<6){console.warn('[1.9-TRIP]',w,e);try{__elog(e,'trip19 '+w);}catch(_){}}}
/* ---------- 「上路前」跟著換 ---------- */
function tp19From(){const pane=$('gmPane_check'),li=pane&&pane.querySelector('li.g20-ck'),sec=li&&li.closest('section.panel');if(!sec)return;const P=TP19.p,h=sec.querySelector('h2'),ul=sec.querySelector('ul.list');let p=sec.querySelector('.tp19-from');
 if(!P){if(p)p.remove();return;}const t=tp19Snow(P.d,P.m)?'上路前（雪地版）':'上路前（一般版）';if(gameTxt(h)!==t)h.textContent=t;
 if(!p){p=gameEl('p','tp19-from',null,null);ul.before(p);}const n=TP19_D[P.d].n,z='照上面選的：'+n[0]+'・'+P.m+' 月';i18n17('TRIP',z,'Based on your trip: '+n[1]+', '+TP19_MON[P.m-1]);if(gameTxt(p)!==z)p.textContent=z;}
function tp19List(){try{const v=String(tp19Sea());if(TP19.lv!==v){TP19.lv=v;g20Check();u26Check();}else if(!TP19.p)tp19Head();tp19From();}catch(e){tp19Log(e,'list');}}
// 沒有排練習時標題回到原本的寫法
function tp19Head(){const h=[...document.querySelectorAll('#gmPane_check section.panel h2')].find(h=>/上路前（(雪地|一般)版）/.test(gameTxt(h)));if(h){g20Check();u26Check();}}
/* ---------- 畫面 ---------- */
function tp19Go(k){const i=LEVELS.indexOf(tp19Lv(k));if(i<0)return;openBrief(i);TP19.run=state==='brief';TP19.want=!TP19.run&&tp19Lock(k)?k:null;}   // want＝從清單點了完整版的關，正在看解鎖那一頁
function tp19Btn(p,cls,fn,html){const b=gameEl('button',cls,html||null,p);b.type='button';b.addEventListener('click',()=>{try{gameSfx('tap');}catch(e){}fn();});return b;}
function tp19Render(){tp19Draw();tp19List();}
function tp19Draw(){try{const pane=$('gmPane_check');if(!pane)return;let el=$('tp19');if(!el){el=gameEl('section','tp19',null,null);el.id='tp19';el.setAttribute('aria-label','幫我排練習');}if(pane.firstElementChild!==el)pane.insertBefore(el,pane.firstElementChild);
 el.textContent='';const P=TP19.p,Z=tp19Folded(),hd=gameEl('div','tp19-hd',null,el),h=gameEl('h2','',null,hd);h.tabIndex=-1;el.dataset.z=Z?'1':'0';
 const fb=TP19.step===1&&!P?null:tp19Btn(h,'tp19-fold',()=>tp19Fold(!tp19Folded()),null),st=fb||h;gameEl('span','','幫我排練習',st);const rt=fb?gameEl('span','tp19-rt',null,fb):null;if(fb)fb.setAttribute('aria-expanded',String(!Z));
 if(P){const K=tp19Keys(),n=K.filter(tp19Done).length;if(Z){gameEl('em','',tp19S(...TP19_D[P.d].n),rt);gameEl('em','tp19-dot','・',rt);gameEl('em','',tp19S(P.m+' 月',TP19_MON[P.m-1].slice(0,3)),rt);}
  const c=gameEl('span','tp19-n'+(n===K.length&&n?' ok':''),null,rt);c.textContent=n+'／'+K.length+(Z?'':' 關');i18n17('TRIP',n+'／'+K.length+' 關',n+'/'+K.length+' done');i18n17('TRIP',n+'／'+K.length,n+'/'+K.length);}
 else if(Z)gameEl('span','tp19-n','選地方和月份',rt);
 if(Z){el.dataset.s='z';return;}
 if(!P&&TP19.step!==1){el.dataset.s='0';gameEl('p','tp19-sub','要去哪裡？點一下，再點月份就排好',el);const g=gameEl('div','tp19-dest',null,el);
  for(const k of TP19_ORD){const D=TP19_D[k];const b=tp19Btn(g,'',()=>{TP19.d=k;TP19.step=1;TP19.z=null;tp19Render();tp19Keep();},'<b></b><small></small>');b.dataset.k=k;b.children[0].textContent=tp19S(...D.n);b.children[1].textContent=tp19S(...D.s);}return;}
 if(!P){el.dataset.s='1';const D=TP19_D[TP19.d];const bk=tp19Btn(hd,'tp19-re',()=>{TP19.step=0;tp19Render();},null);bk.textContent='換地方';
  const s=gameEl('p','tp19-sub',null,el);gameEl('b','',tp19S(...D.n),s);gameEl('span','','，幾月去？',s);const g=gameEl('div','tp19-mon',null,el);
  for(let m=1;m<=12;m++){const b=tp19Btn(g,'',()=>{tp19Make(TP19.d,m);TP19.step=0;TP19.z=null;tp19Save();tp19Render();tp19Keep();},null);b.dataset.m=m;b.textContent=tp19S(m+' 月',TP19_MON[m-1].slice(0,3));}return;}
 el.dataset.s='2';const D=TP19_D[P.d],C=tp19Clim(P.d,P.m),K=tp19Keys(),n=K.filter(tp19Done).length,all=n===K.length&&K.length>0,nx=tp19Next();
 const w=gameEl('div','tp19-w',null,el);const wt=gameEl('p','',null,w);gameEl('b','',tp19S(...D.n),wt);gameEl('b','tp19-dot','・',wt);gameEl('b','',tp19S(P.m+' 月',TP19_MON[P.m-1]),wt);gameEl('span','',tp19S(C.l[0],C.l[1],P.m),wt);
 const re=tp19Btn(w,'tp19-re',()=>{TP19.p=null;TP19.step=0;TP19.z=tp19Vet()?0:null;tp19Save();tp19Render();tp19Keep();},null);re.textContent='重選';
 const ol=gameEl('ol','tp19-l',null,el);K.forEach((k,i)=>{const lv=tp19Lv(k),dn=tp19Done(k),lk=tp19Lock(k),li=gameEl('li',(dn?'on':'')+(k===nx?' nx':''),null,ol);
  const b=tp19Btn(li,'',()=>tp19Go(k),'<i aria-hidden="true"></i><span class="tp19-t"><b></b></span><span class="tp19-y"></span><span class="tp19-go"></span>');b.dataset.k=k;b.children[0].textContent=dn?'':String(i+1);b.children[1].firstChild.textContent=lv.name;
  if(dn)gameEl('em','tp19-ok','練過了',b.children[1]);else if(IAP.active&&!IAP.owned)gameEl('em',lk?'tp19-full':'tp19-free',lk?'完整版':'免費',b.children[1]);
  b.children[2].textContent=tp19Why(P.d,P.m,k);if(k===nx)b.children[3].textContent=n?'下一關':'開始';});
 if(all)TP19.cheer=TP19.cheer||(state==='menu'&&GTAB.cur==='guide');
 if(all)gameEl('p','tp19-cheer','這趟要練的都練完了！出發前再看一次下面的清單，路上慢慢開。',el).setAttribute('role','status');
 else if(!nx){const c=K.filter(k=>tp19Done(k)).length;const p=gameEl('p','tp19-cheer','免費的都練完了，做得好！',el);p.setAttribute('role','status');}
 if(C.n&&D.no)gameEl('p','tp19-note',tp19S(...D.no),el);
 // 基本兩關都練過就不用問了
 if(tp19First()&&!(P.f&&TP19_BASE.every(x=>tp19Done(x[0])))){const ft=tp19Btn(el,'tp19-first',()=>{tp19Make(P.d,P.m,!P.f);tp19Render();},null);ft.textContent=P.f?'在日本開過車了？換掉前兩關':'第一次在日本開車？加上靠左和右轉';}
 }catch(e){tp19Log(e,'render');}}
// 換步驟後高度會變：卡片頂端如果被捲出畫面就捲回來
function tp19Keep(){try{const el=$('tp19');if(!el)return;const r=el.getBoundingClientRect(),m=$('menu');if(r.top<0){const s=[m,m&&m.querySelector('.sheet')].find(x=>x&&x.scrollHeight>x.clientHeight+4&&x.scrollTop>0);if(s)s.scrollTop+=r.top-70;}el.querySelector('h2').focus({preventScroll:true});}catch(e){}}
i18n17o('TRIP',{'上路前（雪地版）':'Before you drive (snow list)','上路前（一般版）':'Before you drive (regular list)','幫我排練習':'Plan my practice','選地方和月份':'Pick a place and month','要去哪裡？點一下，再點月份就排好':'Where are you going? Tap a place, then a month','換地方':'Change','，幾月去？':': which month?','重選':'Start over','練過了':'Done','完整版':'Full Version','免費':'Free','開始':'Start','下一關':'Next',
 '這趟要練的都練完了！出發前再看一次下面的清單，路上慢慢開。':'All done for this trip! Go over the checklist below before you leave, and drive safely.','免費的都練完了，做得好！':'All the free ones are done. Nice work!',
 '在日本開過車了？換掉前兩關':'Driven in Japan before? Swap out the first two','第一次在日本開車？加上靠左和右轉':'First time driving in Japan? Add keep-left and right turns'});
/* ---------- 掛勾：選單同步、練完打勾、結果頁的下一關、清除紀錄（排好的也一起清掉）、買完整版 ---------- */
{const _m=gameMenuSync;gameMenuSync=function(){const r=_m.apply(this,arguments);tp19Render();return r;};}
{const _t=gameMenuTab;gameMenuTab=function(k){const r0=GTAB.cur;const r=_t.apply(this,arguments);try{if(r0==='guide'&&GTAB.cur!=='guide'){tp19Leave();tp19Render();}else if(r0!=='guide'&&GTAB.cur==='guide')tp19Render();}catch(e){tp19Log(e,'tab');}return r;};}
{const _o=openBrief;openBrief=function(){tp19Leave();return _o.apply(this,arguments);};}
{const _o=openMenu;openMenu=function(){const back=TP19.run;TP19.run=false;const r=_o.apply(this,arguments);if(back)setTimeout(()=>{if(state==='menu'&&!TP19.run)gameMenuTab('check');},0);return r;};}   // 從清單開的關，離開後回到清單
{const _f=finish;finish=function(res){const demo=guide.demo,prac=guide.practice;const r=_f.apply(this,arguments);try{const lv=LEVELS[levelIdx],P=TP19.p;if(demo||!P||!lv||!res)return r;const k=P.k.find(k=>tp19Lv(k)===lv);if(!k)return r;
  if(res.grade!=='X'&&!prac){P.done[k]=1;tp19Save();}
  // 從這張清單開的關：過關後「下一關」接清單的下一個（沒有就照原本的）
  if(TP19.run&&res.grade!=='X'){const nx=tp19Next(),l=nx&&tp19Lv(nx),nb=$('rsNext');if(l&&nb){nb.hidden=false;nb.dataset.next=l.key;nb.classList.remove('iap-locked');nb.removeAttribute('aria-label');nb.textContent='下一關：'+l.name;if((res.grade==='A'||res.grade==='—')&&$('rsTodo'))$('rsTodo').textContent='過關！下一關「'+l.name+'」：'+(l.short||'');u26Result(res);}}}catch(e){tp19Log(e,'finish');}return r;};}   // u26Result：按鈕排回「下一關」＋一行小字關卡名（太長就省略），不然整串字會把按鈕撐高、蓋住評語
{const _g=gameResetProgress;gameResetProgress=function(){TP19.p=null;TP19.step=0;TP19.z=null;TP19.cheer=false;tp19Save();const r=_g.apply(this,arguments);tp19Render();return r;};}
{const _r=iapRefresh;iapRefresh=function(){const r=_r.apply(this,arguments);tp19Render();return r;};}
// 從清單點完整版的關、解鎖後直接進到那一關：接回清單（只看結果，付款流程不動）。沒買就關掉那一頁＝不接
{const _g=iapGrant;iapGrant=function(){const k=TP19.want,r=_g.apply(this,arguments);if(k){TP19.want=null;if(IAP.owned&&state==='brief'&&LEVELS[levelIdx]===tp19Lv(k))TP19.run=true;}return r;};}
{const _c=iapClose;iapClose=function(){if(!IAP.owned)TP19.want=null;return _c.apply(this,arguments);};}
{const st=document.createElement('style');st.id='tp19css';st.textContent=
 '.tp19{display:block;margin:0 0 22px;color:var(--fg)}.tp19[data-z="1"]{margin-bottom:16px}'+
 '.tp19-hd h2{flex:1;min-width:0}.tp19-fold{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;min-height:44px;padding:4px 0;border:0;background:transparent;color:var(--fg);font:inherit;text-align:left;cursor:pointer}.tp19-fold>span:first-child{font-weight:800;white-space:nowrap}'+
 '.tp19-rt{display:flex;flex-wrap:wrap;align-items:center;justify-content:flex-end;font-weight:500;font-size:15px;min-width:0;padding-right:24px;position:relative}.tp19-rt em{font-style:normal;color:var(--u-y);font-weight:700}.tp19-rt .tp19-n{margin-left:9px}.tp19-n.ok{color:#8ff0bd;font-weight:700}'+
 '.tp19-rt::after{content:"";position:absolute;right:4px;top:50%;width:8px;height:8px;margin-top:-2px;border-left:2px solid var(--u-mut);border-top:2px solid var(--u-mut);transform:rotate(45deg)}.tp19[data-z="1"] .tp19-rt::after{margin-top:-8px;transform:rotate(225deg)}'+
 '.tp19[data-z="1"] .tp19-fold{min-height:58px;padding:8px 12px;border:1px solid var(--u-line2);border-radius:var(--u-r);background:var(--u-card)}'+
 '.tp19-hd{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:44px}.tp19-hd h2{margin:0;font-size:18px;line-height:1.3;outline:none}.tp19-n{font-size:14px;color:#d5dfe7;white-space:nowrap}'+
 '.tp19-sub{margin:0 0 10px;font-size:15.5px;line-height:1.5;color:#d5dfe7}.tp19-sub b{color:var(--u-y);font-size:18px}'+
 '.tp19-dest{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.tp19-dest button,.tp19-mon button{font:inherit;color:var(--fg);background:var(--u-card);border:1px solid var(--u-line2);border-radius:var(--u-r);cursor:pointer;touch-action:manipulation}'+
 '.tp19-dest button{display:grid;align-content:center;gap:2px;min-height:64px;padding:9px 13px;text-align:left}.tp19-dest b{font-size:17px;line-height:1.3}.tp19-dest small{font-size:13.5px;line-height:1.35;color:var(--u-mut)}.tp19-dest button:last-child:nth-child(odd){grid-column:1/-1}'+
 '.tp19-mon{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}.tp19-mon button{min-height:54px;font-size:17px;font-weight:700;padding:4px}'+
 '.tp19-dest small{word-break:keep-all;overflow-wrap:anywhere}.tp19-dot{margin:0 .12em}'+
 '.gm-fs-xl .tp19-l li.nx button{grid-template-areas:"i t t" "i y y" "i g g"}.gm-fs-xl .tp19-l li.nx .tp19-go{justify-self:start;margin-top:6px}'+
 '.tp19-dest button:active,.tp19-mon button:active{background:var(--u-y);color:#111}.tp19-dest button:active small{color:#333}'+
 '.tp19-re{flex:none;min-height:44px;min-width:64px;padding:6px 14px;font:700 14.5px/1.2 var(--body);color:var(--fg);background:transparent;border:1px solid var(--u-line2);border-radius:999px;cursor:pointer}'+
 '.tp19-w{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:0 0 10px}.tp19-w p{margin:0;font-size:14.5px;line-height:1.45;color:#d5dfe7}.tp19-w b{font-size:17px;color:var(--u-y)}.tp19-w span{display:block}'+
 '.tp19-l{list-style:none;margin:0;padding:0;border:1px solid var(--u-line2);border-radius:var(--u-r);background:var(--u-card);overflow:hidden}.tp19-l li{margin:0;padding:0;border-top:1px solid var(--u-line)}.tp19-l li:first-child{border-top:0}.tp19-l li::before,.tp19-l li::marker{content:none!important;display:none}'+
 '.tp19-l button{position:relative;display:grid;grid-template-columns:30px minmax(0,1fr) auto;grid-template-areas:"i t g" "i y g";align-items:center;column-gap:12px;row-gap:3px;width:100%;min-height:68px;padding:10px 12px;border:0;background:transparent;color:var(--fg);font:inherit;text-align:left;cursor:pointer}'+
 '.tp19-l i{grid-area:i;display:grid;place-items:center;width:30px;height:30px;border-radius:50%;border:2px solid #c3d0db;box-sizing:border-box;font:800 15px/1 var(--body);font-style:normal;position:relative}'+
 '.tp19-l li.on i{background:#6fd6a0;border-color:#6fd6a0}.tp19-l li.on i::after{content:"";width:7px;height:13px;margin-top:-4px;border:solid #0b131b;border-width:0 3px 3px 0;transform:rotate(45deg)}'+
 '.tp19-t{grid-area:t;display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px;min-width:0}.tp19-t b{font-size:16.5px;line-height:1.35}.tp19-t em{font:700 12.5px/1 var(--body);font-style:normal;padding:4px 7px;border-radius:6px;white-space:nowrap}'+
 '.tp19-free{color:#8ff0bd;border:1px solid rgba(143,240,189,.55)}.tp19-full{color:#d5dfe7;border:1px solid var(--u-line2)}.tp19-t em.tp19-ok{color:#8ff0bd;padding:0}'+
 '.tp19-y{grid-area:y;font-size:14.5px;line-height:1.45;color:#b9c8d4}.tp19-l li.on .tp19-y{display:none}.tp19-l li.on button{min-height:52px;grid-template-areas:"i t g"}'+
 '.tp19-go{grid-area:g;min-width:10px}.tp19-go:empty{width:9px;height:9px;min-width:0;margin-right:4px;border-right:2px solid var(--u-mut);border-top:2px solid var(--u-mut);transform:rotate(45deg)}'+
 '.tp19-l li.nx{background:rgba(255,209,0,.09)}.tp19-l li.nx i{border-color:var(--u-y);color:var(--u-y)}.tp19-l li.nx .tp19-go{background:var(--u-y);color:#111;font:800 15px/1 var(--body);padding:13px 15px;border-radius:999px;white-space:nowrap}'+
 '.tp19-cheer{margin:10px 0 0;padding:12px 14px;border-radius:var(--u-r);background:rgba(111,214,160,.14);border:1px solid rgba(111,214,160,.5);font-size:15.5px;line-height:1.5;color:#c9f7de;font-weight:700}'+
 '#gmPane_check .tp19-from{clear:both;margin:0;padding:6px 0 0;font-size:14.5px;line-height:1.45;color:#d5dfe7}'+
 '.tp19-note{margin:8px 0 0;font-size:14px;line-height:1.5;color:var(--u-mut)}.tp19-first{display:block;width:100%;min-height:44px;margin:4px 0 0;padding:8px;border:0;background:transparent;color:#b9c8d4;font:600 14.5px/1.4 var(--body);text-decoration:underline;text-underline-offset:3px;cursor:pointer;text-align:center}'+
 '#tp19 button:focus-visible{outline:3px solid var(--u-y);outline-offset:-3px}.gm-fs-l .tp19 .tp19-y,.gm-fs-l .tp19-w p{font-size:16px}.gm-fs-xl .tp19 .tp19-y,.gm-fs-xl .tp19-w p,.gm-fs-xl .tp19-dest small,.gm-fs-xl .tp19-note,.gm-fs-xl .tp19-first{font-size:17.5px}.gm-fs-xl .tp19-t b,.gm-fs-xl .tp19-dest b{font-size:19px}'+
 '@media (min-width:640px){.tp19-dest{grid-template-columns:repeat(4,minmax(0,1fr))}.tp19-dest button:last-child:nth-child(odd){grid-column:auto}.tp19-mon{grid-template-columns:repeat(6,minmax(0,1fr))}}';document.head.appendChild(st);}
try{tp19Load();tp19Render();}catch(e){tp19Log(e,'init');}
if(GAPP){const p='「幫我排練習」選的目的地、月份和練習打勾，也只存在這支手機上，不會上傳。';i18n17('TRIP',p,'The destination and month you choose in "Plan my practice", and your practice ticks, also stay on this phone and are never uploaded.');
 const i=GPRIVACY.findIndex(t=>/^第一次開 App 的日期/.test(t));GPRIVACY.splice((i>=0?i:GPRIVACY.findIndex(t=>/^設定、成績與練習進度/.test(t)))+1,0,p);}
window.__trip19={snow:tp19Snow,sea:tp19Sea,list:tp19List,fold:tp19Fold,folded:tp19Folded,TP:TP19,D:TP19_D,ORD:TP19_ORD,plan:tp19Plan,why:tp19Why,clim:tp19Clim,routes:tp19Routes,make:tp19Make,render:tp19Render,load:tp19Load,next:tp19Next,keys:tp19Keys,done:tp19Done,lv:tp19Lv,BASE:TP19_BASE,FREE:TP19_FREE,finish:r=>finish(r),paid:iapPaid};if(window.__dojo)window.__dojo.trip19=window.__trip19;
/* ===== [1.9-TRIP] end ===== */
