# [1.7 設計] 玩法 2：租車到還車全流程（示意圖 2 張）
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ui import *
from PIL import ImageDraw, Image
CAR = '/home/claude/wk/T161CAR/tools/work/car161/inv_ultra_fit.png'    # 遊戲車款外觀（わ ナンバー＝租車）
SHOP = '道場レンタカー'      # 虛構租車公司（App 自己的名字，不是真實品牌）
SCR = [(150, 468), (690, 300), (432, 468)]     # 舊傷位置（900×600 圖上）：保險桿角、前門下緣、前輪鋁圈

def car_with_scratches():
    im = Image.open(CAR).convert('RGB'); d = ImageDraw.Draw(im)
    import random; R = random.Random(7)
    def scuff(cx, cy, n=9, L=34, col=(222, 210, 206)):
        for i in range(n):
            x = cx + R.uniform(-L / 2, L / 2); y = cy + R.uniform(-6, 6)
            d.line([(x, y), (x + R.uniform(10, 26), y + R.uniform(-3, 3))], fill=col, width=2)
    scuff(*SCR[0], 12, 40); scuff(*SCR[1], 7, 46, (235, 225, 222))
    for a in range(-40, 40, 7):   # 鋁圈刮傷：輪圈外緣一段亮灰
        import math; r = 50; x = SCR[2][0] + r * math.cos(math.radians(a + 200)); y = SCR[2][1] + r * .95 * math.sin(math.radians(a + 200))
        d.line([(x, y), (x + 4, y + 2)], fill=(240, 240, 240), width=3)
    return im

def start():
    p = Ph(); p.grad((0, 0, 430, 932), (24, 34, 46), BG0)
    p.header('新玩法 · 租車到還車', '取車 → 開一段 → 還車')
    car = Image.open(CAR).convert('RGB').crop((0, 40, 900, 600)); p.paste(car, (16, 104), 398)
    p.rr((16, 104, 414, 352), 14, None, LINE, 1.2)
    p.chip((26, 114), SHOP + '（虛構）', (20, 28, 38), WHITE, 12)
    p.rr((16, 364, 414, 450), 14, PANEL, LINE)
    p.tx((30, 376), '預約內容', 13, YEL)
    p.tx((30, 400), '1 天・免責補償 加入・ETC 卡 租借', 14.5)
    p.tx((30, 424), '還車時間 17:00（遊戲時間・約 6 分鐘）', 12.5, MUTE, 'Regular')
    steps = [('①', '櫃台', '證件、ETC 卡、補償方案（點選 3 題）'), ('②', '取車檢查', '繞車一圈找舊傷、拍照記錄'), ('③', '車內確認', '油量、ETC 卡、座椅、後照鏡'),
             ('④', '開一段＋加滿油', '自助加油（沿用 1.6 加油機）'), ('⑤', '還車', '店員檢查、模擬結算')]
    y = 466
    for i, (n, t, s) in enumerate(steps):
        p.circ((40, y + 22), 15, YEL if i == 1 else PANEL2, LINE, 1.2); p.tx((40, y + 22), n, 13, INK if i == 1 else WHITE, anchor='mm')
        if i < 4: p.line([(40, y + 38), (40, y + 60)], LINE, 2)
        p.tx((66, y + 8), t, 15.5); p.tx((66, y + 32), s, 12, MUTE, 'Regular'); y += 60
    p.rr((16, 774, 414, 820), 12, (40, 34, 14), (120, 98, 20), 1)
    p.tx((28, 797), '全部做好＝蓋「完美還車」章，集滿 5 個拿證書', 12.5, (240, 220, 150), anchor='lm')
    p.btn((16, 836, 160, 904), '只練還車', 'dark', 15); p.btn((170, 836, 414, 904), '出發去櫃台', 'yel', 19)
    return p.image()

