#!/bin/bash
# 一次拿鎖跑：冒煙截圖＋tnav
cd /home/claude/wk/N1
timeout 600 node tools/nav1/shots.js t1 ultra 430x932 zh city,exit,gifu,kyushu,endless 2>&1 | grep -v '^$' | cut -c1-900
CLOSE=1 timeout 400 node tools/nav1/shots.js t1 off 932x430 zh city,exit 2>&1 | grep -v '^$' | cut -c1-600
cd tools/work && timeout 600 node ../suites/tnav.js 2>&1 | grep -v '^{' | cut -c1-900
echo BATCHDONE
