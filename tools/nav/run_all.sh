#!/bin/bash
# 依序拍全部模擬圖（每段單獨 flock、≤15 分鐘）。在 repo 根目錄執行：bash tools/nav/run_all.sh
cd "$(dirname "$0")/../.."
R(){ echo "== $*"; timeout 880 flock /home/claude/wk/chromium.lock node tools/nav/shots.js "$@" 2>&1 | grep -v '^$'; }
export CLOSE=1
PROTO=1 TODS=day   R new ultra 430x932 zh city,etc,exit,mtn,oki
PROTO=1 TODS=night R new ultra 430x932 zh city,exit,mtn,oki
PROTO=1 TODS=day PERF=1 R new ultra 932x430 zh city,etc,exit,mtn,oki
PROTO=1 TODS=night R new ultra 932x430 zh city,etc,exit,oki
PROTO=1 TODS=day   R new ultra 430x932 en city,etc,exit,mtn,oki
PROTO=1 TODS=day   R new ultra 932x430 en exit,etc,oki
PROTO=1 TODS=night R new ultra 932x430 en mtn,city
PROTO=1 TODS=day,night PERF=1 R new off 430x932 zh city,exit,mtn,oki
PROTO=1 TODS=day   R new off 932x430 zh city,etc,exit,mtn,oki
PROTO=1 TODS=night R new off 932x430 zh exit,oki
unset CLOSE
TODS=day R base ultra 430x932 zh city,exit,etc
TODS=day R base off 430x932 zh city,exit
TODS=day R base off 932x430 zh city,exit
TODS=night R base ultra 932x430 zh exit
echo ALLDONE
