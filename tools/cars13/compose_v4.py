# [1.3-CARS] 流星 v4（大輪圈薄胎＋設計師優化車身）草圖總覽：手機直式一張，v2 原版 vs v4 對照＋改動標註＋兩種輪圈
# 用法：VSET=v4 SKETCH=1 node tools/cars13/render.js studio（輸出 tools/work/cars13/raw4/）→ python3 tools/cars13/compose_v4.py [輸出資料夾]
# v2 原版的圖讀 tools/work/cars13/raw2/（render.js VSET=v2 的輸出）
import os, sys, json
from PIL import Image, ImageDraw, ImageFilter, ImageChops
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import re
from compose import font, fit, label, section, footer, stack, W, BG, INK, SUB, NAVY, ACC
R2 = os.path.join(HERE, '..', 'work', 'cars13', 'raw2'); R4 = os.path.join(HERE, '..', 'work', 'cars13', 'raw4')
OUT = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/out13/cars/v4/草圖'
os.makedirs(OUT, exist_ok=True)
I4 = json.load(open(os.path.join(R4, 'info.json')))
DATE = '2026-12-01'; PPM = 150
OLD = (47, 111, 214); RED = (214, 64, 40); PAD = 44

def wrap(d, txt, f, maxw):
    out, line = [], ''
    for tok in re.findall(r'[A-Za-z0-9.,/～~%+-]+|.', txt):
        if d.textlength(line + tok, font=f) > maxw and line and tok not in '，。、；：）」』':
            out.append(line); line = tok.lstrip()
        else: line += tok
    if line: out.append(line)
    return out

def ld(d, n):
    p = os.path.join(d, n + '.png'); return Image.open(p).convert('RGBA') if os.path.exists(p) else None

