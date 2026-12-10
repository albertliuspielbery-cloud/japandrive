# [1.5-NIKKO] 關卡地圖圖釘互疊：改前／改後對照圖（直式 1080×1920，繁中）
# 用法：python3 tools/nikko/pins.py <改前截圖資料夾> <改後截圖資料夾>
#   截圖用 tmap13 拍：cd tools/work && SHOT=<資料夾> flock /home/claude/wk/chromium.lock node ../suites/tmap13.js
# 輸出 /home/claude/out15/nikko/final/06_地圖圖釘_改前改後.png
import os, sys
from PIL import Image, ImageDraw, ImageFont
B, A = sys.argv[1], sys.argv[2]
OUT = os.environ.get('OUT', '/home/claude/out15/nikko/final')
FD = os.environ.get('CJK_FONT_DIR', '/usr/share/fonts/opentype/noto')
def font(sz, w='Bold'): return ImageFont.truetype(os.path.join(FD, 'NotoSansCJK-%s.ttc' % w), sz, index=3)
W, H = 1080, 1920
BG, FG, SUB, ACC = (24, 27, 32), (240, 242, 245), (170, 178, 188), (255, 200, 40)
im = Image.new('RGB', (W, H), BG); g = ImageDraw.Draw(im)
g.text((40, 26), '關卡地圖：圖釘改前／改後', font=font(52), fill=FG)
g.text((42, 96), '日光的圖釘蓋到輕井澤的「0/2」；橫拿時白川鄉、嵐山、富士山也互相壓到', font=font(28, 'Medium'), fill=SUB)
rows = [('中文・橫拿 874×402（拿過 A）', 'zh_874x402_graded.png', (0, 30, 560, 660)),
        ('英文・橫拿 874×402（拿過 A）', 'en_874x402_graded.png', (0, 30, 560, 660)),
        ('中文・直拿 375×812（拿過 A）', 'zh_375x812_graded.png', None)]
y = 150; RH = 528
for title, fn, box in rows:
    g.text((40, y), title, font=font(30), fill=ACC); y0 = y + 44; ch = RH - 56
    for k, (d, lab) in enumerate([(B, '改前'), (A, '改後')]):
        s = Image.open(os.path.join(d, fn)).convert('RGB')
        if box: s = s.crop(box)
        sc = min(516 / s.size[0], (ch - 40) / s.size[1]); s = s.resize((int(s.size[0] * sc), int(s.size[1] * sc)), Image.LANCZOS)
        x = 20 + k * 530; im.paste(s, (x + (516 - s.size[0]) // 2, y0))
        g.rectangle([x, y0 + ch - 40, x + 516, y0 + ch], fill=(0, 0, 0)); g.text((x + 12, y0 + ch - 38), lab, font=font(28), fill=ACC)
    y += RH
f = font(26, 'Medium'); yy = 150 + 3 * RH + 8
def wrap(t, w):
    out, cur = [], ''
    for ch in t:
        if f.getlength(cur + ch) > w: out.append(cur); cur = ch
        else: cur += ch
    return out + [cur] if cur else out
for t in ['日光的圖釘移到東邊海上（引線指回日光），直拿各尺寸其他圖釘都不動。',
          '橫拿地圖很小時：圖釘縮成 36 px、重疊的圖釘推開一點（引線跟著指回原位置）；英文排不下時長地名縮短（Karuizawa、Tokyo、Motobu、Yufuin）。']:
    g.text((40, yy), '•', font=f, fill=ACC)
    for ln in wrap(t, 980): g.text((70, yy), ln, font=f, fill=FG); yy += 36
g.text((40, H - 40), '2026-12-10・星光工作室 Starlight Studio（日本自駕道場）', font=font(22, 'Regular'), fill=(120, 128, 138))
os.makedirs(OUT, exist_ok=True); im.save(os.path.join(OUT, '06_地圖圖釘_改前改後.png')); print('06')
