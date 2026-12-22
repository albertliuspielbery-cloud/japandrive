#!/bin/bash
# [1.7-REGION] 依序跑（每段各自拿鎖、≤15 分鐘），輸出到 tools/work/region17/t/
# 用法：bash tools/region17/batch.sh rzh ren rbase rask rui rpack t31 t36 tview tui13 l10n1 … l10n5 selftest shots
cd "$(dirname "$0")/../.." && mkdir -p tools/work/region17/t
export CHROMIUM=${CHROMIUM:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
(cd tools && node gen_pages.js >/dev/null) && python3 app/mkapp.py >/dev/null
L=/home/claude/wk/chromium.lock;O=$PWD/tools/work/region17/t
KL=(start,abs,down,cross,under,over,bridge,white free,endless,pad,karuizawa,sapporo,judge,judge2 rules,citysnow,mtnsnow,okinawa,biei,gifu,kyushu hwy,city,park,rain,judge3 fuji,kyoto,nikko,nikko2,hakone)
for step in "$@"; do
 case $step in
  r*) PART=${step#r} flock $L timeout 880 node tools/suites/tregion17.js > $O/$step.log 2>&1;;
  t31|t36|tview|tui13) (cd tools/work && flock $L timeout 880 node ../suites/$step.js) > $O/$step.log 2>&1;;
  l10n[1-5]) i=${step#l10n};(cd tools/work && KEYS=${KL[$((i-1))]} TF=en_appT.html flock $L timeout 880 node ../suites/tl10n_full.js "$O/l10n_$i") > $O/$step.log 2>&1;;
  shots) FLAGS=${FLAGS:-/home/claude/wk/T17D-flags/orig.json} flock $L timeout 880 node tools/region17/shots.js > $O/shots.log 2>&1;;
  selftest) SELFTEST=1 python3 app/mkapp.py >/dev/null && flock $L timeout 880 node tools/hq2/selftest_run.js > $O/selftest.log 2>&1; python3 app/mkapp.py >/dev/null; (cd tools && node gen_pages.js >/dev/null);;
 esac
 echo "$step exit $? $(grep -c ^FAIL $O/$step.log) FAIL $(grep SUMMARY $O/$step.log | tail -1 | cut -c1-300)"
done
echo BATCHDONE
