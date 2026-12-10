# [1.4.1-RSIDE] 路右側地形：改前／改後對照圖（每張 ≤1080×1920 直式；每列兩關，每關「改前｜改後」）
# 先拍：SCFILE=tools/rside/scenes.js TAG=rs_before APP_HTML=<改前打包> VW=540 VH=440 node tools/fix141/shots.js <off|on> <場景…>；TAG=rs_after 用改後打包
# 用法：python3 tools/rside/compose.py [shots 資料夾（預設 tools/work/fix141）] [輸出（預設 /home/claude/out141/rside）]
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'bear14'))
SH = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '..', 'work', 'fix141')
os.environ['OUT14'] = sys.argv[2] if len(sys.argv) > 2 else '/home/claude/out141/rside'
import board as B
from PIL import Image, ImageDraw
B.DATE = '2026-12-10'
os.makedirs(os.environ['OUT14'], exist_ok=True)
NM = [('start', '雪坡起步'), ('abs', 'ABS 緊急煞車'), ('down', '長下坡'), ('cross', '路口鏡面冰'), ('under', '彎道推頭'), ('over', '車尾滑出'),
      ('bridge', '黑冰橋'), ('white', '地吹雪'), ('free', '自由練習'), ('endless', '無限自駕路'), ('karuizawa', '成田→輕井澤'), ('sapporo', '新千歲→札幌'),
      ('judge', '判斷：冬季'), ('judge2', '判斷：交通規則'), ('rules', '交通規則練習'), ('citysnow', '市區大雪（夜）'), ('mtnsnow', '山路大雪'), ('okinawa', '那霸→本部'),
      ('biei', '旭川→美瑛'), ('gifu', '名古屋→白川鄉'), ('kyushu', '福岡→由布院'), ('hwy', '高速公路'), ('city', '市區路口'), ('park', '停車場加油站'),
      ('rain', '雨天與夜間'), ('judge3', '判斷：一般駕駛'), ('fuji', '東京→河口湖'), ('kyoto', '京都→嵐山')]
G = 4; CW = (B.W - G * 3) // 4

def cell(tag, q, k):
    im = Image.open(os.path.join(SH, tag, f'{q}_r_{k}.png')).convert('RGB')
    im = im.crop((0, 40, im.width, im.height - 20)); return B.fitw(im, CW)

def board(q, qn, part, levels, notes, fn):
    parts = [B.title_bar(f'路右側的地形：改前／改後（{qn} {part}）', '每格都是停在路上往右前方看；左格改前、右格改後')]
    hdr = Image.new('RGB', (B.W, 50), B.BG); d = ImageDraw.Draw(hdr); f = B.font(28)
    for i, (t, c) in enumerate([('改前', B.SUB), ('改後', B.GRN)] * 2):
        x = i * (CW + G); d.rounded_rectangle([x + 6, 6, x + CW - 6, 46], 9, fill=c); d.text((x + CW / 2 - d.textlength(t, font=f) / 2, 7), t, font=f, fill=(255, 255, 255))
    parts.append(hdr)
    for j in range(0, len(levels), 2):
        cs = []
        for k, nm in levels[j:j + 2]:
            a = cell('rs_before', q, k); b = cell('rs_after', q, k); B.tag(a, nm, 22, (40, 52, 72), (6, 6)); cs += [a, b]
        h = min(c.height for c in cs); r = Image.new('RGB', (B.W, h), B.BG)
        for i, c in enumerate(cs): r.paste(c.crop((0, 0, CW, h)), (i * (CW + G), 0))
        parts.append(r)
    parts.append(B.textrows(notes, 27)); parts.append(B.foot())
    im = B.stack(parts, 4)
    if im.height > B.MAXH: raise SystemExit(f'{fn} too tall {im.height}')
    B.save(im, fn)

N1 = ['改前：右側的雪牆、草坡、山坡整片看不到（三角形朝下被剔除），露出底下的平地；改後跟左側一樣，有陰影、雪地貼圖。',
      '冬季高速分隔路段（輕井澤、札幌、判斷題）：改前一片雪蓋住對向車道；改後看得到對向車道，雪牆在對向車道外。',
      'draw call、三角形跟改前一樣；碰撞不變（幽靈物件測試全過）。']
N2 = ['市區大雪（夜）：右側雪牆夜裡跟左側一樣變暗。',
      '分隔路段頭尾（沖繩、九州、高速、富士、岐阜）：右側地形跟對向車道接起來，沒有縫或洞。',
      '京都渡月橋北詰前：右側地形壓到橋下的高度，河面跟改前一樣看得到。']
board('off', '標準畫質', '1/2', NM[:14], N1, 'RSIDE_1_標準畫質_1.png')
board('off', '標準畫質', '2/2', NM[14:], N2, 'RSIDE_2_標準畫質_2.png')
board('on', '高畫質', '1/2', NM[:14], N1, 'RSIDE_3_高畫質_1.png')
board('on', '高畫質', '2/2', NM[14:], N2, 'RSIDE_4_高畫質_2.png')
