# [1.7 設計] 玩法 5：汽車渡輪（示意圖 2 張）。遊戲裡還沒有船，車輛甲板是手繪示意（低面數平塗，照遊戲畫風）
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ui import *
from PIL import Image, ImageDraw
CO = 'ほしなぎフェリー'      # 虛構渡輪公司；船名：ほしなぎ北斗（北海道線）、ほしなぎ南風（九州線）
VP = (215, 470); F = 520; CAMH = 2.0

def pj(X, Y, Z): return (VP[0] + F * X / Z, VP[1] + F * (CAMH - Y) / Z)
def shade(c, k): return tuple(max(0, min(255, int(v * k))) for v in c)

def box(p, x0, x1, y0, y1, z0, z1, col, top=True):
    """長方體（只畫看得到的面：後面＝z0、上面、靠中間那一側）"""
    faces = []
    if top: faces.append(([pj(x0, y1, z0), pj(x1, y1, z0), pj(x1, y1, z1), pj(x0, y1, z1)], shade(col, 1.12)))
    if x0 > 0: faces.append(([pj(x0, y0, z0), pj(x0, y1, z0), pj(x0, y1, z1), pj(x0, y0, z1)], shade(col, .78)))
    if x1 < 0: faces.append(([pj(x1, y0, z0), pj(x1, y1, z0), pj(x1, y1, z1), pj(x1, y0, z1)], shade(col, .78)))
    faces.append(([pj(x0, y0, z0), pj(x1, y0, z0), pj(x1, y1, z0), pj(x0, y1, z0)], col))
    for pts, c in faces: p.poly(pts, c)

def car(p, X, Z, col, h=1.5, w=1.72, L=4.3, light=True):
    """後視的低面數小車：車身、車窗、尾燈、車牌、輪胎"""
    x0, x1 = X - w / 2, X + w / 2
    for sx in (x0 + .12, x1 - .42):   # 輪胎
        box(p, sx, sx + .3, 0, .62, Z + .5, Z + .9, (24, 24, 26), top=False)
    box(p, x0, x1, .32, h * .62, Z, Z + L, col)
    box(p, x0 + .12, x1 - .12, h * .62, h, Z + .45, Z + L - 1.2, shade(col, .95))
    p.poly([pj(x0 + .2, h * .66, Z + .45), pj(x1 - .2, h * .66, Z + .45), pj(x1 - .28, h * .96, Z + .45), pj(x0 + .28, h * .96, Z + .45)], (40, 52, 64))
    for sx in (x0 + .05, x1 - .38):
        p.poly([pj(sx, .7, Z - .01), pj(sx + .33, .7, Z - .01), pj(sx + .33, .86, Z - .01), pj(sx, .86, Z - .01)], (230, 40, 36) if light else (150, 30, 30))
    p.poly([pj(X - .26, .42, Z - .01), pj(X + .26, .42, Z - .01), pj(X + .26, .56, Z - .01), pj(X - .26, .56, Z - .01)], (240, 240, 232))

def person(p, X, Z, pose='stop'):
    """誘導員：白安全帽、螢光背心、深藍制服、紅色誘導棒"""
    s = F / Z; bx, by = pj(X, 0, Z)
    def q(dx, dy): return (bx + dx * s, by - dy * s)
    p.poly([q(-.17, 0), q(-.03, 0), q(-.05, .85), q(-.19, .85)], (30, 40, 70)); p.poly([q(.03, 0), q(.17, 0), q(.19, .85), q(.05, .85)], (34, 44, 76))
    p.poly([q(-.24, .82), q(.24, .82), q(.22, 1.42), q(-.22, 1.42)], (190, 230, 40))
    p.poly([q(-.24, 1.0), q(.24, 1.0), q(.24, 1.05), q(-.24, 1.05)], (220, 224, 228)); p.poly([q(-.24, 1.2), q(.24, 1.2), q(.24, 1.25), q(-.24, 1.25)], (220, 224, 228))
    p.circ(q(0, 1.56), .12 * s, (226, 186, 150)); p.poly([q(-.14, 1.6), q(.14, 1.6), q(.12, 1.74), q(-.12, 1.74)], (245, 245, 245))
    if pose == 'stop':   # 雙手交叉在頭上
        p.line([q(-.22, 1.38), q(-.05, 1.82), q(.2, 2.02)], (30, 40, 70), .08 * s); p.line([q(.22, 1.38), q(.05, 1.82), q(-.2, 2.02)], (34, 44, 76), .08 * s)
        p.line([q(.16, 1.98), q(.42, 2.24)], (255, 70, 50), .07 * s); p.line([q(-.16, 1.98), q(-.42, 2.24)], (255, 70, 50), .07 * s)
        for c in (q(.42, 2.24), q(-.42, 2.24)): p.circ(c, .09 * s, (255, 120, 90), a=160)

