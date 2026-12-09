# [1.4.1-PLOG] 改前／改後對照圖（直式 1080×1920）：設定分頁「其他」、關於頁點 7 下、詳細設定「資料」、效能紀錄面板
# 用法：python3 tools/plog/compose.py <改前截圖資料夾> <改後截圖資料夾> <輸出.png>
import sys, os
from PIL import Image, ImageDraw, ImageFont
B, A, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
FD = os.environ.get('CJK_FONT_DIR', '/usr/share/fonts/opentype/noto')
def F(sz, bold=True): return ImageFont.truetype(os.path.join(FD, 'NotoSansCJK-Bold.ttc' if bold else 'NotoSansCJK-Regular.ttc'), sz, index=0)
W, H = 1080, 1920
cv = Image.new('RGB', (W, H), (14, 19, 25)); d = ImageDraw.Draw(cv)
def load(p): return Image.open(p).convert('RGB')
def crop(im, y0, y1): return im.crop((0, y0, im.width, y1))
def put(im, x, y, w):
    k = w / im.width; im = im.resize((w, round(im.height * k)), Image.LANCZOS); cv.paste(im, (x, y))
    d.rectangle((x - 1, y - 1, x + w, y + im.height), outline=(70, 86, 100), width=2); return y + im.height
def cap(x, y, t, col=(255, 209, 0), sz=34):
    d.text((x, y), t, font=F(sz), fill=col); return y + sz + 14
def note(x, y, t, w, sz=26, col=(200, 212, 222)):
    f = F(sz, False); line = ''
    for ch in t:
        if d.textlength(line + ch, font=f) > w: d.text((x, y), line, font=f, fill=col); y += sz + 8; line = ch
        else: line += ch
    if line: d.text((x, y), line, font=f, fill=col); y += sz + 8
    return y
CROP = {k: tuple(int(v) for v in os.environ.get(k, dv).split(',')) for k, dv in
        {'SETB': '1030,1460', 'SETA': '920,1460', 'ABOUT': '0,320', 'TOAST': '1500,1648', 'DATA': '950,1580', 'PANEL': '0,990'}.items()}
d.text((40, 30), '效能紀錄（給開發者）', font=F(52), fill=(238, 243, 247))
d.text((40, 100), '平常看不到；關於頁連點版本 7 下才出現', font=F(28, False), fill=(195, 208, 219))
L, R, CW = 30, 555, 495
y = 160
yl = cap(L, y, '改前：設定 → 其他'); yr = cap(R, y, '改後：多一列（只在解鎖後）')
yl = put(crop(load(os.path.join(B, '1_settab.png')), *CROP['SETB']), L, yl, CW)
yr = put(crop(load(os.path.join(A, '3_settab_on.png')), *CROP['SETA']), R, yr, CW)
y = max(yl, yr) + 30
yl = cap(L, y, '改後：關於頁連點版本 7 下', sz=30)
yl = put(crop(load(os.path.join(A, '2_about.png')), *CROP['ABOUT']), L, yl, CW)
yl = put(crop(load(os.path.join(A, '2_about.png')), *CROP['TOAST']), L, yl + 10, CW)
yl = cap(L, yl + 24, '改後：開車中 ⋯ → 設定 → 資料', sz=30)
yl = put(crop(load(os.path.join(A, '4_setdata.png')), *CROP['DATA']), L, yl, CW)
yr = cap(R, y, '改後：效能紀錄面板', sz=30)
yr = put(crop(load(os.path.join(A, '6_copied.png')), *CROP['PANEL']), R, yr, CW)
yb = max(yl, yr) + 24
yb = note(L, yb, '・紀錄只存在手機、不會上傳；按「複製紀錄」後貼給開發者。', W - 2 * L)
yb = note(L, yb, '・每幀多花約 1 微秒（0.001 ms），玩起來沒有差別。', W - 2 * L)
yb = note(L, yb, '・圖裡的 fps 是開發電腦的模擬器量的（很慢），不是手機的數字。', W - 2 * L)
cv = cv.crop((0, 0, W, min(H, yb + 24))); cv.save(OUT); print(OUT, cv.size)
