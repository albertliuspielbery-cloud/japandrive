#!/bin/bash
# [1.2-N1] 把多個短工作包成一次拿鎖（每個時段總長 ≤15 分鐘，鎖很搶時用）：bash tools/nav1/slots.sh <A|B|…>
cd "$(dirname "$0")/../.."; R=$PWD; W=$R/tools/work/N1; mkdir -p $W
sh(){ t=$1; n=$2; shift 2; ( timeout $t "$@" > $W/$n.log 2>&1; echo "EXIT $?" >> $W/$n.log ); }
SS(){ t=$1; n=$2; shift 2; sh $t $n node tools/nav1/shots.js "$@"; }
TT(){ t=$1; n=$2; shift 2; ( cd tools/work; timeout $t env "$@" > $W/$n.log 2>&1; echo "EXIT $?" >> $W/$n.log ); }
slot(){ case $1 in
 A) export CLOSE=1 TODS=night; SS 200 n1 n ultra 430x932 zh city,exit; SS 200 n2 n ultra 932x430 zh exit,oki
    export TODS=day; SS 200 e1 n ultra 430x932 en city,exit; SS 220 e2 n ultra 932x430 en exit,etc;;
 B) export TODS=day PERF=1; SS 480 o1 n off 932x430 zh city,exit,etc,oki,gifu,tcity,rules,park,rain,citysnow,mtnsnow,endless,pad; unset PERF
    SS 170 o2 n off 430x932 zh city,exit,tcity,free; TODS=night SS 100 o3 n off 932x430 zh exit,city; SS 80 o4 n off 932x430 en exit;;
 C) export TODS=day CARS=kei,aqua,fit,yaris,prius,forester,freed,sienta,noah,serena,alphard,hiace; SS 430 c1 n off 932x430 zh city; SS 430 c2 n off 430x932 zh city;;
 D) TODS=day SS 110 p3 n ultra 430x932 zh pad; TT 250 tnav node ../suites/tnav.js; TT 250 tnav_en TF=en_test.html node ../suites/tnav.js; TT 130 mem_ultra node ../rev/mem.js ultra; TT 130 mem_off node ../rev/mem.js off;;
 E) TT 440 tview node ../suites/tview.js; TT 430 t35 node ../suites/t35.js;;
 F) TT 440 t36 node ../suites/t36.js; TT 430 t37 node ../suites/t37.js;;
 G) TT 440 tclose node ../suites/tclose.js; TT 430 tcrash node ../suites/tcrash.js;;
 H) TT 250 vsheet_zh LOC=zh-TW node ../harness/p25a/vsheet.js; TT 250 vsheet_en LOC=en-US node ../harness/p25a/vsheet.js; TT 180 vmisc_zh LOC=zh-TW SZ=874x402 node ../harness/p25a/vmisc.js; TT 180 vmisc_en LOC=en-US SZ=402x874 node ../harness/p25a/vmisc.js;;
 I) TT 870 l10n_a TF=en_appT.html KEYS=start,abs,down,cross,under,over,bridge,white,free,endless,pad node ../suites/tl10n_full.js $W/l10n/a;;
 J) TT 870 l10n_b TF=en_appT.html KEYS=rules,citysnow,mtnsnow,karuizawa,sapporo,okinawa node ../suites/tl10n_full.js $W/l10n/b;;
 K) TT 870 l10n_c TF=en_appT.html KEYS=biei,gifu,kyushu,hwy,city,park,rain,judge,judge2,judge3 node ../suites/tl10n_full.js $W/l10n/c;;
 L) (cd app && SELFTEST=1 python3 mkapp.py | tail -1); TT 800 selftest node ../hq2/selftest_run.js; (cd app && python3 mkapp.py | tail -1);;
 M) TT 880 tview node ../suites/tview.js;;
 N) TT 880 tclose node ../suites/tclose.js;;
 O) TT 880 vsheet_zh LOC=zh-TW node ../harness/p25a/vsheet.js;;
 Q) TT 880 vsheet_en LOC=en-US node ../harness/p25a/vsheet.js;;
 P) TT 420 mem_ultra node ../rev/mem.js ultra; export CLOSE=1 TODS=night; SS 220 n1 n ultra 430x932 zh city; SS 220 n2 n ultra 932x430 zh exit;;
 esac; }
for s in "$@"; do echo "== slot $s $(date +%H:%M)"; export -f slot sh SS TT; export W R; flock /home/claude/wk/chromium.lock bash -c "cd $R; slot $s"; echo "== done $s $(date +%H:%M)"; done; echo ALLDONE