def deck(p):
    W_ = 6.8; ZE = 46
    p.grad((0, 0, 430, 932), (70, 74, 80), (50, 54, 60))
    # 地板（漆成灰綠色的鋼板）
    p.poly([pj(-W_, 0, 1.2), pj(W_, 0, 1.2), pj(W_, 0, ZE), pj(-W_, 0, ZE)], (92, 108, 100))
    for z in [6, 9, 13, 18, 25, 34]: p.line([pj(-W_, 0, z), pj(W_, 0, z)], (84, 98, 92), 1)
    for X in (-4.05, -1.35, 1.35, 4.05):   # 車道線（黃色）
        for z in range(2, 44, 3): p.poly([pj(X - .06, 0, z), pj(X + .06, 0, z), pj(X + .06, 0, z + 1.8), pj(X - .06, 0, z + 1.8)], (230, 196, 40))
    # 牆、天花板
    p.poly([pj(-W_, 0, 1.2), pj(-W_, 0, ZE), pj(-W_, 5.2, ZE), pj(-W_, 5.2, 1.2)], (196, 200, 204))
    p.poly([pj(W_, 0, 1.2), pj(W_, 0, ZE), pj(W_, 5.2, ZE), pj(W_, 5.2, 1.2)], (186, 190, 194))
    p.poly([pj(-W_, 5.2, 1.2), pj(W_, 5.2, 1.2), pj(W_, 5.2, ZE), pj(-W_, 5.2, ZE)], (78, 82, 88))
    for z in [6.5, 9, 12.5, 17, 23, 31, 40]:
        p.line([pj(-W_, 5.2, z), pj(W_, 5.2, z)], (60, 64, 70), max(1, 9 / z))
        for sx in (-W_, W_): p.line([pj(sx, 0, z), pj(sx, 5.2, z)], (160, 164, 170), max(1, 6 / z))
        for X in (-3, 0, 3): p.poly([pj(X - .5, 5.19, z + .5), pj(X + .5, 5.19, z + .5), pj(X + .5, 5.19, z + 1.1), pj(X - .5, 5.19, z + 1.1)], (250, 250, 236))
    p.poly([pj(-W_, 0, ZE), pj(W_, 0, ZE), pj(W_, 5.2, ZE), pj(-W_, 5.2, ZE)], (150, 154, 160))
    # 牆上告示（日文：航行中車両甲板立入禁止）
    a, b = pj(-W_, 3.4, 7), pj(-W_, 2.6, 10)
    p.poly([pj(-W_, 3.4, 7), pj(-W_, 3.4, 10.5), pj(-W_, 2.5, 10.5), pj(-W_, 2.5, 7)], (250, 250, 250))
    p.tx((a[0] + 4, a[1] + 6), '航行中', 9.5, (200, 30, 30), jp=True); p.tx((a[0] + 4, a[1] + 21), '車両甲板', 9.5, (30, 30, 30), jp=True); p.tx((a[0] + 4, a[1] + 36), '立入禁止', 9.5, (200, 30, 30), jp=True)
    # 停好的車（遠到近）
    cols = [(230, 232, 236), (40, 44, 52), (150, 30, 36), (90, 110, 140), (200, 200, 196), (60, 90, 70), (170, 150, 120)]
    i = 0
    for Z in [38, 31, 24.5, 18]:
        for X in (-5.4, -2.7, 2.7, 5.4):
            car(p, X, Z, cols[i % len(cols)], light=False); i += 1
    car(p, 5.4, 13.0, (176, 30, 34), light=False); car(p, 2.7, 14.2, (60, 66, 74), light=False)
    car(p, -5.4, 10.4, (200, 200, 196), light=False); car(p, -2.7, 9.6, (235, 236, 238), light=False)
    for X in (-2.7 - .6, -2.7 + .6): box(p, X - .12, X + .12, 0, .18, 9.3, 9.55, (240, 200, 30))   # 輪擋（黃色）
    car(p, 0, 10.5, (34, 60, 120), light=False)            # 自己車道的前車
    person(p, 2.05, 9.0, 'stop')
    car(p, 0, 4.5, (196, 36, 40), 1.62, 1.8, 4.5)          # 玩家車（追車視角）

