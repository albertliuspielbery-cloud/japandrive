# [1.3-TURN] 對向車道停止線移除：改前／改後對照（1080 寬）
import os, sys
sys.argv = [sys.argv[0]]
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(HERE, 'compose.py'), encoding='utf8').read().split('# (檔名, 轉彎')[0])
R = os.path.join(HERE, '..', 'work', 'turn', 'raw')
rows = [('zt', (0, 330, 393, 700), '路口斜上方俯視'), ('a0c', (0, 300, 393, 640), '到路口、往前直看（追車）')]
tf, lf, cf, hf = font(40), font(36), font(27, False), font(30)
IW = 520; xs = [(1080 - 2 * IW) // 3, (1080 - 2 * IW) // 3 * 2 + IW]
parts = []
for cam, box, lab in rows:
    a = Image.open(os.path.join(R, f'slb_on_rules518_{cam}.png')).convert('RGB').crop(box)
    b = Image.open(os.path.join(R, f'sla_on_rules518_{cam}.png')).convert('RGB').crop(box)
    h = round(IW * a.height / a.width); parts.append((lab, a.resize((IW, h), Image.LANCZOS), b.resize((IW, h), Image.LANCZOS), h))
cb = '對向來車車道（直走支路往路口開來的那一側）路口邊有一條白色停止線，但這個路口沒有號誌、也沒有「止まれ」。'
ca = '拿掉這條停止線（日本只在號誌或一時停止處畫停止線）；其他標誌、斑馬線、碰撞、判定都沒動。五個直角路口都一樣。'
tmp = ImageDraw.Draw(Image.new('RGB', (10, 10)))
cl = [wrap(tmp, c, cf, IW - 10) for c in (cb, ca)]; nc = max(len(x) for x in cl)
H = 28 + 52 + 14 + 50 + sum(p[3] + 48 for p in parts) + 14 + nc * 36 + 24
im = Image.new('RGB', (1080, H), BG); d = ImageDraw.Draw(im); y = 28
d.text((30, y), '交通規則練習：對向車道停止線移除（右轉路口）', font=tf, fill=FG); y += 66
for x, lab, col in zip(xs, ['改前', '改後'], [RED, GRN]): d.text((x, y), lab, font=lf, fill=col)
y += 50
for lab, a, b, h in parts:
    d.text((xs[0], y), lab, font=hf, fill=SUB); y += 44
    im.paste(a, (xs[0], y)); im.paste(b, (xs[1], y))
    if lab.startswith('路口'):
        for x in xs: d.ellipse([x + 195, y + 240, x + 325, y + 360], outline=(255, 200, 40), width=5)
    y += h + 4
y += 14
for x, ls in zip(xs, cl):
    yy = y
    for t in ls: d.text((x, yy), t, font=cf, fill=SUB); yy += 36
assert im.width == 1080 and im.height <= 1920, im.size
out = '/home/claude/out13/turn/18_交通規則_對向停止線移除.png'; im.save(out, optimize=True); print(out, im.size)
