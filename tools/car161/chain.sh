#!/bin/bash
# [1.6.1-CAR] 一次排好：對照截圖（改前／改後）、效能量測（改前／改後）、測試。各自拿鎖。輸出 tools/work/car161/chain.log
cd "$(dirname "$0")/../.." ;R=tools/car161/run.sh;LOG=tools/work/car161/chain.log;B=$PWD/tools/work/car161/base_www/index.html
python3 app/mkapp.py >/dev/null;(cd tools && node gen_pages.js >/dev/null)
ON='endless:400:1:other:player,kyoto:300:25:other,park:20:3:other,fuji:30:1:other:scene:7:12.52:38.18,karuizawa:2420:1:winter:scene:7:465.16:2334.72,fuji:200:2:other:taxi'
OFF='kyoto:300:25:other,endless:400:1:other:player,fuji:30:1:other:scene:7:12.52:38.18'
if [[ " $* " == *" shots "* ]]; then
 SW=720 SH=560 APP_HTML=$B $R tools/car161/survey.js base on $ON >> $LOG 2>&1; echo "shots base on $?" >> $LOG
 SW=720 SH=560 $R tools/car161/survey.js new on $ON >> $LOG 2>&1; echo "shots new on $?" >> $LOG
 SW=720 SH=560 APP_HTML=$B $R tools/car161/survey.js base off $OFF >> $LOG 2>&1; echo "shots base off $?" >> $LOG
 SW=720 SH=560 $R tools/car161/survey.js new off $OFF >> $LOG 2>&1; echo "shots new off $?" >> $LOG
fi
if [[ " $* " == *" perf "* ]]; then
 for hq in on off; do
  PROF=0 VIEWS=out NP=4 APP_HTML=$B $R tools/perf15/measure.js c161base $hq endless,kyoto,okinawa,park,karuizawa,hakone >> $LOG 2>&1; echo "perf base $hq $?" >> $LOG
  PROF=0 VIEWS=out NP=4 $R tools/perf15/measure.js c161new $hq endless,kyoto,okinawa,park,karuizawa,hakone >> $LOG 2>&1; echo "perf new $hq $?" >> $LOG
 done
fi
if [[ " $* " == *" tests "* ]]; then
 bash tools/car161/batch.sh tghost ts19 t31 t36 tnpc16 temg16 trest16 tsvc16 selftest >> $LOG 2>&1
fi
echo CHAINDONE >> $LOG
