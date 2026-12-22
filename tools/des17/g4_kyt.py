# [1.7 設計] 玩法 4：危險預知訓練（KYT）（示意圖 2 張）
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ui import *
from PIL import Image
SC = '/home/claude/wk/KYOTO/tools/work/kyoto/raw/fin_ultra_F1.png'   # 京都窄巷（行人、腳踏車、彎道）
def Lp(x, y): return (x * .4855 - 47, y * .4855)
PED, CY1, CY2, CYR, PEDR, BEND = Lp(306, 1080), Lp(540, 985), Lp(594, 985), Lp(720, 944), Lp(774, 950), Lp(660, 872)

def top_bar(p, t1, t2, right=None):
    p.rr((0, 0, 430, 162), 0, BG0); p.grad((0, 162, 430, 184), BG0, BG0, 255, 0)
    p.tx((22, 18), t1, 13, YEL); p.tx((22, 42), t2, 24)
    p.tx((22, 92), '第 3／10 題', 12.5, MUTE, 'Regular'); p.tx((110, 92), '分數 1,240', 12.5, WHITE)
    if right: right(p)

def timer(p, c=(374, 62), r=34, frac=.55, n='5'):
    p.circ(c, r, (30, 40, 52)); L_ = p._layer()
    from PIL import ImageDraw
    d = ImageDraw.Draw(L_); x, y = c
    d.arc([P(x - r + 3), P(y - r + 3), P(x + r - 3), P(y + r - 3)], -90, -90 + 360 * frac, fill=YEL + (255,), width=P(6)); p.im.alpha_composite(L_)
    p.tx(c, n, 24, WHITE, anchor='mm'); p.tx((x, y + r + 12), '秒', 11, MUTE, 'Regular', anchor='mm')

def play():
    p = Ph(); p.photo(SC, dark=.12)
    top_bar(p, 'KYT 危險預知 · 練習', '危險在哪裡？點出來', timer)
    p.ring_mark(PED, 26, GRN); p.chip((PED[0] - 20, PED[1] - 58), '+100', GRN, INK, 13)
    p.ring_mark(((CY1[0] + CY2[0]) / 2, CY1[1]), 30, GRN); p.chip((CY1[0] - 6, CY1[1] - 66), '+150 連擊×2', YEL, INK, 13)
    # 點錯（盆栽）
    q = Lp(85, 1240); p.circ(q, 18, None, (150, 156, 164), 3); p.tx(q, '×', 20, (200, 204, 210), anchor='mm'); p.chip((q[0] - 18, q[1] + 22), '−20', (90, 96, 104), WHITE, 12)
    # 手指點擊
    f = (CY2[0] + 20, CY2[1] + 40); p.circ(f, 12, (255, 255, 255), a=170); p.circ(f, 20, None, (255, 255, 255), 2)
    p.grad((0, 740, 430, 760), BG0, BG0, 0, 255); p.rr((0, 760, 430, 932), 0, BG0)
    p.tx((22, 780), '已找到 2／4', 18)
    for i in range(8):   # 節拍點：越後面越快
        x = 24 + i * 24 + i * i * .8; p.circ((x, 822), 6 if i < 5 else 4, YEL if i < 5 else (70, 80, 92))
    p.tx((408, 822), '♪ 滴答聲越來越快', 12, MUTE, 'Regular', anchor='rm')
    p.wrap((22, 848), '點錯扣 20 分、最多點 6 次；越快點中分數越高，連續點中有連擊。', 386, 12.5, (200, 206, 214))
    return p.image()

