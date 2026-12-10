#!/bin/bash
# [1.5-NIKKO] 依序跑相關測試（每段各自拿鎖、≤15 分鐘），輸出 tools/work/nikko/t/<步驟>.log
# 用法：tools/nikko/batch.sh tnikko tmk15 tghost ts19 tmap tpack l10n comp perf shots tview selftest
cd "$(dirname "$0")/../.." && mkdir -p tools/work/nikko/t
export CHROMIUM=${CHROMIUM:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
(cd tools && node gen_pages.js >/dev/null) && python3 app/mkapp.py >/dev/null
L=/home/claude/wk/chromium.lock;O=tools/work/nikko/t
for step in "$@"; do
 case $step in
  tnikko) flock $L timeout 880 node tools/suites/tnikko.js > $O/tnikko.log 2>&1;;
  tnikkoA) ONLY=build,drive,eval,bad flock $L timeout 880 node tools/suites/tnikko.js > $O/tnikkoA.log 2>&1;;
  tnikkoB) ONLY=nav,hq,en,terr flock $L timeout 880 node tools/suites/tnikko.js > $O/tnikkoB.log 2>&1;;
  tghost) LV=nikko,nikko2 flock $L timeout 880 node tools/suites/tghost.js > $O/tghost.log 2>&1;;
  ts19) flock $L timeout 880 node tools/suites/ts19.js > $O/ts19.log 2>&1;;
  tmap) flock $L timeout 880 node tools/suites/tmap13.js > $O/tmap.log 2>&1;;
  tui13) flock $L timeout 880 node tools/suites/tui13.js > $O/tui13.log 2>&1;;
  l10n) (cd tools && KEYS=nikko,nikko2 TF=en_appT.html flock $L timeout 880 node suites/tl10n_full.js "$PWD/work/nikko/l10n") > $O/l10n.log 2>&1;;
  comp) HQS=on,ultra LV=nikko,nikko2 flock $L timeout 880 node tools/fix141/compprobe.js > $O/comp.log 2>&1;;
  tmk15) flock $L timeout 880 node tools/suites/tmk15.js > $O/tmk15.log 2>&1;;
  tpack) flock $L timeout 880 node tools/suites/tpack141.js > $O/tpack.log 2>&1;;
  perf) for q in off on ultra; do FIX=1 flock $L timeout 880 node tools/hq2/perf_all.js nk3_$q $q nikko,nikko2 > $O/perf_$q.log 2>&1; done;;
  shots) flock $L timeout 880 node tools/nikko/shots.js g on 390x844 G1,G2,G3,G4,G5,G6,G7 > $O/shots.log 2>&1;;
  tview) flock $L timeout 880 node tools/suites/tview.js > $O/tview.log 2>&1;;
  selftest) SELFTEST=1 python3 app/mkapp.py >/dev/null && flock $L timeout 880 node tools/hq2/selftest_run.js > $O/selftest.log 2>&1; python3 app/mkapp.py >/dev/null;;
 esac
 echo "$step exit $?"
done
echo BATCHDONE
