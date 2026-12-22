#!/bin/bash
# [1.7-SCH]／[1.7-KYT] 依序跑（每段各自拿鎖、≤15 分鐘）：bash tools/sch17/batch.sh <段落…> → tools/work/sch17/t/<段落>.log
# 段落：build tschool tkyt t31 t36 tghost ts19 tview trest16 perf selftest
cd "$(dirname "$0")/../.."
export CHROMIUM=${CHROMIUM:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
O=tools/work/sch17/t;mkdir -p $O
L(){ flock /home/claude/wk/chromium.lock timeout 880 "$@"; }
for k in "$@";do echo "== $k $(date +%T)";case $k in
 build) python3 tools/sch17/inject.py && python3 app/mkapp.py >/dev/null && (cd tools && node gen_pages.js >/dev/null) && echo built;;
 tschool) ONLY=${ONLY:-build,play,demo,bad,frz,ghost,en} L node tools/suites/tschool17.js >$O/$k.log 2>&1;;
 tkyt) L node tools/suites/tkyt17.js >$O/$k.log 2>&1;;
 perf) ONLY=perf HQS=${HQS:-off,on} L node tools/suites/tschool17.js >$O/$k.log 2>&1;;
 t31|t36|tview) (cd tools/work && L node ../suites/$k.js) >$O/$k.log 2>&1;;
 tghost) L node tools/suites/tghost.js >$O/$k.log 2>&1;;
 trest16) ONLY=perf L node tools/suites/trest16.js >$O/$k.log 2>&1;;
 ts19) (cd tools/work && KEYS=${KEYS:-school17,okinawa,biei} L node ../suites/ts19.js test.html) >$O/$k.log 2>&1;;
 selftest) flock /home/claude/wk/chromium.lock bash -c "SELFTEST=1 python3 app/mkapp.py >/dev/null && timeout 800 node tools/hq2/selftest_run.js >$O/selftest.log 2>&1; python3 app/mkapp.py >/dev/null"; (cd tools && node gen_pages.js >/dev/null);;
 *) echo "unknown $k";;
esac;grep -E "FAIL|SUMMARY" $O/$k.log 2>/dev/null | tail -12;done
