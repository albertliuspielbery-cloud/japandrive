#!/bin/bash
# [1.6.1-NCK] 依序跑（每段各自拿鎖、≤15 分鐘）：bash tools/nck161/batch.sh <段落…> → tools/work/nck161/t/<段落>.log
cd "$(dirname "$0")/../.."
export CHROMIUM=${CHROMIUM:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
BASE=/home/claude/wk/T161NCK_base/app/www/index.html;O=tools/work/nck161/t;mkdir -p $O
L(){ flock /home/claude/wk/chromium.lock timeout 880 "$@"; }
for k in "$@";do echo "== $k $(date +%T)";case $k in
 build) python3 tools/nck161/inject.py && python3 app/mkapp.py >/dev/null && (cd tools && node gen_pages.js >/dev/null) && echo built;;
 thumbs) L node tools/carimg/render.js >$O/$k.log 2>&1 && python3 tools/nck161/thumbs.py >>$O/$k.log 2>&1;;
 ck) L node tools/nck161/ckshots.js >$O/$k.log 2>&1;;
 pv) HQS=${HQS:-ultra,off} L node tools/nck161/preview.js ${PV:-keiht,keitr} >$O/$k.log 2>&1;;
 pick) L node tools/nck161/pickshot.js after >$O/$k.log 2>&1;;
 pickb) APP_HTML=$BASE L node tools/nck161/pickshot.js before >$O/$k.log 2>&1;;
 tnew) PART=${PART:-ui,save,drive,phys,model,ck,en} L node tools/suites/tnewcar161k.js >$O/$k.log 2>&1;;
 t31|t36) (cd tools/work && L node ../suites/$k.js) >$O/$k.log 2>&1;;
 tghost) L node tools/suites/tghost.js >$O/$k.log 2>&1;;
 trest16) ONLY=perf L node tools/suites/trest16.js >$O/$k.log 2>&1;;
 selftest) SELFTEST=1 python3 app/mkapp.py >/dev/null && L node tools/hq2/selftest_run.js >$O/$k.log 2>&1; python3 app/mkapp.py >/dev/null; (cd tools && node gen_pages.js >/dev/null);;
 ts19) (cd tools/work && KEYS=${KEYS:-okinawa,biei} L node ../suites/ts19.js test.html keiht keitr) >$O/$k.log 2>&1;;
 l10n) (cd tools && KEYS=${KEYS:-okinawa,biei,kyushu,free} TF=en_appT.html L node suites/tl10n_full.js "$PWD/work/nck161/l10n") >$O/$k.log 2>&1;;
 *) echo "unknown $k";;
esac;tail -3 $O/$k.log 2>/dev/null;done
