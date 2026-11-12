#!/bin/bash
R=/home/claude/wk/N6; T=$R/tools; O=$T/work/N6/res; cd $R
for t in t30 t31 t32; do env TF=en_test.html flock /home/claude/wk/chromium.lock timeout 870 node $T/suites/$t.js > $O/$t@en.log 2>&1; echo "$t rc $?"; done
