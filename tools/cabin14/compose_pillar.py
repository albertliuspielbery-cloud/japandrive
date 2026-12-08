# [1.4-CABIN] A 柱改前／改後（手機直式，≤1080×1920）：改前＝設計圖階段的方塊柱（new_ultra_*），北辰＝1.3 原本的柱（now_ultra_*），改後＝實作（fin_ultra_*）
# 用法：python3 tools/cabin14/compose_pillar.py（輸出 /home/claude/out14/models/A柱_改前改後.png）
import os, sys
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'bear14'))
from board import *
RAW = os.path.join(HERE, '..', 'work', 'cabin14')
def ld(n): return Image.open(os.path.join(RAW, n + '.png')).convert('RGB')
NAME = {'kei': '輕自動車（黃牌）', 'alphard': '大型豪華保母車', 'noah': '中型保母車（7–8 人）', 'hokushin': '北辰 HOKUSHIN'}
BEFORE = {'kei': 'new_ultra_kei_main', 'alphard': 'new_ultra_alphard_main', 'noah': 'new_ultra_noah_main', 'hokushin': 'now_ultra_hokushin_main'}
CW, CH = 534, 330
def crop(n):   # 右半邊（駕駛側 A 柱＋三角窗）放大
    im = ld(n); w, h = im.size; c = im.crop((int(w * .47), 0, w, int(h * .86))); return c.resize((CW, CH), Image.LANCZOS)
rows = []
for car in ['kei', 'alphard', 'noah', 'hokushin']:
    r = Image.new('RGB', (W, CH + 44), BG); d = ImageDraw.Draw(r); d.text((PAD, 4), NAME[car], font=font(30), fill=NAVY)
    r.paste(crop(BEFORE[car]), (0, 44)); r.paste(crop('fin_ultra_' + car + '_main'), (W - CW, 44)); rows.append(r)
lab = Image.new('RGB', (W, 54), BG); d = ImageDraw.Draw(lab); d.text((210, 2), '改前', font=font(40), fill=RED); d.text((W - CW + 210, 2), '改後', font=font(40), fill=GRN)
txt = textrows(['改後：每台車用自己內飾同色系的深色布料；下粗上細、往車內微彎；正面亮、靠車門那側漸暗、靠擋風玻璃一側一條淡淡的反光；三角窗的框一起換成細的。只在高畫質／極高（標準畫質不變）。'], 25)
im = stack([title_bar('車內 A 柱：改前／改後', '高畫質以上的車內視角（右側＝駕駛座那側的 A 柱與三角窗）'), txt, lab, *rows, foot()], 4)
save(im, 'A柱_改前改後.png')
