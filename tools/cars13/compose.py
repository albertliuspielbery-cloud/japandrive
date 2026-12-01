# [1.3-CARS] 造型圖總覽（手機直式）：每個造型一張＋兩款並排一張
# 用法：python3 tools/cars13/compose.py [輸出資料夾]（預設 /home/claude/out13/cars）
# 讀 tools/work/cars13/raw/（render.js studio＋scenes 的輸出）
import os, sys, json
from PIL import Image, ImageDraw, ImageFont, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__))
RAW = os.path.join(HERE, '..', 'work', 'cars13', 'raw2')   # v2 概念車
OUT = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/out13/cars/v2'
os.makedirs(OUT, exist_ok=True)
FD = os.environ.get('CJK_FONT_DIR', '/usr/share/fonts/opentype/noto')
def font(sz, w='Bold'): return ImageFont.truetype(os.path.join(FD, f'NotoSansCJK-{w}.ttc'), sz, index=3)
INFO = json.load(open(os.path.join(RAW, 'info.json')))
DATE = '2026-12-01'
SNOW = os.environ.get('SNOW', '_snowr'); NIGHT = os.environ.get('NIGHT', '_nightr')   # 情境用哪一張（render.js 的場景名）
W = 1080
BG = (243, 244, 246); INK = (24, 28, 34); SUB = (92, 100, 112); NAVY = (20, 30, 46); ACC = (96, 170, 150)

COLN = {'r_lava': ('熔岩橙', '#d0541c'), 'r_volt': ('電光藍', '#1d55c8'), 'r_liquid': ('流星銀', '#bfc5cc'), 'r_white': ('星塵白', '#f1f1f3'),
        'h_polar': ('極地青', '#2c8d88'), 'h_snow': ('雪原白', '#eef1f3'), 'h_violet': ('星夜紫', '#45367a'), 'h_amber': ('琥珀金', '#c4922e')}
PAL = {'ryusei': ['r_lava', 'r_volt', 'r_liquid', 'r_white'], 'hokushin': ['h_polar', 'h_snow', 'h_violet', 'h_amber']}
META = {
 'ryusei_a': dict(model='流星 RYUSEI', jp='りゅうせい', var='甲「刃」', kind='未來電動超跑（概念車）',
   feat=['刀鋒般的楔形車頭、座艙往前推，車頂到車尾是一整片深色玻璃罩；車身又低又寬，看起來就很快。', '兩條燈線橫貫車頭車尾、門後大進氣導流＋發光線、擴散器鰭片、固定式大尾翼、渦輪葉片輪框。'],
   wb=2.78, gc='10', seats='2 人', drive='電動四驅'),
 'ryusei_b': dict(model='流星 RYUSEI', jp='りゅうせい', var='乙「彗」', kind='未來電動超跑（概念車）',
   feat=['像彗星的水滴座艙，車尾拉長收窄；後輪上半部包起來，側面一道空力溝加一條發光線。', '兩條全寬燈線、擴散器鰭片、可升降尾翼（圖中是升起狀態），碟形輪框。'],
   wb=2.80, gc='10', seats='2 人', drive='電動四驅'),
 'hokushin_a': dict(model='北辰 HOKUSHIN', jp='ほくしん', var='甲「浮」', kind='概念跨界車（雪地四驅）',
   feat=['整片深色玻璃的膠囊座艙蓋在車身上，車身下緣往內收，加一條發光「懸浮線」，看起來像浮在深色底盤上。', '黑色面罩車頭裡兩條燈線、前輪發光輪拱、後輪半包覆；可變離地高度，雪地升高、市區降低。'],
   wb=3.00, gc='18–30', seats='4 人', drive='電動四驅'),
 'hokushin_b': dict(model='北辰 HOKUSHIN', jp='ほくしん', var='乙「殼」', kind='雪原探查概念車（雪地四驅）',
   feat=['大玻璃泡座艙坐在窄車身上，四個大輪子露在車身外，各有一片獨立的弧形擋泥板，前緣發光。', '離地最高 36 cm，深雪也過得去；兩條全寬燈線、車身側面懸浮線、刀片輻條輪框。'],
   wb=2.90, gc='24–36', seats='4 人', drive='電動四驅'),
}

