#!/bin/bash
# [1.5-CARS] 依序跑相關測試（每段各自拿鎖、≤15 分鐘），輸出 tools/work/cars15/t/<步驟>.log
#   用法：tools/cars15/batch.sh tcars15 tcars13 tghost tview selftest perfpt comp shots
cd "$(dirname "$0")/../.." && mkdir -p tools/work/cars15/t
export CHROMIUM=${CHROMIUM:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
(cd tools && node gen_pages.js >/dev/null) && python3 app/mkapp.py >/dev/null
L=/home/claude/wk/chromium.lock;O=tools/work/cars15/t
for step in "$@"; do
 case $step in
  tcars15) flock $L timeout 880 node tools/suites/tcars15.js > $O/tcars15.log 2>&1;;
  tcars13) flock $L timeout 880 node tools/suites/tcars13.js > $O/tcars13.log 2>&1;;
  tghost) flock $L timeout 880 node tools/suites/tghost.js > $O/tghost.log 2>&1;;
  tview) flock $L timeout 880 node tools/suites/tview.js > $O/tview.log 2>&1;;
  perfpt) for hq in ultra off; do flock $L timeout 880 node tools/cars15/perfpt.js $hq > $O/perfpt_$hq.log 2>&1; done;;
  comp) for c in camper rs15 ev15; do CAR=$c HQS=on,ultra LV=${CLV:-okinawa,fuji} flock $L timeout 880 node tools/fix141/compprobe.js > $O/comp_$c.log 2>&1; done;;
  shots) ONLY=camper_chase,camper_snow,camper_sign flock $L timeout 880 node tools/cars15/shots.js > $O/shots.log 2>&1; flock $L timeout 600 node tools/cars15/pickshot.js >> $O/shots.log 2>&1;;
  selftest) SELFTEST=1 python3 app/mkapp.py >/dev/null && flock $L timeout 880 node tools/hq2/selftest_run.js > $O/selftest.log 2>&1; python3 app/mkapp.py >/dev/null;;
 esac
 echo "$step exit $?"
done
echo BATCHDONE
