# [1.3-FUJI] 截圖加標題與說明（直式，手機看得清楚）＋路線示意圖 → /home/claude/out13/fuji/
# 用法：python3 tools/fuji/compose.py <tag> <hq>   （讀 tools/work/fuji/raw/<tag>_<hq>_<場景>.png）
import os, sys, textwrap
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__))
RAW = os.path.join(HERE, '..', 'work', 'fuji', 'raw')
OUT = os.environ.get('OUT', '/home/claude/out13/fuji')
os.makedirs(OUT, exist_ok=True)
FD = os.environ.get('CJK_FONT_DIR', '/usr/share/fonts/opentype/noto')
def font(sz, w='Bold'): return ImageFont.truetype(os.path.join(FD, 'NotoSansCJK-%s.ttc' % w), sz, index=3)
TAG, HQ = (sys.argv[1] if len(sys.argv) > 1 else 'a'), (sys.argv[2] if len(sys.argv) > 2 else 'on')
SHOTS = [
 ('hwy', '1 中央道（速限 100）', '秋天清晨的中央道：走左側車道、車距 2～3 秒。前方遠處是程式畫的富士山（雪頂）。'),
 ('tun', '2 長隧道出口', '出口外光線突然變亮、山谷有側風：電光看板「横風注意」，出口前就要鬆油門（評分：出隧道 ≤72）。'),
 ('lake', '3 河口湖畔看富士山', '湖在左側（湖面有富士山倒影），對岸是富士山。看得到也別分心，路邊「駐停車禁止」不能停下來拍照。'),
 ('town', '4 觀光區：巴士前走出來的人', '停著的觀光巴士前面有人走出來，要停車讓行人（評分：經過巴士 ≤25、禮讓行人）。'),
 ('mtn', '5 紅葉山路', '往展望台的上坡彎道：路上有濕落葉、背陰處清晨結霜（路面發白），彎前直線就減速到 40 以下。'),
 ('nav', '6 車內導航（大月 JCT）', '中控螢幕：往河口湖・富士吉田走左側分岔，上方是出口看板；擋風玻璃上有箭頭和距離。'),
 ('park', '7 終點：展望台停車場', '停進黃色框的停車格才算完成；前方就是富士山。開過停車格就算「沒停好」，拿不到 A。'),
 ('etc', '8 首都高入口 ETC', '一開始就是 ETC 柵欄：時速 20 以下，看到柵欄打開才通過，之後在加速車道加速匯入。'),
]
def card(img, title, cap, out):
    W = img.width + 60; tf = font(56); cf = font(36, 'Medium')
    lines = []
    for para in cap.split('\n'):
        cur = ''
        for ch in para:
            if cf.getlength(cur + ch) > W - 80: lines.append(cur); cur = ch
            else: cur += ch
        if cur: lines.append(cur)
    H = 150 + img.height + 40 + len(lines) * 52 + 40
    c = Image.new('RGB', (W, H), (14, 22, 30)); d = ImageDraw.Draw(c)
    d.text((40, 40), title, font=tf, fill=(255, 210, 0))
    c.paste(img, (30, 150))
    y = 150 + img.height + 30
    for ln in lines: d.text((40, y), ln, font=cf, fill=(235, 240, 245)); y += 52
    c.save(out, optimize=True)
n = 0
for key, title, cap in SHOTS:
    p = os.path.join(RAW, '%s_%s_%s.png' % (TAG, HQ, key))
    if not os.path.exists(p): print('缺', p); continue
    im = Image.open(p).convert('RGB')
    if im.width > 900: im = im.resize((780, int(im.height * 780 / im.width)), Image.LANCZOS)
    card(im, title, cap, os.path.join(OUT, '%02d_%s.png' % (SHOTS.index((key, title, cap)) + 1, key))); n += 1
# 路線示意圖（直式）
W, H = 1080, 2600
c = Image.new('RGB', (W, H), (14, 22, 30)); d = ImageDraw.Draw(c)
d.text((60, 50), '東京 → 富士山・河口湖', font=font(70), fill=(255, 255, 255))
d.text((60, 145), '路線示意圖（遊戲裡約 4 公里的壓縮版）｜秋天・清晨', font=font(36, 'Medium'), fill=(160, 180, 195))
SEG = [
 ((80, 160, 230), '首都高入口 → 中央道', '0–0.7 km', ['ETC 柵欄：20 以下，柵欄打開才過', '加速車道匯入：加速到 60 以上（評分）', '速限 40 → 80']),
 ((80, 160, 230), '中央道（速限 100）', '0.7–1.15 km', ['走左側車道、車距 2～3 秒', '電光看板「横風注意」']),
 ((120, 120, 140), '長隧道', '1.15–1.55 km', ['開頭燈、不變換車道', '出口強光＋側風：出口前鬆油門（≤72，評分）']),
 ((80, 160, 230), '大月 JCT → 河口湖 IC', '1.6–2.35 km', ['綠色方向看板、導航：往河口湖走左', '下交流道 ETC 柵欄 20 以下']),
 ((240, 170, 40), '河口湖畔（觀光區）', '2.35–3.25 km', ['紅燈前車（停在後面、綠燈再走）', '停著的觀光巴士＋走出來的人（≤25、禮讓）', '斑馬線觀光客、路邊臨停的車（≤30）', '自行車：超車留 1 公尺以上', '「駐停車禁止」：不能停路邊拍富士山', '富士山在湖對岸、湖面倒影']),
 ((210, 80, 50), '紅葉山路（上坡彎道）', '3.25–3.88 km', ['入彎前減速（≤42，評分）', '濕落葉、背陰處結霜（≤40，評分）', '對向大型觀光巴士：靠左、放慢']),
 ((90, 200, 120), '展望台停車場（終點）', '3.88 km', ['停進黃色框的停車格才算完成', '正前方就是富士山']),
]
y = 240; x0 = 120
for i, (col, name, km, pts) in enumerate(SEG):
    h = 90 + len(pts) * 50
    d.rounded_rectangle((x0 - 26, y, x0 + 26, y + h), radius=26, fill=col)
    d.ellipse((x0 - 18, y + 18, x0 + 18, y + 54), fill=(255, 255, 255))
    d.text((x0 + 60, y + 6), name, font=font(46), fill=col)
    d.text((W - 60 - font(34, 'Medium').getlength(km), y + 16), km, font=font(34, 'Medium'), fill=(160, 180, 195))
    for j, t in enumerate(pts): d.text((x0 + 70, y + 80 + j * 50), '・' + t, font=font(36, 'Medium'), fill=(230, 236, 242))
    y += h + 30
sf = font(34, 'Medium'); y += 10
for ln in ['評分 A：匯入 ≥60、出隧道 ≤72、觀光區 ≤45、', '讓行人、超自行車間隔 ≥1 m、入彎 ≤42、', '落葉／結霜 ≤40、不在禁止處停車、停進停車格、', 'ETC ≤20、車距 2 秒以上、沒有違規。']:
    d.text((60, y), ln, font=sf, fill=(255, 210, 0)); y += 50
c = c.crop((0, 0, W, min(H, y + 40)))
c.save(os.path.join(OUT, '00_路線示意圖.png'), optimize=True)
print('ok', n, 'shots →', OUT)
