#!/bin/bash
# 用法：bash tools/review18/run.sh gate.js（拿鎖、一次一支）
export CHROMIUM=${CHROMIUM:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
cd "$(dirname "$0")/../.." && exec flock /home/claude/wk/chromium.lock timeout ${T:-850} node tools/review18/"$@"
