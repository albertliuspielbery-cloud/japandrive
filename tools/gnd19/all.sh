# [1.9-GND] 所有關各兩個位置，改前改後各拍一次（中斷可續，已經有的不重拍；要重拍就換一個資料夾名）→ 總表用 grid.py
# 用法：bash tools/gnd19/all.sh <hi|std> <資料夾名> [只拍 a|b]
R=$(cd "$(dirname "$0")/../.." && pwd); export CHROMIUM=${CHROMIUM:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell} R Q=${1:-hi} O=$R/tools/gnd19/tmp/$2 W=${3:-ab} SKIP=1
mkdir -p "$O"; sed 's/|.*//' $R/tools/gnd19/allhi.txt > $O/list.txt
flock /home/claude/wk/chromium.lock bash -c 'for t in a b; do case $W in *$t*) H=$R/app/www/index.html; [ $t = b ] && H=/home/claude/wk/base181/www/index.html
 APP_HTML=$H timeout 280 node $R/tools/gnd19/survey.js $O $t $Q 1 $O/list.txt;; esac; done'
