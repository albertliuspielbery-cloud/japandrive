# [1.9-GND] 改前、改後輪流量，排一次隊，印比例：bash tools/gnd19/time2.sh <hi|std|ultra> <關:里程:時段,…> [輪數 2]
R=$(cd "$(dirname "$0")/../.." && pwd); export CHROMIUM=${CHROMIUM:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell} R Q=$1 K=$2 N2=${3:-2}
flock /home/claude/wk/chromium.lock bash -c 'for i in $(seq $N2); do for b in old new; do H=$R/app/www/index.html; [ $b = old ] && H=/home/claude/wk/base181/www/index.html
 APP_HTML=$H timeout 150 node $R/tools/gnd19/cost2.js $Q $K | sed "s/^/$b /"; done; done' > /tmp/gnd_time2.txt
python3 - <<'PY'
import re
D={}
for l in open('/tmp/gnd_time2.txt'):
    m=re.match(r'(old|new) (\S+) (\S+) ([\d.]+) ms 繪製 (\d+) 三角形 (\d+)',l)
    if m:D.setdefault(m[2]+' '+m[3],{}).setdefault(m[1],[]).append((float(m[4]),m[5],m[6]))
    elif 'ERR' in l or ('errs' in l and '[]' not in l):print(l.strip())
for k,v in D.items():
    a=min(x[0] for x in v['old']);b=min(x[0] for x in v['new']);print(f"{k}: {a} → {b} ms（{(b/a-1)*100:+.1f}%） 繪製 {v['old'][0][1]}→{v['new'][0][1]} 三角形 {v['old'][0][2]}→{v['new'][0][2]}")
PY
