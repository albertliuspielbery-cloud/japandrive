# [1.5-CARS] 鐵道橋（ガード下）預覽圖（實際遊戲畫面，直式 ≤1080×1920，繁體中文）→ /home/claude/out15/cars/camper/鐵道橋預覽1.png、鐵道橋預覽2.png
# 用法：python3 tools/cars15/compose_rail.py（讀 tools/work/cars15/rail/：rail_shots.js 拍的圖）
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
os.environ['OUT14'] = '/home/claude/out15/cars/camper'
sys.path.insert(0, os.path.join(HERE, '..', 'bear14'))
import board
from board import *
from PIL import Image
board.DATE = '2026-12-10'
G = os.path.join(HERE, '..', 'work', 'cars15', 'rail')
def ld(n): return Image.open(os.path.join(G, n + '.png')).convert('RGB')
CY = float(os.environ.get('CY', '.5'))
gap = Image.new('RGB', (W, 6), BG)
# 1：車內，改前／改後（同一個位置）
a = tag(crop_h(fitw(ld('ck_before'), W), 440, CY), '改前：車內（同一個位置）', 28)
def sign_zoom(im):   # 找標誌的紅圈（紅色像素，畫面左半中間一帶）→ 放大
    px = im.load(); xs, ys = [], []
    for y in range(int(im.height * .3), int(im.height * .55)):
        for x in range(int(im.width * .3), int(im.width * .5)):
            r_, g_, b_ = px[x, y]
            if r_ > 170 and g_ < 80 and b_ < 80: xs.append(x); ys.append(y)
    if len(xs) < 6: return None
    x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys); pd = int((x1 - x0) * .5)
    return im.crop((x0 - pd, y0 - pd, x1 + pd, y1 + int(pd * 1.8)))
ca = ld('ck_after'); b = crop_h(fitw(ca, W), 440, CY); z = sign_zoom(ca)
if z:
    z = z.resize((190, round(190 * z.height / z.width)), Image.LANCZOS); bx = Image.new('RGB', (z.width + 8, z.height + 8), (255, 209, 0)); bx.paste(z, (4, 4)); b.paste(bx, (W - bx.width - 40, 60))
b = tag(b, '改後：左前方「高さ制限 3.3 m」（右上放大），前面是鐵道橋', 28)
c = tag(crop_h(fitw(ld('ck_under'), W), 440, CY), '改後：快到橋下（路面到梁底 3.5 m）', 28)
p1 = [title_bar('鐵道橋（ガード下）預覽 1／2', '日本交通規則練習（市區）｜極高畫質｜露營車'), a, gap, b, gap, c,
      textrows(['位置：「日本交通規則練習」最後的直路，平交道之後 105 m、終點之前 95 m；附近沒有路口、停止線、斑馬線、其他標誌、停車場。橋剛好在兩棟房子的空檔，路堤不會穿過房子。',
                '路面到梁底 3.5 m，標誌「高さ制限 3.3 m」放在梁前 40 m。露營車約 3.1 m 過得去，只有開露營車時教練提醒。'], 26),
      foot()]
save(stack(p1), '鐵道橋預覽1.png')
# 2：追車視角改前／改後並排＋側面
w = (W - 6) // 2
l, r = fitw(ld('chase_before'), w), fitw(ld('chase_after'), w); h = min(l.height, r.height, 860)
rw = Image.new('RGB', (W, h), BG); rw.paste(tag(crop_h(l, h, .45), '改前', 28), (0, 0)); rw.paste(tag(crop_h(r, h, .45), '改後：露營車從橋下過', 28), (w + 6, 0))
sd = tag(crop_h(fitw(ld('side_after'), W), 420, .5), '改後：從路邊看（單線鋼板梁、混凝土橋台和路堤、電車線桿）', 28)
p2 = [title_bar('鐵道橋（ガード下）預覽 2／2', '追車視角｜原創造型，沒有鐵路公司標誌'), rw, gap, sd,
      textrows(['橋台在路肩外：車子能開到的邊界是路中央左右 3.85 m，橋台從 4.0 m 開始，撞得到也看得到。',
                '這一關沒有一般車流（沒有巴士、卡車），不會有比 3.5 m 高的車穿過梁。',
                '整座橋＋路堤是 1 個 draw call；路堤經過的樹、電線桿等小東西會拿掉。',
                '還沒做（等核准再決定）：偶爾有電車從橋上通過＋聲音。'], 26),
      foot()]
save(stack(p2), '鐵道橋預覽2.png')
