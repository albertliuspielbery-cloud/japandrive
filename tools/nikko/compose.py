# [1.5-NIKKO] 日光いろは坂 設計預覽圖（直式 1080×1920，繁中）→ /home/claude/out15/nikko/
# 用法：python3 tools/nikko/compose.py   （讀 tools/work/nikko/raw/f_on_F4.png、f_on_F1b.png、f_on_F3.png、sign_*.png）
import os, math
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__))
RAW = os.path.join(HERE, '..', 'work', 'nikko', 'raw')
OUT = os.environ.get('OUT', '/home/claude/out15/nikko')
os.makedirs(OUT, exist_ok=True)
FD = os.environ.get('CJK_FONT_DIR', '/usr/share/fonts/opentype/noto')
def font(sz, w='Bold'): return ImageFont.truetype(os.path.join(FD, 'NotoSansCJK-%s.ttc' % w), sz, index=3)
def jfont(sz, w='Bold'): return ImageFont.truetype(os.path.join(FD, 'NotoSansCJK-%s.ttc' % w), sz, index=0)
W, H = 1080, 1920
BG, FG, SUB, ACC, LINE = (24, 27, 32), (240, 242, 245), (170, 178, 188), (255, 200, 40), (60, 66, 76)
UP, DN = (236, 104, 60), (90, 160, 236)
FOOT = '設計預覽・2026-12-10・星光工作室 Starlight Studio 原創設計（日本自駕道場）'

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
        lines = wrap(it, f, width - 40)
        g.text((x, y), '•', font=f, fill=dot)
        for ln in lines:
            g.text((x + 34, y), ln, font=f, fill=col); y += f.size + 10
        y += gap
    return y

def shot(name):
    return Image.open(os.path.join(RAW, name)).convert('RGB')

