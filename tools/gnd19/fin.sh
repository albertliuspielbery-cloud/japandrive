# [1.9-GND] 排一次隊：改完再拍同樣四點＋沒套的關，跟核准的圖（tmp/f）、base181 比；各效果時間
R=$(cd "$(dirname "$0")/../.." && pwd); export CHROMIUM=${CHROMIUM:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}; S=$R/tools/gnd19/shot.js; F=$R/tools/gnd19/tmp/g; export SZ=540x1170
timeout 70 node $S $F a hi 2 hwy:120 hakone:1500; timeout 60 node $S $F a std 2 hwy:120; CAM=300,2.2,1.15,309,5.2,.55 timeout 60 node $S $F/c a hi 2 hwy:292
unset SZ; APP_HTML=$R/app/www/index.html timeout 80 node $S $R/tools/gnd19/tmp/sn a hi 1 niseko:2200:day:::s okinawa:1200