def reveal():
    p = Ph(); p.photo(SC, dark=.18)
    def rt(pp):
        pp.rr((300, 30, 414, 96), 14, (34, 70, 56)); pp.tx((357, 52), '2／4', 22, (190, 240, 210), anchor='mm'); pp.tx((357, 80), '+320', 13, WHITE, anchor='mm')
    top_bar(p, 'KYT 危險預知 · 揭曉', '你漏掉了 2 個', rt)
    p.ring_mark(PED, 24, GRN); p.chip((PED[0] - 60, PED[1] + 28), '✓ 行人可能走到路上', GRN, INK, 11.5)
    p.ring_mark(((CY1[0] + CY2[0]) / 2, CY1[1]), 28, GRN)
    p.chip((CY1[0] - 120, CY1[1] - 54), '✓ 腳踏車並排、會搖晃', GRN, INK, 11.5)
    for r_, a in [(34, 255), (44, 120)]: p.circ(CYR, r_, None, RED, 3 if a == 255 else 2)
    p.chip((CYR[0] - 22, CYR[1] - 70), '漏掉：對面腳踏車斜切', RED, WHITE, 11.5)
    # 會發生什麼：虛線箭頭（腳踏車斜切過路）
    pts = [(CYR[0] - 6 - i * 13, CYR[1] + 16 + i * 9) for i in range(7)]
    for i in range(0, 6, 2): p.line([pts[i], pts[i + 1]], RED, 3.5)
    p.poly([(pts[6][0] - 10, pts[6][1] + 6), (pts[6][0] + 6, pts[6][1] - 6), (pts[6][0] + 4, pts[6][1] + 10)], RED)
    for r_ in (24, 32): p.circ(BEND, r_, None, (255, 150, 60), 2.5)
    p.chip((BEND[0] - 150, BEND[1] - 30), '漏掉：彎道後面是死角', (255, 150, 60), INK, 11.5)
    p.grad((0, 610, 430, 632), BG0, BG0, 0, 255); p.rr((0, 632, 430, 932), 0, BG0); p.rr((12, 640, 418, 920), 16, (20, 26, 34), (200, 80, 70), 1.4)
    p.tx((28, 654), '● 對面腳踏車', 14, RED)
    p.wrap((28, 680), '日本的腳踏車原則上靠左騎，但在窄路常看到逆向、或突然斜切到對面的店。對面有腳踏車時，放慢、留出側邊距離，準備隨時停。', 374, 13, (230, 214, 214))
    p.wrap((28, 772), '彎道後面看不到：可能有車停著、有人走路；要用「停得住的速度」進彎。', 374, 13, (236, 210, 180))
    p.btn((28, 846, 210, 900), '▶ 看會發生什麼', 'dark', 14); p.btn((220, 846, 402, 900), '下一題', 'yel', 17)
    return p.image()

def start():
    p = Ph(); p.grad((0, 0, 430, 932), (24, 34, 46), BG0)
    p.header('新玩法 · KYT', '危險預知訓練')
    p.wrap((22, 104), '日本駕訓班的經典練習：畫面停住，限時點出「可能會出事」的地方。', 386, 13, MUTE)
    im = Image.open(SC).convert('RGB').crop((0, 520, 1080, 1300)); p.paste(im, (16, 150), 398)
    p.rr((16, 150, 414, 437), 14, None, LINE, 1.2)
    for c in [PED]: pass
    p.chip((26, 160), '例題', (20, 28, 38), WHITE, 12)
    modes = [('今日の KYT', '每天 3 題・約 1 分鐘', '連續 4 天', 'yel'), ('分類練習 10 題', '飛び出し・死角・右左折・行人・夜雨', None, 'dark'),
             ('通學路專題', '和「通學路」同一個街區', None, 'dark')]
    y = 452
    for t, s, badge, k in modes:
        p.rr((16, y, 414, y + 70), 14, YEL if k == 'yel' else PANEL, None if k == 'yel' else LINE)
        tc = INK if k == 'yel' else WHITE
        p.tx((32, y + 14), t, 17, tc, jp=(t.startswith('今日'))); p.tx((32, y + 44), s, 12.5, (60, 50, 10) if k == 'yel' else MUTE, 'Regular')
        if badge: p.chip((316, y + 22), badge, INK, YEL, 12)
        y += 80
    p.rr((16, 696, 414, 756), 14, PANEL, LINE)
    p.tx((30, 712), '開車中突擊', 15); p.tx((30, 736), '一般關卡偶爾停住考一題（預設關）', 12, MUTE, 'Regular')
    p.rr((350, 712, 400, 740), 14, (60, 70, 82)); p.circ((364, 726), 11, (200, 206, 214))
    p.rr((16, 768, 414, 820), 12, (40, 34, 14), (120, 98, 20), 1)
    p.tx((28, 794), '每題限時 8 秒・點錯扣小分・連擊加倍', 12.5, (240, 220, 150), anchor='lm')
    p.btn((16, 836, 414, 904), '開始今日の KYT', 'yel', 19)
    return p.image()

def radar(p, c, r, vals, labels):
    n = len(vals); ang = [(-90 + 360 * i / n) * math.pi / 180 for i in range(n)]
    for k in (1, .66, .33):
        p.poly([(c[0] + r * k * math.cos(a), c[1] + r * k * math.sin(a)) for a in ang], (40, 50, 62), a=255 if k == 1 else 0, ol=(70, 82, 96), wd=1)
    for a in ang: p.line([c, (c[0] + r * math.cos(a), c[1] + r * math.sin(a))], (70, 82, 96), 1)
    p.poly([(c[0] + r * v * math.cos(a), c[1] + r * v * math.sin(a)) for v, a in zip(vals, ang)], YEL, a=110, ol=YEL, wd=2)
    for v, a, l in zip(vals, ang, labels):
        x, y = c[0] + (r + 26) * math.cos(a), c[1] + (r + 18) * math.sin(a)
        p.tx((x, y - 7), l, 12, WHITE, anchor='mm'); p.tx((x, y + 9), f'{int(v * 100)}%', 11, MUTE, 'Regular', anchor='mm')

