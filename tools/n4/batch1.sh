#!/bin/bash
cd /home/claude/wk/N4
flock /home/claude/wk/chromium.lock timeout 880 node tools/n4/shots.js new on deerday,deernight,deerrun,pedclose,pedsnow,pedrain,vbus,vtruck,vplow,vsalt,vamb,vrules,vbike,vg19 > tools/work/N4/shots_new_on.txt 2>&1
echo DONE >> tools/work/N4/shots_new_on.txt
flock /home/claude/wk/chromium.lock timeout 880 node tools/n4/func.js > tools/work/N4/func1.txt 2>&1
