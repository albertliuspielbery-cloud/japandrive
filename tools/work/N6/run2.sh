#!/bin/bash
cd "$(dirname "$0")"; W=/home/claude/wk/N6/app/www
for P in B C; do APP_HTML=$W/index.html flock /home/claude/wk/chromium.lock timeout 840 node shots.js after $P > after.$P.log 2>&1; echo "after $P rc $?"; done