# ---------- 1 路線圖＋兩個方案 ----------
def route():
    im, g = page('日光いろは坂　路線提案', '1.5 新路線｜栃木縣日光市・國道 120 號｜48 個髮夾彎，每彎一個「いろは」字')
    # 地圖框
    mx0, my0, mx1, my1 = 30, 160, W - 30, 1060
    g.rounded_rectangle([mx0, my0, mx1, my1], 18, fill=(36, 44, 40), outline=LINE, width=2)
    # 北在上：中禪寺湖在西（左）、日光市區在東南（右下）；大谷川從華嚴瀑布往東南流，第一在河北側、第二在河南側
    g.ellipse([46, 196, 336, 420], fill=(58, 104, 140), outline=(120, 170, 200), width=3)
    g.text((96, 268), '中禪寺湖', font=font(38), fill=(220, 236, 245))
    g.text((100, 316), '標高約 1,270 m', font=font(22, 'Regular'), fill=(190, 210, 225))
    g.text((52, 166), '↑北', font=font(24, 'Medium'), fill=SUB)
    river = [(372, 392), (470, 430), (580, 480), (690, 530), (790, 575), (880, 640), (960, 700), (1046, 760)]
    g.line(river, fill=(70, 130, 170), width=7, joint='curve')
    g.ellipse([356, 376, 388, 408], fill=(150, 200, 235))
    f24_ = font(24); g.text((350 - f24_.getlength('華嚴瀑布 97 m'), 428), '華嚴瀑布 97 m', font=f24_, fill=(170, 215, 240))
    g.text((500, 462), '大谷川', font=font(22, 'Medium'), fill=(120, 170, 205))
    # 國道 120：馬返 → 清滝 → 神橋・日光市區（河的南側）
    city = [(806, 620), (870, 676), (930, 730), (990, 790)]
    g.line(city, fill=(150, 150, 150), width=10)
    for (x, y) in [(806, 620), (930, 730), (990, 790)]: g.ellipse([x - 9, y - 9, x + 9, y + 9], fill=(230, 230, 230))
    g.text((830, 580), '馬返', font=font(30), fill=FG)
    g.text((800, 736), '清滝', font=font(26, 'Medium'), fill=FG)
    g.text((790, 806), '神橋・日光市區', font=font(28), fill=FG)

    def zig(a, b, n, w, first):
        ax, ay = a; bx, by = b; L = math.hypot(bx - ax, by - ay); ux, uy = (bx - ax) / L, (by - ay) / L; nx, ny = -uy, ux
        P = [a]; turns = []
        for i in range(n):
            t = (i + .5) / n; s = first * (1 if i % 2 == 0 else -1)
            p = (ax + ux * L * t + nx * w * s, ay + uy * L * t + ny * w * s); P.append(p); turns.append((p, s, (nx, ny)))
        P.append(b); return P, turns
    kana = 'いろはにほへとちりぬるをわかよたれそつねならむうゐのおくやまけふこえてあさきゆめみしゑひもせすん'
    jf = jfont(23)
    # 第二いろは坂（上山，河南側）：馬返 → 往西 → 明智平 → 隧道 → 湖畔
    p2, t2 = zig((800, 640), (440, 560), 20, 36, 1)
    g.line(p2 + [(400, 470), (372, 352)], fill=UP, width=8, joint='curve')
    for i, (p, sgn, nn) in enumerate(t2):
        x, y = p; g.ellipse([x - 13, y - 13, x + 13, y + 13], fill=(250, 244, 230), outline=UP, width=3)
        ch = kana[i]; tw = jf.getlength(ch); g.text((x - tw / 2, y - 16), ch, font=jf, fill=(30, 26, 22))
    g.rounded_rectangle([236, 540, 404, 584], 8, fill=(60, 56, 40)); g.text((248, 545), '明智平 P', font=font(28), fill=(255, 220, 140))
    # 第一いろは坂（下山，河北側）：湖畔 → 馬返
    p1, t1 = zig((380, 330), (790, 540), 28, 24, -1)
    g.line(p1 + [(806, 620)], fill=DN, width=6, joint='curve')
    lab = {0: 'な', 21: 'し', 22: 'ゑ', 27: 'ん'}
    for i, (p, sgn, nn) in enumerate(t1):
        x, y = p
        if i in lab:
            r = 13; g.ellipse([x - r, y - r, x + r, y + r], fill=(230, 240, 252), outline=DN, width=3)
            ch = lab[i]; tw = jf.getlength(ch); g.text((x - tw / 2, y - 16), ch, font=jf, fill=(20, 30, 50))
        else:
            g.ellipse([x - 5, y - 5, x + 5, y + 5], fill=DN)
    g.text((600, 380), '最急的「し」「ゑ」', font=font(24, 'Medium'), fill=(170, 205, 245)); g.line([(690, 414), (705, 450)], fill=(170, 205, 245), width=2)
    g.ellipse([360, 316, 388, 344], fill=(255, 255, 255))
    g.text((404, 262), '中禪寺溫泉・二荒橋前', font=font(26), fill=FG)
    # 圖例
    g.text((52, 880), '示意圖（不按比例）：兩條都是單行道，標高差約 440 m', font=font(24, 'Regular'), fill=SUB)
    g.line([(52, 940), (112, 940)], fill=UP, width=8); g.text((122, 922), '第二いろは坂：上山專用・兩車道・20 彎（い～ね）', font=font(26, 'Medium'), fill=FG)
    g.line([(52, 1000), (112, 1000)], fill=DN, width=6); g.text((122, 982), '第一いろは坂：下山專用・一車道・28 彎（な～ん）', font=font(26, 'Medium'), fill=FG)
    # 方案卡
    def card(y, h, title, tag, items, hi):
        g.rounded_rectangle([30, y, W - 30, y + h], 16, fill=(32, 38, 46) if not hi else (44, 40, 24), outline=ACC if hi else LINE, width=3 if hi else 2)
        g.text((54, y + 16), title, font=font(38), fill=ACC if hi else FG)
        if tag:
            f = font(28); tw = f.getlength(tag)
            g.rounded_rectangle([W - 60 - tw - 28, y + 18, W - 54, y + 66], 22, fill=ACC); g.text((W - 54 - tw - 14, y + 24), tag, font=f, fill=(30, 26, 10))
        bullets(g, items, 52, y + 74, W - 110, font(28, 'Medium'), gap=2)
    card(1082, 290, '方案 A：一關「日光 → 中禪寺湖」上山', '', [
        '日光市區（神橋）→ 清滝 → 馬返 → 第二いろは坂 20 彎 → 明智平 → 中禪寺湖畔停車場',
        '遊戲內約 3 km、6～7 分鐘（和京都、富士差不多）；秋天紅葉季平日早上',
        '教：髮夾彎、兩車道單行、巴士占道、猴子、落葉、霧。缺：下坡 B 檔'], False)
    card(1392, 380, '方案 B：兩關「上山」＋「下山」', '推薦', [
        '第 1 關＝方案 A（馬返起點，約 2.6 km、5 分鐘）',
        '第 2 關：華嚴瀑布停車場 → 第一いろは坂 28 彎 → 馬返 → 日光市區停車場（約 3 km、6 分鐘），同一天傍晚',
        '48 個「いろは」牌全收集；多教下坡 B 檔、一車道不能超車、最急的し・ゑ兩彎',
        '兩關共用同一套髮夾彎產生器，工作量約方案 A 的 1.4 倍'], True)
    im.save(os.path.join(OUT, '01_路線圖與方案.png')); print('01')

