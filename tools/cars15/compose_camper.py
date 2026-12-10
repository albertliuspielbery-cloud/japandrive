# [1.5-CARS] 露營車設計預覽（手機直式，每張 ≤1080×1920，繁體中文）
# 用法：python3 tools/cars15/compose_camper.py（讀 tools/work/cars15/raw_camper/，CAMPER=1 render.js studio＋cabin 的輸出；寫到 /home/claude/out15/cars/camper/）
import os, sys, json
HERE = os.path.dirname(os.path.abspath(__file__))
os.environ['OUT14'] = os.environ.get('OUT15C', '/home/claude/out15/cars/camper')
sys.path.insert(0, os.path.join(HERE, '..', 'bear14'))
import board
from board import *
from PIL import Image, ImageDraw
board.DATE = '2026-12-10'
RAW = os.path.join(HERE, '..', 'work', 'cars15', 'raw_camper')
INFO = json.load(open(os.path.join(RAW, 'info.json')))
TEAL = (30, 120, 116); GRAY = (96, 104, 116); RED2 = (214, 40, 40); ORG = (200, 120, 30)
def ld(n): return Image.open(os.path.join(RAW, n + '.png'))
def car(n, w=W, h=None, pad=.04):
    im = ld(n).convert('RGBA'); x0, y0, x1, y1 = im.getbbox(); px = int((x1 - x0) * pad); py = int((y1 - y0) * pad)
    im = im.crop((max(0, x0 - px), max(0, y0 - py), min(im.width, x1 + px), min(im.height, y1 + py)))
    im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    bg = Image.new('RGB', im.size, (236, 238, 241)); bg.paste(im, (0, 0), im)
    if h and bg.height > h:   # 太高：縮到框裡、左右置中（不裁掉車頂或輪子）
        im2 = im.resize((round(im.width * h / im.height), h), Image.LANCZOS); bg = Image.new('RGB', (w, h), (236, 238, 241)); bg.paste(im2, ((w - im2.width) // 2, 0), im2)
    elif h and bg.height < h:
        b2 = Image.new('RGB', (w, h), (236, 238, 241)); b2.paste(bg, (0, (h - bg.height) // 2)); bg = b2
    return bg
def head(txt, col, sub=''):
    im = Image.new('RGB', (W, 64), col); d = ImageDraw.Draw(im); d.text((PAD, 8), txt, font=font(38), fill=(255, 255, 255))
    if sub: d.text((PAD + d.textlength(txt, font=font(38)) + 18, 20), sub, font=font(26, 'Regular'), fill=(225, 232, 240))
    return im
def gap(h=8, col=BG): return Image.new('RGB', (W, h), col)

# ---------- 圖 1：外觀 ----------
p = [title_bar('1.5 露營車設計預覽①：外觀', '星光工作室原創造型（沒有品牌標誌）｜遊戲引擎即時畫面')]
p.append(head('露營車（6 人座）', TEAL, '小貨車底盤＋居住車廂（キャブコン）'))
p.append(tag(car('camper_f34', h=560), '前 3/4（左側＝上下車的門，靠人行道）', 28)); p.append(gap(4))
p.append(tag(car('camper_r34', h=520), '後 3/4（爬梯、備胎、直立尾燈）', 28)); p.append(gap(4))
p.append(tag(car('camper_side', h=380), '右側', 28))
p.append(textrows(['車廂比駕駛艙寬、還延伸到駕駛艙上方（床鋪），後懸很長：這些就是開露營車要注意的地方。',
                   '白色車身＋原創波浪色帶（湖水綠＋沙色）；車頂冷氣、天窗，左側收納式遮陽棚。'], 27))
p.append(foot()); save(stack(p), '1_外觀.png')

# ---------- 圖 2：大小比較（限高線）＋車色 ----------
PPM = 92; S = PPM / 150.0
NAME = {'kei': '輕自動車', 'yaris': '小型休旅', 'alphard': '大型豪華保母車', 'hiace': '10 人座廂型車', 'camper': '露營車（新）'}
def lineup(keys):
    ims = [ld('dim_' + k).convert('RGBA') for k in keys]; ims = [i.resize((round(i.width * S), round(i.height * S)), Image.LANCZOS) for i in ims]
    H = max(i.height for i in ims); ground = H - round(.05 * PPM)
    row = Image.new('RGB', (W, H + 86), (250, 250, 251)); d = ImageDraw.Draw(row)
    gapx = (W - 40 - sum(i.width for i in ims)) // max(1, len(ims) - 1) if len(ims) > 1 else 0; x = 20 if len(ims) > 1 else (W - ims[0].width) // 2
    for yv, col, lab in [(2.1, RED2, '停車場常見限高 2.1 m'), (3.0, ORG, '3.0 m')]:
        yy = ground - round(yv * PPM)
        for xx in range(0, W, 22): d.line([(xx, yy), (xx + 12, yy)], fill=col, width=3)
        d.text((24, yy - 34) if yv < 3 else (W - 130, yy + 6), lab, font=font(25), fill=col)
    d.line([(0, ground), (W, ground)], fill=(150, 156, 164), width=2)
    for k, im in zip(keys, ims):
        row.paste(im, (x, H - im.height), im); D = INFO['dims'][k]; c = TEAL if k == 'camper' else INK
        d.text((x + 4, ground + 8), NAME[k], font=font(26), fill=c); d.text((x + 4, ground + 44), f"長 {D['len']:.2f}｜高 {D['h']:.2f} m", font=font(23, 'Regular'), fill=SUB)
        x += im.width + gapx
    return row
p = [title_bar('1.5 露營車設計預覽②：大小與車色', '同一比例的側面（每格 1 m ≈ 92 像素）；高度含車頂冷氣')]
p += [lineup(['kei', 'yaris']), gap(4), lineup(['alphard', 'hiace']), gap(4), lineup(['camper'])]
p.append(textrows(['露營車高約 3.1 m、寬 2.05 m：比 10 人座廂型車再高 80 cm、寬 17 cm。立體／地下停車場、速食店得來速、加油站和投幣式停車場的柵欄都可能過不去。',
                   '一般道路的車輛限高是 3.8 m，比較低的橋下、隧道會掛「高さ制限」標誌。'], 26))
def colors(keys, names):
    out = [head('車色候選（車廂和駕駛艙一起換色，色帶固定）', TEAL)]; cw = (W - 12) // 4
    ims = [car(f'camper_col_{k}', w=cw, pad=.02) for k in keys]; h = min(i.height for i in ims)
    row = Image.new('RGB', (W, h + 44), BG); d = ImageDraw.Draw(row)
    for i, im in enumerate(ims):
        x = i * (cw + 4); row.paste(im.crop((0, 0, cw, h)), (x, 0)); f = font(24); tw = d.textlength(names[i], font=f); d.text((x + (cw - tw) / 2, h + 6), names[i], font=f, fill=INK)
    return out + [row]
p += colors(['pearl', 'e15_sand', 'silver', 'e15_sage'], ['珍珠白（建議）', '砂岩米', '銀', '霧綠'])
p.append(foot()); save(stack(p), '2_大小與車色.png')

# ---------- 圖 3：內裝（駕駛艙＋居住區配置） ----------
def ck(n, h=470, cy=.55): return crop_h(fitw(ld(n).convert('RGB'), W), h, cy)
def plan():
    # 居住區配置圖（俯視，車頭朝右）：比例 1 m ≈ 190 px
    M = 190; L, Wd = 4.99, 2.05; im = Image.new('RGB', (W, 520), (250, 250, 251)); d = ImageDraw.Draw(im)
    ox, oy = (W - L * M) / 2, 60; X = lambda z: ox + (z + 2.55) * M; Y = lambda x: oy + (Wd / 2 - x) * M
    d.text((PAD, 12), '居住區配置（俯視，車頭朝右；左側＝入口門）', font=font(28), fill=INK)
    d.rounded_rectangle([X(-2.55), Y(Wd / 2), X(1.02), Y(-Wd / 2)], 18, outline=(120, 128, 138), width=4, fill=(242, 238, 230))
    d.rounded_rectangle([X(1.02), Y(.85), X(2.44), Y(-.85)], 26, outline=(120, 128, 138), width=4, fill=(228, 232, 236))
    def zone(z0, z1, x0, x1, col, txt, sub=''):
        d.rounded_rectangle([X(z0), Y(x1), X(z1), Y(x0)], 10, fill=col, outline=(90, 96, 104), width=2)
        cx, cy = (X(z0) + X(z1)) / 2, (Y(x1) + Y(x0)) / 2; f = font(24); tw = d.textlength(txt, font=f)
        d.text((cx - tw / 2, cy - (24 if sub else 14)), txt, font=f, fill=INK)
        if sub: f2 = font(20, 'Regular'); tw2 = d.textlength(sub, font=f2); d.text((cx - tw2 / 2, cy + 6), sub, font=f2, fill=SUB)
    zone(1.15, 2.3, -.8, -.05, (210, 222, 232), '駕駛', '右駕'); zone(1.15, 2.3, .05, .8, (210, 222, 232), '副駕')
    zone(-.45, .95, -.98, .2, (232, 214, 184), '餐桌座位', '4 座（有安全帶）→ 可變床')
    zone(-1.25, -.45, .35, .98, (214, 230, 214), '入口門'); zone(-.45, .95, .35, .98, (238, 226, 206), '廚房', '流理台・冰箱')
    zone(-2.5, -1.3, -.98, .98, (226, 216, 236), '後床', '1 人・下方收納'); zone(-1.25, -.5, -.98, .2, (236, 236, 236), '衣櫃・收納')
    d.text((X(1.1), Y(-.98) + 12), '駕駛艙上方：床鋪 2 人（虛線）', font=font(22, 'Regular'), fill=SUB)
    for xx in range(int(X(1.02)), int(X(2.3)), 18): d.line([(xx, Y(.98) - 6), (xx + 9, Y(.98) - 6)], fill=(90, 96, 104), width=3)
    return im
p = [title_bar('1.5 露營車設計預覽③：內裝', '駕駛艙＝小貨車（坐在前輪上方、眼睛約 2.0 m 高）；居住區是設計示意')]
p.append(head('駕駛艙', TEAL, '暖灰＋淺木紋、類比車速錶＋油錶、4 輻大方向盤'))
p.append(ck('ck_camper_over', 430)); p.append(ck('ck_camper_main', 300, .62))
p.append(textrows(['眼睛高度約 2.0 m（10 人座廂型車約 1.8 m、小型休旅約 1.25 m）：看得遠，但車頭正前方、左前方下面看不到，起步前要確認。'], 26))
p.append(plan())
p.append(textrows(['乘車 6 人（駕駛艙 2＋餐桌座位 4，都有安全帶），睡 5 人；開車時後面的人一定要坐在有安全帶的位置。'], 26))
p.append(foot()); save(stack(p), '3_內裝.png')

# ---------- 圖 4：規格、駕照限制、玩法 ----------
def card(name, col, sub, spec, play, pbg=(232, 245, 238), pcol=(20, 60, 40), bullet='▶ '):
    return stack([head(name, col, sub), textrows(spec, 26, bullet='', lh=1.36), textrows(play, 26, color=pcol, bullet=bullet, lh=1.36, bg=pbg)])
p = [title_bar('1.5 露營車設計預覽④：規格、駕照、玩法', '寫實、對台灣駕駛有用的特色玩法（提案，請核准或刪減）')]
p.append(card('規格方向', TEAL, '後驅／四驅、2.8 L 柴油渦輪',
 ['4.99 × 2.05 × 約 3.1 m（含冷氣）｜軸距 2.55 m｜後懸約 1.4 m', '車重約 3.0 t、車輛總重約 3.35 t（< 3.5 t）｜重心很高｜乘車 6 人、睡 5 人', '聲音：柴油引擎（比廂型車低沉）＋車廂家具「喀啦喀啦」的晃動聲（顛簸時）'],
 ['重心高：彎道要比廂型車更慢，打方向要慢慢來', '很重：煞車距離比小型休旅長很多，下坡用低檔'], ))
p.append(gap(6))
p.append(card('駕照限制（遊戲說明＋選車提醒）', RED2, '台灣駕照＋日文譯本',
 ['台灣「小型車」駕照只能開：乘車定員 9 人以下、車輛總重 3,500 kg 以下的車（日本 JAF 譯本說明）。日本的普通免許也是「總重未滿 3.5 t」。',
  '這台露營車 6 人座、總重約 3.35 t，可以開；但有些大型露營車總重超過 3.5 t，台灣駕照不能開。租車時看車檢證的「車両総重量」和「乗車定員」。'],
 ['選這台時提醒一次：「租露營車先確認：乘車 9 人以下、總重 3.5 噸以下」'], pbg=(252, 236, 232), pcol=(120, 30, 20)))
p.append(gap(6))
p.append(card('特色玩法提案', GRAY, '',
 [],
 ['車高約 3.1 m：看到「高さ制限」標誌、立體停車場入口要改走，找大型車／露營車可停的平面停車場',
  '側風：橋上、海邊、隧道出口吹偏；高速公路巡航 80 km/h 以下（租車常貼這個提醒）',
  '後懸很長：轉彎、出停車格時車尾往外掃；倒車要看車尾，不要碰到牆',
  '車廂比車頭寬：窄路會車、路邊樹枝和招牌要留空間',
  '道の駅：可以休息、小睡，但不能擺桌椅、炊事；過夜找 RV パーク或露營場']))
p.append(gap(6))
p.append(stack([head('需要你決定', (176, 120, 20)), textrows(['1. 名稱「露營車（6 人座）」、主色珍珠白＋湖水綠色帶可以嗎？',
  '2. 要不要做「找得到的停車場」小任務（限高 2.1 m 的立體停車場進不去）？還是只在路上加限高標誌＋教練提醒？',
  '3. 驅動：後驅／四驅都給（北海道多四驅），可以嗎？完整版或一般車款？'], 26, bullet='', lh=1.36, bg=(252, 246, 228))]))
p.append(foot()); save(stack(p), '4_規格駕照玩法.png')