def play():
    p = Ph(); p.grad((0, 0, 430, 932), (205, 210, 216), (176, 182, 190))
    p.rr((0, 0, 430, 96), 0, BG0)
    p.tx((22, 16), SHOP + ' 空港營業所（虛構）', 12.5, YEL); p.tx((22, 38), '取車檢查：找出舊傷', 23)
    p.rr((300, 18, 414, 80), 14, PANEL2, LINE); p.tx((357, 40), '2／4', 22, GRN, anchor='mm'); p.tx((357, 66), '已拍照', 11, MUTE, 'Regular', anchor='mm')
    car = car_with_scratches(); p.paste(car, (0, 120), 430)
    k = 430 / 900; Y0 = 120
    def at(xy): return (xy[0] * k, Y0 + xy[1] * k)
    p.ring_mark(at(SCR[0]), 22, GRN, '✓ 保險桿刮痕'); dx, dy = at(SCR[1]); p.ring_mark((dx, dy), 22, GRN); p.chip((dx - 30, dy - 52), '✓ 車門刮痕', GRN, INK, 11.5)
    # 正在點：鋁圈（快門框＋閃光）
    cx, cy = at(SCR[2]); p.circ((cx, cy), 30, (255, 255, 255), a=90)
    for sx in (-1, 1):
        for sy in (-1, 1):
            p.line([(cx + sx * 34, cy + sy * 18), (cx + sx * 34, cy + sy * 34), (cx + sx * 18, cy + sy * 34)], WHITE, 3)
    p.chip((cx - 40, cy + 40), '喀嚓！鋁圈刮傷', YEL, INK, 11.5)
    # 點到泥巴：不是刮痕（不扣分）
    p.ring_mark((262, 306), 13, (120, 130, 140)); p.chip((150, 268), '這是泥巴，不是刮痕', (60, 68, 78), WHITE, 11)
    p.chip((16, 410), '拖曳旋轉・兩指放大・點刮痕拍照', (30, 38, 48), WHITE, 11.5)
    p.tx((414, 418), '0:41', 18, INK, anchor='rm')
    for i, s in enumerate(['前', '左側', '後', '右側']): p.btn((16 + i * 100, 446, 108 + i * 100, 486), s, 'dark' if i != 1 else 'yel', 14)
    # 車況確認表（俯視車形）
    p.rr((16, 500, 414, 690), 14, (250, 250, 248), (190, 194, 200), 1)
    p.tx((30, 512), '車況確認表（取車時）', 13.5, INK)
    p.rr((150, 540, 300, 680), 26, None, (60, 66, 74), 2.5)
    for wx, wy in [(144, 566), (300, 566), (144, 650), (300, 650)]: p.rr((wx - 6, wy - 12, wx + 6, wy + 12), 3, (60, 66, 74))
    p.rr((168, 570, 282, 600), 8, None, (60, 66, 74), 1.5); p.tx((225, 552), '前', 11, (80, 86, 94), 'Regular', anchor='mm')
    for (mx, my, t) in [(162, 548, '傷'), (152, 600, '傷'), (138, 560, '傷')]:
        p.circ((mx, my), 10, (220, 60, 50)); p.tx((mx, my), t, 10.5, WHITE, anchor='mm')
    p.tx((316, 560), '傷＝刮痕', 11.5, (80, 86, 94), 'Regular'); p.tx((316, 582), '凹＝凹痕', 11.5, (80, 86, 94), 'Regular'); p.tx((316, 620), '還差 1 處', 13, (200, 60, 50))
    p.tx((316, 642), '（看看後面）', 11, (80, 86, 94), 'Regular')
    # 照片
    for i in range(4):
        x = 16 + i * 100; p.rr((x, 704, x + 92, 792), 8, (255, 255, 255), (190, 194, 200), 1)
        if i < 3:
            c = SCR[i]; ph_ = car.crop((c[0] - 60, c[1] - 40, c[0] + 60, c[1] + 40)); p.paste(ph_, (x + 6, 710), 80)
            p.circ((x + 80, 716), 9, GRN); p.tx((x + 80, 716), '✓', 11, WHITE, anchor='mm')
        else: p.tx((x + 46, 750), '?', 26, (170, 176, 184), anchor='mm')
    p.rr((0, 812, 430, 932), 0, BG0)
    p.btn((16, 834, 150, 902), '提示 −10 秒', 'dark', 14); p.btn((160, 834, 414, 902), '檢查完了 → 車內確認', 'yel', 16)
    return p.image()

