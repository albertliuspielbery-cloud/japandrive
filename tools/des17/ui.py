# [1.7] 新玩法設計示意圖共用：手機畫面（App 介面風格）＋設計板（標題列、手機框、說明、頁尾）
# 只用 PIL 合成：底圖用既有遊戲截圖（tools/work 或其他 worktree 的 raw），沒有現成畫面的場景用多邊形手繪示意（會在圖上標「手繪示意」）。
import os, math
from PIL import Image, ImageDraw, ImageFont, ImageFilter

FD = '/usr/share/fonts/opentype/noto'
OUT = os.environ.get('OUT17', '/home/claude/out17/des')
os.makedirs(OUT, exist_ok=True)
DATE = '2026-12-22'
_fc = {}
def font(sz, w='Bold', jp=False):
    k = (sz, w, jp)
    if k not in _fc: _fc[k] = ImageFont.truetype(os.path.join(FD, f'NotoSansCJK-{w}.ttc'), sz, index=0 if jp else 3)
    return _fc[k]

# App 色票（取自 1.6 實機截圖）
BG0 = (14, 24, 34); PANEL = (29, 38, 48); PANEL2 = (38, 48, 59); LINE = (58, 72, 88)
YEL = (255, 209, 0); YEL2 = (242, 194, 0); YELT = (232, 190, 40); RED = (255, 91, 79); RED2 = (216, 50, 43)
GRN = (46, 160, 110); GRN2 = (46, 107, 96); WHITE = (238, 243, 247); MUTE = (150, 162, 176); BLUE = (64, 140, 230)
INK = (24, 28, 34); SUB = (92, 100, 112); NAVY = (20, 30, 46); LBG = (243, 244, 246)

S = 2                      # 手機邏輯座標 430×932 → 860×1864
PW, PH = 430, 932

def P(v): return int(round(v * S))

