#!/bin/bash
# [1.6.1-HKV] 依序跑（每段各自拿鎖）：bash tools/hkv/batch.sh <步驟…>；輸出 tools/work/hkv/t/<步驟>.log
cd "$(dirname "$0")/../.."
export CHROMIUM=${CHROMIUM:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
BASE=$PWD/tools/work/hkv_base/www/index.html;O=tools/work/hkv/t;mkdir -p $O
L(){ flock /home/claude/wk/chromium.lock timeout 880 "$@"; }
for k in "$@";do echo "== $k $(date +%T)";case $k in
 shots) L node tools/hkv/shots.js v on 390x844 c0,c1,c2,c3,k1,k2,top,side >$O/$k.log 2>&1;;
 shotsq) L node tools/hkv/shots.js v off 390x844 c1,k1 >$O/$k.log 2>&1; L node tools/hkv/shots.js v ultra 390x844 c1 >>$O/$k.log 2>&1;;
 shotsb) APP_HTML=$BASE L node tools/hkv/shots.js pre off 390x844 c1,k1 >$O/$k.log 2>&1;;
 perfb) APP_HTML=$BASE L node tools/hkv/perf.js pre off >$O/$k.log 2>&1; APP_HTML=$BASE L node tools/hkv/perf.js pre on >>$O/$k.log 2>&1;;
 perf) L node tools/hkv/perf.js v off >$O/$k.log 2>&1; L node tools/hkv/perf.js v on >>$O/$k.log 2>&1;;
 thakone) for g in build,drive,eval bad,nav,hq en,terr,train,rest,hkv;do ONLY=$g L node tools/suites/thakone.js >$O/thakone_${g%%,*}.log 2>&1;done;tail -q -n1 $O/thakone_*.log>$O/$k.log;;
 trest16) for p in summer:off summer:on rest:off perf:off perf:on;do ONLY=${p%%:*} HQS=${p##*:} L node tools/suites/trest16.js >$O/trest16_${p/:/_}.log 2>&1;done;tail -q -n1 $O/trest16_*.log>$O/$k.log;;
 tghost|ts19|t31) L node tools/suites/$k.js >$O/$k.log 2>&1;;
 selftest) SELFTEST=1 python3 app/mkapp.py >/dev/null && L node tools/hq2/selftest_run.js >$O/$k.log 2>&1; python3 app/mkapp.py >/dev/null; (cd tools && node gen_pages.js >/dev/null);;
 *) echo "unknown $k";;
esac;tail -3 $O/$k.log;done
