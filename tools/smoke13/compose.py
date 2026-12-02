# [1.3-SMOKE] 改前／改後對照圖（手機直式，每張 ≤1080×1920）
# 用法：python3 tools/smoke13/compose.py <改前資料夾> <改後資料夾> <輸出資料夾> [改前 tsmoke JSON] [改後 tsmoke JSON]
import json, os, sys
from PIL import Image, ImageDraw, ImageFont
B, A, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
JB = sys.argv[4] if len(sys.argv) > 4 else None
JA = sys.argv[5] if len(sys.argv) > 5 else None
os.makedirs(OUT, exist_ok=True)
FD = os.environ.get('CJK_FONT_DIR', '/usr/share/fonts/opentype/noto')
F = lambda s, b=False: ImageFont.truetype(os.path.join(FD, 'NotoSansCJK-Bold.ttc' if b else 'NotoSansCJK-Regular.ttc'), s, index=0)
SC = {'light': '輕撞後繼續開（時速 20）', 'heavy': '重撞後停下'}
VW = {'chase': '追車視角', 'ck': '車內視角'}
CROP = {'chase': (0, 300, 860, 1500), 'ck': (0, 260, 860, 1460)}  # 裝置像素（430×932 ×2）：道路前方＋車
mb, ma = (json.load(open(os.path.join(d, 'meta.json'))) for d in (B, A))
def find(m, sc, v, t):
    for s in m['shots']:
        if s['sc'] == sc and s['view'] == v and abs(s['t'] - t) < 1e-6: return s
W, M, G = 1080, 20, 20
CW = (W - 2 * M - G) // 2
BG, FG, SUB, RED, GRN = (246, 246, 243), (25, 25, 28), (95, 95, 100), (196, 52, 40), (30, 128, 70)
files = []
for sc in ('light', 'heavy'):
    for v in ('chase', 'ck'):
        for part, times in ((1, (0.5, 1.5)), (2, (3, 5))):
            x0, y0, x1, y1 = CROP[v]; ch = int(CW * (y1 - y0) / (x1 - x0))
            H = 150 + len(times) * (64 + ch + 16) + 10
            im = Image.new('RGB', (W, H), BG); d = ImageDraw.Draw(im)
            d.text((M, 18), '撞車白煙　改前／改後', font=F(52, True), fill=FG)
            d.text((M, 90), f'{SC[sc]}・{VW[v]}・高畫質', font=F(36), fill=SUB)
            y = 150
            for t in times:
                for k, (lab, m, col) in enumerate((('改前', mb, RED), ('改後', ma, GRN))):
                    s = find(m, sc, v, t); x = M + k * (CW + G)
                    d.text((x, y + 4), f'{lab}　撞後 {t:g} 秒', font=F(34, True), fill=col)
                    cov = '—' if s is None else f"中央被蓋 {s['cover']*100:.0f}%"
                    tw = d.textlength(cov, font=F(28)); d.text((x + CW - tw, y + 10), cov, font=F(28), fill=SUB)
                    if s:
                        src = Image.open(os.path.join(B if k == 0 else A, s['file'])).convert('RGB').crop((x0, y0, x1, y1)).resize((CW, ch), Image.LANCZOS)
                        im.paste(src, (x, y + 56))
                    d.rectangle((x - 1, y + 55, x + CW, y + 56 + ch), outline=(170, 170, 170), width=2)
                y += 64 + ch + 16
            f = os.path.join(OUT, f'{["輕撞","重撞"][sc=="heavy"]}_{VW[v]}_{part}（{"、".join(f"{t:g}" for t in times)}秒）.png')
            im.save(f, optimize=True); files.append((f, im.size))