class Ph:
    """一支手機畫面（直拿 430×932 或橫拿 932×430，邏輯座標）"""
    def __init__(self, land=False, bg=BG0):
        self.w, self.h = (932, 430) if land else (430, 932)
        self.im = Image.new('RGBA', (P(self.w), P(self.h)), bg + (255,))
    # ---- 底圖
    def photo(self, path, box=None, cover=True, dark=0.0, blur=0, y_off=0.5, x_off=0.5):
        im = Image.open(path).convert('RGB')
        if box: im = im.crop(box)
        W, H = self.im.size
        k = max(W / im.width, H / im.height) if cover else min(W / im.width, H / im.height)
        im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
        x0 = int((im.width - W) * x_off); y0 = int((im.height - H) * y_off)
        im = im.crop((x0, y0, x0 + W, y0 + H))
        if blur: im = im.filter(ImageFilter.GaussianBlur(blur))
        if dark: im = Image.blend(im, Image.new('RGB', im.size, BG0), dark)
        self.im.paste(im, (0, 0)); return self
    def paste(self, im, xy, w=None):
        im = im.convert('RGBA')
        if w: im = im.resize((P(w), round(im.height * P(w) / im.width)), Image.LANCZOS)
        self.im.alpha_composite(im, (P(xy[0]), P(xy[1]))); return im.size[1] / S
    # ---- 基本圖形（可半透明）
    def _layer(self): return Image.new('RGBA', self.im.size, (0, 0, 0, 0))
    def rr(self, box, r=12, fill=None, ol=None, wd=1.5, a=255):
        L = self._layer(); d = ImageDraw.Draw(L)
        f = (fill + (a,)) if fill and len(fill) == 3 else fill
        o = (ol + (255,)) if ol and len(ol) == 3 else ol
        d.rounded_rectangle([P(box[0]), P(box[1]), P(box[2]), P(box[3])], P(r), fill=f, outline=o, width=P(wd) if ol else 0)
        self.im.alpha_composite(L); return self
    def poly(self, pts, fill, a=255, ol=None, wd=1.5):
        L = self._layer(); d = ImageDraw.Draw(L)
        d.polygon([(P(x), P(y)) for x, y in pts], fill=fill + (a,) if len(fill) == 3 else fill, outline=(ol + (255,)) if ol else None, width=P(wd) if ol else 0)
        self.im.alpha_composite(L); return self
    def line(self, pts, col, wd=2, a=255):
        L = self._layer(); d = ImageDraw.Draw(L)
        d.line([(P(x), P(y)) for x, y in pts], fill=col + (a,), width=P(wd), joint='curve'); self.im.alpha_composite(L); return self
    def circ(self, c, r, fill=None, ol=None, wd=2, a=255):
        L = self._layer(); d = ImageDraw.Draw(L); x, y = c
        d.ellipse([P(x - r), P(y - r), P(x + r), P(y + r)], fill=(fill + (a,)) if fill else None, outline=(ol + (255,)) if ol else None, width=P(wd) if ol else 0)
        self.im.alpha_composite(L); return self
    def grad(self, box, c0, c1, a0=255, a1=255):
        x0, y0, x1, y1 = [P(v) for v in box]; L = self._layer(); d = ImageDraw.Draw(L)
        for y in range(y0, y1):
            t = (y - y0) / max(1, y1 - y0 - 1)
            d.line([(x0, y), (x1, y)], fill=tuple(int(c0[i] + (c1[i] - c0[i]) * t) for i in range(3)) + (int(a0 + (a1 - a0) * t),))
        self.im.alpha_composite(L); return self
    # ---- 文字
    def tx(self, xy, s, sz=16, col=WHITE, w='Bold', jp=False, anchor='la', a=255):
        L = self._layer(); d = ImageDraw.Draw(L)
        d.text((P(xy[0]), P(xy[1])), s, font=font(P(sz), w, jp), fill=col + (a,), anchor=anchor); self.im.alpha_composite(L)
        return d.textlength(s, font=font(P(sz), w, jp)) / S
    def tlen(self, s, sz=16, w='Bold', jp=False):
        return ImageDraw.Draw(self.im).textlength(s, font=font(P(sz), w, jp)) / S
    def wrap(self, xy, s, maxw, sz=15, col=WHITE, w='Regular', jp=False, lh=1.45, rich=None):
        """自動換行；rich={'字串':顏色} 讓某些詞上色（逐字比對）。回傳結束 y"""
        x0, y = xy; lines = []; cur = ''
        f = font(P(sz), w, jp); d = ImageDraw.Draw(self.im)
        for ch in s:
            if ch == '\n': lines.append(cur); cur = ''; continue
            if d.textlength(cur + ch, font=f) / S > maxw and cur: lines.append(cur); cur = ch
            else: cur += ch
        if cur: lines.append(cur)
        for ln in lines:
            if rich:
                x = x0; i = 0
                while i < len(ln):
                    hit = None
                    for k, c in rich.items():
                        if ln.startswith(k, i): hit = (k, c); break
                    if hit: x += self.tx((x, y), hit[0], sz, hit[1], 'Bold', jp); i += len(hit[0])
                    else: x += self.tx((x, y), ln[i], sz, col, w, jp); i += 1
            else: self.tx((x0, y), ln, sz, col, w, jp)
            y += sz * lh
        return y
    # ---- 元件
    def btn(self, box, label, kind='dark', sz=17, sub=None):
        fill, tc, ol = {'yel': (YEL, INK, None), 'dark': (PANEL2, WHITE, LINE), 'red': (RED, WHITE, None), 'grn': (GRN2, WHITE, None),
                        'ghost': (BG0, WHITE, LINE), 'blue': (BLUE, WHITE, None)}[kind]
        self.rr(box, 14, fill, ol, 1.5)
        cx = (box[0] + box[2]) / 2; cy = (box[1] + box[3]) / 2
        if sub: self.tx((cx, cy - 2), label, sz, tc, anchor='mb'); self.tx((cx, cy + 3), sub, sz * .72, tc, 'Regular', anchor='mt')
        else: self.tx((cx, cy), label, sz, tc, anchor='mm')
    def chip(self, xy, s, bg=YEL, fg=INK, sz=12, jp=False, pad=8):
        w = self.tlen(s, sz, jp=jp) + pad * 2; x, y = xy
        self.rr((x, y, x + w, y + sz + 10), 7, bg); self.tx((x + pad, y + 5 + sz / 2), s, sz, fg, jp=jp, anchor='lm'); return w
    def seg(self, box, items, on=0, sz=14):
        x0, y0, x1, y1 = box; n = len(items); w = (x1 - x0) / n
        self.rr(box, 10, PANEL2, LINE)
        for i, s in enumerate(items):
            if i == on: self.rr((x0 + i * w + 3, y0 + 3, x0 + (i + 1) * w - 3, y1 - 3), 8, YEL)
            self.tx((x0 + (i + .5) * w, (y0 + y1) / 2), s, sz, INK if i == on else WHITE, anchor='mm')
    def header(self, small, title, close=True, h=96):
        self.rr((0, 0, self.w, h), 0, BG0)
        self.tx((24, 18), small, 13, YEL); self.tx((24, 40), title, 26)
        if close: self.rr((self.w - 132, 16, self.w - 16, 74), 29, (36, 56, 74), (70, 92, 116), 1.5); self.tx((self.w - 74, 45), '× 關閉', 17, anchor='mm')
    def progress(self, box, t, label):
        x0, y0, x1, y1 = box; self.rr(box, (y1 - y0) / 2, (35, 39, 44)); self.rr((x0, y0, x0 + (x1 - x0) * t, y1), (y1 - y0) / 2, GRN2)
        self.tx(((x0 + x1) / 2, (y0 + y1) / 2), label, 15, anchor='mm')
    # ---- 駕駛 HUD（直拿）
    def hud(self, kmh=32, gear='D', surf='乾燥柏油', lvl='關卡', remain='剩 1.2 km', a=225, controls=True, top=True):
        if top:
            x = 83
            for lab, wdt, hl in [('視角', 46, False), ('聲音：開', 66, True), ('', 42, False), ('⋯', 42, False)]:
                self.rr((x, 6, x + wdt, 50), 8, (38, 48, 59), YEL if hl else None, 1.5, a=a)
                if lab: self.tx((x + wdt / 2, 28), lab, 13, YEL if hl else WHITE, anchor='mm')
                else: self.rr((x + 15, 19, x + 19, 37), 1, WHITE); self.rr((x + 23, 19, x + 27, 37), 1, WHITE)
                x += wdt + 4
            self.rr((12, 66, 162, 106), 12, (38, 48, 59), a=a)
            self.tx((28, 86), str(kmh), 24, anchor='lm'); self.tx((62, 86), 'km/h', 10, anchor='lm'); self.tx((92, 86), gear, 13, YEL, anchor='lm'); self.tx((104, 86), surf, 11, (190, 198, 206), 'Regular', anchor='lm')
            self.rr((12, 112, 150, 158), 12, (38, 48, 59), a=a)
            self.tx((22, 126), lvl, 12, anchor='lm'); self.tx((22, 145), remain, 10.5, (200, 206, 212), 'Regular', anchor='lm')
            self.rr((24, 151, 140, 154), 1, LINE); self.rr((24, 151, 50, 154), 1, YEL)
            self.rr((266, 66, 418, 112), 10, (38, 48, 59), (80, 92, 104), 1, a=a)
            for i, g in enumerate('RDB'):
                if g == gear: self.rr((266 + i * 50.6 + 2, 68, 266 + (i + 1) * 50.6 - 2, 110), 8, (238, 242, 246))
                self.tx((266 + (i + .5) * 50.6, 89), g, 15, INK if g == gear else (150, 160, 170), anchor='mm')
        if controls:
            self.circ((78, 856), 62, (90, 100, 110), (230, 235, 240), 2, a=90)
            self.circ((78, 856), 36, None, (245, 248, 250), 5); self.line([(42, 856), (114, 856)], (245, 248, 250), 5); self.line([(78, 856), (78, 892)], (245, 248, 250), 5)
            self.circ((78, 856), 7, (245, 248, 250)); self.rr((74, 816, 82, 824), 2, YEL)
            for x0, lab, col in [(270, '煞車', (232, 120, 130)), (350, '油門 ↑', (120, 210, 170))]:
                self.rr((x0, 800, x0 + 68, 920), 14, col, (255, 255, 255), 1.2, a=110)
                self.tx((x0 + 34, 814), lab, 12, anchor='mm'); self.tx((x0 + 56, 842), '重', 11, anchor='rm'); self.tx((x0 + 56, 878), '輕', 11, anchor='rm')
    def hud_land(self, kmh=18, gear='D', lvl='關卡', remain='剩 0.8 km', a=215):
        """橫拿 HUD（932×430）：上緣工具列、左上速度、右上檔位、左下方向盤、右下踏板"""
        x = 330
        for lab, wdt, hl in [('視角', 46, False), ('聲音：開', 66, True), ('', 42, False), ('⋯', 42, False)]:
            self.rr((x, 6, x + wdt, 46), 8, (38, 48, 59), YEL if hl else None, 1.5, a=a)
            if lab: self.tx((x + wdt / 2, 26), lab, 12.5, YEL if hl else WHITE, anchor='mm')
            else: self.rr((x + 15, 17, x + 19, 35), 1, WHITE); self.rr((x + 23, 17, x + 27, 35), 1, WHITE)
            x += wdt + 4
        self.rr((12, 8, 162, 46), 12, (38, 48, 59), a=a)
        self.tx((28, 27), str(kmh), 22, anchor='lm'); self.tx((60, 27), 'km/h', 10, anchor='lm'); self.tx((90, 27), gear, 13, YEL, anchor='lm')
        self.rr((12, 52, 150, 94), 12, (38, 48, 59), a=a); self.tx((22, 65), lvl, 12, anchor='lm'); self.tx((22, 83), remain, 10.5, (200, 206, 212), 'Regular', anchor='lm')
        self.rr((768, 8, 920, 50), 10, (38, 48, 59), (80, 92, 104), 1, a=a)
        for i, g in enumerate('RDB'):
            if g == gear: self.rr((768 + i * 50.6 + 2, 10, 768 + (i + 1) * 50.6 - 2, 48), 8, (238, 242, 246))
            self.tx((768 + (i + .5) * 50.6, 29), g, 15, INK if g == gear else (150, 160, 170), anchor='mm')
        self.circ((74, 360), 56, (90, 100, 110), (230, 235, 240), 2, a=90)
        self.circ((74, 360), 32, None, (245, 248, 250), 4.5); self.line([(42, 360), (106, 360)], (245, 248, 250), 4.5); self.line([(74, 360), (74, 392)], (245, 248, 250), 4.5)
        self.circ((74, 360), 6, (245, 248, 250))
        for x0, lab, col in [(774, '煞車', (232, 120, 130)), (850, '油門 ↑', (120, 210, 170))]:
            self.rr((x0, 300, x0 + 66, 418), 14, col, (255, 255, 255), 1.2, a=110); self.tx((x0 + 33, 314), lab, 12, anchor='mm')
    def scrim(self, a=150, col=BG0, box=None):
        box = box or (0, 0, self.w, self.h); self.rr(box, 0, col, a=a)
    def coach(self, y, s, sub=None, col=YEL):
        """教練提示條（上緣半透明、左側色條）"""
        h = 34 if not sub else 54
        self.rr((12, y, self.w - 12, y + h), 10, (16, 24, 32), a=215); self.rr((12, y, 18, y + h), 3, col)
        self.tx((28, y + 17), s, 13.5, WHITE, anchor='lm')
        if sub: self.tx((28, y + 38), sub, 11.5, MUTE, 'Regular', anchor='lm')
    def ring_mark(self, c, r, col, label=None, wd=3.5, fill_a=0):
        if fill_a: self.circ(c, r, col, a=fill_a)
        self.circ(c, r, None, col, wd)
        if label: self.chip((c[0] - self.tlen(label, 11.5) / 2 - 7, c[1] + r + 4), label, col, INK if col in (YEL, GRN, (120, 220, 150)) else WHITE, 11.5)
    def spk(self, c, r=8, col=INK):
        x, y = c; self.poly([(x - r, y - r * .38), (x - r * .45, y - r * .38), (x + r * .15, y - r * .9), (x + r * .15, y + r * .9), (x - r * .45, y + r * .38), (x - r, y + r * .38)], col)
        L = self._layer(); d = ImageDraw.Draw(L)
        for k in (.55, .95): d.arc([P(x + r * .1 - r * k), P(y - r * k), P(x + r * .1 + r * k), P(y + r * k)], -50, 50, fill=col + (255,), width=P(max(1.2, r * .16)))
        self.im.alpha_composite(L)
    def image(self):
        return self.im.convert('RGB')

