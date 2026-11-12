#!/bin/bash
# [1.2-N4] 精簡版：每次拿鎖合併多件事（每次 ≤15 分鐘）
cd /home/claude/wk/N4;B=/home/claude/wk/N4base/www/index.html;W=tools/work/N4;O=$W/res;mkdir -p $O
while pgrep -f "shots.js base ultra" >/dev/null; do sleep 10; done
node tools/gen_pages.js >/dev/null
LV=abs,city,citysnow,mtnsnow
flock /home/claude/wk/chromium.lock timeout 880 bash -c "
 NS=4 WARM=60 node tools/hq2/perf_all.js n4new_on on $LV; NS=4 WARM=60 APP_HTML=$B node tools/hq2/perf_all.js n4base_on on $LV;
 NS=4 WARM=60 node tools/hq2/perf_all.js n4new_ultra ultra $LV; NS=4 WARM=60 APP_HTML=$B node tools/hq2/perf_all.js n4base_ultra ultra $LV" >> $W/perf.txt 2>&1
echo r1 >> $W/steps.done
flock /home/claude/wk/chromium.lock timeout 880 bash -c "node tools/n4/func.js > $W/func1.txt 2>&1; node tools/rev/mem.js ultra > $W/mem_ultra.txt 2>&1;
 node tools/n4/shots.js new on vplow >> $W/shots_new.txt 2>&1; APP_HTML=$B node tools/n4/shots.js base on vplow >> $W/shots_base.txt 2>&1"
echo r2 >> $W/steps.done
flock /home/claude/wk/chromium.lock timeout 880 bash -c "node tools/suites/tcrash.js > $O/tcrash.txt 2>&1; node tools/suites/t20.js > $O/t20.txt 2>&1"
echo r3 >> $W/steps.done
flock /home/claude/wk/chromium.lock timeout 880 bash -c "node tools/suites/t35.js > $O/t35.txt 2>&1; node tools/suites/tview.js > $O/tview.txt 2>&1"
echo r4 >> $W/steps.done
(cd app && SELFTEST=1 python3 mkapp.py | tail -1)
flock /home/claude/wk/chromium.lock timeout 880 node tools/hq2/selftest_run.js > $O/selftest.txt 2>&1
(cd app && python3 mkapp.py | tail -1)
echo R5DONE >> $W/steps.done
