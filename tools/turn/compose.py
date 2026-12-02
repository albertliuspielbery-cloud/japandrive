# [1.3-TURN] 改前／改後對照圖（手機直式，每張 ≤1080×1920）＋總覽
# 用法：python3 tools/turn/compose.py [raw 資料夾] [輸出資料夾] [改前 tag] [改後 tag] [畫質]
import os, sys, json
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__))
RAW = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '..', 'work', 'turn', 'raw')
OUT = sys.argv[2] if len(sys.argv) > 2 else '/home/claude/out13/turn'
BT = sys.argv[3] if len(sys.argv) > 3 else 'before'
AT = sys.argv[4] if len(sys.argv) > 4 else 'after'
HQ = sys.argv[5] if len(sys.argv) > 5 else 'on'
os.makedirs(OUT, exist_ok=True)
FD = os.environ.get('CJK_FONT_DIR', '/usr/share/fonts/opentype/noto')
def font(sz, bold=True):
    for n in (['NotoSansCJK-Bold.ttc', 'NotoSansCJK-Black.ttc'] if bold else ['NotoSansCJK-Regular.ttc', 'NotoSansCJK-Medium.ttc']):
        p = os.path.join(FD, n)
        if os.path.exists(p):
            return ImageFont.truetype(p, sz, index=2)   # index 2 = TC
    return ImageFont.load_default()
BG = (20, 24, 30); FG = (240, 242, 245); RED = (235, 90, 80); GRN = (90, 200, 120); SUB = (190, 196, 204)
def wrap(d, txt, f, w):
    lines, cur = [], ''
    for ch in txt:
        if d.textlength(cur + ch, font=f) > w and cur:
            lines.append(cur); cur = ch
        else:
            cur += ch
    if cur: lines.append(cur)
    return lines
# (檔名, 轉彎, 鏡頭, 標題, 改前說明, 改後說明)
SC = [
 ('01_沖繩_前100m_追車', 'oki420', 'a100c', '沖繩・那霸市區右轉：路口前 100 m（追車）', '看起來前面一直線，沒有任何預告；追車視角沒有轉彎箭頭。', '左側藍色方向牌（100m、右轉往那覇IC）；右上「下一個路口」卡顯示距離。'),
 ('02_沖繩_前50m_追車', 'oki420', 'a50c', '沖繩：路口前 50 m（追車）', '路口只是一片灰；直走支路的中央虛線接著往前，像主線繼續直走。', '201-A「十形道路交差点あり」＋補助「この先50m」，路面「◇」（前方斑馬線）。'),
 ('03_沖繩_前20m_追車', 'oki420', 'a20c', '沖繩：路口前 20 m（追車）', '房子在路口前 30 m 就斷了，路口四周是平地。', '斑馬線、路口四個方向都有街廓，看得出是十字路口、右邊有路。'),
 ('04_沖繩_在路口往前看', 'oki420', 'a0c', '沖繩：到路口、往前直看（追車）', '直走方向是一片草地到天邊，支路柏油板浮在上面。', '直走是一條有人行道和房子的街，遠處有對向來車。'),
 ('05_沖繩_開過頭10m', 'oki420', 'o10c', '沖繩：沒轉、直直開過頭 10 m', '開過頭：腳下一片灰板，兩旁是草地，看得到地平線。', '兩側人行道＋房子（可撞的房子都有碰撞）；紅白視線誘導柱標出路口邊。'),
 ('06_沖繩_開過頭30m', 'oki420', 'o30c', '沖繩：直直開過頭 30 m', '90 m 的柏油板直接結束在大平面上，來車從盡頭憑空出現。', '街道延長到約 220 m，盡頭有一排房子擋住視線。'),
 ('07_沖繩_車內_前50m', 'oki420', 'a50k', '沖繩：路口前 50 m（車內）', '車內只有導航小 HUD 提示。', '方向牌、警戒標識、◇ 都在視線內；車內直拿時不重複顯示右上卡。'),
 ('08_沖繩_車內_開過頭20m', 'oki420', 'o20k', '沖繩：開過頭 20 m（車內）', '前方是一片平地，遠處路面浮在空中。', '前方是一條街，兩側房子連續。'),
 ('09_沖繩_路口俯視', 'oki420', 'zt', '沖繩：路口斜上方俯視（整體配置）', '只有路線本身的房子；路口與直走支路四周是空地。', '四個方向都有街廓；直走支路延長、人行道、地面補齊。'),
 ('10_沖繩_方向牌特寫', 'oki420', 'zg', '特寫：案内標識（方面及び方向の予告）', '（原本沒有）', '藍底白字、路口形狀圖、地名＋羅馬字、100m；板 2.4×1.8 m，下緣 2.0 m，兩根鍍鋅鋼管。'),
 ('11_沖繩_警戒標識特寫', 'oki420', 'zw', '特寫：警戒標識 201-A＋補助標識', '（原本沒有）', '黃底黑邊菱形（一邊 60 cm）、黑色十字；補助「この先50m」白底黑字，下緣 1.8 m。'),
 ('12_市區_右轉_前50m', 'city400', 'a50c', '市區路口與行人：右轉路口前 50 m', '前方看不出要右轉；直走支路像主線。', '方向牌（右轉往駅前）、◇、斑馬線、右上卡。'),
 ('13_市區_右轉_開過頭20m', 'city400', 'o20c', '市區：右轉沒轉、開過頭 20 m', '支路兩邊空蕩。', '支路兩側人行道與房子。'),
 ('14_市區_左轉_前50m', 'city584', 'a50c', '市區：左轉路口前 50 m', '左轉路口不明顯。', '方向牌（左轉往旧市街）、◇、斑馬線、右上卡（左轉箭頭）。'),
 ('15_市區_左轉_開過頭20m', 'city584', 'o20c', '市區：左轉沒轉、開過頭 20 m', '支路兩邊空蕩。', '支路兩側人行道與房子。'),
 ('16_交通規則_右轉_前50m', 'rules518', 'a50c', '交通規則練習：右轉路口前 50 m', '看不出要右轉。', '方向牌、◇、斑馬線、右上卡（本關沒有街景第二輪，用簡單樓房）。'),
 ('17_交通規則_左轉_開過頭20m', 'rules682', 'o20c', '交通規則練習：左轉沒轉、開過頭 20 m', '支路兩邊空蕩。', '支路兩側人行道與樓房。'),
]
TW, IW = 1080, 520
def load(tag, turn, cam):
    p = os.path.join(RAW, f'{tag}_{HQ}_{turn}_{cam}.png')
    return Image.open(p).convert('RGB') if os.path.exists(p) else None
