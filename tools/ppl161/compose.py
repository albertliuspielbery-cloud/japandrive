# [1.6.1-PPL] 路人改前／改後對照（手機直式 ≤1080×1920）：讀 tools/work/ppl161/cmp_b_*.png（改前）、cmp_a_*.png（改後）、perf_*.json
# 用法：python3 tools/ppl161/compose.py → /home/claude/out161/ppl/
import os, sys, json
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'bear14'))
os.environ['OUT14'] = '/home/claude/out161/ppl'
import board
from board import *
board.DATE = '2026-12-20'
from PIL import Image, ImageDraw
RAW = os.path.join(HERE, '..', 'work', 'ppl161')
def ld(n): return Image.open(os.path.join(RAW, n + '.png')).convert('RGB')
def lab(im, t, col): return tag(im.copy(), t, 40, col, (18, 16))
def perf():
    try:
        r = {}
        for t in ('b', 'a'):
            for q in ('off', 'on'): r[t + q] = json.load(open(os.path.join(RAW, 'perf_%s_%s.json' % (t, q))))
        return r
    except Exception as e: print('perf', e); return None
P = perf()
def pline():
    if not P: return []
    f = lambda q: '%s：每幀繪圖 %.0f → %.0f ms（軟體繪圖，只比相對）、人物三角形 %d k → %d k、draw call %d → %d' % ('標準' if q == 'off' else '高畫質', P['b' + q]['ms'], P['a' + q]['ms'], P['b' + q]['pedTris'] // 1000, P['a' + q]['pedTris'] // 1000, P['b' + q]['calls'], P['a' + q]['calls'])
    return ['效能（同一個市區畫面、24 人＋路邊人群）：' + f('off') + '；' + f('on') + '。']
SCN = [('A', '斑馬線過馬路（近景・高畫質）', '同一群人、同一個鏡頭（市區路口關的斑馬線）',
        ['頭身比約 7.3；有頸、肩、手肘、膝蓋、手掌、鞋；頭髮有髮際線、瀏海、長髮；臉有眼眉鼻嘴耳。', '型別：上班族（西裝、領帶、公事包）、學生（原創制服）、小學生（黃帽、書包）、高齡者（拐杖、駝背）。']),
       ('B', '街道中景（標準畫質）', '同一群人、同一個鏡頭（市區人行道）',
        ['標準畫質也換新模型；膚色、髮色、鞋色、衣服顏色每人不同（日本街頭常見的自然色）。', '站著的人會輕微呼吸、重心左右移；走路照原本擺手擺腳。']),
       ('C', '店家前＋工作人員（高畫質）', '同一群人、同一個鏡頭（改前沒有工作人員模型，用一般人代替）',
        ['新增工作人員：螢光反光背心＋銀色反光帶、安全帽、白手套、紅色指揮棒（給之後的工地／交通指揮用）。', '衣服有淡淡的陰影（腋下、褲襠、下擺），不再是一整塊平的顏色。'])]
# 每景：畫面裁掉上下（crop，原圖 1080×648 座標）＋放大框（zoom）左右並排
CROP = {'A': (0, 70, 1080, 590), 'B': (0, 40, 1080, 560), 'C': (0, 40, 1080, 560)}
ZOOM = {'A': (370, 250, 770, 480), 'B': (300, 200, 760, 460), 'C': (360, 150, 800, 400)}
def zoomrow(A, B, box):
    a, b = A.crop(box), B.crop(box); w = (W - 6) // 2; a, b = fitw(a, w), fitw(b, w)
    r = Image.new('RGB', (W, a.height + 44), BG); d = ImageDraw.Draw(r); d.text((PAD, 4), '放大看（左：改前　右：改後）', font=font(28), fill=NAVY)
    r.paste(a, (0, 44)); r.paste(b, (W - w, 44)); return r
for k, t1, t2, notes in SCN:
    try: A0, B0 = ld('cmp_b_' + k), ld('cmp_a_' + k)
    except Exception as e: print('skip', k, e); continue
    A0, B0 = fitw(A0, W), fitw(B0, W)
    A, B = A0.crop(CROP[k]), B0.crop(CROP[k])
    im = stack([title_bar('路人：' + t1, t2), lab(A, '改前', RED), lab(B, '改後', GRN), zoomrow(A0, B0, ZOOM[k]), textrows(notes + (pline() if k == 'B' else []), 26), foot()], 6)
    if im.height > 1920: im = im.crop((0, 0, W, 1920))
    save(im, '路人%s_%s_改前改後.png' % (k, t1.split('（')[0]))
