# [1.3-UIMOCK] 改前／改後對照圖與總覽（手機直式看得清楚：寬 1080、字大）
# 用法：python3 tools/mock13/compose.py <改前截圖資料夾> <設計稿截圖資料夾> <輸出資料夾>
import sys, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter

NOW, MK, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
os.makedirs(OUT, exist_ok=True)
FD = os.environ.get('CJK_FONT_DIR', '/usr/share/fonts/opentype/noto')
def F(sz, w='Bold'): return ImageFont.truetype(os.path.join(FD, 'NotoSansCJK-%s.ttc' % w), sz, index=3)
BG, CARD, FG, MUT, Y, PINK, RED, OK = '#0b131b', '#13202c', '#eef3f7', '#a9bccb', '#ffd100', '#ff4fd8', '#ff5b4f', '#6fd6a0'
W = 1080

def wrap(d, text, font, width):
    lines, cur = [], ''
    for ch in text:
        if ch == '\n': lines.append(cur); cur = ''; continue
        if d.textlength(cur + ch, font=font) > width: lines.append(cur); cur = ch
        else: cur += ch
    if cur: lines.append(cur)
    return lines

def shot(path, w):
    im = Image.open(path).convert('RGB')
    h = round(im.height * w / im.width)
    return im.resize((w, h), Image.LANCZOS)

def framed(im, color='#3a4b5a', r=26, bw=4):
    # 手機外框：圓角＋細框
    w, h = im.size
    out = Image.new('RGBA', (w + bw * 2, h + bw * 2), (0, 0, 0, 0))
    m = Image.new('L', (w, h), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, w - 1, h - 1), r, fill=255)
    ImageDraw.Draw(out).rounded_rectangle((0, 0, w + bw * 2 - 1, h + bw * 2 - 1), r + bw, fill=color)
    out.paste(im, (bw, bw), m)
    return out

def badge(d, x, y, n, r=26):
    d.ellipse((x - r, y - r, x + r, y + r), fill=PINK, outline='white', width=4)
    t = str(n); f = F(30)
    d.text((x - d.textlength(t, font=f) / 2, y - 21), t, font=f, fill='white')

class Board:
    def __init__(s): s.parts = []; s.h = 0
    def add(s, h, fn): s.parts.append((s.h, h, fn)); s.h += h
    def render(s, path):
        im = Image.new('RGB', (W, s.h + 40), BG); d = ImageDraw.Draw(im)
        for y, h, fn in s.parts: fn(im, d, y)
        im.save(path, optimize=True); print('wrote', path, im.size)

def title_block(b, num, title, sub):
    f1, f2 = F(56), F(32, 'Regular')
    dd = ImageDraw.Draw(Image.new('RGB', (10, 10)))
    sl = wrap(dd, sub, f2, W - 80)
    h = 50 + 70 + len(sl) * 46 + 20
    def fn(im, d, y):
        d.rectangle((0, y, W, y + h), fill='#101c27')
        d.text((40, y + 36), num + ' ' + title, font=f1, fill=FG)
        for i, l in enumerate(sl): d.text((40, y + 120 + i * 46), l, font=f2, fill=MUT)
    b.add(h, fn)

def pair(b, before, after, lb='改前', la='改後（建議方案）', marks=(), mscale=1.0, gap=24):
    cw = (W - 80 - gap) // 2
    A, B = shot(before, cw), shot(after, cw)
    k = cw / 390.0 * mscale
    h = 70 + max(A.height, B.height) + 30
    def fn(im, d, y):
        f = F(40)
        d.text((40, y + 6), lb, font=f, fill=MUT)
        d.text((40 + cw + gap, y + 6), la, font=f, fill=Y)
        a = framed(A); bb = framed(B, Y)
        im.paste(a, (36, y + 66), a); im.paste(bb, (36 + cw + gap, y + 66), bb)
        for n, (mx, my) in enumerate(marks, 1): badge(d, 40 + cw + gap + mx * k, y + 70 + my * k, n)
    b.add(h, fn)

def wide(b, path, label, marks=(), col=Y, scale_base=844.0):
    im0 = shot(path, W - 80)
    k = (W - 80) / scale_base
    h = 64 + im0.height + 30
    def fn(im, d, y):
        d.text((40, y + 4), label, font=F(36), fill=col)
        a = framed(im0, col if col == Y else '#3a4b5a', r=20)
        im.paste(a, (36, y + 58), a)
        for n, (mx, my) in enumerate(marks, 1): badge(d, 40 + mx * k, y + 62 + my * k, n)
    b.add(h, fn)

def bullets(b, items, head=None, color=FG, numbered=True, start=1):
    f = F(33, 'Regular'); fb = F(36)
    dd = ImageDraw.Draw(Image.new('RGB', (10, 10)))
    lines = []
    for i, t in enumerate(items):
        ls = wrap(dd, t, f, W - 80 - 70)
        lines.append(ls)
    h = (60 if head else 0) + sum(len(l) * 46 + 18 for l in lines) + 20
    def fn(im, d, y):
        yy = y
        if head: d.text((40, yy + 6), head, font=fb, fill=Y); yy += 60
        for i, ls in enumerate(lines):
            if numbered: badge(d, 64, yy + 24, start + i, r=22)
            else: d.ellipse((56, yy + 16, 72, yy + 32), fill=MUT)
            for j, l in enumerate(ls): d.text((110, yy + j * 46), l, font=f, fill=color)
            yy += len(ls) * 46 + 18
    b.add(h, fn)

def thumbs(b, items, label, tw=None):
    # items: [(path, caption)]
    n = len(items); gap = 20
    tw = tw or (W - 80 - gap * (n - 1)) // n
    ims = [shot(p, tw) for p, _ in items]
    f = F(28, 'Regular'); dd = ImageDraw.Draw(Image.new('RGB', (10, 10)))
    caps = [wrap(dd, c, f, tw) for _, c in items]
    h = 60 + max(i.height for i in ims) + 20 + max(len(c) for c in caps) * 38 + 30
    def fn(im, d, y):
        d.text((40, y + 4), label, font=F(36), fill=MUT)
        for i, (a, c) in enumerate(zip(ims, caps)):
            x = 40 + i * (tw + gap); fa = framed(a, r=16, bw=3); im.paste(fa, (x - 3, y + 56), fa)
            for j, l in enumerate(c): d.text((x, y + 66 + a.height + 10 + j * 38), l, font=f, fill=MUT)
    b.add(h, fn)

def spacer(b, h=20): b.add(h, lambda im, d, y: None)

def rule(b):
    b.add(30, lambda im, d, y: d.line((40, y + 15, W - 40, y + 15), fill='#2a3a48', width=3))