# ---------- 2 原型畫面：髮夾彎 ----------
def proto():
    im, g = page('原型畫面：髮夾彎與紅葉', '遊戲引擎即時渲染（高畫質）｜第二いろは坂前 6 彎「い～へ」的原型')
    sw, sh = 520, 1125; y0 = 160
    for k, (fn, label) in enumerate([('f_on_F4.png', '一層一層疊上去的髮夾彎'), ('f_on_F1b.png', '進「ろ」彎：路面濕落葉')]):
        s = shot(fn).resize((sw, sh), Image.LANCZOS); x = 13 + k * (sw + 14); im.paste(s, (x, y0))
        g.rectangle([x, y0 + sh - 60, x + sw, y0 + sh], fill=(0, 0, 0)); g.text((x + 14, y0 + sh - 54), label, font=font(32), fill=ACC)
    bullets(g, [
        '髮夾彎半徑 16 m、彎與彎之間 90 m 直線，路一層疊一層；往上看得到上一層的路和護欄。',
        '每個彎外側立一面「いろは」牌（い 1/48、ろ 2/48…），開到第幾彎一看就知道。',
        '路面濕落葉（儀表顯示「濕落葉」、會觸發防滑）；兩層路中間是楓樹林坡地。',
        '山路沒有路燈；單行道不生對向車。還沒做：巴士、猴子、霧、明智平、市區段。'], 36, y0 + sh + 26, W - 60, font(30, 'Medium'), gap=4)
    im.save(os.path.join(OUT, '02_原型_髮夾彎.png')); print('02')

# ---------- 3 いろは牌與號誌 ----------
def signs():
    im, g = page('いろは標示牌與號誌', '標示牌是原創設計（不是實際的插畫牌）；號誌照日本「道路標識令」')
    s = shot('f_on_F3.png'); w0, h0 = s.size; s = s.crop((int(w0 * .1), int(h0 * .245), int(w0 * .9), int(h0 * .545))); s = s.resize((1020, int(1020 * s.size[1] / s.size[0])), Image.LANCZOS)
    im.paste(s, (30, 160)); y = 160 + s.size[1]
    g.rectangle([30, y - 58, 1050, y], fill=(0, 0, 0)); g.text((46, y - 52), '原型：第 1 彎「い」的標示牌（遊戲畫面）', font=font(32), fill=ACC)
    y += 24
    def row(names, labels, y, sz=200):
        x = (W - len(names) * (sz + 24) + 24) // 2
        for n, lb in zip(names, labels):
            a = Image.open(os.path.join(RAW, 'sign_%s.png' % n)).convert('RGBA'); a = a.resize((sz, int(sz * a.height / a.width)), Image.LANCZOS)
            im.paste(a, (x, y), a); f = font(26, 'Medium')
            for i, ln in enumerate(lb.split('\n')):
                tw = f.getlength(ln); g.text((x + sz / 2 - tw / 2, y + a.height + 8 + i * 34), ln, font=f, fill=FG if i == 0 else SUB)
            x += sz + 24
        return y
    row(['kana0', 'kana19', 'kana20', 'kana47'], ['第二 第 1 彎', '第二 最後一彎', '第一 第 1 彎', '第一 最後一彎'], y, 180)
    y += 180 * 320 // 256 + 56
    row(['zzR', 'a23_monkey', 'j_down', 'limit40'], ['つづら折りあり\n新增（206）', '動物注意\n猴子版', '下り急勾配\n已有', '最高速度 40\n已有'], y, 180)
    y += 180 + 96
    bullets(g, [
        '圖鑑新增 1 張：「右（左）つづら折りあり」（警戒標識 206）。',
        '動物注意加猴子圖案（現有的猴子圖要重畫）；「別餵猴子」做成路邊告示牌。',
        '沿用：一方通行、最高速度、下り急勾配、すべりやすい、チェーン規制。'], 36, y, W - 60, font(28, 'Medium'), gap=2)
    im.save(os.path.join(OUT, '03_標示牌與號誌.png')); print('03')

