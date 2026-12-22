# [1.6.1-HKV] 湯本段店家入口 改前／改後（手機直式 ≤1080×1920）：讀 tools/work/hkv/raw/gap_pre*_off.png（改前）、gap_fix*_off.png（改後）
# 用法：python3 tools/hkv/compose_gap.py → /home/claude/out161/hkv/
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'bear14'))
os.environ['OUT14'] = '/home/claude/out161/hkv'
import board
from board import *
board.DATE = '2026-12-22'
from PIL import Image, ImageDraw
RAW = os.path.join(HERE, '..', 'work', 'hkv', 'raw')
def ld(n): return Image.open(os.path.join(RAW, n + '.png')).convert('RGB')
def cell(im, t, col):
    w, h = im.size; im = im.crop((0, int(h * .2), w, int(h * .73)))
    return tag(fitw(im, (W - 6) // 2), t, 34, col, (12, 10))
def pair(a, b, label):
    a, b = cell(ld(a), '改前', RED), cell(ld(b), '改後', GRN)
    r = Image.new('RGB', (W, a.height + 50), BG); d = ImageDraw.Draw(r); d.text((PAD, 6), label, font=font(30), fill=NAVY)
    r.paste(a, (0, 50)); r.paste(b, (W - b.width, 50)); return r
rows = [title_bar('箱根湯本：店家入口與旁邊的山牆', '湯本段 2 個入口（標準畫質；同一個鏡頭）'),
        pair('gap_pre_off', 'gap_fix_off', '① 左側加油站入口（s 32～47 m）')]
if os.path.exists(os.path.join(RAW, 'gap_pre_g1_off.png')) and os.path.exists(os.path.join(RAW, 'gap_fix_g1_off.png')):
    rows.append(pair('gap_pre_g1_off', 'gap_fix_g1_off', '② 右側便利商店入口（s 230～245 m）'))
rows += [textrows(['改前：入口旁的山牆一整片空白；人行道、15 cm 路緣石、導盲磚橫過入口，車子開進去車輪會穿過。',
                   '改後：山牆補上木板腰壁、橫木與角柱、有窗框的小窗（有的加木格子）、山尖通風口、雨水管、冷氣室外機、瓦斯表。',
                   '改後：入口前不鋪人行道、路緣石；補的東西車都碰不到，繪圖次數不變。'], 26), foot()]
im = stack(rows, 6)
if im.height > 1920: im = im.crop((0, 0, W, 1920))
save(im, '湯本店家入口_改前改後.png')
