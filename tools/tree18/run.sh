#!/bin/bash
# 拿鎖跑一支 node 腳本：tools/tree18/run.sh <script.js> [參數…]（T=秒數上限）
export CHROMIUM=${CHROMIUM:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
exec flock /home/claude/wk/chromium.lock timeout ${T:-880} node "$@"
