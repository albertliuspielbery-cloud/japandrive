#!/bin/bash
# ttree18 分段跑，每段一個結果檔（tools/work/tree18/t_<段>_<畫質>.log），有 PASS 的 SUMMARY 就跳過；重開再下同一個指令接著跑。改了程式先刪掉要重跑的檔
cd "$(dirname "$0")/../.."||exit 1
for x in ${*:-size/off size/on clear/off clear/on hit/off time/off,on snow/off,on look/off gone/off tri/off tri/on};do k=${x%/*};q=${x#*/};f=tools/work/tree18/t_${k}_$q.log
 grep -q "SUMMARY" "$f" 2>/dev/null&&! grep -q "^FAIL" "$f"&&continue;ONLY=$k HQS=$q T=${T:-800} tools/tree18/run.sh tools/suites/ttree18.js >"$f" 2>&1;done
grep -hE "^FAIL|SUMMARY" tools/work/tree18/t_*.log|cut -c1-900
