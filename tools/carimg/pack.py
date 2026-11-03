#!/usr/bin/env python3
"""把 render.js 畫的原圖縮成 480×300（畫面 240×150 的 2 倍），量化成 PNG8（含透明），
以 data URI 寫進 index.html 的 `const GCAR_IMG={...};`（一行），並輸出總覽 tools/work/carimg_shots/all.png。
用法（repo 根目錄）：python3 tools/carimg/pack.py   可設 COLORS=96（調色盤色數）、MAXKB=15（每張上限，超過自動降色數）"""
import base64, io, os, re, sys
from PIL import Image, ImageDraw, ImageFont
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
RAW = os.path.join(ROOT, 'tools', 'work', 'carimg', 'raw')
OUT = os.path.join(ROOT, 'tools', 'work', 'carimg')
SHOTS = os.path.join(ROOT, 'tools', 'work', 'carimg_shots')
IDX = os.path.join(ROOT, 'index.html')
W, H = 480, 300
COLORS = int(os.environ.get('COLORS', 96)); MAXKB = float(os.environ.get('MAXKB', 15))
src = open(IDX, encoding='utf-8').read()
order = re.search(r"const GCAR_ORDER=\[([^\]]+)\];", src).group(1)
keys = re.findall(r"'(\w+)'", order)
os.makedirs(SHOTS, exist_ok=True)
data, sizes, imgs = {}, {}, {}
for k in keys:
    im = Image.open(os.path.join(RAW, k + '.png')).convert('RGBA').resize((W, H), Image.LANCZOS)
    n = COLORS
    while True:
        q = im.quantize(colors=n, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.FLOYDSTEINBERG)
        b = io.BytesIO(); q.save(b, 'PNG', optimize=True); buf = b.getvalue()
        if len(buf) <= MAXKB * 1024 or n <= 32: break
        n -= 16
    open(os.path.join(OUT, k + '.png'), 'wb').write(buf)
    data[k] = 'data:image/png;base64,' + base64.b64encode(buf).decode()
    sizes[k] = (len(buf), n); imgs[k] = q.convert('RGBA')
line = 'const GCAR_IMG={' + ','.join("%s:'%s'" % (k, data[k]) for k in keys) + '};'
fn = "function gameCarImg(k){return GCAR_IMG[k]||'';}"
before = len(src.encode('utf-8'))
if re.search(r'^const GCAR_IMG=\{.*\};$', src, re.M):
    src = re.sub(r'^const GCAR_IMG=\{.*\};$', lambda m: line, src, count=1, flags=re.M)
else:
    anchor = re.search(r"^const GCAR_ORDER=\[[^\]]+\];\n", src, re.M)
    ins = ('// 選車小圖：遊戲本身的 3D 車模型（makeCar）畫的 240×150 @2x PNG，產生方式見 tools/carimg/README.md（車模型改了要重產）\n'
           + line + '\n' + fn + '\n')
    src = src[:anchor.end()] + ins + src[anchor.end():]
open(IDX, 'w', encoding='utf-8').write(src)
after = len(src.encode('utf-8'))
tot = 0
for k in keys:
    print('%-9s %6d B  (%d 色)' % (k, sizes[k][0], sizes[k][1])); tot += sizes[k][0]
print('PNG 合計 %d B；index.html %d → %d（%+d B）' % (tot, before, after, after - before))
# 總覽：4×3，卡片底色 = 遊戲的 .gm-car 背景
fdir = os.environ.get('CJK_FONT_DIR', '/usr/share/fonts/opentype/noto')
try: font = ImageFont.truetype(os.path.join(fdir, 'NotoSansCJK-Regular.ttc'), 22)
except Exception: font = ImageFont.load_default()
pad, lab = 16, 34
S = Image.new('RGBA', (4 * (W + pad) + pad, 3 * (H + lab + pad) + pad), (11, 20, 28, 255)); d = ImageDraw.Draw(S)
for i, k in enumerate(keys):
    x, y = pad + (i % 4) * (W + pad), pad + (i // 4) * (H + lab + pad)
    d.rounded_rectangle([x, y, x + W, y + H + lab], 14, fill=(16, 28, 39, 255), outline=(40, 56, 70, 255))
    S.alpha_composite(imgs[k], (x, y)); d.text((x + 12, y + H + 4), '%s  %.1f KB' % (k, sizes[k][0] / 1024), fill=(170, 186, 200, 255), font=font)
S.save(os.path.join(SHOTS, 'all.png')); print('總覽', os.path.join(SHOTS, 'all.png'))
