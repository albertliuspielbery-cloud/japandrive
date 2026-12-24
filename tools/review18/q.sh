#!/bin/bash
# 依序跑一批（跑過有 SUMMARY 的跳過，重開後再叫一次就會接著跑）：bash tools/review18/q.sh
cd "$(dirname "$0")/../..";W=tools/work/review18/q2;mkdir -p $W
r(){ n=$1;shift;grep -q SUMMARY $W/$n.log 2>/dev/null&&return;env "$@" >$W/$n.log 2>&1; }
r scan2 T=560 bash tools/review18/run.sh scan2.js
r rtcard CASES=en:390:844:std,en:375:667:std,en:390:844:xl T=560 bash tools/review18/run.sh rtcard.js
r fault2 T=700 bash tools/review18/run.sh fault2.js
r popnew T=800 bash tools/review18/run.sh pop.js
r popold APP=old T=800 bash tools/review18/run.sh pop.js
r first ONLY=hk,tw T=840 bash tools/review18/run.sh firstrun.js
r coachnew T=840 bash tools/review18/run.sh coachall.js
r coachold APP=old KEYS=citysnow,mtnsnow T=500 bash tools/review18/run.sh coachall.js
r shopnew T=840 bash tools/review18/run.sh shop.js
r shopold APP=old T=840 bash tools/review18/run.sh shop.js
r shopnewon HQ=on T=840 bash tools/review18/run.sh shop.js
r shopoldon APP=old HQ=on T=840 bash tools/review18/run.sh shop.js
r fault3 T=500 bash tools/review18/run.sh fault3.js
