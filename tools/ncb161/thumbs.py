#!/usr/bin/env python3
"""[1.6.1-NCB] 選車小圖：tools/carimg/render.js 畫的原圖（tools/work/carimg/raw/sed16.png、suv16.png、cpe16.png；同一台相機、跟原本的車同大小比例）
照 [1.5-CARS] thumbs.py 的方式縮成 480×300、量化成 PNG8，寫成 tools/ncb161/thumbs.js，再跑 inject.py 放進 index.html。原本各車的小圖不動。
用法（repo 根目錄）：node tools/gen_pages.js && flock /home/claude/wk/chromium.lock node tools/carimg/render.js && python3 tools/ncb161/thumbs.py && python3 tools/ncb161/inject.py"""
import base64, io, os
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); RAW = os.path.join(HERE, '..', 'work', 'carimg', 'raw')
W, H, MAXKB = 480, 300, 15
out = []
for k in ('sed16', 'suv16', 'cpe16'):
    im = Image.open(os.path.join(RAW, k + '.png')).convert('RGBA').resize((W, H), Image.LANCZOS); n = 96
    while True:
        q = im.quantize(colors=n, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.FLOYDSTEINBERG)
        b = io.BytesIO(); q.save(b, 'PNG', optimize=True); buf = b.getvalue()
        if len(buf) <= MAXKB * 1024 or n <= 32: break
        n -= 16
    out.append("%s:'data:image/png;base64,%s'" % (k, base64.b64encode(buf).decode())); print(k, len(buf), 'B', n, '色')
open(os.path.join(HERE, 'thumbs.js'), 'w').write('Object.assign(GCAR_IMG,{' + ','.join(out) + '});\n')