def play():
    p = Ph(); deck(p)
    p.hud(4, 'D', '鋼板甲板', '汽車渡輪・北海道線', '車両甲板 2 層')
    p.rr((262, 120, 418, 214), 12, (16, 24, 32), (255, 90, 70), 1.5, a=230)
    p.tx((274, 132), '誘導員', 11.5, MUTE, 'Regular'); p.tx((274, 150), '止まれ！', 19, (255, 120, 100), jp=True)
    p.tx((274, 182), '雙手交叉＋長哨', 12.5, WHITE)
    p.rr((150, 686, 280, 766), 12, (16, 24, 32), a=225)
    p.tx((215, 702), '前車 0.9 m', 15, WHITE, anchor='mm')
    for k in range(5): p.rr((166 + k * 20, 720, 182 + k * 20, 732), 3, [GRN, GRN, YEL, (255, 150, 60), RED][k] if k < 4 else (70, 70, 70))
    p.tx((215, 750), 'ピッピッピッ', 11.5, YEL, jp=True, anchor='mm')
    p.coach(226, '慢慢踩煞車，停在誘導員指的位置', '甲板上時速 5 以下・旁邊的車只隔一點點')
    p.tx((20, 778), '手繪示意（遊戲尚無船）', 10.5, (230, 230, 230), 'Regular')
    return p.image()

def start():
    p = Ph(); p.grad((0, 0, 430, 932), (22, 40, 58), BG0)
    p.header('新玩法 · 汽車渡輪', '開車上船、下船')
    p.tx((22, 108), CO + '（虛構）', 13, YEL)
    routes = [('北海道線', '本州 → 苫小牧（夜行）', 'ほしなぎ北斗', True), ('九州線', '大阪 → 別府（夜行）', 'ほしなぎ南風', False)]
    y = 134
    for t, s, ship, on in routes:
        p.rr((16, y, 414, y + 92), 14, (30, 52, 74) if on else PANEL, YEL if on else LINE, 2 if on else 1.2)
        # 船的剪影
        p.poly([(310, y + 62), (404, y + 62), (392, y + 80), (322, y + 80)], (230, 236, 240)); p.rr((326, y + 44, 388, y + 62), 3, (230, 236, 240)); p.rr((346, y + 32, 372, y + 44), 3, (230, 236, 240))
        p.line([(316, y + 70), (398, y + 70)], (60, 120, 200), 2)
        p.tx((32, y + 14), t, 19); p.tx((32, y + 46), s, 13, MUTE, 'Regular', jp=False); p.tx((32, y + 66), '船名：' + ship, 12, (190, 210, 230), 'Regular', jp=False)
        y += 104
    steps = ['乗船手続き：出示預約、車檢證，量車長', '排隊：開到指定的待機車道，熄火等', '上船：照誘導員手勢，慢慢開上坡道與跳板', '停好：P 檔、手煞車、熄火、收後照鏡',
             '航行：快轉（甲板禁止進入）', '下船：照順序開下船，出港先靠左']
    y = 356
    for i, s in enumerate(steps):
        p.circ((34, y + 10), 12, YEL if i in (2, 3) else PANEL2); p.tx((34, y + 10), str(i + 1), 12, INK if i in (2, 3) else WHITE, anchor='mm')
        p.tx((56, y + 10), s, 13, WHITE if i in (2, 3) else (200, 206, 214), 'Bold' if i in (2, 3) else 'Regular', anchor='lm'); y += 36
    p.rr((16, 584, 414, 676), 14, PANEL, LINE)
    p.tx((30, 596), '真實提醒', 13, YEL)
    p.wrap((30, 620), '同行的人多半從旅客入口另外上船；租車要不要、能不能上渡輪，出發前先問租車公司。', 372, 12.5, (210, 216, 222))
    p.rr((16, 690, 414, 790), 14, PANEL, LINE)
    p.tx((30, 702), '誘導員手勢', 13, YEL)
    for i, s in enumerate(['こちらへ', '右へ', '左へ', 'ゆっくり', '止まれ']):
        p.chip((30 + i * 76, 730), s, (60, 76, 92), WHITE, 11.5, jp=True)
    p.tx((30, 768), '看手勢開；聽到長哨＝馬上停', 12, MUTE, 'Regular')
    p.btn((16, 836, 414, 904), '到港口（乗船手続き）', 'yel', 18)
    return p.image()

