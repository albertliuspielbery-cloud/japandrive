# [1.4.1-FIX] 改前／改後對照圖（每張 ≤1080×1920 直式）：左欄改前、右欄改後；每列一個場景
# 用法：python3 tools/fix141/compose.py [shots 資料夾（預設 tools/work/fix141）] [輸出（預設 /home/claude/out141/fix）]
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'bear14'))
SH = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '..', 'work', 'fix141')
os.environ['OUT14'] = sys.argv[2] if len(sys.argv) > 2 else '/home/claude/out141/fix'
import board as B
from PIL import Image, ImageDraw
B.DATE = '2026-12-10'
CW = 537

def cell(tag, fn, y0, y1, x0=0, x1=None):
    im = Image.open(os.path.join(SH, tag, fn)).convert('RGB')
    x1 = x1 or im.width
    return B.fitw(im.crop((x0, y0, x1, y1)), CW)

def board(title, sub, rows, notes, fn):
    parts = [B.title_bar(title, sub)]
    hdr = Image.new('RGB', (B.W, 64), B.BG); d = ImageDraw.Draw(hdr)
    for i, (t, c) in enumerate([('改前', B.SUB), ('改後', B.GRN)]):
        x = i * (CW + 6); d.rounded_rectangle([x + 8, 8, x + CW - 8, 58], 10, fill=c); f = B.font(32)
        d.text((x + CW / 2 - d.textlength(t, font=f) / 2, 12), t, font=f, fill=(255, 255, 255))
    parts.append(hdr)
    for (lab, fa, fb, box) in rows:
        a = cell('before', fa, *box); b = cell('after', fb, *box); h = min(a.height, b.height)
        B.tag(a, lab, 26, (64, 76, 96), (10, 10)); B.tag(b, lab, 26, (64, 76, 96), (10, 10))
        r = Image.new('RGB', (B.W, h), B.BG); r.paste(a.crop((0, 0, CW, h)), (0, 0)); r.paste(b.crop((0, 0, CW, h)), (CW + 6, 0)); parts.append(r)
    parts.append(B.textrows(notes, 28)); parts.append(B.foot())
    im = B.stack(parts, 6)
    if im.height > B.MAXH: raise SystemExit(f'{fn} too tall {im.height}')
    B.save(im, fn)

board('夜雨：煞車燈倒影與尾燈光暈', '沖繩市區夜裡下雨，停在右轉路口前踩著煞車（同一個位置、同一個鏡頭）',
      [('標準', 'off_rb.png', 'off_rb.png', (470, 900)), ('高畫質', 'on_rb.png', 'on_rb.png', (470, 900)), ('極高', 'ultra_rb.png', 'ultra_rb.png', (470, 900))],
      ['高畫質／極高：車尾整片紅色光斑 → 每盞尾燈正下方一條窄的倒影，亮度有上限；踩煞車只多亮一點。',
       '尾燈光暈縮小約 4 成（三種畫質都是；路上其他車的尾燈也一樣）。',
       '標準畫質原本就沒有整片紅，只有光暈變小。'], 'FIX_1_夜雨煞車倒影.png')

board('富士隧道左牆／沖繩市區（標準畫質）', '上：富士線隧道出口前（三種畫質都有）　下：沖繩右轉路口（標準）',
      [('隧道', 'off_tu.png', 'off_tu.png', (120, 720)), ('沖繩市區', 'off_ok.png', 'off_ok.png', (180, 720))],
      ['隧道：牆外的山坡斜面穿進隧道（土黃色那一片）→ 隧道範圍內牆外那一排地形壓平，看不到了。碰撞沒有變。',
       '沖繩市區：高畫質才有的路口街廓（人行道、延長的街道、兩側房子）標準畫質也建，用簡單樓房、合成 1 個網格，不投影、沒有招牌細節；房子撞得到。'],
      'FIX_2_隧道與沖繩市區.png')

