#!/bin/bash
# [1.6-REST] 依序跑截圖與相關測試（每段各自拿鎖、≤15 分鐘），輸出 tools/work/rest16/t/<步驟>.log
#   改前＝tools/work/base16/index.html（main 的 App 打包，旁邊放 three.min.js、fonts 的連結）
#   用法：tools/rest16/batch.sh probe shots trest16 tsnowgap tghost tview t31 tperf15 selftest
cd "$(dirname "$0")/../.." && mkdir -p tools/work/rest16/t
export CHROMIUM=${CHROMIUM:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
(cd tools && node gen_pages.js >/dev/null) && python3 app/mkapp.py >/dev/null
L="flock -w 3000 /home/claude/wk/chromium.lock";O=tools/work/rest16/t;B=$PWD/tools/work/base16/index.html
for step in "$@"; do
 case $step in
  probe) SEED=3434 SEASON=other EXTRA="[L.route.seed,totalLen,R16.gaps.map(g=>g.k[0]+(g.sd>0?'L':'R')+Math.round(g.s)).join(' ')]" $L timeout 880 node tools/rest16/probe.js endless 300 off > $O/probe.log 2>&1;;
  shots) K="endless:3719:9:22:-3:6:55,endless:3719:9:-4:-8:16:60"
   SEED=3434 SEASON=other APP_HTML=$B $L timeout 880 node tools/rest16/shots.js b off "$K" > $O/shots_b.log 2>&1
   SEED=3434 SEASON=other $L timeout 880 node tools/rest16/shots.js a off "$K" > $O/shots_a.log 2>&1
   $L timeout 880 node tools/rest16/restshots.js a > $O/rs_a.log 2>&1; APP_HTML=$B $L timeout 880 node tools/rest16/restshots.js b > $O/rs_b.log 2>&1
   python3 tools/rest16/compose.py > $O/compose.log 2>&1;;
  trest16) for p in summer:off summer:on rest:off perf:off perf:on; do ONLY=${p%%:*} HQS=${p##*:} $L timeout 880 node tools/suites/trest16.js > $O/trest16_${p/:/_}.log 2>&1; done;;
  tnpc16) for g in endless,endless_s,karuizawa,sapporo,biei,gifu fuji,kyoto,okinawa,kyushu,nikko city,hwy,rain,citysnow,rules,cross,park; do $L timeout 880 env LV=$g SEC=60 node tools/suites/tnpc16.js > $O/tnpc16_${g%%,*}.log 2>&1; done;;
  tsnowgap) for q in off on; do HQS=$q $L timeout 880 node tools/suites/tsnowgap.js > $O/tsnowgap_$q.log 2>&1; done;;
  tghost) $L timeout 880 node tools/suites/tghost.js > $O/tghost.log 2>&1;;
  tview) $L timeout 880 node tools/suites/tview.js > $O/tview.log 2>&1;;
  t31) $L timeout 880 node tools/suites/t31.js > $O/t31.log 2>&1;;
  tperf15) $L timeout 880 node tools/suites/tperf15.js > $O/tperf15.log 2>&1;;
  selftest) SELFTEST=1 python3 app/mkapp.py >/dev/null && $L timeout 880 node tools/hq2/selftest_run.js > $O/selftest.log 2>&1; python3 app/mkapp.py >/dev/null;;
 esac
 echo "$step exit $? $(date +%H:%M)"
done
echo BATCHDONE