def load(name):
    p = os.path.join(RAW, name + '.png')
    return Image.open(p).convert('RGBA') if os.path.exists(p) else None

def studio_bg(w, h, top=(250, 251, 252), bot=(214, 219, 225)):
    im = Image.new('RGB', (w, h), top); d = ImageDraw.Draw(im)
    for y in range(h):
        t = y / max(1, h - 1); t = t * t
        d.line([(0, y), (w, y)], fill=tuple(int(top[i] + (bot[i] - top[i]) * t) for i in range(3)))
    return im

def fit(img, w, h=None, bg=None):
    """縮放成寬 w（高 h 可選，置中裁切）；透明圖放在棚拍背景上"""
    if img is None:
        im = Image.new('RGB', (w, h or int(w * .62)), (200, 200, 200)); ImageDraw.Draw(im).text((20, 20), '（缺圖）', font=font(30), fill=INK); return im
    s = w / img.width; im = img.resize((w, int(img.height * s)), Image.LANCZOS)
    if h and im.height > h:
        o = (im.height - h) // 2; im = im.crop((0, o, w, o + h))
    if im.mode == 'RGBA':
        b = bg or studio_bg(im.width, im.height); b = b.convert('RGBA'); b.alpha_composite(im); im = b.convert('RGB')
    return im

def label(im, txt, size=30, pos='tl'):
    d = ImageDraw.Draw(im); f = font(size); bb = d.textbbox((0, 0), txt, font=f); tw, th = bb[2] - bb[0], bb[3] - bb[1]
    x = 18 if pos == 'tl' else im.width - tw - 34; y = 16
    d.rounded_rectangle([x - 4, y - 2, x + tw + 22, y + th + 22], 12, fill=(20, 26, 36, 210) if im.mode == 'RGBA' else (20, 26, 36))
    d.text((x + 9, y + 3 - bb[1] + 4), txt, font=f, fill=(255, 255, 255))
    return im

def wrap(d, txt, f, maxw):
    out, line = [], ''
    for ch in txt:
        if d.textlength(line + ch, font=f) > maxw and line and ch not in '，。、；：）」』':
            out.append(line); line = ch
        else: line += ch
    if line: out.append(line)
    return out

def header(t, pad=44):
    m = META[t]; D = INFO['dims'][t]; tri = INFO['tri'][t]['tri']
    im = Image.new('RGB', (W, 2000), NAVY); d = ImageDraw.Draw(im); y = 34
    d.text((pad, y), '星光工作室 Starlight Studio｜未來自創車款 造型提案｜' + DATE, font=font(26, 'Regular'), fill=(170, 186, 206)); y += 56
    d.text((pad, y), m['model'], font=font(76), fill=(255, 255, 255)); x2 = pad + d.textlength(m['model'], font=font(76)) + 22
    d.text((x2, y + 30), m['jp'], font=font(34, 'Regular'), fill=(170, 186, 206)); y += 100
    d.text((pad, y), m['var'] + '　' + m['kind'], font=font(36), fill=(150, 220, 200)); y += 66
    for line in m['feat']:
        for l in wrap(d, line, font(32, 'Regular'), W - pad * 2):
            d.text((pad, y), l, font=font(32, 'Regular'), fill=(232, 236, 242)); y += 46
        y += 6
    y += 10
    chips = [f"長 {D['len']*1000:,.0f}", f"寬 {D['wid']*1000:,.0f}", f"高 {D['h']*1000:,.0f} mm", f"軸距 {m['wb']*1000:,.0f}", f"離地 {m['gc']} cm", m['seats'], m['drive']]   # 寬：含外露車輪
    x = pad
    for c in chips:
        f = font(30); tw = d.textlength(c, font=f)
        if x + tw + 36 > W - pad: x = pad; y += 62
        d.rounded_rectangle([x, y, x + tw + 30, y + 50], 25, fill=(40, 56, 80)); d.text((x + 15, y + 6), c, font=f, fill=(255, 255, 255)); x += tw + 44
    y += 76
    ref = ('prius', '現有油電轎車') if t.startswith('ryusei') else ('forester', '現有常時四驅休旅')
    d.text((pad, y), 'three.js 程式建模（和遊戲車款同一套做法，可直接放進遊戲）', font=font(26, 'Regular'), fill=(170, 186, 206)); y += 40
    d.text((pad, y), f"高畫質玩家車 {tri:,} 個三角形（{ref[1]} {INFO['tri'][ref[0]]['tri']:,}）", font=font(26, 'Regular'), fill=(170, 186, 206)); y += 58
    return im.crop((0, 0, W, y))

