#!/bin/bash
# [1.4.1-RSIDE] 依序跑相關測試（每段各自拿鎖、≤15 分鐘），輸出 tools/work/rside/t/<步驟>.log
#   用法：tools/rside/batch.sh build tghost1 tghost2 tghost3 tview selftest tfuji tkyoto tturn13 tstreet tshadow13 ts19 thitch13
#   （build＝重新產生測試頁和 App 打包；tghost 分三段，每段 ≤10 分鐘）
cd "$(dirname "$0")/../.." && mkdir -p tools/work/rside/t
export CHROMIUM=${CHROMIUM:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
L=/home/claude/wk/chromium.lock;O=tools/work/rside/t
G1=start,abs,down,cross,under,over,bridge,white,free,endless
G2=karuizawa,sapporo,judge,judge2,rules,citysnow,mtnsnow,okinawa,biei,gifu
G3=kyushu,hwy,city,park,rain,judge3,fuji,kyoto,pad
for step in "$@"; do
 case $step in
  build) (cd tools && node gen_pages.js >/dev/null) && python3 app/mkapp.py >/dev/null;;
  tghost1) LV=$G1 flock $L timeout 880 node tools/suites/tghost.js > $O/tghost1.log 2>&1;;
  tghost2) LV=$G2 flock $L timeout 880 node tools/suites/tghost.js > $O/tghost2.log 2>&1;;
  tghost3) LV=$G3 flock $L timeout 880 node tools/suites/tghost.js > $O/tghost3.log 2>&1;;
  tview) flock $L timeout 880 node tools/suites/tview.js > $O/tview.log 2>&1;;
  selftest) SELFTEST=1 python3 app/mkapp.py >/dev/null && flock $L timeout 880 node tools/hq2/selftest_run.js > $O/selftest.log 2>&1; python3 app/mkapp.py >/dev/null;;
  tfuji) ONLY=build,drive,hq flock $L timeout 880 node tools/suites/tfuji.js > $O/tfuji.log 2>&1;;
  tkyoto) ONLY=build,drive,hq,npc flock $L timeout 880 node tools/suites/tkyoto.js > $O/tkyoto.log 2>&1;;
  tturn13) flock $L timeout 880 node tools/suites/tturn13.js > $O/tturn13.log 2>&1;;
  tstreet) flock $L timeout 880 node tools/suites/tstreet.js > $O/tstreet.log 2>&1;;
  tshadow13) flock $L timeout 880 node tools/suites/tshadow13.js > $O/tshadow13.log 2>&1;;
  ts19) flock $L timeout 880 node tools/suites/ts19.js > $O/ts19.log 2>&1;;
  thitch13) flock $L timeout 880 node tools/suites/thitch13.js > $O/thitch13.log 2>&1;;
 esac
 echo "$step exit $? $(grep -c FAIL $O/$step.log 2>/dev/null) FAIL; $(grep SUMMARY $O/$step.log 2>/dev/null | tail -1)"
done
echo BATCHDONE
