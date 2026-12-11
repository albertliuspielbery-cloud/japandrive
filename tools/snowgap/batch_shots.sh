#!/bin/bash
# [1.5-SNOWGAP] 改前／改後截圖（依序、各自拿鎖）：bash tools/snowgap/batch_shots.sh
cd "$(dirname "$0")/../.."
export CHROMIUM=${CHROMIUM:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
OFF='karuizawa:2598.7:-6:16:1.5:1.25:55:0.6,sapporo:2165.4:9:-2:-6:12:70:0'
ON='sapporo:2286.7:9:-2:-6:12:70:0,sapporo:2228.2:7:14:1.5:1.25:60:0.8,sapporo:2505.2:-6:18:1.5:1.25:55:0.6'
for q in off on; do L=$OFF; [ $q = on ] && L=$ON
 APP_HTML=$PWD/tools/work/base/index.html flock /home/claude/wk/chromium.lock timeout 880 node tools/snowgap/shots.js b $q "$L"
 flock /home/claude/wk/chromium.lock timeout 880 node tools/snowgap/shots.js a $q "$L"
done
