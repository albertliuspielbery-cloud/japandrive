# [1.3-CARS] 流星 甲「刃」v4 完整渲染（使用者選定：輪框 A「稜光」、引擎蓋凹）：手機一頁一張（每張 ≤1080×1920）
# 用法：VSET=v4 TYPES=ryusei_a4 RAWDIR=raw4f node tools/cars13/render.js studio／scenes ryusei_a4 snow,snowr,night,nightr,nightlow,ck
#       → python3 tools/cars13/compose_v4full.py [輸出資料夾]
import os, sys, json
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from compose import font, W, BG, INK, SUB, NAVY, COLN
from compose_v4b import car_fit, tag, foot, stack, textrows, PAD
RF = os.path.join(HERE, '..', 'work', 'cars13', 'raw4f')
OUT = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/out13/cars/v4/完整'
os.makedirs(OUT, exist_ok=True)
INFO = json.load(open(os.path.join(RF, 'info.json')))
T = 'ryusei_a4'; DATE = '2026-12-01'

def ld(n): return Image.open(os.path.join(RF, n + '.png')).convert('RGBA')
def ph(n, w=W, h=None):
    im = ld(n).convert('RGB'); s = w / im.width; im = im.resize((w, int(im.height * s)), Image.LANCZOS)
    if h and im.height > h: o = (im.height - h) // 2; im = im.crop((0, o, w, o + h))
    return im
def save(im, fn):
    assert im.width <= 1080 and im.height <= 1920, (fn, im.size); im.save(os.path.join(OUT, fn), optimize=True); print(fn, im.size)

def head(sub):
    im = Image.new('RGB', (W, 400), NAVY); d = ImageDraw.Draw(im); y = 22
    d.text((PAD, y), '星光工作室 Starlight Studio｜原創設計，著作權屬星光工作室｜' + DATE, font=font(24, 'Regular'), fill=(170, 186, 206)); y += 44
    d.text((PAD, y), '流星 RYUSEI', font=font(64), fill=(255, 255, 255)); x = PAD + d.textlength('流星 RYUSEI', font=font(64)) + 20
    d.text((x, y + 24), '甲「刃」v4', font=font(36), fill=(150, 220, 200)); y += 84
    d.text((PAD, y), sub, font=font(30, 'Regular'), fill=(232, 236, 242)); y += 50
    return im.crop((0, 0, W, y + 14))

def chips():
    D = INFO['dims'][T]; tri = INFO['tri'][T]['tri']
    im = Image.new('RGB', (W, 200), BG); d = ImageDraw.Draw(im); x, y = PAD, 14
    for c in [f"長 {D['len']*1000:,.0f}", f"寬 {D['wid']*1000:,.0f}", f"高 {D['h']*1000:,.0f} mm", '軸距 2,830', '22 吋輪框「稜光」', '電動', '2 人']:
        f = font(28); tw = d.textlength(c, font=f)
        if x + tw + 34 > W - PAD: x = PAD; y += 58
        d.rounded_rectangle([x, y, x + tw + 28, y + 46], 23, fill=(40, 56, 80)); d.text((x + 14, y + 5), c, font=f, fill=(255, 255, 255)); x += tw + 40
    y += 60; d.text((PAD, y), f'高畫質玩家車 {tri:,} 個三角形（遊戲現有車 14,300～16,900）', font=font(24, 'Regular'), fill=SUB)
    return im.crop((0, 0, W, y + 40))

def p1():
    parts = [head('外觀：前 3/4、側面、後 3/4（概念車展示，不掛車牌）'), chips()]
    parts += [tag(car_fit(ld(T + '_f34'), W, 540), '前 3/4', 32), tag(car_fit(ld(T + '_side'), W, 380), '側面', 32), tag(car_fit(ld(T + '_r34'), W, 540), '後 3/4', 32), foot()]
    save(stack(parts), '1_外觀.png')

def p2():
    parts = [head('車內：駕駛座視角（右駕）'), tag(ph(T + '_ck'), '車內', 32)]
    parts.append(textrows(['細長儀表板、跨到中間的長條螢幕：左邊導航、右邊車速／檔位／電量', '兩輻上下壓扁的方向盤，儀表板和門板各一條橘色氛圍燈', '前面看得到翼子板稜線之間凹下去的引擎蓋'], 28, SUB))
    cw = (W - 30) // 2; row = Image.new('RGB', (W, 430), BG); d = ImageDraw.Draw(row)
    for i, (n, t) in enumerate([('_front', '正前方'), ('_rear', '正後方')]):
        im = car_fit(ld(T + n), cw, 380); row.paste(im, (10 + i * (cw + 10), 0)); d.text((10 + i * (cw + 10) + 6, 386), t, font=font(28, 'Regular'), fill=SUB)
    parts += [row, foot()]; save(stack(parts), '2_車內與前後.png')

def p3():
    parts = [head('情境：放進遊戲的關卡裡（高畫質）'), tag(ph(T + '_snowr', h=640), '雪地　北海道美瑛的國道', 30), Image.new('RGB', (W, 10), BG),
             tag(ph(T + '_nightr', h=640), '夜晚城市　雪後的札幌市區', 30), Image.new('RGB', (W, 10), BG), tag(ph(T + '_nightlow', h=300), '夜晚　低角度', 30), foot()]
    save(stack(parts), '3_雪地與夜晚.png')

def p4():
    parts = [head('車色（4 色）')]
    cw = (W - 30) // 2; ch = 400; grid = Image.new('RGB', (W, (ch + 70) * 2), BG); d = ImageDraw.Draw(grid)
    for i, k in enumerate(['r_lava', 'r_volt', 'r_liquid', 'r_white']):
        im = car_fit(ld(f'{T}_col_{k}'), cw, ch); x = 10 + (i % 2) * (cw + 10); y = (i // 2) * (ch + 70); grid.paste(im, (x, y))
        n, css = COLN[k]; d.ellipse([x + 8, y + ch + 16, x + 46, y + ch + 54], fill=css, outline=(120, 120, 120)); d.text((x + 58, y + ch + 10), n, font=font(34), fill=INK)
    parts += [grid, textrows(['車漆都是珍珠漆＋清漆（不同角度顏色會偏移）；輪框「稜光」的發光環只在高畫質、開車燈時亮。'], 26, SUB), foot()]
    save(stack(parts), '4_車色.png')

if __name__ == '__main__':
    p1(); p2(); p3(); p4()
