# [1.4-LOOKB] 改前／改後對照圖（每項一張＋效能總表），每張 ≤1080×1920、直式、繁中
# 用法：OUT14=/home/claude/out14/look/after python3 tools/look/compose_after.py [1..6]
# 截圖：tools/look/shots.js（TAG=old 用改前的打包、TAG=new 用改後），效能：tools/work/look/perf_final.json
import os, sys, json
os.environ.setdefault('OUT14', '/home/claude/out14/look/after')
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'bear14'))
from board import *  # noqa
import board as _bd
_bd.DATE = '2026-12-09'
HERE = os.path.dirname(os.path.abspath(__file__))
SH = os.path.join(HERE, '..', 'work', 'look', 'shots')
GRN2 = (30, 150, 90)
PW = (W - 6) // 2

def shot(fn): return Image.open(os.path.join(SH, fn)).convert('RGB')
def panel(fn, h, cy, cap, col):
    im = crop_h(fitw(shot(fn), PW), h, cy); tag(im, cap, 30, col, (10, 10)); return im
def pair(q, name, h=470, cy=.5, note=''):
    a = panel(f'old_{q}_{name}.png', h, cy, '改前', (40, 46, 56)); b = panel(f'new_{q}_{name}.png', h, cy, '改後', GRN2)
    im = Image.new('RGB', (W, h), BG); im.paste(a, (0, 0)); im.paste(b, (PW + 6, 0)); return im
def section(t, sub=''):
    im = Image.new('RGB', (W, 58 if not sub else 92), BG); d = ImageDraw.Draw(im)
    d.rectangle([PAD - 14, 12, PAD - 6, 48], fill=NAVY); d.text((PAD + 6, 6), t, font=font(34), fill=INK)
    if sub: d.text((PAD + 6, 54), sub, font=font(25, 'Regular'), fill=SUB)
    return im
def board(fn, t1, t2, rows, lines):
    parts = [title_bar(t1, t2)]
    for r in rows: parts += r
    parts.append(textrows(lines, size=28)); parts.append(foot())
    im = stack(parts)
    if im.height > MAXH: raise SystemExit((fn, im.size))
    save(im, fn)

def b1():
    board('01_地面影子_改前改後.png', '① 地面影子（所有畫質）', '房子、電線桿、路燈、樹、號誌、販賣機都有影子了，方向跟著太陽',
      [[section('市區路口（高畫質）'), pair('on', 'sh_city', 300, .55)],
       [section('九州・由布院（高畫質，從上面看）'), pair('on', 'sh_kyu34', 300, .6)],
       [section('市區路口（標準畫質也有）'), pair('off', 'sh_city', 300, .55)],
       [section('近看車身確認沒有影子蓋上去'), pair('off', 'sh_carnear', 300, .66)]],
      ['影子一段一段貼著底下「看得到的」地面（路面、人行道、空地、坡），不會浮在半空；車頂、車身、行人、熊、鹿都不會被蓋到。',
       '濃度降 25%，邊緣更柔：靠根部濃、越遠越淡；方向、長度照每一關的太陽，陰天、大雪、雨天變淡，夜裡關掉。',
       '檢查：18 關 × 3 種畫質，看得到的影子離地 ≤ 0.12 m；遊戲畫面逐像素比對車、NPC、行人、熊、鹿，被影子蓋到 0 像素。'])

def b2():
    board('02_方塊房子_改前改後.png', '② 規則關（雪地小鎮）的房子', '標準：新外牆＋彩色鐵皮斜屋頂；高畫質以上：房子套件雪國版',
      [[section('遊戲中（標準畫質）'), pair('off', 'town_game', 440)],
       [section('近看（標準畫質）'), pair('off', 'town_near', 440)],
       [section('近看（高畫質）'), pair('on', 'town_near', 440)]],
      ['標準：窗框、窗台、雨淋板、冷氣、雨遮畫進外牆貼圖；屋頂有出簷、封簷板、積雪和雪庇，每棟顏色不同（draw call 不變）。',
       '高畫質：住宅／商店套件，屋頂與朝上的面積雪、灯油タンク、門口雪堆、冰柱；原本的方塊留著當碰撞，看到的都在原本佔地內。'])

def b3():
    board('03_雪地樹_改前改後.png', '③ 雪地的針葉樹', '標準：樹冠邊緣更不規則、上積雪下暗；高畫質：45 m 內換高細節版',
      [[section('近看（高畫質）'), pair('on', 'tree_nearR', 440)],
       [section('遊戲中（標準畫質）'), pair('off', 'tree_game', 440)],
       [section('遊戲中（高畫質・輕井澤）'), pair('on', 'tree_kz', 440)]],
      ['標準：每層下緣不規則、往下垂，朝上的面積雪、朝下的面暗（三角形數不變）。',
       '高畫質以上：45 m 內的樹借到一個近景群組畫高細節版（每層 10～14 根枝、上雪下暗綠），+1 個 draw call；樹幹同一根，碰撞不變。'])

