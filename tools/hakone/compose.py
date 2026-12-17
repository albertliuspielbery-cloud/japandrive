# [1.6-HAKONE] 箱根 設計預覽圖（直式 1080×1920，繁中）→ /home/claude/out16/hak/
# 用法：先 SEASON=autumn flock /home/claude/wk/chromium.lock timeout 880 node tools/hakone/shots.js p on 390x844 townP,hpH2,rail,ice,lake2
#       再 python3 tools/hakone/compose.py
import os
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__))
RAW = os.path.join(HERE, '..', 'work', 'hakone', 'raw')
OUT = os.environ.get('OUT', '/home/claude/out16/hak')
os.makedirs(OUT, exist_ok=True)
FD = os.environ.get('CJK_FONT_DIR', '/usr/share/fonts/opentype/noto')
def font(sz, w='Bold'): return ImageFont.truetype(os.path.join(FD, 'NotoSansCJK-%s.ttc' % w), sz, index=3)
W, H = 1080, 1920
BG, FG, SUB, ACC, LINE = (24, 27, 32), (240, 242, 245), (170, 178, 188), (255, 200, 40), (60, 66, 76)
RED, BLUE, GRN = (236, 104, 60), (90, 160, 236), (110, 190, 120)
FOOT = '設計預覽・2026-12-17・星光工作室 Starlight Studio 原創設計（日本自駕道場）'

def wrap(txt, f, width):
    out, cur = [], ''
    for ch in txt:
        if f.getlength(cur + ch) > width: out.append(cur); cur = ch
        else: cur += ch
    if cur: out.append(cur)
    return out

def page(title, sub):
    im = Image.new('RGB', (W, H), BG); g = ImageDraw.Draw(im)
    g.text((40, 30), title, font=font(58), fill=FG)
    if sub:
        f = font(30, 'Medium')
        while f.getlength(sub) > W - 80 and f.size > 22: f = font(f.size - 1, 'Medium')
        g.text((42, 108), sub, font=f, fill=SUB)
    g.text((40, H - 46), FOOT, font=font(23, 'Regular'), fill=(120, 128, 138))
    return im, g

def bullets(g, items, x, y, width, f=None, gap=8, col=FG, dot=ACC):
    f = f or font(32, 'Medium')
    for it in items:
        g.text((x, y), '•', font=f, fill=dot)
        for ln in wrap(it, f, width - 40):
            g.text((x + 34, y), ln, font=f, fill=col); y += f.size + 10
        y += gap
    return y

CROP = {'p_on_hpH2.png': (63, 300, 717, 1688)}
def shot(name): return Image.open(os.path.join(RAW, name)).convert('RGB')