def result():
    p = Ph(); p.grad((0, 0, 430, 932), (24, 34, 46), BG0)
    p.rr((0, 0, 430, 58), 0, BG0); p.tx((22, 29), '租車到還車 · 還車結算', 14, YELT, anchor='lm')
    p.rr((330, 10, 418, 50), 20, (36, 56, 74), (70, 92, 116), 1.2); p.tx((374, 30), '× 關閉', 14, anchor='mm')
    p.rr((16, 72, 116, 172), 18, GRN); p.tx((66, 122), 'A', 56, WHITE, anchor='mm')
    p.tx((132, 82), '完美還車！', 26); p.tx((132, 124), '★ ★ ★', 22, YEL)
    p.tx((132, 152), 'ご利用ありがとうございました', 12.5, MUTE, 'Regular', jp=True)
    p.rr((16, 186, 414, 560), 16, (246, 244, 236))
    p.tx((32, 200), '返却チェック（店員檢查）', 15, INK)
    rows = [('取車時的舊傷', '4／4 已拍照記錄', True), ('新的刮痕／凹痕', '沒有', True), ('油量', '満タン（附加油收據）', True),
            ('ETC 卡', '已拔出歸還', True), ('還車時間', '16:52（17:00 前）', True), ('違規', '0', True)]
    y = 232
    for a, b, ok in rows:
        p.tx((32, y), a, 13.5, (70, 76, 84), 'Regular'); p.tx((390, y), b + '  ✓', 13.5, (30, 120, 80), anchor='ra'); y += 32
        p.line([(32, y - 7), (398, y - 7)], (220, 216, 206), 1)
    p.tx((32, y + 6), '追加費用（模擬）', 15, INK); p.tx((398, y + 4), '¥0', 24, (30, 120, 80), anchor='ra')
    p.tx((32, y + 40), '※ 虛擬金額，不會真的扣款', 11, (120, 124, 130), 'Regular')
    # 印章
    p.circ((330, 500), 44, None, (210, 50, 40), 4); p.circ((330, 500), 36, None, (210, 50, 40), 1.5)
    p.tx((330, 490), '完美', 17, (210, 50, 40), anchor='mm'); p.tx((330, 512), '還車', 17, (210, 50, 40), anchor='mm')
    p.rr((16, 574, 414, 664), 14, PANEL, LINE)
    p.tx((30, 588), 'スタンプカード', 14, YEL, jp=True)
    for i in range(5):
        x = 40 + i * 74; p.circ((x + 20, 636), 20, (210, 50, 40) if i < 3 else (50, 60, 72), None)
        p.tx((x + 20, 636), '完' if i < 3 else str(i + 1), 13, WHITE, anchor='mm')
    p.rr((16, 676, 414, 820), 14, (44, 34, 38), (200, 80, 70), 1.2)
    p.tx((30, 690), '沒做到會怎樣（模擬結算）', 13.5, RED)
    p.wrap((30, 714), '新刮痕：NOC（營業損失補償）2 萬円起・沒記錄的舊傷會被當成你撞的。沒加滿：依店家換算補收油錢（比自己加貴）。逾時：延長費。', 372, 12.5, (230, 214, 214))
    p.rr((0, 846, 430, 932), 0, (17, 17, 17))
    p.btn((16, 858, 150, 916), '再租一次', 'yel', 16); p.btn((158, 858, 300, 916), '換一台車', 'dark', 15); p.btn((308, 858, 414, 916), '回關卡', 'dark', 15)
    return p.image()

def cabin_card(w):
    p = Ph(); p.grad((0, 0, 430, 932), (30, 36, 44), (14, 18, 24))
    p.rr((10, 300, 420, 610), 18, PANEL, LINE)
    p.tx((26, 314), '③ 車內確認', 17, YEL)
    # 油表
    L = p._layer(); d = ImageDraw.Draw(L); c = (P(100), P(450)); r = P(56)
    d.arc([c[0] - r, c[1] - r, c[0] + r, c[1] + r], 180, 360, fill=(200, 206, 214, 255), width=P(5)); p.im.alpha_composite(L)
    p.line([(100, 450), (146, 426)], RED, 4); p.circ((100, 450), 6, WHITE)
    p.tx((40, 462), 'E', 14, MUTE); p.tx((150, 462), 'F', 14, WHITE); p.tx((100, 488), '油量：滿 ✓', 14, GRN, anchor='mm')
    # ETC 機
    p.rr((196, 360, 408, 430), 10, (20, 24, 28), (90, 96, 104), 1.5); p.rr((206, 370, 300, 420), 6, (30, 70, 50))
    p.tx((253, 395), 'ETC', 15, (140, 240, 170), anchor='mm'); p.rr((312, 384, 396, 392), 2, (8, 8, 8))
    p.wrap((200, 438), 'ETCカードが挿入されました', 210, 13, WHITE, 'Bold', True)
    p.tx((200, 462), '（已插入 ETC 卡）', 11.5, MUTE, 'Regular')
    for i, (t, ok) in enumerate([('座椅：踩得到煞車', True), ('後照鏡：看到後車窗', True), ('導航語言', True)]):
        p.tx((26 + i * 132, 528), ('✓ ' if ok else '') + t, 11.5, GRN if ok else WHITE)
    p.tx((26, 566), '拖滑桿調座椅、拖小鏡面調後照鏡（簡化，約 20 秒）', 12, MUTE, 'Regular')
    return fitw(p.image().crop((P(6), P(296), P(424), P(614))), w)


