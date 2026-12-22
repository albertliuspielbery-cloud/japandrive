# [1.6.1-CRASH] 改前／改後對照圖（直式 1080 寬、手機看）：python3 tools/crash161/compose.py [輸出資料夾]
# 讀 tools/work/crash161/raw/before_*.png、after_*.png（430×932 @2x），左右並排
import os, sys
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__))
RAW = os.path.join(HERE, '..', 'work', 'crash161', 'raw')
OUT = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/out161/crash'
os.makedirs(OUT, exist_ok=True)
FD = os.environ.get('CJK_FONT_DIR', '/usr/share/fonts/opentype/noto')
fB = lambda s: ImageFont.truetype(os.path.join(FD, 'NotoSansCJK-Bold.ttc'), s, index=3)
fR = lambda s: ImageFont.truetype(os.path.join(FD, 'NotoSansCJK-Regular.ttc'), s, index=3)
SC = [('car', '1 追撞（時速約 19，撞完 0.3 秒）', ['（拍攝時把前車藏起來才看得到車頭）', '改後：鏡頭往前頓一下；漆片、玻璃屑噴出（2 秒內消失）；', '車頭往內縮（左前角較多）、頭燈碎裂紋、擦傷；', '塑膠碎裂聲＋玻璃叮叮聲；右上角車損圖示前方變色。']),
      ('rail', '2 擦撞護欄（時速 44、約 17°，車前往回看）', ['改後：護欄金屬「嗡」聲、漆片和碎石噴出、車角輕微擦傷，', '右上角車損圖示變色。護欄彎折、火花原本就有。']),
      ('snow', '3 擦撞雪牆（時速 38、角度約 24°）', ['改後：雪粉一團揚起、雪塊滾落（3 秒內消失）、', '「噗」的悶聲；雪是軟的，車損只算三成。']),
      ('heavy', '4 重撞（時速 34，左前角）：撞擊角特寫', ['改後：撞擊角往內縮約 0.3 m、葉子板皺成幾道折線、', '引擎蓋拱起、前緣翹起；保險桿脫鉤下垂約 10 cm；', '頭燈碎裂缺角（露出灰色燈座）；撞擊區大片擦傷（灰底漆＋', '銀色刮痕）；左前輪外傾約 7 度；碰撞範圍跟著變短。']),
      ('mid', '4b 中度撞擊（時速 22，左前角）：同角度', ['改後：凹得比重撞淺（內縮約 0.18 m）、有擦傷和小皺摺、', '頭燈碎裂紋（沒有缺角）；車損圖示前方橘色、重撞是紅色。']),
      ('deer', '5 撞到動物（不血腥）', ['改後：鹿不再被拋飛翻滾，改成在原地慢慢倒下；', '畫面變暗＋「嚴重事故」提示＋警示音，告訴你該怎麼做。', '沒有血、沒有誇張動作。撞到行人同樣處理（打 119／110）。']),
      ('result', '6 結果頁：車損程度', ['改後：成績下面多一張「車損」卡：小車形圖示、', '程度（輕微／中度／嚴重）、哪一區壞了、實際上該怎麼處理。'])]
for key, title, notes in SC:
    a, b = os.path.join(RAW, 'before_' + key + '.png'), os.path.join(RAW, 'after_' + key + '.png')
    if not (os.path.exists(a) and os.path.exists(b)):
        print('skip', key); continue
    A, B = Image.open(a).convert('RGB'), Image.open(b).convert('RGB')
    W = 1080; cw = 532; gap = W - cw * 2
    A = A.resize((cw, round(A.height * cw / A.width)), Image.LANCZOS); B = B.resize((cw, round(B.height * cw / B.width)), Image.LANCZOS)
    hh = 118; lab = 74; nh = 52 * len(notes) + 40
    H = hh + lab + A.height + nh
    im = Image.new('RGB', (W, H), (14, 18, 24)); d = ImageDraw.Draw(im)
    d.text((28, 28), title, font=fB(50), fill=(255, 255, 255))
    for i, (lbl, img, col) in enumerate((('改前', A, (190, 198, 206)), ('改後', B, (255, 210, 0)))):
        x = i * (cw + gap)
        d.rounded_rectangle((x + 10, hh + 8, x + 150, hh + lab - 10), 14, fill=col)
        d.text((x + 34, hh + 9), lbl, font=fB(42), fill=(14, 18, 24))
        im.paste(img, (x, hh + lab))
    if key in ('car', 'rail', 'heavy', 'mid'):
        d.text((W - 28, hh + 20), '（兩邊都藏掉飄雪和白煙）', font=fR(26), fill=(160, 170, 180), anchor='ra')
    y = hh + lab + A.height + 18
    for t in notes:
        d.text((28, y), t, font=fR(34), fill=(220, 226, 232)); y += 52
    p = os.path.join(OUT, key + '_改前改後.png'); im.save(p, optimize=True); print(p, im.size)
