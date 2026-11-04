# 第二輪 R4 對照圖：raw/base_X.png（proto-HQ 高畫質）＋ raw/new_X.png（第二輪）→ compare_X.png，全部拼成 overview_night.png（手機直看）
# python3 tools/hq/compose_night.py [資料夾，預設 tools/work/hq2_shots]
import sys, os, glob
from PIL import Image, ImageDraw, ImageFont
D = sys.argv[1] if len(sys.argv) > 1 else 'tools/work/hq2_shots'
R = os.path.join(D, 'raw')
FD = os.environ.get('CJK_FONT_DIR', '/usr/share/fonts/opentype/noto')
def font(sz):
    for p in glob.glob(FD + '/NotoSansCJK-Bold.ttc') + glob.glob(FD + '/*CJK*Bold*') + glob.glob(FD + '/*CJK*'):
        try: return ImageFont.truetype(p, sz, index=2 if p.endswith('.ttc') else 0)
        except Exception: pass
    return ImageFont.load_default()
NAMES = [('a', '夜晚市區：頭燈＋路燈'), ('b', '夜晚雪地：頭燈照在雪上'), ('c', '雨夜：遠光＋水窪'), ('f', '雨夜：近光（和上一張比遠近光）'),
         ('d', '白天雪地：胎痕'), ('e', '便利商店夜景')]
def tag(im, text, x, y, f, bg):
    d = ImageDraw.Draw(im); w = d.textlength(text, font=f); pad = 12
    d.rounded_rectangle([x, y, x + w + pad * 2, y + f.size + pad * 1.4], radius=12, fill=bg)
    d.text((x + pad, y + pad * .5), text, font=f, fill='#ffffff')
pairs = []
for k, name in NAMES:
    a, b = os.path.join(R, 'base_%s.png' % k), os.path.join(R, 'new_%s.png' % k)
    if not (os.path.exists(a) and os.path.exists(b)): continue
    A, B = Image.open(a).convert('RGB'), Image.open(b).convert('RGB')
    W, H = A.size; g = 12; top = 74; f1, f2 = font(40), font(30)
    C = Image.new('RGB', (W * 2 + g, H + top), '#11161c'); C.paste(A, (0, top)); C.paste(B, (W + g, top))
    tag(C, 'proto-HQ 高畫質', 16, top + 16, f2, (40, 48, 58)); tag(C, '第二輪', W + g + 16, top + 16, f2, (190, 120, 10))
    ImageDraw.Draw(C).text((18, 14), name, font=f1, fill='#ffffff')
    C.save(os.path.join(D, 'compare_%s.png' % k)); pairs.append(C)
if pairs:
    tw = 1080; rows = [p.resize((tw, int(p.height * tw / p.width)), Image.LANCZOS) for p in pairs]
    O = Image.new('RGB', (tw, sum(r.height for r in rows) + 24 * (len(rows) + 1) + 110), '#0b0f14')
    ImageDraw.Draw(O).text((32, 34), '夜景燈光與天氣互動：proto-HQ vs 第二輪（極高）', font=font(44), fill='#ffd100')
    y = 110
    for r in rows: O.paste(r, (0, y)); y += r.height + 24
    O.save(os.path.join(D, 'overview_night.png'))
    print('ok', len(pairs))