def result():
    p = Ph(); p.grad((0, 0, 430, 932), (22, 40, 58), BG0)
    p.rr((0, 0, 430, 58), 0, BG0); p.tx((22, 29), '汽車渡輪 · 北海道線 · 下船完成', 14, YELT, anchor='lm')
    p.rr((330, 10, 418, 50), 20, (36, 56, 74), (70, 92, 116), 1.2); p.tx((374, 30), '× 關閉', 14, anchor='mm')
    p.rr((16, 72, 116, 172), 18, GRN); p.tx((66, 122), 'A', 56, WHITE, anchor='mm')
    p.tx((132, 80), '上船・下船成功', 24); p.tx((132, 120), '★ ★ ★', 22, YEL); p.tx((236, 124), '苫小牧港 到着', 13, MUTE, 'Regular', jp=True)
    tiles = [('0.3 m', '停車誤差'), ('0.7 秒', '手勢反應'), ('4 km/h', '甲板最高'), ('0', '碰撞')]
    for i, (v, l) in enumerate(tiles):
        x = 16 + i * 100; p.rr((x, 186, x + 94, 248), 12, (32, 36, 42)); p.tx((x + 47, 207), v, 17, anchor='mm'); p.tx((x + 47, 234), l, 11.5, MUTE, 'Regular', anchor='mm')
    p.tx((22, 266), '每一步', 15)
    rows = [('乗船手続き', '預約、車檢證、車長 5m 未満', True), ('上坡道・跳板', '時速 5 以下、沒有急加速', True), ('照手勢停車', '5 次手勢都照做', True),
            ('停好之後', 'P → 手煞車 → 熄火 → 收後照鏡', True), ('下船', '等前車動了才起步', True), ('出港第一個路口', '靠左行駛 ✓', True)]
    y = 292
    for a, b, ok in rows:
        p.rr((16, y, 414, y + 46), 10, (28, 34, 40)); p.tx((32, y + 23), '✓', 16, GRN, anchor='mm')
        p.tx((50, y + 14), a, 13.5, WHITE, anchor='lm'); p.tx((50, y + 33), b, 11.5, MUTE, 'Regular', anchor='lm'); y += 52
    p.rr((16, 612, 414, 760), 16, PANEL, LINE)
    p.tx((30, 624), '船章', 14, YEL)
    for i, (t, on) in enumerate([('北海道線', True), ('九州線', False)]):
        cx = 110 + i * 200; col = (60, 140, 220) if on else (70, 80, 92)
        p.circ((cx, 694), 44, None, col, 4); p.circ((cx, 694), 36, None, col, 1.5)
        p.tx((cx, 682), '⚓' if False else '船', 18, col, anchor='mm'); p.tx((cx, 708), t, 12, col, anchor='mm')
    p.tx((22, 790), '收集兩條航線的船章 → 成就「海上自駕」', 12.5, (190, 240, 210))
    p.rr((0, 846, 430, 932), 0, (17, 17, 17))
    p.btn((16, 858, 150, 916), '再上一次', 'yel', 16); p.btn((158, 858, 300, 916), '換九州線', 'dark', 15); p.btn((308, 858, 414, 916), '回關卡', 'dark', 15)
    return p.image()