# 數字總表（tsmoke13 的高畫質 on 結果）
if JB and JA:
    jb, ja = json.load(open(JB)), json.load(open(JA))
    rows = []
    for hq, hn in (('on', '高畫質'), ('ultra', '極高')):
        b, a = jb.get(hq), ja.get(hq)
        if not b or not a: continue
        P = lambda x: f'{x*100:.0f}%'
        rows.append((hn, None, None))
        rows += [
            ('輕撞冒煙多久', f"{b['chase']['light']['dur']:.1f} 秒", f"{a['chase']['light']['dur']:.1f} 秒"),
            ('重撞冒煙多久', f"{b['chase']['heavy']['dur']:.1f} 秒", f"{a['chase']['heavy']['dur']:.1f} 秒"),
            ('連撞 8 秒（每 0.4 秒）', f"{b['chase']['repeat']['dur']:.1f} 秒", f"{a['chase']['repeat']['dur']:.1f} 秒"),
            ('最大不透明度（追車）', f"{b['chase']['heavy']['maxA']:.2f}", f"{a['chase']['heavy']['maxA']:.2f}"),
            ('最大不透明度（車內）', f"{b['ck']['heavy']['maxA']:.2f}", f"{a['ck']['heavy']['maxA']:.3f}"),
            ('同時最多幾顆（追車／車內）', f"{b['chase']['heavy']['peakN']}／{b['ck']['heavy']['peakN']}", f"{a['chase']['heavy']['peakN']}／{a['ck']['heavy']['peakN']}"),
            ('鏡頭與車之間的煙（追車、撞後繼續開）', f"{b['chase']['lightDrive']['between']} 顆", f"{a['chase']['lightDrive']['between']} 顆"),
            ('中央遮蓋>15% 的面積（追車、繼續開）', P(b['chase']['lightDrive']['cov']), P(a['chase']['lightDrive']['cov'])),
            ('中央平均遮蓋（車內、重撞停下）', P(b['ck']['heavy']['mean3']), P(a['ck']['heavy']['mean3'])),
            ('撞完進結果頁：煙停在畫面上', f"{b['real']['heavy']['dur']:.0f} 秒以上（不會消失）", f"{a['real']['heavy']['dur']:.1f} 秒淡出"),
        ]
        cl = b['clear']; bad = [k for k, x in cl.items() if k != 'pause' and x['n'] > 0]
        nm = {'toRoad': '放回車道', 'respawn': '事故拖回車道', 'replay': '重播', 'menu': '回選單'}
        okA = all(x['n'] == 0 for k, x in ja[hq]['clear'].items() if k != 'pause')
        rows.append(('沒清掉的情況', f'{len(bad)} 種', '0 種' if okA else '有'))
        if bad: rows.append(('NOTE', '改前：' + '、'.join(nm.get(k, k) for k in bad) + '後還繼續冒（重來、換關、從失誤前重練原本就會清）', None))
        if hq == 'on': rows = rows[:1] + rows[1:]
    # 極高只列幾個主要數字（其餘趨勢相同）
    rows = [r for r in rows]
    ui = [i for i, r in enumerate(rows) if r[0] == '極高']
    if ui:
        k = ui[0]; keep = {'極高', '輕撞冒煙多久', '重撞冒煙多久', '最大不透明度（車內）', '中央平均遮蓋（車內、重撞停下）', '鏡頭與車之間的煙（追車、撞後繼續開）'}
        rows = rows[:k] + [r for r in rows[k:] if r[0] in keep]
    H = 210 + len(rows) * 74 + 120
    im = Image.new('RGB', (W, min(H, 1920)), BG); d = ImageDraw.Draw(im)
    d.text((M, 18), '撞車白煙　改前／改後 數字', font=F(52, True), fill=FG)
    d.text((M, 90), 'tools/suites/tsmoke13.js（標準畫質改前改後都沒有白煙）', font=F(30), fill=SUB)
    y = 150; c1, c2 = 560, 820
    d.text((c1, y), '改前', font=F(34, True), fill=RED); d.text((c2, y), '改後', font=F(34, True), fill=GRN); y += 60
    for k, b1, a1 in rows:
        if b1 is None:
            d.text((M, y + 8), k, font=F(36, True), fill=FG); y += 74; continue
        if k == 'NOTE':
            d.text((M, y + 4), b1, font=F(26), fill=SUB); y += 56; continue
        fs = 30 if d.textlength(k, font=F(30)) < c1 - M - 10 else 26
        d.text((M, y + 12), k, font=F(fs), fill=FG)
        for cx, t, col in ((c1, b1, RED), (c2, a1, GRN)):
            s = 30
            while d.textlength(t, font=F(s)) > (c2 - c1 - 14 if cx == c1 else W - c2 - M) and s > 18: s -= 2
            d.text((cx, y + 12), t, font=F(s), fill=col)
        d.line((M, y + 70, W - M, y + 70), fill=(210, 210, 210), width=1); y += 74
    f = os.path.join(OUT, '0_數字總表.png'); im.save(f, optimize=True); files.insert(0, (f, im.size))
for f, s in files: print(s, f)
