# [1.5-NIKKO] 完成圖（直式 1080×1920，繁中）→ /home/claude/out15/nikko/final/
# 用法：python3 tools/nikko/final.py   （讀 tools/work/nikko/raw/g_on_G*.png、h_on_H1.png 與 work/hq2_shots/perf/nk3_*.json、nkb_*.json）
import os, json
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__))
RAW = os.path.join(HERE, '..', 'work', 'nikko', 'raw')
PERF = os.path.join(HERE, '..', 'work', 'hq2_shots', 'perf')
OUT = os.environ.get('OUT', '/home/claude/out15/nikko/final')
os.makedirs(OUT, exist_ok=True)
FD = os.environ.get('CJK_FONT_DIR', '/usr/share/fonts/opentype/noto')
def font(sz, w='Bold'): return ImageFont.truetype(os.path.join(FD, 'NotoSansCJK-%s.ttc' % w), sz, index=3)
W, H = 1080, 1920
BG, FG, SUB, ACC = (24, 27, 32), (240, 242, 245), (170, 178, 188), (255, 200, 40)
FOOT = '遊戲畫面（高畫質）・2026-12-10・星光工作室 Starlight Studio 原創設計（日本自駕道場）'

def wrap(txt, f, width):
    out, cur = [], ''
    for ch in txt:
        if f.getlength(cur + ch) > width: out.append(cur); cur = ch
        else: cur += ch
    if cur: out.append(cur)
    return out

def page(title, sub):
    im = Image.new('RGB', (W, H), BG); g = ImageDraw.Draw(im)
    g.text((40, 30), title, font=font(56), fill=FG)
    f = font(30, 'Medium')
    while f.getlength(sub) > W - 80 and f.size > 22: f = font(f.size - 1, 'Medium')
    g.text((42, 106), sub, font=f, fill=SUB)
    g.text((40, H - 46), FOOT, font=font(23, 'Regular'), fill=(120, 128, 138))
    return im, g

def bullets(g, items, x, y, width, f):
    for it in items:
        g.text((x, y), '•', font=f, fill=ACC)
        for ln in wrap(it, f, width - 40):
            g.text((x + 34, y), ln, font=f, fill=FG); y += f.size + 10
        y += 6
    return y

def pair(fname, title, sub, shots, items):
    im, g = page(title, sub)
    # 兩張並排 520 寬；三張並排 344 寬（字小一點）
    n = len(shots); sw = 520 if n == 2 else 344; sh = int(sw * 1125 / 520); y0 = 156
    for k, (fn, label) in enumerate(shots):
        s = Image.open(os.path.join(RAW, fn)).convert('RGB').resize((sw, sh), Image.LANCZOS); x = 13 + k * (sw + 14); im.paste(s, (x, y0))
        fl = font(31 if n == 2 else 26); g.rectangle([x, y0 + sh - 56, x + sw, y0 + sh], fill=(0, 0, 0)); g.text((x + 12, y0 + sh - 50), label, font=fl, fill=ACC)
    bullets(g, items, 36, y0 + sh + 24, W - 60, font(30, 'Medium'))
    im.save(os.path.join(OUT, fname)); print(fname)

def perf_page():
    im, g = page('いろは坂：俯瞰與效能', '上山第 16 彎附近（濕落葉、楓樹）；效能＝開頭一段 8 幀的平均 draw call／三角形')
    s = Image.open(os.path.join(RAW, 'g_on_G2.png')).convert('RGB'); s = s.resize((1054, int(1054 * s.size[1] / s.size[0])), Image.LANCZOS)
    top = max(0, s.size[1] - 900 - int(s.size[1] * .04)); s = s.crop((0, top, 1054, top + 900)); im.paste(s, (13, 156))
    y = 156 + 900 + 26
    rows = [('', '標準', '高畫質', '極高')]
    def cell(tag, k):
        try: d = json.load(open(os.path.join(PERF, tag + '.json')))[k]; return '%d／%dk' % (d['callsAvg'], round(d['trisAvg'] / 1000))
        except Exception: return '—'
    for k, n in [('nikko', 'いろは坂・上山'), ('nikko2', 'いろは坂・下山'), ('fuji', '富士（參考）'), ('kyoto', '京都（參考）')]:
        rows.append((n, cell('nk3_off' if k.startswith('nikko') else 'nkb_off', k), cell('nk3_on' if k.startswith('nikko') else 'nkb_on', k), cell('nk3_ultra' if k.startswith('nikko') else 'nkb_ultra', k)))
    xs = [40, 380, 600, 830]; f = font(32, 'Medium')
    for i, r in enumerate(rows):
        for j, t in enumerate(r): g.text((xs[j], y), t, font=font(32) if i == 0 or j == 0 else f, fill=ACC if i == 0 else FG)
        y += 50
    g.text((40, y + 6), 'draw call／千個三角形（越少越省）', font=font(26, 'Regular'), fill=SUB); y += 60
    bullets(g, ['いろは牌 48 面一張貼圖；山坡的樹用 F24 樹種、每 110 m 見方一組（看不到的整組不畫，20 m 外用低面數，60 m 外越遠畫越少），樹畫 55%（標準）／80%（高畫質以上）；地形每 2 m 一列。',
                '髮夾彎最密的地方（上山第 4 彎）：高畫質 269k、極高 496k 個三角形，富士山路同樣量法 266k／468k（+1%／+6%）；改前是 323k／603k。'], 36, y, W - 60, font(28, 'Medium'))
    im.save(os.path.join(OUT, '04_俯瞰與效能.png')); print('04')

