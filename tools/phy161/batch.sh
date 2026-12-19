#!/bin/bash
# [1.6.1-PHY] 依序：產生頁面、App 打包，再跑指定測試（每段各自拿鎖、≤15 分鐘），輸出到 tools/work/phy161/t/
cd "$(dirname "$0")/../.." && mkdir -p tools/work/phy161/t
export CHROMIUM=${CHROMIUM:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
(cd tools && node gen_pages.js >/dev/null) && python3 app/mkapp.py >/dev/null
L=/home/claude/wk/chromium.lock;O=tools/work/phy161/t
for step in "$@"; do
 case $step in
  thill161|ts19|tghost|trest16|tnpc16) flock $L timeout 880 node tools/suites/$step.js > $O/$step.log 2>&1;;
  t31) (cd tools/work && flock $L timeout 880 node ../suites/t31.js) > $O/t31.log 2>&1;;
  selftest) SELFTEST=1 python3 app/mkapp.py >/dev/null && flock $L timeout 880 node tools/hq2/selftest_run.js > $O/selftest.log 2>&1; python3 app/mkapp.py >/dev/null; (cd tools && node gen_pages.js >/dev/null);;
 esac
 echo "$step exit $? $(grep -E 'SUMMARY|passed|FAIL' $O/$step.log 2>/dev/null | tail -1 | cut -c1-120) fails=$(grep -c FAIL $O/$step.log 2>/dev/null)"
done
echo BATCHDONE
