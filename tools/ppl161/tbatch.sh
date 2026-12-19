#!/bin/bash
# [1.6.1-PPL] 測試：產生頁面、App 打包，再依序跑（每段各自拿鎖、≤15 分鐘），輸出 tools/work/ppl161/t/
cd "$(dirname "$0")/../.." && mkdir -p tools/work/ppl161/t
export CHROMIUM=${CHROMIUM:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
(cd tools && node gen_pages.js >/dev/null) && python3 app/mkapp.py >/dev/null
L=/home/claude/wk/chromium.lock;O=tools/work/ppl161/t
for step in "$@"; do
 case $step in
  tghost) flock $L timeout 880 node tools/suites/tghost.js > $O/tghost.log 2>&1;;
  ts19) (cd tools/work && flock $L timeout 880 node ../suites/ts19.js) > $O/ts19.log 2>&1;;
  t31) (cd tools/work && flock $L timeout 880 node ../suites/t31.js) > $O/t31.log 2>&1;;
  trest16) flock $L timeout 880 node tools/suites/trest16.js > $O/trest16.log 2>&1;;
  temg16) flock $L timeout 880 node tools/suites/temg16.js > $O/temg16.log 2>&1;;
  tnpc16) flock $L timeout 880 node tools/suites/tnpc16.js > $O/tnpc16.log 2>&1;;
  t37) (cd tools/work && flock $L timeout 880 node ../suites/t37.js) > $O/t37.log 2>&1;;
  selftest) SELFTEST=1 python3 app/mkapp.py >/dev/null && flock $L timeout 880 node tools/hq2/selftest_run.js > $O/selftest.log 2>&1; python3 app/mkapp.py >/dev/null; (cd tools && node gen_pages.js >/dev/null);;
 esac
 echo "$step exit $? $(date +%T)"
done
echo BATCHDONE
