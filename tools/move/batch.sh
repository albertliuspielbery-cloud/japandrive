#!/bin/bash
# [1.4-MOVE] 依序：產生頁面、App 打包，再跑指定測試（每段各自拿鎖、≤15 分鐘），輸出到 tools/work/move/t/
cd "$(dirname "$0")/../.." && mkdir -p tools/work/move/t
export CHROMIUM=${CHROMIUM:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
(cd tools && node gen_pages.js >/dev/null) && python3 app/mkapp.py >/dev/null
L=/home/claude/wk/chromium.lock;O=tools/work/move/t
for step in "$@"; do
 case $step in
  tmove14) flock $L timeout 880 node tools/suites/tmove14.js > $O/tmove14.log 2>&1;;
  tghost) flock $L timeout 880 node tools/suites/tghost.js > $O/tghost.log 2>&1;;
  tghostR) LV=rules,kyoto,fuji,free,endless,karuizawa,sapporo,city flock $L timeout 880 node tools/suites/tghost.js > $O/tghostR.log 2>&1;;
  tkyoto) flock $L timeout 880 node tools/suites/tkyoto.js > $O/tkyoto.log 2>&1;;
  tfuji) flock $L timeout 880 node tools/suites/tfuji.js > $O/tfuji.log 2>&1;;
  t21) flock $L timeout 880 node tools/suites/t21.js > $O/t21.log 2>&1;;
  t31c) flock $L timeout 880 node tools/suites/t31.js coach > $O/t31c.log 2>&1;;
  t33) flock $L timeout 880 node tools/suites/t33.js > $O/t33.log 2>&1;;
  tview) flock $L timeout 880 node tools/suites/tview.js > $O/tview.log 2>&1;;
  selftest) SELFTEST=1 python3 app/mkapp.py >/dev/null && flock $L timeout 880 node tools/hq2/selftest_run.js > $O/selftest.log 2>&1; python3 app/mkapp.py >/dev/null;;
 esac
 echo "$step exit $?"
done
echo BATCHDONE
