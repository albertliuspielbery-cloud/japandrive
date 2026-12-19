#!/bin/bash
# [1.6.1-PPL] 依序跑（整批拿一次鎖；每項有自己的 timeout）。用法：bash tools/ppl161/batch.sh <項目…>；輸出 tools/work/ppl161/t/<項目>.log
cd "$(dirname "$0")/../.."
export CHROMIUM=${CHROMIUM:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
BASE=/home/claude/wk/T161PPL_base/index.html
mkdir -p tools/work/ppl161/t
for k in "$@"; do L=tools/work/ppl161/t/$k.log; echo "== $k $(date +%T)"
 case $k in
  lu) timeout 300 node tools/ppl161/lineup.js a on >$L 2>&1;;
  luoff) timeout 300 node tools/ppl161/lineup.js a off >$L 2>&1;;
  lub) APP_HTML=$BASE timeout 300 node tools/ppl161/lineup.js b on >$L 2>&1;;
  perfb) APP_HTML=$BASE timeout 300 node tools/ppl161/perf.js b off >$L 2>&1; APP_HTML=$BASE timeout 300 node tools/ppl161/perf.js b on >>$L 2>&1;;
  perfa) timeout 300 node tools/ppl161/perf.js a off >$L 2>&1; timeout 300 node tools/ppl161/perf.js a on >>$L 2>&1;;
  rider) timeout 200 node tools/ppl161/rider.js a on >$L 2>&1; APP_HTML=$BASE timeout 200 node tools/ppl161/rider.js b on >>$L 2>&1;;
  cmpB) SC=B timeout 400 node tools/ppl161/cmp.js a >$L 2>&1; APP_HTML=$BASE SC=B timeout 400 node tools/ppl161/cmp.js b >>$L 2>&1;;
  cmpaC) SC=C timeout 400 node tools/ppl161/cmp.js a >$L 2>&1;;
  cmpbC) APP_HTML=$BASE SC=C timeout 400 node tools/ppl161/cmp.js b >$L 2>&1;;
  cmpb) APP_HTML=$BASE timeout 400 node tools/ppl161/cmp.js b >$L 2>&1;;
  cmpa) timeout 400 node tools/ppl161/cmp.js a >$L 2>&1;;
  *) echo "unknown $k";;
 esac; tail -3 $L; done