def result():
    p = Ph(); p.grad((0, 0, 430, 932), (24, 34, 46), BG0)
    p.rr((0, 0, 430, 58), 0, BG0); p.tx((22, 29), 'KYT 危險預知 · 分類練習 10 題', 14, YELT, anchor='lm')
    p.rr((330, 10, 418, 50), 20, (36, 56, 74), (70, 92, 116), 1.2); p.tx((374, 30), '× 關閉', 14, anchor='mm')
    p.rr((16, 72, 116, 172), 18, GRN); p.tx((66, 122), 'A', 56, WHITE, anchor='mm')
    p.tx((132, 80), '2,860 分', 28); p.tx((132, 124), '找到 31／38・最高連擊 ×7', 13.5, MUTE, 'Regular')
    p.rr((132, 146, 300, 172), 8, (34, 70, 56)); p.tx((216, 159), '新紀錄！', 13, (190, 240, 210), anchor='mm')
    p.rr((16, 186, 414, 470), 16, PANEL, LINE)
    p.tx((30, 198), '危險敏感度', 14, YEL)
    radar(p, (215, 340), 92, [.92, .55, .8, .9, .7], ['飛び出し', '死角', '右左折', '行人', '夜・雨'])
    p.rr((16, 484, 414, 640), 16, (44, 34, 38), (200, 80, 70), 1.2)
    p.tx((30, 496), '● 最常漏掉：死角', 14, RED)
    p.wrap((30, 522), '彎道後面、路口轉角、停著的大車後面——看不到的地方要當作「有東西」。這組 5 題你找到 55%。', 370, 13, (230, 214, 214))
    p.btn((30, 590, 220, 626), '▶ 重看漏掉的 3 題', 'dark', 13); p.btn((230, 590, 400, 626), '練「死角」5 題', 'red', 13)
    p.tx((22, 660), '日本駕訓班也這樣練', 14)
    p.wrap((22, 686), '考駕照的學科有「危険予測」：看一張圖，想「接下來可能會怎樣」。這裡把它做成限時找找看。', 386, 12.5, MUTE)
    p.rr((16, 760, 414, 820), 12, (34, 70, 56), (80, 160, 120), 1)
    p.tx((28, 790), '今日の KYT 連續 5 天 → 成就「危險雷達」', 12.5, (190, 240, 210), anchor='lm')
    p.rr((0, 846, 430, 932), 0, (17, 17, 17))
    p.btn((16, 858, 150, 916), '再來 10 題', 'yel', 16); p.btn((158, 858, 300, 916), '分類選擇', 'dark', 15); p.btn((308, 858, 414, 916), '回關卡', 'dark', 15)
    return p.image()

if __name__ == '__main__':
    A, C = start(), result()
    im = stack([title_bar('玩法 4：危險預知訓練（KYT）', '設計示意（遊戲截圖＋介面合成）｜開始與講評'), vspace(20),
                two_phones(A, C, '每天 3 題、分類練習、通學路專題；開車中突擊可開關', '分數、連擊、危險敏感度雷達圖，直接帶去練最弱的一類'),
                textrows(['題目用遊戲自己的 3D 場景（擺好車、人、腳踏車），點擊判定框跟著畫面上的物件算，看得到＝點得到。',
                          '節奏：3、2、1 → 停格 → 限時點 → 一個一個揭曉＋「會發生什麼」2 秒動畫 → 下一題。'], 25), foot()])
    save(im, '4_KYT_開始與講評.png')
    im = stack([title_bar('玩法 4：KYT｜遊玩中', '左：限時點出危險（停格）　右：揭曉＋漏掉的會怎樣'), vspace(20),
                two_phones(play(), reveal(), '點中有分數與連擊，點錯扣一點點；手指位置就是判定位置', '漏掉的用紅圈閃，按「看會發生什麼」播 2 秒動畫', '點出危險', '揭曉'),
                textrows(['例題場景：京都窄巷（遊戲實際畫面）。4 個危險：路邊行人、並排腳踏車、對面腳踏車斜切、彎道死角。',
                          '題庫第一批 12 題：停著的車後面衝出、對向車後面的機車（右轉）、公車站行人、轉角死角、左轉捲入腳踏車、隔壁車道停車擋住斑馬線、開車門、夜間深色衣服、雨天撐傘行人等。'], 25), foot()])
    save(im, '4_KYT_遊玩中.png')
