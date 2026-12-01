# [1.3-CARS] 流星 v4 草圖第二版：分開的大圖（每張 ≤1080×1920，手機一頁看完不用再縮）
# 用法：VSET=v4 SKETCH=2 node tools/cars13/render.js studio（2 倍解析度，輸出 tools/work/cars13/raw4h/）→ python3 tools/cars13/compose_v4b.py [輸出資料夾]
import os, sys, json
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from compose import font, studio_bg, W, BG, INK, SUB, NAVY
from compose_v4 import wrap, num, RED
RH = os.path.join(HERE, '..', 'work', 'cars13', 'raw4h')
OUT = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/out13/cars/v4/草圖2'
os.makedirs(OUT, exist_ok=True)
INFO = json.load(open(os.path.join(RH, 'info.json')))
DATE = '2026-12-01'; PAD = 36; MAXH = 1920; GRN = (34, 140, 96)

def ld(n): return Image.open(os.path.join(RH, n + '.png')).convert('RGBA')

def car_fit(img, w, h=None, k=.97, bg=True):
    """裁到車子外框再縮放：寬 w（高 h 可選，車子置中）；2 倍解析度縮小，邊緣乾淨"""
    bb = img.split()[3].getbbox(); car = img.crop(bb)
    s = w * k / car.width
    if h: s = min(s, h * .9 / car.height)
    car = car.resize((max(1, int(car.width * s)), max(1, int(car.height * s))), Image.LANCZOS)
    H = h or int(car.height / .9)
    b = (studio_bg(w, H) if bg else Image.new('RGB', (w, H), (250, 251, 252))).convert('RGBA')
    b.alpha_composite(car, ((w - car.width) // 2, (H - car.height) // 2 + int(H * .02))); return b.convert('RGB')

def title_bar(t1, t2=''):
    im = Image.new('RGB', (W, 150 if t2 else 104), NAVY); d = ImageDraw.Draw(im)
    d.text((PAD, 18), t1, font=font(52), fill=(255, 255, 255))
    if t2: d.text((PAD, 90), t2, font=font(30, 'Regular'), fill=(170, 186, 206))
    return im

def tag(im, txt, size=38, col=(20, 26, 36)):
    d = ImageDraw.Draw(im); f = font(size); tw = d.textlength(txt, font=f)
    d.rounded_rectangle([16, 14, 16 + tw + 32, 14 + size + 26], 14, fill=col); d.text((32, 18), txt, font=f, fill=(255, 255, 255)); return im

def foot():
    im = Image.new('RGB', (W, 58), NAVY); ImageDraw.Draw(im).text((PAD, 14), '© 2026 星光工作室 Starlight Studio｜原創設計，著作權屬星光工作室｜' + DATE, font=font(24, 'Regular'), fill=(170, 186, 206)); return im

def stack(parts, gap=0, bg=BG):
    h = sum(p.height for p in parts) + gap * (len(parts) - 1); im = Image.new('RGB', (W, h), bg); y = 0
    for p in parts: im.paste(p, ((W - p.width) // 2, y)); y += p.height + gap
    return im

def textrows(lines, size=32, color=INK, lh=1.45, bullet='・'):
    im = Image.new('RGB', (W, 2000), BG); d = ImageDraw.Draw(im); y = 12; f = font(size, 'Regular')
    for ln in lines:
        first = True
        for l in wrap(d, ln, f, W - PAD * 2 - 40):
            d.text((PAD + (0 if first else 40), y), (bullet if first else '') + l, font=f, fill=color); y += int(size * lh); first = False
        y += 6
    return im.crop((0, 0, W, y + 6))

def save(im, fn):
    assert im.width <= 1080 and im.height <= MAXH, (fn, im.size)
    im.save(os.path.join(OUT, fn), optimize=True); print(fn, im.size)

CAR = {
 'a': dict(n='甲「刃」', v2='ryusei_a', v4='ryusei_a4', sub='楔形車頭＋固定尾翼',
   key=['輪圈從約 19 吋放大到約 22 吋，胎壁 11.6 → 7.5 cm（輪胎外徑不變）', '輪拱貼緊：黑色拱眉拿掉，輪胎和車身齊平', '前輪上方兩道翼子板稜線，引擎蓋中間凹下', '後輪上方往外鼓 2.5 cm，腰線往後上揚']),
 'b': dict(n='乙「彗」', v2='ryusei_b', v4='ryusei_b4', sub='水滴座艙長尾＋後輪半包覆',
   key=['輪圈從約 19 吋放大到約 22 吋，胎壁 11.6 → 7.5 cm', '輪拱貼緊、輪胎和車身齊平；後輪包覆只蓋上緣，看得到大輪圈', '側面黑條改成前窄後寬的空力溝，通到後輪', '前翼子板稜線（凹谷比甲淺）＋後輪肌肉']),
}
# 正交側面上的標註（號碼, z, y, 說明）：z 往車頭為正
CALL = {
 'a': [(1, 1.45, .36, '大輪圈薄胎：約 22 吋，胎壁 7.5 cm'), (2, 1.45, .79, '輪拱貼緊（間隙 4→2 cm），拱邊改車身色'), (3, 1.66, .95, '前翼子板稜線＋引擎蓋凹谷'),
       (4, -1.38, .95, '後輪上方肌肉外鼓 2.5 cm'), (5, .2, .58, '側面改成單一凸弧，反光不斷'), (6, .2, .235, '深色側裙刀片＋細銀邊'),
       (7, 2.17, .47, '雙線燈放進深色燈槽，有厚度'), (8, -.64, .5, '門後進氣口貼著車身走'), (9, -2.03, 1.07, '尾翼降低、變薄、端板後掠'), (10, -.15, 1.16, '前後懸縮短、軸距加長、車頂低 2 cm')],
 'b': [(1, 1.42, .36, '大輪圈薄胎：約 22 吋，胎壁 7.5 cm'), (2, 1.42, .79, '輪拱貼緊（間隙 5→2 cm），拱邊改車身色'), (3, 1.64, .95, '前翼子板稜線（凹谷比甲淺）'),
       (4, -1.62, .97, '後輪上方肌肉外鼓 2.5 cm'), (5, .0, .47, '空力溝前窄後寬（4→17 cm），通到後輪'), (6, .2, .235, '深色側裙刀片＋細銀邊'),
       (7, 2.15, .49, '雙線燈放進深色燈槽，有厚度'), (8, .45, .66, '側面改成單一凸弧，反光不斷'), (9, -1.2, .64, '後輪包覆只蓋上緣 19 cm'), (10, -.4, 1.18, '前後懸縮短、軸距加長、車頂低 2 cm')],
}
DIMS = {'a': '長 4.55→4.48｜軸距 2.78→2.83｜前懸 0.90→0.83｜後懸 0.87→0.82｜高 1.14→1.12 m',
        'b': '長 4.70→4.62｜軸距 2.80→2.84｜前懸 0.90→0.84｜後懸 1.00→0.94｜高 1.16→1.14 m'}

def page_compare(v, fn):
    c = CAR[v]; parts = [title_bar(f'流星 {c["n"]}　改前 → 改後', c['sub'] + '｜同一個前 3/4 角度')]
    parts.append(tag(car_fit(ld(c['v2'] + '_f34'), W, 600), '改前 v2', col=(70, 80, 96)))
    parts.append(Image.new('RGB', (W, 10), BG))
    parts.append(tag(car_fit(ld(c['v4'] + '_f34'), W, 600), '改後 v4', col=RED))
    parts.append(textrows(c['key'], 32))
    parts.append(foot()); save(stack(parts), fn)

def page_side(v, fn):
    c = CAR[v]; D = INFO['dims'][c['v4']]; parts = [title_bar(f'流星 {c["n"]} v4　側面與後方', '紅色號碼＝改動位置')]
    im = ld(c['v4'] + '_ortho'); bb = im.split()[3].getbbox(); s = (W - 40) / (bb[2] - bb[0])
    sc = im.crop((bb[0], 0, bb[2], im.height)); sc = sc.resize((W - 40, int(im.height * s)), Image.LANCZOS)
    can = Image.new('RGB', (W, sc.height + 30), (250, 251, 252)); can.paste(sc, (20, 18), sc); d = ImageDraw.Draw(can)
    P = D['P']; X = lambda z: 20 + ((D['w'] / 2 - (z - D['cz']) * P) - bb[0]) * s; Y = lambda y: 18 + (D['top'] - y) * P * s
    d.line([(0, Y(0)), (W, Y(0))], fill=(190, 194, 200), width=2)
    for n, z, y, _ in CALL[v]: num(d, X(z), Y(y), n, 27)
    parts.append(can)
    # 標註說明（兩欄）
    im2 = Image.new('RGB', (W, 5 * 62 + 24), BG); d = ImageDraw.Draw(im2); f = font(29, 'Regular'); cw = (W - PAD * 2) // 2
    for i, (n, _, _, t) in enumerate(CALL[v]):
        col, row = i // 5, i % 5; x = PAD + col * cw; y = 12 + row * 62
        num(d, x + 22, y + 26, n, 22); ls = wrap(d, t, font(25, 'Regular'), cw - 64)
        for k, l in enumerate(ls[:2]): d.text((x + 54, y + (8 if len(ls) == 1 else -4) + k * 30), l, font=font(25, 'Regular'), fill=INK)
    parts.append(im2)
    dm = Image.new('RGB', (W, 56), BG); ImageDraw.Draw(dm).text((PAD, 8), DIMS[v], font=font(25, 'Regular'), fill=SUB); parts.append(dm)
    rest = MAXH - sum(p.height for p in parts) - 58 - 10
    parts.append(tag(car_fit(ld(c['v4'] + '_r34'), W, min(rest, 640)), '後 3/4', 34))
    parts.append(foot()); save(stack(parts, 0), fn)

WH = [('ryoko', '輪框 A「稜光」', ['十片切面刀刃輻條，不碰輪圈', '外圈一道暖白發光環，輻條像浮在光環裡', '看得到後面的打孔煞車碟：運動、通透']),
      ('shingetsu', '輪框 B「新月」', ['平滑空力碟：外圈亮銀、內圈石墨', '外圈五道新月形開孔，內緣暖白發光弧', '安靜、科技感，風阻小'])]

def crop_wheel(n, size):
    im = ld(n).convert('RGB'); w = im.width; c = int(w * .08); im = im.crop((c, c, w - c, w - c)); return im.resize((size, size), Image.LANCZOS)

def page_wheels(fn):
    parts = [title_bar('輪框比較：A「稜光」／B「新月」', '同一台車（甲）換輪框｜上：白天　中：夜裡（看得到發光）')]
    cw = (W - 30) // 2
    for kind in ['wheel_', 'wheelN_']:
        row = Image.new('RGB', (W, cw + 10), BG)
        for i, (st, nm, _) in enumerate(WH):
            ph = crop_wheel(f'{kind}ryusei_a4_{st}', cw); tag(ph, nm.split('「')[0][-1] + ('　白天' if kind == 'wheel_' else '　夜裡'), 30, RED if kind == 'wheelN_' else (20, 26, 36)); row.paste(ph, (10 + i * (cw + 10), 0))
        parts.append(row)
    txt = Image.new('RGB', (W, 210), BG); d = ImageDraw.Draw(txt)
    for i, (st, nm, ls) in enumerate(WH):
        x = 10 + i * (cw + 10); d.text((x + 6, 4), nm, font=font(36), fill=INK); y = 56
        for l in ls:
            for q in wrap(d, '・' + l, font(25, 'Regular'), cw - 10): d.text((x + 6, y), q, font=font(25, 'Regular'), fill=SUB); y += 34
    parts.append(txt)
    row = Image.new('RGB', (W, 330), BG); d = ImageDraw.Draw(row)
    for i, (st, nm, _) in enumerate(WH):
        ph = car_fit(ld(f'wf34_ryusei_a4_{st}'), cw, 290); row.paste(ph, (10 + i * (cw + 10), 0)); d.text((10 + i * (cw + 10) + 6, 292), '裝在車上：' + nm.split('「')[1].rstrip('」'), font=font(28, 'Regular'), fill=SUB)
    parts.append(row); parts.append(foot()); save(stack(parts), fn)

def page_choose(fn):
    parts = [title_bar('請選擇（三題）', '圈出你要的，或直接回覆「甲／A／凹」這樣')]
    cw = (W - 30) // 2
    def row(q, items, rec):
        hd = Image.new('RGB', (W, 64), BG); ImageDraw.Draw(hd).text((PAD, 10), q, font=font(38), fill=INK); out = [hd]
        r = Image.new('RGB', (W, 250 + 56), BG); d = ImageDraw.Draw(r)
        for i, (lab, img) in enumerate(items):
            x = 10 + i * (cw + 10); r.paste(img, (x, 0))
            d.text((x + 8, 256), lab, font=font(32), fill=INK)
            if i == rec:
                f = font(26); tw = d.textlength('建議', font=f); d.rounded_rectangle([x + cw - tw - 40, 258, x + cw - 6, 298], 18, fill=GRN); d.text((x + cw - tw - 23, 260), '建議', font=f, fill=(255, 255, 255))
        out.append(r); return out
    parts += row('1. 車款', [('甲「刃」', car_fit(ld('ryusei_a4_f34'), cw, 250)), ('乙「彗」', car_fit(ld('ryusei_b4_f34'), cw, 250))], 0)
    def wh(st):   # 整顆輪框（白天＋夜裡並排），放在同一格
        b = Image.new('RGB', (cw, 250), BG); b.paste(crop_wheel(f'wheel_ryusei_a4_{st}', 250), (cw // 2 - 254, 0)); b.paste(crop_wheel(f'wheelN_ryusei_a4_{st}', 250), (cw // 2 + 4, 0)); return b
    parts += row('2. 輪框', [('A「稜光」', wh('ryoko')), ('B「新月」', wh('shingetsu'))], 0)
    hood = lambda t: (lambda im: im.resize((cw, 250), Image.LANCZOS))(car_fit(ld(t + '_f34'), 2000, 1100, .98).crop((0, 150, 1000, 650)))
    parts += row('3. 引擎蓋', [('凹（現在的 v4）', hood('ryusei_a4')), ('平（和稜線一樣高）', hood('ryusei_a4f'))], 0)
    parts.append(textrows(['建議：甲＋輪框 A＋凹。甲四個輪子全露，大輪圈效果最明顯；凹的引擎蓋讓車頭更有概念車的張力。', '兩台都可以換任一種輪框；乙的後輪包覆也可以完全拿掉（另外告訴我）。'], 28, SUB))
    parts.append(foot()); save(stack(parts), fn)

if __name__ == '__main__':
    page_compare('a', '1_甲_v2對v4.png'); page_side('a', '2_甲_側面與後方.png')
    page_compare('b', '3_乙_v2對v4.png'); page_side('b', '4_乙_側面與後方.png')
    page_wheels('5_輪框比較.png'); page_choose('6_請選擇.png')
