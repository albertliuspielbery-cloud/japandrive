#!/bin/bash
# 拿鎖跑一支 node 腳本（設好 Chromium）：tools/hakkoda18/run.sh <script.js> [參數…]
export CHROMIUM=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
exec flock /home/claude/wk/chromium.lock timeout ${T:-880} node "$@"