board('中距離的樹／雨雪夜的星星', '上：高速公路白天（標準、高畫質）　下：岐阜下雪的夜裡（標準）',
      [('標準', 'off_tr.png', 'off_tr.png', (300, 600)), ('高畫質', 'on_tr.png', 'on_tr.png', (300, 600)), ('雨雪夜', 'off_st.png', 'off_st.png', (0, 520))],
      ['樹：50～200 m 的樹原本被霧蓋成灰白剪影（比後面的山還白）→ 樹的霧距離改成 0.6 倍，遠近的樹顏色一致；濃霧時照樣看不見。',
       '星星：標準畫質下雨、下雪的夜裡不再有星星（跟高畫質同一個條件）；右邊剩下的小白點是飄雪。'], 'FIX_3_樹與星星.png')

def sign_row():
    a = Image.open(os.path.join(SH, 'before', 'sign_nopass.png')).convert('RGBA'); b = Image.open(os.path.join(SH, 'after', 'sign_nopass.png')).convert('RGBA')
    r = Image.new('RGB', (B.W, 330), B.BG)
    for i, im in enumerate([a, b]):
        im = im.resize((300, 300), Image.LANCZOS); bg = Image.new('RGB', (300, 300), B.BG); bg.paste(im, (0, 0), im); r.paste(bg, (i * (CW + 6) + (CW - 300) // 2, 15))
    B.tag(r, '追越し禁止', 26, (64, 76, 96), (10, 10)); B.tag(r, '追越し禁止', 26, (64, 76, 96), (CW + 16, 10)); return r

def board4(fn='FIX_4_對向車道_號誌_標誌.png'):
    parts = [B.title_bar('對向車道／自由練習的號誌／追越し禁止', '上：往右看對向車道　中：自由練習路口（夜）　下：號誌圖鑑')]
    hdr = Image.new('RGB', (B.W, 64), B.BG); d = ImageDraw.Draw(hdr)
    for i, (t, c) in enumerate([('改前', B.SUB), ('改後', B.GRN)]):
        x = i * (CW + 6); d.rounded_rectangle([x + 8, 8, x + CW - 8, 58], 10, fill=c); f = B.font(32)
        d.text((x + CW / 2 - d.textlength(t, font=f) / 2, 12), t, font=f, fill=(255, 255, 255))
    parts.append(hdr)
    for (lab, fa, box) in [('高速公路', 'off_opH.png', (330, 630)), ('沖繩', 'on_opO.png', (300, 600)), ('自由練習（放大）', 'off_sgF2.png', (340, 500, 0, 270))]:
        a = cell('before', fa, *box); b = cell('after', fa, *box); h = min(a.height, b.height)
        B.tag(a, lab, 26, (64, 76, 96), (10, 10)); B.tag(b, lab, 26, (64, 76, 96), (10, 10))
        r = Image.new('RGB', (B.W, h), B.BG); r.paste(a.crop((0, 0, CW, h)), (0, 0)); r.paste(b.crop((0, 0, CW, h)), (CW + 6, 0)); parts.append(r)
    parts.append(sign_row())
    parts.append(B.textrows(['對向車道：原本三角形朝下被剔除，看到的是底下的草地 → 變成柏油，中央虛線（8＋12 m）和兩側白線都看得到，外側接上地形。',
                             '自由練習、無限雪路：路口號誌原本一直紅燈（又沒有紅燈規則）→ 開近時變綠燈，不再「闖紅燈」；有前車等紅燈的關卡不變。',
                             '追越し禁止：依「道路標識、区画線及び道路標示に関する命令」別表第二，圓牌裡的車和箭頭是藍色（原本黑色）；補助牌白底黑字不變。'], 27))
    parts.append(B.foot()); im = B.stack(parts, 6)
    if im.height > B.MAXH: raise SystemExit(f'{fn} too tall {im.height}')
    B.save(im, fn)
board4()
