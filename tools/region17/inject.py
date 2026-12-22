#!/usr/bin/env python3
"""[1.7-REGION] 把 tools/region17/region17.js 放進 index.html 檔尾（最後一個段落的 end 之後；已有就整段換掉）。
用法（repo 根目錄）：python3 tools/region17/inject.py"""
import os, re
HERE = os.path.dirname(os.path.abspath(__file__)); IDX = os.path.join(HERE, '..', '..', 'index.html')
s = open(IDX, encoding='utf-8').read(); g = open(os.path.join(HERE, 'region17.js'), encoding='utf-8').read().rstrip('\n') + '\n'
END = '/* ===== [1.7-REGION] end ===== */\n'; A = '/* ===== [1.7-REGION] '
if A in s:
    i = s.index(A); j = s.index(END, i) + len(END); s = s[:i] + g + s[j:]
else:
    m = list(re.finditer(r'/\* ===== \[[^\]]+\] end ===== \*/\n', s)); i = m[-1].end(); s = s[:i] + g + s[i:]
open(IDX, 'w', encoding='utf-8').write(s); print('injected', len(g), 'chars')
