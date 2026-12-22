# [1.7-SCH]／[1.7-KYT] 實際遊戲畫面 → 給使用者核准的直式對照圖（1080×1920 以內、繁中）
# 用法：python3 tools/sch17/compose.py [截圖資料夾] [輸出資料夾]
import os, re, sys, shutil
from PIL import Image, ImageDraw, ImageFont, ImageFilter
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
SRC = sys.argv[1] if len(sys.argv) > 1 else os.path.join(R, 'tools', 'work', 'sch17', 'final')
OUT = sys.argv[2] if len(sys.argv) > 2 else '/home/claude/out17/a'
os.makedirs(OUT, exist_ok=True)
FD = os.environ.get('CJK_FONT_DIR', '/usr/share/fonts/opentype/noto')
def F(sz, w='Bold'):
    return ImageFont.truetype(os.path.join(FD, f'NotoSansCJK-{w}.ttc'), sz, index=3)   # index 3 = TC
W = 1080
NAVY = (22, 30, 44); BG = (240, 242, 245); FOOT = '© 2026 星光工作室 Starlight Studio｜原創設計，著作權屬星光工作室｜2026-12-22'
def phone(path, w):
    im = Image.open(path).convert('RGB'); h = round(im.height * w / im.width); im = im.resize((w, h), Image.LANCZOS)
    m = Image.new('L', (w, h), 0); ImageDraw.Draw(m).rounded_rectangle([0, 0, w - 1, h - 1], 28, fill=255)
    fr = Image.new('RGB', (w + 12, h + 12), (18, 22, 28)); fr.paste(im, (6, 6), m)
    m2 = Image.new('L', fr.size, 0); ImageDraw.Draw(m2).rounded_rectangle([0, 0, fr.width - 1, fr.height - 1], 34, fill=255)
    return fr, m2
def wrap(d, text, font, maxw):
    # 英數字（含單位）不拆開；標點不放行首、開括號不放行尾
    tok = re.findall(r'[A-Za-z0-9.,+\-−×%/]+(?: ?(?:px|km/h|m|円))?|.', text); u = []
    for t in tok:
        if u and (t in '、，。；：？！）」』／%…' or u[-1][-1] in '（「『'): u[-1] += t
        else: u.append(t)
    out, cur = [], ''
    for t in u:
        if d.textlength(cur + t, font=font) > maxw and cur:
            out.append(cur); cur = t.lstrip()
        else:
            cur += t
    if cur: out.append(cur)
    return out
def board(name, title, sub, items, notes):
    cols = len(items); pw = 500 if cols == 2 else 640
    ph_imgs = [phone(os.path.join(SRC, f + '.png'), pw) for f, _ in items]
    phh = max(p[0].height for p in ph_imgs)
    tmp = Image.new('RGB', (W, 10)); d0 = ImageDraw.Draw(tmp); fn = F(31, 'Regular')
    nl = [wrap(d0, '・' + n, fn, W - 90) for n in notes]; nh = sum(len(x) for x in nl) * 46
    H = min(1920, 150 + 28 + 62 + phh + 30 + nh + 30 + 72)
    im = Image.new('RGB', (W, H), BG); d = ImageDraw.Draw(im)
    d.rectangle([0, 0, W, 150], fill=NAVY); d.text((40, 26), title, font=F(54), fill='white'); d.text((40, 96), sub, font=F(30, 'Regular'), fill=(200, 210, 222))
    y = 150 + 28; x0 = (W - (sum(p[0].width for p in ph_imgs) + 36 * (cols - 1))) // 2; x = x0
    for (fr, m2), (f, lab) in zip(ph_imgs, items):
        tw = d.textlength(lab, font=F(32)); d.rounded_rectangle([x, y, x + tw + 32, y + 50], 12, fill=(200, 40, 40) if '講評' in lab or '結果' in lab else NAVY)
        d.text((x + 16, y + 4), lab, font=F(32), fill='white'); im.paste(fr, (x, y + 62), m2); x += fr.width + 36
    y += 62 + phh + 26
    for lines in nl:
        for i, ln in enumerate(lines):
            d.text((44 + (0 if i == 0 else 30), y), ln, font=fn, fill=(30, 34, 40)); y += 46
    d.rectangle([0, H - 72, W, H], fill=NAVY); d.text((36, H - 56), FOOT, font=F(27, 'Regular'), fill=(220, 226, 234))
    im.save(os.path.join(OUT, name), optimize=True); print('ok', name, im.size)
