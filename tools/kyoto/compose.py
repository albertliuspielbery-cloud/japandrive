# [1.4-KYOTO] 設計預覽圖（直式 1080×1920，繁中）：企劃、路線圖＋效能、窄巷、平交道、渡月橋 → /home/claude/out14/kyoto/
# 用法：python3 tools/kyoto/compose.py <tag> <hq>   （讀 tools/work/kyoto/raw/<tag>_<hq>_<場景>.png、map_430x932.png、geo.json）
import os, sys, json, math
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__))
WORK = os.path.join(HERE, '..', 'work', 'kyoto')
RAW = os.path.join(WORK, 'raw')
OUT = os.environ.get('OUT', '/home/claude/out14/kyoto')
os.makedirs(OUT, exist_ok=True)
FD = os.environ.get('CJK_FONT_DIR', '/usr/share/fonts/opentype/noto')
def font(sz, w='Bold'): return ImageFont.truetype(os.path.join(FD, 'NotoSansCJK-%s.ttc' % w), sz, index=3)
TAG, HQ = (sys.argv[1] if len(sys.argv) > 1 else 'd'), (sys.argv[2] if len(sys.argv) > 2 else 'on')
W, H = 1080, 1920
BG, FG, SUB, ACC, LINE = (24, 27, 32), (240, 242, 245), (170, 178, 188), (255, 200, 40), (60, 66, 76)
FOOT = '原型畫面（高畫質，引擎即時渲染）・2026-12-08・星光工作室 Starlight Studio 原創設計'

def wrap(txt, f, width):
    out, cur = [], ''
    for ch in txt:
        if f.getlength(cur + ch) > width: out.append(cur); cur = ch
        else: cur += ch
    if cur: out.append(cur)
    return out

def page(title, sub):
    im = Image.new('RGB', (W, H), BG); g = ImageDraw.Draw(im)
    g.text((40, 34), title, font=font(60), fill=FG)
    if sub:
        f = font(32, 'Medium')
        while f.getlength(sub) > W - 80 and f.size > 24: f = font(f.size - 1, 'Medium')
        g.text((42, 118), sub, font=f, fill=SUB)
    g.text((40, H - 50), FOOT, font=font(24, 'Regular'), fill=(120, 128, 138))
    return im, g

def bullets(g, items, x, y, width, f=None, gap=10, col=FG):
    f = f or font(34, 'Medium')
    for it in items:
        lines = wrap(it, f, width - 40)
        g.text((x, y), '•', font=f, fill=ACC)
        for i, ln in enumerate(lines):
            g.text((x + 36, y), ln, font=f, fill=col); y += f.size + 12
        y += gap
    return y

def pair(fname, title, sub, shots, items):
    im, g = page(title, sub)
    sw, sh = 520, 1125; y0 = 178
    for k, (scene, label) in enumerate(shots):
        p = os.path.join(RAW, '%s_%s_%s.png' % (TAG, HQ, scene))
        s = Image.open(p).convert('RGB').resize((sw, sh), Image.LANCZOS)
        x = 13 + k * (sw + 14); im.paste(s, (x, y0))
        g.rectangle([x, y0 + sh - 64, x + sw, y0 + sh], fill=(0, 0, 0))
        g.text((x + 14, y0 + sh - 58), label, font=font(34), fill=ACC)
    bullets(g, items, 40, y0 + sh + 28, W - 70, font(33, 'Medium'), gap=6)
    im.save(os.path.join(OUT, fname)); print(fname)

