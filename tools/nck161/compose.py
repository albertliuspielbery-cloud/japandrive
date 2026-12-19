#!/usr/bin/env python3
"""[1.6.1-NCK] 對照圖（直式 1080×1920 以內、繁中）→ /home/claude/out161/nck/
  1_keiht_外觀.png、2_keitr_外觀.png：前 3/4、後 3/4、側面（極高畫質）＋規格
  3_車內視角.png：兩台的車內（極高／標準）
  4_選車卡片_加入前後.png：選車視窗（main＝加入前、這個分支＝加入後）
用法：python3 tools/nck161/compose.py（先跑 preview.js、ckshots.js、pickshot.js）"""
import os, json
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__)); W_ = os.path.join(HERE, '..', 'work', 'nck161'); OUT = '/home/claude/out161/nck'
os.makedirs(OUT, exist_ok=True)
FD = os.environ.get('CJK_FONT_DIR', '/usr/share/fonts/opentype/noto')
def F(sz, b=False): return ImageFont.truetype(os.path.join(FD, 'NotoSansCJK-Bold.ttc' if b else 'NotoSansCJK-Regular.ttc'), sz, index=3)
BG = (246, 247, 249); INK = (28, 31, 36); SUB = (92, 99, 110); ACC = (196, 64, 40)
def crop_car(p, pad=.06):
    im = Image.open(p).convert('RGB'); w, h = im.size
    # 背景是單色：找車子的範圍再留邊
    px = im.load(); bg = px[3, 3]
    xs, ys = [], []
    for y in range(0, h, 4):
        for x in range(0, w, 4):
            c = px[x, y]
            if abs(c[0]-bg[0]) + abs(c[1]-bg[1]) + abs(c[2]-bg[2]) > 40: xs.append(x); ys.append(y)
    if not xs: return im
    x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys); dx, dy = (x1-x0)*pad, (y1-y0)*pad
    return im.crop((max(0, int(x0-dx)), max(0, int(y0-dy)), min(w, int(x1+dx)), min(h, int(y1+dy))))
def fit(im, w, h):
    s = min(w/im.width, h/im.height); return im.resize((int(im.width*s), int(im.height*s)), Image.LANCZOS)
