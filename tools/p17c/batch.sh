#!/bin/bash
# [1.7-FORK／NAV／EXIT] 依序跑（每段各自拿鎖）：bash tools/p17c/batch.sh <段落…> → tools/work/p17c/t/<段落>.log
#   build tfork tnav texit t31 t36 tghost ts19 tview trest16 selftest
cd "$(dirname "$0")/../.."
export CHROMIUM=${CHROMIUM:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
O=tools/work/p17c/t;mkdir -p $O
L(){ flock /home/claude/wk/chromium.lock timeout 880 "$@"; }
for k in "$@";do echo "== $k $(date +%T)";case $k in
 build) python3 tools/p17c/inject.py && python3 tools/p17c/syntax.py && python3 app/mkapp.py >/dev/null && (cd tools && node gen_pages.js >/dev/null) && echo built;;
 tfork) L node tools/suites/tfork17.js >$O/$k.log 2>&1;;
 tnav) L node tools/suites/tnav17.js >$O/$k.log 2>&1;;
 texit) L node tools/suites/texit17.js >$O/$k.log 2>&1;;
 t31|t36|tview) (cd tools/work && L node ../suites/$k.js) >$O/$k.log 2>&1;;
 tghost) L node tools/suites/tghost.js >$O/$k.log 2>&1;;
 tghost17) LV=icmiss17,jnav17 L node tools/suites/tghost.js >$O/$k.log 2>&1;;
 ts19) (cd tools/work && KEYS=${KEYS:-icmiss17,jnav17} L node ../suites/ts19.js test.html) >$O/$k.log 2>&1;;
 trest16) ONLY=perf L node tools/suites/trest16.js >$O/$k.log 2>&1;;
 selftest) L bash -c "SELFTEST=1 python3 app/mkapp.py >/dev/null && timeout 800 node tools/hq2/selftest_run.js; python3 app/mkapp.py >/dev/null; (cd tools && node gen_pages.js >/dev/null)" >$O/$k.log 2>&1;;   # 建自我檢查版、跑、改回正常版都在鎖裡（不然排隊中的其他測試會讀到自我檢查版）
 *) echo "unknown $k";;
esac;grep -E "FAIL|SUMMARY" $O/$k.log 2>/dev/null|tail -6;tail -2 $O/$k.log 2>/dev/null;done
