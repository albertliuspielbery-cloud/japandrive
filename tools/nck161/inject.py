#!/usr/bin/env python3
"""[1.6.1-NCK] 把 tools/nck161/nck161.js（＋thumbs.js 選車小圖、i18n.js 英文）放進 index.html 檔尾：最後一個段落的 end 之後（已有就整段換掉）。
用法（repo 根目錄）：python3 tools/nck161/inject.py"""
import os, re
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
IDX = os.path.join(ROOT, 'index.html')
s = open(IDX, encoding='utf-8').read()
g = open(os.path.join(HERE, 'nck161.js'), encoding='utf-8').read().rstrip('\n') + '\n'
for f in ('thumbs.js', 'i18n.js'):
    p = os.path.join(HERE, f)
    if os.path.exists(p): g += open(p, encoding='utf-8').read().rstrip('\n') + '\n'
END = '/* ===== [1.6.1-NCK] end ===== */\n'; g += END
if '/* ===== [1.6.1-NCK] ' in s:
    i = s.index('/* ===== [1.6.1-NCK] '); j = s.index(END, i) + len(END); s = s[:i] + g + s[j:]
else:
    m = list(re.finditer(r'/\* ===== \[[^\]]+\] end ===== \*/\n', s)); i = m[-1].end(); s = s[:i] + g + s[i:]
open(IDX, 'w', encoding='utf-8').write(s); print('injected', len(g), 'bytes')
