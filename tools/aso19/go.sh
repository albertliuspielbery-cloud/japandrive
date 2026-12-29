#!/bin/bash
# [1.9-ASO] 塞進去＋打包＋拍小樣＋拼圖：bash tools/aso19/go.sh <名稱> <off|on|ultra> <場景,…>（NB=1 不重新打包；SZ、DPR 可改）
cd "$(dirname "$0")/../.."; export CHROMIUM=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
[ -n "$NB" ] || { python3 tools/aso19/inject.py && node tools/m17/dup.js index.html && python3 app/mkapp.py | tail -1; } || exit 1
flock /home/claude/wk/chromium.lock timeout ${T:-420} node tools/aso19/shots.js $1 $2 ${SZ:-390x844} $3
python3 - "$1" "$3" <<'P'
import sys,os
from PIL import Image
D='tools/work/aso19/raw/';F=[D+sys.argv[1]+'_'+k+'.png' for k in sys.argv[2].split(',')];F=[f for f in F if os.path.exists(f)]
for n in range(0,len(F),6):
    I=[Image.open(f).convert('RGB') for f in F[n:n+6]];h=760;I=[i.resize((i.width*h//i.height,h)) for i in I];W=sum(i.width+6 for i in I);o=Image.new('RGB',(W,h));x=0
    for i in I:o.paste(i,(x,0));x+=i.width+6
    o.save(D+sys.argv[1]+'_sheet%d.png'%(n//6+1));print(D+sys.argv[1]+'_sheet%d.png'%(n//6+1))
P
