#!/bin/bash
# [1.5-SNOWGAP] 依序跑相關測試與量測（每段各自拿鎖、≤15 分鐘），輸出 tools/work/snowgap/t/<步驟>.log
#   改前＝tools/work/base/index.html（main 的 App 打包，自己放；mkapp 會清掉 app/www 所以不放那裡）
#   用法：tools/snowgap/batch.sh perfbase perfnew comp sgpbase sgpnew cost tsnowgap tghost tview tsmoke13 tstuck13 t31 selftest
cd "$(dirname "$0")/../.." && mkdir -p tools/work/snowgap/t
export CHROMIUM=${CHROMIUM:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
(cd tools && node gen_pages.js >/dev/null) && python3 app/mkapp.py >/dev/null
L=/home/claude/wk/chromium.lock;O=tools/work/snowgap/t;B=$PWD/tools/work/base/index.html;LV=${PLV:-free,karuizawa,sapporo,citysnow,biei,gifu,endless}
for step in "$@"; do
 case $step in
  perfbase) for q in off on; do APP_HTML=$B FIX=1 flock $L timeout 880 node tools/hq2/perf_all.js sng_base_$q $q $LV > $O/perfbase_$q.log 2>&1; done;;
  perfnew) for q in off on; do FIX=1 flock $L timeout 880 node tools/hq2/perf_all.js sng_new_$q $q $LV > $O/perfnew_$q.log 2>&1; done;;
  comp) HQS=off,on LV=${CLV:-sapporo,karuizawa,biei} flock $L timeout 880 node tools/fix141/compprobe.js > $O/comp.log 2>&1;;
  sgpbase) APP_HTML=$B flock $L timeout 880 node tools/snowgap/sgpcmp.js $PWD/$O/sgp_base.json > $O/sgpbase.log 2>&1;;
  sgpnew) flock $L timeout 880 node tools/snowgap/sgpcmp.js $PWD/$O/sgp_new.json > $O/sgpnew.log 2>&1; node tools/snowgap/sgpcmp.js --cmp $O/sgp_base.json $O/sgp_new.json > $O/sgpcmp.log 2>&1;;
  cost) for q in off on; do flock $L timeout 880 node tools/snowgap/cost.js $q > $O/cost_$q.log 2>&1; APP_HTML=$B flock $L timeout 880 node tools/snowgap/cost.js $q > $O/costbase_$q.log 2>&1; done;;
  tsnowgap) for q in off on; do HQS=$q JSON=tools/work/snowgap/tsg_$q.json flock $L timeout 880 node tools/suites/tsnowgap.js > $O/tsnowgap_$q.log 2>&1; done;;
  tghost) flock $L timeout 880 node tools/suites/tghost.js > $O/tghost.log 2>&1;;
  tview) flock $L timeout 880 node tools/suites/tview.js > $O/tview.log 2>&1;;
  tsmoke13) flock $L timeout 880 node tools/suites/tsmoke13.js > $O/tsmoke13.log 2>&1;;
  tstuck13) flock $L timeout 880 node tools/suites/tstuck13.js > $O/tstuck13.log 2>&1;;
  t31) flock $L timeout 880 node tools/suites/t31.js > $O/t31.log 2>&1;;
  selftest) SELFTEST=1 python3 app/mkapp.py >/dev/null && flock $L timeout 880 node tools/hq2/selftest_run.js > $O/selftest.log 2>&1; python3 app/mkapp.py >/dev/null;;
 esac
 echo "$step exit $?"
done
echo BATCHDONE
