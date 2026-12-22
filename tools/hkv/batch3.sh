#!/bin/bash
# [1.6.1-HKV] 最後一輪：每組拿一次鎖（每組 ≤15 分鐘），輸出 tools/work/hkv/t/
cd "$(dirname "$0")/../.."
export CHROMIUM=${CHROMIUM:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
O=tools/work/hkv/t;mkdir -p $O
G(){ echo "== $1 $(date +%T)";flock /home/claude/wk/chromium.lock timeout 880 bash -c "$2";echo "-- $1 done $? $(date +%T)"; }
for k in "$@";do case $k in
 perf) B=$PWD/tools/work/hkv_base/www/index.html;G perf "APP_HTML=$B node tools/hkv/perf.js p2 off >$O/perf_f.log 2>&1; node tools/hkv/perf.js f off >>$O/perf_f.log 2>&1; APP_HTML=$B node tools/hkv/perf.js p2 on >>$O/perf_f.log 2>&1; node tools/hkv/perf.js f on >>$O/perf_f.log 2>&1";;
 shots) G shots "node tools/hkv/shots.js f on 390x844 c0,c1,c2,c3,k1,k2,top >$O/shots_f.log 2>&1; node tools/hkv/shots.js f off 390x844 c1,k1 >>$O/shots_f.log 2>&1";;
 thk1) G thk1 "ONLY=build,drive,eval node tools/suites/thakone.js >$O/thakone_1.log 2>&1";;
 thkv) G thkv "ONLY=hkv node tools/suites/thakone.js >$O/thakone_hkv.log 2>&1";;
 thk2) G thk2 "ONLY=bad,nav,hq,en,terr,train,rest,hkv node tools/suites/thakone.js >$O/thakone_2.log 2>&1";;
 tghost) G tghost "node tools/suites/tghost.js >$O/tghost.log 2>&1";;
 ts19) G ts19 "node tools/suites/ts19.js >$O/ts19.log 2>&1; node tools/suites/t31.js >$O/t31.log 2>&1";;
 trest1) G trest1 "for p in summer:off summer:on rest:off;do ONLY=\${p%%:*} HQS=\${p##*:} node tools/suites/trest16.js >$O/trest16_\${p/:/_}.log 2>&1;done";;
 trest2) G trest2 "for p in perf:off perf:on;do ONLY=\${p%%:*} HQS=\${p##*:} node tools/suites/trest16.js >$O/trest16_\${p/:/_}.log 2>&1;done";;
 selftest) SELFTEST=1 python3 app/mkapp.py >/dev/null && G selftest "node tools/hq2/selftest_run.js >$O/selftest.log 2>&1"; python3 app/mkapp.py >/dev/null; (cd tools && node gen_pages.js >/dev/null);;
esac;done;echo BATCHDONE
