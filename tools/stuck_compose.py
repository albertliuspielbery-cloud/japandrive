# [1.3-STUCK] 路邊護欄改前／改後對照圖：python3 tools/stuck_compose.py <shots資料夾> <輸出資料夾>
# 每關一張直式 1080×(≤1920)：上＝改前（main）、下＝改後；繁體中文標題與說明
import sys, os
from PIL import Image, ImageDraw, ImageFont
src, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
FD = os.environ.get('CJK_FONT_DIR', '/usr/share/fonts/opentype/noto')
def font(sz, bold=True):
    for n in (['NotoSansCJK-Bold.ttc', 'NotoSansCJK-Black.ttc'] if bold else ['NotoSansCJK-Regular.ttc', 'NotoSansCJK-Medium.ttc']):
        p = os.path.join(FD, n)
        if os.path.exists(p):
            return ImageFont.truetype(p, sz, index=0)
    return ImageFont.load_default()
LV = {'okinawa': '沖繩（那霸→美麗海）', 'kyushu': '九州（福岡→由布院）', 'fuji': '富士山・河口湖'}
CAP = {'before': ('改前', '車停在護欄前約 0.45 m（中間是側溝），等於一道看不到的牆', '#b3261e'),
       'after': ('改後', '車身貼到護欄才停；側溝加了水泥蓋和鋼格柵，輪子壓在蓋子上', '#1b6e3a')}
W = 1080
for lv, name in LV.items():
    files = {t: [f for f in sorted(os.listdir(src)) if f.startswith(t + '_' + lv + '_') and f.endswith('.png')] for t in ('before', 'after')}
    if not files['before'] or not files['after']:
        print('skip', lv); continue
    ims = {t: Image.open(os.path.join(src, files[t][0])).convert('RGB') for t in files}
    ims = {t: im.resize((W, round(im.height * W / im.width))) for t, im in ims.items()}
    head = 130; lab = 120
    H = head + sum(lab + im.height for im in ims.values())
    if H > 1920:
        sc = (1920 - head - 2 * lab) / sum(im.height for im in ims.values())
        ims = {t: im.resize((round(W * sc), round(im.height * sc))) for t, im in ims.items()}
        H = head + sum(lab + im.height for im in ims.values())
    can = Image.new('RGB', (W, H), '#f4f2ee'); d = ImageDraw.Draw(can)
    d.text((40, 30), name + '：撞到路邊護欄', font=font(54), fill='#1d1d1f')
    y = head
    for t in ('before', 'after'):
        tag, txt, col = CAP[t]
        d.rounded_rectangle((40, y + 18, 190, y + 92), 16, fill=col)
        d.text((62, y + 24), tag, font=font(48), fill='white')
        d.text((210, y + 16), txt[:22], font=font(34, False), fill='#1d1d1f')
        d.text((210, y + 60), txt[22:], font=font(34, False), fill='#1d1d1f')
        im = ims[t]; can.paste(im, ((W - im.width) // 2, y + lab)); y += lab + im.height
    f = os.path.join(out, f'stuck_{lv}_改前改後.png'); can.save(f, optimize=True); print(f, can.size)
