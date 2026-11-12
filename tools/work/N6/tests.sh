#!/bin/bash
# [1.2-N6] 測試：每項各自排隊拿鎖，單次 ≤14.5 分鐘
R=/home/claude/wk/N6; T=$R/tools; O=$T/work/N6/res; mkdir -p $O; cd $R
run(){ n=$1; shift; env "$@" > $O/$n.log 2>&1; echo "$n rc $?"; }
LK="flock /home/claude/wk/chromium.lock timeout 870"
i=0; for K in day,start,abs,down,cross,under,over,bridge white,free,endless,pad,citysnow,mtnsnow okinawa,biei,gifu,kyushu karuizawa,sapporo,judge,rules,judge2,hwy city,park,rain,judge3,st,amb; do i=$((i+1))
 run l10n_$i KEYS=$K TF=en_appT.html $LK node $T/suites/tl10n_full.js $O/l10n_$i; done
run vsheet_en LOC=en-US $LK node $T/harness/p25a/vsheet.js
for x in en-US:874x402 en-US:375x667 en-US:667x375 en-US:402x874; do run vmisc_${x/:/_} LOC=${x%%:*} SZ=${x##*:} $LK node $T/harness/p25a/vmisc.js; done
for t in t30 t31 t32; do run $t@en TF=en_test.html $LK node $T/suites/$t.js; done
