# [1.4] 設計圖共用：字型、標題列、標籤、文字列、頁尾、直式拼版（每張 ≤1080×1920）
import os, sys, json
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.environ.get('OUT14', '/home/claude/out14/models')
os.makedirs(OUT, exist_ok=True)
FD = os.environ.get('CJK_FONT_DIR', '/usr/share/fonts/opentype/noto')
def font(sz, w='Bold'): return ImageFont.truetype(os.path.join(FD, f'NotoSansCJK-{w}.ttc'), sz, index=3)
W = 1080; PAD = 36; MAXH = 1920; DATE = '2026-12-08'
BG = (243, 244, 246); INK = (24, 28, 34); SUB = (92, 100, 112); NAVY = (20, 30, 46); RED = (200, 40, 36); GRN = (34, 140, 96)

def fitw(im, w): return im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
def crop_h(im, h, cy=.5):
    y0 = max(0, min(im.height - h, int(im.height * cy - h / 2))); return im.crop((0, y0, im.width, y0 + h))
def wrap(d, txt, f, maxw):
    out, cur = [], ''
    for ch in txt:
        if d.textlength(cur + ch, font=f) > maxw and cur: out.append(cur); cur = ch
        else: cur += ch
    if cur: out.append(cur)
    return out
def title_bar(t1, t2=''):
    im = Image.new('RGB', (W, 150 if t2 else 104), NAVY); d = ImageDraw.Draw(im)
    d.text((PAD, 18), t1, font=font(50), fill=(255, 255, 255))
    if t2: d.text((PAD, 92), t2, font=font(28, 'Regular'), fill=(170, 186, 206))
    return im
def tag(im, txt, size=34, col=(20, 26, 36), xy=(16, 14)):
    d = ImageDraw.Draw(im); f = font(size); tw = d.textlength(txt, font=f); x, y = xy
    d.rounded_rectangle([x, y, x + tw + 28, y + size + 22], 12, fill=col); d.text((x + 14, y + 4), txt, font=f, fill=(255, 255, 255)); return im
def textrows(lines, size=31, color=INK, lh=1.42, bullet='・', bg=BG):
    im = Image.new('RGB', (W, 2400), bg); d = ImageDraw.Draw(im); y = 12; f = font(size, 'Regular')
    for ln in lines:
        first = True
        for l in wrap(d, ln, f, W - PAD * 2 - 40):
            d.text((PAD + (0 if first else 36), y), (bullet if first else '') + l, font=f, fill=color); y += int(size * lh); first = False
        y += 4
    return im.crop((0, 0, W, y + 8))
def foot():
    im = Image.new('RGB', (W, 56), NAVY); ImageDraw.Draw(im).text((PAD, 13), '© 2026 星光工作室 Starlight Studio｜原創設計，著作權屬星光工作室｜' + DATE, font=font(23, 'Regular'), fill=(170, 186, 206)); return im
def stack(parts, gap=0, bg=BG):
    h = sum(p.height for p in parts) + gap * (len(parts) - 1); im = Image.new('RGB', (W, h), bg); y = 0
    for p in parts: im.paste(p, ((W - p.width) // 2, y)); y += p.height + gap
    return im
def row(ims, gap=6):
    w = (W - gap * (len(ims) - 1)) // len(ims); ims = [fitw(i, w) for i in ims]; h = min(i.height for i in ims)
    im = Image.new('RGB', (W, h), BG); x = 0
    for i in ims: im.paste(i.crop((0, 0, w, h)), (x, 0)); x += w + gap
    return im
def save(im, fn):
    assert im.width <= 1080 and im.height <= MAXH, (fn, im.size)
    im.save(os.path.join(OUT, fn), optimize=True); print(fn, im.size)

