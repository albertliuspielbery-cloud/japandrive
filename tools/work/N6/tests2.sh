#!/bin/bash
R=/home/claude/wk/N6; T=$R/tools; O=$T/work/N6/res; cd $R
run(){ n=$1; shift; env "$@" > $O/$n.log 2>&1; echo "$n rc $?"; }
LK="flock /home/claude/wk/chromium.lock timeout 870"
run l10n_6 KEYS=city,park,rain,judge3,st,amb TF=en_appT.html $LK node $T/suites/tl10n_full.js $O/l10n_6
run vsheet_en LOC=en-US $LK node $T/harness/p25a/vsheet.js
for x in en-US:402x874 en-US:874x402; do run vmisc_${x/:/_} LOC=${x%%:*} SZ=${x##*:} $LK node $T/harness/p25a/vmisc.js; done
for t in t30 t31 t32; do run $t@en TF=en_test.html $LK node $T/suites/$t.js; done
