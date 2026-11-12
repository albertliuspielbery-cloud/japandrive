#!/bin/bash
# [1.2-N4] 改後／改前截圖（高畫質、極高），每次拿鎖 ≤15 分鐘
cd /home/claude/wk/N4;B=/home/claude/wk/N4base/www/index.html
A1=deerday,deerside,deernight,deerrun,pedcity,pedclose,pedsnow,pedrain,vbus,vbusrear
A2=vtruck,vstk,vplow,vsalt,vamb,vrules,vbike,vg19,trafcity,trafsnow
flock /home/claude/wk/chromium.lock timeout 880 node tools/n4/func.js > tools/work/N4/func1.txt 2>&1
for hq in on ultra; do for S in $A1 $A2; do
 flock /home/claude/wk/chromium.lock timeout 880 node tools/n4/shots.js new $hq $S >> tools/work/N4/shots_new.txt 2>&1
 APP_HTML=$B flock /home/claude/wk/chromium.lock timeout 880 node tools/n4/shots.js base $hq $S >> tools/work/N4/shots_base.txt 2>&1
done; done
echo DONE >> tools/work/N4/shots_new.txt
