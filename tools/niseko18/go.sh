#!/bin/bash
# [1.8-NIS] 改完重建＋拍一組小樣拼圖：bash tools/niseko18/go.sh <tag> <畫質> <場景,…>（每 6 張一張拼圖 tools/work/niseko18/<tag>_sheet<n>.png）
cd "$(dirname "$0")/../.."; export CHROMIUM=${CHROMIUM:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
python3 tools/niseko18/inject.py && node tools/m17/dup.js index.html && python3 app/mkapp.py | tail -1 || exit 1
flock /home/claude/wk/chromium.lock timeout 860 node tools/niseko18/shots.js $1 $2 ${SZ:-390x844} $3
cd tools/work/niseko18; IFS=, read -ra A <<< "$3"; n=0
for((i=0;i<${#A[@]};i+=6));do n=$((n+1)); F=(); for x in "${A[@]:i:6}";do F+=("$1_$2_$x.png");done; python3 ../../niseko18/sheet.py $1_sheet$n.png "${F[@]}";done
