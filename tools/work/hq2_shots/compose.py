from PIL import Image, ImageDraw, ImageFont
import os, sys
D = '/home/claude/wk/R2/tools/work/hq2_shots/'
A = D + 'raw_base/'   # proto-HQ
B = D + 'raw/'        # 第二輪
FONT = '/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'
S = [('karuizawa', '輕井澤（冬）', '林更密、木板與金屬屋頂有凹凸'),
     ('sapporo', '札幌（冬）', '4 種立面、窗排法不同、風除室不是每棟都有'),
     ('okinawa', '沖繩市區', '灰色方塊樓 → 有陽台的公寓、商住大樓'),
     ('city', '市區路口', '空地補上住宅、小店、月極駐車場、小公園'),
     ('close', '近看房子', '磚牆、木板、窗框、人行道地磚的凹凸')]
f1 = ImageFont.truetype(FONT, 34, index=3); f2 = ImageFont.truetype(FONT, 24, index=3); f3 = ImageFont.truetype(FONT, 21, index=3)
COLS = [(A, 'hq', 'proto-HQ 高畫質', '#c8ccd2'), (B, 'hq', '第二輪 高畫質', '#ffd34a'), (B, 'ultra', '第二輪 極高', '#7fe0ff')]
def row(k, name, sub, w=430, cols=COLS):
    ims = []
    for src, m, lab, col in cols:
        p = src + k + '_' + m + '.png'
        im = Image.open(p).convert('RGB') if os.path.exists(p) else Image.new('RGB', (430, 932), '#333')
        if w != 430: im = im.resize((w, w * 932 // 430), Image.LANCZOS)
        ims.append((im, lab, col))
    h = ims[0][0].height; g = 10; top = 92
    out = Image.new('RGB', (w * len(ims) + g * (len(ims) + 1), h + top + g), '#14171c'); d = ImageDraw.Draw(out)
    d.text((g, 8), name, font=f1, fill='#ffffff'); d.text((g, 54), sub, font=f3, fill='#aab2bc')
    for i, (im, lab, col) in enumerate(ims):
        x = g + i * (w + g); out.paste(im, (x, top))
        tw = d.textlength(lab, font=f2); d.rounded_rectangle((x + 8, top + 8, x + 8 + tw + 24, top + 8 + 40), radius=20, fill=(0, 0, 0)); d.text((x + 20, top + 13), lab, font=f2, fill=col)
    return out
if __name__ == '__main__':
    for k, n, s in S:
        row(k, n, s).save(D + 'compare_' + k + '.png')
    rows = [row(k, n, s, w=300) for k, n, s in S]
    W = rows[0].width; H = sum(r.height for r in rows) + 120
    ov = Image.new('RGB', (W, H), '#0e1014'); d = ImageDraw.Draw(ov)
    d.text((12, 16), '街景第二輪：proto-HQ vs 第二輪', font=f1, fill='#fff'); d.text((12, 64), '白天、直拿 430×932；同位置同鏡頭（左→右：proto-HQ 高畫質／第二輪 高畫質／第二輪 極高）', font=f3, fill='#9aa3ad')
    y = 120
    for r in rows: ov.paste(r, (0, y)); y += r.height
    ov.save(D + 'overview_street2.png'); print(ov.size)