# 規格（v2 → v4）：前懸、軸距、後懸、輪胎
SPEC = {
 'a': dict(v2=dict(ZF=2.32, axF=1.42, axR=-1.36, ZR=-2.23, L=4.55, W=1.98, H=1.14, rW=.355), v4=dict(ZF=2.28, axF=1.45, axR=-1.38, ZR=-2.2, L=4.48, W=2.03, H=1.12, rW=.36)),
 'b': dict(v2=dict(ZF=2.3, axF=1.4, axR=-1.4, ZR=-2.4, L=4.70, W=1.96, H=1.16, rW=.35), v4=dict(ZF=2.26, axF=1.42, axR=-1.42, ZR=-2.36, L=4.62, W=2.03, H=1.14, rW=.36)),
}
# 標註（號碼, 世界座標 z, y）：z＝往車頭為正
CALL = {
 'a': [(1, 1.45, .36), (2, 1.45, .80), (3, 1.62, .92), (4, -1.38, .94), (5, .15, .58), (6, .15, .235), (7, 2.36, .47), (8, -.64, .50), (9, -2.03, 1.08), (10, -.2, 1.16)],
 'b': [(1, 1.42, .36), (2, 1.42, .80), (3, 1.6, .92), (4, -1.42, .94), (5, .0, .47), (6, .15, .235), (7, 2.34, .49), (8, .45, .66), (9, -1.42, .60), (10, -.4, 1.18)],
}
NOTE = {
 'a': [
  ('大輪圈薄胎', '輪胎外徑 72 cm 不變，輪圈從約 19 吋放大到約 22 吋，胎壁從 11.6 cm 降到 7.5 cm（胎壁≈輪圈直徑的 1/7.4，像 22 吋配 30 系扁平胎）。前胎寬 29 cm、後胎寬 32 cm，後輪距比前輪寬 2.4 cm。'),
  ('輪拱貼緊', '輪胎頂到拱邊從 4 cm 縮到 2 cm；v2 的 7 cm 黑色拱眉改成車身色、外擴 1.2 cm 的拱邊，輪子看起來更大、更「填滿」。輪胎外緣在拱邊內約 0.5 cm（齊平）。'),
  ('前翼子板稜線', 'v2 前輪上方的拱邊往上翹、有破面。改成兩道比引擎蓋高的翼子板稜線，引擎蓋中間凹下去（最深約 10 cm），稜線往車頭那側較短，楔形車頭照舊。'),
  ('後輪肌肉', '後輪上方往外鼓 2.5 cm（只鼓中段，下緣照樣內收），腰線從車門往後上揚到後輪。正後方看下寬上窄，重心看起來更低。'),
  ('側面斷面', 'v2 的側面在高度 42 cm 有一道內凹折線，反光到那裡會斷。改成單一凸弧，一條反光線從車頭連到車尾。'),
  ('深色側裙刀片', '側裙下緣改一片 7 cm 深色刀片＋細銀邊，前後輪拱之間一直延到車頭車尾，車身看起來更薄、更貼地。'),
  ('燈的厚度', '雙線燈放進深色燈槽，燈條凸出 4 mm（上 2.2 cm、下 1.2 cm），近看是有厚度的燈具，不是貼紙。進氣口中間加一片車身色導流片，前下擾流再往外伸。'),
  ('門後進氣口', '形狀不變，改成貼著新的凸弧側面走（v2 是平板），上緣發光線再接長一點，和腰線同方向。'),
  ('尾翼', '降低 3 cm、翼片變薄、端板往後掠，從側面看不會高過車頂；翼片下緣一條紅色細燈。'),
  ('比例', '前懸 0.90→0.83 m、後懸 0.87→0.82 m、軸距 2.78→2.83 m（輪子推到四個角）；車高 1.14→1.12 m，車頂最高點仍在駕駛頭上。'),
 ],
 'b': [
  ('大輪圈薄胎', '同甲：外徑 72 cm、約 22 吋輪圈、胎壁 7.5 cm；前胎寬 29 cm、後 32 cm，後輪距比前輪寬。'),
  ('輪拱貼緊', '同甲：拱邊改車身色小外擴，輪胎頂到拱邊 2 cm，輪胎外緣和車身齊平。'),
  ('前翼子板稜線', '同甲，但引擎蓋凹谷淺一點（最深約 7 cm），保留「彗」比較圓順的車頭。'),
  ('後輪肌肉', '後輪上方外鼓 2.5 cm，腰線往後上揚，長尾的「彗星尾巴」更有力。'),
  ('側面空力溝', 'v2 是等寬的黑色長條（像貼紙）。改成前窄後寬（4 cm → 17 cm），一路通到後輪前緣，像把風送進後輪；上緣發光線跟著往後上揚。'),
  ('深色側裙刀片', '同甲。'),
  ('燈的厚度', '同甲：雙線燈放進深色燈槽、進氣口加導流片。'),
  ('側面斷面', '同甲：改成單一凸弧，反光線連續。'),
  ('後輪半包覆', 'v2 蓋到輪心上方，大輪圈會被遮掉一半。改成只蓋上緣 19 cm，保留「彗」的招牌，又看得到大輪圈；包覆板下緣加一道細切線。'),
  ('比例', '前懸 0.90→0.84 m、後懸 1.00→0.94 m（長尾還在）、軸距 2.80→2.84 m；車高 1.16→1.14 m。'),
 ],
}
NAME = {'a': ('甲「刃」', 'ryusei_a', 'ryusei_a4', '楔形車頭＋固定尾翼'), 'b': ('乙「彗」', 'ryusei_b', 'ryusei_b4', '水滴座艙長尾＋後輪半包覆')}

def mask_outline(im, col, w=3):
    a = im.split()[3].point(lambda v: 255 if v > 40 else 0)
    e = a.filter(ImageFilter.FIND_EDGES).filter(ImageFilter.MaxFilter(w))
    o = Image.new('RGBA', im.size, col + (0,)); o.putalpha(e); return o

def num(d, x, y, n, r=21):
    d.ellipse([x - r, y - r, x + r, y + r], fill=RED, outline=(255, 255, 255), width=3)
    f = font(26); t = str(n); tw = d.textlength(t, font=f); d.text((x - tw / 2, y - 18), t, font=f, fill=(255, 255, 255))

