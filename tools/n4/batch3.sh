#!/bin/bash
# [1.2-N4] 效能：各關 draw call／三角形（改前 main vs 改後；標準、高畫質、極高）
cd /home/claude/wk/N4;B=/home/claude/wk/N4base/www/index.html;LV=abs,sapporo,biei,endless,city,rain,citysnow,mtnsnow,rules,okinawa,free
for hq in off on ultra; do
 NS=6 flock /home/claude/wk/chromium.lock timeout 880 node tools/hq2/perf_all.js n4new_$hq $hq $LV >> tools/work/N4/perf.txt 2>&1
 APP_HTML=$B NS=6 flock /home/claude/wk/chromium.lock timeout 880 node tools/hq2/perf_all.js n4base_$hq $hq $LV >> tools/work/N4/perf.txt 2>&1
done; echo DONE >> tools/work/N4/perf.txt
