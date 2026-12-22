#!/bin/bash
# [1.7-RENT] 依序跑、各自拿鎖，輸出 tools/work/rent17/t/；用法：bash tools/rent17/batch.sh trent shots tsvc16 tview t31 t36 tghost selftest
cd "$(dirname "$0")/../.." || exit 1
O=tools/work/rent17/t;mkdir -p $O;L="flock ${LOCK:-/home/claude/wk/chromium.lock}"
export CHROMIUM=${CHROMIUM:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
for k in "$@";do case $k in
 build) python3 tools/rent17/inject.py;python3 app/mkapp.py >/dev/null;(cd tools && node gen_pages.js >/dev/null);;
 trent) $L timeout 880 node tools/suites/trent17.js >$O/trent.log 2>&1;;
 trent_*) ONLY=${k#trent_} $L timeout 880 node tools/suites/trent17.js >$O/$k.log 2>&1;;
 shots) $L timeout 880 node tools/rent17/shots.js "$PWD/tools/work/rent17/shots" >$O/shots.log 2>&1;;
 desk) DESK=1 $L timeout 400 node tools/rent17/shots.js "$PWD/tools/work/rent17/shots" >$O/desk.log 2>&1;;
 en) ONE=1 TF=en_test.html $L timeout 880 node tools/rent17/shots.js "$PWD/tools/work/rent17/shots_en" >$O/en.log 2>&1;;
 land) VW=844 VH=390 $L timeout 400 node tools/rent17/probe.js "$PWD/tools/work/rent17/land" brief,desk,walk >$O/land.log 2>&1;;
 se) VW=375 VH=667 $L timeout 400 node tools/rent17/probe.js "$PWD/tools/work/rent17/se" brief,desk,walk >$O/se.log 2>&1;;
 cars) $L timeout 880 node tools/rent17/cars.js "$PWD/tools/work/rent17/cars" >$O/cars.log 2>&1;;
 tghost_*) LV=${k#tghost_} $L timeout 880 node tools/suites/tghost.js >$O/$k.log 2>&1;;
 selftest) SELFTEST=1 python3 app/mkapp.py >/dev/null && $L timeout 880 node tools/hq2/selftest_run.js >$O/selftest.log 2>&1;python3 app/mkapp.py >/dev/null;(cd tools && node gen_pages.js >/dev/null);;
 *) $L timeout 880 node tools/suites/$k.js >$O/$k.log 2>&1;;
esac;echo "$k done $(date +%H:%M)" >>$O/status.txt;done
