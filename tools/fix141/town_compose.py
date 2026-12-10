# [1.4.1-WARM] 任務 C：市區、交通規則（標準畫質）路口街廓 改前／改後（每張 ≤1080×1920 直式）
# 用法：python3 tools/fix141/town_compose.py [shots 資料夾（預設 tools/work/fix141）] [輸出（預設 /home/claude/out141/town）]
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'bear14'))
SH = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '..', 'work', 'fix141')
os.environ['OUT14'] = sys.argv[2] if len(sys.argv) > 2 else '/home/claude/out141/town'
import board as B
from PIL import Image, ImageDraw
B.DATE = '2026-12-10'
CW = 537

def cell(tag, fn, y0, y1):
    im = Image.open(os.path.join(SH, tag, fn)).convert('RGB')
    return B.fitw(im.crop((0, y0, im.width, y1)), CW)

def board(title, sub, rows, notes, fn):
    parts = [B.title_bar(title, sub)]
    hdr = Image.new('RGB', (B.W, 64), B.BG); d = ImageDraw.Draw(hdr)
    for i, (t, c) in enumerate([('改前', B.SUB), ('改後', B.GRN)]):
        x = i * (CW + 6); d.rounded_rectangle([x + 8, 8, x + CW - 8, 58], 10, fill=c); f = B.font(32)
        d.text((x + CW / 2 - d.textlength(t, font=f) / 2, 12), t, font=f, fill=(255, 255, 255))
    parts.append(hdr)
    for (lab, fa, box) in rows:
        a = cell('townB', fa, *box); b = cell('townA', fa, *box); h = min(a.height, b.height)
        B.tag(a, lab, 26, (64, 76, 96), (10, 10)); B.tag(b, lab, 26, (64, 76, 96), (10, 10))
        r = Image.new('RGB', (B.W, h), B.BG); r.paste(a.crop((0, 0, CW, h)), (0, 0)); r.paste(b.crop((0, 0, CW, h)), (CW + 6, 0)); parts.append(r)
    parts.append(B.textrows(notes, 28)); parts.append(B.foot())
    im = B.stack(parts, 6)
    if im.height > B.MAXH: raise SystemExit(f'{fn} too tall {im.height}')
    B.save(im, fn)

board('路口街廓：市區、交通規則（標準畫質）', '白天，開到右轉路口前約 40 m（同一個位置、同一個鏡頭）',
      [('市區・右轉路口', 'off_ctDh.png', (150, 760)), ('交通規則・右轉路口', 'off_rlDh.png', (150, 760))],
      ['高畫質本來就有的路口街廓（人行道、延長的街道、四個方向兩側的房子），標準畫質也建；跟沖繩一樣用簡單樓房、合成 1 個網格。',
       '房子看得到才撞得到（碰撞盒跟沖繩同一個規則）。',
       '效能：路口附近多 1 個 draw call；三角形 市區 +8,404、交通規則 +6,688（只有路口在畫面裡時）。'], 'TOWN_1_市區與交通規則_白天.png')

board('路口街廓：市區左轉路口／夜裡（標準畫質）', '上：市區左轉路口（白天）　下：市區右轉路口（夜裡）',
      [('市區・左轉路口', 'off_ctD2.png', (150, 760)), ('市區・夜裡', 'off_ctN.png', (150, 760))],
      ['夜裡房子跟沖繩一樣變暗（牆色 ×0.55）；牆是淺色，所以比旁邊原本的深色木造房子亮一些，跟高畫質夜裡的淺色房子差不多。',
       '不投影、不收影，沒有招牌細節。'], 'TOWN_2_市區左轉與夜裡.png')
