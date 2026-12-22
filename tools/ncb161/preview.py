# [1.5-CARS] 快速預覽（複製自 tools/cars13/preview.py）的平面著色畫圖（preview.js 的輸出 → tools/work/cars13/prev/*.png）
# 用法：python3 tools/cars13/preview.py [車,車…] [視角 f34,side,r34,front,rear]
import sys, os, numpy as np
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(HERE, '..', 'work', 'ncb161', 'prev')
types = (sys.argv[1] if len(sys.argv) > 1 else 'sed16,suv16,cpe16').split(',')
views = (sys.argv[2] if len(sys.argv) > 2 else 'f34,side,r34,front,rear').split(',')
PAINT = {'sed16': (0.12, 0.17, 0.27), 'suv16': (0.30, 0.33, 0.25), 'cpe16': (0.83, 0.34, 0.11)}
AZ = {'f34': (0.28, 0.13), 'side': (0.5, 0.02), 'r34': (0.74, 0.15), 'front': (0.0, 0.05), 'rear': (1.0, 0.07), 'f34h': (0.3, 0.32), 'top': (0.5, 1.3), 'r34h': (0.7, 0.35)}
W, H, SS = 700, 430, 2
def render(t, v):
    a = np.fromfile(os.path.join(D, f'tris_{t}.bin'), dtype=np.float32).reshape(-1, 3, 7)
    P = a[:, :, :3]; C = a[:, 0, 3:6]; K = a[:, 0, 6]
    az, el = AZ[v]; az *= np.pi
    cdir = np.array([np.sin(az) * np.cos(el), np.sin(el), np.cos(az) * np.cos(el)])
    c = (P.reshape(-1, 3).min(0) + P.reshape(-1, 3).max(0)) / 2
    fw = -cdir; up = np.array([0, 1, 0.]); rt = np.cross(fw, up); rt /= np.linalg.norm(rt); up2 = np.cross(rt, fw)
    dist = 14.0; cam = c + cdir * dist; Q = P - cam
    x = Q @ rt; y = Q @ up2; z = Q @ fw; f = 1 / np.tan(np.radians(11))
    sx = x / z * f; sy = y / z * f
    span = max(sx.max() - sx.min(), (sy.max() - sy.min()) * W / H)
    s = (W * SS * .9) / span; cx = (sx.max() + sx.min()) / 2; cy = (sy.max() + sy.min()) / 2
    px = (sx - cx) * s + W * SS / 2; py = H * SS / 2 - (sy - cy) * s
    n = np.cross(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0]); n /= (np.linalg.norm(n, axis=1, keepdims=True) + 1e-12)
    facing = (n @ -fw)
    n = np.where(facing[:, None] < 0, -n, n)
    L = np.array([0.4, 0.8, 0.45]); L /= np.linalg.norm(L)
    sh = 0.45 + 0.55 * np.clip(n @ L, 0, 1) + 0.12 * np.clip(n[:, 1], 0, 1)
    fam = t.split('_')[0]; paint = np.array(PAINT.get(fam, (0.68, 0.70, 0.72)))
    col = np.zeros((len(a), 3))
    for i in range(len(a)):
        k = K[i]
        if k == 1: base = C[i] * paint
        elif k == 0: base = C[i]
        elif k == 3: base = np.array([0.16, 0.2, 0.26]) + 0.25 * (1 - abs(facing[i]))
        elif k == 2: base = C[i]
        elif k == 4: base = np.array([0.85, 0.12, 0.1])
        elif k == 5: base = np.array([1.2, 1.25, 1.3])
        elif k == 6: base = np.array([0.95, 0.9, 0.6]) if 'kei' in t else np.array([0.95, 0.95, 0.92])
        elif k == 7: base = np.array([0.7, 0.72, 0.75])
        else: base = np.array([0.05, 0.05, 0.06])
        col[i] = base * (1 if k == 5 else sh[i])
    col = np.clip(col ** (1 / 2.2), 0, 1) * 255
    order = np.argsort(-z.mean(1))
    im = Image.new('RGB', (W * SS, H * SS), (226, 229, 233)); d = ImageDraw.Draw(im)
    for i in order:
        d.polygon([(px[i, 0], py[i, 0]), (px[i, 1], py[i, 1]), (px[i, 2], py[i, 2])], fill=tuple(int(v) for v in col[i]))
    return im.resize((W, H), Image.LANCZOS)
for v in views:
    cols = 2; rows = (len(types) + 1) // 2; sheet = Image.new('RGB', (W * cols, H * rows), (226, 229, 233))
    for i, t in enumerate(types):
        sheet.paste(render(t, v), ((i % cols) * W, (i // cols) * H)); ImageDraw.Draw(sheet).text(((i % cols) * W + 10, (i // cols) * H + 8), t, fill=(0, 0, 0))
    sheet.save(os.path.join(D, f'prev_{v}.png')); print('prev', v)
