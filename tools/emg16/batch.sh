#!/bin/bash
# [1.6-EMG] 依序：產生頁面、App 打包，再跑指定測試（每段各自拿鎖、≤15 分鐘），輸出到 tools/work/emg16/t/
cd "$(dirname "$0")/../.." && mkdir -p tools/work/emg16/t
export CHROMIUM=${CHROMIUM:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
(cd tools && node gen_pages.js >/dev/null) && python3 app/mkapp.py >/dev/null
L=/home/claude/wk/chromium.lock;O=tools/work/emg16/t
for step in "$@"; do
 case $step in
  temg16) flock $L timeout 880 node tools/suites/temg16.js > $O/temg16.log 2>&1;;
  tghost) flock $L timeout 880 node tools/suites/tghost.js > $O/tghost.log 2>&1;;
  tview) (cd tools/work && flock $L timeout 880 node ../suites/tview.js) > $O/tview.log 2>&1;;
  t31) (cd tools/work && flock $L timeout 880 node ../suites/t31.js) > $O/t31.log 2>&1;;
  t33) (cd tools/work && flock $L timeout 880 node ../suites/t33.js jp) > $O/t33.log 2>&1;;
  selftest) SELFTEST=1 python3 app/mkapp.py >/dev/null && flock $L timeout 880 node tools/hq2/selftest_run.js > $O/selftest.log 2>&1; python3 app/mkapp.py >/dev/null;;
 esac
 echo "$step exit $?"
done
echo BATCHDONE