# ---------- 1 企劃 ----------
def plan():
    im, g = page('京都 → 嵐山　路線企劃', '1.4 新路線｜秋天白天・紅葉季｜完整版・熱門路線｜沒有雪')
    y = 180
    g.rounded_rectangle([30, y, W - 30, y + 92], 16, fill=(40, 45, 54))
    g.text((54, y + 18), '全長約 2.3 公里・約 6～8 分鐘（市區慢速＋停車）', font=font(38), fill=ACC); y += 118
    SEG = [
        ('①', '京都站前・五条通（國道 9 號）', '約 500 m', (110, 150, 200),
         '練：靠左、號誌路口、公車出站要讓、右轉讓對向直行', '標誌標線：速限 40、停止線、公車站'),
        ('②', '住宅區窄巷（生活道路）', '約 650 m', (235, 150, 60),
         '練：沒有中央線、電線桿貼路邊、行人走路邊、並排／逆向的腳踏車、一方通行、止まれ ×2、平交道',
         '標誌標線：速限 30、路側帶白線、一方通行＋「自転車を除く」、止まれ（倒三角＋路面字）、踏切あり、遮斷桿'),
        ('③', '嵯峨街道（沿桂川）', '約 800 m', (90, 180, 110),
         '練：左轉先看左後方腳踏車、超越腳踏車留 1 公尺、路邊臨停的貨車、對向公車', '標誌標線：速限 40、白色虛線中線'),
        ('④', '渡月橋北詰＋渡月橋', '約 200 m', (220, 80, 70),
         '練：人潮、斑馬線停讓、人力車、橋上時速 20 以下', '標誌標線：斑馬線（路面◇預告）、徐行'),
        ('⑤', '中之島停車場（終點）', '約 100 m', (160, 110, 200), '練：慢慢開，停進黃框', ''),
    ]
    fN, fT, fS = font(40), font(30, 'Medium'), font(28, 'Regular')
    for n, name, ln, col, a, b in SEG:
        g.rectangle([30, y, 40, y + 40], fill=col)
        g.text((54, y - 6), n + ' ' + name, font=fN, fill=FG); g.text((W - 40 - fN.getlength(ln), y - 6), ln, font=fN, fill=SUB); y += 54
        for t, f, c in ((a, fT, FG), (b, fS, SUB)):
            if not t: continue
            for l in wrap(t, f, W - 110): g.text((70, y), l, font=f, fill=c); y += f.size + 10
        y += 14
    y += 6; g.line([30, y, W - 30, y], fill=LINE, width=2); y += 20
    g.text((40, y), '台灣駕駛最容易做錯的（教練會提醒）', font=font(38), fill=ACC); y += 60
    y = bullets(g, ['日本靠左：右轉＝台灣的左轉，要等對向直行車過完。',
                    '平交道（踏切）一律停車、開窗聽、看左右；台灣很多人只減速。',
                    '公車打方向燈要從站牌開出來，後車要讓它先走（日本法規）。',
                    '「止まれ」是紅色倒三角形（台灣是八角形「停」），停止線前完全停住。'], 40, y, W - 70, font(31, 'Medium'), gap=4)
    y += 10; g.text((40, y), '拿 A 的條件（完整實作）', font=font(38), fill=ACC); y += 60
    y = bullets(g, ['右轉禮讓、止まれ與平交道完全停車、讓行人、窄巷 ≤30、橋上 ≤20、超腳踏車留 1 公尺以上、停進停車格、沒有違規。'], 40, y, W - 70, font(31, 'Medium'))
    y += 10; g.text((40, y), '季節與分類（比照富士路線）', font=font(38), fill=ACC); y += 60
    bullets(g, ['固定秋天、預設夏季胎、不下雪（京都市區很少積雪）；完整版才能玩，免費版顯示鎖頭。',
                '關卡地圖加「嵐山 秋」圖釘；熱門路線列表排在富士之後。'], 40, y, W - 70, font(31, 'Medium'), gap=4)
    im.save(os.path.join(OUT, '01_路線企劃.png')); print('01')

