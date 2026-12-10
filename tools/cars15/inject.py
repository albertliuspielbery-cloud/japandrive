#!/usr/bin/env python3
"""把 tools/cars15/game15.js（＋thumbs.js 選車小圖、i18n15.js 英文）放進 index.html 檔尾：最後一個段落的 end 之後（已有 [1.5-CARS] 段落就整段換掉）。
用法（repo 根目錄）：python3 tools/cars15/inject.py"""
import os, re
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
IDX = os.path.join(ROOT, 'index.html')
s = open(IDX, encoding='utf-8').read()
g = open(os.path.join(HERE, 'game15.js'), encoding='utf-8').read().rstrip('\n') + '\n'
for f in ('thumbs.js', 'i18n15.js'):
    p = os.path.join(HERE, f)
    if os.path.exists(p): g += open(p, encoding='utf-8').read().rstrip('\n') + '\n'
END = '/* ===== [1.5-CARS] end ===== */\n'; g += END
if '/* ===== [1.5-CARS] ' in s:
    i = s.index('/* ===== [1.5-CARS] '); j = s.index(END, i) + len(END); s = s[:i] + g + s[j:]
else:
    m = list(re.finditer(r'/\* ===== \[[^\]]+\] end ===== \*/\n', s)); i = m[-1].end(); s = s[:i] + g + s[i:]
open(IDX, 'w', encoding='utf-8').write(s); print('injected', len(g), 'bytes')
