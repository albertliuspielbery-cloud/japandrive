# [1.4-LOOK] 盤點圖：總表＋「明顯假」的東西近看／遊戲中並排，標出問題（每張 ≤1080×1920、直式、繁中）
# 用法：OUT14=/home/claude/out14/look python3 tools/look/compose.py   （截圖在 tools/work/look/shots/）
import os, sys
os.environ.setdefault('OUT14', '/home/claude/out14/look')
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'bear14'))
from board import *  # noqa
SH = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'work', 'look', 'shots')
RED2 = (214, 38, 32); YEL = (226, 160, 20); GRN2 = (30, 150, 90)

def shot(fn): return Image.open(os.path.join(SH, fn)).convert('RGB')

def panel(fn, w, h, cy=.5, cap='', marks=(), capcol=(20, 26, 36)):
    """一格截圖：縮到寬 w、裁高 h；marks＝[(x0,y0,x1,y1,文字,文字位置'tl'|'bl'|'tr'|'br'|'c')]，座標是裁好的格子的比例"""
    im = fitw(shot(fn), w); im = crop_h(im, h, cy); d = ImageDraw.Draw(im)
    for m in marks:
        x0, y0, x1, y1, t = m[:5]; pos = m[5] if len(m) > 5 else 'tl'
        X0, Y0, X1, Y1 = int(x0 * w), int(y0 * h), int(x1 * w), int(y1 * h)
        d.rounded_rectangle([X0, Y0, X1, Y1], 14, outline=RED2, width=5)
        f = font(27); lines = wrap(d, t, f, w - 40); lh = 36; tw = max(d.textlength(l, font=f) for l in lines); bh = lh * len(lines) + 12
        if pos == 'tl': tx, ty = X0, Y0 - bh - 4
        elif pos == 'bl': tx, ty = X0, Y1 + 4
        elif pos == 'tr': tx, ty = X1 - tw - 24, Y0 - bh - 4
        elif pos == 'br': tx, ty = X1 - tw - 24, Y1 + 4
        else: tx, ty = (X0 + X1) / 2 - tw / 2 - 12, (Y0 + Y1) / 2 - bh / 2
        tx = max(6, min(w - tw - 30, tx)); ty = max(58, min(h - bh - 6, ty))
        d.rounded_rectangle([tx, ty, tx + tw + 24, ty + bh], 10, fill=RED2)
        for i, l in enumerate(lines): d.text((tx + 12, ty + 4 + i * lh), l, font=f, fill=(255, 255, 255))
    if cap: tag(im, cap, 30, capcol, (10, 10))
    return im

def pair(a, b, gap=6):
    im = Image.new('RGB', (a.width + b.width + gap, max(a.height, b.height)), BG); im.paste(a, (0, 0)); im.paste(b, (a.width + gap, 0)); return im

def section(t, sub='', col=NAVY):
    im = Image.new('RGB', (W, 64 if not sub else 100), BG); d = ImageDraw.Draw(im)
    d.rectangle([PAD - 14, 14, PAD - 6, 54], fill=col); d.text((PAD + 6, 8), t, font=font(38), fill=INK)
    if sub: d.text((PAD + 6, 60), sub, font=font(26, 'Regular'), fill=SUB)
    return im

PW = (W - 6) // 2

