#!/bin/bash
# [1.2-N6] 拍前後對照：每段各自排隊拿鎖，單次 ≤14 分鐘
cd "$(dirname "$0")"; W=/home/claude/wk/N6/app/www
for T in before after; do for P in A B C; do
 H=$W/index.html; [ $T = before ] && H=$W/before_n6.html
 APP_HTML=$H flock /home/claude/wk/chromium.lock timeout 840 node shots.js $T $P > $T.$P.log 2>&1; echo "$T $P rc $?"
done; done
