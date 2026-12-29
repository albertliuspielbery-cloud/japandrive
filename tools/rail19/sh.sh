# [1.9-RAIL] 打包＋拍改後（a）：bash tools/rail19/sh.sh <輸出資料夾名> <畫質> <倍率> <點 …>　B=1 拍改前（base181）；NB=1 不重新打包
R=$(cd "$(dirname "$0")/../.." && pwd); export CHROMIUM=${CHROMIUM:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
D=$R/tools/rail19/tmp/$1 Q=$2 P=$3; shift 3; cd $R
[ -n "$NB$B" ] || { python3 tools/rail19/inject.py >/dev/null && python3 app/mkapp.py >/dev/null || exit 1; }
T=a; if [ -n "$B" ]; then T=b; export APP_HTML=/home/claude/wk/base181/www/index.html; else export JS=${JS-'JSON.stringify(window.__rail19.stat())'}; fi
flock /home/claude/wk/chromium.lock timeout 290 node $R/tools/rail19/shot.js $D $T $Q $P "$@"
