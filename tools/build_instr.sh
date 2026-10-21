#!/bin/bash
# 做一份「插樁版」App 打包（給 harness/p25b/tc.js、tm.js 用）：
# 複製 index.html → instr.py 在 coach() 外面加記錄 → 用 app/mkapp.py 打包到 $WORK/instr/app/www。
# 不會動到 repo 的 index.html 或 app/www。跑完照最後一行設 APP_HTML。
set -e
T=$(cd "$(dirname "$0")" && pwd); R=$(dirname "$T"); D=${WORK:-$T/work}/instr
rm -rf "$D"; mkdir -p "$D/app"
cp "$R/index.html" "$D/index.html"
python3 "$T/instr.py" "$D/index.html"
cp "$R/app/mkapp.py" "$D/app/"; cp -r "$R/app/vendor" "$D/app/"
(cd "$D/app" && python3 mkapp.py | tail -1)
echo "APP_HTML=$D/app/www/index.html"