def text(d, xy, s, sz, col=INK, b=False, anchor='la'): d.text(xy, s, font=F(sz, b), fill=col, anchor=anchor)
INFO = json.load(open(os.path.join(W_, 'p_info.json'))) if os.path.exists(os.path.join(W_, 'p_info.json')) else {}
SPEC = {
 'keiht': ('高頂輕自動車（滑門）', '新車 1／2・一般租車、免費可選',
   ['3.395 × 1.475 × 1.79 m・軸距 2.52 m・4 人座・黃牌', '兩側電動滑門（滑軌在後側窗下）・前驅（可選四驅）',
    '940 kg（前軸 61%）・自然進氣 38 kW・重心高 0.70 m', '側風會被吹偏、彎道側傾大（重心高）']),
 'keitr': ('輕卡車（2 人座）', '新車 2／2・體驗用（不是一般租車）',
   ['3.395 × 1.475 × 1.78 m・軸距 1.905 m・2 人座・黃牌', '貨斗：あおり三面、駕駛艙後方護架・後驅／四驅可切',
    '空車 850 kg（前軸 62%，後輪輕）・34 kW・重心高 0.62 m', '雪地兩驅後輪容易打滑；鄉下常見四驅']),
}
def exterior(k, n):
    title, sub, lines = SPEC[k]; W, H = 1080, 1920
    im = Image.new('RGB', (W, H), BG); d = ImageDraw.Draw(im)
    text(d, (48, 40), title, 60, INK, True); text(d, (48, 122), sub, 34, ACC, True)
    tri = INFO.get('ultra/'+k, {}).get('tri'); tri0 = INFO.get('off/'+k, {}).get('tri')
    y = 186
    for s in lines: text(d, (48, y), '・' + s, 31, SUB); y += 46
    y += 14; slots = [('前 3/4', 'f'), ('後 3/4', 'r'), ('側面', 's')]; sh = (H - y - 120) // 3
    for lab, a in slots:
        p = os.path.join(W_, 'p_ultra_%s_%s.png' % (k, a))
        if os.path.exists(p):
            c = fit(crop_car(p), W - 60, sh - 16); im.paste(c, ((W - c.width)//2, y + (sh - c.height)//2))
        d.rounded_rectangle((36, y + 8, 36 + 150, y + 62), 12, fill=(255, 255, 255), outline=(210, 214, 220)); text(d, (111, y + 35), lab, 30, INK, True, 'mm')
        y += sh
    foot = '極高畫質・星光工作室原創造型（不仿任何真實車款、沒有標誌）'
    if tri: foot2 = '玩家車三角形：極高 %s・標準 %s（現有車：極高 1.4～1.8 萬、標準 0.8～1.3 萬）' % (format(tri, ','), format(tri0 or 0, ','))
    else: foot2 = ''
    text(d, (48, H - 100), foot, 28, SUB); text(d, (48, H - 56), foot2, 28, SUB)
    im.save(os.path.join(OUT, n)); print(n)
def cockpit():
    W = 1080; parts = [('高頂輕自動車・極高', 'g_ck_keiht_ultra.png'), ('輕卡車・極高', 'g_ck_keitr_ultra.png'), ('高頂輕自動車・標準', 'g_ck_keiht_off.png'), ('輕卡車・標準', 'g_ck_keitr_off.png')]
    ims = [(l, Image.open(os.path.join(W_, f)).convert('RGB')) for l, f in parts if os.path.exists(os.path.join(W_, f))]
    ch = min(int(1000 * 430 / 932), (1920 - 150 - 20) // max(1, len(ims)) - 14); cw = int(ch * 932 / 430); H = min(1920, 150 + len(ims) * (ch + 14) + 20)
    im = Image.new('RGB', (W, H), BG); d = ImageDraw.Draw(im)
    text(d, (40, 30), '車內視角（新車 2 台）', 56, INK, True); text(d, (40, 104), '車內後照鏡從擋風玻璃上緣接下來；輕卡車坐在前輪上方、擋風玻璃很近', 28, SUB)
    y = 150
    for l, s in ims:
        c = s.resize((cw, ch), Image.LANCZOS); im.paste(c, ((W - cw)//2, y))
        d.rounded_rectangle(((W - cw)//2 + 12, y + 12, (W - cw)//2 + 12 + 300, y + 60), 10, fill=(0, 0, 0)); text(d, ((W - cw)//2 + 162, y + 36), l, 28, (255, 255, 255), True, 'mm')
        y += ch + 14
    im.save(os.path.join(OUT, '3_車內視角.png')); print('3')
def pick():
    a, b = os.path.join(W_, 'pick_before.png'), os.path.join(W_, 'pick_after.png')
    if not (os.path.exists(a) and os.path.exists(b)): return
    W, H = 1080, 1330; im = Image.new('RGB', (W, H), BG); d = ImageDraw.Draw(im)
    text(d, (40, 30), '選車卡片：加入前／加入後', 56, INK, True); text(d, (40, 104), '新車排在「輕自動車」後面：高頂輕自動車、輕卡車（免費、一般車款）', 28, SUB)
    for i, (p, lab) in enumerate([(a, '加入前'), (b, '加入後')]):
        s = Image.open(p).convert('RGB'); c = fit(s, 510, 1300); x = 20 + i * 530
        im.paste(c, (x, 180)); d.rounded_rectangle((x + 10, 190, x + 170, 244), 10, fill=ACC if i else (90, 96, 104)); text(d, (x + 90, 217), lab, 32, (255, 255, 255), True, 'mm')
    im.save(os.path.join(OUT, '4_選車卡片_加入前後.png')); print('4')
exterior('keiht', '1_keiht_高頂輕自動車_外觀.png'); exterior('keitr', '2_keitr_輕卡車_外觀.png'); cockpit(); pick()
