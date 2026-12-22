#!/bin/bash
# [1.6.1-BIG] 交叉審查修正後的測試（依序、各自拿鎖，輸出 tools/work/big161/t/fix_<步驟>.log）
#   用法：tools/big161/batch_fix.sh tfoot tfootbase tghost t31 thakone tmove selftest
cd "$(dirname "$0")/../.." && mkdir -p tools/work/big161/t
export CHROMIUM=${CHROMIUM:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
(cd tools && node gen_pages.js >/dev/null) && python3 app/mkapp.py >/dev/null
L="flock -w 3000 /home/claude/wk/chromium.lock";O=tools/work/big161/t;B=$PWD/tools/work/big161/base/index.html
for step in "$@"; do
 case $step in
  tfoot) $L timeout 880 node tools/big161/tfoot.js > $O/fix_tfoot.log 2>&1;;
  tfoottrain) ONLY=train $L timeout 880 node tools/big161/tfoot.js > $O/fix_tfoottrain.log 2>&1;;
  tfootbase) APP_HTML=$B ONLY=foot $L timeout 880 node tools/big161/tfoot.js > $O/fix_tfootbase.log 2>&1;;
  tghost) $L timeout 880 node tools/suites/tghost.js > $O/fix_tghost.log 2>&1;;
  t31) (cd tools/work && $L timeout 880 node ../suites/t31.js) > $O/fix_t31.log 2>&1;;
  thakone) $L timeout 880 node tools/suites/thakone.js > $O/fix_thakone.log 2>&1;;
  tmove) ONLY=train $L timeout 880 node tools/suites/tmove14.js > $O/fix_tmove.log 2>&1;;
  selftest) SELFTEST=1 python3 app/mkapp.py >/dev/null && $L timeout 880 node tools/hq2/selftest_run.js > $O/fix_selftest.log 2>&1; python3 app/mkapp.py >/dev/null; (cd tools && node gen_pages.js >/dev/null);;
 esac
 echo "$step exit $? $(date +%H:%M)"
done
echo BATCHDONE
