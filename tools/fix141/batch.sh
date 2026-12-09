#!/bin/bash
# [1.4.1-FIX] 依序跑相關測試（每段各自拿鎖、≤15 分鐘），輸出 tools/work/fix141/t/<步驟>.log
#   BASE_WWW＝改前的打包（tshadowbase 用）。用法：tools/fix141/batch.sh tghost hcrash htun tfuji ts19 t33 tshadow13 tstreet tturn13 tview t2 t21 comp selftest
cd "$(dirname "$0")/../.." && mkdir -p tools/work/fix141/t
export CHROMIUM=${CHROMIUM:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
(cd tools && node gen_pages.js >/dev/null) && python3 app/mkapp.py >/dev/null
L=/home/claude/wk/chromium.lock;O=tools/work/fix141/t
for step in "$@"; do
 case $step in
  tghost) flock $L timeout 880 node tools/suites/tghost.js > $O/tghost.log 2>&1;;
  tghostA) LV=biei,sapporo,karuizawa,okinawa,hwy,fuji,gifu,free,endless flock $L timeout 880 node tools/suites/tghost.js > $O/tghostA.log 2>&1;;
  hcrash) PART=crash flock $L timeout 880 node tools/suites/thitch13.js > $O/hcrash.log 2>&1;;
  htun) PART=tun flock $L timeout 880 node tools/suites/thitch13.js > $O/htun.log 2>&1;;
  tfuji) ONLY=build,drive,hq flock $L timeout 880 node tools/suites/tfuji.js > $O/tfuji.log 2>&1;;
  ts19) flock $L timeout 880 node tools/suites/ts19.js > $O/ts19.log 2>&1;;
  t33) flock $L timeout 880 node tools/suites/t33.js > $O/t33.log 2>&1;;
  tshadowbase) APP_HTML=${BASE_WWW:-/home/claude/wk/T141G_base/index.html} BASE=1 flock $L timeout 880 node tools/suites/tshadow13.js > $O/tshadowbase.log 2>&1;;
  tshadow13) flock $L timeout 880 node tools/suites/tshadow13.js > $O/tshadow13.log 2>&1;;
  tstreet) flock $L timeout 880 node tools/suites/tstreet.js > $O/tstreet.log 2>&1;;
  tturn13) flock $L timeout 880 node tools/suites/tturn13.js > $O/tturn13.log 2>&1;;
  tview) flock $L timeout 880 node tools/suites/tview.js > $O/tview.log 2>&1;;
  t2) flock $L timeout 880 node tools/suites/t2.js > $O/t2.log 2>&1;;
  t21) flock $L timeout 880 node tools/suites/t21.js > $O/t21.log 2>&1;;
  comp) HQS=on,ultra LV=${CLV:-hwy} flock $L timeout 880 node tools/fix141/compprobe.js > $O/comp.log 2>&1;;
  selftest) SELFTEST=1 python3 app/mkapp.py >/dev/null && flock $L timeout 880 node tools/hq2/selftest_run.js > $O/selftest.log 2>&1; python3 app/mkapp.py >/dev/null;;
 esac
 echo "$step exit $?"
done
echo BATCHDONE
