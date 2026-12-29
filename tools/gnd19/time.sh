# [1.9-GND] 著色時間：排一次隊，改前、改後輪流量（本機軟體繪圖，只看比例）：bash tools/gnd19/time.sh <場景,…> [畫質,… 預設 hi,std] [輪數 預設 2]
R=$(cd "$(dirname "$0")/../.." && pwd); export CHROMIUM=${CHROMIUM:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell} TOP=${TOP:-0} R K=$1 Q=${2:-hi,std} N=${3:-2}
flock /home/claude/wk/chromium.lock bash -c 'for i in $(seq $N); do for q in ${Q//,/ }; do for b in base181 new; do H=$R/app/www/index.html; [ $b = base181 ] && H=/home/claude/wk/base181/www/index.html
 APP_HTML=$H timeout 100 node $R/tools/flick/cost.js $q $K | sed "s/^/$b /"; done; done; done' | grep -v errs
