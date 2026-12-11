# [1.5-PERF] 極高兩項（④ 反射 80 m、⑤ AO 取樣）改前／改後對照圖 → /home/claude/out15/perf/perf_03_反射80m.png、perf_04_AO.png
# 讀 tools/work/perf15/hq/（hqshots.js 產生）：整張＋差最多的地方放大
import json, os
from PIL import Image, ImageDraw, ImageFont
import numpy as np
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'work', 'perf15', 'hq')
OUT = os.environ.get('OUT15', '/home/claude/out15/perf'); os.makedirs(OUT, exist_ok=True)
FD = os.environ.get('CJK_FONT_DIR', '/usr/share/fonts/opentype/noto')
F = lambda sz, w='Bold': ImageFont.truetype(os.path.join(FD, f'NotoSansCJK-{w}.ttc'), sz, index=0)
def crop_box(a, b, win=180):
    d = np.abs(np.asarray(a).astype(int) - np.asarray(b).astype(int)).sum(axis=2)
    H, W = d.shape; best, bx, by = -1, 0, 0
    ii = d.cumsum(0).cumsum(1)
    for y in range(0, H - win, 12):
        for x in range(0, W - win, 12):
            s = ii[y + win - 1, x + win - 1] - (ii[y - 1, x + win - 1] if y else 0) - (ii[y + win - 1, x - 1] if x else 0) + (ii[y - 1, x - 1] if x and y else 0)
            if s > best: best, bx, by = s, x, y
    return (bx, by, bx + win, by + win)
def card(fn, title, sub, mode, key, vb, va, lines):
    a = Image.open(os.path.join(D, f'{mode}_{key}_{vb}.png')).convert('RGB'); b = Image.open(os.path.join(D, f'{mode}_{key}_{va}.png')).convert('RGB')
    W, H = 1080, 1900; im = Image.new('RGB', (W, H), (16, 22, 30)); g = ImageDraw.Draw(im)
    g.text((36, 26), title, font=F(50), fill=(255, 255, 255)); g.text((36, 100), sub, font=F(28, 'Regular'), fill=(190, 205, 220))
    sw = 470; sh = round(a.height * sw / a.width); y0 = 150
    box = crop_box(a, b); zs = 380
    for k, (img, lab) in enumerate([(a, '改前'), (b, '改後')]):
        x = 50 + k * (sw + 40)
        g.rounded_rectangle((x, y0, x + sw, y0 + 50), 12, fill=(70, 90, 110) if k == 0 else (30, 130, 90)); g.text((x + 16, y0 + 4), lab, font=F(32), fill=(255, 255, 255))
        im.paste(img.resize((sw, sh), Image.LANCZOS), (x, y0 + 56))
        # 放大框
        s = sw / a.width; g.rectangle((x + box[0] * s, y0 + 56 + box[1] * s, x + box[2] * s, y0 + 56 + box[3] * s), outline=(255, 210, 0), width=3)
        zx = x + (sw - zs) // 2; im.paste(img.crop(box).resize((zs, zs), Image.NEAREST), (zx, y0 + 56 + sh + 16))
        g.rectangle((zx, y0 + 56 + sh + 16, zx + zs - 1, y0 + 56 + sh + 16 + zs - 1), outline=(255, 210, 0), width=3)
    y = y0 + 56 + sh + 16 + zs + 18
    g.text((36, y), f'黃框：兩張差最多的地方放大 {zs / (box[2] - box[0]):.1f} 倍', font=F(26, 'Regular'), fill=(255, 210, 0)); y += 44
    for t in lines: g.text((36, y), t, font=F(28, 'Regular'), fill=(230, 236, 242)); y += 44
    im = im.crop((0, 0, W, min(H, y + 20))); im.save(os.path.join(OUT, fn), optimize=True); print(fn, im.size, box)
R = json.load(open(os.path.join(D, 'refl.json'))); A = json.load(open(os.path.join(D, 'ao.json')))
rf = R['fuji_2933_side']['vals']; rc = R['city_234_side']['vals']
card('perf_03_反射80m.png', '改前／改後：極高車身反射只畫 80 m 內', '富士 s2933 湖畔・極高・車身左前方近看（同一幀，只切換開關）', 'refl', 'fuji_2933_side', 0, 80,
     [f'反射每一面（每 2 幀畫 1 面）：富士 {rf["0"]["reflCalls"]} → {rf["80"]["reflCalls"]} call、三角形 {rf["0"]["reflTris"] // 1000}k → {rf["80"]["reflTris"] // 1000}k；',
      f'市區 s234 {rc["0"]["reflCalls"]} → {rc["80"]["reflCalls"]} call、{rc["0"]["reflTris"] // 1000}k → {rc["80"]["reflTris"] // 1000}k。主畫面不變。',
      '天空、遠山剪影照樣反射；80 m 外的房子、地形塊不進反射。',
      '關掉：PF15.reflD = 0（跟原本一樣）。'])
ak = A['kyoto_593_chase']['vals']; ab = A['kyoto_593_bld']['vals']
card('perf_04_AO.png', '改前／改後：極高 AO 取樣 10 → 6', '京都 s593・極高・車外（同一幀，只切換取樣數）', 'ao', 'kyoto_593_chase', 10, 6,
     ['AO（角落、車底的陰暗）半解析度那一步每像素讀深度 15 → 11 次（−27%），',
      '整個後處理（AO＋合成）估計約 −10%；draw call、三角形不變。',
      f'AO 本身平均差 {ak["6"]["aoAbsMean"]}／255，差超過 8 的像素 {ak["6"]["ao8"]}%（路邊建築鏡頭 {ab["6"]["ao8"]}%）。',
      '關掉：PF15.aoSet(10)（跟原本一樣）；也可以改 8（差更小、省約一半）。'])
