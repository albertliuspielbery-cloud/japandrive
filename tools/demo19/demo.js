/* ===== [1.9-DEMO] 教練示範：路口規則每一格只跑一次 =====
   原本（1.8.1 就有）：路線關（visLv＝'trip'）又有路口規則的，示範時規則每一格跑兩次（v19Tick 裡一次、[GAME] g19 的 demoRules 一次），
         → 對向直行車、平交道、橫向來車都用兩倍速跑。沖繩 420 m 右轉：對向直行車在教練到之前就走光，教練以為沒車、不停就用時速 22 直接轉，
         切過中線（d 1.5 → -0.5），剛好有一般對向車在彎裡就撞上（1.9：40 組亂數撞 4 組，白天夜晚一樣）。玩家自己開只跑一次，沒有這個問題。
   修：示範時同一格第二次就跳過。教練怎麼開、對向車、碰撞、玩家自己開的時候都沒有改。DEMO19.on=false 就跟原本一樣。
   原始檔 tools/demo19/demo.js，python3 tools/demo19/inject.py 放進 index.html；測試 tools/suites/tdemo19.js。 */
const DEMO19={on:true,n:0,t:-1};
{const _g=gameRulesTick;gameRulesTick=function(dt){if(DEMO19.on&&guide.demo&&state==='run'){if(stats.t===DEMO19.t){DEMO19.n++;return;}DEMO19.t=stats.t;}return _g(dt);};}
/* ===== [1.9-DEMO] end ===== */
