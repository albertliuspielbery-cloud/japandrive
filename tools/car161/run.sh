#!/bin/bash
# [1.6.1-CAR] 拿鎖跑一個 node 腳本（≤15 分鐘）
export CHROMIUM=${CHROMIUM:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
cd /home/claude/wk/T161CAR && flock /home/claude/wk/chromium.lock timeout 880 node "$@"
