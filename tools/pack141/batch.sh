#!/bin/bash
# [1.4.1-PACK] 依序：產生頁面、App 打包，再跑指定測試（每段各自拿鎖、≤15 分鐘），輸出到 tools/work/pack141/t/
# 用法：bash tools/pack141/batch.sh shots tpack141 t27 tiap tview l10n1 l10n2 l10n3 l10n4 selftest
cd "$(dirname "$0")/../.." && mkdir -p tools/work/pack141/t
export CHROMIUM=${CHROMIUM:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
(cd tools && node gen_pages.js >/dev/null) && python3 app/mkapp.py >/dev/null
L=/home/claude/wk/chromium.lock;O=$PWD/tools/work/pack141/t
KL=(start,abs,down,cross,under,over,bridge white,free,endless,pad,karuizawa,sapporo,judge judge2,rules,citysnow,mtnsnow,okinawa,biei,gifu kyushu,hwy,city,park,rain,judge3,fuji,kyoto)
for step in "$@"; do
 case $step in
  tpack141) flock $L timeout 880 node tools/suites/tpack141.js > $O/tpack141.log 2>&1;;
  shots) flock $L timeout 880 bash -c 'cd tools && node pack141/shots.js all zh && node pack141/shots.js all en' > $O/shots.log 2>&1;;
  t27) flock $L timeout 880 node tools/suites/t27.js > $O/t27.log 2>&1;;
  tiap) flock $L timeout 880 node tools/suites/tiap.js > $O/tiap.log 2>&1;;
  tview) flock $L timeout 880 node tools/suites/tview.js > $O/tview.log 2>&1;;
  l10n[1-4]) i=${step#l10n};(cd tools/work && KEYS=${KL[$((i-1))]} TF=en_appT.html flock $L timeout 880 node ../suites/tl10n_full.js "$O/l10n_$i" > $O/tl10n_$i.log 2>&1);;
  selftest) SELFTEST=1 python3 app/mkapp.py >/dev/null && flock $L timeout 880 node tools/hq2/selftest_run.js > $O/selftest.log 2>&1; python3 app/mkapp.py >/dev/null;;
 esac
 echo "$step exit $?"
done
echo BATCHDONE
