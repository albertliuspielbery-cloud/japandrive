#!/bin/bash
# [1.5-PERF] 依序跑相關測試（每段各自拿鎖、≤15 分鐘），輸出 tools/work/perf15/t/<步驟>.log
# 用法：tools/perf15/batch.sh tperf15 tghost tview selftest tfuji tkyoto tnikko tmk15 tcars15 ts19 t36 comp perf
cd "$(dirname "$0")/../.." && mkdir -p tools/work/perf15/t
export CHROMIUM=${CHROMIUM:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
(cd tools && node gen_pages.js >/dev/null) && python3 app/mkapp.py >/dev/null
L=/home/claude/wk/chromium.lock;O=tools/work/perf15/t
for step in "$@"; do
 case $step in
  tperf15) flock $L timeout 880 node tools/suites/tperf15.js > $O/tperf15.log 2>&1;;
  tghost) flock $L timeout 880 node tools/suites/tghost.js > $O/tghost.log 2>&1;;
  tview) flock $L timeout 880 node tools/suites/tview.js > $O/tview.log 2>&1;;
  tfuji) flock $L timeout 880 node tools/suites/tfuji.js > $O/tfuji.log 2>&1;;
  tkyoto) flock $L timeout 880 node tools/suites/tkyoto.js > $O/tkyoto.log 2>&1;;
  tnikko) flock $L timeout 880 node tools/suites/tnikko.js > $O/tnikko.log 2>&1;;
  tmk15) flock $L timeout 880 node tools/suites/tmk15.js > $O/tmk15.log 2>&1;;
  tcars15) flock $L timeout 880 node tools/suites/tcars15.js > $O/tcars15.log 2>&1;;
  ts19) flock $L timeout 880 node tools/suites/ts19.js > $O/ts19.log 2>&1;;
  t36) (cd tools/work && ONLY=gov,ql flock $L timeout 880 node ../suites/t36.js) > $O/t36.log 2>&1;;
  compU) (cd tools/work && HQS=ultra LV=fuji,nikko flock $L timeout 880 node ../fix141/compprobe.js) > $O/compU.log 2>&1;;
  comp) (cd tools/work && LV=fuji,sapporo,nikko,endless flock $L timeout 880 node ../fix141/compprobe.js) > $O/comp.log 2>&1;;
  perf) for q in off on ultra; do FIX=1 flock $L timeout 880 node tools/hq2/perf_all.js after_$q $q > $O/perf_$q.log 2>&1; done;;
  selftest) SELFTEST=1 python3 app/mkapp.py >/dev/null && flock $L timeout 880 node tools/hq2/selftest_run.js > $O/selftest.log 2>&1; python3 app/mkapp.py >/dev/null;;
 esac
 echo "$step exit $?"
done
echo BATCHDONE
