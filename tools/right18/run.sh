#!/bin/bash
# [1.8-RT] 重建＋拿鎖跑一支：bash tools/right18/run.sh <腳本.js> [參數…]（NOBUILD=1 不重建）
cd "$(dirname "$0")/../.."; export CHROMIUM=${CHROMIUM:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
if [ -z "$NOBUILD" ];then python3 tools/right18/inject.py && node tools/m17/dup.js index.html && python3 app/mkapp.py | tail -1 || exit 1;fi
flock /home/claude/wk/chromium.lock timeout ${TMO:-800} node "$@"