# ---------- 1 路線示意 ----------
def route():
    im, g = page('箱根　路線示意（第 1 關）', '箱根湯本 → 國道 1 號上山 → 芦ノ湖｜遊戲內壓縮成約 2.4 km、玩家自己開約 5 分鐘')
    mx0, my0, mx1, my1 = 30, 160, W - 30, 1180
    g.rounded_rectangle([mx0, my0, mx1, my1], 18, fill=(36, 44, 40), outline=LINE, width=2)
    g.text((52, 174), '↑北（示意，不是比例地圖）', font=font(24, 'Medium'), fill=SUB)
    # 芦ノ湖（西南）與富士山（湖的西北方遠處）
    g.ellipse([60, 820, 330, 1150], fill=(58, 104, 140), outline=(120, 170, 200), width=3)
    g.text((110, 950), '芦ノ湖', font=font(40), fill=(220, 236, 245))
    g.polygon([(70, 420), (170, 250), (270, 420)], fill=(120, 128, 150)); g.polygon([(140, 300), (170, 250), (200, 300)], fill=(245, 245, 250))
    g.text((90, 430), '富士山（遠景）', font=font(26, 'Medium'), fill=(200, 210, 225))
    # 路線：右下（湯本）→ 往西上山 → 左下（元箱根）
    P = [(960, 1080), (900, 1030), (850, 990)]
    # 髮夾彎（大平台）
    zz = [(850, 990), (760, 960), (840, 920), (750, 890), (830, 850), (740, 820), (820, 780), (730, 750)]
    route_pts = P + zz[1:] + [(680, 690), (600, 630), (540, 600), (430, 560), (380, 640), (350, 740), (330, 830)]
    g.line(route_pts, fill=(250, 250, 250), width=14, joint='curve'); g.line(route_pts, fill=RED, width=8, joint='curve')
    # 登山電車（示意：只畫和國道平面交叉的那一小段）
    rail = [(585, 660), (500, 545)]
    g.line(rail, fill=(210, 210, 210), width=5)
    for t in range(0, 9):
        x = 585 + (500 - 585) * t / 8; y = 660 + (545 - 660) * t / 8
        g.line([(x - 9, y + 6), (x + 9, y - 6)], fill=(210, 210, 210), width=3)
    def pin(x, y, n, label, sub, dx=24, dy=-20, col=ACC):
        g.ellipse([x - 22, y - 22, x + 22, y + 22], fill=col, outline=(20, 20, 20), width=3)
        g.text((x - 9, y - 19), str(n), font=font(30), fill=(20, 20, 20))
        g.text((x + dx, y + dy), label, font=font(30), fill=FG)
        if sub: g.text((x + dx, y + dy + 38), sub, font=font(23, 'Regular'), fill=SUB)
    pin(960, 1080, 1, '箱根湯本', '溫泉街・斑馬線', dx=-230, dy=-40)
    pin(790, 900, 2, '大平台', '雙向髮夾彎・對向巴士', dx=-290, dy=50)
    pin(680, 690, 3, '宮ノ下', '窄路・行人', dx=36, dy=-70)
    pin(540, 600, 4, '小涌谷', '平交道（登山電車）', dx=-40, dy=-130, col=(250, 120, 90))
    pin(430, 560, 5, '芦之湯', '背陰處結冰・霧', dx=-230, dy=-10, col=BLUE)
    pin(330, 830, 6, '元箱根', '湖畔・富士山・停車場', dx=40, dy=-10, col=GRN)
    # 高度剖面
    y0 = 1210; g.text((40, y0), '高度變化（約略值）', font=font(32), fill=FG)
    bx0, by0, bx1, by1 = 60, y0 + 100, W - 60, y0 + 330
    g.rounded_rectangle([bx0 - 20, by0 - 10, bx1 + 20, by1 + 50], 12, fill=(32, 38, 46))
    prof = [(0, 100), (.15, 140), (.42, 400), (.55, 450), (.62, 520), (.78, 850), (.9, 760), (1, 725)]
    pts = [(bx0 + (bx1 - bx0) * t, by1 - (h - 50) / 850 * (by1 - by0)) for t, h in prof]
    g.polygon(pts + [(bx1, by1), (bx0, by1)], fill=(70, 80, 62)); g.line(pts, fill=RED, width=5)
    for (t, h), lab in zip([prof[0], prof[2], prof[4], prof[5], prof[7]], ['湯本 約 100 m', '大平台', '小涌谷 523 m', '最高點 約 850 m', '芦ノ湖']):
        x = bx0 + (bx1 - bx0) * t; y = by1 - (h - 50) / 850 * (by1 - by0)
        g.ellipse([x - 7, y - 7, x + 7, y + 7], fill=ACC)
        f = font(22, 'Medium'); tw = f.getlength(lab); ty = y - 40 if '最高' in lab else by1 + 12
        g.text((min(max(x - tw / 2, bx0 - 10), bx1 - tw + 10), ty), lab, font=f, fill=SUB)
    bullets(g, [
        '照真實順序：溫泉街 → 髮夾彎上山 → 小溫泉街 → 平交道 → 高原 → 湖畔。',
        '國道 1 號是雙向兩車道（日光いろは坂是單行道）：彎裡會遇到對向巴士。',
        '終點：湖畔停車場，看得到湖對面的富士山。'], 36, by1 + 72, W - 60, font(29, 'Medium'), gap=2)
    im.save(os.path.join(OUT, '01_路線示意.png')); print('01')

# ---------- 2/3 原型畫面 ----------
def proto(fname, title, sub, panels, items):
    im, g = page(title, sub)
    sw, sh = 520, 1125; y0 = 160
    for k, (fn, label) in enumerate(panels):
        s = shot(fn)
        if fn in CROP: s = s.crop(CROP[fn])   # 原型遠處地形有破綻：裁掉上方
        s = s.resize((sw, sh), Image.LANCZOS); x = 13 + k * (sw + 14); im.paste(s, (x, y0))
        g.rectangle([x, y0 + sh - 60, x + sw, y0 + sh], fill=(0, 0, 0)); g.text((x + 14, y0 + sh - 54), label, font=font(32), fill=ACC)
    bullets(g, items, 36, y0 + sh + 26, W - 60, font(30, 'Medium'), gap=4)
    im.save(os.path.join(OUT, fname)); print(fname)

