#!/bin/bash
# 用法：bash tools/nav1/b.sh <名稱> <指令…>：拿鎖跑一段（≤15 分鐘），輸出到 tools/work/N1/<名稱>.log
cd /home/claude/wk/N1;n=$1;shift
flock /home/claude/wk/chromium.lock timeout 880 "$@" > tools/work/N1/$n.log 2>&1;echo "EXIT $?" >> tools/work/N1/$n.log
