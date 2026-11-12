#!/bin/bash
# [1.2-N4] 回歸測試：tcrash、t35、tview、t20（ABS 鹿重播）、t33（行人／動物事件）、selftest
cd /home/claude/wk/N4; O=tools/work/N4/res; mkdir -p $O; node tools/gen_pages.js >/dev/null
for t in tcrash t35 tview t20 t33; do flock /home/claude/wk/chromium.lock timeout 890 node tools/suites/$t.js > $O/$t.txt 2>&1; echo "$t exit $?" >> $O/status.txt; done
(cd app && SELFTEST=1 python3 mkapp.py | tail -1)
flock /home/claude/wk/chromium.lock timeout 890 node tools/hq2/selftest_run.js > $O/selftest.txt 2>&1; echo "selftest exit $?" >> $O/status.txt
(cd app && python3 mkapp.py | tail -1)
echo DONE5 >> $O/status.txt
