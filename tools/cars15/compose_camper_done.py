# [1.5-CARS] 露營車完成圖（實際遊戲畫面，直式 ≤1080×1920，繁體中文）→ /home/claude/out15/cars/camper/完成圖.png
# 用法：python3 tools/cars15/compose_camper_done.py（讀 tools/work/cars15/game/：shots.js 的 camper_chase、camper_snow、camper_sign、pick_lock）
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
os.environ['OUT14'] = '/home/claude/out15/cars/camper'
sys.path.insert(0, os.path.join(HERE, '..', 'bear14'))
import board
from board import *
from PIL import Image
board.DATE = '2026-12-10'
G = os.path.join(HERE, '..', 'work', 'cars15', 'game')
def ld(n): return Image.open(os.path.join(G, n + '.png')).convert('RGB')
w = (W - 6) // 2
a, b = fitw(ld('camper_chase'), w), fitw(ld('camper_snow'), w); h = min(a.height, b.height, 840)
r = Image.new('RGB', (W, h), BG); r.paste(tag(crop_h(a, h, .5), '沖繩（夏天）', 28), (0, 0)); r.paste(tag(crop_h(b, h, .5), '美瑛（雪地、四驅）', 28), (w + 6, 0))
sg = ld('camper_sign')
def sign_zoom(im):   # 找標誌的紅框（紅色像素）→ 放大貼在右上角
    px = im.load(); xs, ys = [], []
    for y in range(int(im.height * .34), int(im.height * .52)):   # 標誌大約在畫面這一塊（shots.js 的 camper_sign：標誌在前方 13 m 左側）
        for x in range(int(im.width * .36), int(im.width * .46)):
            r, g, b = px[x, y]
            if r > 170 and g < 80 and b < 80: xs.append(x); ys.append(y)
    if len(xs) < 6: return None
    x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys); pd = int((x1 - x0) * .5)
    return im.crop((x0 - pd, y0 - pd, x1 + pd, y1 + int(pd * 1.6)))
s = crop_h(fitw(sg, W), 420, .45); z = sign_zoom(sg)
if z:
    z = z.resize((200, round(200 * z.height / z.width)), Image.LANCZOS); bx = Image.new('RGB', (z.width + 8, z.height + 8), (255, 209, 0)); bx.paste(z, (4, 4)); s.paste(bx, (W - bx.width - 150, 70))
s = tag(s, '車內：前方路邊的「高さ制限 3.3 m」（右上放大）', 28)
parts = [title_bar('1.5 露營車：遊戲裡的樣子', '已放進遊戲（極高畫質）｜完整版車款'), r, Image.new('RGB', (W, 6), BG), s]
if os.path.exists(os.path.join(G, 'pick_lock.png')):
    pk = ld('pick_lock'); pk = crop_h(fitw(pk, W), 300, float(os.environ.get('PICKY', '.5')))
    parts.append(tag(pk, '選車：沒解鎖時有鎖頭＋「完整版」', 28))
parts.append(textrows(['熱門路線開露營車時，路邊會出現「高さ制限」標誌，接近時教練提醒；出發時輪流提醒立體停車場、側風、後懸、車廂寬、道の駅。',
                       '選到露營車時提醒一次：租車先確認乘車 9 人以下、總重 3.5 噸以下。'], 26))
parts.append(foot()); save(stack(parts), '完成圖.png')