def pair(fn, turn, cam, title, cb, ca):
    a, b = load(BT, turn, cam), load(AT, turn, cam)
    if b is None: print('skip', fn); return None
    ih = round(IW * b.height / b.width)
    tf, lf, cf = font(40), font(36), font(27, False)
    tmp = Image.new('RGB', (TW, 10)); d = ImageDraw.Draw(tmp)
    tl = wrap(d, title, tf, TW - 60)
    cl = [wrap(d, c, cf, IW - 10) for c in (cb, ca)]
    nc = max(len(x) for x in cl)
    H = 28 + len(tl) * 52 + 14 + 50 + ih + 14 + nc * 36 + 24
    im = Image.new('RGB', (TW, H), BG); d = ImageDraw.Draw(im)
    y = 28
    for t in tl: d.text((30, y), t, font=tf, fill=FG); y += 52
    y += 14
    xs = [(TW - 2 * IW) // 3, (TW - 2 * IW) // 3 * 2 + IW]
    for x, lab, col in zip(xs, ['改前（1.3.0）', '改後'], [RED, GRN]):
        d.text((x, y), lab, font=lf, fill=col)
    y += 50
    for x, src in zip(xs, [a, b]):
        if src is None:
            d.rectangle([x, y, x + IW, y + ih], fill=(50, 54, 60)); d.text((x + 20, y + ih // 2), '（無）', font=lf, fill=SUB)
        else:
            im.paste(src.resize((IW, ih), Image.LANCZOS), (x, y))
    y += ih + 14
    for x, ls in zip(xs, cl):
        yy = y
        for t in ls: d.text((x, yy), t, font=cf, fill=SUB); yy += 36
    assert im.width <= 1080 and im.height <= 1920, (fn, im.size)
    out = os.path.join(OUT, fn + '.png'); im.save(out, optimize=True); print(out, im.size); return out
outs = [pair(*s) for s in SC]
# 總覽：4 組（改前｜改後）縮圖
pick = [('沖繩 前 50 m', 'oki420', 'a50c'), ('沖繩 到路口往前看', 'oki420', 'a0c'), ('沖繩 開過頭 30 m', 'oki420', 'o30c'), ('市區 右轉 前 50 m', 'city400', 'a50c')]
tw, th = 258, 559
ov = Image.new('RGB', (1080, 1920), BG); d = ImageDraw.Draw(ov)
d.text((30, 26), '直角路口：看得出來、開過頭不假（總覽）', font=font(42), fill=FG)
d.text((30, 86), '每組左＝改前、右＝改後（高畫質）', font=font(28, False), fill=SUB)
for k, (lab, turn, cam) in enumerate(pick):
    cx, cy = 18 + (k % 2) * 534, 140 + (k // 2) * (th + 110)
    d.text((cx, cy), lab, font=font(32), fill=FG)
    for j, tag in enumerate([BT, AT]):
        src = load(tag, turn, cam)
        x = cx + j * (tw + 8)
        if src is not None: ov.paste(src.resize((tw, th), Image.LANCZOS), (x, cy + 48))
        d.text((x + 8, cy + 52), '改前' if j == 0 else '改後', font=font(26), fill=RED if j == 0 else GRN)
# 第三列：新標誌特寫（改後才有）
y3 = 140 + 2 * (th + 110)
d.text((18, y3), '新標誌特寫（方向牌／201-A＋補助標識）', font=font(32), fill=FG)
for j, cam in enumerate(['zg', 'zw']):
    src = load(AT, 'oki420', cam)
    if src is None: continue
    w, h = src.size; c = src.crop((0, int(h * .28), w, int(h * .28) + w))
    ov.paste(c.resize((380, 380), Image.LANCZOS), (18 + j * 534, y3 + 48))
ov.save(os.path.join(OUT, '00_總覽.png'), optimize=True); print('overview ok')
