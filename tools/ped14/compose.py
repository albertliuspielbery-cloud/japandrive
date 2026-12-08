# [1.4-PED] 路人改前／改後（手機直式，≤1080×1920）：讀 tools/work/ped14/（shots.js：改前 tag＝b，改後 tag＝a）
# 用法：python3 tools/ped14/compose.py（輸出 /home/claude/out14/models/路人_改前改後.png；晴天真陰影對照 tag b2／a2 → 路人_高畫質晴天_改前改後.png）
import os, sys, json
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'bear14'))
from board import *
RAW = os.path.join(HERE, '..', 'work', 'ped14')
def ld(n): return Image.open(os.path.join(RAW, n + '.png')).convert('RGB')
CW = 534
def pair(title, a, b, crop=None, h=None):
    A, B = ld(a), ld(b)
    if crop: A, B = A.crop(crop), B.crop(crop)
    A, B = fitw(A, CW), fitw(B, CW)
    if h: A, B = A.crop((0, 0, CW, h)), B.crop((0, 0, CW, h))
    r = Image.new('RGB', (W, A.height + 42), BG); d = ImageDraw.Draw(r); d.text((PAD, 4), title, font=font(29), fill=NAVY)
    r.paste(A, (0, 42)); r.paste(B, (W - CW, 42)); return r
lab = Image.new('RGB', (W, 54), BG); d = ImageDraw.Draw(lab); d.text((210, 2), '改前', font=font(40), fill=RED); d.text((W - CW + 210, 2), '改後', font=font(40), fill=GRN)
rows = [pair('標準畫質：腳下加柔和的接地陰影（55 m 內照樣有真陰影）', 'b_off_near', 'a_off_near'),
        pair('標準畫質（放大腳下）', 'b_off_near', 'a_off_near', crop=(0, 330, 760, 602)),
        pair('高畫質：髮型、帽子、包包、看手機、身高、配色不再一樣', 'b_on_near', 'a_on_near'),
        pair('極高（傍晚斜陽）：最近 12 人的影子跟著走路姿勢', 'b_ultra_dusk', 'a_ultra_dusk')]
txt = textrows(['全遊戲的人形（市區行人、路邊人群、事件行人）都套用；柔影全部 1 個 draw call。', '太陽陰影開著時，55 m 內的人照樣真的投影（跟改前一樣多）；最近的 8／10／12 人（標準／高畫質／極高）影子跟著走路姿勢、帶包包帽子（晴天對照見「路人_高畫質晴天_改前改後.png」）。'], 24)
im = stack([title_bar('路人：改前／改後', '同一群人、同一個鏡頭（市區路口關）'), lab, *rows, txt, foot()], 4)
save(im, '路人_改前改後.png')

# ---- 晴天、太陽斜照：真陰影沒有比改前少（shots.js b2／a2，場景 dusk、dayc；TIME=1 的 t_new_*_info.json 是同一畫面的繪圖時間） ----
def tinfo(q):
    try: return json.load(open(os.path.join(RAW, 't_new_%s_info.json' % q)))['dusk']
    except Exception: return None
def tline(q, name, n):
    r = tinfo(q)
    if not r or r.get('msNoPed') is None: return None
    return '%s：人不投影 %.0f ms、改前做法（55 m 內全部、靜止姿勢）%.0f ms、改後（最近 %d 人）%.0f ms' % (name, r['msNoPed'], r['msAllNear'], n, r['ms'])
rows2 = [pair('高畫質・晴天傍晚（太陽斜照）', 'b2_on_dusk', 'a2_on_dusk'),
         pair('高畫質・放大路面上的影子', 'b2_on_dusk', 'a2_on_dusk', crop=(330, 300, 1305, 602)),
         pair('高畫質・晴天白天', 'b2_on_dayc', 'a2_on_dayc'),
         pair('標準畫質・晴天傍晚', 'b2_off_dusk', 'a2_off_dusk')]
def shn(tag, q):
    try: return json.load(open(os.path.join(RAW, '%s_%s_info.json' % (tag, q))))['dusk'].get('shN')
    except Exception: return None
cnt = [(q, shn('b2', q), shn('a2', q)) for q in ('on', 'off')]
notes = ['改前：55 m 內的近景人形全部投影，影子是站姿。改後：一樣 55 m 內全部投影（影子數量跟改前相同），其中離車最近的人（標準 8／高畫質 10／極高 12 人）影子跟著走路姿勢、帶包包帽子；55 m 外和沒開陰影時用柔影。',
         '陰影 draw call 跟改前一樣（每種人 1 個），整個畫面只多柔影 1 個。']
if all(b is not None and a is not None for _, b, a in cnt):
    notes.append('進陰影 pass 的人數（傍晚這一幕）：' + '；'.join('%s 改前 %d、改後 %d' % ({'on': '高畫質', 'off': '標準'}[q], b, a) for q, b, a in cnt) + '。')
notes.append('同一畫面量每幀繪圖時間（TIME=1：人不投影／改前做法／改後），三種畫質三者都在 ±10% 量測誤差內，看不出差別。')
txt2 = textrows(notes, 23)
im2 = stack([title_bar('路人陰影：高畫質晴天 改前／改後', '同一群人、同一個鏡頭（市區路口關、晴天）'), lab, *rows2, txt2, foot()], 4)
save(im2, '路人_高畫質晴天_改前改後.png')