# ---------- 4 教學重點與事件 ----------
def teach():
    im, g = page('教學重點與事件', '上＝第 1 關（上山・第二）　下＝第 2 關（下山・第一）　A＝拿 A 的標準')
    items = [
        ('連續髮夾彎', '上下', '每彎有「いろは」牌；直線就減速、彎裡不踩煞車', '「前方『は』彎：直線上減到 20，彎裡不煞車，看出口」', '入彎 ≤25'),
        ('下坡用 B 檔', '下', '第一いろは坂一路下坡，一直踩煞車會過熱失靈', '「長下坡：換 B 檔，讓引擎拖住速度」', 'B 檔 ≥六成時間'),
        ('兩車道單行', '上', '兩條車道都往上；中間白虛線是車道線，不是中央線', '「兩線都往上：走左線，超車才用右線，彎裡不換線」', '彎裡不換線'),
        ('一車道、不能超車', '下', '前面有慢車就跟著，不要硬超', '「下山這段不能超車：跟著前車，保持車距」', '沒有超車'),
        ('巴士在彎道占車道', '上下', '大巴士轉髮夾彎要用整個路寬，會跨到你這邊', '「巴士要大回轉：在彎前停下等它轉完，別從內側鑽」', '不和巴士並排'),
        ('猴子過馬路', '上下', '日本獼猴坐在護欄上、走到路中間', '「有猴子：慢慢停，等牠走開；不開窗、不餵（日光禁止餵猴）」', '經過 ≤15'),
        ('濕落葉', '上下', '背陰處的濕落葉很滑（儀表顯示「濕落葉」）', '「濕落葉很滑：彎前就減速，不急煞、不急打方向」', '落葉路面 ≤25'),
        ('結霜／冬天', '上', '清晨背陰處路面發白；冬天要雪胎或雪鏈', '「路面發白可能結霜：放慢，不急煞」', '結霜路面 ≤20'),
        ('霧', '上下', '明智平一帶起霧，看不遠', '「起霧了：開大燈、放慢、看路邊白線」', '霧中 ≤30、開燈'),
        ('明智平排隊・塞車', '上', '紅葉季停車場滿、走走停停', '「停車場滿就繼續開，不要停在路上等或在彎道拍照」', '不違規停車'),
    ]
    y = 160
    for t, st, ev, say, a in items:
        g.rounded_rectangle([28, y, W - 28, y + 162], 14, fill=(32, 38, 46), outline=LINE, width=2)
        g.text((48, y + 10), t, font=font(34), fill=ACC)
        x = 48 + font(34).getlength(t) + 16
        for ch in st:
            c = UP if ch == '上' else DN; g.rounded_rectangle([x, y + 16, x + 44, y + 56], 10, fill=c); g.text((x + 8, y + 16), ch, font=font(28), fill=(20, 20, 20)); x += 52
        f = font(28); tw = f.getlength('A：' + a); g.text((W - 48 - tw, y + 14), 'A：' + a, font=f, fill=(150, 230, 150))
        g.text((48, y + 62), wrap(ev, font(27, 'Medium'), W - 110)[0], font=font(27, 'Medium'), fill=FG)
        g.text((48, y + 104), wrap('教練：' + say, font(26, 'Regular'), W - 110)[0], font=font(26, 'Regular'), fill=SUB)
        y += 172
    im.save(os.path.join(OUT, '04_教學重點與事件.png')); print('04')

route(); proto(); signs(); teach()
