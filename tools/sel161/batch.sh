#!/bin/bash
# 依序拍：用法 bash tools/sel161/batch.sh <tag> "<lang car filter size>;..."
cd "$(dirname "$0")/.." && export CHROMIUM=${CHROMIUM:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
IFS=';' read -ra J <<< "$2"
for j in "${J[@]}"; do set -- $j; node sel161/shot.js $1 "$TAG" $2 $3 $4; done
