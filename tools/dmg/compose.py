# [1.3-DMG] 改前／改後對照圖（直式，手機看）：python3 tools/dmg/compose.py [輸出資料夾]
# 讀 tools/work/dmg/raw/before_*.png、after_*.png
import os, sys
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__))
RAW = os.path.join(HERE, '..', 'work', 'dmg', 'raw')
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '..', 'work', 'dmg')
os.makedirs(OUT, exist_ok=True)
FD = os.environ.get('CJK_FONT_DIR', '/usr/share/fonts/opentype/noto')
fB = lambda s: ImageFont.truetype(os.path.join(FD, 'NotoSansCJK-Bold.ttc'), s, index=3)  # TC
fR = lambda s: ImageFont.truetype(os.path.join(FD, 'NotoSansCJK-Regular.ttc'), s, index=3)
SC = [('scrape', '1 側面擦撞：刮痕與掉漆', '改後：擦過的地方留下刮痕、露出底漆'),
      ('rear', '2 追撞前車：對方車尾凹＋尾燈破', '改後：被撞的車也會凹，尾燈罩碎裂變暗'),
      ('night', '3 夜間：撞破的車燈不再發光', '改後：撞破的頭燈、尾燈不亮，光暈也消失')]
for key, title, note in SC:
    a, b = os.path.join(RAW, 'before_' + key + '.png'), os.path.join(RAW, 'after_' + key + '.png')
    if not (os.path.exists(a) and os.path.exists(b)):
        print('skip', key); continue
    A, B = Image.open(a).convert('RGB'), Image.open(b).convert('RGB')
    W = A.width; pad = 28; hh = 150; lab = 96
    H = hh + (lab + A.height) * 2 + pad * 3 + 90
    im = Image.new('RGB', (W, H), (14, 18, 24)); d = ImageDraw.Draw(im)
    d.text((pad, 34), title, font=fB(54), fill=(255, 255, 255))
    y = hh
    for lbl, img, col in (('改前', A, (190, 198, 206)), ('改後', B, (255, 210, 0))):
        d.rounded_rectangle((pad, y + 14, pad + 170, y + lab - 8), 16, fill=col)
        d.text((pad + 30, y + 18), lbl, font=fB(52), fill=(14, 18, 24))
        y += lab; im.paste(img, (0, y)); y += img.height + pad
    d.text((pad, y + 4), note, font=fR(34), fill=(220, 226, 232))
    p = os.path.join(OUT, key + '_改前改後.png'); im.save(p, optimize=True); print(p, im.size)
