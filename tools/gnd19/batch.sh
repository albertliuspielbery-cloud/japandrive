# [1.9-GND] 排一次隊做完：四張改後圖＋沒套的關前後比（約 3 分鐘）
R=$(cd "$(dirname "$0")/../.." && pwd); export CHROMIUM=${CHROMIUM:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}; S=$R/tools/gnd19/shot.js; F=$R/tools/gnd19/tmp/f; export SZ=540x1170
timeout 70 node $S $F a hi 2 hwy:120 hakone:1500; timeout 50 node $S $F a std 2 hwy:120; CAM=300,2.2,1.15,309,5.2,.55 timeout 50 node $S $F/c a hi 2 hwy:292
# 雪地、沒套的關要跟 1.8.1 一模一樣
unset SZ; for t in a b; do H=$R/app/www/index.html; [ $t = b ] && H=/home/claude/wk/base181/www/index.html; APP_HTML=$H timeout 80 node $S $R/tools/gnd19/tmp/sn $t hi 1 niseko:2200:day:::s okinawa:1200; done