def gestures(w):
    """右欄：5 種誘導手勢（簡化人形）"""
    im = Image.new('RGB', (w, 250), (250, 250, 248)); d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 0, w - 1, 249], 14, outline=(200, 204, 210), width=2)
    names = [('こちらへ', '往前'), ('右へ', '往右'), ('左へ', '往左'), ('ゆっくり', '慢慢'), ('止まれ', '停')]
    cw = w / 5
    for i, (jp_, zh) in enumerate(names):
        cx = cw * (i + .5); by = 170
        d.line([(cx - 8, by), (cx - 4, by - 44)], fill=(30, 40, 70), width=6); d.line([(cx + 8, by), (cx + 4, by - 44)], fill=(30, 40, 70), width=6)
        d.rectangle([cx - 13, by - 84, cx + 13, by - 42], fill=(190, 230, 40)); d.ellipse([cx - 10, by - 106, cx + 10, by - 86], fill=(226, 186, 150))
        d.chord([cx - 11, by - 110, cx + 11, by - 92], 180, 360, fill=(245, 245, 245), outline=(180, 180, 180))
        sh_l, sh_r = (cx - 13, by - 80), (cx + 13, by - 80)
        arms = {0: [((cx - 26, by - 60), (cx - 30, by - 92)), ((cx + 26, by - 60), (cx + 30, by - 92))],
                1: [((cx - 24, by - 54), (cx - 24, by - 44)), ((cx + 34, by - 80), (cx + 52, by - 80))],
                2: [((cx - 34, by - 80), (cx - 52, by - 80)), ((cx + 24, by - 54), (cx + 24, by - 44))],
                3: [((cx - 30, by - 66), (cx - 44, by - 62)), ((cx + 30, by - 66), (cx + 44, by - 62))],
                4: [((cx + 8, by - 110), (cx + 22, by - 126)), ((cx - 8, by - 110), (cx - 22, by - 126))]}[i]
        for sh, (el, ha) in zip((sh_l, sh_r), arms):
            d.line([sh, el, ha], fill=(30, 40, 70), width=6)
            d.line([ha, (ha[0] + (ha[0] - el[0]) * .9, ha[1] + (ha[1] - el[1]) * .9)], fill=(240, 70, 50), width=5)
        d.text((cx, by + 24), jp_, font=font(21, 'Bold', True), fill=INK, anchor='mm'); d.text((cx, by + 52), zh, font=font(19, 'Regular'), fill=SUB, anchor='mm')
    return im

if __name__ == '__main__':
    A, C = start(), result()
    im = stack([title_bar('玩法 5：汽車渡輪', '設計示意（介面合成；渡輪場景為新做）｜開始與講評'), vspace(20),
                two_phones(A, C, '選航線 → 6 個步驟；船公司、船名都是虛構', '停車誤差、手勢反應、每一步打勾；收集航線船章'),
                textrows(['公司「' + CO + '」、船名「ほしなぎ北斗／南風」為原創（上線前再查一次商標）；港口用地名，不代表任何真實航線業者。',
                          '撞到旁邊的車＝車損扣分；碰到誘導員＝失敗（不血腥，畫面變暗＋說明）。'], 25), foot()])
    save(im, '5_汽車渡輪_開始與講評.png')
    cw = W - PAD * 2 - 600 - 22
    right = callouts([('照手勢開', '誘導員 5 種手勢＋哨音；雙手交叉、長哨＝馬上停。反應時間算分。'),
                      ('前車距離', '倒車雷達式的嗶嗶聲與色條；甲板上時速 5 以下，超過就提醒。'),
                      ('停好再下車', 'P 檔、手煞車（國交省特別提醒）、熄火、收後照鏡；航行中不能回甲板。')], cw)
    g = gestures(cw)
    col = Image.new('RGB', (cw, right.height + g.height + 10), LBG); col.paste(right, (0, 0)); col.paste(g, (0, right.height + 10))
    Fm = phone_frame(play(), 600, '遊玩中', (200, 40, 36))
    body = Image.new('RGB', (W, max(Fm.height, col.height)), LBG); body.paste(Fm, (PAD, 0)); body.paste(col, (PAD + 622, 6))
    im = stack([title_bar('玩法 5：汽車渡輪｜車輛甲板', '跟著誘導員開進車道，前車 0.9 m：「止まれ」'), vspace(20), body, vspace(8),
                textrows(['車輛甲板、誘導員是手繪示意（低面數、平塗，照遊戲畫風）；實作時用遊戲引擎建模（甲板＝封閉停車區，碰撞照看得到的）。'], 25), foot()])
    save(im, '5_汽車渡輪_車輛甲板.png')
