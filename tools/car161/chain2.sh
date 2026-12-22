#!/bin/bash
# [1.6.1-CAR] 續跑：截圖（改後 on/off、改前補拍）→ 效能 → 測試。輸出 tools/work/car161/chain2.log
cd "$(dirname "$0")/../.." ;R=tools/car161/run.sh;LOG=tools/work/car161/chain2.log;B=$PWD/tools/work/car161/base_www/index.html
python3 app/mkapp.py >/dev/null;(cd tools && node gen_pages.js >/dev/null)
if [[ " $* " == *" shots "* ]]; then
 SW=720 SH=560 $R tools/car161/survey.js new on endless:400:1:other:player,kyoto:300:25:other,park:20:3:other,fuji:30:1:other:scene:7:12.52:38.18,karuizawa:2420:1:winter:scene:7:465.16:2334.72,fuji:200:2:other:taxi > tools/work/car161/sv_new_on.log 2>&1; echo "shots new on $?" >> $LOG
 A=$(grep fuji_30_scene tools/work/car161/sv_new_on.log | grep -o '"ang":[-0-9.]*' | cut -d: -f2); A=${A:-0.6}; echo "ang $A" >> $LOG
 SW=720 SH=560 APP_HTML=$B $R tools/car161/survey.js base on fuji:30:1:other:scene:7@$A:12.52:38.18,fuji:200:2:other:taxi > tools/work/car161/sv_base_on2.log 2>&1; echo "shots base on2 $?" >> $LOG
 SW=720 SH=560 $R tools/car161/survey.js new off kyoto:300:25:other,endless:400:1:other:player > tools/work/car161/sv_new_off.log 2>&1; echo "shots new off $?" >> $LOG
 SW=720 SH=560 APP_HTML=$B $R tools/car161/survey.js base off kyoto:300:25:other,endless:400:1:other:player > tools/work/car161/sv_base_off.log 2>&1; echo "shots base off $?" >> $LOG
fi
if [[ " $* " == *" perf "* ]]; then
 for hq in on off; do
  PROF=0 VIEWS=out NP=3 APP_HTML=$B $R tools/perf15/measure.js c161base $hq endless,kyoto,okinawa,park >> $LOG 2>&1; echo "perf base $hq $?" >> $LOG
  PROF=0 VIEWS=out NP=3 $R tools/perf15/measure.js c161new $hq endless,kyoto,okinawa,park >> $LOG 2>&1; echo "perf new $hq $?" >> $LOG
 done
fi
if [[ " $* " == *" tests "* ]]; then
 bash tools/car161/batch.sh tghost ts19 t31 t36 tnpc16 temg16 trest16 tsvc16 selftest >> $LOG 2>&1
fi
echo CHAINDONE >> $LOG
