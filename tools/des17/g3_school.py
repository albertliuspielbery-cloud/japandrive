# [1.7 設計] 玩法 3：通學路（スクールゾーン）（示意圖 2 張）
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ui import *
from PIL import Image, ImageDraw
PPLW = '/home/claude/wk/T161PPL/tools/work/ppl161/'
CROSS = PPLW + 'cmp_a_A.png'     # 1.6.1 新人形：斑馬線（小學生黃帽、高齡者）
GUARD = PPLW + 'cmp_a_C.png'     # 1.6.1 新人形：工作人員（反光背心）＋小學生、綠色路肩
BELT = PPLW + 'cmp_b_C.png'
K = 1864 / 1080 / 2              # 1080×648 原圖 → 橫拿邏輯座標
def L(x, y, yo=64.5): return (x * K, y * K - yo)

def sign_ped(p, c, r=26):
    """規制標識「歩行者専用」：藍底圓、白色大人牽小孩（簡化）"""
    x, y = c; p.circ(c, r, (30, 90, 200), (255, 255, 255), 2)
    for (dx, s) in [(-7, 1), (8, .75)]:
        hx = x + dx; p.circ((hx, y - r * .42 * s - 2), r * .13 * s, (255, 255, 255))
        p.line([(hx, y - r * .3 * s), (hx, y + r * .2)], (255, 255, 255), 3.2 * s)
        p.line([(hx, y + r * .18), (hx - 5 * s, y + r * .6)], (255, 255, 255), 2.6 * s); p.line([(hx, y + r * .18), (hx + 5 * s, y + r * .6)], (255, 255, 255), 2.6 * s)
    p.line([(x - 7, y - 2), (x + 8, y)], (255, 255, 255), 2.2)
def plate(p, box, lines, sz=11):
    p.rr(box, 2, (255, 255, 255), (20, 20, 20), 1.2); y = box[1] + 3
    for s in lines: p.tx(((box[0] + box[2]) / 2, y), s, sz, (20, 20, 20), jp=True, anchor='mt'); y += sz + 3
def sign_30(p, c, r=24):
    p.circ(c, r, (255, 255, 255), (210, 30, 30), 5); p.tx(c, '30', r * .95, (30, 60, 160), anchor='mm')

def road_text(p, txt, quad, sz=120, col=(245, 245, 240, 235)):
    """把文字用透視貼到路面（quad＝左上、右上、右下、左下，邏輯座標）"""
    f = font(sz, 'Black', True); d0 = ImageDraw.Draw(Image.new('L', (1, 1)))
    w = int(d0.textlength(txt, font=f)) + 20; h = int(sz * 1.3)
    t = Image.new('RGBA', (w, h), (0, 0, 0, 0)); ImageDraw.Draw(t).text((10, 0), txt, font=f, fill=col)
    q = [(P(x), P(y)) for x, y in quad]
    import numpy as np
    def coeffs(src, dst):
        A = []
        for (x, y), (u, v) in zip(dst, src):
            A.append([x, y, 1, 0, 0, 0, -u * x, -u * y]); A.append([0, 0, 0, x, y, 1, -v * x, -v * y])
        B = np.array(src).reshape(8); return np.linalg.solve(np.array(A, float), B)
    c = coeffs([(0, 0), (w, 0), (w, h), (0, h)], q)
    out = t.transform(p.im.size, Image.PERSPECTIVE, tuple(c), Image.BICUBIC); p.im.alpha_composite(out)

def start():
    p = Ph(); p.grad((0, 0, 430, 932), (24, 34, 46), BG0)
    p.header('新玩法 · 通學路・放學時段', 'スクールゾーン')
    im = Image.open(BELT).convert('RGB').crop((0, 60, 1080, 648)); p.paste(im, (16, 104), 398)
    p.rr((16, 104, 414, 321), 14, None, LINE, 1.2)
    x = 26
    for s in ['平日 15:10', '住宅區窄路', '速限 30']: x += p.chip((x, 112), s, (20, 28, 38), WHITE, 12) + 6
    p.rr((16, 334, 414, 432), 14, PANEL, LINE)
    sign_30(p, (52, 370)); p.tx((52, 404), 'ゾーン30', 10.5, WHITE, jp=True, anchor='mm')
    p.wrap((90, 346), '沒有中央線的生活道路：2026 年 9 月 1 日起法定速限 30（原本 60）。有標誌照標誌。', 314, 12.5, (220, 226, 232))
    p.tx((22, 450), '這關會遇到', 15)
    items = [('小學生成群走', '黃帽、書包；有人會突然回頭、跑起來'), ('從車子後面衝出', '球先滾出來＝小孩就在後面'), ('導護志工舉旗', '旗子舉起來就在停止線前停'),
             ('グリーンベルト', '綠色路肩是行人的，車輪不要壓上去'), ('時間限制標誌', '「歩行者専用 7-9」這時段車不能進'), ('ハンプ（減速丘）', '開太快會「咚」一下')]
    y = 476
    for t, s in items:
        p.circ((30, y + 12), 4, YEL); p.tx((44, y), t, 14); p.tx((44, y + 22), s, 11.5, MUTE, 'Regular'); y += 46
    sign_ped(p, (372, 520), 24); plate(p, (326, 552, 418, 616), ['7-9', '土・日・休日', 'を除く'], 11)
    p.rr((16, 762, 414, 820), 12, (40, 34, 14), (120, 98, 20), 1)
    p.wrap((28, 770), '目標：讓小朋友全部安全到家。看到「預兆」就先慢下來＝危險預知分數。', 376, 12.5, (240, 220, 150))
    p.btn((16, 836, 414, 904), '開始（放學時段）', 'yel', 19)
    return p.image()

