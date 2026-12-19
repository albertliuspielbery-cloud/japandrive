#!/bin/bash
# [1.6.1-BIG] 依序跑相關測試（每段各自拿鎖、≤15 分鐘），輸出 tools/work/big161/t/<步驟>.log
#   改前＝tools/work/big161/base/index.html（main f0f6e95 的 App 打包）
#   用法：tools/big161/batch.sh tghost ts19 t31 t36 tnpc16 temg16 tsnowgap trest16 perfb perfa selftest
cd "$(dirname "$0")/../.." && mkdir -p tools/work/big161/t
export CHROMIUM=${CHROMIUM:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
(cd tools && node gen_pages.js >/dev/null) && python3 app/mkapp.py >/dev/null
L="flock -w 3000 /home/claude/wk/chromium.lock";O=tools/work/big161/t;B=$PWD/tools/work/big161/base/index.html
for step in "$@"; do
 case $step in
  tghost) $L timeout 880 node tools/suites/tghost.js > $O/tghost.log 2>&1;;
  ts19) $L timeout 880 node tools/suites/ts19.js > $O/ts19.log 2>&1;;
  t31) (cd tools/work && $L timeout 880 node ../suites/t31.js) > $O/t31.log 2>&1;;
  t36) (cd tools/work && $L timeout 880 node ../suites/t36.js) > $O/t36.log 2>&1;;
  tnpc16) for g in endless,endless_s,karuizawa,sapporo,biei gifu,fuji,kyoto,okinawa,kyushu nikko,city,hwy,rain citysnow,rules,cross,park; do $L timeout 880 env LV=$g SEC=60 node tools/suites/tnpc16.js > $O/tnpc16_${g%%,*}.log 2>&1; done;;
  temg16) $L timeout 880 node tools/suites/temg16.js > $O/temg16.log 2>&1;;
  tsnowgap) for q in off on; do HQS=$q $L timeout 880 node tools/suites/tsnowgap.js > $O/tsnowgap_$q.log 2>&1; done;;
  trest16) for p in summer:off summer:on rest:off perf:off perf:on; do ONLY=${p%%:*} HQS=${p##*:} $L timeout 880 node tools/suites/trest16.js > $O/trest16_${p/:/_}.log 2>&1; done;;
  perfb) for q in off on; do APP_HTML=$B $L timeout 880 node tools/big161/perfveh.js before $q > $O/perfb_$q.log 2>&1; done;;
  perfa) for q in off on; do $L timeout 880 node tools/big161/perfveh.js after $q > $O/perfa_$q.log 2>&1; done;;
  selftest) SELFTEST=1 python3 app/mkapp.py >/dev/null && $L timeout 880 node tools/hq2/selftest_run.js > $O/selftest.log 2>&1; python3 app/mkapp.py >/dev/null; (cd tools && node gen_pages.js >/dev/null);;
 esac
 echo "$step exit $? $(date +%H:%M)"
done
echo BATCHDONE