pair('01_上山_髮夾彎.png', 'いろは坂・上山：髮夾彎', '清晨・第二いろは坂（上山專用、兩車道）20 彎「い～ね」',
     [('g_on_G1.png', '進「は」彎：彎前減速'), ('g_on_G2.png', '巴士轉彎用到兩條車道')],
     ['每個彎外側一面原創「いろは」牌（第幾彎／48），路面有濕落葉，上段背陰處清晨結霜。',
      '觀光巴士轉髮夾彎時壓到右車道：跟在後面等它轉完，彎道裡並排或換車道都扣分。'])
pair('02_上山_明智平與湖.png', 'いろは坂・上山：明智平之後', '明智平（排隊、霧）→ 隧道（還是上山單行）→ 中禪寺溫泉（雙向、看得到湖）',
     [('g_on_G3.png', '明智平：右車道超過排隊'), ('g_on_G7.png', '隧道：開燈、不換車道'), ('g_on_G6.png', '中禪寺溫泉：靠左（雙向）')],
     ['紅葉季明智平停車場「満車」：排隊的車和巴士停在左車道，不進去就從右車道 30 以下慢慢超過。明智平一帶起霧（霧中 35 以下）。',
      '過了明智平仍是上山專用的單行道（2019 年 10 月起第二いろは坂全線上山專用），在山裡穿過隧道；到中禪寺溫泉才變雙向、右邊看得到中禪寺湖。',
      '溫泉街這一小段雙向：車子在中央虛線左邊（靠左行駛），終點停進華嚴瀑布停車場的停車格。'])
# 02 下半：稍遠處看隧道口（洞口在山裡、上方和兩側都是山坡）
def add_far(fname, raw, box, label, y0):
    im = Image.open(os.path.join(OUT, fname)).convert('RGB'); g = ImageDraw.Draw(im)
    s = Image.open(os.path.join(RAW, raw)).convert('RGB').crop(box); w = 1054; h = int(w * s.size[1] / s.size[0]); s = s.resize((w, h), Image.LANCZOS)
    im.paste(s, (13, y0)); g.rectangle([13, y0 + h - 56, 13 + w, y0 + h], fill=(0, 0, 0)); g.text((25, y0 + h - 50), label, font=font(28), fill=ACC)
    im.save(os.path.join(OUT, fname))
add_far('02_上山_明智平與湖.png', 'g_on_G7f.png', (0, 560, 780, 1000), '稍遠處看：隧道從山裡穿過（混凝土洞門，上方和兩側是山坡）', 1240)
pair('03_下山_B檔與巴士.png', 'いろは坂・下山：B 檔、巴士、最急的彎', '傍晚・第一いろは坂（下山專用、一車道）28 彎「な～ん」',
     [('g_on_G4.png', '一車道：跟著巴士、不能超'), ('g_on_G5.png', '最急的「し」彎：降到 15')],
     ['一路下坡：下坡前換 B 檔，B 檔時間六成以上才給 A；一車道段拿掉中央線，超巴士算違規。',
      '傍晚上段起霧、濕落葉；下到馬返後巴士進站，接著是清滝、日光市區（號誌、斑馬線）和停車場。'])
pair('05_效能_改前改後.png', 'いろは坂：效能改前／改後', '同一個俯瞰鏡頭（上山第 16 彎附近）；山坡的樹與地形',
     [('pre_on_G2.png', '改前'), ('post_on_G2.png', '改後')],
     ['遠處（60 m 外）的樹越遠畫越少、每組的樹打散（少畫時平均少，不會整片空掉）；地形每 2 m 一列（原本 1 m）。',
      '最密的髮夾彎（上山第 4 彎）三角形：高畫質 323k → 269k、極高 603k → 496k；富士山路同樣量法 266k／468k。下山最密處 294k → 257k、528k → 458k。'])
perf_page()
