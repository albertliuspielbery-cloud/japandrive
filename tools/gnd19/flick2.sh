# [1.9-GND] 閃爍抽兩個地點（高速公路、箱根），跟 base181 比：bash tools/gnd19/flick2.sh <new|base> [hi|std]
R=$(cd "$(dirname "$0")/../.." && pwd); export CHROMIUM=${CHROMIUM:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}; H=$R/app/www/index.html; [ "$1" = base ] && H=/home/claude/wk/base181/www/index.html; Q=${2:-hi}
APP_HTML=$H N=8 timeout 270 node $R/tools/flick/cap.js $R/tools/gnd19/tmp/fl_$1 $Q,$Q+ref hwy,hakone | cut -c1-60
