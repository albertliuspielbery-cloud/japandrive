# [1.4.1-TUN] 出隧道白光 改前／改後對照圖（直式 1080×1920，手機看）
# 用法：python3 tools/hitch/tuncompose.py <改前資料夾> <改後資料夾> <輸出.png>   （資料夾＝tools/hitch/tunshots.js 的輸出）
import sys, json, os
from PIL import Image, ImageDraw, ImageFont, ImageChops, ImageStat
A, B, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
FD = os.environ.get('CJK_FONT_DIR', '/usr/share/fonts/opentype/noto')
def font(sz, bold=True):
    for n in (['NotoSansCJK-Bold.ttc', 'NotoSansCJKtc-Bold.otf'] if bold else ['NotoSansCJK-Regular.ttc', 'NotoSansCJKtc-Regular.otf']):
        p = os.path.join(FD, n)
        if os.path.exists(p):
            return ImageFont.truetype(p, sz, index=3 if p.endswith('.ttc') else 0)   # 3＝TC
    return ImageFont.load_default()
COLS = [('pre', '白光前\n（隧道內）'), ('0', '出口白光\n第 0 秒'), ('9', '0.3 秒'), ('21', '0.7 秒')]
W, H = 1080, 1920
img = Image.new('RGB', (W, H), (16, 20, 26)); d = ImageDraw.Draw(img)
d.text((40, 36), '出隧道白光：改前／改後', font=font(60), fill=(255, 255, 255))
d.text((40, 118), '岐阜・白川鄉 隧道出口（高畫質）・同一格畫面', font=font(34, False), fill=(190, 200, 210))
d.text((40, 164), '改前＝蓋在畫面上的網頁圖層　改後＝在 3D 畫面裡畫', font=font(30, False), fill=(150, 165, 180))
gx, gap, top = 130, 10, 300
cw = (W - gx - 24 - gap * 3) // 4; ch = round(cw * 932 / 430)
for i, (k, lab) in enumerate(COLS):
    x = gx + i * (cw + gap)
    for j, ln in enumerate(lab.split('\n')):
        d.text((x + cw // 2, top - 78 + j * 36), ln, font=font(30 if j == 0 else 26, j == 0), fill=(255, 255, 255) if j == 0 else (180, 190, 200), anchor='ma')
stats = []
for r, (src, name, col) in enumerate([(A, '改前', (255, 196, 120)), (B, '改後', (140, 220, 160))]):
    y = top + r * (ch + 70)
    d.text((gx // 2, y + ch // 2), name, font=font(44), fill=col, anchor='mm')
    for i, (k, _) in enumerate(COLS):
        x = gx + i * (cw + gap)
        im = Image.open(os.path.join(src, f'f{k}.png')).convert('RGB').resize((cw, ch), Image.LANCZOS)
        img.paste(im, (x, y)); d.rectangle([x - 1, y - 1, x + cw, y + ch], outline=(70, 80, 90))
for k, _ in COLS:
    a = Image.open(os.path.join(A, f'f{k}_nohud.png')).convert('RGB'); b = Image.open(os.path.join(B, f'f{k}_nohud.png')).convert('RGB')
    df = ImageChops.difference(a, b).convert('L'); st = ImageStat.Stat(df); hist = df.histogram(); n = sum(hist); acc = 0; p99 = 0
    for v, c in enumerate(hist):
        acc += c
        if acc >= n * 0.99: p99 = v; break
    stats.append((st.mean[0], p99, ImageStat.Stat(a.convert('L')).mean[0], ImageStat.Stat(b.convert('L')).mean[0]))
y = top + 2 * (ch + 70) - 30
d.text((40, y), '3D 畫面（藏起 HUD）改前／改後像素差（0～255）', font=font(32), fill=(255, 255, 255)); y += 52
for i, (k, lab) in enumerate(COLS):
    m, p, la, lb = stats[i]
    d.text((60, y), f'{lab.replace(chr(10), "")}：平均差 {m:.2f}，99% 的點差 ≤ {p}（亮度 {la:.0f} → {lb:.0f}）', font=font(27, False), fill=(200, 210, 220)); y += 42
y += 14
for ln in ['白光的顏色、濃淡、退掉的時間都照舊；', '唯一不同：速度表、按鈕、教練提示不再一起被蓋白（改後看得清楚）。']:
    d.text((40, y), ln, font=font(29, False), fill=(235, 225, 170)); y += 44
img.save(OUT, optimize=True)
json.dump({'stats': stats}, open(OUT.replace('.png', '.json'), 'w'))
print('saved', OUT, img.size, [(round(s[0], 2), s[1]) for s in stats])
