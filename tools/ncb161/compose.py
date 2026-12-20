# [1.6.1-NCB] 新車對照圖（手機直式，每張 ≤1080×1920，繁體中文）
# 用法：python3 tools/ncb161/compose.py（讀 tools/work/ncb161/raw/ 的棚拍、game/ 的車內與選車畫面、tools/work/carimg/raw/ 的小圖；寫到 /home/claude/out161/ncb/，OUT161= 可改）
import os, sys, json
HERE = os.path.dirname(os.path.abspath(__file__))
os.environ.setdefault('OUT14', os.environ.get('OUT161', '/home/claude/out161/ncb'))
sys.path.insert(0, os.path.join(HERE, '..', 'bear14'))
import board
from board import *
from PIL import Image, ImageDraw
board.DATE = '2026-12-20'
WK = os.path.join(HERE, '..', 'work', 'ncb161'); RAW = os.path.join(WK, 'raw'); GAME = os.path.join(WK, 'game')
INFO = json.load(open(os.path.join(RAW, 'info.json')))
COLS = {'sed16': (31, 45, 68), 'suv16': (77, 84, 64), 'cpe16': (190, 78, 28)}
def ld(p): return Image.open(p)
def car(n, w=W, h=None, pad=.04):
    im = ld(os.path.join(RAW, n + '.png')).convert('RGBA'); x0, y0, x1, y1 = im.getbbox(); px = int((x1 - x0) * pad); py = int((y1 - y0) * pad)
    im = im.crop((max(0, x0 - px), max(0, y0 - py), min(im.width, x1 + px), min(im.height, y1 + py)))
    im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    if h and im.height > h:
        s = h / im.height; im = im.resize((round(im.width * s), h), Image.LANCZOS)
    bg = Image.new('RGB', (w, max(h or 0, im.height)), (236, 238, 241)); bg.paste(im, ((w - im.width) // 2, (bg.height - im.height) // 2), im)
    return bg
def head(txt, col, sub=''):
    im = Image.new('RGB', (W, 64), col); d = ImageDraw.Draw(im); d.text((PAD, 8), txt, font=font(38), fill=(255, 255, 255))
    if sub: d.text((PAD + d.textlength(txt, font=font(38)) + 18, 20), sub, font=font(26, 'Regular'), fill=(232, 236, 242))
    return im
def gap(h=8, col=BG): return Image.new('RGB', (W, h), col)
def swatches(items):
    im = Image.new('RGB', (W, 92), BG); d = ImageDraw.Draw(im); x = PAD
    for name, rgb in items:
        d.ellipse([x, 14, x + 40, 54], fill=rgb, outline=(160, 166, 176), width=2); tw = d.textlength(name, font=font(20, 'Regular'))
        d.text((x + 20 - tw / 2, 60), name, font=font(20, 'Regular'), fill=SUB); x += max(122, tw + 20)
    return im

SPEC = {
 'sed16': ('中型轎車', '5 人座｜前驅／電動四驅｜4.82 m', [
   '尺寸 4.82 × 1.86 × 1.45 m、軸距 2.85 m；低引擎蓋、弧形車頂順到短行李廂、清楚的腰線；三廂 5 人座，商務、兩人旅行常租',
   '1,480 kg、油電 130 kW、重心 0.52 m（低）：過彎穩；底盤低，深雪和路邊雪堆容易卡',
   '車色：深海軍藍、暖銅灰、酒紅＋珍珠白、銀、黑、灰、藍'],
   [('深海軍藍', (31, 45, 68)), ('暖銅灰', (122, 106, 88)), ('酒紅', (90, 26, 36)), ('珍珠白', (240, 240, 236)), ('銀', (174, 179, 184)), ('黑', (22, 22, 24)), ('灰', (96, 100, 106)), ('藍', (40, 70, 130))]),
 'suv16': ('大型四驅休旅（7 人座）', '7 人座｜常時四驅｜4.95 m', [
   '尺寸 4.95 × 1.96 × 1.89 m（含行李架）、軸距 2.85 m、離地約 22 cm；三排 7 人座',
   '2,180 kg、175 kW、重心 0.72 m（高）：煞車距離比轎車長約 1 成、彎道側傾大；新雪行駛阻力少約 3 成，卡在雪堆時輪子挖深的速度減半',
   '北海道冬天適合；車色：橄欖綠、沙丘米、鋼鐵藍灰＋珍珠白、銀、黑、灰、卡其'],
   [('橄欖綠', (77, 84, 64)), ('沙丘米', (185, 165, 136)), ('鋼鐵藍灰', (74, 88, 102)), ('珍珠白', (240, 240, 236)), ('銀', (174, 179, 184)), ('黑', (22, 22, 24)), ('灰', (96, 100, 106)), ('卡其', (150, 140, 100))]),
 'cpe16': ('雙門跑車（2+2）', '4 人座｜後驅（沒有四驅）｜4.38 m', [
   '尺寸 4.38 × 1.84 × 1.31 m、軸距 2.58 m；硬頂 2+2 座、長車頭、後輪上方寬體、黑色車頂',
   '1,280 kg、160 kW、重心 0.45 m（很低）：0→80 km/h 比敞篷小跑車快；和敞篷小跑車（1,060 kg、97 kW、1.735 m 寬、軟頂）不同',
   '選了自動改兩驅、四驅鈕藏起來；行前說明、驅動說明、出發教練都有後驅提醒（照敞篷小跑車的做法）'],
   [('夕陽橘', (212, 86, 28)), ('湖光青', (31, 111, 120)), ('暮紫', (60, 42, 82)), ('紅', (180, 30, 36)), ('珍珠白', (240, 240, 236)), ('銀', (174, 179, 184)), ('黑', (22, 22, 24)), ('芥末黃', (200, 160, 40))]),
}
for i, k in enumerate(['sed16', 'suv16', 'cpe16']):
    n, sub, lines, sw = SPEC[k]; t = INFO['tri'][k]['tri']
    p = [title_bar('1.6.1 新車：' + n, '星光工作室原創造型（沒有品牌標誌）｜遊戲引擎即時畫面（極高畫質）'), head(n, COLS[k], sub)]
    p.append(tag(car(k + '_f34', h=420), '前 3/4', 30)); p.append(gap(4))
    p.append(tag(car(k + '_r34', h=420), '後 3/4', 30)); p.append(gap(4))
    p.append(tag(car(k + '_side', h=330), '側面', 30))
    p.append(textrows(lines + ['高畫質玩家車 %s 個三角形（現有車約 15,000～17,300）；碰撞框照模型外形；一般公路胎＋自己的輪框' % format(t, ',')], size=28))
    p.append(swatches(sw)); p.append(foot()); save(stack(p), '%d_%s_外觀.png' % (i + 1, n.split('（')[0]))

# ---------- 車內：駕駛視角（極高畫質）＋標準畫質 ----------
def ck(k, hq, v): return ld(os.path.join(GAME, 'ck_%s_%s_%s.png' % (k, hq, v))).convert('RGB')
p = [title_bar('1.6.1 新車：車內視角', '右駕；高畫質／極高每台自己的儀表板，標準畫質用車內家族＋自己的配色')]
for k, lab in [('sed16', '中型轎車：寬螢幕＋木紋飾條、數位儀表'), ('suv16', '大型休旅：高坐姿、遮罩數位儀表、懸浮螢幕'), ('cpe16', '雙門跑車：低坐姿、轉速＋車速雙錶、平底方向盤')]:
    p.append(tag(fitw(ck(k, 'ultra', 'main'), W), lab, 28)); p.append(gap(4))
p.append(textrows(['後照鏡、行車記錄器都掛在車頂內襯（擋風玻璃上緣）上，三台都照自己的擋風玻璃角度放；跑車長車頭，眼睛位置在車頂前緣後面',
                   '標準畫質的 A 柱顏色跟高畫質的柱子一致（深色），柱子旁邊不會多一條亮邊'], size=27))
p.append(foot()); save(stack(p), '4_車內_駕駛視角.png')
p = [title_bar('1.6.1 新車：車內（後照鏡與儀表）', '鏡頭往後拉看整個儀表板：後照鏡支架接在車頂；下排是標準畫質')]
for k, n in [('sed16', '中型轎車'), ('suv16', '大型休旅'), ('cpe16', '雙門跑車')]:
    a = ck(k, 'ultra', 'over'); b = ck(k, 'off', 'main')
    p.append(row([tag(a.copy(), n + '・極高', 26), tag(b.copy(), n + '・標準', 26)], gap=6)); p.append(gap(6))
p.append(foot()); save(stack(p), '5_車內_後照鏡與標準畫質.png')

# ---------- 選車卡片：加入前／後 ----------
def pk(tag_, n): return ld(os.path.join(GAME, 'pick_%s_%d.png' % (tag_, n))).convert('RGB')
p = [title_bar('選車畫面：改前／改後', '一般租車，免費可選；依人數分組（轎車、跑車在 2–4 人，休旅在 5–7 人與北海道）')]
cw = (W - 3 * 12) // 2
for n, lab in [(0, '轎車接在油電轎車後面'), (1, '跑車接在敞篷小跑車後面')]:
    a = fitw(pk('before', n), cw); b = fitw(pk('after', n), cw); h = min(a.height, b.height, 760)
    im = Image.new('RGB', (W, h + 50), BG); d = ImageDraw.Draw(im)
    d.text((12, 6), '改前', font=font(30), fill=SUB); d.text((24 + cw, 6), '改後：' + lab, font=font(30), fill=INK)
    im.paste(a.crop((0, 0, cw, h)), (12, 50)); im.paste(b.crop((0, 0, cw, h)), (24 + cw, 50)); p.append(im); p.append(gap(10))
p.append(foot()); save(stack(p), '6_選車卡片_改前改後.png')
