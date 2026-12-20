#!/bin/bash
# [1.6.1-CRASH] 依序跑（每段各自拿鎖、≤15 分鐘），輸出到 tools/work/crash161/t/：
#   batch.sh build probe shotsB shotsA tcrash161 tghost ts19 t31 temg16 tnpc16 tsnowgap trest16 selftest
#   build＝產生測試頁＋App 打包；shotsB＝改前截圖（work/c161base/index.html＝main 的 App 打包）
cd "$(dirname "$0")/../.." && mkdir -p tools/work/crash161/t
export CHROMIUM=${CHROMIUM:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
L="flock /home/claude/wk/chromium.lock";O=tools/work/crash161/t
for step in "$@"; do
 case $step in
  build) python3 tools/crash161/inject.py >/dev/null && (cd tools && node gen_pages.js >/dev/null) && python3 app/mkapp.py >/dev/null;;
  probe) $L timeout 880 node tools/crash161/probe.js > $O/probe.log 2>&1;;
  shotsB) APP_HTML=$PWD/tools/work/c161base/index.html $L timeout 880 node tools/crash161/shots.js before ${HQ:-on} > $O/shotsB.log 2>&1;;
  shotsA) $L timeout 880 node tools/crash161/shots.js after ${HQ:-on} > $O/shotsA.log 2>&1;;
  tcrash161) $L timeout 880 env JSON=$PWD/$O/tcrash161${PART:+_$PART}.json node tools/suites/tcrash161.js > $O/tcrash161.log 2>&1;;
  tghost) $L timeout 880 node tools/suites/tghost.js > $O/tghost.log 2>&1;;
  ts19) $L timeout 880 node tools/suites/ts19.js > $O/ts19.log 2>&1;;
  t31) (cd tools/work && $L timeout 880 node ../suites/t31.js) > $O/t31.log 2>&1;;
  temg16) $L timeout 880 node tools/suites/temg16.js > $O/temg16${ONLY:+_$ONLY}.log 2>&1;;
  tnpc16) for g in endless,endless_s,karuizawa,sapporo,biei gifu,fuji,kyoto,okinawa,kyushu nikko,city,hwy,rain citysnow,rules,cross,park; do $L timeout 880 env LV=$g SEC=60 node tools/suites/tnpc16.js > $O/tnpc16_${g%%,*}.log 2>&1; done;;
  tsnowgap) for q in off on; do HQS=$q $L timeout 880 node tools/suites/tsnowgap.js > $O/tsnowgap_$q.log 2>&1; done;;
  trest16) for p in summer:off summer:on rest:off perf:off perf:on; do ONLY=${p%%:*} HQS=${p##*:} $L timeout 880 node tools/suites/trest16.js > $O/trest16_${p/:/_}.log 2>&1; done;;
  selftest) SELFTEST=1 python3 app/mkapp.py >/dev/null && $L timeout 880 node tools/hq2/selftest_run.js > $O/selftest.log 2>&1; python3 app/mkapp.py >/dev/null; (cd tools && node gen_pages.js >/dev/null);;
 esac
 echo "$step exit $? $(date +%T)" >> $O/progress.log
done
