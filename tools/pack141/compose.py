# [1.4.1-PACK] 給使用者核准的對照圖（直式 ≤1080×1920、繁體中文說明）→ /home/claude/out141/pack/
# 先跑 shots.js before zh、shots.js after zh（輸出在 tools/work/pack141/）
import os, sys, glob
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, '..', 'work', 'pack141')
OUT = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/out141/pack'
os.makedirs(OUT, exist_ok=True)
FD = os.environ.get('CJK_FONT_DIR', '/usr/share/fonts/opentype/noto')
def font(sz, bold=False):
    return ImageFont.truetype(os.path.join(FD, 'NotoSansCJK-Bold.ttc' if bold else 'NotoSansCJK-Regular.ttc'), sz, index=3)  # index 3 = TC
W, H = 1080, 1920
BG, INK, MUT, Y = (14, 24, 34), (240, 244, 248), (170, 186, 200), (255, 209, 0)

def board(title, sub):
    im = Image.new('RGB', (W, H), BG); d = ImageDraw.Draw(im)
    d.text((48, 40), title, font=font(52, True), fill=INK)
    y = 118
    for ln in sub:
        d.text((48, y), ln, font=font(30), fill=MUT); y += 44
    return im, d, y + 16

def fit(img, w, h):
    s = min(w / img.width, h / img.height)
    return img.resize((max(1, int(img.width * s)), max(1, int(img.height * s))), Image.LANCZOS)

# 1. 大補帖標題列 改前／改後
b, a = Image.open(os.path.join(SRC, 'before_zh_book.png')), Image.open(os.path.join(SRC, 'after_zh_book.png'))
crop = lambda im: im.crop((0, 0, im.width, int(im.width * 0.78)))
im, d, y = board('大補帖標題列：改前／改後', ['在標題列正下方加一顆小按鈕「出國懶人包」，', '點了打開懶人包預覽，可存成 PDF 或圖片。'])
for lab, src in (('改前', b), ('改後', a)):
    d.text((48, y), lab, font=font(40, True), fill=Y); y += 60
    p = fit(crop(src), W - 96, 760); im.paste(p, (48, y)); y += p.height + 30
im.save(os.path.join(OUT, '01_大補帖標題列_改前改後.png'))

# 2、3. 懶人包頁面（中文）：第 1 頁、出處頁（最後一頁）
pages = sorted(glob.glob(os.path.join(SRC, 'page_zh_*.png')), key=lambda f: int(f.rsplit('_', 1)[1].split('.')[0]))
n = len(pages)
for idx, (name, cap) in enumerate((('02_懶人包_第1頁.png', ['第 1 頁：緊急電話＋和台灣不同的規則（從大補帖自動整理）']),
                                    ('03_懶人包_出處頁.png', ['第 %d 頁（最後一頁）：出處、整理日期、免責說明、下載 QR 碼' % n]))):
    src = Image.open(pages[0 if idx == 0 else -1])
    im, d, y = board('出國懶人包（共 %d 頁）' % n, cap)
    p = fit(src, W - 40, H - y - 24); im.paste(p, ((W - p.width) // 2, y))
    im.save(os.path.join(OUT, name))

# 4. 預覽畫面（點按鈕後）
s = Image.open(os.path.join(SRC, 'after_zh_sheet.png'))
im, d, y = board('懶人包預覽畫面', ['上面兩顆：儲存或分享 PDF／存成圖片；下面是每一頁的預覽。', '（這張是網頁版；App 版按鈕下的說明是「在分享面板選…」）'])
p = fit(s, W - 96, H - y - 24); im.paste(p, ((W - p.width) // 2, y))
im.save(os.path.join(OUT, '04_懶人包預覽畫面.png'))
print('ok', OUT, n)