def arrow_turn(ph, box, kind='L', col=WHITE, wd=10):
    """日本車用導航風格的轉向箭頭：L 左轉、R 右轉、S 直走、SL 斜左、SR 斜右、U 迴轉"""
    x0, y0, x1, y1 = box; cx = (x0 + x1) / 2; bw = wd
    if kind == 'S':
        hs = min(14, (x1 - x0) * .3)
        ph.line([(cx, y1), (cx, y0 + hs)], col, bw); ph.poly([(cx - hs, y0 + hs * 1.2), (cx + hs, y0 + hs * 1.2), (cx, y0)], col); return
    sgn = -1 if kind in ('L', 'SL') else 1
    if kind in ('L', 'R'):
        my = y0 + (y1 - y0) * .42
        ph.line([(cx, y1), (cx, my), (cx + sgn * (x1 - x0) * .3, my)], col, bw)
        tx = cx + sgn * (x1 - x0) * .48; hs = min(16, (x1 - x0) * .3)
        ph.poly([(tx, my), (tx - sgn * hs, my - hs * .9), (tx - sgn * hs, my + hs * .9)], col)
    elif kind in ('SL', 'SR'):
        my = y0 + (y1 - y0) * .55; ex, ey = cx + sgn * (x1 - x0) * .36, y0 + 14
        ph.line([(cx, y1), (cx, my), (ex, ey + 6)], col, bw)
        ph.poly([(ex + sgn * 6, ey - 4), (ex - sgn * 16, ey + 2), (ex + sgn * 2, ey + 20)], col)

