# [1.9-GND] 排一次隊做完：四張改後圖＋載入時間（約 3 分鐘）
R=$(cd "$(dirname "$0")/../.." && pwd); export CHROMIUM=${CHROMIUM:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}; S=$R/tools/gnd19/shot.js; F=$R/tools/gnd19/tmp/f; export SZ=540x1170
timeout 70 node $S $F a hi 2 hwy:120 hakone:1500; timeout 50 node $S $F a std 2 hwy:120; CAM=300,2.2,1.15,309,5.2,.55 timeout 50 node $S $F/c a hi 2 hwy:292; SZ=393x852 timeout 120 node $R/tools/gnd19/load.js hi hwy,hakone
