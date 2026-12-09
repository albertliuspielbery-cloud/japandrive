#!/bin/bash
# [1.4.1-SIG] 依序跑（每段各自拿鎖、≤15 分鐘），輸出 tools/work/sig141/t/
#   perfmain / perfnew：tools/hq2/perf_all.js（FIX=1）標準＋高畫質，有號誌／ETC 的關卡；perfmain 用 MAIN_WWW（main 的打包）
#   t33 tkyoto tfuji tview selftest etc etcR：相關測試；etc／etcR＝etcprobe.js 左道／右道
cd "$(dirname "$0")/../.." && mkdir -p tools/work/sig141/t
export CHROMIUM=${CHROMIUM:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
(cd tools && node gen_pages.js >/dev/null) && python3 app/mkapp.py >/dev/null
L=/home/claude/wk/chromium.lock;O=tools/work/sig141/t;LV=${PLV:-city,citysnow,kyoto,okinawa,free}
for step in "$@"; do
 case $step in
  perfmain) for q in off on; do APP_HTML=${MAIN_WWW:-/home/claude/wk/sig141_main_www/index.html} FIX=1 flock $L timeout 880 node tools/hq2/perf_all.js sig_main_$q $q $LV > $O/perfmain_$q.log 2>&1; done;;
  perfnew) for q in off on; do FIX=1 flock $L timeout 880 node tools/hq2/perf_all.js sig_new_$q $q $LV > $O/perfnew_$q.log 2>&1; done;;
  t33) flock $L timeout 880 node tools/suites/t33.js summer jp drive > $O/t33.log 2>&1;;
  tkyoto) ONLY=build,drive,hq flock $L timeout 880 node tools/suites/tkyoto.js > $O/tkyoto.log 2>&1;;
  tfuji) ONLY=build,drive,hq flock $L timeout 880 node tools/suites/tfuji.js > $O/tfuji.log 2>&1;;
  tview) flock $L timeout 880 node tools/suites/tview.js > $O/tview.log 2>&1;;
  selftest) SELFTEST=1 python3 app/mkapp.py >/dev/null && flock $L timeout 880 node tools/hq2/selftest_run.js > $O/selftest.log 2>&1; python3 app/mkapp.py >/dev/null;;
  etc) flock $L timeout 880 node tools/sig141/etcprobe.js > $O/etc.log 2>&1;;
  etcR) LANE=-2.2 flock $L timeout 880 node tools/sig141/etcprobe.js okinawa,fuji > $O/etcR.log 2>&1;;
 esac
 echo "$step exit $?"
done
echo BATCHDONE
