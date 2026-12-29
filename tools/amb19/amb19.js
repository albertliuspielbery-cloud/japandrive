/* ===== [1.9-AMB] 教練讓緊急車輛：還沒靠到左邊就先慢慢往左挪，靠好了才停 =====
   原因：救護車從對向來（無限雪路），教練剛好開得慢（時速 20 以下：上坡、剛會完車、剛起步）時，原本的做法是「馬上停」，
   停下來時車子才往左移了 20 公分（離右線 1.65～1.73，規則要 1.75），車停著方向盤打再多也不會動，等 10 幾秒救護車過去就被記一次「沒有靠左讓行」。
   固定亂數跑 460 趟：319 次讓行有 5 次這樣，全部是「對向來＋當時時速 21 以下」。
   改法：時速 25 以下、還沒靠到 1.98、救護車還在 30 公尺外 → 用時速 12 繼續往左挪；靠好了、或快到了就照原本的方式停。規則（1.75、時速 20）沒有動。
   前面有車、紅燈、動物要停的時候，教練原本就會踩煞車，這裡只會壓低速度，不會往前衝。
   呼叫的地方：g23Coach（後方來）、emgCoach（對向來）。原始碼 tools/amb19/amb19.js，python3 tools/amb19/inject.py。測試 tools/suites/tamb19.js。 */
const AMB19={on:true,d:1.98,far:30,kmh:12,max:25,n:0};
function amb19Creep(f,far){const c=sim;if(!AMB19.on||c.d>=AMB19.d||far<AMB19.far||c.speed*KMH>=AMB19.max)return false;AMB19.n++;g23Cap(f,AMB19.kmh);if(!guide.quiet)guide.say='緊急車輛：先靠到左邊再停';return true;}
i18n17('AMB19','緊急車輛：先靠到左邊再停','Emergency vehicle: move left first, then stop');
if(window.__dojo)window.__dojo.amb19=AMB19;
/* ===== [1.9-AMB] end ===== */
