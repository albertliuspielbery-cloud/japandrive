# [1.9-GND] 四張給使用者看的對照圖（先用 run.sh 拍好，圖在 tools/gnd19/tmp/f）
cd "$(dirname "$0")"; F=tmp/f; O=/home/claude/out19/gnd
python3 card.py $O/1_highway.png "高速公路：草地" "同一個位置，高畫質" $F/hwy_120_hi_b.png $F/hwy_120_hi_a.png .19
python3 card.py $O/2_hillside.png "箱根：山坡" "同一個位置，高畫質（白天）" $F/hakone_1500_hi_b.png $F/hakone_1500_hi_a.png .22
python3 card.py $O/3_roadside.png "路邊近看" "高速公路路肩，鏡頭放低，高畫質" $F/c/hwy_292_hi_b.png $F/c/hwy_292_hi_a.png .33
python3 card.py $O/4_standard.png "標準畫質也有" "高速公路，標準畫質" $F/hwy_120_std_b.png $F/hwy_120_std_a.png .19
