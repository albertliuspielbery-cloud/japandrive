# [1.6.1-PPL] 教學關行人「腳貼地／被撞倒」改前／改後對照（手機直式 ≤1080×1920）：讀 tools/work/ppl161/gnd_b_*.png（改前）、gnd_a_*.png（改後）
# 用法：python3 tools/ppl161/compose_gnd.py → /home/claude/out161/ppl/
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'bear14'))
os.environ['OUT14'] = '/home/claude/out161/ppl'
import board
from board import *
board.DATE = '2026-12-22'
from PIL import Image, ImageDraw
RAW = os.path.join(HERE, '..', 'work', 'ppl161')
def ld(n): return Image.open(os.path.join(RAW, n + '.png')).convert('RGB')
def cell(im, t, col):
    w, h = im.size; s = min(w, h); y0 = max(0, min(h - s, int(h * .44) - s // 2)); im = im.crop(((w - s) // 2, y0, (w - s) // 2 + s, y0 + s))   # 人在畫面高度 22%～65%
    return tag(fitw(im, (W - 6) // 2), t, 34, col, (12, 10))
def pair(k, label):
    a, b = cell(ld('gnd_b_' + k), '改前', RED), cell(ld('gnd_a_' + k), '改後', GRN)
    r = Image.new('RGB', (W, a.height + 50), BG); d = ImageDraw.Draw(r); d.text((PAD, 6), label, font=font(32), fill=NAVY)
    r.paste(a, (0, 50)); r.paste(b, (W - b.width, 50)); return r
im = stack([title_bar('教學關行人：腳貼地、被撞倒的樣子', '岐阜斑馬線的行人（同一個人、同一個鏡頭；側面低機位看腳）'),
            pair('walk', '① 走路中（舊的行人每一步會往上跳 0～5 cm，新人形跟著浮起來）'),
            pair('down', '② 被撞倒（改前：站著浮在 20 cm 高；改後：側躺在地上）'),
            textrows(['改後：人形的腳一律貼路面（扣掉舊物件的上下跳和 +20 cm），不吃舊物件的抬高。',
                      '被撞倒時側躺在地上（頭倒向離車子遠的那一邊），不血腥；碰撞框照舊 0.3 m。',
                      '市區關卡原本的行人（p1、p2…）一起修。'], 27), foot()], 6)
if im.height > 1920: im = im.crop((0, 0, W, 1920))
save(im, '教學關行人_貼地與倒地_改前改後.png')