# ---------- 2 路線圖＋效能 ----------
def mapperf():
    im, g = page('路線圖與效能預算', '上：關卡地圖的新圖釘「嵐山」　中：遊戲內路線（示意）　下：效能')
    m = Image.open(os.path.join(RAW, 'map_430x932.png')).convert('RGB')
    c = m.crop((0, 450, m.width, 905)).resize((W - 60, int((W - 60) * 430 / m.width)), Image.LANCZOS)
    im.paste(c, (30, 170)); y = 170 + c.height
    g.rectangle([30, 170, 470, 222], fill=(0, 0, 0)); g.text((44, 174), '新圖釘「嵐山 秋」不和其他重疊', font=font(30), fill=ACC)
    # 路線示意圖（俯視；遊戲裡的左邊畫在左邊）
    geo = json.load(open(os.path.join(WORK, 'geo.json')))
    P = [(-p[0], -p[1]) for p in geo['P']]; Q = [[(-v[0], -v[1]) for v in q] for q in geo['Q']]
    sx, sy = P[0]; ex, ey = P[-1]; ang = math.atan2(ey - sy, ex - sx); rot = math.radians(200) - ang
    R = lambda x, y: ((x - sx) * math.cos(rot) - (y - sy) * math.sin(rot), (x - sx) * math.sin(rot) + (y - sy) * math.cos(rot))
    P2 = [R(*p) for p in P]; Q2 = [[R(*v) for v in q] for q in Q]
    xs = [p[0] for p in P2]; ys = [p[1] for p in P2]
    bx0, by0, bw, bh = 40, y + 16, W - 80, 700
    PX, PY = 150, 60
    sc = min((bw - 2 * PX) / (max(xs) - min(xs)), (bh - 2 * PY) / (max(ys) - min(ys)))
    ox = bx0 + PX - min(xs) * sc + ((bw - 2 * PX) - (max(xs) - min(xs)) * sc) / 2; oy = by0 + PY - min(ys) * sc + ((bh - 2 * PY) - (max(ys) - min(ys)) * sc) / 2
    T = lambda p: (ox + p[0] * sc, oy + p[1] * sc)
    g.rounded_rectangle([bx0, by0, bx0 + bw, by0 + bh], 18, fill=(214, 210, 196))
    clip = Image.new('L', (W, H), 0); ImageDraw.Draw(clip).rounded_rectangle([bx0, by0, bx0 + bw, by0 + bh], 18, fill=255)
    lay = Image.new('RGB', (W, H), (214, 210, 196)); lg = ImageDraw.Draw(lay)
    for q in Q2: lg.polygon([T(v) for v in q], fill=(120, 165, 205))
    im.paste(lay, (0, 0), clip); g = ImageDraw.Draw(im)
    ZC = [(0, 500, (110, 150, 200)), (500, 1160, (235, 150, 60)), (1160, 1980, (60, 150, 80)), (1980, 2160, (220, 80, 70)), (2160, 2300, (150, 100, 190))]
    for a, b, col in ZC:
        seg = [T(P2[i]) for i in range(len(P2)) if a <= i * 5 <= b]
        g.line(seg, fill=(30, 30, 30), width=16); g.line(seg, fill=col, width=10)
    def at(s): return T(P2[min(len(P2) - 1, int(round(s / 5)))])
    fL = font(26)
    cxm = bx0 + bw / 2
    def mark(s, txt, dx, dy, col=(30, 30, 30)):
        x, y = at(s); g.ellipse([x - 9, y - 9, x + 9, y + 9], fill=(255, 255, 255), outline=col, width=4)
        dx = abs(dx) if x < cxm else -abs(dx)
        tx, ty = x + dx, y + dy; w = fL.getlength(txt)
        if dx < 0: tx -= w
        tx = max(bx0 + 8, min(bx0 + bw - 8 - w, tx))
        g.rounded_rectangle([tx - 6, ty - 2, tx + w + 6, ty + 34], 8, fill=(255, 255, 255)); g.text((tx, ty), txt, font=fL, fill=col)
    mark(0, '出發：京都站前', 18, -40); mark(250, '公車站', 18, -44); mark(380, '號誌路口', 18, 22); mark(490, '右轉（讓對向）', 18, 58)
    mark(616, '止まれ＋一方通行', -18, -8); mark(900, '平交道（踏切）', -18, -16); mark(1040, '止まれ', -18, -16); mark(1160, '左轉（看左後方）', 18, -14)
    mark(1600, '嵯峨街道（河在左邊）', 18, 4); mark(1950, '北詰：斑馬線・人力車', 18, -46); mark(2080, '渡月橋 155 m', -18, -22); mark(2245, 'P 停車場', -18, 4)
    g.text((bx0 + 20, by0 + bh - 46), '桂川', font=font(30), fill=(40, 80, 130))
    g.text((bx0 + bw - 320, by0 + bh - 44), '示意圖：遊戲內壓縮版', font=font(26, 'Medium'), fill=(80, 80, 80))
    y = by0 + bh + 22
    # 效能表
    g.text((40, y), '效能：draw call／三角形（路線上最忙的地方）', font=font(34), fill=ACC); y += 54
    rows = [('', '標準', '高畫質', '極高'),
            ('京都原型（未優化）', '123／36 萬', '129／44 萬', '213／80 萬'),
            ('上限＝市區路口', '137／15.5 萬', '144／28 萬', '268／53 萬'),
            ('參考：富士路線', '139／29 萬', '133／32 萬', '206／59 萬')]
    cx = [40, 380, 610, 840]; f1, f2 = font(30), font(30, 'Medium')
    for r, row in enumerate(rows):
        for c, t in enumerate(row):
            col = ACC if (r == 0 and c) else ((255, 120, 110) if (r == 1 and c) else FG)
            g.text((cx[c], y), t, font=f1 if (r == 0 or c == 0) else f2, fill=col)
        y += 46
    bullets(g, ['draw call 已在上限內；三角形超過（北詰和橋上的人潮、町家格子、房子後面的樹）。',
                '完整實作：人潮分級（標準約 20 人、高畫質 40、極高 70）、格子改成貼圖、房子後面不種樹、山降面數。'], 40, y + 6, W - 70, font(28, 'Medium'), gap=2, col=SUB)
    im.save(os.path.join(OUT, '02_路線圖與效能.png')); print('02')

