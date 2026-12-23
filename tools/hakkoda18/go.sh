#!/bin/bash
# 注入＋打包＋截圖：tools/hakkoda18/go.sh <tag> <hq> <WxH> <場景>
cd "$(dirname "$0")/../.." && export CHROMIUM=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
python3 tools/hakkoda18/inject.py && python3 app/mkapp.py >/dev/null && flock /home/claude/wk/chromium.lock timeout 880 node tools/hakkoda18/shots.js "$@"
