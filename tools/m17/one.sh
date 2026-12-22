#!/bin/bash
# [1.7] 用快照跑一支 App 打包的測試（單獨拿鎖）：bash tools/m17/one.sh <快照 tag> <套件> [環境變數…]；輸出 $RES/q/<tag>_<套件>.txt
cd "$(dirname "$0")/../..";export CHROMIUM=${CHROMIUM:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
O=${RES:-/home/claude/wk/res161}/q;t=$1;x=$2;shift 2
[ -d "$O/work_$t" ]&&export WORK=$O/work_$t   # 測試頁也有快照就用快照（先 WORK=$O/work_<tag> node tools/gen_pages.js）
flock ${LOCK:-/home/claude/wk/chromium.lock} env APP_HTML=$O/www_$t/index.html "$@" timeout 880 node tools/suites/$x.js >$O/${t}_$x.txt 2>&1;e=$?
echo "$(date '+%m-%d %H:%M') $t $x exit $e | $(grep -aE '^SUMMARY' $O/${t}_$x.txt|tail -1|cut -c1-300)">>$O/summary.txt
