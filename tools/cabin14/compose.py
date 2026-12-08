# [1.4-CABIN] 每台車的車內預覽（手機直式，每張 ≤1080×1920）＋改前／改後對照
# 用法：python3 tools/cabin14/compose.py（輸出 /home/claude/out14/models，OUT14= 可改）；讀 tools/work/cabin14/（shots.js：now_ultra、now_off、new_ultra）
import os, sys, json
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'bear14'))
RAW = os.path.join(HERE, '..', 'work', 'cabin14')
from board import *
INFO = json.load(open(os.path.join(RAW, 'new_ultra_info.json')))
def ld(n): return Image.open(os.path.join(RAW, n + '.png')).convert('RGB')
NAME = {'kei': '輕自動車（黃牌）', 'aqua': '小型油電掀背', 'fit': '小型掀背', 'yaris': '小型休旅', 'prius': '油電轎車', 'forester': '常時四驅休旅',
 'freed': '小型保母車（6–7 人）', 'sienta': '小型保母車（7 人）', 'noah': '中型保母車（7–8 人）', 'serena': '中型保母車（8 人）', 'alphard': '大型豪華保母車',
 'hiace': '10 人座廂型車', 'ryusei': '流星 RYUSEI（未來電動超跑）', 'hokushin': '北辰 HOKUSHIN（雪原探查概念車）'}
FEAT = {
 'kei': ['儀表：儀表板正中央的數位儀表', '方向盤：3 輻細框', '中控：7 吋嵌入式', '排檔：儀表板排檔', '配色：灰＋米白雙色、布質 A 柱', 'A 柱前有三角窗、擋風玻璃直立'],
 'aqua': ['儀表：方向盤後的小數位螢幕', '方向盤：3 輻銀飾', '中控：10.5 吋懸浮螢幕', '排檔：旋鈕', '配色：深灰＋藍灰布面、藍色氛圍燈', '擋風玻璃很斜'],
 'fit': ['儀表：細長數位條', '方向盤：2 輻', '中控：9 吋懸浮螢幕', '排檔：中央直排桿', '配色：深灰＋米白布面儀表板', '超細 A 柱＋三角窗'],
 'yaris': ['儀表：有遮罩的全數位儀表（橘色）', '方向盤：3 輻平底', '中控：8 吋平板式', '排檔：中央直排桿（皮套）', '配色：黑＋橘色飾條', '厚實的儀表板'],
 'prius': ['儀表：遠置小儀表＋抬頭顯示（HUD）', '方向盤：3 輻小徑白飾', '中控：12.3 吋寬螢幕', '排檔：小搖桿', '配色：黑＋白色飾條、藍色氛圍燈', '座位低、擋風玻璃最斜'],
 'forester': ['儀表：雙圓錶運動型', '方向盤：3 輻粗框、紅縫線', '中控：直立式大螢幕', '排檔：中央直排桿', '配色：黑＋銀飾＋紅縫線', '座位高'],
 'freed': ['儀表：細長數位', '方向盤：3 輻', '中控：9 吋嵌入式', '排檔：儀表板排檔', '配色：卡其布面＋木色飾條', '兩層置物台、大三角窗'],
 'sienta': ['儀表：圓形顯示（方圓外框）', '方向盤：2 輻白飾', '中控：10.5 吋懸浮螢幕', '排檔：儀表板排檔', '配色：灰白＋橘色飾條', '圓形出風口'],
 'noah': ['儀表：12.3 吋寬螢幕', '方向盤：3 輻銀飾', '中控：10.5 吋懸浮螢幕', '排檔：儀表板排檔', '配色：全黑鋼琴烤漆＋鍍鉻條', '大三角窗、座位高'],
 'serena': ['儀表＋導航：一片長螢幕', '方向盤：3 輻、下半淺色', '排檔：按鈕（P R N D B）', '配色：暖灰＋米白布面、綠色飾條', '大三角窗、座位高'],
 'alphard': ['儀表：雙圓錶（香檳金框）＋HUD', '方向盤：4 輻木紋＋皮革', '中控：寬螢幕', '排檔：儀表板排檔（木紋頭）', '配色：米色皮革＋木紋＋類比時鐘', '琥珀氛圍燈'],
 'hiace': ['儀表：類比車速＋油錶', '方向盤：4 輻大圈、接近平放', '中控：吸盤式攜帶型導航＋收音機', '排檔：方向盤柱排', '配色：灰色硬塑膠、文件托盤', '坐在前輪上方、擋風玻璃幾乎垂直'],
 'ryusei': ['1.3 已有專屬車內，這次不變：細長儀表板、跨中間的長條螢幕、橘色氛圍燈、上下壓扁的方向盤'],
 'hokushin': ['1.3 已有專屬車內，這次不變：白色系、長條螢幕、金色氛圍燈、兩輻方向盤']}
