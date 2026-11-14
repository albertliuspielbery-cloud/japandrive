#!/bin/bash
# [1.2.1-UX] 選車改版相關回歸：每段各自拿鎖（≤15 分鐘）
cd /home/claude/wk/UX; O=tools/work/ux/res; mkdir -p $O
flock /home/claude/wk/chromium.lock timeout 880 bash -c "node tools/suites/t23ui.js > $O/t23ui.txt 2>&1; node tools/suites/tview.js > $O/tview.txt 2>&1; TF=en_test.html node tools/suites/tview.js > $O/tview_en.txt 2>&1"
flock /home/claude/wk/chromium.lock timeout 880 bash -c "node tools/suites/t31.js > $O/t31.txt 2>&1; node tools/suites/tclose.js > $O/tclose.txt 2>&1"
flock /home/claude/wk/chromium.lock timeout 880 bash -c "TF=en_appT.html node tools/suites/tl10n_full.js $PWD/tools/work/ux/l10n_full > $O/tl10n.txt 2>&1"
SELFTEST=1 python3 app/mkapp.py > $O/mk_st.txt 2>&1
flock /home/claude/wk/chromium.lock timeout 880 node tools/hq2/selftest_run.js > $O/selftest.txt 2>&1
python3 app/mkapp.py >> $O/mk_st.txt 2>&1
echo ALLDONE
