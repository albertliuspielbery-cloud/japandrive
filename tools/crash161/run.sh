#!/bin/bash
# [1.6.1-CRASH] 依序跑（每段各自拿鎖）：run.sh probe | shotsB [hq] | shotsA [hq] | <suite名稱>
export CHROMIUM=${CHROMIUM:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
cd "$(dirname "$0")/.." || exit 1
mkdir -p work/crash161/t
for job in "$@"; do
  case "$job" in
    probe) timeout 900 flock /home/claude/wk/chromium.lock node crash161/probe.js > work/crash161/t/probe.log 2>&1 ;;
    shotsB) APP_HTML=$PWD/work/c161base/index.html timeout 900 flock /home/claude/wk/chromium.lock node crash161/shots.js before ${HQ:-on} > work/crash161/t/shotsB.log 2>&1 ;;
    shotsA) timeout 900 flock /home/claude/wk/chromium.lock node crash161/shots.js after ${HQ:-on} > work/crash161/t/shotsA.log 2>&1 ;;
    *) timeout 900 flock /home/claude/wk/chromium.lock node suites/$job.js > work/crash161/t/$job.log 2>&1 ;;
  esac
  echo "$job done $(date +%T)" >> work/crash161/t/progress.log
done
