# [1.7 設計] 玩法 5：汽車渡輪（示意圖 2 張）。3D 畫面全部用遊戲引擎實際渲染（scene17.js：港口排隊＋船艏開口、車輛甲板、誘導員手勢），
# 介面用 ui.py 疊上去。渲染檔在 tools/work/des17/shots/（先跑 scene17.js）。
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ui import *
from PIL import Image, ImageDraw
SHOT = os.environ.get('SHOT17', os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'work', 'des17', 'shots'))
def shot(n): return os.path.join(SHOT, n + '.png')
CO = 'ほしなぎフェリー'      # 虛構渡輪公司；船名：ほしなぎ北斗（北海道線）、ほしなぎ南風（九州線）

def banner(p, box, path, crop, r=14, label=None):
    """把渲染圖的一塊（crop＝0～1 的比例框）貼成圓角橫幅"""
    im = Image.open(path).convert('RGB'); W0, H0 = im.size
    c = im.crop((int(crop[0] * W0), int(crop[1] * H0), int(crop[2] * W0), int(crop[3] * H0)))
    bw, bh = P(box[2] - box[0]), P(box[3] - box[1])
    k = max(bw / c.width, bh / c.height); c = c.resize((round(c.width * k), round(c.height * k)), Image.LANCZOS)
    x0 = (c.width - bw) // 2; y0 = (c.height - bh) // 2; c = c.crop((x0, y0, x0 + bw, y0 + bh))
    m = Image.new('L', (bw, bh), 0); ImageDraw.Draw(m).rounded_rectangle([0, 0, bw - 1, bh - 1], P(r), fill=255)
    p.im.paste(c, (P(box[0]), P(box[1])), m)
    if label: p.chip((box[0] + 8, box[1] + 8), label, (16, 24, 32), WHITE, 11.5)

def play_port():
    p = Ph(); p.photo(shot('5_port'))
    p.hud(0, 'D', '港口', '汽車渡輪・北海道線', '乗船待機 4 號車道')
    p.rr((262, 120, 418, 214), 12, (16, 24, 32), (90, 200, 140), 1.5, a=230)
    p.tx((274, 132), '誘導員', 11.5, MUTE, 'Regular'); p.tx((274, 150), 'こちらへ', 19, (150, 240, 180), jp=True)
    p.tx((274, 182), '前車動了才前進', 12.5, WHITE)
    p.coach(226, '開到 4 號待機車道，熄火等', '前面的車開走、誘導員揮手，才依序前進')
    p.chip((16, 752), '乗船手続き ✓  車長 4.0 m', (16, 24, 32), WHITE, 12)
    return p.image()

def play_deck():
    p = Ph(); p.photo(shot('5_deck'))
    p.hud(4, 'D', '鋼板甲板', '汽車渡輪・北海道線', '車両甲板 2 層')
    p.rr((262, 120, 418, 214), 12, (16, 24, 32), (255, 90, 70), 1.5, a=230)
    p.tx((274, 132), '誘導員', 11.5, MUTE, 'Regular'); p.tx((274, 150), '止まれ！', 19, (255, 120, 100), jp=True)
    p.tx((274, 182), '雙手交叉＋長哨', 12.5, WHITE)
    p.coach(226, '慢慢踩煞車，停在誘導員指的位置', '甲板上時速 5 以下・旁邊的車只隔一點點')
    p.rr((288, 704, 418, 784), 12, (16, 24, 32), a=225)
    p.tx((353, 720), '前車 0.9 m', 15, WHITE, anchor='mm')
    for k in range(5): p.rr((304 + k * 20, 738, 320 + k * 20, 750), 3, [GRN, GRN, YEL, (255, 150, 60), RED][k] if k < 4 else (70, 70, 70))
    p.tx((353, 768), 'ピッピッピッ', 11.5, YEL, jp=True, anchor='mm')
    return p.image()

