# [1.4-PED] 路人改前／改後（手機直式，≤1080×1920）：讀 tools/work/ped14/（shots.js：改前 tag＝b，改後 tag＝a）
# 用法：python3 tools/ped14/compose.py（輸出 /home/claude/out14/models/路人_改前改後.png）
import os, sys, json
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'bear14'))
from board import *
RAW = os.path.join(HERE, '..', 'work', 'ped14')
def ld(n): return Image.open(os.path.join(RAW, n + '.png')).convert('RGB')
CW = 534
def pair(title, a, b, crop=None, h=None):
    A, B = ld(a), ld(b)
    if crop: A, B = A.crop(crop), B.crop(crop)
    A, B = fitw(A, CW), fitw(B, CW)
    if h: A, B = A.crop((0, 0, CW, h)), B.crop((0, 0, CW, h))
    r = Image.new('RGB', (W, A.height + 42), BG); d = ImageDraw.Draw(r); d.text((PAD, 4), title, font=font(29), fill=NAVY)
    r.paste(A, (0, 42)); r.paste(B, (W - CW, 42)); return r
lab = Image.new('RGB', (W, 54), BG); d = ImageDraw.Draw(lab); d.text((210, 2), '改前', font=font(40), fill=RED); d.text((W - CW + 210, 2), '改後', font=font(40), fill=GRN)
rows = [pair('標準畫質：腳下加柔和的接地陰影', 'b_off_near', 'a_off_near'),
        pair('標準畫質（放大腳下）', 'b_off_near', 'a_off_near', crop=(0, 330, 760, 602)),
        pair('高畫質：髮型、帽子、包包、看手機、身高、配色不再一樣', 'b_on_near', 'a_on_near'),
        pair('極高（傍晚斜陽）：離車最近的 12 人真的投影，其他人柔影', 'b_ultra_dusk', 'a_ultra_dusk')]
txt = textrows(['全遊戲的人形（市區行人、路邊人群、事件行人）都套用；柔影全部 1 個 draw call。', '標準／高畫質的人不再進太陽陰影（原本 55 m 內每種人都畫一次陰影），改成柔影；極高只留最近 12 人投影。'], 24)
im = stack([title_bar('路人：改前／改後', '同一群人、同一個鏡頭（市區路口關）'), lab, *rows, txt, foot()], 4)
save(im, '路人_改前改後.png')
