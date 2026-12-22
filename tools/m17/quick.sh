#!/bin/bash
# [1.7] 每合一支的快篩（背景跑、單獨拿鎖）：把現在的打包留一份快照，跑 boot.js ＋ tghost（LV 部分關卡）。結果：$RES/q/<tag>.txt、$RES/q/summary.txt
# 用法：nohup setsid bash tools/m17/quick.sh <tag> <tghost 的 LV> [boot 的 KEYS] >/dev/null 2>&1 &
cd "$(dirname "$0")/../..";export CHROMIUM=${CHROMIUM:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
O=${RES:-/home/claude/wk/res161}/q;mkdir -p $O;t=$1;W=$O/www_$t
if [ ! -d $W ];then python3 app/mkapp.py >/dev/null&&cp -r app/www $W;fi;c=$(git rev-parse --short HEAD)
flock ${LOCK:-/home/claude/wk/chromium.lock} bash -c 'date +%s>/tmp/q17_'$t'
APP_HTML='$W'/index.html KEYS='${3:-}' timeout 420 node tools/m17/boot.js;echo "boot exit $?";APP_HTML='$W'/index.html LV='$2' timeout 460 node tools/suites/tghost.js;echo "tghost exit $?"' >$O/$t.txt 2>&1
echo "$(date '+%m-%d %H:%M') $c $t $(( $(date +%s)-$(cat /tmp/q17_$t) ))s | $(grep -aE '^SUMMARY|^tghost:' $O/$t.txt|tr '\n' ' ') | $(grep -aE '^(FAIL|ERR)' $O/$t.txt|cut -c1-160|tr '\n' ';')">>$O/summary.txt