def start():
    p = Ph(); p.grad((0, 0, 430, 932), (22, 40, 58), BG0)
    p.header('新玩法 · 汽車渡輪', '開車上船、下船')
    banner(p, (16, 104, 414, 228), shot('5_port'), (0.0, 0.395, 1.0, 0.54), label='船艏開口・待機車道（遊戲畫面）')
    p.tx((22, 240), CO + '（虛構）', 13, YEL)
    routes = [('北海道線', '本州 → 苫小牧（夜行）', 'ほしなぎ北斗', True), ('九州線', '大阪 → 別府（夜行）', 'ほしなぎ南風', False)]
    for i, (t, s, ship, on) in enumerate(routes):
        x = 16 + i * 203
        p.rr((x, 264, x + 195, 350), 14, (30, 52, 74) if on else PANEL, YEL if on else LINE, 2 if on else 1.2)
        p.tx((x + 14, 276), t, 18); p.tx((x + 14, 306), s, 12, MUTE, 'Regular'); p.tx((x + 14, 326), '船名：' + ship, 11.5, (190, 210, 230), 'Regular')
    steps = ['乗船手続き：出示預約、車檢證，量車長', '排隊：開到指定的待機車道，熄火等', '上船：照誘導員手勢，慢慢開上坡道與跳板', '停好：P 檔、手煞車、熄火、收後照鏡',
             '航行：快轉（甲板禁止進入）', '下船：照順序開下船，出港先靠左']
    y = 364
    for i, s in enumerate(steps):
        p.circ((34, y + 10), 12, YEL if i in (2, 3) else PANEL2); p.tx((34, y + 10), str(i + 1), 12, INK if i in (2, 3) else WHITE, anchor='mm')
        p.tx((56, y + 10), s, 13, WHITE if i in (2, 3) else (200, 206, 214), 'Bold' if i in (2, 3) else 'Regular', anchor='lm'); y += 34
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
    rows = [('乗船手続き', '預約、車檢證、車長 5m 未満'), ('上坡道・跳板', '時速 5 以下、沒有急加速'), ('照手勢停車', '5 次手勢都照做'),
            ('停好之後', 'P → 手煞車 → 熄火 → 收後照鏡'), ('下船', '等前車動了才起步'), ('出港第一個路口', '靠左行駛 ✓')]
    y = 292
    for a, b in rows:
        p.rr((16, y, 414, y + 46), 10, (28, 34, 40)); p.tx((32, y + 23), '✓', 16, GRN, anchor='mm')
        p.tx((50, y + 14), a, 13.5, WHITE, anchor='lm'); p.tx((50, y + 33), b, 11.5, MUTE, 'Regular', anchor='lm'); y += 52
    p.rr((16, 612, 414, 760), 16, PANEL, LINE)
    p.tx((30, 624), '船章', 14, YEL)
    for i, (t, on) in enumerate([('北海道線', True), ('九州線', False)]):
        cx = 110 + i * 200; col = (60, 140, 220) if on else (70, 80, 92)
        p.circ((cx, 694), 44, None, col, 4); p.circ((cx, 694), 36, None, col, 1.5)
        p.tx((cx, 682), '船', 18, col, anchor='mm'); p.tx((cx, 708), t, 12, col, anchor='mm')
    p.tx((22, 790), '收集兩條航線的船章 → 成就「海上自駕」', 12.5, (190, 240, 210))
    p.rr((0, 846, 430, 932), 0, (17, 17, 17))
    p.btn((16, 858, 150, 916), '再上一次', 'yel', 16); p.btn((158, 858, 300, 916), '換九州線', 'dark', 15); p.btn((308, 858, 414, 916), '回關卡', 'dark', 15)
    return p.image()

def gestures(w):
    """5 種誘導手勢：同一個 1.6.1 工作人員模型擺姿勢，遊戲引擎渲染"""
    names = [('come', 'こちらへ', '往前'), ('right', '右へ', '往右'), ('left', '左へ', '往左'), ('slow', 'ゆっくり', '慢慢'), ('stop', '止まれ', '停')]
    cw = (w - 8) // 5; ih = 0; cells = []
    for k, jp_, zh in names:
        im = Image.open(shot('5_g_' + k)).convert('RGB'); W0, H0 = im.size
        im = im.crop((int(W0 * .1), int(H0 * .06), int(W0 * .9), int(H0 * .97)))
        im = im.resize((cw - 8, round(im.height * (cw - 8) / im.width)), Image.LANCZOS); cells.append((im, jp_, zh)); ih = im.height
    out = Image.new('RGB', (w, ih + 76), (250, 250, 248)); d = ImageDraw.Draw(out)
    d.rounded_rectangle([0, 0, w - 1, ih + 75], 14, outline=(200, 204, 210), width=2)
    for i, (im, jp_, zh) in enumerate(cells):
        x = 4 + i * cw + 4; out.paste(im, (x, 6))
        d.text((x + im.width / 2, ih + 26), jp_, font=font(22, 'Bold', True), fill=INK, anchor='mm'); d.text((x + im.width / 2, ih + 56), zh, font=font(19, 'Regular'), fill=SUB, anchor='mm')
    return out

if __name__ == '__main__':
    A, C = start(), result()
    im = stack([title_bar('玩法 5：汽車渡輪', '設計示意（遊戲引擎渲染＋介面合成）｜開始與講評'), vspace(20),
                two_phones(A, C, '選航線 → 6 個步驟；船公司、船名都是虛構', '停車誤差、手勢反應、每一步打勾；收集航線船章'),
                textrows(['公司「' + CO + '」、船名「ほしなぎ北斗／南風」為原創（上線前再查一次商標）；港口用地名，不代表任何真實航線業者。',
                          '撞到旁邊的車＝車損扣分；碰到誘導員＝失敗（不血腥，畫面變暗＋說明）。'], 25), foot()])
    save(im, '5_汽車渡輪_開始與講評.png')
    L, R = play_port(), play_deck()
    G = gestures(W - PAD * 2)
    im = stack([title_bar('玩法 5：汽車渡輪｜港口與車輛甲板', '排隊上船 → 跟著誘導員開進甲板，前車 0.9 m：「止まれ」'), vspace(20),
                two_phones(L, R, '港口：照號碼排隊，船艏開口放下跳板；前面是 1.6.1 新貨車、觀光巴士', '甲板：鋼構天花板與燈、白線、黃色輪擋、往上層的坡道；前後都是停好的車',
                           '港口排隊', '車輛甲板'), vspace(14),
                stack([G]), vspace(10),
                textrows(['畫面都是遊戲引擎實際渲染：車輛、工作人員（反光背心、安全帽、指揮棒）用遊戲現有模型；港口、船、甲板是原型場景，實作時照這個建模，碰撞＝看得到的。'], 24), foot()])
    save(im, '5_汽車渡輪_車輛甲板.png')
