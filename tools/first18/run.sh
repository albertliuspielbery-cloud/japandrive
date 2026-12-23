#!/bin/bash
# [1.8-FST] 注入、打包、走一遍拍圖：bash tools/first18/run.sh zh 390 844 [NOW]
cd "$(dirname "$0")/../..";export CHROMIUM=${CHROMIUM:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
python3 tools/first18/inject.py&&node tools/m17/dup.js&&python3 app/mkapp.py|tail -1||exit 1
APP_HTML=$PWD/app/www/index.html LANGV=$1 VW=$2 VH=$3 NOW=$4 flock ${LOCK:-/home/claude/wk/chromium.lock} timeout 800 node tools/first18/walk_new.js
python3 tools/first18/sheet.py tools/work/first18/new $1_$([ $2 -lt $3 ]&&echo p||echo l)