def section(title):
    im = Image.new('RGB', (W, 78), BG); d = ImageDraw.Draw(im)
    d.rectangle([40, 26, 48, 60], fill=ACC); d.text((62, 16), title, font=font(36), fill=INK); return im

def footer():
    im = Image.new('RGB', (W, 120), NAVY); d = ImageDraw.Draw(im)
    d.text((44, 24), '© 2026 星光工作室 Starlight Studio　原創設計，著作權屬星光工作室', font=font(26, 'Regular'), fill=(200, 210, 222))
    d.text((44, 66), '造型圖，非實車；不代表任何現有品牌或車款。' + DATE, font=font(24, 'Regular'), fill=(150, 164, 182))
    return im

def stack(parts, gap=0):
    h = sum(p.height for p in parts) + gap * (len(parts) - 1); im = Image.new('RGB', (W, h), BG); y = 0
    for p in parts: im.paste(p, ((W - p.width) // 2, y)); y += p.height + gap
    return im

def variant_page(t, fn):
    fam = t.split('_')[0]; parts = [header(t)]
    parts += [section('外觀　前 3/4（概念車展示，不掛車牌）'), label(fit(load(t + '_f34'), W), '前 3/4')]
    parts += [label(fit(load(t + '_side'), W), '側面'), label(fit(load(t + '_r34'), W), '後 3/4')]
    parts += [section('車內　駕駛座視角（右駕）'), label(fit(load(t + '_ck'), W), '車內')]
    parts += [section('情境　放進遊戲的關卡裡'), label(fit(load(t + SNOW), W), '雪地（北海道美瑛的國道）'), Image.new('RGB', (W, 10), BG), label(fit(load(t + NIGHT), W), '夜晚城市（雪後的札幌市區）')]
    parts += [section('車色')]
    cw = (W - 30) // 2; grid = Image.new('RGB', (W, (int(cw * .62) + 64) * 2 + 10), BG); d = ImageDraw.Draw(grid)
    for i, k in enumerate(PAL[fam]):
        im = fit(load(f'{t}_col_{k}'), cw, int(cw * .62)); x = 10 + (i % 2) * (cw + 10); y = (i // 2) * (im.height + 64)
        grid.paste(im, (x, y)); n, css = COLN[k]
        d.ellipse([x + 6, y + im.height + 14, x + 42, y + im.height + 50], fill=css, outline=(120, 120, 120))
        d.text((x + 54, y + im.height + 10), n, font=font(32), fill=INK)
    parts += [grid, Image.new('RGB', (W, 20), BG), footer()]
    out = stack(parts); out.save(os.path.join(OUT, fn), optimize=True); print(fn, out.size)

def overview(fn):
    pad = 44; parts = []
    im = Image.new('RGB', (W, 400), NAVY); d = ImageDraw.Draw(im); y = 34
    d.text((pad, y), '星光工作室 Starlight Studio｜' + DATE, font=font(26, 'Regular'), fill=(170, 186, 206)); y += 52
    d.text((pad, y), '未來概念車　兩款並排', font=font(60), fill=(255, 255, 255)); y += 92
    for l in wrap(d, '車展概念車等級，兩款各兩個造型變化，請選一個（或混搭）。全部是原創造型，沒有標誌、沒有水箱罩，對外只掛星光工作室。棚拍不掛車牌，遊戲情境照常有車牌。', font(30, 'Regular'), W - pad * 2):
        d.text((pad, y), l, font=font(30, 'Regular'), fill=(232, 236, 242)); y += 44
    parts.append(im.crop((0, 0, W, y + 26)))
    for fam, title, sub in [('ryusei', '流星 RYUSEI', '未來電動超跑'), ('hokushin', '北辰 HOKUSHIN', '概念跨界車：雪地也能開')]:
        parts.append(section(f'{title}　{sub}'))
        cw = (W - 30) // 2; row = Image.new('RGB', (W, int(cw * .66) + 150), BG); d = ImageDraw.Draw(row)
        for i, v in enumerate(['a', 'b']):
            t = f'{fam}_{v}'; m = META[t]; D = INFO['dims'][t]
            ph = fit(load(t + '_f34'), cw, int(cw * .66)); x = 10 + i * (cw + 10); row.paste(ph, (x, 0))
            d.text((x + 6, ph.height + 8), m['var'], font=font(34), fill=INK)
            d.text((x + 6, ph.height + 56), f"{D['len']*1000:,.0f}×{D['wid']*1000:,.0f}×{D['h']*1000:,.0f} mm", font=font(26, 'Regular'), fill=SUB)
            d.text((x + 6, ph.height + 92), m['kind'].split('（')[1].rstrip('）') if '（' in m['kind'] else '', font=font(26, 'Regular'), fill=SUB)
        parts.append(row)
        sc = Image.new('RGB', (W, int(cw * .62) + 56), BG); d = ImageDraw.Draw(sc)
        for i, v in enumerate(['a', 'b']):
            t = f'{fam}_{v}'; ph = fit(load(t + (SNOW if fam == 'hokushin' else NIGHT)), cw, int(cw * .62)); x = 10 + i * (cw + 10); sc.paste(ph, (x, 0))
            d.text((x + 6, ph.height + 6), ('雪地' if fam == 'hokushin' else '夜晚城市') + '　' + META[t]['var'], font=font(28, 'Regular'), fill=SUB)
        parts.append(sc)
    # 尺寸對照（正交側面、同一比例）：新車＋遊戲現有車款（灰色）
    parts.append(section('大小對照（同一比例的側面；灰色是遊戲現有車款）'))
    order = [('prius', '現有：油電轎車', 1), ('ryusei_a', '流星 甲', 0), ('ryusei_b', '流星 乙', 0), ('yaris', '現有：小型休旅', 1), ('hokushin_a', '北辰 甲', 0), ('hokushin_b', '北辰 乙', 0), ('forester', '現有：常時四驅休旅', 1)]
    PPM = 150; X0 = 290; scale = (W - X0 - 20) / (4.75 * PPM)
    rows = []
    for t, n, old in order:
        im = load('dim_' + t)
        if im is None: continue
        im = im.resize((int(im.width * scale), int(im.height * scale)), Image.LANCZOS)
        if old:
            g = im.convert('LA').convert('RGBA'); a = im.split()[3]; g.putalpha(a.point(lambda v: int(v * .75))); im = g
        im = im.crop((0, int(im.height * .05), im.width, im.height))   # 上面留白裁掉（最高的車 1.79 m）
        r = Image.new('RGB', (W, im.height + 6), BG); r.paste(im, (X0, 3), im)   # 車頭對齊同一條線，看得出長短
        d = ImageDraw.Draw(r); D = INFO['dims'][t]
        d.text((28, im.height // 2 - 26), n, font=font(28, 'Regular' if old else 'Bold'), fill=SUB if old else INK)
        d.text((28, im.height // 2 + 14), f"長 {D['len']:.2f}　高 {D['h']:.2f} m", font=font(24, 'Regular'), fill=SUB)
        d.line([(X0, im.height + 2), (W - 20, im.height + 2)], fill=(200, 204, 210), width=2)
        rows.append(r)
    parts += rows
    parts += [Image.new('RGB', (W, 20), BG), footer()]
    out = stack(parts); out.save(os.path.join(OUT, fn), optimize=True); print(fn, out.size)

if __name__ == '__main__':
    overview('00_兩款並排總覽.png')
    for i, t in enumerate(['ryusei_a', 'ryusei_b', 'hokushin_a', 'hokushin_b']):
        variant_page(t, f"0{i+1}_{META[t]['model'].split()[0]}_{META[t]['var'][0]}.png")