have = lambda *fs: all(os.path.exists(os.path.join(SRC, f + '.png')) for f in fs)
if have('S1_brief_top', 'S6_quiz_q1'):
    board('3_通學路_開始_實機.png', '玩法 3：通學路（スクールゾーン）', '實際遊戲畫面｜開始畫面、看標誌小題',
          [('S1_brief_top', '開始畫面'), ('S6_quiz_q1', '看標誌小題')],
          ['開始前：沒有中央線的生活道路速限 30（2026-09-01 起），先看這關會遇到什麼。', '看標誌小題：畫面暫停，問「現在 15:10 可以開進去嗎？」，要看補助標誌的時段（7-9、土・日・休日を除く）。'])
if have('S9_result_top', 'S9_result_list'):
    board('3_通學路_講評_實機.png', '玩法 3：通學路｜講評', '實際遊戲畫面｜左：上半　右：往下捲',
          [('S9_result_top', '講評畫面'), ('S9_result_list', '講評：每個危險')],
          ['危險預知分數＝預兆反應 60＋安全距離 20＋速度 20；80 以上且 0 碰撞、0 違規＝A。', '每個危險標「預判／及時／太晚」、小朋友到家數、預判連擊、成就「通學路守護者」；沒拿滿時會指出最該改的一個地方。'])
if have('S2_kids', 'S5_crossing'):
    board('3_通學路_遊玩中_實機.png', '玩法 3：通學路｜遊玩中', '實際遊戲畫面｜預兆圈跟著真的人走；右上：分數、到家數、連擊',
          [('S2_kids', '小學生成群（預兆）'), ('S5_crossing', '旗子舉起來')],
          ['看到「預兆」1.5 秒內鬆油門、20 以下＝預判（綠圈）；沒提早但停得住＝及時；急煞或擦身而過＝太晚。', '學校門口：旗子舉起來＝有小朋友要過，停在停止線前（有人要過就一定要停：道交法 38 條）；過完後最後一個小朋友回頭揮手、志工鞠躬。'])
if have('S5b_wave', 'S5c_bow'):
    board('3_通學路_道謝_實機.png', '玩法 3：通學路｜道謝', '實際遊戲畫面｜停下來讓小朋友先過之後（約 1 秒的動作）',
          [('S5b_wave', '最後一個小朋友揮手'), ('S5c_bow', '導護志工鞠躬')],
          ['有停在停止線前才看得到：最後一個小朋友過完馬路，回頭跟你揮手。', '導護志工放下旗子、讓出車道後，對你鞠躬，再走回路邊。沒停下來讓（38 條違規）就沒有。'])
if have('S3_ball', 'S8_quiz_q2_ans'):
    board('3_通學路_遊玩中2_實機.png', '玩法 3：通學路｜遊玩中（二）', '實際遊戲畫面｜球滾出來＝後面有小孩；看標誌小題（畫面暫停）',
          [('S3_ball', '球滾出來 → 小孩衝出'), ('S8_quiz_q2_ans', '看標誌小題')],
          ['小孩躲在停著的車車頭前面（被車身擋住），球先滾出來；衝出的距離保證時速 30 以下停得住。', '時段標誌：畫面暫停問「現在 15:10 可以開進去嗎？」；「車両通行止め 14-16」答錯＝記一次違規（反則金 7,000 円、2 點）。'])
if have('K1_mode', 'K7_result'):
    board('4_KYT_開始與講評_實機.png', '玩法 4：危險預知訓練（KYT）', '實際遊戲畫面｜模式選擇與結果',
          [('K1_mode', '開始畫面'), ('K7_result', '講評畫面')],
          ['今日の KYT（每天 3 題、連續天數）、分類練習、通學路專題；開車中突擊可開關（預設關）。', '結果：總分、找到幾個、最高連擊、危險敏感度雷達圖（5 類，累計）、最常漏掉的一類直接去練。'])
if have('K3_tap', 'K4_reveal'):
    board('4_KYT_遊玩中_實機.png', '玩法 4：KYT｜遊玩中', '實際遊戲畫面｜左：限時點出危險（停格）　右：揭曉＋漏掉的會怎樣',
          [('K3_tap', '點出危險'), ('K4_reveal', '揭曉')],
          ['點擊判定每次從物件實際位置投影（看得到＝點得到，判定半徑至少 26 px）；點中 +100、越快多加、連擊倍率；點錯 −20 而且評等會降，最多點「危險數＋2」次。', '漏掉的紅圈閃，按「看會發生什麼」播 2 秒動畫（播完倒回停格那一格）。'])
raw = os.path.join(OUT, 'raw'); os.makedirs(raw, exist_ok=True)
for f in sorted(os.listdir(SRC)):
    if f.endswith('.png'): shutil.copy(os.path.join(SRC, f), os.path.join(raw, f))
print('raw', len(os.listdir(raw)))
