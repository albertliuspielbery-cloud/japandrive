# [1.9-GND] 改前（base181）改後（這個分支）各拍一次：bash tools/gnd19/run.sh <畫質> <倍率> <點 …>　ONLY=a 只拍改後；D＝輸出資料夾
set -e; R=$(cd "$(dirname "$0")/../.." && pwd); D=${D:-$R/tools/gnd19/tmp}; export CHROMIUM=${CHROMIUM:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
Q=$1; P=$2; shift 2
(cd $R && python3 tools/gnd19/inject.py >/dev/null && python3 app/mkapp.py >/dev/null)
flock /home/claude/wk/chromium.lock timeout 280 node $R/tools/gnd19/shot.js $D a $Q $P "$@"
[ "$ONLY" = a ] || APP_HTML=/home/claude/wk/base181/www/index.html flock /home/claude/wk/chromium.lock timeout 280 node $R/tools/gnd19/shot.js $D b $Q $P "$@"
