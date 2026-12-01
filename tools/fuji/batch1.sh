#!/bin/bash
# [1.3-FUJI] 依序：產生頁面、App 打包，再跑指定步驟（drive＝tfuji，DONLY 指定部分；tfuji、tghost LV=fuji、tnav、shots、perf），每段各自拿鎖
cd "$(dirname "$0")/../.." && mkdir -p tools/work/fuji
export CHROMIUM=${CHROMIUM:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
(cd tools && node gen_pages.js >/dev/null) && python3 app/mkapp.py >/dev/null
L=/home/claude/wk/chromium.lock
for step in "$@"; do
 case $step in
  tfuji) flock $L timeout 900 node tools/suites/tfuji.js > tools/work/fuji/tfuji.log 2>&1; echo "tfuji exit $?";;
  drive) flock $L timeout 900 env ONLY=${DONLY:-drive,eval} node tools/suites/tfuji.js > tools/work/fuji/tfuji2.log 2>&1; echo "drive exit $?";;
  shots) flock $L timeout 900 node tools/fuji/shots.js ${TAG:-b} on > tools/work/fuji/shots.log 2>&1; echo "shots exit $?";;
  tghost) LV=fuji flock $L timeout 900 node tools/suites/tghost.js > tools/work/fuji/tghost.log 2>&1; echo "tghost exit $?";;
  tnav) (cd tools/work && flock $L timeout 900 node ../suites/tnav.js > fuji/tnav.log 2>&1); echo "tnav exit $?";;
  perf) for q in off on ultra; do flock $L timeout 900 node tools/hq2/perf_all.js fuji13_$q $q fuji,karuizawa,kyushu >> tools/work/fuji/perf.log 2>&1; done; echo "perf exit $?";;
 esac
done
echo BATCHDONE
