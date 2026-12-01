# [1.3-CARS] v3 電影感流星：總覽（兩版並排、夜景大圖、輪圈特寫比較、大小對照）＋每版詳細頁
# 用法：python3 tools/cars13/compose_v3.py [輸出資料夾]（預設 /home/claude/out13/cars/v3）；讀 tools/work/cars13/raw3/
import os, sys, json
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import compose as C
C.RAW = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'work', 'cars13', 'raw3')
C.INFO = json.load(open(os.path.join(C.RAW, 'info.json')))
OUT = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/out13/cars/v3'
os.makedirs(OUT, exist_ok=True)
W, font, BG, INK, SUB, NAVY = C.W, C.font, C.BG, C.INK, C.SUB, C.NAVY
C.COLN.update({'r_space': ('深空黑', '#0d111a')})
C.PAL['ryusei'] = ['r_liquid', 'r_volt', 'r_lava', 'r_space']
WHEELS = [('halo', '環形輪「光環」', '無輪轂造型：中間是深色空洞，邊緣一圈發光環'),
          ('aerodisc', '空力碟「月蝕」', '全包覆的平滑碟片，五道彎曲的發光細縫'),
          ('prism', '多層葉片「稜鏡」', '三層半透明葉片交錯，中心一圈發光')]
C.META.update({
 'ryusei_c': dict(model='流星 RYUSEI', jp='りゅうせい', var='「星環」', kind='電影感概念超跑（以乙「彗」為底）',
   feat=['更低更長的水滴車身，座艙是一整片無縫的黑色玻璃泡（沒有柱子、沒有雨刷）。', '一條細燈線從車頭繞過側面、經過前後輪的半包覆裙板接到車尾，形成一圈光帶；車底發光，投出底盤光。', '車尾一片浮在車身後面的發光翼片；預設環形輪「光環」。'],
   wb=2.98, gc='10', seats='2 人', drive='電動四驅'),
 'ryusei_d': dict(model='流星 RYUSEI', jp='りゅうせい', var='「流光」', kind='電影感概念超跑（更低更長）',
   feat=['車高只有 1.04 m、長 5.05 m，座艙泡更長更低，整台像一道流線。', '一條極細的光帶繞車一圈；車尾中間做成深色鏤空，兩側各一片往後伸出的分離發光翼片。', '後輪半包覆、前輪外露；預設空力碟「月蝕」。'],
   wb=3.07, gc='9', seats='2 人', drive='電動四驅'),
})

def tile(name, w, h, cap=None):
    im = C.fit(C.load(name), w, h, bg=Image.new('RGB', (w, h), (8, 10, 14)) if name.startswith('wheel') or 'hero' in name else None)
    return C.label(im, cap) if cap else im

def dark_section(title):
    im = Image.new('RGB', (W, 78), (10, 13, 19)); d = ImageDraw.Draw(im)
    d.rectangle([40, 26, 48, 60], fill=(127, 233, 255)); d.text((62, 16), title, font=font(36), fill=(240, 244, 250)); return im

