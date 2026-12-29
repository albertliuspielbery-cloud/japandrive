# [1.9-GND] 著色時間：改前、改後輪流量，取最小值（本機軟體繪圖，只看比例）：bash tools/gnd19/time.sh <hi|std> <場景,…> [輪數]
R=$(cd "$(dirname "$0")/../.." && pwd); export CHROMIUM=${CHROMIUM:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}; export TOP=${TOP:-0}
for i in $(seq ${3:-2}); do for b in base181 new; do H=$R/app/www/index.html; [ $b = base181 ] && H=/home/claude/wk/base181/www/index.html
 APP_HTML=$H flock /home/claude/wk/chromium.lock timeout 280 node $R/tools/flick/cost.js $1 $2 | sed "s/^/$b /"; done; done
