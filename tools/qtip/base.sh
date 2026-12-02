#!/bin/bash
# [1.3-QTIP] 改前的測試頁：用 proto-13-merge 的 index.html（3e2299d）產生到 tools/work/qtip_base，並掛 window.__ev（截原本的「已自動降低畫質」小字用）
# 用法：bash tools/qtip/base.sh [commit]；之後 WORK=tools/work/qtip_base node tools/qtip/shots.js <p|l> now [zh|en]
set -e
T=$(cd "$(dirname "$0")/.." && pwd);B=${1:-3e2299d};O=$T/work/qtip_base;mkdir -p "$O"
git -C "$T/.." show "$B:index.html" > "$O/base_index.html"
IDX="$O/base_index.html" WORK="$O" node "$T/gen_pages.js" | tail -1
for f in appT.html en_appT.html; do python3 - "$O/$f" <<'PY'
import sys;p=sys.argv[1];s=open(p,encoding='utf-8').read();H='window.__dojo={'
assert s.count(H)==1;open(p,'w',encoding='utf-8').write(s.replace(H,'window.__ev=s=>eval(s);'+H))
PY
done
echo "base pages: $O"
