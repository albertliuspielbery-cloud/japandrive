#!/bin/bash
# [1.7-REGION] 做出 tregion17「台灣內容跟改前一致」要比對的改前頁：tools/work/region17/base/test.html（要有完整 git 歷史）。長套、雲端的準備工作都用這支。
# 已經有同一版 index.html 做的就不重做（base/from.txt 記 md5）；FORCE=1 強制重做
set -eu
T=$(cd "$(dirname "$0")/.."&&pwd);cd "$T/..";B=$T/work/region17/base;H=$(md5sum index.html|cut -d' ' -f1);mkdir -p "$B"
if [ -z "${FORCE:-}" ]&&[ -s "$B/test.html" ]&&[ "$(cat "$B/from.txt" 2>/dev/null)" = "$H" ];then exit 0;fi
python3 - "$T/work/region17/base_index.html" <<'PY'
# 「台灣內容跟改前一致」的改前頁＝同一版拿掉 [1.7-REGION]，再把 17-d 在段落外改的（核准的兩處：黃燈那句、平交道補標籤）還原回去
import subprocess,sys,tempfile,re
g=lambda r:subprocess.run(['git','show',r+':index.html'],capture_output=True,text=True).stdout
def strip(s):
    a=s.find('/* ===== [1.7-REGION] ');E='/* ===== [1.7-REGION] end ===== */\n'
    if a>=0:s=s[:a]+s[s.index(E)+len(E):]
    return s
first=subprocess.run(['git','log','--format=%H','a3cf837','--','tools/region17'],capture_output=True,text=True).stdout.split()[-1]
with tempfile.TemporaryDirectory() as d:
    for n,x in(('o',strip(open('index.html',encoding='utf8').read())),('b',strip(g('a3cf837'))),('t',strip(g(first+'^')))):open(d+'/'+n,'w',encoding='utf8').write(x)
    r=subprocess.run(['git','merge-file','-p',d+'/o',d+'/b',d+'/t'],capture_output=True,text=True)
if r.returncode:print('改前頁還原有衝突',r.returncode)
open(sys.argv[1],'w',encoding='utf8').write(r.stdout)
PY
(cd "$T"&&IDX="$T/work/region17/base_index.html" WORK="$B" node gen_pages.js >/dev/null);echo "$H" >"$B/from.txt"