# ===================== 設計板 =====================
W = 1080; PAD = 36; MAXH = 1920
def bfont(sz, w='Bold'): return font(sz, w)
def fitw(im, w): return im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
def title_bar(t1, t2=''):
    im = Image.new('RGB', (W, 150 if t2 else 104), NAVY); d = ImageDraw.Draw(im)
    d.text((PAD, 18), t1, font=bfont(50), fill=(255, 255, 255))
    if t2: d.text((PAD, 92), t2, font=bfont(27, 'Regular'), fill=(170, 186, 206))
    return im
def phone_frame(ph_img, w, label=None, lab_col=(20, 26, 36)):
    """手機框：圓角＋細邊；label 是框上方的小標籤（不蓋到畫面）"""
    im = fitw(ph_img, w - 12); top = 56 if label else 0; h = im.height + 12 + top
    fr = Image.new('RGB', (w, h), LBG); m = Image.new('L', im.size, 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, im.width - 1, im.height - 1], 26, fill=255)
    d = ImageDraw.Draw(fr); d.rounded_rectangle([0, top, w - 1, h - 1], 32, fill=(26, 30, 36))
    fr.paste(im, (6, top + 6), m)
    if label:
        f = bfont(26); tw = d.textlength(label, font=f)
        d.rounded_rectangle([0, 0, tw + 26, 44], 12, fill=lab_col); d.text((13, 4), label, font=f, fill=(255, 255, 255))
    return fr
