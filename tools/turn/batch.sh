#!/bin/bash
# [1.3-TURN] 依序拍改前／改後（每段各自拿鎖，≤15 分鐘）
cd "$(dirname "$0")/../.."
export CHROMIUM=${CHROMIUM:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
HQ=${HQ:-on}
run(){ flock /home/claude/wk/chromium.lock timeout 880 node tools/turn/shots.js "$@" 2>&1 | grep -v "^\s*$" | tail -3; }
for T in before after; do
  if [ $T = before ]; then export APP_HTML=${MAIN_HTML:-/home/claude/wk/turn_main_www/index.html}; else unset APP_HTML; fi
  if [ -z "$SKIP_OKI" ]; then run $T $HQ oki420 zg,zw,zt,a100c,a50c,a20c,a0c,a50k,o10c,o20k,o30c; fi
  run $T $HQ city400 a50c,o20c,zt
  run $T $HQ city584 a50c,o20c
  run $T $HQ rules518 a50c,o20c
  run $T $HQ rules682 a50c,o20c
done
