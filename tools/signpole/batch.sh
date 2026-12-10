#!/bin/bash
# [1.4.1-SIGNPOLE] 依序跑相關測試（每段各自拿鎖、≤15 分鐘），輸出 tools/work/signpole/t/<步驟>.log
#   BASE_WWW＝改前的打包（perfbase 用，要放在 app/www/ 底下才讀得到 vendor；沒給就用 work/signpole/before_app.html 複製進 app/www，mkapp 會清掉 app/www）。
#   用法：tools/signpole/batch.sh perfbase perfnew tfuji tkyoto tghost comp tview selftest
cd "$(dirname "$0")/../.." && mkdir -p tools/work/signpole/t
export CHROMIUM=${CHROMIUM:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
(cd tools && node gen_pages.js >/dev/null) && python3 app/mkapp.py >/dev/null
L=/home/claude/wk/chromium.lock;O=tools/work/signpole/t
for step in "$@"; do
 case $step in
  perfbase) [ -z "$BASE_WWW" ] && cp tools/work/signpole/before_app.html app/www/before_signpole.html; for q in off on; do APP_HTML=${BASE_WWW:-$PWD/app/www/before_signpole.html} FIX=1 flock $L timeout 880 node tools/hq2/perf_all.js sgp_base_$q $q fuji,sapporo > $O/perfbase_$q.log 2>&1; done;;
  perfnew) for q in off on; do FIX=1 flock $L timeout 880 node tools/hq2/perf_all.js sgp_new_$q $q fuji,sapporo > $O/perfnew_$q.log 2>&1; done;;
  tfuji) ONLY=build,drive,hq flock $L timeout 880 node tools/suites/tfuji.js > $O/tfuji.log 2>&1;;
  tkyoto) ONLY=build,drive,hq,npc,sign flock $L timeout 880 node tools/suites/tkyoto.js > $O/tkyoto.log 2>&1;;
  tghost) flock $L timeout 880 node tools/suites/tghost.js > $O/tghost.log 2>&1;;
  comp) HQS=on,ultra LV=${CLV:-sapporo,fuji,kyoto} flock $L timeout 880 node tools/fix141/compprobe.js > $O/comp.log 2>&1;;
  tview) flock $L timeout 880 node tools/suites/tview.js > $O/tview.log 2>&1;;
  selftest) SELFTEST=1 python3 app/mkapp.py >/dev/null && flock $L timeout 880 node tools/hq2/selftest_run.js > $O/selftest.log 2>&1; python3 app/mkapp.py >/dev/null;;
 esac
 echo "$step exit $?"
done
echo BATCHDONE
