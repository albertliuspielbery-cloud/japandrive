# [1.5-CARS] 1.5 新車設計預覽（手機直式，每張 ≤1080×1920，繁體中文）
# 用法：python3 tools/cars15/compose.py（讀 tools/work/cars15/raw/，render.js studio＋cabin 的輸出；寫到 /home/claude/out15/cars/，OUT15= 可改）
import os, sys, json
HERE = os.path.dirname(os.path.abspath(__file__))
os.environ.setdefault('OUT14', os.environ.get('OUT15', '/home/claude/out15/cars'))
sys.path.insert(0, os.path.join(HERE, '..', 'bear14'))
import board
from board import *
from PIL import Image, ImageDraw
board.DATE = '2026-12-10'
RAW = os.path.join(HERE, '..', 'work', 'cars15', 'raw')
INFO = json.load(open(os.path.join(RAW, 'info.json')))
BLUE = (40, 110, 160); TAN = (150, 96, 58); GRAY = (96, 104, 116)
def ld(n): return Image.open(os.path.join(RAW, n + '.png'))
def car(n, w=W, h=None, pad=.04):
    # 透明底的棚拍圖：裁到車身外框、留邊、貼到淺灰底
    im = ld(n).convert('RGBA'); bb = im.getbbox(); x0, y0, x1, y1 = bb; px = int((x1 - x0) * pad); py = int((y1 - y0) * pad)
    im = im.crop((max(0, x0 - px), max(0, y0 - py), min(im.width, x1 + px), min(im.height, y1 + py)))
    im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    bg = Image.new('RGB', im.size, (236, 238, 241)); bg.paste(im, (0, 0), im)
    if h and bg.height > h: bg = crop_h(bg, h)
    elif h and bg.height < h:
        b2 = Image.new('RGB', (w, h), (236, 238, 241)); b2.paste(bg, (0, (h - bg.height) // 2)); bg = b2
    return bg
def head(txt, col, sub=''):
    im = Image.new('RGB', (W, 64), col); d = ImageDraw.Draw(im); d.text((PAD, 8), txt, font=font(38), fill=(255, 255, 255))
    if sub: d.text((PAD + d.textlength(txt, font=font(38)) + 18, 20), sub, font=font(26, 'Regular'), fill=(225, 232, 240))
    return im
def gap(h=10, col=BG): return Image.new('RGB', (W, h), col)

# ---------- 圖 1：外觀（前／後 3/4） ----------
p = [title_bar('1.5 新車設計預覽①：外觀', '星光工作室原創造型（沒有品牌標誌）｜遊戲引擎即時畫面')]
p.append(head('小型電動車', BLUE, '5 人座｜前驅｜4.30 m'))
p.append(tag(car('ev15_f34', h=390), '前 3/4', 30)); p.append(gap(4)); p.append(tag(car('ev15_r34', h=390), '後 3/4（右後有充電口蓋）', 30))
p.append(head('敞篷小跑車', RED, '2 人座｜後驅｜3.87 m'))
p.append(tag(car('rs15_f34', h=390), '車頂關（黑色軟頂）', 30)); p.append(gap(4)); p.append(tag(car('rs15o_r34', h=390), '車頂開（軟頂收在座椅後）', 30))
p.append(foot()); save(stack(p), '1_外觀.png')

# ---------- 圖 2：和現有車比大小＋限高 2.1 m＋車色候選 ----------
PPM = 92; S = PPM / 150.0
NAME = {'kei': '輕自動車', 'rs15': '敞篷小跑車（新）', 'ev15': '小型電動車（新）', 'yaris': '小型休旅', 'alphard': '大型豪華保母車', 'hiace': '10 人座廂型車（已有）'}
NEWC = {'rs15': RED, 'ev15': BLUE}
def lineup(keys):
    ims = []
    for k in keys:
        im = ld('dim_' + k).convert('RGBA'); im = im.resize((round(im.width * S), round(im.height * S)), Image.LANCZOS); ims.append(im)
    H = max(i.height for i in ims); top = 2.5; ground = H - round(.05 * PPM)
    row = Image.new('RGB', (W, H + 86), (250, 250, 251)); d = ImageDraw.Draw(row)
    x = 20; gapx = (W - 40 - sum(i.width for i in ims)) // max(1, len(ims) - 1)
    y21 = ground - round(2.1 * PPM)
    for xx in range(0, W, 22): d.line([(xx, y21), (xx + 12, y21)], fill=(214, 40, 40), width=3)
    d.line([(0, ground), (W, ground)], fill=(150, 156, 164), width=2)
    for k, im in zip(keys, ims):
        row.paste(im, (x, H - im.height), im); D = INFO['dims'][k]
        f1 = font(26); c = NEWC.get(k, INK); d.text((x + 4, ground + 8), NAME[k], font=f1, fill=c)
        d.text((x + 4, ground + 44), f"長 {D['len']:.2f}｜高 {D['h']:.2f} m", font=font(23, 'Regular'), fill=SUB)
        x += im.width + gapx
    d.text((24, y21 - 36), '停車場限高 2.1 m', font=font(26), fill=(214, 40, 40))
    return row
p = [title_bar('1.5 新車設計預覽②：大小與車色', '同一比例的側面（每格 1 m ≈ 92 像素）；紅色虛線＝常見的停車場限高 2.1 m')]
p += [lineup(['kei', 'rs15']), gap(4), lineup(['ev15', 'yaris']), gap(4), lineup(['alphard', 'hiace'])]
p.append(textrows(['10 人座廂型車高 2.29 m，進不去限高 2.1 m 的立體／地下停車場；敞篷小跑車只有 1.23 m，比輕自動車矮 56 cm。'], 27))
def colors(t, keys, names, col, title):
    out = [head(title, col)]; cw = (W - 12) // 4
    ims = [car(f'{t}_col_{k}', w=cw, pad=.02) for k in keys]
    h = min(i.height for i in ims); row = Image.new('RGB', (W, h + 44), BG); d = ImageDraw.Draw(row)
    for i, im in enumerate(ims):
        x = i * (cw + 4); row.paste(im.crop((0, 0, cw, h)), (x, 0)); f = font(24); tw = d.textlength(names[i], font=f); d.text((x + (cw - tw) / 2, h + 6), names[i], font=f, fill=INK)
    return out + [row, gap(6)]
p += colors('ev15', ['e15_ice', 'pearl', 'e15_sage', 'e15_sand'], ['冰河藍（建議）', '珍珠白', '霧綠', '砂岩米'], BLUE, '小型電動車：車色候選（黑色車頂）')
p += colors('rs15o', ['red', 'r15_sea', 'r15_forest', 'r15_cream'], ['紅（建議）', '海岸藍', '深林綠', '奶油白'], RED, '敞篷小跑車：車色候選')
p.append(foot()); save(stack(p), '2_大小與車色.png')

# ---------- 圖 3：內裝（每台不同） ----------
def ck(n, h=470): return crop_h(fitw(ld(n).convert('RGB'), W), h, .55)
def inset(base, n, w=430, xy=None):
    cl = ld(n).convert('RGB'); bb = cl.getbbox() or (0, 0, cl.width, cl.height); cl = cl.crop((0, 0, cl.width, max(bb[3], 200)))
    cl = cl.resize((w, round(cl.height * w / cl.width)), Image.LANCZOS); b = Image.new('RGB', (cl.width + 8, cl.height + 8), (255, 255, 255)); b.paste(cl, (4, 4))
    base.paste(b, xy or (W - b.width - 14, base.height - b.height - 14)); return base
p = [title_bar('1.5 新車設計預覽③：內裝', '高畫質／極高畫質的車內（駕駛視角）；標準畫質沿用現有的車內家族')]
p.append(head('小型電動車', BLUE, '淺灰布面＋湖水藍飾條'))
p.append(inset(ck('ck_ev15_over', 430), 'cl_ev15'))
p.append(textrows(['一體長螢幕：車速、電量（%）、續航 km、動能回收／出力條（放開油門時條往左＝在充電）', '2 輻方向盤、旋鈕排檔（P R N D B）、平地板＋副駕前置物台、藍色氛圍燈'], 26))
p.append(head('敞篷小跑車', RED, '黑色儀表板＋鞍棕色皮革'))
p.append(inset(ck('ck_rs15_over', 430), 'cl_rs15'))
p.append(textrows(['中間大轉速錶（數位車速在裡面）＋兩側小油錶、水溫錶', '3 輻小徑方向盤、短排檔桿、圓形出風口、棕色縫線；座位很低（眼睛約 1.0 m）'], 26))
p.append(head('10 人座廂型車（已有）', GRAY, '灰色硬塑膠、柱排、攜帶型導航'))
p.append(ck('ck_hiace_main', 300))
p.append(foot()); save(stack(p), '3_內裝.png')

# ---------- 圖 4：規格與玩法總表 ----------
def card(name, col, sub, spec, play):
    parts = [head(name, col, sub), textrows(spec, 26, bullet='', lh=1.36), textrows(play, 26, color=(20, 60, 40), bullet='▶ ', lh=1.36, bg=(232, 245, 238))]
    return stack(parts)
p = [title_bar('1.5 新車設計預覽④：規格與玩法', '寫實、對台灣駕駛有用的特色玩法（提案，請核准或刪減）')]
p.append(card('小型電動車（新）', BLUE, '5 人座｜前驅（前馬達）',
 ['約 1,620 kg（電池在地板、重心低）｜110 kW｜扭力大、過彎穩', '聲音：沒有引擎聲；低速有接近通報音，加速是細的馬達高音'],
 ['放開油門就明顯減速（動能回收，B 檔更強）；雪地回收太強前輪會滑', '起步扭力大：雨天、雪地油門要輕', '很安靜：停車場、市區的行人可能沒注意到你', '電量表：冬天開暖氣、低溫掉得快（續航少 3～4 成）', '停車場、休息站有 CHAdeMO 快充（約 30 分鐘充到 80%）']))
p.append(gap(8))
p.append(card('10 人座廂型車（遊戲已有）', GRAY, '提案：只加玩法',
 ['5.38 × 1.88 × 2.29 m｜約 2.2 t｜後驅／四驅、柴油｜重心高、車身長、轉彎半徑大'],
 ['停車場限高 2.1 m：車高 2.29 m 進不去，看到「高さ制限」要改找平面停車場', '側風：橋上、海邊、隧道出口車身會被吹偏', '煞車要更早、下坡用低檔；轉彎半徑大、內輪差大', '駕駛座在前輪上方：轉彎時機要比小車晚一點']))
p.append(gap(8))
p.append(card('敞篷小跑車（新）', RED, '2 人座｜後驅（沒有四驅）',
 ['約 1,060 kg｜1.5 L 自然進氣約 97 kW｜車輕、轉向靈敏、座位低', '聲音：四缸自然進氣、轉速拉到 7,500 轉的清脆排氣聲；開頂時排氣和風聲更大'],
 ['後驅：雨天、雪地彎中油門太大，車尾會甩出去', '座位低：前面有大車就看不到前方和紅綠燈，車距要拉開', '車頂開／關（停車時才能操作）：開＝風聲大、聽得到救護車；關＝後窗小、盲點大', '底盤低：停車場斜坡、輪擋要慢']))
p.append(gap(8))
p.append(stack([head('需要你決定', (176, 120, 20)), textrows(['1. 10 人座高頂廂型車遊戲裡已經有：只幫它加玩法，還是換一台別的大車（例如露營車）？', '2. 名稱「小型電動車」「敞篷小跑車」可以嗎？主色：電動車冰河藍、小跑車紅？', '3. 小跑車要不要能開關車頂？雪地關卡要不要開放它？', '4. 電動車快充：做成停車場／休息站的小任務，還是只顯示電量？'], 26, bullet='', lh=1.36, bg=(252, 246, 228))]))
p.append(foot()); save(stack(p), '4_規格與玩法.png')