def compare_ortho(v):
    """正交側面：v4 實體＋v2 外形藍線，同一比例、以重心對齊；加標註號碼和前懸／軸距／後懸尺寸線"""
    _, t2, t4, _ = NAME[v]; a = ld(R4, 'dim_' + t2); b = ld(R4, 'dim_' + t4); D2 = I4['dims'][t2]; D4 = I4['dims'][t4]
    zl = max(D2['bbz'][1], D4['bbz'][1]) + .38; zr = min(D2['bbz'][0], D4['bbz'][0]) - .12
    cw = int((zl - zr) * PPM); top = int(.62 * PPM)   # 上方 1.95→1.33 m 是空白，裁掉
    can = Image.new('RGBA', (cw, b.height - top + 150), (0, 0, 0, 0))
    def put(im, D, layer):
        cz = (D['bbz'][0] + D['bbz'][1]) / 2; x0 = int((zl - (cz + D['w'] / 2 / PPM)) * PPM)
        layer.alpha_composite(im.crop((0, top, im.width, im.height)), (x0, 0))
    l4 = Image.new('RGBA', can.size, (0, 0, 0, 0)); put(b, D4, l4); l2 = Image.new('RGBA', can.size, (0, 0, 0, 0)); put(a, D2, l2)
    can.alpha_composite(l4); can.alpha_composite(mask_outline(l2, OLD, 3))
    s = W / cw; out = Image.new('RGB', (W, int(can.height * s)), (250, 251, 252)); out.paste(can.resize((W, int(can.height * s)), Image.LANCZOS), (0, 0), can.resize((W, int(can.height * s)), Image.LANCZOS))
    d = ImageDraw.Draw(out)
    X = lambda z: (zl - z) * PPM * s; Y = lambda y: ((1.95 - y) * PPM - top) * s
    gy = Y(0); d.line([(0, gy), (W, gy)], fill=(170, 176, 184), width=2)
    for n, z, y in CALL[v]: num(d, X(z), Y(y), n)
    # 尺寸線：上排 v2（藍虛線）、下排 v4（黑）
    f = font(24, 'Regular')
    for row, key, col in [(0, 'v2', OLD), (1, 'v4', INK)]:
        S = SPEC[v][key]; yy = gy + 34 + row * 62; pts = [S['ZF'], S['axF'], S['axR'], S['ZR']]
        for z in pts: d.line([(X(z), yy - 12), (X(z), yy + 12)], fill=col, width=3)
        d.line([(X(pts[0]), yy), (X(pts[-1]), yy)], fill=col, width=2)
        for (z0, z1) in [(pts[0], pts[1]), (pts[1], pts[2]), (pts[2], pts[3])]:
            t = f'{z0 - z1:.2f}'; tw = d.textlength(t, font=f); xm = (X(z0) + X(z1)) / 2
            d.rectangle([xm - tw / 2 - 6, yy - 30, xm + tw / 2 + 6, yy - 4], fill=(250, 251, 252)); d.text((xm - tw / 2, yy - 31), t, font=f, fill=col)
        d.text((8, yy - 31), key, font=font(24), fill=col)
    return out

def legend():
    im = Image.new('RGB', (W, 64), (250, 251, 252)); d = ImageDraw.Draw(im)
    d.line([(PAD, 32), (PAD + 60, 32)], fill=OLD, width=4); d.text((PAD + 72, 14), 'v2 原版外形', font=font(26, 'Regular'), fill=SUB)
    x = PAD + 270; d.rectangle([x, 20, x + 40, 44], fill=(208, 84, 28)); d.text((x + 52, 14), 'v4 優化版　單位：m', font=font(26, 'Regular'), fill=SUB)
    num(d, W - 250, 32, 1, 17); d.text((W - 222, 14), '＝改動（見下）', font=font(26, 'Regular'), fill=SUB); return im