def meter(p, x, y, v=72, combo=3):
    p.rr((x, y, x + 170, y + 46), 12, (16, 24, 32), a=215)
    p.tx((x + 10, y + 12), '危險預知', 11.5, YEL, anchor='lm'); p.tx((x + 160, y + 12), str(v), 15, WHITE, anchor='rm')
    p.rr((x + 10, y + 28, x + 160, y + 36), 4, (50, 60, 72)); p.rr((x + 10, y + 28, x + 10 + 150 * v / 100, y + 36), 4, GRN)
    if combo: p.chip((x + 178, y + 8), '預判 ×' + str(combo), YEL, INK, 13)

def play_cross():
    p = Ph(land=True); p.photo(CROSS)
    p.hud_land(0, 'D', '通學路', '小朋友 14／23 到家')
    meter(p, 172, 52, 78, 4)
    kid = L(412, 376); eld = L(255, 346)
    p.ring_mark(kid, 26, YEL); p.chip((kid[0] - 66, kid[1] - 62), '預兆：小學生可能折返', YEL, INK, 12)
    p.ring_mark(eld, 30, (120, 220, 150)); p.chip((eld[0] - 128, eld[1] + 34), '高齡者走得慢：等走完', (120, 220, 150), INK, 12)
    p.coach(372, '停在停止線前 ✓　斑馬線上有人一定要停（道交法 38 條）', None, GRN)
    return p.image()

def play_guard():
    p = Ph(land=True); p.photo(GUARD)
    hand = L(468, 322); tip = (hand[0] + 175, hand[1] - 16)
    p.line([hand, tip], (230, 230, 230), 3)
    p.poly([(tip[0] - 70, tip[1] - 46), (tip[0], tip[1] - 46), (tip[0], tip[1]), (tip[0] - 70, tip[1] + 2)], (255, 214, 0), ol=(120, 100, 0), wd=1)
    p.tx((tip[0] - 35, tip[1] - 22), '横断中', 15, (20, 20, 20), jp=True, anchor='mm')
    p.hud_land(0, 'D', '通學路', '小朋友 9／23 到家')
    meter(p, 172, 52, 64, 2)
    g = L(507, 345); p.chip((g[0] + 70, g[1] - 150), '導護志工舉旗＝停', YEL, INK, 13)
    belt = L(900, 520); p.chip((belt[0] - 40, belt[1] - 60), 'グリーンベルト（行人的）', (60, 170, 110), WHITE, 12)
    p.line([(belt[0] + 20, belt[1] - 34), (belt[0] + 10, belt[1] - 6)], (60, 170, 110), 3)
    kid = L(177, 420); p.ring_mark(kid, 24, YEL)
    p.coach(372, '旗子放下、小朋友走完再開；起步前再看一次左右', None, YEL)
    return p.image()

