# [1.3-CARS] 造型圖總覽（手機直式）：每個造型一張＋兩款並排一張
# 用法：python3 tools/cars13/compose.py [輸出資料夾]（預設 /home/claude/out13/cars）
# 讀 tools/work/cars13/raw/（render.js studio＋scenes 的輸出）
import os, sys, json
from PIL import Image, ImageDraw, ImageFont, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__))
RAW = os.path.join(HERE, '..', 'work', 'cars13', 'raw')
OUT = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/out13/cars'
os.makedirs(OUT, exist_ok=True)
FD = os.environ.get('CJK_FONT_DIR', '/usr/share/fonts/opentype/noto')
def font(sz, w='Bold'): return ImageFont.truetype(os.path.join(FD, f'NotoSansCJK-{w}.ttc'), sz, index=3)
INFO = json.load(open(os.path.join(RAW, 'info.json')))
DATE = '2026-12-01'
SNOW = os.environ.get('SNOW', '_snowr'); NIGHT = os.environ.get('NIGHT', '_nightr')   # 情境用哪一張（render.js 的場景名）
W = 1080
BG = (243, 244, 246); INK = (24, 28, 34); SUB = (92, 100, 112); NAVY = (20, 30, 46); ACC = (96, 170, 150)

COLN = {'m_snow': ('雪見白', '#eeede7'), 'm_leaf': ('若草綠', '#8db39a'), 'm_sakura': ('薄櫻', '#d8b4ae'), 'm_mist': ('霧藍灰', '#7b8e9f'),
        'm_peak': ('白峰白', '#e6e9ea'), 'm_glacier': ('冰河藍', '#5d7e95'), 'm_forest': ('深林綠', '#2e483d'), 'm_copper': ('夕燒銅', '#8b4c33')}
PAL = {'hotaru': ['m_snow', 'm_leaf', 'm_sakura', 'm_mist'], 'shira': ['m_peak', 'm_glacier', 'm_forest', 'm_copper']}
META = {
 'hotaru_a': dict(model='螢 HOTARU', jp='ほたる', var='甲「方圓」', kind='未來輕型電動車（黃牌輕自動車規格）',
   feat=['短車頭、高車頂，車頂和柱子是一整片黑色玻璃，看起來像浮在車身上的膠囊座艙；窗線往前斜，視野大。', '一條全寬細燈線＋兩端短燈線（雙線燈），隱藏式門把、平滑碟形輪框。窄巷好鑽，雪國小路也好停。'],
   wb=2.51, gc=14, seats='4 人', drive='前驅／電動四驅'),
 'hotaru_b': dict(model='螢 HOTARU', jp='ほたる', var='乙「水滴」', kind='未來小型電動車（白牌小型車規格）',
   feat=['一筆畫的蛋形車身，擋風玻璃又斜又長，車頂往後滑到斜斜的後窗；比甲大一號，可坐 5 人。', '左右分開的雙線燈，隱藏式門把、平滑碟形輪框；車身色車頂，看起來比較柔和。'],
   wb=2.70, gc=15, seats='5 人', drive='前驅／電動四驅'),
 'shira_a': dict(model='白峰 SHIRAMINE', jp='しらみね', var='甲「稜線」', kind='未來電動跨界休旅（雪地四驅）',
   feat=['方正高車身、座艙往前移的短車頭、平車頂加貼平車頂架；離地 21 cm、厚實黑色護弧，深雪和碎冰路不怕。', '全寬細燈線＋兩端短燈線，下方銀色護板，隱藏式門把、刀片輻條輪框。'],
   wb=2.70, gc=21, seats='5 人', drive='電動四驅'),
 'shira_b': dict(model='白峰 SHIRAMINE', jp='しらみね', var='乙「流線」', kind='未來電動跨界休旅（斜背四驅）',
   feat=['低一點、長一點的斜背車身，車頂從前座一路滑到車尾鴨尾；風阻小、高速穩，後座頭部空間比甲小。', '左右分開的雙線燈，離地 19 cm、隱藏式門把、刀片輻條輪框。'],
   wb=2.80, gc=19, seats='5 人', drive='電動四驅'),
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
    chips = [f"長 {D['len']*1000:,.0f}", f"寬 {D['wid']*1000:,.0f}", f"高 {D['h']*1000:,.0f} mm", f"軸距 {m['wb']*1000:,.0f}", f"離地 {m['gc']} cm", m['seats'], m['drive']]
    x = pad
    for c in chips:
        f = font(30); tw = d.textlength(c, font=f)
        if x + tw + 36 > W - pad: x = pad; y += 62
        d.rounded_rectangle([x, y, x + tw + 30, y + 50], 25, fill=(40, 56, 80)); d.text((x + 15, y + 6), c, font=f, fill=(255, 255, 255)); x += tw + 44
    y += 76
    ref = ('kei', '現有輕自動車') if t.startswith('hotaru') else ('forester', '現有常時四驅休旅')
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
    parts += [section('外觀　前 3/4'), label(fit(load(t + '_f34'), W), '前 3/4')]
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
    d.text((pad, y), '未來自創車款　兩款並排', font=font(60), fill=(255, 255, 255)); y += 92
    for l in wrap(d, '兩款各兩個造型變化，請選一個（或混搭，例如「甲的燈＋乙的車身」）。全部是原創造型，沒有標誌、沒有水箱罩，對外只掛星光工作室。', font(30, 'Regular'), W - pad * 2):
        d.text((pad, y), l, font=font(30, 'Regular'), fill=(232, 236, 242)); y += 44
    parts.append(im.crop((0, 0, W, y + 26)))
    for fam, title, sub in [('hotaru', '螢 HOTARU', '未來小型電動車：日本都市、窄巷、雪國'), ('shira', '白峰 SHIRAMINE', '未來電動跨界休旅：雪地四驅、高離地')]:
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
            t = f'{fam}_{v}'; ph = fit(load(t + (SNOW if fam == 'shira' else NIGHT)), cw, int(cw * .62)); x = 10 + i * (cw + 10); sc.paste(ph, (x, 0))
            d.text((x + 6, ph.height + 6), ('雪地' if fam == 'shira' else '夜晚城市') + '　' + META[t]['var'], font=font(28, 'Regular'), fill=SUB)
        parts.append(sc)
    # 尺寸對照（正交側面、同一比例）：新車＋遊戲現有車款（灰色）
    parts.append(section('大小對照（同一比例的側面；灰色是遊戲現有車款）'))
    order = [('kei', '現有：輕自動車', 1), ('hotaru_a', '螢 甲', 0), ('hotaru_b', '螢 乙', 0), ('yaris', '現有：小型休旅', 1), ('shira_a', '白峰 甲', 0), ('shira_b', '白峰 乙', 0), ('forester', '現有：常時四驅休旅', 1)]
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
    for i, t in enumerate(['hotaru_a', 'hotaru_b', 'shira_a', 'shira_b']):
        variant_page(t, f"0{i+1}_{META[t]['model'].split()[0]}_{META[t]['var'][0]}.png")