def fitbox(img, w, h, k=.94):
    """裁到車子本身（透明背景的外框），再放大塞進 w×h 的棚拍背景（車子比較大、看得清楚）"""
    from compose import studio_bg
    bb = img.split()[3].getbbox(); car = img.crop(bb); s = min(w * k / car.width, h * .8 / car.height)
    car = car.resize((int(car.width * s), int(car.height * s)), Image.LANCZOS); bg = studio_bg(w, h).convert('RGBA')
    bg.alpha_composite(car, ((w - car.width) // 2, int(h * .6 - car.height / 2))); return bg.convert('RGB')

def pair(n2, n4, h=330, tag=''):
    cw = (W - 30) // 2; im = Image.new('RGB', (W, h + 8), BG)
    for i, (p, t) in enumerate([(n2, '改前 v2'), (n4, '改後 v4')]):
        ph = label(fitbox(p, cw, h), t + tag, 26); im.paste(ph, (10 + i * (cw + 10), 0))
    return im

def side_pair(v):
    _, t2, t4, _ = NAME[v]; out = []
    for d_, t, tg in [(R2, t2, '改前 v2　側面'), (R4, t4, '改後 v4　側面')]:
        im = ld(d_, t + '_side'); im = im.crop((60, 150, im.width - 60, im.height - 110)); out.append(label(fit(im, W), tg))
    return stack(out, 8)

def notes(v):
    im = Image.new('RGB', (W, 3000), BG); d = ImageDraw.Draw(im); y = 10
    for i, (h, txt) in enumerate(NOTE[v], 1):
        num(d, PAD + 18, y + 24, i, 19); d.text((PAD + 50, y + 4), h, font=font(32), fill=INK); y += 52
        for l in wrap(d, txt, font(28, 'Regular'), W - PAD * 2 - 50):
            d.text((PAD + 50, y), l, font=font(28, 'Regular'), fill=SUB); y += 41
        y += 16
    return im.crop((0, 0, W, y))

def car(v):
    n, t2, t4, sub = NAME[v]; parts = [section(f'流星 {n}　{sub}')]
    parts += [pair(ld(R2, t2 + '_f34'), ld(R4, t4 + '_f34'), tag='　前 3/4'), pair(ld(R2, t2 + '_r34'), ld(R4, t4 + '_r34'), tag='　後 3/4'), Image.new('RGB', (W, 6), BG), side_pair(v)]
    parts += [Image.new('RGB', (W, 12), BG), section('比例對照＋改動位置（正交側面，同一比例）'), legend(), compare_ortho(v), Image.new('RGB', (W, 10), BG), notes(v)]
    return parts

def wheels():
    parts = [section('輪圈　二選一（兩台都能用）')]
    cw = (W - 30) // 2; h = int(cw * .78); im = Image.new('RGB', (W, h + 250), BG); d = ImageDraw.Draw(im)
    info = [('ryoko', 'ryusei_a4', '輪圈 A「稜光」', '從 v3「稜鏡」改：十片切面刀刃輻條不碰輪圈，外圈一道暖白發光環，輻條像浮在光環裡；看得到後面的打孔煞車碟。運動、通透。'),
            ('shingetsu', 'ryusei_b4', '輪圈 B「新月」', '從 v3「月蝕」改：平滑空力碟（外圈亮銀、內圈石墨），外圈五道新月形開孔，內緣暖白發光弧。安靜、科技感，風阻小。')]
    for i, (st, t, nm, tx) in enumerate(info):
        x = 10 + i * (cw + 10); ph = fit(ld(R4, f'wheel_{t}_{st}'), cw, h); im.paste(ph, (x, 0))
        d.text((x + 6, h + 10), nm, font=font(34), fill=INK); y = h + 60
        for l in wrap(d, tx, font(26, 'Regular'), cw - 12): d.text((x + 6, y), l, font=font(26, 'Regular'), fill=SUB); y += 38
    parts.append(im)
    # 同一台車換兩種輪圈（整台看感覺）
    for t, n in [('ryusei_a4', '甲'), ('ryusei_b4', '乙')]:
        row = Image.new('RGB', (W, 300 + 50), BG); d = ImageDraw.Draw(row)
        for i, (st, nm) in enumerate([('ryoko', '稜光'), ('shingetsu', '新月')]):
            x = 10 + i * (cw + 10); ph = fitbox(ld(R4, f'wf34_{t}_{st}'), cw, 300, .98); row.paste(ph, (x, 0)); d.text((x + 6, 306), f'{n}＋{nm}', font=font(28, 'Regular'), fill=SUB)
        parts.append(row)
    return parts

def textblock(title, items):
    parts = [section(title)]; im = Image.new('RGB', (W, 3000), BG); d = ImageDraw.Draw(im); y = 6
    for h, txt in items:
        d.text((PAD, y), '・' + h, font=font(30), fill=INK); y += 48
        for l in wrap(d, txt, font(27, 'Regular'), W - PAD * 2 - 30): d.text((PAD + 30, y), l, font=font(27, 'Regular'), fill=SUB); y += 40
        y += 12
    parts.append(im.crop((0, 0, W, y))); return parts

def header():
    im = Image.new('RGB', (W, 1000), NAVY); d = ImageDraw.Draw(im); y = 34
    d.text((PAD, y), '星光工作室 Starlight Studio｜原創設計　著作權屬星光工作室｜' + DATE, font=font(26, 'Regular'), fill=(170, 186, 206)); y += 54
    d.text((PAD, y), '流星 RYUSEI　v4 草圖', font=font(66), fill=(255, 255, 255)); y += 92
    d.text((PAD, y), '大輪圈薄胎＋設計師優化車身（確認用）', font=font(36), fill=(150, 220, 200)); y += 64
    tri = I4['tri']
    for l in wrap(d, f"以使用者選的 v2 為底，整體造型不變。左／上是改前 v2，右／下是改後 v4。這張是草圖：只有棚拍三個角度和輪圈；確認後再做雪地、夜景、車內、車色的完整渲染。三角形數：甲 {tri['ryusei_a4']['tri']:,}、乙 {tri['ryusei_b4']['tri']:,}（v2 約 14,500；遊戲現有高畫質車 14,300～16,900）。", font(29, 'Regular'), W - PAD * 2):
        d.text((PAD, y), l, font=font(29, 'Regular'), fill=(232, 236, 242)); y += 43
    return im.crop((0, 0, W, y + 26))

REVIEW = [
 ('跑車買家看比例', '大輪圈＋前後懸縮短＋後輪肌肉之後，側面「輪子在四個角、車身壓在輪子上」的感覺對了。第一版前翼子板稜線拉得太長，車頭變鈍、像一道牆 → 稜線往車頭那側縮短，楔形車頭提早往下。'),
 ('反光好不好看', '把側面改成凸弧後，甲的門後進氣口（v2 是平的大三角形）一半陷進車身裡看不到 → 改成細格面板貼著車身走。'),
 ('像不像某家車', '第一版「新月」輪圈的五個月牙開孔排起來太像生化危險標誌 → 改成外圈五道細月牙開孔。沒有 Y 字燈、六角形、圓形尾燈、四點燈；門後進氣口是很多中置跑車都有的通用做法，形狀是自己的斜四邊形。'),
 ('放得進遊戲', '比 v2 多約 1,600～2,200 個三角形，和遊戲現有高畫質車同級；輪圈發光只在高畫質才有。物理照原本（只改畫面上的輪距）。'),
]
DECIDE = [
 ('選甲或乙', '建議甲「刃」：大輪圈的效果在甲最明顯（四個輪子全露出來），楔形車頭配引擎蓋凹谷最有「概念車」的張力。乙「彗」比較優雅，但後輪包覆還是會遮掉一點輪圈。'),
 ('輪圈', '建議甲配「稜光」（看得到煞車碟，運動感強）、乙配「新月」（和水滴造型一樣安靜）。也可以兩台都用同一種。'),
 ('引擎蓋凹谷', '新的前翼子板稜線讓車頭比較像賽車原型車。如果你比較喜歡 v2 平平的引擎蓋，可以把凹谷調淺（稜線一樣保留）。'),
 ('乙的後輪包覆', '保留只蓋上緣（現在這版），或完全拿掉讓大輪圈全露。'),
]

if __name__ == '__main__':
    parts = [header()]
    for v in ['a', 'b']: parts += car(v)
    parts += wheels()
    parts += textblock('換個角度自我審查（已修正）', REVIEW)
    parts += textblock('需要你決定', DECIDE)
    parts += [Image.new('RGB', (W, 20), BG), footer()]
    out = stack(parts); fn = os.path.join(OUT, '流星v4_草圖總覽.png'); out.save(fn, optimize=True); print(fn, out.size)
