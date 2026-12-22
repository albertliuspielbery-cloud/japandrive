#!/bin/bash
# [1.6.1-MIR] 一般車標準畫質門鏡：改後（含 M161.dbg 計算結果）＋改前，dl／dr 近看
cd "$(dirname "$0")/../.." || exit 1
export CHROMIUM=${CHROMIUM:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
CARS=kei,aqua,fit,yaris,prius,forester,freed,sienta,noah,serena,alphard,hiace,ev15,camper,rs15
VIEWS=dl,dr timeout 800 node tools/mir161/shots.js door off $CARS
VIEWS=dl,dr ROOF=1 timeout 300 node tools/mir161/shots.js door off rs15
VIEWS=dl,dr ROOF=1 APP_HTML=tools/work/mir161/base/app/www/index.html timeout 300 node tools/mir161/shots.js pdoor off rs15