# ===== 2026-12-22 更新：取車檢查改用遊戲渲染的玩家車（rent_render.js 產生），標出租車公司常要求檢查的 11 個部位 =====
RV = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'work', 'rent')
PARTS = [('前保險桿四角', False), ('後保險桿四角', False), ('輪框', False), ('車門邊緣', False), ('側裙', True), ('後視鏡（鏡殼、鏡面）', True),
         ('車頂', True), ('擋風玻璃小裂痕', True), ('尾門下緣', True), ('後保險桿上緣防刮板', True), ('門檻踏板（開門看）', True)]
TRAP = (255, 150, 40); NORM = (40, 110, 200)
# 各視角的部位點（render 圖上的像素座標；大多是 rent_render.js 用射線算出的 pts.json，門邊緣、門檻、尾門／防刮板手動對到接縫）
VPTS = {
 'fq': [(1, 147, 461), (1, 355, 524), (3, 476, 522), (3, 783, 430), (4, 655, 382), (5, 644, 456), (6, 568, 348), (6, 296, 306), (7, 551, 222), (8, 478, 283)],
 'top': [(7, 600, 190), (7, 470, 128), (8, 414, 346), (6, 462, 476), (6, 276, 248)],
 'low': [(3, 146, 315), (3, 840, 313), (4, 530, 196), (5, 583, 296), (11, 390, 264), (6, 284, 93)],
}
def ld(k, box=None):
    im = Image.open(os.path.join(RV, k + '.png')).convert('RGB')
    return im.crop(box) if box else im

def pin(d, x, y, n, r=17, st=None):
    trap = PARTS[n - 1][1]; col = TRAP if trap else NORM
    if st == 'cur': d.ellipse([x - r - 9, y - r - 9, x + r + 9, y + r + 9], outline=(255, 214, 0), width=5)
    d.ellipse([x - r, y - r, x + r, y + r], fill=col, outline=(255, 255, 255), width=3)
    d.text((x, y), str(n), font=font(int(r * 1.15)), fill=(255, 255, 255), anchor='mm')
    if st == 'ok':
        d.ellipse([x + r * .45, y - r * 1.25, x + r * 1.45, y - r * .25], fill=(46, 160, 110), outline=(255, 255, 255), width=2)
        d.text((x + r * .95, y - r * .75), '✓', font=font(int(r * .8)), fill=(255, 255, 255), anchor='mm')

def view_card(k, box, pts, w, title, sub):
    """右欄一張渲染圖：裁切、縮放、畫部位點、上方標題"""
    im = ld(k, box); sc = w / im.width; im = im.resize((w, round(im.height * sc)), Image.LANCZOS); d = ImageDraw.Draw(im)
    for n, x, y in pts: pin(d, (x - box[0]) * sc, (y - box[1]) * sc, n, 15)
    head = Image.new('RGB', (w, 74), LBG); hd = ImageDraw.Draw(head)
    hd.text((0, 2), title, font=font(26), fill=INK); hd.text((0, 38), sub, font=font(21, 'Regular'), fill=SUB)
    out = Image.new('RGB', (w, head.height + im.height + 14), LBG); out.paste(head, (0, 0)); out.paste(im, (0, head.height)); return out