def overview(fn):
    pad = 44; parts = []
    im = Image.new('RGB', (W, 400), NAVY); d = ImageDraw.Draw(im); y = 34
    d.text((pad, y), '星光工作室 Starlight Studio｜' + C.DATE, font=font(26, 'Regular'), fill=(170, 186, 206)); y += 52
    d.text((pad, y), '流星 RYUSEI　電影感版本', font=font(60), fill=(255, 255, 255)); y += 92
    for l in C.wrap(d, '以乙「彗」為底，做成像科幻電影裡的未來車：更低更長、無縫黑色玻璃泡座艙、一圈光帶、底盤光、發光翼片。兩個版本請選一個，輪圈三種也請選一種（可以和任一版本搭配）。', font(30, 'Regular'), W - pad * 2):
        d.text((pad, y), l, font=font(30, 'Regular'), fill=(232, 236, 242)); y += 44
    parts.append(im.crop((0, 0, W, y + 26)))
    parts.append(C.section('兩個版本'))
    cw = (W - 30) // 2; row = Image.new('RGB', (W, int(cw * .62) + 110), BG); d = ImageDraw.Draw(row)
    for i, t in enumerate(['ryusei_c', 'ryusei_d']):
        ph = C.fit(C.load(t + '_f34'), cw, int(cw * .62)); x = 10 + i * (cw + 10); row.paste(ph, (x, 0)); D = C.INFO['dims'][t]
        d.text((x + 6, ph.height + 8), C.META[t]['var'], font=font(34), fill=INK)
        d.text((x + 6, ph.height + 56), f"{D['len']*1000:,.0f}×{D['wid']*1000:,.0f}×{D['h']*1000:,.0f} mm", font=font(26, 'Regular'), fill=SUB)
    parts.append(row)
    parts.append(dark_section('夜景（遊戲裡雪後的札幌市區）'))
    for t in ['ryusei_c', 'ryusei_d']:
        parts.append(C.label(C.fit(C.load(t + '_nightlow'), W), C.META[t]['var']))
        parts.append(Image.new('RGB', (W, 8), (10, 13, 19)))
    parts.append(dark_section('暗棚：底盤光、光帶、發光輪圈'))
    row = Image.new('RGB', (W, int(cw * .5625) + 8), (10, 13, 19))
    for i, t in enumerate(['ryusei_c', 'ryusei_d']): row.paste(C.fit(C.load(t + '_hero'), cw, int(cw * .5625)), (10 + i * (cw + 10), 0))
    parts.append(row)
    parts.append(dark_section('輪圈三選一（同一台車、同一個角度）'))
    tw = (W - 40) // 3; th = int(tw * .78); row = Image.new('RGB', (W, th + 150), (10, 13, 19)); d = ImageDraw.Draw(row)
    for i, (k, n, desc) in enumerate(WHEELS):
        x = 10 + i * (tw + 10); row.paste(C.fit(C.load('wheel_' + k), tw, th, bg=Image.new('RGB', (tw, th), (8, 10, 14))), (x, 0))
        d.text((x + 4, th + 10), n, font=font(28), fill=(240, 244, 250))
        for j, l in enumerate(C.wrap(d, desc, font(24, 'Regular'), tw - 8)[:3]): d.text((x + 4, th + 52 + j * 32), l, font=font(24, 'Regular'), fill=(170, 186, 206))
    parts.append(row)
    parts.append(C.section('大小對照（同一比例的側面；灰色是遊戲現有車款）'))
    PPM = 150; X0 = 290; scale = (W - X0 - 20) / (5.15 * PPM)
    for t, n, old in [('prius', '現有：油電轎車', 1), ('ryusei_b', 'v2 乙「彗」', 1), ('ryusei_c', '「星環」', 0), ('ryusei_d', '「流光」', 0)]:
        im = C.load('dim_' + t)
        if im is None: continue
        im = im.resize((int(im.width * scale), int(im.height * scale)), Image.LANCZOS); im = im.crop((0, int(im.height * .2), im.width, im.height))
        if old:
            g = im.convert('LA').convert('RGBA'); g.putalpha(im.split()[3].point(lambda v: int(v * .75))); im = g
        r = Image.new('RGB', (W, im.height + 6), BG); r.paste(im, (X0, 3), im); d = ImageDraw.Draw(r); D = C.INFO['dims'][t]
        d.text((28, im.height // 2 - 26), n, font=font(28, 'Regular' if old else 'Bold'), fill=SUB if old else INK)
        d.text((28, im.height // 2 + 14), f"長 {D['len']:.2f}　高 {D['h']:.2f} m", font=font(24, 'Regular'), fill=SUB)
        d.line([(X0, im.height + 2), (W - 20, im.height + 2)], fill=(200, 204, 210), width=2); parts.append(r)
    parts += [Image.new('RGB', (W, 20), BG), C.footer()]
    out = C.stack(parts); out.save(os.path.join(OUT, fn), optimize=True); print(fn, out.size)

def detail(t, fn):
    parts = [C.header(t)]
    parts += [C.section('外觀（概念車展示，不掛車牌）'), C.label(C.fit(C.load(t + '_f34'), W), '前 3/4'), C.label(C.fit(C.load(t + '_side'), W), '側面'), C.label(C.fit(C.load(t + '_r34'), W), '後 3/4')]
    parts += [dark_section('暗棚'), C.label(tile(t + '_hero', W, int(W * .5625)), '前'), Image.new('RGB', (W, 8), (10, 13, 19)), C.label(tile(t + '_hero_r', W, int(W * .5625)), '後')]
    parts += [C.section('車內　駕駛座視角（右駕）'), C.label(C.fit(C.load(t + '_ck'), W), '車內')]
    parts += [C.section('情境　放進遊戲的關卡裡'), C.label(C.fit(C.load(t + '_nightr'), W), '夜晚城市（雪後的札幌市區）'), Image.new('RGB', (W, 10), BG),
              C.label(C.fit(C.load(t + '_nightside'), W), '夜晚・側面（光帶與底盤光）'), Image.new('RGB', (W, 10), BG), C.label(C.fit(C.load(t + '_snowr'), W), '雪地（北海道美瑛的國道）')]
    parts += [C.section('車色')]
    cw = (W - 30) // 2; grid = Image.new('RGB', (W, (int(cw * .62) + 64) * 2 + 10), BG); d = ImageDraw.Draw(grid)
    for i, k in enumerate(C.PAL['ryusei']):
        im = C.fit(C.load(f'{t}_col_{k}'), cw, int(cw * .62)); x = 10 + (i % 2) * (cw + 10); y = (i // 2) * (im.height + 64)
        grid.paste(im, (x, y)); n, css = C.COLN[k]
        d.ellipse([x + 6, y + im.height + 14, x + 42, y + im.height + 50], fill=css, outline=(120, 120, 120)); d.text((x + 54, y + im.height + 10), n, font=font(32), fill=INK)
    parts += [grid, Image.new('RGB', (W, 20), BG), C.footer()]
    out = C.stack(parts); out.save(os.path.join(OUT, fn), optimize=True); print(fn, out.size)

if __name__ == '__main__':
    overview('00_流星電影感總覽.png')
    detail('ryusei_c', '01_流星_星環.png')
    detail('ryusei_d', '02_流星_流光.png')