# ---------- 01 總表 ----------
G = {'假': ('明顯假', RED2), '普': ('普通', YEL), '達': ('已達標', GRN2)}
ROWS = [
 ('會動的東西', None, None),
 ('玩家車', '達', '參考水準；25 m 內真影子'),
 ('NPC 車（車流）', '達', '參考水準；25 m 內真影子'),
 ('NPC 車（規則・一般關）', '普', '同款車，只有圓形暗影、沒真影子'),
 ('熊', '達', '參考水準；地面圓影'),
 ('路人', '達', '參考水準：柔影＋造型變化'),
 ('鹿', '達', '高畫質會走、有真影子（穿模另修）'),
 ('公車', '普', '高畫質外型可以；只有方形暗影'),
 ('貨車・除雪車', '普', '外型可以；貨車只有方形暗影'),
 ('腳踏車（京都・富士）', '假', '實心圓盤輪、圓柱人、不會踩、沒影子'),
 ('腳踏車（規則關）', '假', '標準是細桿人；高畫質好但沒影子'),
 ('人力車＋車夫', '假', '車夫是靜止人偶、細圈輪、沒影子'),
 ('火車（平交道）', '假', '4 個方塊拼成，沒車頭車門車輪'),
 ('停放的腳踏車・機車', '普', '遠看可以（沒近看）'),
 ('街景與環境', None, None),
 ('房子（規則關・雪地小鎮）', '假', '方塊＋平貼窗、平屋頂、沒屋簷'),
 ('房子・商店・町家（非雪地）', '普', '高畫質已改好；標準簡單；都不投影'),
 ('ETC（高速公路關）', '假', '白色方塊雨棚、方塊亭子'),
 ('ETC（路線上）', '普', '有雨棚看板，但平、沒細節'),
 ('休息站・停車場・加油站', '普', '看得出來；地面空、簡單'),
 ('電線桿・電線・路燈', '達', '細節夠；但都不投影'),
 ('護欄・側溝', '達', '1.3 重做過'),
 ('自販機・標誌・號誌等', '普', '遠看可以，近看是貼圖方塊（含盆栽、圍牆）'),
 ('樹（雪地針葉・白樺）', '普', '疊圓錐、平塗，像玩具；不投影'),
 ('樹（非雪地・高畫質）', '達', '葉叢圖集；不投影'),
 ('橋・隧道', '普', '隧道牆平滑灰、燈是方塊'),
 ('雪牆', '達', '切面、髒污、刮痕都有'),
 ('水面・遠山', '普', '平、顏色單一；遠看可以'),
 ('天空雲・雨雪・夜間燈光', '達', '已經做過三輪'),
 ('影子（整體）', '假', '只有車、鹿有真影；房子、桿子、樹都沒有'),
]
def board1():
    parts = [title_bar('畫面盤點總表（1.4）', '跟參考水準比：玩家車／NPC 車（1.3）、熊、路人（1.4）')]
    im = Image.new('RGB', (W, 1640), BG); d = ImageDraw.Draw(im); y = 10
    fN, fR, fG = font(29), font(25, 'Regular'), font(24)
    # 圖例
    x = PAD
    for k in ['假', '普', '達']:
        t, c = G[k]; tw = d.textlength(t, font=fG); d.rounded_rectangle([x, y, x + tw + 24, y + 38], 10, fill=c); d.text((x + 12, y + 3), t, font=fG, fill=(255, 255, 255)); x += tw + 40
    d.text((x + 6, y + 4), '數字（draw call、三角形）見回報與 CSV', font=font(23, 'Regular'), fill=SUB); y += 56
    for name, g, why in ROWS:
        if g is None:
            d.rectangle([PAD - 14, y + 10, PAD - 6, y + 44], fill=NAVY); d.text((PAD + 6, y + 2), name, font=font(33), fill=INK); y += 54; continue
        t, c = G[g]
        d.rounded_rectangle([PAD - 10, y + 2, W - PAD + 10, y + 49], 8, fill=(255, 255, 255))
        d.text((PAD, y + 6), name, font=fN, fill=INK)
        tw = d.textlength(t, font=fG); gx = 470; d.rounded_rectangle([gx, y + 8, gx + tw + 20, y + 44], 9, fill=c); d.text((gx + 10, y + 10), t, font=fG, fill=(255, 255, 255))
        d.text((gx + tw + 34, y + 10), why, font=fR, fill=(60, 66, 76)); y += 52
    parts.append(im.crop((0, 0, W, y + 8))); parts.append(foot())
    save(stack(parts), '01_盤點總表.png')

# ---------- 02 腳踏車、人力車 ----------
def board2():
    H1 = 570
    a = panel('on_p_bike_near.png', PW, H1, .5, '近看（高畫質）', [(.27, .1, .62, .56, '圓柱身體、腳不會踩', 'tr'), (.17, .6, .74, .99, '實心圓盤輪、沒輻條、不會轉', 'bl')])
    b = panel('on_p_bike_game.png', PW, H1, .5, '遊戲中（京都窄巷）', [(.4, .41, .6, .58, '僵硬、沒影子', 'tl')])
    c = panel('on_p_rick_near.png', PW, H1, .5, '近看（高畫質）', [(.67, .27, .9, .72, '車夫是靜止人偶', 'tr'), (.02, .24, .43, .74, '細圈輪、沒影子', 'bl')])
    e = panel('on_ky_rick_game.png', PW, H1, .45, '遊戲中（渡月橋北詰）', [(.31, .46, .47, .65, '小、沒影子', 'tl')])
    ref1 = panel('off_p_rbike_off.png', PW, 300, .5, '標準：細桿人', [])
    ref2 = panel('on_p_rbike_on.png', PW, 300, .5, '高畫質：已達標（會踩）', [], capcol=GRN2)
    parts = [title_bar('① 腳踏車、人力車：明顯假', '京都 3 台、富士 1 台、規則關 1 台；京都人力車。三種畫質都一樣'),
             section('騎腳踏車的人（京都・富士）'), pair(a, b), section('人力車＋車夫（京都）'), pair(c, e),
             section('對照：規則關的腳踏車', '高畫質版（輻條、會踩）可沿用，要改成 1 個 draw call、加影子'), pair(ref1, ref2), foot()]
    save(stack(parts, 0), '02_腳踏車_人力車.png')