# ---------- 4 教學點與要決定的事 ----------
def teach():
    im, g = page('教學重點與要決定的事', '第 1 關「箱根湯本 → 芦ノ湖」｜建議 A 標準（括號內）')
    rows = [('1 溫泉街', '速限 30、斑馬線讓行人、停靠的巴士前後有人走出來（≤30、有人就停）'),
            ('2 雙向髮夾彎', '對向登山巴士轉彎會壓過中線：彎前停住等它轉完，不切彎（入彎 ≤20）'),
            ('3 宮ノ下', '路窄、旅館前臨停車與行人：放慢、留間隔（≤30）'),
            ('4 平交道', '登山電車：停止線前完全停、開窗聽；警報響就等；前面塞車、對面沒空間就不進去（不停在軌道上）'),
            ('5 結冰與看板', '電光看板「すべり止め必要」、清晨背陰處結冰：夏季胎要很慢（≤25）'),
            ('6 湖畔與富士山', '看得到富士山也不能路邊臨停拍照，開進停車場停好')]
    y = 160
    for a, b in rows:
        f = font(28, 'Medium'); ls = wrap(b, f, W - 320); h = max(84, 30 + len(ls) * 40)
        g.rounded_rectangle([28, y, W - 28, y + h], 14, fill=(32, 38, 46), outline=LINE, width=2)
        g.text((48, y + 20), a, font=font(30), fill=ACC)
        for i, ln in enumerate(ls): g.text((290, y + 18 + i * 40), ln, font=f, fill=FG)
        y += h + 12
    y += 8; g.text((36, y), '請使用者決定', font=font(40), fill=FG); y += 62
    opts = [('① 季節', 'A 冬天清晨：無雪、背陰處結冰、富士山最清楚（建議）／B 初夏梅雨：霧＋濕路／C 秋紅葉（和日光太像，不建議）'),
            ('② 關數', 'A 1 關（建議先做）／B 2 關：加「芦ノ湖スカイライン」（霧、全線速限 40、只能在指定停車場看富士山）'),
            ('③ 完整版？', 'A 完整版（和日光、富士、京都一樣，建議）／B 免費試玩'),
            ('④ 登山電車', '原創配色的 2 節山岳小電車（不用真實塗裝）；原型暫用現有電車')]
    for a, b in opts:
        f = font(28, 'Medium'); ls = wrap(b, f, W - 300); h = 26 + len(ls) * 40
        g.rounded_rectangle([28, y, W - 28, y + h], 14, fill=(44, 40, 24), outline=ACC, width=2)
        g.text((46, y + 14), a, font=font(30), fill=ACC)
        for i, ln in enumerate(ls): g.text((270, y + 12 + i * 40), ln, font=f, fill=FG)
        y += h + 12
    g.text((36, y + 6), '沿用：日光的髮夾彎地形／巴士／霧、富士的富士山與湖、京都的平交道。不用猴子。', font=font(26, 'Medium'), fill=SUB)
    im.save(os.path.join(OUT, '04_教學點與決定事項.png')); print('04')

if __name__=='__main__':
    route()
    proto('02_原型_溫泉街與髮夾彎.png', '原型畫面：溫泉街與髮夾彎', '遊戲引擎即時渲染（高畫質）｜原型，建築與路邊細節正式版再加',
          [('p_on_townP.png', '箱根湯本：斑馬線行人'), ('p_on_hpH2.png', '大平台：對向巴士轉彎')],
          ['溫泉街：兩側旅館和土產店（招牌用虛構店名），斑馬線常有觀光客，速限 30。',
           '大平台的髮夾彎是雙向道：對向巴士轉彎會開到我們這邊，要在彎前停住等它過。',
           '正式版再加：溫泉街的河、湯けむり、停靠的巴士、彎道的黃色中線。'])
    proto('03_原型_平交道與芦ノ湖.png', '原型畫面：平交道與芦ノ湖', '遊戲引擎即時渲染（高畫質）｜小涌谷平交道、元箱根湖畔',
          [('p_on_rail.png', '小涌谷：登山電車通過'), ('p_on_lake2.png', '芦ノ湖畔：對岸的富士山')],
          ['國道 1 號和登山電車在小涌谷平面交叉：警報響、柵欄放下，停在停止線前等電車過。',
           '芦之湯一帶清晨背陰處結冰，電光看板顯示「すべり止め必要」（原型已能顯示）。',
           '芦ノ湖畔看得到對岸的富士山（借用富士關的山與湖面），終點是湖畔停車場。'])
    teach()