def wrap(d, txt, f, maxw):
    out, cur = [], ''
    for ch in txt:
        if d.textlength(cur + ch, font=f) > maxw and cur: out.append(cur); cur = ch
        else: cur += ch
    if cur: out.append(cur)
    return out
def textrows(lines, size=28, color=INK, lh=1.42, bullet='・', bg=LBG, width=W, pad=PAD):
    im = Image.new('RGB', (width, 2400), bg); d = ImageDraw.Draw(im); y = 10; f = bfont(size, 'Regular')
    for ln in lines:
        first = True
        for l in wrap(d, ln, f, width - pad * 2 - 36):
            d.text((pad + (0 if first else 34), y), (bullet if first else '') + l, font=f, fill=color); y += int(size * lh); first = False
        y += 4
    return im.crop((0, 0, width, y + 6))
def callouts(items, width, size=25, num_col=(200, 40, 36)):
    """右側編號說明：items=[(標題, 說明)]"""
    im = Image.new('RGB', (width, 2400), LBG); d = ImageDraw.Draw(im); y = 4
    for i, (t, s) in enumerate(items):
        d.ellipse([0, y + 2, 40, y + 42], fill=num_col); d.text((20, y + 22), str(i + 1), font=bfont(24), fill=(255, 255, 255), anchor='mm')
        yy = y
        for l in wrap(d, t, bfont(size), width - 52): d.text((52, yy), l, font=bfont(size), fill=INK); yy += int(size * 1.32)
        for l in wrap(d, s, bfont(size - 4, 'Regular'), width - 52): d.text((52, yy), l, font=bfont(size - 4, 'Regular'), fill=SUB); yy += int((size - 4) * 1.4)
        y = yy + 20
    return im.crop((0, 0, width, y))