# ---------- 03 火車、ETC ----------
def board3():
    H1 = 570
    a = panel('on_p_train_near.png', PW, H1, .5, '近看（高畫質）', [(.22, .26, .64, .7, '車頭是平板：沒燈、沒門', 'tl'), (.2, .58, .92, .72, '沒車輪、沒影子', 'bl')])
    b = panel('on_p_train_game.png', PW, H1, .5, '遊戲中（京都平交道）', [(.0, .44, 1.0, .66, '停下來等時就在畫面正中央', 'tl')])
    c = panel('on_p_etc_near.png', PW, H1, .5, '近看（高速公路關）', [(.12, .3, .9, .62, '白色方塊雨棚、柱子、亭子', 'tl')])
    e = panel('on_p_etc_game.png', PW, H1, .5, '遊戲中（開進 ETC）', [(.02, .08, .98, .32, '整片白：沒鋼構、沒燈', 'bl')])
    r1 = panel('on_p_etc_oki.png', PW, 300, .5, '路線（沖繩）：普通', [], capcol=YEL)
    r2 = panel('on_p_etc_gifu.png', PW, 300, .5, '路線（岐阜）：普通', [], capcol=YEL)
    parts = [title_bar('② 火車、ETC：明顯假', '火車：自由練習、無限雪路、輕井澤、札幌、規則關、京都；三種畫質一樣'),
             section('平交道的火車（9 個 draw call、108 個三角形）'), pair(a, b), section('ETC 收費站（高速公路：匯入・ETC・休息區）'), pair(c, e),
             section('對照：路線上的 ETC'), pair(r1, r2), foot()]
    save(stack(parts, 0), '03_火車_ETC.png')

# ---------- 04 方塊房子、影子 ----------
def board4():
    H1 = 570
    a = panel('on_p_house_near.png', PW, H1, .5, '近看（高畫質）', [(.45, .12, .99, .3, '平屋頂、沒屋簷', 'tl'), (.6, .32, .99, .72, '窗是平貼色塊', 'bl')])
    b = panel('on_p_house_game.png', PW, H1, .5, '遊戲中（規則關平交道）', [(.0, .2, 1.0, .55, '兩側都是方塊樓', 'tl')])
    c = panel('ultra_sv_okinawa_748.png', PW, 640, .45, '極高・晴天（沖繩）', [(.0, .1, .56, .46, '椰子樹、路燈沒影子', 'tr'), (.0, .64, .86, .98, '只有車有影子', 'tl')])
    dd = panel('on_ref_deer_near.png', PW, 317, .76, '鹿：有真影子', [], capcol=GRN2)
    ee = panel('on_p_bike_sh.png', PW, 317, .5, '腳踏車：沒影子', [], capcol=RED2)
    right = Image.new('RGB', (PW, 640), BG); right.paste(dd, (0, 0)); right.paste(ee, (0, 323))
    parts = [title_bar('③ 街景房子、影子：明顯假', '規則關（基礎必練）與雪地小鎮的房子；全遊戲的影子'),
             section('房子（規則關・輕井澤・札幌・無限雪路的小鎮）'), pair(a, b),
             section('影子：只有車、鹿（＋極高的近處路人）有真影子', '房子、電線桿、樹、號誌、公車、腳踏車、人力車、火車都沒有'), pair(c, right), foot()]
    save(stack(parts, 0), '04_街景房子_影子.png')

if __name__ == '__main__':
    for f in (sys.argv[1:] or ['1', '2', '3', '4']): {'1': board1, '2': board2, '3': board3, '4': board4}[f]()
