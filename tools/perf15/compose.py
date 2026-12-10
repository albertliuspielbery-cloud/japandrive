# [1.5-PERF] 改前／改後同鏡頭對照圖（直式 1080×1920 以內、繁中）→ /home/claude/out15/perf/
# 讀 tools/work/perf15/shots/before_*、after_*（shots.js 產生）；像素差直接算
import json, os
from PIL import Image, ImageDraw, ImageFont
import numpy as np
SH = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'work', 'perf15', 'shots')
OUT = os.environ.get('OUT15', '/home/claude/out15/perf'); os.makedirs(OUT, exist_ok=True)
FD = os.environ.get('CJK_FONT_DIR', '/usr/share/fonts/opentype/noto')
F = lambda sz, w='Bold': ImageFont.truetype(os.path.join(FD, f'NotoSansCJK-{w}.ttc'), sz, index=0)
def pxdiff(a, b):
    A = np.asarray(Image.open(a).convert('RGB')).astype(int); B = np.asarray(Image.open(b).convert('RGB')).astype(int)
    d = np.abs(A - B).max(axis=2); return int((d > 24).sum()), int(d.max())
def card(fn, title, sub, name, lines):
    W, H = 1080, 1860; im = Image.new('RGB', (W, H), (16, 22, 30)); g = ImageDraw.Draw(im)
    g.text((40, 34), title, font=F(52), fill=(255, 255, 255)); g.text((40, 112), sub, font=F(30, 'Regular'), fill=(190, 205, 220))
    b, a = os.path.join(SH, 'before_' + name + '.png'), os.path.join(SH, 'after_' + name + '.png')
    jb, ja = json.load(open(b[:-4] + '.json')), json.load(open(a[:-4] + '.json'))
    sw, shh = 500, 1084; y0 = 190
    for k, (p, lab, j) in enumerate([(b, '改前', jb), (a, '改後', ja)]):
        x = 26 + k * (sw + 28); s = Image.open(p).convert('RGB').resize((sw, shh), Image.LANCZOS); im.paste(s, (x, y0 + 64))
        g.rounded_rectangle((x, y0, x + sw, y0 + 56), 12, fill=(70, 90, 110) if k == 0 else (30, 130, 90))
        g.text((x + 18, y0 + 6), f'{lab}　draw call {j["calls"]}', font=F(34), fill=(255, 255, 255))
    n24, mx = pxdiff(b, a); y = y0 + 64 + shh + 30
    for t in lines + [f'兩張截圖逐像素比：差超過 24（滿分 255）的像素 {n24} 個（{n24 / (430 * 932) * 100:.3f}%）。']:
        g.text((40, y), t, font=F(32, 'Regular'), fill=(230, 236, 242)); y += 52
    im.save(os.path.join(OUT, fn), optimize=True); print(fn, n24, mx)
card('perf_01_熄燈光暈不畫.png', '改前／改後：熄著的車燈光暈不畫', '富士關 s2000・高畫質・車外（同一個位置、同一個鏡頭）', 'on_fuji_2000_out',
     ['煞車燈／方向燈／倒車燈的光暈熄著時透明度是 0，',
      '畫了也看不見，現在不送 draw call（每幀少 6～9 個）。',
      '測試 tperf15：把省掉的那幾個疊畫回去，像素 0 差異。'])
card('perf_02_路口白線合併.png', '改前／改後：路口白線併成一個網格', '市區（一般駕駛）s225・高畫質・車外（同一個位置、同一個鏡頭）', 'on_city_225_out',
     ['斑馬線、停止線原本一條一個網格（這個路口 30 幾個 draw call），',
      '同材質、平放路面、不會動的，每 120 m 見方併成一個。',
      '147→126 裡標線省 15、熄燈光暈省 6。',
      '測試 tperf15：只畫標線比對，最多 1 個邊緣像素不同。',
      '截圖其餘的細微雜訊來自路人走動、時間動畫（兩次截圖時間不同）。'])
