# [1.6.1-PPL] 行人「腳貼地／被撞倒坐在地上」改前／改後對照（手機直式 ≤1080×1920）：讀 tools/work/ppl161/gnd_b_*.png（改前）、gnd_a_*.png（改後）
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
def cell(n, t, col, box):
    return tag(fitw(ld(n).crop(box), (W - 6) // 2), t, 32, col, (12, 10))
def pair(l, r, label, t1, t2, col, box):
    a, b = cell(l, t1, col, box), cell(r, t2, col, box)
    im = Image.new('RGB', (W, a.height + 46), BG); d = ImageDraw.Draw(im); d.text((PAD, 4), label, font=font(29), fill=NAVY)
    im.paste(a, (0, 46)); im.paste(b, (W - b.width, 46)); return im
P1 = (0, 100, 720, 800); P2 = (0, 126, 720, 836); K = (0, 172, 720, 690)
im = stack([title_bar('被撞倒的人：同一個人、坐在地上', '岐阜斑馬線的行人、京都騎腳踏車的人（同一列左右是同一個人）'),
            pair('gnd_b_stand', 'gnd_b_down', '改前：腳浮起來；被撞倒還是站著，浮在 20 cm 高', '改前・站著', '改前・被撞倒', RED, P1),
            pair('gnd_a_stand', 'gnd_a_down', '改後：腳貼路面；側坐在地上、一手撐地、膝蓋彎曲', '改後・站著', '改後・被撞倒', GRN, P2),
            pair('gnd_a_bike', 'gnd_a_bikedown', '改後：騎腳踏車的人、小孩也用同一套', '改後・騎車中', '改後・被撞倒', GRN, K),
            textrows(['人是清醒的、不血腥；手機、紙袋掉在旁邊；鞋子、包包、膚色、衣服都不會換。',
                      '每個人的樣子換了比較穩的算法，所以改前、改後的長相不同。'], 24), foot()], 4)
print(im.height)
if im.height > 1920: im = im.crop((0, 0, W, 1920))
save(im, '教學關行人_貼地與倒地_改前改後.png')