def foot():
    im = Image.new('RGB', (W, 56), NAVY)
    ImageDraw.Draw(im).text((PAD, 13), '© 2026 星光工作室 Starlight Studio｜原創設計，著作權屬星光工作室｜提案 ' + DATE, font=bfont(23, 'Regular'), fill=(170, 186, 206)); return im
def stack(parts, gap=0, bg=LBG):
    h = sum(p.height for p in parts) + gap * (len(parts) - 1); im = Image.new('RGB', (W, h), bg); y = 0
    for p in parts: im.paste(p, ((W - p.width) // 2, y)); y += p.height + gap
    return im
def hrow(parts, gap=24, bg=LBG, align='top'):
    w = sum(p.width for p in parts) + gap * (len(parts) - 1); h = max(p.height for p in parts)
    im = Image.new('RGB', (W, h), bg); x = (W - w) // 2
    for p in parts: im.paste(p, (x, 0 if align == 'top' else (h - p.height) // 2)); x += p.width + gap
    return im
def caption(s, width, size=26, col=INK):
    im = Image.new('RGB', (width, 200), LBG); d = ImageDraw.Draw(im); y = 4
    for l in wrap(d, s, bfont(size), width - 8): d.text((4, y), l, font=bfont(size), fill=col); y += int(size * 1.35)
    return im.crop((0, 0, width, y + 6))
def vspace(h): return Image.new('RGB', (W, h), LBG)
def two_phones(a, b, ca, cb, la='開始畫面', lb='講評畫面'):
    pw = (W - PAD * 2 - 24) // 2
    A = phone_frame(a, pw, la); B = phone_frame(b, pw, lb, (34, 120, 84))
    ca = caption(ca, pw); cb = caption(cb, pw)
    colA = Image.new('RGB', (pw, A.height + 10 + max(ca.height, cb.height)), LBG); colA.paste(A, (0, 0)); colA.paste(ca, (0, A.height + 10))
    colB = Image.new('RGB', (pw, colA.height), LBG); colB.paste(B, (0, 0)); colB.paste(cb, (0, B.height + 10))
    return hrow([colA, colB])
def phone_with_callouts(ph_img, items, pw=600, label='遊玩中'):
    F = phone_frame(ph_img, pw, label, (200, 40, 36)); cw = W - PAD * 2 - pw - 22
    C = callouts(items, cw)
    im = Image.new('RGB', (W, max(F.height, C.height)), LBG); im.paste(F, (PAD, 0)); im.paste(C, (PAD + pw + 22, 6)); return im
def save(im, fn):
    assert im.width <= 1080 and im.height <= MAXH, (fn, im.size)
    im.save(os.path.join(OUT, fn), optimize=True); print(fn, im.size)