def play2():
    p = Ph(); p.grad((0, 0, 430, 932), (205, 211, 220), (186, 192, 200))
    p.rr((0, 0, 430, 96), 0, BG0)
    p.tx((22, 16), SHOP + ' 空港營業所（虛構）', 12.5, YEL); p.tx((22, 38), '取車檢查', 23)
    p.rr((236, 14, 324, 82), 12, PANEL2, LINE); p.tx((280, 36), '7／11', 18, WHITE, anchor='mm'); p.tx((280, 64), '部位看過', 10.5, MUTE, 'Regular', anchor='mm')
    p.rr((330, 14, 418, 82), 12, PANEL2, LINE); p.tx((374, 36), '2', 20, GRN, anchor='mm'); p.tx((374, 64), '舊傷已拍', 10.5, MUTE, 'Regular', anchor='mm')
    box = (110, 120, 890, 724); im = ld('fq', box); sc = 430 / im.width; im = im.resize((P(430), round(im.height * sc * S)), Image.LANCZOS)
    d = ImageDraw.Draw(im); k2 = sc * S
    st = {1: 'ok', 3: 'ok', 4: 'ok', 6: 'ok', 7: 'ok', 8: 'ok', 5: 'cur'}
    for n, x, y in VPTS['fq']: pin(d, (x - box[0]) * k2, (y - box[1]) * k2, n, 26, st.get(n))
    p.im.paste(im, (0, P(96)))
    vh = im.height / S
    # 舊傷：已拍（左後視鏡鏡殼、左前輪框）
    def at(x, y): return ((x - box[0]) * sc, 96 + (y - box[1]) * sc)
    mx, my = at(568, 348); p.line([(mx + 8, my - 8), (mx + 22, my - 26)], (200, 60, 50), 2); p.chip((mx + 12, my - 48), '舊傷：鏡殼刮痕（已拍）', (200, 60, 50), WHITE, 11.5)
    rx, ry = at(476, 522); p.chip((rx - 56, ry + 22), '舊傷：輪框刮傷（已拍）', (200, 60, 50), WHITE, 11.5)
    sx, sy = at(644, 456); p.chip((sx - 40, sy + 28), '側裙：按「蹲低」才看得清楚', YEL, INK, 11.5)
    p.chip((12, 96 + vh - 30), '拖曳繞車・兩指放大', (30, 38, 48), WHITE, 11.5)
    p.tx((418, 96 + vh - 18), '0:52', 17, INK, anchor='rm')
    y0 = 96 + vh + 8
    for i, (s_, hl) in enumerate([('蹲低', True), ('抬高', False), ('開門', False), ('放大', False)]):
        p.btn((14 + i * 102, y0, 108 + i * 102, y0 + 42), s_, 'yel' if hl else 'dark', 15)
    # 車況確認表：11 個部位
    y1 = y0 + 54; p.rr((12, y1, 418, y1 + 236), 14, (250, 250, 248), (190, 194, 200), 1)
    p.tx((26, y1 + 10), '車況確認表', 14, INK); p.tx((404, y1 + 12), '★＝陷阱點', 11.5, (200, 110, 20), 'Regular', anchor='ra')
    state = {1: '✓', 3: '舊傷', 4: '✓', 6: '舊傷', 7: '✓', 8: '✓', 5: '看中'}
    for j, (nm, trap) in enumerate(PARTS):
        cx = 22 + (j % 2) * 200; cy = y1 + 40 + (j // 2) * 32
        n = j + 1; col = TRAP if trap else NORM
        p.circ((cx + 10, cy + 10), 10, col); p.tx((cx + 10, cy + 10), str(n), 11, WHITE, anchor='mm')
        nm2 = nm.replace('（鏡殼、鏡面）', '').replace('（開門看）', '')
        p.tx((cx + 26, cy + 10), ('★' if trap else '') + nm2, 12, (40, 46, 54), anchor='lm')
        s2 = state.get(n, '')
        if s2: p.tx((cx + 188, cy + 10), s2, 11.5, {'✓': (30, 140, 90), '舊傷': (200, 60, 50), '看中': (200, 140, 0)}[s2], anchor='rm')
    # 已拍的照片（遊戲畫面裁切）
    y2 = y1 + 246; p.tx((14, y2 + 2), '已拍 2 張', 12.5, INK)
    full = ld('fq')
    for i, (c, lab) in enumerate([((568, 348), '鏡殼'), ((476, 522), '輪框')]):
        x = 84 + i * 84; ph_ = full.crop((c[0] - 70, c[1] - 50, c[0] + 70, c[1] + 50))
        p.rr((x, y2 - 6, x + 76, y2 + 50), 6, (255, 255, 255), (190, 194, 200), 1); p.paste(ph_, (x + 4, y2 - 2), 68)
        p.chip((x + 4, y2 + 30), lab, (200, 60, 50), WHITE, 10, pad=5)
    for i in range(2):
        x = 252 + i * 84; p.rr((x, y2 - 6, x + 76, y2 + 50), 6, (226, 230, 236), (170, 176, 184), 1); p.tx((x + 38, y2 + 22), '?', 20, (150, 156, 164), anchor='mm')
    p.rr((0, 812, 430, 932), 0, BG0)
    p.btn((16, 834, 150, 902), '提示 −10 秒', 'dark', 14); p.btn((160, 834, 414, 902), '檢查完了 → 簽名', 'yel', 17)
    return p.image()

def board_inspect():
    pw = 520; cw = W - PAD * 2 - pw - 22
    Fm = phone_frame(play2(), pw, '遊玩中（新手難度：顯示部位）', (200, 40, 36))
    cards = [view_card('rq', (150, 120, 790, 470), [], cw, '繞到車尾', '後保險桿四角②、尾門下緣⑨、上緣防刮板⑩'),
             view_card('top', (60, 30, 900, 560), VPTS['top'], cw, '按「抬高」', '車頂⑦、擋風玻璃⑧、後視鏡⑥'),
             view_card('low', (0, 40, 960, 380), VPTS['low'], cw, '按「蹲低」', '側裙⑤、輪框③、門下緣④、門檻⑪')]
    rqp = RQ_PTS()
    if rqp:
        cards[0] = view_card('rq', (150, 120, 790, 470), rqp, cw, '繞到車尾', '後保險桿四角②、尾門下緣⑨、上緣防刮板⑩')
    col = Image.new('RGB', (cw, sum(c.height for c in cards)), LBG); y = 0
    for c in cards: col.paste(c, (0, y)); y += c.height
    body = Image.new('RGB', (W, max(Fm.height, col.height)), LBG); body.paste(Fm, (PAD, 0)); body.paste(col, (PAD + pw + 22, 0))
    # 圖例：11 個部位（★陷阱點橘色）
    lg = Image.new('RGB', (W, 300), LBG); d = ImageDraw.Draw(lg)
    tips = ['繞到車頭斜看', '繞到車尾斜看', '蹲低', '靠近看門後緣', '蹲低', '蹲低看下緣、靠近看鏡面', '抬高往下看', '靠近＋放大', '蹲低或開尾門', '開尾門從上往下看', '點車門開門']
    for j, (nm, trap) in enumerate(PARTS):
        x = PAD + (j % 2) * 510; y = 8 + (j // 2) * 46
        pin(d, x + 18, y + 18, j + 1, 16)
        d.text((x + 44, y + 4), ('★' if trap else '') + nm, font=font(23), fill=INK)
        d.text((x + 44 + d.textlength(('★' if trap else '') + nm, font=font(23)) + 10, y + 7), tips[j], font=font(19, 'Regular'), fill=SUB)
    lg = lg.crop((0, 0, W, 8 + 6 * 46 + 4))
    return stack([title_bar('玩法 2：租車到還車｜取車檢查', '遊戲渲染的玩家車＋11 個常被要求檢查的部位（★＝陷阱點，找到加分）'), vspace(18), body, vspace(10), lg,
                  textrows(['車是遊戲的玩家車模型實際渲染（租車「わ」車牌）；部位位置由程式從車模型算出，每台車通用。舊傷每次隨機 3～5 處，難度越高越常出在★。'], 24), foot()])

def RQ_PTS():
    """尾門與後保險桿的點：讀 pts.json（rq 重新渲染後才有），尾門下緣、防刮板依車牌上方／下方的接縫"""
    import json
    try: m = json.load(open(os.path.join(RV, 'pts.json')))['views']['rq']
    except Exception: return None
    q = lambda n: (m[n]['x'], m[n]['y']) if n in m else None
    out = []
    for n, key in [(2, 'brR'), (2, 'brL'), (3, 'rimRL'), (6, 'mirL')]:
        v = q(key)
        if v: out.append((n, v[0], v[1]))
    t = q('tail')
    if t: out += [(9, t[0] + 30, t[1] - 4), (10, t[0] + 72, t[1] + 44)]
    return out

if __name__ == '__main__':
    A, B, C = start(), play(), result()
    im = stack([title_bar('玩法 2：租車到還車全流程', '設計示意（遊戲車款截圖＋介面合成）｜開始與講評'), vspace(20),
                two_phones(A, C, '5 個步驟一路走完，或只練「取車」「還車」其中一段', '店員照「車況確認表」檢查，全部做好蓋「完美還車」章'),
                textrows(['租車公司「' + SHOP + '」是虛構名稱（用 App 自己的名字），配色自訂。金額都是遊戲內模擬，結算單標明「虛擬金額」。',
                          '還車檢查讀 1.6.1 車損四區（前後左右）＋1.3 刮痕；加油直接開 1.6 自助加油的畫面。'], 26), foot()])
    save(im, '2_租車還車_開始與講評.png')
    save(board_inspect(), '2_租車還車_取車檢查.png')

