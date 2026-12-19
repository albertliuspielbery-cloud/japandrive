#!/bin/bash
# [1.6.1-MIR] 改前／改後截圖（一次拿鎖跑完）：flock /home/claude/wk/chromium.lock bash tools/mir161/batch_shots.sh
cd "$(dirname "$0")/../.." || exit 1
export CHROMIUM=${CHROMIUM:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
BASE=tools/work/mir161/base/app/www/index.html
VIEWS=wide,mir,dl,dr timeout 400 node tools/mir161/shots.js f off ryusei,rs15
for q in off on; do
 VIEWS=wide,mir,dl,dr TOD=night timeout 400 node tools/mir161/shots.js f $q ryusei
 VIEWS=wide,mir,dl,dr TOD=night APP_HTML=$BASE timeout 400 node tools/mir161/shots.js p $q ryusei
 VIEWS=wide,mir ROOF=1 timeout 400 node tools/mir161/shots.js f $q rs15
 VIEWS=wide,mir ROOF=1 APP_HTML=$BASE timeout 400 node tools/mir161/shots.js p $q rs15
done
