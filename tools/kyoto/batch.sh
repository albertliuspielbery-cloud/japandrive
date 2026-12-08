#!/bin/bash
# [1.4-KYOTO] 依序：產生頁面、App 打包，再跑指定測試（每段各自拿鎖、≤15 分鐘），輸出到 tools/work/kyoto/t/
cd "$(dirname "$0")/../.." && mkdir -p tools/work/kyoto/t
export CHROMIUM=${CHROMIUM:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
(cd tools && node gen_pages.js >/dev/null) && python3 app/mkapp.py >/dev/null
L=/home/claude/wk/chromium.lock;O=tools/work/kyoto/t
for step in "$@"; do
 case $step in
  tkyoto) flock $L timeout 880 node tools/suites/tkyoto.js > $O/tkyoto.log 2>&1;;
  tghost) LV=kyoto flock $L timeout 880 node tools/suites/tghost.js > $O/tghost.log 2>&1;;
  tstreet) LV=kyoto,fuji flock $L timeout 880 node tools/suites/tstreet.js > $O/tstreet.log 2>&1;;
  tturn13) LV=kyoto,okinawa flock $L timeout 880 node tools/suites/tturn13.js > $O/tturn13.log 2>&1;;
  tui13) flock $L timeout 880 node tools/suites/tui13.js > $O/tui13.log 2>&1;;
  tfuji) flock $L timeout 880 node tools/suites/tfuji.js > $O/tfuji.log 2>&1;;
  tview) flock $L timeout 880 node tools/suites/tview.js > $O/tview.log 2>&1;;
  selftest) SELFTEST=1 python3 app/mkapp.py >/dev/null && flock $L timeout 880 node tools/hq2/selftest_run.js > $O/selftest.log 2>&1; python3 app/mkapp.py >/dev/null;;
 esac
 echo "$step exit $?"
done
echo BATCHDONE