plan(); mapperf()
pair('03_窄巷.png', '② 住宅區窄巷（生活道路）', '沒有中央線・電線桿・行人・腳踏車・止まれ・一方通行',
     [('narrow', '電線桿、行人、並排腳踏車'), ('stop1', '止まれ＋一方通行（駕駛座看）')],
     ['沒有中央線，只有兩側白色路側帶；速限 30。電線桿就立在路邊（京都常見咖啡色）。',
      '行人走在白線外側，小孩、老人會突然走出來 → 放慢、拉開側向距離。',
      '兩台腳踏車並排騎：跟在後面，對向沒人、留得出 1 公尺才超。',
      '一方通行「自転車を除く」：汽車照箭頭走，但腳踏車可以逆向騎過來 → 放慢、靠左錯車。',
      '「止まれ」（紅色倒三角＋路面字）：停止線前完全停住，左右看清楚再走。一方通行的箭頭完整實作改成往前（↑）。'])
pair('04_平交道.png', '② 平交道（踏切）', '一定停・開窗聽・看左右・對面有空間才過',
     [('rail', '警報響、柵欄放下'), ('rail2', '火車通過')],
     ['日本規定：平交道前一律在停止線完全停車（只有平交道號誌綠燈時例外）。台灣很多人只減速，這裡一定要停。',
      '停下來打開車窗，聽警報和火車聲、看左右；房子擋住視線時更要用聽的。',
      '警報響、柵欄在動就不能進去，等火車過、柵欄完全升起。',
      '過了平交道沒有空間（前面塞車）就不要進去，絕不能停在軌道上。',
      '左圖：房子擋住兩邊，還看不到火車 → 這就是為什麼要開窗用聽的。原型的電車是共用的兩節通勤車，完整實作改成單節的小型電車。'])
pair('05_渡月橋.png', '④ 渡月橋一帶', '北詰的人潮與人力車・橋上時速 20 以下',
     [('kita', '北詰：人潮、斑馬線、人力車'), ('bridge', '渡月橋：木欄杆、人行道')],
     ['渡月橋全長 155 公尺、寬 11 公尺、木欄杆，從北岸跨到中之島（府道 29 號）。',
      '北詰觀光客很多：左轉上橋前先停讓斑馬線上的行人，也看左後方的腳踏車。',
      '人力車在路邊攬客、慢慢走：不要按喇叭催，跟在後面或等安全再超。',
      '橋上時速 20 以下：行人會走到車道邊拍照，對向有公車。',
      '秋天假日嵐山常有臨時交通管制，出發前查京都府警公告；這條路線設定在平日。'])
