#!/bin/bash
# [1.6.1-NCB] 依序跑相關測試與截圖（每段各自拿鎖、≤15 分鐘），輸出 tools/work/ncb161/t/<步驟>.log
#   用法：tools/ncb161/batch.sh tnew t31 t36 tghost ts19 l10n trest selftest render cabin pick thumbs tcars15
cd "$(dirname "$0")/../.." && mkdir -p tools/work/ncb161/t
export CHROMIUM=${CHROMIUM:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
(cd tools && node gen_pages.js >/dev/null) && python3 app/mkapp.py >/dev/null
L=/home/claude/wk/chromium.lock;O=tools/work/ncb161/t
for step in "$@"; do
 case $step in
  tnew) flock $L timeout 880 node tools/suites/tnewcar161b.js > $O/tnew.log 2>&1;;
  tnewui) PART=ui flock $L timeout 880 node tools/suites/tnewcar161b.js > $O/tnewui.log 2>&1;;
  t31) flock $L timeout 880 node tools/suites/t31.js > $O/t31.log 2>&1;;
  t36snd) ONLY=snd flock $L timeout 880 node tools/suites/t36.js > $O/t36snd.log 2>&1;;
  t36) flock $L timeout 880 node tools/suites/t36.js > $O/t36.log 2>&1;;
  tghost) flock $L timeout 880 node tools/suites/tghost.js > $O/tghost.log 2>&1;;
  ts19) (cd tools/work && KEYS=biei flock $L timeout 880 node ../suites/ts19.js test.html suv16 cpe16) > $O/ts19.log 2>&1;;
  l10n) flock $L timeout 880 env TF=en_appT.html KEYS=${KEYS:-abs,biei,okinawa} node tools/suites/tl10n_full.js "$PWD/tools/work/ncb161/l10n_full" > $O/l10n.log 2>&1;;
  trest) ONLY=perf flock $L timeout 880 node tools/suites/trest16.js > $O/trest.log 2>&1;;
  tcars15) PART=ui flock $L timeout 880 node tools/suites/tcars15.js > $O/tcars15.log 2>&1;;
  selftest) SELFTEST=1 python3 app/mkapp.py >/dev/null && flock $L timeout 880 node tools/hq2/selftest_run.js > $O/selftest.log 2>&1; python3 app/mkapp.py >/dev/null; (cd tools && node gen_pages.js >/dev/null);;
  render) flock $L timeout 880 node tools/ncb161/render.js > $O/render.log 2>&1;;
  cabin) flock $L timeout 880 env HQS=ultra,off node tools/ncb161/shots.js cabin > $O/cabin.log 2>&1;;
  pick) flock $L timeout 400 node tools/ncb161/shots.js pick after > $O/pick.log 2>&1;;
  thumbs) flock $L timeout 880 node tools/carimg/render.js > $O/thumbs.log 2>&1 && python3 tools/ncb161/thumbs.py >> $O/thumbs.log && python3 tools/ncb161/inject.py >> $O/thumbs.log && (cd tools && node gen_pages.js >/dev/null) && python3 app/mkapp.py >/dev/null;;
 esac
 echo "$step exit $?"
done
echo BATCHDONE