ORDER = ['kei', 'aqua', 'fit', 'yaris', 'prius', 'forester', 'freed', 'sienta', 'noah', 'serena', 'alphard', 'hiace', 'ryusei', 'hokushin']
IH = 386
def block(car):
    main = fitw(ld(f'new_ultra_{car}_main'), W); main = main.crop((0, main.height - IH - 8, W, main.height - 8))
    ov = fitw(ld(f'new_ultra_{car}_over'), 360); ov = ov.crop((0, 8, 360, ov.height - 4))
    main.paste(ov, (10, IH - ov.height - 10)); d = ImageDraw.Draw(main); d.rectangle([9, IH - ov.height - 11, 371, IH - 9], outline=(255, 255, 255), width=3)
    tag(main, '整個儀表板', 22, (40, 46, 56), (16, IH - ov.height - 6))
    hd = Image.new('RGB', (W, 58), (230, 233, 238)); dh = ImageDraw.Draw(hd); dh.text((PAD, 8), NAME[car], font=font(34), fill=NAVY)
    eye = INFO.get(car, {}).get('eye')
    if eye: t = f'眼睛離地約 {eye:.2f} m'; dh.text((W - PAD - dh.textlength(t, font=font(26, 'Regular')), 16), t, font=font(26, 'Regular'), fill=SUB)
    ft = textrows(['｜'.join(FEAT[car])], 25, INK, 1.36, '')
    return stack([hd, main, ft])
pages = [ORDER[0:3], ORDER[3:6], ORDER[6:9], ORDER[9:12], ORDER[12:14]]
for i, pg in enumerate(pages):
    t2 = '高畫質／極高的車內視角（遊戲畫面，白天）；左下小圖＝往後拉看整個儀表板（只為了看排檔，遊戲裡看不到這個角度）'
    im = stack([title_bar(f'每台車的車內（{i + 1}/5）', ''), textrows([t2], 24, SUB, 1.35, ''), *[block(c) for c in pg], foot()])
    save(im, f'內裝{i + 1}_{"_".join(pg)}.png')

# 改前／改後對照
def pair(car):
    a = fitw(ld(f'now_ultra_{car}_main'), 534); b = fitw(ld(f'new_ultra_{car}_main'), 534)
    im = Image.new('RGB', (W, a.height + 50), BG); d = ImageDraw.Draw(im); d.text((PAD, 6), NAME[car], font=font(30), fill=NAVY)
    im.paste(a, (0, 50)); im.paste(b, (W - 534, 50)); return im
lab = Image.new('RGB', (W, 56), BG); d = ImageDraw.Draw(lab)
d.text((200, 4), '改前', font=font(40), fill=RED); d.text((W - 534 + 200, 4), '改後', font=font(40), fill=GRN)
std = []
for c in ['kei', 'prius', 'sienta', 'hiace']: std.append(fitw(ld(f'now_off_{c}_main'), 267))
sg = Image.new('RGB', (W, std[0].height), BG)
for k, s in enumerate(std): sg.paste(s, (k * 271, 0))
im = stack([title_bar('車內：改前／改後', '高畫質／極高（大部分手機預設）'),
 textrows(['改前：12 台一般車在高畫質以上共用同一套車內（只有座位高低不同）；只有流星、北辰有自己的。', '改後：每台車自己的儀表板形狀、儀表、方向盤、中控螢幕、排檔、A 柱與三角窗、擋風玻璃角度、配色材質、座位高度。'], 26),
 lab, *[pair(c) for c in ['kei', 'prius', 'alphard', 'hiace']],
 textrows(['標準畫質：1.0 起就有 8 種家族的車內（顏色、儀表、方向盤本來就不同，下圖是現在的樣子），保留；這次只把座位高度一起改。細節（縫線、HUD、氛圍燈、木紋）只在高畫質以上。'], 25),
 sg, foot()], 4)
save(im, '內裝0_改前改後對照.png')