def b4():
    board('04_ETC_改前改後.png', '④ 高速公路關的 ETC', '白色方塊 → 鋼構雨棚、收費亭、安全島、緩衝筒、車道燈號',
      [[section('遊戲中（高畫質）'), pair('on', 'etc_game', 440)],
       [section('近看（高畫質）'), pair('on', 'etc_near', 440)],
       [section('遊戲中（標準畫質）'), pair('off', 'etc_game', 440)]],
      ['收費亭的佔地跟原本一樣（碰撞照舊）；安全島照舊低於 0.8 m；雨棚、門架都在 2.5 m 以上。',
       '原本 9 個方塊網格 → 5 個（所有畫質），這一段 draw call 少 4。'])

def b5():
    board('05_隧道_休息站_改前改後.png', '⑤ 隧道內壁、高速公路的休息站', '隧道：面板、接縫、風扇、消防栓、緊急電話；PA：休憩所建築',
      [[section('白川鄉的隧道（高畫質）'), pair('on', 'tun_near', 440)],
       [section('雨天夜間的隧道（高畫質）'), pair('on', 'tun_rain', 440)],
       [section('高速公路關的 PA（高畫質）'), pair('on', 'pa_near', 440)]],
      ['隧道設備併進原本的內壁網格，不加 draw call；PA 建築放在車開不到的地方（離路 16 m 以上），停車格白線 8 個網格併成 1 個。'])

def b6():
    P = json.load(open(os.path.join(HERE, '..', 'work', 'look', 'perf_final.json')))
    NM = {'free': '自由練習', 'endless': '無限雪路', 'karuizawa': '輕井澤', 'sapporo': '札幌', 'rules': '規則關', 'citysnow': '市區大雪', 'mtnsnow': '山路大雪', 'okinawa': '沖繩',
          'biei': '美瑛', 'gifu': '白川鄉', 'kyushu': '九州', 'hwy': '高速公路', 'city': '市區路口', 'park': '停車場', 'rain': '雨天夜間', 'fuji': '富士', 'kyoto': '京都'}
    im = Image.new('RGB', (W, 1500), BG); d = ImageDraw.Draw(im); y = 14
    fH, fR, fB = font(23), font(22, 'Regular'), font(23)
    cols = [PAD, 210, 300, 470, 560, 730, 820]
    heads = ['關卡', '標準 call', '三角形(千)', '高畫質 call', '三角形(千)', '極高 call', '三角形(千)']
    d.rectangle([PAD - 10, y - 4, W - PAD + 10, y + 40], fill=NAVY)
    xs = [PAD, 178, 318, 478, 618, 778, 918]
    for x, h in zip(xs, heads): d.text((x, y), h, font=fH, fill=(255, 255, 255))
    y += 50
    rows = {q: {r[0]: r for r in P[q]} for q in P}
    keys = [r[0] for r in P['off']]
    def cell(x, b, a, k=1):
        dv = (a - b) / max(1, b); c = (30, 140, 80) if dv < -.004 else (190, 40, 40) if dv > .004 else (90, 96, 106)
        t = f'{b/k:.0f}→{a/k:.0f}' if k == 1 else f'{b/k:.0f}→{a/k:.0f}'
        d.text((x, y), t, font=fR, fill=c)
    for i, kk in enumerate(keys + ['__avg']):
        if i % 2 == 0: d.rectangle([PAD - 10, y - 4, W - PAD + 10, y + 38], fill=(255, 255, 255))
        if kk == '__avg':
            d.rectangle([PAD - 10, y - 4, W - PAD + 10, y + 38], fill=(225, 232, 240)); d.text((xs[0], y), '平均', font=fB, fill=INK)
            for j, q in enumerate(['off', 'on', 'ultra']):
                R = P[q]; n = len(R); cell(xs[1 + j * 2], sum(r[1] for r in R) / n, sum(r[2] for r in R) / n); cell(xs[2 + j * 2], sum(r[5] for r in R) / n, sum(r[6] for r in R) / n, 1000)
        else:
            d.text((xs[0], y), NM.get(kk, kk), font=fB, fill=INK)
            for j, q in enumerate(['off', 'on', 'ultra']):
                r = rows[q][kk]; cell(xs[1 + j * 2], r[1], r[2]); cell(xs[2 + j * 2], r[5], r[6], 1000)
        y += 44
    tb = im.crop((0, 0, W, y + 10))
    lines = ['每關在路線上取樣（標準、高畫質 5 個位置；極高 3 個位置，因為極高的後處理會依幀時間變動），headless Chromium（軟體繪圖）量的；綠＝變少、紅＝變多。',
             '標準畫質：每一關 draw call 都沒有增加（平均 95.2 → 94.3），三角形平均少約 1,300（影子只畫鏡頭附近）。',
             '高畫質／極高：只有無限雪路 +1 call（近景高細節樹）；規則關少 3～5 call、高速公路少 4～5 call。']
    save(stack([title_bar('⑥ 效能總表：改前 → 改後', '17 關 × 標準／高畫質／極高：draw call、三角形（每幀平均）'), tb, textrows(lines, size=27), foot()]), '06_效能總表.png')

if __name__ == '__main__':
    for f in (sys.argv[1:] or ['1', '2', '3', '4', '5', '6']): {'1': b1, '2': b2, '3': b3, '4': b4, '5': b5, '6': b6}[f]()
