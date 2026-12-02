# [1.3-SHADOW] 改前／改後對照：並排影片（正常速度＋1/4 慢動作）、GIF、連拍圖
# 用法：python3 tools/shadow13/compose.py <改前幀資料夾> <改後幀資料夾> <輸出資料夾> [副標]
import sys, os, glob, subprocess, tempfile
from PIL import Image, ImageDraw, ImageFont
B, A, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
SUB = sys.argv[4] if len(sys.argv) > 4 else '札幌・流星・效能等級 QL1（手機自動降級）・30 fps'
os.makedirs(OUT, exist_ok=True)
FD = os.environ.get('CJK_FONT_DIR', '/usr/share/fonts/opentype/noto')
fB = lambda s: ImageFont.truetype(os.path.join(FD, 'NotoSansCJK-Bold.ttc'), s, index=0)
fR = lambda s: ImageFont.truetype(os.path.join(FD, 'NotoSansCJK-Regular.ttc'), s, index=0)
fb, fa = sorted(glob.glob(B + '/f*.jpg')), sorted(glob.glob(A + '/f*.jpg'))
n = min(len(fb), len(fa))
im0 = Image.open(fb[0]); W, H = im0.size
# 只看車子附近：畫面下半中間（追車視角，車在下方中央）
CROP = tuple(int(v) for v in os.environ.get('CROP', f'{int(W*.05)},{int(H*.42)},{int(W*.95)},{int(H*.86)}').split(','))
cw, ch = CROP[2]-CROP[0], CROP[3]-CROP[1]
PW = 1080 // 2 - 12            # 每邊寬
PH = int(ch * PW / cw)
TOP = 210
CW, CH = 1080, TOP + PH * 1 + 140
def frame(i):
    c = Image.new('RGB', (CW, CH), (16, 22, 30)); d = ImageDraw.Draw(c)
    d.text((CW//2, 46), '開車時的影子', font=fB(54), fill=(255, 255, 255), anchor='mm')
    d.text((CW//2, 106), SUB, font=fR(30), fill=(190, 205, 220), anchor='mm')
    for k, (lst, lab, col) in enumerate(((fb, '改前', (255, 110, 90)), (fa, '改後', (120, 220, 140)))):
        x = 8 + k * (PW + 8)
        p = Image.open(lst[i]).crop(CROP).resize((PW, PH), Image.LANCZOS)
        c.paste(p, (x, TOP))
        d.text((x + PW//2, 168), lab, font=fB(48), fill=col, anchor='mm')
    d.text((CW//2, TOP + PH + 44), '改前：車影一頓一頓跟不上車身、邊緣在跳', font=fR(32), fill=(255, 170, 150), anchor='mm')
    d.text((CW//2, TOP + PH + 96), '改後：車影每幀貼著車身走，地面影子不動', font=fR(32), fill=(160, 230, 170), anchor='mm')
    return c
tmp = tempfile.mkdtemp()
frames = []
for i in range(n):
    f = frame(i); f.save(os.path.join(tmp, f'c{i:03d}.png')); frames.append(f)
def mp4(name, fps):
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(fps), '-i', os.path.join(tmp, 'c%03d.png'),
                    '-vf', 'pad=ceil(iw/2)*2:ceil(ih/2)*2', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p',
                    '-movflags', '+faststart', os.path.join(OUT, name)], check=True)
mp4('影子_改前改後_正常速度.mp4', 30)
mp4('影子_改前改後_慢動作4倍.mp4', 7.5)
# GIF（慢動作，手機看得清楚；縮到 720 寬控制大小）
g = [f.resize((600, int(CH * 600 / CW)), Image.LANCZOS).convert('P', palette=Image.ADAPTIVE, colors=96) for f in frames[:48]]
g[0].save(os.path.join(OUT, '影子_改前改後_慢動作.gif'), save_all=True, append_images=g[1:], duration=133, loop=0, optimize=True)
# 連拍圖：連續 6 幀，左改前右改後，由上往下
K = 6; s0 = int(os.environ.get('S0', '6'))
TW = PW; TH = min(int(PH * .62), (1920 - 210) // K - 10)
LH = 190 + K * (TH + 10) + 20
L = Image.new('RGB', (1080, min(1920, LH)), (16, 22, 30)); d = ImageDraw.Draw(L)
d.text((540, 44), '連續 6 幀（1/30 秒一格）', font=fB(46), fill=(255, 255, 255), anchor='mm')
d.text((540, 96), '看車身後方的影子：改前前後跳，改後穩定', font=fR(30), fill=(190, 205, 220), anchor='mm')
for k, (lst, lab, col) in enumerate(((fb, '改前', (255, 110, 90)), (fa, '改後', (120, 220, 140)))):
    x = 8 + k * (PW + 8); d.text((x + PW//2, 152), lab, font=fB(44), fill=col, anchor='mm')
    for j in range(K):
        p = Image.open(lst[s0 + j]).crop(CROP)
        hh = int(p.size[0] * TH / TW); y0 = int(p.size[1]*.18); p = p.crop((0, y0, p.size[0], y0 + hh)).resize((TW, TH), Image.LANCZOS)
        y = 190 + j * (TH + 10); L.paste(p, (x, y))
        d.text((x + 14, y + 8), f'{j+1}', font=fB(30), fill=(255, 255, 255))
L.save(os.path.join(OUT, '影子_改前改後_連拍.png'))
print('ok', n, 'frames →', OUT)
