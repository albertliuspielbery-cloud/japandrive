# [1.4.1-SIG] 改前／改後對照圖（每張 ≤1080×1920 直式）：左欄改前、右欄改後；每列一個場景（遠景加放大框）
# 用法：python3 tools/sig141/compose.py [shots 資料夾（預設 tools/work/sig141）] [輸出（預設 /home/claude/out141/sig）]
import os, sys, json
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'bear14'))
SH = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '..', 'work', 'sig141')
os.environ['OUT14'] = sys.argv[2] if len(sys.argv) > 2 else '/home/claude/out141/sig'
import board as B
from PIL import Image, ImageDraw
B.DATE = '2026-12-09'
CW = 537  # 每欄寬

def cell(tag, sid, h, zoom=0, cy=None, label=None):
    im = Image.open(os.path.join(SH, tag, sid + '.png')).convert('RGB')
    js = json.load(open(os.path.join(SH, tag, sid + '.json')))
    k = im.width / 430.0
    sx, sy = js.get('sx'), js.get('sy')
    im = B.fitw(im, CW); kk = CW / 430.0
    if cy is None: cy = (sy * kk / im.height) if sy is not None else .4
    y0 = int(max(0, min(im.height - h, (sy * kk if sy is not None else im.height * .4) - h * .38)))
    out = im.crop((0, y0, CW, y0 + h)); d = ImageDraw.Draw(out)
    if zoom and sx is not None:
        src = Image.open(os.path.join(SH, tag, sid + '.png')).convert('RGB'); ZS = 240; rc = ZS / zoom / 2   # rc：畫面上（欄內）框的半徑
        R = rc / kk * k; cx_, cy_ = sx * k, sy * k
        box = src.crop((int(cx_ - R), int(cy_ - R), int(cx_ + R), int(cy_ + R))).resize((ZS, ZS), Image.LANCZOS)
        px, py = sx * kk, sy * kk - y0
        bx = 14 if px > CW / 2 else CW - ZS - 14; by = min(h - ZS - 14, max(70, int(py + 70)))
        d.rectangle([px - rc - 2, py - rc - 2, px + rc + 2, py + rc + 2], outline=(255, 214, 0), width=3)
        out.paste(box, (bx, by)); d.rectangle([bx - 3, by - 3, bx + ZS + 2, by + ZS + 2], outline=(255, 214, 0), width=4)
        d.text((bx + 8, by + ZS - 40), f'放大 ×{zoom}', font=B.font(26), fill=(255, 214, 0), stroke_width=3, stroke_fill=(0, 0, 0))
    if label: B.tag(out, label, 30, (20, 26, 36, ), (12, 12))
    if js.get('dist') and label is None: pass
    return out, js

def board(title, sub, rows, notes, fn):
    parts = [B.title_bar(title, sub)]
    hdr = Image.new('RGB', (B.W, 64), B.BG); d = ImageDraw.Draw(hdr)
    for i, (t, c) in enumerate([('改前（1.4.0）', B.SUB), ('改後', B.GRN)]):
        x = i * (CW + 6); d.rounded_rectangle([x + 8, 8, x + CW - 8, 58], 10, fill=c); f = B.font(32)
        d.text((x + CW / 2 - d.textlength(t, font=f) / 2, 12), t, font=f, fill=(255, 255, 255))
    parts.append(hdr)
    for (lab, sid, h, zoom) in rows:
        a, ja = cell('before', sid, h, zoom); b, jb = cell('after', sid, h, zoom)
        dist = jb.get('dist') or ja.get('dist')
        L = lab + (f'（鏡頭到號誌 {dist:.0f} m）' if dist else '')
        B.tag(a, L, 26, (64, 76, 96), (10, 10)); B.tag(b, L, 26, (64, 76, 96), (10, 10))
        r = Image.new('RGB', (B.W, h), B.BG); r.paste(a, (0, 0)); r.paste(b, (CW + 6, 0)); parts.append(r)
    parts.append(B.textrows(notes, 29)); parts.append(B.foot())
    im = B.stack(parts, 6)
    if im.height > B.MAXH: raise SystemExit(f'{fn} too tall {im.height}')
    B.save(im, fn)

N1 = ['改後：亮的那顆燈加上光點，遠處也是清楚的一顆紅／綠／黃；近處光點自動變淡，不會一大團。',
      '熄掉的燈改成真的暗的鏡片（原本熄燈的綠、黃看起來像半亮）。']
board('紅綠燈：白天', '市區路口（橫式號誌，日本：左青、中黃、右紅）', [('近', 'day_near', 690, 3), ('遠', 'day_far', 690, 4)], N1, 'SIG_1_白天_近遠.png')
board('紅綠燈：夜間', '同一個市區路口，夜裡', [('近', 'night_near', 690, 3), ('遠', 'night_far', 690, 4)],
      ['夜裡光點用「發光」的方式疊上去；白天用「蓋上去」的方式，天空很亮也看得出顏色。', '被房子、隧道擋住的燈看不到光點；從側面、背後看也不會亮。'], 'SIG_2_夜間_近遠.png')
board('紅綠燈：大雪', '市區大雪的夜裡（直式號誌）：雪和霧只吃掉一部分光', [('近', 'snow_near', 690, 3), ('遠', 'snow_far', 690, 4)],
      ['下雪、下雨、起霧時光點稍微大一點（散射）。', '霧很濃時，遠處的燈一樣會看不到（跟真的一樣）。'], 'SIG_3_大雪_近遠.png')

# ETC：橫的畫面上下排（上改前、下改後）
def etc_board(fn='SIG_4_ETC_通過.png', H=700):
    if not os.path.exists(os.path.join(SH, 'before', 'etc_w.png')): return
    parts = [B.title_bar('ETC 收費站：通過的瞬間', '沖繩路線第一個收費站，玩家走左邊那一道（讀卡後、車頭剛過柵欄）')]
    for tag, t, c in [('before', '改前（1.4.0）', B.SUB), ('after', '改後', B.GRN)]:
        im = B.crop_h(B.fitw(Image.open(os.path.join(SH, tag, 'etc_w.png')).convert('RGB'), B.W), H, .52)
        B.tag(im, t, 34, c, (14, 14)); parts.append(im)
    parts.append(B.textrows(['改前：讀到卡後兩支柵欄一起打開（右邊那一道沒有車也開）。', '改後：只開自己開進去的那一道；旁邊那一道關著，車流的車從那一道過時才打開。', '讀卡時間、要降到 20 以下、柵欄沒開會撞到，這些判定都沒變。'], 29))
    parts.append(B.foot()); im = B.stack(parts, 6)
    if im.height > B.MAXH: raise SystemExit(f'{fn} too tall {im.height}')
    B.save(im, fn)
etc_board()
