#!/bin/bash
# [1.6.1-MIR] 依序跑相關測試（每段各自拿鎖、≤15 分鐘），輸出 tools/work/mir161/t/<步驟>.log
#   用法：tools/mir161/batch.sh tmir161 trest16 tghost tview t31 selftest（trest16 只跑 perf:off、perf:on）
cd "$(dirname "$0")/../.." && mkdir -p tools/work/mir161/t
export CHROMIUM=${CHROMIUM:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
(cd tools && node gen_pages.js >/dev/null) && python3 app/mkapp.py >/dev/null
L="flock -w 3000 /home/claude/wk/chromium.lock";O=tools/work/mir161/t;B=$PWD/tools/work/base16/index.html
for step in "$@"; do
 case $step in
  trest16) for p in perf:off perf:on; do ONLY=${p%%:*} HQS=${p##*:} $L timeout 880 node tools/suites/trest16.js > $O/trest16_${p/:/_}.log 2>&1; done;;
  tmir161) $L timeout 880 node tools/suites/tmir161.js > $O/tmir161.log 2>&1;;
  tghost) $L timeout 880 node tools/suites/tghost.js > $O/tghost.log 2>&1;;
  tview) $L timeout 880 node tools/suites/tview.js > $O/tview.log 2>&1;;
  t31) $L timeout 880 node tools/suites/t31.js > $O/t31.log 2>&1;;
  tperf15) $L timeout 880 node tools/suites/tperf15.js > $O/tperf15.log 2>&1;;
  selftest) SELFTEST=1 python3 app/mkapp.py >/dev/null && $L timeout 880 node tools/hq2/selftest_run.js > $O/selftest.log 2>&1; python3 app/mkapp.py >/dev/null; (cd tools && node gen_pages.js >/dev/null);;
 esac
 echo "$step exit $? $(date +%H:%M) $(grep -hE 'SUMMARY|passed' $O/$step*.log 2>/dev/null | tail -1 | cut -c1-120) fails=$(cat $O/$step*.log 2>/dev/null | grep -c FAIL)"
done
echo BATCHDONE
