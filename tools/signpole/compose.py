# [1.4.1-SIGNPOLE] 路邊標誌：改前／改後對照圖（每張 ≤1080×1920 直式；每列「改前｜改後」）
# 先拍（SW=540 SH=340）：APP_HTML=<改前打包> node tools/signpole/shots.js b off <SC>；改後：node tools/signpole/shots.js a off <SC>（SC 見下面 SC1＋SC2）
# 用法：python3 tools/signpole/compose.py [輸出（預設 /home/claude/out141/signpole）]
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'bear14'))
RAW = os.path.join(HERE, '..', 'work', 'signpole', 'raw')
os.environ['OUT14'] = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/out141/signpole'
import board as B
from PIL import Image, ImageDraw
B.DATE = '2026-12-10'
G = 6; CW = (B.W - G) // 2
SC1 = [('fuji:720:4.3:2.29:16:14', '中央道 速限 100'), ('fuji:1070:4.3:2.29:16:14', '中央道 速限 80'),
       ('fuji:3255:4.3:2.29:16:14', '紅葉山路 速限 30'), ('fuji:3882:4.6:2.6:14:16', '展望台停車場 P')]
SC2 = [('kyoto:628:4.6:2.1:13:22', '京都 一方通行＋補助標誌'), ('sapporo:2651:4.45:2.9:14:24', '札幌 平交道 ×'),
       ('gifu:20:4.3:2.9:14:30', '岐阜 速限牌（雪牆）'), ('free:600:4.25:2.6:30:22', '自由練習 凍結注意＋止まれ'),
       ('park:203:0.24:1.3:9:30', '停車場練習 發券機')]

def cell(tag, sc, h):
    lv, s = sc.split(':')[:2]
    im = Image.open(os.path.join(RAW, f'{tag}_off_{lv}_{s}.png')).convert('RGB'); im = B.fitw(im, CW)
    return B.crop_h(im, h) if im.height > h else im

def hdr():
    im = Image.new('RGB', (B.W, 50), B.BG); d = ImageDraw.Draw(im); f = B.font(28)
    for i, (t, c) in enumerate([('改前（1.4.0）', B.SUB), ('改後', B.GRN)]):
        x = i * (CW + G); d.rounded_rectangle([x + 6, 6, x + CW - 6, 46], 9, fill=c); d.text((x + CW / 2 - d.textlength(t, font=f) / 2, 7), t, font=f, fill=(255, 255, 255))
    return im

def board(t1, t2, scs, h, notes, fn):
    parts = [B.title_bar(t1, t2), hdr()]
    for sc, nm in scs:
        a = cell('b', sc, h); b = cell('a', sc, h); B.tag(a, nm, 24, (40, 52, 72), (8, 8))
        r = Image.new('RGB', (B.W, min(a.height, b.height)), B.BG); r.paste(a, (0, 0)); r.paste(b, (CW + G, 0)); parts.append(r)
    parts.append(B.textrows(notes, 27)); parts.append(B.foot())
    im = B.stack(parts, 4)
    if im.height > B.MAXH: raise SystemExit(f'{fn} too tall {im.height}')
    B.save(im, fn)

board('富士山關的速限牌：改前／改後', '從駕駛座看過去（放大）；左格改前、右格改後', SC1, 330,
      ['改前：牌面放在支柱正中間，支柱從牌子下緣穿過中間（100 的中間那個 0、80 的中縫都被蓋住）。',
       '改後：牌面移到支柱前面 6 公分，從車上看是完整的數字；支柱位置不動，撞到的位置跟以前一樣。'],
      'SIGNPOLE_1_富士速限牌.png')
board('其他關卡也一起修好', '同樣的問題：支柱、雪牆、別的牌子擋住牌面；左格改前、右格改後', SC2, 270,
      ['所有有交通規則號誌的關卡（速限、止まれ、一方通行、斑馬線、平交道預告）都是同一個原因，一起修好。',
       '雪牆比牌子高的地方（岐阜開頭的速限牌、下坡關的補助牌、熊出沒看板），牌子拉高到雪牆上面（日本多雪地區的標誌本來就裝得高）。'],
      'SIGNPOLE_2_其他關卡.png')
