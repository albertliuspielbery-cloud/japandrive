# [1.3-STREET] 改前／改後對照圖（直式手機看）＋效能表
# 用法：python3 tools/street/compose.py <shots_dir> <out_dir>
import json, os, sys
from PIL import Image, ImageDraw, ImageFont
SH, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)
FD = os.environ.get('CJK_FONT_DIR', '/usr/share/fonts/opentype/noto')
def F(sz, w='Bold'): return ImageFont.truetype(os.path.join(FD, f'NotoSansCJK-{w}.ttc'), sz, index=2)  # index 2 = TC
SC = [
 ('city', '城市：市區路口（白天）', '公車站牌、郵筒、人孔蓋、修補痕、停止線輪跡磨損'),
 ('rural', '鄉間：成田→輕井澤（黃昏）', '電線桿＋電線（原本這條路線沒有）、彎道反光鏡、路面修補'),
 ('snow', '雪地：長下坡與 B 檔', '紅白矢羽根（路邊上方箭頭）、雪路車轍'),
 ('night', '夜間：自由練習（夜）', '販賣機正面發光＋地面光暈、便利商店前光暈'),
 ('rain', '雨天：雨天與夜間', '路肩與輪跡的水漬、販賣機／便利商店前的地面光暈'),
]
W = 1080
for sid, title, sub in SC:
    a, b = os.path.join(SH, f'before_{sid}.png'), os.path.join(SH, f'after_{sid}.png')
    if not (os.path.exists(a) and os.path.exists(b)): continue
    A, B = Image.open(a).convert('RGB'), Image.open(b).convert('RGB')
    cw = (W - 36) // 2; ch = int(A.height * cw / A.width)
    A, B = A.resize((cw, ch), Image.LANCZOS), B.resize((cw, ch), Image.LANCZOS)
    H = 250 + ch + 30
    im = Image.new('RGB', (W, H), (18, 20, 24)); d = ImageDraw.Draw(im)
    d.text((24, 18), title, font=F(52), fill=(255, 255, 255))
    d.text((24, 92), sub, font=F(30, 'Regular'), fill=(200, 205, 212))
    for i, (img, lab, col) in enumerate([(A, '改前', (150, 156, 164)), (B, '改後', (255, 196, 60))]):
        x = 12 + i * (cw + 12)
        d.rounded_rectangle((x, 150, x + cw, 230), 14, fill=(40, 44, 50))
        d.text((x + cw // 2, 190), lab, font=F(46), fill=col, anchor='mm')
        im.paste(img, (x, 244))
    im.save(os.path.join(OUT, f'對照_{sid}.png'), optimize=True)
    print('saved', sid)
# 效能表
P = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'work', 'hq2_shots', 'perf')
NM = {'start':'雪坡起步','abs':'ABS 煞車','down':'長下坡','cross':'路口鏡面冰','under':'彎道推頭','over':'甩尾救援','bridge':'黑冰橋','white':'地吹雪','free':'自由練習',
      'endless':'無限雪路','citysnow':'市區大雪','mtnsnow':'山路大雪','okinawa':'沖繩','biei':'美瑛','gifu':'白川鄉','kyushu':'由布院','karuizawa':'輕井澤','sapporo':'札幌',
      'rules':'交通規則','hwy':'高速公路','city':'市區路口','park':'停車加油','rain':'雨天夜間'}
def L(t):
    try: return json.load(open(os.path.join(P, t + '.json')))
    except Exception: return {}
rows = []
M = {m: (L('fmain_' + m), L('fnew_' + m)) for m in ('off', 'on', 'ultra')}
for k in NM:
    r = [NM[k]]
    for m in ('off', 'on', 'ultra'):
        a, b = M[m][0].get(k), M[m][1].get(k)
        r.append((a, b) if a and b else None)
    rows.append(r)
rh = 78; H = 250 + rh * (len(rows) + 1) + 150
im = Image.new('RGB', (W, H), (18, 20, 24)); d = ImageDraw.Draw(im)
d.text((24, 18), '效能：每關 draw call／三角形', font=F(46), fill=(255, 255, 255))
d.text((24, 84), '上行：整個畫面 main→這版（8 個取樣點平均；含車流等動態雜訊）', font=F(27, 'Regular'), fill=(200, 205, 212))
d.text((24, 122), '下行：街景新網格實際畫的次數（最多）與三角形占比（最多）', font=F(27, 'Regular'), fill=(200, 205, 212))
d.text((24, 160), '預算：高畫質新增 ≤8 次、三角形 ≤+15%；標準畫質不變', font=F(27, 'Regular'), fill=(255, 196, 60))
cols = [(24, '關卡'), (260, '標準'), (520, '高畫質'), (800, '極高')]
y = 206
for x, t in cols: d.text((x, y), t, font=F(34), fill=(255, 196, 60))
y += rh - 20
for n, r in enumerate(rows):
    d.rectangle((12, y - 6, W - 12, y + rh - 10), fill=(28, 31, 36) if n % 2 else (22, 25, 29))
    d.text((24, y + 12), r[0], font=F(30), fill=(255, 255, 255))
    for i, v in enumerate(r[1:]):
        x = cols[i + 1][0]
        if v is None: d.text((x, y + 12), '—', font=F(26, 'Regular'), fill=(150, 150, 150)); continue
        a, b = v
        d.text((x, y), f"{a['callsAvg']}→{b['callsAvg']}", font=F(26, 'Regular'), fill=(225, 230, 236))
        if i == 0:
            same = a['callsAvg'] == b['callsAvg']
            d.text((x, y + 34), '相同' if same else '略有差', font=F(22, 'Regular'), fill=(140, 200, 150) if same else (200, 200, 140))
        else:
            sc, st = b.get('stCallsMax', 0), b.get('stTrisMax', 0)
            tp = st / max(1, a['trisAvg']) * 100
            bad = (i == 1) and (sc > 8 or tp > 15)
            d.text((x, y + 34), f"新增≤{sc} 次 +{tp:.1f}%", font=F(22, 'Regular'), fill=(255, 120, 110) if bad else (140, 200, 150))
    y += rh
y += 10
for t in ['註：整個畫面的總數含車流、後處理（極高的深度／AO 依幀時間）等動態部分，',
          '　　兩次量測本來就會差，新增多少以下行（直接數新網格）為準。']:
    d.text((24, y), t, font=F(24, 'Regular'), fill=(170, 176, 184)); y += 40
im.save(os.path.join(OUT, '效能表.png'), optimize=True); print('saved perf')
