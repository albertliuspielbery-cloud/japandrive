/* ===== [1.9-SURF] 夏天、秋天的路線不會結冰 =====
   原本（v12 起）：路面「照時段換」的函式 surfAdjust 在 v12 整個重寫時，漏掉了 v19 的「不是冬天就不結冰」，
         → 沖繩、九州、無限自駕路（非冬季）在黃昏的濕路變薄冰、清晨和夜晚變黑冰；富士、日光上山、箱根黃昏的濕路變薄冰；京都渡月橋（乾的）變雪冰混合。
         外觀、抓地力、路面名稱、教練句、教練示範都照這個函式的結果走，所以一起錯。
   修：夏天、秋天的路線直接用關卡自己寫的路面。清晨、夜晚的結霜（富士、日光、箱根）是關卡自己寫的，照舊。
   不動：冬天的關、八甲田（春天的雪牆路，v19SeaN＝0）、本來就不換的一般駕駛關。
   原始檔 tools/surf19/surf.js，python3 tools/surf19/inject.py 放進 index.html；改前改後對照：tools/surf19/scan.js、table.py。 */
{const _sa=surfAdjust;surfAdjust=function(key,s,d,lv){lv=lv||L;return lv&&v19SeaN(lv)?key:_sa(key,s,d,lv);};}
/* ===== [1.9-SURF] end ===== */
