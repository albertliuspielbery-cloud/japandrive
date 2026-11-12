#!/bin/bash
# [1.2-N4] 車輛特寫重拍（鏡頭改在路面內側）＋功能檢查＋記憶體
cd /home/claude/wk/N4;B=/home/claude/wk/N4base/www/index.html;S=vbus,vbusrear,vtruck,vstk,vplow,vsalt
for hq in on ultra; do
 flock /home/claude/wk/chromium.lock timeout 880 node tools/n4/shots.js new $hq $S >> tools/work/N4/shots_new.txt 2>&1
 APP_HTML=$B flock /home/claude/wk/chromium.lock timeout 880 node tools/n4/shots.js base $hq $S >> tools/work/N4/shots_base.txt 2>&1
done
flock /home/claude/wk/chromium.lock timeout 880 node tools/n4/func.js > tools/work/N4/func1.txt 2>&1
for v in on ultra; do flock /home/claude/wk/chromium.lock timeout 880 node tools/rev/mem.js $v > tools/work/N4/mem_$v.txt 2>&1; done
echo DONE4 >> tools/work/N4/shots_new.txt
