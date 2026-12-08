#!/bin/bash
# [1.4-LOOKB] 依序跑相關測試（每段各自拿鎖），輸出 tools/work/look/t/
cd "$(dirname "$0")/../.." && mkdir -p tools/work/look/t
export CHROMIUM=${CHROMIUM:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
L=/home/claude/wk/chromium.lock;O=tools/work/look/t
for step in "$@"; do
 case $step in
  build) (cd tools && node gen_pages.js >/dev/null) && python3 app/mkapp.py >/dev/null;;
  tghost1) LV=biei,sapporo,karuizawa,free,endless,rules,citysnow,mtnsnow flock $L timeout 590 node tools/suites/tghost.js > $O/tghost1.log 2>&1;;
  tghost2) LV=okinawa,gifu,kyushu,hwy,city,park,rain,fuji,kyoto,bridge flock $L timeout 590 node tools/suites/tghost.js > $O/tghost2.log 2>&1;;
  tstreet) flock $L timeout 590 node tools/suites/tstreet.js > $O/tstreet.log 2>&1;;
  tview) flock $L timeout 590 node tools/suites/tview.js > $O/tview.log 2>&1;;
  t31) flock $L timeout 590 node tools/suites/t31.js > $O/t31.log 2>&1;;
  selftest) SELFTEST=1 python3 app/mkapp.py >/dev/null && flock $L timeout 590 node tools/hq2/selftest_run.js > $O/selftest.log 2>&1; python3 app/mkapp.py >/dev/null;;
 esac
 echo "$step exit $?"
done
