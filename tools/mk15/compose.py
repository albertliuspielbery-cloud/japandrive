# [1.5-MONKEY] 猴子預覽圖（手機直式，每張 ≤1080×1920）
# 用法：python3 tools/mk15/compose.py（讀 tools/work/mk15/，輸出 /home/claude/out15/monkey，OUT15= 可改）
import os, sys, json
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'bear14'))
os.environ.setdefault('OUT14', os.environ.get('OUT15', '/home/claude/out15/monkey'))
import board
from board import *
from PIL import Image, ImageDraw
board.DATE = '2026-12-10'
RAW = os.path.join(HERE, '..', 'work', 'mk15')
TRI = json.load(open(os.path.join(RAW, 'info.json')))['tri']
def ld(n, mode='RGB'): return Image.open(os.path.join(RAW, n + '.png')).convert(mode)
def onwhite(n, sz):
    im = ld(n, 'RGBA').resize((sz, sz), Image.LANCZOS); bg = Image.new('RGB', (sz, sz), (255, 255, 255)); bg.paste(im, (0, 0), im); return bg
def cap(im, txt, size=26):
    c = Image.new('RGB', (im.width, im.height + size + 22), BG); c.paste(im, (0, 0)); d = ImageDraw.Draw(c); f = font(size)
    d.text(((im.width - d.textlength(txt, font=f)) // 2, im.height + 8), txt, font=f, fill=INK); return c

# ① 模型與三種動作
g = tag(crop_h(fitw(ld('studio_group'), W), 470, .52), '三種動作：坐、四腳走、跳開')
r1 = row([tag(crop_h(fitw(ld('studio_walk_q34'), 1600), 900, .5).resize((800, 450)), '走（近看臉）', 30), tag(crop_h(fitw(ld('studio_sit_q34'), 1600), 900, .5).resize((800, 450)), '坐（頭轉向車）', 30)])
r2 = row([tag(crop_h(fitw(ld('studio_leap_side'), 1600), 900, .5).resize((800, 450)), '跳開（側面）', 30), tag(crop_h(fitw(ld('studio_walk_side_lo'), 1600), 900, .5).resize((800, 450)), '標準畫質', 30, (60, 66, 76))])
tri = f"效能：高畫質每隻約 {TRI['quad']:,}（走／跳）／{TRI['sit']:,}（坐）三角形，標準畫質約 {TRI['quad_lo']:,}／{TRI['sit_lo']:,}；整群猴子共用 3 個 draw call（走、坐、地面影子各一個 InstancedMesh），沒有猴子時 0 個。"
im = stack([title_bar('日本獼猴（ニホンザル）模型', '預覽｜遊戲引擎渲染（three.js＋遊戲材質）｜原創寫實模型'), g, r1, r2,
            textrows(['外觀：灰褐色毛（背深、腹淺）、紅色的臉（眼睛周圍較暗）、小耳朵藏在毛裡、短尾巴上翹、紅屁股；成猴身長約 55 cm，一群裡有小猴（體型約 7 成）。',
                      '動作：坐在護欄／路邊（頭會轉向車子）、四腳走過馬路（前後腳交替、膝肘會彎）、車子逼近時跳開（前腳前伸、後腳後蹬，落地後走進林子）。',
                      tri], 29), foot()], 8)
save(im, '猴子1_模型與三種動作.png')

# ② 路上情境
def rd(n, t, h=400, cy=.55): return tag(crop_h(fitw(ld(n), W), h, cy), t)
rl = row([tag(fitw(ld('road_lo'), 800), '標準畫質', 30, (60, 66, 76)), tag(fitw(ld('road_mix'), 800), '遊戲追車視角', 30)])
im = stack([title_bar('猴子在路上（情境預覽）', '先放在富士關的秋天山路試；實際位置由日光いろは坂路線決定'),
            rd('road_rail', '坐在護欄上：頭轉向車子', 400, .5), rd('road_close', '一隻接一隻走過馬路', 400, .52), rd('road_leap', '車子太快逼近：猴子跳開', 400, .5), rl,
            textrows(['教練：「前方路上有猴子：慢慢停，等牠走開」「不要開窗、不要餵：日光禁止餵猴」。',
                      '拿 A：經過猴子時速 15 以下；開太快猴子會被嚇得跳開（教練提醒），撞到算事故（路線關卡失敗）。路上的車流也會停下來等。'], 29), foot()], 8)
save(im, '猴子2_路上情境.png')

# ③ 號誌與告示牌
S = 240
signs = row([cap(onwhite('sign_tsuR', S), '右つづら折りあり'), cap(onwhite('sign_tsuL', S), '左つづら折りあり'),
             cap(onwhite('sign_oldMonkey', S), '改前：猴子像人形'), cap(onwhite('sign_monkey', S), '改後：四腳的猴子')], 8)
gal = row([ld('gallery_j_tsuR'), ld('gallery_j_monkey')], 8)
bd = ld('sign_board').resize((380, 475), Image.LANCZOS)
bx = Image.new('RGB', (W, 495), BG); bx.paste(bd, (PAD, 10)); d = ImageDraw.Draw(bx); y = 30; x = PAD + 400
for ln, sz, col in [('路邊告示牌（原創設計）', 36, INK), ('サルに エサを与えないで！', 30, RED), ('日文為主，下面一行英文；', 27, SUB),
                    ('木框、紅白配色，中間是', 27, SUB), ('「猴子＋香蕉」的禁止圖。', 27, SUB), ('路線代理可以放在路邊', 27, SUB), ('（mk15PutBoard），', 27, SUB), ('不放進號誌圖鑑。', 27, SUB)]:
    d.text((x, y), ln, font=font(sz, 'Bold' if sz > 28 else 'Regular'), fill=col); y += int(sz * 1.6)
im = stack([title_bar('號誌圖鑑新增＋禁止餵猴告示牌', '「つづら折り」（警戒標識 206）、動物注意（214の2）猴子版｜原創繪製'), signs,
            textrows(['圖鑑裡的樣子（中文）：'], 28, INK, bullet=''), gal, bx,
            textrows(['つづら折り：黃色菱形、連續三個急彎的箭頭（右＝第一個彎往右）；圖鑑第 5 欄跟台灣比較，標「台灣」。',
                      '猴子：路上的「サル注意」標誌和圖鑑都換成四腳走的猴子（拱背、圓頭、長手臂、短尾）；第 5 欄不是跟台灣比較，標「重點」。'], 28), foot()], 8)
save(im, '猴子3_號誌與告示牌.png')

# ④ 細修對照（改前＝tools/work/mk15/before/，用改前的打包拍；改後＝tools/work/mk15/）
BEF = os.path.join(RAW, 'before'); TB = json.load(open(os.path.join(BEF, 'info.json')))['tri']
def ldb(n): return Image.open(os.path.join(BEF, n + '.png')).convert('RGB')
def cell(im, h=292, cy=.5): return crop_h(fitw(im, 537), h, cy)
def strip(l, r):
    im = Image.new('RGB', (W, 44), (226, 229, 234)); d = ImageDraw.Draw(im); f = font(25)
    d.text((14, 7), l, font=f, fill=(96, 104, 116)); d.text((543 + 14, 7), r, font=f, fill=INK); return im
def pair(n, t, cy=.5): return stack([strip('改前', '改後：' + t), row([cell(ldb(n), cy=cy), cell(ld(n), cy=cy)], 6)])
ph = stack([strip('改後：起跳（前腳收、後腳蹬）', '改後：落地前（前腳往下伸）'), row([cell(ld('studio_leap_take'), cy=.42), cell(ld('studio_leap_land'), cy=.42)], 6)])
pct = lambda a: f"{TB[a]:,}→{TRI[a]:,}（+{(TRI[a] - TB[a]) * 100 / TB[a]:.0f}%）"
im = stack([title_bar('猴子細修：改前／改後', '毛的質感、臉部細節、坐姿手腳、跳開姿勢｜遊戲引擎渲染'),
            pair('studio_face', '眉骨、褐眼、鼻樑、嘴、頰毛'), pair('studio_sit_side', '手搭膝蓋、手掌下垂、腳趾分開'),
            pair('studio_leap_side', '空中前腳彎（不像飛撲）', cy=.42), ph,
            textrows([f"坐姿：一手前臂搭在膝蓋上、手掌往下垂，另一手撐在前面地上（有拇指），腳掌長、大拇趾分開。跳開分三段：起跳後腳蹬、空中前腳彎、落地前前腳往下伸。",
                      f"毛：材質裡加細毛絲明暗（遠了自動淡掉、不閃）和輪廓毛邊；高畫質四肢輪廓毛毛的。同一個 shader，簡報頁預熱，開車中不編譯。",
                      f"三角形（每隻）：高畫質 走 {pct('quad')}、坐 {pct('sit')}；標準 走 {pct('quad_lo')}、坐 {pct('sit_lo')}。draw call 不變（整群 3 個）。"], 26), foot()], 6)
save(im, '猴子4_細修對照.png')
