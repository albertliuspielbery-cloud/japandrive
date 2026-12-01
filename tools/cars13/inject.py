#!/usr/bin/env python3
"""把 tools/cars13/game13.js 放進 index.html 檔尾：[1.3-FUJI] end 之後（已有 [1.3-CARS] 段落就整段換掉）。
game13.js 的第一行是段落開頭註解；結尾加 /* ===== [1.3-CARS] end ===== */。用法（repo 根目錄）：python3 tools/cars13/inject.py"""
import os, re
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
IDX = os.path.join(ROOT, 'index.html'); SRC = os.path.join(os.path.dirname(__file__), 'game13.js')
s = open(IDX, encoding='utf-8').read(); g = open(SRC, encoding='utf-8').read().rstrip('\n') + '\n/* ===== [1.3-CARS] end ===== */\n'
END = '/* ===== [1.3-CARS] end ===== */\n'
if '/* ===== [1.3-CARS] ' in s:
    i = s.index('/* ===== [1.3-CARS] '); j = s.index(END, i) + len(END); s = s[:i] + g + s[j:]
else:
    a = '/* ===== [1.3-FUJI] end ===== */\n'; i = s.index(a) + len(a); s = s[:i] + g + s[i:]
open(IDX, 'w', encoding='utf-8').write(s); print('injected', len(g), 'bytes')
