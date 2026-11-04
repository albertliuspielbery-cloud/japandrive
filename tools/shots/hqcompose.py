# 高畫質對照圖：base_X.png（左＝現在）＋ hq_X.png（右＝高畫質）→ compare_X.png；四張拼成 overview_light.png
# python3 tools/shots/hqcompose.py [資料夾，預設 tools/work/hq_shots]
import sys, os, glob
from PIL import Image, ImageDraw, ImageFont
D = sys.argv[1] if len(sys.argv) > 1 else 'tools/work/hq_shots'
FD = os.environ.get('CJK_FONT_DIR', '/usr/share/fonts/opentype/noto')
def font(sz):
    for p in glob.glob(FD + '/NotoSansCJK-Bold.ttc') + glob.glob(FD + '/*CJK*Bold*') + glob.glob(FD + '/*CJK*'):
        try: return ImageFont.truetype(p, sz, index=2 if p.endswith('.ttc') else 0)   # .ttc index 2 = TC
        except Exception: pass
    return ImageFont.load_default()
NAMES = {'a': '輕井澤・白天', 'b': '札幌・雪夜', 'c': '沖繩・傍晚海邊', 'd': '市區・雨夜'}
def tag(im, text, x, y, f, bg):
    d = ImageDraw.Draw(im); w = d.textlength(text, font=f); pad = 14
    d.rounded_rectangle([x, y, x + w + pad * 2, y + f.size + pad * 1.4], radius=14, fill=bg)
    d.text((x + pad, y + pad * .55), text, font=f, fill='#ffffff')
pairs = []
for k in 'abcd':
    a, b = os.path.join(D, 'base_%s.png' % k), os.path.join(D, 'hq_%s.png' % k)
    if not (os.path.exists(a) and os.path.exists(b)): continue
    A, B = Image.open(a).convert('RGB'), Image.open(b).convert('RGB')
    W, H = A.size; g = 16; top = 120; f1, f2 = font(56), font(44)
    if W > H:   # 橫拿：上下疊
        C = Image.new('RGB', (W, H * 2 + g + top), '#11161c'); C.paste(A, (0, top)); C.paste(B, (0, top + H + g))
        tag(C, '現在', 24, top + 24, f2, (40, 48, 58)); tag(C, '高畫質', 24, top + H + g + 24, f2, (190, 120, 10))
    else:       # 直拿：左右並排
        C = Image.new('RGB', (W * 2 + g, H + top), '#11161c'); C.paste(A, (0, top)); C.paste(B, (W + g, top))
        tag(C, '現在', 24, top + 24, f2, (40, 48, 58)); tag(C, '高畫質', W + g + 24, top + 24, f2, (190, 120, 10))
    ImageDraw.Draw(C).text((24, 26), NAMES[k], font=f1, fill='#ffffff')
    C.save(os.path.join(D, 'compare_%s.png' % k)); pairs.append(C)
if pairs:
    # 手機好看的總覽：一欄、每張縮成寬 1080
    tw = 1080; rows = [p.resize((tw, int(p.height * tw / p.width)), Image.LANCZOS) for p in pairs]
    O = Image.new('RGB', (tw, sum(r.height for r in rows) + 24 * (len(rows) + 1) + 110), '#0b0f14')
    ImageDraw.Draw(O).text((32, 34), '光線・天空・天氣・遠景：現在 vs 高畫質', font=font(46), fill='#ffd100')
    y = 110
    for r in rows: O.paste(r, (0, y)); y += r.height + 24
    O.save(os.path.join(D, 'overview_light.png'))
    print('ok', len(pairs))