def result():
    p = Ph(); p.grad((0, 0, 430, 932), (24, 34, 46), BG0)
    p.rr((0, 0, 430, 58), 0, BG0); p.tx((22, 29), '通學路 · 放學時段 · 標準', 14, YELT, anchor='lm')
    p.rr((330, 10, 418, 50), 20, (36, 56, 74), (70, 92, 116), 1.2); p.tx((374, 30), '× 關閉', 14, anchor='mm')
    p.rr((16, 72, 116, 172), 18, GRN); p.tx((66, 122), 'A', 56, WHITE, anchor='mm')
    p.tx((132, 78), '危險預知 86', 26); p.tx((132, 118), '★ ★ ★', 22, YEL); p.tx((236, 122), '預判連擊 ×5', 13, MUTE, 'Regular')
    p.rr((132, 146, 414, 172), 8, (34, 70, 56)); p.tx((273, 159), '小朋友全部安全到家 23／23', 13, (190, 240, 210), anchor='mm')
    tiles = [('31', '最高時速'), ('22', '平均時速'), ('1.6 m', '最近距離'), ('0', '違規')]
    for i, (v, l) in enumerate(tiles):
        x = 16 + i * 100; p.rr((x, 186, x + 94, 248), 12, (32, 36, 42)); p.tx((x + 47, 207), v, 18, anchor='mm'); p.tx((x + 47, 234), l, 11.5, MUTE, 'Regular', anchor='mm')
    p.tx((22, 266), '每個危險', 15)
    ev = [('預判', GRN, '小學生成群（綠色路肩）', '提早放慢到 20'), ('預判', GRN, '導護志工舉旗', '停止線前停住'), ('及時', YEL2, '球滾出來 → 小孩衝出', '看到球 0.6 秒才鬆油門'),
          ('預判', GRN, '腳踏車從巷子出來', 'カーブミラー看到就慢'), ('預判', GRN, '高齡者慢慢過馬路', '等走完'), ('預判', GRN, 'ハンプ', '過丘 18 km/h')]
    y = 292
    for tag_, col, t, s in ev:
        p.rr((16, y, 414, y + 48), 10, (28, 34, 40)); p.rr((24, y + 12, 74, y + 36), 7, col); p.tx((49, y + 24), tag_, 12, INK, anchor='mm')
        p.tx((84, y + 15), t, 13.5, WHITE, anchor='lm'); p.tx((84, y + 35), s, 11.5, MUTE, 'Regular', anchor='lm'); y += 54
    p.rr((16, 622, 414, 762), 16, (44, 40, 24), (200, 170, 60), 1.2)
    p.tx((30, 634), '● 可以更好的一個地方', 13.5, YEL)
    p.wrap((30, 660), '球滾到路上時，後面幾乎一定有小孩。看到球就馬上鬆油門、腳放到煞車上；這次晚了 0.6 秒，還好有停住。', 370, 13, (236, 228, 200))
    p.btn((30, 720, 220, 752), '▶ 看那一刻（重播）', 'dark', 13)
    p.rr((16, 774, 414, 826), 12, (34, 70, 56), (80, 160, 120), 1)
    p.tx((28, 800), '成就解鎖：「通學路守護者」（全部預判或及時）', 12.5, (190, 240, 210), anchor='lm')
    p.rr((0, 846, 430, 932), 0, (17, 17, 17))
    p.btn((16, 858, 150, 916), '再試一次', 'yel', 16); p.btn((158, 858, 300, 916), '練危險預知', 'dark', 15); p.btn((308, 858, 414, 916), '回關卡', 'dark', 15)
    return p.image()

def land_frame(img, label, col=(200, 40, 36)):
    return phone_frame(img, W - PAD * 2, label, col)

if __name__ == '__main__':
    A, C = start(), result()
    im = stack([title_bar('玩法 3：通學路（スクールゾーン）', '設計示意（1.6.1 新人形截圖＋介面合成）｜開始與講評'), vspace(20),
                two_phones(A, C, '放學時段、速限 30 的住宅區窄路；先看這關會遇到什麼', '危險預知分數：看到預兆就慢＝「預判」；最後小朋友全部到家'),
                textrows(['「預判」：預兆出現後 1.5 秒內鬆油門或輕踩煞車、時速降到 20 以下；「及時」：事情發生時停得住；「太晚」：急煞或擦身而過；撞到＝失敗。',
                          '不說教：連續預判有連擊、每平安送走一群小朋友就加「到家」數，最後揮手道謝。'], 25), foot()])
    save(im, '3_通學路_開始與講評.png')
    im = stack([title_bar('玩法 3：通學路｜遊玩中（橫拿）', '斑馬線前停車讓小學生、高齡者；導護志工舉旗'), vspace(16),
                land_frame(play_cross(), '斑馬線：停住等走完'), vspace(14),
                land_frame(play_guard(), '導護志工舉旗、グリーンベルト（近看）'), vspace(10),
                textrows(['人物是 1.6.1 新人形（小學生黃帽＋書包、工作人員反光背心）；黃色「横断中」旗是合成示意（實作時做成模型）。',
                          '違反「歩行者専用 7-9」時段進入＝通行禁止違反（普通車反則金 7,000 円、2 點）；一般路段兒童旁邊要慢行或暫停（道交法 71 條）。'], 25), foot()])
    save(im, '3_通學路_遊玩中.png')
