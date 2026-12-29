# [1.9-RAIL] 四張給使用者看的對照圖（先拍好，圖在 tools/rail19/tmp/f）；近看用哪個鏡頭：M=m1
cd "$(dirname "$0")"; F=tmp/f; O=${O:-/home/claude/out19/rail}; M=${M:-m1}; Y=${Y:-.27}
python3 card.py $O/1_mountain_bend.jpg "箱根：山路彎道的護欄" "同一個位置、同一時間，高畫質" $F/hakone_1500_hi_b.png $F/hakone_1500_hi_a.png .27
python3 card.py $O/2_close_up.jpg "護欄近看" "箱根，同一個位置，高畫質" $F/hakone_1500_${M}_hi_b.png $F/hakone_1500_${M}_hi_a.png $Y
python3 card.py $O/3_night_reflectors.jpg "晚上：車燈照到反光片會亮" "日光的山路，同一個位置，高畫質" $F/nikko_1100_hi_b.png $F/nikko_1100_hi_a.png .32 1.25
python3 card.py $O/4_highway.jpg "高速公路：中央護欄" "同一個位置，高畫質" $F/hwy_900_n_hi_b.png $F/hwy_900_n_hi_a.png .3
