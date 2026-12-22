#!/bin/bash
# [1.6.1-CAR] 依序：產生頁面、App 打包，再跑指定測試（每段各自拿鎖、≤15 分鐘），輸出到 tools/work/car161/t/
cd "$(dirname "$0")/../.." && mkdir -p tools/work/car161/t
export CHROMIUM=${CHROMIUM:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
(cd tools && node gen_pages.js >/dev/null) && python3 app/mkapp.py >/dev/null
L=/home/claude/wk/chromium.lock;O=tools/work/car161/t
for step in "$@"; do
 case $step in
  selftest) SELFTEST=1 python3 app/mkapp.py >/dev/null && flock $L timeout 880 node tools/hq2/selftest_run.js > $O/selftest.log 2>&1; python3 app/mkapp.py >/dev/null; (cd tools && node gen_pages.js >/dev/null);;
  t31|t36|ts19) (cd tools/work && flock $L timeout 880 node ../suites/$step.js) > $O/$step.log 2>&1;;
  *) flock $L timeout 880 node tools/suites/$step.js > $O/$step.log 2>&1;;
 esac
 echo "$step exit $? $(grep -c '^FAIL' $O/$step.log 2>/dev/null) FAIL"
done
echo BATCHDONE
