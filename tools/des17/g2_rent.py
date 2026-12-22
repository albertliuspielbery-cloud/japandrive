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

if __name__ == '__main__':
    A, B, C = start(), play(), result()
    im = stack([title_bar('玩法 2：租車到還車全流程', '設計示意（遊戲車款截圖＋介面合成）｜開始與講評'), vspace(20),
                two_phones(A, C, '5 個步驟一路走完，或只練「取車」「還車」其中一段', '店員照「車況確認表」檢查，全部做好蓋「完美還車」章'),
                textrows(['租車公司「' + SHOP + '」是虛構名稱（用 App 自己的名字），配色自訂。金額都是遊戲內模擬，結算單標明「虛擬金額」。',
                          '還車檢查讀 1.6.1 車損四區（前後左右）＋1.3 刮痕；加油直接開 1.6 自助加油的畫面。'], 26), foot()])
    save(im, '2_租車還車_開始與講評.png')
    cw = W - PAD * 2 - 600 - 22
    right = callouts([('繞車檢查', '3D 車可拖曳旋轉；舊傷每次隨機 3～5 處（保險桿角、車門、鋁圈、後照鏡…）。'),
                      ('點中＝拍照', '快門聲＋閃光，照片進「車況確認表」。點到泥巴、反光不扣分，只會說明。'),
                      ('漏拍會吃虧', '還車時店員會把沒記錄的舊傷當成你撞的（模擬索賠）。')], cw)
    cc = cabin_card(cw)
    col = Image.new('RGB', (cw, right.height + cc.height + 10), LBG); col.paste(right, (0, 0)); col.paste(cc, (0, right.height + 10))
    F = phone_frame(B, 600, '遊玩中', (200, 40, 36))
    body = Image.new('RGB', (W, max(F.height, col.height)), LBG); body.paste(F, (PAD, 0)); body.paste(col, (PAD + 622, 6))
    im = stack([title_bar('玩法 2：租車到還車｜取車檢查', '繞車一圈找舊傷：已拍 2 處、正在拍鋁圈，還差 1 處'), vspace(20), body, vspace(8),
                textrows(['真實做法：取車時和店員一起繞車，在「車況確認表」上標出傷痕，自己也用手機拍照留存；還車前加滿油、保留加油收據。'], 25), foot()])
    save(im, '2_租車還車_取車檢查.png')
