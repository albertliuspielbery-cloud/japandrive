#!/bin/bash
# [1.6.1-SEL] 依序：產生頁面、App 打包，再跑指定測試（每段各自拿鎖、≤15 分鐘），輸出到 tools/work/sel161/t/
# 用法：bash tools/sel161/tbatch.sh tsel161 t31 t36 t36en tview tui13 tui13en l10n1 … l10n5 tghost tcars15 tclose selftest
cd "$(dirname "$0")/../.." && mkdir -p tools/work/sel161/t
export CHROMIUM=${CHROMIUM:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
(cd tools && node gen_pages.js >/dev/null) && python3 app/mkapp.py >/dev/null
L=/home/claude/wk/chromium.lock;O=$PWD/tools/work/sel161/t
KL=(start,abs,down,cross,under,over,bridge,white free,endless,pad,karuizawa,sapporo,judge,judge2 rules,citysnow,mtnsnow,okinawa,biei,gifu,kyushu hwy,city,park,rain,judge3 fuji,kyoto,nikko,nikko2,hakone)
for step in "$@"; do
 case $step in
  tsel161) flock $L timeout 880 node tools/suites/tsel161.js > $O/tsel161.log 2>&1;;
  t31) (cd tools/work && flock $L timeout 880 node ../suites/t31.js) > $O/t31.log 2>&1;;
  t36) (cd tools/work && flock $L timeout 880 node ../suites/t36.js) > $O/t36.log 2>&1;;
  t36en) (cd tools/work && TF=en_test.html flock $L timeout 880 node ../suites/t36.js) > $O/t36en.log 2>&1;;
  tview) (cd tools/work && flock $L timeout 880 node ../suites/tview.js) > $O/tview.log 2>&1;;
  tui13) (cd tools/work && flock $L timeout 880 node ../suites/tui13.js) > $O/tui13.log 2>&1;;
  tui13en) (cd tools/work && TF=en_test.html flock $L timeout 880 node ../suites/tui13.js) > $O/tui13en.log 2>&1;;
  l10n[1-5]) i=${step#l10n};(cd tools/work && KEYS=${KL[$((i-1))]} TF=en_appT.html flock $L timeout 880 node ../suites/tl10n_full.js "$O/l10n_$i") > $O/tl10n_$i.log 2>&1;;
  tghost) flock $L timeout 880 node tools/suites/tghost.js > $O/tghost.log 2>&1;;
  tcars15) PART=ui,lock HQS=off flock $L timeout 880 node tools/suites/tcars15.js > $O/tcars15.log 2>&1;;
  tclose) (cd tools/work && flock $L timeout 880 node ../suites/tclose.js) > $O/tclose.log 2>&1;;
  selftest) SELFTEST=1 python3 app/mkapp.py >/dev/null && flock $L timeout 880 node tools/hq2/selftest_run.js > $O/selftest.log 2>&1; python3 app/mkapp.py >/dev/null; (cd tools && node gen_pages.js >/dev/null);;
 esac
 echo "$step exit $?"
done
echo BATCHDONE
