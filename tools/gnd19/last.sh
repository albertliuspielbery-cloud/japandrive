# [1.9-GND] 第二階段定稿：核准過的三個角度（2 倍）、極高、夜雨近看 → tmp/g2
R=$(cd "$(dirname "$0")/../.." && pwd); export CHROMIUM=${CHROMIUM:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}; S=$R/tools/gnd19/shot.js; F=$R/tools/gnd19/tmp/g2; export SZ=540x1170
timeout 90 node $S $F a hi 2 hwy:120 hakone:1500; CAM=300,2.2,1.15,309,5.2,.55 timeout 60 node $S $F/c a hi 2 hwy:292; timeout 60 node $S $F a hi 2 rain:300:night
timeout 100 node $S $F a ultra 1.5 hwy:120 kyushu:700; APP_HTML=/home/claude/wk/base181/www/index.html timeout 100 node $S $F b ultra 1.5 hwy:120 kyushu:700
